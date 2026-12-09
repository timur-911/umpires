-- Решение владельца 09.12.2026: на WTT FINALS HONG KONG 2026 (9–13 декабря) добавлен IU 16129
-- LEE Pak Hong — судья, на весь турнир. Источник — куратор.
-- Категория на дату начала турнира: BB (BB с 01.11.2019; в последнем списке GB до турнира, 20.10.2026, его нет).
with s as (
  insert into core.sources (source_type, publisher, title, site_idx, notes)
  values ('curator', 'UMPIR.ES curator',
          'WTT Finals Hong Kong 2026: LEE Pak Hong, umpire (09.12.2026)',
          29,
          'Со слов владельца: IU 16129 LEE Pak Hong работает на турнире судьёй.')
  returning id
)
insert into core.assignments (event_id, official_id, role_code, badge_at_event, status, site_part, site_idx, source_id)
select e.id, o.id, 'Umpire', 'BB', 'assigned', 'ua', 1288, s.id
from s
join core.events e on e.site_idx = 154 and e.name = 'WTT FINALS HONG KONG 2026'
join core.officials o on o.ittf_ump_id = '16129';

do $$
begin
  if (select count(*) from core.assignments a join core.officials o on o.id=a.official_id
      where o.ittf_ump_id='16129' and a.site_part='ua' and a.site_idx=1288) <> 1
  then raise exception 'назначение LEE Pak Hong не внесено'; end if;
end $$;
