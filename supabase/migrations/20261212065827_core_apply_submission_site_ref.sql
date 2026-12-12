-- Ссылка на человека в строке заявки — позиция в справочнике сайта (DATA.o / EV.x / EV.ir), как её
-- видит браузер, а не catalog_map.idx (у EV.x позиция и idx расходятся). Для EV.x сверяется фамилия:
-- если справочник сдвинулся, пока модератор смотрел заявку, внесение останавливается.
create or replace function core.site_ref(p_ref text, p_fam text default null)
returns bigint language plpgsql stable set search_path = '' as $$
declare v_part text := split_part(p_ref, ':', 1); v_pos int := nullif(split_part(p_ref, ':', 2), '')::int; v_id bigint; v_sur text;
begin
  if v_part = 'o' then select official_id into v_id from core.v_site_o where pos = v_pos;
  elsif v_part = 'ir' then select official_id into v_id from core.v_site_ir where pos = v_pos;
  elsif v_part = 'x' then
    select official_id, sur into v_id, v_sur from core.v_site_x where pos = v_pos;
    if v_id is not null and nullif(trim(p_fam), '') is not null and upper(v_sur) <> upper(trim(p_fam)) then
      raise exception 'справочник изменился (позиция % — %, а не %), обновите страницу', p_ref, v_sur, p_fam;
    end if;
  end if;
  if v_id is null then raise exception 'нет позиции справочника %', p_ref; end if;
  return v_id;
end $$;
revoke all on function core.site_ref(text, text) from public;

do $$
declare d text; a text; b text;
begin
  d := pg_get_functiondef('core.sub_person(jsonb,bigint)'::regprocedure);
  a := $q$    select m.official_id into official_id from core.catalog_map m
     where m.part = split_part(v_ref, ':', 1) and m.idx = split_part(v_ref, ':', 2)::int;
    if official_id is null then raise exception 'нет позиции справочника %', v_ref; end if;$q$;
  if position(a in d) = 0 then raise exception 'sub_person: фрагмент не найден'; end if;
  execute replace(d, a, $q$    official_id := core.site_ref(v_ref, v_fam);$q$);

  d := pg_get_functiondef('public.apply_submission(uuid,jsonb)'::regprocedure);
  b := $q$      select m.official_id as official_id into p from core.catalog_map m
       where nullif(r->>'ref', '') is not null and m.part = split_part(r->>'ref', ':', 1) and m.idx = split_part(r->>'ref', ':', 2)::int;
      if p.official_id is null then raise exception 'удаление: нет позиции справочника %', r->>'ref'; end if;$q$;
  if position(b in d) = 0 then raise exception 'apply_submission: фрагмент не найден'; end if;
  execute replace(d, b, $q$      select core.site_ref(r->>'ref', r->>'fam') as official_id into p;$q$);
end $$;
