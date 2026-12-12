-- Решение владельца 12.12.2026: турнир ITTF World Table Tennis Championships Finals Doha 2025 (site_idx 351)
-- должен видеть только куратор. Новая отметка core.events.curator_only; core.build_ev() отдаёт их номера
-- в EV.hid, сайт скрывает такие турниры от посетителей (страница, списки, профили, генератор страниц).
-- Данные при этом остаются в публичном справочнике — скрытие только на уровне показа, как у ещё
-- не опубликованных назначений.
alter table core.events add column if not exists curator_only boolean not null default false;
update core.events set curator_only = true where site_idx = 351 and name = 'ITTF WORLD TABLE TENNIS CHAMPIONSHIPS FINALS DOHA 2025';

do $$
declare d text; a text := 'select jsonb_build_object(';
begin
  if (select count(*) from core.events where curator_only) <> 1 then raise exception 'ожидался один скрытый турнир'; end if;
  d := pg_get_functiondef('core.build_ev()'::regprocedure);
  if position(a in d) = 0 or position('''hid''' in d) > 0 then raise exception 'build_ev: фрагмент не найден или hid уже есть'; end if;
  execute replace(d, a, a || E'\n  ''hid'', (select coalesce(jsonb_agg(e.site_idx order by e.site_idx), ''[]''::jsonb) from core.events e where e.curator_only and e.site_idx is not null),');
end $$;
