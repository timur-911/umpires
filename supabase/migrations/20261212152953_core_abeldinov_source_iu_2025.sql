-- Источник номера IU 24447 ABELDINOV Adil (владелец 12.12.2026): «Active International Umpires as at 01/07/2025»
-- (файл Судейство НТ/Umpires_Lists/Active-IUs-01_07_2025.pdf, PDF создан 02.07.2025), строка
-- «24447 ABELDINOV Adil Kazakhstan». В списке 01.01.2026 его нет — отсюда «неактивный».
-- Источник — общий core.sources 39 (IU register 01.11.2022 and List of Active International Umpires 2025).
do $$
declare v_id bigint;
begin
  select id into v_id from core.officials where ittf_ump_id = '24447' and family_name = 'ABELDINOV';
  if v_id is null then raise exception 'IU 24447 ABELDINOV не найден'; end if;
  update core.officials set source_id = 39, updated_at = now(),
         notes = replace(notes, 'IU 24447, неактивный — со слов владельца 12.12.2026',
                 'IU 24447 — список Active International Umpires 01.07.2025 (строка «24447 ABELDINOV Adil Kazakhstan»); в списке 01.01.2026 нет — неактивный')
   where id = v_id;
  update core.official_categories set updated_at = now(),
         notes = 'WB с года IU по номеру; в списке активных IU 01.07.2025 есть, в списке 01.01.2026 нет — текущая категория неизвестна'
   where official_id = v_id and line = 'ump' and cat_code = 'WB';
  if not found then raise exception 'период WB не найден'; end if;
end $$;
