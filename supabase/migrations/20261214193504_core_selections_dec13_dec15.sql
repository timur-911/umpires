-- Выгрузки назначений 13.12.2026 (20261213130601) и 15.12.2026 (20261215002752), решения владельца 15.12.2026.
-- 1) Caracas: в выгрузке 13.12 — два рефери на WTT YOUTH CONTENDER CARACAS 2027 (10–13.02.2027), Approved:
--    MEDINA Juan (VEN, IR 99083) — Referee, FLOREZ Hernan (COL, IR 22249) — Deputy Referee. Источник 43.
-- 2) В выгрузке 15.12 целиком нет WTT YOUTH CONTENDER RIYADH 2026 (site_idx 39) и ITTF WORLD PARA FUTURE
--    AMMAN 2026 (site_idx 110). Владелец: «турниры, скорее всего, отменены — назначения снять».
--    Все 9 назначений получают status = 'withdrawn' (не удаляются), status_source_id — новая запись куратора.
-- 3) Смена текущих категорий у 15 судей в выгрузке 15.12 не вносится (категория на турнире — на дату начала).
insert into core.assignments (event_id, official_id, role_code, status, site_part, site_idx, source_id)
select e.id, o.id, v.role, 'assigned', 'ra', (select max(site_idx) from core.assignments where site_part = 'ra') + v.n, 43
from (values (1, '99083', 'Referee'), (2, '22249', 'Deputy Referee')) v(n, ir, role)
join core.officials o on o.ittf_ref_id = v.ir
join core.events e on e.site_idx = 179 and e.name = 'WTT YOUTH CONTENDER CARACAS 2027';

with s as (
  insert into core.sources (source_type, publisher, title, site_idx, notes)
  values ('curator', 'UMPIR.ES curator',
          'Selections withdrawn: WTT Youth Contender Riyadh 2026 and ITTF World Para Future Amman 2026 are no longer in the ITTF/WTT selections export of 15.12.2026; probably cancelled (curator)',
          (select max(site_idx) + 1 from core.sources),
          'Решение владельца 15.12.2026: оба турнира целиком пропали из выгрузки 20261215002752 — назначения снять')
  returning id)
update core.assignments a set status = 'withdrawn', status_source_id = s.id, updated_at = now()
from s, core.events e
where a.event_id = e.id and e.site_idx in (39, 110) and a.status in ('assigned', 'worked')
  and e.name in ('WTT YOUTH CONTENDER RIYADH 2026', 'ITTF WORLD PARA FUTURE AMMAN 2026');

do $$
begin
  if (select count(*) from core.assignments a join core.events e on e.id = a.event_id where e.site_idx = 179 and a.status = 'assigned') <> 2
  then raise exception 'Caracas: ожидалось 2 назначения'; end if;
  if (select count(*) from core.assignments a join core.events e on e.id = a.event_id where e.site_idx in (39, 110) and a.status = 'withdrawn') <> 9
  then raise exception 'Riyadh/Amman: ожидалось 9 снятых назначений'; end if;
  if exists (select 1 from core.assignments a join core.events e on e.id = a.event_id where e.site_idx in (39, 110) and a.status in ('assigned','worked'))
  then raise exception 'Riyadh/Amman: остались действующие назначения'; end if;
end $$;
