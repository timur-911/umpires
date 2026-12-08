-- Решение владельца 08.12.2026 (уточняет core_badge_at_selection): категория судьи — на дату начала
-- турнира, а не отбора: отбор на Олимпиаду или Азиаду идёт за год–полтора, категория успевает измениться.
-- GB — по последнему списку Gold Badge, опубликованному до начала турнира; иначе — по истории на дату начала.
-- От смены даты меняются две строки; ни одна другая не расходится с правилом.
update core.assignments a set badge_at_event = 'BB', updated_at = now()
where a.site_part='ua' and a.site_idx in (897, 1066) and a.badge_at_event='WB';

do $$
begin
  if (select count(*) from core.assignments where site_part='ua' and site_idx in (897,1066) and badge_at_event='BB') <> 2
  then raise exception 'ожидалось 2 исправленных назначения'; end if;
end $$;
