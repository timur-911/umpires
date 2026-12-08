-- Решение владельца 08.12.2026: на ITTF WORLD TEAM TABLE TENNIS CHAMPIONSHIPS FINALS LONDON 2026
-- (28 апреля – 10 мая) добавлена IU 12319 ARAUJO Celeste — судья, работала 28 апреля – 1 мая.
-- Источник — куратор (как у местных судей China Smash 2026, source site_idx 24).
-- Категория на момент турнира по core.official_categories: GB (с 07.2024).
with s as (
  insert into core.sources (source_type, publisher, title, site_idx, notes)
  values ('curator', 'UMPIR.ES curator',
          'ITTF World Team Championships Finals London 2026: ARAUJO Celeste, umpire, 28 April – 1 May (08.12.2026)',
          25,
          'Со слов владельца: IU 12319 ARAUJO Celeste работала на турнире судьёй 28.04–01.05.2026.')
  returning id
)
insert into core.assignments (event_id, official_id, role_code, badge_at_event, status, date_from, date_to, site_part, site_idx, source_id)
select e.id, o.id, 'Umpire', 'GB', 'assigned', date '2026-04-28', date '2026-05-01', 'ua', 1284, s.id
from s
join core.events e on e.site_idx = 51 and e.name = 'ITTF WORLD TEAM TABLE TENNIS CHAMPIONSHIPS FINALS LONDON 2026'
join core.officials o on o.ittf_ump_id = '12319';

do $$
begin
  if (select count(*) from core.assignments a join core.officials o on o.id=a.official_id
      where o.ittf_ump_id='12319' and a.site_part='ua' and a.site_idx=1284) <> 1
  then raise exception 'назначение ARAUJO не внесено'; end if;
end $$;
