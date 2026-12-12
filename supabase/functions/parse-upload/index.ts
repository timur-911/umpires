// parse-upload — разбор файла заявки ИИ для модератора UMPIRES.WORLD (12.12.2026).
// Вызывает только модератор (public.is_editor()). Берёт файлы заявки из бакета uploads,
// отдаёт их модели Claude и возвращает строки «кто, откуда, номер, роль, даты».
// В базу ничего не пишет: строки показываются модератору, он их сверяет и одобряет,
// а внесение делает public.apply_submission().
// Доступ к Claude API — через Workload Identity Federation (12.12.2026): токен входа модератора
// (Supabase Auth, ES256) обменивается в Anthropic на короткоживущий токен сервисного аккаунта.
// Правило в Claude Console пропускает только sub модератора. Ключ API не нужен; если секрет
// ANTHROPIC_API_KEY всё же задан, используется он.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const MODEL = Deno.env.get("PARSE_MODEL") || "claude-sonnet-5-5";
const WIF = {
  federation_rule_id: Deno.env.get("ANTHROPIC_FEDERATION_RULE_ID") || "fdrl_01CvNsqPbqfmmZHE3JXEA2R2",
  organization_id: Deno.env.get("ANTHROPIC_ORGANIZATION_ID") || "f3ffe32c-3a75-41ef-8baf-779e8d0fef23",
  service_account_id: Deno.env.get("ANTHROPIC_SERVICE_ACCOUNT_ID") || "svac_01MeyoaQ4Sv3PTTUZVjzcnst",
};
// Обмен токена входа модератора на токен Anthropic (RFC 7523 jwt-bearer).
async function anthropicAuth(userJwt: string): Promise<Record<string, string>> {
  const key = Deno.env.get("ANTHROPIC_API_KEY");
  if (key) return { "x-api-key": key };
  const r = await fetch("https://api.anthropic.com/v1/oauth/token", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: userJwt, ...WIF }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new Error(`token exchange ${r.status}: ${JSON.stringify(j).slice(0, 600)}`);
  return { authorization: `Bearer ${j.access_token}` };
}
const MAX_BYTES = 20 * 1024 * 1024;
const ROLES = ["Umpire", "Referee", "Deputy Referee", "Assistant Referee", "Technical Delegate",
  "Assistant Technical Delegate", "Competition Manager", "Assistant Competition Manager", "Jury Member",
  "Technical Officials Supervisor", "Referee Team", "Racket Tester", "TTR Match Official", "Jury Chair",
  "Jury Deputy Chair", "Racket Control", "National Technical Official"];

const TOOL = {
  name: "officials",
  description: "Report every match official found in the document.",
  input_schema: {
    type: "object",
    properties: {
      rows: {
        type: "array",
        items: {
          type: "object",
          properties: {
            pos: { type: "integer", description: "Position/number in the document, if any" },
            family: { type: "string", description: "Family name, as printed (Latin script)" },
            first: { type: "string", description: "Given name(s), as printed (Latin script)" },
            assoc: { type: "string", description: "ITTF association code, 3 letters (e.g. KAZ, ENG, KSA); empty if unknown" },
            iu: { type: "string", description: "ITTF International Umpire number, if printed" },
            ir: { type: "string", description: "ITTF International Referee number, if printed" },
            level: { type: "string", description: "Badge/level if printed: WB, BB, GB, NU (national umpire), IR…" },
            role: { type: "string", enum: ROLES },
            from: { type: "string", description: "First day this person worked, YYYY-MM-DD, only if the document says so" },
            to: { type: "string", description: "Last day this person worked, YYYY-MM-DD, only if the document says so" },
            include: { type: "boolean", description: "false if the contributor's note says this row should not be added (e.g. 'local umpires start from position 5' → positions 1–4 false)" },
            remark: { type: "string", description: "Anything uncertain about this row" },
          },
          required: ["family", "first", "role", "include"],
        },
      },
      comment: { type: "string", description: "Short note for the moderator: what the document is, anything unclear" },
    },
    required: ["rows"],
  },
};

function b64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const url = Deno.env.get("SUPABASE_URL")!;
  const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const auth = req.headers.get("Authorization") || "";
  const asUser = createClient(url, anon, { global: { headers: { Authorization: auth } } });
  const { data: isEd, error: edErr } = await asUser.rpc("is_editor");
  if (edErr || !isEd) return json({ error: "forbidden" }, 403);

  const userJwt = auth.replace(/^Bearer\s+/i, "");
  let body: { id?: string; ping?: boolean } = {};
  try { body = await req.json(); } catch (_) { /* empty */ }
  let authHdr: Record<string, string>;
  try { authHdr = await anthropicAuth(userJwt); } catch (e) {
    // для разбора отказа — несекретные поля токена (заголовок и утверждения без подписи)
    let claims: unknown = null;
    try {
      const [h, p] = userJwt.split(".").slice(0, 2).map((x) => JSON.parse(atob(x.replace(/-/g, "+").replace(/_/g, "/"))));
      claims = { alg: h.alg, kid: h.kid, iss: p.iss, sub: p.sub, aud: p.aud, role: p.role, iat: p.iat, exp: p.exp, life: p.exp - p.iat, jti: p.jti ?? null, now: Math.floor(Date.now() / 1000) };
    } catch (_) { /* empty */ }
    return json({ error: "auth", detail: String((e as Error).message), claims }, 502);
  }
  if (body.ping) return json({ ok: true, via: authHdr["x-api-key"] ? "api_key" : "federation" });
  const id = body.id || "";
  if (!id) return json({ error: "no_id" }, 400);
  const admin = createClient(url, service);
  const { data: sub, error: sErr } = await admin.from("submissions").select("data").eq("id", id).single();
  if (sErr || !sub) return json({ error: "not_found" }, 404);
  const d = sub.data || {};
  const files: { id: string; name: string; type?: string }[] = (d.files || []).slice(0, 5);
  if (!files.length) return json({ error: "no_files" }, 400);

  let evInfo = "";
  if (d.ei != null) {
    const { data: cat } = await admin.from("catalog").select("data").eq("key", "EV").single();
    const e = cat?.data?.ev?.[d.ei];
    if (e) evInfo = `Tournament: ${e[0]}, ${e[1]} – ${e[2]}.`;
  }
  const content: unknown[] = [];
  for (const f of files) {
    const { data: blob, error } = await admin.storage.from("uploads").download(f.id);
    if (error || !blob) return json({ error: "download", file: f.name }, 500);
    if (blob.size > MAX_BYTES) return json({ error: "too_big", file: f.name }, 400);
    const buf = await blob.arrayBuffer();
    const ext = (f.name.split(".").pop() || "").toLowerCase();
    if (ext === "pdf") {
      content.push({ type: "document", source: { type: "base64", media_type: "application/pdf", data: b64(buf) }, title: f.name });
    } else if (ext === "jpg" || ext === "jpeg" || ext === "png") {
      content.push({ type: "image", source: { type: "base64", media_type: ext === "png" ? "image/png" : "image/jpeg", data: b64(buf) } });
    } else {
      content.push({ type: "text", text: `File ${f.name}:\n` + new TextDecoder().decode(buf).slice(0, 200000) });
    }
  }
  const ask = [
    "You help the curator of a table tennis match officials database.",
    d.ei != null ? evInfo : d.cc ? `This is a list of officials of the association ${d.cc} (${d.ev || ""}).` : "",
    d.docType ? `The contributor says the document is: ${d.docType}.` : "",
    d.note ? `The contributor's note: """${String(d.note).slice(0, 2000)}"""` : "",
    "Extract every person listed in the attached document(s) as a match official (umpire, referee and other roles).",
    "One row per person, even if they appear on several days or tables: if the document is a daily schedule, report each person once.",
    "Keep names exactly as printed, in Latin script; split family name and given name (family names are often in CAPITALS).",
    "Association: the 3-letter ITTF code; if the document gives a country name, convert it; leave empty if unknown.",
    "Dates only if the document states who worked on which days; otherwise leave from/to empty.",
    "Do not guess numbers. You must answer by calling the officials tool exactly once, with all rows; do not answer in plain text.",
  ].filter(Boolean).join("\n");
  content.push({ type: "text", text: ask });

  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { ...authHdr, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({
      // tool_choice "tool"/"any" эта модель не принимает (12.12.2026) — "auto" и прямая просьба вызвать инструмент
      model: MODEL, max_tokens: 16000, tools: [TOOL], tool_choice: { type: "auto" },
      messages: [{ role: "user", content }],
    }),
  });
  const out = await r.json();
  if (!r.ok) return json({ error: "model", status: r.status, detail: out?.error?.message || "" }, 502);
  const use = (out.content || []).find((c: { type: string }) => c.type === "tool_use");
  if (!use) {
    const txt = (out.content || []).filter((c: { type: string }) => c.type === "text").map((c: { text: string }) => c.text).join("\n");
    return json({ error: "no_rows", detail: txt.slice(0, 500), stop: out.stop_reason }, 502);
  }
  return json({ rows: use.input.rows || [], comment: use.input.comment || "", model: out.model || MODEL });
});
