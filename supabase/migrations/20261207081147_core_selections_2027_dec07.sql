-- UMPIR.ES — назначения на турниры 2027 года (просьба владельца 07.12.2026).
-- Источник — выгрузка назначений 20261207130053_umpires.csv / _referees.csv (папка владельца
-- Umpires_DB/umpire_selections), только строки 2027 года и только Approved: 73 судьи и 19 рефери.
-- 14 назначений на FISU World University Games 2027 в базе уже были и совпадают построчно —
-- не трогаются. Вносятся 59 назначений судей и 19 — рефери на 11 турниров января–февраля.
-- «WTT CHAMPIONS ASIA 2027» с датами 19–24.01 в выгрузке — это WTT Champions Shanghai 2027
-- календаря WTT (те же даты); в сентябре есть отдельный WTT Champions Asia 2027 (место TBC).
-- Шесть человек в наших списках не нашлись — заводятся как дополнительные (EV.x):
-- пятеро White Badge без известного нам номера IU и один национальный судья.
-- Люди указаны позицией в справочнике на 07.12.2026 (o — DATA.o, x — EV.x, ir — EV.ir).
-- Сопоставление имён — по нормализованным фамилии и имени; спорные случаи — в claude/data-log.md.

-- новые люди
with p(fam, first, code, csv) as (values
  ('HERCKENS','Nicolas','BEL','WB'), ('SADGAL','Anass','MAR','WB'), ('KWACK','Jinkyoung','KOR','WB'),
  ('JEON','Eun Jeong','KOR','WB'), ('BRIERE','Stefan','FRA','WB'), ('ZELENKA','Ondrej','CZE','NU')),
ins as (
  insert into core.officials (family_name, first_name, source_id, notes)
  select fam, first, 43, 'Из выгрузки назначений 07.12.2026 (WTT 2027); номер IU нам неизвестен' from p
  returning id, family_name, first_name)
insert into core.catalog_map (part, idx, official_id, extra)
select 'x', (select max(idx) from core.catalog_map where part = 'x') + row_number() over (order by p.fam, p.first), ins.id,
       jsonb_build_object('csv', p.csv, 'cidx', coalesce(case when a.site_idx < 124 then a.site_idx end, -1),
                          'cname', a.name_en, 'code', p.code)
from ins join p on p.fam = ins.family_name and p.first = ins.first_name
join core.associations a on a.ittf_code = p.code;

create temp table _sel(seq int, part text, ev text, s date, e date, role text, badge text, rk text, rv text) on commit drop;
insert into _sel values
(0,'ua','WTT CHAMPIONS SHANGHAI 2027','2027-01-19','2027-01-24','Umpire','BB','x','33'),
(1,'ua','WTT CHAMPIONS SHANGHAI 2027','2027-01-19','2027-01-24','Umpire','GB','o','1338'),
(2,'ua','WTT CHAMPIONS SHANGHAI 2027','2027-01-19','2027-01-24','Umpire','GB','o','219'),
(3,'ua','WTT CONTENDER LILLE 2027','2027-02-02','2027-02-07','Umpire','WB','new','HERCKENS Nicolas'),
(4,'ua','WTT CONTENDER LILLE 2027','2027-02-02','2027-02-07','Umpire','WB','o','1354'),
(5,'ua','WTT CONTENDER LILLE 2027','2027-02-02','2027-02-07','Umpire','WB','o','418'),
(6,'ua','WTT CONTENDER LILLE 2027','2027-02-02','2027-02-07','Umpire','BB','o','738'),
(7,'ua','WTT FEEDER CAPPADOCIA 2027','2027-01-20','2027-01-24','Umpire','WB','o','710'),
(8,'ua','WTT FEEDER CAPPADOCIA 2027','2027-01-20','2027-01-24','Umpire','BB','o','727'),
(9,'ua','WTT FEEDER DOHA 2027','2027-01-26','2027-01-30','Umpire','WB','o','567'),
(10,'ua','WTT FEEDER DOHA 2027','2027-01-26','2027-01-30','Umpire','BB','o','1457'),
(11,'ua','WTT FEEDER DOHA 2027','2027-01-26','2027-01-30','Umpire','BB','o','1571'),
(12,'ua','WTT FEEDER DOHA 2027','2027-01-26','2027-01-30','Umpire','WB','o','1567'),
(13,'ua','WTT FEEDER VADODARA 2027','2027-01-08','2027-01-12','Umpire','BB','o','288'),
(14,'ua','WTT YOUTH CONTENDER DOHA 2027','2027-01-18','2027-01-21','Umpire','WB','new','SADGAL Anass'),
(15,'ua','WTT YOUTH CONTENDER DOHA 2027','2027-01-18','2027-01-21','Umpire','WB','o','1322'),
(16,'ua','WTT YOUTH CONTENDER DOHA 2027','2027-01-18','2027-01-21','Umpire','BBP','o','1299'),
(17,'ua','WTT YOUTH CONTENDER DOHA 2027','2027-01-18','2027-01-21','Umpire','BB','o','939'),
(18,'ua','WTT YOUTH CONTENDER DOHA 2027','2027-01-18','2027-01-21','Umpire','BBP','o','586'),
(19,'ua','WTT YOUTH CONTENDER DOHA 2027','2027-01-18','2027-01-21','Umpire','BB','o','407'),
(20,'ua','WTT YOUTH CONTENDER GURUGRAM 2027','2027-02-02','2027-02-05','Umpire','WB','o','914'),
(21,'ua','WTT YOUTH CONTENDER GURUGRAM 2027','2027-02-02','2027-02-05','Umpire','WB','new','KWACK Jinkyoung'),
(22,'ua','WTT YOUTH CONTENDER GURUGRAM 2027','2027-02-02','2027-02-05','Umpire','WB','new','JEON Eun Jeong'),
(23,'ua','WTT YOUTH CONTENDER GURUGRAM 2027','2027-02-02','2027-02-05','Umpire','WB','o','1143'),
(24,'ua','WTT YOUTH CONTENDER LINZ 2027','2027-01-07','2027-01-10','Umpire','BB','o','274'),
(25,'ua','WTT YOUTH CONTENDER LINZ 2027','2027-01-07','2027-01-10','Umpire','BB','o','162'),
(26,'ua','WTT YOUTH CONTENDER LINZ 2027','2027-01-07','2027-01-10','Umpire','WB','o','775'),
(27,'ua','WTT YOUTH CONTENDER LINZ 2027','2027-01-07','2027-01-10','Umpire','WB','o','206'),
(28,'ua','WTT YOUTH CONTENDER LINZ 2027','2027-01-07','2027-01-10','Umpire','WB','o','721'),
(29,'ua','WTT YOUTH CONTENDER LINZ 2027','2027-01-07','2027-01-10','Umpire','WB','o','1354'),
(30,'ua','WTT YOUTH CONTENDER LINZ 2027','2027-01-07','2027-01-10','Umpire','WB','o','1316'),
(31,'ua','WTT YOUTH CONTENDER LINZ 2027','2027-01-07','2027-01-10','Umpire','WB','o','1419'),
(32,'ua','WTT YOUTH CONTENDER LINZ 2027','2027-01-07','2027-01-10','Umpire','BBP','o','371'),
(33,'ua','WTT YOUTH CONTENDER LINZ 2027','2027-01-07','2027-01-10','Umpire','BB','o','1457'),
(34,'ua','WTT YOUTH CONTENDER LINZ 2027','2027-01-07','2027-01-10','Umpire','WB','o','602'),
(35,'ua','WTT YOUTH CONTENDER LINZ 2027','2027-01-07','2027-01-10','Umpire','BBP','o','1345'),
(36,'ua','WTT YOUTH CONTENDER LINZ 2027','2027-01-07','2027-01-10','Umpire','BBP','o','968'),
(37,'ua','WTT YOUTH CONTENDER LINZ 2027','2027-01-07','2027-01-10','Umpire','NU','x','21'),
(38,'ua','WTT YOUTH CONTENDER LINZ 2027','2027-01-07','2027-01-10','Umpire','BB','o','1089'),
(39,'ua','WTT YOUTH CONTENDER LINZ 2027','2027-01-07','2027-01-10','Umpire','WB','o','118'),
(40,'ua','WTT YOUTH CONTENDER LINZ 2027','2027-01-07','2027-01-10','Umpire','WB','new','BRIERE Stefan'),
(41,'ua','WTT YOUTH CONTENDER LINZ 2027','2027-01-07','2027-01-10','Umpire','WB','o','1262'),
(42,'ua','WTT YOUTH CONTENDER LINZ 2027','2027-01-07','2027-01-10','Umpire','WB','o','1501'),
(43,'ua','WTT YOUTH CONTENDER LINZ 2027','2027-01-07','2027-01-10','Umpire','BBP','o','333'),
(44,'ua','WTT YOUTH CONTENDER LINZ 2027','2027-01-07','2027-01-10','Umpire','WB','o','610'),
(45,'ua','WTT YOUTH CONTENDER LINZ 2027','2027-01-07','2027-01-10','Umpire','NU','new','ZELENKA Ondrej'),
(46,'ua','WTT YOUTH CONTENDER MANAMA 2027','2027-01-13','2027-01-16','Umpire','WB','new','SADGAL Anass'),
(47,'ua','WTT YOUTH CONTENDER MANAMA 2027','2027-01-13','2027-01-16','Umpire','BB','o','163'),
(48,'ua','WTT YOUTH CONTENDER MANAMA 2027','2027-01-13','2027-01-16','Umpire','WB','o','902'),
(49,'ua','WTT YOUTH CONTENDER MANAMA 2027','2027-01-13','2027-01-16','Umpire','WB','o','52'),
(50,'ua','WTT YOUTH CONTENDER MANAMA 2027','2027-01-13','2027-01-16','Umpire','BBP','o','57'),
(51,'ua','WTT YOUTH CONTENDER VADODARA 2027','2027-01-03','2027-01-06','Umpire','WB','o','936'),
(52,'ua','WTT YOUTH CONTENDER VADODARA 2027','2027-01-03','2027-01-06','Umpire','BB','o','288'),
(53,'ua','WTT YOUTH STAR CONTENDER DOHA 2027','2027-01-22','2027-01-24','Umpire','WB','new','SADGAL Anass'),
(54,'ua','WTT YOUTH STAR CONTENDER DOHA 2027','2027-01-22','2027-01-24','Umpire','WB','o','1322'),
(55,'ua','WTT YOUTH STAR CONTENDER DOHA 2027','2027-01-22','2027-01-24','Umpire','BBP','o','1299'),
(56,'ua','WTT YOUTH STAR CONTENDER DOHA 2027','2027-01-22','2027-01-24','Umpire','BB','o','939'),
(57,'ua','WTT YOUTH STAR CONTENDER DOHA 2027','2027-01-22','2027-01-24','Umpire','BBP','o','586'),
(58,'ua','WTT YOUTH STAR CONTENDER DOHA 2027','2027-01-22','2027-01-24','Umpire','BB','o','407'),
(0,'ra','WTT YOUTH CONTENDER GURUGRAM 2027','2027-02-02','2027-02-05','Deputy Referee',null,'ir','72'),
(1,'ra','WTT YOUTH CONTENDER GURUGRAM 2027','2027-02-02','2027-02-05','Referee',null,'ir','75'),
(2,'ra','WTT FEEDER DOHA 2027','2027-01-26','2027-01-30','Referee',null,'ir','95'),
(3,'ra','WTT FEEDER DOHA 2027','2027-01-26','2027-01-30','Deputy Referee',null,'ir','30'),
(4,'ra','WTT YOUTH STAR CONTENDER DOHA 2027','2027-01-22','2027-01-24','Deputy Referee',null,'ir','95'),
(5,'ra','WTT YOUTH STAR CONTENDER DOHA 2027','2027-01-22','2027-01-24','Referee',null,'ir','30'),
(6,'ra','WTT FEEDER CAPPADOCIA 2027','2027-01-20','2027-01-24','Referee',null,'ir','77'),
(7,'ra','WTT FEEDER CAPPADOCIA 2027','2027-01-20','2027-01-24','Deputy Referee',null,'o','1072'),
(8,'ra','WTT YOUTH CONTENDER DOHA 2027','2027-01-18','2027-01-21','Referee',null,'ir','95'),
(9,'ra','WTT YOUTH CONTENDER DOHA 2027','2027-01-18','2027-01-21','Deputy Referee',null,'ir','30'),
(10,'ra','WTT YOUTH CONTENDER MANAMA 2027','2027-01-13','2027-01-16','Referee',null,'ir','42'),
(11,'ra','WTT YOUTH CONTENDER MANAMA 2027','2027-01-13','2027-01-16','Deputy Referee',null,'o','950'),
(12,'ra','WTT FEEDER VADODARA 2027','2027-01-08','2027-01-12','Referee',null,'ir','52'),
(13,'ra','WTT FEEDER VADODARA 2027','2027-01-08','2027-01-12','Deputy Referee',null,'ir','73'),
(14,'ra','WTT YOUTH CONTENDER LINZ 2027','2027-01-07','2027-01-10','Referee',null,'ir','92'),
(15,'ra','WTT YOUTH CONTENDER LINZ 2027','2027-01-07','2027-01-10','Deputy Referee',null,'o','1335'),
(16,'ra','WTT YOUTH CONTENDER VADODARA 2027','2027-01-03','2027-01-06','Referee',null,'ir','73'),
(17,'ra','WTT YOUTH CONTENDER VADODARA 2027','2027-01-03','2027-01-06','Deputy Referee',null,'ir','52'),
(18,'ra','WTT CONTENDER LILLE 2027','2027-02-02','2027-02-07','Referee',null,'ir','110');

with r as (
  select s.*, e.id as event_id,
    case s.rk when 'o'  then (select official_id from core.v_site_o  where pos = s.rv::int)
              when 'x'  then (select official_id from core.v_site_x  where pos = s.rv::int)
              when 'ir' then (select official_id from core.v_site_ir where pos = s.rv::int)
              when 'new' then (select f.id from core.officials f where f.family_name || ' ' || f.first_name = s.rv and f.source_id = 43
                                 and f.notes like 'Из выгрузки назначений 07.12.2026%') end as official_id
  from _sel s join core.events e on e.name = s.ev and e.date_start = s.s and e.date_end = s.e)
insert into core.assignments (event_id, official_id, role_code, badge_at_event, status, source_id, site_part, site_idx)
select r.event_id, r.official_id, r.role, r.badge, 'assigned', 43, r.part,
       (select max(site_idx) from core.assignments where site_part = r.part) + 1 + r.seq
from r;

do $$
declare n int;
begin
  select count(*) into n from core.assignments a join core.events e on e.id = a.event_id
   where e.site_idx between 163 and 350;
  if n <> 78 then raise exception 'ожидалось 78 назначений на турниры 2027, внесено %', n; end if;
  select count(*) into n from core.assignments a join core.events e on e.id = a.event_id
   where e.site_idx between 163 and 350 and a.official_id is null;
  if n > 0 then raise exception 'у % назначений не нашёлся человек', n; end if;
  select count(*) into n from core.catalog_map where part = 'x' and idx > 308;
  if n <> 6 then raise exception 'ожидалось 6 новых дополнительных, а их %', n; end if;
  select count(*) into n from core.assignments where site_part = 'ua'; if n <> 1225 + 59 then raise exception 'ua: %', n; end if;
  select count(*) into n from core.assignments where site_part = 'ra'; if n <> 303 + 19 then raise exception 'ra: %', n; end if;
end $$;
