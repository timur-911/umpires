-- Решение владельца 12.12.2026, WTT STAR CONTENDER ASTANA 2026 (15–20.09.2026):
-- позиция 4 расписания судей на 20.09.2026 (источник site_idx 30) — «AL HAMED Mohamed (KSA)» верно;
-- Osman ALARIFIE (IU 16941, из выгрузки назначений) заменить на него.
-- ALARIFIE не удаляется: status = 'withdrawn', status_source_id — то же расписание (site_idx 30).
-- AL HAMED Mohamed в базе нет — заводится дополнительным (EV.x, KSA, номер IU неизвестен, категория UNK).

update core.assignments a set status = 'withdrawn',
       status_source_id = (select id from core.sources where site_idx = 30), updated_at = now()
from core.officials o, core.events e
where a.official_id = o.id and a.event_id = e.id and e.site_idx = 121 and e.name = 'WTT STAR CONTENDER ASTANA 2026'
  and a.site_part = 'ua' and o.ittf_ump_id = '16941' and a.status = 'assigned';

with ins as (
  insert into core.officials (family_name, first_name, notes)
  values ('AL HAMED', 'Mohamed', 'Судья WTT Star Contender Astana 2026 (Саудовская Аравия), из расписания 20.09.2026, загруженного куратором; номер IU неизвестен')
  returning id)
, ca as (
  insert into core.catalog_map (part, idx, official_id, extra)
  select 'x', (select max(idx) from core.catalog_map where part='x') + 1, ins.id,
         jsonb_build_object('csv','UNK','cidx',100,'code','KSA','cname','Saudi Arabia')
  from ins returning official_id)
, oa as (
  insert into core.official_associations (official_id, assc_id)
  select ca.official_id, a.id from ca join core.associations a on a.ittf_code='KSA'
  returning official_id)
insert into core.assignments (event_id, official_id, role_code, badge_at_event, status, site_part, site_idx, source_id)
select e.id, oa.official_id, 'Umpire', 'UNK', 'assigned', 'ua', 1299, (select id from core.sources where site_idx = 30)
from oa join core.events e on e.site_idx = 121 and e.name = 'WTT STAR CONTENDER ASTANA 2026';

do $$
declare n int;
begin
  select count(*) into n from core.assignments a join core.events e on e.id=a.event_id
   where e.site_idx=121 and a.site_part='ua' and a.status='assigned';
  if n <> 12 then raise exception 'на турнире % действующих назначений, ожидалось 12', n; end if;
  select count(*) into n from core.assignments a join core.events e on e.id=a.event_id join core.officials o on o.id=a.official_id
   where e.site_idx=121 and o.ittf_ump_id='16941' and a.status='withdrawn';
  if n <> 1 then raise exception 'ALARIFIE не снят'; end if;
end $$;
