-- Решение владельца 08.12.2026: категория судьи на турнире — на момент отбора, а не текущая.
-- Правило: GB — если судья есть в последнем списке Gold Badge, опубликованном до начала турнира
-- (sources.doc_date < events.date_start); иначе — категория по core.official_categories на дату отбора
-- (GB в истории без списка → BB). Дата отбора известна для четырёх источников (ETTU U21 08.05.2026,
-- ETTU Youth 18.04.2026, ATTU Asian Games 24.07.2025, Dakar 02.10.2026), для остальных — дата начала турнира.
-- Выгрузка ITTF/WTT даёт категорию на день снятия выгрузки, отсюда расхождения.
-- Не менялось: SHADRUNOV на London 2026 (ua 897) — в источнике WB, BB с 14.04.2026, позже отбора.
update core.assignments a set badge_at_event = v.nb, updated_at = now()
from (values
 (621,'BB','WB'),(632,'BB','WB'),(634,'BB','WB'),(629,'BB','WB'),
 (465,'BB','GB'),(582,'BB','WB'),(17,'BB','GB'),(392,'GB','BB'),
 (662,'BB','WB'),(651,'BB','WB'),(658,'BB','WB'),(870,'BB','WB'),
 (255,'GB','BB'),(891,'GB','BB'),(251,'BB','GB'),(257,'GB','BB'),(253,'BB','GB'),(250,'BB','GB'),
 (96,'BB','WB'),(47,'BB','WB'),(924,'BB','WB'),(932,'BB','WB'),
 (595,'BB','WB'),(592,'BB','WB'),(354,'BB','WB'),
 (1008,'BB','WB'),(982,'BB','WB'),(1010,'BB','WB'),(1007,'BB','WB'),(1011,'BB','WB'),
 (476,'BB','WB'),(345,'GB','BB'),(339,'GB','BB'),(1066,'BB','WB'),(1052,'GB','BB')
) as v(idx, ob, nb)
where a.site_part='ua' and a.site_idx=v.idx and a.badge_at_event=v.ob;

do $$
declare n int;
begin
  select count(*) into n from core.assignments a
  join (values (621,'WB'),(632,'WB'),(634,'WB'),(629,'WB'),(465,'GB'),(582,'WB'),(17,'GB'),(392,'BB'),
   (662,'WB'),(651,'WB'),(658,'WB'),(870,'WB'),(255,'BB'),(891,'BB'),(251,'GB'),(257,'BB'),(253,'GB'),(250,'GB'),
   (96,'WB'),(47,'WB'),(924,'WB'),(932,'WB'),(595,'WB'),(592,'WB'),(354,'WB'),
   (1008,'WB'),(982,'WB'),(1010,'WB'),(1007,'WB'),(1011,'WB'),(476,'WB'),(345,'BB'),(339,'BB'),(1066,'WB'),(1052,'BB')) v(idx,nb)
   on a.site_part='ua' and a.site_idx=v.idx and a.badge_at_event=v.nb;
  if n <> 35 then raise exception 'ожидалось 35 исправленных назначений, получено %', n; end if;
end $$;
