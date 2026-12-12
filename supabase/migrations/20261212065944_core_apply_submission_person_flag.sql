-- Человек, заведённый заявкой «Add an umpire» без турнира, получает в EV.x флаг 4: сайт выводит
-- дополнительных людей только с назначениями или с флагом, иначе новый национальный судья был бы невидим.
do $$
declare d text; a text;
begin
  d := pg_get_functiondef('core.sub_person(jsonb,bigint)'::regprocedure);
  a := $q$            'iux', v_iu::int)));
  created := true;$q$;
  if position(a in d) = 0 then raise exception 'sub_person: фрагмент не найден'; end if;
  d := replace(d, a, $q$            'iux', v_iu::int, 'flag', case when r->>'act' = 'person' then 4 end)));
  created := true;$q$);
  a := $q$'cname', a.name_en, 'code', v_cc, 'iux', v_iu::int)));
      note := 'номер есть в базе, человек выведен на сайт';$q$;
  if position(a in d) = 0 then raise exception 'sub_person: фрагмент 2 не найден'; end if;
  d := replace(d, a, $q$'cname', a.name_en, 'code', v_cc, 'iux', v_iu::int, 'flag', case when r->>'act' = 'person' then 4 end)));
      note := 'номер есть в базе, человек выведен на сайт';$q$);
  execute d;
end $$;
