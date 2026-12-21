/* Гриди — мобильный интерфейс: один размеченный текст, два режима.
   Заметки — текст и разметка (как заметки на телефоне), Страница — тот же текст в шаблонах.
   Любая правка в любом режиме — правка разметки блока (b.text). Логика сборки, подбора и выгрузки — общая с основным Гриди. */
'use strict';
(() => {
const G = window.Gridi, e = G.esc;
const A = {page: null, view: 'home', mode: 'prev', sel: null, line: null};
const $app = document.getElementById('app');

/* ---------- иконки ---------- */
const I = {
  back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  tune: '<svg viewBox="0 0 24 24"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>',
  merge: '<svg viewBox="0 0 24 24"><path d="M7 4v5a3 3 0 003 3h4a3 3 0 013 3v5M7 20v-4"/><path d="M4 7l3-3 3 3"/></svg>',
  star: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="2"/><circle cx="16.5" cy="7.5" r="3.5"/><path d="M4 20l3.5-6 3.5 6zM14 14h6v6h-6z"/></svg>',
  tag: '<svg viewBox="0 0 24 24"><path d="M4 12V5a1 1 0 011-1h7l8 8-8 8-8-8z"/><circle cx="8.5" cy="8.5" r="1.3"/></svg>',
  note: '<svg viewBox="0 0 24 24"><path d="M5 6h14M5 11h14M5 16h9"/></svg>',
  shuffle: '<svg viewBox="0 0 24 24"><path d="M4 7h3c4 0 6 10 10 10h3M4 17h3c1.6 0 2.8-1.6 3.8-3.5M13.2 9.5C14.2 8.1 15.4 7 17 7h3M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>',
  page: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="7" rx="1.5"/><rect x="4" y="14" width="7" height="6" rx="1.5"/><rect x="13" y="14" width="7" height="6" rx="1.5"/></svg>',
  out: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
  pen: '<svg viewBox="0 0 24 24"><path d="M4 20l4-1 11-11-3-3L5 16l-1 4z"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>',
  cut: '<svg viewBox="0 0 24 24"><path d="M4 12h3M10 12h4M17 12h3"/></svg>',
  eye: '<svg viewBox="0 0 24 24"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  up: '<svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
  img: '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M20 16l-5-5-8 8"/></svg>',
  grid: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>',
  dots: '<svg viewBox="0 0 24 24"><circle cx="6" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18" cy="12" r="1.4"/></svg>',
  ai: '<svg viewBox="0 0 24 24"><path d="M10 3.5l1.6 4.4a3 3 0 001.8 1.8L17.8 11.3l-4.4 1.6a3 3 0 00-1.8 1.8L10 19.1l-1.6-4.4a3 3 0 00-1.8-1.8L2.2 11.3l4.4-1.6a3 3 0 001.8-1.8z"/><path d="M18.5 2.5l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z"/></svg>',
  icons: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="2"/><circle cx="16.5" cy="7.5" r="3.5"/><path d="M4 20l3.5-6 3.5 6zM14 14h6v6h-6z"/></svg>',
  addUp: '<svg viewBox="0 0 24 24"><rect x="4" y="12" width="16" height="8" rx="2"/><path d="M12 3v6M9 6h6"/></svg>',
  addDown: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="8" rx="2"/><path d="M12 15v6M9 18h6"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/></svg>',
};

/* иконки из библиотеки (SDDS): ИИ — Ai, выбор иконок — StarCircle, смена шаблона — CardstackHoriz */
const sd = (name, fb) => { try { const ic = G.icons().find(x => x.name === name); return ic ? ic.svg.replace('<svg', '<svg class="sd"') : fb; } catch (err) { return fb; } };

/* ---------- строки разметки ---------- */
const KINDS = [
  {k: 'p', label: 'Текст', g: ''},
  {k: 'h1', label: '', g: 'H1'},
  {k: 'h2', label: '', g: 'H2'},
  {k: 'h3', label: '', g: 'H3'},
  {k: 'meta', label: 'Мета', g: '@'},
  {k: 'li', label: 'Пункт', g: '•'},
  {k: 'btn', label: 'Кнопка', g: '▸'}, /* кнопка и ссылка — одно: текст, адрес через « | » */
  {k: 'img', label: 'Картинка', g: '▣'},
];
const KIND = Object.fromEntries(KINDS.map(x => [x.k, x]));
KIND.h4 = {k: 'h4', label: 'H4', g: 'H4'};
/* грамматика строк — одна на всю Гриди: G.lineKind (core.js) */
const parseLine = l => G.lineKind(l);
const md = (k, t) => { if (!t) return ''; return /^h[1-4]$/.test(k) ? `[${k}] ${t}` : k === 'meta' ? '@ ' + t : k === 'btn' ? '[кнопка] ' + t : k === 'img' ? '[картинка] ' + t : k === 'li' ? '- ' + t : t; };
const tidy = arr => arr.join('\n').replace(/\n{3,}/g, '\n\n').replace(/^\n+|\n+$/g, '');
const lines = text => { const t = tidy(String(text || '').split('\n').map(x => x.trim())); return t ? t.split('\n').map(l => l ? parseLine(l) : {k: 'p', t: ''}) : []; };

/* гиперссылка внутри абзаца — «[текст](адрес)», это не кнопка; метатеги — «@дата», «@время», «@тип», «@чтение» */
const MT_RX = /@(дата|время|тип|чтение)(?![а-яё])/g, LINK_RX = /\[([^\]\n]+)\]\(((?:https?:\/\/|www\.|\/|#|mailto:|tel:)[^)\s]+)\)/g;
const MON2 = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const mtVal = (k, p = A.page) => { const d = new Date(); if (k === 'дата') return `${d.getDate()} ${MON2[d.getMonth()]} ${d.getFullYear()}`;
  if (k === 'время') return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  if (k === 'тип') return G.scenario(p.scenario).name; if (k === 'чтение') { const n = G.len(p.blocks.map(x => x.text).join('')); return Math.max(1, Math.round(n / 1200)) + ' мин чтения'; } return ''; };
/* на странице (Шаблоны, превью): метатеги — реальные значения, гиперссылки — ссылки */
const pageRich = (html, p = A.page) => String(html).replace(MT_RX, (m, k) => e(mtVal(k, p))).replace(/\[([^\]<\n]+)\]\(((?:https?:\/\/|www\.|\/|#|mailto:|tel:)[^)\s<]+)\)/g, '<a href="$2" style="color:inherit;text-decoration:underline;text-underline-offset:3px">$1</a>');


/* ---------- замечания: одна причина — одна строка ----------
   stop — блок не выгрузится; fit — поправить под шаблон (всё по блоку одной строкой); page — про страницу целиком; hint — подсказки */
const HINT = /^Обычно на странице есть|^Страница пока пустая|^Полотно текста|^Мало врезов|^Все врезы одного вида|^Порядок блоков|встречается .* раза|без подзаголовков/;
const kindOf = c => c.cat === 'navi' ? (c.level === 'info' ? 'hint' : 'rule') : c.tip || HINT.test(c.text) ? 'hint' : c.level === 'error' || /нет шаблона\.|^Пустой блок|«Не разобрано»/.test(c.text) ? 'stop' : c.block ? 'fit' : 'page';
const labelOf = c => { const t = c.text;
  if (/правили после адаптации/.test(t)) return '';
  if (/^Пустой блок/.test(t)) return 'пустой блок';
  if (/^Блок «Не разобрано»/.test(t)) return 'не разобрано — разнесите по блокам';
  let m;
  if ((m = t.match(/^«[^»]*»: (.+?) — адаптируйте текст/))) return m[1].replace(/ лимита$/, '');
  if (/» в шаблоне «/.test(t)) return 'tier';
  if ((m = t.match(/^Нет ссылки у кнопки «(.+?)»/))) return `кнопка «${m[1].slice(0, 24)}» без ссылки`;
  if ((m = t.match(/^Кнопка «(.+?)» не говорит/))) return `кнопка «${m[1].slice(0, 24)}» без глагола`;
  if (/в админке нет подходящего шаблона/.test(t)) return 'нужен шаблон в админке';
  if ((m = t.match(/нужен дизайн шаблона «(.+?)»/))) return 'нужен дизайн шаблона';
  if ((m = t.match(/^«[^»]*»: (.+?)\.?$/))) return m[1];
  return t.replace(/\.$/, ''); };
const rowsOf = (p, checks, byBlock) => {
  const out = {stop: [], fit: [], page: [], hint: [], rule: []};
  checks.filter(c => c.kind === 'rule').forEach(c => out.rule.push({b: c.block || null, c, text: c.text}));
  for (const b of p.blocks) { const own = checks.filter(c => c.block === b);
    const stop = own.filter(c => c.kind === 'stop' && !c.guest); if (stop.length) out.stop.push({b, text: [...new Set(stop.map(c => c.label || c.text))].join(' · ')});
    let fit = own.filter(c => c.kind === 'fit' && c.label).map(c => c.label); const extra = (byBlock[b.id] || []).filter(c => c.level === 'design').map(c => c.label);
    fit = [...fit, ...extra]; const hasLen = fit.some(l => /длиннее/.test(l));
    fit = fit.map(l => l === 'tier' ? (hasLen ? '' : 'текст не ложится в поля шаблона') : l).filter(Boolean);
    if (fit.some(l => l === 'нужен шаблон в админке')) fit = fit.filter(l => l !== 'нужен дизайн шаблона');
    fit = [...new Set(fit)]; if (fit.length) out.fit.push({b, text: fit.join(' · ')});
    own.filter(c => c.kind === 'hint').forEach(c => out.hint.push({b, text: c.text})); }
  checks.filter(c => !c.block && c.kind === 'page').forEach(c => out.page.push({c, text: c.text}));
  checks.filter(c => !c.block && c.kind === 'hint').forEach(c => out.hint.push({b: null, text: c.text}));
  return out; };
/* градация выгрузки: красное — ошибки, правила Нави, лимиты, структура; оранжевое — не хватает данных (ссылки, картинки, иконки,
   факты от автора) и дизайна; рекомендации — отдельно. Зелёный статус — когда закрыто всё, и рекомендации тоже */
const CODEFIX = /H1 — только|Первых экранов|Целевых действий|всегда первый блок|в отдельный блок/;
const LIM = /длиннее/, DES = /^нужен (шаблон в админке|дизайн шаблона)$/, DATA = /без ссылки|нет (картинки|фото|иконки)|нужно от автора|пуст/;
const gradeOf = (p, R) => {
  const pageFix = c => c && c.fix && c.fix.addRole ? 'add' : c && CODEFIX.test(c.text) ? 'code' : '';
  const parts = x => x.text.split(' · '), pick = (x, re) => ({...x, text: parts(x).filter(l => re(l)).join(' · ')});
  const lim = R.fit.filter(x => parts(x).some(l => LIM.test(l))), des = R.fit.filter(x => parts(x).some(l => DES.test(l)));
  const struct = R.fit.map(x => pick(x, l => !LIM.test(l) && !DES.test(l) && !DATA.test(l))).filter(x => x.text);
  const data = R.fit.map(x => pick(x, l => DATA.test(l))).filter(x => x.text);
  const red = [...R.stop.map(x => ({...x, kind: 'stop'})), ...R.rule.map(x => ({...x, kind: 'rule'})), ...R.page.filter(x => x.c.level === 'error' || pageFix(x.c)).map(x => ({...x, kind: 'page'}))];
  const recs = [...R.page.filter(x => !(x.c.level === 'error' || pageFix(x.c))), ...R.hint];
  /* счётчик — по замечаниям, не по блокам: убрали одно — число уменьшилось */
  const n = list => list.reduce((a, x) => a + parts(x).length, 0);
  const nRed = red.length + lim.length + n(struct), nOr = n(data) + des.length;
  /* рекомендации — плашками на самой странице; в выгрузку и готовность не входят */
  return {red, lim, struct, data, des, recs, pageFix, level: nRed ? 'red' : nOr ? 'orange' : 'green', total: nRed + nOr};
};
/* ---------- страница ---------- */
/* замечания считаются один раз на состояние страницы: бейдж, точки и экран выгрузки берут одно и то же */
const report = p => {
  const key = p.scenario + '|' + p.blocks.map(b => b.id + ':' + b.tpl + ':' + b.role + ':' + b.text.length + ':' + G.len(b.text.slice(0, 40)) + ':' + Object.entries(b.images || {}).map(([k, v]) => k + (v && v.data ? 'd' : '') + (v && v.icon || '') + (v && v.lib || '')).join(',')).join('|') + '|' + (p.dismissed || []).length;
  if (p._rep && p._rep.key === key) return p._rep;
  const dis = p.dismissed || [], checks = G.checks(p).filter(c => !dis.includes(c.text) && !/^Нави /.test(c.text));
  p.blocks.forEach(b => { const s0 = G.src(b); s0.cta.forEach((c, k) => { if (!(s0.urls || [])[k]) { const t = `Нет ссылки у кнопки «${c}» — допишите адрес через « | »`; if (!dis.includes(t)) checks.push({level: 'info', text: t, block: b}); } });
    s0.items.forEach(it => { if (it.cta && !it.url) { const t = `Нет ссылки у кнопки «${it.cta}» — допишите адрес через « | »`; if (!dis.includes(t)) checks.push({level: 'info', text: t, block: b}); } }); });
  guestChecks(p).forEach(c => checks.push(c));
  p.blocks.forEach(b => (b.tips || []).forEach(t => { if (!dis.includes(t)) checks.push({level: 'info', text: t, block: b, tip: true}); }));
  /* «Не разобрано» — служебное сбоку от страницы: на страницу не идёт, поэтому не ошибка, а напоминание */
  p.blocks.filter(b => b.role === 'unparsed').forEach(b => checks.unshift({level: 'warn', text: 'Блок «Не разобрано» на страницу не попадёт: перенесите нужное в блоки (Роль) или удалите его', block: b}));
  const order = {error: 0, warn: 1, info: 2}; checks.sort((a, b) => order[a.level] - order[b.level]);
  const missing = G.missing(p), byBlock = {};
  checks.forEach(c => { c.kind = kindOf(c); if (c.label === undefined) c.label = labelOf(c); });
  /* у блока точка — только то, что мешает выгрузке или требует правки под шаблон; подсказки — отдельно */
  checks.forEach(c => { if (c.block && !c.guest && (c.kind === 'stop' || c.kind === 'fit') && c.label) (byBlock[c.block.id] = byBlock[c.block.id] || []).push(c); });
  missing.forEach(m => { (byBlock[m.b.id] = byBlock[m.b.id] || []).push({level: 'design', kind: 'fit', label: 'нужен шаблон в админке', text: 'Нужен шаблон в админке'}); });
  const rows = rowsOf(p, checks, byBlock);
  const grade = gradeOf(p, rows), gn = checks.filter(c => c.guest).length; if (gn) { grade.level = 'red'; grade.total += gn; }
  Object.defineProperty(p, '_rep', {value: {key, checks, missing, byBlock, rows, grade, count: grade.total}, configurable: true, writable: true, enumerable: false});
  return p._rep;
};
/* что гость не узнает или где застрянет — из ответов страницы, у блока, который из них собран. Блок поправили руками — замечание снимается: автор взял блок на себя */
const guestChecks = p => { const I0 = p.intake; if (!I0 || !I0.D || !I0.built) return [];
  const live = b => b && I0.built[b.id] === b.text, hero = p.blocks.find(b => b.role === 'hero'), out = [];
  for (const [lvl, text, tag] of pkIssues(I0.D)) { if (lvl !== 'err') continue;
    const aid = /^a-/.test(tag) ? tag.slice(2) : null, b = aid ? p.blocks.find(x => (x.aids || []).includes(aid)) || hero : hero;
    if (live(b)) out.push({level: 'error', text, label: text, block: b, guest: 1}); }
  return out; };
/* чтение глазами гостя: кнопки проверяет код по словарю действий; модель читает страницу целиком, правит сама и пишет, что нужно от автора.
   Правки модели — только в блоках, которые автор не трогал руками; у остальных — предложение. Каждую правку можно вернуть */
const GUEST_RULES = ['CLR-1', 'CLR-2', 'FAIR-1', 'FAIR-3', 'IA-2', 'PRIV-5'];
const BAN_BTN = /^(ок|ok|подробнее|узнать больше|далее|отправить|нажмите( здесь)?|перейти|клик|тут|здесь)$/i;
const btnWords = () => { const g = window.GUIDE_RULES || {}, w = new Set(['перейти', 'открыть', 'узнать', 'купить', 'записаться', 'смотреть', 'скачать', 'получить', 'выбрать', 'написать', 'позвонить', 'задать']);
  (g.actions || []).forEach(a => (a.button.match(/«([^»]+)»/g) || []).forEach(x => w.add(x.slice(1, -1).split(' ')[0].toLowerCase())));
  ACTIONS.forEach(a => w.add(a.split(' ')[0].toLowerCase())); return w; };
const btnsOf = b => String(b.text || '').split('\n').filter(l => /^\s*\[кнопка\]/i.test(l)).map(l => { const [t, h] = l.replace(/^\s*\[кнопка\]\s*/i, '').split('|').map(x => x.trim()); return {line: l, label: t || '', href: h || ''}; });
const btnOk = t => { t = String(t || '').trim(); return t.length >= 3 && t.length <= 32 && !BAN_BTN.test(t) && btnWords().has(t.split(' ')[0].toLowerCase()); };
const btnChecks = p => p.blocks.flatMap(b => btnsOf(b).filter(x => BAN_BTN.test(x.label) || !x.label).map(x => ({bid: b.id, text: x.label ? `Кнопка «${x.label}» не говорит, что будет после нажатия — назовите действие` : 'У кнопки нет текста — гость не поймёт, что она делает', code: 1})));
/* текст глазами площадки, кодом: название без типа события — не найдут в поиске; ложная срочность — не поверят */
const EV_TYPE = /(завтрак|конференц|форум|вебинар|митап|встреч|семинар|мастер-класс|воркшоп|интенсив|курс|школ|лекци|ярмарк|фестивал|выставк|презентац|сесси|день |дни |марафон|хакатон|экскурси|концерт|турнир|клуб|саммит|круглый стол|тренинг|занят|урок|event|day|meetup|conference|summit|webinar)/i;
const URGENT = /(осталось\s+(?:всего\s+)?\d+\s+мест|успей(?:те)?\b|только сегодня|последний шанс|торопитесь|места заканчиваются|не упустите)/i;
const textChecks = p => { const out = [], D = p.intake && p.intake.D, f = (D && D.facts) || {}, hero = p.blocks.find(b => b.role === 'hero');
  const h1 = hero ? (hero.text.split('\n').find(l => /^\[h1\]/.test(l)) || '').replace(/^\[h1\]\s*/, '') : '';
  if ((f.what || h1) && !EV_TYPE.test(`${f.what || ''} ${h1}`)) out.push({bid: hero && hero.id, text: 'Гостю будет сложно найти страницу: из названия не ясно, что это за событие — добавьте тип: «Вебинар: …», «Конференция …»', code: 1});
  p.blocks.forEach(b => { const m = String(b.text || '').match(URGENT); if (m) out.push({bid: b.id, text: `Гость может не поверить «${m[1]}» — оставьте, только если это правда на день публикации`, code: 1}); });
  return out; };
const pkRead = p => (p.intake && p.intake.read) || {fixed: [], need: []};
const manualB = () => false; /* правки руками больше не охраняются: всё можно вернуть кнопкой «Вернуть» */
const manualB0 = (p, b) => { const bt = p.intake && p.intake.built; return !!(bt && bt[b.id] !== undefined && bt[b.id] !== b.text); };
const readFix = (p, x) => { const b = p.blocks.find(y => y.id === x.bid); if (!b) return false; const L = b.text.split('\n'), i = L.findIndex(l => l.trim() === x.wasLine.trim()); if (i < 0) return false; L[i] = x.nowLine; b.text = L.join('\n'); return true; };
const guestRead = async (p, {quiet} = {}) => { const st = G.llmSettings(); if (!(st.mode === 'api' && st.key) || !p.intake || !p.intake.D) return null;
  const g = window.GUIDE_RULES || {}, rules = GUEST_RULES.map(id => (g.rules || []).find(r => r.id === id)).filter(Boolean).map(r => r.short || r.text);
  const blocks = p.blocks.map(b => ({id: b.id, text: b.text})), known = [...guestChecks(p).map(c => c.text), ...btnChecks(p).map(c => c.text)];
  let j; try { j = await G.ask('Читаю глазами гостя', G.fill(G.prompt('guest').text, {'цель': pkGoal(p.intake.D.facts), 'вход': JSON.stringify({blocks, rules, buttons: (g.actions || []).map(a => a.button), known}, null, 1)}), {noManual: true}); }
  catch (err) { if (!quiet && err.message !== 'cancel') toast('Модель не ответила: ' + err.message); return null; }
  if (!j) return null;
  const R0 = {at: Date.now(), fixed: [], need: []}, digits = t => (String(t).match(/\d+/g) || []).join(','), links = t => (String(t).match(/https?:\/\/\S+|#\w+/g) || []).join(',');
  (Array.isArray(j.fixes) ? j.fixes : []).slice(0, 6).forEach(x => { const b = x && p.blocks.find(y => y.id === x.id); if (!b) return; const was = String(x.was || '').trim(), now = String(x.now || '').trim(), why = String(x.why || '').trim().slice(0, 80);
    if (!was || !now || was === now) return; let wasLine, nowLine;
    /* главная кнопка — из «Главного» (действие гостя выбирает автор), блок регистрации и строка фактов собираются кодом: модель их не трогает.
       Кнопку баннера правит только если та не по словарю («Подробнее», «ОК») */
    const mainActs = (A0 => [A0.act, A0.act2].filter(Boolean))(pkAct(p.intake.D.facts));
    if (b.role === 'cta') return;
    if (x.field === 'button') { const bt = btnsOf(b).find(y => y.label === was.replace(/^«|»$/g, '')); if (!bt || !btnOk(now) || btnOk(bt.label) || mainActs.includes(bt.label)) return; wasLine = bt.line; nowLine = `[кнопка] ${now}${bt.href ? ' | ' + bt.href : ''}`; }
    else { wasLine = b.text.split('\n').find(l => l.trim() === was || l.replace(/^\s*(\[[^\]]+\]|-)\s*/, '').trim() === was); if (!wasLine || /^\s*\[кнопка\]/i.test(wasLine) || (b.role === 'hero' && !/^\s*\[h1\]/.test(wasLine))) return;
      const pre = (wasLine.match(/^\s*(\[[^\]]+\]\s*|-\s*)/) || [''])[0]; nowLine = pre + now.replace(/^\s*(\[[^\]]+\]|-)\s*/, '');
      if (digits(wasLine) !== digits(nowLine) || links(wasLine) !== links(nowLine) || nowLine.length > wasLine.length * 1.6 + 20) return; }
    const f = {bid: b.id, wasLine, nowLine, why, kind: x.field === 'button' ? 'button' : 'line'};
    if (manualB(p, b)) R0.need.push({bid: b.id, text: why || 'Можно сказать понятнее', offer: f}); else if (readFix(p, f)) { R0.fixed.push(f); if (p.intake.built) p.intake.built[b.id] = b.text; } });
  (Array.isArray(j.need) ? j.need : []).slice(0, 4).forEach(x => { const t = String(x && x.text || '').trim(); if (t && !known.includes(t)) R0.need.push({bid: (p.blocks.find(y => y.id === x.id) || {}).id || '', text: t.slice(0, 140)}); });
  p.intake.read = R0; return R0; };
/* шкала готовности: блокеры (гость застрянет) и вопросы гостя по весу для решения прийти. Конверсию не обещает — только сколько барьеров страница снимает */
const RQ = {for_whom: 3, value: 3, program: 2, speakers: 1.5, place_how: 1};
const RMISS = {for_whom: 'Гость не поймёт, ему ли это', value: 'Гость не поймёт, что получит', program: 'Гость не знает, что будет', speakers: 'Гость не знает, кто выступает', price_includes: 'Гость не поймёт, за что платит', place_how: 'Гость не знает, как добраться'};
const RLV = {stuck: 'Гость застрянет', doubt: 'Гость сомневается', ready: 'Гостю всё понятно'};
const ready = (D, p) => { if (!D || !D.facts) return null; const f = D.facts;
  const blk = p && p.intake && p.intake.built ? guestChecks(p).map(c => ({text: c.text, block: c.block})) : pkIssues(D).filter(x => x[0] === 'err').map(x => ({text: x[1], tag: x[2]}));
  /* вопрос закрыт ответом или блоком страницы с подходящей ролью: план мог объединить ответы */
  const COVER = {for_whom: ['audience', 'about', 'why'], value: ['benefits', 'how', 'about', 'program'], program: ['program'], speakers: ['speakers'], place_how: ['location']};
  const built = !!(p && p.intake && p.intake.built), read = built && !!pkRead(p).at;
  const has = k => D.answers.some(a => a.k === k && pkLines(a).length) || (built && p.blocks.some(b => (COVER[k] || []).includes(b.role)));
  /* после чтения глазами гостя спикеров и дорогу спрашивает модель по смыслу: ярмарке спикеры не нужны */
  /* после чтения глазами гостя общие «гость не поймёт…» не нужны: модель пишет конкретно. Остаются, только если страница почти пустая */
  const thin = built && !/запис|следующ/i.test(f.action || '') && p.blocks.filter(b => !['hero', 'cta'].includes(b.role)).length < 2; /* у записи общие вопросы про программу и спикеров не нужны */
  const ks = Object.keys(RQ).filter(k => !(k === 'place_how' && (f.format === 'Онлайн' || /запис|следующ/i.test(f.action || ''))) && !(read && !thin) && !(read && (k === 'speakers' || k === 'place_how')));
  const tot = ks.reduce((s, k) => s + RQ[k], 0), got = ks.filter(has).reduce((s, k) => s + RQ[k], 0);
  const miss = ks.filter(k => !has(k)).sort((a, b) => RQ[b] - RQ[a]).map(k => ({k, text: RMISS[k], q: QOF[k]}));
  /* кнопки по словарю и замечания чтения глазами гостя — тоже «гость сомневается» */
  if (p && p.intake && p.intake.built) { const B = id => p.blocks.find(b => b.id === id);
    [...btnChecks(p), ...textChecks(p), ...pkRead(p).need].forEach(x => { const b = B(x.bid); if (!miss.some(m => m.text === x.text)) miss.push({text: x.text, block: b, offer: x.offer, read: !x.code}); });
    const drop = D.left.filter(x => !x.done && x.reason === 'extra').length; if (drop) miss.push({text: `${G.num(drop, 'ответ', 'ответа', 'ответов')} не ${drop === 1 ? 'вошёл' : 'вошли'} на страницу: гостю ${drop === 1 ? 'он не нужен' : 'они не нужны'} для решения — проверьте в «Не вошло»`, q: ''}); }
  /* «Не важно» у сомнения — автор решил, что гостю это не нужно: больше не показываем */
  if (p && p.dismissed) for (let i = miss.length - 1; i >= 0; i--) if (p.dismissed.includes(miss[i].text)) miss.splice(i, 1);
  /* уровень совпадает со списком: есть блокеры — застрянет, есть сомнения — сомневается, иначе готов */
  const pct = tot ? Math.round(100 * got / tot) : 100, lv = blk.length ? 'stuck' : miss.length || pct < 70 ? 'doubt' : 'ready';
  return {lv, pct, blk, miss, tip: blk[0] ? blk[0].text : miss[0] ? (miss[0].q ? `${miss[0].text} — ответьте на «${miss[0].q}»` : miss[0].text) : 'Гостю хватает ответов, чтобы решить'}; };
const scoreBar = r => `<i class="scb sc-${r.lv}"><i style="width:${Math.max(8, r.lv === 'stuck' ? Math.min(r.pct, 33) : r.pct)}%"></i></i>`;
/* виджет в шапке: шкала и подпись; на странице — это кнопка «Поделиться» */
/* иконка ошибки и счётчик: сколько гость застрянет и усомнится; красная — есть блокеры, оранжевая — только сомнения, без ошибок — не видна */
const issBtn = r => { if (!r) return ''; const n = r.blk.length + r.miss.length; return `<button class="nv-iss sc-${r.lv}${n ? '' : ' ok'}" id="eIss" title="Проверка · ${e(RLV[r.lv])}" aria-label="Проверка: ${n ? e(RLV[r.lv]) + ', ' + n : 'всё хорошо'}"><i>${n ? '!' : I.check}</i>${n ? `<b>${n}</b>` : ''}</button>`; };
const syncScore = () => { const w = document.getElementById('eIssW'); if (!w || !A.page) return; w.innerHTML = issBtn(ready(A.page.intake && A.page.intake.D, A.page)); const i = document.getElementById('eIss'); if (i) i.onclick = pageCheck; };
const sc = () => G.scenario(A.page.scenario);
const roleName0 = b => { const n = G.roleOf(sc(), b.role).name || b.role; return n.split(':')[0]; };
/* имя блока для автора — по вопросу гостя, на который блок отвечает (путь гостя), а не по роли шаблона */
const CJMN = {for_whom: 'Мне ли это?', value: 'Что я получу', program: 'Что будет', speakers: 'Кто выступает', price_includes: 'За что плачу', place_how: 'Как добраться', partners: 'Кто организует', faq: 'Вопросы гостя', next: 'Что ещё полезного'};
const headOf = b => { const h = String(b.text || '').split('\n').find(l => /^\[h[12]\]/.test(l.trim())); return h ? h.replace(/^\s*\[h[12]\]\s*/, '').trim() : ''; };
const roleName = b => { const p = A.page, D = p && p.intake && p.intake.D;
  if (D) { if (b.role === 'hero') return 'Что, когда и где'; if (G.isCta(b)) return 'Как записаться'; if (b.verbatim) return 'Что ещё полезного';
    const as = (b.aids || []).map(id => D.answers.find(a => a.id === id)).filter(Boolean);
    if (as.length > 1) return 'Вопросы гостя'; if (as.length === 1) return CJMN[as[0].k] || as[0].q; }
  const h = headOf(b); return h ? (h.length > 28 ? h.slice(0, 27) + '…' : h) : roleName0(b); };
/* замечание блока — в его названии рядом с номером и ролью; видно, когда блок выделен */
const blockNote = () => '';
/* подсказки модели и рекомендации по блоку — плашкой прямо под блоком, в обоих режимах: видно без выбора блока */
const tipPlate = () => '';
const bindTips = main => { main.querySelectorAll('[data-reopen]').forEach(x => x.onclick = ev => { ev.stopPropagation(); pkReopen(A.page); }); main.querySelectorAll('[data-tipadd]').forEach(x => x.onclick = ev => { ev.stopPropagation(); addRoleBlock(x.dataset.tipadd); });
  main.querySelectorAll('[data-tipx]').forEach(x => x.onclick = ev => { ev.stopPropagation(); const p = A.page; p.dismissed = p.dismissed || []; p.dismissed.push(x.dataset.tipx); save();
  const box = x.closest('.tips'), tip = x.closest('.tip'); tip.remove(); if (box && !box.children.length) box.remove(); toast('Подсказка скрыта'); }); };
/* раздел сценария — пустым блоком на своё место по порядку сценария */
const addRoleBlock = role => { const p = A.page, order = (sc().roles || []).map(r => r.id), at = order.indexOf(role), nb = G.newBlock(role, '');
  const i = at < 0 ? p.blocks.length : p.blocks.findIndex(b => order.indexOf(b.role) > at); p.blocks.splice(i < 0 ? p.blocks.length : i, 0, nb); save();
  A.mode = 'note'; A.jump = nb.id; editor(); const ed = $app.querySelector(`.ed[data-id="${nb.id}"]`); if (ed) caretTo(ed.firstChild, 0); };
const bn = (b, i) => { const n = blockNote(b, A.page); return `<b class="bn"><span>${i + 1}</span><em><i>${e(roleName(b))}</i>${n ? `<i class="bn-n">${e(n)}</i>` : ''}</em></b>`; };
const defRole = () => { const s = sc(); return s.kind === 'article' ? 'content' : ((s.roles || []).find(r => r.id !== 'hero' && r.id !== 'cta') || {id: 'about'}).id; };
const repick = b => { if (b.tplLock) return; const r = G.rank(b, A.page)[0]; b.tpl = r ? r.t.id : null; };
const verdict = b => {
  const t = G.tpl(b.tpl); if (!t) return {txt: 'Шаблон не подобран', bad: true};
  const r = G.score(b, t, A.page), tier = r.tier || 0;
  return {txt: G.TIERS[tier] || 'Подходит', bad: tier >= 2};
};
let saveT = null;
/* история правок страницы: снимок на каждое сохранение, серия быстрых правок — один шаг */
const save = () => { const ch = A.page && A.page.intake ? G.autoImages(A.page) : []; if (ch.length) setTimeout(() => ch.forEach(b => redrawBlock(b)), 0); clearTimeout(saveT); saveT = setTimeout(() => A.page && A.page.blocks.length && G.store.put(A.page), 300); };

/* текст страницы для чата: блоки через границы с ролью; вставка такого текста восстанавливает страницу */
/* в строке блока — роль, выбранный шаблон и иконки: «--- Роль · шаблон: id · иконки: i0=id, i1=id». Картинки в чат не идут — только в архив */
const shareMeta = b => { const t = b.tpl ? ' · шаблон: ' + b.tpl : '', ic = Object.entries(b.images || {}).filter(([, v]) => v && v.icon).map(([k, v]) => k + '=' + v.icon).join(', '), im = Object.entries(b.images || {}).filter(([, v]) => v && v.lib && !v.data).map(([k, v]) => k + '=' + v.lib).join(', ');
  return t + (ic ? ' · иконки: ' + ic : '') + (im ? ' · картинки: ' + im : ''); };
const shareText = p => [`=== ${p.name} · ${G.scenario(p.scenario).name}`, ...p.blocks.map(b => `--- ${G.roleOf(G.scenario(p.scenario), b.role).name}${shareMeta(b)}\n${b.text}`)].join('\n');
/* названия ролей до общего набора (2026-10-26) — чтобы старый текст из «Поделиться» собирался так же */
const OLD_NAMES = {'что это': 'about', 'кому подходит': 'audience', 'спикеры': 'speakers', 'автор курса': 'speakers', 'чему научитесь': 'benefits', 'что получите': 'benefits', 'почему это нужно': 'why', 'как это работает': 'how', 'как подключить': 'how', 'как попасть': 'how', 'кто уже пользуется': 'proof', 'стоимость': 'pricing'};
const fromShare = (p, text) => {
  const head = text.match(/^===\s*(.*?)\s*·\s*(.+)$/m);
  if (head) { const s = G.lib.all('scenarios').find(x => x.name === head[2].trim()); if (s) p.scenario = s.id; if (head[1] && p.name === 'Без названия') p.name = head[1]; }
  const s = G.scenario(p.scenario), find = n => { n = n.trim().toLowerCase(); const r = G.allRoles(s).find(r => r.name.toLowerCase() === n || r.id === n || r.name.toLowerCase().split(':')[0] === n.split(':')[0]) || G.allRoles(s).find(r => r.id === OLD_NAMES[n]); return r ? r.id : n.startsWith('первый') ? 'hero' : n.startsWith('целев') ? 'cta' : defRole(); };
  const blocks = []; let cur = null;
  for (const raw of text.split('\n')) {
    const m = raw.match(/^---\s+(.+)$/);
    if (m) { const [role, ...meta] = m[1].split(' · '); cur = G.newBlock(find(role), ''); blocks.push(cur);
      meta.forEach(x => { const t = x.match(/^шаблон:\s*(.+)$/), ic = x.match(/^иконки:\s*(.+)$/), pi = x.match(/^картинки:\s*(.+)$/);
        if (pi) pi[1].split(/,\s*/).forEach(kv => { const [k, v] = kv.split('='); if (k && v) cur.images[k.trim()] = {lib: v.trim()}; });
        if (t && G.tpl(t[1].trim())) { cur.tpl = t[1].trim(); cur.tplLock = true; }
        if (ic) ic[1].split(/,\s*/).forEach(kv => { const [k, v] = kv.split('='); if (k && v) { cur.images[k.trim()] = {icon: v.trim()}; } }); });
      continue; }
    if (/^===/.test(raw)) continue;
    if (!cur) { cur = G.newBlock(blocks.length ? defRole() : 'hero', ''); blocks.push(cur); }
    cur.text += (cur.text ? '\n' : '') + raw;
  }
  blocks.forEach(b => { b.text = b.text.trim(); });
  p.blocks = blocks.filter(b => b.text); p.text = p.blocks.map(b => b.text).join('\n\n');
  G.autoPick(p);
};

/* ---------- оболочка: тосты, шторки, ожидание модели ---------- */
const toast = text => { if (A.bench) return; /* замер идёт — подсказки сборки не нужны */
  let box = document.querySelector('.toasts'); if (!box) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('role', 'status'); document.body.appendChild(box); }
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = text; box.appendChild(t); setTimeout(() => t.remove(), 4200);
};
/* в редакторе окна — панель снизу вместо тулбара: страница остаётся видна и работает */
const closeDk = () => document.querySelectorAll('.sh-wrap.dkw').forEach(x => x._sheet ? x._sheet.close() : x.remove());
/* настройки блока (Макет, Картинки, Цвет, Анимации) — выпадающим окном под кнопкой полосы блока; A.dropAnchor ставит полоса перед открытием */
const placeDrop = (sh, a) => { if (!a || !a.isConnected) return; const r = a.getBoundingClientRect(), w = Math.min(sh.classList.contains('sty') ? 620 : sh.classList.contains('cat') ? 760 : 440, innerWidth - 16);
  const left = Math.max(8, Math.min(r.left, innerWidth - w - 8)), top = r.bottom + 8; sh.style.left = left + 'px'; sh.style.top = top + 'px'; sh.style.width = w + 'px'; sh.style.maxHeight = Math.max(220, innerHeight - top - 12) + 'px'; };
const sheet = (html, {onClose, cls = '', free = false, onFull} = {}) => {
  const anchor = A.dropAnchor; A.dropAnchor = null; const nav = A.styNav, fast = A.styFast; A.styNav = null; A.styFast = false;
  const dd = !!anchor && A.view === 'edit' && !free && !/\bnodk\b/.test(cls);
  const dk = !dd && A.view === 'edit' && !free && !/\bnodk\b/.test(cls); if (dk || dd) closeDk();
  const root = document.createElement('div'); root.className = 'sh-wrap' + (free ? ' free' : '') + (dk ? ' dkw' : '') + (dd ? ' dkw ddw' : '') + (dd && fast ? ' nofx' : '');
  root.innerHTML = `<div class="sh-dim"></div><div class="sh ${cls.replace(/\b(full|tall)\b/g, dd ? '' : '$1')}${dk ? ' dk' : ''}${dd ? ' dd' : ''}${dd && nav ? ' sty' : ''}" role="dialog" aria-modal="${free || dk || dd ? 'false' : 'true'}"><div class="sh-grab"></div>${dd && nav ? `<nav class="sty-n">${nav}</nav>` : ''}<div class="sh-in">${html}</div></div>`;
  if (dk) { document.body.classList.add('dk-open'); requestAnimationFrame(() => { const M = document.getElementById('eMain'), el = A.sel && M && M.querySelector(`.cb[data-id="${A.sel}"]`); if (!el) return;
    const r = el.getBoundingClientRect(), lim = innerHeight - Math.min(460, innerHeight * .62) - 24; if (r.top < 84 || r.top > lim - 120) M.scrollBy({top: r.top - 96, behavior: 'smooth'}); }); }
  document.body.appendChild(root); if (dd && fast) root.classList.add('on'); else requestAnimationFrame(() => root.classList.add('on'));
  const sh = root.querySelector('.sh'); if (dd) { sh.classList.toggle('cat', /\bcat\b/.test(cls)); placeDrop(sh, anchor); sh._anchor = anchor; }
  /* «Дизайн»: вкладки слева — переключение открывает соседнее окно на том же месте, без анимации */
  if (dd && nav) root.querySelector('.sty-n').onclick = ev => { const x = ev.target.closest('[data-sty]'); if (!x || x.classList.contains('on')) return; const b = A.page && A.page.blocks.find(y => y.id === A.sel); if (!b) return; root.style.display = 'none'; styleDrop(b, x.dataset.sty, true); };
  const h = {root, sh, $: s => root.querySelector(s), $$: s => [...root.querySelectorAll(s)], closed: false,
    set: html2 => { root.querySelector('.sh-in').innerHTML = html2; },
    full: on => { sh.classList.toggle('full', on); if (onFull) onFull(on); },
    close: (silent) => { if (h.closed) return; h.closed = true; root.classList.remove('on');
      setTimeout(() => { if (A.selTmp && !document.querySelector('.sh-wrap.on')) { A.selTmp = false; unselect(); } }, 0); root.classList.remove('dkw'); if (dk && !document.querySelector('.sh-wrap.dkw')) document.body.classList.remove('dk-open'); setTimeout(() => root.remove(), 200); if (!silent && onClose) onClose(); }};
  root._sheet = h; /* смена экрана закрывает шторку как крестик: ожидание ответа модели отменяется, а не висит */
  root.querySelector('.sh-dim').onclick = () => free && sh.classList.contains('full') ? h.full(false) : h.close();
  const esc = ev => { if (ev.key !== 'Escape' || h.closed || document.querySelector('.sh-wrap:last-of-type') !== root) return; free && sh.classList.contains('full') ? h.full(false) : h.close(); };
  addEventListener('keydown', esc);
  root.addEventListener('click', ev => { if (ev.target.closest('[data-close]')) h.close(); });
  /* тянется за ручку и шапку: вверх — на весь экран, вниз — свернуть или закрыть */
  let y0 = null, dy = 0, moved = false;
  const down = ev => { if (!ev.target.closest('.sh-grab,.sh-h') || ev.target.closest('button,input,textarea,a,label,.fmt')) return; y0 = ev.clientY; dy = 0; moved = false; sh.classList.add('drag'); sh.setPointerCapture(ev.pointerId); };
  const move = ev => { if (y0 == null) return; dy = ev.clientY - y0; if (Math.abs(dy) > 4) moved = true; sh.style.transform = `translateY(${Math.max(dy, -24) * (dy < 0 ? .4 : 1)}px)`; };
  const up = () => { if (y0 == null) return; sh.classList.remove('drag'); sh.style.transform = ''; y0 = null;
    const isFull = sh.classList.contains('full');
    if (!moved) { if (!isFull) h.full(true); return; }
    if (dy < -40 && !isFull) h.full(true);
    else if (dy > 70) { if (isFull) h.full(false); else h.close(); } };
  sh.addEventListener('pointerdown', down); sh.addEventListener('pointermove', move); sh.addEventListener('pointerup', up); sh.addEventListener('pointercancel', up);
  return h;
};
const busy = (label, {limit = 180} = {}) => {
  document.querySelectorAll('.busy').forEach(x => x.remove());
  const ctl = new AbortController(), t0 = Date.now(), el = document.createElement('div');
  el.className = 'busy'; el.setAttribute('role', 'status');
  el.innerHTML = `<span class="spin"></span><span class="bt"><b>${e(label)}</b><small>Модель думает · <span class="sec">0 с</span></small></span><button class="pill sm ghost">Отменить</button>`;
  document.body.appendChild(el); G._askEl = el;
  const h = {signal: ctl.signal, timedOut: false, done: () => { clearInterval(tick); el.remove(); }, label: t => { el.querySelector('.bt b').textContent = t; }};
  el.querySelector('button').onclick = () => ctl.abort();
  const tick = setInterval(() => { const s = Math.round((Date.now() - t0) / 1000); el.querySelector('.sec').textContent = s < 60 ? s + ' с' : Math.floor(s / 60) + ' мин ' + (s % 60) + ' с'; if (s >= limit) { h.timedOut = true; ctl.abort(); } }, 1000);
  return h;
};
/* модель не подключена: скопировать промт → вставить ответ */
const manualAsk = (label, prompt) => new Promise((res, rej) => {
  const s = sheet(`<div class="sh-h"><div><h2>${e(label)}</h2><p class="sub">Модель не подключена — отправьте промт в свою модель и вставьте ответ.</p></div><button class="ib" data-close aria-label="Закрыть">${I.x}</button></div>
    <div class="sh-b"><ol class="steps"><li><button class="pill pri" id="mCopy">Скопировать промт</button> <span class="hint">${prompt.length.toLocaleString('ru-RU')} зн.</span></li>
    <li>Вставьте в ChatGPT, DeepSeek или другую модель.</li>
    <li><textarea class="ta" id="mAns" rows="6" placeholder="Ответ модели целиком"></textarea><p class="hint err" id="mErr"></p></li></ol></div>
    <div class="sh-f"><button class="pill pri wide" id="mOk">Продолжить</button></div>`, {onClose: () => rej(new Error('cancel')), cls: 'tall'});
  G._askEl = s.root;
  s.$('#mCopy').onclick = async () => { await G.copy(prompt); toast('Промт скопирован'); };
  s.$('#mOk').onclick = () => { const v = s.$('#mAns').value; if (!G.parseJSON(v)) { s.$('#mErr').textContent = 'В ответе нет JSON. Попросите модель: «верни только JSON».'; return; } s.close(true); res(v); };
});
Object.assign(G.ui = G.ui || {}, {toast, busy, manualAsk});

/* подтверждение на месте: первая нажатая кнопка меняет подпись, вторая — выполняет */
/* вопросы промта (например, тон или тема интеграции) — шторкой */
const askVals = pr => new Promise(res => {
  const s = sheet(`<div class="sh-h"><h2>${e(pr.name)}</h2><button class="ib" data-close aria-label="Закрыть">${I.x}</button></div>
    <div class="sh-b">${pr.ask.map(a => `<label class="lbl" for="ask-${e(a.k)}">${e(a.label)}</label><textarea class="ta" rows="3" id="ask-${e(a.k)}" placeholder="${e(a.placeholder || '')}"></textarea>${a.chips ? `<div class="chips rw-q">${a.chips.map(c => `<button class="chip sm" data-ac="${e(a.k)}">${e(c)}</button>`).join('')}</div>` : ''}`).join('')}</div>
    <div class="sh-f"><button class="pill pri wide" id="askOk">Переписать</button></div>`, {onClose: () => res(null)});
  s.$$('[data-ac]').forEach(x => x.onclick = () => { const q = s.$('#ask-' + CSS.escape(x.dataset.ac)); q.value = [q.value.trim(), x.textContent.toLowerCase()].filter(Boolean).join(', '); q.focus(); });
  setTimeout(() => { const q = s.$('textarea'); if (q) q.focus(); }, 60);
  s.$('#askOk').onclick = () => { const o = {}; pr.ask.forEach(a => o[a.k] = s.$('#ask-' + CSS.escape(a.k)).value.trim()); s.close(true); res(o); };
});

/* пустое состояние: что здесь будет и одно-два действия */
const empty = (title, text, acts = []) => `<div class="es"><b>${e(title)}</b>${text ? `<p>${e(text)}</p>` : ''}${acts.length ? `<div class="es-a">${acts.map(([id, label, pri]) => `<button class="pill sm ${pri ? 'pri' : ''}" data-es="${e(id)}">${e(label)}</button>`).join('')}</div>` : ''}</div>`;
/* ---------- экраны ---------- */
/* смена экрана — короткое проявление, без снимков страницы (они тормозили на длинных страницах) */
const appear = () => { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) $app.animate([{opacity: .4}, {opacity: 1}], {duration: 140, easing: 'ease-out'}); };
const render = () => { A.view === 'home' ? home() : A.view === 'chat' ? chat() : A.view === 'lib' ? libView() : editor(); };
const go = async (view, id) => {
  A.view = view; A.sel = null; A.line = null;
  if (view === 'edit') { A.page = await G.store.get(id); if (!A.page) { A.view = 'home'; } else { A.page.blocks.forEach(b => { b.role = G.roleId(b.role); if (/^\s*@/m.test(b.text)) b.text = G.dropMeta(b.text); }); A.mode = 'page'; if (!A.page.blocks.length) { const pg = A.page; A.page = null; if (pg.intake && pg.intake.D) { PK = {text: pg.intake.text, D: pg.intake.D, wait: '', page: pg.id}; return go('chat'); } A.view = 'home'; } } }
  location.hash = view === 'edit' && A.page ? '#/p/' + A.page.id : view === 'chat' ? '#/new' : '#/';
  document.body.classList.toggle('shell', A.view === 'edit'); if (A.view !== 'edit') { document.body.classList.remove('gx', 'gx-pv'); GX.pv = false; } else GX.pv = innerWidth <= 600; render(); appear(); scrollTo(0, 0);
};

/* 1. Главная: прошлые страницы сеткой обложек и одна кнопка «Создать» — разговор с моделью, сценарий «Свободный» */
const cover = p => { const b = p.blocks.find(x => x.role === 'hero') || p.blocks[0]; if (p.draft) return `<div class="tl-empty">${e(p.name)}</div>`;
  if (!b) return `<div class="tl-empty">${e((p.text || p.name).slice(0, 60))}</div>`;
  return `<div class="tl-pv">${blockHTML(b, p, undefined, true)}</div>`; };
const home = async () => {
  const raw = await G.store.list();
  for (const x of raw) if (x.guide) await G.store.del(x.id); /* старая инструкция-страница */
  /* старый черновик из браузера — страницей-черновиком в списке */
  const od = G.ls.get('intakeDraft', null); if (od && od.D) { const d = {...G.newPage(String(od.D.facts.what || 'Новая страница').slice(0, 80), 'free', od.text || ''), draft: 1, intake: {text: od.text || '', D: od.D}}; await G.store.put(d); raw.push(d); G.ls.set('intakeDraft', null); }
  for (const x of raw) if (!x.blocks.length && !x.draft && !String(x.text || '').trim()) await G.store.del(x.id); /* пустые страницы без текста — их создали и бросили */
  const pages = raw.filter(x => (x.blocks.length || x.draft) && !x.guide).sort((a, b) => (b.updated || 0) - (a.updated || 0)), slots = Math.max(0, 9 - pages.length);
  $app.innerHTML = `<header class="hd"><div class="logo"><img class="lg-mark" src="${G.LOGO || ''}" alt="">Гриди</div><button class="ib round" id="hMenu" aria-label="Настройки">${I.menu}</button></header>
    <main class="home">${(st => st.mode === 'api' && st.key ? '' : `<div class="hm-ban" role="note">${I.ai}<span><b>Подключите модель</b><small>Без неё часть функций недоступна: сборка из текста, проверка глазами гостя, ИИ в редакторе текста.</small></span><button class="pill sm pri" id="hModel">Подключить</button></div>`)(G.llmSettings())}${(d => d && (d.D || String(d.text || '').trim()) ? `<button class="pk-draft" id="hDraft"><b>Черновик: ${e(String((d.D && d.D.facts.what) || d.text || 'новая страница').slice(0, 60))}</b><small>Продолжить</small></button>` : '')(G.ls.get('intakeDraft', null) && !G.ls.get('intakeDraft', null).D ? G.ls.get('intakeDraft', null) : null)}${pages.length ? `<div class="grid">${pages.map(p => `<div class="tlw"><button class="tl" data-id="${e(p.id)}">${cover(p)}<span class="tl-n">${p.draft ? '<i class="tl-b">Ответы</i>' : ''}${e(p.name)}</span>${(r => r ? scoreBar(r) : '')(ready(p.intake && p.intake.D, p.draft ? null : p))}</button><button class="ib round tl-del" data-del="${e(p.id)}" aria-label="Удалить страницу" title="Удалить">${I.x}</button></div>`).join('')}${'<span class="tl-slot"></span>'.repeat(slots)}</div>`
      : empty('Здесь пока нет страниц', 'Расскажите, какая страница нужна, — Гриди задаст пару вопросов и соберёт её.', [['new', 'Создать', true]])}</main>
    <div class="dock"><button class="pill grad wide" id="hNew">Создать</button></div>`;
  $app.querySelectorAll('.tl').forEach(c => { let t = null;
    c.onclick = () => { if (c.dataset.held) { delete c.dataset.held; return; } const pg = pages.find(x => x.id === c.dataset.id); if (pg && pg.draft) { PK = {text: pg.intake.text, D: pg.intake.D, wait: '', page: pg.id}; return go('chat'); } go('edit', c.dataset.id); };
    c.addEventListener('pointerdown', () => { t = setTimeout(() => { c.dataset.held = 1; pageMenu(pages.find(x => x.id === c.dataset.id)); }, 480); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => c.addEventListener(ev, () => clearTimeout(t)));
    c.addEventListener('contextmenu', ev => { ev.preventDefault(); c.dataset.held = 1; pageMenu(pages.find(x => x.id === c.dataset.id)); }); });
  $app.querySelectorAll('[data-del]').forEach(x => x.onclick = ev => { ev.stopPropagation(); delAsk(pages.find(p => p.id === x.dataset.del)); });
  const fresh = () => { G.ls.set('intakeDraft', null); PK = null; go('chat'); };
  const es = $app.querySelector('[data-es=new]'); if (es) es.onclick = fresh;
  $app.querySelector('#hNew').onclick = fresh;
  { const hm = $app.querySelector('#hModel'); if (hm) hm.onclick = () => modelSheet(() => home()); }
  const dr = $app.querySelector('#hDraft'); if (dr) dr.onclick = () => { PK = null; go('chat'); };
  $app.querySelector('#hMenu').onclick = settings;
  requestAnimationFrame(() => $app.querySelectorAll('.tl-pv').forEach(x => x.style.setProperty('--k', x.clientWidth / 560)));
};

/* 1а. «Создать» (документ «Гриди «Создать»: анализ опыта»): материалы → разбор (запрос 1) → «Что узнает гость» → сборка (запрос 2) → превью.
   Ответы на вопросы гостя — исходник страницы, а не её текст. Структуру решает код: факты — в первый экран, длинные ответы — свои блоки,
   короткие — в «Вопросы и ответы», порядок — по пути гостя. Модель разбирает материалы, предлагает вопросы и ответы, пишет текст блоков. */
const QOF = {next: 'Что ещё полезного?', for_whom: 'Мне ли это?', value: 'Что я получу?', program: 'Что там будет?', speakers: 'Кто будет выступать?', price_includes: 'Что входит в цену?', place_how: 'Как добраться?', partners: 'Кто это делает вместе с вами?', faq: 'А если у меня вопрос?'};
const KSEC = {for_whom: 'Кому подойдёт', value: 'Что вы получите', program: 'Программа', speakers: 'Спикеры', price_includes: 'Что входит в цену', place_how: 'Как добраться', partners: 'Партнёры', proof: 'Отзывы'};
const KROLE = {for_whom: 'audience', value: 'benefits', program: 'program', speakers: 'speakers', price_includes: 'pricing', place_how: 'location', faq: 'faq', proof: 'proof', partners: 'partners'};
/* путь гостя: сначала то, без чего он не решится прийти */
const KSTAGE = {for_whom: 1, value: 2, program: 3, speakers: 4, proof: 5, price_includes: 6, partners: 7, place_how: 8, own: 8, faq: 9, after: 10, next: 11};
const KOWN = ['for_whom', 'value', 'program', 'speakers', 'partners', 'proof'];
const ACTIONS = ['Зарегистрироваться', 'Купить билет', 'Оставить заявку', 'Узнать первым', 'Смотреть трансляцию', 'Смотреть запись', 'Добавить в календарь'];
const FSTORY = {what: 'Гость не поймёт, что это за событие', when: 'Гость не поймёт, когда событие, и не сможет его запланировать', place: 'Гость не узнает, куда прийти',
  price: 'Гость не поймёт, платно ли это, и может уйти', action: 'Гость не поймёт, что делать дальше', link: 'Гость не сможет купить билет — нужна ссылка на продажу'};
const MONTHS = 'января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря';
let PK = null;
const pkUid = () => Math.random().toString(36).slice(2, 9);
let pkT = null;
const pkSave = () => { const S = PK; if (!S) return; if (!S.D) { G.ls.set('intakeDraft', {text: S.text}); return; }
  if (!S.page) S.page = G.uid('p'); G.ls.set('intakeDraft', null); pkScoreSync();
  clearTimeout(pkT); pkT = setTimeout(async () => { let p = await G.store.get(S.page);
    if (!p) p = {...G.newPage('', 'free', ''), id: S.page, draft: 1};
    if (p.draft) p.name = String(S.D.facts.what || 'Новая страница').slice(0, 80);
    p.intake = {...(p.intake || {}), text: S.text, D: S.D}; p.text = p.text || S.text; await G.store.put(p); }, 300); };
/* шкала в шапке экрана ответов: блокер — к замечаниям, иначе к вопросам гостя */
/* проверка на этапе вопросов — виджет в конце страницы, как строка в «Готово» */
const chkWidget = (r, id) => { if (!r) return ''; const n = r.blk.length + r.miss.length; return `<button class="xs sc-${r.lv} xs-link chk-w" id="${id}"><b>${e(RLV[r.lv])}${n ? ' · ' + n : ''}</b><small>Открыть проверку</small></button>`; };
/* на этапе вопросов проверка открыта сразу — список в конце страницы, клик ведёт к полю или ответу */
const chkInline = r => { if (!r) return ''; const it = (x, i, k) => `<div class="xr go" data-c${k}="${i}" role="button" tabindex="0"><div class="xr-t">${e(x.text)}${x.q ? `<small>ответьте на «${e(x.q)}»</small>` : ''}</div></div>`;
  return `<section class="pk-check" id="cSc">${r.blk.length ? `<p class="lbl err">Гость застрянет · ${r.blk.length}</p><div class="xrs red">${r.blk.map((x, i) => it(x, i, 'b')).join('')}</div>` : ''}${r.miss.length ? `<p class="lbl warn">Гость сомневается · ${r.miss.length}</p><div class="xrs orange">${r.miss.map((x, i) => it(x, i, 'm')).join('')}</div>` : ''}${r.blk.length || r.miss.length ? '' : '<p class="pk-ok">Гостю всего хватает: он поймёт, что это, когда и как попасть.</p>'}</section>`; };
const pkScoreSync = () => { const o = document.getElementById('cSc'); if (!o || !PK || !PK.D) return; o.outerHTML = chkInline(ready(PK.D, null)); pkScoreBind(); };
const pkScoreBind = () => { const o = document.getElementById('cSc'); if (!o || !PK || !PK.D) return; const r = ready(PK.D, null);
  const to = t => { if (!t) return; t.scrollIntoView({block: 'center', behavior: 'smooth'}); const x = t.matches('input,textarea') ? t : t.querySelector('input,textarea'); if (x) setTimeout(() => x.focus({preventScroll: true}), 300); t.classList.add('pk-flash'); setTimeout(() => t.classList.remove('pk-flash'), 1200); };
  const go = x => { if (x.tag) return to(document.getElementById(x.tag) || document.querySelector('.pk-facts'));
    const c = x.q && [...document.querySelectorAll('.pk-ans')].find(el => (el.querySelector('.pk-q') || {}).value === x.q);
    to(c || [...document.querySelectorAll('#pkAsks [data-ask]')].find(el => el.textContent === x.q) || document.getElementById('pkAsks')); };
  o.querySelectorAll('[data-cb]').forEach(el => { el.onclick = () => go(r.blk[+el.dataset.cb]); el.onkeydown = ev => { if (ev.key === 'Enter') el.onclick(); }; });
  o.querySelectorAll('[data-cm]').forEach(el => { el.onclick = () => go(r.miss[+el.dataset.cm]); el.onkeydown = ev => { if (ev.key === 'Enter') el.onclick(); }; }); };
const pkLines = a => (a.lines || []).filter(x => String(x).trim());
/* ответ модели → к схеме; неизвестный вид — свой вопрос */
/* цена — число рублей строкой: 0 — бесплатно; пусто — не знаем */
const pkPrice = x => { const t = String(x == null ? '' : x).trim(); if (!t) return ''; if (/бесплат|free|^0$/i.test(t)) return '0'; const d = t.replace(/[^\d]/g, ''); return d ? String(+d) : ''; };
const pkPriceText = v => v === '' ? '' : +v ? (+v).toLocaleString('ru-RU') + ' ₽' : 'Бесплатно';
const pkNorm = j => { const f = (j && j.facts) || {}, str = x => String(x == null ? '' : x).trim(), K = Object.keys(KSTAGE).concat('faq');
  const facts = {what: str(f.what), when: str(f.when), time: str(f.time), format: /гибрид|офлайн.*онлайн|онлайн.*офлайн/i.test(f.format) || (str(f.stream) && str(f.place) && !/^https?:/i.test(str(f.place))) ? 'Офлайн и онлайн' : /онлайн/i.test(f.format) ? 'Онлайн' : str(f.format) || (str(f.place) ? 'Офлайн' : ''), place: /онлайн/i.test(f.format) && !/офлайн/i.test(f.format) ? '' : str(f.place), price: pkPrice(f.price), action: str(f.action), link: '', streamLink: '', recLink: ''};
  /* ссылки — только адреса: «билеты на сайте митапа» не ссылка; запись прошедшего события — ссылка главной кнопки */
  const url = x => { const v = pkLinkFix(str(x)); return v && !pkLinkBad(v) ? v : ''; };
  facts.link = url(f.link) || url(/^https?:/i.test(str(f.place)) ? f.place : ''); facts.streamLink = url(f.stream); facts.recLink = url(f.rec);
  if (!facts.link && /запис/i.test(facts.action) && facts.recLink) facts.link = facts.recLink;
  const lines = x => (Array.isArray(x) ? x : String(x || '').split('\n')).map(str).filter(Boolean);
  let answers = (Array.isArray(j && j.answers) ? j.answers : []).filter(a => a && (a.q || a.k)).map(a => ({k: K.includes(a.k) ? a.k : 'own', q: str(a.q) || QOF[a.k] || 'Что ещё важно знать?', lines: lines(a.lines), from: a.from === 'draft' ? 'draft' : 'materials', id: pkUid()}));
  if (!answers.some(a => a.k === 'for_whom')) answers.unshift({k: 'for_whom', q: QOF.for_whom, lines: [], from: 'user', id: pkUid()});
  const asks = (Array.isArray(j && j.asks) ? j.asks : []).filter(a => a && a.q).map(a => ({q: str(a.q), k: K.includes(a.k) ? a.k : 'own'}));
  const left = (Array.isArray(j && j.left) ? j.left : []).filter(x => x && str(x.text)).map(x => ({text: str(x.text), reason: x.reason === 'internal' ? 'internal' : 'unclear'}));
  return {facts, answers, asks, left, order: []}; };
/* что не хватает гостю: пустые факты и противоречия; собрать можно, опубликовать — нет */
const pkProblems = () => pkIssues(PK.D);
/* не дать ошибиться: дата — из календаря словами («12 февраля»), время — «9:00» или «9:00–12:00», ссылка — с https:// */
const MON_G = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const pkDateWords = iso => { const [y, m, d] = String(iso).split('-').map(Number); if (!d) return ''; return `${d} ${MON_G[m - 1]}${y !== new Date().getFullYear() ? ' ' + y : ''}`; };
const pkTimeFix = v => { const t = String(v || '').trim(), one = x => { const m = x.match(/^(\d{1,2})(?:[:.\s-]?(\d{2}))?$/); return m && +m[1] < 24 && (+m[2] || 0) < 60 ? `${+m[1]}:${m[2] || '00'}` : null; };
  const parts = t.replace(/\s*(?:до|—|–|-)\s*(?=\d)/, '|').replace(/^с\s+/i, '').split('|').map(x => one(x.trim()));
  return parts.length && parts.every(Boolean) ? parts.join('–') : t; };
const pkLinkFix = v => { const t = String(v || '').trim(); return t && !/^[a-z]+:\/\//i.test(t) && /^[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(t) ? 'https://' + t : t; };
const pkLinkBad = v => { const t = String(v || '').trim(); if (!t) return false; try { const u = new URL(t); return !/^https?:$/.test(u.protocol) || !/\.[a-z]{2,}$/i.test(u.hostname); } catch (err) { return true; } };
const pkFieldFix = (k, v) => k === 'time' ? pkTimeFix(v) : k === 'link' || k === 'streamLink' ? pkLinkFix(v) : v;
/* дата словами → день; год не указан — ближайший такой день: прошёл больше 2 месяцев назад — значит, следующий год */
const pkWhenDay = when => { const m = String(when || '').toLowerCase().match(/(\d{1,2})\s+([а-яё]+)(?:\s+(\d{4}))?/); if (!m) return null; const mi = MON_G.findIndex(x => x.slice(0, 3) === m[2].slice(0, 3)); if (mi < 0) return null;
  const now = new Date(), t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()); let d = new Date(+m[3] || now.getFullYear(), mi, +m[1]);
  if (!m[3] && t0 - d > 14 * 864e5) d = new Date(now.getFullYear() + 1, mi, +m[1]); return {d, t0}; };
const pkPast = when => { const x = pkWhenDay(when); return !!x && x.d < x.t0; };
const pkCal = (k, f) => k === 'when' ? `<button class="ib pk-cal" type="button" data-cal aria-label="Выбрать дату" title="Выбрать дату">${sd('Calendar', '📅')}</button><input type="date" class="pk-dt" tabindex="-1" aria-hidden="true">` : '';
const pkBindFields = (root, f, after) => {
  root.querySelectorAll('[data-fk]').forEach(x => x.addEventListener('change', () => { const k = x.dataset.fk, v = pkFieldFix(k, x.value); if (v !== x.value) x.value = v; f[k] = v.trim(); x.closest('label').classList.toggle('bad', k === 'link' && pkLinkBad(v)); after(); }));
  root.querySelectorAll('[data-cal]').forEach(b => { const d = b.nextElementSibling, inp = b.parentElement.querySelector('[data-fk]');
    b.onclick = () => { try { d.showPicker(); } catch (err) { d.focus(); d.click(); } };
    d.onchange = () => { const w = pkDateWords(d.value); if (!w) return; inp.value = w; f.when = w; inp.closest('label').classList.remove('bad'); after(); }; }); };
const pkIssues = D => { const f = D.facts, L = [];
  const away = /запис|трансляц|следующ/i.test(f.action || ''); /* смотреть запись или узнать о следующем — приходить некуда */
  ['what', 'when', 'place', 'action'].forEach(k => { if (!f[k] && !(k === 'place' && (f.format === 'Онлайн' || away)) && !(k === 'when' && away)) L.push(['err', FSTORY[k], 'f-' + k]); });
  if (/купить/i.test(f.action) && !f.link) L.push(['err', FSTORY.link, 'f-link']);
  if (pkLinkBad(f.link)) L.push(['err', 'Гость не откроет ссылку — проверьте адрес, он начинается с https://', 'f-link']);
  if (pkLinkBad(f.streamLink)) L.push(['err', 'Гость не откроет трансляцию — проверьте адрес, он начинается с https://', 'f-streamLink']);
  if (f.format === 'Офлайн и онлайн' && !f.streamLink) L.push(['rec', 'Гость, который не сможет прийти, не найдёт трансляцию — добавьте ссылку, если она уже есть', 'f-streamLink']);
  if (f.what && !EV_TYPE.test(f.what)) L.push(['rec', 'Гостю будет сложно найти страницу: из названия не ясно, что это за событие — добавьте тип: «Вебинар: …», «Конференция …»', 'f-what']);
  /* дата уже прошла: записаться нельзя */
  if (pkPast(f.when) && !/запис/i.test(f.action || '')) L.push(['err', 'Дата уже прошла — гость не сможет записаться. Проверьте дату или выберите «Смотреть запись»', 'f-when']);
  D.answers.filter(a => a.k === 'next' && pkLines(a).some(l => /^\s*\[кнопка\]/i.test(l)) && !pkLines(a).some(l => /https?:\/\/|\|\s*\S/.test(l))).forEach(a => L.push(['err', 'Гость нажмёт кнопку баннера, а она никуда не ведёт — добавьте ссылку', 'a-' + a.id]));
  if (/трансляц|запись/i.test(f.action) && !f.link) L.push(['err', 'Гость не сможет посмотреть трансляцию — нужна ссылка', 'f-link']);
  /* факт противоречит ответу: другая дата в ответах */
  const d0 = (f.when.match(new RegExp(`\\d{1,2}\\s+(${MONTHS})`, 'i')) || [])[0];
  if (d0) D.answers.forEach(a => pkLines(a).filter(l => /пройд|состоит|начал|старт|дата|перенес|встреч|мероприят|событ/i.test(l)).forEach(l => { const d = (l.match(new RegExp(`\\d{1,2}\\s+(${MONTHS})`, 'i')) || [])[0]; if (d && d.toLowerCase() !== d0.toLowerCase() && !f.when.toLowerCase().includes(d.toLowerCase())) L.push(['err', `Гость запутается: в «Главном» ${d0}, а в ответе «${a.q.replace(/\?$/, '')}» — ${d}`, 'a-' + a.id]); }));
  if (D.left.some(x => !x.done && x.reason !== 'internal')) L.push(['rec', 'Часть материала никуда не попала — решите, нужна ли она гостю', 'pkLeft']);
  return L; };
const chat = () => {
  if (!PK) { const d = G.ls.get('intakeDraft', null); PK = {text: (d && d.text) || '', D: null, wait: ''}; }
  document.body.classList.remove('gx', 'gx-pv');
  const S = PK, H = `<header class="hd"><button class="ib round" id="cBack" aria-label="Назад">${I.back}</button><div class="ch-t"><b>${S.D ? 'Что узнает гость' : 'Новая страница'}</b></div><button class="ib round" id="cMenu" aria-label="Настройки">${I.menu}</button></header>`;
  if (S.wait) { $app.innerHTML = `${H}<main class="ch cr"><div class="pk-wait"><span class="spin"></span><p>${e(S.wait)}<small id="pkSec"></small></p></div></main>`;
    const sec = $app.querySelector('#pkSec'), t0 = Date.now(), tm = setInterval(() => { if (!sec.isConnected) return clearInterval(tm); sec.textContent = ' · ' + Math.round((Date.now() - t0) / 1000) + ' с'; }, 1000);
    $app.querySelector('#cBack').onclick = () => { PK = null; go('home'); }; $app.querySelector('#cMenu').onclick = settings; return; }
  if (!S.D) { $app.innerHTML = `${H}<main class="ch cr"><p class="cr-q">Расскажите о мероприятии: вставьте всё, что есть — бриф, письмо, программу. Если пока только идея — опишите её парой фраз.</p>
      <textarea class="ta cr-text" id="pkMat" rows="10" placeholder="Например: бизнес-завтрак для малого бизнеса про экспорт, 12 февраля, Москва, бесплатно">${e(S.text)}</textarea><p class="hint err" id="pkErr"></p></main>
    <div class="dock ch-dock pk-dock"><button class="pill grad" id="pkGo">Собрать черновик</button></div>`;
    const m = $app.querySelector('#pkMat'); m.oninput = () => { S.text = m.value; pkSave(); };
    $app.querySelector('#cBack').onclick = () => { PK = null; G.ls.set('intakeDraft', null); go('home'); }; $app.querySelector('#cMenu').onclick = settings;
    $app.querySelector('#pkGo').onclick = pkIntake; return; }
  pkAnswers(H); pkScoreBind();
};
/* запрос 1: разбор материалов. Модель не ответила — черновик из кода: материал целиком одним ответом, факты пустые */
const pkIntake = async () => { const S = PK; if (!S.text.trim()) { $app.querySelector('#pkMat').focus(); return; }
  S.wait = 'Разбираю материалы'; chat(); let j = null;
  for (let k = 0; k < 2 && !j; k++) { try { j = await G.ask('Разбор материалов', G.fill(G.prompt('intake').text, {'материалы': S.text.trim()}), {noManual: true}); if (!j || !j.facts) j = null; }
    catch (err) { if (err.message === 'cancel') { S.wait = ''; return chat(); } if (k) toast('Модель не ответила (' + err.message + ') — черновик без разбора.'); } }
  if (PK !== S) return;
  S.D = j ? pkNorm(j) : pkNorm({answers: [{k: 'own', q: 'Что ещё важно знать?', lines: S.text.trim().split('\n'), from: 'materials'}]});
  if (!S.D.facts.action) S.D.facts.action = S.D.facts.when ? 'Зарегистрироваться' : 'Узнать первым';
  S.wait = ''; pkSave(); chat(); scrollTo(0, 0); };
/* чипы — вопросы гостя без ответа, по важности для решения прийти; удалил карточку — чип вернулся */
const pkAsks = () => { const D = PK.D, has = q => D.answers.some(a => a.q.toLowerCase() === q.toLowerCase()), fit = k => !(k === 'place_how' && D.facts.format === 'Онлайн') && !(k === 'price_includes' && !(+D.facts.price > 0));
  const base = Object.entries(QOF).filter(([k]) => k !== 'faq' && (k === 'next' || !D.answers.some(a => a.k === k))).map(([k, q]) => ({q, k}));
  const L = [...base, ...D.asks].filter((a, i, A) => fit(a.k) && (a.k === 'next' || !has(a.q)) && A.findIndex(x => x.q === a.q) === i);
  return L.sort((x, y) => (KSTAGE[x.k] ?? 8) - (KSTAGE[y.k] ?? 8)); };
/* главы вопросов — от третьего лица: что нужно гостю, а не «вопрос анкеты» */
const K3 = {value: 'Зачем идти гостю', program: 'Что будет в программе', speakers: 'Кто выступает', place_how: 'Как гостю добраться и пройти', for_whom: 'Кому подойдёт', price_includes: 'Сколько стоит участие', faq: 'Что ещё спросит гость', partners: 'Кто партнёры', proof: 'Что говорят участники', next: 'Что дальше'};
/* набросок до сборки: первый экран и целевое действие — то, что уже известно; середина — пара строк-заглушек. Без цвета и картинок */
const pkWire = f => { const sk = (n, w) => Array.from({length: n}, (_, i) => `<i style="width:${w[i % w.length]}%"></i>`).join(''), act = f.action || '';
  const head = /купить|билет/i.test(act) ? 'Билеты' : /трансляц|запис/i.test(act) ? 'Трансляция' : /первым|следующ/i.test(act) ? 'Узнать первым' : 'Регистрация';
  const meta = [f.when, f.time, f.format === 'Онлайн' ? 'онлайн' : f.place].filter(Boolean).join(' · ');
  return `<div class="pw"><section class="pw-hero">${f.what ? `<h2>${e(f.what)}</h2>` : `<div class="pw-sk big">${sk(2, [80, 55])}</div>`}${meta ? `<p>${e(meta)}</p>` : `<div class="pw-sk">${sk(1, [45])}</div>`}<span class="pw-btn">${e(act || 'Действие гостя')}</span></section>
    <section class="pw-mid"><div class="pw-sk">${sk(3, [60, 90, 75])}</div><div class="pw-sk">${sk(3, [50, 85, 70])}</div></section>
    <section class="pw-cta"><h3>${head}</h3><span class="pw-btn">${e(act || 'Действие гостя')}</span></section></div>`; };
const pkAnswers = H => { const S = PK, D = S.D, f = D.facts, P = S.tried ? pkProblems() : pkProblems().filter(x => x[0] === 'rec' || /запутается/.test(x[1])), asks = pkAsks();
  const F = (k, label, ph, wide) => `<label class="${wide ? 'wide' : ''} ${S.tried && P.some(x => x[2] === 'f-' + k) ? 'bad' : ''}" id="f-${k}">${label}<span class="pk-fi"><input class="in" data-fk="${k}" value="${e(f[k])}" placeholder="Например: ${ph}"${k === 'link' ? ' inputmode="url"' : ''}>${pkCal(k, f)}</span></label>`;
  /* ввод до сборки — та же панель, что у редактора: Главное, вопросы гостя главами, чипы новых вопросов; справа — набросок страницы */
  const rb = !!(S.re && S.page), open = S.open || 'main', G3 = a => a.k === 'own' ? '' : K3[a.k] || a.q;
  const fOk = ['what', 'when', 'action'].every(k => String(f[k] || '').trim()), fBad = P.filter(x => x[0] === 'err').length;
  const chap = (id, title, stat, body) => `<section class="gx-c${open === id ? ' on' : ''}" data-pc="${id}"><button class="gx-ch" data-pch="${id}" aria-expanded="${open === id}"><b>${title}</b>${stat}${gxIc.cv}</button>${open === id ? `<div class="gx-cb">${body}</div>` : ''}</section>`;
  const FL = (k, label, wide) => `<label class="gx-f${S.tried && P.some(x => x[2] === 'f-' + k) ? ' bad' : ''}" id="f-${k}"><span>${label}</span><input data-fk="${k}" value="${e(f[k] || '')}" placeholder=" "${k === 'link' ? ' inputmode="url"' : ''} autocomplete="off"></label>`;
  const main = (f.what || f.when ? '' : `<div class="gx-chips"><button class="gx-chip" id="pkSample">Заполнить примером</button></div>`)
    + FL('what', 'Что за событие') + FL('when', 'Когда') + FL('time', 'Во сколько')
    + `<div class="gx-chips">${['Офлайн', 'Онлайн', 'Офлайн и онлайн'].map(x => `<button class="gx-chip${f.format === x ? ' on' : ''}" data-fmt="${x}">${x}</button>`).join('')}</div>`
    + (f.format === 'Онлайн' ? '' : FL('place', 'Где')) + (f.format === 'Офлайн и онлайн' ? FL('streamLink', 'Ссылка на трансляцию') : '')
    + `<p class="gx-sub" id="f-action">Что сделать гостю</p><div class="gx-chips">${[...new Set([...ACTIONS, ...(f.action && !ACTIONS.includes(f.action) ? [f.action] : [])])].map(x => `<button class="gx-chip${f.action === x ? ' on' : ''}" data-act="${e(x)}">${e(x)}</button>`).join('')}</div>`
    + FL('link', /трансляц/i.test(f.action) ? 'Ссылка на трансляцию' : /купить/i.test(f.action) ? 'Ссылка на продажу билетов' : 'Ссылка, если это на другом сайте');
  const ans = (a, i) => (a.k === 'own' ? `<label class="gx-f"><span>Вопрос</span><input class="pk-q" data-q="${i}" value="${e(a.q)}" placeholder=" "></label>` : '')
    + `<label class="gx-f ta"><span>${a.k === 'next' ? 'Текст баннера, последней строкой — [кнопка] Подпись | ссылка' : 'Ответ — по строке на пункт'}</span><textarea data-l="${i}" placeholder=" " rows="${Math.max(3, pkLines(a).length + 1)}">${e(a.lines.join('\n'))}</textarea></label>`
    + `<div class="gx-ab"><button class="gx-lnk" data-ai="${i}">${pkLines(a).length ? 'Дописать с ИИ' : 'Предложить ответ'}</button><button class="gx-lnk gx-mute" data-del="${i}">Убрать вопрос</button></div>`
    + (a.from === 'draft' ? '<p class="gx-note">Черновик модели — проверьте факты</p>' : '');
  const left = D.left.filter(x => !x.done);
  $app.innerHTML = `<aside class="gx-p pk-p" id="gxP" aria-label="Вопросы"><div class="gx-top">${rb ? `<button class="gx-ib" id="cBack" aria-label="Отменить и вернуться" title="Отменить">${gxIc.back}</button><h1>Вопросы и пересборка</h1><button class="gx-ib" id="cX" aria-label="Закрыть" title="Закрыть — посмотреть страницу">${gxIc.x}</button>`
      : `<button class="gx-ib" id="cBack" aria-label="Все страницы" title="Все страницы">${gxIc.home}</button><h1>${e(f.what || 'Новая страница')}</h1>`}</div>
    <div class="gx-acc">${chap('main', 'Главное', fBad && S.tried ? gxStat(0, fBad, 1) : gxStat(fOk), main)}
      ${D.answers.map((a, i) => chap('a-' + a.id, e(G3(a) || a.q || 'Свой вопрос'), gxStat(pkLines(a).length), ans(a, i))).join('')}
      ${left.length ? chap('left', 'Не вошло', `<span class="gx-n">${left.length}</span>`, D.left.map((x, i) => x.done ? '' : `<div class="gx-iss"><i></i><span><b>${x.reason === 'internal' ? 'Внутреннее.' : x.reason === 'extra' ? 'Гостю не нужно.' : 'Не нашлось места.'}</b> ${e(String(x.text || (x.a && pkLines(x.a).join(' ')) || '').slice(0, 160))}</span><button class="gx-x" data-lout="${i}" aria-label="Убрать">✕</button><button class="gx-lnk" data-lin="${i}">Вернуть вопросом</button></div>`).join('')) : ''}
      <div class="gx-chips pk-asks">${asks.map((a, i) => `<button class="gx-chip" data-ask="${i}">+ ${e(K3[a.k] && !D.answers.some(x => x.k === a.k) ? K3[a.k] : a.q)}</button>`).join('')}<button class="gx-chip" id="pkOwn">+ Свой вопрос</button><button class="gx-chip" id="pkMore" ${D.noMore ? 'disabled' : ''}>${D.noMore ? 'Больше вопросов нет' : gxIc.ai + 'Ещё вопросы'}</button></div>
      <p class="hint err" id="pkErr"></p></div>
    <div class="gx-ft"><button class="gx-go" id="pkBuild">${rb ? 'Пересобрать страницу' : 'Собрать страницу'}</button>${rb ? '<p class="gx-note c">Ручные правки разделов сбросятся</p>' : ''}</div></aside>
    <div class="gx-w pk-w"><main id="pkWire">${pkWire(f)}</main></div>`;
  document.body.classList.add('gx'); document.body.classList.remove('gx-pv');
  $app.querySelectorAll('[data-pch]').forEach(b => b.onclick = () => { S.open = open === b.dataset.pch ? '-' : b.dataset.pch; chat(); });
  { const sm = $app.querySelector('#pkSample'); if (sm) sm.onclick = () => { Object.assign(f, {what: 'Бизнес-завтрак «Экспорт без страха»', when: '12 февраля', time: '9:00–11:00', format: 'Офлайн', place: 'Москва, Тверская, 1', action: 'Зарегистрироваться'}); pkSave(); chat(); }; }
  { const cx = $app.querySelector('#cX'); if (cx) cx.onclick = () => { const id = S.page; PK = null; GX.pv = true; go('edit', id); }; }
  $app.querySelectorAll('[data-fk]').forEach(x => x.addEventListener('input', () => { const w = $app.querySelector('#pkWire'); if (w) w.innerHTML = pkWire(f); if (x.dataset.fk === 'what' && !rb) { const h = $app.querySelector('.gx-top h1'); if (h) h.textContent = x.value || 'Новая страница'; } }));
  const redraw = () => { pkSave(); chat(); }, focusA = id => setTimeout(() => { const c = $app.querySelector(`[data-pc="a-${id}"]`); if (c) { c.scrollIntoView({block: 'nearest', behavior: 'smooth'}); const t = c.querySelector('textarea'); if (t) setTimeout(() => t.focus({preventScroll: true}), 200); } }, 30);
  { const cm = $app.querySelector('#cMenu'); if (cm) cm.onclick = settings; }
  $app.querySelector('#cBack').onclick = () => { pkSave(); const id = PK && PK.re && PK.page; PK = null; if (id) { GX.pv = false; go('edit', id); } else go('home'); };
  $app.querySelectorAll('[data-fk]').forEach(x => x.oninput = () => { f[x.dataset.fk] = x.dataset.fk === 'price' ? pkPrice(x.value) : x.value.trim(); x.closest('label').classList.remove('bad'); pkSave(); });
  pkBindFields($app, f, pkSave);
  $app.querySelectorAll('[data-fmt]').forEach(b => b.onclick = () => { f.format = b.dataset.fmt; redraw(); });
  $app.querySelectorAll('[data-act]').forEach(b => b.onclick = () => { f.action = b.dataset.act; redraw(); });
  $app.querySelectorAll('[data-q]').forEach(x => x.oninput = () => { D.answers[+x.dataset.q].q = x.value; pkSave(); });
  $app.querySelectorAll('[data-l]').forEach(x => x.oninput = () => { const a = D.answers[+x.dataset.l]; a.lines = x.value.split('\n'); if (a.from === 'draft') a.from = 'user'; pkSave(); });
  $app.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { D.answers.splice(+b.dataset.del, 1); redraw(); });
  $app.querySelectorAll('[data-ask]').forEach(b => b.onclick = () => { const q = asks[+b.dataset.ask], a = {k: q.k, q: q.q, lines: [], from: 'user', id: pkUid()}; D.answers.push(a); S.open = 'a-' + a.id; redraw(); focusA(a.id); });
  $app.querySelector('#pkOwn').onclick = () => { const a = {k: 'own', q: '', lines: [], from: 'user', id: pkUid()}; D.answers.push(a); S.open = 'a-' + a.id; redraw(); setTimeout(() => { const c = $app.querySelector('.pk-q'); if (c) c.focus(); }, 30); };
  $app.querySelectorAll('[data-lin]').forEach(b => b.onclick = () => { const x = D.left[+b.dataset.lin]; x.done = true; D.answers.push(x.a ? {...x.a, from: 'user', id: pkUid()} : {k: 'own', q: 'Что ещё важно знать?', lines: [x.text], from: 'materials', id: pkUid()}); redraw(); });
  $app.querySelectorAll('[data-lout]').forEach(b => b.onclick = () => { D.left[+b.dataset.lout].done = true; redraw(); });
  $app.querySelectorAll('[data-to]').forEach(b => b.onclick = () => { const c = document.getElementById(b.dataset.to); if (!c) return; c.scrollIntoView({block: 'center', behavior: 'smooth'}); const x = c.querySelector('input,textarea'); if (x) setTimeout(() => x.focus({preventScroll: true}), 300); });
  const ctx = () => JSON.stringify({facts: {...f, price: pkPriceText(f.price)}, answers: D.answers.map(a => ({q: a.q, lines: pkLines(a)}))}, null, 1);
  $app.querySelectorAll('[data-ai]').forEach(b => b.onclick = async () => { const a = D.answers[+b.dataset.ai], had = pkLines(a).length; b.disabled = true; b.classList.add('busy-ai');
    try { const j = await G.ask(had ? 'Дописать ответ' : 'Предложить ответ', G.fill(G.prompt('answer').text, {'задача': had ? 'Дополни и улучши ответ автора на вопрос гостя, не теряя его фактов.' : 'Предложи ответ на вопрос гостя по фактам и другим ответам автора.', 'данные': ctx() + '\n\nВопрос гостя: ' + a.q + '\nТекущий ответ:\n' + (pkLines(a).join('\n') || '(пусто)')}), {noManual: true});
      /* модели отвечают по-разному: список строк, одна строка с переносами, другое имя поля */
      const raw = j && (j.lines ?? j.answer ?? j.text ?? j.lines_ ?? (Array.isArray(j) ? j : null)), L = (Array.isArray(raw) ? raw : typeof raw === 'string' ? raw.split(/\n+/) : []).map(x => String(typeof x === 'object' && x ? x.text || x.line || '' : x).replace(/^\s*[-•]\s*/, '').trim()).filter(Boolean);
      if (L.length) { a.lines = L; a.from = 'draft'; toast(had ? 'Ответ дополнен — проверьте факты' : 'Черновик ответа готов — проверьте факты'); }
      else toast(had ? 'Модель не нашла, что добавить' : 'Модели не хватило фактов — напишите пару слов, и она дополнит'); }
    catch (err) { if (err.message !== 'cancel') toast(err.message); }
    redraw(); });
  $app.querySelector('#pkMore').onclick = async () => { const b = $app.querySelector('#pkMore'); b.disabled = true; b.textContent = 'Думаю над вопросами гостя…';
    try { const j = await G.ask('Ещё вопросы гостя', G.fill(G.prompt('guestq').text, {'данные': ctx() + '\n\nУже предлагались:\n' + [...D.asks.map(a => a.q), ...Object.values(QOF)].join('\n')}), {noManual: true});
      const add = (Array.isArray(j && j.asks) ? j.asks : []).filter(a => a && a.q).map(a => ({q: String(a.q).trim(), k: KSTAGE[a.k] != null || a.k === 'faq' ? a.k : 'own'})).filter(a => !D.asks.some(x => x.q === a.q));
      if (!add.length) D.noMore = true; D.asks.push(...add); }
    catch (err) { if (err.message !== 'cancel') toast(err.message); }
    redraw(); };
  $app.querySelector('#pkBuild').onclick = pkBuild;
};
/* план страницы — код: ответы по весу и по пути гостя; модель пишет только текст блоков */
/* второе действие гостя: материалы самого события (презентация, запись, чек-лист, слайды) со ссылкой — не баннер «что ещё»,
   а второстепенная кнопка в первом экране рядом с главной. «Скачать» без предмета — дописываем предмет из заголовка */
const MAT = [[/презентац/i, 'презентацию'], [/слайд/i, 'слайды'], [/чек-?лист/i, 'чек-лист'], [/конспект/i, 'конспект'], [/материал/i, 'материалы'], [/гайд|руководств/i, 'гайд'], [/запис/i, 'запись'], [/трансляц/i, 'трансляцию']];
const NEXT_RE = /следующ\w*\s+(конференц|встреч|событи|вебинар|митап|форум|раз|сезон|поток)|оставьте\s+(почту|e-?mail|контакт|телефон)|узна(ть|йте)\s+(первым|о следующ)/i;
const pkAct2 = L => { const all = L.join(' '), bl = L.find(l => /^\s*\[кнопка\]/i.test(l)) || ''; const [lb, href] = bl.replace(/^\s*\[кнопка\]\s*/i, '').split('|').map(x => (x || '').trim());
  const head = L.filter(l => l !== bl).slice(0, 1).join(' '), m = MAT.find(([re]) => re.test(head) || re.test(lb)); if (!m || !href || !/^https?:\/\//i.test(href)) return null;
  if (/академи|курс|счёт|счет|подписк|продукт/i.test(head) && !MAT.slice(0, 6).some(([re]) => re.test(head))) return null;
  const verb = (lb || 'Скачать').split(/\s+/)[0], label = lb && lb.split(/\s+/).length > 1 ? lb : `${verb} ${m[1]}`;
  return label.length <= 24 ? {label: label[0].toUpperCase() + label.slice(1), href} : null; };
const pkPlan = D => { const blocks = [], short = [], meta = {line: [], who: '', banners: []};
  /* несколько ответов «Мне ли это?» — один: смысл один, повторять его в разных блоках нельзя */
  const whos = D.answers.filter(a => a.k === 'for_whom' && pkLines(a).length), list = whos.length > 1 ? [{...whos[0], lines: whos.flatMap(pkLines)}, ...D.answers.filter(a => a.k !== 'for_whom')] : D.answers;
  list.forEach(a => { const L = pkLines(a); if (!L.length) return; const len = L.join(' ').length;
    /* прошедшее событие и «следующее — оставьте почту»: это не баннер, а второе действие — форма «Узнать о следующем» */
    if (/запис/i.test(D.facts.action || '') && NEXT_RE.test(L.join(' ')) && !L.some(l => /^\s*\[кнопка\].*https?:/i.test(l))) { meta.next = L.filter(l => !/^\s*\[кнопка\]/i.test(l)).join(' '); return; }
    if (a.k === 'next') { const x = !meta.act2 && pkAct2(L); if (x) { meta.act2 = {...x, aid: a.id}; return; } meta.banners.push(Object.assign(L, {aid: a.id})); return; } /* баннер — словами автора, после регистрации: «что ещё», когда главное решение принято или гость решил не идти */
    if (/длится|продолжительн/i.test(a.q) && L.length === 1 && len < 40) { meta.line.push(L[0]); return; }
    if (a.k === 'for_whom' && L.length === 1 && len <= 140) { meta.who = L[0]; return; }
    if (!KOWN.includes(a.k) && (a.k === 'faq' || (L.length === 1 && len <= 140))) { short.push(a); return; }
    const timed = L.filter(l => /^\s*\d{1,2}[:.]\d{2}/.test(l)).length * 2 >= L.length;
    const shape = a.k === 'program' && timed ? 'time' : a.k === 'speakers' ? 'people' : L.length > 1 ? 'cards' : 'text';
    blocks.push({id: 'b' + blocks.length, k: a.k, title: KSEC[a.k] || a.q.replace(/\?$/, ''), shape, from: [{q: a.q, lines: L}], aids: [a.id], stage: KSTAGE[a.k] ?? 8}); });
  if (short.length) blocks.push({id: 'faq', k: 'faq', title: 'Вопросы и ответы', shape: 'faq', from: short.map(a => ({q: a.q, lines: pkLines(a)})), aids: short.map(a => a.id), stage: 9});
  blocks.sort((x, y) => x.stage - y.stage);
  return {blocks, meta}; };
/* план страницы по пути гостя: модель решает по смыслу (что объединить, что главное, что в вопросы, что лишнее), код проверяет и ничего не теряет.
   Без модели или при сбое — план кодом (pkPlan). Этапы и роли — из сценария «Свободный» (cjm) */
const CJM = () => G.scenario('free').cjm || [];
const ROLE_STAGE = () => { const o = {}; CJM().forEach((c, i) => c.roles.forEach(r => { o[r] = i + 1; })); return o; };
const pkGoal = f => /купить/i.test(f.action || '') ? 'купили билет' : /заявк/i.test(f.action || '') ? 'оставили заявку' : /трансляц|запис/i.test(f.action || '') ? 'посмотрели событие' : /узнать/i.test(f.action || '') ? 'подписались на новости о событии' : 'зарегистрировались';
const pkOwnA = a => a.k === 'own' || a.from === 'user';
const pkShape = (role, L) => role === 'program' && L.filter(l => /^\s*\d{1,2}[:.]\d{2}/.test(l)).length * 2 >= L.length ? 'time' : role === 'speakers' ? 'people' : role === 'faq' ? 'faq' : L.length > 1 ? 'cards' : 'text';
const pkPlanAI = async D => {
  const base = pkPlan(D), st0 = G.llmSettings(); if (!(st0.mode === 'api' && st0.key)) return base;
  const list = D.answers.filter(a => a.k !== 'next' && pkLines(a).length); if (list.length < 2) return base;
  const st = ROLE_STAGE(), roles = Object.keys(st); let j = null;
  try { j = await G.ask('План страницы', G.fill(G.prompt('plan').text, {'цель': pkGoal(D.facts), 'вход': JSON.stringify({facts: D.facts, answers: list.map(a => ({id: a.id, q: a.q, lines: pkLines(a), own: pkOwnA(a) || undefined})), stages: CJM().map(c => ({stage: c.stage, ask: c.ask, roles: c.roles}))}, null, 1)}), {noManual: true}); }
  catch (err) { if (err.message === 'cancel') throw err; return base; }
  if (!j || !Array.isArray(j.blocks) || !j.blocks.length) return base;
  const byId = Object.fromEntries(list.map(a => [a.id, a])), used = new Set(), take = id => { if (!byId[id] || used.has(id)) return null; used.add(id); return byId[id]; };
  const blocks = [], faq = [], meta = {...base.meta, line: [...base.meta.line.filter(() => false)]};
  const mk = (role, title, A) => { const L = A.flatMap(pkLines); return {id: 'b' + blocks.length, k: A[0].k, role, title: String(title || '').trim().slice(0, 60) || KSEC[A[0].k] || A[0].q.replace(/\?$/, ''), shape: pkShape(role, L), from: A.map(a => ({q: a.q, lines: pkLines(a)})), aids: A.map(a => a.id), stage: st[role] || 5}; };
  j.blocks.forEach(x => { const A = (Array.isArray(x && x.aids) ? x.aids : []).map(take).filter(Boolean); if (A.length) blocks.push(mk(roles.includes(x.role) ? x.role : 'block', x.title, A)); });
  (Array.isArray(j.line) ? j.line : []).forEach(id => { const a = byId[id], L = a ? pkLines(a) : []; if (a && !used.has(id) && L.length === 1 && L[0].length <= 40) { used.add(id); meta.line.push(L[0]); } });
  (Array.isArray(j.faq) ? j.faq : []).forEach(id => { const a = take(id); if (a) faq.push(a); });
  const drop = []; (Array.isArray(j.drop) ? j.drop : []).forEach(x => { const a = byId[x && x.aid]; if (!a || used.has(a.id) || pkOwnA(a)) return; used.add(a.id); drop.push({a, why: String(x.why || '').trim()}); });
  /* ничего не теряется молча: ответ, о котором модель забыла, — короткий в вопросы, длинный — своим блоком */
  list.filter(a => !used.has(a.id)).forEach(a => { const L = pkLines(a); if (L.length === 1 && L[0].length <= 140 && !['program', 'speakers'].includes(a.k)) faq.push(a); else blocks.push(mk(KROLE[a.k] && roles.includes(KROLE[a.k]) ? KROLE[a.k] : 'block', KSEC[a.k], [a])); });
  blocks.sort((x, y) => x.stage - y.stage);
  /* не длиннее 9 блоков: лишнее с конца — в вопросы */
  while (blocks.length + (faq.length ? 1 : 0) > 9 && blocks.length > 1) { const x = blocks.pop(); x.aids.forEach(id => faq.push(byId[id])); }
  if (faq.length) blocks.push({id: 'faq', k: 'faq', role: 'faq', title: 'Вопросы и ответы', shape: 'faq', from: faq.map(a => ({q: a.q, lines: pkLines(a)})), aids: faq.map(a => a.id), stage: 9});
  /* не для гостя — в «Не вошло» с причиной: вернуть можно оттуда */
  drop.forEach(({a, why}) => { D.left.push({text: `${a.q} ${pkLines(a).join(' ')}`, reason: 'extra', why, a: {...a}}); D.answers = D.answers.filter(x => x !== a); });
  blocks.forEach((b, i) => { if (b.id !== 'faq') b.id = 'b' + i; });
  return {blocks, meta, src: 'model'}; };
/* запрос 2 и сборка: первый экран и регистрация — из фактов кодом; блоки — текст модели; шаблоны — код; укладка — если не влезло */
const pkBuild = async () => { const S = PK, D = S.D, f = D.facts; S.tried = true;
  const miss = pkProblems().filter(x => x[0] === 'err');
  S.wait = 'Раскладываю ответы по пути гостя'; chat(); let P0;
  try { P0 = await pkPlanAI(D); } catch (err) { S.wait = ''; return chat(); }
  if (PK !== S) return;
  const {blocks, meta} = P0; S.planSrc = P0.src || 'code'; const all = b => b.from.flatMap(a => a.lines);
  const raw = b => `[h2] ${b.title}\n` + (b.shape === 'faq' ? b.from.map(a => `- ${a.q} — ${a.lines.join(' ')}`) : b.shape === 'text' ? all(b) : all(b).map(l => '- ' + l)).join('\n');
  /* шаблон до текста: код подбирает шаблон под ответ как есть, модель пишет сразу в его лимиты — укладка и обрезка не нужны */
  const draft = G.newPage('', 'free', ''); draft.blocks = blocks.map(b => G.newBlock(b.role || KROLE[b.k] || 'block', raw(b))); G.autoPick(draft, true);
  const limits = blocks.map((b, i) => { const bl = draft.blocks[i], t0 = G.tpl(bl.tpl); if (!t0) return null; const t = G.tplFor(bl, t0) || t0, x = G.tplInfo(t0), o = {h2: G.HEAD.max};
    if (x.n || x.any) Object.assign(o, {items: x.any ? 'сколько в ответах' : t.items.n, item_title: x.iTitle && x.iTitle.max, item_text: x.iText && x.iText.max, item_meta: x.iMeta && x.iMeta.max});
    else if (x.text[0]) o.text = x.text[0].max;
    if (b.shape === 'time' && o.items) { o.item_text = x.iTitle && x.iTitle.max; delete o.item_title; } /* «9:00 — Тема»: до тире — время, лимит у темы */
    return o; });
  S.wait = 'Пишу текст страницы под шаблоны'; chat(); let j = null;
  /* текст по блокам: по API — запрос на каждый блок, все сразу; первый экран и регистрация — отдельным запросом.
     Блок без ответа берётся из ответов как есть. Без API — один запрос на всю страницу, как раньше */
  const st0 = G.llmSettings(), inp = plan => G.fill(G.prompt('compose').text, {'вход': JSON.stringify({facts: {...f, price: pkPriceText(f.price)}, hero: HLIM(), plan}, null, 1)});
  if (blocks.length && st0.mode === 'api' && st0.key && G.askMany) {
    const plans = blocks.map(({id, title, shape, from}, i) => [{id, title, shape, from, limits: limits[i]}]);
    try { const R = await G.askMany('Пишу текст блоков', [inp([]), ...plans.map(inp)]);
      j = {title: (R[0] || {}).title || '', subtitle: (R[0] || {}).subtitle || '', cta_title: (R[0] || {}).cta_title || '', blocks: R.slice(1).flatMap((x, i) => x && Array.isArray(x.blocks) ? x.blocks.filter(y => y && y.id === blocks[i].id) : [])};
      const miss = blocks.length - j.blocks.length; if (miss) toast(`Модель не ответила по ${G.num(miss, 'блоку', 'блокам', 'блокам')} — там текст из ваших ответов как есть`); }
    catch (err) { if (err.message === 'cancel') { S.wait = ''; return chat(); } j = null; } }
  if (blocks.length && !j) for (let k = 0; k < 2 && !j; k++) { try { j = await G.ask('Текст страницы', G.fill(G.prompt('compose').text, {'вход': JSON.stringify({facts: {...f, price: pkPriceText(f.price)}, hero: HLIM(), plan: blocks.map(({id, title, shape, from}, i) => ({id, title, shape, from, limits: limits[i]}))}, null, 1)}), {noManual: true}); if (!Array.isArray(j.blocks)) j = null; }
    catch (err) { if (err.message === 'cancel') { S.wait = ''; return chat(); } if (k) toast('Модель не ответила (' + err.message + ') — текст из ваших ответов как есть.'); } }
  if (PK !== S) return;
  /* факты не выдумываются: время, которого нет в ответах, или лишние пункты у людей и программы — блок берётся из ответов как есть */
  const honest = (b, t) => { const src = b.from.map(a => a.lines.join(' ')).join(' ') + ' ' + JSON.stringify(f), items = t.split('\n').filter(l => /^\s*-\s/.test(l)).length, n = b.from.reduce((x, a) => x + a.lines.length, 0);
    if ((t.match(/\b\d{1,2}[:.]\d{2}\b/g) || []).some(x => !src.includes(x) && !src.includes(x.replace('.', ':')))) return false;
    if ((b.shape === 'people' || b.shape === 'time') && items > n) return false;
    if (/в материалах|не указан|нет данных|уточняется у организатор/i.test(t)) return false; return true; };
  const got = id => { const x = j && j.blocks.find(b => b && b.id === id), b = blocks.find(y => y.id === id), t = x ? String(x.text || '').replace(/\\n/g, '\n').trim() : ''; return t && honest(b, t) ? t : ''; };
  const L0 = HLIM(), sub0 = (j && String(j.subtitle || '').trim()) || '', sub = sub0.length <= L0.subtitle ? sub0 : '', ctT = (j && String(j.cta_title || '').trim()) || '';
  const t0 = (j && String(j.title || '').trim()) || '', title = t0 && t0.length <= L0.title ? t0 : '';
  const H0 = pkHero(f, meta, sub, title), hero = H0.hero, act = H0.act, cta = H0.next ? pkCta(f, 'Узнать о следующем', meta.next, '#cta') : pkCta(f, act, ctT, H0.href);
  const p = G.newPage(String(f.what || 'Мероприятие').slice(0, 80), 'free', ''); if (S.page) p.id = S.page;
  /* баннер: первая строка — заголовок, остальное — текст, строка с кнопкой — кнопка */
  const banner = L => { let btn = L.find(l => /^\s*\[кнопка\]/i.test(l)); const last = L[L.length - 1];
    if (!btn && L.length > 1 && last.length <= 30 && !/[.!?]$/.test(last)) btn = '[кнопка] ' + last; /* «Перейти в Академию» последней строкой — кнопка */
    const rest = L.filter(l => l !== btn && '[кнопка] ' + l !== btn);
    /* длинная первая строка — не заголовок: заголовок — до двоеточия или первой точки, остальное — текстом */
    let h = rest[0] || 'Что ещё полезного', tail = rest.slice(1);
    if (h.length > 70) { const m = h.match(/^(.{12,70}?)(?::\s+|\.\s+)(.+)$/); if (m) { tail = [m[2], ...tail]; h = m[1]; } }
    return [`[h2] ${h}`, ...tail, btn || ''].filter(Boolean).join('\n'); };
  const bans = meta.banners.map(L => Object.assign(G.newBlock('block', banner(L)), {verbatim: 1, aids: [L.aid]}));
  /* запись со ссылкой — плеер сразу после первого экрана: гость пришёл смотреть */
  /* запись — это и есть целевой блок: он собирается плеером (G.pool: шаблоны «Видео» для «Смотреть … | ссылка»).
     Внизу форма «Узнать о следующем» — тогда плеер отдельным блоком перед ней */
  const vid = H0.next && /запис|трансляц/i.test(act) && /^https?:/i.test(H0.href || '') ? [G.newBlock('video', `[h2] Запись\n[кнопка] ${act} | ${H0.href}`)] : [];
  /* место: адрес строкой и кнопка маршрута, если её нет */
  const mid = blocks.map(b => { const nb = Object.assign(G.newBlock(b.role || KROLE[b.k] || 'block', got(b.id) || raw(b)), {aids: b.aids});
    if (nb.role === 'location' && f.place && f.format !== 'Онлайн' && !/\[кнопка\]/.test(nb.text)) nb.text += `\n[кнопка] Построить маршрут | https://yandex.ru/maps/?text=${encodeURIComponent(f.place)}`; return nb; });
  p.blocks = [G.newBlock('hero', hero), ...mid, ...vid, G.newBlock('cta', cta), ...bans];
  p.text = p.blocks.map(b => b.text).join('\n\n'); p.intake = {text: S.text, D, sub, ctaTitle: ctT, title, titleFor: f.what}; p.look = {anim: {type: 'auto', trig: 'scroll'}, rhythm: 'alt'};
  /* зерно разнообразия: среди одинаково подходящих шаблонов у каждой страницы свой выбор */
  p.seed = 1 + Math.floor(Math.random() * 9973);
  G.fixByCode(p); G.autoPick(p, true); pkCtaTpl(p, f);
  A.page = p; A.view = 'edit'; A.sel = null;
  let note = miss.length ? `Страница собрана · гость застрянет в ${G.num(miss.length, 'месте', 'местах', 'местах')} — что дополнить, видно в «Поделиться»` : '';
  if (report(p).rows.fit.length) { S.wait = 'Укладываю текст в шаблоны'; chat(); try { await G.runAdapt(p, 'fit', p.blocks.filter(b => b.role !== 'hero' && b.role !== 'cta' && !bans.includes(b)).map(b => b.id)); } catch (err) { note = (note ? note + ' ' : '') + 'Текст не уложен в шаблоны — уложить можно в меню ИИ.'; } }
  /* пересборка: оформление, картинки и закреплённые шаблоны остаются; блок, поправленный руками, не перезаписывается — если его ответы изменились, автор решит сам */
  const sigOf = b => JSON.stringify((b.aids || []).map(id => (D.answers.find(a => a.id === id) || {}).lines || []));
  const old = S.page ? await G.store.get(S.page) : null, oi = old && old.intake; let fresh = 0;
  if (old && old.blocks && old.blocks.length) { p.created = old.created || p.created; p.look = old.look || p.look; if (old.seed) { p.seed = old.seed; G.autoPick(p); } const keyOf = x => x.role === 'hero' || x.role === 'cta' ? x.role : JSON.stringify(x.aids || []);
    /* решено: пересборка из ответов собирает блоки с нуля — ручные правки блоков не переносятся (вернуть исходное проще, чем помнить правки) */
    void keyOf; void sigOf; void oi; }
  if (fresh) note = (note ? note + '. ' : '') + `Ответы изменились в ${G.num(fresh, 'блоке', 'блоках', 'блоках')}, которые вы правили руками — решите, обновлять ли их`;
  { const st0 = G.llmSettings(); if (st0.mode === 'api' && st0.key) { S.wait = 'Читаю страницу глазами гостя'; chat(); const keep = p.intake.built; p.intake.built = Object.fromEntries(p.blocks.map(b => [b.id, b._gen !== undefined ? b._gen : b.text]));
    const r0 = await guestRead(p, {quiet: true}); if (PK !== S) return; p.intake.built = keep; if (r0 && r0.fixed.length) note = (note ? note + '. ' : '') + `Гриди поправила ${G.num(r0.fixed.length, 'место', 'места', 'мест')} — видно в «Проверке»`; } }
  G.autoImages(p); p.intake.built = Object.fromEntries(p.blocks.map(b => [b.id, b._gen !== undefined ? b._gen : b.text])); p.intake.sig = Object.fromEntries(p.blocks.map(b => [b.id, sigOf(b)])); p.blocks.forEach(b => delete b._gen);
  PK = null; G.ls.set('intakeDraft', null);
  location.hash = '#/p/' + p.id; document.body.classList.add('shell'); A.after = fresh ? 'page' : 'prev'; done(p, note); };
/* регистрация без внешней ссылки — форма на странице: «Узнать…» и регистрация на месте ведут сюда */
/* первый экран и регистрация — кодом из «Главного»: правка фактов меняет страницу сразу, без модели. «Сейчас» меняет кнопку и строку с датой */
const STATES = ['Идёт набор', 'Мест нет', 'Перенесли', 'Прошло'];
/* лимиты первого экрана — самые строгие среди шаблонов админки: заголовок и подзаголовок не обрезаются */
const HLIM = () => { const T = G.lib.all('templates').filter(t => t.type === 'Первый экран' && (t.fields || []).some(f => f.role === 'meta')), m = role => Math.min(...T.map(t => ((t.fields || []).find(x => x.role === role) || {}).max || 999));
  return T.length ? {title: m('title'), meta: m('meta'), subtitle: m('lead')} : {title: 40, meta: 60, subtitle: 70}; };
/* заголовок первого экрана: от модели — если влез; иначе суть события до двоеточия или тире, остальное — в подзаголовок */
const pkTitle = (what, title) => { const L0 = HLIM(); what = String(what || 'Мероприятие').trim(); if (title) return {t: title, rest: ''}; if (what.length <= L0.title) return {t: what, rest: ''};
  const m = what.match(/^(.{6,}?)\s*[:—–]\s*(.+)$/); if (m && m[1].length <= L0.title) return {t: m[1], rest: m[2][0].toUpperCase() + m[2].slice(1)};
  return {t: what, rest: ''}; };
/* главная кнопка = действие × «Сейчас». Запись события — не состояние: у неё «Сейчас» нет. «Мест нет» — только где есть места: регистрация, билет.
   После события ссылка на трансляцию не подменяет ссылку на запись: запись — отдельное поле; нет его — «Узнать о следующем» с формой на странице */
const pkStates = f => /запись/i.test(f.action || '') ? [] : /регистр|билет/i.test(f.action || 'Зарегистрироваться') ? STATES : STATES.filter(x => x !== 'Мест нет');
/* кнопок в первом экране до двух, но главная одна. Вторая — только когда событие недоступно, а видео есть:
   «Мест нет» + трансляция → «Смотреть трансляцию» и «Узнать о следующем»; «Прошло» + запись → «Смотреть запись» и «Узнать о следующем» */
const pkAct = f => { const st = pkStates(f).includes(f.state) ? f.state : '', base = f.action || 'Зарегистрироваться';
  if (st === 'Мест нет' && f.streamLink) return {act: 'Смотреть трансляцию', href: f.streamLink, act2: 'Узнать о следующем', href2: '#cta', why: 'мест нет, но есть трансляция; вторая кнопка соберёт контакты на следующее'};
  if (st === 'Прошло' && f.recLink) return {act: 'Смотреть запись', href: f.recLink, act2: 'Узнать о следующем', href2: '#cta', why: 'событие прошло, запись есть; вторая кнопка соберёт контакты на следующее'};
  if (st === 'Мест нет') return {act: 'Узнать о следующем', href: '#cta', why: 'мест нет — соберём контакты на следующее'};
  if (st === 'Перенесли') return f.when ? {act: base, href: f.link || '#cta', why: 'новая дата — в строке под заголовком'} : {act: 'Узнать о новой дате', href: '#cta', why: 'даты нет — соберём контакты'};
  if (st === 'Прошло') return {act: 'Узнать о следующем', href: '#cta', why: 'записи нет — соберём контакты на следующее'};
  if (!f.when && !/запись/i.test(base)) return {act: 'Узнать первым', href: '#cta', why: 'даты нет — соберём контакты'};
  /* офлайн и онлайн: главная кнопка — действие, вторая — трансляция для тех, кто не придёт */
  if (f.format === 'Офлайн и онлайн' && f.streamLink && !/трансляц|запис/i.test(base)) return {act: base, href: f.link || '#cta', act2: 'Смотреть трансляцию', href2: f.streamLink, why: 'можно прийти или смотреть онлайн'};
  return {act: base, href: f.link || '#cta', why: f.link ? 'ваша ссылка' : 'форма на странице'}; };
const pkHero = (f, meta, sub, title) => { const st = pkStates(f).includes(f.state) ? f.state : ''; let {act, href, act2, href2} = pkAct(f);
  if (!act2 && meta && meta.act2 && meta.act2.label !== act) { act2 = meta.act2.label; href2 = meta.act2.href; } /* материалы события — второстепенной кнопкой */
  /* запись + «узнать о следующем»: блок внизу — форма на следующее событие; в первом экране — второй кнопкой, если место не занято материалами */
  const next = !!(meta && meta.next && /запис/i.test(act)); if (next && !act2) { act2 = 'Узнать о следующем'; href2 = '#cta'; }
  const rec = /запись/i.test(f.action || ''), when = f.when;
  const date = st === 'Перенесли' ? (when ? 'Перенесли на ' + when : 'Перенесли — новая дата скоро') : st === 'Прошло' ? (when ? 'Прошло ' + when : 'Прошло') : rec ? (when ? 'Запись от ' + when : 'Запись') : when || 'Дата скоро';
  /* строка фактов — единственный подзаголовок первого экрана (в шаблоне одно поле): не влезает — сначала уходит длительность, потом адрес до города, потом цена */
  const L0 = HLIM(), place = rec ? '' : f.format === 'Онлайн' ? 'Онлайн' : f.format === 'Офлайн и онлайн' ? [String(f.place || '').split(',')[0], 'онлайн'].filter(Boolean).join(' и ') : f.place, tm = rec || st === 'Прошло' ? '' : f.time, pr = !rec && (+f.price > 0 || f.price === '0') ? pkPriceText(f.price) : '', full = st === 'Мест нет' ? 'Мест нет' : '';
  const P0 = +f.price > 0 ? pr : '', variants = [[date, tm, ...((meta && meta.line) || []), place, pr, full], [date, tm, place, pr, full], [date, tm, String(place || '').split(',')[0], pr, full], [date, tm, String(place || '').split(',')[0], P0, full], [date, tm, P0, full], [date, tm, full]];
  const line = variants.map(v => v.filter(Boolean).join(' · ')).find(x => x.length <= L0.meta) || date;
  /* подзаголовок — отдельное поле: «для кого» или вторая часть длинного названия */
  const T0 = pkTitle(f.what, title), sb = [sub, T0.rest, meta && meta.who].find(x => x && x.length <= L0.subtitle) || '';
  return {act, href, next, hero: [`[h1] ${T0.t}`, line, sb, `[кнопка] ${act} | ${href}`, ...(act2 ? [`[кнопка] ${act2} | ${href2}`] : [])].filter(Boolean).join('\n')}; };
/* форма на странице — только когда гость оставляет данные здесь: регистрация, заявка, «узнать первым» без своей ссылки.
   Есть своя ссылка (продажа билетов, запись, внешняя регистрация) — блок с кнопкой, без формы */
const pkCtaTpl = (p, f) => { const c = p.blocks.find(b => b.role === 'cta'); if (!c || c.tplLock) return; const t = G.tpl(c.tpl) || {}, act = pkAct(f).act || '';
  const needForm = !f.link && !/смотреть|купить/i.test(act);
  if (needForm || !/форма|^tf-/i.test(`${t.id} ${t.name}`)) return;
  const R0 = G.rank(c, p).filter(x => G.typeOf(x.t) === 'Регистрация'); if (R0.length) c.tpl = R0[0].t.id; };
const pkCta = (f, act, ct, href) => { const st = pkStates(f).includes(f.state) ? f.state : '', ln = st === 'Прошло' || /следующ|запись/i.test(act) ? (act === 'Узнать о следующем' && ct && ct.length <= 140 ? ct : '') : [f.when, f.time, f.format === 'Онлайн' ? 'Онлайн' : f.place].filter(Boolean).join(' · '); /* у кнопки — полный адрес: в первом экране он часто сокращён до города */
  return [`[h2] ${ct && ct.toLowerCase() !== act.toLowerCase() && !/следующ|запись/i.test(act) ? ct : act === 'Узнать первым' ? 'Узнайте первым о дате' : act === 'Узнать о следующем' ? 'Сообщим о следующем событии' : act === 'Смотреть запись' ? 'Запись доступна' : 'Ждём вас'}`, ...(ln ? [ln] : []), `[кнопка] ${act}${href && href !== '#cta' ? ' | ' + href : ''}`].join('\n'); };
/* «Главное» поменяли в настройках: первый экран и регистрация пересобираются кодом */
const pkFacts = p => { const I0 = p.intake, f = I0.D.facts, meta = pkPlan(I0.D).meta, H0 = pkHero(f, meta, I0.sub, I0.titleFor === f.what ? I0.title : ''), cta = H0.next ? pkCta(f, 'Узнать о следующем', meta.next, '#cta') : pkCta(f, H0.act, I0.ctaTitle, H0.href);
  const h = p.blocks.find(b => b.role === 'hero'), c = p.blocks.find(b => b.role === 'cta');
  if (h) { h.text = H0.hero; h.values = null; I0.built[h.id] = h.text; } if (c) { c.text = cta; c.values = null; I0.built[c.id] = c.text; }
  pkCtaTpl(p, f); if (f.what) p.name = String(f.what).slice(0, 80); };
/* ответ изменился, а блок правили руками — плашка в режиме правки */
const freshPlate = b => b.fresh ? `<div class="tips"><div class="tip"><span class="tip-t">Ответ изменился — обновить блок?</span><button class="pill sm" data-fresh="${e(b.id)}">Обновить</button><button class="pill sm ghost" data-keep="${e(b.id)}">Оставить</button></div></div>` : '';
const bindFresh = main => { const p = A.page;
  main.querySelectorAll('[data-fresh]').forEach(x => x.onclick = ev => { ev.stopPropagation(); const b = p.blocks.find(y => y.id === x.dataset.fresh); b.text = b.fresh; delete b.fresh; b.values = null; b.tplLock = false; repick(b); if (p.intake) p.intake.built[b.id] = b.text; save(); editor(); });
  main.querySelectorAll('[data-keep]').forEach(x => x.onclick = ev => { ev.stopPropagation(); const b = p.blocks.find(y => y.id === x.dataset.keep); delete b.fresh; save(); editor(); }); };
/* вернуться к ответам страницы: «Собрать» пересоберёт её, правленные руками блоки останутся */
const pkReopen = p => { G.store.put(p); PK = {text: p.intake.text, D: G.clone(p.intake.D), wait: '', page: p.id, re: true}; go('chat'); };

/* удаление страницы — с предупреждением: страница живёт только в этом браузере, восстановить нельзя */
const delAsk = p => { if (!p) return;
  const s = sheet(`<div class="sh-h"><h2>Удалить страницу?</h2><button class="ib" data-close aria-label="Закрыть">${I.x}</button></div>
    <div class="sh-b"><p class="hint">«${e(p.name)}» удалится из этого браузера. Восстановить её не получится — если она ещё нужна, сначала скачайте архив или скопируйте ссылку.</p></div>
    <div class="sh-f"><button class="pill ghost" data-close>Отмена</button><button class="pill danger" id="dYes">Удалить</button></div>`);
  s.$('#dYes').onclick = async () => { await G.store.del(p.id); s.close(); home(); toast('Страница удалена'); };
};
/* долгое нажатие на обложку: дублировать, удалить */
const pageMenu = p => {
  const s = sheet(`<div class="sh-h"><h2>${e(p.name)}</h2><button class="ib" data-close aria-label="Закрыть">${I.x}</button></div><div class="sh-b"><div class="list"><button class="row ic" id="rDup">${I.page}<b>Дублировать</b></button><button class="row ic danger" id="rDel">${I.trash}<b>Удалить</b></button></div></div>`);
  s.$('#rDup').onclick = async () => { const n = {...G.clone(p), id: G.uid('p'), name: p.name + ' (копия)'}; await G.store.put(n); s.close(); home(); };
  s.$('#rDel').onclick = () => { s.close(true); delAsk(p); };
};

/* памятка для редакции: как писать текст, чтобы он собрался как задумано. Рекомендации, а не обязаловка */
const MEMO = [
  ['[h1] Заголовок', 'Заголовок страницы — один, в начале'],
  ['[h2] Заголовок', 'Новый блок страницы'],
  ['- Заголовок — текст', 'Пункт: из пунктов Гриди делает карточки, шаги, людей или список. Время, должность, место — в том же пункте через « — »'],
  ['[кнопка] Текст | ссылка', 'Кнопка'],
  ['[картинка] Подпись', 'Место для картинки'],
  ['Тариф | Срок | Цена', 'Таблица — от двух строк с одинаковым числом колонок'],
  ['[текст](https://…)', 'Ссылка внутри абзаца — подчёркнутый текст. Выделите слова и нажмите кнопку ссылки'],
  ['@дата  @время', 'Метка: на странице встанет сегодняшняя дата или текущее время. Напишите «@» — появится список'],
  ['@тип  @чтение', 'Метка: тип страницы из сценария и время чтения по объёму текста'],
];
const memo = () => sheet(`<div class="sh-h"><div><h2>Как писать текст</h2><p class="sub">Размечать не обязательно: модель разберёт текст сама и поправит неверную разметку. Таблицы и кнопки со ссылкой она не меняет.</p></div><button class="ib" data-close aria-label="Закрыть">${I.x}</button></div>
  <div class="sh-b"><div class="memo">${MEMO.map(([a, b]) => `<code>${e(a)}</code><span>${e(b)}</span>`).join('')}</div>
  <p class="hint">Пустые строки ни на что не влияют. Если текст не поместился в шаблон, Гриди покажет это в проверке — и предложит, как поправить.</p></div>`, {cls: 'tall'});
/* инструкция — обычная страница Гриди (статья), собранная по разметке. Только общие сведения: её можно показывать по публичной ссылке */
/* инструкция — страница Гриди (статья) с шаблонами. Только общие сведения: её же можно отдать ссылкой (до 4 тыс. знаков) */
const GUIDE = [
  ["hero", "[h1] Как работает Гриди\nНапишите страницу по блокам или вставьте документ — Гриди сразу покажет её в шаблонах", "n-30", 0],
  ["content", "[h2] От текста — к странице\nНовая страница сразу открывается блоками сценария: в каждом серым — что в него писать. Пишете по блокам или вставляете документ — Гриди делит его на блоки по заголовкам и подбирает каждому шаблон сетки. Текст остаётся единым: в режиме «Текст» вы правите содержание и структуру, в режиме «Шаблоны» смотрите результат.", "article-text", 0],
  ["vrez", "- Пишите или вставляйте — Заголовок — новый блок, пункт «- Заголовок — текст» — карточка, шаг или человек. Кнопки, таблицы и списки Гриди узнаёт сам.\n- ИИ — Пересобрать страницу: модель разделит текст на блоки и уложит в поля шаблонов. Здесь же — свой запрос и готовые улучшения.", "a-12", {"i1": {"icon": "sdds-Ai"}}],
  ["content", "[h2] Два режима одного текста\nПереключатель внизу справа: «Текст» — содержание и структура, «Шаблоны» — оформление. Изменения сразу видны в обоих режимах: шаблон лишь отображает текст блока.", "article-text", 0],
  ["vrez", "- Текст — Меняйте текст, порядок блоков и роль (она есть и в выборе шаблона), объединяйте и разделяйте их, меняйте разметку строк.\n- Шаблоны и ИИ — Выбирайте шаблоны, изображения и иконки. С помощью ИИ исправляйте ошибки, адаптируйте текст под шаблон, придумывайте содержание или запускайте свой промт.", "a-12", {"i0": {"icon": "sdds-SortBigSmall"}, "i1": {"icon": "sdds-Apps"}}],
  ["content", "[h2] Как выбирается шаблон\nГриди учитывает содержимое блока: число пунктов, кнопки, заголовок, цитату или таблицу. Картинки не влияют на выбор — их добавляют позже. Если пунктов больше четырёх, похожие шаблоны собираются по рядам.", "article-text", 0],
  ["vrez", "- Подходит — Всё помещается и выглядит правильно.\n- Почти — Текст нужно немного изменить, например сократить.\n- Не подходит — Часть текста не помещается в шаблон.", "n-46", {"i0": {"icon": "sdds-DoneCircle"}, "i1": {"icon": "sdds-AttentionCircle"}, "i2": {"icon": "sdds-CloseCircle"}}],
  ["content", "[h2] Правила страницы\nЕсли в библиотеке нет подходящего шаблона, Гриди попробует подобрать новый и отметит блок «нужен дизайн»", "article-text", 0],
  ["vrez", "- Первый экран — Всегда один и на первом месте. H1 — только на нём.\n- Целевое действие — Не больше одного на странице: с кнопкой или формой.\n- Кнопка — Глагол и результат, не более 24 знаков.\n- Заголовок раздела — Основа якорной навигации.", "a-11", {"i0": {"icon": "sdds-Header1"}, "i1": {"icon": "sdds-LocationPoint"}, "i2": {"icon": "sdds-HandPointer"}, "i3": {"icon": "sdds-Header2"}}],
  ["content", "[h2] Проверка и выгрузка\nЗначок выгрузки показывает, сколько исправлений осталось, а цвет — статус: красный — ошибки, превышение лимитов или проблемы со структурой; оранжевый — не хватает ссылок, картинок или иконок; зелёный — всё готово, включая рекомендации. Нажмите на строку, чтобы перейти к нужному блоку.", "article-text", 0],
  ["vrez", "- Ссылка для коротких страниц — Можно быстро поделиться, переносятся текст, шаблоны, иконки и сценарий\n- Архив для вёрстки — В архиве — текст по полям, схема страницы и сжатые изображения в формате WebP.", "a-12", {"i0": {"icon": "sdds-Link"}, "i1": {"icon": "sdds-FolderPlus"}}],
  ["content", "[h2] Модель\nГриди работает и вручную: подготовит промт, который вы отправите в свою модель, а затем вставите ответ. С ключом модель вызывается автоматически, а ключ хранится только в этом браузере. При разборе модель возвращает номера строк, а не сам текст, поэтому исходный текст не искажается.", "article-text", 0],
  ["vrez", "- Разбор — Модель отвечает номерами строк, а не текстом: исходный текст не искажается.\n- Улучшения — Модель видит роль блока и поля шаблона, поэтому текст ложится в лимиты", "a-12", {"i0": {"icon": "sdds-ListView"}, "i1": {"icon": "sdds-MagicWand"}}],
  ["content", "[h2] Библиотека\nШаблоны, сценарии, промты и иконки доступны в настройках, в разделе «Библиотека». Ваши изменения сохраняются только в этом браузере.", "article-text", 0],
  ["vrez", "- Сценарий — Памятка: какие блоки обычно есть на такой странице. Роли блоков общие для всех страниц. Свой сценарий появится вкладкой на главной.\n- Промт — Свои промты позволяют менять поведение, появляются в доступных ИИ командах.\n- Иконки — Подбираются по словам в пункте, но любую иконку можно заменить для автоподбора.", "n-46", {"i0": {"icon": "sdds-SortAlphabetAsc"}, "i1": {"icon": "sdds-Edit"}, "i2": {"icon": "sdds-StarCircle"}}]];
G.guidePage = () => G.unpack({page: {name: 'Как работает Гриди', scenario: 'article', blocks: GUIDE.map(([role, text, tpl, images]) => ({role, text, tpl: tpl || undefined, lock: 1, images: images || undefined}))}, templates: [], scenario: null}).page;
/* открывается превью — читать, а не править */

/* настройки: модель и импорт */
/* что Гриди понял из строки Krea app */
/* настройки — пунктами: модель текста, картинки Krea, библиотека, сброс. Модель и Krea открываются своими шторками */
const settings = () => {
  const st = G.llmSettings();
  const s = sheet(`<div class="sh-h"><h2>Настройки</h2><button class="ib" data-close aria-label="Закрыть">${I.x}</button></div>
    <div class="sh-b"><div class="list">
        <button class="row ic" id="sModelR">${I.ai}<span><b>Модель текста</b><small>${st.mode === 'api' && st.key ? 'Свой ключ · ' + e(st.model || 'модель не указана') : 'Не подключена'}</small></span></button>
        <button class="row ic" id="sTpls">${I.note}<span><b>Шаблоны для подбора</b><small>${G.starterSet() ? `Стартовый набор — ${G.starterSet().size} самых частых. Нажмите, чтобы брать из всей библиотеки` : 'Вся библиотека. Нажмите, чтобы вернуть стартовый набор'}</small></span></button>
        <button class="row ic" id="sBench">${I.note}<span><b>Замер на наборе материалов</b><small>${(G.ls.get('bench', []) || []).length ? 'Последний: ' + new Date(G.ls.get('bench', [])[0].at).toLocaleString('ru') : '12 разных анонсов через всю сборку — нужна модель по API'}</small></span></button>
        <button class="row ic danger" id="sReset">${I.trash}<span><b>Сбросить данные в этом браузере</b><small>Страницы, ключи, правки библиотеки — всё, что Гриди хранит здесь</small></span></button>
      </div></div>`, {cls: 'tall'});
  s.$('#sModelR').onclick = () => { s.close(true); modelSheet(); };
  s.$('#sReset').onclick = () => { s.close(true); resetSheet(); };
  s.$('#sBench').onclick = () => { s.close(true); benchView(); };
  s.$('#sTpls').onclick = () => { const st = G.ls.get('settings', {}); st.allTemplates = !st.allTemplates; G.ls.set('settings', st); G.lib.bump(); s.close(true); toast(st.allTemplates ? 'Подбор берёт из всей библиотеки' : 'Подбор берёт из стартового набора'); };
};
/* замер: набор материалов (bench/events) проходит всю сборку — разбор, план, текст, чтение глазами гостя — без правок автора.
   По каждому: сколько чисел и имён из материала дошло до страницы, блоки и шаблоны, замечания проверки, правки Гриди, время, сбои модели.
   Прогоны хранятся в браузере: виден итог до и после изменений логики */
const BENCH = ['01-pismo', '02-ideya', '03-dlinnyi', '04-seriya', '05-gibrid', '06-zakrytoe', '07-bez-spikerov', '08-12-spikerov', '09-english', '10-programma-tablica', '11-banner', '12-proshlo'];
const benchTokens = t => { const nums = (t.match(/\d{1,2}[:.]\d{2}|\d+(?:[ ,.]\d{3})*(?:[.,]\d+)?/g) || []).filter(x => x.replace(/\D/g, '').length),
  names = (t.match(/(?<![.!?«\n]\s*|^)\b[А-ЯЁA-Z][а-яёa-z]{2,}(?:\s+[А-ЯЁA-Z][а-яёa-z]{2,})?/gm) || []);
  return [...new Set([...nums, ...names])]; };
const benchOne = async (name, text) => { const t0 = Date.now(), log0 = G.log.length, R0 = {name};
  PK = {text, D: null, wait: ''}; const S = PK; await pkIntake(); R0.intakeS = Math.round((Date.now() - t0) / 1000);
  if (PK !== S || !S.D) return {...R0, fail: 'разбор не прошёл'};
  const D = S.D; R0.facts = ['what', 'when', 'time', 'place', 'action', 'link'].filter(k => D.facts[k]).length; R0.answers = D.answers.length;
  const t1 = Date.now(); await pkBuild(); R0.buildS = Math.round((Date.now() - t1) / 1000);
  const p = A.page; if (!p || !p.intake || p.intake.text !== text) return {...R0, fail: 'сборка не прошла'};
  p.name = 'Замер · ' + name; await G.store.put(p);
  const sp = x => String(x).replace(/[\u00a0\u202f\u2009]/g, ' ').toLowerCase(), page = sp([p.blocks.map(b => b.text).join('\n'), JSON.stringify(p.intake.D.facts)].join('\n')), tok = benchTokens(text), lost = tok.filter(x => !page.includes(sp(x)) && !page.replace(/ /g, '').includes(sp(x).replace(/ /g, '')));
  const r = ready(p.intake.D, p), tp = p.blocks.map(b => (G.tpl(b.tpl) || {}).name || '—'), left = p.intake.D.left.filter(x => !x.done);
  /* шаблоны: красные пустые поля на странице и текст, который не встал в поля (автор его не видит — тем важнее считать) */
  const holeEls = [...document.querySelectorAll('#eMain .wf-miss, #eMain .wf-item-miss')], holes = holeEls.length, holesT = holeEls.map(x => { const cb = x.closest('[data-id]'), b = cb && p.blocks.find(y => y.id === cb.dataset.id); return `${b ? b.role + ' · ' + ((G.tpl(b.tpl) || {}).name || '') : '?'}: ${x.textContent.trim() || 'пустой пункт'}`; }), notFit = p.blocks.reduce((a, b) => { const t = G.tpl(b.tpl); try { return a + (t ? G.leftovers(b, t, G.values(b, p)).length : 0); } catch (err) { return a; } }, 0);
  return {...R0, keep: tok.length ? Math.round(100 * (tok.length - lost.length) / tok.length) : 100, lost: lost.slice(0, 12), blocks: p.blocks.length, roles: p.blocks.map(b => b.role), tpls: tp,
    twins: tp.filter((x, i) => i && x === tp[i - 1] && x !== '—').length, stuck: r.blk.length, doubt: r.miss.length, fixed: pkRead(p).fixed.length,
    dropped: left.filter(x => x.reason === 'extra').length, internal: left.filter(x => x.reason === 'internal').length,
    fails: G.log.slice(0, Math.max(0, G.log.length - log0)).filter(x => x.err || !x.ok).length, failSteps: G.log.slice(0, Math.max(0, G.log.length - log0)).filter(x => x.err || !x.ok).map(x => x.label + (x.err ? ': ' + x.err : '')).slice(0, 6),
    holes, holesT, notFit, plan: S.planSrc || '', action: p.intake.D.facts.action, format: p.intake.D.facts.format, stuckT: r.blk.map(x => x.text), doubtT: r.miss.map(x => x.text), fixedT: pkRead(p).fixed.map(x => `${x.wasLine} → ${x.nowLine}`), id: p.id}; };
const benchAvg = rs => { const ok = rs.filter(x => !x.fail), m = k => ok.length ? Math.round(ok.reduce((a, x) => a + (x[k] || 0), 0) / ok.length * 10) / 10 : 0;
  return {n: rs.length, ok: ok.length, keep: m('keep'), blocks: m('blocks'), twins: m('twins'), stuck: m('stuck'), doubt: m('doubt'), fixed: m('fixed'), dropped: m('dropped'), sec: m('intakeS') + m('buildS'), fails: m('fails'), holes: m('holes'), notFit: m('notFit')}; };
const benchView = () => { const runs = G.ls.get('bench', []) || [], st = G.llmSettings(), api = st.mode === 'api' && st.key;
  const el = document.createElement('div'); el.className = 'pv ex';
  const shut = () => { el.remove(); document.body.classList.remove('noscroll'); };
  const cols = [['keep', 'Факты дошли, %'], ['blocks', 'Блоков'], ['twins', 'Одинаковых подряд'], ['stuck', 'Застрянет'], ['doubt', 'Сомневается'], ['fixed', 'Гриди поправила'], ['dropped', 'Не вошло'], ['holes', 'Пустых полей'], ['notFit', 'Не встало'], ['sec', 'Сборка, с'], ['fails', 'Сбоев модели']];
  const sum = (a, b) => `<table class="bn-t"><tr><th></th>${cols.map(c => `<th>${c[1]}</th>`).join('')}</tr><tr><td>Сейчас</td>${cols.map(c => `<td>${a[c[0]]}${b ? `<small>${a[c[0]] === b[c[0]] ? '' : (a[c[0]] > b[c[0]] ? '+' : '') + Math.round((a[c[0]] - b[c[0]]) * 10) / 10}</small>` : ''}</td>`).join('')}</tr>${b ? `<tr class="mute"><td>Прошлый</td>${cols.map(c => `<td>${b[c[0]]}</td>`).join('')}</tr>` : ''}</table>`;
  const rows = rs => `<table class="bn-t"><tr><th>Материал</th><th>Факты, %</th><th>Блоки и шаблоны</th><th>Застрянет / сомн.</th><th>Поправила</th><th>Не дошло</th></tr>${rs.map(x => x.fail ? `<tr><td>${e(x.name)}</td><td colspan="5">${e(x.fail)}</td></tr>` : `<tr><td>${e(x.name)}<small>${x.intakeS + x.buildS} с${x.plan ? ' · план: ' + (x.plan === 'model' ? 'модель' : 'код') : ''}</small></td><td>${x.keep}</td><td><small>${x.roles.map((r, i) => e(r) + ': ' + e(x.tpls[i])).join('<br>')}</small></td><td>${x.stuck} / ${x.doubt}${(x.stuckT || []).length + (x.doubtT || []).length + (x.holesT || []).length ? `<details><summary><small>что</small></summary><small>${[...(x.stuckT || []).map(t => '⛔ ' + e(t)), ...(x.doubtT || []).map(e), ...(x.holesT || []).map(t => '▢ ' + e(t))].join('<br>')}</small></details>` : ''}</td><td>${x.fixed}${(x.fixedT || []).length ? `<details><summary><small>что</small></summary><small>${x.fixedT.map(e).join('<br>')}</small></details>` : ''}</td><td><small>${x.lost.map(e).join(', ') || '—'}</small></td></tr>`).join('')}</table>`;
  const draw = (busyMsg) => { const a = runs[0], b = runs[1];
    el.innerHTML = `<header class="hd"><button class="ib round" id="bX" aria-label="Закрыть">${I.x}</button><div class="ttl"><b>Замер</b><small>${BENCH.length} материалов из bench/events</small></div></header>
    <main class="ex-b bench">${busyMsg ? `<p class="hint">${e(busyMsg)}</p>` : ''}
      ${a ? `<p class="lbl">Итог · ${new Date(a.at).toLocaleString('ru')}${a.model ? ' · ' + e(a.model) : ''}</p>${sum(a.avg, b && b.avg)}<p class="lbl">По материалам</p>${rows(a.rows)}` : '<p class="hint">Прогонов ещё не было. Замер соберёт 12 страниц — они появятся в списке с пометкой «Замер». Займёт 10–30 минут, вкладку не закрывайте.</p>'}
      <div class="fixall" style="margin:12px 0">${busyMsg ? '' : `<button class="pill pri" id="bGo" ${api ? '' : 'disabled'}>${api ? (a ? 'Прогнать ещё раз' : 'Прогнать набор') : 'Нужна модель по API — подключите в настройках'}</button>${a ? '<button class="pill" id="bDl">Скачать отчёт</button>' : ''}`}</div></main>`;
    el.querySelector('#bX').onclick = shut;
    const dl = el.querySelector('#bDl'); if (dl) dl.onclick = () => { const u = URL.createObjectURL(new Blob([JSON.stringify(runs, null, 2)], {type: 'application/json'})), l = document.createElement('a'); l.href = u; l.download = 'gridi-bench.json'; l.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); };
    const bt = el.querySelector('#bGo'); if (bt) bt.onclick = async () => { const out = []; A.bench = true;
      for (let i = 0; i < BENCH.length; i++) { draw(`Собираю ${i + 1} из ${BENCH.length}: ${BENCH[i]}`); let text = '';
        try { text = await (await fetch(`bench/events/${BENCH[i]}.txt`)).text(); } catch (err) { out.push({name: BENCH[i], fail: 'файл не открылся'}); continue; }
        try { out.push(await benchOne(BENCH[i], text)); } catch (err) { if (err.message === 'cancel') break; out.push({name: BENCH[i], fail: err.message}); }
        document.body.appendChild(el); }
      A.bench = false; runs.unshift({at: Date.now(), model: st.model, rows: out, avg: benchAvg(out)}); G.ls.set('bench', runs.slice(0, 10)); PK = null; go('home'); document.body.appendChild(el); draw(); }; };
  draw(); document.body.appendChild(el); document.body.classList.add('noscroll'); };
const back2set = s => { s.close(true); settings(); };
const modelSheet = (after) => { const st = G.llmSettings(); let mode = st.mode === 'api' ? 'api' : 'manual';
  const s = sheet(`<div class="sh-h"><div><h2>Модель текста</h2><p class="sub">Разбор, укладка и свои запросы</p></div><button class="ib" data-close aria-label="Закрыть">${I.x}</button></div>
    <div class="sh-b"><div class="seg wide" id="sMode"><button data-v="manual" class="${mode !== 'api' ? 'on' : ''}">Вручную</button><button data-v="api" class="${mode === 'api' ? 'on' : ''}">Свой ключ</button></div>
      <p class="hint">Вручную — Гриди даст промт, вы отправите его в свою модель и вставите ответ.</p>
      <div id="sApi" ${mode === 'api' ? '' : 'hidden'}>
        <label class="lbl" for="sBase">Адрес API (формат OpenAI)</label><input class="in" id="sBase" value="${e(st.base)}">
        <label class="lbl" for="sModel">Модель</label><input class="in" id="sModel" value="${e(st.model)}">
        <label class="lbl" for="sKey">Ключ — хранится только в этом браузере</label><input class="in" id="sKey" type="password" value="${e(st.key)}" autocomplete="off"></div></div>
    <div class="sh-f"><button class="pill pri wide" id="sOk">Сохранить</button></div>`, {cls: 'tall'});
  s.$$('#sMode button').forEach(b => b.onclick = () => { mode = b.dataset.v; s.$$('#sMode button').forEach(x => x.classList.toggle('on', x === b)); s.$('#sApi').hidden = mode !== 'api'; });
  s.$('#sOk').onclick = () => { G.ls.set('llm', {mode, base: s.$('#sBase').value.trim(), model: s.$('#sModel').value.trim(), key: s.$('#sKey').value.trim()}); G._modelOkAt = 0; toast('Сохранено'); if (after) { s.close(true); after(); } else { back2set(s); if (A.view === 'chat') chat(); } }; };
/* сброс: всё, что Гриди хранит в этом браузере. Перед сбросом можно скачать итоги пилота */
const resetSheet = () => { const s = sheet(`<div class="sh-h"><div><h2>Сбросить данные?</h2><p class="sub">Удалятся страницы, ключи модели и Krea, свои шаблоны, сценарии и промты в этом браузере. Встроенная библиотека останется. Отменить нельзя</p></div><button class="ib" data-close aria-label="Закрыть">${I.x}</button></div>
    <div class="sh-b"><div class="list"><button class="row ic" id="rPilot">${I.out}<span><b>Сначала скачать итоги пилота</b><small>Архив без текстов страниц</small></span></button></div></div>
    <div class="sh-f"><button class="pill wide danger" id="rGo">Сбросить всё</button></div>`);
  s.$('#rPilot').onclick = async () => { try { await G.pilotExport(false); toast('Архив итогов скачан'); } catch (err) { toast(err.message); } };
  s.$('#rGo').onclick = async () => { try { Object.keys(localStorage).filter(k => k.startsWith(G.NS + '.')).forEach(k => localStorage.removeItem(k)); } catch (err) {}
    try { await new Promise(res => { const r = indexedDB.deleteDatabase(G.NS); r.onsuccess = r.onerror = r.onblocked = () => res(); }); } catch (err) {}
    location.hash = ''; location.reload(); }; };

/* 2. Редактор */
/* ---------- редактор: слева панель (страница → раздел), справа страница; превью — отдельный режим на всю ширину ----------
   Панель везде одна: шапка (назад · что открыто · ✕), главы, внизу действия. ✕ — посмотреть как гость */
const GX = {grp: 'path', sg: 'text', ans: '', add: false, dev: false, share: '', pv: false, hl: null};
const gxIc = {
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z"/></svg>',
  cv: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
  ai: '<svg class="gx-ai" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></svg>',
  pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
  drag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>', dup: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  reset: '<path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v5h5"/>', del: '<path d="M5 7h14M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', plus: '<path d="M12 5v14M5 12h14"/>', ans: '<path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12h5"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', pdf: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/>', zip: '<path d="M5 4h14v16H5z"/><path d="M12 4v8M10 6h4M10 9h4"/>',
  warn: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9L2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>', go: '<path d="M5 12h14M13 6l6 6-6 6"/>'};
const svgI = d => `<svg class="gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const gxStat = (ok, n, stuck) => n ? `<span class="gx-n${stuck ? ' st' : ''}">${n}</span>` : ok ? `<span class="gx-ok" aria-label="Готово">${I.check}</span>` : '';
const gxFld = (id, label, val, ta, extra = '') => `<label class="gx-f${ta ? ' ta' : ''}"><span>${e(label)}</span>${ta ? `<textarea id="${id}" placeholder=" ">${e(val || '')}</textarea>` : `<input id="${id}" value="${e(val || '')}" placeholder=" " autocomplete="off"${extra}>`}</label>`;
const gxChips = (attr, list, cur) => `<div class="gx-chips">${list.map(([v, n]) => `<button class="gx-chip${String(cur) === String(v) ? ' on' : ''}" data-${attr}="${e(v)}">${e(n)}</button>`).join('')}</div>`;
const gxSub = t => `<p class="gx-sub">${t}</p>`;
/* хост для старых окон (свойства, картинки): рисуют в главу панели, а не в шторку */
const gxHost = (el, cls) => { if (cls) el.classList.add(cls); return {root: el, sh: el, set: h => { el.innerHTML = h; }, $: q => el.querySelector(q), $$: q => [...el.querySelectorAll(q)], close() {}}; };
/* вопросы гостя: застрянет (блокеры) и сомневается; у каждого — где, что, «Ответить» или ✕ */
const gxIssues = p => { const r = ready(p.intake && p.intake.D, p); if (!r) return [];
  return [...r.blk.map(x => ({...x, lv: 'stuck'})), ...r.miss.map(x => ({...x, lv: 'doubt'}))].map((x, i) => ({...x, key: 'q' + i + ':' + x.text.slice(0, 40)})); };
const gxWhere = x => x.block ? roleName(x.block) : x.k ? (KSEC[x.k] || 'Страница') : 'Главное';
const gxIssue = (x, local) => { const open = GX.ans === x.key;
  return `<div class="gx-iss ${x.lv}"><i></i><span>${local ? '' : `<b>${e(gxWhere(x))}.</b> `}${e(x.text)}</span>${x.lv === 'doubt' ? `<button class="gx-x" data-nv="${e(x.key)}" aria-label="Не важно" title="Не важно">✕</button>` : ''}
    ${x.offer ? `<button class="gx-lnk" data-ofr="${e(x.key)}">Поправить: «${e(x.offer.nowLine.replace(/^\s*(\[[^\]]+\]|-)\s*/, '').split('|')[0].trim())}»</button>`
      : x.lv === 'stuck' ? `<button class="gx-lnk" data-fgo="main">Указать в «Главном»</button>`
      : !x.block && !x.k ? ''
      : x.block && !x.read ? `<button class="gx-lnk" data-open="${e(x.block.id)}">Открыть раздел</button>`
      : open ? `${gxFld('gxA', x.k ? 'Что написать гостю' : 'Ответ гостю', '', 1)}<div class="gx-ab"><button class="gx-chip on" data-aok="${e(x.key)}">Добавить</button><button class="gx-lnk" data-ans="">Отмена</button></div>`
      : `<button class="gx-lnk" data-ans="${e(x.key)}">Ответить</button>`}</div>`; };
/* ответ — как есть: в свой блок строкой или новым разделом на своём месте; под шаблон подгонит обычная подгонка */
const gxAnswer = (x, text) => { const p = A.page, D = p.intake && p.intake.D;
  if (x.k && D) { const id = pkUid(), q = QOF[x.k] || KSEC[x.k], a = {id, k: x.k, q, lines: text.split('\n').map(s => s.trim()).filter(Boolean), from: 'user'}; D.answers.push(a);
    const role = KROLE[x.k] || 'about', nb = G.newBlock(role, `[h2] ${KSEC[x.k] || q}\n${text}`); nb.aids = [id];
    const order = (sc().roles || []).map(r => r.id), at = order.indexOf(role); let i = at < 0 ? -1 : p.blocks.findIndex(b => order.indexOf(b.role) > at);
    const cta = p.blocks.findIndex(b => G.isCta(b)); if (i < 0 || (cta >= 0 && i > cta)) i = cta >= 0 ? cta : p.blocks.length;
    p.blocks.splice(i, 0, nb); if (p.intake.built) p.intake.built[nb.id] = nb.text; repick(nb); save(); gxDraw(); fitToTpl(nb); return toast('Раздел добавлен на своё место'); }
  if (x.block) { const b = x.block; b.text = String(b.text || '').replace(/\s+$/, '') + '\n' + text; b.values = null; b.tplLock = false; repick(b); p.dismissed = [...(p.dismissed || []), x.text]; save(); gxDraw(); fitToTpl(b); return toast('Дописали в «' + roleName(b) + '»'); } };
const gxPanel = () => { const p = A.page, b = A.sel && p.blocks.find(x => x.id === A.sel), P = $app.querySelector('#gxP'); if (!P) return;
  const Q = gxIssues(p), st = Q.filter(x => x.lv === 'stuck').length;
  const chap = (k, n, st0, on, open) => `<section class="gx-c${on ? ' on' : ''}" data-c="${k}"><button class="gx-ch" data-ch="${k}" aria-expanded="${!!on}"><b>${n}</b>${st0 || ''}${gxIc.cv}</button>${on ? `<div class="gx-cb" id="gxB-${k}"></div>` : ''}</section>`;
  P.querySelector('#gxT').textContent = b ? roleName(b) : p.name;
  const hb = P.querySelector('#gxHb'); hb.hidden = !b;
  const acc = P.querySelector('#gxAcc'), ft = P.querySelector('#gxF');
  if (b) { const QB = Q.filter(x => x.block === b), t = G.tpl(b.tpl), slots = G.imageSlots(b, p).length || iconSlots(b).length, own = !!(b.look && b.look.bg), ownA = !!(b.look && b.look.anim);
    acc.innerHTML = (QB.length ? `<div class="gx-qb">${QB.map(x => gxIssue(x, 1)).join('')}</div>` : '')
      + chap('text', 'Текст', '', GX.sg === 'text') + chap('tpl', 'Макет', t ? `<small>${e(tplLabel(t).name)}</small>` : '', GX.sg === 'tpl')
      + chap('color', 'Цвет', own ? '<small>своё</small>' : '', GX.sg === 'color') + (slots ? chap('img', 'Картинки', '', GX.sg === 'img') : '') + chap('anim', 'Анимации', ownA ? '<small>своё</small>' : '', GX.sg === 'anim');
    const acts = [['up', 'Выше', gxIc.up], ['down', 'Ниже', gxIc.down], ['dup', 'Дублировать', gxIc.dup], ...(blockOrig(b) ? [['back', 'Вернуть', gxIc.reset]] : []), ['del', 'Удалить', gxIc.del]];
    ft.innerHTML = `<div class="gx-acts" style="--n:${acts.length}">${acts.map(([k, n, d]) => `<button data-ba="${k}" title="${n}">${svgI(d)}<span>${n}</span></button>`).join('')}</div>`;
    const B = k => acc.querySelector('#gxB-' + k);
    if (B('text')) gxText(b, B('text'));
    if (B('tpl')) gxTpl(b, B('tpl'));
    if (B('color')) propSheet('color', 'block', gxHost(B('color'), 'sty'));
    if (B('img')) propSheet('img', 'block', gxHost(B('img'), 'sty'));
    if (B('anim')) propSheet('anim', 'block', gxHost(B('anim'), 'sty'));
  } else { const D = p.intake && p.intake.D;
    acc.innerHTML = chap('main', 'Главное', gxStat(!D || ['what', 'when', 'action'].every(k => String(D.facts[k] || '').trim())), GX.grp === 'main')
      + chap('path', 'Структура', gxStat(1, Q.length, st), GX.grp === 'path') + chap('look', 'Оформление', '', GX.grp === 'look') + chap('img', 'Картинки', '', GX.grp === 'img');
    ft.innerHTML = `<div class="gx-acts" style="--n:2"><button data-pa="add" class="${GX.add ? 'on' : ''}">${svgI(gxIc.plus)}<span>Добавить раздел</span></button>${D ? `<button data-pa="re">${svgI(gxIc.ans)}<span>Пересобрать</span></button>` : ''}</div>`;
    const B = k => acc.querySelector('#gxB-' + k);
    if (B('main')) gxMain(B('main'));
    if (B('path')) gxPath(B('path'), Q);
    if (B('look')) { B('look').innerHTML = gxSub('Цвет') + '<div id="gxLc"></div>' + gxSub('Анимации') + '<div id="gxLa"></div>'; propSheet('color', 'page', gxHost(B('look').querySelector('#gxLc'), 'sty')); propSheet('anim', 'page', gxHost(B('look').querySelector('#gxLa'), 'sty')); }
    if (B('img')) propSheet('img', 'page', gxHost(B('img'), 'sty')); }
  gxFloats(); };
/* «Главное»: факты события и публикация. Правка — сразу на странице */
const gxMain = el => { const p = A.page, D = p.intake && p.intake.D;
  if (!D) { el.innerHTML = gxFld('gxNm', 'Название страницы', p.name); el.querySelector('#gxNm').oninput = ev => { p.name = ev.target.value; save(); $app.querySelector('#gxT').textContent = p.name; }; return; }
  const f = D.facts, so = p.seo || {}, acts = [...new Set([...ACTIONS, ...(f.action && !ACTIONS.includes(f.action) ? [f.action] : [])])];
  el.innerHTML = gxSub('Событие') + gxFld('gf-what', 'Что за событие', f.what) + gxFld('gf-when', 'Когда', f.when) + gxFld('gf-time', 'Во сколько', f.time)
    + gxChips('ffmt', ['Офлайн', 'Онлайн', 'Офлайн и онлайн'].map(x => [x, x]), f.format || 'Офлайн')
    + (f.format === 'Онлайн' ? '' : gxFld('gf-place', 'Где', f.place)) + (f.format === 'Офлайн и онлайн' ? gxFld('gf-streamLink', 'Ссылка на трансляцию', f.streamLink) : '')
    + gxSub('Что сделать гостю') + gxChips('fact', acts.map(x => [x, x]), f.action) + gxFld('gf-link', /трансляц/i.test(f.action || '') ? 'Ссылка на трансляцию' : /купить/i.test(f.action || '') ? 'Ссылка на продажу билетов' : 'Ссылка, если это на другом сайте', f.link)
    + gxSub('Публикация') + gxFld('gs-slug', 'Адрес страницы', so.slug || '') + gxFld('gs-desc', 'Описание для поиска', so.desc || G.seoOf(p).description, 1)
    + gxChips('sidx', [[1, 'В поиске'], [0, 'Только по ссылке']], so.index === 0 ? 0 : 1);
  let t = 0; const apply = () => { clearTimeout(t); t = setTimeout(() => { pkFacts(p); G.autoPick(p); save(); canvas(); gxCanvasBind(); $app.querySelector('#gxT').textContent = p.name; }, 450); };
  el.querySelectorAll('[id^="gf-"]').forEach(x => x.oninput = () => { f[x.id.slice(3)] = x.value.trim(); apply(); });
  el.querySelectorAll('[id^="gs-"]').forEach(x => x.oninput = () => { p.seo = {...(p.seo || {}), [x.id.slice(3)]: x.id === 'gs-slug' ? x.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-') : x.value}; save(); });
  el.onclick = ev => { const c = ev.target.closest('[data-ffmt],[data-fact],[data-sidx]'); if (!c) return;
    if (c.dataset.ffmt) f.format = c.dataset.ffmt; if (c.dataset.fact) f.action = c.dataset.fact; if (c.dataset.sidx !== undefined) { p.seo = {...(p.seo || {}), index: +c.dataset.sidx}; save(); return gxPanel(); }
    pkFacts(p); G.autoPick(p); save(); canvas(); gxCanvasBind(); gxPanel(); }; };
/* «Структура»: разделы (порядок — перетаскиванием, первый экран и запись закреплены), под ними — вопросы гостя */
const gxPath = (el, Q) => { const p = A.page, pin = b => b.role === 'hero' || G.isCta(b);
  const missRoles = (sc().roles || []).filter(r => !['hero', 'cta', 'unparsed'].includes(r.id) && !p.blocks.some(b => b.role === r.id)).slice(0, 8);
  el.innerHTML = p.blocks.map(b => { const has = Q.filter(x => x.block === b);
    return `<div class="gx-row${GX.hl === b.id ? ' on' : ''}" data-id="${e(b.id)}"${pin(b) ? '' : ' draggable="true"'}><span class="gx-dg">${pin(b) ? '' : gxIc.drag}</span><button class="gx-nm" data-hl="${e(b.id)}">${e(roleName(b))}</button>${has.length ? `<i class="gx-dot${has.some(x => x.lv === 'stuck') ? ' st' : ''}"></i>` : ''}<button class="gx-ed" data-open="${e(b.id)}" aria-label="Настройки раздела «${e(roleName(b))}»" title="Настройки раздела">${gxIc.pen}</button></div>`; }).join('')
    + (GX.add ? `<div class="gx-chips gx-add">${missRoles.map(r => `<button class="gx-chip" data-role="${e(r.id)}">${e((r.name || r.id).split(':')[0])}</button>`).join('')}</div>` : '')
    + (Q.length ? `<p class="gx-sub gx-qh">Вопросы гостя</p>${Q.map(x => gxIssue(x)).join('')}` : `<p class="gx-sub gx-qh gx-good">${I.check} Гостю всё понятно</p>`);
  let dragId = null;
  el.ondragstart = ev => { const r = ev.target.closest('.gx-row[draggable]'); if (!r) return; dragId = r.dataset.id; r.classList.add('drag'); };
  el.ondragover = ev => { const r = ev.target.closest('.gx-row'); if (!dragId || !r) return; ev.preventDefault(); const A0 = p.blocks, f = A0.findIndex(y => y.id === dragId); let t = A0.findIndex(y => y.id === r.dataset.id);
    const lo = A0[0] && A0[0].role === 'hero' ? 1 : 0, hi = A0.length - 1 - (A0.length && G.isCta(A0[A0.length - 1]) ? 1 : 0); t = Math.max(lo, Math.min(t, hi)); if (f < 0 || f === t) return;
    const [m] = A0.splice(f, 1); A0.splice(t, 0, m); el.querySelectorAll('.gx-row').forEach(x => x.remove()); gxPath(el, Q); el.querySelector(`[data-id="${dragId}"]`).classList.add('drag'); };
  el.ondragend = () => { dragId = null; save(); canvas(); gxCanvasBind(); gxPanel(); }; };
/* «Макет»: плитки-схемы подходящих шаблонов; выбрал — сразу на странице, текст подгоняется */
const gxTpl = (b, el) => { const p = A.page; let ranked = G.rank(b, p); const lv = ranked.filter(r => G.isLive(r.t)); if (lv.length) ranked = lv; ranked = ranked.filter(r => (r.tier || 0) <= 1).length ? ranked.filter(r => (r.tier || 0) <= 1) : ranked;
  el.innerHTML = `<div class="gx-tiles">${ranked.slice(0, 12).map(r => `<button class="gx-tile${r.t.id === b.tpl ? ' on' : ''}" data-tp="${e(r.t.id)}" title="${e(tplLabel(r.t).name)}"><span class="gx-sk">${tplSketch(r.t)}</span></button>`).join('')}</div>${b.tplLock ? '<button class="gx-lnk" data-tpr>Как подобрала Гриди</button>' : ''}`;
  el.onclick = ev => { const x = ev.target.closest('[data-tp]'); if (x) { b.tpl = x.dataset.tp; b.tplLock = true; b.values = null; save(); redrawBlock(b); gxTpl(b, el); fitToTpl(b, true); return; }
    if (ev.target.closest('[data-tpr]')) { b.tplLock = false; repick(b); save(); redrawBlock(b); gxTpl(b, el); } }; };
/* «Текст»: тот же редактор строк с ИИ, только в главе; изменения — когда уходишь из поля */
const gxText = (b, el) => textSheet(b, el);
/* справа сверху: размер экрана (меню) и «Поделиться» (меню); в превью — ⌂, «Редактировать», «Поделиться» */
const gxFloats = () => { const F = $app.querySelector('#gxFl'); if (!F) return; const r = ready(A.page.intake && A.page.intake.D, A.page), n = r ? r.blk.length + r.miss.length : 0, stuck = r ? r.blk.length : 0;
  const menu = () => GX.share === 'warn' ? `<div class="gx-menu" role="menu"><p class="gx-mh">Гость застрянет: ${stuck}</p><button data-sh="fix" class="neg">${svgI(gxIc.warn)}<span>Исправить</span></button><button data-sh="any">${svgI(gxIc.go)}<span>Поделиться всё равно</span></button></div>`
    : GX.share === 'fmt' ? `<div class="gx-menu" role="menu"><button data-sh="link">${svgI(gxIc.link)}<span>Ссылка на превью</span></button><button data-sh="pdf">${svgI(gxIc.pdf)}<span>PDF на согласование</span></button><button data-sh="zip"${stuck ? ' class="off"' : ''}>${svgI(gxIc.zip)}<span>Архив для вёрстки</span></button></div>` : '';
  const dv = DEVS.find(d => d[0] === devW());
  F.innerHTML = GX.pv ? `<div class="gx-fl-l"><button class="gx-fb" data-f="home" aria-label="Все страницы" title="Все страницы">${gxIc.home}</button><button class="gx-fbl" data-f="edit">${gxIc.pen}<span>Редактировать</span>${n ? `<b class="gx-cnt">${n}</b>` : ''}</button></div><div class="gx-fl-r"><button class="gx-fbl dk" data-f="share">${gxIc.share}<span>Поделиться</span></button>${menu()}</div>`
    : `<span></span><div class="gx-fl-r"><div class="gx-dd"><button class="gx-fb" data-f="dev" aria-haspopup="menu" aria-expanded="${GX.dev}" title="Размер экрана: ${dv[1]}">${dv[2]}</button>${GX.dev ? `<div class="gx-menu" role="menu">${DEVS.map(([w, n0, ic]) => `<button data-w="${w}" class="${w === dv[0] ? 'on' : ''}">${ic}<span>${n0}</span>${w === dv[0] ? I.check : ''}</button>`).join('')}</div>` : ''}</div><button class="gx-fbl dk" data-f="share">${gxIc.share}<span>Поделиться</span></button>${menu()}</div>`; };
const gxDraw = () => { canvas(); gxCanvasBind(); gxPanel(); };
/* холст: клик по разделу — его настройки; превью — без выбора, как у гостя */
const gxCanvasBind = () => { const M = $app.querySelector('#eMain'); if (!M) return; document.body.classList.toggle('gx-pv', GX.pv);
  M.querySelectorAll('.cb').forEach(x => { if (!GX.pv && !x.querySelector(':scope > .gx-pen')) x.insertAdjacentHTML('afterbegin', `<span class="gx-pen" aria-hidden="true">${gxIc.pen}</span>`); x.onmouseenter = null; x.ondblclick = null; x.classList.toggle('sel', !GX.pv && x.dataset.id === A.sel); x.classList.toggle('hl', !GX.pv && !A.sel && x.dataset.id === GX.hl);
    x.onclick = ev => { if (GX.pv || ev.target.closest('.tips')) return; ev.stopPropagation(); A.sel = x.dataset.id; GX.sg = 'text'; GX.ans = ''; gxCanvasBind(); gxPanel(); }; });
  M.onclick = null; if (GX.pv) { const cv = M.querySelector('.cvp'); if (cv) { cv.style.width = '100%'; cv.style.zoom = 1; cv.style.setProperty('--z', 1); } } else fitCv(M); };
const editor = () => {
  if (cat) { const h = cat; cat = null; h.close(true); } document.body.classList.remove('picking'); document.body.classList.add('gx');
  const p = A.page; if (A.sel && !p.blocks.some(b => b.id === A.sel)) A.sel = null;
  $app.innerHTML = `<aside class="gx-p" id="gxP" aria-label="Редактор"><div class="gx-top"><button class="gx-ib" id="gxHb" aria-label="Назад" title="Назад" hidden>${gxIc.back}</button><h1 id="gxT"></h1><button class="gx-ib" id="gxX" aria-label="Закрыть панель" title="Закрыть панель — посмотреть как гость">${gxIc.x}</button></div><div class="gx-acc" id="gxAcc"></div><div class="gx-ft" id="gxF"></div></aside>
    <div class="gx-w"><main id="eMain"></main><div class="gx-fl" id="gxFl"></div></div><div class="bbar" id="eGear" hidden></div>`;
  A.mode = 'page'; canvas(); gxCanvasBind(); gxPanel();
  const P = $app.querySelector('#gxP');
  P.querySelector('#gxHb').onclick = () => { A.sel = null; GX.ans = ''; gxCanvasBind(); gxPanel(); };
  P.querySelector('#gxX').onclick = () => { A.sel = null; GX.pv = true; GX.share = ''; GX.dev = false; save(); canvas(); gxCanvasBind(); gxFloats(); const M = $app.querySelector('#eMain'); if (M) M.scrollTop = 0; };
  P.onclick = ev => { const x = ev.target.closest('button,[data-hl]'); if (!x) return; const d = x.dataset, p = A.page, b = A.sel && p.blocks.find(y => y.id === A.sel);
    if (d.ch) { if (b) GX.sg = GX.sg === d.ch ? '' : d.ch; else GX.grp = GX.grp === d.ch ? '' : d.ch; return gxPanel(); }
    if (d.open) { A.sel = d.open; GX.sg = 'text'; GX.ans = ''; gxCanvasBind(); gxPanel(); const el = $app.querySelector(`.cb[data-id="${d.open}"]`), M = $app.querySelector('#eMain'); if (el && M) M.scrollBy({top: el.getBoundingClientRect().top - M.getBoundingClientRect().top - 72, behavior: 'smooth'}); return; }
    if (d.hl) { GX.hl = GX.hl === d.hl ? null : d.hl; gxCanvasBind(); gxPanel(); const el = $app.querySelector(`.cb[data-id="${d.hl}"]`), M = $app.querySelector('#eMain'); if (GX.hl && el && M) M.scrollBy({top: el.getBoundingClientRect().top - M.getBoundingClientRect().top - 72, behavior: 'smooth'}); return; }
    if (d.ans !== undefined) { GX.ans = d.ans; gxPanel(); const f = P.querySelector('#gxA'); if (f) f.focus(); return; }
    if (d.aok) { const v = (P.querySelector('#gxA') || {}).value || ''; if (!v.trim()) return toast('Напишите ответ'); const q = gxIssues(p).find(y => y.key === d.aok); GX.ans = ''; if (q) gxAnswer(q, v.trim()); return; }
    if (d.nv) { const q = gxIssues(p).find(y => y.key === d.nv); if (q) { p.dismissed = [...(p.dismissed || []), q.text]; save(); gxPanel(); } return; }
    if (d.ofr) { const q = gxIssues(p).find(y => y.key === d.ofr); if (!q || !readFix(p, q.offer)) return toast('Блок уже изменился — поправьте его сами'); const R0 = pkRead(p); R0.need = R0.need.filter(y => y.offer !== q.offer); R0.fixed.push({...q.offer}); p.intake.read = R0; save(); gxDraw(); return; }
    if (d.fgo) { A.sel = null; GX.grp = d.fgo; return gxPanel(); }
    if (d.role) { const nb = G.newBlock(d.role, ''), order = (sc().roles || []).map(r => r.id), at = order.indexOf(d.role); let i = p.blocks.findIndex(y => order.indexOf(y.role) > at); const cta = p.blocks.findIndex(y => G.isCta(y)); if (i < 0 || (cta >= 0 && i > cta)) i = cta >= 0 ? cta : p.blocks.length;
      p.blocks.splice(i, 0, nb); GX.add = false; A.sel = nb.id; GX.sg = 'text'; save(); gxDraw(); return toast('Раздел добавлен — впишите текст'); }
    if (d.pa === 'add') { GX.add = !GX.add; GX.grp = 'path'; return gxPanel(); }
    if (d.pa === 're') { save(); return pkReopen(p); }
    if (d.ba && b) { const i = p.blocks.indexOf(b);
      if (d.ba === 'up' || d.ba === 'down') { const j = i + (d.ba === 'up' ? -1 : 1); if (j < 0 || j >= p.blocks.length) return; p.blocks.splice(i, 1); p.blocks.splice(j, 0, b); save(); gxDraw(); return; }
      if (d.ba === 'dup') { const c = JSON.parse(JSON.stringify(b)); c.id = G.uid ? G.uid() : 'b' + Math.random().toString(36).slice(2, 10); p.blocks.splice(i + 1, 0, c); A.sel = c.id; save(); gxDraw(); return toast('Раздел продублирован'); }
      if (d.ba === 'back') { const o = blockOrig(b); if (o) b.text = o; delete b.look; delete b.images; b.tplLock = false; b.values = null; repick(b); save(); gxDraw(); return toast('Раздел — как собрала Гриди'); }
      if (d.ba === 'del') { p.blocks.splice(i, 1); A.sel = null; save(); gxDraw(); undoToast('Раздел удалён', () => { p.blocks.splice(i, 0, b); A.sel = b.id; save(); gxDraw(); }); return; } } };
  P.addEventListener('keydown', ev => { if (ev.key === 'Enter' && !ev.shiftKey && ev.target.id === 'gxA') { ev.preventDefault(); const ok = P.querySelector('[data-aok]'); if (ok) ok.click(); } });
  $app.querySelector('#gxFl').onclick = ev => { const x = ev.target.closest('button'); if (!x) return; const p = A.page, d = x.dataset, r = ready(p.intake && p.intake.D, p), stuck = r ? r.blk.length : 0;
    if (d.f === 'dev') { GX.dev = !GX.dev; GX.share = ''; return gxFloats(); }
    if (d.w) { G.ls.set('pvw', +d.w); GX.dev = false; gxFloats(); fitCv(); return; }
    if (d.f === 'home') { save(); GX.pv = false; document.body.classList.remove('gx', 'gx-pv'); return go('home'); }
    if (d.f === 'edit') { GX.pv = false; GX.share = ''; gxDraw(); return; }
    if (d.f === 'share') { GX.dev = false; GX.share = GX.share ? '' : stuck ? 'warn' : 'fmt'; return gxFloats(); }
    if (d.sh === 'fix') { GX.share = ''; GX.pv = false; A.sel = null; GX.grp = 'path'; return gxDraw(); }
    if (d.sh === 'any') { GX.share = 'fmt'; return gxFloats(); }
    if (d.sh === 'link') { GX.share = ''; gxFloats(); return G.pageLink(p).then(u => { if (u.length <= G.LINK_MAX) return G.copy(u).then(() => toast('Ссылка на превью скопирована')); toast(`Страница длинная: ссылка ${(u.length / 1000).toFixed(1)} тыс. знаков, в сообщение влезает до 4. Передайте архив`); }).catch(err => toast(err.message)); }
    if (d.sh === 'pdf') { GX.share = ''; gxFloats(); return G.openWire(p, true); }
    if (d.sh === 'zip') { if (stuck) return toast('Архив соберётся, когда гость не будет застревать: ' + r.blk[0].text.toLowerCase()); GX.share = ''; gxFloats(); return G.doExport(p).catch(err => toast(err.message)); } };
  if (!window.__gxDoc) { window.__gxDoc = 1; document.addEventListener('click', ev => { if ((GX.dev || GX.share) && !ev.target.closest('.gx-fl-r')) { GX.dev = false; GX.share = ''; gxFloats(); } });
    document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && document.body.classList.contains('gx') && !document.querySelector('.sh-wrap') && !ev.target.matches('input,textarea,[contenteditable]')) { if (A.sel) { A.sel = null; gxCanvasBind(); gxPanel(); } } }); }
};
/* нижний островок: только Текст ↔ Шаблоны; на экране остаётся тот же блок */
/* нижняя панель как в Фигме: слева — действия выделенного блока, справа — всегда переключатель «Текст | Шаблоны».
   Выделение при переключении сохраняется. */
/* док: в «Шаблонах» — подписанные свойства (ИИ, Шаблоны, Картинки, Анимации, Цвет), в «Тексте» — ИИ и действия абзаца */
/* тулбар выбранного блока — в порядке того, как часто им пользуются; без выбора — то, что меняется у всей страницы */
const DOCK_B = [['text', 'Текст', () => sd('Text', I.note)], ['img', 'Картинка', () => sd('PictureCopy', I.img)], ['tpl', 'Шаблон', () => sd('CardstackHoriz', I.grid)], ['anim', 'Анимация', () => sd('PlayCircle', I.eye)], ['color', 'Цвет', () => sd('Palette', I.star)], ['ai', 'ИИ', () => sd('Ai', I.ai)]];
const DOCK_P = [['anim', 'Анимации', () => sd('PlayCircle', I.eye)], ['color', 'Цвет', () => sd('Palette', I.star)]];
/* удалить блок: ответы, из которых он собран, уходят в «Не вошло» — вопрос гостя снова в чипсах, шкала честно падает */
const delBlock = b => { const p = A.page, i = p.blocks.indexOf(b); if (i < 0) return; p.blocks.splice(i, 1);
  const D = p.intake && p.intake.D; let back = 0;
  if (D && (b.aids || []).length) { D.answers = D.answers.filter(a => { if (!b.aids.includes(a.id)) return true; if (pkLines(a).length) { D.left.push({text: `${a.q} ${pkLines(a).join(' ')}`, reason: 'unclear'}); back++; } return false; }); }
  A.sel = null; save(); editor(); toast(back ? 'Блок удалён — ответ лежит в «Не вошло», вопрос гостя снова в подсказках' : 'Блок удалён'); };
const island = () => {
  const p = A.page, dock = $app.querySelector('#eDockMain'); if (!dock) return;
  document.body.classList.toggle('has-sel', !!A.sel);
  if (A.mode === 'page') {
    const b = A.sel && p.blocks.find(x => x.id === A.sel), slots = b ? G.imageSlots(b, p).length || iconSlots(b).length : 0;
    dock.dataset.ndk = '';
    dock.innerHTML = ''; return; /* панель блока — над блоком (gearAt), нижней панели больше нет */
    if (!b) { dock.innerHTML = ''; return; }
    dock.innerHTML = `<nav class="nvd ${b ? 'blk' : 'pg'}" aria-label="${b ? 'Блок' : 'Страница'}">${(b ? DOCK_B : DOCK_P).map(([k, n, ic]) => `<button data-d="${k}" class="${k === 'ai' ? 'ai' : ''}" title="${n}">${ic()}<span>${n}</span></button>`).join('')}</nav>`;
    dock.onclick = ev => { const x = ev.target.closest('[data-d]'); if (!x) return; ev.stopPropagation(); const k = x.dataset.d;
      if (k === 'ai' && b) return aiRun(b, 'rewrite').catch(err => { if (err.message !== 'cancel') toast('Не получилось: ' + err.message); });
      if (k === 'tpl') return catalog();
      if (k === 'text' && b) return textSheet(b);
      if (k === 'img' && b) return imageSheet(b);
      return propSheet(k, b ? 'block' : 'page'); };
    return; }
};
/* к тексту блока: режим Текст, курсор в конце этого блока */
/* новый блок — чипсами ролей в конце страницы */
/* превью: страница в прототипе Нави, три ширины экрана */

/* превью по ссылке: та же страница, что в Гриди, как её увидит гость — во весь экран */
const preview = (p = A.page, shared = null) => {
  G.autoPick(p);
  const el = document.createElement('div'); el.className = 'pv pvg';
  el.innerHTML = `<header class="hd">${shared ? '<button class="pill sm pri" id="pvOpen" title="Сохранить страницу себе и открыть в редакторе">Открыть в Гриди</button><span class="grow"></span>' : `<button class="ib round" id="pvX" aria-label="Закрыть">${I.x}</button><div class="ttl"><b>Превью</b><small>${e(p.name)}</small></div>`}</header><div class="pv-sc" id="pvSc">${sheetHTML(p, true)}</div>`;
  document.body.appendChild(el); document.body.classList.add('noscroll');
  const sc = el.querySelector('#pvSc'); fitCv(sc); const off = guestOn(sc, p);
  const onRes = () => fitCv(sc); addEventListener('resize', onRes);
  const shut = () => { off(); removeEventListener('resize', onRes); el.remove(); document.body.classList.remove('noscroll'); };
  const px = el.querySelector('#pvX'); if (px) px.onclick = shut;
  const po = el.querySelector('#pvOpen'); if (po) po.onclick = async () => { const r = shared(); shut(); await G.store.put(r.page); history.replaceState(null, '', '#/p/' + r.page.id); await go('edit', r.page.id);
    toast(['Страница сохранена у вас — можно править', r.scAdded ? 'сценарий автора добавлен в библиотеку' : '', r.tpls ? G.num(r.tpls, 'шаблон', 'шаблона', 'шаблонов') + ' автора — только для этой страницы' : ''].filter(Boolean).join(' · ')); };
};

/* настройки страницы: название и сценарий */
/* настройки страницы из «Создать»: «Основное» — факты, что сейчас с событием и действия; «Дизайн» — анимация и цвет всей страницы. Название страницы — это «Что за событие» */
const pageSettingsI = (tab0 = 'main') => { const p = A.page, D = p.intake.D, f = {...D.facts}; let tab = tab0;
  const F = (k, label, ph, wide) => `<label class="${wide ? 'wide' : ''} ${k === 'link' && pkLinkBad(f[k]) ? 'bad' : ''}">${label}<span class="pk-fi"><input class="in" data-fk="${k}" value="${e(f[k] || '')}" placeholder="${e(ph)}"${k === 'link' ? ' inputmode="url"' : ''}>${pkCal(k, f)}</span></label>`;
  const chips = (k, list, def = '') => `<span class="chips">${list.map(x => `<button class="chip ${(f[k] || def) === x ? 'on' : ''}" data-ch="${k}" data-v="${e(x)}">${e(x)}</button>`).join('')}</span>`;
  const seeAct = () => { const a = pkAct(f); return a.act2 ? `Гость увидит две кнопки: «${e(a.act)}» и «${e(a.act2)}» — ${e(a.why)}` : `Гость увидит кнопку «${e(a.act)}» — ${e(a.why)}`; };
  const s = sheet('', {cls: 'tall nodk'});
  const apply = () => { D.facts = {...D.facts, ...f}; pkFacts(p); G.autoPick(p); save(); };
  const draw = () => { const sts = pkStates(f);
    s.set(`<div class="sh-h"><h2>Страница</h2><button class="ib" data-close aria-label="Закрыть">${I.x}</button></div>
    <div class="sh-b"><div class="seg wide" id="psTab" role="tablist"><button data-t="main" class="${tab === 'main' ? 'on' : ''}">Основное</button><button data-t="design" class="${tab === 'design' ? 'on' : ''}">Дизайн</button></div>
    ${tab === 'main' ? `<div class="pk-facts">
        ${F('what', 'Что за событие', 'Бизнес-завтрак про экспорт', 1)}${F('when', 'Когда', '12 февраля')}${F('time', 'Во сколько', '9:00')}
        <label class="wide">Формат${chips('format', ['Офлайн', 'Онлайн', 'Офлайн и онлайн'])}</label>${f.format === 'Онлайн' ? '' : F('place', 'Где', 'Москва, ул. Тверская, 1', 1)}${f.format === 'Офлайн и онлайн' ? F('streamLink', 'Ссылка на трансляцию', 'https://…', 1) : ''}
        <label class="wide">Что должен сделать гость${chips('action', [...new Set([...ACTIONS, ...(f.action && !ACTIONS.includes(f.action) ? [f.action] : [])])])}</label>
        ${F('link', /трансляц/i.test(f.action) ? 'Ссылка на трансляцию' : /купить/i.test(f.action) ? 'Ссылка на продажу билетов' : 'Ссылка, если это на другом сайте', 'https://…', 1)}</div>
      <p class="hint" id="psSee">${seeAct()}</p>
      <div class="list" style="margin-top:12px"><button class="row ic" id="psAns">${I.note}<span><b>Править ответы</b><small>Что узнает гость. После правки — «Собрать страницу»</small></span></button>
        <button class="row ic" id="psRe">${I.ai}<span><b>Пересобрать</b><small>Заново написать текст из ответов. Блоки, которые вы правили, останутся</small></span></button>
        <button class="row ic" id="psDup">${I.page}<span><b>Дублировать</b><small>Те же ответы — для события в другой день или городе</small></span></button>
        <button class="row ic danger" id="psDel">${I.trash}<b>Удалить</b></button></div>`
    : `<div id="psAnim"></div><div id="psColor" style="margin-top:16px"></div>`}</div>
    <div class="sh-f"><button class="pill pri wide" id="psOk">Готово</button></div>`);
    s.$$('#psTab button').forEach(x => x.onclick = () => { if (tab === 'main') apply(); tab = x.dataset.t; draw(); });
    s.$('#psOk').onclick = () => { if (tab === 'main') apply(); s.close(true); editor(); };
    if (tab === 'design') { const host = id => { const el = s.$(id); return {set: h => { el.innerHTML = h; }, $: q => el.querySelector(q), $$: q => [...el.querySelectorAll(q)], close() {}}; };
      propSheet('anim', 'page', host('#psAnim')); propSheet('color', 'page', host('#psColor')); return; }
    s.$$('[data-fk]').forEach(x => x.oninput = () => { f[x.dataset.fk] = x.value.trim(); const h = s.$('#psSee'); if (h) h.innerHTML = seeAct(); });
    pkBindFields(s.root, f, () => { const h = s.$('#psSee'); if (h) h.innerHTML = seeAct(); });
    s.$$('[data-ch]').forEach(x => x.onclick = () => { f[x.dataset.ch] = x.dataset.ch === 'state' && x.dataset.v === 'Идёт набор' ? '' : x.dataset.v; if (!pkStates(f).includes(f.state)) f.state = ''; draw(); });
    s.$('#psAns').onclick = () => { apply(); s.close(true); pkReopen(p); };
    s.$('#psRe').onclick = async () => { apply(); await G.store.put(p); s.close(true); PK = {text: p.intake.text, D: G.clone(D), wait: '', page: p.id}; A.view = 'chat'; pkBuild(); };
    s.$('#psDup').onclick = async () => { apply(); const n = {...G.clone(p), id: G.uid('p'), name: p.name + ' (копия)', created: Date.now(), updated: Date.now()}; await G.store.put(n); s.close(true); await go('edit', n.id); pageSettings(); toast('Копия создана — поменяйте дату или место'); };
    s.$('#psDel').onclick = () => { s.close(true); delAsk(p); }; };
  draw(); };
const pageSettings = () => { if (A.page.intake && A.page.intake.D && A.page.intake.built) return pageSettingsI();
  const p = A.page, all = G.lib.all('scenarios');
  const s = sheet(`<div class="sh-h"><h2>Страница</h2><button class="ib" data-close aria-label="Закрыть">${I.x}</button></div>
    <div class="sh-b"><label class="lbl" for="psName">Название</label><input class="in" id="psName" value="${e(p.name)}">
    <p class="lbl">Сценарий</p><div class="chips" id="psSc">${all.map(x => `<button class="chip ${x.id === p.scenario ? 'on' : ''}" data-id="${e(x.id)}">${e(x.name)}</button>`).join('')}</div>
    ${p.blocks.length ? '<p class="hint">Сценарий — какие блоки обычно есть на такой странице. Роли общие: при смене сценария блоки и текст остаются.</p>' : ''}
    ${p.intake ? '<button class="pill ghost wide" id="psAns">Править ответы</button><p class="hint">Страница пересоберётся из ответов — правки текста в блоках не сохранятся.</p>' : ''}<button class="pill ghost wide" id="psMemo">Как писать текст</button></div>
    <div class="sh-f"><button class="pill pri wide" id="psOk">Готово</button></div>`, {cls: 'nodk'});
  let scId = p.scenario;
  s.$('#psMemo').onclick = () => { s.close(true); memo(); };
  const pa = s.$('#psAns'); if (pa) pa.onclick = () => { s.close(true); save(); pkReopen(p); };
  s.$$('#psSc .chip').forEach(c => c.onclick = () => { scId = c.dataset.id; s.$$('#psSc .chip').forEach(x => x.classList.toggle('on', x === c)); });
  s.$('#psOk').onclick = () => { p.name = s.$('#psName').value.trim() || p.name; if (scId !== p.scenario && p.blocks.every(G.isEmpty)) { p.scenario = scId; p.blocks = (G.scenario(scId).roles || []).map(r => G.newBlock(r.id, '')); G.autoPick(p); }
    else if (scId !== p.scenario) { p.scenario = scId; const roles = G.allRoles(G.scenario(scId)).map(r => r.id); p.blocks.forEach(b => { if (!roles.includes(b.role) && b.role !== 'hero' && b.role !== 'cta') b.role = defRole(); b.tplLock = false; repick(b); }); } save(); s.close(); editor(); };
};

/* 2а. Пустая страница: вставить текст и собрать */
/* новая страница открывается сразу редактором строк, как «Текст»: вставка из документа размечается сама,
   вид строки правится той же панелью. Памятка по разметке не нужна — неверную разметку поправит модель при сборке */
/* 2а'. Разбор — экран загрузки. Модель не подключена — промт и ответ здесь же, вторым шагом.
   Страница сохраняется только после разбора; отмена — назад к тексту, текст на месте. */
const done = async (p, note) => {
  if (p.name === 'Без названия') { const h = p.blocks.find(b => b.role === 'hero'); const t = h && G.src(h).title; if (t) p.name = t.slice(0, 80); }
  A.mode = 'page'; A.after = null; await G.store.put(p); editor();
  const R = report(p).rows, fixN = R.stop.length + R.fit.length; toast(note || `Готово: ${G.num(p.blocks.length, 'блок', 'блока', 'блоков')}${R.stop.length ? ' · ' + G.num(R.stop.length, 'блок', 'блока', 'блоков') + ' поправить' : ''}${R.hint.length ? ' · ' + G.num(R.hint.length, 'подсказка', 'подсказки', 'подсказок') : ''}`);
};

/* 2б. Заметки: блоки — линии с ролью, строки — разметка */
/* серый пример в пустом блоке — что сюда писать по роли; в «Шаблонах» тот же пример виден в шаблоне */
/* пустой блок начинается с той строки, что в примере: первый экран — с H1, раздел — с H2 */

/* картинка из шаблона: в тексте её нет, слот даёт шаблон — подпись на линии блока, чтобы не было сюрприза на странице */
/* редактор строк: один блок — один contenteditable, строка — div с видом разметки */
const caretTo = (node, off) => { if (!node) return; const r = document.createRange(), s = getSelection(); const tn = node.firstChild && node.firstChild.nodeType === 3 ? node.firstChild : node; r.setStart(tn, Math.min(off, tn.nodeType === 3 ? tn.length : 0)); r.collapse(true); s.removeAllRanges(); s.addRange(r); node.closest('.ed') && node.closest('.ed').focus(); };

/* метатеги: «@» — список у каретки, выбор вставляет тег-чип; в Шаблонах и превью — значение */


/* панель разметки над клавиатурой: вид строки и разделить блок */
/* клавиатура на телефоне: оболочка редактора занимает ровно видимую область, окно держим в нуле —
   iOS не на что сдвигать страницу, шапка остаётся на месте, прокручивается только текст */
/* пока клавиатура выезжает, iOS пытается сдвинуть страницу — возвращаем её на место и сами прокручиваем текст к каретке */
/* панель ролей — над строкой с курсором (под ней, если строка у самого верха); она часть текста и едет вместе с ним */



/* ссылка на фрагменте: в Гриди ссылка — кнопка. Строка делится: текст до · [кнопка] фрагмент | адрес · текст после */
/* клик по ссылке в тексте — сменить или убрать */

/* разделить блок по текущей строке: эта строка и ниже — новый блок */

/* «Ещё»: добавить сверху, снизу, удалить — везде; объединить — в тексте, подобрать заново — в шаблонах */

/* ---------- ряды: больше 4 пунктов — несколько шаблонов подряд, меньший ряд первым ----------
   В тексте блок один; на странице он раскладывается на ряды по 2–4 пункта. */
const GRID = G.GRID_LAYOUTS;
const sibling = (t, k) => { const c = t.ctor; if (c) { const key = o => JSON.stringify({...o, n: 0}), S = G.starterSet(), L = G.tpls(); const x = (S ? [...L.filter(y => S.has(y.id)), ...L] : L).find(y => y.ctor && y.ctor.type === c.type && key(y.ctor.p) === key(c.p) && +y.ctor.p.n === k); if (x) return x; }
  return {...t, items: {...t.items, n: k}, cols: Math.min(k, 4), _virtual: true}; };
const rowsPlan = (b, t) => { if (!t || !t.items || !GRID.includes(t.layout)) return null; const n = G.src(b).items.length; return n > 4 ? G.rowsOf(n) : null; };
/* один сломанный блок не должен ронять всю страницу: показываем заглушку и пишем в консоль */
const blockHTML = (b, p, t = G.tpl(b.tpl), bare) => { try { return pageRich(blockHTML0(b, p, t, bare), p); } catch (err) { console.error('Блок не отрисовался', b, err); return `<div class="wf-page"><section class="wf wf-none"><div class="wf-empty">Блок не отрисовался: ${e(err.message)}</div></section></div>`; } };
const blockHTML0 = (b, p, t, bare) => {
  /* пустой блок — маска: пример роли в шаблоне, серым */
  if (!b.text.trim()) { const gb = G.ghostBlock(b, p), gt = t || (G.rank(gb, p)[0] || {}).t; return gt ? `<div class="wf-page wf-ghost">${G.wireBlock(gt, G.autoFill(gb, gt, p), {})}</div>` : `<div class="wf-page">${empty('Пустой блок', 'Добавьте текст — шаблон подберётся сам.')}</div>`; }
  if (!t) return `<div class="wf-page">${empty('Шаблон не подобран', 'Под такой текст шаблона нет. Измените текст или выберите шаблон вручную.')}</div>`;
  const plan = rowsPlan(b, t);
  /* текст без поля в шаблоне — подписью под блоком в редакторе (см. lostHTML) */
  /* что не встало в поля шаблона — подписью под блоком только в редакторе; в превью и выгрузку не идёт */
  /* «не встало в шаблон» автору не показываем: подбор берёт шаблон без потерь, а нет такого — список или текст (G.pool, tier). Остаток виден в замере */
  const lostHTML = v => { const L = A.showLost ? G.leftovers(b, t, v || {}) : []; return L.length ? `<div class="wf-lost"><b>Не встало в шаблон — выберите другой шаблон или поправьте текст</b>${L.map(x => `<p>${e(x)}</p>`).join('')}</div>` : ''; };
  if (!plan) { const tF = G.tplFor(b, t), v = t && (t.id === b.tpl ? G.values(b, p) : G.autoFill(b, tF, p)); return `<div class="wf-page">${G.wireBlock(tF, v, G.wireImgs(b, t))}</div>${!bare && t.id === b.tpl ? lostHTML(v) : ''}`; }
  const all = G.autoFill(b, {...t, items: {...t.items, n: G.src(b).items.length}}, p), imgs = G.wireImgs(b, t); let at = 0;
  /* люди рядами — одна сетка на все ряды: аватары стоят столбцами, неполный ряд не растягивается */
  const colsN = t.layout === 'people' ? Math.max(...plan) : 0;
  return plan.map((k, i) => { const tt = colsN ? {...sibling(t, k), cols: colsN} : sibling(t, k), v = {...all, top: i ? {} : all.top, head: i ? undefined : all.head, items: all.items.slice(at, at + k)};
    const im = {}; for (let j = 0; j < k; j++) if (imgs['i' + (at + j)]) im['i' + j] = imgs['i' + (at + j)]; if (!i && imgs.main) im.main = imgs.main; at += k;
    return `<div class="wf-page${i ? ' wf-row-next' : ''}">${G.wireBlock(tt, v, im)}</div>`; }).join('');
};

/* 2в. Страница: тот же текст в шаблонах */
/* ширина листа — как в превью; не влезает — уменьшаем лист целиком, рамки выбора остаются своего размера */
/* устройства вместо пикселей: телефон, планшет, монитор */
const DEVS = [[375, 'Телефон', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/></svg>'],
  [768, 'Планшет', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="4.5" y="3" width="15" height="18" rx="2.5"/><path d="M11 18h2"/></svg>'],
  [1440, 'Монитор', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M9 20h6M12 16v4"/></svg>']];
const devW = () => { const w = G.ls.get('pvw', innerWidth >= 900 ? 1440 : 375); return DEVS.reduce((a, d) => Math.abs(d[0] - w) < Math.abs(a - w) ? d[0] : a, 1440); };
const fitCv = (M = document.getElementById('eMain')) => { const cv = M && M.querySelector('.cvp'); if (!cv) return;
  const w = devW(), k = Math.min(1, (M.clientWidth - (document.body.classList.contains('gx') ? 64 : M.clientWidth >= 900 && M.id === 'eMain' ? 144 : 24)) / w);
  cv.style.width = w + 'px'; cv.style.zoom = k; cv.style.setProperty('--z', k);
};
addEventListener('resize', () => { clearTimeout(fitCv.t); fitCv.t = setTimeout(fitCv, 120); });
/* вопросы и ответы в редактировании раскрыты — текст ответов видно сразу */
const openDet = root => root.querySelectorAll('details').forEach(d => { d.open = true; });
/* анимация в редактировании проигрывается только по запросу: выбрали пресет — один раз проигрывается этот блок */
const replayAnim = b => requestAnimationFrame(() => { const M = document.getElementById('eMain'); if (!M) return; const v = visArea(M);
  const els = b ? [M.querySelector(`.cb[data-id="${b.id}"]`)] : [...M.querySelectorAll('.cvp .cb')].filter(x => { const r = x.getBoundingClientRect(); return r.bottom > v.top && r.top < v.bottom; });
  els.forEach(s => { if (!s || s.dataset.anim === 'none') return; const tog = s.dataset.ord === 'together';
    s.querySelectorAll(ANI_EL).forEach((el, i) => el.style.setProperty('--i', tog ? 0 : Math.min(i, 5)));
    s.classList.remove('lk-in', 'lk-still'); void s.offsetWidth; s.classList.add('lk-in'); clearTimeout(s._lk); s._lk = setTimeout(() => s.classList.add('lk-still'), 1800); }); });
/* лист страницы: в редактировании — номер блока и выбор; в превью — как у гостя */
const sheetHTML = (p, guest) => `<div class="cvw"><div class="cv cvp guest${guest ? '' : ' live'}">${p.blocks.filter(b => !guest || (b.role !== 'unparsed' && !G.isEmpty(b))).map((b, i) => guest
  ? `<div class="cb${lookCls(b, p)}" data-id="${e(b.id)}" ${lookAttr(b, p)}>${blockHTML(b, p)}</div>`
  : `<div class="cb ${A.sel === b.id ? 'sel' : ''}${lookCls(b, p)}" data-id="${e(b.id)}" ${lookAttr(b, p)}>${bn(b, i)}${blockHTML(b, p)}</div>${freshPlate(b)}`).join('')}</div></div>`;
let GOFF = null;
/* один режим — страница как у гостя. Шестерёнка у блока при наведении (снаружи листа, если есть место) выбирает блок; остальные бледнеют */
const canvas = () => { if (GOFF) { GOFF(); GOFF = null; }
  const p = A.page, main = $app.querySelector('#eMain');
  if (!A.seen || A.seen.page !== p.id) A.seen = Object.assign(new Set(), {page: p.id});
  { const gg = document.getElementById('eGear'); if (gg && gg.parentNode === main) main.after(gg); }
  main.innerHTML = sheetHTML(p, false); fitCv(main); GOFF = guestOn(main, p, A.seen);
  main.querySelectorAll('.cb').forEach(x => { x.onmouseenter = () => { if (!A.sel) gearAt(x); };
    x.ondblclick = ev => { ev.preventDefault(); const b = p.blocks.find(y => y.id === x.dataset.id); if (!b) return; if (A.sel !== b.id) select(b.id, true); textSheet(b); };
    x.onclick = ev => { if (ev.target.closest('.nvb,.bn,.tips')) return; if (A.sel) { ev.stopPropagation(); if (A.sel !== x.dataset.id) { closeDk(); select(x.dataset.id); } return; } gearAt(x); }; });
  /* клик мимо блока снимает выбор */
  main.onclick = ev => { if (A.sel && !ev.target.closest('.cb,.add,.sel-float')) { closeDk(); unselect(); } };
  bindFresh(main);
  if (document.body.classList.contains('gx')) gxCanvasBind();
};
let gearB = null;
/* у выбранного блока на месте шестерёнки — крестик: выйти из настройки блока */
/* блок: при наведении — карандаш над левым верхним углом; нажали — блок выбран, вместо карандаша полоса над блоком:
   слева ✕ и что править (Текст, Макет, Картинки, Цвет, Анимации), справа ↑ ↓ ⋯. Полоса едет за блоком, выбор снимается только крестиком, Esc или кликом мимо */
const BBAR_L = [['text', 'Текст', () => sd('Edit', I.note)], ['design', 'Дизайн', () => sd('Palette', I.star)]];
/* «Дизайн» — одно окно: слева Макет, Цвет, Картинки, Анимации; последняя открытая вкладка запоминается */
/* схема макета для превью — как в прототипе: серые плашки вместо живого блока */
const tplSketch = t => { const o = [], m = t.media || {}, kd = m.kind, L = t.layout, it = t.items;
  const R = (x, y, w, h, r = 1.5, a = .16) => o.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(1, w).toFixed(1)}" height="${Math.max(1, h).toFixed(1)}" rx="${r}" fill-opacity="${a}"/>`);
  const has = (fs, role) => (fs || []).some(f => f.role === role), btn = has(t.fields, 'btn');
  if (it) { R(6, 5, 30, 4); const fs = it.fields, steps = it.style === 'steps' && L !== 'program', stats = L === 'stats' || has(fs, 'num2'), cols = /program|olist|faq|table/.test(L) ? 1 : t.cols || (/stack/.test(L) ? 1 : 3), n = Math.min(it.n || 3, cols > 1 ? cols : 3), y0 = 14, H = 47;
    if (cols === 1) { const h = (H - (n - 1) * 4) / n; for (let k = 0; k < n; k++) { const y = y0 + k * (h + 4); let x = 6;
        if (/img|photo|icon|logo/.test(kd || '')) { R(x, y, h, h, kd === 'photo' ? h / 2 : 2); x += h + 4; }
        if (has(fs, 'num') || has(fs, 'mark') || has(fs, 'meta') && /program|timeline/.test(L)) { R(x, y + 1, 14, 3.5, 1, .3); x += 20; }
        R(x, y + 1, 34, 3, 1, .3); if (h > 9) R(x, y + 6, 46, 2); R(6, y + h + 1.5, 88, .4, 0, .12); } }
    else { const w = (88 - (cols - 1) * 4) / cols; if (steps) R(6, y0 + 4, 88, .6, 0, .25);
      for (let k = 0; k < Math.min(n, cols); k++) { const x = 6 + k * (w + 4); let y = y0;
        /* шаги — линия с номерами, цифры — крупное число без карточки, остальное — карточки */
        if (steps) { if (has(fs, 'mark')) R(x, y + 1, 14, 6, 2, .34); else o.push(`<circle cx="${(x + 4).toFixed(1)}" cy="${(y + 4).toFixed(1)}" r="4" fill-opacity=".34"/>`); y += 12;
          if (/img|photo/.test(kd || '')) { R(x, y, w * .5, w * .5, 2, .2); y += w * .5 + 4; } R(x, y, w * .7, 3, 1, .3); y += 6; R(x, y, w - 4, 2); R(x, y + 4, (w - 4) * .6, 2); continue; }
        if (stats) { R(x, y + 4, w * .6, 10, 1.5, .34); R(x, y + 19, w - 4, 2); R(x, y + 23, (w - 4) * .6, 2); continue; }
        R(x, y0, w, H, 3, .06); y += 3;
        if (L === 'people' || kd === 'photo') { const r = Math.min(w * .22, 7); o.push(`<circle cx="${(x + 3 + r).toFixed(1)}" cy="${(y + r).toFixed(1)}" r="${r.toFixed(1)}" fill-opacity=".22"/>`); y += r * 2 + 4; }
        else if (/img|video|map/.test(kd || '')) { R(x + 3, y, w - 6, H * .42, 2, .2); y += H * .42 + 4; }
        else if (/icon|logo/.test(kd || '')) { R(x + 3, y, 7, 7, 2, .22); y += 11; }
        if (has(fs, 'num')) { R(x + 3, y, w * .55, 6, 1, .3); y += 9; }
        R(x + 3, y, w * .7, 3, 1, .3); y += 6; if (y < y0 + H - 6) { R(x + 3, y, w - 6, 2); y += 4; } if (y < y0 + H - 6) R(x + 3, y, (w - 6) * .6, 2);
        if (has(fs, 'btn')) R(x + 3, y0 + H - 8, w * .5, 5, 2.5, .3); } } }
  else { const img = /img|photo|video|map/.test(kd || '');
    if (L === 'bg') R(0, 0, 100, 66, 0, .1);
    if (L === 'split' && img) R(54, 8, 40, 50, 3, .2);
    if (/figure|wide|gal/.test(L) && img) { R(6, 6, 88, 42, 3, .2); R(6, 53, 40, 3, 1, .3); }
    else { const c = /center|promo|bannerct|ctatext|quote|pull/.test(L), w = L === 'split' && img ? 40 : c ? 60 : 56, x = c ? 50 - w / 2 : 6, y = /center|bg|promo/.test(L) ? 16 : 10;
      if (kd === 'icon') R(c ? 45 : 6, y - 8, 10, 7, 2, .22);
      R(x, y, w, 6, 1.5, .32); R(x + (c ? 6 : 0), y + 10, w - (c ? 12 : 8), 2.5); R(x + (c ? 12 : 0), y + 15, w - (c ? 24 : 20), 2.5);
      if (btn) { R(x + (c ? w / 2 - 12 : 0), y + 24, 24, 7, 3.5, .34); } } }
  return `<svg class="sk" viewBox="0 0 100 66" preserveAspectRatio="none" fill="currentColor">${o.join('')}</svg>`; };
/* шапка окна «Дизайн»: название вкладки, «Сбросить» и «Применить» */
const styHead = (s, can) => { if (!s || !s.sh || !s.sh.classList.contains('sty')) return; const hh = s.$('.sh-h'); if (!hh) return;
  /* «Применить» нет: всё меняется сразу, окно закрывается кликом мимо или Esc */
  const ok = hh.querySelector('[data-close]'); if (ok) ok.hidden = true;
  let rs = hh.querySelector('#catReset,#cOff,#aOff,.es-a button'); if (!rs && can !== undefined) { ok.insertAdjacentHTML('beforebegin', '<button class="pill sm" id="catReset" disabled>Сбросить</button>'); rs = hh.querySelector('#catReset'); }
  if (rs) rs.textContent = 'Сбросить'; };
const STY = [['tpl', 'Макет'], ['color', 'Цвет'], ['img', 'Картинки'], ['anim', 'Анимации']];
const styleDrop = (b, k, fast) => { const p = A.page, slots = G.imageSlots(b, p).length || iconSlots(b).length; k = k || A.styTab || 'tpl'; if (k === 'img' && !slots) k = 'tpl'; A.styTab = k;
  const g = document.getElementById('eGear'); A.dropAnchor = g && g.querySelector('[data-a="design"]'); A.styFast = !!fast;
  A.styNav = STY.filter(([x]) => x !== 'img' || slots).map(([x, n]) => `<button data-sty="${x}" class="${x === k ? 'on' : ''}">${n}</button>`).join('');
  if (k === 'tpl') return catalog(); return propSheet(k, 'block'); };
let barFor = '';
const gearAt = el => { const g = document.getElementById('eGear'), M = document.getElementById('eMain'), cvp = M && M.querySelector('.cvp'); if (!g) return;
  if (A.sel) el = M && M.querySelector(`.cb[data-id="${A.sel}"]`);
  if (!el || !cvp) { g.hidden = true; gearB = null; barFor = ''; const bd = M && M.querySelector('#eBand'); if (bd) bd.hidden = true; if (M) M.querySelectorAll('.cb.hov').forEach(x => x.classList.remove('hov')); return; } gearB = el.dataset.id;
  const p = A.page, b = p.blocks.find(x => x.id === gearB), i = p.blocks.indexOf(b), key = (A.sel ? 'S' : 'H') + gearB + ':' + i + ':' + p.blocks.length;
  if (barFor !== key) { barFor = key;
    /* при наведении сразу видны карандаш и палитра, справа ↑ ↓ ⋯; у выбранного блока слева ещё ✕ */
    { g.innerHTML = `<div class="bb-l">${BBAR_L.map(([k, n, ic]) => `<button class="bb-i" data-a="${k}" aria-label="${n}" title="${n}">${ic()}</button>`).join('')}</div>
        <div class="bb-r"><button data-a="up" aria-label="Выше" title="Выше" ${i ? '' : 'disabled'}>${sd('ArrowUp', I.up)}</button><button data-a="down" aria-label="Ниже" title="Ниже" ${i >= p.blocks.length - 1 ? 'disabled' : ''}>${sd('ArrowDown', I.down)}</button><button data-a="more" aria-label="Ещё" title="Ещё">${sd('DotsHorizontal', '⋯')}</button></div>`; } }
  g.classList.toggle('on', !!A.sel);
  /* полосы и подсветка живут внутри холста: едут вместе со страницей, по краям холста на высоте блока — даже если блок узкий (телефон) */
  if (g.parentNode !== M) M.appendChild(g);
  let band = M.querySelector('#eBand'); if (!band) { band = document.createElement('div'); band.id = 'eBand'; M.prepend(band); }
  const mr = M.getBoundingClientRect(), r = el.getBoundingClientRect(), y = r.top - mr.top + M.scrollTop;
  band.style.top = y + 'px'; band.style.height = r.height + 'px'; band.hidden = false; M.querySelectorAll('.cb.hov').forEach(x => x !== el && x.classList.remove('hov')); el.classList.add('hov');
  g.style.top = y + 10 + 'px'; g.style.left = '12px'; g.style.width = (M.clientWidth - 24) + 'px'; g.hidden = false; return;
  const cv = cvp.getBoundingClientRect(), hd = 0;
  const left = Math.max(cv.left, r.left) + 8, w = Math.min(cv.right, r.right) - 8 - left;
  /* над блоком, наполовину на его верхнем крае; блок выше экрана — полоса прилипает к шапке, пока блок виден, и остаётся там, когда он ушёл */
  const top = A.sel ? Math.max(hd, Math.min(r.top - 20, r.bottom - 52)) : Math.max(hd, r.top - 20);
  g.style.left = left + 'px'; g.style.top = top + 'px'; g.style.width = w + 'px'; g.hidden = false; };
const blockAct = (k, b) => { const p = A.page, i = p.blocks.indexOf(b); if (!b) return;
  if (k === 'x') { closeDk(); unselect(); return; }
  if (k === 'text') return textSheet(b);
  /* выпадающему окну нужно место: блок подъезжает к верху экрана, окно — под полосой */
  { const M = document.getElementById('eMain'), el = $app.querySelector(`.cb[data-id="${b.id}"]`); if (M && el) { const r = el.getBoundingClientRect(), hd = (document.getElementById('eHd') || {getBoundingClientRect: () => ({bottom: 0})}).getBoundingClientRect().bottom;
    if (r.top > hd + 140 || r.top < hd) { M.scrollTop += r.top - hd - 16; gearAt(); } } }
  if (k === 'design') return styleDrop(b);
  if (k === 'up' || k === 'down') { const M = document.getElementById('eMain'), el = $app.querySelector(`.cb[data-id="${b.id}"]`), y0 = el ? el.getBoundingClientRect().top : 0, j = i + (k === 'up' ? -1 : 1); if (j < 0 || j >= p.blocks.length) return;
    p.blocks.splice(i, 1); p.blocks.splice(j, 0, b); save(); canvas(); const el1 = $app.querySelector(`.cb[data-id="${b.id}"]`); if (M && el1) M.scrollTop += el1.getBoundingClientRect().top - y0; barFor = ''; gearAt(el1); return; }
  if (k === 'more') return moreMenu(b); };
/* ⋯: редкое и необратимое — на шаг глубже */
const moreMenu = b => { const g = document.getElementById('eGear'), bt = g && g.querySelector('[data-a="more"]'); if (!bt) return; let m = document.getElementById('eMore'); if (m) { m.remove(); return; }
  m = document.createElement('div'); m.id = 'eMore'; m.className = 'bb-menu'; m.setAttribute('role', 'menu');
  m.innerHTML = `<button data-m="dup" role="menuitem">${sd('Copy', '')}<span>Дублировать</span></button>${blockOrig(b) ? `<button data-m="back" role="menuitem">${sd('ArrowBack', '')}<span>Вернуть блок</span></button>` : ''}<button data-m="del" role="menuitem" class="danger">${sd('Trash', I.trash)}<span>Удалить</span></button>`;
  document.body.appendChild(m); const r = bt.getBoundingClientRect(); m.style.top = r.bottom + 6 + 'px'; m.style.left = Math.max(8, r.right - m.offsetWidth) + 'px';
  const off = ev => { if (!m.contains(ev.target) && ev.target !== bt && !bt.contains(ev.target)) { m.remove(); document.removeEventListener('pointerdown', off, true); } }; document.addEventListener('pointerdown', off, true);
  m.onclick = ev => { const x = ev.target.closest('[data-m]'); if (!x) return; m.remove(); document.removeEventListener('pointerdown', off, true); const p = A.page, i = p.blocks.indexOf(b);
    if (x.dataset.m === 'dup') { const c = JSON.parse(JSON.stringify(b)); c.id = G.uid ? G.uid() : 'b' + Math.random().toString(36).slice(2, 10); p.blocks.splice(i + 1, 0, c); save(); canvas(); barFor = ''; gearAt($app.querySelector(`.cb[data-id="${c.id}"]`)); toast('Блок продублирован'); }
    if (x.dataset.m === 'back') resetBlock(b);
    if (x.dataset.m === 'del') { closeDk(); unselect(); p.blocks.splice(i, 1); save(); canvas(); undoToast('Блок удалён', () => { p.blocks.splice(i, 0, b); save(); canvas(); select(b.id); }); } }; };
/* удаление — единственное, что нельзя «Вернуть» у блока: несколько секунд кнопка «Вернуть» в уведомлении */
const undoToast = (text, undo) => { document.querySelectorAll('.utoast').forEach(x => x.remove()); const t = document.createElement('div'); t.className = 'utoast'; t.setAttribute('role', 'status');
  t.innerHTML = `<span>${e(text)}</span><button class="pill sm">Вернуть</button>`; document.body.appendChild(t); const tm = setTimeout(() => t.remove(), 7000);
  t.querySelector('button').onclick = () => { clearTimeout(tm); t.remove(); undo(); }; };
const bindGear = () => { const g = document.getElementById('eGear'), M = document.getElementById('eMain'); if (!g || !M) return;
  g.onclick = ev => { const x = ev.target.closest('[data-a]'); if (!x) return; ev.stopPropagation(); const k = x.dataset.a;
    const b = A.page.blocks.find(y => y.id === (A.sel || gearB)); if (!b) return;
    /* текст и дизайн выбирают блок, пока открыто окно; закрыли окно — выбор снимается сам */
    if ((k === 'text' || k === 'design') && A.sel !== b.id) { select(b.id, true); A.selTmp = true; }
    blockAct(k, b); };
  /* выбранный блок ушёл за экран, окна настройки нет — выбор снимается сам; открыто выпадающее окно — едет за кнопкой */
  M.addEventListener('scroll', () => { const em = document.getElementById('eMore'); if (em) em.remove();
    if (A.sel && !document.querySelector('.sh-wrap.dkw')) { const el = M.querySelector(`.cb[data-id="${A.sel}"]`); if (el) { const r = el.getBoundingClientRect(); if (r.bottom < 90 || r.top > innerHeight) { unselect(); return; } } }

    const dsh = document.querySelector('.sh.dd'); if (dsh && dsh._anchor) placeDrop(dsh, dsh._anchor); }, {passive: true});
  if (!window.__bbEsc) { window.__bbEsc = 1; document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && A.sel && !document.querySelector('.sh-wrap')) { unselect(); } }); } };
/* гость: анимации при прокрутке, параллакс, якоря справа. Возвращает функцию, которая всё снимает */
const guestOn = (M, p, seen = new Set()) => { const cv = M.querySelector('.cvp'); if (!cv) return () => {}; const offs = [];
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    cv.classList.add('lk-armed');
    /* блок проигрывает появление один раз: после перерисовки при правке уже показанные блоки стоят на месте */
    const io = new IntersectionObserver(es => es.forEach(x => { if (!x.isIntersecting) return; const t = x.target; t.classList.add('lk-in'); io.unobserve(t); if (t.dataset.id) seen.add(t.dataset.id); setTimeout(() => t.classList.add('lk-still'), 1800); }), {root: M, rootMargin: '0px 0px -8% 0px'});
    cv.querySelectorAll('[data-anim]').forEach(s0 => { if (s0.dataset.id && seen.has(s0.dataset.id)) { s0.classList.add('lk-in', 'lk-still'); return; }
      const tog = s0.dataset.ord === 'together'; s0.querySelectorAll(ANI_EL).forEach((el, i) => el.style.setProperty('--i', tog ? 0 : Math.min(i, 5))); io.observe(s0); });
    offs.push(() => io.disconnect());
    /* параллакс: картинка движется медленнее страницы, запас по краям — 115% */
    let pt = 0; const plx = () => { pt = 0; const m = M.getBoundingClientRect(); cv.querySelectorAll('[data-plx=on] [data-img] img').forEach(im => { const r = im.parentElement.getBoundingClientRect(); if (r.bottom < m.top - 100 || r.top > m.bottom + 100) return; im.style.scale = '1.15'; im.style.translate = `0 ${((r.top + r.height / 2 - (m.top + m.height / 2)) * -.15).toFixed(1)}px`; }); };
    const onSc = () => { if (!pt) pt = requestAnimationFrame(plx); }; M.addEventListener('scroll', onSc, {passive: true}); plx(); offs.push(() => M.removeEventListener('scroll', onSc)); }
  /* якоря: точки справа по разделам с заголовком, кроме первого экрана */
  const items = [...cv.querySelectorAll('.cb')].map(el => ({el, b: p.blocks.find(x => x.id === el.dataset.id)})).filter(x => x.b && x.b.role !== 'hero' && G.src(x.b).title);
  if (items.length > 1) { const nav = document.createElement('nav'); nav.className = 'anc'; nav.setAttribute('aria-label', 'Разделы страницы');
    nav.innerHTML = items.map((x, i) => `<button data-i="${i}" aria-label="${e(G.src(x.b).title)}"><span>${e(G.src(x.b).title)}</span></button>`).join('');
    M.appendChild(nav);
    nav.onclick = ev => { const x = ev.target.closest('[data-i]'); if (!x) return; const el = items[+x.dataset.i].el; M.scrollTo({top: M.scrollTop + el.getBoundingClientRect().top - M.getBoundingClientRect().top - 84, behavior: 'smooth'}); };
    const act = () => { const lim = M.getBoundingClientRect().top + M.clientHeight * .4; let k = -1; items.forEach((x, i) => { if (x.el.getBoundingClientRect().top <= lim) k = i; }); nav.querySelectorAll('button').forEach((bt, i) => bt.classList.toggle('on', i === k)); };
    M.addEventListener('scroll', act, {passive: true}); act(); offs.push(() => { M.removeEventListener('scroll', act); nav.remove(); }); }
  return () => offs.forEach(f => f()); };
let cat = null;
const BK = () => A.mode === 'note' ? '.nb' : '.cb';
const select = (id, still) => { A.sel = id; document.body.classList.add('picking');
  $app.querySelectorAll(BK()).forEach(x => x.classList.toggle('sel', x.dataset.id === id));
  selBar(); gearAt();
  if (!still) requestAnimationFrame(() => { const el = $app.querySelector(`${BK()}[data-id="${id}"]`), M = document.getElementById('eMain'); if (!el || !M) return;
    const r = el.getBoundingClientRect(), v = visArea(M);
    if (r.top < v.top || r.top > v.bottom - 160) { M.scrollBy({top: r.top - v.top - 12, behavior: 'smooth'}); } }); };
/* видимая часть полотна: под шапкой и над нижней панелью */
const visArea = M => { const b = M.getBoundingClientRect(), hd = document.getElementById('eHd'), dk = document.getElementById('eDockMain');
  const top = Math.max(b.top, hd ? hd.getBoundingClientRect().bottom : b.top) + 4, dt = dk && dk.offsetHeight ? dk.getBoundingClientRect().top : b.bottom;
  return {top, bottom: Math.min(b.bottom, dt) - 8}; };
/* панель блока — у самого блока: под ним, если помещается, иначе над ним; длинный блок — панель у края экрана внутри блока */
let selEl = null;
const unselect = () => { A.sel = null; setTimeout(() => gearAt(null)); $app.querySelectorAll('.nvb').forEach(x => x.remove()); $app.querySelectorAll('.nv-tag').forEach(x => { x.classList.remove('nv-tag'); x.onclick = null; x.querySelectorAll('.nv-warn').forEach(y => y.remove()); }); if (selEl) { selEl.remove(); selEl = null; } document.body.classList.remove('picking'); const ea = $app.querySelector('#eAct'); if (ea) ea.innerHTML = ''; $app.querySelectorAll('.cb.sel,.nb.sel').forEach(x => x.classList.remove('sel')); if (cat) { const h = cat; cat = null; h.close(true); } if (A.view === 'edit' && A.page && A.page.blocks.length) island(); };
const lookBlock = b => { const el = $app.querySelector(`.cb[data-id="${b.id}"]`); if (!el) return; const t = document.createElement('div'); t.innerHTML = `<div ${lookAttr(b, A.page)}></div>`; const n = t.firstChild;
  ['style', 'data-anim', 'data-trig', 'data-ord', 'data-btn', 'data-plx'].forEach(a => n.hasAttribute(a) ? el.setAttribute(a, n.getAttribute(a)) : el.removeAttribute(a));
  el.classList.toggle('lk', !!lookCls(b, A.page)); redrawBlock(b); };
const redrawBlock = b => { const el = $app.querySelector(`.cb[data-id="${b.id}"]`); if (!el) return; const r = report(A.page);
  el.innerHTML = bn(b, A.page.blocks.indexOf(b)) + blockHTML(b, A.page); syncScore();
  const nx = el.nextElementSibling; if (nx && nx.classList.contains('tips')) nx.remove(); el.insertAdjacentHTML('afterend', tipPlate(b, A.page)); bindTips(el.parentElement);
  const bd = $app.querySelector('#eOut .badge'); if (bd) { bd.textContent = r.count; bd.hidden = !r.count; bd.className = 'badge ' + r.grade.level; }
  if (A.sel === b.id) selBar(); };

/* панель выбранного блока: промты одной строкой + быстрые действия */
const tplLabel = t => { const c = t.ctor; if (!c) return {name: t.name, sub: '', type: t.component ? 'Компоненты' : t.name.split('-')[0]}; const q = c.p || {}, o = [];
  if (q.n) o.push(q.n + (c.type === 'Карточки' ? ' в ряд' : ''));
  if (q.pos) o.push({Lt: 'слева', Rt: 'справа', Ct: 'по центру', Bg: 'на фоне'}[q.pos] || q.pos);
  if (q.media && q.media !== 'нет') o.push({I: 'иконки', A: 'фото', L: 'большая картинка', M: 'картинка', S: 'малая картинка'}[q.media] || q.media);
  if (+q.btn) o.push(q.btn === '1' ? 'кнопка' : q.btn + ' кнопки'); if (q.ibtn === 'да') o.push('кнопки у карточек');
  return {name: c.type, sub: o.join(' · '), type: c.type}; };
const why = r => [...(r.bad || []), ...(r.why || []).filter(x => !/^(всё на месте|компонент|рекомендован|текстовый|ряды)/.test(x))].slice(0, 3).join(' · ');
const runPrompt = async (b, id) => { const p = A.page, P = G.prompt(id); let vals = {};
  if (P.ask && P.ask.length) { vals = await askVals(P); if (!vals) return; }
  if (P.id === 'write' && !b.tpl) repick(b);
  /* компонент (форма, таблица) хранит текст как есть: придумать — значит написать текст блока целиком */
  const free = !G.adaptable(b, P, p) || (P.id === 'write' && !!(G.tpl(b.tpl) || {}).component);
  if (free && (P.id === 'fit' || (!b.text.trim() && P.id !== 'write'))) return toast('Этот блок не укладывается в поля: у его шаблона текст как есть.');
  /* текст статьи и другие блоки «как есть»: промт получает блок как «заголовок + текст» и возвращает текст целиком */
  const VT = {id: '__free', name: 'Текст блока', status: {prod: true}, layout: 'stack',
    fields: [{k: 't', label: P.id === 'write' ? 'Текст блока в разметке: [h2] заголовок, абзацы, «- » пункты, «[кнопка] Текст» — кнопка' : 'Текст: абзацы, пункты списка с «- »', max: Math.max(2000, Math.round(G.len(b.text) * 1.6)), role: 'text'}]};
  const keep = {tpl: b.tpl, lock: b.tplLock}, adp = G.adaptable;
  try {
    if (free) { G.tpl('__x'); G._tplIndex.__free = VT; b.tpl = '__free'; G.adaptable = () => true; }
    const n = await G.runAdapt(p, P.id, [b.id], vals);
    if (free) { G.adaptable = adp; delete G._tplIndex.__free; b.tpl = keep.tpl; b.tplLock = keep.lock; }
    if (n) { repick(b); save(); redrawBlock(b); toast('Текст блока обновлён'); }
    else toast(`«${P.name}»: модель не вернула изменений для этого блока — попробуйте ещё раз или другую модель`);
  } catch (err) { if (err.message !== 'cancel') toast(err.message); }
  finally { G.adaptable = adp; if (G._tplIndex) delete G._tplIndex.__free; if (b.tpl === '__free') { b.tpl = keep.tpl; b.tplLock = keep.lock; } } };
/* панель выделенного блока. Текст — смысл и структура, Шаблоны — дизайн; каждое действие в одном месте, «Ещё» — что не влезло */

/* панель выделенного блока — иконки в общей плашке с переключателем.
   Везде: ИИ, выше, ниже, «Ещё» (добавить сверху, снизу, удалить). Текст — роль; Шаблоны — каталог и картинки, если они есть в шаблоне. */
const selBar = () => blkBar();

/* ===== свойства: Шаблоны, Картинки, Анимации, Цвет. Выделен блок — сверху «блок / вся страница», как у ИИ ===== */
const PAL = {"steps":["50","100","150","200","250","300","400","500","600","700","800","850","900","950","1000"],"hues":["gray","coolGray","warmGray","red","orange","amber","gold","sunny","spring","herbal","green","malachite","arctic","skyBlue","blue","electricBlue","orchid","fuchsia","pink"],"c":{"gray":["#F9F9F9","#F5F5F5","#ECECEC","#DDDDDD","#C7C7C7","#B3B3B3","#949494","#858585","#7A7A7A","#707070","#4E4E4E","#363636","#262626","#171717","#080808"],"coolGray":["#F7F9FB","#F2F5F8","#E8EEF2","#D5DFE6","#C0CBD3","#ADB9C2","#8A959D","#7B868E","#707C84","#657179","#485056","#30373C","#23292D","#13181B","#060A0C"],"warmGray":["#F7F8FB","#F4F5FB","#ECEDF4","#D8DCE8","#C4C7D4","#AEB2C2","#9194A1","#828592","#777A88","#6C707F","#4B4C58","#32353E","#25262D","#16181D","#07080B"],"red":["#FFFFFF","#FFF5F6","#FFE0E3","#FECDD2","#FEB3BB","#FF8F9A","#FF3D51","#FF293E","#F31B31","#E31227","#9C1422","#6B1019","#4A0D13","#2E090D","#120809"],"orange":["#FFFFFF","#FFF5F0","#FEE2D2","#FFD1B8","#FFB38A","#FD9C68","#FF7024","#FA5F05","#E85702","#D14D00","#85380C","#5C2709","#3D1D0A","#291205","#100904"],"amber":["#FFFFFF","#FFF6E5","#FFE4AE","#FFD37A","#F7BA40","#F3A912","#CC8800","#BB7F07","#AF7604","#A16B00","#694907","#493203","#332200","#211807","#0F0A01"],"gold":["#FFFFFF","#FFF7D6","#FFE88A","#FFD83D","#F0C105","#DCB104","#B79201","#A68503","#997B06","#8F7200","#5E4D08","#403507","#2B2408","#1F1903","#0D0B03"],"sunny":["#FFFFFF","#FDFBC9","#F9EE2F","#EBDF00","#DBD000","#C3B904","#A29A07","#918A0D","#847E0B","#7B7609","#55510C","#39370F","#28260B","#1C1B03","#0C0B04"],"spring":["#FFFFFF","#EEFCD4","#C5FC5F","#A8F31B","#93E006","#83C804","#6FA706","#629405","#588604","#567D0C","#3C570A","#2B3C0B","#1E290A","#151C08","#080A05"],"herbal":["#FFFFFF","#E0FFE0","#94FF94","#69F769","#3CE73C","#17D317","#15B015","#0C9C0C","#0B8C0B","#108210","#055C05","#084008","#082B08","#071F07","#050A05"],"green":["#FFFFFF","#E0FFE9","#9EFAAF","#77F38E","#45E362","#28D247","#24B23E","#1A9E32","#108E26","#0D8523","#095C18","#0A4014","#0A2B10","#071F0C","#050A06"],"malachite":["#FFFFFF","#E6FCFC","#88F9FB","#18EFF2","#00DDE0","#04C6C9","#0DA8AB","#0C9597","#0C8688","#007D80","#0C585A","#0A3D3D","#0D2A2B","#0A1C1C","#040A0A"],"arctic":["#FFFFFF","#DBFFF5","#8DFBDC","#52F2C5","#3FE0B1","#14CC98","#00AC7B","#05996F","#0A8A66","#197D61","#0E5944","#093E2F","#072B21","#041F17","#040A08"],"skyBlue":["#FFFFFF","#E8FAFF","#B8F0FF","#8AE6FF","#4AD6FC","#12C2F3","#00A4D1","#0492B9","#0382A6","#007899","#04566C","#073C4B","#052933","#061B21","#020B0D"],"blue":["#FFFFFF","#EDF8FF","#CFECFF","#B0DFFF","#85CEFF","#52BAFF","#199AF0","#118CDF","#0B7ECB","#0C72B6","#0D5382","#0D3B59","#0C283B","#0A1924","#030A0E"],"electricBlue":["#FFFFFF","#F2F7FF","#DEE9FF","#C7DAFF","#A9C7FE","#8BB2FC","#528EFF","#3F81FD","#2A72F8","#2969E3","#1549AB","#0C327A","#082254","#0A162B","#010712"],"orchid":["#FFFFFF","#FBF5FF","#F4E3FF","#EAD0FB","#DEB7F7","#D39CF7","#C46BFF","#B559F3","#AD42F5","#A139E5","#722BA1","#501A74","#36154C","#200F2B","#0B080D"],"fuchsia":["#FFFFFF","#FFF2FD","#FDE3F8","#F9CDF2","#F7B0EB","#F391E2","#F155D7","#E833CA","#D62BBA","#C427AA","#8A2178","#5E1A53","#450E3C","#290923","#0D050B"],"pink":["#FFFFFF","#FFF5F9","#FFE0ED","#FFCCE0","#FFADCE","#FF8FBC","#FF4791","#FF1F78","#F00563","#DB0D60","#9B0D46","#6C0931","#4B0B25","#2B0A17","#0D080A"]}};
const PAL_LBL = {gray: 'Серый', coolGray: 'Холодный серый', warmGray: 'Тёплый серый', red: 'Красный', orange: 'Оранжевый', amber: 'Янтарный', gold: 'Золотой', sunny: 'Солнечный', spring: 'Весенний', herbal: 'Травяной', green: 'Зелёный', malachite: 'Малахит', arctic: 'Арктика', skyBlue: 'Небесный', blue: 'Синий', electricBlue: 'Электрик', orchid: 'Орхидея', fuchsia: 'Фуксия', pink: 'Розовый'};
/* цвет — токен палитры: оттенок + шаг. Шаги — не каждые 50, а через заметную разницу по контрасту.
   Тёмный фон (от 700) — текст светлый того же оттенка, и наоборот */
const TONE = ['50', '150', '250', '400', '600', '800', '900', '1000'];
const animOf = v => v === true ? {type: 'fade', trig: 'scroll'} : v && typeof v === 'object' ? v : null;
const RHY = [['none', 'Без чередования'], ['alt', 'Через блок'], ['accent', 'Акцент: начало и регистрация'], ['up', 'Темнее к концу'], ['down', 'Светлее к концу']];
const rhythmBg = (b, p) => { const pl = p.look || {}, r = pl.rhythm; if (!r || r === 'none' || !b) return undefined; const base = pl.bg || {hue: 'gray', step: '150'}, i = p.blocks.indexOf(b);
  if (r === 'alt') return i % 2 ? base : null;
  if (r === 'accent') return b.role === 'hero' || G.isCta(b) ? {hue: base.hue, step: '900'} : pl.bg || null;
  if (r === 'up' || r === 'down') { const n = Math.max(1, p.blocks.length - 1), k = Math.round((r === 'up' ? i : n - i) / n * (TONE.length - 1)); return {hue: base.hue, step: TONE[k]}; } };
const lookOf = (b, p) => { const pl = (p && p.look) || {}, bl = (b && b.look) || {}, rb = p ? rhythmBg(b, p) : undefined;
  const has = animOf(bl.anim) || animOf(pl.anim); return {bg: bl.bg || (rb !== undefined ? rb : pl.bg) || null, anim: has ? animRes(b, p) : {type: 'none', ord: 'seq', btn: 'none', plx: 'off', trig: 'scroll'}}; };
const tones = bg => { if (!bg) return null; const c = PAL.c[bg.hue]; if (!c) return null; const k = PAL.steps.indexOf(bg.step); if (k < 0) return null; const dark = k >= 9;
  return {bg: c[k], ink: dark ? c[0] : c[13], mute: dark ? c[4] : c[10], fill: dark ? c[k >= 12 ? k - 2 : k + 2] : c[k <= 3 ? k + 3 : k - 3], dark}; };
const lookAttr = (b, p) => { const l = lookOf(b, p), t = tones(l.bg); return `${t ? `style="--lk-bg:${t.bg};--lk-ink:${t.ink};--lk-mute:${t.mute};--lk-fill:${t.fill}"` : ''} data-anim="${l.anim.type}" data-trig="${l.anim.trig}" data-ord="${l.anim.ord}" data-btn="${l.anim.btn}" data-plx="${l.anim.plx}"`; };
G.blockColors = (b, p) => { const t = tones(lookOf(b, p).bg); return t ? {background: t.bg, shape: t.fill, text: t.ink} : null; };
const lookCls = (b, p) => tones(lookOf(b, p).bg) ? ' lk' : '';
/* анимируются элементы блока, фон стоит на месте; медленнее и раньше — пока блок в середине экрана */
const ANI_EL = '.wf>:not(.wf-items,.wf-split,.wf-twocol),.wf-items>*,:is(.wf-split,.wf-twocol)>.wf-col>*';
const LOOK_CSS = `.lk.blk{box-shadow:0 0 0 100vmax var(--lk-bg);clip-path:inset(-1px -100vmax);background:var(--lk-bg)}
.lk .wf,.lk.blk .wf{border-bottom:0!important}.lk.blk+.blk,.blk+.lk.blk{border-top:0!important}
.lk .wf-btn,.lk .wf-btn:first-child{background:var(--lk-ink)!important;color:var(--lk-bg)!important;box-shadow:none!important}.lk .wf-btn+.wf-btn{background:transparent!important;color:var(--lk-ink)!important;box-shadow:inset 0 0 0 1.5px var(--lk-ink)!important}
.lk .wf-page,.lk.wf-page{background:var(--lk-bg)!important;--wf-ink:var(--lk-ink);--wf-mute:var(--lk-mute);--wf-fill:var(--lk-fill);--wf-acc:var(--lk-ink);--wf-line:color-mix(in srgb,var(--lk-ink) 18%,transparent)}
.lk .wf-btn{color:var(--lk-bg)!important}.lk .wf-btn+.wf-btn{color:var(--lk-ink)!important}.lk .wf-bg-text{background:linear-gradient(transparent,color-mix(in srgb,var(--lk-bg) 95%,transparent) 30%)}
@keyframes lk-op{from{opacity:0}}@keyframes lk-rise{from{transform:translateY(24px)}}@keyframes lk-left{from{transform:translateX(-40px)}}@keyframes lk-right{from{transform:translateX(40px)}}@keyframes lk-grow{from{transform:scale(.95)}}@keyframes lk-blur{from{filter:blur(8px)}}@keyframes lk-mzoom{from{transform:scale(1.05)}}
.lk-armed [data-anim]:not(.lk-in):not([data-anim=none]) :is(${ANI_EL}){opacity:0}
[data-anim]:not([data-anim=none]).lk-in :is(${ANI_EL}){animation:lk-op .25s linear backwards,var(--lk-k,lk-rise) .8s cubic-bezier(.16,1,.3,1) backwards;animation-delay:calc(var(--i,0) * 80ms)}
[data-anim=fade].lk-in :is(${ANI_EL}){animation:lk-op .25s linear backwards;animation-delay:calc(var(--i,0) * 80ms)}
[data-anim=rise]{--lk-k:lk-rise}[data-anim=left]{--lk-k:lk-left}[data-anim=right]{--lk-k:lk-right}[data-anim=grow]{--lk-k:lk-grow}[data-anim=blur]{--lk-k:lk-blur}
[data-anim]:not([data-anim=none]).lk-in [data-img] img{animation:lk-mzoom .8s cubic-bezier(.16,1,.3,1) backwards;animation-delay:calc(var(--i,0) * 80ms)}
[data-anim]:not([data-anim=none]) .wf-items>*,[data-btn]:not([data-btn=none]) .wf-btn{transition:transform .25s cubic-bezier(.16,1,.3,1),box-shadow .25s cubic-bezier(.16,1,.3,1),background-color .2s linear,color .2s linear}
[data-plx=on] [data-img]{overflow:hidden}
@media (hover:hover){[data-anim]:not([data-anim=none]) .wf-items:not(.wf-rows):not(.wf-list):not(.wf-olist)>*:hover{transform:translateY(-4px)}[data-anim]:not([data-anim=none]) .wf-grid>.wf-item:not(:has(>.wf-media:not(.wf-m-icon):not(.wf-m-photo))):hover{box-shadow:0 12px 28px rgba(22,24,28,.12)}[data-btn=lift] .wf-btn:hover{transform:translateY(-4px)}[data-btn=theme] .wf-btn:hover{background:var(--wf-bg,#fff)!important;color:var(--wf-ink,#16181C)!important;box-shadow:inset 0 0 0 1.5px currentColor!important}}
@media (hover:none){[data-anim]:not([data-anim=none]) .wf-items>*:active,[data-btn]:not([data-btn=none]) .wf-btn:active{transform:scale(.98);transition-duration:.1s}}
.lk-still :is(${ANI_EL}),.lk-still [data-img] img{animation:none!important}
@media (prefers-reduced-motion:reduce){[data-anim] *{animation:none!important;transition:none!important}}`;
(() => { const st = document.createElement('style'); st.textContent = LOOK_CSS; document.head.appendChild(st); })();
/* пресеты появления — из демо «Анимации гриды»: 0,8 с, проявление 0,25 с, по очереди шаг 80 мс (не больше 6), сдвиги 24 и 40 px; наведение — подъём карточки, нажатие — сжатие */
/* четыре вопроса вместо списка пресетов: как появляется блок, в каком порядке элементы, что делают кнопки, двигаются ли картинки при прокрутке. «Авто» — по смыслу блока */
const AG = [['type', 'Появление блока', [['auto', 'Как у страницы'], ['none', 'Нет'], ['fade', 'Проявление'], ['rise', 'Подъём'], ['left', 'Выезд слева'], ['right', 'Выезд справа'], ['grow', 'Увеличение'], ['blur', 'Размытие']]],
  ['ord', 'Порядок', [['auto', 'Как у страницы'], ['together', 'Одновременно'], ['seq', 'По очереди']]],
  ['btn', 'Кнопки', [['auto', 'Как у страницы'], ['none', 'Нет'], ['lift', 'Подъём'], ['theme', 'Смена цвета']]],
  ['plx', 'Параллакс картинок', [['auto', 'Как у страницы'], ['off', 'Нет'], ['on', 'Есть']]]];
const ANIMS = AG[0][2];
const ANIM_OLD = {up: 'rise', zoom: 'grow'};
/* анимация страницы — то, что берут блоки с «Как у страницы»; у страницы «Авто» нет */
const PAGE_ANIM = {type: 'rise', ord: 'seq', btn: 'lift', plx: 'off'};
const animRes = (b, p) => { const bl = animOf(b && b.look && b.look.anim) || {}, pl = animOf(p && p.look && p.look.anim) || {}, pick = k => [bl[k], pl[k]].find(v => v && v !== 'auto') || PAGE_ANIM[k];
  const t = pick('type'); return {type: ANIM_OLD[t] || t, ord: pick('ord'), btn: pick('btn'), plx: pick('plx'), trig: 'scroll'}; };
const PROPN = {img: 'Картинки', anim: 'Анимации', color: 'Цвет'};
const propSheet = (k, scope, host) => {
  const p = A.page, selB = (A.sel && p.blocks.find(x => x.id === A.sel)) || null; let b = scope === 'page' ? null : selB;
  /* окно закрывает часть страницы — после закрытия выбранная анимация проигрывается ещё раз, уже на виду */
  let animed = false;
  const s = host || sheet('', {cls: 'tall', onClose: () => { if (animed) setTimeout(() => replayAnim(b), 220); }});
  const head = () => `<div class="sh-h"><div><h2>${PROPN[k]}</h2><p class="sub">${b ? `Блок · ${e(roleName(b))}` : 'Вся страница'}</p></div><button class="ib round ok" data-close aria-label="Готово">${I.check}</button></div>
    <div class="sh-b">${selB ? `<div class="seg wide" id="pScope" hidden><button data-v="page" class="${b ? '' : 'on'}">Вся страница</button><button data-v="block" class="${b ? 'on' : ''}">${p.blocks.indexOf(selB) + 1}. ${e(roleName(selB))}</button></div>` : ''}`;
  /* правка цвета или анимации блока — перерисовываем только его; у всей страницы — всё, но на том же месте прокрутки */
  const redraw = () => { const M = document.getElementById('eMain');
    if (b) { lookBlock(b); return; }
    const y = M ? M.scrollTop : 0; canvas(); if (M) M.scrollTop = y; if (A.sel) select(A.sel, true); };
  /* полоса шагов — как в univer.se: дискретные ячейки, выбранная в рамке */
  const strip = (id, items, cur) => `<div class="stp" id="${id}" role="radiogroup">${items.map(([v, c, n]) => `<button role="radio" aria-checked="${v === cur}" aria-label="${e(n)}" title="${e(n)}" data-v="${e(v)}" style="background:${c}"></button>`).join('')}</div>`;
  const draw = () => { let body = '';
    if (k === 'img') { const rows = (b ? [b] : p.blocks).map(x => ({b: x, sl: G.imageSlots(x, p), ic: iconSlots(x), t: G.tpl(x.tpl)})).filter(r => r.sl.length || r.ic.length);
      /* в окне «Дизайн»: у каждого места — заголовок (что это и к чему), под ним 1–2 строки выбора: своя картинка или подходящие из библиотеки; у иконок — подходящие иконки */
      const short = t => { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > 44 ? t.slice(0, 42) + '…' : t; };
      const libFor = (bb, o) => { const t0 = G.tpl(bb.tpl), type = t0 ? G.imgSlotType(t0) : 'фото', m = G.imgMatch(G.iconText(bb, o.key), G.imgCtx(p), {type, n: 7}), rest = G.images().filter(x => x.type === type && !m.includes(x)); return [...m, ...rest].slice(0, 7); };
      if (s.sh && s.sh.classList.contains('sty') && rows.length) body = rows.map(r => r.sl.map(o => `<p class="slt"><b>${o.n ? 'Картинка ' + o.n : 'Картинка'}</b><span>${e(short(o.text || o.alt || G.iconText(r.b, o.key)))}</span></p><div class="igr"><label class="up${o.data ? ' on' : ''}" title="Загрузить свою"><input type="file" accept="image/*" hidden data-upb="${e(r.b.id)}" data-key="${e(o.key)}">${o.data ? `<img src="${o.data}" alt="">` : sd('Upload', I.img) + 'Загрузить'}</label>${o.kind === 'img' ? libFor(r.b, o).map(x => `<button class="${!o.data && x.id === o.lib ? 'on' : ''}" data-libb="${e(r.b.id)}|${e(o.key)}|${e(x.id)}" title="${e(x.alt)}" aria-label="${e(x.alt)}"><img src="${G.imgUrl(x.id, o.ratio, 'S')}" alt="" loading="lazy"></button>`).join('') : ''}</div>`).join('')
          + r.ic.map(o => { const f = G.iconFor(r.b, o.key), sug = G.iconMatch(G.iconText(r.b, o.key), 15), list = [...(f ? [f.ic] : []), ...sug.filter(ic => !f || ic.id !== f.ic.id)].slice(0, 15);
            return `<p class="slt"><b>${o.n ? 'Иконка ' + o.n : 'Иконка'}</b><span>${e(short(o.title))}</span></p><div class="icr">${list.map(ic => `<button class="${f && ic.id === f.ic.id ? 'on' : ''}" data-icp="${e(r.b.id)}|${e(o.key)}|${e(ic.id)}" title="${e(ic.name)}" aria-label="${e(ic.name)}">${ic.svg}</button>`).join('')}<button class="more" data-icb="${e(r.b.id)}" data-ick="${e(o.key)}" title="Все иконки">Все</button></div>`; }).join('')).join('');
      else body = rows.length ? rows.map(r => `<p class="dvd"><span>${p.blocks.indexOf(r.b) + 1}. ${e(roleName(r.b))}</span><i>${e(r.t ? tplLabel(r.t).name : '')}</i></p><div class="list">${
          r.sl.map(o => `<label class="row pimg" title="${o.data ? 'Заменить картинку' : 'Загрузить картинку'}"><input type="file" accept="image/*" hidden data-upb="${e(r.b.id)}" data-key="${e(o.key)}"><span class="pimg-t">${o.data ? `<img src="${o.data}" alt="">` : `<i style="aspect-ratio:${o.ratio.replace(':', '/')}"></i>`}</span><span><b>${o.n ? 'Картинка ' + o.n : 'Картинка'} · ${e(o.ratio)}</b><small>${e(o.alt || '')}</small></span><em class="pimg-a">${o.data ? 'Заменить' : 'Загрузить'}</em></label>`).join('')
          + r.ic.map(o => { const f = G.iconFor(r.b, o.key); return `<button class="row pimg" data-icb="${e(r.b.id)}" data-ick="${e(o.key)}"><span class="pimg-t ic">${f ? f.ic.svg : sd('StarCircle', I.icons)}</span><span><b>${o.n ? 'Иконка ' + o.n : 'Иконка'}</b><small>${e((o.title || '').slice(0, 60))}${f && f.auto ? ' · подобрана' : ''}</small></span><em class="pimg-a">Сменить</em></button>`; }).join('')}</div>`).join('')
        : empty(b ? 'В шаблоне этого блока нет картинок и иконок' : 'На странице нет картинок и иконок', b ? 'Выберите шаблон с картинкой.' : ''); }
    if (k === 'anim') { const own = animOf((b ? b.look : p.look) && (b ? b.look : p.look).anim) || {}, res = animRes(b, p);
      const cur = g => b ? own[g] || 'auto' : own[g] && own[g] !== 'auto' ? own[g] : PAGE_ANIM[g];
      body = AG.map(([g, n, list]) => `<p class="lbl">${n}${b && cur(g) === 'auto' && !(s.sh && s.sh.classList.contains('sty')) ? ` · сейчас: ${e((list.find(x => x[0] === res[g]) || ['', ''])[1].toLowerCase())}` : ''}</p><div class="opts" data-ag="${g}">${list.filter(([v]) => b || v !== 'auto').map(([v, t]) => `<button class="${cur(g) === v ? 'on' : ''}" data-v="${v}">${t}</button>`).join('')}</div>`).join('')
        + `<p class="hint sty-x">${b ? 'Блок проиграет' : 'Блоки на экране проиграют'} анимацию при выборе и ещё раз после закрытия окна. Кнопки оживают при наведении.</p>
        <div class="es-a"><button class="pill sm" id="${b ? 'aOff' : 'aAll'}">Вернуть</button></div>`; }
    if (k === 'color') { const own = b ? b.look && b.look.bg : p.look && p.look.bg, l = own || lookOf(b, p).bg, hue = l ? l.hue : null, step = l ? l.step : null;
      /* в выпадающем окне — список: кружок цвета и название, выбранный с галочкой; тон — узкой полосой под списком */
      const ddm = s.sh && s.sh.classList.contains('dd');
      const sty = s.sh && s.sh.classList.contains('sty');
      body = sty ? `<p class="gx-sub">Цвет</p>${strip('cHue', PAL.hues.map(h => [h, PAL.c[h][8], PAL_LBL[h]]), hue)}<p class="gx-sub">Тон</p>${strip('cStep', TONE.map(st => [st, PAL.c[hue || 'gray'][PAL.steps.indexOf(st)], 'тон ' + st]), step)}`
        : ddm ? `<p class="lbl">Тон</p>${strip('cStep', TONE.map(st => [st, PAL.c[hue || 'gray'][PAL.steps.indexOf(st)], 'тон ' + st]), step)}<p class="lbl">Цвет</p><div class="ddl" id="cHue" role="radiogroup">${PAL.hues.map(h => `<button class="ddi${h === hue ? ' on' : ''}" role="radio" aria-checked="${h === hue}" data-v="${h}"><i class="sw" style="background:${PAL.c[h][8]}"></i><span>${PAL_LBL[h]}</span>${h === hue ? I.check : ''}</button>`).join('')}</div>`
        : `<p class="lbl">Цвет${hue ? ' · ' + PAL_LBL[hue] : ''}</p>${strip('cHue', PAL.hues.map(h => [h, PAL.c[h][8], PAL_LBL[h]]), hue)}`;
      body += `
        ${ddm || sty ? '' : `<p class="lbl">Тон</p>${strip('cStep', TONE.map(st => [st, PAL.c[hue || 'gray'][PAL.steps.indexOf(st)], 'тон ' + st]), step)}`}
        ${b ? '' : `<p class="lbl">Чередование</p><div class="opts" id="cRh">${RHY.map(([v, t]) => `<button class="${((p.look && p.look.rhythm) || 'none') === v ? 'on' : ''}" data-v="${v}">${t}</button>`).join('')}</div>`}
        <p class="hint sty-x">${b ? `На тёмном тоне текст становится светлым, на светлом — тёмным.${!own && l ? ' Сейчас — как у страницы.' : ''}` : 'Цвет страницы — основа чередования. Блоки со своим цветом его не меняют.'}</p>
        <div class="es-a">${b ? `<button class="pill sm" id="cOff" ${own ? '' : 'disabled'}>Вернуть</button>` : '<button class="pill sm" id="cAll">Вернуть</button>'}</div>`; }
    s.set((host ? '<div>' : head()) + body + '</div>');
    if (!host) { const ea = s.$('.sh-b .es-a'), hh = s.$('.sh-h'); if (ea && hh) { ea.classList.add('top'); hh.insertBefore(ea, hh.querySelector('[data-close]')); } styHead(s); }
    s.$$('#pScope button').forEach(x => x.onclick = () => { b = x.dataset.v === 'block' ? selB : null; draw(); });
    s.$$('[data-icb]').forEach(x => x.onclick = () => { const bb = p.blocks.find(y => y.id === x.dataset.icb); pickIcon(bb, x.dataset.ick, () => draw()); });
    s.$$('[data-libb]').forEach(x => x.onclick = () => { const [bid, key, id] = x.dataset.libb.split('|'), bb = p.blocks.find(y => y.id === bid); bb.images = bb.images || {}; bb.images[key] = {lib: id}; save(); redrawBlock(bb); draw(); });
    s.$$('[data-icp]').forEach(x => x.onclick = () => { const [bid, key, id] = x.dataset.icp.split('|'), bb = p.blocks.find(y => y.id === bid); bb.images = bb.images || {}; bb.images[key] = {...(bb.images[key] || {}), icon: id}; save(); redrawBlock(bb); draw(); });
    s.$$('[data-upb]').forEach(x => x.onchange = async () => { const f = x.files[0]; if (!f) return; if (f.size > 25e6) return toast('Картинка больше 25 МБ — выберите поменьше.');
      const bb = p.blocks.find(y => y.id === x.dataset.upb), o = G.imageSlots(bb, p).find(y => y.key === x.dataset.key); if (!o) return;
      try { const r = await webImage(f, o.ratio, o.size, o.kind); bb.images = bb.images || {}; bb.images[o.key] = {...(bb.images[o.key] || {}), data: r.data}; save(); redrawBlock(bb); draw();
        toast(`Картинка ${r.w}×${r.h}${r.cropped ? ' — обрезана под ' + o.ratio : ''}`); } catch (err) { toast('Не удалось открыть картинку: ' + err.message); } });
    const tgt = () => b || p, setLook = (key, v) => { const o = tgt(); o.look = {...(o.look || {}), [key]: v}; save(); redraw(); draw(); };
    s.$$('[data-ag] button').forEach(x => x.onclick = () => { const g = x.parentElement.dataset.ag, cur = animOf(tgt().look && tgt().look.anim) || {}; setLook('anim', {...cur, [g]: x.dataset.v, trig: 'scroll'}); animed = true; replayAnim(b); });
    const aO = s.$('#aOff'); if (aO) aO.onclick = () => { setLook('anim', null); animed = true; replayAnim(b); };
    const aA = s.$('#aAll'); if (aA) aA.onclick = () => { p.blocks.forEach(x => { if (x.look) x.look.anim = null; }); setLook('anim', null); toast('Анимации сброшены у всех блоков'); };
    s.$$('#cHue button').forEach(x => x.onclick = () => { const cur = (tgt().look && tgt().look.bg) || lookOf(b, p).bg; setLook('bg', {hue: x.dataset.v, step: cur ? cur.step : '150'}); });
    s.$$('#cStep button').forEach(x => x.onclick = () => { const cur = (tgt().look && tgt().look.bg) || lookOf(b, p).bg; setLook('bg', {hue: cur ? cur.hue : 'gray', step: x.dataset.v}); });
    s.$$('#cRh button').forEach(x => x.onclick = () => setLook('rhythm', x.dataset.v));
    const cO = s.$('#cOff'); if (cO) cO.onclick = () => setLook('bg', null);
    const cA = s.$('#cAll'); if (cA) cA.onclick = () => { p.blocks.forEach(x => { if (x.look) x.look.bg = null; }); p.look = {...(p.look || {}), rhythm: 'none'}; setLook('bg', null); toast('Цвет и ритм сброшены у всех блоков'); };
  };
  draw(); };


/* ===== Текст: док по месту курсора; тип строки, кнопка, картинка, разделить. Разметка та же — G.lineKind ===== */
/* тип строки — меню над доком; та же разметка, что и раньше */
/* кнопка: текст строки + адрес; в разметке — «[кнопка] Текст | адрес» */
/* добавить: роль блока или компонент — таблица, аккордеон. Разметка: таблица — строки «a | b», аккордеон — блок роли «Вопросы» */


/* ===== тулбар абзаца: всё, кроме ссылки, действует на абзац целиком. Разметка — та же ===== */

/* метаданные «@»: чипы складываются в одну строку «@ 12 ноября · 15:00 · Онлайн» — разметка прежняя */


/* картинки и иконки шаблона — в тексте под блоком: видно, что шаблон их ждёт, загрузка — прямо отсюда */

/* замечание к блоку — коротко и с действием */
/* как в выгрузке: ошибки и правила Нави — красные, лимиты текста — оранжевые */

/* бар на блоке (Шаблоны): ↑ ↓ ＋ ⋯; тип и замечание — в плашке блока слева */
const blkBar = () => { const p = A.page, b = p.blocks.find(x => x.id === A.sel); island(); $app.querySelectorAll('.nvb').forEach(x => x.remove()); barFor = ''; gearAt(); if (b || !b) return;
  const el = $app.querySelector(`.cb[data-id="${b.id}"]`); if (!el) return; const i = p.blocks.indexOf(b);
  const bar = document.createElement('div'); bar.className = 'nvb'; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', `Блок ${i + 1}`);
  bar.innerHTML = [['up', sd('ArrowUp', I.up), 'Выше', !i], ['down', sd('ArrowDown', I.down), 'Ниже', i >= p.blocks.length - 1], ['del', sd('Trash', I.trash), 'Удалить блок']]
    .map(([k, ic, n, dis]) => `<button data-a="${k}" aria-label="${n}" title="${n}" ${dis ? 'disabled' : ''}>${ic}</button>`).join('');
  el.appendChild(bar);
  const tag = el.querySelector('.bn'); if (tag) { const cs = getComputedStyle(tag); bar.style.top = cs.top; bar.style.transform = cs.transform === 'none' ? '' : cs.transform; }
  if (tag) tag.classList.add('nv-tag', 'nv-name');
  bar.onclick = ev => { const a = ev.target.closest('[data-a]'); if (!a) return; ev.stopPropagation(); const k = a.dataset.a;
    if (k === 'del') return delBlock(b);
    const M = document.getElementById('eMain'), y0 = el.getBoundingClientRect().top, j = i + (k === 'up' ? -1 : 1);
    p.blocks.splice(i, 1); p.blocks.splice(j, 0, b); save(); canvas();
    const el1 = $app.querySelector(`.cb[data-id="${b.id}"]`); if (M && el1) M.scrollTop += el1.getBoundingClientRect().top - y0;
    A.sel = b.id; document.body.classList.add('picking'); $app.querySelectorAll('.cb').forEach(x => x.classList.toggle('sel', x.dataset.id === b.id)); blkBar(); }; };
/* ИИ: список улучшений блока — системные и свои промты; у каждого — что он сделает */
/* ИИ — одно окно из переключателя. Мало действий: пересобрать страницу, свой запрос, уложить в шаблоны, свои промты.
   Если блок выделен — сверху выбор: вся страница или этот блок. Данные для запроса спрашиваются при запуске */
/* запуск одного действия ИИ: свой запрос и промты по разметке — для любого блока; поля шаблона — только fit и write */
const aiRun = async (b, id) => { const p = A.page, P = G.prompt(id);
  if (b && (id === 'fit' || id === 'write' || P.input === 'fields')) return runPrompt(b, id);
  let vals = {}; if (P && P.ask && P.ask.length) { vals = await askVals(P); if (!vals) return; }
  if (id === 'rewrite' || P.input === 'markup') {
    const r = await G.runMarkup(p, id, b ? [b.id] : null, vals);
    p.blocks.forEach(x => { if (x.valuesBy === 'rewrite') { repick(x); x.valuesBy = null; } }); save(); editor();
    return toast(r.n ? `«${P.name}»: изменено ${G.num(r.n, 'блок', 'блока', 'блоков')}${r.kept ? ` · ${G.num(r.kept, 'кнопку или строку таблицы', 'кнопки или строки таблицы', 'кнопок или строк таблицы')} Гриди вернул как было` : ''}` : `«${P.name}»: модель ничего не изменила`); }
  const n = await G.runAdapt(p, id, null, vals); G.autoPick(p); save(); editor();
  toast(n ? `«${P.name}»: обновлено ${G.num(n, 'блок', 'блока', 'блоков')}` : `«${P.name}»: модель ничего не изменила`); };
/* роль блока в режиме текста: что это за часть страницы — от неё зависят подходящие шаблоны */
/* роли для выбора: сначала роли сценария, потом общие роли того же вида страницы */
/* роль — что это за часть страницы. Сначала роли сценария, остальные общие — свёрнуты в «Другие» */
/* каталог шаблонов: категории по типу, сначала подходящие, у каждого — почему не подходит */
/* выбрали макет руками — текст подгоняется под его поля и лимиты (модель; без модели — раскладывает код). Даты, числа, ссылки модель не трогает */
let fitT = null;
const fitToTpl = (b, now) => { clearTimeout(fitT); fitT = setTimeout(async () => { const p = A.page, t = G.tpl(b.tpl), st = G.llmSettings(); if (!t || !(st.mode === 'api' && st.key)) return;
  const v = G.values(b, p), lost = G.leftovers(b, G.tplFor(b, t), v || {}), over = (G.overflow ? G.overflow(b, p) : []).length; if (!lost.length && !over) return;
  try { const n = await G.runAdapt(p, 'fit', [b.id]); if (n) { b.tpl = t.id; b.tplLock = true; b.values = null; save(); redrawBlock(b); toast('Текст подогнан под макет'); } } catch (err) { if (err.message !== 'cancel') toast('Не получилось подогнать текст: ' + err.message); } }, 700); };
const catalog = () => {
  const p = A.page, b = p.blocks.find(x => x.id === A.sel); if (!b) return;
  const i = p.blocks.indexOf(b); let ranked = [], types = [];
  const rerank = () => { ranked = G.rank(b, p); const lv = ranked.filter(r => G.isLive(r.t)); if (lv.length) ranked = lv; types = []; ranked.forEach(r => { const t = tplLabel(r.t).type; if (!types.includes(t)) types.push(t); }); };
  rerank();
  /* подходящих нет — открыть категорию текущего шаблона, а не пустой экран */
  const tab0 = () => ranked.some(r => (r.tier || 0) <= 1) ? 'fit' : 'all';
  let tab = tab0();
  /* карточка: превью, название и одна метка; параметры шаблона и что поменять — во всплывающей подсказке */
  const card = r => { const l = tplLabel(r.t), w = why(r), tier = r.tier || 0, bad = tier >= 2, live = G.isLive(r.t);
    const tag = G.TIERS[tier], tip = [l.name, l.sub, tier ? G.TIERS[tier] + (w ? ': ' + w : '') : ''].filter(Boolean).join(' · ');
    return `<button class="tc ${r.t.id === b.tpl ? 'on' : ''} ${bad ? 'dim' : ''}" data-t="${e(r.t.id)}" title="${e(tip)}"><div class="tc-pv">${cat && cat.sh.classList.contains('sty') ? tplSketch(r.t) : blockHTML(b, p, r.t, true)}${r.t.id === b.tpl ? `<i class="tc-ok">${I.check}</i>` : ''}</div>
      <span class="tc-n">${e(l.name)}${l.sub ? `<small class="tc-s">${e(l.sub)}</small>` : ''}</span></button>`; };
  const list = () => tab === 'fit' ? ranked.filter(r => (r.tier || 0) <= 1) : ranked;
  const draw = () => { const L = list();
    cat.set(`<div class="sh-h"><div><h2>Макет</h2><p class="sub">${e(roleName(b))}</p></div>${b.tplLock ? '<button class="pill sm" id="catReset">Вернуть</button>' : ''}<button class="ib round ok" data-close aria-label="Готово">${I.check}</button></div>
      <div class="sh-b">${L.length ? `<div class="tgrid">${L.map(card).join('')}</div>` : !ranked.length ? empty('Шаблонов для этой роли нет', 'Попробуйте другую роль блока или добавьте шаблон в библиотеке.', [['role', 'Сменить роль', true]]) : empty('Подходящих шаблонов нет', 'Поменяйте текст блока или попробуйте другую роль. В категориях выше — все шаблоны и что в них придётся поменять.', [['text', 'Изменить текст', true], ['role', 'Сменить роль']])}</div>`);
    styHead(cat, !!b.tplLock); const cr = cat.$('#catReset'); if (cr && !cr.disabled) cr.onclick = () => { b.tplLock = false; repick(b); save(); canvas(); select(b.id); draw(); toast('Макет — как подобрала Гриди'); };
    requestAnimationFrame(() => { if (!cat) return; cat.$$('.tc-pv').forEach(x => x.style.setProperty('--k', x.clientWidth / 560)); }); };
  if (cat) cat.close(true);
  const was = {tpl: b.tpl, lock: b.tplLock}; let ok = false;
  cat = sheet('', {cls: 'full cat', onClose: () => { cat = null;
    /* ✓ — макет принят: текст подгоняется под него. Закрыли мимо — остаётся прежний */
    if (ok) { if (b.tpl !== was.tpl) fitToTpl(b, true); } else if (b.tpl !== was.tpl) { b.tpl = was.tpl; b.tplLock = was.lock; b.values = null; save(); redrawBlock(b); } }});
  draw(); if (cat.sh.classList.contains('sty')) ok = true; /* в «Дизайне» выбранный макет принимается сразу */
  cat.root.addEventListener('click', ev => { if (ev.target.closest('[data-close],[data-sty]')) ok = true; }, true); /* ✓ раньше, чем шторка закроется */
  cat.root.addEventListener('click', ev => {
    const tb = ev.target.closest('[data-tab]'), tp = ev.target.closest('[data-t]'), es = ev.target.closest('[data-es]');
    if (es) { const k = es.dataset.es; cat.close(); if (k === 'text') textSheet(b); return; }
    if (tb) { tab = tb.dataset.tab; draw(); cat.$('.sh-b').scrollTop = 0; }
    if (tp) { b.tpl = tp.dataset.t; b.tplLock = true; b.values = null; save(); redrawBlock(b); if (!cat.$('#catReset')) { const ok = cat.$('.sh-h [data-close]'); if (ok) { ok.insertAdjacentHTML('beforebegin', '<button class="pill sm" id="catReset">Вернуть</button>'); cat.$('#catReset').onclick = () => { b.tplLock = false; repick(b); save(); redrawBlock(b); cat.$('#catReset').remove(); cat.$$('.tc').forEach(x => x.classList.toggle('on', x.dataset.t === b.tpl)); toast('Шаблон подобран автоматически'); }; } }
      styHead(cat); cat.$$('.tc').forEach(x => { x.classList.toggle('on', x === tp); const o = x.querySelector('.tc-ok'); if (o) o.remove(); });
      tp.querySelector('.tc-pv').insertAdjacentHTML('beforeend', `<i class="tc-ok">${I.check}</i>`); }
  });
};
/* картинки блока: своя или ТЗ для Krea */
/* иконки шаблона: у каждого пункта (или у блока) — своя, Гриди подбирает по словам, редактор может сменить */
const iconSlots = b => { const t = G.tpl(b.tpl); if (!t || !t.media || t.media.kind !== 'icon') return [];
  const s0 = G.src(b); return t.media.per && t.items ? s0.items.map((it, k) => ({key: 'i' + k, n: k + 1, title: it.title || it.text || ''})) : [{key: 'main', n: 0, title: s0.title || ''}]; };
const iconSheet = b => {
  const slots = iconSlots(b);
  const row = o => { const f = G.iconFor(b, o.key); return `<button class="row ic-row" data-ic="${e(o.key)}"><span class="ic-pv">${f ? f.ic.svg : ''}</span><span><b>${o.n ? 'Пункт ' + o.n : 'Иконка блока'}</b><small>${e(o.title.slice(0, 60))}${f && f.auto ? ' · подобрана' : f ? ' · выбрана' : ' · нет'}</small></span></button>`; };
  const s = sheet(`<div class="sh-h"><h2>Иконки</h2><button class="ib round ok" data-close aria-label="Готово">${I.check}</button></div><div class="sh-b"><div class="list">${slots.map(row).join('')}</div></div>`);
  s.$$('[data-ic]').forEach(x => x.onclick = () => pickIcon(b, x.dataset.ic, () => { s.close(true); iconSheet(b); }));
};
const pickIcon = (b, key, done) => {
  const all = G.icons(), sug = G.iconMatch(G.iconText(b, key), 12);
  const grid = list => list.map(ic => `<button class="ic-cell" data-pick="${e(ic.id)}" title="${e(ic.name)}">${ic.svg}</button>`).join('');
  const s = sheet(`<div class="sh-h"><h2>Иконка</h2><button class="ib round ok" data-close aria-label="Готово">${I.check}</button></div>
    <div class="sh-b"><input class="in" id="icQ" placeholder="Найти иконку" autocomplete="off">${sug.length ? `<p class="lbl">Подходят по словам</p><div class="ic-grid">${grid(sug)}</div>` : ''}<p class="lbl" id="icL">Все · ${all.length}</p><div class="ic-grid" id="icAll">${grid(all.slice(0, 120))}</div></div>`, {cls: 'tall'});
  const bind = () => s.$$('[data-pick]').forEach(x => x.onclick = () => { b.images = b.images || {}; b.images[key] = {...(b.images[key] || {}), icon: x.dataset.pick}; save(); redrawBlock(b); s.close(true); done && done(); });
  s.$('#icQ').oninput = () => { const q = s.$('#icQ').value.trim().toLowerCase(); const f = q ? all.filter(ic => (ic.name + ' ' + (ic.tags || '')).toLowerCase().includes(q)) : all; s.$('#icL').textContent = `${q ? 'Найдено' : 'Все'} · ${f.length}`; s.$('#icAll').innerHTML = grid(f.slice(0, 120)); bind(); };
  bind();
};
const imageSheet = b => {
  const p = A.page, slots = G.imageSlots(b, p), t0 = G.tpl(b.tpl), kApi = G.kreaSettings().mode === 'api', ka = o => G.parseKrea(o.krea && o.krea.url);
  if (!slots.length && iconSlots(b).length) return iconSheet(b);
  /* картинки по теме слота: сначала подходящие по словам, затем остальные того же типа; занятые другими блоками — в конце */
  const busy = new Set(p.blocks.filter(x => x !== b).flatMap(x => Object.values(x.images || {}).map(v => v && v.lib).filter(Boolean)));
  const libFor = o => { const type = t0 ? G.imgSlotType(t0) : 'фото', m = G.imgMatch(G.iconText(b, o.key), G.imgCtx(p), {type, n: 12}), rest = G.images().filter(x => x.type === type && !m.includes(x)); return [...m, ...rest].sort((a, c) => busy.has(a.id) - busy.has(c.id)).slice(0, 12); };
  if (!slots.length) { const s0 = sheet(`<div class="sh-h"><h2>Картинки</h2><button class="ib round ok" data-close aria-label="Готово">${I.check}</button></div><div class="sh-b">${empty('В этом шаблоне нет картинок', 'Выберите шаблон с картинкой — она появится здесь.', [['tpl', 'Шаблоны', true]])}</div>`); s0.$('[data-es]').onclick = () => { s0.close(true); catalog(); }; return; }
  const s = sheet(`<div class="sh-h"><h2>Картинки</h2><button class="ib round ok" data-close aria-label="Готово">${I.check}</button></div>
    <div class="sh-b"><div class="imgs">${slots.map(o => `<div class="im"><div class="im-pv" style="aspect-ratio:${o.ratio.replace(':', '/')}">${o.data ? `<img src="${o.data}" alt="">` : `<span class="mono">${e(o.ratio)}${o.size ? ' · ' + e(o.size) : ''}</span>`}</div>
      <div class="im-b">${slots.length > 1 ? `<b>${o.n ? 'Элемент ' + o.n : 'Основная'}</b>` : ''}
      <div class="chips"><label class="chip">Загрузить<input type="file" accept="image/*" data-up="${e(o.key)}" hidden></label></div>
      ${o.kind === 'img' ? `<div class="im-lib">${libFor(o).map(x => `<button class="im-th${x.id === o.lib ? ' on' : ''}" data-lib="${e(o.key)}|${e(x.id)}" title="${e(x.alt)}" aria-label="${e(x.alt)}"><img src="${G.imgUrl(x.id, o.ratio, 'S')}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}</div></div>`).join('')}</div></div>`);
  const setLib = (key, id) => { b.images = b.images || {}; b.images[key] = {lib: id}; save(); redrawBlock(b); s.close(true); imageSheet(b); };
  s.$$('[data-lib]').forEach(x => x.onclick = () => { const [k, id] = x.dataset.lib.split('|'); setLib(k, id); });
  s.$$('[data-next]').forEach(x => x.onclick = () => { const o = slots.find(y => y.key === x.dataset.next), L = libFor(o); if (!L.length) return toast('Других картинок по теме нет — загрузите свою.'); const i = L.findIndex(y => y.id === o.lib); setLib(o.key, L[(i + 1) % L.length].id); });
  s.$$('[data-up]').forEach(x => x.onchange = async () => { const f = x.files[0]; if (!f) return; if (f.size > 25e6) return toast('Картинка больше 25 МБ — выберите поменьше.');
    const o = slots.find(y => y.key === x.dataset.up);
    try { const r = await webImage(f, o.ratio, o.size, o.kind); b.images = b.images || {}; b.images[x.dataset.up] = {...(b.images[x.dataset.up] || {}), data: r.data};
      save(); redrawBlock(b); s.close(true); imageSheet(b); toast(`Картинка ${r.w}×${r.h}, ${r.type}, ${Math.round(r.bytes / 1024)} КБ${r.cropped ? ' — обрезана под ' + o.ratio : ''}`); }
    catch (err) { toast('Не удалось открыть картинку: ' + err.message); } });
  /* свой ключ Krea: app запускается из Гриди, картинка обрезается под слот и встаёт в блок */
  s.$$('[data-gen]').forEach(x => x.onclick = async () => { const o = slots.find(y => y.key === x.dataset.gen); if (x.disabled) return; x.disabled = true;
    const lab = x.innerHTML, st = (t) => { x.innerHTML = `${I.ai} ${t}`; };
    try { st('Запускаю…');
      const url = await G.kreaRun(ka(o), o.text || o.alt || '', {onStatus: (status, pos, sec) => st(status === 'completed' ? 'Готово' : pos ? `В очереди: ${pos}` : `Генерирую · ${sec} с`)});
      st('Забираю…'); const f = await G.kreaFile(url), r = await webImage(f, o.ratio, o.size, o.kind);
      b.images = b.images || {}; b.images[o.key] = {...(b.images[o.key] || {}), data: r.data, krea: url}; save(); redrawBlock(b); s.close(true); imageSheet(b); toast(`Картинка из Krea: ${r.w}×${r.h}${r.cropped ? ', обрезана под ' + o.ratio : ''}`);
    } catch (err) { x.disabled = false; x.innerHTML = lab; toast(err.message); if (err.url) window.open(err.url, '_blank', 'noopener'); } });
  s.$$('[data-krea]').forEach(x => x.onclick = async () => { const o = slots.find(y => y.key === x.dataset.krea); await G.copy(o.text || o.alt || ''); toast('Текст для Krea скопирован'); });
  s.$$('[data-rm]').forEach(x => x.onclick = () => { b.images = b.images || {}; b.images[x.dataset.rm] = {off: 1}; save(); redrawBlock(b); s.close(true); imageSheet(b); });
};

/* картинка под веб: обрезка по центру под соотношение слота, ширина по размеру слота (S/M/L, аватар), webp; браузер без webp — jpeg */
const WIDTH = {S: 640, M: 1200, L: 1920, photo: 480};
const webImage = (file, ratio = '16:9', size = '', kind = '') => new Promise((res, rej) => {
  const url = URL.createObjectURL(file), im = new Image();
  im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('формат не поддерживается')); };
  im.onload = () => { URL.revokeObjectURL(url);
    const [rw, rh] = String(ratio).split(':').map(Number), k = rw && rh ? rw / rh : im.width / im.height;
    let sw = im.width, sh = im.height, sx = 0, sy = 0;
    if (sw / sh > k) { sw = Math.round(sh * k); sx = Math.round((im.width - sw) / 2); } else { sh = Math.round(sw / k); sy = Math.round((im.height - sh) / 2); }
    const w = Math.min(sw, WIDTH[size] || (kind === 'photo' ? WIDTH.photo : 1600)), h = Math.round(w / k);
    const c = document.createElement('canvas'); c.width = w; c.height = h; const cx = c.getContext('2d'); cx.imageSmoothingQuality = 'high'; cx.drawImage(im, sx, sy, sw, sh, 0, 0, w, h);
    let data = c.toDataURL('image/webp', 0.82), type = 'webp'; if (!/^data:image\/webp/.test(data)) { data = c.toDataURL('image/jpeg', 0.85); type = 'jpeg'; }
    res({data, w, h, type, bytes: Math.round((data.length - data.indexOf(',') - 1) * 3 / 4), cropped: sw !== im.width || sh !== im.height}); };
  im.src = url; });

/* правка текста блока со страницы: тот же редактор строк — правка разметки */
/* текст блока — мини-редактор: строки с видом «Заголовок / Текст / Пункт / Кнопка», без таблиц, картинок и деления блока */
/* исходник блока — как его собрала Гриди (текст запомнен при сборке). «Вернуть» возвращает к нему */
const blockOrig = b => { const bt = A.page && A.page.intake && A.page.intake.built; return bt && bt[b.id] !== undefined ? bt[b.id] : ''; };
const resetBlock = b => { const o = blockOrig(b); if (o) b.text = o; delete b.look; delete b.images; b.tplLock = false; b.values = null; repick(b); save(); canvas(); select(b.id, true); toast('Блок — как собрала Гриди'); };
const RTK = [['h2', 'Заголовок'], ['p', 'Текст'], ['li', 'Пункт'], ['btn', 'Кнопка']];
const TAI = [['better', 'Улучшить', 'сделай текст понятнее и убедительнее для гостя'], ['short', 'Короче', 'сократи примерно вдвое, оставь главное'], ['simple', 'Проще', 'перепиши проще, короткими фразами']];
const textSheet = (b, host) => { const src = lines(b.text), keep = src.filter(l => l.k === 'img').map(l => md(l.k, l.t));
  const L0 = src.filter(l => l.k !== 'img' && (l.t || l.k !== 'p')), kk = k => k === 'h1' || KIND[k] || k === 'h4' ? k : 'p';
  const ln = (k, t) => `<div data-k="${kk(k)}">${t ? e(t) : '<br>'}</div>`;
  let ed = null;
  const out = () => tidy([...[...ed.children].map(d => md(d.dataset.k || 'p', d.textContent.replace(/\s+/g, ' ').trim())), ...keep]);
  const orig = blockOrig(b); let back = false;
  const html = `<div class="sh-h"><div><h2>Текст</h2></div>${orig && orig !== b.text ? '<button class="pill sm" id="tBack">Вернуть</button>' : ''}<button class="pill sm pri" data-close>Готово</button></div>
    <div class="sh-b"><div class="tai" role="toolbar" aria-label="ИИ">${I.ai}${TAI.map(([k, n]) => `<button class="chip sm" data-ai="${k}">${n}</button>`).join('')}<form class="tai-f" id="tAsk"><input class="in" id="tQ" placeholder="Попросить своё: «добавь, что вход по паспорту»" autocomplete="off"><button class="ib round" aria-label="Отправить">${I.check}</button></form></div>
      <div class="rte" contenteditable="true" spellcheck="true">${(L0.length ? L0 : [{k: 'p', t: ''}]).map(l => ln(l.k, l.t)).join('')}</div>
      <p class="hint">Выделите текст — появится меню: вид строки и ИИ для выделенного. Кнопка — «Текст | ссылка».</p></div>
    <div class="rte-pop" id="tPop" role="toolbar" aria-label="Выделенный текст" hidden>${RTK.map(([k, n]) => `<button data-rk="${k}">${n}</button>`).join('')}<i></i>${TAI.map(([k, n]) => `<button data-ai="${k}" class="ai">${n}</button>`).join('')}</div>`;
  /* применить текст: поменяли — макет подбирается заново (макет всегда из текста); пусто — блок уходит только при закрытии окна */
  const commit = fin => { const t = back ? orig : out(); if (t === b.text) return false; if (!t.trim()) { if (fin) delBlock(b); return false; } b.text = t; b.values = null; b.tplLock = false; repick(b); save(); return true; };
  if (window.__tMark) document.removeEventListener('selectionchange', window.__tMark); { const pp = document.getElementById('tPop'); if (pp) pp.remove(); }
  const s = host ? (host.innerHTML = html, {root: host, $: q => host.querySelector(q), $$: q => [...host.querySelectorAll(q)], close() {}})
    : sheet(html, {cls: 'tall text nodk tbig', onClose: () => { document.removeEventListener('selectionchange', mark); { const pp = document.getElementById('tPop'); if (pp) pp.remove(); }
      const t = back ? orig : out(); if (t !== b.text && !t.trim()) return delBlock(b); commit(); canvas(); select(b.id); }});
  ed = s.$('.rte'); { const tb = s.$('#tBack'); if (tb) tb.onclick = () => { back = true; if (host) { if (commit()) { canvas(); gxCanvasBind(); gxPanel(); } } else s.close(); toast('Текст блока — как собрала Гриди'); }; }
  /* в панели: текст применяется, когда уходишь из поля */
  if (host) ed.addEventListener('focusout', ev => { if (ev.relatedTarget && (ed.contains(ev.relatedTarget) || ev.relatedTarget.closest('#tPop'))) return; setTimeout(() => { if (document.activeElement && ed.contains(document.activeElement)) return; if (commit()) { canvas(); gxCanvasBind(); } }, 0); });
  const cur = () => { const n = getSelection().anchorNode; const el = n && (n.nodeType === 1 ? n : n.parentElement); const d = el && el.closest && el.closest('.rte > div'); return d && ed.contains(d) ? d : null; };
  /* строки — только прямые div: голый текст и вложенные блоки после вставки или Enter выравниваем */
  const norm = () => { [...ed.childNodes].forEach(n => { if (n.nodeType === 3 && n.textContent.trim()) { const d = document.createElement('div'); d.dataset.k = 'p'; n.replaceWith(d); d.appendChild(n); } else if (n.nodeType === 1 && n.tagName !== 'DIV') { const d = document.createElement('div'); d.dataset.k = 'p'; d.textContent = n.textContent; n.replaceWith(d); } });
    [...ed.children].forEach(d => { if (!d.dataset.k) d.dataset.k = 'p'; if (d.children.length && [...d.children].some(c => c.tagName === 'DIV')) d.textContent = d.textContent; }); if (!ed.children.length) ed.innerHTML = ln('p', ''); };
  /* строки под выделением; без выделения — курсорная */
  const selLines = () => { const g = getSelection(); if (!g.rangeCount) return []; const r = g.getRangeAt(0); if (!ed.contains(r.commonAncestorContainer)) return []; return [...ed.children].filter(d => r.intersectsNode(d)); };
  /* меню выделения — в body: внутри окна с анимацией fixed считается от окна, а не от экрана */
  const pop = s.$('#tPop'); document.body.appendChild(pop);
  const mark = () => { const g = getSelection(), on = g.rangeCount && !g.isCollapsed && ed.contains(g.getRangeAt(0).commonAncestorContainer);
    if (!on) { if (!pop.contains(document.activeElement)) pop.hidden = true; return; }
    const L = selLines(), k = L.length && L.every(d => d.dataset.k === L[0].dataset.k) ? L[0].dataset.k : '';
    pop.querySelectorAll('[data-rk]').forEach(x => x.classList.toggle('on', x.dataset.rk === k || (x.dataset.rk === 'h2' && /^h/.test(k))));
    const rr = g.getRangeAt(0).getBoundingClientRect(); pop.hidden = false; const w = pop.offsetWidth;
    pop.style.left = Math.max(8, Math.min(rr.left + rr.width / 2 - w / 2, innerWidth - w - 8)) + 'px'; pop.style.top = Math.max(8, rr.top - pop.offsetHeight - 8) + 'px'; };
  pop.addEventListener('pointerdown', ev => ev.preventDefault());
  pop.querySelectorAll('[data-rk]').forEach(x => x.onclick = () => { const L = selLines(); (L.length ? L : [cur() || ed.lastElementChild]).forEach(d => { if (d) d.dataset.k = x.dataset.rk; }); mark(); });
  /* ИИ: выделение — переписать только эти строки; без выделения — весь блок. Цифры, даты, ссылки и кнопки не трогаем */
  const aiRun = async (how, L) => { const all = !L || !L.length, src = (all ? [...ed.children] : L).filter(d => d.dataset.k !== 'btn' && d.textContent.trim());
    if (!src.length) return toast('Нечего переписывать');
    const prompt = `Ты редактор текста страницы мероприятия. Задача: ${how}.
Правила: сохрани все числа, даты, время, цены, ссылки, имена и названия; не добавляй фактов, которых нет; пиши просто, для гостя; без восклицаний и канцелярита. Количество строк можно менять, если так лучше.
Верни только JSON: {"lines": ["строка", "..."]}

СТРОКИ:
${src.map(d => d.textContent.trim()).join('\n')}`;
    try { const j = await G.ask('Текст блока', prompt); const out = (j && Array.isArray(j.lines) ? j.lines : []).map(x => String(x).trim()).filter(Boolean); if (!out.length) return toast('Модель ничего не вернула');
      const k0 = src[0].dataset.k, kinds = src.map(d => d.dataset.k), at = src[0];
      out.forEach((t, i) => { const d = document.createElement('div'); d.dataset.k = out.length === src.length ? kinds[i] : (i === 0 ? k0 : k0 === 'h2' ? 'p' : k0); d.textContent = t; at.before(d); });
      src.forEach(d => d.remove()); pop.hidden = true; if (host && commit()) { canvas(); gxCanvasBind(); } toast(all ? 'Текст блока переписан' : 'Выделенное переписано'); }
    catch (err) { if (err.message !== 'cancel') toast(err.message); } };
  [...s.$$('[data-ai]'), ...pop.querySelectorAll('[data-ai]')].forEach(x => x.onclick = () => { const how = TAI.find(([k]) => k === x.dataset.ai)[2]; aiRun(how, x.closest('#tPop') ? selLines() : null); });
  s.$('#tAsk').onsubmit = ev => { ev.preventDefault(); const q = s.$('#tQ').value.trim(); if (!q) return; aiRun(q, null); s.$('#tQ').value = ''; };
  ed.addEventListener('keydown', ev => { if (ev.key !== 'Enter' || ev.shiftKey) return; const d = cur(), k = d && d.dataset.k;
    if (k === 'li' && !d.textContent.trim()) { ev.preventDefault(); d.dataset.k = 'p'; mark(); return; }
    setTimeout(() => { norm(); const n = cur(); if (n && n !== d && k && k !== 'li') n.dataset.k = 'p'; mark(); }, 0); });
  ed.addEventListener('paste', ev => { ev.preventDefault(); const t = (ev.clipboardData || window.clipboardData).getData('text/plain'); document.execCommand('insertText', false, t); setTimeout(norm, 0); });
  ed.addEventListener('input', () => setTimeout(norm, 0));
  document.addEventListener('selectionchange', mark); window.__tMark = mark;
  if (!host) setTimeout(() => { ed.focus(); const r = document.createRange(); r.selectNodeContents(ed.lastElementChild); r.collapse(false); const g = getSelection(); g.removeAllRanges(); g.addRange(r); mark(); }, 120); };

/* 3. «Поделиться»: шкала готовности, на чём гость застрянет и в чём сомневается, три способа передать. Технических ошибок автор не видит: шаблоны и лимиты — забота сборки */
/* проверка — отдельный экран, общий для этапа вопросов и страницы. Сюда же потом — автопроверка по правилам гайда */
const checkView = (r, {name, go, ans}) => {
  const el = document.createElement('div'); el.className = 'pv ex';
  const shut = () => { el.remove(); document.body.classList.remove('noscroll'); };
  const p = A.page, rd = p ? pkRead(p) : {fixed: []}, api = (s0 => s0.mode === 'api' && s0.key)(G.llmSettings());
  const n = r ? r.blk.length + r.miss.length : 0, it = (x, i, k) => `<div class="xr go" data-${k}="${i}" role="button" tabindex="0"><div class="xr-t">${e(x.text)}${x.offer ? `<small>Гриди предлагает: ${e(x.offer.nowLine.replace(/^\s*(\[[^\]]+\]|-)\s*/, '').split('|')[0].trim())}</small>` : x.block ? `<small>${e(roleName(x.block))}</small>` : x.q ? `<small>ответьте на «${e(x.q)}»</small>` : ''}</div>${x.offer ? `<button class="pill" data-ofr="${i}">Поправить</button>` : ''}${k === 'm' && p && p.intake && p.intake.built && !x.offer ? `<button class="pill" data-nv="${i}" title="Гостю это не нужно — больше не показывать">Не важно</button>` : ''}</div>`;
  const fx = (x, i) => `<div class="xr${x.undone ? ' off' : ''}"><div class="xr-t">${e(x.why || 'Сказано понятнее')}<small>${x.undone ? 'Вернули как было' : `Было: ${e(x.wasLine.replace(/^\s*(\[[^\]]+\]|-)\s*/, '').split('|')[0].trim())} → ${e(x.nowLine.replace(/^\s*(\[[^\]]+\]|-)\s*/, '').split('|')[0].trim())}`}</small></div><button class="pill" data-fx="${i}">${x.undone ? 'Поправить снова' : 'Вернуть'}</button></div>`;
  el.innerHTML = `<header class="hd"><button class="ib round" id="xX" aria-label="Закрыть">${I.x}</button><div class="ttl"><b>Проверка</b><small>${e(name)}</small></div></header>
    <main class="ex-b">${r ? `<div class="xs sc-${r.lv}"><b>${RLV[r.lv]}</b>${scoreBar(r)}<small>${r.lv === 'stuck' ? 'Пока это не закрыто, архив для вёрстки не соберётся' : e(r.tip)}</small></div>` : ''}
      ${r && r.blk.length ? `<p class="lbl err">Гость застрянет · ${r.blk.length}</p><div class="xrs red">${r.blk.map((x, i) => it(x, i, 'b')).join('')}</div>` : ''}
      ${r && r.miss.length ? `<p class="lbl warn">Гость сомневается · ${r.miss.length}</p><div class="xrs orange">${r.miss.map((x, i) => it(x, i, 'm')).join('')}</div>` : ''}
      ${rd.fixed.length ? `<p class="lbl">Гриди поправила сама · ${rd.fixed.filter(x => !x.undone).length}</p><div class="xrs">${rd.fixed.map(fx).join('')}</div>` : ''}
    </main>
    <div class="dock ex-dock">${ans ? '<button class="pill" id="xAns">Изменить ответы</button>' : ''}<button class="pill pri" id="xRead">Проверить ещё раз</button></div>`;
  el.querySelector('#xX').onclick = shut;
  const pick = x => { shut(); go(x); };
  el.querySelectorAll('[data-b]').forEach(x => { x.onclick = () => pick(r.blk[+x.dataset.b]); x.onkeydown = ev => { if (ev.key === 'Enter') x.onclick(); }; });
  el.querySelectorAll('[data-m]').forEach(x => { x.onclick = () => pick(r.miss[+x.dataset.m]); x.onkeydown = ev => { if (ev.key === 'Enter') x.onclick(); }; });
  const xa = el.querySelector('#xAns'); if (xa) xa.onclick = () => { shut(); ans(); };
  const reopen = () => { shut(); syncScore(); pageCheck(); };
  const fin = () => { save(); try { editor(); } catch (err) { /* не в редакторе */ } reopen(); };
  el.querySelectorAll('[data-ofr]').forEach(b => b.onclick = ev => { ev.stopPropagation(); const x = r.miss[+b.dataset.ofr]; if (!readFix(p, x.offer)) return toast('Блок уже изменился — поправьте его сами');
    const R0 = pkRead(p); R0.need = R0.need.filter(y => y.offer !== x.offer && !(y.offer && y.offer.wasLine === x.offer.wasLine)); R0.fixed.push({...x.offer}); p.intake.read = R0; fin(); });
  el.querySelectorAll('[data-nv]').forEach(b => b.onclick = ev => { ev.stopPropagation(); const x = r.miss[+b.dataset.nv]; p.dismissed = [...(p.dismissed || []), x.text]; fin(); });
  el.querySelectorAll('[data-fx]').forEach(b => b.onclick = () => { const x = rd.fixed[+b.dataset.fx], back = {...x, wasLine: x.undone ? x.wasLine : x.nowLine, nowLine: x.undone ? x.nowLine : x.wasLine};
    if (!readFix(p, back)) return toast('Блок уже изменился — правка не возвращается'); x.undone = !x.undone; const bb = p.blocks.find(y => y.id === x.bid); if (bb && p.intake.built && !manualB(p, bb)) p.intake.built[bb.id] = bb.text; fin(); });
  /* «Проверить ещё раз»: с моделью — чтение глазами гостя заново; без модели — проверка кодом по текущей странице */
  const xr = el.querySelector('#xRead'); if (xr) xr.onclick = async () => { if (!(p && p.intake && p.intake.built && api)) { reopen(); return toast('Проверено'); } xr.disabled = true; xr.textContent = 'Читаю глазами гостя…'; const R1 = await guestRead(p); if (R1) { toast(R1.fixed.length ? `Поправила ${G.num(R1.fixed.length, 'место', 'места', 'мест')}` : R1.need.length ? 'Есть вопросы гостя к вам' : 'Гостю всё понятно'); fin(); } else { xr.disabled = false; xr.textContent = 'Проверить ещё раз'; } };
  document.body.appendChild(el); document.body.classList.add('noscroll'); el.animate([{opacity: 0}, {opacity: 1}], {duration: 140});
  return shut; };
const pageCheck = () => { const p = A.page; G.autoPick(p);
  const ans = () => { save(); pkReopen(p); };
  checkView(ready(p.intake && p.intake.D, p), {name: p.name, ans, go: x => { if (x.block && p.blocks.includes(x.block)) { closeDk(); A.sel = x.block.id; A.jump = x.block.id; A.jumpTop = true; editor(); } else ans(); }}); };
/* «Готово»: передать страницу. Замечания — в «Проверке» */
const exportView = () => {
  const p = A.page; G.autoPick(p);
  const el = document.createElement('div'); el.className = 'pv ex';
  const draw = () => { const r = ready(p.intake && p.intake.D, p), stuck = r && r.blk.length, n = r ? r.blk.length + r.miss.length : 0;
    el.innerHTML = `<header class="hd"><button class="ib round" id="xX" aria-label="Закрыть">${I.x}</button><div class="ttl"><b>Готово</b><small>${e(p.name)}</small></div></header>
      <main class="ex-b">
        ${n ? chkWidget(r, 'xChk') : ''}
        <p class="lbl">Передать</p>
        <div class="list"><button class="row" id="xLink"><b>Ссылка на превью</b><small>Откроется страница как у гостя и кнопка «Открыть в Гриди» — коллега получит свою копию</small></button>
          <button class="row" id="xPdf"><b>PDF на согласование</b><small>Схема страницы в новой вкладке — сохраните её в PDF через печать</small></button>
          <button class="row${stuck ? ' off' : ''}" id="xZip" ${stuck ? 'aria-disabled="true"' : ''}><b>Архив для вёрстки</b><small>${stuck ? 'Соберётся, когда гостю хватит данных' : 'Текст по полям, схема, картинки, ТЗ на картинки'}</small></button></div>
      </main>`;
    el.querySelector('#xX').onclick = shut;
    const xc = el.querySelector('#xChk'); if (xc) xc.onclick = () => { shut(); pageCheck(); };
    el.querySelector('#xLink').onclick = async () => { try { const u = await G.pageLink(p);
        if (u.length <= G.LINK_MAX) { await G.copy(u); toast('Ссылка на превью скопирована'); }
        else toast(`Страница длинная: ссылка ${(u.length / 1000).toFixed(1)} тыс. знаков, в сообщение влезает до 4. Передайте архив`); } catch (err) { toast(err.message); } };
    el.querySelector('#xPdf').onclick = () => { G.openWire(p, true); };
    el.querySelector('#xZip').onclick = async () => { if (stuck) return toast('Архив соберётся, когда гостю хватит данных: ' + r.blk[0].text.toLowerCase()); try { await G.doExport(p); } catch (err) { toast(err.message); } };
  };
  const shut = () => { el.remove(); document.body.classList.remove('noscroll'); };
  draw(); document.body.appendChild(el); document.body.classList.add('noscroll'); el.animate([{opacity: 0}, {opacity: 1}], {duration: 140});
};

/* 4. Библиотека: шаблоны, сценарии, промты, иконки — прежние редакторы в новой навигации */
const LIBK = [['templates', 'Шаблоны'], ['scenarios', 'Сценарии'], ['prompts', 'Промты'], ['icons', 'Иконки']];
const libRoute = () => { const h = location.hash.match(/^#\/lib(?:\/([^/]+))?(?:\/(.+))?$/); if (!h) return null; return {kind: G.KINDS[h[1]] ? h[1] : 'templates', id: h[2] ? decodeURIComponent(h[2]) : null}; };
const libView = () => { const r = libRoute() || {kind: 'templates', id: null}, S = G.ui; S.lib.kind = r.kind; S.lib.id = r.id; A.view = 'lib';
  const back = r.id ? `#/lib/${r.kind}` : '#/';
  $app.innerHTML = `<header class="hd" id="lHd"><a class="ib round" href="${back}" aria-label="Назад">${I.back}</a><div class="ttl"><b>${r.id ? e(G.KINDS[r.kind]) : 'Библиотека'}</b><small>${r.id ? 'Библиотека' : 'Шаблоны, сценарии и промты'}</small></div></header>
    ${r.id ? '' : `<nav class="tabs" role="tablist">${LIBK.map(([k, n]) => `<a role="tab" class="${k === r.kind ? 'on' : ''}" href="#/lib/${k}">${n}<i>${G.lib.all(k).filter(o => !(k === 'prompts' && o.system)).length}</i></a>`).join('')}</nav>`}
    <main class="lmain"><div class="libv" id="view"></div></main><div class="dock" id="lDock"></div>`;
  const v = $app.querySelector('#view'); S.markDirty(v); S.cta(null);
  G.views.library(v); scrollTo(0, 0); };
/* ---------- старт ---------- */
const st = document.createElement('style'); st.textContent = G.WIRE_CSS; document.head.appendChild(st);
let lastHash = location.hash;
const route = () => {
  const S = G.ui;
  if (S.dirty && location.hash !== lastHash && !confirm('Есть несохранённые изменения. Уйти без сохранения?')) { history.replaceState(null, '', lastHash); return; }
  S.dirty = false; lastHash = location.hash;
  /* смена экрана закрывает открытые шторки (настройки → библиотека) */
  document.querySelectorAll('.sh-wrap').forEach(x => x._sheet ? x._sheet.close() : x.remove()); document.body.classList.remove('noscroll');
  if (/^#[szj]=/.test(location.hash)) return;
  if (location.hash === '#/new') { if (A.view !== 'chat') go('chat'); return; }
  const m = location.hash.match(/^#\/p\/(.+)$/), l = libRoute();
  if (l) { if (A.view === 'edit') save(); A.view = 'lib'; A.page = null; document.body.classList.remove('shell', 'picking'); libView(); return; }
  if (m && (!A.page || A.page.id !== m[1])) go('edit', m[1]); else if (!m && A.view !== 'home') go('home'); };
/* ссылка со страницей: сразу превью, «Открыть в Гриди» — сохранить себе. Пока не сохранили — у получателя ничего не появляется */
const openLink = async () => {
  try { const j = await G.readLink(location.hash); if (!j) return false;
    const prev = G.unpack({...j, templates: [], scenario: null}).page; /* для показа — без записи чужих шаблонов и сценария */
    j.templates.forEach(t => { if (!G.tpl(t.id)) G._tplIndex = {...(G._tplIndex || {}), [t.id]: t}; });
    prev.blocks.forEach((b, i) => { const x = j.page.blocks[i]; if (x && x.tpl && G.tpl(x.tpl)) { b.tpl = x.tpl; b.tplLock = true; } });
    document.body.classList.remove('shell'); A.view = 'home'; await home();
    preview(prev, () => { G._tplIndex = null; return G.unpack(j); }); return true;
  } catch (err) { toast('Ссылка повреждена или обрезана: ' + err.message); history.replaceState(null, '', '#/'); return false; } };
addEventListener('hashchange', () => { if (/^#[szj]=/.test(location.hash)) openLink(); });
addEventListener('hashchange', route);
const m0 = location.hash.match(/^#\/p\/(.+)$/); if (/^#[szj]=/.test(location.hash)) openLink(); else if (m0) go('edit', m0[1]); else if (libRoute()) route(); else if (location.hash === '#/new') go('chat'); else render();
G.m = {A, shareText, fromShare, lines, parseLine, imageSheet, exportView};
})();
