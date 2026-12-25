-- Выгрузка назначений 25.12.2026 (20261225225045_umpires.csv / _referees.csv), просьба владельца
-- «обнови назначения судей». Против внесённой 22.12.2026 (20261222213634) только добавления, Approved:
-- WTT YOUTH CONTENDER KUALA LUMPUR 2027 (site_idx 182, 20–23.02.2027) — 6 судей, рефери LEE Yock Chin,
--   заместитель FENG Zheng;
-- ITTF WORLD PARA FUTURE VELDHOVEN 2027 (site_idx 183, 21–23.02.2027) — 7 судей, рефери KORAIM Mahmoud
--   (= KORAIM MANSOUR Mahmoud Atia, IR 17227, EGY — тот же человек уже на 9 турнирах), заместитель LARROZA Andres.
-- Двоих в нашем справочнике нет: KAKINOKI Chihiro (JPN) и KONG Jonguk (KOR). Оба есть в списке
-- «Active International Umpires as at 01/07/2025» (24066 KAKINOKI Chihiro Japan; 24991 KONG Jonguk Korea Republic),
-- в списке 01.01.2026 их нет. Заводятся как дополнительные (EV.x) с номером IU, как прочие IU не из списка 2026
-- (FIEGER 16529): период WB с года по номеру с неизвестным концом, на турнире — WB, как в выгрузке.
-- Категория остальных — по claude/selection-badge-rules.md (BBP из выгрузки сохраняется). Источник 43.

-- новые люди
with p(fam, first, iu, code, yr) as (values
  ('KAKINOKI', 'Chihiro', '24066', 'JPN', 2024),
  ('KONG', 'Jonguk', '24991', 'KOR', 2024)),
ins as (
  insert into core.officials (family_name, first_name, ittf_ump_id, source_id, notes)
  select fam, first, iu, 39, 'Из выгрузки назначений 25.12.2026 (WTT 2027); IU ' || iu ||
         ' — список Active International Umpires 01.07.2025, в списке 01.01.2026 нет' from p
  returning id, family_name, first_name, ittf_ump_id),
cm as (
  insert into core.catalog_map (part, idx, official_id, extra)
  select 'x', (select max(idx) from core.catalog_map where part = 'x') + row_number() over (order by ins.ittf_ump_id), ins.id,
         jsonb_build_object('csv', 'WB', 'cidx', coalesce(case when a.site_idx < 124 then a.site_idx end, -1),
                            'cname', a.name_en, 'code', p.code, 'iux', p.iu::int)
  from ins join p on p.iu = ins.ittf_ump_id join core.associations a on a.ittf_code = p.code
  returning official_id),
oa as (
  insert into core.official_associations (official_id, assc_id)
  select ins.id, a.id from ins join p on p.iu = ins.ittf_ump_id join core.associations a on a.ittf_code = p.code
  returning official_id)
insert into core.official_categories (official_id, cat_code, line, date_from, from_precision, source_id, notes, seq, end_unknown,
                                      from_not_before, from_not_after, to_not_before)
select ins.id, 'WB', 'ump', make_date(p.yr, 1, 1), 'year', 39,
       'WB с года IU по номеру; в списке активных IU 01.07.2025 есть, в списке 01.01.2026 нет — текущая категория неизвестна',
       1, true, make_date(p.yr, 1, 1), make_date(p.yr, 12, 31), make_date(p.yr, 1, 2)
from ins join p on p.iu = ins.ittf_ump_id;

-- назначения
create temp table _v(n int, ev int, part text, iu text, ir text, role text, csv text) on commit drop;
insert into _v values
 (1,182,'ua','24304',null,'Umpire','WB'),   -- ARAYESH Amirreza
 (2,182,'ua','24066',null,'Umpire','WB'),   -- KAKINOKI Chihiro (новый)
 (3,182,'ua','24991',null,'Umpire','WB'),   -- KONG Jonguk (новый)
 (4,182,'ua','24831',null,'Umpire','WB'),   -- SEDDIKI Feriel Nesrine
 (5,182,'ua','18012',null,'Umpire','WB'),   -- WANG Hsiao-Ling
 (6,182,'ua','20517',null,'Umpire','BBP'),  -- WAT Siu Han
 (7,183,'ua','14733',null,'Umpire','WB'),   -- BENCHOBOU Yassine
 (8,183,'ua','80804',null,'Umpire','WB'),   -- CHAILLOU Joel
 (9,183,'ua','24041',null,'Umpire','WB'),   -- GHADERI Zana
 (10,183,'ua','24047',null,'Umpire','WB'),  -- HESS Matthias
 (11,183,'ua','20123',null,'Umpire','WB'),  -- LUNDBACK Ingela
 (12,183,'ua','24259',null,'Umpire','WB'),  -- PICCIRILLO Paolo
 (13,183,'ua','98519',null,'Umpire','WB'),  -- TANAKA Rieko
 (1,182,'ra',null,'11182','Referee',null),         -- LEE Yock Chin
 (2,182,'ra',null,'16221','Deputy Referee',null),  -- FENG Zheng
 (3,183,'ra',null,'17227','Referee',null),         -- KORAIM MANSOUR Mahmoud Atia
 (4,183,'ra',null,'17235','Deputy Referee',null);  -- LARROZA Andres

insert into core.assignments (event_id, official_id, role_code, badge_at_event, status, site_part, site_idx, source_id)
select e.id, o.id, v.role,
       case when v.part = 'ra' then null
            when v.csv in ('BBP','NU','EV','UNK') then v.csv
            else coalesce(core.badge_at(o.id, e.date_start), v.csv) end,
       'assigned', v.part,
       (select max(site_idx) from core.assignments a where a.site_part = v.part) + v.n, 43
from _v v
join core.officials o on (v.iu is not null and o.ittf_ump_id = v.iu) or (v.ir is not null and o.ittf_ref_id = v.ir)
join core.events e on e.site_idx = v.ev;

do $$
begin
  if (select count(*) from core.assignments a join core.events e on e.id = a.event_id
      where e.site_idx in (182, 183) and a.status = 'assigned' and a.source_id = 43) <> 17
  then raise exception 'ожидалось 17 назначений'; end if;
  if (select count(*) from core.catalog_map m join core.officials o on o.id = m.official_id where o.ittf_ump_id in ('24066','24991') and m.part = 'x') <> 2
  then raise exception 'новые люди не заведены'; end if;
end $$;
