-- Автоматическое внесение одобренных заявок (решение владельца 12.12.2026).
-- Модератор (public.editors) в разборе заявок сверяет строки и одобряет заявку; public.apply_submission()
-- вносит их в core, записывает заявку источником и сразу публикует справочник.
-- Виды: судьи и официальные лица на турнир (по одному, из файла после разбора ИИ, «I worked at this
-- tournament»), удаления с турнира, новые люди (Add an umpire, списки национальных судей).
-- public.revert_submission() отменяет внесённое и возвращает заявку в «pending».
-- Категория судьи на турнире — по правилу claude/selection-badge-rules.md (core.badge_at).

alter table core.sources drop constraint sources_source_type_check;
alter table core.sources add constraint sources_source_type_check check (source_type = any (array[
  'ittf_list','ittf_register','selection','ettu_letter','attu_letter','attu_form','schedule','results_book',
  'olympedia','news','curator','self_report','other','submission']));
alter table core.sources add column if not exists submission_id uuid unique;

-- Категория судьи на дату d: GB — если он в последнем непустом списке Gold Badge, опубликованном до d;
-- иначе по истории категорий (GB в истории без списка → BB); без истории — null.
create or replace function core.badge_at(p_official bigint, d date)
returns text language sql stable set search_path = '' as $$
  select case
    when exists (select 1 from core.ittf_list_entries le
                 where le.official_id = p_official
                   and le.source_id = (select s.id from core.sources s
                                       where s.list_kind = 'gb_list' and s.doc_date < d
                                         and exists (select 1 from core.ittf_list_entries e2 where e2.source_id = s.id)
                                       order by s.doc_date desc limit 1)) then 'GB'
    else (select case when c.cat_code = 'GB' then 'BB' else c.cat_code end
          from core.official_categories c
          where c.official_id = p_official and c.line = 'ump'
            and (c.date_from is null or c.date_from <= d) and (c.date_to is null or c.date_to > d)
          order by c.seq desc nulls last, c.date_from desc nulls last limit 1)
  end
$$;

-- Человек по строке заявки: по ссылке на позицию справочника, по номеру IU/IR, по имени и ассоциации;
-- иначе заводится новым дополнительным (EV.x). Возвращает id и признак «заведён».
create or replace function core.sub_person(r jsonb, p_src bigint, out official_id bigint, out created boolean, out note text)
language plpgsql set search_path = '' as $$
#variable_conflict use_column
declare
  v_ref text := nullif(trim(r->>'ref'), '');
  v_iu  text := nullif(regexp_replace(coalesce(r->>'iu', ''), '\D', '', 'g'), '');
  v_ir  text := nullif(regexp_replace(coalesce(r->>'ir', ''), '\D', '', 'g'), '');
  v_fam text := nullif(trim(r->>'fam'), '');
  v_fst text := coalesce(trim(r->>'first'), '');
  v_cc  text := upper(nullif(trim(r->>'cc'), ''));
  v_lvl text := upper(coalesce(nullif(trim(r->>'lvl'), ''), ''));
  a record; n int;
begin
  created := false;
  if v_iu is not null then v_iu := lpad(v_iu, 5, '0'); end if;
  if v_ir is not null then v_ir := lpad(v_ir, 5, '0'); end if;
  if v_ref is not null then
    select m.official_id into official_id from core.catalog_map m
     where m.part = split_part(v_ref, ':', 1) and m.idx = split_part(v_ref, ':', 2)::int;
    if official_id is null then raise exception 'нет позиции справочника %', v_ref; end if;
    return;
  end if;
  if v_iu is not null then
    select o.id into official_id from core.officials o where o.ittf_ump_id = v_iu;
  end if;
  if official_id is null and v_ir is not null then
    select o.id into official_id from core.officials o where o.ittf_ref_id = v_ir;
  end if;
  if official_id is not null then
    if not exists (select 1 from core.catalog_map m where m.official_id = sub_person.official_id) then
      select * into a from core.associations where ittf_code = v_cc;
      insert into core.catalog_map (part, idx, official_id, extra)
      values ('x', (select coalesce(max(idx), -1) + 1 from core.catalog_map where part = 'x'), official_id,
              jsonb_strip_nulls(jsonb_build_object('csv', 'WB', 'cidx', coalesce(case when a.site_idx < 124 then a.site_idx end, -1),
                'cname', a.name_en, 'code', v_cc, 'iux', v_iu::int)));
      note := 'номер есть в базе, человек выведен на сайт';
    end if;
    return;
  end if;
  if v_fam is null then raise exception 'у строки нет ни ссылки, ни номера, ни фамилии: %', r; end if;
  if v_iu is null and v_ir is null then
    select min(o.id), count(*) into official_id, n
      from core.officials o
      join core.catalog_map m on m.official_id = o.id
      left join core.official_associations oa on oa.official_id = o.id
      left join core.associations s on s.id = oa.assc_id
     where upper(o.family_name) = upper(v_fam) and upper(o.first_name) = upper(v_fst)
       and (v_cc is null or s.ittf_code = v_cc or m.extra->>'code' = v_cc);
    if n = 1 then note := 'найден по имени'; return; end if;
    official_id := null;
  end if;
  select * into a from core.associations where ittf_code = v_cc;
  if a.id is null then raise exception 'неизвестная ассоциация «%» у %', coalesce(v_cc, ''), v_fam; end if;
  insert into core.officials (family_name, first_name, ittf_ump_id, ittf_ref_id, source_id, notes)
  values (v_fam, v_fst, v_iu, v_ir, p_src, 'Заведён из одобренной заявки')
  returning id into official_id;
  insert into core.official_associations (official_id, assc_id) values (official_id, a.id);
  insert into core.catalog_map (part, idx, official_id, extra)
  values ('x', (select coalesce(max(idx), -1) + 1 from core.catalog_map where part = 'x'), official_id,
          jsonb_strip_nulls(jsonb_build_object(
            'csv', case when v_lvl in ('NU','WB','BB','GB','BBP','EV') then v_lvl when v_iu is not null or v_lvl = 'IU' then 'WB' else 'UNK' end,
            'cidx', coalesce(case when a.site_idx < 124 then a.site_idx end, -1), 'cname', a.name_en, 'code', v_cc,
            'iux', v_iu::int)));
  created := true; note := 'заведён новым';
end $$;

create or replace function public.apply_submission(p_id uuid, p_rows jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  s public.submissions%rowtype;
  v_kind text; v_ei int; ev core.events%rowtype;
  v_src bigint; v_src_idx int; r jsonb; p record;
  v_role text; v_part text; v_ds date; v_de date; v_badge text; v_csv text; n int;
  res jsonb := '[]'::jsonb; v_pub jsonb;
begin
  if not public.is_editor() then raise exception 'нет прав модератора'; end if;
  if jsonb_typeof(p_rows) <> 'array' or jsonb_array_length(p_rows) = 0 then raise exception 'нет строк для внесения'; end if;
  perform pg_advisory_xact_lock(hashtext('core.apply_submission'));
  select * into s from public.submissions where id = p_id for update;
  if s.id is null then raise exception 'заявка не найдена'; end if;
  if s.status <> 'pending' then raise exception 'заявка уже разобрана (%)', s.status; end if;
  v_kind := s.data->>'kind';
  v_ei := nullif(s.data->>'ei', '')::int;
  if v_ei is not null then
    select * into ev from core.events where site_idx = v_ei;
    if ev.id is null or ev.name <> s.data->>'ev' then raise exception 'турнир заявки не найден: %', s.data->>'ev'; end if;
  end if;

  v_src_idx := (select max(site_idx) + 1 from core.sources);
  insert into core.sources (source_type, publisher, title, site_idx, doc_date, submission_id, notes)
  values ('submission', 'UMPIRES.WORLD contributor',
          concat_ws(', ', coalesce(nullif(s.data->>'docType', ''), case v_kind when 'was' then 'Self-report' when 'del' then 'Removal request' else 'Contribution' end),
                    to_char(to_timestamp(s.at / 1000.0) at time zone 'UTC', 'DD.MM.YYYY'),
                    'reviewed by the website curator'),
          v_src_idx, (to_timestamp(s.at / 1000.0) at time zone 'UTC')::date, s.id,
          'Заявка ' || s.id || ' (' || v_kind || '), внесена автоматически после одобрения')
  returning id into v_src;

  for r in select * from jsonb_array_elements(p_rows) loop
    if coalesce(r->>'act', '') = 'remove' then
      if ev.id is null then raise exception 'удаление без турнира'; end if;
      select m.official_id as official_id into p from core.catalog_map m
       where nullif(r->>'ref', '') is not null and m.part = split_part(r->>'ref', ':', 1) and m.idx = split_part(r->>'ref', ':', 2)::int;
      if p.official_id is null then raise exception 'удаление: нет позиции справочника %', r->>'ref'; end if;
      update core.assignments a set status = 'withdrawn', status_source_id = v_src, updated_at = now()
       where a.event_id = ev.id and a.official_id = p.official_id and a.status in ('assigned', 'worked')
         and (nullif(r->>'role', '') is null or a.role_code = r->>'role');
      get diagnostics n = row_count;
      res := res || jsonb_build_object('act', 'remove', 'ref', r->>'ref', 'n', n);
      if n = 0 then raise exception 'на турнире не найдено назначение для %', r->>'ref'; end if;
    elsif coalesce(r->>'act', '') = 'person' then
      select * into p from core.sub_person(r, v_src);
      res := res || jsonb_build_object('act', 'person', 'official', p.official_id, 'created', p.created, 'note', p.note,
                                       'name', concat_ws(' ', r->>'fam', r->>'first'));
    elsif coalesce(r->>'act', '') = 'add' then
      if ev.id is null then raise exception 'назначение без турнира'; end if;
      v_role := coalesce(nullif(r->>'role', ''), 'Umpire');
      if lower(v_role) = 'umpire' then v_role := 'Umpire'; end if;
      if not exists (select 1 from core.event_roles where code = v_role) then raise exception 'неизвестная роль %', v_role; end if;
      v_part := case when v_role = 'Umpire' then 'ua' else 'ra' end;
      select * into p from core.sub_person(r, v_src);
      if exists (select 1 from core.assignments a where a.event_id = ev.id and a.official_id = p.official_id
                   and a.site_part = v_part and a.status in ('assigned', 'worked')) then
        res := res || jsonb_build_object('act', 'add', 'official', p.official_id, 'skipped', 'уже на турнире',
                                         'name', concat_ws(' ', r->>'fam', r->>'first'));
        continue;
      end if;
      v_ds := nullif(r->>'ds', '')::date; v_de := nullif(r->>'de', '')::date;
      if v_ds is not null and (v_ds < ev.date_start or v_ds > ev.date_end) then raise exception 'дата % вне турнира', v_ds; end if;
      if v_de is not null and (v_de < ev.date_start or v_de > ev.date_end) then raise exception 'дата % вне турнира', v_de; end if;
      if coalesce(v_ds, ev.date_start) = ev.date_start and coalesce(v_de, ev.date_end) = ev.date_end then v_ds := null; v_de := null;
      else v_ds := coalesce(v_ds, ev.date_start); v_de := coalesce(v_de, ev.date_end); end if;
      v_badge := null;
      if v_part = 'ua' then
        v_badge := core.badge_at(p.official_id, ev.date_start);
        if v_badge is null or v_badge not in ('WB','BB','GB') then
          select m.extra->>'csv' into v_csv from core.catalog_map m where m.official_id = p.official_id and m.part = 'x' order by m.idx limit 1;
          v_badge := case when v_csv in ('WB','BB','GB','BBP','NU','EV') then v_csv else 'UNK' end;
        end if;
      end if;
      insert into core.assignments (event_id, official_id, role_code, badge_at_event, status, date_from, date_to, site_part, site_idx, source_id)
      values (ev.id, p.official_id, v_role, v_badge, 'assigned', v_ds, v_de, v_part,
              (select coalesce(max(site_idx), -1) + 1 from core.assignments where site_part = v_part), v_src);
      res := res || jsonb_build_object('act', 'add', 'official', p.official_id, 'created', p.created, 'note', p.note,
                                       'role', v_role, 'badge', v_badge, 'name', concat_ws(' ', r->>'fam', r->>'first'));
    else
      raise exception 'неизвестное действие строки: %', r;
    end if;
  end loop;

  update public.submissions set status = 'accepted', reviewed_at = (extract(epoch from now()) * 1000)::bigint, reviewer = auth.uid(),
         data = data || jsonb_build_object('applied', jsonb_build_object('source', v_src_idx, 'rows', p_rows, 'result', res,
                                                                         'at', (extract(epoch from now()) * 1000)::bigint))
   where id = p_id;
  select jsonb_agg(c.key) into v_pub from core.publish_catalog() c where c.changed;
  return jsonb_build_object('source', v_src_idx, 'result', res, 'published', coalesce(v_pub, '[]'::jsonb));
end $$;

-- Отмена: назначения этой заявки удаляются, снятые ею — возвращаются, люди, заведённые ею и больше нигде
-- не назначенные, удаляются. Источник остаётся (на его номер ссылается справочник) с пометкой «отменено».
create or replace function public.revert_submission(p_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_src bigint; n_del int; n_back int; n_ppl int; v_pub jsonb;
begin
  if not public.is_editor() then raise exception 'нет прав модератора'; end if;
  perform pg_advisory_xact_lock(hashtext('core.apply_submission'));
  select id into v_src from core.sources where submission_id = p_id;
  if v_src is null then raise exception 'заявка не вносилась автоматически'; end if;
  delete from core.assignments where source_id = v_src; get diagnostics n_del = row_count;
  update core.assignments set status = 'assigned', status_source_id = null, updated_at = now()
   where status_source_id = v_src and status = 'withdrawn'; get diagnostics n_back = row_count;
  with gone as (select o.id from core.officials o where o.source_id = v_src
                and not exists (select 1 from core.assignments a where a.official_id = o.id)),
       m as (delete from core.catalog_map where official_id in (select id from gone)),
       oa as (delete from core.official_associations where official_id in (select id from gone))
  select count(*) into n_ppl from gone;
  delete from core.officials o where o.source_id = v_src and not exists (select 1 from core.assignments a where a.official_id = o.id)
    and not exists (select 1 from core.catalog_map m where m.official_id = o.id);
  update core.sources set title = title || ' — reverted', submission_id = null,
         notes = notes || '; отменена ' || to_char(now(), 'DD.MM.YYYY') where id = v_src;
  update public.submissions set status = 'pending', reviewed_at = null, reviewer = null,
         data = (data - 'applied') || jsonb_build_object('reverted', jsonb_build_object('at', (extract(epoch from now()) * 1000)::bigint, 'prev', data->'applied'))
   where id = p_id;
  select jsonb_agg(c.key) into v_pub from core.publish_catalog() c where c.changed;
  return jsonb_build_object('deleted', n_del, 'restored', n_back, 'people_removed', n_ppl, 'published', coalesce(v_pub, '[]'::jsonb));
end $$;

revoke all on function public.apply_submission(uuid, jsonb) from public, anon;
revoke all on function public.revert_submission(uuid) from public, anon;
grant execute on function public.apply_submission(uuid, jsonb) to authenticated;
grant execute on function public.revert_submission(uuid) to authenticated;
revoke all on function core.badge_at(bigint, date) from public;
revoke all on function core.sub_person(jsonb, bigint) from public;
