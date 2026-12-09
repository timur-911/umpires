-- Решение владельца 09.12.2026: на WTT FINALS HONG KONG 2026 (9–13 декабря) добавлен IU 16030
-- LIM Shu Kei — судья, на весь турнир. Источник — куратор (как ARAUJO на London 2026, source site_idx 25).
-- Категория на дату начала турнира: BB (BB с 05.07.2024; в последнем списке GB до турнира, 20.10.2026, его нет).
with s as (
  insert into core.sources (source_type, publisher, title, site_idx, notes)
  values ('curator', 'UMPIR.ES curator',
          'WTT Finals Hong Kong 2026: LIM Shu Kei, umpire (09.12.2026)',
          27,
          'Со слов владельца: IU 16030 LIM Shu Kei работает на турнире судьёй.')
  returning id
)
insert into core.assignments (event_id, official_id, role_code, badge_at_event, status, site_part, site_idx, source_id)
select e.id, o.id, 'Umpire', 'BB', 'assigned', 'ua', 1286, s.id
from s
join core.events e on e.site_idx = 154 and e.name = 'WTT FINALS HONG KONG 2026'
join core.officials o on o.ittf_ump_id = '16030';

do $$
begin
  if (select count(*) from core.assignments a join core.officials o on o.id=a.official_id
      where o.ittf_ump_id='16030' and a.site_part='ua' and a.site_idx=1286) <> 1
  then raise exception 'назначение LIM Shu Kei не внесено'; end if;
end $$;
