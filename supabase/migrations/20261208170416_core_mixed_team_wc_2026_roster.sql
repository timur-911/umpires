-- Решение владельца 08.12.2026, ITTF MIXED TEAM WORLD CUP 2026 (Chengdu, 29.11–06.12):
--   убрать IU 22113 ANDRÉ FERRA DE FIGUEIREDO MADUREIRA José и IU 16651 SOURI Mahta;
--   добавить IU 05016 XIE Ying (CHN), 1–5 декабря, категория на дату турнира — BB
--     (в последнем списке GB до турнира, 20.10.2026, её нет; BB с 19.09.2007);
--   MUGWANYA Ronald Rogers (02661) — до 6 декабря вместо 5-го.
-- Снятые назначения не удаляются, а получают status = 'withdrawn' и status_source_id — запись
-- о поправке куратора; build_ev() с этой миграции выводит на сайт только 'assigned' и 'worked'
-- (до неё все 1958 назначений были 'assigned', поэтому для остальных сборка не меняется).

do $$
declare d text := pg_get_functiondef('core.build_ev'::regproc);
begin
  if position($q$where a.site_part = 'ua')$q$ in d) = 0 or position($q$where a.site_part = 'ra')$q$ in d) = 0 then
    raise exception 'build_ev: не найдены условия ua/ra';
  end if;
  d := replace(d, $q$where a.site_part = 'ua')$q$, $q$where a.site_part = 'ua' and a.status in ('assigned', 'worked'))$q$);
  d := replace(d, $q$where a.site_part = 'ra')$q$, $q$where a.site_part = 'ra' and a.status in ('assigned', 'worked'))$q$);
  execute d;
end $$;

with s as (
  insert into core.sources (source_type, publisher, title, site_idx, notes)
  values ('curator', 'UMPIR.ES curator',
          'ITTF Mixed Team World Cup 2026: roster corrections — XIE Ying 1–5 December added, ANDRÉ FERRA DE FIGUEIREDO MADUREIRA and SOURI did not work, MUGWANYA until 6 December (08.12.2026)',
          26,
          'Со слов владельца 08.12.2026: убрать MADUREIRA (22113) и SOURI (16651), добавить XIE Ying (05016) 01–05.12, MUGWANYA (02661) до 06.12.')
  returning id
), w as (
  update core.assignments a set status = 'withdrawn', status_source_id = s.id, updated_at = now()
  from s, core.officials o
  where a.official_id = o.id and a.event_id = 153 and a.site_part = 'ua' and o.ittf_ump_id in ('22113','16651')
  returning a.id
)
insert into core.assignments (event_id, official_id, role_code, badge_at_event, status, date_from, date_to, site_part, site_idx, source_id)
select 153, o.id, 'Umpire', 'BB', 'assigned', date '2026-12-01', date '2026-12-05', 'ua', 1285, s.id
from s join core.officials o on o.ittf_ump_id = '05016';

update core.assignments a set date_to = date '2026-12-06', updated_at = now()
from core.officials o
where a.official_id = o.id and o.ittf_ump_id = '02661' and a.event_id = 153 and a.site_part = 'ua' and a.date_to = date '2026-12-05';

do $$
declare n int;
begin
  select count(*) into n from core.assignments a join core.officials o on o.id=a.official_id
   where a.event_id=153 and a.site_part='ua' and o.ittf_ump_id in ('22113','16651') and a.status='withdrawn';
  if n <> 2 then raise exception 'снято %, ожидалось 2', n; end if;
  select count(*) into n from core.assignments a join core.officials o on o.id=a.official_id
   where a.event_id=153 and o.ittf_ump_id='05016' and a.site_idx=1285;
  if n <> 1 then raise exception 'XIE Ying не добавлена'; end if;
  select count(*) into n from core.assignments a join core.officials o on o.id=a.official_id
   where a.event_id=153 and o.ittf_ump_id='02661' and a.date_to=date '2026-12-06';
  if n <> 1 then raise exception 'MUGWANYA не продлён'; end if;
  if (select count(*) from core.assignments where event_id=153 and site_part='ua' and status in ('assigned','worked'))
     <> (select count(*) from core.assignments where event_id=153 and site_part='ua') - 2 then
    raise exception 'неожиданный состав назначений';
  end if;
end $$;
