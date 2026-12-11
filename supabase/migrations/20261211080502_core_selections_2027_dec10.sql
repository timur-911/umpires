-- Просьба владельца 11.12.2026 «обнови назначения судей из выгрузок». Последняя выгрузка —
-- umpire_selections/20261210233122_umpires.csv / _referees.csv (выгрузки 08.12 и 09.12 с ней совпадают).
-- По сравнению с внесённой 07.12 (20261207130053) прибавились две строки судей, рефери без изменений:
-- WTT FEEDER CAPPADOCIA 2027 (20–24.01.2027) — MAALEM IDRISS Mostafa (ALG) и TAHERIAN Bahareh (IRI), Approved.
-- Оба в базе однозначно: IU 10201 и IU 22024. Категория — по правилу claude/selection-badge-rules.md
-- на дату начала турнира: WB у обоих (в последнем списке GB до турнира, 20.10.2026, их нет).
-- Источник — тот же, что у остальных назначений из выгрузки (sources.id 43).
insert into core.assignments (event_id, official_id, role_code, badge_at_event, status, site_part, site_idx, source_id)
select e.id, o.id, 'Umpire', 'WB', 'assigned', 'ua', v.idx, 43
from (values ('10201',1289), ('22024',1290)) v(iu, idx)
join core.officials o on o.ittf_ump_id = v.iu
join core.events e on e.site_idx = 169 and e.name = 'WTT FEEDER CAPPADOCIA 2027';

do $$
begin
  if (select count(*) from core.assignments a join core.events e on e.id=a.event_id
      where e.site_idx=169 and a.site_part='ua' and a.site_idx in (1289,1290)) <> 2
  then raise exception 'внесено не 2 назначения'; end if;
end $$;
