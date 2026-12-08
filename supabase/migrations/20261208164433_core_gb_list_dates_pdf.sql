-- Владелец 08.12.2026: дата публикации списка Gold Badge — дата создания PDF (метаданные CreationDate).
-- У 8 из 37 списков в core.sources.doc_date стояла дата на день позже: PDF созданы вечером по
-- европейскому времени, а дата была пересчитана в часовой пояс Алматы. Исправляются doc_date и
-- дата в названии, а в core.official_categories — границы периодов с точностью 'list', взятые из
-- этих списков (date_from/date_to и from/to_not_after = дата списка; from/to_not_before = дата
-- предыдущего списка + 1). Точные даты (precision 'day'), совпавшие случайно, не трогаются.
-- Порядок: сначала конец предыдущего периода, затем начало следующего — иначе срабатывает
-- запрет пересечений official_cat_no_overlap.
create temp table _fix(id int, old date, new date) on commit drop;
insert into _fix values
 (74,'2022-08-06','2022-08-05'),(81,'2023-06-07','2023-06-06'),(82,'2023-06-23','2023-06-22'),
 (84,'2023-12-20','2023-12-19'),(87,'2024-03-04','2024-03-03'),(89,'2024-05-02','2024-05-01'),
 (96,'2025-01-06','2025-01-05'),(103,'2025-11-04','2025-11-03');

update core.sources s set doc_date=f.new,
  title=replace(s.title, to_char(f.old,'DD.MM.YYYY'), to_char(f.new,'DD.MM.YYYY'))
from _fix f where s.id=f.id and s.doc_date=f.old and s.list_kind='gb_list';

update core.official_categories c set date_to=f.new, updated_at=now() from _fix f where c.to_precision='list' and c.date_to=f.old;
update core.official_categories c set date_from=f.new, updated_at=now() from _fix f where c.from_precision='list' and c.date_from=f.old;
update core.official_categories c set from_not_after=f.new from _fix f where c.from_precision='list' and c.from_not_after=f.old;
update core.official_categories c set to_not_after=f.new from _fix f where c.to_precision='list' and c.to_not_after=f.old;
update core.official_categories c set from_not_before=f.new+1 from _fix f where c.from_precision='list' and c.from_not_before=f.old+1;
update core.official_categories c set to_not_before=f.new+1 from _fix f where c.to_precision='list' and c.to_not_before=f.old+1;

do $$
declare n int;
begin
  select count(*) into n from core.sources s join _fix f on f.id=s.id where s.doc_date=f.new and s.title like '%'||to_char(f.new,'DD.MM.YYYY');
  if n <> 8 then raise exception 'исправлено списков: %, ожидалось 8', n; end if;
  select count(*) into n from core.official_categories c join _fix f on true
    where (c.from_precision='list' and f.old in (c.date_from,c.from_not_after)) or (c.to_precision='list' and f.old in (c.date_to,c.to_not_after));
  if n > 0 then raise exception 'осталось % границ со старыми датами', n; end if;
  select count(*) into n from core.official_categories a join core.official_categories b
    on b.official_id=a.official_id and b.line=a.line and b.seq=a.seq+1
    where a.date_to is not null and a.date_to<>b.date_from;
  if n > 0 then raise exception 'разрыв между смежными периодами: %', n; end if;
end $$;
