-- Владелец 12.12.2026 загрузил через форму на странице турнира WTT STAR CONTENDER ASTANA 2026
-- (15–20.09.2026) расписание судей «Umpires's schedule Main draw D 4.pdf» (20.09.2026, финальный день;
-- заявка c306da16-a45d-48ca-ab47-0235f1ec5e6f, kind 'loc') с пометкой «Local umpires start from position 5».
-- Позиции 5–12 — восемь местных судей (KAZ). Сайт файлы заявок не разбирает, поэтому вносятся миграцией.
-- Сопоставление: MIRASLANOV Rustam = IU 22623, ZHALALDIN Gulnaz = IU 24634, ZHALALDIN Dilnaz = IU 24334,
-- BAKHYTZHANULY Adilet = доп. EV.x 134 (KAZ, без номера), AUBAKIROV Bekzat = IU 24445 «AUBAKIROV Begzat»
-- (KAZ; написание имени в расписании другое), ABDRAKHMANOV Kuanysh = IU 24938, BAIZHAN Bakzada = IU 24636;
-- ABELDINOV Adil в базе нет — заводится дополнительным (EV.x, KAZ, категория неизвестна).
-- Категория — на дату начала турнира (claude/selection-badge-rules.md): у шестерых IU — WB, у двоих без номера — UNK.
-- Личных дат нет, как у прежних расписаний (sources 61, 63).

-- новый человек
with ins as (
  insert into core.officials (family_name, first_name, notes)
  values ('ABELDINOV', 'Adil', 'Местный судья WTT Star Contender Astana 2026, из расписания 20.09.2026, загруженного куратором; номер IU неизвестен')
  returning id)
, ca as (
  insert into core.catalog_map (part, idx, official_id, extra)
  select 'x', (select max(idx) from core.catalog_map where part='x') + 1, ins.id,
         jsonb_build_object('csv','UNK','cidx',60,'code','KAZ','cname','Kazakhstan')
  from ins returning official_id)
insert into core.official_associations (official_id, assc_id)
select ca.official_id, a.id from ca join core.associations a on a.ittf_code='KAZ';

-- источник
insert into core.sources (source_type, publisher, title, site_idx, doc_date, notes)
values ('schedule', 'WTT Star Contender Astana 2026',
        'Umpires schedule, 20.09.2026 (Main Draw Day 4, final day), provided by the UMPIR.ES curator; local umpires — positions 5–12 (curator)',
        30, '2026-09-20',
        'Файл из заявки c306da16-a45d-48ca-ab47-0235f1ec5e6f (бакет uploads): Umpires_s_schedule_Main_draw_D_4.pdf');

insert into core.assignments (event_id, official_id, role_code, badge_at_event, status, site_part, site_idx, source_id)
select e.id, o.id, 'Umpire', v.badge, 'assigned', 'ua', v.idx,
       (select id from core.sources where site_idx=30)
from (values
  (1291, '22623', null::text, null::text, 'WB'),
  (1292, '24634', null, null, 'WB'),
  (1293, '24334', null, null, 'WB'),
  (1294, null, 'BAKHYTZHANULY', 'Adilet', 'UNK'),
  (1295, '24445', null, null, 'WB'),
  (1296, '24938', null, null, 'WB'),
  (1297, '24636', null, null, 'WB'),
  (1298, null, 'ABELDINOV', 'Adil', 'UNK')
) v(idx, iu, fam, first, badge)
join core.officials o on (v.iu is not null and o.ittf_ump_id = v.iu)
                      or (v.iu is null and o.family_name = v.fam and o.first_name = v.first and o.ittf_ump_id is null)
join core.events e on e.site_idx = 121 and e.name = 'WTT STAR CONTENDER ASTANA 2026';

do $$
declare n int;
begin
  select count(*) into n from core.assignments a join core.events e on e.id=a.event_id
   where e.site_idx=121 and a.site_part='ua' and a.site_idx between 1291 and 1298;
  if n <> 8 then raise exception 'внесено % назначений, ожидалось 8', n; end if;
  select count(distinct a.official_id) into n from core.assignments a join core.events e on e.id=a.event_id where e.site_idx=121 and a.site_part='ua';
  if n <> 12 then raise exception 'на турнире % судей, ожидалось 12', n; end if;
end $$;
