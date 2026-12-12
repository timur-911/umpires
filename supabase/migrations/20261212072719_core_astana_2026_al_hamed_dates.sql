-- Со слов владельца 12.12.2026: Mohamed AL HAMED (KSA) не работал в последний день
-- WTT STAR CONTENDER ASTANA 2026 (15–20.09.2026) — личные даты назначения 15–19.09.2026.
update core.assignments a set date_from = date '2026-09-15', date_to = date '2026-09-19', updated_at = now()
from core.officials o, core.events e
where a.official_id = o.id and a.event_id = e.id and e.site_idx = 121 and e.name = 'WTT STAR CONTENDER ASTANA 2026'
  and o.family_name = 'AL HAMED' and o.first_name = 'Mohamed' and a.site_part = 'ua' and a.status = 'assigned';

do $$
begin
  if (select count(*) from core.assignments a join core.officials o on o.id = a.official_id
      where o.family_name = 'AL HAMED' and a.date_to = date '2026-09-19' and a.date_from = date '2026-09-15') <> 1
  then raise exception 'ожидалось 1 изменённое назначение'; end if;
end $$;
