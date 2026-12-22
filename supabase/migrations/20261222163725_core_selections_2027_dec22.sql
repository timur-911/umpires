-- Выгрузка назначений 22.12.2026 (20261222213634_umpires.csv / _referees.csv), просьба владельца
-- «обнови назначения судей». Против внесённой 15.12.2026 (20261215002752) только добавления, Approved:
-- WTT CONTENDER INDIA 2027 (site_idx 178, 09–14.02.2027) — 4 судьи, рефери RAMOS Rachel;
-- WTT YOUTH CONTENDER VILA REAL 2027 (site_idx 180, 16–19.02.2027) — 7 судей, рефери SILVA Carlos Alberto,
-- заместитель SAVVA Andreas. Все 14 человек однозначно найдены в базе (фамилия, имя, ассоциация).
-- Категория судьи — по claude/selection-badge-rules.md: BBP из выгрузки сохраняется, остальное — core.badge_at
-- на дату начала турнира. Источник 43.
create temp table _v(n int, ev int, part text, iu text, ir text, role text, csv text) on commit drop;
insert into _v values
 (1,178,'ua','16754',null,'Umpire','BBP'),   -- AL SALEEM Younis
 (2,178,'ua','22429',null,'Umpire','BBP'),   -- KAUDOOR Shrirama
 (3,178,'ua','12611',null,'Umpire','BB'),    -- KIM Mi Ji
 (4,178,'ua','06513',null,'Umpire','BB'),    -- WANG Luan Foon
 (5,180,'ua','24535',null,'Umpire','WB'),    -- ALWAHAIBI Thuraiya
 (6,180,'ua','18910',null,'Umpire','WB'),    -- BEJA-PUETZ Ana
 (7,180,'ua','14733',null,'Umpire','WB'),    -- BENCHOBOU Yassine
 (8,180,'ua','22941',null,'Umpire','WB'),    -- BERNARD Stephane
 (9,180,'ua','14308',null,'Umpire','WB'),    -- JOUETTE Patrice
 (10,180,'ua','20226',null,'Umpire','BBP'),  -- LUPION GARCIA Toni
 (11,180,'ua','24259',null,'Umpire','WB'),   -- PICCIRILLO Paolo
 (1,178,'ra',null,'13211','Referee',null),        -- RAMOS Rachel
 (2,180,'ra',null,'11186','Referee',null),        -- SILVA Carlos Alberto
 (3,180,'ra',null,'03130','Deputy Referee',null); -- SAVVA Andreas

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
      where e.site_idx in (178, 180) and a.status = 'assigned' and a.source_id = 43) <> 14
  then raise exception 'ожидалось 14 назначений'; end if;
end $$;
