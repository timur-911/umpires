/* light / dark switch after Olympics (curator 13.11.2026): follows the system until the visitor flips it, then remembers the choice in this browser */
const THEME_KEY="umpTheme";
try{const v=localStorage.getItem(THEME_KEY);if(v==="light"||v==="dark")document.documentElement.dataset.theme=v;}catch(_){}
const isDark=()=>{const d=document.documentElement.dataset.theme;return d?d==="dark":!!(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches);};
const themeSw=()=>{const d=isDark(),ru=typeof LANG!=="undefined"&&LANG==="ru";return `<button type="button" class="thsw${d?" dk":""}" id="themeSw" role="switch" aria-checked="${d}" aria-label="${ru?"Тёмная тема":"Dark theme"}" title="${d?(ru?"Светлая тема":"Light theme"):(ru?"Тёмная тема":"Dark theme")}"><span class="kn"></span><svg class="su" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="2.3" fill="none" stroke="currentColor" stroke-width="1.1"/><path d="M6 .6v1.5M6 9.9v1.5M.6 6h1.5M9.9 6h1.5M2.2 2.2l1 1M8.8 8.8l1 1M2.2 9.8l1-1M8.8 3.2l1-1" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/></svg><svg class="mo" viewBox="0 0 12 12" aria-hidden="true"><path d="M7.6 10.6A4.6 4.6 0 0 1 4.9 1.6a4 4 0 1 0 4.9 7.6 4.6 4.6 0 0 1-2.2 1.4z" fill="currentColor" transform="translate(-1 0)"/><path d="M9.6 1.2l.35.85.85.35-.85.35-.35.85-.35-.85-.85-.35.85-.35z" fill="currentColor"/></svg></button>`;};
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#themeSw");if(!b)return;
  const nd=isDark()?"light":"dark";document.documentElement.dataset.theme=nd;try{localStorage.setItem(THEME_KEY,nd);}catch(_){}
  b.classList.toggle("dk",nd==="dark");b.setAttribute("aria-checked",nd==="dark");
  setTimeout(()=>{try{route(true);}catch(_){}},220);});
/* The directory itself lives in Supabase, in the table `catalog`.
   boot.js fetches it before this file runs and leaves it on window.CATALOG.
   Shapes are unchanged, so everything below reads them as before. */
const CATALOG=window.CATALOG||{};
const DATA=CATALOG.DATA;
const EV=CATALOG.EV;
const OLY=CATALOG.OLY;
const OLY_NAMES=CATALOG.OLY_NAMES;
const BBQ=CATALOG.BBQ;
/* Страница считает изменения с 2026 года (решение владельца 18.11.2026): цепочка уровней
   строится по всей известной истории — иначе «уровень до» был бы неверным, — а в таблицу
   попадают только изменения этого года и новее. */
const UPD_FROM=2026;
const GBH=CATALOG.GBH;
const GANTT=CATALOG.GANTT;
const PARA=CATALOG.PARA;
const REF_IU=CATALOG.REF_IU;
/* Города турниров (ключ GEO, 26.11.2026): GEO.c — [название, код страны ISO-2, широта, долгота],
   GEO.ev[i] — индекс города у EVENTS[i], GEO.g — города Игр по годам. Ключа нет (старый кэш,
   офлайн) — карта турниров просто не рисуется.
   Координаты переводятся в систему map.json повторением его проекции: d3.geoNaturalEarth1()
   со scale 176.12 и translate [479.92, 266.52] — она разгадана подгонкой по 16 опорным точкам
   карты (средняя ошибка 0,29 px), см. claude/tournament-cities.md. Формула — та же, что у d3:
   полином Natural Earth 1, поэтому сам d3 на страницу грузить не нужно. */
const GEO=CATALOG.GEO||null;
const GEO_K=176.12, GEO_TX=479.92, GEO_TY=266.52;
function geoXY(lat,lon){const p=lat*Math.PI/180,l=lon*Math.PI/180,p2=p*p,p4=p2*p2;
  return [GEO_TX+GEO_K*l*(0.8707-0.131979*p2+p4*(-0.013791+p4*(0.003971*p2-0.001529*p4))),
          GEO_TY-GEO_K*p*(1.007226+p2*(0.015085+p4*(-0.044475+0.028874*p2-0.005916*p4)))];}
const GCITY=(GEO&&GEO.c?GEO.c:[]).map(([n,cc,la,lo],i)=>{const [x,y]=geoXY(la,lo);return {i,n,cc,la,lo,x,y};});
const evCity=e=>!(GEO&&e)?null:(e.games?(GCITY[e.ci]||null):(GEO.ev[e.i]!=null?GCITY[GEO.ev[e.i]]:null));
const gamesCity=y=>(GEO&&GEO.g&&GEO.g[y]!=null)?GCITY[GEO.g[y]]:null;
let MAP=null, mapReq=null;
const MAP_T={ru:{err:"Не удалось загрузить карту. Обновите страницу."},en:{err:"The map could not be loaded. Reload the page."}};
function ensureMap(){
  if(MAP) return Promise.resolve(MAP);
  if(!mapReq) mapReq=fetch("/map.json").then(r=>{if(!r.ok)throw new Error("map "+r.status);return r.json();}).then(m=>{
    m.shapes.forEach(sh=>{if(!sh.ci.length&&MAP_ASSOC[sh.n]){const c=CBYCODE.get(MAP_ASSOC[sh.n]);if(c)sh.ci=[c.i];}});
    MAP=m;return m;
  }).catch(e=>{mapReq=null;throw e;});
  return mapReq;
}
const TRN = [[2661, 0, 0, 1], [16367, 22253, 0, 1], [0, 12202, 1, 0], [0, 2107, 1, 1], [0, 12201, 0, 1], [0, 99086, 1, 1], [0, 99084, 1, 0], [0, 13211, 1, 1], [0, 96050, 1, 0], [0, 96049, 1, 1], [0, 6156, 1, 0], [6129, 16222, 1, 1], [4009, 23257, 1, 1], [0, 1105, 0, 1], [0, 3128, 1, 0], [88221, 1093, 1, 0], [0, 5152, 0, 1], [605, 0, 1, 0], [0, 12195, 0, 1], [8311, 0, 1, 0], [0, 15217, 0, 1], [0, 1099, 0, 1], [0, 3135, 0, 1], [10042, 0, 1, 1], [0, 11192, 1, 0], [0, 17236, 0, 1], [0, 22245, 1, 1], [0, 9161, 0, 1], [92803, 0, 1, 0], [0, 9160, 1, 0], [10106, 0, 1, 0], [0, 96045, 0, 1]]; /* [iu, ir, evaluator, mentor] from the URC Trainers & Evaluators Register 01.10.2025 */
/* Olympic Games (source b = official results books / reports: Sydney 2000 (medal-match umpires only), Athens 2004, Beijing 2008, London 2012, Tokyo 2020 — Competition Officials, curator 24.10.2026; role rc = Racket Control, nto = National Technical Official; people without a known IU number are kept only in the curator's dataset). Source p = Paris 2024 OG ITOs list, curator 19.10.2026: TD, Jury, Referee team; jury without IU not shown — LEON Carlos POR TD, ELDAWLATLY EGY, EL-SALHY EGY, VILA DOM, SALEH QAT, AHLERT GER, MOORE AUS): key = IU number (referees: via REF_IU; "r"+IR only if no IU is known) → [[year, role u/r/d/a, source o=Olympedia c=curator s=self]] */
/* notes added by the site curator: break reasons etc. */
const NOTES = {16367:{ru:"Перерыв в списках Gold Badge с июня по ноябрь 2025 был согласован с ITTF, после него судья вернулся к работе на площадке. Рефери (IR) — без перерыва с момента получения категории.",en:"The break from the Gold Badge lists from June to November 2025 was agreed with the ITTF; after it he returned to umpiring at the table. As a referee (IR) he has served continuously since qualifying."}};

/* ---------- i18n ---------- */
const I18N = {
ru:{
 nav_umpires:"Все судьи",nav_ump_menu:"Судьи",dd_gold:"Судьи Gold Badge",dd_blue:"Судьи Blue Badge",dd_white:"Судьи White Badge",list_w:"Судьи White Badge",list_w_sub:"Все международные судьи: White Badge — базовый уровень IU, поэтому в списке есть и обладатели Blue и Gold Badge. Активные и неактивные.",th_status:"Статус",st_active:"Активен",st_inactive:"Неактивен",dd_all:"Все судьи →",dd_sel:"Все назначения →",hero_refs:"Все рефери →",sel_t:"Все назначения",sel_sub:"Каждый судья и рефери, о чьей работе на турнире мы знаем: одна строка — одно назначение.",sel_rank:"Как мы ранжируем турниры",sel_note:"Это наша шкала, а не официальная методика ITTF.",sel_l1:"Турниры мирового титула (Олимпиада и Паралимпиада, чемпионат мира и юношеский чемпионат мира), WTT Grand Smash, WTT Champions и WTT Finals, Кубки мира.",sel_l2:"WTT Star Contender, паралимпийские чемпионаты мира, континентальные чемпионаты и кубки, в том числе юношеские, континентальные игры, Всемирная универсиада и Top 10 / Top 16 Европы.",sel_l3:"WTT Contender и Feeder, все юношеские турниры WTT, серия ITTF Para, World Masters, субрегиональные игры; сюда же континентальные турниры самых младших возрастов.",sel_lv:"Уровень турнира",sel_all_lv:"Все уровни турниров",sel_ot:"Роль",sel_ot_all:"Все роли",th_name:"Имя",th_role:"Роль",sel_ph:"Номер, имя или турнир",sel_year:"Год",sel_all_time:"За всё время",sel_ulvl:"Категория судьи",sel_rlvl:"Категория рефери",sel_lvl:"Категория",sel_all_lvl:"Все категории судей и рефери",th_tourn:"Турнир",th_num:"Номер",n_sel:n=>`${fmt(n)} ${plural(n,"назначение","назначения","назначений")}`,sel_mod:n=>`${n} ${plural(n,"турнир","турнира","турниров")} без уровня — присвойте вручную:`,nav_updates:"Изменения уровней",dd_updates:"Изменения уровней →",upd_sub:`Изменения уровней с ${UPD_FROM} года: новые международные судьи, новые и вернувшиеся Blue и Gold Badge.`,upd_note:"Дата Blue Badge — день квалификации; периоды Gold Badge — по спискам ITTF, с точностью до месяца; год получения статуса IU взят из номера судьи.",upd_iu:"Новый международный судья",upd_kind:"Изменение",all_upd:"Все изменения",all_years:"Все годы",th_date:"Дата",th_before:"Уровень до",th_after:"Уровень после",n_upd:n=>`${fmt(n)} ${plural(n,"изменение","изменения","изменений")}`,upd_all_link:"Все обновления →",nav_countries:"Страны",nav_events:"Турниры",meth_tip:"Как мы собираем, проверяем и считаем данные.",tmap_h:"Турниры на карте",tmap_sub:"Где прошли турниры. Увеличьте масштаб — страны распадутся на города, а города на отдельные турниры.",tmap_note:"Один турнир — одна метка, по городу, где он прошёл.",tmap_aria:"Карта турниров",tmap_zoom:"Нажмите, чтобы приблизить",tmap_open:"Нажмите, чтобы открыть турнир",tmap_more:n=>`и ещё ${n}`,tmap_cities:n=>`${n} ${plural(n,"город","города","городов")}`,tmap_none:"Пока ни у одного турнира нет города на карте.",pmap_sub:"Где этот человек работал. Увеличьте масштаб — города распадутся на отдельные турниры.",pmap_open:"Нажмите, чтобы открыть страницу Игр",nav_graph:"Сеть судей →",gr_title:"Граф связей",mg_title:"Сеть судей",top_lead:"Число турниров в выбранной роли или дней, проведённых на всех турнирах",mg_open:"Открыть граф связей",mg_hint:"Наведите на точку — имя; нажмите — связи. Перетаскивайте, чтобы сдвинуть; колёсико, щипок или кнопки +⁠/⁠− — масштаб.",mg_more:"Все связи на графе →",mg_sub:(n,l,y)=>`Судейство — это связи. Связи складываются в сеть. Посмотрите, с кем и где вы встречались${y&&y!=="all"?" в "+y+" году":""}.`,gr_sub:(u,x,e,l)=>`${u} ${graphState.whoAll?plural(u,"официальное лицо","официальных лица","официальных лиц"):graphState.whoSel==="ref"?"рефери":plural(u,"судья","судьи","судей")} (из них ${x} без известного номера ${graphState.whoAll?"IU / IR":graphState.whoSel==="ref"?"IR / IU":"IU"}), ${e} ${plural(e,"турнир","турнира","турниров")}. Линия — двое работали на одном турнире, толщина — на скольких (${l} ${plural(l,"пара","пары","пар")}).`,gr_search:"Имя, номер IU или номер IR",gr_all:"Все связи",gr_multi:"2+ общих турнира",gr_reset:"Сбросить всё",gr_leg_u:"судья",gr_leg_u0:"номер IU неизвестен",gr_noiu:"NU",gr_leg_w:"общих турниров",gr_hint:"Наведите на точку — имя; нажмите — коллеги и общие турниры. Колёсико или щипок — масштаб.",gr_pick:"Выберите судью на графе или найдите судью либо турнир через поиск.",gr_ev_n:n=>`${n} ${plural(n,"судья","судьи","судей")}`,gr_u_n:n=>`${n} ${plural(n,"турнир","турнира","турниров")}`,gr_col_n:(n,w)=>`${n} ${plural(n,"коллега","коллеги","коллег")}${w==="ump"?" (судьи)":w==="ref"?" (рефери)":""}`,gr_strong:n=>`из них ${n} — 2+ общих турнира`,gr_strong_h:"Коллеги с 2+ общими турнирами",gr_shared:n=>`${n} ${plural(n,"общий турнир","общих турнира","общих турниров")}`,gr_open:"Открыть страницу",gr_none:"Ничего не найдено",claim:"Это я!",
 meta_country:"Судьи и рефери · %s",foot1:"This website is not affiliated with the ITTF, WTT or its subsidiaries. The data is taken from open sources.",foot2:"Данные: List of Active International Umpires 01.01.2026 · Blue Badge Umpires 01.10.2026 · Gold Badge Umpires 10.2026 · International Referees 01.01.2026 · назначения WTT/ITTF на 19.10.2026",
 eyebrow:"🏓 Кураторская база судей и рефери",h1:"<span class=\"h1l\">Найдите себя.</span> <span class=\"h1l\"><span class=\"sr\">Познакомьтесь с судьями, рефери и коллегами.</span><span aria-hidden=\"true\">Познакомьтесь с <span class=\"rot\" data-w=\"судьями.|рефери.|коллегами.\">судьями.</span></span></span> <span class=\"h1l\">Делитесь опытом.</span>",
 lead:"Судьи, рефери и другие официальные лица турниров по настольному теннису. <button type=\"button\" class=\"dl\" data-find>Найдите</button> или <button type=\"button\" class=\"dl\" data-add>добавьте</button> себя или своих коллег.",howto:"Мы собираем всё, что удаётся найти в разных источниках, и проверяем каждое дополнение вручную. Помогите заполнить пробелы: <button type=\"button\" class=\"dl\" data-find>найдите свой профиль</button>, <button type=\"button\" class=\"dl\" data-add>добавьте местных официальных лиц</button> — или даже целые национальные турниры.",
 search_ph:"Имя, номер IU или ассоциация",search_aria:"Поиск судьи",example:"Например:",nothing:"Никого не нашли.",add_umpire:"Добавить судью",assoc_lbl:"Ассоц.",
 map_eyebrow:"🌐 Карта официальных лиц",map_note:"Только международные судьи и международные рефери",map_h:n=>`Судьи и рефери по странам`,map_who:"Кого показать",who_ump:"Судьи",who_ref:"Рефери",legend_r:"Международных рефери в стране:",no_refs:"Нет международных рефери",tab_world:"Весь мир",tab_europe:"Европа",
 zoom_in:"Приблизить",zoom_out:"Отдалить",zoom_reset:"Показать весь мир",map_hint:"Масштаб: кнопки, щипок или Ctrl + колесо. Перетаскивайте, чтобы двигать карту.",
 map_aria:"Карта: страны, где есть международные судьи",legend:"Международных судей в стране:",none:"нет",small:"маленькая территория",
 no_umpires:"Нет международных судей",c_none:"У ассоциации пока нет активных международных судей.",c_nobody:n=>`Мы пока не знаем ни одного официального лица ассоциации ${n}`,level:"Уровень",inactive:"неакт.",lv_tbd:"Уровень будет определён позже. Это официальное лицо работало на Олимпийских или Паралимпийских играх, но пока нет подтверждения, является ли оно международным судьёй. Уровень появится после подтверждения статуса.",c_add:"Добавить официальное лицо",c_upload:"Загрузить список",c_up_title:"Загрузить список официальных лиц",c_up_sub:"Подойдёт любой список международных или национальных судей, рефери и других официальных лиц этой ассоциации. Куратор проверит файл и добавит людей в базу.",c_ph:"Например: год списка, национальные категории",c_kinds:["Список национальных судей","Список рефери","Другой список официальных лиц"],c_none_o:" Ниже — рефери и другие официальные лица этой ассоциации, которые есть на сайте.",ref_only:n=>`0 активных судей, ${fmt(n)} рефери`,tap_again:"Нажмите ещё раз, чтобы открыть",click_open:"Нажмите, чтобы открыть",
 total_line:(n,r,c)=>`<b>${fmt(n)}</b> ${plural(n,"судья","судьи","судей")} и <b>${r}</b> рефери из <b>${c}</b> ассоциаций`,
 nav_refs:"Рефери",g_title:"Gold Badge во времени",g_sub:"Периоды, когда судья был в списках Gold Badge. Цвет — пол, пунктир — сегодня. При сортировке по общему сроку диаграмма превращается в рейтинг. Нажмите на полосу, чтобы открыть профиль.",g_status:"Статус",g_active:"Действующие",g_expired:"Бывшие",g_all:"Все",g_f:"Женщины",g_m:"Мужчины",g_sort:"Сортировка",g_ctry:"Страна",g_ctry_all:"Все страны",g_ctry_ph:"Все страны",g_s_start:"по дате получения",g_s_year:"по году IU",g_s_dur:"по общему сроку в GB",g_from:"С",g_to:"По",g_now:"по настоящее время",g_total:"Всего в Gold Badge",g_days:"дн.",g_arch:"Период добавлен по архиву списков ITTF (точность — месяц)",g_noload:"Не удалось загрузить библиотеку для диаграммы.",g_years:"Шкала — годы в Gold Badge (сумма всех периодов)",g_y_short:"г.",g_periods:n=>`${n} ${plural(n,"период","периода","периодов")}`,g_active_now:"сейчас Gold Badge",g_former:"сейчас не в списке Gold Badge",g_note:"Данные: таблица списков Gold Badge владельца сайта — 41 список с августа 2021 по октябрь 2026 (обновлено 20.10.2026). Начало периода — дата квалификации из списка, конец — дата выхода первого списка без судьи.",all_cont:"Все континенты",all_ir:"Все статусы",ref_search_ph:"Имя, номер IR или IU",f_none:"Под эти фильтры никого нет",f_none_sub:"Снимите часть условий или начните заново.",f_reset:"Сбросить фильтры",cont_l:"Континент",conts:{AF:"Африка",AM:"Америка",AS:"Азия",EU:"Европа",OC:"Океания"},top_t:"Топ-10 активных судей",role_l:"Роль",both_roles:"Обе роли",metric_l:"Показатель",m_days:"Дни",m_cnt:"Количество",tab_days:"Дни на турнирах",d_short:" дн.",top_sub_days:y=>`Дни ${y} года на турнирах в выбранной роли, включая предстоящие назначения. В «Обе роли» день, когда человек был и судьёй, и рефери, считается один раз.`,clash:n=>`Совпадает по датам с «${n}» — в подсчётах не учитывается`,overlap_rule:"Если назначения пересекаются по датам, учитываем один турнир — более высокого уровня; при равном уровне — тот, что начинается раньше, затем — более короткий. Турниры подряд в одном городе, совпадающие только днём смены, учитываются оба.",m_src_h:"Источники и что считается участием",m_src:"Назначения берутся из источников, находящихся в открытом доступе. Судья с пометкой «запасной» участия не получает. Если назначенный судья фактически не работал на турнире, назначение удаляется. Категория в назначении — та, что была у судьи на момент назначения.",m_ovl_h:"Пересечения турниров",m_ovl:"Работать на двух турнирах в одни даты нельзя: уехать с одного турнира на другой не разрешается. Если известно, где человек работал, второе назначение удаляется. Иначе засчитывается турнир более высокого уровня; при равном уровне — тот, что начинается раньше, затем — более короткий. Уровни турниров по возрастанию: ветераны · ITTF Para · WTT Youth · WTT Feeder · WTT Contender · WTT Star Contender · WTT Champions, WTT Smash и континентальные чемпионаты · чемпионаты мира ITTF · Олимпийские игры.",m_dates_h:"Даты работы на турнире",m_dates:"Если у нас есть расписания судей, у каждого судьи свои даты. «Не до конца» — судьи нет в расписании последнего дня, а его последний день неизвестен. Звёздочка * означает, что известны только эти дни, а не что судья работал только эти дни.",m_num_h:"Номера IU и IR",m_num:"Номер IU или IR пятизначный; первые две цифры — год экзамена (IU) или получения категории (IR): 02317 — 2002 год, 92515 — 1992 год. Потерянные в списках ITTF ведущие нули восстанавливаются. Каждый международный рефери — также международный судья, хотя бы архивный. Официальное лицо Игр с судейской ролью, кроме самого арбитра (жюри, технический делегат, национальный технический персонал), считается как минимум архивным IU.",m_names_h:"Сопоставление имён",m_names:"Имена из разных источников сопоставляются по фамилии, имени и ассоциации. Фамилии сравниваются и без пробелов и дефисов (EL MEL = ELMEL), проверяются переставленные имя и фамилия. Совпадение отбрасывается, если год экзамена IU позже турнира, на котором человек работал.",m_assoc_h:"Ассоциации и итоговые числа",m_assoc:"Страница есть у всех 227 ассоциаций — членов ITTF. «125 ассоциаций» — те, где на сайте есть хотя бы один судья или рефери. Число рядом со страной — все известные нам судьи ассоциации: международные, национальные и официальные лица Игр. «2,000+ судей и рефери» на главной считает роли: человек, который и судья, и рефери, учитывается дважды.",m_priv_h:"Личные данные",m_priv:"Личные данные мы не запрашиваем, не подтягиваем и не храним.",crumb_home:"Главная",meth_h:"Методология",meth_link:"Как мы считаем →",meth_sub:"Как получаются числа, статусы и списки на этом сайте.",meth_top:"Количество — число турниров в выбранной роли за выбранный год. Дни — календарные дни этого года на турнирах в выбранной роли, включая предстоящие назначения; в «Обе роли» день, когда человек был и судьёй, и рефери, считается один раз.",meth_status_h:"Статус судьи",meth_levels_h:"Уровни",meth_levels:"White Badge — базовый уровень любого международного судьи, поэтому в списке White Badge есть и обладатели Blue и Gold Badge. В колонке «Уровень» показан наивысший уровень. BBP — Blue Badge в процессе получения: уровень остаётся White Badge, пока человек не появится в списке Blue Badge. NU — национальный судья.",meth_gold_h:"Хронология Gold Badge",top_sub:y=>`Число турниров в выбранной роли по назначениям ${y} года.`,sort:"Сортировка",sort_cnt:"Турниры",az:"А–Я",za:"Я–А",ret_gb:f=>f?"Вернулась к Gold Badge":"Вернулся к Gold Badge",ret_bb:f=>f?"Вернулась к Blue Badge":"Вернулся к Blue Badge",gb_hist:"Gold Badge в списках ITTF",present:"сейчас",feed_note:"Возвращения определены по архиву списков Gold Badge с августа 2022 и Blue Badge с января 2024.",ir_status:"Статус",th_ref:"Рефери",also_umpire:"Категория судьи",refs_sub:(n,l)=>`Список ITTF International Referees на 1 января 2026: ${n} рефери, ${l} из них также в списке международных судей. Число турниров — по назначениям 2026 года.`,src_ir:"List of ITTF International Referees 01.01.2026",src_trn:"URC Trainers & Evaluators Register 01.10.2025",src_trn:"URC Trainers & Evaluators Register 01.10.2025",
 missing:"Судьи нет в базе?",add:"Добавить",tile_add_q:"Официального лица нет в базе?",umps_refs:"судей и рефери",women:"женщин среди BB и GB",assoc_gb:"ассоциаций с Gold Badge",
 lists_tip:"Самый свежий из списков ITTF, по которым посчитаны эти количества: активные международные судьи, Blue Badge и Gold Badge.",
 news:"Новое в официальных списках",news_sub:"Свежие изменения уровней судей.",upd_tip:"Когда справочник, из которого собрана лента, последний раз менялся: списки, уровни и даты квалификации.",new_gb:"Новый Gold Badge",new_bb:"Новый Blue Badge",
 latest_t:"Последние турниры",ev_inprog:"В работе",ev_held:"Видно только вам",held_note:d=>`Посетители увидят эти назначения с ${d}. Вы видите их сейчас, потому что вошли как куратор.`,hid_note:"Этот турнир скрыт от посетителей: его видите только вы, потому что вошли как куратор.",ev_offassoc:(n,m)=>`${n} ${plural(n,"официальное лицо","официальных лица","официальных лиц")} из ${m} ${plural(m,"ассоциации","ассоциаций","ассоциаций")}`,ev_cnt_tip:"Столько официальных лиц и ассоциаций нам удалось выяснить. Будем рады уточнениям: нажмите «карандаш», чтобы предложить правку списка официальных лиц этого турнира.",ev_edit:"Предложить правку списка официальных лиц",sel_del:"Удалить",sel_del_who:"Кого убрать из списка",sel_del_ph:"Выберите официальное лицо",sel_del_note:"За один раз — одно имя. Удаления, как и дополнения, уходят на проверку куратору.",sel_del_why:"Почему: что не так с этой строкой? Если нужного имени нет в списке, напишите, кого и почему убрать.",sel_del_need:"Выберите имя или напишите в комментарии, кого и почему убрать.",sel_title_any:"Добавить официальных лиц на турнир",sel_ev:"Турнир",sel_ev_ph:"Выберите турнир",sel_need_ev:"Сначала выберите турнир.",latest_sub:(n,y)=>`Посмотрите назначения судей на ${n} ${plural(n,"турнир","турнира","турниров")} ${y} года. <button type="button" class="alink" data-evact="sel">Помогите дополнить список</button>: добавьте официальных лиц, которых мы могли пропустить.`,all_events:"Все турниры →",most:"Больше всего судей",mo_iu:"Международные судьи",mo_former:"Учитывать бывших",mo_per:"С поправкой",mo_of:"из",mo_prev:"Предыдущие 10 стран",mo_next:"Следующие 10 стран",mo_tip:(n,p,a,y)=>`${n} ÷ (ln(${p}) × ln(${a} + 1)). Население ${p}, в ITTF с ${y} года (${a} лет).`,mo_na_age:"Год вступления в ITTF неизвестен — значение не рассчитываем.",mo_na:"Меньше 100 000 жителей — на 100 000 не пересчитываем, иначе страна лидировала бы искусственно.",all_countries:"Все страны →",
 by_country:"Судьи по странам",assoc_n:n=>`${n} ассоциаций`,
 list_all:"Все судьи",list_all_sub:"Международные судьи (активные и неактивные), национальные судьи и официальные лица Игр, которых мы знаем.",list_all_src:"Активные IU — по списку ITTF на 1 января 2026, с актуальными Blue и Gold Badge.",
 list_bb_sub:"",list_bb_src:"Список Blue Badge Umpires на 1 октября 2026.",list_gb_sub:"Высшая категория ITTF.",list_gb_src:"Список Gold Badge Umpires, октябрь 2026.",
 filter_aria:"Фильтр по имени",all_cat:"Все категории",all_assoc:"Все ассоциации",cat:"Категория",assoc:"Ассоциация",
 n_umpires:n=>`${fmt(n)} ${plural(n,"судья","судьи","судей")}`,th_umpire:"Судья",th_bb:"Blue Badge с",th_gb:"Gold Badge с",more:n=>`Показать ещё ${n}`,
 countries_sub:(n,a)=>`${n} ассоциаций — членов ITTF. Число рядом — известные нам судьи ассоциации: международные, национальные и официальные лица Игр. Хотя бы один активный международный судья есть в ${a}.`,
 intl_umpires:"международных судей",intl_refs:"международных рефери",cp_aria:"Как считать",cp_abs:"Всего",cp_per:"С поправкой",adj_tip:"Сбалансированный индекс: темп накопления судейского корпуса с поправкой на размер страны и историю ассоциации.",
 cp_rank:(r,n)=>`${r}-е место из ${n} стран`,
 cp_tip:(k,what,p,src,a,y)=>`${what[0].toUpperCase()+what.slice(1)}: ${k} ÷ (ln(${p}) × ln(${a} + 1)), где ${p} — население, ${a} — возраст федерации в ITTF (с ${y} года). Население: ${src}.`,cp_src:{UN:"оценка ООН на 2023 год (World Population Prospects 2024)",ONS:"ONS, середина 2023 года",BES:"только Бонайре, CBS, 1 января 2024 года",NFK:"перепись Австралии 2021 года"},
 cp_note:p=>`С поправкой на население (${p}) и возраст федерации в ITTF.`,cp_small:"Здесь живёт меньше 100 000 человек, поэтому значение пересчитано на 100 000 по пропорции.",
 c_addnu_pre:"Добавьте",c_addnu_nu:"национальных судей",c_addnu_tip:"Мы приветствуем и поддерживаем, когда пользователи добавляют сведения о судьях — особенно о судьях национальной категории (NU), о которых у нас почти нет информации.",country_sys:"Судейство в стране",no_desc:"Описания пока нет",
 no_desc_t:"Здесь куратор страны расскажет, как получают национальные категории, какие есть экзамены, как отбирают судей на турниры и есть ли финансирование.",
 nat:"Национальные судьи",nat_empty:"Список не загружен",nat_empty_t:"Куратор сможет загрузить судей национальных категорий файлом CSV или Excel.",
 country_events:"Судьи страны на турнирах",
 ev_title:"Турниры",ev_sub:(n)=>`${n} турниров WTT, ITTF, континентальных федераций и мультиспортивных игр с опубликованными назначениями судей.`,
 period_up:"Предстоящие",period_past:"Прошедшие",period_all:"Все",ev_search:"Название или город",
 type_all:"Все",type_wtt:"WTT",type_youth:"WTT Youth",type_para:"Para",type_ittf:"ITTF",type_cont:"Континентальные",cont_ev_t:(f,r)=>`Континентальный турнир ${f} (${r}): участвуют только ассоциации этого континента`,ev_src_local:"Источник: письма о назначении судейских бригад (см. сноски в списке судей). Категория судьи — как в документе о назначении; если её там нет — по текущим спискам ITTF, а если человека нет и в списках — «категория не указана». Даты рядом с именем — если человек работает не все дни турнира.",type_other:"Другие",
 n_ump:n=>`${n} ${plural(n,"судья","судьи","судей")}`,refs_off:"Рефери и другие официальные лица",n_off_l:n=>plural(n,"офиц. лицо","офиц. лица","офиц. лиц"),n_ref:n=>`${n} ${plural(n,"рефери","рефери","рефери")}`,
 ev_none:"Под эти фильтры турниров нет.",now:"идёт сейчас",
 referees:"Рефери",umpires:"Судьи",countries_n:n=>`${n} ${plural(n,"страна","страны","стран")}`,days:n=>`${n} ${plural(n,"день","дня","дней")}`,
 ev_src:"Источник: назначения судей, опубликованные ITTF / WTT (выгрузка парсера 19.10.2026). Категория указана на момент назначения.",
 crumbs_events:"Турниры",not_listed:"нет в списках ITTF",
 career:"Карьерная лестница",nat_umpire:"Национальный судья",nat_umpire_s:"Категория присваивается национальной ассоциацией",
 iu_wb:"International Umpire · White Badge",since:d=>`с ${d}`,no_date:"дата в списке ITTF не указана",next:"Следующая ступень",top:"Высшая категория ITTF",
 bb_req:["Активный International Umpire не менее 2 лет и не менее 2 международных турниров за 2 года","Курс Advanced Umpires Training и экзамен ARE на английском","Интервью на английском","4 оценки «Meets Expectations» от 2+ эвалюаторов на 2+ турнирах"],
 gb_req:["Blue Badge не менее 2 лет","ARE на английском за последние 3 года","Не менее 3 Performance Assessments со средним баллом от 85% за 2 года"],
 tournaments:"Турниры",t_none:"Назначений пока нет",t_none_t:"В выгрузке назначений этого судьи нет. Судья сможет сам добавить неучтённые турниры.",
 as_umpire:"судья",upcoming_s:"Предстоящие",past_s:"Прошедшие",t_count:(n,y)=>`${n} ${plural(n,"турнир","турнира","турниров")} в ${y}`,year_lbl:"Год",
 often:"Чаще всего на одних турнирах",often_sub:(n,y)=>`${n} ${plural(n,"коллега","коллеги","коллег")} по турнирам ${y} года — судьи, рефери и другие официальные лица`,co_with:n=>`Общие турниры с ${n}`,per_src:s=>`по данным ${s}`,ius_act:"IU",ius_new:"IU, новый",ius_inact:"IU, неакт.",ius_nu:"NU",iu_doc:"ITTF URC — Umpire Career Development (15.01.2026)",iut_act_list:"Активный международный судья (ITTF Umpire Level 3): есть в списке ITTF «List of Active International Umpires» на 01.01.2026. Активен, кто отработал хотя бы 1 международный турнир за 2 предыдущих календарных года — п. 2.1 «ITTF Umpires Level 3 (IUs) “active”».",iut_act_worked:"Активный международный судья: в списке активных на 01.01.2026 его нет, но в 2026 году он работал на турнире. По п. 2.1 судья снова становится активным, отработав турнир («An umpire will be “active” again by working…»).",iut_new:"Новый международный судья: сдал экзамен IU в 2024 году (номер 24…), турниров ещё не было. Такие судьи активны в базе ITTF и могут подавать заявки на турниры до 31.12.2026, а в список активных попадают после первого турнира — п. 2.1.",iut_inact_og:"Архивный международный судья: участвовал в Олимпийских играх как официальное лицо ITTF или национальный технический персонал; в загруженных реестрах IU (2022, 2025, 2026) не найден, номер IU неизвестен. Решение куратора 25.10.2026.",iut_inact:"Неактивный международный судья: есть в реестре IU, но нет в списке активных на 01.01.2026, и турниров в 2026 году мы не видим. Может работать только на WTT Youth Contender или местным судьёй на турнирах ниже WTT Contender. С 01.01.2027 неактивный больше 4 лет должен пересдать экзамен (2026 — переходный год) — п. 2.1.",iut_nu:"National Umpire (ITTF Umpire Level 2, п. 1.2): нет ни в реестре IU ITTF на 01.11.2022, ни в списках активных IU 2025 и 2026 годов. Результаты экзамена IU 2026 года ещё не учтены.",extra_note_iu:"Этого судьи нет в списке активных IU на 01.01.2026; номер IU найден в реестре ITTF (01.11.2022) или в списке активных 2025 года. Профиль собран по назначениям на турниры; категория указана как в назначении.",loc_unknown:"Местные судьи для этого турнира пока не известны.",sel_wait:d=>`Мы ищем данные о назначениях на этот турнир.`,sel_title:"Добавить судей на турнир",sel_one:"По одному",sel_file:"Загрузить файл",sel_list:"Судьи и рефери",sel_id:"Номер судьи или рефери",sel_id_ph:"IU / IR",sel_id_ok:(n,a)=>`Есть в наших списках: ${n}${a?", "+a:""}. Имя и ассоциация подставлены.`,sel_id_new:"Такого номера в наших списках нет. Запись примем и проверим вручную.",sel_id_amb:n=>`${n} — это и номер IU, и номер IR у разных людей. Напишите «IU ${n}» или «IR ${n}».`,sel_need_id:"В каждой заполненной строке нужны номер и имя.",sel_mod_note:"Строки с незнакомым номером уходят на ручную проверку.",sel_name:"Имя",sel_assoc:"Ассоциация",sel_more:"Добавить ещё",sel_need:"Впишите хотя бы одно имя.",sel_need_f:"Выберите файл.",loc_types:"PDF, CSV, TXT, JPG или PNG, до 20 МБ. Excel и Word сохраните как PDF.",st_saving:"Сохраняю…",st_saved:"Сохранено. Заявка ушла куратору на проверку — её статус будет виден на этой странице.",st_nostore:"Чтобы отправить заявку, войдите по ссылке на email — кнопка «Войти» наверху страницы.",st_badtype:f=>`Файл «${f}» в неподдерживаемом формате: сохраните его как PDF.`,st_noright:"Нет прав на отправку. Попросите куратора дать вам доступ «Участник» (Contributor).",st_noassets:"Не удалось загрузить файл в хранилище. Попробуйте ещё раз или отправьте заявку без файла.",st_fail:"Не удалось сохранить. Попробуйте ещё раз.",st_users:"Добавлено пользователями",st_users_note:"Подтверждено куратором сайта по заявкам с сайта.",st_mine:"Ваши заявки по этому турниру",st_pending:"на проверке",st_accepted:"принята",st_rejected:"отклонена",st_inbox:"Заявки",st_inbox_sub:"Заявки пользователей: «Это я!», «Добавить судью», «Я работал на этом турнире» и загруженные списки местных судей. Строки, которые вы проверили и одобрили, сразу вносятся в базу и появляются на сайте; файлы со списками читает ИИ. «Это я!» и удаление судьи с сайта по-прежнему обрабатываются вручную.",st_pending_p:"На проверке",st_accepted_p:"Принятые",st_rejected_p:"Отклонённые",st_all_p:"Все",st_refresh:"Обновить",st_from:"Отправил",st_someone:"пользователь",st_dates:"Даты",st_who:"Кто (как указано)",st_accept_was:"Принять и показать на турнире",st_accept_loc:"Отметить как обработанную",ibx_del:"Запрос на удаление",ibx_idchk:"Проверить номер",ibx_self:"О себе",st_reject:"Отклонить",st_reopen:"Вернуть на проверку",ibx_rows:"Что внести в базу",ibx_rows_sub:"Проверьте строки: отмеченные будут внесены сразу после одобрения и появятся на сайте. Человек без ссылки «на сайте» будет заведён новым.",ibx_h:["Вносить","Действие","№ IU / IR","Фамилия","Имя","Ассоц.","Роль","С","По","",""],ibx_hp:["Вносить","№ IU / IR","Фамилия","Имя","Ассоц.","Уровень","",""],ibx_add:"Добавить",ibx_remove:"Убрать",ibx_onsite:"на сайте",ibx_new:"будет заведён новым",ibx_notfound:"не найден на сайте",ibx_like:"похож:",ibx_delrow:"Удалить строку",ibx_addrow:"+ строка",ibx_parse:"Разобрать файл (ИИ)",ibx_parsing:"Читаю файл…",ibx_parsed:n=>`Из файла прочитано строк: ${n}. Проверьте их перед одобрением.`,ibx_need_parse:"Строк пока нет — разберите файл или добавьте строки вручную.",ibx_norows:"Строк нет — добавьте их вручную.",ibx_apply:n=>`Одобрить и внести (${n})`,ibx_none:"Отметьте хотя бы одну строку.",ibx_done:n=>`Внесено строк: ${n}. Справочник опубликован; изменения видны после обновления страницы.`,ibx_err:e=>`Не получилось: ${e}`,ibx_nokey:"Разбор файлов не настроен: в Supabase нет секрета ANTHROPIC_API_KEY.",ibx_applied:"Внесено в базу",ibx_r_added:"добавлен",ibx_r_created:"заведён новым и добавлен",ibx_r_skipped:"уже был — пропущен",ibx_r_removed:"убран с турнира",ibx_revert:"Отменить внесение",ibx_revert_q:"Отменить всё, что внесла эта заявка, и вернуть её на проверку?",st_empty:"Здесь пока пусто.",st_loading:"Загрузка…",st_noadmin:"Эта страница доступна только кураторам (редакторам).",loc_upload:"Загрузить список местных судей",loc_was:"Я работал на этом турнире",loc_up_sub:"Подойдёт расписание судей, письмо о назначении или любой список судей этого турнира. Куратор проверит файл и добавит судей в базу.",loc_was_sub:"Укажите, кем и в какие дни вы работали. Куратор проверит и добавит вас к турниру.",loc_file:"Файл",loc_kind:"Что это за документ",loc_kinds:["Расписание судей","Письмо о назначении","Другой список судей"],loc_role:"Должность на турнире",loc_from:"С",loc_to:"По",loc_comment:"Комментарий",loc_ph_up:"Например: расписание финального дня; кто работал не все дни",loc_ph_was:"Например: работал только в квалификации",loc_privacy:"Из документов берутся только имена, номера IU, должности, ассоциации и даты. Паспортные данные, даты рождения и контакты не публикуются.",loc_check:"Участие подтверждает куратор — по документу или по словам коллег с этого турнира.",as_umpire_cap:"Судья",not_final:"не до конца",src_local:"Местный источник",src_rest:"Остальные — по назначениям ITTF/WTT.",venue:{"wem":"OVO Arena Wembley","cb":"Copper Box Arena","wem+cb":"OVO Arena Wembley и Copper Box Arena","nofinal":"нет в расписании последнего дня; точный последний день неизвестен","known":"по расписаниям известны только эти дни"},often_t:n=>`${n} ${plural(n,"общий турнир","общих турнира","общих турниров")}`,
 about:"О судье",sex:"Пол",female:"женский",male:"мужской",city:"Город",player:"Опыт игрока",uniform:"Униформа",match:"Запомнившийся матч",
 not_set:"не указан",not_set_f:"не указана",prof_empty:"Профиль не заполнен",prof_empty_t:"Если это вы, нажмите «Это я!» — после подтверждения сможете добавить фото, турниры и рассказ о себе.",
 colleagues:c=>`Коллеги: ${c}`,colleagues_n:n=>`${n} ${plural(n,"международный судья","международных судьи","международных судей")}`,all_n:n=>`Все ${n} →`,
 sources:"Источники",src_active:"List of Active International Umpires 01.01.2026",src_bb:"Blue Badge Umpires 01.10.2026",src_gb:"Gold Badge Umpires, октябрь 2026",src_ev:"назначения ITTF/WTT",proto:"Независимый кураторский проект.",
 extra_note:"Этого судьи нет в списках ITTF, которые мы загрузили. Профиль собран по назначениям на турниры; категория указана как в назначении.",
 claim_sub:"Заявку подтвердит куратор вашей страны или коллега из вашей ассоциации. После этого вы сможете заполнить профиль.",
 add_sub:"Предложите судью, которого нет в списках ITTF. Запись появится после проверки куратором страны.",
 your_profile:"Ваш профиль",ph_profile:"Фамилия или IU номер",name_l:"Фамилия и имя",cat_l:"Категория",add_self:"Заполняю за себя",add_list:"Судьи",add_lvl:"Уровень",add_nu:"NU",add_iu:"IU",add_id_note:"Уровень: NU — национальный судья, IU — международный. Для IU номер обязателен; у национальных судей международного номера нет — оставьте поле пустым.",add_known:n=>`Уже есть на сайте: ${n}. Имя и ассоциация подставлены.`,add_need:"В каждой заполненной строке нужно имя, а у международного судьи — ещё и номер IU.",add_del_who:"Номер IU или IR того, кого убрать",add_del_found:n=>`Нашли: ${n}.`,add_del_unknown:"Такого номера в наших списках нет — напишите в комментарии, о ком речь.",add_del_need:"Укажите номер или напишите в комментарии, кого и почему убрать.",add_del_why:"Почему этого человека нужно убрать? Если номера не знаете, напишите, о ком речь.",add_file_note:"Список судей одним файлом: имена, номера IU (если есть), ассоциации и уровни.",
 email:"Email для связи",close:"Закрыть",send:"Отправить",sent:"Это прототип: заявка никуда не отправляется. На сайте она уйдёт куратору на проверку.",
 sex_aria:"Пол",yr_missing:" (год не указан)",
 months:["янв","фев","мар","апр","мая","июн","июл","авг","сен","окт","ноя","дек"],
 months_nom:["янв","фев","мар","апр","май","июн","июл","авг","сен","окт","ноя","дек"],
 months_gen:["января","февраля","марта","апреля","мая","июня","июля","августа","сентября","октября","ноября","декабря"],
 months_full:["январь","февраль","март","апрель","май","июнь","июль","август","сентябрь","октябрь","ноябрь","декабрь"],
 lv:{WB:"White Badge",BB:"Blue Badge",GB:"Gold Badge",BBP:"BB in progress",NU:"National Umpire",EV:"Evaluator",IR:"International Referee",IRA:"IR Advanced",UNK:"Категория не указана",prog:"в процессе"}
},
en:{
 nav_umpires:"All umpires",nav_ump_menu:"Umpires",dd_gold:"Gold Badge umpires",dd_blue:"Blue Badge umpires",dd_white:"White Badge umpires",list_w:"White Badge umpires",list_w_sub:"All International Umpires: White Badge is the base IU level, so Blue and Gold Badge holders are on this list too. Active and inactive.",th_status:"Status",st_active:"Active",st_inactive:"Inactive",dd_all:"All umpires →",dd_sel:"All selections →",hero_refs:"All referees →",sel_t:"All selections",sel_sub:"Every umpire and referee we know worked at a tournament — one row per selection.",sel_rank:"How we rank tournaments",sel_note:"Note: this ranking is not an official ITTF tournament methodology.",sel_l1:"World title competitions (Olympic and Paralympic Games, the World and World Youth Championships), WTT Grand Smash, WTT Champions and WTT Finals, and the World Cups.",sel_l2:"WTT Star Contender, the World Para Championships, continental championships and cups, youth ones included, continental games, the World University Games, and the European Top 10 / Top 16.",sel_l3:"WTT Contender and Feeder, every WTT Youth event, the ITTF Para series, World Masters, and sub-regional and multi-sport games; continental events for the youngest age groups belong here too.",sel_lv:"Tier",sel_all_lv:"All tournament tiers",sel_ot:"Role",sel_ot_all:"All officials roles",th_name:"Name",th_role:"Role",sel_ph:"ID, name or tournament",sel_year:"Year",sel_all_time:"All time",sel_ulvl:"Umpire level",sel_rlvl:"Referee level",sel_lvl:"Umpire or referee level",sel_all_lvl:"All officials levels",th_tourn:"Tournament",th_num:"ID",n_sel:n=>`${fmt(n)} ${n===1?"selection":"selections"}`,sel_mod:n=>`${n} ${n===1?"tournament needs":"tournaments need"} a tier — set it by hand:`,nav_updates:"Level updates",dd_updates:"Level updates →",upd_sub:`Level changes since ${UPD_FROM}: new International Umpires, and new, returning or stepped-down Blue and Gold Badges.`,upd_note:"A Blue Badge date is the day of qualification; Gold Badge periods come from the ITTF lists and are accurate to the month; the year an umpire became an IU is taken from the IU number.",upd_iu:"New International Umpire",upd_kind:"Update",all_upd:"All updates",all_years:"All years",th_date:"Date",th_before:"Level before",th_after:"Level after",n_upd:n=>`${fmt(n)} ${n===1?"update":"updates"}`,upd_all_link:"See all updates →",nav_countries:"Associations",nav_events:"Tournaments",meth_tip:"How we gather, check and count the data.",tmap_h:"Tournaments on the map",tmap_sub:"Where the tournaments took place. Zoom in and countries break into cities, cities into single tournaments.",tmap_note:"One tournament, one marker, placed at its host city.",tmap_aria:"Map of tournaments",tmap_zoom:"Click to zoom in",tmap_open:"Click to open the tournament",tmap_more:n=>`+${n} more`,tmap_cities:n=>`${n} ${n===1?"city":"cities"}`,tmap_none:"No tournament has a city on the map yet.",pmap_sub:"Where this official has worked. Zoom in and cities break into single tournaments.",pmap_open:"Click to open the Games page",nav_graph:"Umpires network →",gr_title:"Connections graph",mg_title:"Umpires network",top_lead:"Number of events in the selected role, or days spent at all the events",mg_open:"Open the connections graph",mg_hint:"Hover a dot for the name; click for the connections. Drag to move; scroll, pinch or the +⁠/⁠− buttons to zoom.",mg_more:"All connections in the graph →",mg_sub:(n,l,y)=>`Officiating is connecting. Connections make up a network. See who you met — and where${y&&y!=="all"?" — in "+y:""}.`,gr_sub:(u,x,e,l)=>`${u} ${graphState.whoAll?"tournament officials":graphState.whoSel==="ref"?"referees":"umpires"} (${x} without a known ${graphState.whoAll?"IU / IR":graphState.whoSel==="ref"?"IR / IU":"IU"} number), ${e} tournaments. A line means two of them worked at the same tournament; its width shows how many (${l} pairs).`,gr_search:"Name, IU number or IR number",gr_all:"All links",gr_multi:"2+ shared tournaments",gr_reset:"Reset all",gr_leg_u:"umpire",gr_leg_u0:"IU number unknown",gr_noiu:"NU",gr_leg_w:"shared tournaments",gr_hint:"Hover a dot for the name; click for colleagues and shared tournaments. Scroll or pinch to zoom.",gr_pick:"Pick an umpire on the graph, or find an umpire or a tournament via search.",gr_ev_n:n=>`${n} ${n===1?"umpire":"umpires"}`,gr_u_n:n=>`${n} ${n===1?"tournament":"tournaments"}`,gr_col_n:(n,w)=>`${n} ${w==="ump"?"umpire ":w==="ref"?"referee ":""}${n===1?"colleague":"colleagues"}`,gr_strong:n=>`${n} with 2+ shared tournaments`,gr_strong_h:"Colleagues with 2+ shared tournaments",gr_shared:n=>`${n} shared ${n===1?"tournament":"tournaments"}`,gr_open:"Open page",gr_none:"Nothing found",claim:"That's me!",
 meta_country:"Table tennis officials in %s",foot1:"This website is not affiliated with the ITTF, WTT or its subsidiaries. The data is taken from open sources.",foot2:"Data: List of Active International Umpires 01.01.2026 · Blue Badge Umpires 01.10.2026 · Gold Badge Umpires 10.2026 · International Referees 01.01.2026 · WTT/ITTF selections as of 19.10.2026",
 eyebrow:"🏓 Curated match officials database",h1:"<span class=\"h1l\">Look yourself up.</span> <span class=\"h1l\"><span class=\"sr\">Meet fellow umpires, referees and officials.</span><span aria-hidden=\"true\">Meet fellow <span class=\"rot\" data-w=\"umpires.|referees.|officials.\">umpires.</span></span></span> <span class=\"h1l\">Share your experience.</span>",
 lead:"Table tennis umpires, referees and other tournament officials. <button type=\"button\" class=\"dl\" data-find>Find</button> or <button type=\"button\" class=\"dl\" data-add>add</button> yourself, or your colleagues.",howto:"We bring together everything we can find from different sources and check each addition by hand. Help fill the gaps: <button type=\"button\" class=\"dl\" data-find>claim your profile</button>, <button type=\"button\" class=\"dl\" data-add>add local officials</button> and national events.",
 search_ph:"Name, IU number or association",search_aria:"Search umpires",example:"Try:",nothing:"No one found.",add_umpire:"Add an umpire",assoc_lbl:"Assoc.",
 map_eyebrow:"🌐 Map of match officials",map_note:"International Umpires and International Referees only",map_h:n=>`Table Tennis Umpires and Referees by Association`,map_who:"Show",who_ump:"Umpires",who_ref:"Referees",legend_r:"International referees per association:",no_refs:"No international referees",tab_world:"World",tab_europe:"Europe",
 zoom_in:"Zoom in",zoom_out:"Zoom out",zoom_reset:"Show the whole world",map_hint:"Zoom with the buttons, a pinch or Ctrl + scroll. Drag to move the map.",
 map_aria:"Map: associations with international umpires",legend:"International umpires per association:",none:"none",small:"small territory",
 no_umpires:"No international umpires",c_none:"This association has no active international umpires yet.",c_nobody:n=>`We don’t know any match officials from ${n} yet`,level:"Level",inactive:"inactive",lv_tbd:"Level to be determined. This official worked at the Olympic or Paralympic Games, but we have no evidence yet that they are or are not an International Umpire. The level will be set once the status is confirmed.",c_add:"Add a match official",c_upload:"Upload a list",c_up_title:"Upload a list of match officials",c_up_sub:"Any list of international or national umpires, referees or other match officials from this association will do. The curator will check the file and add them to the database.",c_ph:"E.g. year of the list, national badge levels",c_kinds:["National umpires list","Referees list","Other list of match officials"],c_none_o:" Below are the referees and other officials from this association we know of.",ref_only:n=>`0 active umpires, ${fmt(n)} ${n===1?"referee":"referees"}`,tap_again:"Tap again to open",click_open:"Click to open",
 total_line:(n,r,c)=>`<b>${fmt(n)}</b> umpires and <b>${r}</b> referees from <b>${c}</b> associations`,
 nav_refs:"Referees",g_title:"Gold Badge Umpires Over Time",g_sub:"Periods each umpire spent on the Gold Badge list. Click a bar to open the profile.",g_status:"Status",g_active:"Current",g_expired:"Former",g_all:"All",g_f:"Women",g_m:"Men",g_sort:"Sort",g_ctry:"Association",g_ctry_all:"All associations",g_ctry_ph:"All associations",g_s_start:"by date awarded",g_s_year:"by IU year",g_s_dur:"by total time as GB",g_from:"From",g_to:"To",g_now:"to present",g_total:"Total as Gold Badge",g_days:"days",g_arch:"Period added from the ITTF list archive (month precision)",g_noload:"The chart library could not be loaded.",g_years:"Scale: years as Gold Badge (all periods combined)",g_y_short:"yrs",g_periods:n=>`${n} periods`,g_active_now:"currently Gold Badge",g_former:"not on the Gold Badge list now",g_note:"Data: the site owner's table of Gold Badge lists — 41 lists from August 2021 to October 2026 (updated 20.10.2026). A period starts at the qualification date in the list and ends on the date of the first list without the umpire.",all_cont:"All continents",all_ir:"All statuses",ref_search_ph:"Name, IR or IU number",f_none:"Nobody matches these filters",f_none_sub:"Drop one of the conditions, or start over.",f_reset:"Reset filters",cont_l:"Continent",conts:{AF:"Africa",AM:"Americas",AS:"Asia",EU:"Europe",OC:"Oceania"},top_t:"Top 10 Most Active Officials",role_l:"Role",both_roles:"Both roles",metric_l:"Measure",m_days:"Days",m_cnt:"Count",tab_days:"Days at events",d_short:" d",top_sub_days:y=>`Days of ${y} at tournaments in the selected role, including upcoming selections. In “Both roles” a day counts once even if the person had both roles.`,clash:n=>`Overlaps with “${n}” — not counted`,overlap_rule:"When selections overlap, one event counts: the higher-level one; with equal levels, the one that starts first, then the shorter one. Back-to-back events in the same city that share only the changeover day both count.",m_src_h:"Sources and what counts as participation",m_src:"Selections come from publicly available sources. An umpire marked as a substitute does not get the event. If a selected umpire did not actually work at the event, the selection is removed. The badge shown for a selection is the one the umpire held when selected.",m_ovl_h:"Overlapping events",m_ovl:"No one can work at two events on the same dates: leaving one event for another is not allowed. If we know where the person worked, the other selection is removed. Otherwise the higher-level event counts; with equal levels, the one that starts first, then the shorter one. Event levels, low to high: Veterans · ITTF Para · WTT Youth · WTT Feeder · WTT Contender · WTT Star Contender · WTT Champions, WTT Smash and continental championships · ITTF World Championships · Olympic Games.",m_dates_h:"Dates at an event",m_dates:"Where we have the umpires’ schedules, each umpire gets their own dates. “Not until the end” means the umpire is missing from the last day’s schedule and their last day is unknown. An asterisk * means only these days are known, not that the umpire worked only these days.",m_num_h:"IU and IR numbers",m_num:"An IU or IR number has five digits; the first two are the year of the exam (IU) or of the qualification (IR): 02317 is 2002, 92515 is 1992. Leading zeros dropped in ITTF lists are restored. Every International Referee is also an International Umpire, at least an archived one. A Games official with a non-umpire officiating role (jury, technical delegate, national technical official) is counted as at least an archived IU.",m_names_h:"Matching names",m_names:"Names from different sources are matched by surname, first name and association. Surnames are also compared without spaces and hyphens (EL MEL = ELMEL), and swapped first and last names are checked. A match is rejected if the IU exam year is later than a tournament the person worked at.",m_assoc_h:"Associations and totals",m_assoc:"All 227 ITTF member associations have a page. “125 associations” counts those with at least one umpire or referee on the site. The number next to an association is all the umpires we know of in it: international, national and Games officials. “2,000+ umpires and referees” on the home page counts roles, so a person who is both an umpire and a referee counts twice.",m_priv_h:"Personal data",m_priv:"We do not request, collect or store personal data.",crumb_home:"Home",meth_h:"Methodology",meth_link:"How we count →",meth_sub:"How the numbers, statuses and lists on this site are worked out.",meth_top:"Count is the number of tournaments in the selected role in the chosen year. Days are the calendar days of that year spent at tournaments in the selected role, including upcoming selections; in “Both roles” a day counts once even if the person had both roles.",meth_status_h:"Umpire status",meth_levels_h:"Levels",meth_levels:"White Badge is the base level of every International Umpire, so the White Badge list includes Blue and Gold Badge holders. The Level column shows the highest level. BBP marks Blue Badge in progress: the level stays White Badge until the person appears on a Blue Badge list. NU is a National Umpire.",meth_gold_h:"Gold Badge timeline",top_sub:y=>`Number of events in the selected role, ${y} selections.`,sort:"Sort",sort_cnt:"Tournaments",az:"A–Z",za:"Z–A",ret_gb:f=>"Back to Gold Badge",ret_bb:f=>"Back to Blue Badge",gb_hist:"Gold Badge in the ITTF lists",present:"present",feed_note:"Returns are detected from the archive of Gold Badge lists since August 2022 and Blue Badge lists since January 2024.",ir_status:"Status",th_ref:"Referee",also_umpire:"Umpire badge",refs_sub:(n,l)=>`ITTF International Referees list as of 1 January 2026: ${n} referees, ${l} of them also on the international umpires list. Tournament counts come from 2026 selections.`,src_ir:"List of ITTF International Referees 01.01.2026",src_trn:"URC Trainers & Evaluators Register 01.10.2025",src_trn:"URC Trainers & Evaluators Register 01.10.2025",
 missing:"Umpire not listed?",add:"Add",tile_add_q:"Tournament official not listed?",umps_refs:"umpires and referees",women:"women among BB and GB",assoc_gb:"associations with a Gold Badge",
 lists_tip:"The most recent of the ITTF lists behind these counts: active International Umpires, Blue Badge and Gold Badge.",
 news:"Recent level updates",news_sub:"Check the latest umpires’ levels updates.",upd_tip:"When the directory behind this list was last updated: the lists, levels and qualification dates.",new_gb:"New Gold Badge",new_bb:"New Blue Badge",
 latest_t:"Latest tournaments",ev_inprog:"In progress",ev_held:"Visible to you only",held_note:d=>`Visitors will see these selections from ${d}. You see them now because you are signed in as the curator.`,hid_note:"This tournament is hidden from visitors: only you see it, because you are signed in as the curator.",ev_offassoc:(n,m)=>`${n} ${n===1?"official":"officials"} from ${m} ${m===1?"association":"associations"}`,ev_cnt_tip:"These are the officials and associations we have been able to find out about. Corrections are welcome: press the pencil to suggest a change to this tournament’s list of officials.",ev_edit:"Suggest a change to the list of officials",sel_del:"Remove",sel_del_who:"Who should be removed",sel_del_ph:"Choose an official",sel_del_note:"One name at a time. Removals, like additions, go to the curator for review.",sel_del_why:"Why: what is wrong with this line? If the name is not on the list, write who should go and why.",sel_del_need:"Choose a name, or write in the comment who should be removed and why.",sel_title_any:"Add officials to a tournament",sel_ev:"Tournament",sel_ev_ph:"Choose a tournament",sel_need_ev:"Choose the tournament first.",latest_sub:(n,y)=>`Check the umpire selections for the ${fmt(n)} tournaments of ${y}. <button type="button" class="alink" data-evact="sel">Contribute</button> by adding the officials that we may have missed.`,all_events:"All tournaments →",most:"Most umpires",mo_iu:"International umpires",mo_former:"Include former",mo_per:"Adjusted",mo_of:"of",mo_prev:"Previous 10 associations",mo_next:"Next 10 associations",mo_tip:(n,p,a,y)=>`${n} ÷ (ln(${p}) × ln(${a} + 1)). Population ${p}, ITTF member since ${y} (${a} years).`,mo_na_age:"Year of joining the ITTF unknown — not calculated.",mo_na:"Population under 100,000 — not calculated per 100,000, otherwise it would lead artificially.",all_countries:"All associations →",
 by_country:"Table Tennis Umpires by Association",assoc_n:n=>`${n} associations`,
 list_all:"All umpires",list_all_sub:"International umpires (active and inactive), national umpires and Games officials we know of.",list_all_src:"Active IU: ITTF list of 1 January 2026, with current Blue and Gold Badges.",
 list_bb_sub:"",list_bb_src:"Blue Badge Umpires list as of 1 October 2026.",list_gb_sub:"The highest ITTF level.",list_gb_src:"Gold Badge Umpires list, October 2026.",
 filter_aria:"Filter by name",all_cat:"All badges",all_assoc:"All associations",cat:"Badge",assoc:"Association",
 n_umpires:n=>`${fmt(n)} ${n===1?"umpire":"umpires"}`,th_umpire:"Umpire",th_bb:"Blue Badge since",th_gb:"Gold Badge since",more:n=>`Show ${n} more`,
 countries_sub:(n,a)=>`${n} ITTF member associations. The number is the umpires we know of: international, national and Games officials. ${a} of them have at least one active international umpire.`,
 intl_umpires:"international umpires",intl_refs:"international referees",cp_aria:"Count",cp_abs:"Total",cp_per:"Adjusted",adj_tip:"Balanced index: the pace at which the umpiring corps has been built, adjusted for population and association history.",
 cp_rank:(r,n)=>`Ranked ${r}${r%100>=11&&r%100<=13?"th":["th","st","nd","rd"][r%10]||"th"} of ${n} associations`,
 cp_tip:(k,what,p,src,a,y)=>`${what[0].toUpperCase()+what.slice(1)}: ${k} ÷ (ln(${p}) × ln(${a} + 1)), where ${p} is the population and ${a} the federation\u2019s years in the ITTF (member since ${y}). Population: ${src}.`,cp_src:{UN:"UN estimate for 2023 (World Population Prospects 2024)",ONS:"ONS mid-2023 estimate",BES:"Bonaire only, CBS, 1 January 2024",NFK:"Australian Census 2021"},
 cp_note:p=>`Adjusted for population (${p}) and the federation\u2019s years in the ITTF.`,cp_small:"The population is under 100,000, so the figure is scaled up to 100,000 in proportion.",
 c_addnu_pre:"Add",c_addnu_nu:"national umpires",c_addnu_tip:"We welcome and support information about umpires added by users — especially National Umpires (NU), about whom we have almost no information.",country_sys:"Umpiring in this association",no_desc:"No description yet",
 no_desc_t:"The association curator will explain how national badges are earned, which exams exist, how umpires are selected for events and whether travel is funded.",
 nat:"National umpires",nat_empty:"List not uploaded",nat_empty_t:"The curator will be able to upload national umpires as a CSV or Excel file.",
 country_events:"This association's umpires at tournaments",
 ev_title:"Tournaments",ev_sub:(n)=>`${n} WTT, ITTF, continental and multi-sport events with published umpire selections.`,
 period_up:"Upcoming",period_past:"Past",period_all:"All",ev_search:"Name or city",
 type_all:"All",type_wtt:"WTT",type_youth:"WTT Youth",type_para:"Para",type_ittf:"ITTF",type_cont:"Continental",cont_ev_t:(f,r)=>`Continental event, ${f} (${r}): open to that continent's associations only`,ev_src_local:"Source: officials' selection letters (see the footnotes in the umpire list). Badges are as given in the selection document; otherwise from the current ITTF lists, or \u201cnot stated\u201d for people not in the lists. Dates next to a name: that person works only part of the event.",type_other:"Other",
 n_ump:n=>`${n} ${n===1?"umpire":"umpires"}`,refs_off:"Referees & other officials",n_off_l:n=>n===1?"official":"officials",n_ref:n=>`${n} ${n===1?"referee":"referees"}`,
 ev_none:"No tournaments match these filters.",now:"in progress",
 referees:"Referees",umpires:"Umpires",countries_n:n=>`${n} ${n===1?"association":"associations"}`,days:n=>`${n} ${n===1?"day":"days"}`,
 ev_src:"Source: umpire selections published by the ITTF / WTT (parser export of 19.10.2026). Badges are as of the selection.",
 crumbs_events:"Tournaments",not_listed:"not in the ITTF lists",
 career:"Career ladder",nat_umpire:"National umpire",nat_umpire_s:"Awarded by the national association",
 iu_wb:"International Umpire · White Badge",since:d=>`since ${d}`,no_date:"date not given in the ITTF list",next:"Next step",top:"The highest ITTF level",
 bb_req:["Active International Umpire for at least 2 years, with at least 2 international events in the past 2 years","Advanced Umpires Training course and the ARE in English","Interview in English","4 “Meets Expectations” evaluations from 2+ evaluators at 2+ events"],
 gb_req:["Blue Badge for at least 2 years","ARE in English within the last 3 years","At least 3 Performance Assessments averaging 85% or more over 2 years"],
 tournaments:"Tournaments",t_none:"No selections yet",t_none_t:"This umpire is not in the selections export. Umpires will be able to add missing events themselves.",
 as_umpire:"umpire",upcoming_s:"Upcoming",past_s:"Past",t_count:(n,y)=>`${n} ${n===1?"tournament":"tournaments"} in ${y}`,year_lbl:"Year",
 often:"Most often at the same events",often_sub:(n,y)=>`${n} ${n===1?"colleague":"colleagues"} at ${y} events — umpires, referees and other officials`,often_t:n=>`${n} shared ${n===1?"event":"events"}`,co_with:n=>`Shared events with ${n}`,per_src:s=>`per ${s}`,ius_act:"IU",ius_new:"IU, new",ius_inact:"IU, inactive",ius_nu:"NU",iu_doc:"ITTF URC — Umpire Career Development (15 Jan 2026)",iut_act_list:"Active International Umpire (ITTF Umpire Level 3): listed in the ITTF “List of Active International Umpires” of 1 Jan 2026. An IU is active after officiating at least 1 international tournament in the previous 2 calendar years — §2.1 “ITTF Umpires Level 3 (IUs) ‘active’”.",iut_act_worked:"Active International Umpire: not in the active list of 1 Jan 2026, but worked at a tournament in 2026. Under §2.1 an umpire becomes active again by working at an event.",iut_new:"New International Umpire: passed the IU exam in 2024 (number 24…), no tournament yet. Such umpires are active in the ITTF database and may apply for events until 31 Dec 2026; they appear in the active list after their first event — §2.1.",iut_inact_og:"Archived International Umpire: an ITTF official or national technical official at the Olympic Games; not found in the loaded IU registers (2022, 2025, 2026), IU number unknown. Curator decision, 25 Oct 2026.",iut_inact:"Inactive International Umpire: in the IU register but not in the active list of 1 Jan 2026, and we see no tournament in 2026. May only be nominated for WTT Youth Contender events or as a local umpire below WTT Contender level. From 1 Jan 2027 an umpire inactive for more than 4 years must pass the exam again (2026 is a transition year) — §2.1.",iut_nu:"National Umpire (ITTF Umpire Level 2, §1.2): not in the ITTF IU register of 1 Nov 2022 nor in the 2025 and 2026 active IU lists. Results of the 2026 IU exam are not reflected yet.",extra_note_iu:"This umpire is not in the active IU list of 1 Jan 2026; the IU number was found in the ITTF register (1 Nov 2022) or the 2025 active list. The profile is built from tournament selections; the badge is as given in the selection.",loc_unknown:"Local umpires for this tournament are not known yet.",sel_wait:d=>`We are looking for selections data for this tournament.`,sel_title:"Add officials to this tournament",sel_one:"One by one",sel_file:"Upload a file",sel_list:"Officials",sel_id:"Umpire/referee ID",sel_id_ph:"IU / IR",sel_id_ok:(n,a)=>`In our lists: ${n}${a?", "+a:""}. Name and association are filled in.`,sel_id_new:"This ID is not in our lists yet. We will accept the entry and check it by hand.",sel_id_amb:n=>`${n} is an IU number and an IR number of two different people. Type “IU ${n}” or “IR ${n}”.`,sel_need_id:"Every filled line needs an ID and a name.",sel_mod_note:"Lines with an ID we do not know go to manual review.",sel_name:"Name",sel_assoc:"Association",sel_more:"Add another",sel_need:"Enter at least one name.",sel_need_f:"Choose a file.",loc_types:"PDF, CSV, TXT, JPG or PNG, up to 20 MB. Save Excel and Word files as PDF.",st_saving:"Saving…",st_saved:"Saved. The request went to the curator for review — its status will show on this page.",st_nostore:"To send a submission, sign in with an email link — the “Sign in” button at the top of the page.",st_badtype:f=>`“${f}” is in an unsupported format: save it as PDF.`,st_noright:"You can’t submit yet. Ask the curator for Contributor access.",st_noassets:"The file could not be uploaded to storage. Try again, or send the submission without it.",st_fail:"Couldn’t save. Please try again.",st_users:"Added by users",st_users_note:"Confirmed by the website curator from requests on the site.",st_mine:"Your requests for this tournament",st_pending:"under review",st_accepted:"accepted",st_rejected:"rejected",st_inbox:"Requests",st_inbox_sub:"User requests: “That’s me!”, “Add an umpire”, “I worked at this tournament” and uploaded lists of local umpires. Rows you check and approve go into the database at once and appear on the site; uploaded lists are read by AI. “That’s me!” and removing an umpire from the site are still handled by hand.",st_pending_p:"Under review",st_accepted_p:"Accepted",st_rejected_p:"Rejected",st_all_p:"All",st_refresh:"Refresh",st_from:"Sent by",st_someone:"a user",st_dates:"Dates",st_who:"Who (as entered)",st_accept_was:"Accept and show on the tournament",st_accept_loc:"Mark as processed",ibx_del:"Removal request",ibx_idchk:"ID to check",ibx_self:"About themselves",st_reject:"Reject",st_reopen:"Return to review",ibx_rows:"What goes into the database",ibx_rows_sub:"Check the rows: the ticked ones are added as soon as you approve, and appear on the site. A person without an “on the site” link will be created as new.",ibx_h:["Add","Action","IU / IR no.","Family name","First name","Assoc.","Role","From","To","",""],ibx_hp:["Add","IU / IR no.","Family name","First name","Assoc.","Level","",""],ibx_add:"Add",ibx_remove:"Remove",ibx_onsite:"on the site",ibx_new:"new person",ibx_notfound:"not found on the site",ibx_like:"looks like:",ibx_delrow:"Delete row",ibx_addrow:"+ row",ibx_parse:"Read the file (AI)",ibx_parsing:"Reading the file…",ibx_parsed:n=>`${n} rows read from the file. Check them before approving.`,ibx_need_parse:"No rows yet — read the file or add rows by hand.",ibx_norows:"No rows — add them by hand.",ibx_apply:n=>`Approve and add (${n})`,ibx_none:"Tick at least one row.",ibx_done:n=>`${n} rows added. The directory is published; reload the page to see the changes.`,ibx_err:e=>`Failed: ${e}`,ibx_nokey:"File reading is not set up: the ANTHROPIC_API_KEY secret is missing in Supabase.",ibx_applied:"Added to the database",ibx_r_added:"added",ibx_r_created:"created and added",ibx_r_skipped:"already there — skipped",ibx_r_removed:"removed from the tournament",ibx_revert:"Undo",ibx_revert_q:"Undo everything this submission added and return it to review?",st_empty:"Nothing here yet.",st_loading:"Loading…",st_noadmin:"This page is for curators (editors) only.",loc_upload:"Upload a list of local umpires",loc_was:"I worked at this tournament",loc_up_sub:"An umpire schedule, a selection letter or any list of umpires at this tournament will do. The curator will check the file and add the umpires to the database.",loc_was_sub:"Tell us your role and the days you worked. The curator will check and add you to the tournament.",loc_file:"File",loc_kind:"What kind of document",loc_kinds:["Umpire schedule","Selection letter","Other list of umpires"],loc_role:"Role at the tournament",loc_from:"From",loc_to:"To",loc_comment:"Comment",loc_ph_up:"E.g. final-day schedule; who did not work every day",loc_ph_was:"E.g. worked in the qualification only",loc_privacy:"Only names, IU numbers, roles, associations and dates are taken from documents. Passport data, dates of birth and contacts are never published.",loc_check:"The curator confirms participation — from a document or from colleagues at this tournament.",as_umpire_cap:"Umpire",not_final:"left early",src_local:"Local source",src_rest:"Everyone else: ITTF/WTT selections.",venue:{"wem":"OVO Arena Wembley","cb":"Copper Box Arena","wem+cb":"OVO Arena Wembley & Copper Box Arena","nofinal":"not on the final-day schedule; exact last day unknown","known":"only these days are known from the schedules"},
 about:"About",sex:"Sex",female:"female",male:"male",city:"City",player:"Playing experience",uniform:"Uniform",match:"Most memorable match",
 not_set:"not given",not_set_f:"not given",prof_empty:"Profile not filled in",prof_empty_t:"If this is you, press “That's me!” — once confirmed you can add a photo, tournaments and your story.",
 colleagues:c=>`Colleagues: ${c}`,colleagues_n:n=>`${n} international ${n===1?"umpire":"umpires"}`,all_n:n=>`All ${n} →`,
 sources:"Sources",src_active:"List of Active International Umpires 01.01.2026",src_bb:"Blue Badge Umpires 01.10.2026",src_gb:"Gold Badge Umpires, October 2026",src_ev:"ITTF/WTT selections",proto:"Curated independent project.",
 extra_note:"This umpire is not in the ITTF lists we loaded. The profile is built from tournament selections; the badge is as given in the selection.",
 claim_sub:"The curator of your association, or a colleague from it, will confirm the request. Then you can fill in your profile.",
 add_sub:"Suggest an umpire who is not in the ITTF lists. The entry appears after the association curator checks it.",
 your_profile:"Your profile",ph_profile:"Surname or IU number",name_l:"Surname and first name",cat_l:"Badge",add_self:"I am filling this in for myself",add_list:"Umpires",add_lvl:"Level",add_nu:"NU",add_iu:"IU",add_id_note:"Level: NU — National Umpire, IU — International Umpire. An IU needs the IU number; national umpires have no international number, so leave the field empty.",add_known:n=>`Already on the site: ${n}. Name and association are filled in.`,add_need:"Every filled line needs a name, and an International Umpire also needs the IU number.",add_del_who:"IU or IR number of the person to remove",add_del_found:n=>`Found: ${n}.`,add_del_unknown:"This number is not in our lists — tell us in the comment who it is.",add_del_need:"Give the number, or write in the comment who should be removed and why.",add_del_why:"Why should this person be removed? If you do not know the number, write who it is.",add_file_note:"A list of umpires in one file: names, IU numbers where they exist, associations and levels.",
 email:"Contact email",close:"Close",send:"Send",sent:"This is a prototype: nothing is sent. On the live site the request goes to the curator.",
 sex_aria:"Sex",yr_missing:" (year not given)",
 months:["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
 months_full:["January","February","March","April","May","June","July","August","September","October","November","December"],
 lv:{WB:"White Badge",BB:"Blue Badge",GB:"Gold Badge",BBP:"BB in progress",NU:"National Umpire",EV:"Evaluator",IR:"International Referee",IRA:"IR Advanced",UNK:"Badge not stated",prog:"in progress"}
}};
let LANG="en"; /* посетителю всегда английский; сохранённый выбор применяется только куратору, см. syncSession */
const T=()=>I18N[LANG];
const plural=(n,a,b,c)=>{const m=n%10,h=n%100;return m==1&&h!=11?a:(m>=2&&m<=4&&(h<10||h>=20)?b:c)};
const fmt = n=>n.toLocaleString(LANG==="ru"?"ru-RU":"en-GB");

/* ---------- data ---------- */
/* ITTF member associations with no active international umpire (directory.ittf.com, 227 members); pages exist for all (curator 30.10.2026) */
const ASSOC_X = [["Afghanistan", "AFG"], ["American Samoa", "ASA"], ["Andorra", "AND"], ["Angola", "ANG"], ["Anguilla", "AIA"], ["Antigua and Barbuda", "ANT"], ["Armenia", "ARM"], ["Aruba", "ARU"], ["Bahamas", "BAH"], ["Bangladesh", "BAN"], ["Belize", "BIZ"], ["Bermuda", "BER"], ["Bhutan", "BHU"], ["Bonaire", "BES"], ["British Virgin Islands", "IVB"], ["Burkina Faso", "BUR"], ["Burundi", "BDI"], ["Cambodia", "CAM"], ["Cape Verde", "CPV"], ["Cayman Islands", "CAY"], ["Central Africa", "CAF"], ["Chad", "CHA"], ["Comoros", "COM"], ["Congo Brazzaville", "CGO"], ["Congo Democratic", "COD"], ["Cook Islands", "COK"], ["Dominica W.I.", "DMA"], ["East Timor", "TLS"], ["Equatorial Guinea", "GEQ"], ["Eritrea", "ERI"], ["Eswatini", "SWZ"], ["Ethiopia", "ETH"], ["Falkland Islands", "FLK"], ["Faroe Islands", "FRO"], ["Fiji", "FIJ"], ["Gabon", "GAB"], ["Gambia", "GAM"], ["Gibraltar", "GIB"], ["Greenland", "GRL"], ["Grenada", "GRN"], ["Guam", "GUM"], ["Guinea", "GUI"], ["Guinea-Bissau", "GBS"], ["Guyana", "GUY"], ["Haiti", "HAI"], ["Ireland", "IRL"], ["Isle of Man", "IMN"], ["Jersey", "JEY"], ["Kenya", "KEN"], ["Kiribati", "KIR"], ["Kyrgyzstan", "KGZ"], ["Laos", "LAO"], ["Liberia", "LBR"], ["Liechtenstein", "LIE"], ["Malawi", "MAW"], ["Mali", "MLI"], ["Malta", "MLT"], ["Marshall Islands", "MHL"], ["Mauritania", "MTN"], ["Mauritius", "MRI"], ["Micronesia", "FSM"], ["Moldova", "MDA"], ["Monaco", "MON"], ["Mozambique", "MOZ"], ["Namibia", "NAM"], ["Nauru", "NRU"], ["Niger", "NIG"], ["Niue", "NIU"], ["Norfolk Island", "NFK"], ["Northern Mariana Islands", "MNP"], ["Palau", "PLW"], ["Papua New Guinea", "PNG"], ["Rwanda", "RWA"], ["Saint Kitts and Nevis", "SKN"], ["Samoa", "SAM"], ["San Marino", "SMR"], ["Sao Tome and Principe", "STP"], ["Seychelles", "SEY"], ["Sierra Leone", "SLE"], ["Solomon Islands", "SOL"], ["Somalia", "SOM"], ["South Sudan", "SSD"], ["Sri Lanka", "SRI"], ["St. Lucia", "LCA"], ["St. Maarten", "MAF"], ["St. Vincent", "VIN"], ["Sudan", "SUD"], ["Suriname", "SUR"], ["Tahiti", "PYF"], ["Tajikistan", "TJK"], ["Tanzania", "TAN"], ["Togo", "TOG"], ["Tokelau", "TKL"], ["Tonga", "TGA"], ["Turkmenistan", "TKM"], ["Tuvalu", "TUV"], ["US Virgin Islands", "ISV"], ["Uruguay", "URU"], ["Uzbekistan", "UZB"], ["Vanuatu", "VAN"], ["Vietnam", "VIE"], ["Wallis and Futuna", "WLF"], ["Zimbabwe", "ZIM"]];
const MAP_ASSOC = {"Afghanistan": "AFG", "Anguilla": "AIA", "Andorra": "AND", "Angola": "ANG", "Antigua and Barb.": "ANT", "Armenia": "ARM", "Aruba": "ARU", "American Samoa": "ASA", "Bahamas": "BAH", "Bangladesh": "BAN", "Burundi": "BDI", "Bermuda": "BER", "Bhutan": "BHU", "Belize": "BIZ", "Burkina Faso": "BUR", "Central African Rep.": "CAF", "Cambodia": "CAM", "Cayman Is.": "CAY", "Congo": "CGO", "Chad": "CHA", "Dem. Rep. Congo": "COD", "Cook Is.": "COK", "Comoros": "COM", "Cabo Verde": "CPV", "Dominica": "DMA", "Eritrea": "ERI", "Ethiopia": "ETH", "Fiji": "FIJ", "Falkland Is.": "FLK", "Faeroe Is.": "FRO", "Micronesia": "FSM", "Gabon": "GAB", "Gambia": "GAM", "Guinea-Bissau": "GBS", "Eq. Guinea": "GEQ", "Greenland": "GRL", "Grenada": "GRN", "Guinea": "GUI", "Guam": "GUM", "Guyana": "GUY", "Haiti": "HAI", "Isle of Man": "IMN", "Ireland": "IRL", "U.S. Virgin Is.": "ISV", "British Virgin Is.": "IVB", "Jersey": "JEY", "Kenya": "KEN", "Kyrgyzstan": "KGZ", "Kiribati": "KIR", "Laos": "LAO", "Liberia": "LBR", "Saint Lucia": "LCA", "Liechtenstein": "LIE", "St-Martin": "MAF", "Malawi": "MAW", "Moldova": "MDA", "Marshall Is.": "MHL", "Mali": "MLI", "Malta": "MLT", "N. Mariana Is.": "MNP", "Monaco": "MON", "Mozambique": "MOZ", "Mauritius": "MRI", "Mauritania": "MTN", "Namibia": "NAM", "Norfolk Island": "NFK", "Niger": "NIG", "Niue": "NIU", "Nauru": "NRU", "Palau": "PLW", "Papua New Guinea": "PNG", "Fr. Polynesia": "PYF", "Rwanda": "RWA", "Samoa": "SAM", "Seychelles": "SEY", "St. Kitts and Nevis": "SKN", "Sierra Leone": "SLE", "San Marino": "SMR", "Solomon Is.": "SOL", "Somalia": "SOM", "Sri Lanka": "SRI", "S. Sudan": "SSD", "São Tomé and Principe": "STP", "Sudan": "SUD", "Suriname": "SUR", "eSwatini": "SWZ", "Tanzania": "TAN", "Tonga": "TGA", "Tajikistan": "TJK", "Turkmenistan": "TKM", "Timor-Leste": "TLS", "Togo": "TOG", "Uruguay": "URU", "Uzbekistan": "UZB", "Vanuatu": "VAN", "Vietnam": "VIE", "St. Vin. and Gren.": "VIN", "Wallis and Futuna Is.": "WLF", "Zimbabwe": "ZIM", "Northern Ireland": "IRL", "Sint Maarten": "MAF"}; /* map shape name -> code */
const COUNTRIES = DATA.c.concat(ASSOC_X).map(([name,code],i)=>({i,name,code:code||"",slug:"c"+name.toLowerCase().replace(/[^a-z]/g,""),list:[]}));
const CBYCODE = new Map(COUNTRIES.map(c=>[c.code,c]));
const CBYNAME = new Map(COUNTRIES.map(c=>[c.name,c])); /* some tournament rosters give only the association name */
const byName=(a,b)=>a.name.localeCompare(b.name);
const OFF = DATA.o.map((a,k)=>({k,iu:a[0],sur:a[1],first:a[2],c:COUNTRIES[a[3]],lvl:a[4],sex:a[5],bb:a[6],gb:a[7],are:a[8],act:a[9],asg:[]}));
/* current name differs from the ITTF list (curator, 19.10.2026) */
const NAME_NOW={14809:["VASINOVA","Karina"]};
OFF.forEach(o=>{const n=NAME_NOW[o.iu];if(n){o.aka=o.sur+" "+o.first;o.sur=n[0];o.first=n[1];}});
const BYIU = new Map(OFF.map(o=>[o.iu,o]));
OFF.forEach(o=>o.c.list.push(o));
const EXTRA = EV.x.map((a,k)=>({k,x:true,sur:a[0],first:a[1],cname:a[2],c:a[3]>=0?COUNTRIES[a[3]]:(CBYCODE.get(a[5])||CBYNAME.get(a[2])||null),csv:a[4],code:a[5]||"",iuX:a[6]||0,arch:a[7]===1||a[7]===3,ogp:a[7]===2,added:a[7]===4,ogo:false,asg:[]})); /* a[7]===3 = Games official (jury, TD, NTO) without IU evidence: was TBA (25.10.2026); since 01.11.2026 an archived IU, level WB (curator: any non-umpire officiating role at an international event implies at least IU) */ /* arch = archived IU without a known number (Olympic officials 2000–2020, curator 25.10.2026) */
/* Roles at an event. Referee roles count as refereeing; the others are event officials (shown, not counted in the referee top-10). */
const ROLES=[["Technical Delegate","TD"],["Assistant Technical Delegate","Asst. TD"],["Competition Manager","CM"],["Assistant Competition Manager","Asst. CM"],["Jury Member","Jury"],["Technical Officials Supervisor","TO Supervisor"],["Referee",""],["Deputy Referee",""],["Assistant Referee",""],["Referee Team",""],["Racket Tester","RCC"],["TTR Match Official","TTR"]]; /* Racket Tester, TTR Match Official: Mixed Team World Cup 2026 roster (curator 27.10.2026) */
const ROLE_IX=new Map(ROLES.map((r,i)=>[r[0],i]));
const REF_ROLES=new Set(["Referee","Deputy Referee","Assistant Referee","Referee Team"]);
const isRefRole=r=>REF_ROLES.has(r);
const roleShort=r=>{const x=ROLES[ROLE_IX.get(r)];return x&&x[1]?`<abbr title="${r}">${x[1]}</abbr>`:esc(r);};
/* IU status (owner's rules, Oct 2026; may change from 2027):
   IU          — in the ITTF active list 01.01.2026, or worked at a tournament in 2026 that has started
   IU, new     — passed the IU exam in 2024 (number 24…) and no tournament yet
   IU, inact.  — in the IU register (01.11.2022) or the 2025 active list, not active
   NU          — in none of the registers (the 2026 exam is not reflected yet)
   Only people with a profile (2026 list or seen at a tournament) get a status. */
const IU_DOC="https://www.ittf.com/committees/umpires-referees/documents";
function iuStatus(p){
  if(p.ogo) return null;
  if(p.isRef) return p.iuR?{k:String(p.iuR).padStart(5,"0").startsWith("24")?"new":"inact",iu:p.iuR}:null;
  if(!p.x) return {k:"act",why:"list",iu:p.iu};
  if(!p.iuX) return p.arch?{k:"inact",why:"og"}:{k:"nu"};
  if(p.asg.some(a=>a.role==="umpire"&&a.e.s<=TODAY)) return {k:"act",why:"worked",iu:p.iuX};
  return {k:String(p.iuX).padStart(5,"0").startsWith("24")?"new":"inact",iu:p.iuX};
}
function iuChip(p,withNum=true){
  const s=iuStatus(p); if(!s) return "";
  const t=T(); const lab=t["ius_"+s.k]; const tip=t["iut_"+s.k+(s.why?"_"+s.why:"")];
  return `<span class="idn"><span class="iust" tabindex="0">${lab}<span class="iutip" role="tooltip">${tip} <a href="${IU_DOC}" target="_blank" rel="noopener">${t.iu_doc}</a></span></span>${withNum&&s.iu?` <span class="num">${String(s.iu).padStart(5,"0")}</span>`:""}</span>`;
}
const roleName=r=>r==="umpire"?T().as_umpire_cap:r;
const nRef=e=>e.ref.filter(r=>isRefRole(r.role)).length, nOff=e=>e.ref.length-nRef(e);
const SRC = EV.src||[];
const srcLink=(k,label)=>SRC[k][2]?`<a href="${SRC[k][2]}" target="_blank" rel="noopener">${label}</a>`:label; /* letters/forms with no public URL are named, not linked */ /* [publisher, title, url] — local sources */
const EV_HID=new Set(EV.hid||[]); /* турниры, которые видит только куратор (core.events.curator_only, 12.12.2026) */
const EVENTS = EV.ev.map((a,i)=>({i,name:a[0],s:a[1],e:a[2],type:a[3],fed:a[4]||"",region:a[5]||"",hid:EV_HID.has(i),ump:[],ref:[]})); /* type "cont" = continental event (fed: ETTU…, region: EU…), not open to all associations */
/* IU numbers of referees who are not in the 2026 active IU list (matched by name + association with the IU register 2022 / list 2025, 19.10.2026) */
/* Paralympic Games (Rio 2016 + Paris 2024 ITO lists; Rio PG not linked: CHEE Christina MAS Asst TD, GHEORGHE USA, STEVENSON AUS jury; RAGAB ElSaied EGY = ATTA Assayed Ragab 04106, WIEKART-JAGER Ina NED = 88007 — confirmed by the curator 19.10.2026): same key as OLY → [[year, role u/r/d/td/jc/jd/j, source p = Paris 2024 ITOs list (PDF from the curator, 19.10.2026)]]. Not matched to an IU: WU Sheng-kuang TPE (Jury Deputy Chair), KAJEE Hajera RSA, CALLE Paul ECU, SANDLEY Sarah AUS (Jury), */
/* Blue Badge qualification dates (earliest «Qualified on») from the Blue Badge lists 01.01.2024 – 01.10.2026 in Umpires_Lists (curator 28.10.2026); used where the current list gives no date, e.g. umpires now on the Gold Badge list */
/* BB date shown: the current list's date, else the earliest BB-list date — but only if it precedes the first Gold Badge period (a later one is a return from GB, not the qualification) */
const bbDate=(o,iu)=>{const g=GBH.gbp[iu], ok=d=>!!d&&!(o.lvl===2&&g&&g.length&&d.slice(0,7)>=g[0][0])&&!(o.lvl!==2&&!o.bb&&g&&g.length&&d.slice(0,7)>=g[0][0]);return ok(o.bb)?o.bb:ok(BBQ[iu])?BBQ[iu]:"";};
const REFS = (EV.ir||[]).map((a,k)=>{const o=a[7]>=0?OFF[a[7]]:null;const r={k,ir:a[0],iuR:REF_IU[a[0]]||0,sur:a[1].toUpperCase(),first:a[2],c:a[3]>=0?COUNTRIES[a[3]]:(CBYCODE.get(a[4])||null),code:a[4],sex:a[6],o,st:a[8]||"A",asg:[],isRef:true};if(o){o.irNo=a[0];o.irSt=r.st;}return r;});
TRN.forEach(([iu,ir,ev,mt])=>{const r=ir?REFS.find(x=>x.ir===ir):null;const p=(iu&&BYIU.get(iu))||(r&&(r.o||r));if(!p)return;p.evl=p.evl||!!ev;p.mnt=p.mnt||!!mt;});
const roleChips=p=>(p.evl?`<span class="badge bt">Evaluator</span>`:"")+(p.mnt?`<span class="badge bt">Mentor</span>`:"");
const CONT = {"AFG": "AS", "AIA": "AM", "ALB": "EU", "ALG": "AF", "AND": "EU", "ANG": "AF", "ANT": "AM", "ARG": "AM", "ARM": "EU", "ARU": "AM", "ASA": "OC", "AUS": "OC", "AUT": "EU", "AZE": "EU", "BAH": "AM", "BAN": "AS", "BAR": "AM", "BDI": "AF", "BEL": "EU", "BEN": "AF", "BER": "AM", "BES": "AM", "BHU": "AS", "BIH": "EU", "BIZ": "AM", "BLR": "EU", "BOL": "AM", "BOT": "AF", "BRA": "AM", "BRN": "AS", "BRU": "AS", "BUL": "EU", "BUR": "AF", "CAF": "AF", "CAM": "AS", "CAN": "AM", "CAY": "AM", "CGO": "AF", "CHA": "AF", "CHI": "AM", "CHN": "AS", "CIV": "AF", "CMR": "AF", "COD": "AF", "COK": "OC", "COL": "AM", "COM": "AF", "CPV": "AF", "CRC": "AM", "CRO": "EU", "CUB": "AM", "CUW": "AM", "CYP": "EU", "CZE": "EU", "DEN": "EU", "DJI": "AF", "DMA": "AM", "DOM": "AM", "ECU": "AM", "EGY": "AF", "ENG": "EU", "ERI": "AF", "ESA": "AM", "ESP": "EU", "EST": "EU", "ETH": "AF", "FIJ": "OC", "FIN": "EU", "FLK": "AM", "FRA": "EU", "FRO": "EU", "FSM": "OC", "GAB": "AF", "GAM": "AF", "GBS": "AF", "GEO": "EU", "GEQ": "AF", "GER": "EU", "GGY": "EU", "GHA": "AF", "GIB": "EU", "GRE": "EU", "GRL": "EU", "GRN": "AM", "GUA": "AM", "GUI": "AF", "GUM": "OC", "GUY": "AM", "HAI": "AM", "HKG": "AS", "HON": "AM", "HUN": "EU", "IMN": "EU", "INA": "AS", "IND": "AS", "IRI": "AS", "IRL": "EU", "IRQ": "AS", "ISL": "EU", "ISR": "EU", "ISV": "AM", "ITA": "EU", "IVB": "AM", "JAM": "AM", "JEY": "EU", "JOR": "AS", "JPN": "AS", "KAZ": "AS", "KEN": "AF", "KGZ": "AS", "KIR": "OC", "KOR": "AS", "KOS": "EU", "KSA": "AS", "KUW": "AS", "LAO": "AS", "LAT": "EU", "LBA": "AF", "LBN": "AS", "LBR": "AF", "LCA": "AM", "LES": "AF", "LIE": "EU", "LTU": "EU", "LUX": "EU", "MAC": "AS", "MAD": "AF", "MAF": "AM", "MAR": "AF", "MAS": "AS", "MAW": "AF", "MDA": "EU", "MDV": "AS", "MEX": "AM", "MGL": "AS", "MHL": "OC", "MKD": "EU", "MLI": "AF", "MLT": "EU", "MNE": "EU", "MNP": "OC", "MON": "EU", "MOZ": "AF", "MRI": "AF", "MTN": "AF", "MYA": "AS", "NAM": "AF", "NCA": "AM", "NCL": "OC", "NED": "EU", "NEP": "AS", "NFK": "OC", "NGR": "AF", "NIG": "AF", "NIU": "OC", "NOR": "EU", "NRU": "OC", "NZL": "OC", "OMA": "AS", "PAK": "AS", "PAN": "AM", "PAR": "AM", "PER": "AM", "PHI": "AS", "PLE": "AS", "PLW": "OC", "PNG": "OC", "POL": "EU", "POR": "EU", "PRK": "AS", "PUR": "AM", "PYF": "OC", "QAT": "AS", "ROU": "EU", "RSA": "AF", "RUS": "EU", "RWA": "AF", "SAM": "OC", "SCO": "EU", "SEN": "AF", "SEY": "AF", "SGP": "AS", "SKN": "AM", "SLE": "AF", "SLO": "EU", "SMR": "EU", "SOL": "OC", "SOM": "AF", "SRB": "EU", "SRI": "AS", "SSD": "AF", "STP": "AF", "SUD": "AF", "SUI": "EU", "SUR": "AM", "SVK": "EU", "SWE": "EU", "SWZ": "AF", "SYR": "AS", "TAN": "AF", "TGA": "OC", "THA": "AS", "TJK": "AS", "TKL": "OC", "TKM": "AS", "TLS": "AS", "TOG": "AF", "TPE": "AS", "TTO": "AM", "TUN": "AF", "TUR": "EU", "TUV": "OC", "UAE": "AS", "UGA": "AF", "UKR": "EU", "URU": "AM", "USA": "AM", "UZB": "AS", "VAN": "OC", "VEN": "AM", "VIE": "AS", "VIN": "AM", "WAL": "EU", "WLF": "OC", "YEM": "AS", "ZAM": "AF", "ZIM": "AF"}; /* by ITTF code, from directory.ittf.com (227 member associations) */
/* ITTF code -> flag file in flag-icons (MIT). England, Scotland, Wales and Kosovo
   have their own flags there; Chinese Taipei uses tw (curator 12.11.2026). */
const FLAG = {"AFG":"af","AIA":"ai","ALB":"al","ALG":"dz","AND":"ad","ANG":"ao","ANT":"ag","ARG":"ar","ARM":"am","ARU":"aw","ASA":"as","AUS":"au","AUT":"at","AZE":"az","BAH":"bs","BAN":"bd","BAR":"bb","BDI":"bi","BEL":"be","BEN":"bj","BER":"bm","BES":"bq","BHU":"bt","BIH":"ba","BIZ":"bz","BLR":"by","BOL":"bo","BOT":"bw","BRA":"br","BRN":"bh","BRU":"bn","BUL":"bg","BUR":"bf","CAF":"cf","CAM":"kh","CAN":"ca","CAY":"ky","CGO":"cg","CHA":"td","CHI":"cl","CHN":"cn","CIV":"ci","CMR":"cm","COD":"cd","COK":"ck","COL":"co","COM":"km","CPV":"cv","CRC":"cr","CRO":"hr","CUB":"cu","CUW":"cw","CYP":"cy","CZE":"cz","DEN":"dk","DJI":"dj","DMA":"dm","DOM":"do","ECU":"ec","EGY":"eg","ENG":"gb-eng","ERI":"er","ESA":"sv","ESP":"es","EST":"ee","ETH":"et","FIJ":"fj","FIN":"fi","FLK":"fk","FRA":"fr","FRO":"fo","FSM":"fm","GAB":"ga","GAM":"gm","GBS":"gw","GEO":"ge","GEQ":"gq","GER":"de","GGY":"gg","GHA":"gh","GIB":"gi","GRE":"gr","GRL":"gl","GRN":"gd","GUA":"gt","GUI":"gn","GUM":"gu","GUY":"gy","HAI":"ht","HKG":"hk","HON":"hn","HUN":"hu","IMN":"im","INA":"id","IND":"in","IRI":"ir","IRL":"ie","IRQ":"iq","ISL":"is","ISR":"il","ISV":"vi","ITA":"it","IVB":"vg","JAM":"jm","JEY":"je","JOR":"jo","JPN":"jp","KAZ":"kz","KEN":"ke","KGZ":"kg","KIR":"ki","KOR":"kr","KOS":"xk","KSA":"sa","KUW":"kw","LAO":"la","LAT":"lv","LBA":"ly","LBN":"lb","LBR":"lr","LCA":"lc","LES":"ls","LIE":"li","LTU":"lt","LUX":"lu","MAC":"mo","MAD":"mg","MAF":"sx","MAR":"ma","MAS":"my","MAW":"mw","MDA":"md","MDV":"mv","MEX":"mx","MGL":"mn","MHL":"mh","MKD":"mk","MLI":"ml","MLT":"mt","MNE":"me","MNP":"mp","MON":"mc","MOZ":"mz","MRI":"mu","MTN":"mr","MYA":"mm","NAM":"na","NCA":"ni","NCL":"nc","NED":"nl","NEP":"np","NFK":"nf","NGR":"ng","NIG":"ne","NIU":"nu","NOR":"no","NRU":"nr","NZL":"nz","OMA":"om","PAK":"pk","PAN":"pa","PAR":"py","PER":"pe","PHI":"ph","PLE":"ps","PLW":"pw","PNG":"pg","POL":"pl","POR":"pt","PRK":"kp","PUR":"pr","PYF":"pf","QAT":"qa","ROU":"ro","RSA":"za","RUS":"ru","RWA":"rw","SAM":"ws","SCO":"gb-sct","SEN":"sn","SEY":"sc","SGP":"sg","SKN":"kn","SLE":"sl","SLO":"si","SMR":"sm","SOL":"sb","SOM":"so","SRB":"rs","SRI":"lk","SSD":"ss","STP":"st","SUD":"sd","SUI":"ch","SUR":"sr","SVK":"sk","SWE":"se","SWZ":"sz","SYR":"sy","TAN":"tz","TGA":"to","THA":"th","TJK":"tj","TKL":"tk","TKM":"tm","TLS":"tl","TOG":"tg","TPE":"tw","TTO":"tt","TUN":"tn","TUR":"tr","TUV":"tv","UAE":"ae","UGA":"ug","UKR":"ua","URU":"uy","USA":"us","UZB":"uz","VAN":"vu","VEN":"ve","VIE":"vn","VIN":"vc","WAL":"gb-wls","WLF":"wf","YEM":"ye","ZAM":"zm","ZIM":"zw"};
const flagImg = code => {const f=FLAG[code];return f?`<img class="flag" src="https://cdn.jsdelivr.net/npm/flag-icons@7.6.0/flags/4x3/${f}.svg" alt="" loading="lazy" width="36" height="27">`:"";};
const contOf = p=>{const k=p.c?p.c.code:(p.code||"");return CONT[k]||({NIR:"EU"})[k]||"";};
const contChip = k=>k?`<abbr class="cont" title="${T().conts[k]}">${k}</abbr>`:"";
const XNAME = {URU:"Uruguay"};
const ASSOC_N = new Set(COUNTRIES.filter(c=>c.list.length).map(c=>c.code).concat(REFS.map(r=>r.code))).size;
const ACTIVE_C = COUNTRIES.filter(c=>c.list.length);
/* Адреса профилей (решение владельца 23.11.2026):
     /umpires/16564-ali-aalmutairi/     — номер IU впереди, слаг для читаемости
     /referees/9165-abdallah-boudjahem/ — номер IR
     /umpires/lionel-titicala/          — без номера: по имени;
     /umpires/arg-lionel-titicala/      — при совпадении имён добавляется код
     /umpires/arg-lionel-titicala-2/      ассоциации, а если совпало и там — номер
   Номер впереди делает адрес устойчивым: имя можно поправить, адрес не поедет.
   У записей без номера устойчивости нет — их различает только имя, поэтому при
   правке имени адрес такого профиля меняется. Разбор и сборка живут здесь, а не
   в routes.js: им нужны данные. */
const iu5=n=>String(n).padStart(5,"0"); /* стоит здесь, а не ниже: нужен слагам адресов */
const slugText = s=>(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
const personSlug = p=>slugText((p.first||"")+" "+(p.sur||""))||"official";
const PSLUG=new Map();   /* ключ маршрута -> слаг (профили и страны) */
const PKEY=new Map();    /* "umpires/слаг" -> ключ маршрута */
function buildRouteSlugs(){
  PSLUG.clear();PKEY.clear();
  const put=(key,sec,slug)=>{PSLUG.set(key,slug);PKEY.set(sec+"/"+slug,key);};
  /* Ассоциации: /countries/saudi-arabia/. В ключе маршрута ("csaudiarabia")
     дефисов нет и он остаётся прежним — старые хешевые ссылки работают. */
  COUNTRIES.forEach(c=>put(c.slug,"countries",slugText(c.name)||c.slug.slice(1)));
  /* Турниры — в корне сайта (решение владельца 23.11.2026):
     «WTT Youth Star Contender Podgorica 2026» → /wtt-youth-star-contender-podgorica-2026/
     Название в данных уже с годом. Слаг, совпавший с разделом или с чужим
     слагом, получает номер — иначе турнир перекрыл бы раздел. */
  const taken=new Set(ROUTES.SECTIONS);
  EVENTS.forEach(e=>{
    let sl=slugText(e.name)||("event-"+e.i), base=sl, n=1;
    while(taken.has(sl))sl=base+"-"+(++n);
    taken.add(sl);put("e"+e.i,"root",sl);
  });
  OFF.forEach(o=>put("u"+o.iu,"umpires",iu5(o.iu)+"-"+personSlug(o)));
  /* Адрес есть у каждого рефери, в том числе у того, у кого есть профиль судьи:
     такой адрес ведёт на профиль судьи, а не исчезает (решение владельца
     23.11.2026). Если профиля судьи нет — человека нет в списке активных IU, и
     этот адрес у него единственный. */
  REFS.forEach(r=>put("r"+r.ir,"referees",iu5(r.ir)+"-"+personSlug(r)));
  const byName=new Map();
  EXTRA.forEach(x=>{const n=personSlug(x);if(!byName.has(n))byName.set(n,[]);byName.get(n).push(x);});
  byName.forEach((list,n)=>{
    if(list.length===1){put("x"+list[0].k,"umpires",n);return;}
    const byCode=new Map();
    list.forEach(x=>{const c=slugText((x.c&&x.c.code)||x.code||"")||"na";const sl=c+"-"+n;
      if(!byCode.has(sl))byCode.set(sl,[]);byCode.get(sl).push(x);});
    byCode.forEach((ls,sl)=>ls.forEach((x,i)=>put("x"+x.k,"umpires",i?sl+"-"+(i+1):sl)));
  });
}
buildRouteSlugs(); /* функцией, а не на месте: правило различения тёзок иначе
                      нечем проверить — в данных совпадений имён пока нет */
ROUTES.slugOf=k=>PSLUG.get(k)||null;
ROUTES.keyOf=(sec,slug)=>PKEY.get(sec+"/"+slug)||null;

const refsOf = c=>REFS.filter(r=>r.c===c&&!r.o);
const person = r=>r>=0?OFF[r]:EXTRA[-1-r];
/* Selections of an event appear on the site from e.openOn (owner's rule). Until then e.emb is set and the event has no
   umpires or referees anywhere on the site: event page, profiles, counts, Top 10, graph */
const SEL_DELAY=3, SEL_TODAY=new Date().toISOString().slice(0,10);
/* The curator sees every selection at once (owner, 07.12.2026). The data model is built once, before the
   Supabase session is known, so syncSession() keeps a flag in this browser and reloads the page once when it
   changes. e.held marks events whose selections visitors do not see yet; e.emb is e.held for everyone else. */
const SEL_ALL_KEY="umpires_sel_all", SEL_ALL=(()=>{try{return localStorage.getItem(SEL_ALL_KEY)==="1";}catch(_){return false;}})();
EVENTS.forEach(e=>{const d=new Date(e.e+"T00:00:00Z");d.setUTCDate(d.getUTCDate()+SEL_DELAY+1);e.openOn=d.toISOString().slice(0,10);e.held=e.openOn>SEL_TODAY;e.emb=e.held&&!SEL_ALL;e.gone=e.hid&&!SEL_ALL;});
EV.ua.forEach(([ei,r,lv,src,note,ds,de,urole])=>{if(EVENTS[ei].emb||EVENTS[ei].gone)return;if(lv==="UNK")lv="NU"; /* категория не указана → National Umpire (решение владельца 12.12.2026; в данных остаётся UNK) */const p=person(r),e=EVENTS[ei];src=src==null?null:src;e.ump.push({p,lv,src,note,ds,de,urole:urole||null});p.asg.push({e,role:"umpire",urole:urole||null,lv,src,note,ds,de});}); /* urole: a special umpire role shown in the Umpires list, e.g. TTR Match Official (curator 29.10.2026) */
EV.ra.forEach(([ei,r,role,src,note,ds,de])=>{const e=EVENTS[ei];if(e.emb||e.gone)return;src=src==null?null:src;const p=typeof r==="number"?(r>=0?(REFS[r].o||REFS[r]):OFF[-1-r]):(typeof r==="string"&&/^x\d+$/.test(r)?EXTRA[+r.slice(1)]:null);e.ref.push({p,name:p?null:r,role,src,ds,de});if(p)p.asg.push({e,role,lv:null,src,note,ds,de});});
/* a person's working days at an event: their own dates if the selection gives them, else the event dates */
const EV_SHOWN=EVENTS.filter(e=>!e.gone);
const EV_BY_DATE=EV_SHOWN.slice().sort((a,b)=>a.s.localeCompare(b.s)||a.e.localeCompare(b.e));
const rngOf=(p,e)=>{let s=null,x=null;p.asg.forEach(a=>{if(a.e!==e)return;const as=a.ds||e.s,ae=a.de||e.e;if(!s||as<s)s=as;if(!x||ae>x)x=ae;});return [s||e.s,x||e.e];};
const TODAY = new Date().toISOString().slice(0,10);
const LVLKEY=["WB","BB","GB"];
const GBM = {January:1,February:2,March:3,April:4,May:5,June:6,July:7,August:8,September:9,October:10,November:11,December:12};
const $ = s=>document.querySelector(s);
const esc = s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
/* Filter options with nothing behind them are disabled (curator 14.11.2026).
   The value in force is never disabled, so any dead end can still be left. */
function facetSel(sel,cur,ok){if(!sel)return;[...sel.options].forEach(o=>{o.disabled=o.value!==String(cur)&&!ok(o.value);});}
function facetBtns(nodes,key,ok){nodes.forEach(b=>{const z=!ok(b.dataset[key]);b.disabled=z;if(z)b.setAttribute("aria-disabled","true");else b.removeAttribute("aria-disabled");});}
const NFD=x=>x.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
/* Matching names across spellings (curator 14.11.2026). A query without diacritics finds the
   diacritic spelling and the other way round: Malgorzata finds Małgorzata, Reiß finds Reis and Reiss,
   Mueller finds Müller and Muller. Each letter is compared both with its closest plain Latin letter
   (ü→u, ß→s, å→a, ø→o, ł→l) and with its digraph (ü→ue, ß→ss, å→aa, ø→oe). Two different diacritics are
   never matched to each other, so Jörgensen does not find Jørgensen — only the identical spelling does. */
const DIA_1={"ß":"s","ü":"u","ö":"o","ä":"a","å":"a","æ":"a","ø":"o","œ":"o","ł":"l","đ":"d","ð":"d","þ":"t","ı":"i","ŋ":"n","ħ":"h","ſ":"s"};
const DIA_2={"ß":"ss","ü":"ue","ö":"oe","ä":"ae","å":"aa","æ":"ae","ø":"oe","œ":"oe","þ":"th","đ":"dj","ð":"dh"};
const DIA_RE=new RegExp("["+Object.keys(DIA_1).join("")+"]","g");
/* one folded character per source letter, plus that letter as written (base + its marks), so the
   two can be compared position by position */
function foldSeq(str){
  const a=[],o=[],t=str.toLowerCase().normalize("NFD");
  for(const ch of t){
    if(ch>="\u0300"&&ch<="\u036f"){if(o.length)o[o.length-1]+=ch;continue;}
    a.push(DIA_1[ch]||ch);o.push(ch);
  }
  return {a:a.join(""),o};
}
/* every spelling of the word: each letter with a digraph counts both ways (ö = o and oe), so Gossner
   finds Gößner even though the query expands one letter and not the other */
function foldVars(str){
  const t=str.toLowerCase().normalize("NFC"); let n=0;
  for(const c of t) if(DIA_2[c]!==undefined) n++;
  const base=c=>{const d=DIA_1[c];return d!==undefined?d:c.normalize("NFD").replace(/[\u0300-\u036f]/g,"");};
  if(n>4) return [[...t].map(base).join(""),[...t].map(c=>DIA_2[c]||base(c)).join("")];
  let out=[""];
  for(const c of t){const b=base(c),d2=DIA_2[c];
    out=(d2&&d2!==b)?out.flatMap(x=>[x+b,x+d2]):out.map(x=>x+b);}
  return [...new Set(out)];
}
const marked=c=>c.length>1||DIA_1[c]!==undefined; /* letter carries a diacritic */
const FOLD=new Map();
function foldInfo(s){let v=FOLD.get(s);
  if(!v){if(FOLD.size>6000)FOLD.clear();const f=foldSeq(s);
    v={l:s.toLowerCase(),p:!/[^\u0000-\u007f]/.test(s),a:f.a,o:f.o,v:foldVars(s)};FOLD.set(s,v);}
  return v;}
/* at this position the two spellings agree unless both letters carry a diacritic and the diacritics differ */
function diaOk(H,N,at){
  for(let k=0;k<N.o.length;k++){const x=H.o[at+k],y=N.o[k];
    if(x===undefined)return false;
    if(marked(x)&&marked(y)&&x!==y)return false;}
  return true;
}
function nameMatch(hay,needle,pre){
  const H=foldInfo(hay),N=foldInfo(needle);
  if(pre?H.l.startsWith(N.l):H.l.includes(N.l))return true;          /* written the same way */
  for(let i=H.a.indexOf(N.a);i>=0;i=pre?-1:H.a.indexOf(N.a,i+1)){    /* same letters, diacritics checked one by one */
    if(pre&&i!==0)break;
    if(diaOk(H,N,i))return true;
  }
  if(H.p||N.p){const f=(h,n)=>pre?h.startsWith(n):h.includes(n);     /* digraphs: ue=ü, ss=ß, aa=å */
    for(const h of H.v) for(const n of N.v) if(f(h,n))return true;}
  return false;
}
const nameHas=(h,n)=>nameMatch(h,n,false), nameStarts=(h,n)=>nameMatch(h,n,true);
/* numbers shown on a profile: IU (or the archive IU) and IR. A numeric query matches either of them,
   typed bare (16367) or padded as the site prints it (02115) — curator 14.11.2026 */
const numsOf=p=>!p?[]:[p.isRef?p.iuR:(p.x?p.iuX:p.iu), p.isRef?p.ir:p.irNo].filter(Boolean);
const numHit=(p,q)=>{const n=String(+q);return numsOf(p).some(x=>String(x).startsWith(n)||iu5(x).startsWith(q));};
const numExact=(p,q)=>{const n=+q;return numsOf(p).some(x=>x===n);};
const fullName = o=>(o.first?o.first+" ":"")+o.sur;
const href = p=>p.isRef?`#r${p.ir}`:p.x?`#x${p.k}`:`#u${p.iu}`;
/* Разметка везде пишет хеш (`#u16367`), а здесь он один раз превращается в
   настоящий путь — для тех видов страниц, которые генератор уже разложил.
   Так ни одно место разметки не знает про ROUTES.LIVE, и ссылку из адресной
   строки или из «скопировать адрес ссылки» можно переслать коллеге. */
function pathifyLinks(root){
  if(!root)return;
  root.querySelectorAll('a[href^="#"]').forEach(a=>{
    const k=a.getAttribute("href").slice(1);
    if(k&&ROUTES.live(k))a.setAttribute("href",ROUTES.path(k));
  });
}
/* Переход на маршрут из кода: клик по карте, по диаграмме, по строке таблицы.
   Разложенная страница меняет адрес через history, остальное — через хеш. */
function goTo(key){
  if(ROUTES.live(key)){history.pushState(null,"",ROUTES.path(key));route(false);}
  else location.hash="#"+key;
}
/* Тот же профиль под другим адресом (рефери, у которого есть профиль судьи;
   запись без номера, за которой стоит номер IU). Адрес подменяется на месте:
   location.replace с путём перезагрузил бы страницу целиком. */
function goReplace(key){
  if(ROUTES.live(key)){history.replaceState(null,"",ROUTES.path(key));return route(false);}
  location.replace("#"+key);
}
/* Переход по готовой ссылке из разметки: она может быть и хешем, и путём. */
function goHref(u){
  if(!u)return;
  if(u[0]==="#"){location.hash=u;return;}
  history.pushState(null,"",u);route(false);
}
const fmtDate = d=>{ if(!d) return ""; const [y,m,dd]=d.split("-"); return `${+dd} ${T().months[m-1]} ${y}`; };
const fmtRange = (s,e)=>{const [y1,m1,d1]=s.split("-"),[y2,m2,d2]=e.split("-");const M=T().months;if(s===e)return `${+d1} ${M[m1-1]} ${y1}`;
  if(y1===y2&&m1===m2) return `${+d1}–${+d2} ${M[m1-1]} ${y1}`; if(y1===y2) return `${+d1} ${M[m1-1]} – ${+d2} ${M[m2-1]} ${y1}`; return `${fmtDate(s)} – ${fmtDate(e)}`;};
const gbKey = s=>{ const p=s.split(" "); return (+p[1]||0)*100+(GBM[p[0]]||0); };
const fmtGbSince = s=>{ const p=s.split(" "); return (T().months_gen||T().months_full)[(GBM[p[0]]||1)-1]+(p[1]?" "+p[1]:T().yr_missing); };
const fmtGb = s=>{ const p=s.split(" "); return T().months_full[(GBM[p[0]]||1)-1]+(p[1]?" "+p[1]:T().yr_missing); };
const badge = l=>`<span class="badge b${l}">${T().lv[LVLKEY[l]]}</span>`;
const irBadge = st=>{const t=T();const adv=(st||"A").startsWith("AR"),prog=(st||"").endsWith("C");return `<span class="badge bi"${prog?' style="border-style:dashed"':""} title="${adv?t.lv.IRA:t.lv.IR}${prog?" · "+t.lv.prog:""}">${adv?(prog?"IR A(C)":"IR A"):"IR"}</span>`;};
const csvBadge = lv=>{const cls={WB:"b0",BB:"b1",GB:"b2",BBP:"bp",NU:"bx",EV:"bx",UNK:"bx"}[lv]||"bx";return `<span class="badge ${cls}">${T().lv[lv]||lv}</span>`;};
const evStatus = e=>e.e<TODAY?"past":e.s>TODAY?"up":"now";
const evName = e=>e.name.replace(/\b(\w)(\w*)/g,(m,a,b)=>a+b.toLowerCase()).replace(/\bWtt\b/g,"WTT").replace(/\bIttf\b/g,"ITTF").replace(/\bFisu\b/g,"FISU").replace(/\b(Ettu|Attu)\b/g,m=>m.toUpperCase()).replace(/\bIi\b/g,"II").replace(/\bIii\b/g,"III").replace(/'S\b/g,"'s");
const typeChip = e=>e.type==="cont"?`<span class="evtype t-cont" title="${T().cont_ev_t(e.fed,T().conts[e.region]||e.region)}">${e.fed||T().type_cont} · ${e.region}</span>`:`<span class="evtype t-${e.type}">${T()["type_"+e.type]}</span>`;

const counts = [0,0,0]; OFF.forEach(o=>counts[o.lvl]++);
const total = OFF.length;
const assocWithGB = new Set(OFF.filter(o=>o.lvl==2).map(o=>o.c.i)).size;
const topBadge = OFF.filter(o=>o.lvl>0);
const women = topBadge.filter(o=>o.sex==="F").length;
const PEOPLE = OFF.concat(EXTRA.filter(x=>x.asg.length||x.arch||x.ogp||x.ogo||x.added),REFS.filter(r=>!r.o));

function searchOff(q,limit=8){
  q=q.trim().toLowerCase(); if(!q) return [];
  if(/^\d+$/.test(q)){const hits=PEOPLE.filter(p=>numHit(p,q));
    hits.sort((a,b)=>numExact(b,q)-numExact(a,q));                 /* the exact number first */
    return hits.slice(0,limit);}
  const hits=[];
  for(const o of PEOPLE){ const a=o.sur+" "+o.first+(o.aka?" "+o.aka:""), b=o.first+" "+o.sur;
    if(nameStarts(a,q)||nameStarts(b,q)) hits.unshift(o); else if(nameHas(a,q)) hits.push(o);
    if(hits.length>200) break; }
  return hits.slice(0,limit);
}

/* ---------- map ---------- */
const BUCKETS_U=[[1,4],[5,14],[15,39],[40,Infinity]], BUCKETS_R=[[1,1],[2,2],[3,5],[6,Infinity]];
const mapView={k:1,tx:0,ty:0,tab:"world",who:"ump"}; /* who: "ump" | "ref" (curator 30.10.2026: default Umpires) */
const curBuckets=()=>mapView.who==="ref"?BUCKETS_R:BUCKETS_U;
const bucket=n=>n?curBuckets().findIndex(([a,b])=>n>=a&&n<=b)+1:0;
let REFN=null; const refN=c=>{if(!REFN){REFN=new Map();REFS.forEach(r=>{if(r.c)REFN.set(r.c,(REFN.get(r.c)||0)+1);});}return REFN.get(c)||0;};
const cCount=c=>mapView.who==="ref"?refN(c):c.list.length;
const shapeCount=s=>s.ci.reduce((t,i)=>t+cCount(COUNTRIES[i]),0);
function mapSvg(){
  const t=T();
  if(!MAP){
    ensureMap().then(()=>route(true)).catch(()=>{const el=$("#maploading");if(el)el.textContent=(MAP_T[LANG]||MAP_T.en).err;});
    return `<div class="map" style="min-height:260px;display:grid;place-items:center"><span class="muted" id="maploading">${t.st_loading}</span></div>`;
  }
  return `<div class="mapbar">
      <div class="tabs" role="tablist" aria-label="Map">
        <button type="button" role="tab" data-view="world" aria-selected="${mapView.tab==="world"}">${t.tab_world}</button>
        <button type="button" role="tab" data-view="europe" aria-selected="${mapView.tab==="europe"}">${t.tab_europe}</button>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-left:auto"><div class="tabs" role="tablist" aria-label="${t.map_who}">
        <button type="button" role="tab" data-who="ump" aria-selected="${mapView.who==="ump"}">${t.who_ump}</button>
        <button type="button" role="tab" data-who="ref" aria-selected="${mapView.who==="ref"}">${t.who_ref}</button>
      </div>
      <div class="zoom"><button type="button" data-z="in" aria-label="${t.zoom_in}">+</button><button type="button" data-z="out" aria-label="${t.zoom_out}">−</button><button type="button" data-z="reset" aria-label="${t.zoom_reset}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div></div>
    </div>
    <div class="map" id="map"><svg id="msvg" viewBox="0 0 ${MAP.w} ${MAP.h}" role="img" aria-label="${t.map_aria}">
      <g id="mg">${MAP.shapes.map((s,i)=>`<path d="${s.d}" data-s="${i}" class="ct q${bucket(shapeCount(s))}"/>`).join("")}
      ${MAP.dots.map(d=>{const s=MAP.shapes.findIndex(x=>x.ci.join()===d.ci.join());return `<circle cx="${d.x}" cy="${d.y}" r="3" data-s="${s}" class="ct dt q${bucket(shapeCount(MAP.shapes[s]))}"/>`}).join("")}</g>
    </svg><div class="tip" id="tip" hidden></div></div><div class="mapfoot"><span class="mapnote">${t.map_note}</span><span class="maphint">${t.map_hint}</span></div>`;
}
function mapLegend(){
  const t=T();
  return `<div class="maplegend" id="mleg"><span>${mapView.who==="ref"?t.legend_r:t.legend}</span>${curBuckets().map(([a,b],i)=>`<span class="lg"><i class="sw q${i+1}"></i>${b===Infinity?a+"+":a===b?a:a+"–"+b}</span>`).join("")}<span class="lg"><i class="sw q0"></i>${t.none}</span><span class="lg"><i class="sw q2 round"></i>${t.small}</span></div>`;
}
function wireMap(){
  const m=$("#map"); if(!m) return;
  const svg=$("#msvg"), g=$("#mg"), tip=$("#tip");
  const W=MAP.w,H=MAP.h, KMAX=14;
  const clamp=()=>{mapView.k=Math.min(KMAX,Math.max(1,mapView.k));mapView.tx=Math.min(0,Math.max(W-W*mapView.k,mapView.tx));mapView.ty=Math.min(0,Math.max(H-H*mapView.k,mapView.ty));};
  const apply=()=>{clamp();g.setAttribute("transform",`translate(${mapView.tx} ${mapView.ty}) scale(${mapView.k})`);
    g.querySelectorAll("circle.dt").forEach(c=>c.setAttribute("r",(3.2/Math.sqrt(mapView.k)).toFixed(2)));
    svg.style.touchAction=mapView.k>1.01?"none":"pan-y";
    document.querySelectorAll(".mapbar [data-view]").forEach(b=>b.setAttribute("aria-selected",b.dataset.view===mapView.tab));};
  const target=v=>{if(v==="europe"){const [x0,y0,x1,y1]=MAP.europe;const k=Math.min(W/(x1-x0),H/(y1-y0));return {k,tx:-x0*k+(W-(x1-x0)*k)/2,ty:-y0*k+(H-(y1-y0)*k)/2};}return {k:1,tx:0,ty:0};};
  let anim=0;
  const animateTo=t=>{cancelAnimationFrame(anim);const s={...mapView},t0=performance.now(),dur=matchMedia("(prefers-reduced-motion: reduce)").matches?0:380;
    const step=now=>{const p=dur?Math.min(1,(now-t0)/dur):1,e=1-Math.pow(1-p,3);
      const k=s.k*Math.pow(t.k/s.k,e);const f=(k-s.k)/((t.k-s.k)||1);
      mapView.k=k;mapView.tx=s.tx+(t.tx-s.tx)*(Math.abs(t.k-s.k)>1e-6?f:e);mapView.ty=s.ty+(t.ty-s.ty)*(Math.abs(t.k-s.k)>1e-6?f:e);apply();if(p<1)anim=requestAnimationFrame(step);};
    anim=requestAnimationFrame(step);};
  const toSvg=(cx,cy)=>{const r=svg.getBoundingClientRect();return [(cx-r.left)*W/r.width,(cy-r.top)*H/r.height];};
  const zoomAt=(px,py,f)=>{const k0=mapView.k,k1=Math.min(KMAX,Math.max(1,k0*f));mapView.tx=px-(px-mapView.tx)*(k1/k0);mapView.ty=py-(py-mapView.ty)*(k1/k0);mapView.k=k1;apply();};
  document.querySelectorAll(".mapbar [data-view]").forEach(b=>b.onclick=()=>{mapView.tab=b.dataset.view;animateTo(target(b.dataset.view));});
  document.querySelectorAll(".mapbar [data-who]").forEach(b=>b.onclick=()=>{mapView.who=b.dataset.who;
    document.querySelectorAll(".mapbar [data-who]").forEach(x=>x.setAttribute("aria-selected",x.dataset.who===mapView.who));
    g.querySelectorAll("[data-s]").forEach(el=>{const s=MAP.shapes[+el.dataset.s];if(!s)return;el.setAttribute("class",el.getAttribute("class").replace(/\bq\d\b/,"q"+bucket(shapeCount(s))));});
    hideTip();});
  document.querySelectorAll(".mapbar [data-z]").forEach(b=>b.onclick=()=>{const z=b.dataset.z;
    if(z==="reset"){mapView.tab="world";animateTo(target("world"));return;}
    const f=z==="in"?1.6:1/1.6,k1=Math.min(KMAX,Math.max(1,mapView.k*f)),cx=W/2,cy=H/2;
    animateTo({k:k1,tx:cx-(cx-mapView.tx)*(k1/mapView.k),ty:cy-(cy-mapView.ty)*(k1/mapView.k)});});
  svg.addEventListener("wheel",e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();hideTip();const [px,py]=toSvg(e.clientX,e.clientY);zoomAt(px,py,Math.exp(-e.deltaY*0.012));},{passive:false});
  let gs=1; svg.addEventListener("gesturestart",e=>{e.preventDefault();gs=1;});
  svg.addEventListener("gesturechange",e=>{e.preventDefault();const [px,py]=toSvg(e.clientX,e.clientY);zoomAt(px,py,e.scale/gs);gs=e.scale;});
  const pts=new Map(); let moved=0, pinch=null, downTarget=null;
  svg.addEventListener("pointerdown",e=>{pts.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0;downTarget=e.target.closest("[data-s]");
    if(pts.size===2){const [a,b]=[...pts.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y)};}
    if(e.pointerType!=="mouse"||mapView.k>1) try{svg.setPointerCapture(e.pointerId);}catch(_){}});
  svg.addEventListener("pointermove",e=>{const p=pts.get(e.pointerId);
    if(!p){if(e.pointerType==="mouse")hover(e);return;}
    const dx=e.clientX-p.x,dy=e.clientY-p.y;moved+=Math.abs(dx)+Math.abs(dy);p.x=e.clientX;p.y=e.clientY;
    if(pts.size===2&&pinch){const [a,b]=[...pts.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);const [px,py]=toSvg((a.x+b.x)/2,(a.y+b.y)/2);zoomAt(px,py,d/pinch.d);pinch.d=d;hideTip();return;}
    if(pts.size===1&&mapView.k>1.01&&moved>4){const r=svg.getBoundingClientRect();mapView.tx+=dx*W/r.width;mapView.ty+=dy*H/r.height;apply();hideTip();svg.classList.add("drag");}
    else if(e.pointerType==="mouse")hover(e);});
  const best=s=>s.ci.slice().sort((a,b)=>cCount(COUNTRIES[b])-cCount(COUNTRIES[a]))[0];
  const up=e=>{const had=pts.delete(e.pointerId);if(pts.size<2)pinch=null;svg.classList.remove("drag");
    if(!had||moved>6||e.type==="pointercancel")return;
    const el=downTarget; if(!el){hideTip();return;}
    const s=MAP.shapes[+el.dataset.s];
    if(e.pointerType==="mouse"){if(s.ci.length)goTo(COUNTRIES[best(s)].slug);return;}
    if(tip.dataset.s===el.dataset.s&&!tip.hidden&&s.ci.length){goTo(COUNTRIES[best(s)].slug);return;}
    showTip(el,e.clientX,e.clientY,true);};
  svg.addEventListener("pointerup",up);svg.addEventListener("pointercancel",up);
  svg.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse"&&!pts.size)hideTip();});
  function hover(e){const el=e.target.closest("[data-s]");if(!el){hideTip();return;}showTip(el,e.clientX,e.clientY,false);}
  function showTip(el,cx,cy,touch){const t=T();const s=MAP.shapes[+el.dataset.s];
    g.querySelectorAll(".on").forEach(x=>x.classList.remove("on"));g.querySelectorAll(`[data-s="${el.dataset.s}"]`).forEach(x=>x.classList.add("on"));
    if(!s.ci.length){tip.innerHTML=`<div class="tn">${esc(s.n)}</div><div class="tt">${mapView.who==="ref"?t.no_refs:t.no_umpires}</div>`;}
    else{
      tip.innerHTML=s.ci.slice().sort((a,b)=>cCount(COUNTRIES[b])-cCount(COUNTRIES[a])).map(i=>{const c=COUNTRIES[i];const n=[0,0,0];c.list.forEach(o=>n[o.lvl]++);
        if(mapView.who==="ref"){const nr=refN(c);return `<div class="tblock"><div class="tn">${esc(c.name)} <span class="code">${c.code}</span></div><div class="tt">${nr?t.n_ref(nr):t.no_refs}</div></div>`;}
        if(!c.list.length){const nr=refsOf(c).length;return `<div class="tblock"><div class="tn">${esc(c.name)} <span class="code">${c.code}</span></div><div class="tt">${nr?t.ref_only(nr):t.no_umpires}</div></div>`;}
        return `<div class="tblock"><div class="tn">${esc(c.name)} <span class="code">${c.code}</span></div><div class="tt">${t.n_umpires(c.list.length)}</div>${[2,1,0].map(l=>`<div class="tr"><span class="badge b${l}">${LVLKEY[l]}</span><span class="num">${n[l]}</span></div>`).join("")}</div>`}).join("")
        +`<div class="tgo">${touch?t.tap_again:t.click_open}</div>`;}
    tip.dataset.s=el.dataset.s;tip.hidden=false;
    const r=m.getBoundingClientRect();const tw=tip.offsetWidth,th=tip.offsetHeight;
    let x=cx-r.left+14,y=cy-r.top+14; if(x+tw>r.width-4)x=cx-r.left-tw-14; if(x<4)x=4; if(y+th>r.height-4)y=Math.max(4,cy-r.top-th-14);
    tip.style.left=x+"px";tip.style.top=y+"px";}
  function hideTip(){tip.hidden=true;tip.dataset.s="";g.querySelectorAll(".on").forEach(x=>x.classList.remove("on"));}
  apply();
}

/* ---------- Gold Badge Gantt (ported from the owner's Observable notebook) ---------- */
const ganttState={status:"all",sex:["F","M"],sort:"start",ctry:""};
let GCTRY_N=new Map(); /* country code -> umpires under the other Gold Badge filters; filled by renderGantt, read by the country field */
/* countries that have (or had) a Gold Badge umpire, for the country filter */
function ganttCountries(){const n=new Map();GANTT.forEach(([iu,,,,,,c])=>{if(!n.has(c))n.set(c,new Set());n.get(c).add(iu);});
  return [...n].map(([code,s])=>({code,name:(COUNTRIES.find(x=>x.code===code)||{}).name||code,n:s.size})).sort((a,b)=>a.name.localeCompare(b.name));}
function ganttCard(){
  const t=T(), s=ganttState;
  return `<section class="card gantt" id="ganttCard">
    <div class="section-head" style="margin:0"><div><h2>${t.g_title}</h2><p class="muted" style="font-size:13px;margin:6px 0 0">${t.g_sub}</p></div></div>
    <div class="gctl">
      <div class="tabs" role="tablist" aria-label="${t.g_status}">${["active","expired","all"].map(k=>`<button type="button" role="tab" data-gst="${k}" aria-selected="${s.status===k}">${t["g_"+k]}</button>`).join("")}</div>
      <div class="chips" role="group" aria-label="${t.sex}">${["F","M"].map(k=>`<button type="button" data-gsex="${k}" aria-pressed="${s.sex.includes(k)}"><i class="gdot g${k}"></i>${k==="F"?t.g_f:t.g_m}</button>`).join("")}</div>
      <div class="gcbox"><input id="gctry" type="search" role="combobox" aria-expanded="false" aria-controls="gctryList" aria-autocomplete="list" autocomplete="off" placeholder="${t.g_ctry_ph}" aria-label="${t.g_ctry}" value="${s.ctry?esc((ganttCountries().find(c=>c.code===s.ctry)||{}).name||s.ctry):""}"><button type="button" class="gcbtn" id="gctryBtn" tabindex="-1" aria-label="${t.g_ctry_all}">▾</button><div class="gres" id="gctryList" role="listbox" hidden></div></div>
      <label class="gsort">${t.g_sort} <select id="gsort">${["start","dur"].map(k=>`<option value="${k}"${s.sort===k?" selected":""}>${t["g_s_"+k]}</option>`).join("")}</select></label>
    </div>
    <div id="ganttPlot" class="gplot"></div>
    ${CAP.admin?`<p class="muted" style="font-size:12px;margin:10px 0 0"><a href="#methodology" class="muted">${t.meth_link}</a></p>`:""}
  </section>`;
}
function renderGantt(){
  const box=$("#ganttPlot"); if(!box) return;
  const t=T();
  if(!window.Plot||!window.d3){box.innerHTML=`<div class="empty">${t.g_noload}</div>`;return;}
  const today=new Date(TODAY+"T00:00:00Z"), parse=d=>new Date(d+"T00:00:00Z");
  const all=GANTT.map(([iu,sex,name,s,e,y,c,src])=>({iu,sex,name,c,y,src,start:parse(s),end:e?parse(e):today,ongoing:!e}));
  const by=d3.group(all,d=>d.iu);
  const person=new Map([...by].map(([iu,ps])=>[iu,{active:ps.some(p=>p.ongoing),first:d3.min(ps,p=>p.start),days:d3.sum(ps,p=>Math.round((p.end-p.start)/864e5)),y:ps[0].y}]));
  const S=ganttState;
  let rows=all.filter(d=>(!S.ctry||d.c===S.ctry)&&S.sex.includes(d.sex)&&(S.status==="all"||(S.status==="active")===person.get(d.iu).active));
  {const ST=new Set(),SX=new Set(),CT=new Map();
   all.forEach(d=>{const a=person.get(d.iu).active,st=S.status==="all"||(S.status==="active")===a,ct=!S.ctry||d.c===S.ctry,sx=S.sex.includes(d.sex);
     if(ct&&sx)ST.add(a?"active":"expired");
     if(ct&&st)SX.add(d.sex);
     if(sx&&st)CT.set(d.c,(CT.get(d.c)||new Set()).add(d.iu));});
   GCTRY_N=CT;
   facetBtns([...document.querySelectorAll("[data-gst]")],"gst",v=>v===S.status||(v==="all"?ST.size>0:ST.has(v)));
   facetBtns([...document.querySelectorAll("[data-gsex]")],"gsex",v=>SX.has(v));}
  const order=[...new Set(rows.map(d=>d.iu))].sort((a,b)=>{const A=person.get(a),B=person.get(b);
    return S.sort==="year"?A.y-B.y||A.first-B.first:S.sort==="dur"?B.days-A.days||A.first-B.first:A.first-B.first||A.y-B.y;});
  const nameOf=new Map(rows.map(d=>[d.iu,d.name]));
  const domain=order.map(iu=>nameOf.get(iu));
  if(!rows.length){box.innerHTML=`<div class="empty">${t.ev_none}</div>`;return;}
  const cs=getComputedStyle(document.documentElement), col=v=>cs.getPropertyValue(v).trim();
  const labels=order.map(iu=>{const ps=rows.filter(d=>d.iu===iu);return {name:nameOf.get(iu),x:d3.min(ps,p=>p.start),c:ps[0].c};});
  const fmtM=d=>`${T().months_full[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  if(S.sort==="dur"){ /* total time as GB → ranked horizontal bars, longest first */
    const W=Math.max(260,box.clientWidth), narrow=W<560;
    const bars=order.map(iu=>{const p=person.get(iu),r=rows.find(d=>d.iu===iu);const ps=rows.filter(d=>d.iu===iu);
      return {iu,name:r.name,c:r.c,sex:r.sex,days:d3.sum(ps,q=>Math.round((q.end-q.start)/864e5)),active:p.active,n:ps.length};}).sort((a,b)=>b.days-a.days);
    const yrs=d=>(d/365.25);
    const ym=days=>{const m=Math.round(days/30.4375),y=Math.floor(m/12),mo=m%12;return LANG==="ru"?[y?`${y} ${plural(y,"год","года","лет")}`:"",mo?`${mo} мес`:""].filter(Boolean).join(" ")||"0 мес":[y?`${y} ${y===1?"yr":"yrs"}`:"",mo?`${mo} mo`:""].filter(Boolean).join(" ")||"0 mo";};
    const fmtY=v=>v.toLocaleString(LANG==="ru"?"ru-RU":"en-GB",{minimumFractionDigits:1,maximumFractionDigits:1});
    const fig=Plot.plot({
      width:W,height:bars.length*24+40,marginTop:28,marginRight:narrow?80:96,marginLeft:narrow?118:200,
      style:{fontFamily:"var(--f-body)",fontSize:"12px",color:col("--muted"),background:"transparent"},
      x:{axis:"top",grid:true,label:null,domain:[0,Math.ceil(yrs(bars[0].days))],ticks:d3.range(0,Math.ceil(yrs(bars[0].days))+1),tickFormat:d=>String(d)},
      y:{domain:bars.map(d=>d.name),label:null,tickSize:0,tickFormat:n=>narrow&&n.length>14?n.slice(0,13)+"…":n},
      color:{domain:["F","M"],range:[col("--g-f"),col("--g-m")]},
      marks:[
        Plot.barX(bars,{y:"name",x:d=>yrs(d.days),fill:"sex",rx:3,insetTop:4,insetBottom:4,fillOpacity:d=>d.active?1:0.55}),
        Plot.text(bars,{y:"name",x:d=>yrs(d.days),text:d=>ym(d.days),textAnchor:"start",dx:5,fill:col("--ink"),fontSize:11.5}),
        Plot.ruleX([0],{stroke:col("--line")}),
        Plot.tip(bars,Plot.pointerY({y:"name",x:d=>yrs(d.days),fill:col("--surface"),stroke:col("--line"),
          title:d=>`${d.name} · ${d.c}\n${t.g_total}: ${ym(d.days)} (${d.days} ${t.g_days})\n${d.n>1?t.g_periods(d.n)+"\n":""}${d.active?t.g_active_now:t.g_former}`}))
      ]
    });
    fig.addEventListener("click",()=>{const d=fig.value;if(d&&BYIU.get(d.iu))goTo("u"+d.iu);});
    fig.style.cursor="pointer";
    const cap=document.createElement("p");cap.className="gcap";cap.innerHTML=`${t.g_years} · <i class="gsw"></i>${t.g_active_now} · <i class="gsw gsw-o"></i>${t.g_former}`;
    box.replaceChildren(cap,fig); box.classList.remove("gfade"); void box.offsetWidth; box.classList.add("gfade");
    return;
  }
  const W=Math.max(260,box.clientWidth);
  const x0=d3.utcMonth.offset(d3.min(all,d=>d.start),-1), x1=d3.utcMonth.offset(today,2);
  const px=d=>8+(d-x0)/(x1-x0)*(W-20);
  /* a label that would run past the right edge is right-aligned to today instead */
  const fitsEnd=d=>px(d.x)+(d.name.length+5)*6.6>W-8;
  const fig=Plot.plot({
    width:W, height:domain.length*34+40, marginLeft:8, marginRight:12, marginTop:30,
    style:{fontFamily:"var(--f-body)",fontSize:"12px",color:col("--muted"),background:"transparent"},
    x:{type:"utc",axis:"top",grid:true,label:null,domain:[x0,x1],tickFormat:d=>d.getUTCMonth()===0?String(d.getUTCFullYear()):""},
    y:{domain,axis:null,paddingInner:0.1},
    color:{domain:["F","M"],range:[col("--g-f"),col("--g-m")]},
    marks:[
      Plot.ruleX([today],{stroke:col("--ink"),strokeDasharray:"3,3",strokeOpacity:0.6}),
      Plot.barX(rows,{y:"name",x1:"start",x2:"end",fill:"sex",rx:3,insetTop:17,insetBottom:4,fillOpacity:d=>person.get(d.iu).active?1:0.55}),
      Plot.text(labels.filter(d=>!fitsEnd(d)),{y:"name",x:"x",text:d=>`${d.name}  ${d.c}`,textAnchor:"start",dy:-6,fill:col("--ink"),fontSize:12}),
      Plot.text(labels.filter(fitsEnd),{y:"name",x:()=>today,text:d=>`${d.name}  ${d.c}`,textAnchor:"end",dx:-4,dy:-6,fill:col("--ink"),fontSize:12}),
      Plot.tip(rows,Plot.pointerY({y:"name",x1:"start",x2:"end",fill:col("--surface"),stroke:col("--line"),
        title:d=>{const p=person.get(d.iu);return `${d.name} · ${d.c}\nIU ${String(d.iu).padStart(5,"0")} · ${d.sex==="F"?t.female:t.male}\n\n${t.g_from}: ${fmtM(d.start)}\n${d.ongoing?t.g_now:`${t.g_to}: ${fmtM(d.end)}`}\n${t.g_total}: ${p.days} ${t.g_days}${d.src!=="obs"?`\n\n${t.g_arch}`:""}`;}}))
    ]
  });
  fig.addEventListener("click",()=>{const d=fig.value;if(d&&BYIU.get(d.iu))goTo("u"+d.iu);});
  fig.style.cursor="pointer";
  const cap=document.createElement("p");cap.className="gcap";cap.innerHTML=`<i class="gsw"></i>${t.g_active_now} · <i class="gsw gsw-o"></i>${t.g_former}`;
  box.replaceChildren(cap,fig); box.classList.remove("gfade"); void box.offsetWidth; box.classList.add("gfade");
}
function wireGanttCountry(){
  const inp=$("#gctry"),lst=$("#gctryList"),btn=$("#gctryBtn"),wrap=inp.parentElement,S=ganttState,t=T();
  const norm=s=>s.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  const all=ganttCountries(); let items=[],hi=-1;
  const nameOf=c=>(all.find(x=>x.code===c)||{}).name||"";
  /* counts follow the status and sex filters; a country with nothing left is disabled */
  const nOf=c=>{if(c.code)return (GCTRY_N.get(c.code)||new Set()).size;const u=new Set();GCTRY_N.forEach(v=>v.forEach(i=>u.add(i)));return u.size;};
  const dead=c=>!nOf(c)&&c.code!==S.ctry;
  const draw=q=>{const v=norm(q.trim());
    items=[{code:"",name:t.g_ctry_all},...all.filter(c=>!v||norm(c.name).includes(v)||norm(c.code).includes(v))];
    if(v)items=items.slice(1);
    hi=items.findIndex(c=>c.code===S.ctry&&!v);
    lst.innerHTML=items.length?items.map((c,i)=>`<button type="button" role="option" data-i="${i}" aria-selected="${c.code===S.ctry}" class="${i===hi?"on":""}"${dead(c)?" disabled":""}><span>${esc(c.name)}${c.code?` <span class="m">${c.code}</span>`:""}</span><span class="m">${nOf(c)}</span></button>`).join(""):`<div class="m" style="padding:8px 12px">${t.ev_none}</div>`;
    lst.hidden=false;inp.setAttribute("aria-expanded","true");};
  const close=()=>{lst.hidden=true;inp.setAttribute("aria-expanded","false");inp.value=S.ctry?nameOf(S.ctry):"";};
  const pick=c=>{if(dead(c))return;S.ctry=c.code;close();renderGantt();};
  const mark=()=>lst.querySelectorAll("button").forEach((b,i)=>{b.classList.toggle("on",i===hi);if(i===hi)b.scrollIntoView({block:"nearest"});});
  inp.onfocus=()=>{inp.select();draw("");};
  inp.onclick=()=>{if(lst.hidden)draw("");};
  inp.oninput=()=>{if(!inp.value&&S.ctry){S.ctry="";renderGantt();}draw(inp.value);};
  btn.onmousedown=e=>e.preventDefault();
  btn.onclick=()=>{if(lst.hidden){inp.focus();draw("");}else close();};
  lst.onmousedown=e=>e.preventDefault();
  lst.onclick=e=>{const b=e.target.closest("[data-i]");if(b)pick(items[+b.dataset.i]);};
  const step=d=>{let i=hi;for(;;){const j=i+d;if(j<0||j>=items.length)return hi;i=j;if(!dead(items[i]))return i;}}; /* arrows skip countries with nothing behind them */
  inp.onkeydown=e=>{
    if(e.key==="ArrowDown"){e.preventDefault();if(lst.hidden)draw("");hi=step(1);mark();}
    else if(e.key==="ArrowUp"){e.preventDefault();hi=step(-1);mark();}
    else if(e.key==="Enter"){e.preventDefault();const c=items[hi>=0?hi:0];if(c&&!lst.hidden)pick(c);}
    else if(e.key==="Escape"){close();}
  };
  inp.onblur=()=>setTimeout(close,0);
  wrap.onkeydown=null;
}
function wireGantt(){
  if(!$("#ganttCard")) return;
  document.querySelectorAll("[data-gst]").forEach(b=>b.onclick=()=>{ganttState.status=b.dataset.gst;document.querySelectorAll("[data-gst]").forEach(x=>x.setAttribute("aria-selected",x===b));renderGantt();});
  document.querySelectorAll("[data-gsex]").forEach(b=>b.onclick=()=>{const k=b.dataset.gsex,S=ganttState;S.sex=S.sex.includes(k)?S.sex.filter(x=>x!==k):[...S.sex,k];if(!S.sex.length)S.sex=["F","M"];document.querySelectorAll("[data-gsex]").forEach(x=>x.setAttribute("aria-pressed",S.sex.includes(x.dataset.gsex)));renderGantt();});
  $("#gsort").onchange=e=>{ganttState.sort=e.target.value;renderGantt();};
  wireGanttCountry();
  renderGantt();
}
let _gRz; window.addEventListener("resize",()=>{clearTimeout(_gRz);_gRz=setTimeout(renderGantt,150);});
if(window.matchMedia) matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change",()=>renderGantt());

/* ---------- views ---------- */
const searchBox=()=>{const t=T();return `<div class="search" role="search">
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
  <input id="q" type="search" autocomplete="off" placeholder="${t.search_ph}" aria-label="${t.search_aria}">
  <div class="results" id="res" hidden></div></div>
  <div class="hint">${t.example} ${tryPicks().map((o,i)=>i<2?`<button type="button" data-q="${esc(o.sur)}">${esc(tCase(o.sur))}</button>`:`<button type="button" data-q="${o.iu}">${String(o.iu).padStart(5,"0")}</button>`).join(", ")}</div>`;};
/* "Try:" examples (curator 13.11.2026): three different Gold Badge umpires of the current ITTF list, two by surname and one by IU number,
   picked at random once per browser session (sessionStorage), so every visitor sees a new set in each new session */
const tCase=s=>s.toLowerCase().replace(/(^|[\s\-'’])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase());
let TRY_P=null;
function tryPicks(){
  if(TRY_P)return TRY_P;const gb=OFF.filter(o=>o.lvl===2);let ids=null;
  try{ids=JSON.parse(sessionStorage.getItem("umpTry")||"null");}catch(_){}
  let ps=Array.isArray(ids)?ids.map(i=>gb.find(o=>o.iu===i)).filter(Boolean):[];
  if(ps.length<Math.min(3,gb.length)){const a=gb.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}ps=a.slice(0,3);
    try{sessionStorage.setItem("umpTry",JSON.stringify(ps.map(o=>o.iu)));}catch(_){}}
  return TRY_P=ps;}
const miniEvents = list=>`<div class="mini">${list.map(e=>`<a href="#e${e.i}"><span class="d">${evStatus(e)==="now"?'<span class="live"></span>':""}${fmtRange(e.s,e.e)}</span><span><span class="n">${esc(evName(e))}</span><span class="s">${T().n_ump(e.ump.length)}${nRef(e)?" · "+T().n_ref(nRef(e)):""}</span></span></a>`).join("")}</div>`;

/* Дата последней правки справочника по ключам ленты (GBH, BBQ, DATA): boot.js
   кладёт отметку времени из public.catalog в window.CATALOG_UPDATED. Старый кэш
   или офлайн-заход — отметки нет, штамп не рисуется. */
const CAT_UPD=(()=>{const v=window.CATALOG_UPDATED;if(!v)return "";const d=new Date(v);return isNaN(+d)?"":d.toISOString().slice(0,10);})();
const updMark=(text,tip)=>`<span class="newsupd muted ftip" tabindex="0" data-tip="${tip}" aria-label="${tip}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 12a8.5 8.5 0 1 1-2.6-6.1"/><path d="M20.5 3.5v5h-5"/></svg><span class="num">${text}</span></span>`;
const updStamp=()=>CAT_UPD?updMark(fmtDate(CAT_UPD),esc(T().upd_tip)):"";
/* Дата количеств по ассоциациям (владелец 25.11.2026): самый поздний из трёх
   списков ITTF, из которых они собраны, — активные IU, Blue Badge, Gold Badge;
   показывается месяцем и годом. Даты берутся из ключа LISTS справочника, а он
   собирается из core.sources, поэтому загрузка нового списка двигает отметку
   сама. Нет ключа (старый кэш, офлайн) — штампа просто нет. */
const LISTS=(typeof CATALOG!=="undefined"&&CATALOG.LISTS)||{};
const LISTS_MAX=Object.values(LISTS).filter(v=>typeof v==="string").sort().pop()||"";
const listsStamp=()=>{if(!LISTS_MAX)return "";const [y,m]=LISTS_MAX.split("-");
  return updMark(`${T().months_full[+m-1]} ${y}`,esc(T().lists_tip));};
function viewHome(){
  const t=T();
  const lbl=(kind,o)=>kind==="gn"?t.new_gb:kind==="gr"?t.ret_gb(o.sex==="F"):kind==="br"?t.ret_bb(o.sex==="F"):t.new_bb;
  const listEv = GBH.gev.map(([m,iu,kind])=>({m,o:BYIU.get(iu),kind})).filter(x=>x.o);
  const brSet = new Set(listEv.filter(x=>x.kind==="br").map(x=>x.o.iu));
  const newBB = OFF.filter(o=>o.bb && o.bb>="2026-06-01" && !brSet.has(o.iu)).sort((a,b)=>b.bb.localeCompare(a.bb));
  const who = o=>`<a href="#u${o.iu}">${esc(fullName(o))}</a> <span class="code">${o.c.code}</span>`;
  const feed = [
    ...listEv.map(x=>{const [y,m]=x.m.split("-");return {k:(+y*100+ +m)*100+15,d:`${(t.months_nom||t.months)[m-1]} ${y}`,cls:x.kind,html:`${lbl(x.kind,x.o)} — ${who(x.o)}`}}),
    ...newBB.map(o=>{const [y,m,d]=o.bb.split("-");return {k:(+y*100+ +m)*100+ +d,d:fmtDate(o.bb),cls:GBH.gbp[o.iu]?"br":"bn",html:`${GBH.gbp[o.iu]?t.ret_bb(o.sex==="F"):t.new_bb} — ${who(o)}`}})
  ].sort((a,b)=>b.k-a.k);
  /* Latest tournaments (curator 18.11.2026): the events we have already published selections for,
     newest first — the block used to list what was still to come, which on the home page was mostly
     empty rows. Ordered by the end of the event, because that is when an event gets its selections. */
  const withSel = EV_BY_DATE.filter(e=>!e.held&&(e.ump.length||nRef(e))); /* !e.held: the curator's home page stays as visitors see it */
  const latest = withSel.slice().sort((a,b)=>b.e.localeCompare(a.e)||b.s.localeCompare(a.s)).slice(0,8);
  const selY = withSel.reduce((m,e)=>e.s>m?e.s:m,"").slice(0,4)||String(new Date().getFullYear());
  const selN = withSel.filter(e=>e.s.startsWith(selY)).length;
  return `
  <section class="hero">
    <div class="card herol">
      <div class="eyebrow eb-blue">${t.eyebrow}</div>
      <div class="heroh"><h1 style="margin-top:10px">${t.h1}</h1></div>
      <p class="lead">${t.lead}</p>
      ${searchBox()}
      <div class="herolinks">
        <a href="#umpires" class="hl-main">${t.dd_all}</a>
        <a href="#selections">${t.dd_sel}</a>
        <a href="#referees">${t.hero_refs}</a>
        <a href="#graph">${t.nav_graph}</a>
      </div>
      <div class="herometh"><a href="#methodology">${t.meth_h}</a><span class="ftip infoi" tabindex="0" role="img" aria-label="${esc(t.meth_tip)}" data-tip="${esc(t.meth_tip)}">i</span></div>
    </div>
    <div class="card mapcard">
      <div><div class="eyebrow">${t.map_eyebrow}</div>
        <div class="maphead"><h3 style="margin-top:8px">${t.map_h(ASSOC_N)}</h3>${listsStamp()}</div></div>
      ${mapSvg()}

    </div>
  </section>

  <div class="facts top">
    <div class="fact"><div class="v">${fmt(Math.floor((umpPool().length+REFS.length)/100)*100)}+</div><div class="k">${t.umps_refs}</div></div> <!-- curator 13.11.2026: replaces the % women / GB associations tiles and the total line -->
    <div class="fact"><div class="v"><a href="#white">${fmt(counts[0])}</a></div><div class="k">White Badge (IU)</div></div>
    <div class="fact"><div class="v" style="color:var(--bb)"><a href="#blue">${fmt(counts[1])}</a></div><div class="k">Blue Badge</div></div>
    <div class="fact"><div class="v" style="color:var(--gb-ink)"><a href="#gold">${fmt(counts[2])}</a></div><div class="k">Gold Badge</div></div>
    <div class="fact fadd"><div class="k">${t.tile_add_q}</div><button class="btn solid" type="button" id="addBtn">${t.add}</button></div>
  </div>

  <!-- home layout (curator 13.11.2026): [Top 10 | connections graph preview], then [New in the ITTF lists | Upcoming tournaments] -->
  <section class="section two top-news">
    <div>
      <div class="section-head"><h2>${t.top_t}</h2><div id="topSort"></div></div>
      <p class="muted" style="font-size:13px;margin:-6px 0 12px">${t.top_lead}</p> <!-- curator 13.11.2026: one lead under the heading replaces the per-metric line under the tabs -->
      <div id="topCtl"></div><div id="topOut"></div><p class="muted" style="font-size:12px;margin:10px 0 0"><a href="#methodology" class="muted">${t.meth_link}</a></p>
    </div>
    <div class="mgcard">
      <div class="section-head"><h2>${t.mg_title}</h2></div>
      <p class="muted" id="mgsub" style="font-size:13px;margin:-6px 0 12px"></p>
      <div class="mgwrap"><canvas id="mgcv" role="img" aria-label="${t.gr_title}"></canvas><div class="gtip" id="mgtip" hidden></div><div class="mghint">${t.mg_hint}</div><div class="mginfo" id="mginfo" hidden></div><div class="zoom mgzoom"><button type="button" data-mz="in" aria-label="${t.zoom_in}">+</button><button type="button" data-mz="out" aria-label="${t.zoom_out}">−</button><button type="button" data-mz="reset" aria-label="${t.zoom_reset}" title="${t.zoom_reset}">⟲</button></div><a href="#graph" class="mgexp" title="${t.mg_open}" aria-label="${t.mg_open}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></a></div>
    </div>
  </section>

  <section class="section two news-up">
    <div>
      <div class="section-head"><h2>${t.news}</h2><a href="#updates" class="muted">${t.upd_all_link}</a></div>
      <div class="newsline"><p class="muted">${t.news_sub}</p>${updStamp()}</div>
      <div class="feedwrap"><ul class="feed" id="feed">${feed.map(f=>`<li><span class="d">${f.d}</span><span><i class="fdot f-${f.cls}"></i>${f.html}</span></li>`).join("")}</ul></div>
    </div>
    <div>
      <div class="section-head"><h2>${t.latest_t}</h2><a href="#events" class="muted">${t.all_events}</a></div>
      <p class="muted" style="font-size:13px;margin:-6px 0 12px">${t.latest_sub(selN,selY)}</p>
      <div class="evlist">${latest.map(evRow).join("")}</div>
    </div>
  </section>

  <div class="section">${ganttCard()}</div> <!-- curator 13.11.2026: Gold Badge over time only on the home page, above Umpires by country -->

  <section class="section">
    <div class="section-head"><h2>${t.by_country}</h2><span class="muted">${t.assoc_n(COUNTRIES.length)}</span></div>
    ${azBlock()}
  </section>`;
}
/* Countries page, three top-10 charts instead of one (curator 17.11.2026): International umpires, Blue Badge, Gold Badge.
   Each has its own Total / Per 100,000 population switch (per capita uses POP, so places change) and pages of 10 countries.
   Ties share a place; bars are scaled to the leader of the whole list, so pages stay comparable. */
const MOST={iu:{m:"abs",p:0},bb:{m:"abs",p:0},gb:{m:"abs",p:0,f:false}};
/* "Include former GBs" (curator 17.11.2026): everyone who has ever held Gold Badge in our records — current GB + everyone on the
   Gold Badge timeline (GANTT, ITTF lists from 08.2022, start by "Qualified on"), however short or long ago */
const gbEver=c=>{const s=new Set(c.list.filter(o=>o.lvl===2).map(o=>o.iu));GANTT.forEach(g=>{if(g[6]===c.code)s.add(g[0]);});return s.size;};
function mostCard(k){
  const t=T(),st=MOST[k],per=st.m==="per";
  const cnt=c=>k==="iu"?c.list.length:k==="gb"&&st.f?gbEver(c):c.list.filter(o=>o.lvl===(k==="bb"?1:2)).length;
  /* per capita (curator 17.11.2026): associations under 100,000 people are listed at the bottom without a place or a figure
     (calculated, they would lead artificially); equal values (in both views) — the smaller population first, so places are not shared */
  const rows=COUNTRIES.map(c=>({c,n:cnt(c)})).filter(x=>x.n>0&&(!per||POPS[x.c.code])).map(x=>({...x,pop:POPS[x.c.code]||0,v:per?perVal(x.n,x.c.code):x.n}))
    .map(x=>({...x,sm:per&&x.v==null?1:0,v:x.v==null?0:x.v}))
    .sort((a,b)=>a.sm-b.sm||(a.sm?a.c.name.localeCompare(b.c.name):0)||b.v-a.v||(a.pop||Infinity)-(b.pop||Infinity)||a.c.name.localeCompare(b.c.name));
  rows.forEach((x,i)=>{const y=rows[i-1];x.r=x.sm?"":i&&x.v===y.v&&x.pop===y.pop?y.r:i+1;});
  const pages=Math.max(1,Math.ceil(rows.length/10));if(st.p>=pages)st.p=pages-1;if(st.p<0)st.p=0;
  const max=rows.length&&!rows[0].sm?rows[0].v:1, pg=rows.slice(st.p*10,st.p*10+10);
  const bar=x=>{const segs=`<span class="s${{iu:0,bb:1,gb:2}[k]}" style="width:100%"></span>`; /* IU — one white bar, no stack (curator 17.11.2026) */
    if(x.sm)return `<div class="r"><span class="rk num"></span><a href="#${x.c.slug}">${esc(x.c.name)}</a><div></div><span class="n num"><span class="ftip muted" tabindex="0" data-tip="${esc(t.mo_na_age)}">—</span></span></div>`;
    const val=per?`<span class="ftip" tabindex="0" data-tip="${esc(t.mo_tip(x.n,fmt(POPS[x.c.code]),fedAge(x.c.code),SINCES[x.c.code]))}">${fmtPer(x.v)}</span>`:x.n;
    return `<div class="r"><span class="rk num">${x.r}</span><a href="#${x.c.slug}">${esc(x.c.name)}</a><div class="t" style="width:${x.v/max*100}%">${segs}</div><span class="n num">${val}</span></div>`;};
  const title={iu:t.mo_iu,bb:"Blue Badge",gb:"Gold Badge"}[k];
  return `<div class="mhead"><h3>${title}</h3><div class="mrow"><span class="tabgrp"><div class="tabs" role="tablist" aria-label="${t.cp_aria}">${[["abs",t.cp_abs],["per",t.mo_per]].map(([v,l])=>`<button type="button" role="tab" data-mk="${k}" data-mm="${v}" aria-selected="${st.m===v}">${l}</button>`).join("")}</div><span class="ftip infoi${st.m==="per"?" on":""}" tabindex="0" role="img" aria-label="${esc(t.adj_tip)}" data-tip="${esc(t.adj_tip)}">i</span></span>${k==="gb"?`<label class="mchk"><input type="checkbox" data-mformer${st.f?" checked":""}> ${t.mo_former}</label>`:""}</div></div>
    <div class="bars">${pg.map(bar).join("")}</div>
    ${pages>1?`<div class="mpg"><button class="btn" type="button" data-mk="${k}" data-mp="-1"${st.p?"":" disabled"} aria-label="${t.mo_prev}">←</button><span class="muted num">${st.p*10+1}–${st.p*10+pg.length} ${t.mo_of} ${rows.length}</span><button class="btn" type="button" data-mk="${k}" data-mp="1"${st.p<pages-1?"":" disabled"} aria-label="${t.mo_next}">→</button></div>`:""}`;
}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-mk]");if(!b)return;const k=b.dataset.mk,st=MOST[k];
  if(b.dataset.mm){if(st.m===b.dataset.mm)return;st.m=b.dataset.mm;st.p=0;}else st.p+=+b.dataset.mp;
  const el=document.getElementById("most-"+k);if(el){el.innerHTML=mostCard(k);const f=el.querySelector(b.dataset.mm?`[data-mm="${st.m}"]`:`[data-mp="${b.dataset.mp}"]`);if(f&&!f.disabled)f.focus();}});
document.addEventListener("change",e=>{if(!e.target.matches||!e.target.matches("[data-mformer]"))return;MOST.gb.f=e.target.checked;MOST.gb.p=0;
  const el=document.getElementById("most-gb");if(el){el.innerHTML=mostCard("gb");const f=el.querySelector("[data-mformer]");if(f)f.focus();}});
function mostBlock(){
  const t=T();
  return `<section class="section" style="margin-top:8px"><div class="section-head"><h2>${t.most}</h2></div>
    <div class="most3">${["iu","bb","gb"].map(k=>`<div class="card mcard" id="most-${k}">${mostCard(k)}</div>`).join("")}</div></section>`;
}
/* Строка турнира на главной (макет владельца 27.11.2026): вместо колонки с количеством
   судей и рефери справа — «карандаш», а сами количества ушли в подпись под названием
   («5 officials from 4 associations») со знаком ⓘ рядом. Строка больше не <a>: внутри
   ссылки нельзя держать кнопку, поэтому ссылка растянута псевдоэлементом на всю строку,
   а знак и кнопка лежат над ней. Ассоциации считаются по всем официальным лицам, у кого
   она известна, а не только по судьям, — иначе «5 лиц из 4 ассоциаций» могло бы соврать. */
const evAssocN = e=>new Set([...e.ump.map(u=>u.p.c?u.p.c.i:u.p.cname),
  ...e.ref.filter(r=>r.p).map(r=>r.p.c?r.p.c.i:(r.p.cname||r.p.code))].filter(x=>x!=null&&x!=="")).size;
const PENCIL=`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="12" cy="12" r="10.2" stroke-width="1.3"/><path d="M15.1 7.9 8.4 14.6l-.6 2.6 2.6-.6 6.7-6.7z" stroke-width="1.3" stroke-linejoin="round"/><path d="M13.9 9.1l1.9 1.9" stroke-width="1.3"/></svg>`;
const evRow = e=>{const t=T();return `<div class="evrow"><span class="dt">${evStatus(e)==="now"?'<span class="live"></span>':""}${fmtRange(e.s,e.e)}</span><span class="nm"><a class="evgo" href="#e${e.i}">${esc(evName(e))}</a> ${typeChip(e)}${evStatus(e)==="up"?"":e.emb?`<small>${t.ev_inprog}</small>`:`<small>${e.held?`<b class="heldtag">${t.ev_held}</b> · `:""}${t.ev_offassoc(e.ump.length+e.ref.length,evAssocN(e))} <span class="ftip infoi" tabindex="0" role="img" aria-label="${esc(t.ev_cnt_tip)}" data-tip="${esc(t.ev_cnt_tip)}">i</span></small>`}</span><button type="button" class="evedit ftip" data-seledit="${e.i}" data-tip="${esc(t.ev_edit)}" aria-label="${esc(t.ev_edit)}">${PENCIL}</button></div>`;};
const topState={sort:"cnt",dir:-1,role:"ump",metric:"cnt",year:null}; /* year: curator 13.11.2026, default = current year */
const YEAR=TODAY.slice(0,4);
/* distinct calendar days inside the year covered by a person's events (any role); overlapping events are not double-counted */
/* Continental events (owner's rule): continental championships incl. youth/U21, Europe Top 16 and European Games = WTT Smash level (7); other continental events = WTT Feeder (4).
   Asian analogues (confirmed by the owner): ITTF-ATTU Asian Cup, Asian Games and Asian Para Games = 7. */
/* Event level, low → high: Veterans 1 · ITTF Para 2 · WTT Youth 3 · WTT Feeder 4 · WTT Contender 5 · WTT Star Contender 6 · WTT Champions / Smash 7 · ITTF World Championships (incl. Para, Youth) 8.
   Not on the owner's scale, placed by analogy: multi-sport games 5, ITTF World Cup and Youth Olympic Games 7, Olympic Games 9. Unknown 0. */
function evRank(e){const n=e.name.toUpperCase();
  if(e.type==="cont")return /CHAMPIONSHIP|TOP 16|ASIAN CUP|GAMES/.test(n)?7:4;
  if(/MASTERS|VETERAN/.test(n))return 1;
  if(/WORLD/.test(n)&&/CHAMPIONSHIP/.test(n))return 8;
  if(/OLYMPIC/.test(n)&&!/YOUTH/.test(n))return 9;
  if(/YOUTH OLYMPIC/.test(n))return 7;
  if(/PARA/.test(n))return 2;
  if(/WTT/.test(n)&&/YOUTH/.test(n))return 3;
  if(/FEEDER/.test(n))return 4;
  if(/STAR CONTENDER/.test(n))return 6;
  if(/CONTENDER/.test(n))return 5;
  if(/CHAMPIONS|SMASH|WTT FINALS/.test(n))return 7; /* WTT Finals = WTT Champions/Smash level (owner, 19.10.2026) */
  if(/WORLD CUP/.test(n))return 7;
  if(/GAMES/.test(n))return 5;
  return 0;}
/* place = the event name minus series words and the year, e.g. "ITTF WORLD PARA CHALLENGER SPOKANE 2026" → "SPOKANE" */
const SERIES_WORDS=new Set("WTT ITTF WORLD PARA YOUTH STAR CONTENDER FEEDER CHALLENGER ELITE FUTURE CHAMPIONS SMASH CHAMPIONSHIPS CHAMPIONSHIP TEAM TABLE TENNIS FINALS MASTERS MEN'S WOMEN'S & MIXED CUP II III IV GAMES OLYMPIC UNIVERSITY FISU REGION DE ETTU EUROPEAN EUROPE U21 INDIVIDUAL TOP 10 ATTU ASIAN 20TH 5TH".split(" "));
const evPlace=e=>e.name.toUpperCase().replace(/-/g," ").split(/\s+/).filter(w=>w&&!/^\d{4}$/.test(w)&&!SERIES_WORDS.has(w)).join(" ");
const lev=(a,b)=>{const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length];};
const samePlace=(a,b)=>{const x=evPlace(a),y=evPlace(b);return !!x&&!!y&&(x===y||(Math.min(x.length,y.length)>=7&&lev(x,y)<=2));};
/* back-to-back events at the same place that share only the changeover day both count */
const backToBack=(a,b)=>((a.e===b.s&&a.s<b.s)||(b.e===a.s&&b.s<a.s))&&samePlace(a,b);
const evDays=e=>Math.round((Date.parse(e.e)-Date.parse(e.s))/864e5)+1;
/* When selections overlap, count one: the higher-level event first (curator 13.11.2026); with equal levels the earlier start, then fewer days. */
function attended(p){
  if(p._att) return p._att;
  const evs=[...new Set(p.asg.map(a=>a.e))].sort((a,b)=>evRank(b)-evRank(a)||a.s.localeCompare(b.s)||evDays(a)-evDays(b));
  const keep=[], clash=new Map(); const R=new Map(evs.map(e=>[e,rngOf(p,e)]));
  for(const e of evs){const [es,ee]=R.get(e);const c=keep.find(k=>{const [ks,ke]=R.get(k);return !(ee<ks||es>ke)&&!backToBack(e,k);}); if(c) clash.set(e,c); else keep.push(e);}
  return p._att={set:new Set(keep),clash};
}
function daysOf(evs,y,p){const days=new Set();const lo=Date.parse(y+"-01-01"),hi=Date.parse(y+"-12-31");
  evs.forEach(e=>{const [s,x]=p?rngOf(p,e):[e.s,e.e];for(let d=Math.max(Date.parse(s),lo);d<=Math.min(Date.parse(x),hi);d+=864e5)days.add(d);});return days.size;}
function daysIn(p,y){const days=new Set();const lo=Date.parse(y+"-01-01"),hi=Date.parse(y+"-12-31");
  attended(p).set.forEach(e=>{const [s,x]=rngOf(p,e);for(let d=Math.max(Date.parse(s),lo);d<=Math.min(Date.parse(x),hi);d+=864e5)days.add(d);});return days.size;}
function renderTop(){
  const t=T(); const out=$("#topOut"); if(!out) return;
  const S=topState; if(!S.year||!evYears().includes(S.year))S.year=defYear(); const Y=S.year;
  const seg=(attr,val,cur,label)=>`<button type="button" role="tab" data-${attr}="${val}" aria-selected="${cur===val}">${label}</button>`;
  $("#topCtl").innerHTML=`<div class="topctl"><div class="tabs" role="tablist" aria-label="${t.role_l}">${seg("trole","ump",S.role,t.umpires)}${seg("trole","ref",S.role,t.referees)}${seg("trole","both",S.role,t.both_roles)}</div>
    <div class="tabs" role="tablist" aria-label="${t.metric_l}">${seg("tmet","days",S.metric,t.m_days)}${seg("tmet","cnt",S.metric,t.m_cnt)}</div></div>`;
  $("#topSort").innerHTML=yearSel("tyear",Y); $("#tyear").onchange=e=>{S.year=e.target.value;renderTop();}; /* curator 13.11.2026: the year select replaces the Count / A-Z sort; the list is always by count */
  document.querySelectorAll("[data-trole]").forEach(b=>b.onclick=()=>{S.role=b.dataset.trole;renderTop();});
  document.querySelectorAll("[data-tmet]").forEach(b=>b.onclick=()=>{S.metric=b.dataset.tmet;renderTop();});
  {const rk=(a,r)=>r==="both"?(a.role==="umpire"||isRefRole(a.role)):(r==="ump"?a.role==="umpire":isRefRole(a.role));
   const RL=new Set(),YR=new Set();
   OFF.concat(EXTRA,REFS.filter(r=>!r.o)).forEach(p=>{const at=attended(p).set;
     p.asg.forEach(a=>{if(!at.has(a.e))return;const y=a.e.s.slice(0,4);
       if(y===Y)["ump","ref","both"].forEach(r=>{if(rk(a,r))RL.add(r);});
       if(rk(a,S.role))YR.add(y);});});
   facetBtns([...document.querySelectorAll("[data-trole]")],"trole",v=>v===S.role||RL.has(v));
   facetSel($("#tyear"),Y,v=>YR.has(v));}
  const people=OFF.concat(EXTRA,REFS.filter(r=>!r.o)).map(p=>{const evs=new Set(p.asg.filter(a=>a.e.s.startsWith(Y)&&attended(p).set.has(a.e)&&(topState.role==="both"?(a.role==="umpire"||isRefRole(a.role)):(topState.role==="ump"?a.role==="umpire":isRefRole(a.role)))).map(a=>a.e));return {p,n:topState.metric==="days"?daysOf(evs,Y,p):evs.size};}).filter(x=>x.n>0);
  people.sort((a,b)=>b.n-a.n||a.p.sur.localeCompare(b.p.sur)||(a.p.first||"").localeCompare(b.p.first||"")); /* ties: alphabetical by surname, then first name (curator 13.11.2026) */
  people.forEach((x,i)=>x.rank=i===0||people[i-1].n!==x.n?i+1:people[i-1].rank);
  const top=people.slice(0,10);
  const s=topState;
  const rows=top;
  /* short badges in the Top 10: BB, GB, WB… with the full name as a tooltip (curator 13.11.2026) */
  const sB=l=>`<span class="badge b${l}" title="${T().lv[LVLKEY[l]]}">${LVLKEY[l]}</span>`, sC=lv=>lv?`<span class="badge ${{WB:"b0",BB:"b1",GB:"b2",BBP:"bp"}[lv]||"bx"}" title="${T().lv[lv]||lv}">${lv==="UNK"?"?":lv}</span>`:"";
  const bdg=p=>s.role==="both"?(p.isRef?irBadge(p.st):p.x?sC(p.csv):sB(p.lvl)+(p.irNo?irBadge(p.irSt):"")):s.role==="ref"?(p.isRef?irBadge(p.st):p.irNo?irBadge(p.irSt):""):(p.x?sC(p.csv):sB(p.lvl));
  out.innerHTML=`<div class="toplist">${rows.map(x=>`<a href="${href(x.p)}"><span class="nm">${esc(fullName(x.p))} <span class="code">${x.p.c?x.p.c.code:(x.p.code||"")}</span></span><span class="bd">${bdg(x.p)}</span><span class="ct num">${x.n}${s.metric==="days"?`<small>${t.d_short}</small>`:""}</span></a>`).join("")}</div>
`;
}
function azBlock(){
  const g={}; COUNTRIES.slice().sort(byName).forEach(c=>{(g[c.name[0]]=g[c.name[0]]||[]).push(c)});
  return `<div class="az">${Object.keys(g).sort().map(L=>`<div class="L"><h4>${L}</h4>${g[L].map(c=>`<a href="#${c.slug}"${cRoster(c)?"":` class="z"`}><span>${esc(c.name)}</span><span class="num">${cRoster(c)}</span></a>`).join("")}</div>`).join("")}</div>`;
}

const listState={q:"",lvl:"all",c:"all",cont:"all",shown:100};
/* select value that picks a given level, for the facet counts below */
const LVV={GB:"2",BB:"1",WB:"0",NU:"nu",TBD:"tbd"};
function listCand(){
  const s=listState,pool=s.preset==="all"||s.preset==="w",W=s.preset==="w";
  return pool?umpPool().filter(r=>!W||r.l==="GB"||r.l==="BB"||r.l==="WB")
      .map(r=>({v:LVV[r.l]||"",ci:r.c?String(r.c.i):"",k:contOf(r.o),p:r.o,nm:r.o.sur+" "+(r.o.first||"")+" "+(r.o.first||"")+" "+r.o.sur+" "+(r.o.aka||"")}))
    :OFF.map(o=>({v:String(o.lvl),ci:String(o.c.i),k:contOf(o),p:o,nm:o.sur+" "+o.first+" "+o.first+" "+o.sur+" "+(o.aka||"")}));
}
/* Switching between the four lists keeps the continent and the association (curator 14.11.2026),
   but a value with nothing behind it on the new list falls back to "all" instead of showing an empty table. */
function carryFilters(){
  const s=listState; if(s.cont==="all"&&s.c==="all")return;
  const cand=listCand().filter(c=>s.lvl==="all"||c.v===s.lvl);
  if(s.cont!=="all"&&!cand.some(c=>c.k===s.cont))s.cont="all";
  if(s.c!=="all"&&!cand.some(c=>c.ci===s.c&&(s.cont==="all"||c.k===s.cont)))s.c="all";
}
/* nothing found: a message and a way back, instead of a bare table header */
function emptyCard(box,reset){
  const t=T();
  $(box).innerHTML=`<div class="card"><div class="empty"><b>${t.f_none}</b><div style="margin-top:6px">${t.f_none_sub}</div></div>
  <div class="acts" style="display:flex;justify-content:center;margin-top:14px"><button class="btn" type="button" id="fclr">${t.f_reset}</button></div></div>`;
  $("#fclr").onclick=reset;
}
function listEmpty(){
  const s=listState;
  emptyCard("#listOut",()=>{s.q="";s.c="all";s.cont="all";s.lvl=s.preset==="w"?"all":s.preset;s.shown=100;route(true);});
}
function listFacets(){
  const s=listState,q=s.q.trim().toLowerCase(),num=/^\d+$/.test(q);
  const cand=listCand();
  const L=new Set(),K=new Set(),C=new Set();
  cand.forEach(c=>{
    if(q&&!(num?numHit(c.p,q):nameHas(c.nm,q)))return;
    const lv=s.lvl==="all"||c.v===s.lvl,ko=s.cont==="all"||c.k===s.cont,co=s.c==="all"||c.ci===s.c;
    if(ko&&co)L.add(c.v);
    if(lv)K.add(c.k); /* the association is reset when the continent changes, so it is not counted here */
    if(lv&&ko)C.add(c.ci);
  });
  facetSel($("#llvl"),s.lvl,v=>v==="all"?L.size>0:L.has(v));
  facetSel($("#lcont"),s.cont,v=>v==="all"?K.size>0:K.has(v));
  facetSel($("#lc"),s.c,v=>v==="all"?C.size>0:C.has(v));
}
/* pool of all umpires for "All umpires" and "White Badge umpires" (curator 01.11.2026): active IU lists + IU seen elsewhere + NU + Games officials (TBD) */
const xDup=x=>!!(x.iuX&&(BYIU.has(x.iuX)||EXTRA.some(y=>y!==x&&y.iuX===x.iuX&&(y.asg.length>x.asg.length||y.asg.length===x.asg.length&&y.k<x.k))));
const xIsOff=x=>x.asg.length&&!x.asg.some(a=>a.role==="umpire");
/* match officials we know of in an association: the rows its page shows in the umpires table */
const C_ROSTER=new Map();
const cRoster=c=>{let v=C_ROSTER.get(c);if(v===undefined){v=c.list.length+EXTRA.filter(x=>x.c===c&&!xDup(x)&&!xIsOff(x)).length;C_ROSTER.set(c,v);}return v;};
const umpLevel=o=>{if(!o.x)return LVLKEY[o.lvl];const s=iuStatus(o);if(!s)return "TBD";if(s.k==="nu")return "NU";return o.csv==="GB"||o.csv==="BB"?o.csv:"WB";};
let UMP_POOL=null;
const umpPool=()=>UMP_POOL||(UMP_POOL=OFF.map(o=>({o,l:LVLKEY[o.lvl],st:"A",iu:o.iu,c:o.c}))
  .concat(EXTRA.filter(x=>!xDup(x)&&!xIsOff(x)).map(x=>{const s=iuStatus(x);return {o:x,l:umpLevel(x),st:!s||s.k==="nu"?"":s.k==="inact"?"I":"A",iu:x.iuX||0,c:x.c};}))
  .sort((a,b)=>a.o.sur.localeCompare(b.o.sur)||(a.o.first||"").localeCompare(b.o.first||"")));
/* Blue Badge in progress (ITTF selection export 10.11.2026; curator 11.11.2026): level stays WB until the person is on a BB list */
const BBP_IU=new Set([16318,22526]); /* 22526 OGURA Chifumi (JPN): = CHIFUMI Ogura (SGP) in the IU list, merged by the curator 11.11.2026 */
const isBBP=o=>!!o&&(o.x?o.csv==="BBP":BBP_IU.has(o.iu));
const bbpMark=o=>isBBP(o)?` <span class="badge bp" title="${T().lv.BBP}">BBP</span>`:"";
const LV_FILTER={"2":"GB","1":"BB","0":"WB","nu":"NU","tbd":"TBD"};
function lvChipG(l){const t=T();return l==="TBD"?`<span class="iust ftip" tabindex="0" data-tip="${esc(t.lv_tbd)}">TBD</span>`:l?`<span class="badge ${{GB:"b2",BB:"b1",WB:"b0"}[l]||"bx"}" title="${t.lv[l]}">${l}</span>`:"—";}
/* Methodology page (curator 13.11.2026): the explanatory notes moved here from the home page and the Gold Badge timeline */
function viewMethod(){const t=T();
  const sec=(id,h,body)=>`<section class="section" id="m-${id}"><h2>${h}</h2>${body}</section>`;
  const p=s=>`<p style="max-width:72ch;margin:10px 0 0">${s}</p>`;
  const st=[["ius_act","iut_act_list"],["ius_act","iut_act_worked"],["ius_new","iut_new"],["ius_inact","iut_inact"],["ius_inact","iut_inact_og"],["ius_nu","iut_nu"]];
  return `<h1>${t.meth_h}</h1><p class="muted" style="margin:8px 0 0;max-width:72ch">${t.meth_sub}</p>
  <p class="howto" style="max-width:72ch">${t.howto}</p>
  ${sec("sources",t.m_src_h,p(t.m_src))}
  ${sec("overlaps",t.m_ovl_h,p(t.m_ovl))}
  ${sec("dates",t.m_dates_h,p(t.m_dates))}
  ${sec("top",t.top_t,p(t.meth_top)+p(t.overlap_rule))}
  ${sec("status",t.meth_status_h,`<div class="tbl" style="margin-top:12px"><table><tbody>${st.map(([a,b])=>`<tr class="nolink"><td style="white-space:nowrap;vertical-align:top"><b>${t[a]}</b></td><td style="white-space:normal;line-height:1.5">${t[b]}</td></tr>`).join("")}</tbody></table></div><p class="muted" style="font-size:13px;margin:8px 0 0">${t.iu_doc}</p>`)}
  ${sec("levels",t.meth_levels_h,p(t.meth_levels))}
  ${sec("numbers",t.m_num_h,p(t.m_num))}
  ${sec("names",t.m_names_h,p(t.m_names))}
  ${sec("assoc",t.m_assoc_h,p(t.m_assoc))}
  ${sec("news",t.news,p(t.feed_note))}
  ${sec("gold",t.meth_gold_h,p(t.g_note))}
  ${sec("privacy",t.m_priv_h,p(t.m_priv))}`;}
function viewList(preset){
  const t=T();
  if(preset!==undefined&&preset!==listState.preset){listState.lvl=preset==="w"?"all":preset;listState.shown=100;listState.preset=preset;listState.q="";carryFilters();}
  const P=listState.preset, pool=P==="all"||P==="w";
  const title = P==="1"?"Blue Badge":P==="2"?"Gold Badge":P==="w"?t.list_w:t.list_all;
  const sub = [(P==="2"?t.list_gb_sub:P==="1"?t.list_bb_sub:P==="w"?t.list_w_sub:t.list_all_sub), CAP.admin?(P==="2"?t.list_gb_src:P==="1"?t.list_bb_src:P==="w"?"":t.list_all_src):""].filter(Boolean).join(" ");
  return `<h1>${title}</h1>${sub?`<p class="muted" style="margin:8px 0 0">${sub}</p>`:""}
  <div class="controls">
    <input id="lq" type="search" placeholder="${t.search_ph}" value="${esc(listState.q)}" aria-label="${t.filter_aria}">
    <select id="llvl" aria-label="${t.cat}"><option value="all">${t.all_cat}</option>${pool?`<option value="2">Gold Badge</option><option value="1">Blue Badge</option><option value="0">White Badge</option>${P==="all"?`<option value="nu">National Umpire</option><option value="tbd">TBD</option>`:""}`:`<option value="0">White Badge</option><option value="1">Blue Badge</option><option value="2">Gold Badge</option>`}</select>
    <select id="lcont" aria-label="${t.cont_l}"><option value="all">${t.all_cont}</option>${["AF","AM","AS","EU","OC"].map(k=>`<option value="${k}">${t.conts[k]} (${k})</option>`).join("")}</select>
    <select id="lc" aria-label="${t.assoc}">${countryOpts()}</select>
  </div>
  <div id="listOut"></div>`;
}
function countryOpts(){const t=T();const P=listState.preset;const base=P==="all"||P==="w"?COUNTRIES.filter(c=>umpPool().some(r=>r.c===c&&(P==="all"||r.l==="GB"||r.l==="BB"||r.l==="WB"))).sort(byName):ACTIVE_C;return `<option value="all">${t.all_assoc}</option>${base.filter(c=>listState.cont==="all"||CONT[c.code]===listState.cont).map(c=>`<option value="${c.i}">${esc(c.name)}</option>`).join("")}`;}
function renderListRows(){
  listFacets();
  const t=T(); const s=listState; const q=s.q.trim().toLowerCase();
  if(s.preset==="all"||s.preset==="w"){const W=s.preset==="w";
    let rows=umpPool().filter(r=>(!W||r.l==="GB"||r.l==="BB"||r.l==="WB")&&(s.lvl==="all"||r.l===LV_FILTER[s.lvl])&&(s.c==="all"||(r.c&&r.c.i==+s.c))&&(s.cont==="all"||contOf(r.o)===s.cont));
    if(q) rows=/^\d+$/.test(q)?rows.filter(r=>numHit(r.o,q)):rows.filter(r=>nameHas(r.o.sur+" "+(r.o.first||"")+" "+(r.o.first||"")+" "+r.o.sur+" "+(r.o.aka||""),q));
    if(!rows.length){listEmpty();return;}
    const showGb=false, showBb=false; /* curator 01.11.2026: no badge-date columns in All umpires / White Badge lists */
    const assoc=r=>r.c?`${esc(r.c.name)} <span class="code">${r.c.code}</span> ${contChip(contOf(r.o))}`:`${esc(r.o.cname||"")} <span class="code">${r.o.code||""}</span>`;
    $("#listOut").innerHTML=`<div class="muted" style="font-size:13px;margin-bottom:8px">${t.n_umpires(rows.length)}</div>
  <div class="tbl"><table><thead><tr><th>IU</th><th>${t.th_umpire}</th><th>${t.assoc}</th><th>${t.level}</th>${W?`<th>${t.th_status}</th>`:""}${showBb?`<th>${t.th_bb}</th>`:""}${showGb?`<th>${t.th_gb}</th>`:""}</tr></thead><tbody>
  ${rows.slice(0,s.shown).map(r=>{const o=r.o,ina=r.st==="I";return `<tr data-go="${href(o).slice(1)}"${!W&&ina?' class="ina"':""}><td class="num">${r.iu?String(r.iu).padStart(5,"0"):"—"}</td><td><a href="${href(o)}">${esc(o.sur)}</a> ${esc(o.first||"")}</td><td>${assoc(r)}</td><td>${lvChipG(r.l)}${bbpMark(o)}${!W&&ina?` <span class="inam">${t.inactive}</span>`:""}</td>${W?`<td>${ina?`<span class="muted">${t.st_inactive}</span>`:t.st_active}</td>`:""}${showBb?`<td class="num">${o.x?"":bbDate(o,o.iu)?fmtDate(bbDate(o,o.iu)):o.lvl==2?"—":""}</td>`:""}${showGb?`<td>${!o.x&&o.gb?fmtGb(o.gb):""}</td>`:""}</tr>`;}).join("")}
  </tbody></table></div>
  ${rows.length>s.shown?`<div class="more"><button class="btn" id="moreBtn" type="button">${t.more(Math.min(100,rows.length-s.shown))}</button></div>`:""}`;
    const mb=$("#moreBtn"); if(mb) mb.onclick=()=>{s.shown+=100;renderListRows();};
    return;}
  let rows=OFF.filter(o=>(s.lvl==="all"||o.lvl==+s.lvl)&&(s.c==="all"||o.c.i==+s.c)&&(s.cont==="all"||contOf(o)===s.cont));
  if(q) rows = /^\d+$/.test(q)?rows.filter(o=>numHit(o,q)):rows.filter(o=>nameHas(o.sur+" "+o.first+" "+o.first+" "+o.sur+" "+(o.aka||""),q));
  if(!rows.length){listEmpty();return;}
  if(s.lvl==="2") rows.sort((a,b)=>gbKey(a.gb)-gbKey(b.gb));
  const showGb = s.lvl!=="0" && s.lvl!=="1", showBb = s.lvl!=="0";
  $("#listOut").innerHTML = `<div class="muted" style="font-size:13px;margin-bottom:8px">${t.n_umpires(rows.length)}</div>
  <div class="tbl"><table><thead><tr><th>IU</th><th>${t.th_umpire}</th><th>${t.assoc}</th><th>${t.cat}</th>${showBb?`<th>${t.th_bb}</th>`:""}${showGb?`<th>${t.th_gb}</th>`:""}</tr></thead><tbody>
  ${rows.slice(0,s.shown).map(o=>`<tr data-go="u${o.iu}"><td class="num">${String(o.iu).padStart(5,"0")}</td><td><a href="#u${o.iu}">${esc(o.sur)}</a> ${esc(o.first)}</td><td>${esc(o.c.name)} <span class="code">${o.c.code}</span> ${contChip(contOf(o))}</td><td>${badge(o.lvl)}</td>${showBb?`<td class="num">${bbDate(o,o.iu)?fmtDate(bbDate(o,o.iu)):o.lvl==2?"—":""}</td>`:""}${showGb?`<td>${o.gb?fmtGb(o.gb):""}</td>`:""}</tr>`).join("")}
  </tbody></table></div>
  ${rows.length>s.shown?`<div class="more"><button class="btn" id="moreBtn" type="button">${t.more(Math.min(100,rows.length-s.shown))}</button></div>`:""}`;
  const mb=$("#moreBtn"); if(mb) mb.onclick=()=>{s.shown+=100;renderListRows();};
}

/* ---------- What's new: every level change we know of (curator 18.11.2026) ----------
   Three sources, three precisions: the year of the IU exam (the first two digits of the IU
   number) — the White Badge; the Blue Badge qualification date — to the day; the Gold Badge
   periods from the archive of ITTF lists (GBH.gbp) — to the month. Each row carries the level
   before and after, so leaving the Gold Badge list reads as GB → BB.
   Someone whose Gold Badge periods we do not have falls back to the award date in the profile. */
const updExamY=n=>{const y=+String(n).padStart(5,"0").slice(0,2);return y<70?2000+y:1900+y;};
const updKey=(d,p)=>{const a=d.split("-");return (+a[0])*10000+(p==="y"?0:(+a[1])*100+(p==="d"?+a[2]:0));};
const updState={q:"",k:"all",y:"all",c:"all",cont:"all",shown:100};
const UPD_KINDS=["iu","bn","gn","gr","br"];
const updLabel=(k,o)=>{const t=T();return k==="iu"?t.upd_iu:k==="bn"?t.new_bb:k==="gn"?t.new_gb:k==="gr"?t.ret_gb(o&&o.sex==="F"):t.ret_bb(o&&o.sex==="F");};
let UPDATES=null;
function updAll(){
  if(UPDATES)return UPDATES;
  const rows=[];
  OFF.forEach(o=>{
    const ev=[],y=updExamY(o.iu);
    if(y)ev.push({d:String(y),p:"y",s:"iu"});
    const per=((GBH.gbp&&GBH.gbp[o.iu])||[]).slice().sort((a,b)=>String(a[0]).localeCompare(String(b[0])));
    /* A Blue Badge date inside a Gold Badge period is the date of the current Blue Badge list,
       not a promotion: for such people take the original qualification date, and if there is
       none earlier than the first Gold Badge period, leave the promotion to Blue Badge out. */
    let bb=bbDate(o,o.iu);
    if(bb&&per.length&&per[0][0]&&bb.slice(0,7)>=per[0][0]){const q=BBQ[o.iu];bb=q&&q.slice(0,7)<per[0][0]?q:"";}
    if(bb)ev.push({d:bb,p:"d",s:"bb"});
    per.forEach(a=>{if(a[0])ev.push({d:a[0],p:"m",s:"gb"});if(a[1])ev.push({d:a[1],p:"m",s:"gx"});});
    if(!per.length&&o.lvl===2&&o.gb){const g=gbKey(o.gb);if(g>=100000)ev.push({d:Math.floor(g/100)+"-"+String(g%100).padStart(2,"0"),p:"m",s:"gb"});}
    ev.forEach(x=>x.t=updKey(x.d,x.p));
    ev.sort((a,b)=>a.t-b.t);
    let lv=null,gbSeen=false;
    ev.forEach(x=>{
      const from=lv; let to,k;
      if(x.s==="iu"){to="WB";k="iu";}
      else if(x.s==="bb"){to="BB";k=from==="BB"?null:"bn";}
      else if(x.s==="gb"){to="GB";k=gbSeen?"gr":"gn";gbSeen=true;}
      else {to="BB";k="br";}
      /* nobody reaches the Gold Badge without the Blue Badge, and a Gold Badge period ends from
         the Gold Badge: the levels around a period are known even when we have no date for them */
      const shown=x.s==="gb"?(from==="GB"?"GB":"BB"):x.s==="gx"?"GB":from;
      if(k&&+x.d.slice(0,4)>=UPD_FROM)rows.push({o,t:x.t,d:x.d,p:x.p,k,from:shown,to});
      lv=to;
    });
  });
  return UPDATES=rows.sort((a,b)=>b.t-a.t||a.o.sur.localeCompare(b.o.sur)||(a.o.first||"").localeCompare(b.o.first||""));
}
const updDate=r=>{const t=T(),a=r.d.split("-");return r.p==="y"?r.d:r.p==="m"?`${(t.months_nom||t.months)[+a[1]-1]} ${a[0]}`:fmtDate(r.d);};
const updYears=()=>[...new Set(updAll().map(r=>r.d.slice(0,4)))].sort((a,b)=>b.localeCompare(a));
function updCountryOpts(){const t=T(),s=updState;
  const seen=new Set(updAll().map(r=>r.o.c&&r.o.c.i));
  return `<option value="all">${t.all_assoc}</option>${COUNTRIES.filter(c=>seen.has(c.i)&&(s.cont==="all"||CONT[c.code]===s.cont)).sort(byName).map(c=>`<option value="${c.i}">${esc(c.name)}</option>`).join("")}`;}
function viewUpdates(){
  const t=T();
  return `<h1>${t.nav_updates}</h1><p class="muted" style="margin:8px 0 0;max-width:72ch">${t.upd_sub}</p>
  <div class="controls">
    <input id="uq" type="search" placeholder="${t.search_ph}" value="${esc(updState.q)}" aria-label="${t.filter_aria}">
    <select id="ukind" aria-label="${t.upd_kind}"><option value="all">${t.all_upd}</option>${UPD_KINDS.map(k=>`<option value="${k}">${updLabel(k)}</option>`).join("")}</select>
    ${updYears().length>1?`<select id="uyear" aria-label="${t.year_lbl}"><option value="all">${t.all_years}</option>${updYears().map(y=>`<option value="${y}">${y}</option>`).join("")}</select>`:""} <!-- пока год один, выбирать не из чего -->
    <select id="ucont" aria-label="${t.cont_l}"><option value="all">${t.all_cont}</option>${["AF","AM","AS","EU","OC"].map(k=>`<option value="${k}">${t.conts[k]} (${k})</option>`).join("")}</select>
    <select id="uc" aria-label="${t.assoc}">${updCountryOpts()}</select>
  </div>
  <div id="updOut"></div>
  <p class="muted" style="font-size:12px;margin:14px 0 0;max-width:72ch">${t.upd_note} <a href="#methodology" class="muted">${t.meth_link}</a></p>`;
}
function updFacets(rows){
  const s=updState,q=s.q.trim().toLowerCase(),num=/^\d+$/.test(q);
  const K=new Set(),Y=new Set(),N=new Set(),C=new Set();
  updAll().forEach(r=>{
    if(q&&!(num?numHit(r.o,q):nameHas(r.o.sur+" "+(r.o.first||"")+" "+(r.o.first||"")+" "+r.o.sur+" "+(r.o.aka||""),q)))return;
    const ko=s.k==="all"||r.k===s.k, yo=s.y==="all"||r.d.slice(0,4)===s.y,
          no=s.cont==="all"||contOf(r.o)===s.cont, co=s.c==="all"||(r.o.c&&r.o.c.i==+s.c);
    if(yo&&no&&co)K.add(r.k);
    if(ko&&no&&co)Y.add(r.d.slice(0,4));
    if(ko&&yo)N.add(contOf(r.o));
    if(ko&&yo&&no)C.add(String(r.o.c?r.o.c.i:""));
  });
  facetSel($("#ukind"),s.k,v=>v==="all"?K.size>0:K.has(v));
  if($("#uyear"))facetSel($("#uyear"),s.y,v=>v==="all"?Y.size>0:Y.has(v));
  facetSel($("#ucont"),s.cont,v=>v==="all"?N.size>0:N.has(v));
  facetSel($("#uc"),s.c,v=>v==="all"?C.size>0:C.has(v));
}
function renderUpdates(){
  const t=T(),s=updState,q=s.q.trim().toLowerCase();
  updFacets();
  let rows=updAll().filter(r=>(s.k==="all"||r.k===s.k)&&(s.y==="all"||r.d.slice(0,4)===s.y)
    &&(s.cont==="all"||contOf(r.o)===s.cont)&&(s.c==="all"||(r.o.c&&r.o.c.i==+s.c)));
  if(q)rows=/^\d+$/.test(q)?rows.filter(r=>numHit(r.o,q)):rows.filter(r=>nameHas(r.o.sur+" "+(r.o.first||"")+" "+(r.o.first||"")+" "+r.o.sur+" "+(r.o.aka||""),q));
  if(!rows.length){emptyCard("#updOut",()=>{updState.q="";updState.k="all";updState.y="all";updState.c="all";updState.cont="all";updState.shown=100;route(true);});return;}
  $("#updOut").innerHTML=`<div class="muted" style="font-size:13px;margin-bottom:8px">${t.n_upd(rows.length)}</div>
  <div class="tbl"><table><thead><tr><th>${t.th_date}</th><th>IU</th><th>${t.th_umpire}</th><th>${t.assoc}</th><th>${t.upd_kind}</th><th>${t.th_before}</th><th>${t.th_after}</th></tr></thead><tbody>
  ${rows.slice(0,s.shown).map(r=>{const o=r.o;return `<tr data-go="u${o.iu}"><td class="num" style="white-space:nowrap">${updDate(r)}</td><td class="num">${String(o.iu).padStart(5,"0")}</td><td><a href="#u${o.iu}">${esc(o.sur)}</a> ${esc(o.first||"")}</td><td>${o.c?`${esc(o.c.name)} <span class="code">${o.c.code}</span> ${contChip(contOf(o))}`:""}</td><td style="white-space:nowrap"><i class="fdot f-${r.k}"></i>${updLabel(r.k,o)}</td><td>${r.from?lvChipG(r.from):"—"}</td><td>${lvChipG(r.to)}</td></tr>`;}).join("")}
  </tbody></table></div>
  ${rows.length>s.shown?`<div class="more"><button class="btn" id="moreBtn" type="button">${t.more(Math.min(100,rows.length-s.shown))}</button></div>`:""}`;
  const mb=$("#moreBtn"); if(mb) mb.onclick=()=>{s.shown+=100;renderUpdates();};
}
/* ---------- All selections: every selection we know of (curator 24.11.2026) ----------
   Tournament level 1-3 is ours, not the ITTF's: the ITTF grades nothing by number. The rules below
   come from the ITTF/WTT "Tournament Types" table (which badges may officiate where), from Annex 2
   of the Directives for Match Officials 2025 (what counts as a world title competition) and from the
   curator where those are silent: World Cups go to level 1, continental championships, cups and games
   to level 2, the youngest continental age groups and sub-regional games to level 3.
   A name that matches nothing is left without a level on purpose — the page then asks the curator
   to grade it, which is safer than quietly calling an unknown event level 3. */
const EV_CONT=/EUROPEAN|ETTU|EUROPE |ASIAN|ATTU|AFRICAN|ATTF|PAN AM|LATIN|OCEANIA|SOUTH AMERICAN|CENTRAL AMERICAN|CARIBBEAN/;
const EV_KIDS=/HOPES|MINI|U1[0-3]\b/;
const EV_YOUTH=/YOUTH|JUNIOR|CADET|U1[0-9]\b|U21/;
function evLevel(e){
  if(e.tlv!==undefined)return e.tlv;
  const n=(e.name||"").toUpperCase(), youth=EV_YOUTH.test(n), cont=EV_CONT.test(n);
  let v=0;
  if(/OLYMPIC GAMES|PARALYMPIC GAMES/.test(n)) v=1;
  else if(/WORLD CUP/.test(n)) v=1;
  else if(/WTT CHAMPIONS|WTT FINALS/.test(n)) v=1;
  else if(/SMASH/.test(n)&&!youth) v=1;
  else if(/PARA.*CHAMPIONSHIPS/.test(n)) v=2;
  else if(/WORLD .*CHAMPIONSHIPS/.test(n)&&!/MASTERS/.test(n)&&!cont) v=1;
  else if(/STAR CONTENDER/.test(n)&&!youth) v=2;
  else if(cont&&!EV_KIDS.test(n)&&/CHAMPIONSHIPS|CUP|TOP \d+|GAMES/.test(n)) v=2;
  else if(/UNIVERSITY GAMES/.test(n)) v=2;
  else if(/WTT CONTENDER|WTT FEEDER|YOUTH CONTENDER|YOUTH STAR CONTENDER|YOUTH SMASH/.test(n)) v=3;
  else if(/PARA (FUTURE|CHALLENGER|ELITE)/.test(n)) v=3;
  else if(/MASTERS/.test(n)) v=3;
  else if(/(SEA|MEDITERRANEAN|COMMONWEALTH|ISLAND|BALKAN|NORDIC) GAMES/.test(n)) v=3;
  else if(cont&&EV_KIDS.test(n)) v=3;
  return e.tlv=v;
}
/* год по умолчанию — текущий; если турниров этого года ещё нет, берётся самый свежий из данных */
const selState={q:"",lv:"all",role:"all",ulv:"all",c:"all",y:"",shown:100};
let SELS=null;
/* one row per selection; the number shown is the one the person worked under: IR for a referee, IU otherwise */
function selAll(){
  if(SELS)return SELS;
  const rows=[];
  EVENTS.forEach(e=>{
    if(!evLevel(e))return; /* турнир без уровня на сайт не выводится: куратор сначала присваивает уровень */
    if(!e.ump.length&&!e.ref.length)return; /* и турнир, по которому список ещё не опубликован, тоже (куратор 24.11.2026) */
    e.ump.forEach(u=>{if(u.p)rows.push({p:u.p,e,ref:false,lv:u.lv||umpLevel(u.p)||"",role:u.urole||"umpire"});});
    /* в ra попадают и жюри с техделегатами: шкала рефери — только тем, у кого есть грейд IR,
       остальным остаётся судейская категория, иначе у члена жюри появился бы значок IR */
    e.ref.forEach(r=>{if(!r.p)return;const st=r.p.isRef?r.p.st:r.p.irSt;
      rows.push({p:r.p,e,ref:!!st,lv:st?"":(umpLevel(r.p)||""),rlv:st||"",role:r.role});});
  });
  return SELS=rows.sort((a,b)=>b.e.e.localeCompare(a.e.e)||b.e.s.localeCompare(a.e.s)||a.p.sur.localeCompare(b.p.sur));
}
const selNum=r=>{const ir=r.ref?(r.p.isRef?r.p.ir:r.p.irNo)||0:0;
  return ir?`IR&nbsp;${String(ir).padStart(5,"0")}`:(iuOf(r.p)?`IU&nbsp;${String(iuOf(r.p)).padStart(5,"0")}`:"—");};
const selName=r=>r.p.sur+" "+(r.p.first||"")+" "+(r.p.first||"")+" "+r.p.sur+" "+(r.p.aka||"");
const selHit=(r,q)=>/^\d+$/.test(q)?numHit(r.p,q):nameHas(selName(r),q)||nameHas(evName(r.e),q);
const selLvName=v=>{const t=T();return v==="A"?t.lv.IR:v==="AR"?t.lv.IRA:t.lv.IRA+" · "+t.lv.prog;};
/* одна строка фильтра на две шкалы: судейские категории и категории рефери.
   Значение — "u:GB" или "r:AR", поэтому списки не путаются между собой. */
function selLvOpts(){const t=T(),s=selState;
  const u=`<optgroup label="${t.sel_ulvl}">${["GB","BB","BBP","WB","NU","TBD"].map(k=>`<option value="u:${k}">${esc(t.lv[k]||k)}</option>`).join("")}</optgroup>`;
  const r=`<optgroup label="${t.sel_rlvl}">${IR_ST.map(v=>`<option value="r:${v}">${esc(selLvName(v))}</option>`).join("")}</optgroup>`;
  const ref=s.role!=="all"&&isRefRole(s.role);
  return `<option value="all">${t.sel_all_lvl}</option>`+(s.role==="all"?u+r:ref?r:u);}
const selLvOf=r=>r.ref?"r:"+(r.rlv||"A"):"u:"+r.lv;
const selOtOk=r=>selState.role==="all"||r.role===selState.role;
/* роли берутся из самих назначений, в том порядке, в каком их перечисляет ROLES */
function selRoles(){const seen=new Set(selAll().map(r=>r.role));
  return [...seen].sort((a,b)=>(a==="umpire"?-1:b==="umpire"?1:0)||((ROLE_IX.get(a)??99)-(ROLE_IX.get(b)??99))||a.localeCompare(b));}
/* подсказка «как мы ранжируем турниры»: три уровня одним текстом и оговорка под ними */
const selRankTip=()=>{const t=T();return [1,2,3].map(v=>v+" "+t["sel_l"+v]).join("\n")+"\n\n"+t.sel_note;};
const lvChipT=v=>{const t=T();return v?`<span class="tlv ftip t${v}" tabindex="0" data-tip="${esc(t.sel_lv+" "+v+"\n"+t["sel_l"+v])}">${v}</span>`:`<span class="ftip muted" tabindex="0" data-tip="${esc(t.sel_note)}">—</span>`;};
function selYears(){return [...new Set(selAll().map(r=>r.e.s.slice(0,4)))].sort((a,b)=>b.localeCompare(a));}
function selYear(){const ys=selYears();if(!ys.length)return "all";
  if(selState.y&&(selState.y==="all"||ys.includes(selState.y)))return selState.y;
  const cur=String(new Date().getFullYear());
  return selState.y=ys.includes(cur)?cur:ys[0];}
function selCountryOpts(){const t=T();
  const seen=new Set(selAll().map(r=>r.p.c&&r.p.c.i));
  return `<option value="all">${t.all_assoc}</option>${COUNTRIES.filter(c=>seen.has(c.i)).sort(byName).map(c=>`<option value="${c.i}">${esc(c.name)}</option>`).join("")}`;}
function viewSelections(){
  const t=T(), rows=selAll();
  const bad=EVENTS.filter(e=>!e.emb&&(e.ump.length||e.ref.length)&&!evLevel(e));
  return `<h1>${t.sel_t}</h1><p class="muted" style="margin:8px 0 0;max-width:72ch">${t.sel_sub}</p>
  <p class="muted" style="font-size:13px;margin:10px 0 0"><span class="ftip dashu" tabindex="0" data-tip="${esc(selRankTip())}">${t.sel_rank}</span></p>
  ${bad.length&&CAP.admin?`<div class="card" style="margin-top:14px"><b>${t.sel_mod(bad.length)}</b><div class="muted" style="font-size:13px;margin-top:6px">${bad.map(e=>esc(evName(e))).join("<br>")}</div></div>`:""}
  <div class="controls selctl">
    <input id="sq" type="search" placeholder="${t.sel_ph}" value="${esc(selState.q)}" aria-label="${t.sel_ph}">
    <select id="sulv" aria-label="${t.sel_lvl}">${selLvOpts()}</select>
    <select id="sc" aria-label="${t.assoc}">${selCountryOpts()}</select>
    <select id="sot" aria-label="${t.sel_ot}"><option value="all">${t.sel_ot_all}</option>${selRoles().map(v=>`<option value="${esc(v)}">${esc(roleName(v))}</option>`).join("")}</select>
    <select id="slv" aria-label="${t.sel_lv}"><option value="all">${t.sel_all_lv}</option>${[1,2,3].map(v=>`<option value="${v}">${t.sel_lv} ${v}</option>`).join("")}</select>
    <select id="sy" aria-label="${t.sel_year}">${selYears().map(y=>`<option value="${y}">${y}</option>`).join("")}<option value="all">${t.sel_all_time}</option></select>
  </div>
  <div id="selOut"></div>`;
}
function selFacets(){
  const s=selState,q=s.q.trim().toLowerCase();
  const L=new Set(),U=new Set(),O=new Set(),C=new Set(),yy=selYear();
  selAll().forEach(r=>{
    if(q&&!selHit(r,q))return;
    if(yy!=="all"&&!r.e.s.startsWith(yy))return;
    const lo=s.lv==="all"||String(evLevel(r.e))===s.lv, uo=s.ulv==="all"||selLvOf(r)===s.ulv, oo=selOtOk(r),
          co=s.c==="all"||(r.p.c&&r.p.c.i==+s.c);
    if(uo&&oo&&co)L.add(String(evLevel(r.e)));
    if(lo&&oo&&co)U.add(selLvOf(r));
    if(lo&&uo&&co)O.add(r.role);
    if(lo&&uo&&oo)C.add(String(r.p.c?r.p.c.i:""));
  });
  facetSel($("#slv"),s.lv,v=>v==="all"?L.size>0:L.has(v));
  facetSel($("#sot"),s.ot,v=>v==="all"?O.size>0:O.has(v));
  facetSel($("#sulv"),s.ulv,v=>v==="all"?U.size>0:U.has(v));
  facetSel($("#sc"),s.c,v=>v==="all"?C.size>0:C.has(v));
}
function renderSelections(){
  const t=T(),s=selState,q=s.q.trim().toLowerCase();
  selFacets();
  const yy=selYear();
  let rows=selAll().filter(r=>(yy==="all"||r.e.s.startsWith(yy))&&(s.lv==="all"||String(evLevel(r.e))===s.lv)&&selOtOk(r)&&(s.ulv==="all"||selLvOf(r)===s.ulv)&&(s.c==="all"||(r.p.c&&r.p.c.i==+s.c)));
  if(q)rows=rows.filter(r=>selHit(r,q));
  if(!rows.length){emptyCard("#selOut",()=>{selState.q="";selState.lv="all";selState.role="all";selState.ulv="all";selState.c="all";selState.y="all";selState.shown=100;route(true);});return;}
  $("#selOut").innerHTML=`<div class="muted" style="font-size:13px;margin-bottom:8px">${t.n_sel(rows.length)}</div>
  <div class="tbl"><table><thead><tr><th>${t.th_num}</th><th>${t.th_name}</th><th>${t.level}</th><th>${t.assoc}</th><th>${t.th_role}</th><th>${t.th_tourn}</th><th>${t.sel_lv}</th></tr></thead><tbody>
  ${rows.slice(0,s.shown).map(r=>{const p=r.p;return `<tr><td class="num" style="white-space:nowrap"><a href="${href(p)}">${selNum(r)}</a></td><td><a href="${href(p)}">${esc(p.sur)} ${esc(p.first||"")}</a></td><td>${r.ref?irBadge(r.rlv):lvChipG(r.lv)}</td><td>${p.c?`<a href="#${p.c.slug}">${esc(p.c.name)}</a> <span class="code">${p.c.code}</span> ${contChip(contOf(p))}`:`${esc(p.cname||"")} <span class="code">${p.code||""}</span>`}</td><td>${esc(roleName(r.role))}</td><td class="evn"><a href="#e${r.e.i}">${esc(evName(r.e))}</a><span class="muted" style="display:block;white-space:nowrap;font-size:12px">${fmtRange(r.e.s,r.e.e)}</span></td><td>${lvChipT(evLevel(r.e))}</td></tr>`;}).join("")}
  </tbody></table></div>
  ${rows.length>s.shown?`<div class="more"><button class="btn" id="moreBtn" type="button">${t.more(Math.min(100,rows.length-s.shown))}</button></div>`:""}`;
  const mb=$("#moreBtn"); if(mb) mb.onclick=()=>{s.shown+=100;renderSelections();};
}
function viewCountries(){
  return `<h1>${T().nav_countries}</h1><p class="muted" style="margin:8px 0 22px">${T().countries_sub(COUNTRIES.length,ACTIVE_C.length)}</p>${mostBlock()}<section class="section"><div class="section-head"><h2>${T().by_country}</h2></div>${azBlock()}</section>`;
}
/* Country pages, per-capita switch (curator 17.11.2026): counts on the facts strip can be shown per 100,000 people.
   Population — key POP of the catalog (core.association_population: UN WPP 2024 for 2023; England, Scotland, Wales — ONS mid-2023). Rank: place among associations with at least one IU by IU per 100,000 people; no rank with 0 IU. */
let CPOP_MODE="abs";
const POPS=(typeof CATALOG!=="undefined"&&CATALOG.POP)||{}, PER=100000;
/* federation-age correction (curator 17.11.2026): the per-100,000 value is divided by ln(age + 1), age = this year − the year the
   association joined the ITTF (key SINCE, from the ITTF Directory). Unknown year or under 100,000 people — not calculated ("—"). */
const SINCES=(typeof CATALOG!=="undefined"&&CATALOG.SINCE)||{}, CUR_Y=new Date().getFullYear();
const fedAge=code=>SINCES[code]?CUR_Y-SINCES[code]:null;
const perVal=(n,code)=>{const p=POPS[code],a=fedAge(code);return p>1&&a>0?n/(Math.log(p)*Math.log(a+1)):null; /* balanced index = umpires ÷ (ln(population) × ln(years in the ITTF + 1)) (curator 17.11.2026) */};
const fmtPer=v=>v==null?"—":v===0?"0":v>=100?fmt(Math.round(v)):v>=10?v.toFixed(1):v>=1?v.toFixed(2):String(+v.toPrecision(2));
let IU_RANK=null;
const iuRank=c=>{if(!IU_RANK){ /* same order as the Countries charts: under 100,000 people at the bottom; equal values — smaller population higher */
    const r=COUNTRIES.filter(x=>x.list.length&&perVal(1,x.code)!=null).map(x=>({x,v:perVal(x.list.length,x.code),p:POPS[x.code],sm:0}))
      .sort((a,b)=>a.sm-b.sm||b.v-a.v||a.p-b.p);
    IU_RANK=new Map();r.forEach((o,i)=>{const y=r[i-1];IU_RANK.set(o.x,i&&o.v===y.v&&o.sm===y.sm&&o.p===y.p?IU_RANK.get(y.x):i+1);});IU_RANK.n=r.length;}
  return IU_RANK.get(c)?{r:IU_RANK.get(c),n:IU_RANK.n}:null;};
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-cpm]");if(!b||b.dataset.cpm===CPOP_MODE)return;CPOP_MODE=b.dataset.cpm;route(true);});
function viewCountry(c){
  const t=T(); const n=[0,0,0]; c.list.forEach(o=>n[o.lvl]++);
  /* one table of all umpires of the association: active IU (ITTF lists) + IU seen elsewhere (active / new / inactive) + NU (curator 30.10.2026) */
  const xs=EXTRA.filter(x=>x.c===c&&!xDup(x)), isOff=xIsOff;
  const lvlOf=o=>{if(!o.x)return LVLKEY[o.lvl];const s=iuStatus(o);if(!s)return "TBD";if(s.k==="nu")return "NU";return o.csv==="GB"||o.csv==="BB"?o.csv:"WB";};
  const LR={GB:3,BB:2,WB:1,NU:0,TBD:-1,"":-1};
  const rows=c.list.concat(xs.filter(x=>!isOff(x))).map(o=>({o,l:lvlOf(o),ina:!!o.x&&(iuStatus(o)||{}).k==="inact"}))
    .sort((a,b)=>LR[b.l]-LR[a.l]||a.ina-b.ina||a.o.sur.localeCompare(b.o.sur));
  const lvChip=l=>l==="TBD"?`<span class="iust ftip" tabindex="0" data-tip="${esc(t.lv_tbd)}">TBD</span>`:l?`<span class="badge ${{GB:"b2",BB:"b1",WB:"b0"}[l]||"bx"}" title="${T().lv[l]}">${l}</span>`:"—";
  const others=REFS.filter(r=>r.c===c).concat(xs.filter(isOff)).sort((a,b)=>a.sur.localeCompare(b.sur));
  const oHref=o=>o.isRef&&o.o?href(o.o):href(o);
  const othersTbl=others.length?`<div class="tbl"><table><thead><tr><th>IU / IR</th><th>${t.refs_off}</th><th>${t.level}</th><th>${t.tournaments}</th></tr></thead><tbody>
      ${others.map(o=>`<tr data-go="${oHref(o).slice(1)}"><td class="num">${o.isRef?"IR "+String(o.ir).padStart(5,"0"):o.iuX?String(o.iuX).padStart(5,"0"):"—"}</td><td><a href="${oHref(o)}">${esc(o.sur)}</a> ${esc(o.first)}</td><td>${o.isRef?irBadge(o.st):csvBadge(o.csv)}</td><td class="num">${o.asg.length||""}</td></tr>`).join("")}
    </tbody></table></div>`:"";
  const evs=[...new Set(c.list.concat(EXTRA.filter(x=>x.c===c),c.list.length?[]:others.filter(o=>o.isRef)).flatMap(o=>o.asg.map(a=>a.e)))].sort((a,b)=>b.s.localeCompare(a.s));
  const pop=POPS[c.code]||0, per=!!pop&&CPOP_MODE==="per", rk=pop?iuRank(c):null; /* with ln(population) every country is calculated again, small ones included (curator 17.11.2026) */
  const V=(k,what)=>!per?k:fedAge(c.code)>0?`<span class="ftip" tabindex="0" data-tip="${esc(t.cp_tip(k,what,fmt(pop),t.cp_src[{ENG:"ONS",SCO:"ONS",WAL:"ONS",BES:"BES",NFK:"NFK"}[c.code]||"UN"],fedAge(c.code),SINCES[c.code]))}">${fmtPer(perVal(k,c.code))}</span>`:`<span class="ftip muted" tabindex="0" data-tip="${esc(t.mo_na_age)}">—</span>`;
  return `${crumbs([[t.nav_countries,"#countries"],[c.name,null]])}
  <div style="display:flex;gap:14px;align-items:baseline;flex-wrap:wrap"><h1>${flagImg(c.code)}${esc(c.name)}</h1><span class="code" style="font-size:16px">${c.code}</span>${contChip(CONT[c.code])}${pop?`<span class="tabgrp" style="margin-left:auto;align-self:center"><div class="tabs" role="tablist" aria-label="${t.cp_aria}">${[["abs",t.cp_abs],["per",t.cp_per]].map(([v,l])=>`<button type="button" role="tab" data-cpm="${v}" aria-selected="${CPOP_MODE===v}">${l}</button>`).join("")}</div><span class="ftip infoi${CPOP_MODE==="per"?" on":""}" tabindex="0" role="img" aria-label="${esc(t.adj_tip)}" data-tip="${esc(t.adj_tip)}">i</span></span>`:""}</div>
  <div class="facts f6">
    <div class="fact"><div class="v">${V(c.list.length,t.intl_umpires)}</div><div class="k">${t.intl_umpires}</div>${per&&rk?`<div class="crk">${t.cp_rank(rk.r,rk.n)}</div>`:""}</div>
    <div class="fact"><div class="v">${V(n[0],"White Badge")}</div><div class="k">White Badge</div></div>
    <div class="fact"><div class="v" style="color:var(--bb)">${V(n[1],"Blue Badge")}</div><div class="k">Blue Badge</div></div>
    <div class="fact"><div class="v" style="color:var(--gb-ink)">${V(n[2],"Gold Badge")}</div><div class="k">Gold Badge</div></div>
    <div class="fact"><div class="v">${V(REFS.filter(r=>r.c===c).length,t.intl_refs)}</div><div class="k">${t.intl_refs}</div></div> <!-- curator 13.11.2026: referees of the association -->
    <div class="fact"><div class="vb"><button class="btn solid" type="button" data-add="${c.code}" data-addcat="NU">${t.add}</button></div><div class="k"><span class="ftip dashu" tabindex="0" data-tip="${esc(t.c_addnu_tip)}">${t.c_addnu_nu}</span></div></div> <!-- curator 17.11.2026 -->
  </div>
  ${per?`<p class="muted cpnote">${t.cp_note(fmt(pop))}</p>`:""}
  <div class="pgrid">
    <div class="stack">${rows.length?`<div class="tbl"><table><thead><tr><th>IU</th><th>${t.th_umpire}</th><th>${t.level}</th><th>${t.tournaments}</th></tr></thead><tbody>
      ${rows.map(({o,l,ina})=>{const n=o.x?o.iuX:o.iu;return `<tr data-go="${href(o).slice(1)}"${ina?' class="ina"':""}><td class="num">${n?String(n).padStart(5,"0"):"—"}</td><td><a href="${href(o)}">${esc(o.sur)}</a> ${esc(o.first)}</td><td>${lvChip(l)}${bbpMark(o)}${ina?` <span class="inam">${t.inactive}</span>`:""}</td><td class="num">${o.asg.length||""}</td></tr>`;}).join("")}
    </tbody></table></div>`:others.length?"":`<div class="card"><div class="empty"><b>${t.c_nobody(c.name)}</b></div><div class="acts" style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:14px"><button type="button" class="btn primary" data-add="${c.code}">${t.c_add}</button><button type="button" class="btn" data-cup="${c.code}">${t.c_upload}</button></div></div>`}
    ${othersTbl}</div>
    <div class="stack">
      <div class="card"><h3>${t.country_events}</h3><p class="muted" style="font-size:13px;margin:6px 0 10px">${t.ev_title}: ${evs.length}</p>${evs.length?miniEvents(evs.slice(0,10)):`<div class="empty"><b>${t.t_none}</b></div>`}</div>
      <div class="card"><h3>${t.country_sys}</h3>
        <div class="empty" style="margin-top:14px"><b>${t.no_desc}</b>${t.no_desc_t}</div>
      </div>
      <div class="card"><h3>${t.nat}</h3>
        <div class="empty" style="margin-top:14px"><b>${t.nat_empty}</b>${t.nat_empty_t}</div>
      </div>
    </div>
  </div>`;
}

/* ---------- Connections graph: umpire ↔ umpire (everyone selected as umpire; those without a known IU number are drawn hollow). A link = worked at the same tournament; width = how many. ---------- */
const graphState={min:1,sel:null,year:TODAY.slice(0,4),view:"net",hebEv:null,hebAll:false,hebGroup:false,hebFocus:null,whoSel:"ump",whoAll:false}; /* year: "all" or "YYYY" (2026+) */
const graphYears=()=>[...new Set(EV_BY_DATE.filter(e=>e.ump.length).map(e=>e.s.slice(0,4)))].filter(y=>y>="2026").sort();
const iuOf=p=>p.x?(p.iuX||0):(p.isRef?0:p.iu);
/* network-view person line (curator 27.10.2026): «Murat ASKAROV · NU · KAZ», East Asian order «LIN Li · 10753 · CHN»; number = IU, or IR for a referee-only node, else NU */
const netName=n=>{const p=n.p,g=graphNum(n),cc=hebCode(p)||hebCountry(p),sur=String(p.sur||"").toUpperCase(),f=(p.first||"").trim();
  const nm=!f?sur:["CHN","TPE","HKG","MAC","KOR","PRK"].includes(cc)?`${sur} ${f}`:`${f} ${sur}`;
  return [nm,g?iu5(g):"NU",cc].filter(Boolean).join(" · ");};
const iuLbl=n=>{const g=graphNum(n);return g&&g!==n.iu?"IR "+iu5(g):n.iu?"IU "+iu5(n.iu):T().gr_noiu;}; /* NU instead of «no IU»; a referee-only node shows its IR (curator 27.10.2026) */
/* number shown for a graph node (curator 27.10.2026): someone who appears only in referee / official roles shows the IR number, an umpire shows the IU */
/* referees-only selection (curator 27.10.2026): «Enable local links» is hidden and unticked; «Group by continent» stays */
const hebRefOnly=()=>graphState.whoSel==="ref"&&!graphState.whoAll;
const hebGrp=()=>graphState.hebGroup, hebLocal=()=>graphState.hebAll&&!hebRefOnly();
const graphNum=n=>{const p=n.p;return !n.ump&&(p.isRef||p.irNo)?(p.isRef?p.ir:p.irNo):iuOf(p);};
/* home preview of the connections graph (curator 13.11.2026): the graph's current selection, no controls, interactive.
   Works like the main graph: hover a dot for the name; click to show its connections (click again or on empty space to clear); drag to move; wheel, pinch or +/− buttons to zoom; the expand icon (bottom right) opens #graph */
/* "living" graph (curator 13.11.2026): once the layout has settled, every dot drifts slowly around its place along its own
   path (two sine waves with random speeds and phases per axis, so the motion looks chaotic but never wanders off).
   ~30 fps, no physics while drifting; dragging pauses it, it resumes when the layout settles again; off for prefers-reduced-motion */
function liveDrift(nodes,draw,alive,R){
  if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return {start(){},stop(){}};
  let raf=0,t0=0,last=0;const rnd=(a,b)=>a+Math.random()*(b-a);
  const frame=ts=>{if(!alive()){raf=0;return;}raf=requestAnimationFrame(frame);if(ts-last<33)return;last=ts;
    const s=ts/1000,e=Math.min(1,(ts-t0)/3000);
    nodes.forEach(n=>{if(n.fx!=null)return;const w=n._w;
      n.x=n._hx+e*R*(Math.sin(s*w[0]+w[1])+0.5*Math.sin(s*w[2]+w[3]));n.y=n._hy+e*R*(Math.cos(s*w[4]+w[5])+0.5*Math.cos(s*w[6]+w[7]));});
    draw();};
  return {start(){if(raf||!alive())return;nodes.forEach(n=>{n._hx=n.x;n._hy=n.y;n.vx=n.vy=0;if(!n._w)n._w=[rnd(.12,.32),rnd(0,6.3),rnd(.35,.75),rnd(0,6.3),rnd(.12,.32),rnd(0,6.3),rnd(.35,.75),rnd(0,6.3)];});
      t0=performance.now();last=0;raf=requestAnimationFrame(frame);},
    stop(){if(raf)cancelAnimationFrame(raf);raf=0;}};
}
let MINI_G=null;
function wireMiniGraph(){
  const cv=$("#mgcv"); if(!cv||typeof d3==="undefined") return;
  const tip=$("#mgtip"), key=JSON.stringify([graphState.year,graphState.whoSel,graphState.whoAll]);
  const sub=()=>{const s=$("#mgsub");if(s&&MINI_G)s.textContent=T().mg_sub(MINI_G.nodes.length,MINI_G.links.length,graphState.year);};
  const build=()=>{const G=graphData();const idx=new Map();
    const nodes=G.nodes.map((n,i)=>{idx.set(n,i);return {o:n,iu:!!n.iu,deg:0,nb:new Set(),nbm:new Map()};});
    const links=G.links.map(l=>{const a=nodes[idx.get(l.source)],b=nodes[idx.get(l.target)];a.deg++;b.deg++;a.nb.add(b);b.nb.add(a);const L={source:a,target:b,w:l.evs.length,evs:l.evs};a.nbm.set(b,L);b.nbm.set(a,L);return L;});
    const sim=d3.forceSimulation(nodes).force("link",d3.forceLink(links).distance(l=>l.w>1?16:34).strength(l=>Math.min(1,0.05+0.25*(l.w-1)+0.6/Math.max(1,Math.min(l.source.deg,l.target.deg)))))
      .force("charge",d3.forceManyBody().strength(-22).distanceMax(240)).force("collide",d3.forceCollide(n=>2.2+Math.sqrt(n.deg)*0.45+1))
      .force("x",d3.forceX(0).strength(0.04)).force("y",d3.forceY(0).strength(0.04)).stop();
    for(let i=0;i<260;i++)sim.tick();
    return {key,nodes,links,tr:null,k0:1,sim};};
  const start=()=>{
    if(!MINI_G||MINI_G.key!==key)MINI_G=build();
    const M=MINI_G,{nodes,links}=M; sub();
    if(window._mgRO){window._mgRO.disconnect();}
    let W=0,H=0,hover=null; const info=$("#mginfo"); const dpr=window.devicePixelRatio||1, ctx=cv.getContext("2d");
    const fit=()=>{const xs=nodes.map(n=>n.x),ys=nodes.map(n=>n.y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),pad=12;
      const k=Math.min((W-2*pad)/((x1-x0)||1),(H-2*pad)/((y1-y0)||1));M.k0=k;return d3.zoomIdentity.translate((W-(x1-x0)*k)/2-x0*k,(H-(y1-y0)*k)/2-y0*k).scale(k);};
    const draw=()=>{if(!W)return;const tr=M.tr,css=getComputedStyle(document.documentElement),C=k=>css.getPropertyValue(k).trim();
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);const X=n=>tr.applyX(n.x),Y=n=>tr.applyY(n.y);
      const muted=C("--muted"),cu=C("--brand-ink"),bg=C("--surface"),ink=C("--ink"),sel=C("--gb");const f=M.sel;
      ctx.strokeStyle=muted;[1,2,3].forEach(w=>{ctx.globalAlpha=f?0.05:(w===1?0.14:w===2?0.45:0.75);ctx.lineWidth=w===1?0.5:w===2?1:1.8;ctx.beginPath();
        links.forEach(l=>{if(Math.min(3,l.w)!==w)return;ctx.moveTo(X(l.source),Y(l.source));ctx.lineTo(X(l.target),Y(l.target));});ctx.stroke();});
      if(f){ctx.globalAlpha=0.85;ctx.strokeStyle=ink;ctx.lineWidth=1;ctx.beginPath();links.forEach(l=>{if(l.source===f||l.target===f){ctx.moveTo(X(l.source),Y(l.source));ctx.lineTo(X(l.target),Y(l.target));}});ctx.stroke();}
      const sc=Math.min(2,Math.max(0.6,tr.k/M.k0));
      nodes.forEach(n=>{const on=!f||n===f||f.nb.has(n);ctx.globalAlpha=on?1:0.15;const r=Math.max(1.2,(1.6+Math.sqrt(n.deg)*0.35)*sc);ctx.beginPath();ctx.arc(X(n),Y(n),r,0,7);
        if(n.iu){ctx.fillStyle=cu;ctx.fill();ctx.lineWidth=0.7;ctx.strokeStyle=bg;ctx.stroke();}else{ctx.fillStyle=bg;ctx.fill();ctx.lineWidth=1;ctx.strokeStyle=cu;ctx.stroke();} /* hairline in the field colour (curator 14.11.2026) */
        if(n===f||n===hover){ctx.globalAlpha=1;ctx.lineWidth=2;ctx.strokeStyle=sel;ctx.beginPath();ctx.arc(X(n),Y(n),r+2.5,0,7);ctx.stroke();}});
      ctx.globalAlpha=1;};
    const size=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;const first=!W;W=w;H=h;cv.width=W*dpr;cv.height=H*dpr;if(first&&!M.tr)M.tr=fit();if(first)sel.call(zoom.transform,M.tr);draw();};
    const sel=d3.select(cv);
    const zoom=d3.zoom().scaleExtent([0.2,40]).filter(e=>!e.button&&(e.type==="wheel"||!pick(e)))
      .on("zoom",e=>{M.tr=e.transform;tip.hidden=true;draw();});
    sel.call(zoom).on("dblclick.zoom",null);
    document.querySelectorAll("[data-mz]").forEach(b=>b.onclick=()=>{const z=b.dataset.mz;if(z==="reset")sel.transition().duration(300).call(zoom.transform,fit());else sel.transition().duration(250).call(zoom.scaleBy,z==="in"?1.6:1/1.6);});
    const pick=e=>{const [mx,my]=d3.pointer(e,cv);const tr=M.tr;let best=null,bd=1e9;nodes.forEach(n=>{const dx=tr.applyX(n.x)-mx,dy=tr.applyY(n.y)-my,d=dx*dx+dy*dy;if(d<bd){bd=d;best=n;}});return bd<=100?best:null;};
    /* drag a dot: the layout wakes up, neighbours are pushed away and links pull (curator 13.11.2026) */
    let drag=null,dragMoved=false; M.sim.on("tick",draw);
    if(M.live)M.live.stop(); M.live=liveDrift(nodes,draw,()=>cv.isConnected,4); M.sim.on("end",()=>M.live.start()); M.live.start();
    cv.onpointerdown=e=>{if(e.button)return;const n=pick(e);if(!n)return;drag=n;dragMoved=false;try{cv.setPointerCapture(e.pointerId);}catch(_){}n.fx=n.x;n.fy=n.y;M.live.stop();M.sim.alphaTarget(0.3).restart();};
    const endDrag=()=>{if(!drag)return;drag.fx=null;drag.fy=null;drag=null;M.sim.alphaTarget(0);};
    cv.onpointerup=endDrag;cv.onpointercancel=endDrag;
    cv.onpointermove=e=>{if(drag){const [mx,my]=d3.pointer(e,cv);drag.fx=M.tr.invertX(mx);drag.fy=M.tr.invertY(my);dragMoved=true;tip.hidden=true;return;}const n=pick(e);if(n!==hover){hover=n;draw();}cv.style.cursor=n?"pointer":"grab";
      if(n){const [mx,my]=d3.pointer(e,cv),t=T();
        /* same content as the tooltip on the graph page: name · IU · country; tournaments · colleagues; shared tournaments with the selected person */
        let s=`<b>${esc(netName(n.o))}</b><br>${t.gr_u_n(n.o.evs.length)} · ${t.gr_col_n(n.deg,grWho())}`;
        const f=M.sel;if(f&&n!==f&&f.nbm.has(n)){const l=f.nbm.get(n);s+=`<br>${t.gr_shared(l.evs.length)}: ${l.evs.map(e=>esc(evName(e))).join("; ")}`;}
        tip.innerHTML=s;tip.style.left=Math.min(Math.max(mx,140),W-140)+"px";tip.style.top=my+"px";tip.hidden=false;}else tip.hidden=true;};
    cv.onpointerleave=()=>{hover=null;tip.hidden=true;draw();};
    const showInfo=()=>{const n=M.sel;if(!n){info.hidden=true;return;}const t=T();
      const col=[...n.nb].sort((a,b)=>b.deg-a.deg).slice(0,6);
      info.innerHTML=`<button type="button" class="mgx" aria-label="${t.close}">×</button><a href="${href(n.o.p)}"><b>${esc(netName(n.o))}</b></a><div class="muted" style="margin:2px 0 6px">${t.gr_u_n(n.o.evs.length)} · ${t.gr_col_n(n.deg,grWho())}</div>${col.map(c=>`<a href="${href(c.o.p)}">${esc(netName(c.o))}</a>`).join("<br>")}${n.deg>col.length?`<div style="margin-top:6px"><a href="#graph" class="mgall">${t.mg_more}</a></div>`:""}`;
      info.hidden=false;info.querySelector(".mgx").onclick=()=>{M.sel=null;showInfo();draw();};
      const all=info.querySelector(".mgall");if(all)all.onclick=()=>{graphState.view="net";};};
    cv.onclick=e=>{if(dragMoved){dragMoved=false;return;}const n=pick(e);M.sel=(n&&n!==M.sel)?n:null;showInfo();draw();};
    showInfo();
    window._mgRO=new ResizeObserver(()=>{if(document.body.contains(cv))size();else window._mgRO.disconnect();});window._mgRO.observe(cv);
    size();};
  if(MINI_G&&MINI_G.key===key)start(); else setTimeout(start,30);
}
/* whom the graph counts as colleagues: "all" | "ump" | "ref" — the wording of the counts follows it (owner 08.12.2026) */
const grWho=()=>graphState.whoAll?"all":graphState.whoSel;
function graphData(){
  const byP=new Map(), nodes=[], pair=new Map();
  const Y=graphState.year;
  EV_BY_DATE.filter(e=>Y==="all"||e.s.slice(0,4)===Y).forEach(e=>{
    /* who (curator 27.10.2026): radio Umpires | Referees (Referee, Deputy, Assistant); checkbox All tournament officials (every known role) overrides both */
    const GS=graphState, wU=GS.whoSel==="ump"||GS.whoAll, wR=GS.whoSel==="ref"||GS.whoAll;
    const ps=[...new Set((wU?e.ump.map(u=>u.p):[]).concat(e.ref.filter(r=>r.p&&(GS.whoAll||(wR&&isRefRole(r.role)))).map(r=>r.p)))], asU=new Set(wU?e.ump.map(u=>u.p):[]);
    ps.forEach(p=>{if(!byP.has(p)){const n={id:"p"+nodes.length,p,iu:iuOf(p),evs:[]};byP.set(p,n);nodes.push(n);}byP.get(p).evs.push(e);if(asU.has(p))byP.get(p).ump=true;});
    const ns=ps.map(p=>byP.get(p));
    for(let i=0;i<ns.length;i++)for(let j=i+1;j<ns.length;j++){const a=ns[i],b=ns[j],k=a.id<b.id?a.id+"|"+b.id:b.id+"|"+a.id;let l=pair.get(k);if(!l){l={source:a,target:b,evs:[]};pair.set(k,l);}l.evs.push(e);}
  });
  return {nodes,links:[...pair.values()]};
}
function viewGraph(){
  const t=T(), G=graphData(), evN=new Set(G.nodes.flatMap(n=>n.evs)).size, noIU=G.nodes.filter(n=>!graphNum(n)).length;
  const ru=LANG==="ru", circ=graphState.view==="circle";
  const tabs=`<div class="tabs" role="tablist" aria-label="${ru?"Вид":"View"}"><button type="button" role="tab" data-gv="net" aria-selected="${!circ}">${ru?"Сеть":"Network"}</button><button type="button" role="tab" data-gv="circle" aria-selected="${circ}">${ru?"Круг":"Circle"}</button></div>`;
  const GS0=graphState, opt=(type,id,name,val,on,dis,l)=>`<label style="display:inline-flex;gap:6px;align-items:center;cursor:${dis?"default":"pointer"};${dis?"opacity:.55;":""}"><input type="${type}" id="${id}"${name?` name="${name}" value="${val}"`:""} style="flex:none;width:auto;margin:0"${on?" checked":""}${dis?" disabled":""}> ${l}</label>`;
  const who=`<div role="group" aria-label="${ru?"Кого показывать":"Who to show"}" style="display:inline-flex;gap:14px;align-items:center;font-size:14px;white-space:nowrap">${opt("radio","gwU","gwho","ump",GS0.whoSel==="ump",GS0.whoAll,ru?"Судьи":"Umpires")}${opt("radio","gwR","gwho","ref",GS0.whoSel==="ref",GS0.whoAll,ru?"Рефери":"Referees")}${opt("checkbox","gwA","","",GS0.whoAll,false,ru?"Все официальные лица турнира":"All tournament officials")}</div>`;
  const ysel=`<select id="gyear" aria-label="${ru?"Год":"Year"}" style="font:inherit;font-size:14px;padding:9px 12px;border-radius:10px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink)">${[...new Set([...graphYears(),graphState.year].filter(y=>y!=="all"))].sort().map(y=>`<option value="${y}"${y===graphState.year?" selected":""}>${y}</option>`).join("")}<option value="all"${graphState.year==="all"?" selected":""}>${ru?"Все годы":"All years"}</option></select>`;
  if(circ) return `<h1>${t.gr_title}</h1><p class="muted" style="margin:8px 0 0">${ru?`${G.nodes.length} ${graphState.whoAll?plural(G.nodes.length,"официальное лицо","официальных лица","официальных лиц"):graphState.whoSel==="ref"?"рефери":plural(G.nodes.length,"судья","судьи","судей")} на окружности${hebGrp()?": внешнее кольцо — континенты, внутреннее — страны, внутри каждого уровня по алфавиту по часовой стрелке.":" по алфавиту фамилий по часовой стрелке."} Линия — двое работали вместе хотя бы на одном турнире; толщина линии одинаковая. По умолчанию показаны только международные связи.`:`${G.nodes.length} ${graphState.whoAll?"tournament officials":graphState.whoSel==="ref"?"referees":"umpires"} on a circle${hebGrp()?": the outer ring shows continents, the inner ring associations, each level in alphabetical order clockwise.":", in alphabetical order of surnames clockwise."} A line means two umpires worked together at least once; all lines have the same width. International links only by default.`}</p>
  <div class="controls" style="align-items:center;margin-top:16px">${tabs}${ysel}${who}<div style="margin-left:auto;display:inline-flex;gap:14px;align-items:center;flex-wrap:wrap"><label style="display:inline-flex;gap:8px;align-items:center;font-size:14px;cursor:pointer;white-space:nowrap"><input type="checkbox" id="hebGroup" style="flex:none;width:auto;margin:0"${graphState.hebGroup?" checked":""}> ${ru?"Группировать по континентам":"Group by continent"}</label><label style="display:inline-flex;gap:8px;align-items:center;font-size:14px;cursor:pointer;white-space:nowrap"${hebRefOnly()?" hidden":""}><input type="checkbox" id="hebAll" style="flex:none;width:auto;margin:0"${graphState.hebAll?" checked":""}> ${ru?"Включить связи внутри стран":"Enable local links"}</label></div></div>${viewHEBControls(G)}
  <div class="card" style="padding:12px"><div id="hebbox" style="width:100%;max-width:1100px;margin:0 auto"></div></div>
  <p class="muted" style="font-size:13px;margin-top:10px">${ru?"Наведите на точку — подсветятся связи судьи; клик по точке открывает профиль. "+(hebGrp()?"Клик по стране или континенту на кольце показывает связи всех их судей.":"Связи страны или континента можно выбрать в полях ниже. Масштаб — кнопки + и − справа вверху, Ctrl/⌘ + колесо мыши или щипок; круг можно перетаскивать.")+" Выберите турнир, чтобы увидеть, кто с кем на нём работал.":"Hover a dot to highlight that umpire's links; clicking a dot opens the profile. "+(hebGrp()?"Click an association or a continent on the ring to see the links of all its umpires.":"Pick an association or a continent in the fields below to see their links. Zoom with the + and − buttons at the top right, Ctrl/⌘ + mouse wheel or a pinch; drag to move around.")+" Pick a tournament to see who worked with whom."}</p>
  <div class="card gside" id="hebinfo" style="font-size:14px"></div>`;
  return `<h1>${t.gr_title}</h1><p class="muted" style="margin:8px 0 0">${t.gr_sub(G.nodes.length,noIU,evN,G.links.length)}</p>
  <div class="controls" style="align-items:center;margin-top:16px">${tabs}
    <div style="position:relative;flex:1;min-width:220px;max-width:420px"><input id="gq" type="search" placeholder="${t.gr_search}" aria-label="${t.gr_search}" autocomplete="off" style="width:100%"><div class="gres" id="gres" hidden></div></div>
    ${ysel}${who}
    <button class="btn" type="button" id="greset">${t.gr_reset}</button>
  </div>
  <div class="controls" style="align-items:center;margin-top:0">${(()=>{const evs=hebEvents(G),cur=graphState.sel&&graphState.sel.kind==="e"?graphState.sel.ref:null;
    return `<input id="gev" type="search" list="gevl" autocomplete="off" placeholder="${ru?`Турнир: название, город или страна (${evs.length})`:`Tournament: name, city or country (${evs.length})`}" value="${cur?esc(hebEvLabel(cur)):""}" style="flex:1;min-width:200px">
    <datalist id="gevl">${evs.map(e=>`<option value="${esc(hebEvLabel(e))}"></option>`).join("")}</datalist>
    <button class="btn" type="button" id="gevprev" aria-label="${ru?"Предыдущий турнир":"Previous tournament"}">←</button><button class="btn" type="button" id="gevnext" aria-label="${ru?"Следующий турнир":"Next tournament"}">→</button>`;})()}</div>
  <div class="controls" style="align-items:center;margin-top:-6px"><label style="display:inline-flex;gap:8px;align-items:center;font-size:14px;cursor:pointer;white-space:nowrap"><input type="checkbox" id="gmin2" style="flex:none;width:auto;margin:0"${graphState.min===2?" checked":""}> ${ru?"Показывать только 2+ общих турнира":"Show only 2+ shared tournaments"}</label></div>
  <div class="gwrap" id="gwrap"><canvas id="gcv" aria-label="${t.gr_title}" role="img"></canvas><div class="gtip" id="gtip" hidden></div></div>
  <div class="gleg"><span><i class="um"></i>${t.gr_leg_u}</span><span><i class="um0"></i>${t.gr_leg_u0}</span><span><i class="w1"></i>1</span><span><i class="w2"></i>2</span><span><i class="w3"></i>3+ ${t.gr_leg_w}</span><span>${t.gr_hint}</span></div>
  <div class="card gside" id="gside"><p class="muted" style="margin:0">${t.gr_pick}</p></div>`;
}
/* ---------- graph, second view: hierarchical edge bundling (continent → country → umpire on a circle) ---------- */
/* host country of an event, guessed from the city / country word in its name (for the tournament search) */
const EV_HOST=[["ALMATY|ASTANA|AKTOBE","Kazakhstan","Казахстан"],["ASUNCION","Paraguay","Парагвай"],["BALLARAT|GOLD COAST","Australia","Австралия"],["BANGKOK|NAKHON RATCHASIMA","Thailand","Таиланд"],["BATUMI","Georgia","Грузия"],["BEIJING|HAIKOU|CHONGQING|TAIYUAN|CHINA SMASH|MIXED TEAM WORLD CUP","China","Китай"],["BERLIN|DUSSELDORF|CHAMPIONS GERMANY","Germany","Германия"],["BUENOS AIRES","Argentina","Аргентина"],["CAIRO","Egypt","Египет"],["CAPPADOCIA|CAPADOCCIA|ISTANBUL|YALOVA","Turkey","Турция"],["CARACAS","Venezuela","Венесуэла"],["CHENNAI|VADODARA","India","Индия"],["CLUJ","Romania","Румыния"],["COSTA BRAVA|MURCIA|PLATJA","Spain","Испания"],["CUENCA","Ecuador","Эквадор"],["DAKAR","Senegal","Сенегал"],["DOHA","Qatar","Катар"],["GABORONE","Botswana","Ботсвана"],["GANGNEUNG|FISU","Republic of Korea","Республика Корея"],["GDANSK|WLADYSLAWOWO","Poland","Польша"],["GONDOMAR|VILA NOVA DE GAIA|VILA REAL","Portugal","Португалия"],["HAVIROV|OLOMOUC|OSTRAVA","Czech Republic","Чехия"],["HELSINGBORG","Sweden","Швеция"],["HENNEBONT|LILLE|METZ|MONTPELLIER|YVELINES|ANTIBES","France","Франция"],["HONG KONG|HONG-KONG","Hong Kong, China","Гонконг"],["HOUSTON|SAN FRANCISCO|SPOKANE|UNITED STATES","United States of America","США"],["HUMACAO","Puerto Rico","Пуэрто-Рико"],["LAGOS","Nigeria","Нигерия"],["LAHTI","Finland","Финляндия"],["LASKO|OTOCEC|LJUBLJANA","Slovenia","Словения"],["LIGNANO|MEDITERRANEAN","Italy","Италия"],["LINZ","Austria","Австрия"],["LONDON","England","Англия"],["LUXEMBURG","Luxembourg","Люксембург"],["MACAO","Macau, China","Макао"],["MANAMA","Bahrain","Бахрейн"],["MISSISSAUGA","Canada","Канада"],["MONTERIA","Colombia","Колумбия"],["MUSCAT","Oman","Оман"],["NAGOYA|YOKOHAMA","Japan","Япония"],["NOVI SAD","Serbia","Сербия"],["PANAGYURISHTE","Bulgaria","Болгария"],["PODGORICA","Montenegro","Черногория"],["PRISHTINA|PRISTINA","Kosovo","Косово"],["PUERTO PRINCESA","Philippines","Филиппины"],["RIYADH","Saudi Arabia","Саудовская Аравия"],["SAN JOSE","Costa Rica","Коста-Рика"],["SANDEFJORD","Norway","Норвегия"],["SANTIAGO","Chile","Чили"],["SAO PAULO|BRAZIL","Brazil","Бразилия"],["SENEC","Slovakia","Словакия"],["SERAJEVO|SARAJEVO","Bosnia & Herzegovina","Босния и Герцеговина"],["SINGAPORE","Singapore","Сингапур"],["SKOPJE","North Macedonia","Северная Македония"],["SPA ","Belgium","Бельгия"],["SZOMBATHELY","Hungary","Венгрия"],["TAIPEI","Chinese Taipei","Китайский Тайбэй"],["TASHKENT","Uzbekistan","Узбекистан"],["TUNIS|TUNISIA","Tunisia","Тунис"],["ULAANBAATAR","Mongolia","Монголия"],["VARAZDIN|ZAGREB","Croatia","Хорватия"],["VIETANANE|VIETNANE|VIENTIANE","Laos","Лаос"],["AMMAN","Jordan","Иордания"]].map(([re,en,ru])=>[new RegExp("\\b("+re+")","i"),en,ru]);
const evHost=e=>{const h=EV_HOST.find(([re])=>re.test(e.name+" "));return h?[h[1],h[2]]:null;};
function hebEvents(G){return [...new Set(G.nodes.flatMap(n=>n.evs))].sort((a,b)=>a.s.localeCompare(b.s)||a.e.localeCompare(b.e));}
/* AIN (neutral) umpires in 2026 are Russian (curator 26.10.2026): grouped under Russia in the circle view */
const hebCountry=p=>{const c=p.c?p.c.name:(p.cname||p.code||"—");return (p.code==="AIN"||/\bAIN\b/.test(c))?"Russia":c;};
const hebCode=p=>(p.c&&p.c.code)||p.code||"";
const hebCont=p=>contOf(p)||(hebCountry(p)==="Russia"?"EU":"")||"—";
const hebEvLabel=e=>{const h=evHost(e);return `${fmtRange(e.s,e.e)} — ${evName(e)}${h?` · ${LANG==="ru"?h[1]+" ("+h[0]+")":h[0]}`:""}`;};
const hebPLabel=p=>{const num=iuOf(p)||(p.isRef?p.ir:p.irNo)||0;return `${p.sur} ${p.first||""}`.trim()+(num?` · ${String(num).padStart(5,"0")}`:"")+` · ${hebCountry(p)}`;}; /* IU, or IR for a referee without IU */
/* circle-view label (curator 26.10.2026): surname in Title case; in a double/triple surname every part after the first is cut to its initial with a dot, keeping the separator ("Abdel-M.", "Ben A."); then the IU number, "Kim 02961" */
const hebShort=p=>{const cap=w=>w.toLowerCase().replace(/(^|['’])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase());
  const parts=String(p.sur||"").trim().split(/([\s-]+)/).filter(x=>x!=="");
  const full=String(p.sur||"").trim(), f0=parts[0]||"";
  /* longer than 12 characters (curator 26.10.2026): if the 12th character falls inside the first part, cut there with a dot;
     if it is the last letter of the first part or the space/hyphen after it, keep the first part alone, without a dot ("KALLAGHATTA-RAJANDRA" → "Kallaghatta") */
  const s=full.length>12&&f0.length>12?cap(f0).slice(0,12)+".":full.length>12&&f0.length>=11?cap(f0):
    parts.map((w,i)=>/^[\s-]+$/.test(w)?(w.includes("-")?"-":" "):i===0?cap(w):cap(w).charAt(0)+".").join("");
  const iu=iuOf(p);return iu?`${s} · ${String(iu).padStart(5,"0")}`:s;};
/* label parts (curator 26.10.2026): surname · IU, plus the country code in the alphabetical (ungrouped) circle; joined with an interpunct */
const hebParts=(p,withCode,num)=>{const iu=num!==undefined?num:iuOf(p);return [hebShort({sur:p.sur}),iu?String(iu).padStart(5,"0"):"",withCode?hebCode(p):""].filter(Boolean);};
/* country field (curator 26.10.2026): a combobox; the list shows the name on the left and the code at the far right, the field finds by name or code */
const hebCodeOf=(G,c)=>{const n=G.nodes.find(x=>hebCountry(x.p)===c);return n?hebCode(n.p):"";};
function viewHEBControls(G){
  const ru=LANG==="ru", evs=hebEvents(G), S=graphState, T0=T();
  const conts=[...new Set(G.nodes.map(n=>hebCont(n.p)))].filter(k=>k!=="—").sort((a,b)=>(T0.conts[a]||a).localeCompare(T0.conts[b]||b));
  const countries=[...new Set(G.nodes.map(n=>hebCountry(n.p)))].sort();
  const inp=(id,ph,list,val)=>`<input id="${id}" type="search" list="${list}" placeholder="${ph}" autocomplete="off" value="${esc(val||"")}" style="flex:1;min-width:200px">`;
  const f=S.hebFocus;
  return `<div class="controls" style="align-items:center;margin:0 0 10px">
    ${inp("hebev",ru?`Турнир: название, город или страна (${evs.length})`:`Tournament: name, city or country (${evs.length})`,"hebevl",S.hebEv!=null&&EVENTS[S.hebEv]?hebEvLabel(EVENTS[S.hebEv]):"")}
    <datalist id="hebevl">${evs.map(e=>`<option value="${esc(hebEvLabel(e))}"></option>`).join("")}</datalist>
    <button class="btn" type="button" id="hebprev" aria-label="${ru?"Предыдущий турнир":"Previous tournament"}">←</button><button class="btn" type="button" id="hebnext" aria-label="${ru?"Следующий турнир":"Next tournament"}">→</button>
  </div>
  <div class="controls" style="align-items:center;margin:0 0 14px">
    ${inp("hebp",ru?"Имя, номер IU или номер IR":"Name, IU number or IR number","hebpl",f&&f.kind==="p"?hebPLabel(f.ref):"")}
    <datalist id="hebpl">${G.nodes.slice().sort((a,b)=>a.p.sur.localeCompare(b.p.sur)).map(n=>`<option value="${esc(hebPLabel(n.p))}"></option>`).join("")}</datalist>
    <div class="hcbox"><input id="hebc" type="search" role="combobox" aria-expanded="false" aria-controls="hebcList" autocomplete="off" placeholder="${ru?"Страна или код страны":"Association or its code"}" value="${f&&f.kind==="c"?esc(f.ref):""}"><span id="hebcCode" class="hcode">${f&&f.kind==="c"?esc(hebCodeOf(G,f.ref)):""}</span><div class="gres" id="hebcList" role="listbox" hidden></div></div>
    <select id="hebk" aria-label="${ru?"Континент":"Continent"}" style="font:inherit;font-size:14px;padding:9px 12px;border-radius:10px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink)"><option value="">${ru?"Все континенты":"All continents"}</option>${conts.map(k=>`<option value="${k}"${f&&f.kind==="k"&&f.ref===k?" selected":""}>${esc(T0.conts[k]||k)}</option>`).join("")}</select>
    <button class="btn" type="button" id="hebclr">${ru?"Сбросить всё":"Reset all"}</button>
  </div>`;
}
function wireHEB(){
  const box=$("#hebbox"); if(!box||typeof d3==="undefined") return;
  const ru=LANG==="ru", G=graphData(), S=graphState, T0=T();
  const intl=l=>hebCountry(l.source.p)!==hebCountry(l.target.p);
  const links=hebLocal()?G.links:G.links.filter(intl);
  /* hierarchy: continent → country → umpire, each level alphabetical */
  const byK=d3group(G.nodes,n=>hebCont(n.p));
  const bySur=(a,b)=>a.p.sur.localeCompare(b.p.sur)||(a.p.first||"").localeCompare(b.p.first||"");
  const data=!hebGrp()?{name:"",children:G.nodes.slice().sort(bySur).map(n=>({name:fullName(n.p),n}))}:{name:"",children:[...byK].sort((a,b)=>(T0.conts[a[0]]||"~").localeCompare(T0.conts[b[0]]||"~")).map(([k,ns])=>({name:T0.conts[k]||"—",k,children:[...d3group(ns,n=>hebCountry(n.p))].sort((a,b)=>a[0].localeCompare(b[0])).map(([c,cs])=>({name:c,code:hebCode(cs[0].p),children:cs.slice().sort((a,b)=>a.p.sur.localeCompare(b.p.sur)||(a.p.first||"").localeCompare(b.p.first||"")).map(n=>({name:fullName(n.p),n}))}))}))};
  const W0=Math.max(320,Math.min(1100,box.clientWidth)), small=W0<600, grp=hebGrp();
  /* flat view (curator 26.10.2026): every surname is shown at once, one 8px line per umpire → the label ring is as large as the umpire count needs,
     the drawing is zoomable (buttons, drag, Ctrl/⌘ + wheel, pinch); the grouped view keeps its size */
  const nLeaf=G.nodes.length, LRflat=Math.max(W0/2-172+30,nLeaf*9.2/(2*Math.PI));
  const R=grp?W0/2-(small?80:142):LRflat-30; /* grouped: a little more margin since labels carry the country code too */
  let W=grp?W0:2*(LRflat+150); /* flat: refined below, once the longest label is measured */
  const root=d3.cluster().size([2*Math.PI,R]).separation((a,b)=>a.parent===b.parent?1:a.parent.parent===b.parent.parent?3:8)(d3.hierarchy(data));
  if(!grp) root.leaves().forEach((l,i,a)=>{l.x=2*Math.PI*i/a.length;l.y=R;}); /* flat: evenly spaced, bundled through the centre */
  const leafOf=new Map(root.leaves().map(l=>[l.data.n,l]));
  const line=d3.lineRadial().curve(d3.curveBundle.beta(0.85)).radius(d=>d.y).angle(d=>d.x);
  box.style.position="relative";
  const svg=d3.select(box).html("").append("svg").attr("id","heb").attr("width","100%").attr("role","img").attr("aria-label",ru?"Кольцевая диаграмма связей судей":"Circular diagram of umpire links");
  if(!grp){ /* flat (curator 26.10.2026): the circle is sized so that even the longest enlarged label (≈9.5px, semibold) stays inside the box */
    const bw=Math.max(320,box.clientWidth||W0), tmp=svg.append("text").style("font","600 8px var(--f-body)");
    let mx=0; G.nodes.forEach(n=>{tmp.text(hebParts(n.p,true,graphNum(n)).join(" · "));mx=Math.max(mx,tmp.node().getComputedTextLength());}); tmp.remove();
    const den=bw/2-10-4-mx*9.5/8, u=den>40?(R+10)/den:(R+10)/40;
    W=Math.max(2*(R+10+mx+12),u*bw);}
  svg.attr("viewBox",[-W/2,-W/2,W,W]).classed("flat",!grp);
  const Z=svg.append("g").attr("class","hz");
  const paths=Z.append("g").selectAll("path").data(links).join("path").attr("class","l").attr("d",l=>line(leafOf.get(l.source).path(leafOf.get(l.target))));
  /* links can be hovered (curator 26.10.2026): an invisible wider copy of every line makes it catchable; while a country / continent / umpire / tournament is selected only its highlighted lines react */
  const hits=Z.append("g").attr("class","hhit").selectAll("path").data(links).join("path").attr("d",(l,i)=>paths.nodes()[i].getAttribute("d"));
  const deg=x=>x*180/Math.PI-90;
  const ring=(node,r0,r1,cls,label,title,click)=>{const ls=node.leaves(),a0=ls[0].x-0.004,a1=ls[ls.length-1].x+0.004,m=(a0+a1)/2;
    const g=Z.append("g").attr("class","hring "+cls).style("cursor","pointer").on("click",click);
    g.append("path").attr("class","arc").attr("d",d3.arc()({innerRadius:r0,outerRadius:r1,startAngle:a0,endAngle:a1})).append("title").text(title);
    if(label) g.append("text").attr("transform",`rotate(${deg(m)}) translate(${r1+4},0)${m>=Math.PI?" rotate(180)":""}`).attr("text-anchor",m<Math.PI?"start":"end").attr("dy","0.32em").text(label).append("title").text(title);
    return g;};
  const cR0=R+5,cR1=R+8,kR0=R+(small?40:70),kR1=kR0+5;
  const cRings=[],kRings=[];
  if(grp) root.children.forEach(k=>{
    k.children.forEach(c=>{const n=c.leaves().length;cRings.push([c.data.name,ring(c,cR0,cR1,"hcty",(n>=3||W>=900)?(c.data.code||c.data.name):"",`${c.data.name}: ${n}`,()=>setFocus({kind:"c",ref:c.data.name}))]);});
    kRings.push([k.data.k,ring(k,kR0,kR1,"hcont",k.data.name,`${k.data.name}: ${k.leaves().length}`,()=>setFocus({kind:"k",ref:k.data.k}))]);
  });
  const dots=Z.append("g").selectAll("circle").data(root.leaves()).join("circle").attr("class","hd").attr("r",small?1.6:2.1)
    .attr("cx",d=>d.y*Math.cos(d.x-Math.PI/2)).attr("cy",d=>d.y*Math.sin(d.x-Math.PI/2));
  dots.append("title").text(d=>hebTip(d.data.n.p,graphNum(d.data.n)));
  const tipEl=d3.select(box).append("div").attr("class","gtip hltip").style("display","none");
  function hebTip(p,num){const iu=num!==undefined?num:iuOf(p),cc=hebCode(p),sur=String(p.sur||"").toUpperCase(),f=(p.first||"").trim();
    const east=["CHN","TPE","HKG","MAC","KOR","PRK"].includes(cc), tail=[iu?String(iu).padStart(5,"0"):"",cc||hebCountry(p)].filter(Boolean);
    const line=g=>[!g?sur:east?`${sur} ${g}`:`${g} ${sur}`,...tail].join(" · ");
    /* one line only (curator 26.10.2026): a long line gets the given name cut to its first letter with a dot, "Manjunath" → "M." */
    const full=line(f); return full.length>36&&f?line(f.charAt(0).toUpperCase()+"."):full;} /* "Timur KHOJAYEV · 20724 · KAZ", East Asian order "LIN Li · 14863 · CHN" (curator 26.10.2026) */
  const lblG=Z.append("g").attr("class","hlbl");
  /* flat view: all labels always on, at their own angle; hovering a label turns it orange and highlights that umpire's links */
  const allG=Z.append("g").attr("class","hall");
  const allT=grp?null:allG.selectAll("text").data(root.leaves()).join("text")
    .attr("transform",d=>`rotate(${deg(d.x)}) translate(${R+10},0)${d.x>=Math.PI?" rotate(180)":""}`).attr("text-anchor",d=>d.x<Math.PI?"start":"end").attr("dy","0.32em")
    .text(d=>{const a=hebParts(d.data.n.p,true,graphNum(d.data.n));return (d.x>=Math.PI?a.reverse():a).join(" · ");});
  /* labels fan out (curator 26.10.2026): dots and links stay put; each label gets its own angle with a minimum gap,
     clusters of overlapping labels are centred on their dots, and a thin leader joins the dot to its label */
  const LR=R+(small?16:30), GAP0=9.8/LR, PT=(r,a)=>[r*Math.cos(a-Math.PI/2),r*Math.sin(a-Math.PI/2)];
  function spread(ls,GAP){
    const it=ls.map(d=>({d,x:d.x})).sort((a,b)=>a.x-b.x);
    let cl=it.map(o=>({items:[o],c:o.x}));
    const lo=c=>c.c-(c.items.length-1)*GAP/2, hi=c=>c.c+(c.items.length-1)*GAP/2;
    for(let moved=true,k=0;moved&&k<200;k++){moved=false;
      for(let i=1;i<cl.length;i++) if(lo(cl[i])-hi(cl[i-1])<GAP){
        const m={items:cl[i-1].items.concat(cl[i].items)}; m.c=d3.mean(m.items,o=>o.x);
        cl.splice(i-1,2,m); moved=true; break;}}
    cl.forEach(c=>c.items.forEach((o,j)=>o.a=lo(c)+j*GAP));
    return it;}
  function drawLabels(ls,cls){
    const it=spread(ls,GAP0);
    lblG.selectAll("path").data(it).join("path").attr("d",o=>{const a=PT(R+3,o.d.x),b=PT(R+(small?6:10),o.d.x),c=PT(LR-3,o.a);return `M${a}L${b}L${c}`;});
    lblG.selectAll("text").data(it).join("text").attr("transform",o=>`rotate(${deg(o.a)}) translate(${LR},0)${o.a>=Math.PI?" rotate(180)":""}`).attr("text-anchor",o=>o.a<Math.PI?"start":"end").attr("dy","0.32em").attr("class",cls||null).text(o=>{const a=hebParts(o.d.data.n.p,true,graphNum(o.d.data.n));return (o.a>=Math.PI?a.reverse():a).join(" · ");});} /* left half reads inward, so the IU goes first to stay on the outer side */
  const info=$("#hebinfo"), evs=hebEvents(G);
  const curEv=()=>S.hebEv!=null&&EVENTS[S.hebEv]&&evs.includes(EVENTS[S.hebEv])?EVENTS[S.hebEv]:null;
  const setOf=f=>!f?null:f.kind==="p"?new Set(G.nodes.filter(n=>n.p===f.ref)):new Set(G.nodes.filter(n=>f.kind==="c"?hebCountry(n.p)===f.ref:hebCont(n.p)===f.ref));
  let curK=1, lastH;
  /* flat view: the hovered umpire and the linked ones get a readable copy (≈9.5px on screen at any zoom), fanned out with leaders where they would collide;
     the small originals of those umpires are hidden meanwhile (the hovered one stays under the pointer, invisible, so the hover holds) */
  function drawBig(items){
    lblG.html(""); if(!items.length) return;
    const sc=(box.clientWidth/W)*curK, fsz=Math.max(8,9.5/sc), Rb=R+10+6/sc, gap=fsz*1.18/Rb;
    const kind=new Map(items.map(([n,c])=>[n,c]));
    const it=spread(items.map(([n])=>leafOf.get(n)),gap);
    lblG.selectAll("path").data(it).join("path").attr("d",o=>{const a=PT(R+2,o.d.x),b=PT(R+2+4/sc,o.d.x),c=PT(Rb-2/sc,o.a);return `M${a}L${b}L${c}`;}).style("stroke-width",0.6/sc);
    lblG.selectAll("text").data(it).join("text").attr("class",o=>"big "+(kind.get(o.d.data.n)||"")).style("font-size",fsz+"px")
      .attr("transform",o=>`rotate(${deg(o.a)}) translate(${Rb},0)${o.a>=Math.PI?" rotate(180)":""}`).attr("text-anchor",o=>o.a<Math.PI?"start":"end").attr("dy","0.32em")
      .text(o=>{const a=hebParts(o.d.data.n.p,true,graphNum(o.d.data.n));return (o.a>=Math.PI?a.reverse():a).join(" · ");});}
  function showTip(ev,l){const ru2=ru,e2=l.evs.slice().sort((a,b)=>b.s.localeCompare(a.s));
    tipEl.style("display",null).html(`<b>${esc(hebTip(l.source.p,graphNum(l.source)))}<br>${esc(hebTip(l.target.p,graphNum(l.target)))}</b><div style="margin-top:4px">${e2.length===1?(ru2?"Общий турнир":"Shared tournament"):(ru2?"Общие турниры":"Shared tournaments")}:</div>${e2.map(x=>`<div>${esc(evName(x))}</div>`).join("")}`);
    const [x,y]=d3.pointer(ev,box); tipEl.style("left",x+"px").style("top",y+"px");}
  function render(hover){
    lastH=hover; svg.classed("hv",!!hover&&(hover.kind==="p"||hover.kind==="l"));
    if(hover&&hover.kind==="l"){const l=hover.ref, ends=n=>n===l.source||n===l.target;svg.classed("focus",true);
      paths.classed("on",x=>x===l); paths.filter(".on").raise();
      dots.classed("on",d=>ends(d.data.n));
      if(allT){allT.classed("on",d=>ends(d.data.n)).classed("hov",false);drawBig([[l.source,"rcv"],[l.target,"rcv"]]);}
      else{lblG.html("");svg.classed("lbl",true);drawLabels([leafOf.get(l.source),leafOf.get(l.target)],"rcv");}
      return;}
    const e=curEv(), f=hover||S.hebFocus, fs=setOf(f);
    const evSet=e?new Set(G.nodes.filter(n=>n.evs.includes(e))):null;
    const act=l=>(!e||l.evs.includes(e))&&(!fs||fs.has(l.source)||fs.has(l.target));
    const any=!!(e||fs);
    svg.classed("focus",any);
    paths.classed("on",l=>any&&act(l)); paths.filter(".on").raise();
    hits.classed("dis",l=>any&&!act(l));
    const on=new Set(); if(any) paths.filter(".on").each(l=>{on.add(l.source);on.add(l.target);});
    if(fs) fs.forEach(n=>{if(!e||evSet.has(n))on.add(n);}); else if(evSet) evSet.forEach(n=>on.add(n));
    dots.classed("on",d=>on.has(d.data.n));
    cRings.forEach(([c,g])=>g.classed("sel",!!f&&f.kind==="c"&&f.ref===c)); kRings.forEach(([k,g])=>g.classed("sel",!!f&&f.kind==="k"&&f.ref===k));
    lblG.html("");
    if(allT){const hv=n=>!!hover&&hover.kind==="p"&&n.p===hover.ref;
      allT.classed("on",d=>on.has(d.data.n)).classed("hov",d=>hv(d.data.n));
      if(any&&on.size<=150) drawBig([...on].map(n=>[n,hv(n)?"hov":""]));}
    const lab=[...on], showL=grp&&any&&lab.length<=70; svg.classed("lbl",showL); if(showL) drawLabels(lab.map(n=>leafOf.get(n)));
    const nAct=any?paths.filter(".on").size():links.length;
    const parts=[];
    if(e) parts.push(`<b><a href="#e${e.i}">${esc(evName(e))}</a></b> · <span class="num">${esc(fmtRange(e.s,e.e))}</span>${evHost(e)?" · "+esc(ru?evHost(e)[1]:evHost(e)[0]):""} · ${evSet.size} ${ru?plural(evSet.size,"судья","судьи","судей"):"umpires"}`);
    if(f) parts.push(`<b>${f.kind==="p"?`<a href="${href(f.ref)}">${esc(fullName(f.ref))}</a> · ${esc(hebCountry(f.ref))}`:f.kind==="c"?esc(f.ref):esc(T0.conts[f.ref]||f.ref)}</b>${f.kind!=="p"?` · ${fs.size} ${ru?plural(fs.size,"судья","судьи","судей"):"umpires"}`:""}`);
    let html=parts.join("<br>")+(any?`<div class="muted" style="margin-top:4px">${ru?"Активных связей":"Active links"}: ${nAct}${hebLocal()?"":ru?" (только международные)":" (international only)"}</div>`:"");
    if(any&&(e||f.kind==="p")){const list=[...on].sort((a,b)=>a.p.sur.localeCompare(b.p.sur));if(list.length&&list.length<=80)html+=`<div style="margin-top:8px;font-size:13px">${list.map(n=>`<a href="${href(n.p)}">${esc(fullName(n.p))}</a>`).join(" · ")}</div>`;}
    if(info) info.innerHTML=html;
    updClr();
  }
  /* «Reset all» is disabled until something is set in the filters (curator 26.10.2026) */
  function updClr(){const x=$("#hebclr");if(!x)return;const val=id=>{const el=$(id);return !!(el&&el.value&&el.value.trim());};
    x.disabled=!(S.hebFocus||S.hebEv!=null||S.whoSel!=="ump"||S.whoAll||val("#hebev")||val("#hebp")||val("#hebc")||val("#hebk"));}
  function setFocus(f){S.hebFocus=f;const P=$("#hebp"),C=$("#hebc"),K=$("#hebk");
    if(P)P.value=f&&f.kind==="p"?hebPLabel(f.ref):""; if(C)C.value=f&&f.kind==="c"?f.ref:""; {const cc=$("#hebcCode");if(cc)cc.textContent=f&&f.kind==="c"?hebCodeOf(G,f.ref):"";} if(K)K.value=f&&f.kind==="k"?f.ref:"";render();}
  const setEv=e=>{S.hebEv=e?e.i:null;const I=$("#hebev");if(I)I.value=e?hebEvLabel(e):"";render();};
  dots.on("mouseenter",(ev,d)=>render({kind:"p",ref:d.data.n.p})).on("mouseleave",()=>render()).on("click",(ev,d)=>{goHref(href(d.data.n.p));});
  hits.on("mouseenter",(ev,l)=>{render({kind:"l",ref:l});showTip(ev,l);}).on("mousemove",(ev,l)=>showTip(ev,l)).on("mouseleave",()=>{tipEl.style("display","none");render();});
  if(allT) allT.on("mouseenter",(ev,d)=>render({kind:"p",ref:d.data.n.p})).on("mouseleave",()=>render()).on("click",(ev,d)=>{goHref(href(d.data.n.p));});
  if(!grp){ /* zoom for the large flat circle: starts fitted to the box */
    const zb=d3.zoom().scaleExtent([1,8]).translateExtent([[-W/2,-W/2],[W/2,W/2]])
      .filter(ev=>ev.type==="wheel"?(ev.ctrlKey||ev.metaKey):!ev.button)
      .on("zoom",ev=>{Z.attr("transform",ev.transform);if(ev.transform.k!==curK){curK=ev.transform.k;render(lastH);}});
    svg.call(zb).on("dblclick.zoom",null);
    const zc=d3.select(box).append("div").attr("class","zoom").style("position","absolute").style("top","8px").style("right","8px").style("background","var(--surface)");
    [["+",ru?"Приблизить":"Zoom in",()=>svg.transition().duration(250).call(zb.scaleBy,1.6)],
     ["−",ru?"Отдалить":"Zoom out",()=>svg.transition().duration(250).call(zb.scaleBy,1/1.6)],
     ["⟲",ru?"Весь круг":"Whole circle",()=>svg.transition().duration(250).call(zb.transform,d3.zoomIdentity)]]
      .forEach(([s,l,f])=>zc.append("button").attr("type","button").attr("aria-label",l).attr("title",l).text(s).on("click",f));
  }
  const I=$("#hebev"); if(I){I.oninput=()=>{const e=evs.find(x=>hebEvLabel(x)===I.value);if(e)setEv(e);else if(!I.value.trim())setEv(null);};}
  const step=d=>{const e=curEv();const idx=e?evs.indexOf(e):-1;let j=idx<0?(d>0?0:evs.length-1):idx+d;setEv(j<0||j>=evs.length?null:evs[j]);};
  const pv=$("#hebprev"),nx=$("#hebnext"); if(pv)pv.onclick=()=>step(-1); if(nx)nx.onclick=()=>step(1);
  const P=$("#hebp"); if(P)P.oninput=()=>{const q=P.value.trim();if(!q){if(S.hebFocus&&S.hebFocus.kind==="p")setFocus(null);return;}
    const n=G.nodes.find(x=>hebPLabel(x.p)===P.value)||(/^\d{3,5}$/.test(q)?(G.nodes.find(x=>iuOf(x.p)===+q)||G.nodes.find(x=>(x.p.isRef?x.p.ir:x.p.irNo)===+q)):null);if(n)setFocus({kind:"p",ref:n.p});};
  const C=$("#hebc"), CL=$("#hebcList");
  if(C&&CL){const ctys=[...new Set(G.nodes.map(x=>hebCountry(x.p)))].sort().map(c=>({c,k:hebCodeOf(G,c),n:G.nodes.filter(x=>hebCountry(x.p)===c).length}));
    let items=[],hi=-1;
    const nz=s=>s.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
    const draw=q=>{const v=nz(q.trim());items=ctys.filter(o=>!v||nz(o.c).includes(v)||nz(o.k).startsWith(v));
      hi=items.length?0:-1;
      CL.innerHTML=items.length?items.map((o,i)=>`<button type="button" role="option" data-i="${i}" class="${i===hi?"on":""}"><span>${esc(o.c)}</span><span class="m">${esc(o.k)}</span></button>`).join(""):`<div class="m" style="padding:8px 12px">${ru?"Нет совпадений":"No matches"}</div>`;
      CL.hidden=false;C.setAttribute("aria-expanded","true");};
    const close=()=>{CL.hidden=true;C.setAttribute("aria-expanded","false");const f=S.hebFocus;C.value=f&&f.kind==="c"?f.ref:"";$("#hebcCode").textContent=f&&f.kind==="c"?hebCodeOf(G,f.ref):"";updClr();};
    const pick=o=>{setFocus({kind:"c",ref:o.c});close();};
    const mark=()=>CL.querySelectorAll("button").forEach((b,i)=>{b.classList.toggle("on",i===hi);if(i===hi)b.scrollIntoView({block:"nearest"});});
    C.onfocus=()=>{C.select();draw("");};
    C.onclick=()=>{if(CL.hidden)draw("");};
    C.oninput=()=>{$("#hebcCode").textContent="";if(!C.value.trim()&&S.hebFocus&&S.hebFocus.kind==="c")setFocus(null);draw(C.value);};
    CL.onmousedown=e=>e.preventDefault();
    CL.onclick=e=>{const b=e.target.closest("[data-i]");if(b)pick(items[+b.dataset.i]);};
    C.onkeydown=e=>{if(e.key==="ArrowDown"){e.preventDefault();if(CL.hidden)draw(C.value);hi=Math.min(items.length-1,hi+1);mark();}
      else if(e.key==="ArrowUp"){e.preventDefault();hi=Math.max(0,hi-1);mark();}
      else if(e.key==="Enter"){e.preventDefault();if(items[hi])pick(items[hi]);}
      else if(e.key==="Escape"){close();C.blur();}};
    C.onblur=()=>setTimeout(close,0);}
  const K=$("#hebk"); if(K)K.onchange=()=>setFocus(K.value?{kind:"k",ref:K.value}:null);
  const A=$("#hebAll"); if(A)A.onchange=()=>{S.hebAll=A.checked;route(true);};
  const Gp=$("#hebGroup"); if(Gp)Gp.onchange=()=>{S.hebGroup=Gp.checked;route(true);};
  const X=$("#hebclr"); if(X)X.onclick=()=>{S.hebEv=null;if(I)I.value="";if(S.whoSel!=="ump"||S.whoAll){S.whoSel="ump";S.whoAll=false;S.hebFocus=null;route(true);return;}setFocus(null);}; /* Reset all also returns to Umpires */
  [I,P,C,K].forEach(el=>{if(el)el.addEventListener("input",updClr);});
  updClr();
  /* grouped view (curator 26.10.2026): a click on empty space, inside or outside the diagram, drops any pinned selection (umpire, country, continent, tournament) */
  if(window._hebDocClick) document.removeEventListener("click",window._hebDocClick);
  window._hebDocClick=ev=>{if(!hebGrp()||S.view!=="circle"||!document.body.contains(box))return;
    if(ev.target.closest("input,select,button,a,label,textarea,.controls,.hring,.hd,.hhit,.hltip,#hebinfo,.bar,.modal,.scrim"))return;
    if(S.hebFocus||S.hebEv!=null){S.hebEv=null;if(I)I.value="";setFocus(null);}};
  document.addEventListener("click",window._hebDocClick);
  if(S.hebFocus&&S.hebFocus.kind==="p"&&!G.nodes.some(n=>n.p===S.hebFocus.ref))S.hebFocus=null;
  render();
}

function d3group(arr,f){const m=new Map();arr.forEach(x=>{const k=f(x);if(!m.has(k))m.set(k,[]);m.get(k).push(x);});return m;}
let GRAPH=null;
function wireGraph(){
  /* tear down the previous instance completely: its listeners, zoom, observer and frame loop would otherwise keep drawing an old state onto the same canvas */
  if(GRAPH){GRAPH.sim.stop();GRAPH.ac.abort();GRAPH.ro.disconnect();cancelAnimationFrame(GRAPH.raf());GRAPH.sel.interrupt().on(".zoom",null);GRAPH=null;}
  const gy=$("#gyear"); if(gy) gy.onchange=()=>{graphState.year=gy.value;graphState.sel=null;graphState.hebEv=null;if(graphState.hebFocus&&graphState.hebFocus.kind==="p")graphState.hebFocus=null;route(true);};
  {const GS=graphState, A=$("#gwA");
    const apply=()=>{GS.sel=null;if(GS.hebFocus&&GS.hebFocus.kind==="p")GS.hebFocus=null;if(hebRefOnly())GS.hebAll=false;route(true);}; /* «Enable local links» is unticked when it disappears (curator 27.10.2026) */
    document.querySelectorAll('input[name="gwho"]').forEach(r=>r.onchange=()=>{if(r.checked){GS.whoSel=r.value;apply();}});
    if(A)A.onchange=()=>{GS.whoAll=A.checked;apply();};}
  document.querySelectorAll("[data-gv]").forEach(b=>b.onclick=()=>{if(graphState.view===b.dataset.gv)return;graphState.view=b.dataset.gv;route(true);});
  if(graphState.view==="circle"){wireHEB();return;}
  const cv=$("#gcv"); if(!cv||typeof d3==="undefined") return;
  const ac=new AbortController(), sig={signal:ac.signal};
  let raf=0; const req=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw();});};
  const t=T(), S=graphState, tip=$("#gtip");
  const full=graphData();
  const links=full.links.filter(l=>l.evs.length>=S.min);
  const nodes=S.min>1?[...new Set(links.flatMap(l=>[l.source,l.target]))]:full.nodes;
  const nb=new Map(nodes.map(n=>[n,new Map()]));links.forEach(l=>{nb.get(l.source).set(l.target,l);nb.get(l.target).set(l.source,l);});
  /* all colleagues, whatever the filter — counts always show the full picture */
  const allN=new Map(full.nodes.map(n=>[n,0]));full.links.forEach(l=>{allN.set(l.source,allN.get(l.source)+1);allN.set(l.target,allN.get(l.target)+1);});
  const colTxt=n=>t.gr_col_n(allN.get(n),grWho())+(S.min>1?` · ${t.gr_strong(nb.get(n).size)}`:"");
  const css=getComputedStyle(document.documentElement), C=k=>css.getPropertyValue(k).trim();
  const col={u:C("--brand-ink"),edge:C("--muted"),ink:C("--ink"),bg:C("--surface"),sel:C("--gb")};
  const dpr=window.devicePixelRatio||1; let W=0,H=0;
  const ctx=cv.getContext("2d");
  const size=()=>{W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;};
  size();
  const rBase=n=>2.2+Math.sqrt(nb.get(n).size)*0.45;
  const rOf=n=>rBase(n)/Math.pow(Math.max(1,tr.k),0.75); /* dots stay readable when zoomed in */
  const wPx=w=>w>=3?3.2:w===2?1.8:0.7;
  const sim=d3.forceSimulation(nodes)
    .force("link",d3.forceLink(links).distance(l=>l.evs.length>1?16:34).strength(l=>Math.min(1,0.05+0.25*(l.evs.length-1)+1/Math.min(nb.get(l.source).size,nb.get(l.target).size)*0.6)))
    .force("charge",d3.forceManyBody().strength(-22).distanceMax(240))
    .force("collide",d3.forceCollide(n=>rBase(n)+1))
    .force("x",d3.forceX(0).strength(0.04)).force("y",d3.forceY(0).strength(0.04))
    .alphaDecay(0.035);
  let tr=d3.zoomIdentity.translate(W/2,H/2).scale(0.6);
  let hover=null, focus=null; /* focus: {kind:"u",n} or {kind:"e",e,set} */
  const restore=()=>{if(!S.sel)return null;if(S.sel.kind==="u"){const n=nodes.find(x=>x.p===S.sel.ref);return n?{kind:"u",n}:null;}return evFocus(S.sel.ref);};
  function evFocus(e){const set=new Set(nodes.filter(n=>n.evs.includes(e)));return set.size?{kind:"e",e,set}:null;}
  focus=restore();
  const inFocus=n=>!focus||(focus.kind==="u"?(n===focus.n||nb.get(focus.n).has(n)):focus.set.has(n));
  const edgeOn=l=>!focus||(focus.kind==="u"?(l.source===focus.n||l.target===focus.n):(l.evs.includes(focus.e)&&focus.set.has(l.source)&&focus.set.has(l.target)));
  function draw(){
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
    ctx.translate(tr.x,tr.y);ctx.scale(tr.k,tr.k);
    // edges, grouped by width
    [1,2,3].forEach(w=>{
      ctx.lineWidth=wPx(w)/tr.k;ctx.strokeStyle=col.edge;
      ctx.globalAlpha=focus?0.06:(w===1?0.18:w===2?0.55:0.85);ctx.beginPath();
      links.forEach(l=>{const lw=Math.min(3,l.evs.length);if(lw!==w||(focus&&edgeOn(l)))return;ctx.moveTo(l.source.x,l.source.y);ctx.lineTo(l.target.x,l.target.y);});ctx.stroke();
      if(focus){ctx.globalAlpha=0.9;ctx.strokeStyle=col.ink;ctx.beginPath();links.forEach(l=>{if(Math.min(3,l.evs.length)!==w||!edgeOn(l))return;ctx.moveTo(l.source.x,l.source.y);ctx.lineTo(l.target.x,l.target.y);});ctx.stroke();}
    });
    nodes.forEach(n=>{const on=inFocus(n);ctx.globalAlpha=on?1:0.15;ctx.beginPath();ctx.arc(n.x,n.y,rOf(n),0,7);if(n.iu){ctx.fillStyle=col.u;ctx.fill();ctx.lineWidth=0.7/tr.k;ctx.strokeStyle=col.bg;ctx.stroke();}else{ctx.fillStyle=col.bg;ctx.fill();ctx.lineWidth=1.4/tr.k;ctx.strokeStyle=col.u;ctx.stroke();} /* hairline in the field colour (curator 14.11.2026) */
      if((focus&&focus.kind==="u"&&n===focus.n)||n===hover){ctx.globalAlpha=1;ctx.lineWidth=2/tr.k;ctx.strokeStyle=col.sel;ctx.beginPath();ctx.arc(n.x,n.y,rOf(n)+2.5/tr.k,0,7);ctx.stroke();}});
    ctx.globalAlpha=1;ctx.textBaseline="middle";
    const lab=(n,txt,bold)=>{ctx.font=`${bold?700:600} ${(bold?13:11)/tr.k}px ${C("--f-body")}`;const x=n.x+rOf(n)+3/tr.k;ctx.lineWidth=3/tr.k;ctx.strokeStyle=col.bg;ctx.strokeText(txt,x,n.y);ctx.fillStyle=col.ink;ctx.fillText(txt,x,n.y);};
    const nm=n=>n.iu?`${iu5(n.iu)} ${n.p.sur}`:n.p.sur;
    if(focus){const list=focus.kind==="u"?[...nb.get(focus.n).keys()]:[...focus.set];if(list.length<=60||tr.k>=1.6)list.forEach(n=>lab(n,nm(n)));if(focus.kind==="u")lab(focus.n,nm(focus.n),true);}
    else if(tr.k>=2.4){nodes.forEach(n=>lab(n,nm(n)));}
  }
  let userMoved=false, fitted=false;
  const sel=d3.select(cv);
  const zoom=d3.zoom().scaleExtent([0.15,8]).filter(ev=>(!ev.ctrlKey||ev.type==="wheel")&&!ev.button&&(ev.type==="wheel"||!pick(ev).n)).on("zoom",ev=>{tr=ev.transform;if(ev.sourceEvent)userMoved=true;tip.hidden=true;req();}).on("start",()=>cv.classList.add("drag")).on("end",()=>cv.classList.remove("drag"));
  sel.call(zoom).call(zoom.transform,tr);
  const fitTo=(arr,dur)=>{if(!arr.length)return;const xs=arr.map(n=>n.x),ys=arr.map(n=>n.y);const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
    const k=Math.min(3.2,0.86*Math.min(W/((x1-x0)||60),H/((y1-y0)||60)));const T0=d3.zoomIdentity.translate(W/2-k*(x0+x1)/2,H/2-k*(y0+y1)/2).scale(k);
    dur?sel.transition().duration(dur).call(zoom.transform,T0):sel.call(zoom.transform,T0);};
  const focusNodes=()=>!focus?nodes:focus.kind==="u"?[focus.n,...nb.get(focus.n).keys()]:[...focus.set];
  const live=liveDrift(nodes,draw,()=>!ac.signal.aborted&&cv.isConnected,4); sim.on("end",()=>live.start());
  sim.on("tick",()=>{req();if(!fitted&&!userMoved&&sim.alpha()<0.08){fitted=true;fitTo(focusNodes(),600);}});
  const pick=ev=>{const [mx,my]=d3.pointer(ev,cv);const x=(mx-tr.x)/tr.k,y=(my-tr.y)/tr.k;let best=null,bd=Infinity;nodes.forEach(n=>{const d=Math.hypot(n.x-x,n.y-y);if(d<rOf(n)+6/tr.k&&d<bd){bd=d;best=n;}});return {n:best,mx,my};};
  const tipHtml=n=>{let s=`<b>${esc(netName(n))}</b><br>${t.gr_u_n(n.evs.length)} · ${colTxt(n)}`;
    if(focus&&focus.kind==="u"&&n!==focus.n&&nb.get(focus.n).has(n)){const l=nb.get(focus.n).get(n);s+=`<br>${t.gr_shared(l.evs.length)}: ${l.evs.map(e=>esc(evName(e))).join("; ")}`;}return s;};
  cv.addEventListener("pointermove",ev=>{const {n,mx,my}=pick(ev);if(n!==hover){hover=n;req();}
    if(n){tip.innerHTML=tipHtml(n);tip.hidden=false;tip.style.left=Math.min(Math.max(mx,140),W-140)+"px";tip.style.top=my+"px";}else tip.hidden=true;},sig);
  cv.addEventListener("pointerleave",()=>{hover=null;tip.hidden=true;req();},sig);
  /* drag a dot: it follows the pointer and the simulation wakes up, so neighbours are pushed away and links pull (curator 13.11.2026) */
  let drag=null,dragMoved=false;
  cv.addEventListener("pointerdown",ev=>{if(ev.button)return;const {n}=pick(ev);if(!n)return;drag=n;dragMoved=false;try{cv.setPointerCapture(ev.pointerId);}catch(_){}n.fx=n.x;n.fy=n.y;live.stop();sim.alphaTarget(0.3).restart();},sig);
  cv.addEventListener("pointermove",ev=>{if(!drag)return;const [mx,my]=d3.pointer(ev,cv);drag.fx=(mx-tr.x)/tr.k;drag.fy=(my-tr.y)/tr.k;dragMoved=true;userMoved=true;tip.hidden=true;},sig);
  const endDrag=()=>{if(!drag)return;drag.fx=null;drag.fy=null;drag=null;sim.alphaTarget(0);};
  cv.addEventListener("pointerup",endDrag,sig);cv.addEventListener("pointercancel",endDrag,sig);
  const setFocus=f=>{focus=f;S.sel=!f?null:f.kind==="u"?{kind:"u",ref:f.n.p}:{kind:"e",ref:f.e};const ge=$("#gev");if(ge)ge.value=f&&f.kind==="e"?hebEvLabel(f.e):"";side();req();};
  cv.addEventListener("click",ev=>{if(dragMoved){dragMoved=false;return;}const {n}=pick(ev);setFocus(n&&!(focus&&focus.kind==="u"&&focus.n===n)?{kind:"u",n}:null);},sig);
  function side(){
    const box=$("#gside");if(!box)return;
    if(!focus){box.innerHTML=`<p class="muted" style="margin:0">${t.gr_pick}</p>`;return;}
    if(focus.kind==="u"){const n=focus.n;const list=[...nb.get(n).entries()].sort((a,b)=>b[1].evs.length-a[1].evs.length||a[0].p.sur.localeCompare(b[0].p.sur));
      box.innerHTML=`<h3 style="margin:0">${esc(netName(n))}</h3>
      <p class="muted" style="font-size:13px;margin:4px 0 0">${t.gr_u_n(n.evs.length)} · ${colTxt(n)} · <a href="${href(n.p)}">${t.gr_open}</a></p>
      <p style="font-size:13px;margin:8px 0 0">${n.evs.slice().sort((a,b)=>b.s.localeCompare(a.s)).map(e=>`<a href="#e${e.i}">${esc(evName(e))}</a>`).join(" · ")}</p>
      ${S.min>1?`<h4 class="eyebrow" style="margin:14px 0 0">${t.gr_strong_h}</h4>`:""}<div class="gl">${list.map(([m,l])=>`<a href="#" data-gn="${m.id}"><span><span class="n">${esc(netName(m))}</span><span class="s">${l.evs.map(e=>esc(evName(e))).join(" · ")}</span></span><span class="w">${l.evs.length}</span></a>`).join("")}</div>`;}
    else{const list=[...focus.set].sort((a,b)=>a.p.sur.localeCompare(b.p.sur));
      box.innerHTML=`<h3 style="margin:0">${esc(evName(focus.e))}</h3><p class="muted" style="font-size:13px;margin:4px 0 0">${fmtRange(focus.e.s,focus.e.e)} · ${t.gr_ev_n(list.length)} · <a href="#e${focus.e.i}">${t.gr_open}</a></p>
      <div class="gl">${list.map(m=>`<a href="#" data-gn="${m.id}"><span class="n">${esc(netName(m))}</span></a>`).join("")}</div>`;}
    box.querySelectorAll("[data-gn]").forEach(a=>a.onclick=e=>{e.preventDefault();const m=nodes.find(x=>x.id===a.dataset.gn);setFocus({kind:"u",n:m});fitTo(focusNodes(),500);});
  }
  // search (curator 27.10.2026): name, IU or IR — people only; tournaments have their own field below
  const q=$("#gq"),res=$("#gres");let hits=[],hi=-1;
  const norm=s=>s.normalize("NFKD").replace(/[̀-ͯ]/g,"").toLowerCase();
  const evAll=[...new Set(nodes.flatMap(n=>n.evs))];
  const go=h=>{res.hidden=true;q.value="";setFocus({kind:"u",n:h.n});fitTo(focusNodes(),500);};
  const numS=n=>[n.iu,graphNum(n),n.p.isRef?n.p.ir:n.p.irNo].filter(Boolean).map(x=>iu5(x)).join(" ");
  q.oninput=()=>{const v=norm(q.value.trim());hi=-1;if(!v){res.hidden=true;return;}
    hits=nodes.filter(n=>numS(n).includes(v)||nameHas(fullName(n.p),q.value.trim())||nameHas(n.p.sur+" "+n.p.first,q.value.trim())).slice(0,10).map(n=>({n}));
    res.hidden=false;res.innerHTML=hits.length?hits.map((h,i)=>`<button type="button" data-i="${i}"><span>${esc(netName(h.n))}</span></button>`).join(""):`<div class="muted" style="padding:10px 12px;font-size:14px">${t.gr_none}</div>`;
    res.querySelectorAll("button").forEach(b=>b.onclick=()=>go(hits[+b.dataset.i]));};
  q.onkeydown=e=>{const bs=[...res.querySelectorAll("button")];if(e.key==="Escape"){res.hidden=true;return;}if(!bs.length)return;
    if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();hi=(hi+(e.key==="ArrowDown"?1:-1)+bs.length)%bs.length;bs.forEach((b,i)=>b.classList.toggle("on",i===hi));}
    else if(e.key==="Enter"){e.preventDefault();go(hits[Math.max(hi,0)]);}};
  const m2=$("#gmin2"); if(m2) m2.onchange=()=>{S.min=m2.checked?2:1;wireGraph();};
  {const ge=$("#gev"), evS=hebEvents(full).filter(e=>evAll.includes(e));
    const setE=e=>{if(!e){if(focus&&focus.kind==="e")setFocus(null);return;}const f=evFocus(e);if(f){setFocus(f);fitTo(focusNodes(),500);}};
    if(ge) ge.oninput=()=>{const e=evS.find(x=>hebEvLabel(x)===ge.value);if(e)setE(e);else if(!ge.value.trim())setE(null);};
    const step=d=>{const cur=focus&&focus.kind==="e"?focus.e:null;const i=cur?evS.indexOf(cur):-1;const j=i<0?(d>0?0:evS.length-1):i+d;setE(j<0||j>=evS.length?null:evS[j]);};
    const pv=$("#gevprev"),nx=$("#gevnext"); if(pv)pv.onclick=()=>step(-1); if(nx)nx.onclick=()=>step(1);}
  $("#greset").onclick=()=>{if(graphState.whoSel!=="ump"||graphState.whoAll){graphState.whoSel="ump";graphState.whoAll=false;graphState.sel=null;route(true);return;}setFocus(null);fitTo(nodes,400);}; /* Reset all also returns to Umpires (curator 27.10.2026) */
  const ro=new ResizeObserver(()=>{if(!document.body.contains(cv)){ro.disconnect();return;}const w=cv.clientWidth,h=cv.clientHeight;if(w===W&&h===H)return;size();req();});ro.observe(cv);
  side();
  GRAPH={sim,ac,ro,sel,raf:()=>raf};
}

/* ---------- Curator inbox (editors only) ---------- */
const inboxState={show:"pending"};
let INBOX=[]; let inboxSub=null;
function viewInbox(){
  const t=T();
  if(!CAP.ready) return `<h1>${t.st_inbox}</h1><p class="muted">${t.st_loading}</p>`;
  if(!CAP.admin||!CAP.db) return `<h1>${t.st_inbox}</h1><div class="empty" style="margin-top:16px">${t.st_noadmin}</div>`;
  const list=INBOX.filter(x=>inboxState.show==="all"||x.status===inboxState.show).sort((a,b)=>b.at-a.at);
  const cnt=k=>INBOX.filter(x=>x.status===k).length;
  return `<h1>${t.st_inbox}</h1><p class="muted" style="margin:8px 0 0">${t.st_inbox_sub}</p>
  <div class="controls" style="margin-top:16px"><div class="chips">${["pending","accepted","rejected","all"].map(k=>`<button type="button" data-ibx="${k}" aria-pressed="${inboxState.show===k}"${k!==inboxState.show&&(k==="all"?!INBOX.length:!cnt(k))?" disabled":""}>${t["st_"+k+"_p"]}${k==="all"?"":` · ${cnt(k)}`}</button>`).join("")}</div>
  <button class="btn" type="button" id="ibxRefresh">${t.st_refresh}</button></div>
  <div class="stack" style="margin-top:16px">${list.length?list.map(x=>{const e=EVENTS.find(v=>v.name===x.ev);const ok=!!e;
    const delU=x.kind==="del"&&x.scope==="umpire";
    const isP=x.kind==="claim"||x.kind==="add"||delU;
    const po=x.iu?BYIU.get(+x.iu):null;
    const fu=delU&&x.id?findOfficial(x.id):null, pu=fu&&!fu.amb?fu.p:null;
    return `<div class="card ibx"><div class="ibh"><span class="badge bx">${x.kind==="claim"?t.claim:x.kind==="add"?t.add_umpire:x.kind==="del"?t.ibx_del:x.kind==="loc"?(x.cc?t.c_up_title:t.loc_upload):t.loc_was}</span>${x.needsCheck?`<span class="badge bx ibx-chk">${t.ibx_idchk}</span>`:""}${x.self?`<span class="badge bx">${t.ibx_self}</span>`:""}<span class="stt s-${x.status}">${t["st_"+x.status]}</span><span class="muted" style="font-size:12px;margin-left:auto">${new Date(x.at).toLocaleString(LANG==="ru"?"ru-RU":"en-GB")}</span></div>
    <h3 style="margin:10px 0 0">${delU?(pu?`<a href="${href(pu)}">${esc(fullName(pu))}</a> <span class="code">${esc(x.id)}</span>`:esc(x.who||x.id||"—")):isP?(po?`<a href="#u${po.iu}">${esc(fullName(po))}</a> <span class="code">IU ${String(po.iu).padStart(5,"0")}</span>`:esc(x.who||"—")):x.cc&&CBYCODE.get(x.cc)?`<a href="#${CBYCODE.get(x.cc).slug}">${esc(x.ev)}</a> <span class="code">${x.cc}</span>`:ok?`<a href="#e${e.i}">${esc(evName(e))}</a>`:esc(x.ev)}</h3>
    <dl class="kv" style="margin-top:8px">
      <dt>${t.st_from}</dt><dd data-prof="${esc(x.by)}">${t.st_someone}</dd>
      ${x.kind==="claim"?`<dt>${t.your_profile}</dt><dd>${esc(x.who||"")}</dd>`
      :x.kind==="add"?`<dt>${t.name_l}</dt><dd>${esc(x.who||"")}</dd><dt>${t.assoc}</dt><dd>${esc(x.cname||x.ccode||"")}</dd><dt>${t.cat_l}</dt><dd>${esc(x.cat||"")}</dd>`
      :x.kind==="del"?`<dt>${t.st_who}</dt><dd>${esc([x.id,x.who].filter(Boolean).join(" — ")||"—")}</dd>`
      :x.kind==="was"?`<dt>${t.st_who}</dt><dd>${esc(x.who)}</dd><dt>${t.loc_role}</dt><dd>${esc(roleName(x.role))}</dd><dt>${t.st_dates}</dt><dd>${x.ds&&x.de?fmtRange(x.ds,x.de):"—"}</dd>`
      :`<dt>${t.loc_kind}</dt><dd>${esc(x.docType||"")}</dd><dt>${t.loc_file}</dt><dd>${(x.files||[]).map(f=>`<a href="${esc(f.url||"/_blob/"+f.id)}" target="_blank" rel="noopener">${esc(f.name)}</a>`).join("<br>")||"—"}</dd>`}
      ${x.note?`<dt>${t.loc_comment}</dt><dd>${esc(x.note)}</dd>`:""}
      ${x.email?`<dt>${t.email}</dt><dd>${esc(x.email)}</dd>`:""}
    </dl>
    ${ibxEditor(x)}
    ${x.status==="pending"?`<div class="row" style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">${ibxMode(x)?"":`<button class="btn primary" type="button" data-acc="${x.path}">${x.kind==="was"?t.st_accept_was:t.st_accept_loc}</button>`}<button class="btn" type="button" data-rej="${x.path}">${t.st_reject}</button></div>`:
      !x.applied?`<div style="margin-top:12px"><button class="btn" type="button" data-reopen="${x.path}">${t.st_reopen}</button></div>`:""}
  </div>`;}).join(""):`<div class="empty">${t.st_empty}</div>`}</div>`;
}
/* ---------- Внесение одобренных заявок (решение владельца 12.12.2026) ----------
   У каждой ожидающей заявки модератор видит строки «что внести»: они собираются из полей заявки,
   а из файла — разбором ИИ (Edge Function parse-upload). Модератор сверяет строки и одобряет;
   public.apply_submission() вносит их в core и сразу публикует справочник. «Отменить внесение» —
   public.revert_submission(). Человек в строке — позиция справочника сайта (o:/x:/ir:), номер IU/IR
   или фамилия, имя и код ассоциации (тогда человек будет заведён новым). */
const IBX_ED=new Map();
const ibxRef=p=>!p?"":p.isRef?"ir:"+p.k:p.x?"x:"+p.k:"o:"+p.k;
const ibxNum=p=>!p?"":p.isRef?(p.ir?"IR "+String(p.ir).padStart(5,"0"):""):(p.iu||p.iuX?String(p.iu||p.iuX).padStart(5,"0"):"");
const ibxCode=p=>(p&&((p.c&&p.c.code)||p.code))||"";
const ibxFold=s=>String(s||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/ł/g,"l").replace(/Ł/g,"L").toUpperCase().replace(/[^A-Z]+/g," ").trim();
function ibxCC(a){a=String(a||"").trim();if(!a)return "";
  const u=a.toUpperCase();if(/^[A-Z]{3}$/.test(u))return u;
  const c=CBYNAME.get(a)||COUNTRIES.find(c=>ibxFold(c.name)===ibxFold(a));return c?c.code:"";}
function ibxSplit(n){const w=String(n||"").trim().split(/\s+/).filter(Boolean);if(!w.length)return {fam:"",first:""};
  const up=w.filter(s=>s.length>1&&s===s.toUpperCase()&&/\p{L}/u.test(s));
  if(up.length&&up.length<w.length)return {fam:up.join(" "),first:w.filter(s=>!up.includes(s)).join(" ")};
  return {fam:w[w.length-1].toUpperCase(),first:w.slice(0,-1).join(" ")};}
/* Поиск по имени: точное совпадение фамилии и имени (без диакритики) → человек; совпала только
   фамилия и ассоциация → «похож» (модератор решает сам). */
function ibxByName(fam,first,cc){
  const F=ibxFold(fam),G=ibxFold(first);if(!F)return {};
  const all=OFF.concat(EXTRA,REFS.filter(r=>!r.o));
  const same=all.filter(p=>ibxFold(p.sur)===F&&(!cc||!ibxCode(p)||ibxCode(p)===cc));
  const exact=same.filter(p=>ibxFold(p.first)===G);
  if(exact.length===1)return {p:exact[0]};
  return {like:(exact.length?exact:same).slice(0,3)};}
const ibxFromP=(p,o)=>Object.assign({on:true,ref:ibxRef(p),id:ibxNum(p),fam:p.sur,first:p.first||"",cc:ibxCode(p)},o);
function ibxResolve(r){
  delete r.like;
  const id=String(r.id||"").trim();
  if(id){const f=findOfficial(id);
    if(f&&!f.amb){Object.assign(r,{ref:ibxRef(f.p),fam:f.p.sur,first:f.p.first||"",cc:ibxCode(f.p)||r.cc});return r;}
    r.ref="";return r;}
  r.ref="";const m=ibxByName(r.fam,r.first,r.cc);
  if(m.p)Object.assign(r,{ref:ibxRef(m.p),id:ibxNum(m.p),cc:ibxCode(m.p)||r.cc});else if(m.like&&m.like.length)r.like=m.like.map(ibxRef);
  return r;}
const ibxMode=x=>x.kind==="claim"||(x.kind==="del"&&x.scope==="umpire")?"":x.ei!=null&&EVENTS[x.ei]?"ev":(x.kind==="add"||(x.kind==="loc"&&x.cc))?"person":"";
const ibxRole=r=>!r||r==="umpire"?"Umpire":r;
function ibxInit(x){
  const mode=ibxMode(x),rows=[];
  if(mode==="ev"){const e=EVENTS[x.ei];
    if(x.kind==="del"){const k=String(x.whoKey||""),i=+k.slice(1),it=k[0]==="u"?e.ump[i]:k[0]==="r"?e.ref[i]:null;
      if(it&&it.p)rows.push(ibxFromP(it.p,{act:"remove",role:k[0]==="u"?"Umpire":it.role}));}
    else if(x.kind==="was"){const f=findOfficial(x.who||"");
      const base=f&&!f.amb?ibxFromP(f.p,{}):ibxResolve(Object.assign({on:true,id:""},ibxSplit(x.who)));
      rows.push(Object.assign(base,{act:"add",role:ibxRole(x.role),ds:x.ds||"",de:x.de||""}));}
    else (x.rows||[]).forEach(r=>{const f=findOfficial(r.id||"");
      rows.push(f&&!f.amb?ibxFromP(f.p,{act:"add",role:ibxRole(r.r)}):ibxResolve(Object.assign({on:true,act:"add",id:r.id||"",cc:ibxCC(r.a),role:ibxRole(r.r)},ibxSplit(r.n))));});}
  else if(mode==="person")(x.rows||[]).forEach(r=>{const f=findOfficial(r.id||"");
    rows.push(f&&!f.amb?ibxFromP(f.p,{act:"person",lvl:r.lvl||""}):Object.assign({on:true,act:"person",id:r.id||"",ref:"",cc:r.cc||"",lvl:r.lvl||""},ibxSplit(r.n)));});
  return {rows,msg:"",busy:false,comment:""};}
const ibxEd=x=>{if(!IBX_ED.has(x.id))IBX_ED.set(x.id,ibxInit(x));return IBX_ED.get(x.id);};
const ibxPerson=ref=>{const m=/^(o|x|ir):(\d+)$/.exec(ref||"");if(!m)return null;return m[1]==="o"?OFF[+m[2]]:m[1]==="x"?EXTRA[+m[2]]:REFS[+m[2]];};
function ibxRowHtml(x,mode,r,i){
  const t=T(),a=`data-ibe="${esc(x.id)}" data-ri="${i}"`,p=ibxPerson(r.ref);
  const inp=(f,w,ph)=>`<input ${a} data-f="${f}" value="${esc(r[f]||"")}" placeholder="${esc(ph||"")}" style="width:${w}">`;
  const roles=["Umpire",...ROLES.map(z=>z[0])];
  const hint=p?`<a href="${href(p)}" target="_blank" rel="noopener">${t.ibx_onsite}</a>`
    :r.like&&r.like.length?`${t.ibx_like} ${r.like.map(ref=>{const q=ibxPerson(ref);return q?`<button type="button" class="linkbtn" ${a} data-take="${ref}">${esc(fullName(q))}${ibxNum(q)?" · "+ibxNum(q):""}</button>`:"";}).join(", ")}`
    :r.act==="remove"?`<span class="ibx-bad">${t.ibx_notfound}</span>`:`<span class="ibx-new">${t.ibx_new}</span>`;
  return `<tr class="${r.on?"":"off"}"><td><input type="checkbox" ${a} data-f="on"${r.on?" checked":""} aria-label="${t.ibx_h[0]}"></td>
    ${mode==="ev"?`<td><select ${a} data-f="act"><option value="add"${r.act==="add"?" selected":""}>${t.ibx_add}</option><option value="remove"${r.act==="remove"?" selected":""}>${t.ibx_remove}</option></select></td>`:""}
    <td>${inp("id","82px","IU / IR")}</td><td>${inp("fam","130px")}</td><td>${inp("first","120px")}</td><td>${inp("cc","48px","KAZ")}</td>
    ${mode==="ev"?`<td><select ${a} data-f="role">${roles.map(z=>`<option${z===r.role?" selected":""}>${esc(z)}</option>`).join("")}</select></td>
      <td><input type="date" ${a} data-f="ds" value="${esc(r.ds||"")}"></td><td><input type="date" ${a} data-f="de" value="${esc(r.de||"")}"></td>`
      :`<td><select ${a} data-f="lvl">${["","NU","IU"].map(z=>`<option value="${z}"${z===(r.lvl||"")?" selected":""}>${z||"—"}</option>`).join("")}</select></td>`}
    <td class="ibx-hint">${hint}${r.pos!=null?` <span class="muted">#${r.pos}</span>`:""}${r.remark?` <span class="muted">${esc(r.remark)}</span>`:""}</td>
    <td><button type="button" class="linkbtn" ${a} data-del="1" aria-label="${t.ibx_delrow}">×</button></td></tr>`;}
function ibxEditor(x){
  const t=T(),mode=ibxMode(x);if(!mode)return "";
  const ap=x.applied;
  if(ap)return `<div class="ibx-ed"><h4>${t.ibx_applied} · ${new Date(ap.at).toLocaleString(LANG==="ru"?"ru-RU":"en-GB")}</h4>
    <ul class="ibx-res">${(ap.result||[]).map(r=>`<li>${esc(r.name||r.ref||"")} — ${r.act==="remove"?t.ibx_r_removed:r.skipped?t.ibx_r_skipped:r.created?t.ibx_r_created:t.ibx_r_added}${r.role&&r.role!=="Umpire"?" ("+esc(r.role)+")":""}${r.badge?" · "+esc(r.badge):""}</li>`).join("")}</ul>
    ${x.status==="accepted"?`<button class="btn" type="button" data-revert="${esc(x.id)}">${t.ibx_revert}</button>`:""}${IBX_ED.get(x.id)&&IBX_ED.get(x.id).msg?`<p class="muted">${IBX_ED.get(x.id).msg}</p>`:""}</div>`;
  if(x.status!=="pending")return "";
  const ed=ibxEd(x),hasF=(x.files||[]).length>0;
  return `<div class="ibx-ed"><h4>${t.ibx_rows}</h4><p class="muted" style="margin:2px 0 8px;font-size:13px">${t.ibx_rows_sub}</p>
    ${ed.comment?`<p class="muted" style="font-size:13px">${esc(ed.comment)}</p>`:""}
    ${ed.rows.length?`<div class="tblwrap"><table class="ibx-tbl"><thead><tr>${(mode==="ev"?t.ibx_h:t.ibx_hp).map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${ed.rows.map((r,i)=>ibxRowHtml(x,mode,r,i)).join("")}</tbody></table></div>`:`<p class="muted">${hasF?t.ibx_need_parse:t.ibx_norows}</p>`}
    <div class="row" style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
      <button class="btn" type="button" data-addrow="${esc(x.id)}">${t.ibx_addrow}</button>
      ${hasF?`<button class="btn" type="button" data-parse="${esc(x.id)}"${ed.busy?" disabled":""}>${ed.busy==="parse"?t.ibx_parsing:t.ibx_parse}</button>`:""}
      <button class="btn primary" type="button" data-apply="${esc(x.id)}"${ed.busy||!ed.rows.some(r=>r.on)?" disabled":""}>${ed.busy==="apply"?t.st_saving:t.ibx_apply(ed.rows.filter(r=>r.on).length)}</button>
    </div>${ed.msg?`<p class="ibx-msg">${ed.msg}</p>`:""}</div>`;}
const ibxPayload=(x,ed)=>ed.rows.filter(r=>r.on).map(r=>{const o={act:r.act||"add"};
  if(r.ref)o.ref=r.ref;else{const id=String(r.id||"").trim();if(/^ir\b/i.test(id))o.ir=id.replace(/\D/g,"");else if(id)o.iu=id.replace(/\D/g,"");}
  o.fam=(r.fam||"").trim();o.first=(r.first||"").trim();o.cc=(r.cc||"").trim().toUpperCase();
  if(ibxMode(x)==="ev"){o.role=r.act==="remove"?(r.role||""):r.role||"Umpire";if(r.ds)o.ds=r.ds;if(r.de)o.de=r.de;}else if(r.lvl)o.lvl=r.lvl;
  return o;});
function wireIbxEditor(){
  const t=T(),get=el=>{const x=INBOX.find(y=>y.id===el.dataset.ibe);return x?[x,ibxEd(x)]:[null,null];};
  document.querySelectorAll("[data-ibe][data-f]").forEach(el=>{
    el.addEventListener(el.type==="checkbox"||el.tagName==="SELECT"?"change":"input",()=>{const [x,ed]=get(el);if(!x)return;const r=ed.rows[+el.dataset.ri],f=el.dataset.f;
      r[f]=el.type==="checkbox"?el.checked:el.value;
      if(f==="on"){el.closest("tr").classList.toggle("off",!el.checked);const b=document.querySelector(`[data-apply="${x.id}"]`);if(b){const n=ed.rows.filter(z=>z.on).length;b.disabled=!n||!!ed.busy;b.textContent=t.ibx_apply(n);}}});
    if(["id","fam","first","cc"].includes(el.dataset.f))el.addEventListener("change",()=>{const [x,ed]=get(el);if(!x)return;const r=ed.rows[+el.dataset.ri];
      if(el.dataset.f!=="id"&&r.ref&&ibxPerson(r.ref)&&ibxFold(ibxPerson(r.ref).sur)!==ibxFold(r.fam)){r.ref="";r.id="";}
      if(el.dataset.f==="cc")r.cc=r.cc.toUpperCase();
      ibxResolve(r);route(true);});});
  document.querySelectorAll("[data-take]").forEach(b=>b.onclick=()=>{const [x,ed]=get(b);if(!x)return;const r=ed.rows[+b.dataset.ri],p=ibxPerson(b.dataset.take);
    if(p)Object.assign(r,{ref:ibxRef(p),id:ibxNum(p),fam:p.sur,first:p.first||"",cc:ibxCode(p)||r.cc});delete r.like;route(true);});
  document.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{const [x,ed]=get(b);if(!x)return;ed.rows.splice(+b.dataset.ri,1);route(true);});
  document.querySelectorAll("[data-addrow]").forEach(b=>b.onclick=()=>{const x=INBOX.find(y=>y.id===b.dataset.addrow);if(!x)return;
    ibxEd(x).rows.push({on:true,act:ibxMode(x)==="ev"?"add":"person",id:"",ref:"",fam:"",first:"",cc:"",role:"Umpire"});route(true);});
  document.querySelectorAll("[data-parse]").forEach(b=>b.onclick=async()=>{const x=INBOX.find(y=>y.id===b.dataset.parse);if(!x)return;const ed=ibxEd(x);
    ed.busy="parse";ed.msg="";route(true);
    try{const {data,error}=await SB.functions.invoke("parse-upload",{body:{id:x.id}});
      if(error){let m="";try{const j=await error.context.json();m=j.error==="no_key"?t.ibx_nokey:(j.detail||j.error||"");}catch(_){m=String(error.message||error);}throw new Error(m);}
      const mode=ibxMode(x),seen=new Set(ed.rows.map(r=>r.ref).filter(Boolean));
      (data.rows||[]).forEach(z=>{const r={on:z.include!==false,act:mode==="ev"?"add":"person",id:z.iu?String(z.iu):z.ir?"IR "+z.ir:"",ref:"",fam:z.family||"",first:z.first||"",cc:(z.assoc||"").toUpperCase(),
          role:z.role||"Umpire",ds:z.from||"",de:z.to||"",lvl:z.level==="NU"?"NU":"",pos:z.pos,remark:z.remark||""};
        ibxResolve(r);if(r.ref&&seen.has(r.ref))return;if(r.ref)seen.add(r.ref);ed.rows.push(r);});
      ed.comment=data.comment||"";ed.msg=t.ibx_parsed((data.rows||[]).length);}
    catch(e){ed.msg=t.ibx_err(esc(e.message||String(e)));}
    ed.busy=false;route(true);});
  document.querySelectorAll("[data-apply]").forEach(b=>b.onclick=async()=>{const x=INBOX.find(y=>y.id===b.dataset.apply);if(!x)return;const ed=ibxEd(x);
    const rows=ibxPayload(x,ed);if(!rows.length){ed.msg=t.ibx_none;route(true);return;}
    ed.busy="apply";ed.msg="";route(true);
    try{const {data,error}=await SB.rpc("apply_submission",{p_id:x.id,p_rows:rows});if(error)throw new Error(error.message);
      ed.msg=t.ibx_done((data.result||[]).length);IBX_ED.set(x.id,{rows:[],msg:ed.msg,busy:false,comment:""});await loadInbox();}
    catch(e){ed.msg=t.ibx_err(esc(e.message||String(e)));}
    ed.busy=false;route(true);});
  document.querySelectorAll("[data-revert]").forEach(b=>b.onclick=async()=>{if(!confirm(t.ibx_revert_q))return;b.disabled=true;
    try{const {error}=await SB.rpc("revert_submission",{p_id:b.dataset.revert});if(error)throw new Error(error.message);IBX_ED.delete(b.dataset.revert);await loadInbox();route(true);}
    catch(e){b.disabled=false;alert(t.ibx_err(e.message||String(e)));}});
}
async function loadInbox(){
  if(!CAP.db||!CAP.admin) return;
  const markers=await CAP.db.collection("inbox").get();
  const all=[];
  for(const m of markers.docs){const s=await CAP.db.collection("inbox/"+m.id+"/items").get();s.docs.forEach(d=>all.push({id:d.id,path:"inbox/"+m.id+"/items/"+d.id,...d.data()}));}
  INBOX=all;
}
async function wireInbox(){
  if(ROUTES.parse(location.pathname,location.hash)!=="inbox") return;
  if(CAP.admin&&CAP.db&&!inboxSub){inboxSub=CAP.db.collection("inbox").onSnapshot(async()=>{await loadInbox();route(true);},()=>{});}
  document.querySelectorAll("[data-ibx]").forEach(b=>b.onclick=()=>{inboxState.show=b.dataset.ibx;route(true);});
  const rf=$("#ibxRefresh");if(rf)rf.onclick=async()=>{await loadInbox();route(true);};
  const set=async(path,patch)=>{await CAP.db.doc(path).update({...patch,reviewedAt:Date.now(),reviewer:CAP.uid});await loadInbox();route(true);};
  document.querySelectorAll("[data-acc]").forEach(b=>b.onclick=async()=>{b.disabled=true;const x=INBOX.find(y=>y.path===b.dataset.acc);if(!x)return;
    try{if(x.kind==="was")await CAP.db.collection("approved").add({kind:"was",ei:x.ei,ev:x.ev,who:x.who,role:x.role,ds:x.ds,de:x.de,from:x.path,at:Date.now()});
      await set(x.path,{status:"accepted"});}catch(_){b.disabled=false;alert(T().st_fail);}});
  document.querySelectorAll("[data-rej]").forEach(b=>b.onclick=async()=>{b.disabled=true;try{await set(b.dataset.rej,{status:"rejected"});}catch(_){b.disabled=false;}});
  document.querySelectorAll("[data-reopen]").forEach(b=>b.onclick=async()=>{b.disabled=true;const x=INBOX.find(y=>y.path===b.dataset.reopen);
    try{const ap=APPROVED.filter(a=>a.from===x.path);for(const a of ap)await CAP.db.doc("approved/"+a.id).delete();await set(x.path,{status:"pending"});}catch(_){b.disabled=false;}});
  wireIbxEditor();
  const ids=[...new Set([...document.querySelectorAll("[data-prof]")].map(d=>d.dataset.prof).filter(Boolean))];
  if(ids.length&&CAP.user&&CAP.user.profiles){try{const ps=await CAP.user.profiles(ids);document.querySelectorAll("[data-prof]").forEach(d=>{const p=ps[d.dataset.prof];if(p&&p.name)d.textContent=p.name;});}catch(_){}}
}

const evState={period:"up",type:"all",q:"",year:null};
/* year selector for tournament lists (curator 12.11.2026): only years that have tournaments; default = current year */
function evYears(){return [...new Set(EV_SHOWN.map(e=>e.s.slice(0,4)))].filter(y=>y>="2026").sort();}
function defYear(){const ys=evYears(),c=TODAY.slice(0,4);return ys.includes(c)?c:(ys.filter(y=>y<=c).pop()||ys[0]);}
let PROF_YEAR=null;
const yearSel=(id,v,extra="")=>`<select id="${id}" class="ysel" aria-label="${T().year_lbl}"${extra}>${evYears().map(y=>`<option${y===v?" selected":""}>${y}</option>`).join("")}</select>`;
/* ---------- Турниры на карте (26.11.2026, заказ владельца) ----------
   Три слоя на одной карте, переключаются масштабом: пузырьки по странам → по городам →
   отдельные турниры (один турнир — одна метка; несколько в одном городе расходятся по кружку).
   Геометрия — та же map.json, что у карты на главной; пузырьки живут в <g id="tg">, который
   и двигает масштаб, поэтому радиусы и подписи делятся на k, чтобы не раздуваться. */
const TM_ISO=Object.fromEntries(Object.entries(FLAG).map(([k,v])=>[v,k]));
const tmCountry=cc=>{const code=TM_ISO[String(cc).toLowerCase()];const c=code&&CBYCODE.get(code);return c?c.name:"";};
const TM_KC=2.2, TM_KE=5;            /* порог города и порог отдельных турниров */
let tmView={k:1,tx:0,ty:0};
const tmState={year:"all"};
let tmSrc=null, tmG=null, tmNoCountry=false, tmHome={k:1,tx:0,ty:0};  /* tmSrc: () => список турниров; tmNoCountry: в профиле слой стран не нужен */
function tmYears(){const ys=[...new Set((tmSrc?tmSrc():[]).filter(evCity).map(e=>e.s.slice(0,4)))].sort();
  return ys.length>1?["all"].concat(ys):[];}
function tmEvents(){let l=(tmSrc?tmSrc():[]).filter(evCity);
  if(tmState.year&&tmState.year!=="all")l=l.filter(e=>e.s.startsWith(tmState.year));
  return l.slice().sort((a,b)=>a.s.localeCompare(b.s));}
function tmGroups(evs){
  const cities=new Map(), countries=new Map();
  evs.forEach(e=>{const c=evCity(e);
    let ci=cities.get(c.i); if(!ci){ci={c,evs:[]};cities.set(c.i,ci);} ci.evs.push(e);
    let co=countries.get(c.cc); if(!co){co={cc:c.cc,evs:[],cs:[]};countries.set(c.cc,co);} co.evs.push(e);
    if(!co.cs.includes(ci))co.cs.push(ci);});
  const cl=[...cities.values()].sort((a,b)=>b.evs.length-a.evs.length);
  const co=[...countries.values()].sort((a,b)=>b.evs.length-a.evs.length);
  co.forEach(c=>{let w=0,x=0,y=0;c.cs.forEach(ci=>{const n=ci.evs.length;w+=n;x+=ci.c.x*n;y+=ci.c.y*n;});c.x=x/w;c.y=y/w;
    c.cs.sort((a,b)=>b.evs.length-a.evs.length);});
  return {cities:cl,countries:co};
}
/* Игры на карте профиля: у Олимпиад и Паралимпиад нет строки в EVENTS, поэтому
   для карты собирается псевдо-турнир с индексом города (GEO.g) и годом вместо дат —
   даты Игр в данных не хранятся, и подсказка показывает только год. */
function tmGames(o){
  const out=new Map();
  (olyYears(o)||[]).forEach(([y,,,gm])=>{const c=gamesCity(y);if(!c)return;const k=y+"|"+gm;
    if(!out.has(k))out.set(k,{games:gm,ci:c.i,y,name:`${GAMES_N(gm,LANG==="ru")} ${y}`,s:y+"-01-01",e:y+"-12-31"});});
  return [...out.values()];
}
function tmName(e){return e.games?e.name:evName(e);}
function tmWhen(e){return e.games?String(e.y):fmtRange(e.s,e.e);}
function tmapHtml(){
  const t=T();
  if(!GEO||!GCITY.length||!tmSrc) return "";
  if(!tmEvents().length) return `<p class="muted" style="font-size:13px">${t.tmap_none}</p>`;
  if(!MAP){ ensureMap().then(()=>route(true)).catch(()=>{const el=$("#tmaploading");if(el)el.textContent=(MAP_T[LANG]||MAP_T.en).err;});
    return `<div class="map" style="min-height:220px;display:grid;place-items:center"><span class="muted" id="tmaploading">${t.st_loading}</span></div>`; }
  const ys=tmYears();
  if(!ys.length)tmState.year="all"; else if(!ys.includes(tmState.year))tmState.year=ys[0];
  return `<div class="mapbar">
      ${ys.length?`<div class="chips">${ys.map(y=>`<button type="button" data-tmy="${y}" aria-pressed="${tmState.year===y}">${y==="all"?t.all_years:y}</button>`).join("")}</div>`:""}
      <div class="zoom" style="margin-left:auto"><button type="button" data-tz="in" aria-label="${t.zoom_in}">+</button><button type="button" data-tz="out" aria-label="${t.zoom_out}">−</button><button type="button" data-tz="reset" aria-label="${t.zoom_reset}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div>
    </div>
    <div class="map tmap" id="tmap"><svg id="tsvg" viewBox="0 0 ${MAP.w} ${MAP.h}" role="img" aria-label="${t.tmap_aria}">
      <g id="tg"><g id="tland">${MAP.shapes.map(sh=>`<path d="${sh.d}" class="tct"/>`).join("")}</g><g id="tl1"></g><g id="tl2"></g><g id="tl3"></g></g>
    </svg><div class="tip" id="ttip" hidden></div></div>
    <div class="mapfoot"><span class="mapnote">${t.tmap_note}</span><span class="maphint">${t.map_hint}</span></div>`;
}
function tmYearLine(evs){const m=new Map();evs.forEach(e=>{const y=e.s.slice(0,4);m.set(y,(m.get(y)||0)+1);});
  return [...m.entries()].sort().map(([y,n])=>`${y} — ${n}`).join(" · ");}
function renderTmap(){
  if(!MAP||!$("#tg"))return;
  tmG=tmGroups(tmEvents());
  $("#tl1").innerHTML=tmNoCountry?"":tmG.countries.map((c,i)=>`<g class="tb" data-tc="${i}"><circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="6"/><text x="${c.x.toFixed(1)}" y="${c.y.toFixed(1)}">${c.evs.length>1?c.evs.length:""}</text></g>`).join("");
  $("#tl2").innerHTML=tmG.cities.map((ci,i)=>`<g class="tb" data-ty="${i}"><circle cx="${ci.c.x.toFixed(1)}" cy="${ci.c.y.toFixed(1)}" r="6"/><text x="${ci.c.x.toFixed(1)}" y="${ci.c.y.toFixed(1)}">${ci.evs.length>1?ci.evs.length:""}</text></g>`).join("");
  $("#tl3").innerHTML=tmG.cities.map((ci,i)=>ci.evs.map((e,j)=>`<circle class="tm${e.games?" tmg":""}" data-te="${e.games?"g":e.i}" data-ci="${i}" data-j="${j}" cx="${ci.c.x.toFixed(1)}" cy="${ci.c.y.toFixed(1)}" r="3"/>`).join("")).join("");
  tmSize();
}
function tmSize(){
  const k=tmView.k, lvl=tmNoCountry?(k<TM_KE?2:3):(k<TM_KC?1:(k<TM_KE?2:3));
  /* Пузырьки живут в системе viewBox 960×470, поэтому на узком экране они ужимаются вместе
     с картой и подписи становятся нечитаемыми. Поправка приводит их к размеру, который они
     имеют на десктопе 1280 px, но не больше двойного — иначе на телефоне Европа заплывёт. */
  const el=$("#tsvg"), sc=Math.min(2,Math.max(1,1280/((el&&el.clientWidth)||1280)));
  const r=n=>sc*(2.8+3.1*Math.sqrt(n))/k, fs=n=>sc*Math.min(13,7.5+2.2*Math.sqrt(n))/k;
  ["tl1","tl2","tl3"].forEach((id,i)=>{const g=$("#"+id);if(g)g.style.display=(i+1)===lvl?"":"none";});
  if(lvl===1&&tmG)tmG.countries.forEach((c,i)=>{const g=$(`#tl1 [data-tc="${i}"]`);if(!g)return;
    g.querySelector("circle").setAttribute("r",r(c.evs.length).toFixed(2));
    const tx=g.querySelector("text");tx.setAttribute("font-size",fs(c.evs.length).toFixed(2));tx.setAttribute("dy",(fs(c.evs.length)*0.35).toFixed(2));});
  if(lvl===2&&tmG)tmG.cities.forEach((ci,i)=>{const g=$(`#tl2 [data-ty="${i}"]`);if(!g)return;
    g.querySelector("circle").setAttribute("r",r(ci.evs.length).toFixed(2));
    const tx=g.querySelector("text");tx.setAttribute("font-size",fs(ci.evs.length).toFixed(2));tx.setAttribute("dy",(fs(ci.evs.length)*0.35).toFixed(2));});
  if(lvl===3&&tmG)document.querySelectorAll("#tl3 .tm").forEach(el=>{
    const ci=tmG.cities[+el.dataset.ci];if(!ci)return;const n=ci.evs.length,j=+el.dataset.j;
    const rr=sc*3.4/k, sp=n>1?sc*(5+1.6*n)/k:0, a=-Math.PI/2+j*2*Math.PI/n;
    el.setAttribute("r",rr.toFixed(2));el.setAttribute("stroke-width",(sc*1.2/k).toFixed(2));
    el.setAttribute("cx",(ci.c.x+sp*Math.cos(a)).toFixed(2));el.setAttribute("cy",(ci.c.y+sp*Math.sin(a)).toFixed(2));});
}
function wireTmap(){
  const m=$("#tmap"); if(!m||!MAP) return;
  const svg=$("#tsvg"), g=$("#tg"), tip=$("#ttip"), t=T();
  const W=MAP.w,H=MAP.h,KMAX=12;
  const clamp=()=>{tmView.k=Math.min(KMAX,Math.max(1,tmView.k));tmView.tx=Math.min(0,Math.max(W-W*tmView.k,tmView.tx));tmView.ty=Math.min(0,Math.max(H-H*tmView.k,tmView.ty));};
  const apply=()=>{clamp();g.setAttribute("transform",`translate(${tmView.tx} ${tmView.ty}) scale(${tmView.k})`);
    svg.style.touchAction=tmView.k>1.01?"none":"pan-y";tmSize();};
  const toSvg=(cx,cy)=>{const r=svg.getBoundingClientRect();return [(cx-r.left)*W/r.width,(cy-r.top)*H/r.height];};
  const zoomAt=(px,py,f)=>{const k0=tmView.k,k1=Math.min(KMAX,Math.max(1,k0*f));tmView.tx=px-(px-tmView.tx)*(k1/k0);tmView.ty=py-(py-tmView.ty)*(k1/k0);tmView.k=k1;apply();};
  let anim=0;
  const animateTo=to=>{cancelAnimationFrame(anim);const s0={...tmView},t0=performance.now(),dur=matchMedia("(prefers-reduced-motion: reduce)").matches?0:380;
    const step=now=>{const p=dur?Math.min(1,(now-t0)/dur):1,e=1-Math.pow(1-p,3);
      const k=s0.k*Math.pow(to.k/s0.k,e);const f=(k-s0.k)/((to.k-s0.k)||1);
      tmView.k=k;tmView.tx=s0.tx+(to.tx-s0.tx)*(Math.abs(to.k-s0.k)>1e-6?f:e);tmView.ty=s0.ty+(to.ty-s0.ty)*(Math.abs(to.k-s0.k)>1e-6?f:e);apply();if(p<1)anim=requestAnimationFrame(step);};
    anim=requestAnimationFrame(step);};
  const center=(x,y,k)=>({k,tx:W/2-x*k,ty:H/2-y*k});
  const hideTip=()=>{tip.hidden=true;g.querySelectorAll(".on").forEach(el=>el.classList.remove("on"));};
  document.querySelectorAll("[data-tmy]").forEach(b=>b.onclick=()=>{tmState.year=b.dataset.tmy;
    document.querySelectorAll("[data-tmy]").forEach(x=>x.setAttribute("aria-pressed",x===b));hideTip();renderTmap();});
  document.querySelectorAll("[data-tz]").forEach(b=>b.onclick=()=>{const z=b.dataset.tz;hideTip();
    if(z==="reset"){animateTo({...tmHome});return;}
    const f=z==="in"?1.7:1/1.7,k1=Math.min(KMAX,Math.max(1,tmView.k*f)),cx=W/2,cy=H/2;
    animateTo({k:k1,tx:cx-(cx-tmView.tx)*(k1/tmView.k),ty:cy-(cy-tmView.ty)*(k1/tmView.k)});});
  svg.addEventListener("wheel",e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();hideTip();const [px,py]=toSvg(e.clientX,e.clientY);zoomAt(px,py,Math.exp(-e.deltaY*0.012));},{passive:false});
  let gs=1; svg.addEventListener("gesturestart",e=>{e.preventDefault();gs=1;});
  svg.addEventListener("gesturechange",e=>{e.preventDefault();const [px,py]=toSvg(e.clientX,e.clientY);zoomAt(px,py,e.scale/gs);gs=e.scale;});
  const pts=new Map(); let moved=0,pinch=null,down=null;
  svg.addEventListener("pointerdown",e=>{pts.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0;down=e.target.closest("[data-tc],[data-ty],[data-te]");
    if(pts.size===2){const [a,b]=[...pts.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y)};}
    if(e.pointerType!=="mouse"||tmView.k>1) try{svg.setPointerCapture(e.pointerId);}catch(_){}});
  svg.addEventListener("pointermove",e=>{const p=pts.get(e.pointerId);
    if(!p){if(e.pointerType==="mouse")hover(e);return;}
    const dx=e.clientX-p.x,dy=e.clientY-p.y;moved+=Math.abs(dx)+Math.abs(dy);p.x=e.clientX;p.y=e.clientY;
    if(pts.size===2&&pinch){const [a,b]=[...pts.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);const [px,py]=toSvg((a.x+b.x)/2,(a.y+b.y)/2);zoomAt(px,py,d/pinch.d);pinch.d=d;hideTip();return;}
    if(pts.size===1&&tmView.k>1.01&&moved>4){const r=svg.getBoundingClientRect();tmView.tx+=dx*W/r.width;tmView.ty+=dy*H/r.height;apply();hideTip();svg.classList.add("drag");}
    else if(e.pointerType==="mouse")hover(e);});
  const up=e=>{const had=pts.delete(e.pointerId);if(pts.size<2)pinch=null;svg.classList.remove("drag");
    if(!had||moved>6||e.type==="pointercancel")return;
    const el=down; if(!el){hideTip();return;}
    const touch=e.pointerType!=="mouse", shown=!tip.hidden&&tip.dataset.el===elKey(el);
    if(el.dataset.te!=null&&(!touch||shown)){const ci=tmG.cities[+el.dataset.ci],ev=ci&&ci.evs[+el.dataset.j];
      goTo(ev&&ev.games?"olympics":"e"+el.dataset.te);return;}
    if(el.dataset.tc!=null&&(!touch||shown)){const c=tmG.countries[+el.dataset.tc];animateTo(center(c.x,c.y,Math.max(TM_KC+0.6,3.2)));hideTip();return;}
    if(el.dataset.ty!=null&&(!touch||shown)){const ci=tmG.cities[+el.dataset.ty];animateTo(center(ci.c.x,ci.c.y,Math.max(TM_KE+1,7)));hideTip();return;}
    showTip(el,e.clientX,e.clientY);};
  svg.addEventListener("pointerup",up);svg.addEventListener("pointercancel",up);
  svg.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse"&&!pts.size)hideTip();});
  function hover(e){const el=e.target.closest("[data-tc],[data-ty],[data-te]");if(!el){hideTip();return;}showTip(el,e.clientX,e.clientY);}
  function elKey(el){return el.dataset.te!=null?"e"+el.dataset.te+"_"+el.dataset.ci+"_"+el.dataset.j:(el.dataset.tc!=null?"c"+el.dataset.tc:"y"+el.dataset.ty);}
  function row(e){return `<div class="tr"><span>${esc(tmName(e))}</span><span class="muted" style="white-space:nowrap">${tmWhen(e)}</span></div>`;}
  function showTip(el,cx,cy){
    if(!tmG)return;
    g.querySelectorAll(".on").forEach(x=>x.classList.remove("on"));el.classList.add("on");
    let html="";
    if(el.dataset.tc!=null){const c=tmG.countries[+el.dataset.tc];
      const cn=tmCountry(c.cc)||c.cs[0].c.n;
      html=`<div class="tn">${esc(cn)}${c.cs.length>1?` <span class="muted" style="font-weight:400">· ${t.tmap_cities(c.cs.length)}</span>`:""}</div>
        <div class="tt">${t.gr_u_n(c.evs.length)} · ${tmYearLine(c.evs)}</div>
        ${c.cs.slice(0,6).map(ci=>`<div class="tr"><span>${esc(ci.c.n)}</span><span>${ci.evs.length}</span></div>`).join("")}
        ${c.cs.length>6?`<div class="tgo">${t.tmap_more(c.cs.length-6)}</div>`:""}<div class="tgo">${t.tmap_zoom}</div>`;}
    else if(el.dataset.ty!=null){const ci=tmG.cities[+el.dataset.ty];
      const cn2=tmCountry(ci.c.cc);
      html=`<div class="tn">${esc(ci.c.n)}${cn2?` <span class="muted" style="font-weight:400">· ${esc(cn2)}</span>`:""}</div><div class="tt">${t.gr_u_n(ci.evs.length)} · ${tmYearLine(ci.evs)}</div>
        ${ci.evs.slice(0,5).map(row).join("")}${ci.evs.length>5?`<div class="tgo">${t.tmap_more(ci.evs.length-5)}</div>`:""}
        <div class="tgo">${t.tmap_zoom}</div>`;}
    else {const ci=tmG.cities[+el.dataset.ci],e=ci.evs[+el.dataset.j];
      html=`<div class="tn">${esc(tmName(e))}</div><div class="tt">${esc(ci.c.n)} · ${tmWhen(e)}</div><div class="tgo">${e.games?t.pmap_open:t.tmap_open}</div>`;}
    tip.innerHTML=html;tip.dataset.el=elKey(el);tip.hidden=false;
    const mb=m.getBoundingClientRect(),tb=tip.getBoundingClientRect();
    let x=cx-mb.left+14,y=cy-mb.top+14;
    if(x+tb.width>mb.width-6)x=cx-mb.left-tb.width-14;
    if(y+tb.height>mb.height-6)y=Math.max(6,cy-mb.top-tb.height-14);
    tip.style.left=Math.max(6,x)+"px";tip.style.top=Math.max(6,y)+"px";
  }
  /* В профиле карта сразу показывает «его» часть света: мир целиком там почти пустой.
     Масштаб — по габаритам его городов, с запасом, не крупнее восьмикратного. */
  if(tmNoCountry){const pts=tmEvents().map(evCity).filter(Boolean);
    if(pts.length){const xs=pts.map(c=>c.x),ys=pts.map(c=>c.y);
      const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
      const k=Math.max(1,Math.min(8,0.72*Math.min(W/Math.max(40,x1-x0),H/Math.max(40,y1-y0))));
      tmView.k=k;tmView.tx=W/2-(x0+x1)/2*k;tmView.ty=H/2-(y0+y1)/2*k;}}
  clamp();tmHome={...tmView};   /* «сбросить» возвращает к этому виду, а не к пустому миру */
  apply();renderTmap();
}
function viewEvents(){
  const t=T(); if(!evState.year||!evYears().includes(evState.year))evState.year=defYear();
  tmSrc=()=>EV_SHOWN; tmView={k:1,tx:0,ty:0}; tmNoCountry=false;
  const tm=tmapHtml();
  return `<h1>${t.ev_title}</h1><p class="muted" style="margin:8px 0 0">${t.ev_sub(EV_SHOWN.length)}</p>
  ${tm?`<div style="margin-top:22px"><div class="eyebrow">${t.tmap_h}</div><p class="muted" style="font-size:13px;margin:6px 0 0;max-width:72ch">${t.tmap_sub}</p>${tm}</div>`:""}
  <div class="controls" style="align-items:center;margin-top:26px">
    ${yearSel("eyear",evState.year)}
    <div class="tabs" role="tablist">${["up","past","all"].map(p=>`<button type="button" role="tab" data-period="${p}" aria-selected="${evState.period===p}">${t["period_"+p]}</button>`).join("")}</div>
    <div class="chips">${["all","wtt","youth","para","ittf","cont","other"].map(k=>`<button type="button" data-etype="${k}" aria-pressed="${evState.type===k}">${t["type_"+k]}</button>`).join("")}</div>
    <input id="eq" type="search" placeholder="${t.ev_search}" value="${esc(evState.q)}" aria-label="${t.ev_search}">
  </div>
  <div id="evOut"></div>`;
}
function renderEvents(){
  const t=T(); const s=evState; const q=s.q.trim().toLowerCase();
  {const per=e=>s.period==="all"||(s.period==="up"?e.e>=TODAY:e.e<TODAY),ty=e=>s.type==="all"||e.type===s.type;
   const Y=new Set(),P=new Set(),K=new Set();
   EV_BY_DATE.forEach(e=>{if(q&&!e.name.toLowerCase().includes(q))return;
     const cur=e.s.startsWith(s.year);
     if(ty(e)&&per(e))Y.add(e.s.slice(0,4));
     if(cur&&ty(e))P.add(e.e>=TODAY?"up":"past");
     if(cur&&per(e))K.add(e.type);});
   facetSel($("#eyear"),s.year,v=>Y.has(v));
   facetBtns([...document.querySelectorAll("[data-period]")],"period",v=>v===s.period||(v==="all"?P.size>0:P.has(v)));
   facetBtns([...document.querySelectorAll("[data-etype]")],"etype",v=>v===s.type||(v==="all"?K.size>0:K.has(v)));}
  let list=EV_BY_DATE.filter(e=>e.s.startsWith(s.year)&&(s.type==="all"||e.type===s.type)&&(s.period==="all"||(s.period==="up"?e.e>=TODAY:e.e<TODAY))&&(!q||e.name.toLowerCase().includes(q)));
  if(s.period==="past") list=list.slice().reverse();
  const groups=[]; let cur=null;
  list.forEach(e=>{const k=e.s.slice(0,7);if(!cur||cur.k!==k){cur={k,items:[]};groups.push(cur);}cur.items.push(e);});
  $("#evOut").innerHTML = list.length?groups.map(g=>{const [y,m]=g.k.split("-");return `<div class="month">${t.months_full[m-1]} ${y}</div><div class="evlist">${g.items.map(evRow).join("")}</div>`}).join(""):`<div class="empty" style="margin-top:20px">${t.ev_none}</div>`;
}
function viewEvent(e){
  const t=T();
  const order=["GB","BB","BBP","WB","NU","EV","UNK"];
  const urk=u=>({"TTR Match Official":1,"Racket Tester":2})[u.urole]||0; /* within each badge group: umpires, then TTR, then RCC (curator 29.10.2026) */
  const groups=order.map(lv=>({lv,items:e.ump.filter(u=>u.lv===lv).sort((a,b)=>urk(a)-urk(b)||a.p.sur.localeCompare(b.p.sur))})).filter(g=>g.items.length);
  const ctry=new Set(e.ump.map(u=>u.p.c?u.p.c.i:u.p.cname));
  const days=Math.round((Date.parse(e.e)-Date.parse(e.s))/864e5)+1;
  const evSrc=[...new Set(e.ump.concat(e.ref).filter(u=>u.src!=null).map(u=>u.src))];
  const own=u=>u.note==="nofinal"?` <span class="own" style="font-family:inherit;font-size:12px;font-style:italic" title="${t.venue.nofinal}">${t.not_final}</span>`:u.de&&(u.ds!==e.s||u.de!==e.e)?` <span class="own"${u.note==="known"?` title="${t.venue.known}"`:""}>${fmtRange(u.ds,u.de)}${u.note==="known"?"*":""}</span>`:"";
  const fnOf=u=>u.src!=null?evSrc.indexOf(u.src)+1:0;
  const allLocal=e.ump.concat(e.ref).length>0&&e.ump.concat(e.ref).every(u=>u.src!=null);
  const sup=fn=>(fn&&CAP.admin)?`<sup class="fn" title="${esc(SRC[evSrc[fn-1]][0])}">${fn}</sup>`:"";
  const pRow=(p,right,fn,extra="",mid)=>p?`<a class="p${mid!==undefined?" p3":""}" href="${href(p)}"><span>${esc(fullName(p))}${sup(fn)}${extra}</span>${mid!==undefined?`<span class="urole">${mid}</span>`:""}<span class="r">${right}</span></a>`:"";
  const hasUR=e.ump.some(u=>u.urole); /* role column only when some umpire has a special role */
  return `${crumbs([[t.crumbs_events,"#events"],[evName(e),null]])}
  <div class="card">
    <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">${typeChip(e)}${evStatus(e)==="now"?`<span class="muted" style="font-size:13px"><span class="live"></span>${t.now}</span>`:""}</div>
    <h1 style="margin-top:10px">${esc(evName(e))}</h1>
    <div class="statrow"><div><b>${fmtRange(e.s,e.e)}</b>${t.days(days)}</div><div><b>${e.ump.length}</b>${t.umpires.toLowerCase()}</div><div><b>${nRef(e)}</b>${t.referees.toLowerCase()}</div>${nOff(e)?`<div><b>${nOff(e)}</b>${t.n_off_l(nOff(e))}</div>`:""}<div><b>${ctry.size}</b>${t.countries_n(ctry.size).replace(/^\d+\s/,"")}</div></div>
  </div>
  <div class="pgrid">
    <div class="card roster"><h3>${t.umpires}</h3>
      ${groups.length?groups.map(g=>`<div class="rgroup"><h4>${csvBadge(g.lv)}<span class="muted">${g.items.length}</span></h4><div class="plist">${g.items.map(u=>pRow(u.p,`${u.p.c?esc(u.p.c.name):esc(u.p.cname)} <span class="code">${u.p.c?u.p.c.code:(u.p.code||"")}</span>`,fnOf(u),own(u),hasUR?(u.urole?roleShort(u.urole):""):undefined)).join("")}</div></div>`).join(""):e.emb?"":`<div class="empty">${t.t_none}</div>`}
      ${(()=>{const ap=APPROVED.filter(x=>evMatch(x,e)&&x.kind==="was");return ap.length?`<div class="rgroup"><h4><span class="badge bx">${t.st_users}</span><span class="muted">${ap.length}</span></h4><div class="plist">${ap.map(x=>`<div class="p"><span>${esc(x.who)} <span class="own">${x.ds&&x.de&&(x.ds!==e.s||x.de!==e.e)?fmtRange(x.ds,x.de):""}</span></span><span class="r">${esc(roleName(x.role))}</span></div>`).join("")}</div><p class="muted" style="font-size:12px;margin:6px 0 0">${t.st_users_note}</p></div>`:"";})()}
      ${(()=>{const my=MINE.filter(x=>evMatch(x,e));return my.length?`<div class="mysubs"><b>${t.st_mine}</b>${my.sort((a,b)=>b.at-a.at).map(x=>`<div>${x.kind==="loc"?t.loc_upload+(x.files&&x.files.length?" · "+x.files.map(f=>esc(f.name)).join(", "):""):t.loc_was+" · "+esc(x.who)} — <span class="stt s-${x.status}">${t["st_"+x.status]}</span></div>`).join("")}</div>`:"";})()}
      ${e.hid?`<div class="locnote heldnote"><p>${t.hid_note}</p></div>`:""}
      ${e.held&&!e.emb?`<div class="locnote heldnote"><p>${t.held_note(fmtDate(e.openOn))}</p></div>`:""}
      ${e.emb?`<div class="locnote"><p><button type="button" class="sellink" data-evact="sel" data-ei="${e.i}">${t.sel_wait(fmtDate(e.openOn))}</button></p></div>`:e.ump.some(u=>u.src!=null)||APPROVED.some(x=>evMatch(x,e)&&x.kind==="loc")?"":`<div class="locnote"><p>${t.loc_unknown}</p><div class="acts"><button type="button" class="btn" data-evact="loc" data-ei="${e.i}">${t.loc_upload}</button><button type="button" class="btn" data-evact="was" data-ei="${e.i}">${t.loc_was}</button></div></div>`}
      ${(evSrc.length&&CAP.admin)?`<div class="srcnote">${evSrc.map((k,i)=>`<div><sup class="fn">${i+1}</sup> ${t.src_local}: ${srcLink(k,`${esc(SRC[k][0])} — ${esc(SRC[k][1])}`)}</div>`).join("")}${allLocal?"":`<div class="muted">${t.src_rest}</div>`}</div>`:""}
    </div>
    <div class="stack">
      <div class="card"><h3>${nOff(e)?t.refs_off:t.referees}</h3>
        ${e.ref.length?`<div class="plist" style="margin-top:10px">${e.ref.slice().sort((a,b)=>(ROLE_IX.get(a.role)??99)-(ROLE_IX.get(b.role)??99)).map(r=>r.p?pRow(r.p,roleShort(r.role),fnOf(r),own(r)):`<div class="p"><span>${esc(r.name)}${sup(fnOf(r))}${own(r)}</span><span class="r">${roleShort(r.role)}</span></div>`).join("")}</div>`:`<div class="empty" style="margin-top:12px">—</div>`}
      </div>
      ${CAP.admin?`<div class="note">${allLocal?t.ev_src_local:t.ev_src}</div>`:""}
    </div>
  </div>`;
}

let CO_EV=[];
function closeCoPop(focusBtn){const p=document.querySelector(".copop");if(!p)return;const b=p.parentNode.querySelector(".cobtn");p.remove();if(b){b.setAttribute("aria-expanded","false");if(focusBtn)b.focus();}}
function wireCoPop(){
  const list=$("#coList"); if(!list) return;
  list.addEventListener("click",e=>{
    const b=e.target.closest(".cobtn"); if(!b) return;
    const open=b.getAttribute("aria-expanded")==="true"; closeCoPop();
    if(open) return;
    const t=T(), evs=CO_EV[+b.dataset.co]||[], row=b.parentNode;
    const p=document.createElement("div"); p.className="copop"; p.setAttribute("role","menu");
    p.innerHTML=`<h5>${t.co_with(esc(row.querySelector("a").textContent))}</h5>`+evs.map(ev=>`<a role="menuitem" href="#e${ev.i}"><span class="n">${esc(evName(ev))}</span><span class="d">${fmtRange(ev.s,ev.e)}</span></a>`).join("");
    row.appendChild(p); b.setAttribute("aria-expanded","true");
    let r=p.getBoundingClientRect(); if(r.left<8){p.style.right=(r.left-8)+"px";r=p.getBoundingClientRect();} if(r.bottom>innerHeight-8&&r.height<row.getBoundingClientRect().top-8){p.style.top="auto";p.style.bottom="calc(100% + 4px)";}
    const f=p.querySelector("a"); if(f&&e.detail===0) f.focus();
  });
}
document.addEventListener("click",e=>{if(!e.target.closest(".copop,.cobtn"))closeCoPop();});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&document.querySelector(".copop"))closeCoPop(true);});
window.addEventListener("hashchange",()=>closeCoPop());
function olyYears(o){const ks=[o.isRef?o.iuR:o.x?o.iuX:o.iu,o.isRef&&o.o?o.o.iu:0].filter(Boolean).map(String);const ir=o.isRef?o.ir:o.irNo;if(ir)ks.push("r"+ir);if(o.x)ks.push("n:"+o.sur+"|"+o.first);
  const pick=M=>{for(const k of ks)if(M[k])return M[k];return [];};
  const y=[...pick(OLY).map(x=>[x[0],x[1],x[2],"og"]),...pick(PARA).map(x=>[x[0],x[1],x[2],"pg"])];return y.length?y:null;}
const GAMES_ROLE=ru=>({u:ru?"судья (Umpire)":"umpire",r:"Referee",d:"Deputy Referee",a:"Assistant Referee",td:"Technical Delegate",atd:"Assistant Technical Delegate",jc:"Jury Chair",jd:"Jury Deputy Chair",j:"Jury Member",rc:"Racket Control",nto:ru?"национальный технический персонал (NTO)":"National Technical Official (NTO)"});
const GAMES_SRC=ru=>({o:"Olympedia",c:ru?"куратор сайта":"the website curator",s:ru?"данные судьи":"self-reported",p:ru?"список ITO ITTF (PDF, куратор сайта)":"ITTF ITOs list (PDF, the website curator)",b:ru?"официальная книга результатов Игр (куратор сайта)":"official Games results book (the website curator)"});
const GAMES_N=(g,ru)=>g==="pg"?(ru?"Паралимпийские игры":"Paralympic Games"):(ru?"Олимпийские игры":"Olympic Games");
function olyChip(o){const y=olyYears(o);if(!y)return "";const ru=LANG==="ru";const g={};y.forEach(([yr,r,,gm])=>(g[gm+"|"+r]=g[gm+"|"+r]||[]).push(yr));
  const src=[...new Set(y.map(x=>x[2]))].map(k=>GAMES_SRC(ru)[k]).join(", ");
  return Object.entries(g).map(([k,ys])=>{const [gm,r]=k.split("|");return `<span class="badge bi" title="${ru?"Источник":"Source"}: ${src}">${GAMES_N(gm,ru)}: ${GAMES_ROLE(ru)[r]} (${ys.sort().join(", ")})</span>`;}).join("");}
function viewProfile(o){
  const t=T();
  const ini=(o.first?o.first[0]:"")+o.sur[0];
  const c=o.c;
  const same=c?(o.x?c.list:c.list.filter(x=>x!==o)).slice().sort((a,b)=>b.lvl-a.lvl||a.sur.localeCompare(b.sur)):[];
  const step=(cls,dot,ti,s,extra="")=>`<li class="${cls}"><span class="dot ${dot}">${cls.includes("done")||cls.includes("cur")?"✓":""}</span><div><div class="t">${ti}</div><div class="s">${s}</div>${extra}</div></li>`;
  const req=a=>`<ul class="req">${a.map(x=>`<li>${x}</li>`).join("")}</ul>`;
  const iuN=o.isRef?(o.iuR||0):o.x?(o.iuX||0):o.iu;
  const yOf=n=>{const y=+String(n).padStart(5,"0").slice(0,2);return y<70?2000+y:1900+y;};
  const gbh=iuN?GBH.gbp[iuN]:null;
  const lvl=(o.x||o.isRef)?-1:o.lvl;
  const lv2=lvl>=0?lvl:gbh?2:(o.x?({WB:0,BB:1,GB:2})[o.csv]??-1:-1);
  const pastL=lvl<0; /* level known only from history / assignment, not from the current lists */
  const hist=gbh;
  const fm=k=>{const [y,m]=k.split("-");return `${(t.months_nom||t.months)[m-1]} ${y}`;};
  const histHtml=(hist&&(hist.length>1||hist[hist.length-1][1])?`<div class="s" style="margin-top:4px">${t.gb_hist}: ${hist.map(([a,b])=>b===a?fm(a):`${fm(a)} – ${b?fm(b):t.present}`).join(" · ")}</div>`:"")+(NOTES[iuN]?`<div class="note" style="margin-top:8px">${NOTES[iuN][LANG]}</div>`:"");
  const irN=o.isRef?o.ir:(o.irNo||0);
  const ru=LANG==="ru";
  const nodata=ru?"нет данных в загруженных списках":"not in the loaded lists";
  const sinceY=y=>ru?`с ${y} г.`:`since ${y}`;
  const og=olyYears(o)||[];
  const ogRole=r=>GAMES_ROLE(ru)[r];
  const ogSrc=k=>GAMES_SRC(ru)[k];
  const curK=irN?"ir":lv2;
  const ogSteps=og.slice().sort((a,b)=>a[0]-b[0]||(a[3]<b[3]?-1:1)).map(([y,r,k,gm])=>step("done og","",`${GAMES_N(gm,ru)} ${y}`,`${ogRole(r)} · ${ru?"источник":"source"}: ${ogSrc(k)}`));
  const ladder = !iuN?ogSteps.join(""):[
    step("done","",t.nat_umpire,t.nat_umpire_s),
    step(curK===0&&!pastL?"cur":"done",curK===0&&!pastL?"l0":"",lv2===0||lv2<0?(lv2<0?"International Umpire":t.iu_wb):"International Umpire",`IU <span class="num">${String(iuN).padStart(5,"0")}</span> · ${sinceY(yOf(iuN))}`),
    (o.ogp||o.arch)&&lv2<1?"":lv2>=1?step(curK===1&&!pastL?"cur":"done",curK===1&&!pastL?"l1":"","Blue Badge",bbDate(o,iuN)?t.since(fmtDate(bbDate(o,iuN))):t.no_date):step("next","","Blue Badge",lv2<0||pastL?nodata:t.next,lv2<0||pastL?"":req(t.bb_req)),
    (o.ogp||o.arch)&&lv2<2?"":lv2==2?step(curK===2&&!pastL?"cur":"done",curK===2&&!pastL?"l2":"","Gold Badge",pastL?(ru?"по истории списков Gold Badge":"from Gold Badge list history"):`${t.since(fmtGbSince(o.gb))}${o.are?` · ${esc(o.are)}`:""}`,histHtml):step("next","","Gold Badge",lv2<0||pastL?nodata:lv2==1?t.next:t.top,histHtml+(lv2==1&&!pastL?req(t.gb_req):"")),
    irN?step("cur","lr","International Referee",`IR <span class="num">${String(irN).padStart(5,"0")}</span> · ${sinceY(yOf(irN))}`):"",
    ...og.slice().sort((a,b)=>a[0]-b[0]||(a[3]<b[3]?-1:1)).map(([y,r,k,gm])=>step("done og","",`${GAMES_N(gm,ru)} ${y}`,`${ogRole(r)} · ${ru?"источник":"source"}: ${ogSrc(k)}`))
  ].join("");
  if(!PROF_YEAR||!evYears().includes(PROF_YEAR))PROF_YEAR=defYear();
  const asg=o.asg.filter(a=>a.e.s.startsWith(PROF_YEAR)).sort((a,b)=>b.e.s.localeCompare(a.e.s));
  /* Карта профиля — все известные турниры этого человека плюс Игры, без оглядки на выбранный
     год: у карты свой фильтр лет, и он появляется только когда лет больше одного. */
  const pmEvs=[...new Set(o.asg.map(a=>a.e))].concat(tmGames(o));
  tmSrc=()=>pmEvs; tmView={k:1,tx:0,ty:0}; tmState.year="all"; tmNoCountry=true;
  const pmap=pmEvs.some(evCity)?tmapHtml():"";
  const up=asg.filter(a=>a.e.e>=TODAY).reverse(), past=asg.filter(a=>a.e.e<TODAY);
  const asgRow=a=>`<a href="#e${a.e.i}"><span class="d">${evStatus(a.e)==="now"?'<span class="live"></span>':""}${a.note==="nofinal"?fmtRange(a.e.s,a.e.e):fmtRange(a.ds||a.e.s,a.de||a.e.e)}</span><span><span class="n">${esc(evName(a.e))}</span><span class="s">${a.role==="umpire"?`${a.urole||t.as_umpire} · ${t.lv[a.lv]||a.lv}`:a.role}${a.note?` · ${t.venue[a.note]||esc(a.note)}`:""}${a.src!=null?` · <span class="srcmark">${t.per_src(esc(SRC[a.src][0]))}</span>`:""}</span>${attended(o).clash.has(a.e)?`<span class="s clash">${t.clash(esc(evName(attended(o).clash.get(a.e))))}</span>`:""}</span></a>`;
  const co=new Map(); const addCo=(p,e)=>{if(!p||p===o)return;if(!co.has(p))co.set(p,new Set());co.get(p).add(e);};
  /* colleagues of the year chosen in the profile, every role (owner 08.12.2026) */
  asg.forEach(a=>{a.e.ump.forEach(u=>addCo(u.p,a.e));a.e.ref.forEach(r=>addCo(r.p,a.e));});
  const coTop=[...co.entries()].map(([p,s])=>[p,s.size,[...s].sort((a,b)=>b.s.localeCompare(a.s)||b.e.localeCompare(a.e))]).sort((a,b)=>b[1]-a[1]||a[0].sur.localeCompare(b[0].sur));
  CO_EV=coTop.map(x=>x[2]);
  const yr=PROF_YEAR; const nYr=asg.length;
  const headBadge=(o.isRef?irBadge(o.st):o.x?(o.csv?csvBadge(o.csv):(o.arch||o.ogp||o.ogo)&&!iuStatus(o)?`<span class="badge bx">TBA</span>`:""):badge(o.lvl)+bbpMark(o)+(o.irNo?irBadge(o.irSt):""))+roleChips(o);
  const num=(k,n)=>`<span class="idn">${k} <span class="num">${String(n).padStart(5,"0")}</span></span>`;
  const ids=o.isRef?`<span class="idn">${num("IR",o.ir)}${o.iuR?` · ${iuChip(o)}`:""}</span>`:`<span class="idn">${iuChip(o)}${o.irNo?` · ${num("IR",o.irNo)}`:""}</span>`;
  const meta=`${ids}${headBadge}${o.x&&!o.iuX&&!o.ogo?`<span>${t.not_listed}</span>`:""}${o.aka?`<span>${LANG==="ru"?"в списках ITTF":"in ITTF lists"}: ${esc(o.aka)}</span>`:""}<span class="ctry">${c?`<a href="#${c.slug}">${esc(c.name)}</a><span class="code">${c.code}</span>`:`<span>${esc(o.cname||XNAME[o.code]||"")}</span><span class="code">${o.code||""}</span>`}${contChip(contOf(o))}</span>`;
  const src=[o.act?t.src_active:"",lvl==1?t.src_bb:"",lvl==2?t.src_gb:"",o.asg.some(a=>a.src==null)?t.src_ev:"",...[...new Set(o.asg.filter(a=>a.src!=null).map(a=>a.src))].map(k=>srcLink(k,`${esc(SRC[k][0])}: ${esc(SRC[k][1])}`)),(o.isRef||o.irNo)?t.src_ir:"",(o.evl||o.mnt)?t.src_trn:"",olyYears(o)?[olyYears(o).some(x=>x[2]==="o")?`<a href="https://www.olympedia.org" target="_blank" rel="noopener">Olympedia</a>${LANG==="ru"?" (Олимпийские игры)":" (Olympic Games)"}`:"",olyYears(o).some(x=>x[2]==="c")?(LANG==="ru"?"куратор сайта (Олимпийские игры)":"the website curator (Olympic Games)"):"",olyYears(o).some(x=>x[2]==="b")?(LANG==="ru"?`официальные книги результатов ОИ (${[...new Set(olyYears(o).filter(x=>x[2]==="b").map(x=>({2000:"Сидней 2000",2004:"Афины 2004",2008:"Пекин 2008",2012:"Лондон 2012",2020:"Токио 2020"})[x[0]]))].join(", ")}), предоставленные куратором сайта`:`official Olympic results books (${[...new Set(olyYears(o).filter(x=>x[2]==="b").map(x=>({2000:"Sydney 2000",2004:"Athens 2004",2008:"Beijing 2008",2012:"London 2012",2020:"Tokyo 2020"})[x[0]]))].join(", ")}) provided by the website curator`):"",olyYears(o).some(x=>x[2]==="p")?(LANG==="ru"?"списки ITO ITTF (Rio 2016, Paris 2024), предоставленные куратором сайта":"ITTF ITOs lists (Rio 2016, Paris 2024) provided by the website curator"):""].filter(Boolean).join("; "):""].filter(Boolean).join("; ");
  return `${crumbs([...[(o.isRef||(o.irNo&&PREV_PAGE==="referees"))?[t.nav_refs,"#referees"]:[t.nav_ump_menu,"#umpires"]],...(c?[[c.name,"#"+c.slug]]:[]),[fullName(o),null]])}
  <div class="card"><div class="phead">
    <div class="avatar l${lvl<0?0:lvl}" aria-hidden="true">${esc(ini)}</div>
    <div style="min-width:0">
      <h1>${esc(o.first)} ${esc(o.sur)}</h1>
      <div class="meta">${meta}</div>
    </div>
    <div class="act"><button class="btn primary" type="button" data-claim="${(o.x||o.isRef)?"":o.iu}">${t.claim}</button></div>
  </div>${o.x?`<div class="note">${o.ogo?(LANG==="ru"?"Официальное лицо Олимпийских игр по официальной книге результатов (жюри, технический делегат или национальный технический персонал). В загруженных реестрах IU не найден; категория пока неизвестна (TBA).":"Olympic Games official from the official results book (jury, technical delegate or national technical official). Not found in the loaded IU registers; category to be announced (TBA)."):o.ogp?(LANG==="ru"?"Профиль создан по данным об участии в Олимпийских или Паралимпийских играх. В списке активных IU на 01.01.2026 этого судьи нет; номер IU найден в реестре ITTF (01.11.2022) или в списке активных 2025 года. В карьерной лестнице — только то, что известно точно.":"Profile created from Olympic or Paralympic Games data. This umpire is not in the active IU list of 1 Jan 2026; the IU number was found in the ITTF register (1 Nov 2022) or the 2025 active list. The career ladder shows only what is known for certain."):o.arch?(LANG==="ru"?"Официальное лицо Олимпийских игр по официальной книге результатов. В загруженных реестрах ITTF номер IU не найден; в базе — как архивный IU (решение куратора 25.10.2026).":"Olympic Games official, from the official results book. No IU number found in the loaded ITTF registers; kept as an archived IU (curator decision, 25 Oct 2026)."):o.iuX?t.extra_note_iu:t.extra_note}</div>`:""}</div>
  <div class="pgrid">
    <div class="stack">
      <div class="card"><h3 style="display:flex;align-items:center;justify-content:space-between;gap:10px">${t.tournaments}${o.asg.length?yearSel("pyear",PROF_YEAR):""}</h3>
        ${asg.length?`<p class="muted" style="font-size:13px;margin:6px 0 4px">${t.t_count(nYr,yr)}</p>
          ${up.length?`<div class="rgroup"><h4 class="eyebrow">${t.upcoming_s}</h4><div class="mini">${up.map(asgRow).join("")}</div></div>`:""}
          ${past.length?`<div class="rgroup"><h4 class="eyebrow">${t.past_s}</h4><div class="mini">${past.map(asgRow).join("")}</div></div>`:""}`
        :o.asg.length?`<p class="muted" style="font-size:13px;margin:6px 0 4px">${t.t_count(0,yr)}</p>`:`<div class="empty" style="margin-top:14px"><b>${t.t_none}</b>${t.t_none_t}</div>`}
      </div>
      ${pmap?`<div class="card"><h3>${t.tmap_h}</h3><p class="muted" style="font-size:13px;margin:6px 0 0">${t.pmap_sub}</p>${pmap}</div>`:""}
      ${ladder?`<div class="card"><h3>${t.career}</h3><ol class="ladder">${ladder}</ol></div>`:""}
      <div class="card"><h3>${t.about}</h3>
        <dl class="kv"><dt>${t.sex}</dt><dd>${o.sex==="F"?t.female:o.sex==="M"?t.male:"—"}</dd><dt>${t.city}</dt><dd class="muted">${t.not_set}</dd><dt>${t.player}</dt><dd class="muted">${t.not_set}</dd><dt>${t.uniform}</dt><dd class="muted">${t.not_set_f}</dd><dt>${t.match}</dt><dd class="muted">${t.not_set}</dd></dl>
        <div class="empty" style="margin-top:16px"><b>${t.prof_empty}</b>${t.prof_empty_t}</div>
      </div>
    </div>
    <div class="stack">
      ${coTop.length?`<div class="card"><h3>${t.often}</h3><p class="muted" style="font-size:13px;margin:6px 0 10px">${t.often_sub(coTop.length,PROF_YEAR)}</p><div class="colleagues" id="coList">${coTop.map(([p,n],i)=>`<div class="corow"${i>=10?" hidden":""}><a href="${href(p)}">${esc(fullName(p))}</a><button type="button" class="cobtn" data-co="${i}" aria-haspopup="true" aria-expanded="false">${t.often_t(n)}</button></div>`).join("")}</div>${coTop.length>10?`<button class="btn" type="button" id="coMore" style="margin-top:10px">${t.more(coTop.length-10)}</button>`:""}</div>`:""}
      ${c?`<div class="card"><h3>${t.colleagues(esc(c.name))}</h3><p class="muted" style="font-size:13px;margin:6px 0 10px">${t.colleagues_n(same.length)}</p>
        <div class="colleagues">${same.slice(0,14).map(x=>`<a href="#u${x.iu}"><span>${esc(x.first)} ${esc(x.sur)}</span>${x.lvl?badge(x.lvl):""}</a>`).join("")}</div>
        ${same.length>14?`<a href="#${c.slug}" class="muted" style="display:block;margin-top:10px;font-size:14px">${t.all_n(same.length)}</a>`:""}
      </div>`:""}
    </div>
  </div>
  ${CAP.admin?`<div class="src">${t.sources}: ${src}. ${t.proto}</div>`:""}`;
}

/* Referees: the same four controls as the umpire lists — search, status, continent, association
   (curator 14.11.2026, находка P12). 120 строк, поэтому без кнопки «Показать ещё». */
const refState={q:"",st:"all",cont:"all",c:"all"};
const IR_ST=["A","AR","ARC"];
const refPool=()=>REFS.slice().sort((a,b)=>a.sur.localeCompare(b.sur)||(a.first||"").localeCompare(b.first||""));
const refName=r=>r.sur+" "+(r.first||"")+" "+(r.first||"")+" "+r.sur;
function refCountryOpts(){
  const t=T(),s=refState;
  const base=[...new Set(REFS.map(r=>r.c).filter(Boolean))].sort(byName);
  return `<option value="all">${t.all_assoc}</option>`+base.filter(c=>s.cont==="all"||CONT[c.code]===s.cont).map(c=>`<option value="${c.i}">${esc(c.name)}</option>`).join("");
}
function refFacets(){
  const s=refState,q=s.q.trim().toLowerCase(),num=/^\d+$/.test(q);
  const S=new Set(),K=new Set(),C=new Set();
  refPool().forEach(r=>{
    if(q&&!(num?numHit(r,q):nameHas(refName(r),q)))return;
    const st=s.st==="all"||r.st===s.st, k=contOf(r), ko=s.cont==="all"||k===s.cont, ci=r.c?String(r.c.i):"", co=s.c==="all"||ci===s.c;
    if(ko&&co)S.add(r.st);
    if(st)K.add(k);          /* ассоциация не учитывается: смена континента её сбрасывает */
    if(st&&ko)C.add(ci);
  });
  facetSel($("#rst"),s.st,v=>v==="all"?S.size>0:S.has(v));
  facetSel($("#rcont"),s.cont,v=>v==="all"?K.size>0:K.has(v));
  facetSel($("#rc"),s.c,v=>v==="all"?C.size>0:C.has(v));
}
function renderRefRows(){
  refFacets();
  const t=T(),s=refState,q=s.q.trim().toLowerCase(),num=/^\d+$/.test(q);
  let rows=refPool().filter(r=>(s.st==="all"||r.st===s.st)&&(s.cont==="all"||contOf(r)===s.cont)&&(s.c==="all"||(r.c&&r.c.i==+s.c)));
  if(q) rows=rows.filter(r=>num?numHit(r,q):nameHas(refName(r),q));
  if(!rows.length){emptyCard("#refsOut",()=>{s.q="";s.st="all";s.cont="all";s.c="all";route(true);});return;}
  $("#refsOut").innerHTML=`<div class="muted" style="font-size:13px;margin-bottom:8px">${t.n_ref(rows.length)}</div>
  <div class="tbl"><table><thead><tr><th>IR</th><th>${t.th_ref}</th><th>${t.ir_status}</th><th>${t.assoc}</th><th>${t.also_umpire}</th><th>${t.tournaments}</th></tr></thead><tbody>
  ${rows.map(r=>{const p=r.o||r;const n=p.asg.filter(a=>isRefRole(a.role)).length;return `<tr data-go="${href(p).slice(1)}"><td class="num">${String(r.ir).padStart(5,"0")}</td><td><a href="${href(p)}">${esc(r.sur)}</a> ${esc(r.first)}</td><td>${irBadge(r.st)} ${roleChips(r.o||r)}</td><td>${r.c?esc(r.c.name):"Uruguay"} <span class="code">${r.code}</span> ${contChip(contOf(r))}</td><td>${r.o?badge(r.o.lvl):""}</td><td class="num">${n||""}</td></tr>`}).join("")}
  </tbody></table></div>`;
}
function viewReferees(){
  const t=T(),s=refState;
  const stName=v=>v==="A"?t.lv.IR:v==="AR"?t.lv.IRA:t.lv.IRA+" · "+t.lv.prog;
  return `<h1>${t.nav_refs}</h1><p class="muted" style="margin:8px 0 0">${t.refs_sub(REFS.length,REFS.filter(r=>r.o).length)}</p>
  <div class="controls">
    <input id="rq" type="search" placeholder="${t.ref_search_ph}" value="${esc(s.q)}" aria-label="${t.filter_aria}">
    <select id="rst" aria-label="${t.ir_status}"><option value="all">${t.all_ir}</option>${IR_ST.map(v=>`<option value="${v}">${stName(v)}</option>`).join("")}</select>
    <select id="rcont" aria-label="${t.cont_l}"><option value="all">${t.all_cont}</option>${["AF","AM","AS","EU","OC"].map(k=>`<option value="${k}">${t.conts[k]} (${k})</option>`).join("")}</select>
    <select id="rc" aria-label="${t.assoc}">${refCountryOpts()}</select>
  </div>
  <div id="refsOut"></div>`;
}

/* names for Olympic/Paralympic keys that have no profile (from the IU register 2022 / list 2025) */
/* ---------- Olympics: officials at the Olympic and Paralympic Games ---------- */
function olyProf(k){
  if(k.startsWith("n:")) return EXTRA.find(x=>"n:"+x.sur+"|"+x.first===k)||null;
  const fromRef=r=>r?(r.o||r):null;
  if(k[0]==="r") return fromRef(REFS.find(x=>"r"+x.ir===k));
  const n=+k; return BYIU.get(n)||EXTRA.find(x=>x.iuX===n)||fromRef(REFS.find(x=>x.iuR===n||(x.o&&x.o.iu===n)))||null;
}
let OLY_ROWS=null;
function olyRows(){
  if(OLY_ROWS) return OLY_ROWS;
  const seen=new Set(), rows=[];
  for(const k of new Set(Object.keys(OLY).concat(Object.keys(PARA)))){
    const p=olyProf(k);
    if(p){ if(seen.has(p)) continue; seen.add(p);
      const part=olyYears(p)||[]; if(!part.length) continue;
      rows.push({sur:p.sur,first:p.first||"",code:(p.c&&p.c.code)||p.code||"",cname:p.c?p.c.name:(p.cname||""),go:href(p),iu:p.isRef?(p.iuR||0):p.x?(p.iuX||0):p.iu,ir:p.isRef?p.ir:(p.irNo||0),part});
    } else { const nm=OLY_NAMES[k]||[k,"",""];
      const part=[...(OLY[k]||[]).map(x=>[x[0],x[1],x[2],"og"]),...(PARA[k]||[]).map(x=>[x[0],x[1],x[2],"pg"])];
      rows.push({sur:nm[0],first:nm[1],code:nm[2],cname:(COUNTRIES.find(c=>c.code&&c.code===nm[2])||{}).name||nm[3]||"",go:null,iu:/^\d+$/.test(k)?+k:0,part});
    }
  }
  rows.forEach(r=>{r.part.sort((a,b)=>a[0]-b[0]||(a[3]<b[3]?-1:1));r.n=new Set(r.part.map(x=>x[3]+x[0])).size;r.key=r.sur+" "+r.first+" "+r.first+" "+r.sur+" "+(r.iu?iu5(r.iu):"")+" "+(r.ir?iu5(r.ir):"");});
  return OLY_ROWS=rows;
}
const OLY_STATE={q:"",g:"",r:"",sort:"name"};
const OLY_ROLE_ORDER=["u","r","d","a","td","atd","jc","jd","j","rc","nto"];
function viewOlympics(){
  const ru=LANG==="ru", rows=olyRows(), R=GAMES_ROLE(ru);
  const games=new Map(), roles=new Map();
  rows.forEach(p=>p.part.forEach(([y,r,,gm])=>{const g=gm+"|"+y;games.set(g,(games.get(g)||0)+1);roles.set(r,(roles.get(r)||0)+1);}));
  const gl=(g)=>{const [gm,y]=g.split("|");return `${gm==="pg"?(ru?"Паралимпийские игры":"Paralympic Games"):(ru?"Олимпийские игры":"Olympic Games")} ${y}`;};
  const gKeys=[...games.keys()].sort((a,b)=>a.split("|")[0]<b.split("|")[0]?-1:a.split("|")[0]>b.split("|")[0]?1:b.split("|")[1]-a.split("|")[1]);
  const opt=(v,l,cur)=>`<option value="${v}"${v===cur?" selected":""}>${l}</option>`;
  return `<h1>${ru?"Олимпиады":"Olympics"}</h1>
  <p class="muted" style="margin:8px 0 6px;max-width:72ch">${ru?`Официальные лица ITTF и национальный технический персонал на Олимпийских и Паралимпийских играх: судьи, рефери, жюри, технические делегаты. ${rows.length} человек.`:`ITTF officials and national technical officials at the Olympic and Paralympic Games: umpires, referees, jury, technical delegates. ${rows.length} people.`}</p>
  <p class="muted" style="font-size:13px;margin:0 0 4px">${ru?"Источники: официальные книги результатов ОИ 2000–2020, Olympedia, списки ITO ITTF (Rio 2016, Paris 2024), данные куратора.":"Sources: official Olympic results books 2000–2020, Olympedia, ITTF ITOs lists (Rio 2016, Paris 2024), curator data."}</p>
  <div class="controls">
    <input id="olyQ" type="search" placeholder="${ru?"Фамилия, имя или номер IU":"Surname, first name or IU number"}" aria-label="${ru?"Поиск по имени":"Search by name"}" value="${esc(OLY_STATE.q)}">
    <select id="olyG" aria-label="${ru?"Игры":"Games"}">${opt("",ru?"Все Игры":"All Games",OLY_STATE.g)}<optgroup label="${ru?"Олимпийские игры":"Olympic Games"}">${gKeys.filter(g=>g[0]==="o").map(g=>opt(g,`${g.split("|")[1]} (${games.get(g)})`,OLY_STATE.g)).join("")}</optgroup><optgroup label="${ru?"Паралимпийские игры":"Paralympic Games"}">${gKeys.filter(g=>g[0]==="p").map(g=>opt(g,`${g.split("|")[1]} (${games.get(g)})`,OLY_STATE.g)).join("")}</optgroup></select>
    <select id="olyR" aria-label="${ru?"Роль":"Role"}">${opt("",ru?"Все роли":"All roles",OLY_STATE.r)}${OLY_ROLE_ORDER.filter(r=>roles.has(r)).map(r=>opt(r,`${R[r]} (${roles.get(r)})`,OLY_STATE.r)).join("")}</select>
    <select id="olyS" aria-label="${ru?"Сортировка":"Sort"}">${opt("name",ru?"По фамилии":"By surname",OLY_STATE.sort)}${opt("games",ru?"Больше всего Игр":"Most Games",OLY_STATE.sort)}${opt("first",ru?"По году первых Игр":"By first Games",OLY_STATE.sort)}</select>
  </div>
  <p class="muted" id="olyN" style="font-size:13px;margin:0 0 10px"></p>
  <div class="tbl"><table><thead><tr><th>${ru?"Официальное лицо":"Official"}</th><th>${ru?"Ассоциация":"Association"}</th><th>${ru?"Игры и роль":"Games and role"}</th></tr></thead><tbody id="olyRows"></tbody></table></div>
  <p class="muted" style="font-size:12px;margin-top:12px">${ru?"Имя без ссылки — профиля на сайте пока нет (нет в списках ITTF 2026 и в списке IR). Затемнённые записи не подходят под выбранный фильтр.":"A name without a link has no profile yet (not in the 2026 ITTF lists or the IR list). Dimmed entries do not match the current filter."}</p>`;
}
function renderOlyRows(){
  const ru=LANG==="ru", R=GAMES_ROLE(ru), S=OLY_STATE;
  const q=S.q.trim().toLowerCase();
  const match=x=>(!S.g||x[3]+"|"+x[0]===S.g)&&(!S.r||x[1]===S.r);
  {const G=new Set(),RO=new Set();
   olyRows().forEach(p=>{if(q&&!q.split(/\s+/).every(w=>nameHas(p.key,w)))return;
     p.part.forEach(x=>{const g=x[3]+"|"+x[0];
       if(!S.r||x[1]===S.r)G.add(g);
       if(!S.g||g===S.g)RO.add(x[1]);});});
   facetSel($("#olyG"),S.g,v=>v===""?G.size>0:G.has(v));
   facetSel($("#olyR"),S.r,v=>v===""?RO.size>0:RO.has(v));}
  let rows=olyRows().filter(p=>(!q||q.split(/\s+/).every(w=>nameHas(p.key,w)))&&p.part.some(match));
  rows.sort(S.sort==="games"?(a,b)=>b.n-a.n||a.sur.localeCompare(b.sur):S.sort==="first"?(a,b)=>a.part[0][0]-b.part[0][0]||a.sur.localeCompare(b.sur):(a,b)=>a.sur.localeCompare(b.sur)||a.first.localeCompare(b.first));
  const parts=rows.reduce((s,p)=>s+p.part.filter(match).length,0);
  $("#olyN").textContent=ru?`Найдено: ${rows.length} ${plural(rows.length,"человек","человека","человек")}, ${parts} ${plural(parts,"участие","участия","участий")}`:`Found: ${rows.length} ${rows.length===1?"person":"people"}, ${parts} ${parts===1?"appointment":"appointments"}`;
  const chip=x=>{const on=match(x);return `<span class="ogc${on?"":" off"}" title="${esc(GAMES_SRC(ru)[x[2]]||"")}"><b>${x[3]==="pg"?(ru?"ПИ":"PG"):(ru?"ОИ":"OG")} ${x[0]}</b> ${esc(R[x[1]]||x[1])}</span>`;};
  $("#olyRows").innerHTML=rows.length?rows.map(p=>`<tr${p.go?` data-go="${p.go.slice(1)}"`:` class="nolink"`}><td>${p.go?`<a href="${p.go}">${esc(p.sur)}</a>`:`<span>${esc(p.sur)}</span>`} ${esc(p.first)}${p.iu?` <span class="num muted" style="font-size:12px">${String(p.iu).padStart(5,"0")}</span>`:""}</td><td>${p.cname?esc(p.cname)+" ":""}${p.code?`<span class="code">${esc(p.code)}</span>`:""}</td><td class="ogcell">${p.part.map(chip).join("")}</td></tr>`).join(""):`<tr class="nolink"><td colspan="3" class="muted">${ru?"Под эти фильтры никого нет.":"Nobody matches these filters."}</td></tr>`;
}
function wireOly(){
  if(!$("#olyRows")) return;
  const S=OLY_STATE;
  $("#olyQ").addEventListener("input",e=>{S.q=e.target.value;renderOlyRows();});
  [["#olyG","g"],["#olyR","r"],["#olyS","sort"]].forEach(([id,k])=>$(id).addEventListener("change",e=>{S[k]=e.target.value;renderOlyRows();}));
  renderOlyRows();
}

/* ---------- modal ---------- */
/* Форма «Add an umpire» (куратор 27.11.2026): вкладки «по одному» (строками, сколько угодно),
   «файлом» и «удалить». В строке — номер, имя, ассоциация, уровень NU / IU (выбора «National badge»
   больше нет: такого понятия не существует). Знакомый номер подставляет имя и ассоциацию и запирает
   их; номер IU обязателен для международного судьи, у национальных его нет. «Заполняю за себя»
   оставляет одну строку. Удаление — по одному человеку, по номеру и/или свободным комментарием.
   Всё уходит на проверку куратору; незнакомые номера помечены needsCheck. */
function openAddModal(cc,cat){
  const t=T(); let mode="one";
  const seg=(val,label)=>`<button type="button" role="tab" data-amode="${val}" aria-selected="${mode===val}">${label}</button>`;
  const cs=COUNTRIES.slice().sort(byName);
  const row=()=>`<div class="selrow addrow"><input class="s_id" placeholder="IU" aria-label="${t.sel_id}" autocomplete="off" maxlength="12"><input class="s_name" placeholder="${t.name_l}" aria-label="${t.name_l}"><select class="a_c" aria-label="${t.assoc}">${cs.map(c=>`<option value="${c.code}"${cc&&c.code===cc?" selected":""}>${esc(c.name)}</option>`).join("")}</select><select class="a_lvl" aria-label="${t.add_lvl}"><option value="NU"${cat==="NU"?" selected":""}>${t.add_nu}</option><option value="IU"${cat==="NU"?"":" selected"}>${t.add_iu}</option></select><div class="selhint" role="status" hidden></div></div>`;
  $("#modalRoot").innerHTML=`<div class="scrim" id="scrim"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt">
    <h2 id="mt">${t.add_umpire}</h2>
    <p class="muted" style="margin:8px 0 0;font-size:14px">${t.add_sub}</p>
    <div class="tabs" role="tablist" style="margin-top:14px">${seg("one",t.sel_one)}${seg("file",t.sel_file)}${seg("del",t.sel_del)}</div>
    <form id="mf">
      <div id="a_one">
        <label class="mchk" style="margin-top:14px"><input type="checkbox" id="a_self"> ${t.add_self}</label>
        <label>${t.add_list}</label><p class="muted" style="font-size:12px;margin:0 0 2px">${t.add_id_note}</p>
        <div id="a_rows">${row()}</div>
        <button type="button" class="btn" id="a_more" style="margin-top:8px">+ ${t.sel_more}</button></div>
      <div id="a_file" hidden><label for="a_fin">${t.loc_file}</label><input id="a_fin" type="file" multiple accept=".pdf,.csv,.txt,.jpg,.jpeg,.png">
        <p class="muted" style="font-size:12px;margin:6px 0 0">${t.add_file_note} ${t.loc_types}</p></div>
      <div id="a_del" hidden><label for="a_did">${t.add_del_who}</label><input id="a_did" placeholder="IU / IR" autocomplete="off" maxlength="12">
        <div class="selhint" id="a_dhint" role="status" hidden></div>
        <p class="muted" style="font-size:12px;margin:6px 0 0">${t.sel_del_note}</p></div>
      <label for="m_note">${t.loc_comment}</label><textarea id="m_note"></textarea>
      <label for="m_mail">${t.email}</label><input id="m_mail" type="email" required placeholder="name@example.com">
      <div id="mok"></div>
      <div class="row"><button class="btn" type="button" id="mclose">${t.close}</button><button class="btn primary" type="submit">${t.send}</button></div>
    </form></div></div>`;
  $("#mclose").onclick=closeModal;
  $("#scrim").onclick=e=>{if(e.target.id==="scrim")closeModal();};
  const rowsBox=$("#a_rows");
  const fill=r=>{
    const id=r.querySelector(".s_id"),nm=r.querySelector(".s_name"),ac=r.querySelector(".a_c"),lv=r.querySelector(".a_lvl"),h=r.querySelector(".selhint");
    const lock=on=>{nm.readOnly=on;nm.classList.toggle("lk",on);ac.disabled=on;ac.classList.toggle("lk",on);};
    const drop=()=>{if(r.dataset.auto){nm.value="";delete r.dataset.auto;}lock(false);lv.disabled=false;delete r.dataset.known;};
    const q=id.value.trim();
    if(!q){drop();h.hidden=true;h.className="selhint";return;}
    const f=findOfficial(q);
    if(f&&f.amb){drop();h.hidden=false;h.className="selhint warn";h.textContent=t.sel_id_amb(f.n);return;}
    if(f){nm.value=fullName(f.p);if(f.p.c)ac.value=f.p.c.code;r.dataset.auto="1";r.dataset.known="1";lock(true);
      if(f.kind==="iu"){lv.value="IU";lv.disabled=true;}
      h.hidden=false;h.className="selhint found";h.innerHTML=t.add_known(`<a href="${href(f.p)}" target="_blank" rel="noopener">${esc(fullName(f.p))}</a>${f.p.c?", "+esc(f.p.c.name):""}`);return;}
    drop();h.hidden=false;h.className="selhint warn";h.textContent=t.sel_id_new;
  };
  rowsBox.addEventListener("input",ev=>{if(ev.target.classList.contains("s_id"))fill(ev.target.closest(".selrow"));});
  $("#a_more").onclick=()=>{rowsBox.insertAdjacentHTML("beforeend",row());const l=[...rowsBox.querySelectorAll(".s_id")].pop();if(l)l.focus();};
  $("#a_self").onchange=e=>{rowsBox.classList.toggle("selfonly",e.target.checked);$("#a_more").hidden=e.target.checked;};
  /* удаление: номер ищется так же, но ничего не запирается — это просто указатель на человека */
  let delF=null;
  $("#a_did").oninput=()=>{const q=$("#a_did").value.trim(),h=$("#a_dhint");delF=null;
    if(!q){h.hidden=true;return;}
    const f=findOfficial(q);h.hidden=false;
    if(f&&f.amb){h.className="selhint warn";h.textContent=t.sel_id_amb(f.n);return;}
    if(f){delF=f;h.className="selhint found";h.innerHTML=t.add_del_found(`<a href="${href(f.p)}" target="_blank" rel="noopener">${esc(fullName(f.p))}</a>${f.p.c?", "+esc(f.p.c.name):""}`);return;}
    h.className="selhint warn";h.textContent=t.add_del_unknown;};
  const noteEl=$("#m_note");
  document.querySelectorAll("[data-amode]").forEach(b=>b.onclick=()=>{mode=b.dataset.amode;
    document.querySelectorAll("[data-amode]").forEach(x=>x.setAttribute("aria-selected",x===b));
    $("#a_one").hidden=mode!=="one";$("#a_file").hidden=mode!=="file";$("#a_del").hidden=mode!=="del";
    noteEl.placeholder=mode==="del"?t.add_del_why:"";$("#mok").innerHTML="";});
  const warn=m=>{$("#mok").innerHTML=`<div class="ok" style="background:var(--gb-soft)">${m}</div>`;};
  $("#mf").onsubmit=async e=>{
    e.preventDefault();
    const note=noteEl.value.trim(),email=$("#m_mail").value.trim(),self=$("#a_self").checked;
    let sub,files=[];
    if(mode==="one"){
      let rs=[...rowsBox.querySelectorAll(".selrow")];if(self)rs=rs.slice(0,1);
      const rows=rs.map(r=>{const c=CBYCODE.get(r.querySelector(".a_c").value);return {id:r.querySelector(".s_id").value.trim(),n:r.querySelector(".s_name").value.trim(),
        cc:c?c.code:"",cname:c?c.name:"",lvl:r.querySelector(".a_lvl").value,known:r.dataset.known==="1"};}).filter(x=>x.id||x.n);
      if(!rows.length||rows.some(x=>!x.n||(x.lvl==="IU"&&!x.id)))return warn(t.add_need);
      const f=rows[0];
      sub={kind:"add",rows,self,needsCheck:rows.some(x=>x.id&&!x.known),who:f.n,cname:f.cname,ccode:f.cc,cat:f.lvl,
        note:rows.map(x=>`${x.id||"—"}${x.id&&!x.known?" (ID unknown — needs review)":""} — ${x.n} (${x.cname}) — ${x.lvl}`).join("\n")+(note?"\n\n"+note:""),email};
    }else if(mode==="file"){
      files=[...$("#a_fin").files];if(!files.length)return warn(t.sel_need_f);
      sub={kind:"add",docType:"Uploaded list",self,note,email};
    }else{
      const q=$("#a_did").value.trim();if(!q&&!note)return warn(t.add_del_need);
      const who=delF&&!delF.amb?fullName(delF.p):"";
      sub={kind:"del",scope:"umpire",id:q,who,known:!!who,needsCheck:true,self,note:(q?`Remove: ${q}${who?" — "+who:" (ID unknown)"}\n\n`:"")+note,email};
    }
    const btn=$("#mf").querySelector('button[type="submit"]');btn.disabled=true;$("#mok").innerHTML=`<div class="ok">${t.st_saving}</div>`;
    try{await saveSubmission(sub,files);$("#mok").innerHTML=`<div class="ok">${subT().ok}</div>`;
      $("#mf").querySelectorAll("input,select,textarea,button:not(#mclose)").forEach(x=>x.disabled=true);document.querySelectorAll("[data-amode]").forEach(x=>x.disabled=true);btn.remove();modalDone();}
    catch(err){btn.disabled=false;
      if(err&&err.code==="no_store"&&typeof SB!=="undefined"&&SB){$("#mok").innerHTML=`<div class="ok">${t.st_nostore}<div style="margin-top:10px"><button class="btn" type="button" id="mSignin">${authT().in}</button></div></div>`;$("#mSignin").onclick=()=>openAuthModal();}
      else $("#mok").innerHTML=`<div class="ok">${subErr(t,err)}</div>`;}
  };
  modalOpened();
}
function openModal(kind,iu,cc,cat){
  if(kind==="add")return openAddModal(cc,cat);
  const t=T(); const o=iu?BYIU.get(+iu):null; const isClaim=kind==="claim";
  $("#modalRoot").innerHTML=`<div class="scrim" id="scrim"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt">
    <h2 id="mt">${isClaim?t.claim:t.add_umpire}</h2>
    <p class="muted" style="margin:8px 0 0;font-size:14px">${isClaim?t.claim_sub:t.add_sub}</p>
    <form id="mf">
      ${isClaim?`<label for="m_iu">${t.your_profile}</label><input id="m_iu" value="${o?esc(fullName(o))+" · IU "+String(o.iu).padStart(5,"0"):""}" placeholder="${t.ph_profile}" required>`:""}
      <label for="m_mail">${t.email}</label><input id="m_mail" type="email" required placeholder="name@example.com">
      <div id="mok"></div>
      <div class="row"><button class="btn" type="button" id="mclose">${t.close}</button><button class="btn primary" type="submit">${t.send}</button></div>
    </form></div></div>`;
  $("#mclose").onclick=closeModal;
  $("#scrim").onclick=e=>{if(e.target.id==="scrim")closeModal();};
  $("#mf").onsubmit=async e=>{
    e.preventDefault();
    const btn=$("#mf").querySelector('button[type="submit"]');
    btn.disabled=true;
    $("#mok").innerHTML=`<div class="ok">${t.st_saving}</div>`;
    const sub={kind:"claim",iu:o?o.iu:null,who:$("#m_iu").value.trim(),email:$("#m_mail").value.trim()};
    try{
      await saveSubmission(sub,[]);
      $("#mok").innerHTML=`<div class="ok">${subT().ok}</div>`;
      btn.remove(); modalDone();
    }catch(err){
      btn.disabled=false;
      if(err&&err.code==="no_store"&&typeof SB!=="undefined"&&SB){
        $("#mok").innerHTML=`<div class="ok">${t.st_nostore}<div style="margin-top:10px"><button class="btn" type="button" id="mSignin">${authT().in}</button></div></div>`;
        $("#mSignin").onclick=()=>openAuthModal();
      }else $("#mok").innerHTML=`<div class="ok">${subErr(t,err)}</div>`;
    }
  };
  modalOpened();
}
const SUB_T={ru:{ok:"Отправлено куратору на проверку. Он свяжется с вами по указанному адресу, если понадобятся уточнения."},
             en:{ok:"Sent to the curator for review. They will write to the address you gave if anything needs clarifying."}};
const subT=()=>SUB_T[LANG]||SUB_T.en;
/* ---------- Contributions store (Supabase) ----------
   submissions            one row per submission: uid (author), status, at, data (jsonb)
   approved               accepted "I worked here" entries, readable by everyone
   editors                uids allowed to review submissions (the curators)
   profiles               uid -> display name
   storage bucket uploads private files attached to submissions
   The shim below keeps the small document API the rest of the page already uses,
   so views and handlers stay unchanged. Keys live in config.js. */
const CAP={db:null,user:null,assets:null,uid:null,admin:false,ready:false};
let APPROVED=[], MINE=[];
let SB=null;
const SBCFG=window.SUPABASE_CONFIG||{};
const BUCKET="uploads";
const liveRoute=()=>{const h=ROUTES.parse(location.pathname,location.hash);return /^e\d+$/.test(h)||h==="inbox";};
const refresh=()=>{if(liveRoute())route(true);};

const toDoc=r=>Object.assign({},r.data||{},{id:r.id,status:r.status,at:Number(r.at)||0,by:r.uid,reviewedAt:r.reviewed_at?Number(r.reviewed_at):undefined,reviewer:r.reviewer||undefined});
const toAppr=r=>Object.assign({},r.data||{},{id:r.id,at:Number(r.at)||0,from:r.from_path||undefined});
const asSnap=list=>({docs:list.map(x=>({id:x.id,data(){const c=Object.assign({},x);delete c.id;return c;}}))});
const dbFail=e=>({code:/row-level|permission|denied|42501/i.test(String((e&&(e.code||e.message))||""))?"invalid_argument":"fail"});
const idSnap=ids=>({docs:ids.map(id=>({id,data:()=>({})}))});

/* initial load + realtime; returns an unsubscribe function */
function supaLive(key,table,load){
  let stop=false;
  const run=()=>{if(!stop)Promise.resolve(load()).catch(()=>{});};
  run();
  const ch=SB.channel("rt-"+key).on("postgres_changes",{event:"*",schema:"public",table},run).subscribe();
  return ()=>{stop=true;try{SB.removeChannel(ch);}catch(_){}};
}

function supaDb(){
  const mine=async uid=>{const {data,error}=await SB.from("submissions").select("*").eq("uid",uid).order("at",{ascending:false});if(error)throw error;return (data||[]).map(toDoc);};
  const all=async()=>{const {data,error}=await SB.from("approved").select("*");if(error)throw error;return (data||[]).map(toAppr);};
  const uids=async()=>{const {data,error}=await SB.from("submissions").select("uid");if(error)throw error;return [...new Set((data||[]).map(r=>r.uid))];};
  return {
    collection(path){
      if(path==="approved") return {
        async get(){return asSnap(await all());},
        async add(doc){const {error}=await SB.from("approved").insert({at:doc.at||Date.now(),from_path:doc.from||null,data:doc});if(error)throw dbFail(error);},
        onSnapshot(cb,err){return supaLive("approved","approved",async()=>{try{cb(asSnap(await all()));}catch(e){if(err)err(e);}});}
      };
      if(path==="inbox") return {
        async get(){return idSnap(await uids());},
        onSnapshot(cb,err){return supaLive("inbox","submissions",async()=>{try{cb(idSnap(await uids()));}catch(e){if(err)err(e);}});}
      };
      const mi=/^inbox\/([^/]+)\/items$/.exec(path);
      if(mi){const uid=mi[1];return {
        async get(){return asSnap(await mine(uid));},
        async add(doc){const {error}=await SB.from("submissions").insert({uid,status:doc.status||"pending",at:doc.at||Date.now(),data:doc});if(error)throw dbFail(error);},
        onSnapshot(cb,err){return supaLive("items-"+uid,"submissions",async()=>{try{cb(asSnap(await mine(uid)));}catch(e){if(err)err(e);}});}
      };}
      return {async get(){return asSnap([]);},async add(){throw {code:"fail"};},onSnapshot(){return ()=>{};}};
    },
    doc(path){
      const md=/^inbox\/[^/]+\/items\/([^/]+)$/.exec(path);
      const ma=/^approved\/([^/]+)$/.exec(path);
      return {
        async set(){/* submitter markers are derived from submissions */},
        async update(patch){
          if(!md) return;
          const row={}, rest={};
          for(const k in patch){
            if(k==="status") row.status=patch[k];
            else if(k==="reviewedAt") row.reviewed_at=patch[k];
            else if(k==="reviewer") row.reviewer=patch[k]||null;
            else rest[k]=patch[k];
          }
          if(Object.keys(rest).length){const {data}=await SB.from("submissions").select("data").eq("id",md[1]).single();row.data=Object.assign({},(data&&data.data)||{},rest);}
          const {error}=await SB.from("submissions").update(row).eq("id",md[1]);if(error)throw dbFail(error);
        },
        async delete(){if(!ma)return;const {error}=await SB.from("approved").delete().eq("id",ma[1]);if(error)throw dbFail(error);}
      };
    }
  };
}

function supaUser(){
  return {
    async id(){const {data}=await SB.auth.getUser();return data&&data.user?data.user.id:null;},
    async canEdit(){const {data}=await SB.auth.getUser();const u=data&&data.user;if(!u)return false;const r=await SB.from("editors").select("uid").eq("uid",u.id).maybeSingle();return !!(r&&r.data);},
    async profiles(ids){const out={};if(!ids||!ids.length)return out;const {data}=await SB.from("profiles").select("uid,name").in("uid",ids);(data||[]).forEach(p=>{out[p.uid]={name:p.name};});return out;}
  };
}

function supaAssets(){
  return {async upload(file,opt){
    const type=(opt&&opt.type)||file.type;
    const safe=(file.name||"file").replace(/[^\w.\-]+/g,"_").slice(-80);
    const path=(CAP.uid||"anon")+"/"+Date.now()+"-"+safe;
    const {error}=await SB.storage.from(BUCKET).upload(path,file,{contentType:type,upsert:false});
    if(error) throw {code:"no_assets"};
    let url="";
    try{const sg=await SB.storage.from(BUCKET).createSignedUrl(path,60*60*24*365);if(sg&&sg.data)url=sg.data.signedUrl;}catch(_){}
    return {id:path,url,contentType:type,sizeBytes:file.size};
  }};
}

/* ---------- sign in (magic link) ---------- */
const AUTH_T={
  ru:{in:"Войти",out:"Выйти",title:"Вход для судей",sub:"Введите email — пришлём ссылку для входа. Пароль не нужен.",send:"Прислать ссылку",sent:"Письмо отправлено. Откройте ссылку из письма на этом же устройстве.",fail:"Не удалось отправить письмо. Проверьте адрес и попробуйте ещё раз."},
  en:{in:"Sign in",out:"Sign out",title:"Sign in",sub:"Enter your email and we’ll send you a sign-in link. No password needed.",send:"Send the link",sent:"Email sent. Open the link from the message on this device.",fail:"Could not send the email. Check the address and try again."}
};
const authT=()=>AUTH_T[LANG]||AUTH_T.en;
function authBtn(){
  /* two copies of the button: #authBtn in the header (desktop) and .navauth in the menu panel (mobile, curator 18.11.2026) */
  document.querySelectorAll("#authBtn,.navauth").forEach(b=>{
    if(!SB){b.hidden=true;return;}
    b.hidden=false;
    b.textContent=CAP.uid?authT().out:authT().in;
    b.onclick=async()=>{if(CAP.uid){b.disabled=true;try{await SB.auth.signOut();}catch(_){}b.disabled=false;}else openAuthModal();};
  });
}
function openAuthModal(){
  const a=authT(), t=T();
  $("#modalRoot").innerHTML=`<div class="scrim" id="scrim"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="amt">
    <h2 id="amt">${a.title}</h2>
    <p class="muted" style="margin:8px 0 0;font-size:14px">${a.sub}</p>
    <form id="af">
      <label for="a_mail">${t.email}</label><input id="a_mail" type="email" required placeholder="name@example.com" autocomplete="email">
      <div id="aok"></div>
      <div class="row"><button class="btn" type="button" id="aclose">${t.close}</button><button class="btn primary" type="submit" id="asend">${a.send}</button></div>
    </form></div></div>`;
  $("#aclose").onclick=closeModal;
  $("#scrim").onclick=e=>{if(e.target.id==="scrim")closeModal();};
  $("#af").onsubmit=async e=>{
    e.preventDefault();
    const btn=$("#asend");btn.disabled=true;
    try{
      const {error}=await SB.auth.signInWithOtp({email:$("#a_mail").value.trim(),options:{emailRedirectTo:location.origin+location.pathname}});
      if(error)throw error;
      $("#aok").innerHTML=`<div class="ok">${a.sent}</div>`;modalDone();
    }catch(_){btn.disabled=false;$("#aok").innerHTML=`<div class="ok">${a.fail}</div>`;}
  };
  modalOpened();
}
if(typeof chrome==="function"){const chrome0=chrome;chrome=function(r){chrome0(r);try{authBtn();}catch(_){}};}

/* ---------- boot ---------- */
let apSub=null, mineSub=null;
function wireStreams(){
  if(!CAP.db) return;
  if(!apSub) apSub=CAP.db.collection("approved").onSnapshot(s=>{APPROVED=s.docs.map(d=>({id:d.id,...d.data()}));refresh();},()=>{});
  if(mineSub){mineSub();mineSub=null;}
  MINE=[];
  if(CAP.uid) mineSub=CAP.db.collection("inbox/"+CAP.uid+"/items").onSnapshot(s=>{MINE=s.docs.map(d=>({id:d.id,...d.data()}));refresh();},()=>{});
}
/* Switch the curator flag and reload at most once per tab for each target state: a check that fails
   while the session is still being restored must not make the page reload again and again. */
const selFlip=on=>{try{const had=localStorage.getItem(SEL_ALL_KEY)==="1",want=on?"on":"off";
  if(on===had||sessionStorage.getItem("umpires_sel_rl")===want)return;
  sessionStorage.setItem("umpires_sel_rl",want);
  if(on)localStorage.setItem(SEL_ALL_KEY,"1");else localStorage.removeItem(SEL_ALL_KEY);
  location.reload();}catch(_){}};
async function syncSession(ev){
  CAP.uid=await CAP.user.id();
  CAP.admin=CAP.uid?await CAP.user.canEdit():false;
  /* on: only a confirmed editor; off: only an explicit sign-out */
  if(CAP.admin)selFlip(true);else if(ev==="SIGNED_OUT")selFlip(false);
  if(CAP.admin){try{const s=localStorage.getItem("umpires_lang");if(s==="en"||s==="ru")LANG=s;}catch(_){}}else LANG="en";
}
(async()=>{
  const KEY=SBCFG.anonKey||SBCFG.key||"";
  if(!SBCFG.url||!KEY||!window.supabase||!window.supabase.createClient){CAP.ready=true;authBtn();return;}
  SB=window.supabase.createClient(SBCFG.url,KEY,{auth:{flowType:"pkce",detectSessionInUrl:true,persistSession:true,autoRefreshToken:true}});
  CAP.db=supaDb();CAP.user=supaUser();CAP.assets=supaAssets();
  try{await syncSession();}catch(_){}
  CAP.ready=true;
  wireStreams();
  SB.auth.onAuthStateChange(async ev=>{try{await syncSession(ev);}catch(_){}wireStreams();authBtn();chrome(curRoute);refresh();});
  authBtn();chrome(curRoute);refresh();
})();
const evMatch=(x,e)=>x.ev===e.name; /* by name: event indices shift when new selections arrive */
const MIME={pdf:"application/pdf",csv:"text/csv",txt:"text/plain",jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png"};
async function saveSubmission(sub,files){
  const t=T();
  if(!CAP.db||!CAP.uid) throw {code:"no_store"};
  const up=[];
  for(const f of files){
    const ext=(f.name.split(".").pop()||"").toLowerCase(), type=MIME[ext];
    if(!type) throw {code:"bad_type",file:f.name};
    if(!CAP.assets) throw {code:"no_assets"};
    const r=await CAP.assets.upload(f,{type});
    up.push({id:r.id,url:r.url,name:f.name,type:r.contentType,size:r.sizeBytes});
  }
  const doc={...sub,files:up,status:"pending",at:Date.now(),by:CAP.uid};
  await CAP.db.collection("inbox/"+CAP.uid+"/items").add(doc);
  await CAP.db.doc("inbox/"+CAP.uid).set({lastAt:Date.now()});
}
const subErr=(t,e)=>e&&e.code==="no_store"?t.st_nostore:e&&e.code==="bad_type"?t.st_badtype(esc(e.file)):e&&e.code==="invalid_argument"?t.st_noright:e&&e.code==="no_assets"?t.st_noassets:t.st_fail;

/* Поиск официального лица по номеру для формы «Add officials» (куратор 27.11.2026).
   Девять чисел встречаются и как номер IU, и как номер IR — у разных людей, поэтому
   без приставки такое число считается неоднозначным, и форма просит написать IU или IR. */
function findOfficial(q){
  const txt=String(q).trim(), pre=/^(iu|ir)\b/i.exec(txt), n=+txt.replace(/\D/g,"");
  if(!n) return null;
  const byIU=BYIU.get(n)||EXTRA.find(x=>x.iuX===n&&x.asg.length);
  const byIR=REFS.find(x=>x.ir===n);
  const kind=pre?pre[1].toLowerCase():"";
  if(kind==="iu") return byIU?{p:byIU,kind:"iu",n}:null;
  if(kind==="ir") return byIR?{p:byIR.o||byIR,kind:"ir",n}:null;
  if(byIU&&byIR&&(byIR.o||byIR)!==byIU) return {amb:true,n};
  if(byIU) return {p:byIU,kind:"iu",n};
  if(byIR) return {p:byIR.o||byIR,kind:"ir",n};
  return null;
}
const offAssoc=p=>p.c?p.c.name:(p.cname||p.code||"");
/* Event contributions: upload a list of local umpires / "I worked at this tournament". */
function openEvModal(kind,ei,cty){
  if(kind==="sel")return openSelModal(ei);
  const t=T(), e=cty?null:EVENTS[ei], up=kind==="loc";
  const roles=[["umpire",t.as_umpire_cap],...ROLES.map(r=>[r[0],r[0]])];
  $("#modalRoot").innerHTML=`<div class="scrim" id="scrim"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt">
    <h2 id="mt">${cty?t.c_up_title:up?t.loc_upload:t.loc_was}</h2>
    <p class="muted" style="margin:8px 0 0;font-size:14px"><b>${cty?esc(cty.name)+" · "+cty.code:esc(evName(e))}</b>${cty?"":" · "+fmtRange(e.s,e.e)}</p>
    <p class="muted" style="margin:6px 0 0;font-size:14px">${cty?t.c_up_sub:up?t.loc_up_sub:t.loc_was_sub}</p>
    <form id="mf">
      ${up?`<label for="m_file">${t.loc_file}</label><input id="m_file" type="file" multiple accept=".pdf,.csv,.txt,.jpg,.jpeg,.png" required><p class="muted" style="font-size:12px;margin:6px 0 0">${t.loc_types}</p>
      <label for="m_kind">${t.loc_kind}</label><select id="m_kind">${(cty?t.c_kinds:t.loc_kinds).map(k=>`<option>${k}</option>`).join("")}</select>`
      :`<label for="m_who">${t.your_profile}</label><input id="m_who" placeholder="${t.ph_profile}" required>
      <label for="m_role">${t.loc_role}</label><select id="m_role">${roles.map(([v,l])=>`<option value="${v}">${l}</option>`).join("")}</select>
      <div class="two"><div><label for="m_ds">${t.loc_from}</label><input id="m_ds" type="date" min="${e.s}" max="${e.e}" value="${e.s}" required></div><div><label for="m_de">${t.loc_to}</label><input id="m_de" type="date" min="${e.s}" max="${e.e}" value="${e.e}" required></div></div>`}
      <label for="m_note">${t.loc_comment}</label><textarea id="m_note" placeholder="${cty?t.c_ph:up?t.loc_ph_up:t.loc_ph_was}"></textarea>
      <label for="m_mail">${t.email}</label><input id="m_mail" type="email" required placeholder="name@example.com">
      <p class="muted" style="font-size:12px;margin:10px 0 0">${up?t.loc_privacy:t.loc_check}</p>
      <div id="mok"></div>
      <div class="row"><button class="btn" type="button" id="mclose">${t.close}</button><button class="btn primary" type="submit">${t.send}</button></div>
    </form></div></div>`;
  $("#mclose").onclick=closeModal;
  $("#scrim").onclick=ev=>{if(ev.target.id==="scrim")closeModal();};
  const ds=$("#m_ds"),de=$("#m_de"); if(ds&&de){ds.onchange=()=>{de.min=ds.value;if(de.value<ds.value)de.value=ds.value;};}
  $("#mf").onsubmit=async ev=>{ev.preventDefault();
    const btn=$("#mf button[type=submit]");btn.disabled=true;btn.textContent=t.st_saving;
    const v=id=>{const x=$("#"+id);return x?x.value.trim():"";};
    const sub=cty?{kind:"loc",cc:cty.code,ev:cty.name,docType:v("m_kind"),note:v("m_note"),email:v("m_mail")}:up?{kind:"loc",ei:e.i,ev:e.name,docType:v("m_kind"),note:v("m_note"),email:v("m_mail")}
      :{kind:"was",ei:e.i,ev:e.name,who:v("m_who"),role:v("m_role"),ds:v("m_ds"),de:v("m_de"),note:v("m_note"),email:v("m_mail")};
    try{await saveSubmission(sub,up?[...$("#m_file").files]:[]);
      $("#mok").innerHTML=`<div class="ok">${t.st_saved}</div>`;$("#mf").querySelectorAll("input,select,textarea").forEach(x=>x.disabled=true);btn.remove();modalDone();}
    catch(err){$("#mok").innerHTML=`<div class="ok" style="background:var(--gb-soft)">${subErr(t,err)}</div>`;btn.disabled=false;btn.textContent=t.send;}
  };
  modalOpened();
}
/* "We are looking for selections data" → add officials to this tournament: one by one (name, association, role) or a file with a list.
   Both go to the curator's inbox as a "loc" item (typed rows are written into the note), so the existing review flow handles them (curator 14.11.2026) */
/* Открыт без турнира (ссылка «Contribute» на главной) — турнир выбирается в самой форме,
   списком всех турниров сайта, от последних к ранним по дате окончания. */
/* Кого можно предложить к удалению: судьи и остальные официальные лица этого турнира,
   с номером там, где он известен, — по одному имени за заявку (правило владельца). */
function delOpts(e){
  if(!e) return [];
  const num=p=>p?(p.isRef?(p.ir?"IR "+String(p.ir).padStart(5,"0"):""):(p.iu||p.iuX?String(p.iu||p.iuX).padStart(5,"0"):"")):"";
  const out=[];
  e.ump.forEach((u,i)=>out.push(["u"+i,[num(u.p),fullName(u.p),"— Umpire"].filter(Boolean).join(" ")]));
  e.ref.forEach((r,i)=>out.push(["r"+i,[r.p?num(r.p):"",r.p?fullName(r.p):(r.name||"—"),"— "+r.role].filter(Boolean).join(" ")]));
  return out;
}
function openSelModal(ei){
  const t=T();let e=EVENTS[ei]||null;const pick=!e;let mode="one";const seg=(attr,val,cur,label)=>`<button type="button" role="tab" data-${attr}="${val}" aria-selected="${cur===val}">${label}</button>`;
  const roles=[["umpire",t.as_umpire_cap],...ROLES.map(r=>[r[0],r[0]])];
  const row=()=>`<div class="selrow"><input class="s_id" placeholder="${t.sel_id_ph}" aria-label="${t.sel_id}" autocomplete="off" maxlength="12"><input class="s_name" placeholder="${t.sel_name}" aria-label="${t.sel_name}"><input class="s_ass" placeholder="${t.sel_assoc}" aria-label="${t.sel_assoc}" maxlength="40"><select class="s_role" aria-label="${t.loc_role}">${roles.map(([v,l])=>`<option value="${v}">${esc(l)}</option>`).join("")}</select><div class="selhint" role="status" hidden></div></div>`;
  $("#modalRoot").innerHTML=`<div class="scrim" id="scrim"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt">
    <h2 id="mt">${pick?t.sel_title_any:t.sel_title}</h2>
    ${pick?"":`<p class="muted" style="margin:8px 0 0;font-size:14px"><b>${esc(evName(e))}</b> · ${fmtRange(e.s,e.e)}</p>`}
    <div class="tabs" role="tablist" style="margin-top:14px">${seg("smode","one",mode,t.sel_one)}${seg("smode","file",mode,t.sel_file)}${pick?"":seg("smode","del",mode,t.sel_del)}</div>
    <form id="mf">
      ${pick?`<label for="s_ev">${t.sel_ev}</label><select id="s_ev" required><option value="">${t.sel_ev_ph}</option>${EV_SHOWN.slice().sort((a,b)=>b.e.localeCompare(a.e)||b.s.localeCompare(a.s)).map(v=>`<option value="${v.i}">${esc(evName(v))} · ${fmtRange(v.s,v.e)}</option>`).join("")}</select>`:""}
      <div id="s_one"><label>${t.sel_list}</label><p class="muted" style="font-size:12px;margin:0 0 2px">${t.sel_mod_note}</p><div id="s_rows">${row()}${row()}${row()}</div>
        <button type="button" class="btn" id="s_more" style="margin-top:8px">+ ${t.sel_more}</button></div>
      ${pick?"":`<div id="s_del" hidden>
        ${delOpts(e).length?`<label for="d_who">${t.sel_del_who}</label><select id="d_who"><option value="">${t.sel_del_ph}</option>${delOpts(e).map(([v,l])=>`<option value="${esc(v)}">${esc(l)}</option>`).join("")}</select>`:""}
        <p class="muted" style="font-size:12px;margin:6px 0 0">${t.sel_del_note}</p></div>`}
      <div id="s_file" hidden><label for="m_file">${t.loc_file}</label><input id="m_file" type="file" multiple accept=".pdf,.csv,.txt,.jpg,.jpeg,.png"><p class="muted" style="font-size:12px;margin:6px 0 0">${t.loc_types}</p>
        <label for="m_kind">${t.loc_kind}</label><select id="m_kind">${t.loc_kinds.map(k=>`<option>${k}</option>`).join("")}</select></div>
      <label for="m_note">${t.loc_comment}</label><textarea id="m_note" placeholder="${t.loc_ph_up}"></textarea>
      <label for="m_mail">${t.email}</label><input id="m_mail" type="email" required placeholder="name@example.com">
      <p class="muted" style="font-size:12px;margin:10px 0 0">${t.loc_privacy}</p>
      <div id="mok"></div>
      <div class="row"><button class="btn" type="button" id="mclose">${t.close}</button><button class="btn primary" type="submit">${t.send}</button></div>
    </form></div></div>`;
  $("#mclose").onclick=closeModal;
  $("#scrim").onclick=ev=>{if(ev.target.id==="scrim")closeModal();};
  /* Номер — первое поле строки: по знакомому номеру имя и ассоциация подставляются и
     запираются (их больше не надо набирать руками), роль остаётся за отправителем — она
     про этот турнир, а не про человека. Незнакомый номер принимается с пометкой. */
  const fillRow=r=>{
    const id=r.querySelector(".s_id"),nm=r.querySelector(".s_name"),as=r.querySelector(".s_ass"),ro=r.querySelector(".s_role"),h=r.querySelector(".selhint");
    const lock=on=>[nm,as].forEach(x=>{x.readOnly=on;x.classList.toggle("lk",on);});
    const drop=()=>{if(r.dataset.auto){nm.value="";as.value="";delete r.dataset.auto;}lock(false);delete r.dataset.known;};
    const q=id.value.trim();
    if(!q){drop();h.hidden=true;h.className="selhint";return;}
    const f=findOfficial(q);
    if(f&&f.amb){drop();h.hidden=false;h.className="selhint warn";h.textContent=t.sel_id_amb(f.n);return;}
    if(f){nm.value=fullName(f.p);as.value=offAssoc(f.p);r.dataset.auto="1";r.dataset.known="1";lock(true);
      if(!r.dataset.rtouch)ro.value=f.kind==="ir"?"Referee":"umpire";
      h.hidden=false;h.className="selhint found";h.textContent=t.sel_id_ok(fullName(f.p),offAssoc(f.p));return;}
    drop();h.hidden=false;h.className="selhint warn";h.textContent=t.sel_id_new;
  };
  $("#s_rows").addEventListener("input",ev=>{if(ev.target.classList.contains("s_id"))fillRow(ev.target.closest(".selrow"));});
  $("#s_rows").addEventListener("change",ev=>{if(ev.target.classList.contains("s_role"))ev.target.closest(".selrow").dataset.rtouch="1";});
  $("#s_more").onclick=()=>{$("#s_rows").insertAdjacentHTML("beforeend",row());const l=[...document.querySelectorAll("#s_rows .s_id")].pop();if(l)l.focus();};
  const noteEl=$("#m_note"), notePh=noteEl?noteEl.placeholder:"";
  document.querySelectorAll("[data-smode]").forEach(b=>b.onclick=()=>{mode=b.dataset.smode;document.querySelectorAll("[data-smode]").forEach(x=>x.setAttribute("aria-selected",x===b));
    $("#s_one").hidden=mode!=="one";$("#s_file").hidden=mode!=="file";if($("#s_del"))$("#s_del").hidden=mode!=="del";
    if(noteEl)noteEl.placeholder=mode==="del"?t.sel_del_why:notePh;$("#mok").innerHTML="";});
  $("#mf").onsubmit=async ev=>{ev.preventDefault();
    const v=id=>{const x=$("#"+id);return x?x.value.trim():"";};
    const all=[...document.querySelectorAll("#s_rows .selrow")].map(r=>({id:r.querySelector(".s_id").value.trim(),n:r.querySelector(".s_name").value.trim(),a:r.querySelector(".s_ass").value.trim(),r:r.querySelector(".s_role").value,known:r.dataset.known==="1"}));
    const rows=all.filter(x=>x.id||x.n);
    const files=mode==="file"?[...$("#m_file").files]:[];
    if(pick){const sv=v("s_ev");e=sv===""?null:(EVENTS[+sv]||null);if(!e){$("#mok").innerHTML=`<div class="ok" style="background:var(--gb-soft)">${t.sel_need_ev}</div>`;return;}}
    if(mode==="one"&&!rows.length){$("#mok").innerHTML=`<div class="ok" style="background:var(--gb-soft)">${t.sel_need}</div>`;return;}
    if(mode==="one"&&rows.some(x=>!x.id||!x.n)){$("#mok").innerHTML=`<div class="ok" style="background:var(--gb-soft)">${t.sel_need_id}</div>`;return;}
    if(mode==="file"&&!files.length){$("#mok").innerHTML=`<div class="ok" style="background:var(--gb-soft)">${t.sel_need_f}</div>`;return;}
    if(mode==="del"&&!v("d_who")&&!v("m_note")){$("#mok").innerHTML=`<div class="ok" style="background:var(--gb-soft)">${t.sel_del_need}</div>`;return;}
    const btn=$("#mf button[type=submit]");btn.disabled=true;btn.textContent=t.st_saving;
    const list=rows.map(x=>`${x.id}${x.known?"":" (ID unknown — needs review)"} — ${x.n}${x.a?" ("+x.a+")":""} — ${x.r==="umpire"?"Umpire":x.r}`).join("\n");
    const who=mode==="del"&&$("#d_who")?($("#d_who").selectedOptions[0]||{}).textContent||"":"";
    const sub=mode==="one"?{kind:"loc",ei:e.i,ev:e.name,docType:"Typed list",rows,needsCheck:rows.some(x=>!x.known),note:list+(v("m_note")?"\n\n"+v("m_note"):""),email:v("m_mail")}
      :mode==="del"?{kind:"del",ei:e.i,ev:e.name,docType:"Removal request",whoKey:v("d_who"),who:v("d_who")?who:"",needsCheck:true,note:(v("d_who")?"Remove: "+who+"\n\n":"")+v("m_note"),email:v("m_mail")}
      :{kind:"loc",ei:e.i,ev:e.name,docType:v("m_kind"),note:v("m_note"),email:v("m_mail")};
    try{await saveSubmission(sub,files);
      $("#mok").innerHTML=`<div class="ok">${t.st_saved}</div>`;$("#mf").querySelectorAll("input,select,textarea,button:not(#mclose)").forEach(x=>x.disabled=true);document.querySelectorAll("[data-smode]").forEach(x=>x.disabled=true);btn.remove();modalDone();}
    catch(err){$("#mok").innerHTML=`<div class="ok" style="background:var(--gb-soft)">${subErr(t,err)}</div>`;btn.disabled=false;btn.textContent=t.send;}
  };
  modalOpened();
}
/* Dialogs (curator 14.11.2026): focus moves into the dialog, the rest of the page goes inert while it is
   open, and focus returns to whatever opened it. Four dialogs share this, so they behave alike. */
const HAS_INERT="inert" in HTMLElement.prototype;
const MFOC='a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
let modalPrev=null;
const bgInert=on=>[...document.body.children].forEach(el=>{
  if(el.id==="modalRoot"||el.tagName==="SCRIPT")return;
  if(HAS_INERT){el.inert=on;return;}
  if(on)el.setAttribute("aria-hidden","true");else el.removeAttribute("aria-hidden");});
function modalOpened(){
  if(!modalPrev)modalPrev=document.activeElement; /* a dialog opened from a dialog keeps the first trigger */
  bgInert(true);
  document.documentElement.style.overflow="hidden";
  const box=$("#modalRoot .modal"); if(!box)return;
  const h=box.querySelector("h2,h3");
  if(h){h.tabIndex=-1;h.focus();}else{const f=box.querySelector(MFOC);if(f)f.focus();}
  box.addEventListener("keydown",e=>{ /* keep Tab inside: with inert alone the cycle still passes through the page body */
    if(e.key!=="Tab")return;
    const f=[...box.querySelectorAll(MFOC)].filter(x=>x.offsetParent!==null); if(!f.length)return;
    const a=document.activeElement,first=f[0],last=f[f.length-1];
    if(e.shiftKey&&(a===first||a===h)){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&a===last){e.preventDefault();first.focus();}});
}
/* after a successful send the submit button is removed, so focus would fall to the page: hold it on the reply */
function modalDone(){const k=$("#modalRoot .ok");if(k){k.tabIndex=-1;k.focus();}}
function closeModal(){
  const root=$("#modalRoot"); if(!root.firstChild){modalPrev=null;return;}
  root.innerHTML="";
  bgInert(false);
  document.documentElement.style.overflow="";
  if(modalPrev&&modalPrev.focus&&document.body.contains(modalPrev))modalPrev.focus();
  modalPrev=null;
}
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal();});

/* ---------- chrome + router ---------- */
let curRoute="home";
/* hamburger (curator 13.11.2026) */
{const bar=document.querySelector(".bar"),bt=document.getElementById("burger");
  const set=o=>{bar.classList.toggle("open",o);bt.setAttribute("aria-expanded",o);};
  bt.addEventListener("click",e=>{e.stopPropagation();set(!bar.classList.contains("open"));});
  document.addEventListener("click",e=>{if(bar.classList.contains("open")&&!bar.contains(e.target))set(false);});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&bar.classList.contains("open")){set(false);bt.focus();}});
  addEventListener("hashchange",()=>set(false));}
function chrome(r){
  const t=T();
  document.documentElement.lang=LANG;
  const umpR=["umpires","blue","gold","white","updates","graph","selections"].includes(r);
  $("#nav").innerHTML=`<div class="navc"><span class="navtt">Table Tennis</span><div class="dd"><button type="button" class="ddb" aria-haspopup="true" aria-expanded="false"${umpR?' aria-current="page"':""}>${t.nav_ump_menu}<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="ddm" hidden><a href="#gold" data-r="gold">${t.dd_gold}</a><a href="#blue" data-r="blue">${t.dd_blue}</a><a href="#white" data-r="white">${t.dd_white}</a><a href="#umpires" data-r="umpires" class="ddall">${t.dd_all}</a><a href="#selections" data-r="selections">${t.dd_sel}</a><a href="#updates" data-r="updates">${t.dd_updates}</a><a href="#graph" data-r="graph" class="ddnet"><svg class="netico" viewBox="2.8 3.8 18.4 17.4" fill="none" aria-hidden="true"><path d="M12 12 5 6M12 12 19 7M12 12 12 19" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="12" r="3" fill="currentColor"/><circle cx="5" cy="6" r="2.2" fill="currentColor"/><circle cx="19" cy="7" r="2.2" fill="currentColor"/><circle cx="12" cy="19" r="2.2" fill="currentColor"/></svg>${t.nav_graph}</a></div></div><a href="#referees" data-r="referees">${t.nav_refs}</a><a href="#events" data-r="events">${t.nav_events}</a><a href="#countries" data-r="countries">${t.nav_countries}</a></div><a href="#olympics" data-r="olympics">${LANG==="ru"?"Олимпиады":"Olympics"}</a><div class="navft">${themeSw()}<button class="btn navauth" type="button" hidden></button></div>`; /* .navft: on mobile the theme switch and Sign in/out share the bottom row of the open menu (curator 18.11.2026) */
  document.querySelectorAll("#nav a").forEach(a=>{if(a.dataset.r===r)a.setAttribute("aria-current","page");});
  {const dd=$("#nav .dd"),b=dd.querySelector(".ddb"),m=dd.querySelector(".ddm");let tm=0;
   const open=v=>{clearTimeout(tm);m.hidden=!v;b.setAttribute("aria-expanded",v);};
   b.onclick=e=>{e.stopPropagation();open(e.pointerType==="mouse"?true:m.hidden);};
   dd.onpointerenter=e=>{if(e.pointerType==="mouse")open(true);};
   dd.onpointerleave=e=>{if(e.pointerType==="mouse"){clearTimeout(tm);tm=setTimeout(()=>open(false),180);}};
   m.onclick=()=>open(false);
   dd.onkeydown=e=>{if(e.key==="Escape"){open(false);b.focus();}};
   if(!window._ddDoc){window._ddDoc=1;document.addEventListener("click",e=>{const d=document.querySelector("#nav .dd");if(d&&!d.contains(e.target)){const mm=d.querySelector(".ddm");if(mm&&!mm.hidden){mm.hidden=true;d.querySelector(".ddb").setAttribute("aria-expanded","false");}}});}}
  $("#claimBtn").textContent=t.claim; $("#claimBtn").hidden=true; /* no "That's me" in the header on any page; the profile keeps its own button (curator 13.11.2026) */
  $("#ft1").innerHTML=esc(t.foot1)+` · <a href="#methodology">${t.meth_h}</a>`; $("#ft2").innerHTML=CAP.admin?esc(t.foot2)+` · <a href="#inbox">${t.st_inbox}</a> · <span class="ftlang" role="group" aria-label="Language"><button type="button" data-lang="en" aria-pressed="${LANG==="en"}">EN</button><button type="button" data-lang="ru" aria-pressed="${LANG==="ru"}">RU</button></span>`:"";
  /* Меню и подвал рисует эта функция, и её зовут заново после проверки
     сессии Supabase (onAuthStateChange) — уже после route(). Без этого
     вызова ссылки меню оставались бы хешевыми на разложенных видах. */
  pathifyLinks(document.body);
}
/* breadcrumbs on every page except home (curator 13.11.2026): Home → section → item, separated by arrows; the last item is plain text */
const crumbs=items=>`<nav class="crumbs" aria-label="Breadcrumb">${[[T().crumb_home,"#home"],...items].map(([l,h],i,a)=>h&&i<a.length-1?`<a href="${h}">${esc(l)}</a>`:`<span>${esc(l)}</span>`).join(`<span class="sep" aria-hidden="true" style="margin:0 .45em">→</span>`)}</nav>`;
let PREV_PAGE=""; /* last non-profile page: a profile opened from Referees gets Home → Referees → country → name (curator 13.11.2026) */
/* <head> считается по маршруту, а не стоит прибитым в index.html: заголовок,
   описание, canonical и og:* обновляются при каждом переходе. Строки даёт
   ROUTES.head() — те же, что запишет в статический HTML генератор страниц
   (этап 1), иначе у одной страницы было бы два разных описания.
   Мета-тег robots здесь не трогаем: в index.html стоит noindex до запуска,
   и снять его — отдельное решение владельца. */
const h1Text=html=>{const m=/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html);return m?m[1].replace(/<[^>]+>/g,"").replace(/&amp;/g,"&").replace(/\s+/g," ").trim():"";};
function setMeta(attr,name,val){
  let el=document.head.querySelector(`meta[${attr}="${name}"]`);
  if(!el){if(!val)return;el=document.createElement("meta");el.setAttribute(attr,name);document.head.appendChild(el);}
  el.setAttribute("content",val);
}
function applyHead(h,html,isHome,subj){
  const d=ROUTES.head({key:isHome?"home":h,h1:isHome?"":h1Text(html),countryTitle:T().meta_country,
                       country:subj?((subj.c&&subj.c.name)||subj.cname||""):"",
                       isReferee:!!(subj&&subj.isRef)});
  document.title=d.title;
  setMeta("name","description",d.description);
  setMeta("property","og:title",d.title);
  setMeta("property","og:description",d.description);
  setMeta("property","og:url",d.url);
  setMeta("property","og:image:alt",d.title);
  const c=document.head.querySelector('link[rel="canonical"]');
  if(c)c.href=d.canonical;
}
function route(keepScroll){
  const h=ROUTES.parse(location.pathname,location.hash);
  /* Пришли по старой хешевой ссылке, а страница этого вида уже разложена —
     показываем в адресной строке путь. Вид, которого генератор не выпускает,
     остаётся на хеше: путь отдал бы 404. */
  if(location.hash&&ROUTES.live(h))history.replaceState(null,"",ROUTES.path(h));
  if(!/^[urx]\d+$/.test(h))PREV_PAGE=h;
  let html,r="home",isHome=false,subj=null;
  if(h==="umpires"){html=viewList("all");r="umpires";}
  else if(h==="blue"){html=viewList("1");r="blue";}
  else if(h==="gold"){html=viewList("2");r="gold";}
  else if(h==="methodology"){html=viewMethod();r="methodology";}
  else if(h==="white"){html=viewList("w");r="white";}
  else if(h==="updates"){html=viewUpdates();r="updates";}
  else if(h==="selections"){html=viewSelections();r="selections";}
  else if(h==="countries"){html=viewCountries();r="countries";}
  else if(h==="referees"){html=viewReferees();r="referees";}
  else if(/^r\d+$/.test(h)&&REFS.find(x=>x.ir==+h.slice(1))){const rf=REFS.find(x=>x.ir==+h.slice(1));if(rf.o)return goReplace("u"+rf.o.iu);subj=rf;html=viewProfile(rf);r="referees";}
  else if(h==="events"){html=viewEvents();r="events";}
  else if(h==="graph"){html=viewGraph();r="graph";}
  else if(h==="olympics"){html=viewOlympics();r="olympics";}
  else if(h==="inbox"){html=viewInbox();r="inbox";if(CAP.admin&&!INBOX.length&&!inboxSub)loadInbox().then(()=>{if(ROUTES.parse(location.pathname,location.hash)==="inbox")route(true);});}
  else if(/^e\d+$/.test(h)&&EVENTS[+h.slice(1)]&&!EVENTS[+h.slice(1)].gone){html=viewEvent(EVENTS[+h.slice(1)]);r="events";}
  else if(/^u\d+$/.test(h)&&BYIU.get(+h.slice(1))){subj=BYIU.get(+h.slice(1));html=viewProfile(subj);r="";}
  else if(/^x\d+$/.test(h)&&EXTRA[+h.slice(1)]){const x=EXTRA[+h.slice(1)];if(!x.asg.length&&x.iuX&&BYIU.get(x.iuX))return goReplace("u"+x.iuX);subj=x;html=viewProfile(x);r="";}
  else if(h[0]==="c"&&COUNTRIES.find(c=>c.slug===h)){html=viewCountry(COUNTRIES.find(c=>c.slug===h));r="countries";}
  else {html=viewHome();isHome=true;}
  if(r!=="home"&&!/^\s*<(div|nav) class="crumbs"/.test(html)){const m=/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html);if(m)html=crumbs([[m[1].replace(/<[^>]+>/g,"").replace(/&amp;/g,"&").trim(),null]])+html;}
  applyHead(h,html,isHome,subj);
  curRoute=r;chrome(r);
  $("#app").innerHTML=html;
  wire();fitH1();startRot();
  pathifyLinks(document.body);
  if(!keepScroll) window.scrollTo(0,0);
}
function wire(){
  const t=T();
  wireMap();
  wireTmap();
  wireOly();
  const q=$("#q");
  if(q){ const res=$("#res"); let sel=-1;
    const assoc=v=>{v=v.trim();if(v.length<2||/\d/.test(v))return [];const nz=s=>s.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();const nv=nz(v);
      return COUNTRIES.filter(c=>(c.code.toLowerCase()===nv||(nv.length>=3&&nz(c.name).split(/[\s-]+/).some(w=>w.startsWith(nv))||nz(c.name).startsWith(nv)))).sort((a,b)=>(b.code.toLowerCase()===nv)-(a.code.toLowerCase()===nv)||b.list.length-a.list.length).slice(0,3);};
    const draw=()=>{const hits=searchOff(q.value);const cs=assoc(q.value);sel=-1;
      if(!q.value.trim()){res.hidden=true;return;}
      res.hidden=false;
      res.innerHTML=cs.map(c=>`<a href="#${c.slug}" class="ras"><span class="num muted" style="font-size:12px">${t.assoc_lbl}</span><span class="nm">${esc(c.name)} <span class="muted" style="font-weight:400">· ${c.list.length||!refsOf(c).length?t.n_umpires(c.list.length):t.ref_only(refsOf(c).length)}</span></span><span class="code">${c.code}</span></a>`).join("")+(hits.length?hits.map(o=>`<a href="${href(o)}"><span class="num muted" style="font-size:12px">${o.isRef?"IR "+iu5(o.ir):o.x?(o.iuX?iu5(o.iuX):"—"):iu5(o.iu)}</span><span class="nm">${esc(o.sur)} ${esc(o.first)}</span><span class="code">${o.c?o.c.code:(o.code||"")}</span>${o.isRef?irBadge(o.st):o.x?csvBadge(o.csv):o.lvl?badge(o.lvl):""}</a>`).join(""):cs.length?"":`<div class="muted" style="padding:10px">${t.nothing} <button type="button" data-add style="font:inherit;color:var(--brand-ink);background:none;border:0;text-decoration:underline;cursor:pointer">${t.add_umpire}</button></div>`);};
    q.oninput=draw;
    q.onkeydown=e=>{const items=[...res.querySelectorAll("a")];if(!items.length)return;
      if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();sel=(sel+(e.key==="ArrowDown"?1:-1)+items.length)%items.length;items.forEach((a,i)=>a.classList.toggle("on",i===sel));}
      if(e.key==="Enter"){e.preventDefault();goHref(items[Math.max(sel,0)].getAttribute("href"));}};
    document.querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>{q.value=b.dataset.q;draw();q.focus();});
  }
  const lq=$("#lq");
  if(lq){ $("#llvl").value=listState.lvl; $("#lc").value=listState.c;
    lq.oninput=()=>{listState.q=lq.value;listState.shown=100;renderListRows();};
    $("#llvl").onchange=e=>{listState.lvl=e.target.value;listState.shown=100;renderListRows();};
    $("#lc").onchange=e=>{listState.c=e.target.value;listState.shown=100;renderListRows();};
    $("#lcont").value=listState.cont;
    $("#lcont").onchange=e=>{listState.cont=e.target.value;if(listState.c!=="all"&&listState.cont!=="all"&&CONT[COUNTRIES[+listState.c].code]!==listState.cont)listState.c="all";$("#lc").innerHTML=countryOpts();$("#lc").value=listState.c;listState.shown=100;renderListRows();};
    renderListRows(); }
  const uq=$("#uq");
  if(uq){ $("#ukind").value=updState.k; if($("#uyear"))$("#uyear").value=updState.y; $("#ucont").value=updState.cont; $("#uc").value=updState.c;
    uq.oninput=()=>{updState.q=uq.value;updState.shown=100;renderUpdates();};
    $("#ukind").onchange=e=>{updState.k=e.target.value;updState.shown=100;renderUpdates();};
    if($("#uyear"))$("#uyear").onchange=e=>{updState.y=e.target.value;updState.shown=100;renderUpdates();};
    $("#uc").onchange=e=>{updState.c=e.target.value;updState.shown=100;renderUpdates();};
    $("#ucont").onchange=e=>{updState.cont=e.target.value;if(updState.c!=="all"&&updState.cont!=="all"&&CONT[COUNTRIES[+updState.c].code]!==updState.cont)updState.c="all";$("#uc").innerHTML=updCountryOpts();$("#uc").value=updState.c;updState.shown=100;renderUpdates();};
    renderUpdates(); }
  const sq=$("#sq");
  if(sq){ $("#slv").value=selState.lv; $("#sot").value=selState.role; $("#sulv").value=selState.ulv; $("#sc").value=selState.c; $("#sy").value=selYear();
    sq.oninput=()=>{selState.q=sq.value;selState.shown=100;renderSelections();};
    $("#slv").onchange=e=>{selState.lv=e.target.value;selState.shown=100;renderSelections();};
    $("#sulv").onchange=e=>{selState.ulv=e.target.value;selState.shown=100;renderSelections();};
    $("#sc").onchange=e=>{selState.c=e.target.value;selState.shown=100;renderSelections();};
    $("#sy").onchange=e=>{selState.y=e.target.value;selState.shown=100;renderSelections();};
    /* смена «кто на турнире» перестраивает список категорий: для рефери судейские шкалы не нужны */
    /* смена роли перестраивает список категорий: у рефери своя шкала, у судей своя */
    $("#sot").onchange=e=>{selState.role=e.target.value;
      const want=selState.role==="all"?null:(isRefRole(selState.role)?"r":"u");
      if(selState.ulv!=="all"&&want&&selState.ulv[0]!==want)selState.ulv="all";
      $("#sulv").innerHTML=selLvOpts();$("#sulv").value=selState.ulv;selState.shown=100;renderSelections();};
    renderSelections(); }
  const rq=$("#rq");
  if(rq){ $("#rst").value=refState.st; $("#rcont").value=refState.cont; $("#rc").value=refState.c;
    rq.oninput=()=>{refState.q=rq.value;renderRefRows();};
    $("#rst").onchange=e=>{refState.st=e.target.value;renderRefRows();};
    $("#rc").onchange=e=>{refState.c=e.target.value;renderRefRows();};
    $("#rcont").onchange=e=>{refState.cont=e.target.value;if(refState.c!=="all"&&refState.cont!=="all"&&CONT[COUNTRIES[+refState.c].code]!==refState.cont)refState.c="all";$("#rc").innerHTML=refCountryOpts();$("#rc").value=refState.c;renderRefRows();};
    renderRefRows(); }
  if($("#pyear"))$("#pyear").onchange=e=>{PROF_YEAR=e.target.value;route(true);};
  if($("#evOut")){
    document.querySelectorAll("[data-period]").forEach(b=>b.onclick=()=>{evState.period=b.dataset.period;document.querySelectorAll("[data-period]").forEach(x=>x.setAttribute("aria-selected",x===b));renderEvents();});
    document.querySelectorAll("[data-etype]").forEach(b=>b.onclick=()=>{evState.type=b.dataset.etype;document.querySelectorAll("[data-etype]").forEach(x=>x.setAttribute("aria-pressed",x===b));renderEvents();});
    $("#eq").oninput=e=>{evState.q=e.target.value;renderEvents();};
    $("#eyear").onchange=e=>{evState.year=e.target.value;renderEvents();};
    renderEvents();
  }
  if($("#topOut")) renderTop();
  wireGantt();
  wireGraph();
  wireInbox();
  const cmb=$("#coMore"); if(cmb) cmb.onclick=()=>{document.querySelectorAll("#coList [hidden]").forEach(x=>x.hidden=false);cmb.remove();};
  wireCoPop();
  wireMiniGraph();
  const ab=$("#addBtn"); if(ab) ab.onclick=()=>openModal("add");
}
/* H1 size (curator 01.11.2026): one size on every page, chosen so that the home line "Share your experience." is about as wide as the search field in the left hero card. Measured with the real display font, so it works on any screen. */
/* rotating word in the home H1: umpires → referees → officials (curator 01.11.2026) */
function startRot(){clearInterval(window._rotT);const el=document.querySelector(".rot");if(!el||el.dataset.on)return;
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const ws=el.dataset.w.split("|");el.dataset.on="1";el.textContent="";
  const sp=ws.map((w,j)=>{const s=document.createElement("span");s.className="rw"+(j?"":" in");s.textContent=w;el.appendChild(s);return s;});
  let i=0;const size=()=>{el.style.width=sp[i].offsetWidth+"px";};size();el._size=size;
  el.addEventListener("pointerenter",()=>{el._hold=true;});el.addEventListener("pointerleave",()=>{el._hold=false;});
  window._rotT=setInterval(()=>{if(!document.body.contains(el)){clearInterval(window._rotT);return;}if(document.hidden||el._hold)return;
    const cur=sp[i];i=(i+1)%sp.length;const nx=sp[i];
    nx.style.transition="none";nx.className="rw";void nx.offsetWidth;nx.style.transition="";
    cur.className="rw out";nx.className="rw in";size();},2600);}
function fitH1(){try{const wrap=document.querySelector(".wrap");if(!wrap)return;const W=wrap.clientWidth;
  const hero=document.querySelector(".hero .search");let col;
  if(hero)col=hero.getBoundingClientRect().width;
  else{const card=50;col=innerWidth>900?(W-20)/2.6-card:W-card;}
  const s=document.createElement("span");const cs=getComputedStyle(document.documentElement);
  s.style.cssText="position:absolute;visibility:hidden;white-space:nowrap;font-weight:600;font-size:100px;letter-spacing:.005em;font-family:"+cs.getPropertyValue("--f-display");
  s.textContent="Share your experience.";document.body.appendChild(s);const w=s.getBoundingClientRect().width;s.remove();
  if(!w)return;let fs=col/w*100*0.99;if(innerWidth<=900)fs=Math.min(fs,56);else fs=Math.min(fs,48); /* потолок 48 (владелец 25.11.2026): с 25.11 колонка шире 1180 на широких экранах, и без потолка тот же расчёт дал бы 57 px при 1480. Цена — на экранах шире ~1300 px строка главной не доходит до правого края поля поиска. */
  document.documentElement.style.setProperty("--h1fs",fs.toFixed(2)+"px");const r=document.querySelector(".rot");if(r&&r._size)r._size();}catch(_){}}
addEventListener("resize",fitH1);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitH1);
/* floating tooltip for .ftip (not clipped by scrolling tables) */
(()=>{let box=null;const show=el=>{if(!box){box=document.createElement("div");box.id="ftipBox";box.setAttribute("role","tooltip");document.body.appendChild(box);}box.textContent=el.dataset.tip;box.hidden=false;const r=el.getBoundingClientRect(),w=box.offsetWidth,h=box.offsetHeight;let x=Math.min(Math.max(8,r.left),innerWidth-w-8),y=r.bottom+6;if(y+h>innerHeight-8)y=r.top-h-6;box.style.left=x+"px";box.style.top=y+"px";};const hide=()=>{if(box)box.hidden=true;};
  document.addEventListener("mouseover",e=>{const el=e.target.closest(".ftip");if(el)show(el);else hide();});
  document.addEventListener("focusin",e=>{const el=e.target.closest(".ftip");if(el)show(el);});document.addEventListener("focusout",hide);addEventListener("scroll",hide,true);})();
document.addEventListener("click",e=>{
  const tr=e.target.closest("tr[data-go]"); if(tr&&!e.target.closest("a")){goTo(tr.dataset.go);return;}
  const c=e.target.closest("[data-claim]"); if(c){openModal("claim",c.dataset.claim);return;}
  const lb=e.target.closest("[data-lang]"); if(lb){LANG=lb.dataset.lang;try{localStorage.setItem("umpires_lang",LANG);}catch(_){}route(true);return;}
  {const ad=e.target.closest("[data-add]");if(ad){openModal("add",null,ad.dataset.add||"",ad.dataset.addcat||"");return;}}
  {const se=e.target.closest("[data-seledit]");if(se){e.preventDefault();openSelModal(+se.dataset.seledit);return;}}
  {const cu=e.target.closest("[data-cup]");if(cu){openEvModal("loc",null,CBYCODE.get(cu.dataset.cup));return;}}
  if(e.target.closest("[data-find]")){const q=$("#q");if(q){q.scrollIntoView({block:"center",behavior:"smooth"});q.focus({preventScroll:true});}return;}
  const ea=e.target.closest("[data-evact]"); if(ea){openEvModal(ea.dataset.evact,+ea.dataset.ei);return;}
  if(!e.target.closest(".search")){const r=$("#res");if(r)r.hidden=true;}
});
$("#claimBtn").onclick=()=>{const m=/^u(\d+)$/.exec(ROUTES.parse(location.pathname,location.hash));openModal("claim",m?m[1]:null);};
window.addEventListener("hashchange",()=>route(false));
window.addEventListener("popstate",()=>route(false)); /* переходы по настоящим путям (этап 1) */
/* Ссылка-путь внутри сайта обрабатывается без перезагрузки: страница по этому
   адресу существует, но заново тянуть справочник и перерисовывать всё незачем.
   Клик с модификатором, средней кнопкой или в новую вкладку не перехватываем. */
document.addEventListener("click",e=>{
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const a=e.target.closest('a[href^="/"]');
  if(!a||a.target==="_blank"||a.hasAttribute("download")||a.origin!==location.origin)return;
  const k=ROUTES.parse(a.pathname,"");
  if(k==="home"&&a.pathname!=="/")return; /* ссылка на файл, а не на маршрут */
  e.preventDefault();
  if(a.pathname!==location.pathname||location.hash){history.pushState(null,"",a.pathname);route(false);}
});
route(false);
