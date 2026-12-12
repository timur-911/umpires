-- Решение владельца 12.12.2026: завести турнир ITTF World Table Tennis Championships Finals Doha 2025
-- (WTT, eventId 3108: 17–25.05.2025, Lusail Sports Arena, Doha, Qatar) — первый турнир сайта раньше 2026 года,
-- для проверки разбора списков судей. Город — Doha (как на странице WTT).
with s as (
  insert into core.sources (source_type, publisher, title, site_idx, url, notes)
  values ('other', 'World Table Tennis', 'Event information: ITTF World Table Tennis Championships Finals Doha 2025', 31,
          'https://www.worldtabletennis.com/eventInfo?eventId=3108', 'Страница турнира на сайте WTT, eventId 3108; заведено по просьбе владельца 12.12.2026')
  returning id)
insert into core.events (name, date_start, date_end, event_type, organizer_id, city_id, site_idx, source_id)
select 'ITTF WORLD TABLE TENNIS CHAMPIONSHIPS FINALS DOHA 2025', date '2025-05-17', date '2025-05-25', 'ittf', 1, 25, 351, s.id from s;

do $$
begin
  if (select count(*) from core.events where site_idx = 351 and name = 'ITTF WORLD TABLE TENNIS CHAMPIONSHIPS FINALS DOHA 2025') <> 1
  then raise exception 'турнир не заведён'; end if;
end $$;
