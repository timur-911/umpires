-- Со слов владельца 12.12.2026: ABELDINOV Adil (KAZ, заведён 12.12.2026 из расписания WTT Star Contender
-- Astana 2026, EV.x) — IU 24447, неактивный (в активном списке IU 01.01.2026 его нет). Как у прочих
-- неактивных IU (CONDORI CASTRO 18803, VIEIRA TEOFILO 22217, BARBOSA REIS NOGUEIRA 22840): номер у человека
-- и в EV.x (iux), период WB с года по номеру с неизвестным концом (правило White Badge), на турнире — NU.
do $$
declare v_id bigint;
begin
  select o.id into v_id from core.officials o join core.catalog_map m on m.official_id = o.id and m.part = 'x'
   where o.family_name = 'ABELDINOV' and o.first_name = 'Adil' and o.ittf_ump_id is null;
  if v_id is null then raise exception 'ABELDINOV Adil не найден'; end if;
  if exists (select 1 from core.officials where ittf_ump_id = '24447') then raise exception 'IU 24447 уже занят'; end if;

  update core.officials set ittf_ump_id = '24447', updated_at = now(),
         notes = notes || '; IU 24447, неактивный — со слов владельца 12.12.2026'
   where id = v_id;
  update core.catalog_map set extra = extra || jsonb_build_object('iux', 24447, 'csv', 'NU')
   where official_id = v_id and part = 'x';
  insert into core.official_categories (official_id, cat_code, line, date_from, from_precision, source_id, notes, seq, end_unknown,
                                        from_not_before, from_not_after, to_not_before)
  values (v_id, 'WB', 'ump', date '2024-01-01', 'year', 39,
          'WB с года IU по номеру; текущая категория неизвестна (нет в активном списке IU 2026; со слов владельца — неактивный)',
          1, true, date '2024-01-01', date '2024-12-31', date '2024-01-02');
  update core.assignments a set badge_at_event = 'NU', updated_at = now()
   from core.events e where a.event_id = e.id and e.site_idx = 121 and a.official_id = v_id and a.site_part = 'ua';
  if not found then raise exception 'назначение на Астане не найдено'; end if;
end $$;
