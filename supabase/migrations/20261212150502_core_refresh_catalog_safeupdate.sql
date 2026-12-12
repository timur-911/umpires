-- Одобрение заявки с сайта (public.apply_submission через PostgREST) падало с «DELETE requires a WHERE clause»:
-- в сессиях API действует расширение safeupdate, а core.refresh_catalog_built() очищал таблицу сборки
-- командой delete без where. Через MCP/миграции это не проявлялось. Добавляем явное «where true».
do $$
declare d text; n int;
begin
  d := pg_get_functiondef('core.refresh_catalog_built()'::regprocedure);
  n := (length(d) - length(replace(d, 'delete from core.catalog_built;', ''))) / length('delete from core.catalog_built;');
  if n <> 1 then raise exception 'refresh_catalog_built: ожидалось одно «delete from core.catalog_built;», найдено %', n; end if;
  execute replace(d, 'delete from core.catalog_built;', 'delete from core.catalog_built where true;');
end $$;
