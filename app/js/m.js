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

/* иконки из библиотеки: ИИ — Ai, выбор иконок — StarCircle, смена шаблона — CardstackHoriz */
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
const guestChecks = p => { const I0 = p.intake; if (!I0 || !I0.D) return [];
  const hero = p.blocks.find(b => b.role === 'hero');
  return pkIssues(I0.D).filter(x => x[0] === 'err').map(([, text, tag]) => { const aid = /^a-/.test(tag) ? tag.slice(2) : null, b = aid && p.blocks.find(x => (x.aids || []).includes(aid));
    /* после сборки замечание к ответу сверяется с разделом на странице: автор мог поправить сам раздел */
    if (b && /кнопку баннера/.test(text) && btnsOf(b).every(x => x.href)) return null;
    if (aid && !b) return null;
    return {level: 'error', text, label: text, block: b || hero, guest: 1, fix: b ? 'open' : 'main'}; }).filter(Boolean); };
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
  if ((f.what || h1) && !EV_TYPE.test(`${f.what || ''} ${h1}`)) out.push({bid: hero && hero.id, text: 'Из названия не ясно, что это за событие — добавьте тип: «Вебинар: …», «Конференция …»', code: 1});
  p.blocks.forEach(b => { const m = String(b.text || '').match(URGENT); if (m) out.push({bid: b.id, text: `Гость может не поверить «${m[1]}» — оставьте, только если это правда на день публикации`, code: 1}); });
  return out; };
const pkRead = p => (p.intake && p.intake.read) || {fixed: [], need: []};
const manualB = () => false; /* правки руками больше не охраняются: всё можно вернуть кнопкой «Вернуть» */
const readFix = (p, x) => { const b = p.blocks.find(y => y.id === x.bid); if (!b) return false; const L = b.text.split('\n'), i = L.findIndex(l => l.trim() === x.wasLine.trim()); if (i < 0) return false; L[i] = x.nowLine; b.text = L.join('\n'); return true; };
const guestRead = async (p, {quiet, build} = {}) => { const st = G.llmSettings(); if (!(st.mode === 'api' && st.key) || !p.intake || !p.intake.D) return null;
  const g = window.GUIDE_RULES || {}, rules = GUEST_RULES.map(id => (g.rules || []).find(r => r.id === id)).filter(Boolean).map(r => r.short || r.text);
  const blocks = p.blocks.map(b => ({id: b.id, text: b.text})), known = [...guestChecks(p).map(c => c.text), ...btnChecks(p).map(c => c.text)];
  let j; try { j = await G.ask('Читаю глазами гостя', G.fill(G.prompt('guest').text, {'цель': pkGoal(p.intake.D.facts), 'вход': JSON.stringify({blocks, profile: p.intake.D.profile || {}, materials: String(p.intake.text || '').slice(0, 6000), rules, buttons: (g.actions || []).map(a => a.button), known}, null, 1)}), {noManual: true}); }
  catch (err) { if (!quiet && err.message !== 'cancel') toast('Модель не ответила: ' + err.message); return null; }
  if (!j) return null;
  const R0 = {at: Date.now(), fixed: [], need: []}, digits = t => (String(t).match(/\d+/g) || []).join(','), links = t => (String(t).match(/https?:\/\/\S+|#\w+/g) || []).join(',');
  (Array.isArray(j.fixes) ? j.fixes : []).slice(0, 6).forEach(x => { const b = x && p.blocks.find(y => y.id === x.id); if (!b) return; const was = String(x.was || '').trim(), now = String(x.now || '').trim(), why = String(x.why || '').trim().slice(0, 80);
    if (!was || !now || was === now) return; let wasLine, nowLine;
    /* главная кнопка — из «Главного» (действие гостя выбирает автор), блок регистрации и строка фактов собираются кодом: модель их не трогает.
       Кнопку баннера правит только если та не по словарю («Подробнее», «ОК») */
    const mainActs = [pkAct(p.intake.D.facts).act];
    if (b.role === 'cta') return;
    if (x.field === 'button') { const bt = btnsOf(b).find(y => y.label === was.replace(/^«|»$/g, '')); if (!bt || !btnOk(now) || btnOk(bt.label) || mainActs.includes(bt.label)) return; wasLine = bt.line; nowLine = `[кнопка] ${now}${bt.href ? ' | ' + bt.href : ''}`; }
    else { wasLine = b.text.split('\n').find(l => l.trim() === was || l.replace(/^\s*(\[[^\]]+\]|-)\s*/, '').trim() === was); if (!wasLine || /^\s*\[кнопка\]/i.test(wasLine) || (b.role === 'hero' && !/^\s*\[h1\]/.test(wasLine))) return;
      const pre = (wasLine.match(/^\s*(\[[^\]]+\]\s*|-\s*)/) || [''])[0]; nowLine = pre + now.replace(/^\s*(\[[^\]]+\]|-)\s*/, '');
      if (digits(wasLine) !== digits(nowLine) || links(wasLine) !== links(nowLine) || nowLine.length > wasLine.length * 1.6 + 20) return; }
    const f = {bid: b.id, wasLine, nowLine, why, kind: x.field === 'button' ? 'button' : 'line'};
    if (manualB(p, b)) R0.need.push({bid: b.id, text: why || 'Можно сказать понятнее', offer: f}); else if (readFix(p, f)) { R0.fixed.push(f); if (p.intake.built) p.intake.built[b.id] = b.text; } });
  /* перестройка — только при сборке (в редакторе «Проверить» структуру автора не трогает): пункты из абзаца, в вопросы, слить два блока, вопрос из материалов */
  let ops = 0; if (build) { const D0 = p.intake.D, str = x => String(x == null ? '' : x).trim(), isMid = b => !!b && b.role !== 'hero' && !G.isCta(b) && !b.verbatim;
    const faqB = () => { let fb = p.blocks.find(b => b.role === 'faq'); if (!fb) { fb = G.newBlock('faq', '[h2] Вопросы и ответы'); const ci = p.blocks.findIndex(b => G.isCta(b)); p.blocks.splice(ci < 0 ? p.blocks.length : ci, 0, fb); } return fb; };
    const srcAll = JSON.stringify(D0.facts) + ' ' + D0.answers.map(a => pkLines(a).join(' ')).join(' ') + ' ' + (p.intake.text || ''), H = l => /^\s*\[h[1-3]\]/.test(l), BT = l => /^\s*\[кнопка\]/i.test(l);
    (Array.isArray(j.ops) ? j.ops : []).slice(0, 3).forEach(x => { if (!x) return; const b = p.blocks.find(y => y.id === x.id);
      if (x.op === 'split' && isMid(b)) { const L = (Array.isArray(x.lines) ? x.lines : []).map(str).filter(Boolean).map(l => /^-\s/.test(l) ? l : '- ' + l); if (L.length < 2) return;
        const T = b.text.split('\n'), head = T.filter(H), btn = T.filter(BT), body = T.filter(l => !H(l) && !BT(l)).join(' ');
        if (!pkDigitsOk(L.join(' '), body) || !pkDigitsOk(body, L.join(' '))) return; b.text = [...head, ...L, ...btn].join('\n'); b.tplHold = false; b.values = null; ops++; }
      else if (x.op === 'faq' && isMid(b) && b.role !== 'faq') { const q = str(x.q), a = str(x.a); if (!q || !a || !pkDigitsOk(a, b.text)) return; const fb = faqB(); fb.text += `\n- ${q} — ${a}`; fb.tplHold = false; fb.aids = [...(fb.aids || []), ...(b.aids || [])]; p.blocks.splice(p.blocks.indexOf(b), 1); ops++; }
      else if (x.op === 'merge' && isMid(b)) { const w = p.blocks.find(y => y.id === x.with); if (!isMid(w) || w === b) return; const body = b.text.split('\n').filter(l => !H(l) && l.trim());
        w.text += '\n' + body.map(l => /^\s*(-|\[)/.test(l) ? l : '- ' + l).join('\n'); w.tplHold = false; w.aids = [...(w.aids || []), ...(b.aids || [])]; p.blocks.splice(p.blocks.indexOf(b), 1); ops++; }
      else if (x.op === 'add_faq') { const q = str(x.q), a = str(x.a); if (!q || !a || a.length > 300 || !pkDigitsOk(a, srcAll)) return; const fb = faqB(); if (fb.text.toLowerCase().includes(q.toLowerCase())) return; fb.text += `\n- ${q} — ${a}`; fb.tplHold = false; ops++; } });
    if (ops) G.autoPick(p); }
  R0.ops = ops;
  (Array.isArray(j.need) ? j.need : []).slice(0, 4).forEach(x => { const t = String(x && x.text || '').trim(); if (t && !known.includes(t)) R0.need.push({bid: (p.blocks.find(y => y.id === x.id) || {}).id || '', text: t.slice(0, 140)}); });
  p.intake.read = R0; return R0; };
/* проверка страницы — одна для ввода и редактора. Два уровня:
   застрянет — факты из «Главного» (нет даты, места, действия, ссылки на трансляцию; дата прошла) и ошибки в ответах;
   сомневается — не хватает ответа по пути гостя (кому, зачем, что будет, как добраться), неясная кнопка, ложная срочность, замечание модели.
   Вопрос виден, пока на него не ответили или не нажали ✕. У каждого одно решение: fix = main | answer | offer | open */
const RQ = {for_whom: 3, value: 3, program: 2, place_how: 1};
const RMISS = {for_whom: 'Гость не поймёт, ему ли это', value: 'Гость не поймёт, зачем идти', program: 'Гость не знает, что будет', place_how: 'Гость не знает, как добраться'};
const COVER = {for_whom: ['audience', 'about', 'why'], value: ['benefits', 'how', 'about', 'program'], program: ['program'], place_how: ['location']};
const ready = (D, p) => { if (!D || !D.facts) return null; const f = D.facts, built = !!(p && p.intake && p.intake.built);
  const blk = (built ? guestChecks(p).map(c => ({text: c.text, block: c.block, fix: c.fix})) : pkIssues(D).filter(x => x[0] === 'err').map(x => ({text: x[1], tag: x[2], fix: 'main'}))).filter(x => !(p && p.dismissed || []).includes(x.text));
  const has = k => D.answers.some(a => a.k === k && pkLines(a).length) || (built && p.blocks.some(b => (COVER[k] || []).includes(b.role)));
  const ks = Object.keys(RQ).filter(k => !(k === 'place_how' && (f.format === 'Онлайн' || /трансляц/i.test(f.action || ''))));
  const tot = ks.reduce((s0, k) => s0 + RQ[k], 0), got = ks.filter(has).reduce((s0, k) => s0 + RQ[k], 0);
  /* общие сомнения по этапам — только до сборки; после сборки сомнения даёт чтение глазами гостя под эту страницу */
  const miss = built ? [] : ks.filter(k => !has(k)).sort((a, b) => RQ[b] - RQ[a]).map(k => ({k, text: RMISS[k], q: QOF[k], fix: 'answer'}));
  if (built) { const B = id => p.blocks.find(b => b.id === id);
    [...btnChecks(p), ...textChecks(p)].forEach(x => miss.push({text: x.text, block: B(x.bid), fix: 'open'}));
    pkRead(p).need.slice(0, 3).forEach(x => miss.push({text: x.text, block: B(x.bid), offer: x.offer, read: 1, fix: x.offer ? 'offer' : 'answer'})); }
  const seen = new Set(), dis = (p && p.dismissed) || [];
  const M = miss.filter(x => !dis.includes(x.text) && !seen.has(x.text) && seen.add(x.text)).slice(0, 6);
  const pct = tot ? Math.round(100 * got / tot) : 100, lv = blk.length ? 'stuck' : M.length ? 'doubt' : 'ready';
  return {lv, pct, blk, miss: M, tip: blk[0] ? blk[0].text : M[0] ? M[0].text : 'Гостю хватает ответов, чтобы решить'}; };
const scoreBar = r => `<i class="scb sc-${r.lv}"><i style="width:${Math.max(8, r.lv === 'stuck' ? Math.min(r.pct, 33) : r.pct)}%"></i></i>`;
const sc = () => G.scenario(A.page.scenario);
const roleName0 = b => { const n = G.roleOf(sc(), b.role).name || b.role; return n.split(':')[0]; };
/* имя блока для автора — по вопросу гостя, на который блок отвечает (путь гостя), а не по роли шаблона */
const CJMN = {for_whom: 'Решает, подходит ли', value: 'Понимает, зачем идти', program: 'Смотрит программу', speakers: 'Узнаёт спикеров', price_includes: 'Понимает цену', place_how: 'Узнаёт, как добраться', partners: 'Видит организаторов', proof: 'Читает отзывы', faq: 'Находит ответы', next: 'Узнаёт, что ещё полезного', own: 'Находит ответ'};
const CTAN = a => /трансляц|запис|смотреть/i.test(a || '') ? 'Смотрит трансляцию' : /заявк/i.test(a || '') ? 'Оставляет заявку' : 'Регистрируется';
const headOf = b => { const h = String(b.text || '').split('\n').find(l => /^\[h[12]\]/.test(l.trim())); return h ? h.replace(/^\s*\[h[12]\]\s*/, '').trim() : ''; };
/* что гость делает в блоке — по роли блока: блок из нескольких ответов не превращается в «Находит ответы» */
const STEPN = {audience: CJMN.for_whom, benefits: CJMN.value, why: CJMN.value, about: 'Узнаёт, что это', program: CJMN.program, schedule: 'Выбирает дату', how: 'Узнаёт, как всё проходит', speakers: CJMN.speakers, pricing: CJMN.price_includes, location: CJMN.place_how, partners: CJMN.partners, proof: CJMN.proof, numbers: 'Видит масштаб', faq: CJMN.faq};
const stepName = b => { const p = A.page, D = p && p.intake && p.intake.D;
  if (b.role === 'hero') return 'Узнаёт, что и когда'; if (G.isCta(b)) return CTAN(D ? D.facts.action : b.text); if (b.verbatim) return CJMN.next;
  if (STEPN[b.role]) return STEPN[b.role];
  const as = D ? (b.aids || []).map(id => D.answers.find(a => a.id === id)).filter(Boolean) : []; return as.length === 1 && as[0].k !== 'own' && CJMN[as[0].k] || ''; };
/* имя блока — его заголовок на странице: по нему блок узнают в списке, замечаниях и сообщениях */
const blockName = b => headOf(b) || stepName(b) || roleName0(b);
const roleName = b => { const h = blockName(b); return h.length > 40 ? h.slice(0, 39).trimEnd() + '…' : h; };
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
const repick = b => { if (b.tplLock) return; b.tplHold = false; const r = G.rank(b, A.page)[0]; b.tpl = r ? r.t.id : null; };
let saveT = null;
/* история правок страницы: снимок на каждое сохранение, серия быстрых правок — один шаг */
const save = () => { setTimeout(() => typeof gxHxRefresh === 'function' && gxHxRefresh(), 0); const ch = A.page && A.page.intake ? G.autoImages(A.page) : []; if (ch.length) setTimeout(() => ch.forEach(b => redrawBlock(b)), 0); clearTimeout(saveT); saveT = setTimeout(() => A.page && A.page.blocks.length && G.store.put(A.page), 300); };

/* ---------- оболочка: тосты, шторки, ожидание модели ---------- */
const toast = text => { if (A.bench) return; /* замер идёт — подсказки сборки не нужны */
  let box = document.querySelector('.toasts'); if (!box) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('role', 'status'); document.body.appendChild(box); }
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = text; box.appendChild(t); setTimeout(() => t.remove(), 4200);
};
/* настройки блока (Макет, Картинки, Цвет, Анимации) — выпадающим окном под кнопкой полосы блока; A.dropAnchor ставит полоса перед открытием */
const placeDrop = (sh, a) => { if (!a || !a.isConnected) return; const r = a.getBoundingClientRect(), w = Math.min(sh.classList.contains('sty') ? 620 : sh.classList.contains('cat') ? 760 : 440, innerWidth - 16);
  const left = Math.max(8, Math.min(r.left, innerWidth - w - 8)), top = r.bottom + 8; sh.style.left = left + 'px'; sh.style.top = top + 'px'; sh.style.width = w + 'px'; sh.style.maxHeight = Math.max(220, innerHeight - top - 12) + 'px'; };
const sheet = (html, {onClose, cls = '', free = false, onFull} = {}) => {
  /* окна — обычные шторки поверх (выпадающие и нижние панели старого редактора больше не нужны) */
  const anchor = null, nav = null, fast = false, dd = false, dk = false;
  const root = document.createElement('div'); root.className = 'sh-wrap' + (free ? ' free' : '') + (dk ? ' dkw' : '') + (dd ? ' dkw ddw' : '') + (dd && fast ? ' nofx' : '');
  root.innerHTML = `<div class="sh-dim"></div><div class="sh ${cls.replace(/\b(full|tall)\b/g, dd ? '' : '$1')}${dk ? ' dk' : ''}${dd ? ' dd' : ''}${dd && nav ? ' sty' : ''}" role="dialog" aria-modal="${free || dk || dd ? 'false' : 'true'}"><div class="sh-grab"></div>${dd && nav ? `<nav class="sty-n">${nav}</nav>` : ''}<div class="sh-in">${html}</div></div>`;
  if (dk) { document.body.classList.add('dk-open'); requestAnimationFrame(() => { const M = document.getElementById('eMain'), el = A.sel && M && M.querySelector(`.cb[data-id="${A.sel}"]`); if (!el) return;
    const r = el.getBoundingClientRect(), lim = innerHeight - Math.min(460, innerHeight * .62) - 24; if (r.top < 84 || r.top > lim - 120) M.scrollBy({top: r.top - 96, behavior: 'smooth'}); }); }
  document.body.appendChild(root); if (dd && fast) root.classList.add('on'); else requestAnimationFrame(() => root.classList.add('on'));
  const sh = root.querySelector('.sh'); if (dd) { sh.classList.toggle('cat', /\bcat\b/.test(cls)); placeDrop(sh, anchor); sh._anchor = anchor; }
  /* «Дизайн»: вкладки слева — переключение открывает соседнее окно на том же месте, без анимации */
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

/* пустое состояние: что здесь будет и одно-два действия */
const empty = (title, text, acts = []) => `<div class="es"><b>${e(title)}</b>${text ? `<p>${e(text)}</p>` : ''}${acts.length ? `<div class="es-a">${acts.map(([id, label, pri]) => `<button class="pill sm ${pri ? 'pri' : ''}" data-es="${e(id)}">${e(label)}</button>`).join('')}</div>` : ''}</div>`;
/* ---------- экраны ---------- */
/* смена экрана — короткое проявление, без снимков страницы (они тормозили на длинных страницах) */
const appear = () => { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) $app.animate([{opacity: .4}, {opacity: 1}], {duration: 140, easing: 'ease-out'}); };
const render = () => { A.view === 'home' ? home() : A.view === 'chat' ? chat() : editor(); };
const go = async (view, id) => {
  A.view = view; A.sel = null; A.line = null;
  if (view === 'edit') { A.page = await G.store.get(id); if (!A.page) { A.view = 'home'; } else { A.page.blocks.forEach(b => { b.role = G.roleId(b.role); if (/^\s*@/m.test(b.text)) b.text = G.dropMeta(b.text); }); A.mode = 'page'; if (!A.page.blocks.length) { const pg = A.page; A.page = null; if (pg.intake && pg.intake.D) { PK = {text: pg.intake.text, D: pg.intake.D, wait: '', page: pg.id}; return go('chat'); } A.view = 'home'; } } }
  location.hash = view === 'edit' && A.page ? '#/p/' + A.page.id : view === 'chat' ? '#/new' : '#/';
  document.body.classList.toggle('shell', A.view === 'edit'); document.body.classList.remove('ghb'); if (A.view !== 'edit') { document.body.classList.remove('gx', 'gx-pv'); GX.pv = false; } else GX.pv = true; render(); appear(); scrollTo(0, 0);
};

/* 1. Главная: прошлые страницы сеткой обложек и одна кнопка «Создать» — разговор с моделью, сценарий «Свободный» */
const cover = p => { const b = p.blocks.find(x => x.role === 'hero') || p.blocks[0]; if (p.draft) return `<div class="tl-empty">${e(p.name)}</div>`;
  if (!b) return `<div class="tl-empty">${e((p.text || p.name).slice(0, 60))}</div>`;
  return `<div class="tl-pv">${blockHTML(b, p, undefined, true)}</div>`; };
/* демо-ролик поверх главной: отдельная страница app/demo, грузится только по нажатию. В сборке одним файлом её нет — баннер не показываем */
const DEMO = [...document.scripts].some(x => /app\/js\/m\.js/.test(x.src));
const demoOpen = () => {
  if (document.querySelector('.dmo')) return;
  const back = document.activeElement, d = document.createElement('div'); d.className = 'dmo'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Демо: как работает Гриди');
  d.innerHTML = '<iframe src="app/demo/index.html?in=2" aria-label="Демо: как работает Гриди"></iframe>';
  const fr = d.firstChild, shut = () => { d.remove(); $app.inert = false; document.documentElement.classList.remove('dmo-on'); removeEventListener('message', on); document.removeEventListener('keydown', esc); };
  const close = () => { shut(); const x = back && back.isConnected ? back : $app.querySelector('#hDemo'); if (x) x.focus(); };
  const on = ev => { if (ev.source !== fr.contentWindow || !ev.data) return; if (ev.data.gridiDemo === 'close') close(); else if (ev.data.gridiDemo === 'new') { shut(); const n = $app.querySelector('#hNew'); if (n) n.click(); } };
  const esc = ev => { if (ev.key === 'Escape') close(); };
  addEventListener('message', on); document.addEventListener('keydown', esc);
  fr.onload = () => fr.focus(); $app.inert = true; document.documentElement.classList.add('dmo-on'); document.body.appendChild(d); };
const home = async () => {
  const raw = await G.store.list();
  /* страницы и черновики, собранные до новой логики (без отметки PV), не поддерживаются — удаляются; пустые брошенные — тоже */
  const keep = []; for (const x of raw) { if (x.pv !== PV || (!x.blocks.length && !x.draft)) await G.store.del(x.id); else keep.push(x); }
  { const od = G.ls.get('intakeDraft', null); if (od && od.D) G.ls.set('intakeDraft', null); }
  const pages = keep.sort((a, b) => (b.updated || 0) - (a.updated || 0)), st = G.llmSettings(), api = st.mode === 'api' && st.key, bn = G.ls.get('bench', []) || [];
  const dr = (d => d && (d.D || String(d.text || '').trim()) ? d : null)(G.ls.get('intakeDraft', null) && !G.ls.get('intakeDraft', null).D ? G.ls.get('intakeDraft', null) : null);
  /* главная без навигации: логотип и настройки — внутри страницы, над плиткой; «Создать» — первой плиткой, а когда она ушла из виду — кнопкой у низа экрана */
  const gear = svgI('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>');
  const mi = (id, ic, t, sub, cls = '') => `<button id="${id}" class="${cls}" role="menuitem">${svgI(ic)}<span><b>${t}</b>${sub ? `<small>${e(sub)}</small>` : ''}</span></button>`;
  const plus = svgI(gxIc.plus);
  $app.innerHTML = `<div class="gh">
    <header class="gh-hd"><div class="gh-logo"><img src="${G.LOGO || ''}" alt="">Гриди</div>
      <div class="gx-dd"><button class="gx-fb" id="hMenu" aria-haspopup="menu" aria-expanded="false" aria-label="Настройки" title="Настройки">${gear}</button>
        <div class="gx-menu gh-mm" id="hMm" role="menu" hidden>${mi('sModelR', gxAiP(), 'Модель текста', api ? (st.model || 'Своя модель') : 'Не подключена')}${DEMO ? mi('sDemo', '<circle cx="12" cy="12" r="9"/><path d="M10 8.500l5.500 3.500-5.500 3.500z"/>', 'Посмотреть демо', 'Чуть больше минуты') : ''}${mi('sBench', '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', 'Замер на материалах', bn.length ? 'Последний: ' + new Date(bn[0].at).toLocaleDateString('ru') : 'Нужна модель')}${mi('sReset', gxIc.del, 'Сбросить данные', 'Страницы и ключ в этом браузере', 'neg')}</div></div></header>
    ${api ? '' : `<div class="gh-ban" role="note">${svgI(gxIc.warn)}<span><b>Подключите модель</b><small>Без неё часть функций недоступна: сборка из текста, проверка глазами гостя, ИИ в тексте.</small></span><button class="gh-bb" id="hModel">Подключить</button></div>`}
    ${DEMO && !G.ls.get('demoOff', false) ? `<section class="gh-demo" aria-label="Демо"><img src="app/demo/cover.jpg" alt="" width="640" height="360"><div><b>Как работает Гриди</b><small>От текста мероприятия до готовой страницы — чуть больше минуты</small><button class="gh-bb" id="hDemo">Посмотреть демо</button></div><button class="gh-dx" id="hDemoX" aria-label="Скрыть баннер" title="Скрыть">${gxIc.x}</button></section>` : ''}
    ${dr ? `<button class="gh-draft" id="hDraft"><span><b>Черновик</b><small>${e(String(dr.text || 'новая страница').slice(0, 80))}</small></span><i>Продолжить</i></button>` : ''}
    <div class="gh-grid"><button class="gh-new sp${Math.max(1, 3 - pages.length)}" id="hNew"><span class="gh-pl">${plus}</span><span><b>Создать страницу</b><small>Вставьте текст анонса — Гриди задаст вопросы и соберёт страницу</small></span></button>
      ${pages.map(p => `<div class="tlw"><button class="tl gh-tl" data-id="${e(p.id)}">${cover(p)}<span class="gh-tn"><b>${p.draft ? '<i class="gh-tb">Ответы</i>' : ''}${e(p.name)}</b>${(r => r ? scoreBar(r) : '')(ready(p.intake && p.intake.D, p.draft ? null : p))}</span></button><button class="tl-del" data-del="${e(p.id)}" aria-label="Удалить страницу" title="Удалить">${gxIc.x}</button></div>`).join('')}</div>
    <div class="gh-dock" id="hDock" hidden><button class="gh-go" id="hNew2">${plus}<span>Создать страницу</span></button></div></div>`;
  document.body.classList.add('ghb');
  $app.querySelectorAll('.tl').forEach(c => { let t = null;
    c.onclick = () => { if (c.dataset.held) { delete c.dataset.held; return; } const pg = pages.find(x => x.id === c.dataset.id); if (pg && pg.draft) { PK = {text: pg.intake.text, D: pg.intake.D, wait: '', page: pg.id}; return go('chat'); } go('edit', c.dataset.id); };
    c.addEventListener('pointerdown', () => { t = setTimeout(() => { c.dataset.held = 1; pageMenu(pages.find(x => x.id === c.dataset.id)); }, 480); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => c.addEventListener(ev, () => clearTimeout(t)));
    c.addEventListener('contextmenu', ev => { ev.preventDefault(); c.dataset.held = 1; pageMenu(pages.find(x => x.id === c.dataset.id)); }); });
  $app.querySelectorAll('[data-del]').forEach(x => x.onclick = ev => { ev.stopPropagation(); delAsk(pages.find(p => p.id === x.dataset.del)); });
  const fresh = () => { G.ls.set('intakeDraft', null); PK = null; document.body.classList.remove('ghb'); go('chat'); };
  $app.querySelector('#hNew').onclick = fresh; $app.querySelector('#hNew2').onclick = fresh;
  { const hm = $app.querySelector('#hModel'); if (hm) hm.onclick = () => modelSheet(() => home()); }
  { const b = $app.querySelector('#hDemo'); if (b) { b.onclick = demoOpen; $app.querySelector('#hDemoX').onclick = () => { G.ls.set('demoOff', true); $app.querySelector('.gh-demo').remove(); toast('Демо осталось в настройках'); }; } }
  { const d = $app.querySelector('#hDraft'); if (d) d.onclick = () => { PK = null; go('chat'); }; }
  /* настройки — выпадающим меню */
  const mb = $app.querySelector('#hMenu'), mm = $app.querySelector('#hMm'), shut = () => { mm.hidden = true; mb.setAttribute('aria-expanded', 'false'); };
  mb.onclick = ev => { ev.stopPropagation(); mm.hidden = !mm.hidden; mb.setAttribute('aria-expanded', String(!mm.hidden)); };
  if (window.__ghC) document.removeEventListener('click', window.__ghC); window.__ghC = ev => { if (!ev.target.closest('#hMm')) shut(); }; document.addEventListener('click', window.__ghC);
  mm.querySelector('#sModelR').onclick = () => { shut(); modelSheet(() => home()); };
  { const x = mm.querySelector('#sDemo'); if (x) x.onclick = () => { shut(); demoOpen(); }; }
  mm.querySelector('#sBench').onclick = () => { shut(); benchView(); };
  mm.querySelector('#sReset').onclick = () => { shut(); resetSheet(); };
  /* «Создать» прилипает к низу, когда плитка «Создать» уехала из виду */
  { const dk = $app.querySelector('#hDock'), nw = $app.querySelector('#hNew'); if (window.IntersectionObserver) new IntersectionObserver(([en]) => { dk.hidden = en.isIntersecting; }, {threshold: .2}).observe(nw); }
  /* обложка — уменьшенный первый экран: масштаб по ширине плитки, и при смене размера окна тоже */
  const fitK = x => x.style.setProperty('--k', x.clientWidth / 1000); $app.querySelectorAll('.tl-pv').forEach(x => { fitK(x); if (window.ResizeObserver) new ResizeObserver(() => fitK(x)).observe(x); });
};

/* 1а. «Создать» (документ «Гриди «Создать»: анализ опыта»): материалы → разбор (запрос 1) → «Что узнает гость» → сборка (запрос 2) → превью.
   Ответы на вопросы гостя — исходник страницы, а не её текст. Структуру решает код: факты — в первый экран, длинные ответы — свои блоки,
   короткие — в «Вопросы и ответы», порядок — по пути гостя. Модель разбирает материалы, предлагает вопросы и ответы, пишет текст блоков. */
/* версия логики сборки: страницы без неё — старые */
const PV = 2;
const QOF = {next: 'Что ещё полезного?', for_whom: 'Мне ли это?', value: 'Что я получу?', program: 'Что там будет?', speakers: 'Кто будет выступать?', price_includes: 'Что входит в цену?', place_how: 'Как добраться?', partners: 'Кто это делает вместе с вами?', faq: 'А если у меня вопрос?'};
const KSEC = {for_whom: 'Кому подойдёт', value: 'Что вы получите', program: 'Программа', speakers: 'Спикеры', price_includes: 'Что входит в цену', place_how: 'Как добраться', partners: 'Партнёры', proof: 'Отзывы'};
const KROLE = {for_whom: 'audience', value: 'benefits', program: 'program', speakers: 'speakers', price_includes: 'pricing', place_how: 'location', faq: 'faq', proof: 'proof', partners: 'partners'};
/* путь гостя: сначала то, без чего он не решится прийти */
const KSTAGE = {for_whom: 1, value: 2, program: 3, speakers: 4, proof: 5, price_includes: 6, partners: 7, place_how: 8, own: 8, faq: 9, after: 10, next: 11};
const KOWN = ['for_whom', 'value', 'program', 'speakers', 'partners', 'proof'];
/* что сделать гостю — три базовых действия; остальное (календарь, «узнать первым», билет) — следствие или частный случай */
const ACT3 = ['Зарегистрироваться', 'Оставить заявку', 'Смотреть трансляцию'];
const act3 = a => !a ? '' : ACT3.includes(a) ? a : /трансляц|запис|смотреть/i.test(a) ? 'Смотреть трансляцию' : /заявк|узнать|первым|подпис|календар/i.test(a) ? 'Оставить заявку' : 'Зарегистрироваться';
const linkLabel = a => /трансляц/i.test(a || '') ? 'Ссылка на трансляцию' : /заявк/i.test(a || '') ? 'Ссылка на форму заявки, если она на другом сайте' : 'Ссылка на регистрацию, если она на другом сайте';
const ACTIONS = ['Зарегистрироваться', 'Купить билет', 'Оставить заявку', 'Узнать первым', 'Смотреть трансляцию', 'Смотреть запись', 'Добавить в календарь'];
const FSTORY = {what: 'Гость не поймёт, что это за событие', when: 'Гость не поймёт, когда событие, и не сможет его запланировать', place: 'Гость не узнает, куда прийти', action: 'Гость не поймёт, что делать дальше'};
const MONTHS = 'января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря';
let PK = null;
const pkUid = () => Math.random().toString(36).slice(2, 9);
let pkT = null;
const pkSave = () => { const S = PK; if (!S) return; if (!S.D) { G.ls.set('intakeDraft', {text: S.text}); return; }
  if (!S.page) S.page = G.uid('p'); G.ls.set('intakeDraft', null);
  clearTimeout(pkT); pkT = setTimeout(async () => { let p = await G.store.get(S.page);
    if (!p) p = {...G.newPage('', 'free', ''), id: S.page, draft: 1, pv: PV};
    if (p.draft) p.name = String(S.D.facts.what || 'Новая страница').slice(0, 80);
    p.intake = {...(p.intake || {}), text: S.text, D: S.D}; p.text = p.text || S.text; await G.store.put(p); }, 300); };
const pkLines = a => (a.lines || []).filter(x => String(x).trim());
/* ответ модели → к схеме; неизвестный вид — свой вопрос */
/* цена — число рублей строкой: 0 — бесплатно; пусто — не знаем */
const pkPrice = x => { const t = String(x == null ? '' : x).trim(); if (!t) return ''; if (/бесплат|free|^0$/i.test(t)) return '0'; const d = t.replace(/[^\d]/g, ''); return d ? String(+d) : ''; };
const pkPriceText = v => v === '' ? '' : +v ? (+v).toLocaleString('ru-RU') + ' ₽' : 'Бесплатно';
const pkNorm = j => { const f = (j && j.facts) || {}, str = x => String(x == null ? '' : x).trim(), K = Object.keys(KSTAGE).concat('faq');
  const facts = {what: str(f.what), when: str(f.when), time: str(f.time), format: /гибрид|офлайн.*онлайн|онлайн.*офлайн/i.test(f.format) || (str(f.stream) && str(f.place) && !/^https?:/i.test(str(f.place))) ? 'Офлайн и онлайн' : /онлайн/i.test(f.format) ? 'Онлайн' : str(f.format) || (str(f.place) ? 'Офлайн' : ''), place: /онлайн/i.test(f.format) && !/офлайн/i.test(f.format) ? '' : str(f.place), price: pkPrice(f.price), action: act3(str(f.action)), link: ''};
  /* ссылки — только адреса: «билеты на сайте митапа» не ссылка; запись прошедшего события — ссылка главной кнопки */
  const url = x => { const v = pkLinkFix(str(x)); return v && !pkLinkBad(v) ? v : ''; };
  facts.link = url(f.link) || url(/^https?:/i.test(str(f.place)) ? f.place : '') || (/трансляц/i.test(facts.action) ? url(f.stream) || url(f.rec) : '');
  const lines = x => (Array.isArray(x) ? x : String(x || '').split('\n')).map(str).filter(Boolean);
  const FORMS = ['list', 'time', 'people', 'numbers', 'text'];
  let answers = (Array.isArray(j && j.answers) ? j.answers : []).filter(a => a && (a.q || a.k)).map(a => ({k: K.includes(a.k) ? a.k : 'own', q: str(a.q) || QOF[a.k] || 'Что ещё важно знать?', lines: lines(a.lines), form: FORMS.includes(a.form) ? a.form : '', from: a.from === 'draft' ? 'draft' : 'materials', id: pkUid()}));
  if (!answers.some(a => a.k === 'for_whom')) answers.unshift({k: 'for_whom', q: QOF.for_whom, lines: [], from: 'user', id: pkUid()});
  /* запас вопросов гостя: показываем по 4, «Ещё вопросы» сначала берёт из запаса; ответ из материалов — сразу черновиком */
  const asks = (Array.isArray(j && j.asks) ? j.asks : []).filter(a => a && a.q).map(a => ({q: str(a.q), k: K.includes(a.k) ? a.k : 'own', lines: lines(a.lines)}));
  const pr = (j && j.profile) || {}, profile = {type: str(pr.type), who: str(pr.who), value: str(pr.value), doubt: str(pr.doubt), source: ['idea', 'brief', 'text'].includes(pr.source) ? pr.source : ''};
  const left = (Array.isArray(j && j.left) ? j.left : []).filter(x => x && str(x.text)).map(x => ({text: str(x.text), reason: x.reason === 'internal' ? 'internal' : 'unclear'}));
  return {facts, answers, asks, left, profile, askN: 4, order: []}; };
/* что не хватает гостю: пустые факты и противоречия; собрать можно, опубликовать — нет */
const pkProblems = () => pkIssues(PK.D);
/* не дать ошибиться: дата — из календаря словами («12 февраля»), время — «9:00» или «9:00–12:00», ссылка — с https:// */
const MON_G = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const pkDateWords = iso => { const [y, m, d] = String(iso).split('-').map(Number); if (!d) return ''; return `${d} ${MON_G[m - 1]}${y !== new Date().getFullYear() ? ' ' + y : ''}`; };
const pkLinkFix = v => { const t = String(v || '').trim(); return t && !/^[a-z]+:\/\//i.test(t) && /^[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(t) ? 'https://' + t : t; };
const pkLinkBad = v => { const t = String(v || '').trim(); if (!t) return false; try { const u = new URL(t); return !/^https?:$/.test(u.protocol) || !/\.[a-z]{2,}$/i.test(u.hostname); } catch (err) { return true; } };
/* дата словами → день; год не указан — ближайший такой день: прошёл больше 2 месяцев назад — значит, следующий год */
const pkWhenDay = when => { const m = String(when || '').toLowerCase().match(/(\d{1,2})\s+([а-яё]+)(?:\s+(\d{4}))?/); if (!m) return null; const mi = MON_G.findIndex(x => x.slice(0, 3) === m[2].slice(0, 3)); if (mi < 0) return null;
  const now = new Date(), t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()); let d = new Date(+m[3] || now.getFullYear(), mi, +m[1]);
  if (!m[3] && t0 - d > 14 * 864e5) d = new Date(now.getFullYear() + 1, mi, +m[1]); return {d, t0}; };
const pkPast = when => { const x = pkWhenDay(when); return !!x && x.d < x.t0; };
/* «Главное» своими словами → стандартный вид, кодом и сразу: «завтра», «в субботу», «12.02», «феврвля» (опечатка), «в 7 вечера», «полночь».
   Расплывчатое («весной», «дата уточняется») не трогаем — это сомнение гостя, а не ошибка ввода */
const WD = [['воскрес', 'вс'], ['понедел', 'пн'], ['вторн', 'вт'], ['сред', 'ср'], ['четверг', 'чт'], ['пятниц', 'пт'], ['суббот', 'сб']];
const lev = (a, b) => { const d = Array.from({length: a.length + 1}, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; };
const isoOf = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const pkWhenFix = v => { const t0 = String(v || '').trim(), t = t0.toLowerCase().replace(/ё/g, 'е'); if (!t) return t0;
  const now = new Date(), day = n => { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + n); return pkDateWords(isoOf(d)); };
  if (/^сегодня$/.test(t)) return day(0); if (/^завтра$/.test(t)) return day(1); if (/^послезавтра$/.test(t)) return day(2);
  { const m = t.match(/^через\s+(\d+|одн[уа]|две|два|три)?\s*(дн|день|недел)/); if (m) { const n = {одну: 1, одна: 1, две: 2, два: 2, три: 3}[m[1]] || +m[1] || 1; return day(/недел/.test(m[2]) ? n * 7 : n); } }
  { const m = t.match(/^(?:в|во)?\s*(следующ\S*\s+)?([а-я]+)$/), w = m && WD.findIndex(([full, sh]) => m[2].startsWith(full.slice(0, 4)) || m[2] === sh);
    if (m && w >= 0) { let n = (w - now.getDay() + 7) % 7 || 7; if (m[1]) n += n < 7 ? 7 : 0; return day(n); } }
  { const m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/); if (m) return pkDateWords(`${+m[1]}-${+m[2]}-${+m[3]}`); }
  { const m = t.match(/^(\d{1,2})[./](\d{1,2})(?:[./](\d{2,4}))?$/); if (m && +m[2] >= 1 && +m[2] <= 12 && +m[1] >= 1 && +m[1] <= 31) { let y = m[3] ? +m[3] : 0; if (y && y < 100) y += 2000;
      if (!y) { y = now.getFullYear(); if (new Date(y, +m[2] - 1, +m[1]) < new Date(now.getFullYear(), now.getMonth(), now.getDate() - 14)) y++; } return pkDateWords(`${y}-${+m[2]}-${+m[1]}`); } }
  /* «12 феврвля», «12 февр», «12 Февраля 2027» — месяц по словарю с допуском на опечатку */
  { const m = t.match(/^(\d{1,2})\s+([а-я]+)\.?(?:\s+(\d{4}))?(?:\s*(?:г|года?)\.?)?$/); if (m) { const w = m[2], mi = MON_G.findIndex(x => x.startsWith(w) && w.length >= 3) >= 0 ? MON_G.findIndex(x => x.startsWith(w)) : MON_G.findIndex(x => lev(x, w) <= 2);
      if (mi >= 0) return `${+m[1]} ${MON_G[mi]}${m[3] && +m[3] !== now.getFullYear() ? ' ' + m[3] : ''}`; } }
  return t0; };
const pkTimeWords = v => String(v || '').trim().toLowerCase().replace(/^в\s+/, '').replace(/(^|\s)полдень(?=\s|$)/g, '$112:00').replace(/(^|\s)полночь(?=\s|$)/g, '$10:00')
  .replace(/(\d{1,2})(?:[:.](\d{2}))?\s*(утра|дня|вечера|ночи)/g, (_, h, mm, p) => { let x = +h; if ((p === 'дня' || p === 'вечера') && x < 12) x += 12; if (p === 'ночи' && x === 12) x = 0; return `${x}:${mm || '00'}`; })
  .replace(/^с\s+/, '').replace(/\s+(?:до|по)\s+/, '–');
const pkTimeFix = v => { const raw = String(v || '').trim(), t = pkTimeWords(raw), one = x => { const m = x.match(/^(\d{1,2})(?:[:.\s-]?(\d{2}))?$/); return m && +m[1] < 24 && (+m[2] || 0) < 60 ? `${+m[1]}:${m[2] || '00'}` : null; };
  const parts = t.replace(/\s*(?:до|—|–|-)\s*(?=\d)/, '|').split('|').map(x => one(x.trim()));
  return parts.length && parts.every(Boolean) ? parts.join('–') : raw; };
const pkVague = v => /весн|лет|осен|зим|конц|начал|середин|уточня|позже|скоро|объяв|tba|tbd|весь день|вечером|утром|днём|днем/i.test(String(v || ''));
/* не распознал код — одно поле уходит модели коротким запросом (она знает сегодняшнюю дату); не вышло — остаётся как есть, а замечание подскажет */
const pkFieldAI = async (k, v) => { const st = G.llmSettings(); if (!(st.mode === 'api' && st.key) || !String(v || '').trim() || pkVague(v)) return '';
  const today = new Date().toLocaleDateString('ru-RU', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'});
  try { const j = await G.ask(k === 'when' ? 'Дата' : 'Время', `Приведи запись ${k === 'when' ? 'даты события к виду «12 февраля» (год — только если не текущий; несколько дат — через «; »)' : 'времени события к виду «9:00» или «9:00–12:00»'}. Сегодня: ${today}. Не угадывай: если из записи нельзя понять точно — верни пустую строку.
Верни только JSON: {"value": ""}

ЗАПИСЬ: ${v}`, {noManual: true}); const r = String((j && j.value) || '').trim(); return r && r.length <= 60 ? r : ''; } catch (err) { return ''; } };
const pkFieldFix = (k, v) => k === 'time' ? pkTimeFix(v) : k === 'link' ? pkLinkFix(v) : k === 'when' ? pkWhenFix(v) : v;
/* приведение при выходе из поля: код, если не понял — модель; поле на это время бледное и не редактируется */
const pkNormField = async (inp, k, set) => { const v0 = inp.value, v1 = pkFieldFix(k, v0); if (v1 !== v0) { inp.value = v1; set(v1); return; }
  if (!['when', 'time'].includes(k) || !v0.trim()) return; const ok = k === 'when' ? /^\d{1,2} [а-я]+( \d{4})?(; \d{1,2} [а-я]+( \d{4})?)*$/i.test(v0.trim()) : /^\d{1,2}:\d{2}(–\d{1,2}:\d{2})?$/.test(v0.trim()); if (ok || pkVague(v0)) return;
  const L = inp.closest('label'); if (L) L.classList.add('gx-drafting'); inp.readOnly = true;
  const r = await pkFieldAI(k, v0); inp.readOnly = false; if (L) L.classList.remove('gx-drafting');
  if (r && inp.value === v0) { inp.value = r; set(r); } };
const pkCal = (k, f) => k === 'when' ? `<button class="ib pk-cal" type="button" data-cal aria-label="Выбрать дату" title="Выбрать дату">${sd('Calendar', '📅')}</button><input type="date" class="pk-dt" tabindex="-1" aria-hidden="true">` : '';
const pkBindFields = (root, f, after) => {
  root.querySelectorAll('[data-fk]').forEach(x => x.addEventListener('change', () => { const k = x.dataset.fk; pkNormField(x, k, v => { f[k] = v.trim(); after(); }); f[k] = pkFieldFix(k, x.value).trim(); x.closest('label').classList.toggle('bad', k === 'link' && pkLinkBad(f[k])); after(); }));
  root.querySelectorAll('[data-cal]').forEach(b => { const d = b.nextElementSibling, inp = b.parentElement.querySelector('[data-fk]');
    b.onclick = () => { try { d.showPicker(); } catch (err) { d.focus(); d.click(); } };
    d.onchange = () => { const w = pkDateWords(d.value); if (!w) return; inp.value = w; f.when = w; inp.closest('label').classList.remove('bad'); after(); }; }); };
const pkIssues = D => { const f = D.facts, L = [], watch = /трансляц/i.test(f.action || '');
  ['what', 'when', 'action'].forEach(k => { if (!f[k]) L.push(['err', FSTORY[k], 'f-' + k]); });
  if (!f.place && f.format !== 'Онлайн' && !watch) L.push(['err', FSTORY.place, 'f-place']);
  if (pkLinkBad(f.link)) L.push(['err', 'Гость не откроет ссылку — проверьте адрес, он начинается с https://', 'f-link']);
  if (watch && !f.link) L.push(['err', 'Гость не сможет посмотреть трансляцию — нужна ссылка', 'f-link']);
  if (pkPast(f.when) && !watch) L.push(['err', 'Дата прошла — проверьте дату или выберите «Смотреть трансляцию»', 'f-when']);
  if (f.what && !EV_TYPE.test(f.what)) L.push(['rec', 'Гостю будет сложно найти страницу: из названия не ясно, что это за событие — добавьте тип: «Вебинар: …», «Конференция …»', 'f-what']);
  D.answers.filter(a => a.k === 'next' && pkLines(a).some(l => /^\s*\[кнопка\]/i.test(l)) && !pkLines(a).some(l => /https?:\/\/|\|\s*\S/.test(l))).forEach(a => L.push(['err', 'Гость нажмёт кнопку баннера, а она никуда не ведёт — добавьте ссылку', 'a-' + a.id]));
  /* факт противоречит ответу: другая дата в ответах */
  const d0 = (f.when.match(new RegExp(`\\d{1,2}\\s+(${MONTHS})`, 'i')) || [])[0];
  if (d0) D.answers.forEach(a => pkLines(a).filter(l => /пройд|состоит|начал|старт|дата|перенес|встреч|мероприят|событ/i.test(l)).forEach(l => { const d = (l.match(new RegExp(`\\d{1,2}\\s+(${MONTHS})`, 'i')) || [])[0]; if (d && d.toLowerCase() !== d0.toLowerCase() && !f.when.toLowerCase().includes(d.toLowerCase())) L.push(['err', `Дата в ответе «${d}» не совпадает с датой в «Главном» — проверьте`, 'a-' + a.id]); }));
  if (D.left.some(x => !x.done && x.reason !== 'internal')) L.push(['rec', 'Часть материала никуда не попала — решите, нужна ли она гостю', 'pkLeft']);
  return L; };
const chat = () => {
  if (!PK) { const d = G.ls.get('intakeDraft', null); PK = {text: (d && d.text) || '', D: null, wait: ''}; }
  document.body.classList.remove('gx', 'gx-pv');
  const S = PK, H = `<header class="hd"><button class="ib round" id="cBack" aria-label="Назад">${I.back}</button><div class="ch-t"><b>${S.D ? 'Что узнает гость' : 'Новая страница'}</b></div><button class="ib round" id="cMenu" aria-label="Настройки">${I.menu}</button></header>`;
  if (S.wait && S.D && S.building) { document.body.classList.add('gx', 'gx-pv'); S.t0 = S.t0 || Date.now();
    $app.innerHTML = `<div class="gx-w pk-w pk-run"><main id="pkWire"><div id="pkWb">${pkWire(S.D.facts, S.D, true)}</div></main><span id="pkSec" hidden></span><div class="gx-fl"><div class="gx-fl-l"><button class="gx-fb" id="cBack" aria-label="Все страницы" title="Все страницы">${gxIc.home}</button></div></div></div>`;
    const sec = $app.querySelector('#pkSec'), t0 = S.t0, tm = setInterval(() => { if (!sec.isConnected) return clearInterval(tm); sec.textContent = ' · ' + Math.round((Date.now() - t0) / 1000) + ' с'; }, 1000);
    $app.querySelector('#cBack').onclick = () => { PK = null; go('home'); }; return; }
  if (S.wait) { $app.innerHTML = `${H}<main class="ch cr"><div class="pk-wait"><span class="spin"></span><p>${e(S.wait)}<small id="pkSec"></small></p></div></main>`;
    const sec = $app.querySelector('#pkSec'), t0 = Date.now(), tm = setInterval(() => { if (!sec.isConnected) return clearInterval(tm); sec.textContent = ' · ' + Math.round((Date.now() - t0) / 1000) + ' с'; }, 1000);
    $app.querySelector('#cBack').onclick = () => { PK = null; go('home'); }; $app.querySelector('#cMenu').onclick = settings; return; }
  if (!S.D) { $app.innerHTML = `${H}<main class="ch cr"><p class="cr-q">Расскажите о мероприятии: вставьте всё, что есть — бриф, письмо, программу. Если пока только идея — опишите её парой фраз.</p>
      <textarea class="ta cr-text" id="pkMat" rows="10" placeholder="Например: бизнес-завтрак для малого бизнеса про экспорт, 12 февраля, Москва, бесплатно">${e(S.text)}</textarea><p class="hint err" id="pkErr"></p></main>
    <div class="dock ch-dock pk-dock"><button class="pill grad" id="pkGo">Собрать черновик</button></div>`;
    const m = $app.querySelector('#pkMat'); m.oninput = () => { S.text = m.value; pkSave(); };
    $app.querySelector('#cBack').onclick = () => { PK = null; G.ls.set('intakeDraft', null); go('home'); }; $app.querySelector('#cMenu').onclick = settings;
    $app.querySelector('#pkGo').onclick = pkIntake; return; }
  pkAnswers(H);
};
/* запрос 1: разбор материалов. Модель не ответила — черновик из кода: материал целиком одним ответом, факты пустые */
const pkIntake = async () => { const S = PK; if (!S.text.trim()) { $app.querySelector('#pkMat').focus(); return; }
  S.wait = 'Разбираю материалы'; chat(); let j = null;
  for (let k = 0; k < 2 && !j; k++) { try { j = await G.ask('Разбор материалов', G.fill(G.prompt('intake').text, {'материалы': S.text.trim(), 'сегодня': new Date().toLocaleDateString('ru-RU', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'})}), {noManual: true}); if (!j || !j.facts) j = null; }
    catch (err) { if (err.message === 'cancel') { S.wait = ''; return chat(); } if (k) toast('Модель не ответила (' + err.message + ') — черновик без разбора.'); } }
  if (PK !== S) return;
  S.D = j ? pkNorm(j) : pkNorm({answers: [{k: 'own', q: 'Что ещё важно знать?', lines: S.text.trim().split('\n'), from: 'materials'}]});
  if (!S.D.facts.action) S.D.facts.action = 'Зарегистрироваться';
  S.wait = ''; pkSave(); chat(); scrollTo(0, 0); };
/* чипы — вопросы гостя без ответа, по важности для решения прийти; удалил карточку — чип вернулся */
const pkAsks = () => { const D = PK.D, has = q => D.answers.some(a => a.q.toLowerCase() === q.toLowerCase()), fit = k => !(k === 'place_how' && D.facts.format === 'Онлайн');
  /* вопросы — из запаса модели, про пробелы этого события; общие вопросы по этапам — только если запаса нет (без модели) */
  const pool = (D.asks || []).filter(a => fit(a.k) && !has(a.q));
  if (pool.length) return pool.slice(0, D.askN || 4);
  return Object.entries(QOF).filter(([k]) => k !== 'faq' && k !== 'next' && fit(k) && !D.answers.some(a => a.k === k)).map(([k, q]) => ({q, k, base: 1})).sort((x, y) => (KSTAGE[x.k] ?? 8) - (KSTAGE[y.k] ?? 8)).slice(0, 4); };
/* главы вопросов — от третьего лица: что нужно гостю, а не «вопрос анкеты» */
const K3 = {value: 'Зачем идти гостю', program: 'Что будет в программе', speakers: 'Кто выступает', place_how: 'Как гостю добраться и пройти', for_whom: 'Кому подойдёт', price_includes: 'Сколько стоит участие', faq: 'Что ещё спросит гость', partners: 'Кто партнёры', proof: 'Что говорят участники', next: 'Что дальше'};
/* название вопроса одно и то же в списке предложенных и в аккордеоне: конкретный вопрос — как есть, общий вопрос этапа — от третьего лица */
const qName = a => { const q = String(a.q || '').trim(); return a.k !== 'own' && K3[a.k] && (!q || q === QOF[a.k]) ? K3[a.k] : q; };
/* набросок до сборки: первый экран и целевое действие — то, что уже известно; середина — пара строк-заглушек. Без цвета и картинок */
const pkWire = (f, D, run) => { const L = (w, k = '') => `<i class="${k}" style="width:${Math.round(w)}%"></i>`, len = x => String(x || '').length;
  /* середина — одна заглушка: ответы набросок не меняют, только «Главное» */
  const mid = [];
  const hero = (f.what ? L(Math.min(78, 30 + len(f.what) * 1.1), 'h') + (len(f.what) > 34 ? L(Math.min(60, (len(f.what) - 34) * 1.6 + 20), 'h') : '') : L(55, 'h e'))
    + ['when', 'time', 'place'].filter(k => f[k]).map((k, i) => L([34, 22, 46][i])).join('') + (f.action ? '<b class="pw-pill"></b>' : '<b class="pw-pill e"></b>');
  const groups = mid.length ? mid.map(a => { const n = Math.min(6, pkLines(a).length); return `<div class="pw-g">${L(28, 'm')}${Array.from({length: n}, (_, i) => L([88, 72, 80, 64, 76, 58][i])).join('')}</div>`; }).join('')
    : `<div class="pw-g">${L(28, 'm e')}${L(80, 'e')}${L(64, 'e')}</div>`;
  return `<div class="pw${run ? ' run' : ''}"><section class="pw-hero">${hero}</section><section class="pw-mid">${groups}</section><section class="pw-cta">${L(30, 'm')}${f.action ? '<b class="pw-pill"></b>' : '<b class="pw-pill e"></b>'}</section></div>`; };
const pkAnswers = H => { const S = PK, D = S.D, f = D.facts, P = S.tried ? pkProblems() : pkProblems().filter(x => x[0] === 'rec' || /запутается/.test(x[1])), asks = pkAsks();
  const F = (k, label, ph, wide) => `<label class="${wide ? 'wide' : ''} ${S.tried && P.some(x => x[2] === 'f-' + k) ? 'bad' : ''}" id="f-${k}">${label}<span class="pk-fi"><input class="in" data-fk="${k}" value="${e(f[k])}" placeholder="Например: ${ph}"${k === 'link' ? ' inputmode="url"' : ''}>${pkCal(k, f)}</span></label>`;
  /* ввод до сборки — та же панель, что у редактора: Главное, вопросы гостя главами, чипы новых вопросов; справа — набросок страницы */
  const rb = !!(S.re && S.page), open = S.open || 'main', G3 = qName;
  const fOk = ['what', 'when', 'action'].every(k => String(f[k] || '').trim()), fBad = P.filter(x => x[0] === 'err').length;
  const chap = (id, title, stat, body, hx) => `<section class="gx-c${open === id ? ' on' : ''}${open === id && hx ? ' hx' : ''}" data-pc="${id}"><button class="gx-ch" data-pch="${id}" aria-expanded="${open === id}"><b>${title}</b>${stat}${gxIc.cv}</button>${open === id && hx ? hx : ''}${open === id ? `<div class="gx-cb">${body}</div>` : ''}</section>`;
  const FL = (k, label, wide) => `<label class="gx-f${S.tried && P.some(x => x[2] === 'f-' + k) ? ' bad' : ''}" id="f-${k}"><span>${label}</span><input data-fk="${k}" value="${e(f[k] || '')}" placeholder=" "${k === 'link' ? ' inputmode="url"' : ''} autocomplete="off"></label>`;
  const main = (f.what || f.when ? '' : `<div class="gx-chips"><button class="gx-chip" id="pkSample">Заполнить примером</button></div>`)
    + FL('what', 'Что за событие') + gxR2(FL('when', 'Когда'), FL('time', 'Во сколько'))
    + gxSel('fmt', 'Формат', ['Офлайн', 'Онлайн', 'Офлайн и онлайн'].map(x => [x, x]), f.format)
    + (f.format === 'Онлайн' ? '' : FL('place', 'Где'))
    + gxSel('act', 'Что сделать гостю', ACT3.map(x => [x, x]), f.action, {id: 'f-action', bad: S.tried && P.some(x => x[2] === 'f-action')})
    + FL('link', linkLabel(f.action));
  const ans = (a, i) => `<label class="gx-f ta nl clr"><textarea data-l="${i}" placeholder="Напишите ответ гостю" rows="${Math.max(3, pkLines(a).length + 1)}">${e(a.lines.join('\n'))}</textarea></label>`
    + `<div class="gx-tc"><button class="gx-chip sm" data-ai="${i}">${gxIc.ai}${pkLines(a).length ? 'Дописать' : 'Предложить ответ'}</button>${a.prev ? `<button class="gx-chip sm" data-undo="${i}">${svgI(gxIc.reset)}Вернуть</button>` : ''}</div>`
    ;
  const left = D.left.filter(x => !x.done);
  $app.innerHTML = `<aside class="gx-p pk-p" id="gxP" aria-label="Вопросы"><div class="gx-top">${rb ? `<button class="gx-ib" id="cBack" aria-label="Отменить и вернуться" title="Отменить">${gxIc.back}</button><h1>Вопросы и пересборка</h1><button class="gx-ib" id="cX" aria-label="Скрыть панель" title="Скрыть панель — посмотреть страницу">${gxIc.side}</button>`
      : `<button class="gx-ib" id="cBack" aria-label="Все страницы" title="Все страницы">${gxIc.home}</button><h1>${e(f.what || 'Новая страница')}</h1>`}</div>
    <div class="gx-acc">${chap('main', 'Главное', fBad && S.tried ? gxStat(0, fBad, 1) : gxStat(fOk), main)}
      ${D.answers.map((a, i) => chap('a-' + a.id, e(G3(a) || 'Свой вопрос'), gxStat(pkLines(a).length), ans(a, i), gxHx('del', i, 'Убрать вопрос', gxIc.del))).join('')}
      ${left.length ? chap('left', 'Не вошло', `<span class="gx-n">${left.length}</span>`, D.left.map((x, i) => x.done ? '' : `<div class="gx-iss ck" data-lin="${i}" role="button" tabindex="0" title="Вернуть вопросом"><i></i><span><b>${x.reason === 'internal' ? 'Внутреннее.' : x.reason === 'extra' ? 'Гостю не нужно.' : 'Не нашлось места.'}</b> ${e(String(x.text || (x.a && pkLines(x.a).join(' ')) || '').slice(0, 160))}</span><button class="gx-x" data-lout="${i}" aria-label="Убрать" title="Убрать">✕</button></div>`).join('')) : ''}
      <div class="pk-asks">${asks.length ? `<div class="pk-ql">${asks.map((a, i) => `<button class="pk-q" data-ask="${i}">${svgI(gxIc.plus)}<span>${e(qName(a))}</span></button>`).join('')}</div>` : ''}
        <div class="pk-qb"><button class="gx-chip sm" id="pkMore" ${D.noMore ? 'disabled' : ''}>${D.noMore ? 'Больше вопросов нет' : gxIc.ai + 'Ещё вопросы'}</button><button class="gx-chip sm" id="pkFree">${svgI(gxIc.plus)}Пустой блок</button></div></div>
      <p class="hint err" id="pkErr"></p></div>
    <div class="gx-ft"><button class="gx-go" id="pkBuild">${rb ? 'Пересобрать страницу' : 'Собрать страницу'}</button></div></aside>
    ${rb && PKPG && PKPG.id === S.page ? `<div class="gx-w pk-w"><main id="eMain" class="pk-pvw">${sheetHTML(PKPG, true)}</main></div>` : `<div class="gx-w pk-w"><main id="pkWire"><div id="pkWb">${pkWire(f, D)}</div></main></div>`}`;
  { const M = $app.querySelector('.pk-pvw'); if (M) { fitCv(M); requestAnimationFrame(() => fitCv(M)); } }
  document.body.classList.add('gx'); document.body.classList.remove('gx-pv');
  $app.querySelectorAll('[data-pch]').forEach(b => b.onclick = () => { S.open = open === b.dataset.pch ? '-' : b.dataset.pch; chat(); });
  { const sm = $app.querySelector('#pkSample'); if (sm) sm.onclick = () => { Object.assign(f, {what: 'Бизнес-завтрак «Экспорт без страха»', when: '12 февраля', time: '9:00–11:00', format: 'Офлайн', place: 'Москва, Тверская, 1', action: 'Зарегистрироваться'}); pkSave(); chat(); }; }
  { const cx = $app.querySelector('#cX'); if (cx) cx.onclick = () => { const id = S.page; PK = null; GX.pv = true; go('edit', id); }; }
  $app.querySelector('#gxP').addEventListener('input', () => setTimeout(() => { const w = $app.querySelector('#pkWb'); if (w) w.innerHTML = pkWire(f, D); }, 0));
  $app.querySelectorAll('[data-fk]').forEach(x => x.addEventListener('input', () => { if (x.dataset.fk === 'what' && !rb) { const h = $app.querySelector('.gx-top h1'); if (h) h.textContent = x.value || 'Новая страница'; } }));
  const redraw = () => { pkSave(); chat(); }, focusA = id => setTimeout(() => { const c = $app.querySelector(`[data-pc="a-${id}"]`); if (c) { c.scrollIntoView({block: 'nearest', behavior: 'smooth'}); const t = c.querySelector('textarea'); if (t) setTimeout(() => t.focus({preventScroll: true}), 200); } }, 30);
  { const cm = $app.querySelector('#cMenu'); if (cm) cm.onclick = settings; }
  $app.querySelector('#cBack').onclick = () => { pkSave(); const id = PK && PK.re && PK.page; PK = null; if (id) { GX.pv = false; go('edit', id); } else go('home'); };
  $app.querySelectorAll('[data-fk]').forEach(x => x.oninput = () => { f[x.dataset.fk] = x.dataset.fk === 'price' ? pkPrice(x.value) : x.value.trim(); x.closest('label').classList.remove('bad'); pkSave(); });
  pkBindFields($app, f, pkSave);
  $app.querySelectorAll('[data-fmt]').forEach(b => b.onclick = () => { f.format = b.dataset.fmt; redraw(); });
  $app.querySelectorAll('[data-act]').forEach(b => b.onclick = () => { f.action = b.dataset.act; redraw(); });
  $app.querySelectorAll('[data-q]').forEach(x => x.oninput = () => { D.answers[+x.dataset.q].q = x.value; pkSave(); });
  $app.querySelectorAll('[data-l]').forEach(x => x.oninput = () => { const a = D.answers[+x.dataset.l]; a.lines = x.value.split('\n'); if (a.from === 'draft') a.from = 'user'; if (a.prev) { delete a.prev; const u = $app.querySelector(`[data-undo="${x.dataset.l}"]`); if (u) u.remove(); } pkSave(); });
  $app.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { D.answers.splice(+b.dataset.del, 1); redraw(); });
  $app.querySelectorAll('[data-ask]').forEach(b => b.onclick = () => { const q = asks[+b.dataset.ask], a = {k: q.k, q: q.q, lines: [...(q.lines || [])], from: (q.lines || []).length ? 'draft' : 'user', id: pkUid()}; D.answers.push(a); S.open = 'a-' + a.id; redraw(); focusA(a.id); });
  $app.querySelectorAll('[data-lin]').forEach(b => b.onclick = () => { const x = D.left[+b.dataset.lin]; x.done = true; D.answers.push(x.a ? {...x.a, from: 'user', id: pkUid()} : {k: 'own', q: 'Что ещё важно знать?', lines: [x.text], from: 'materials', id: pkUid()}); redraw(); });
  $app.querySelectorAll('[data-lout]').forEach(b => b.onclick = ev => { ev.stopPropagation(); D.left[+b.dataset.lout].done = true; redraw(); });
  $app.querySelectorAll('[data-to]').forEach(b => b.onclick = () => { const c = document.getElementById(b.dataset.to); if (!c) return; c.scrollIntoView({block: 'center', behavior: 'smooth'}); const x = c.querySelector('input,textarea'); if (x) setTimeout(() => x.focus({preventScroll: true}), 300); });
  const ctx = () => JSON.stringify({facts: {...f, price: pkPriceText(f.price)}, profile: D.profile || undefined, answers: D.answers.map(a => ({q: a.q, lines: pkLines(a)}))}, null, 1);
  /* «Дописать»: берёт то, что сейчас в поле; поле на время работы бледное и не редактируется; результат можно вернуть */
  $app.querySelectorAll('[data-ai]').forEach(b => b.onclick = async () => { const a = D.answers[+b.dataset.ai], ta = $app.querySelector(`[data-l="${b.dataset.ai}"]`); if (ta) { a.lines = ta.value.split('\n'); ta.readOnly = true; ta.closest('label').classList.add('gx-drafting'); }
    const had = pkLines(a).length, prev = [...(a.lines || [])]; b.disabled = true; b.innerHTML = '<span class="gx-dots"><i></i><i></i><i></i></span>';
    try { const j = await G.ask(had ? 'Дописать ответ' : 'Предложить ответ', G.fill(G.prompt('answer').text, {'задача': had ? 'Дополни и улучши ответ автора на вопрос гостя, не теряя его фактов.' : 'Предложи ответ на вопрос гостя по фактам и другим ответам автора.', 'данные': ctx() + '\n\nМатериалы автора:\n' + String(S.text || '').slice(0, 6000) + '\n\nВопрос гостя: ' + a.q + '\nТекущий ответ:\n' + (pkLines(a).join('\n') || '(пусто)')}), {noManual: true});
      /* модели отвечают по-разному: список строк, одна строка с переносами, другое имя поля */
      const raw = j && (j.lines ?? j.answer ?? j.text ?? j.lines_ ?? (Array.isArray(j) ? j : null)), L = (Array.isArray(raw) ? raw : typeof raw === 'string' ? raw.split(/\n+/) : []).map(x => String(typeof x === 'object' && x ? x.text || x.line || '' : x).replace(/^\s*[-•]\s*/, '').trim()).filter(Boolean);
      if (L.length) { a.prev = prev; a.lines = L; a.from = 'draft'; }
      else toast(had ? 'Модель не нашла, что добавить' : 'Модели не хватило фактов — напишите пару слов, и она дополнит'); }
    catch (err) { if (err.message !== 'cancel') toast(err.message); }
    redraw(); });
  /* пустой блок — свободный текст без вопроса: модель поставит его по смыслу */
  $app.querySelector('#pkFree').onclick = () => { const a = {k: 'own', q: 'Свободный блок', lines: [], from: 'user', id: pkUid()}; D.answers.push(a); S.open = 'a-' + a.id; redraw(); focusA(a.id); };
  $app.querySelectorAll('[data-undo]').forEach(b => b.onclick = () => { const a = D.answers[+b.dataset.undo]; if (a && a.prev) { a.lines = a.prev; delete a.prev; a.from = 'user'; redraw(); } });
  $app.querySelector('#pkMore').onclick = async () => { const b = $app.querySelector('#pkMore');
    /* сначала — из запаса разбора, без запроса */
    { const has = q => D.answers.some(a => a.q.toLowerCase() === q.toLowerCase()), left0 = (D.asks || []).filter(a => !has(a.q)).length; if (left0 > (D.askN || 4)) { D.askN = (D.askN || 4) + 4; return redraw(); } } b.disabled = true; b.innerHTML = '<span class="gx-dots"><i></i><i></i><i></i></span>';
    try { const j = await G.ask('Ещё вопросы гостя', G.fill(G.prompt('guestq').text, {'данные': ctx() + '\n\nМатериалы автора:\n' + String(S.text || '').slice(0, 6000) + '\n\nУже предлагались:\n' + [...D.asks.map(a => a.q), ...Object.values(QOF), ...D.answers.map(a => a.q)].join('\n')}), {noManual: true});
      const add = (Array.isArray(j && j.asks) ? j.asks : []).filter(a => a && a.q).map(a => ({q: String(a.q).trim(), k: KSTAGE[a.k] != null || a.k === 'faq' ? a.k : 'own'})).filter(a => !D.asks.some(x => x.q === a.q));
      if (!add.length) D.noMore = true; D.asks.push(...add); D.askN = (D.askN || 4) + 4; }
    catch (err) { if (err.message !== 'cancel') toast(err.message); }
    redraw(); };
  $app.querySelector('#pkBuild').onclick = pkBuild;
};
/* план страницы — код: ответы по весу и по пути гостя; модель пишет только текст блоков */
/* второе действие гостя: материалы самого события (презентация, запись, чек-лист, слайды) со ссылкой — не баннер «что ещё»,
   а второстепенная кнопка в первом экране рядом с главной. «Скачать» без предмета — дописываем предмет из заголовка */
const MAT = [[/презентац/i, 'презентацию'], [/слайд/i, 'слайды'], [/чек-?лист/i, 'чек-лист'], [/конспект/i, 'конспект'], [/материал/i, 'материалы'], [/гайд|руководств/i, 'гайд'], [/запис/i, 'запись'], [/трансляц/i, 'трансляцию']];
const pkAct2 = L => { const all = L.join(' '), bl = L.find(l => /^\s*\[кнопка\]/i.test(l)) || ''; const [lb, href] = bl.replace(/^\s*\[кнопка\]\s*/i, '').split('|').map(x => (x || '').trim());
  const head = L.filter(l => l !== bl).slice(0, 1).join(' '), m = MAT.find(([re]) => re.test(head) || re.test(lb)); if (!m || !href || !/^https?:\/\//i.test(href)) return null;
  if (/академи|курс|счёт|счет|подписк|продукт/i.test(head) && !MAT.slice(0, 6).some(([re]) => re.test(head))) return null;
  const verb = (lb || 'Скачать').split(/\s+/)[0], label = lb && lb.split(/\s+/).length > 1 ? lb : `${verb} ${m[1]}`;
  return label.length <= 24 ? {label: label[0].toUpperCase() + label.slice(1), href} : null; };
const PK_GROUP = {for_whom: 'use', value: 'use', proof: 'trust', partners: 'trust'};
const pkPlan = D => { const blocks = [], short = [], meta = {line: [], who: '', banners: []};
  /* несколько ответов «Мне ли это?» — один: смысл один, повторять его в разных блоках нельзя */
  const whos = D.answers.filter(a => a.k === 'for_whom' && pkLines(a).length), list = whos.length > 1 ? [{...whos[0], lines: whos.flatMap(pkLines)}, ...D.answers.filter(a => a.k !== 'for_whom')] : D.answers;
  list.forEach(a => { const L = pkLines(a); if (!L.length) return; const len = L.join(' ').length;
    /* прошедшее событие и «следующее — оставьте почту»: это не баннер, а второе действие — форма «Узнать о следующем» */
    if (a.k === 'price_includes') { meta.price = L.join(' ').slice(0, 160); return; } /* цена — строка в блоке действия, не раздел */
    if (a.k === 'next') { const x = !meta.act2 && pkAct2(L); if (x) { meta.act2 = {...x, aid: a.id}; return; } meta.banners.push(Object.assign(L, {aid: a.id})); return; } /* баннер — словами автора, после регистрации: «что ещё», когда главное решение принято или гость решил не идти */
    if (/длится|продолжительн/i.test(a.q) && L.length === 1 && len < 40) { meta.line.push(L[0]); return; }
    if (a.k === 'for_whom' && L.length === 1 && len <= 140) { meta.who = L[0]; return; }
    if (!KOWN.includes(a.k) && (a.k === 'faq' || (L.length === 1 && len <= 140))) { short.push(a); return; }
    const timed = L.filter(l => /^\s*\d{1,2}[:.]\d{2}/.test(l)).length * 2 >= L.length;
    const shape = (a.k === 'program' && timed) || a.form === 'time' ? 'time' : a.k === 'speakers' || a.form === 'people' ? 'people' : a.form === 'text' ? 'text' : L.length > 1 || ['list', 'numbers'].includes(a.form) ? 'cards' : 'text';
    /* блок — этап пути гостя, а не вопрос: «кому» и «зачем» — один блок пользы, спикеры и отзывы с партнёрами — доверие */
    const g = PK_GROUP[a.k], same = g && blocks.find(x => PK_GROUP[x.k] === g && x.shape !== 'time' && shape !== 'time' && x.shape !== 'people' && shape !== 'people');
    if (same) { same.from.push({q: a.q, lines: L}); same.aids.push(a.id); same.shape = 'cards'; same.stage = Math.min(same.stage, KSTAGE[a.k] ?? 8); return; }
    blocks.push({id: 'b' + blocks.length, k: a.k, title: KSEC[a.k] || a.q.replace(/\?$/, ''), shape, from: [{q: a.q, lines: L}], aids: [a.id], stage: KSTAGE[a.k] ?? 8}); });
  /* один короткий ответ — не отдельный блок вопросов, а строка в ближайшем по смыслу блоке */
  if (short.length === 1 && blocks.length) { const b0 = blocks[blocks.length - 1]; b0.from.push({q: short[0].q, lines: pkLines(short[0])}); b0.aids.push(short[0].id); short.length = 0; }
  if (short.length) blocks.push({id: 'faq', k: 'faq', title: 'Вопросы и ответы', shape: 'faq', from: short.map(a => ({q: a.q, lines: pkLines(a)})), aids: short.map(a => a.id), stage: 9});
  blocks.sort((x, y) => x.stage - y.stage);
  return {blocks, meta}; };
/* план страницы по пути гостя: модель решает по смыслу (что объединить, что главное, что в вопросы, что лишнее), код проверяет и ничего не теряет.
   Без модели или при сбое — план кодом (pkPlan). Этапы и роли — из сценария «Свободный» (cjm) */
const CJM = () => G.scenario('free').cjm || [];
const ROLE_STAGE = () => { const o = {}; CJM().forEach((c, i) => c.roles.forEach(r => { o[r] = i + 1; })); return o; };
const pkGoal = f => /заявк/i.test(f.action || '') ? 'оставили заявку' : /трансляц|запис/i.test(f.action || '') ? 'посмотрели событие' : /узнать/i.test(f.action || '') ? 'подписались на новости о событии' : 'зарегистрировались';
const pkOwnA = a => a.k === 'own' || a.from === 'user';
const pkShape = (role, L) => role === 'program' && L.filter(l => /^\s*\d{1,2}[:.]\d{2}/.test(l)).length * 2 >= L.length ? 'time' : role === 'speakers' ? 'people' : role === 'faq' ? 'faq' : L.length > 1 ? 'cards' : 'text';
/* вид блока из плана → вид шаблона (как в «Макете») и форма черновика */
const PVIEW = {cards: 'cards', list: 'list', steps: 'list', people: 'cards', numbers: 'numbers', chess: 'chess', text: 'text', faq: 'faq'};
const PSHAPE = {steps: 'time', people: 'people', faq: 'faq', text: 'text'};
/* сколько блоков уместно — от того, что прислал автор: идея — дописать до 4–5, готовый текст — по его разделам */
const pkSize = D => { const n = String((PK && PK.text) || '').length, src = (D.profile || {}).source, a = D.answers.filter(x => pkLines(x).length && x.k !== 'next').length;
  return src === 'text' ? 'по разделам автора и в его порядке, обычно 4–7' : src === 'idea' || n < 400 || a < 3 ? '4–5: ответов мало — недостающие важные этапы допиши (write: true)' : a > 8 ? '5–7' : '4–6'; };
/* абзац с перечислением — в пункты: по «;» или по предложениям, если их 3 и больше */
const pkSplit = L => { if (L.length !== 1 || L[0].length < 120) return L; const t = L[0];
  let p = t.split(/;\s+/); if (p.length >= 3) return p.map(x => x.trim().replace(/[.;]$/, '')).filter(Boolean);
  p = t.match(/[^.!?]+[.!?]+(?=\s|$)/g) || []; return p.length >= 3 ? p.map(x => x.trim()) : L; };
/* программа строкой: «День 1, 15 апреля: сессия (10:00–11:30), панель (12:00–13:00), обед» — по пункту на сессию со временем,
   день — отдельным блоком программы. Иначе модель сжимает день в один пункт и время теряется */
const TMR = /\(?\b(\d{1,2}[:.]\d{2}(?:\s*[–—-]\s*\d{1,2}[:.]\d{2})?)\)?/;
const pkSessions = L => { const tc = l => (l.match(/\b\d{1,2}[:.]\d{2}\b/g) || []).length; if (!L.some(l => tc(l) >= 3) && !(L.length && L.every(l => tc(l) >= 2) && L.length >= 2)) return null;
  const cap = x => x.charAt(0).toUpperCase() + x.slice(1);
  return L.map(l => { const m = l.match(/^([^:()]{3,40}?):\s+(.+)$/), day = m && !/^\d{1,2}[:.]\d{2}/.test(l) ? m[1].trim() : '', body = day ? m[2] : l;
    const segs0 = body.split(/[,;]\s+(?![^(]*\))/).map(x => x.trim().replace(/[.;]$/, '')).filter(Boolean), segs = [];
    /* «мастер-классы в трёх залах: маркетплейсы, найм, финансы (14:00–17:00)» — перечень после двоеточия до времени — один пункт */
    for (let k = 0; k < segs0.length; k++) { let x = segs0[k]; if (/:\s/.test(x) && !TMR.test(x)) { while (k + 1 < segs0.length && !TMR.test(x)) x += ', ' + segs0[++k]; } segs.push(x); }
    const items = segs.map(sg => { const t = sg.match(TMR); if (!t) return cap(sg); const rest = sg.replace(t[0], '').replace(/\s{2,}/g, ' ').replace(/^[\s,—–-]+|[\s,—–-]+$/g, '');
      return `${t[1].replace('.', ':').replace(/\s*[–—-]\s*/, '–')} — ${cap(rest || 'Сессия')}`; });
    return {day, items}; }).filter(d => d.items.length); };
/* числа в тексте модели — только те, что есть у автора: в фактах, ответах или материалах */
const pkDigitsOk = (t, src) => (String(t).match(/\d[\d\s]*\d|\d/g) || []).map(x => x.replace(/\s/g, '')).every(x => src.replace(/\s/g, '').includes(x));
const pkPlanAI = async D => {
  const base = pkPlan(D), st0 = G.llmSettings(); if (!(st0.mode === 'api' && st0.key)) return base;
  const list = D.answers.filter(a => a.k !== 'next' && a.k !== 'price_includes' && pkLines(a).length);
  const st = ROLE_STAGE(), roles = Object.keys(st), H = HLIM(), mats = String((PK && PK.text) || '').slice(0, 8000); let j = null;
  try { j = await G.ask('Путь гостя', G.fill(G.prompt('plan').text, {'цель': pkGoal(D.facts), 'объём': pkSize(D), h1: H.title, lead: H.subtitle, 'вход': JSON.stringify({facts: D.facts, profile: D.profile || {}, answers: list.map(a => ({id: a.id, k: a.k, q: a.q, form: a.form || undefined, lines: pkLines(a), own: pkOwnA(a) || undefined})), roles: CJM().map(c => ({stage: c.stage, ask: c.ask, roles: c.roles})), materials: mats}, null, 1)}), {noManual: true}); }
  catch (err) { if (err.message === 'cancel') throw err; return base; }
  if (!j || !Array.isArray(j.blocks) || !j.blocks.length) return base;
  const str = x => String(x == null ? '' : x).trim(), byId = Object.fromEntries(list.map(a => [a.id, a])), used = new Set(), take = id => { if (!byId[id] || used.has(id)) return null; used.add(id); return byId[id]; };
  const blocks = [], faq = [], meta = {...base.meta, line: [], hero: {title: str(j.title), subtitle: str(j.subtitle), cta_title: str(j.cta_title)}};
  const mk = (role, title, A, x = {}) => { const L = A.flatMap(pkLines), v = PVIEW[x.view] ? x.view : '';
    return {id: 'b' + blocks.length, k: A[0] ? A[0].k : 'own', role, title: str(title).slice(0, 60) || (A[0] ? KSEC[A[0].k] || A[0].q.replace(/\?$/, '') : 'Раздел'), view: v, alt: (Array.isArray(x.alt) ? x.alt : []).filter(y => PVIEW[y]),
      n: Math.max(0, Math.min(12, +x.n || 0)), main: str(x.main).slice(0, 160), write: !!x.write, shape: v ? PSHAPE[v] || 'cards' : pkShape(role, L), from: A.map(a => ({q: a.q, lines: pkLines(a)})), aids: A.map(a => a.id), stage: st[role] || 5}; };
  j.blocks.forEach(x => { if (!x) return; const A = (Array.isArray(x.aids) ? x.aids : []).map(take).filter(Boolean); if (A.length || (x.write && str(x.title))) blocks.push(mk(roles.includes(x.role) ? x.role : 'block', x.title, A, x)); });
  /* программа со временем и спикеры — всегда свои разделы: внутри другого блока они теряют свой шаблон (шаги, люди) */
  for (const bl of [...blocks]) { if (bl.aids.length < 2) continue;
    bl.aids.slice().forEach(id => { const a = byId[id]; if (!a || !['program', 'speakers'].includes(a.k)) return; const L = pkLines(a); if (a.k === 'program' && !(L.filter(l => /^\s*\d{1,2}[:.]\d{2}/.test(l)).length * 2 >= L.length)) return;
      bl.aids = bl.aids.filter(x => x !== id); bl.from = bl.aids.map(x => ({q: byId[x].q, lines: pkLines(byId[x])})); blocks.push(mk(a.k === 'program' ? 'program' : 'speakers', KSEC[a.k], [a], {view: a.k === 'program' ? 'steps' : 'people', n: L.length})); }); }
  /* условия участия коротко («бесплатно») — строка в блоке действия, а не раздел */
  for (let i = blocks.length - 1; i >= 0; i--) { const bl = blocks[i], t = bl.from.flatMap(f => f.lines).join(' '); if (bl.role === 'pricing' && t.length <= 160 && bl.aids.length) { meta.price = meta.price || t; blocks.splice(i, 1); } }
  /* «кому подойдёт» одной строкой — не отдельный текстовый блок (он был первым на каждой странице), а подзаголовок первого экрана */
  for (let i = blocks.length - 1; i >= 0; i--) { const bl = blocks[i], L = bl.from.flatMap(f => f.lines); if (bl.role === 'audience' && !bl.write && L.length === 1) { if (L[0].length <= H.subtitle) { meta.hero.subtitle = L[0]; blocks.splice(i, 1); } else if (!bl.view || bl.view === 'text') { bl.view = 'chess'; bl.alt = ['cards', 'text']; } } }
  /* вопросы — одним разделом: блок вопросов из плана сливается с общим списком */
  for (let i = blocks.length - 1; i >= 0; i--) { const bl = blocks[i]; if (bl.role === 'faq' || bl.view === 'faq') { bl.aids.forEach(id => { const a = byId[id]; if (a) faq.push(a); }); blocks.splice(i, 1); } }
  (Array.isArray(j.line) ? j.line : []).forEach(id => { const a = byId[id], L = a ? pkLines(a) : []; if (a && !used.has(id) && L.length === 1 && L[0].length <= 40) { used.add(id); meta.line.push(L[0]); } });
  /* вопросы: ответ автора — по id; вопрос с ответом от модели — только если все числа ответа есть у автора */
  const srcAll = JSON.stringify(D.facts) + ' ' + list.map(a => pkLines(a).join(' ')).join(' ') + ' ' + mats;
  (Array.isArray(j.faq) ? j.faq : []).forEach((x, i) => { const id = typeof x === 'string' ? x : x && x.aid; if (id) { const a = take(id); if (a) faq.push(a); return; }
    const q = str(x && x.q), an = str(x && x.a); if (q && an && an.length <= 300 && pkDigitsOk(an, srcAll)) faq.push({id: 'fq' + i, k: 'faq', q, lines: [an], synth: 1}); });
  const drop = []; (Array.isArray(j.drop) ? j.drop : []).forEach(x => { const a = byId[x && x.aid]; if (!a || used.has(a.id) || pkOwnA(a)) return; used.add(a.id); drop.push({a, why: str(x.why)}); });
  /* ничего не теряется молча: ответ, о котором модель забыла, — короткий в вопросы, длинный — своим блоком */
  list.filter(a => !used.has(a.id)).forEach(a => { const L = pkLines(a); if (L.length === 1 && L[0].length <= 140 && !['program', 'speakers'].includes(a.k)) faq.push(a); else blocks.push(mk(KROLE[a.k] && roles.includes(KROLE[a.k]) ? KROLE[a.k] : 'block', KSEC[a.k], [a], {view: a.form === 'time' ? 'steps' : a.form === 'people' ? 'people' : a.form === 'numbers' ? 'numbers' : a.form === 'text' ? 'text' : L.length > 1 ? 'cards' : 'text', n: L.length})); });
  blocks.sort((x, y) => x.stage - y.stage);
  while (blocks.length + (faq.length ? 1 : 0) > 9 && blocks.length > 1) { const x = blocks.pop(); x.aids.forEach(id => faq.push(byId[id])); }
  if (faq.length === 1 && blocks.length && !faq[0].synth) { const b0 = blocks[blocks.length - 1], a = faq.pop(); b0.from.push({q: a.q, lines: pkLines(a)}); b0.aids.push(a.id); }
  if (faq.length) blocks.push({id: 'faq', k: 'faq', role: 'faq', title: 'Вопросы и ответы', view: 'faq', shape: 'faq', from: faq.map(a => ({q: a.q, lines: pkLines(a)})), aids: faq.filter(a => !a.synth).map(a => a.id), stage: 9});
  /* не для гостя — в «Не вошло» с причиной: вернуть можно оттуда */
  drop.forEach(({a, why}) => { D.left.push({text: `${a.q} ${pkLines(a).join(' ')}`, reason: 'extra', why, a: {...a}}); D.answers = D.answers.filter(x => x !== a); });
  blocks.forEach((b, i) => { if (b.id !== 'faq') b.id = 'b' + i; });
  return {blocks, meta, src: 'model'}; };
/* поля шаблона для модели: ключ, подпись, лимит; пункты — сколько и с какими полями */
const tplFields = b => { const t0 = G.tpl(b.tpl); if (!t0) return null; const t = G.tplFor(b, t0) || t0, F = fs => (fs || []).filter(x => x.role !== 'num').map(x => ({k: x.k, label: x.label, max: x.max}));
  return {name: t.name, fields: F(t.fields), items: t.items ? {count: t.items.any ? 'сколько нужно' : 'ровно ' + t.items.n, fields: F(t.items.fields)} : null, head: G.needsHead(b, t0) ? {k: 'head', label: 'Заголовок раздела', max: G.HEAD.max} : null}; };
/* ответ модели по полям → текст блока (один источник правды — разметка) */
const applyFill = (bl, r) => { const t0 = G.tpl(bl.tpl), t = t0 && (G.tplFor(bl, t0) || t0); if (!t || !r || typeof r !== 'object') return false;
  const val = x => x == null ? '' : String(typeof x === 'object' ? (x.value != null ? x.value : '') : x).trim(), rt = r.top || {};
  const top = {}; (t.fields || []).forEach(fl => { top[fl.k] = val(rt[fl.k] != null ? rt[fl.k] : rt[fl.label]); });
  const ri = Array.isArray(r.items) ? r.items : [], items = [];
  if (t.items) { const n = t.items.any ? ri.length : Math.min(ri.length, t.items.n); for (let k = 0; k < n; k++) { const o = {}, it = ri[k] || {}; t.items.fields.forEach(fl => { o[fl.k] = fl.role === 'num' ? String(k + 1) : val(it[fl.k] != null ? it[fl.k] : it[fl.label]); }); items.push(o); } }
  if (!Object.values(top).some(Boolean) && !items.some(o => Object.values(o).some(Boolean))) return false;
  const nv = {top, items}; if (G.needsHead(bl, t0)) nv.head = val(rt.head) || G.src(bl).title;
  const before = bl.text; G.setValues(bl, nv, 'fill'); return bl.text !== before; };
/* не влезло после повтора — код режет по слову (лучше по концу предложения); пустых полей и обрывов на запятой нет */
const trimWords = (t, max) => { t = String(t || ''); if (G.len(t) <= max) return t; let c = t.slice(0, max); const dot = Math.max(c.lastIndexOf('. '), c.lastIndexOf('! '), c.lastIndexOf('? '));
  if (dot > max * 0.6) return c.slice(0, dot + 1); return c.replace(/\s+\S*$/, '').replace(/[,;:—–-]\s*$/, ''); };
const trimBlock = (bl, pg) => { const t = G.tpl(bl.tpl), v = G.values(bl, pg); if (!t || !v || t.verbatim || t.component) return false; let ch = 0;
  (t.fields || []).forEach(fl => { if (fl.max && G.len(v.top[fl.k]) > fl.max) { v.top[fl.k] = trimWords(v.top[fl.k], fl.max); ch++; } });
  if (t.items) (v.items || []).forEach(it => t.items.fields.forEach(fl => { if (fl.max && G.len(it[fl.k]) > fl.max) { it[fl.k] = trimWords(it[fl.k], fl.max); ch++; } }));
  if (v.head && G.len(v.head) > G.HEAD.max) { v.head = trimWords(v.head, G.HEAD.max); ch++; }
  if (ch) G.setValues(bl, v, 'trim'); return !!ch; };
/* финальная проверка кодом после сборки: длины полей; первый экран и регистрацию собирает код — их не трогаем */
const pkFinal = p => { let n = 0; p.blocks.forEach(b => { if (b.role === 'hero' || G.isCta(b) || b.verbatim) return; if (G.overflow(b, p).length && trimBlock(b, p)) n++; }); return n; };
/* сборка: путь гостя (модель) → шаблоны (код, один раз, до текста) → текст сразу в поля (модель, параллельно) → длины (код) → глазами гостя (модель) → финальная проверка (код).
   Без модели по API — план кодом и один запрос на текст, как раньше */
const pkBuild = async () => { const S = PK, D = S.D, f = D.facts; S.tried = true;
  const miss = pkProblems().filter(x => x[0] === 'err');
  S.building = true; S.t0 = 0; S.wait = 'Строю путь гостя'; chat(); let P0;
  try { P0 = await pkPlanAI(D); } catch (err) { S.wait = ''; return chat(); }
  if (PK !== S) return;
  const {blocks, meta} = P0; S.planSrc = P0.src || 'code'; const all = b => b.from.flatMap(a => a.lines);
  /* программа с временем внутри строк — по сессии на пункт, каждый день отдельным блоком программы */
  for (let i = blocks.length - 1; i >= 0; i--) { const b = blocks[i]; if ((b.role || KROLE[b.k]) !== 'program' || !b.from.length) continue; const days = pkSessions(all(b)); if (!days) continue;
    const mk = (d, k) => ({...b, id: b.id + (k ? '-' + k : ''), title: days.length > 1 && d.day ? d.day : b.title, shape: 'time', view: 'steps', alt: [], n: d.items.length, from: [{q: (b.from[0] || {}).q || '', lines: d.items}], aids: k ? [] : b.aids});
    blocks.splice(i, 1, ...days.map(mk)); }
  const old = S.page ? await G.store.get(S.page) : null, seed = (old && old.seed) || 1 + Math.floor(Math.random() * 9973);
  const listy = b => b.shape !== 'text' && b.shape !== 'faq' && b.shape !== 'time' && b.shape !== 'people';
  const raw = b => { const L = listy(b) ? pkSplit(all(b)) : all(b), li = l => /^\s*\[кнопка\]/i.test(l) ? l : '- ' + l;
    /* блок только «дописать» (ответов нет): черновик нужной формы — по нему выбирается шаблон, текст напишет модель */
    if (!L.length) return `[h2] ${b.title}\n` + (b.shape === 'text' ? (b.main || 'Текст раздела') : Array.from({length: Math.max(2, Math.min(6, b.n || 3))}, (_, i) => `- Пункт ${i + 1} — ${b.main || 'пояснение'}`).join('\n'));
    return `[h2] ${b.title}\n` + (b.shape === 'faq' ? b.from.map(a => `- ${a.q} — ${a.lines.join(' ')}`) : b.shape === 'text' ? L : L.map(li)).join('\n'); };
  const st0 = G.llmSettings(), api = !!(st0.mode === 'api' && st0.key && G.askMany);
  /* место: кнопка маршрута — сразу в черновик, чтобы шаблон выбрался с кнопкой и текст писался под него */
  const route = f.place && f.format !== 'Онлайн' ? `[кнопка] Построить маршрут | https://yandex.ru/maps/?text=${encodeURIComponent(f.place)}` : '';
  blocks.forEach(b => { if ((b.role || KROLE[b.k]) === 'location' && route && !b.from.some(a => a.lines.some(l => /\[кнопка\]/.test(l)))) b.from.push({q: '', lines: [route]}); });
  /* шаблоны — один раз и до текста: по виду и числу пунктов из плана, соседние блоки — разного вида */
  const draft = G.newPage('', 'free', ''); draft.seed = seed;
  draft.blocks = blocks.map(b => Object.assign(G.newBlock(b.role || KROLE[b.k] || 'block', raw(b)), {view: PVIEW[b.view] || '', alt: (b.alt || []).map(v => PVIEW[v]).filter(Boolean)}));
  G.autoPick(draft, true);
  const L0 = HLIM(); let sub = '', ctT = '', title = '', j = null; const ok = new Set();
  const src = b => JSON.stringify(f) + ' ' + b.from.map(a => a.q + ' ' + a.lines.join(' ')).join(' ');
  const numsOf = x => [...(x.match(/\b\d{1,2}[:.]\d{2}\b/g) || []).map(y => y.replace('.', ':').replace(/^0(\d)/, '$1')), ...(x.replace(/\b\d{1,2}[:.]\d{2}\b/g, ' ').match(/\d[\d\s]*\d/g) || []).map(y => y.replace(/\s/g, ''))];
  const keepNums = (b, t) => { const have = new Set(numsOf(t)); return [...new Set(numsOf(b.from.map(a => a.lines.join(' ')).join(' ')))].filter(y => !have.has(y)); };
  /* честность: время, числа и люди — только из ответов; служебных пометок нет */
  const honest = (b, t) => { const s0 = src(b), items = t.split('\n').filter(l => /^\s*-\s/.test(l)).length, n = b.from.reduce((x, a) => x + a.lines.length, 0);
    if (!pkDigitsOk(t.replace(/^\s*\[кнопка\][^\n]*$/gm, '').replace(/^\s*\[[^\]]+\]\s*/gm, ''), s0)) return false;
    if (b.shape === 'people' && items > n) return false;
    /* время и числа из ответов не теряются: каждое «10:00» и «80» автора должно остаться в тексте блока */
    if (keepNums(b, t).length) return false;
    if (/в материалах|не указан|нет данных|уточняется у организатор/i.test(t)) return false; return true; };
  if (api && blocks.length) {
    S.wait = 'Пишу текст в шаблоны'; chat();
    const others = blocks.map(b => ({title: b.title, main: b.main || ''}));
    const inp = (b, i, note) => G.fill(G.prompt('fill').text, {'цель': pkGoal(f), 'вход': JSON.stringify({facts: {...f, price: pkPriceText(f.price)}, profile: D.profile || {}, block: {title: b.title, view: b.view || b.shape, main: b.main || '', write: !!b.write, answers: b.from.map(a => ({q: a.q, lines: a.lines}))}, others: others.filter((_, k) => k !== i), template: tplFields(draft.blocks[i])}, null, 1)}) + (note ? (/^Сохрани/.test(note) ? '\n\nПРОШЛЫЙ ОТВЕТ ПОТЕРЯЛ ФАКТЫ. ' + note + '.' : '\n\nПРОШЛЫЙ ОТВЕТ НЕ ВЛЕЗ В ЛИМИТЫ: ' + note + '. Сократи эти поля, факты сохрани.') : '');
    const run = async idx => { const R = await G.askMany('Пишу текст в шаблоны', idx.map(([i, note]) => inp(blocks[i], i, note)));
      idx.forEach(([i], k) => { const bl = draft.blocks[i], before = bl.text; if (!tplFields(bl) || !R[k]) return; if (applyFill(bl, R[k]) && honest(blocks[i], bl.text)) { ok.add(i); delete lostN[i]; } else { if (applyFill(bl, R[k])) lostN[i] = keepNums(blocks[i], bl.text); bl.text = before; } }); };
    const lostN = {};
    try { await run(blocks.map((b, i) => [i, ''])); if (PK !== S) return;
      /* не влезло — один повтор только этих блоков, с тем, какие поля длиннее */
      const over = draft.blocks.map((bl, i) => [i, G.overflow(bl, draft)]).filter(([i, o]) => ok.has(i) && o.length).map(([i, o]) => [i, o.map(x => `${x.label} — длиннее на ${x.over}`).join('; ')]);
      /* потеряла время или числа — один повтор с тем, что надо сохранить */
      const keep = Object.entries(lostN).filter(([i, L]) => L && L.length && !ok.has(+i)).map(([i, L]) => [+i, 'Сохрани в тексте всё время и числа автора: ' + L.join(', ')]);
      if (over.length || keep.length) { S.wait = 'Сокращаю то, что не влезло'; chat(); await run([...over, ...keep]); } }
    catch (err) { if (err.message === 'cancel') { S.wait = ''; return chat(); } toast('Модель не ответила по части блоков — там текст из ваших ответов как есть'); }
    if (PK !== S) return;
    draft.blocks.forEach(bl => { if (G.overflow(bl, draft).length) trimBlock(bl, draft); });
    const miss0 = blocks.filter((b, i) => !ok.has(i) && b.from.length).length; if (miss0) toast(`По ${G.num(miss0, 'блоку', 'блокам', 'блокам')} модель не ответила — там текст из ваших ответов как есть`);
    const h = meta.hero || {}; title = h.title && h.title.length <= L0.title ? h.title : ''; sub = h.subtitle && h.subtitle.length <= L0.subtitle ? h.subtitle : ''; ctT = h.cta_title || '';
  } else if (blocks.length) {
    /* без API: один запрос на всю страницу — текст разметкой, как раньше */
    S.wait = 'Пишу текст страницы'; chat();
    const limits = blocks.map((b, i) => { const bl = draft.blocks[i], t0 = G.tpl(bl.tpl); if (!t0) return null; const t = G.tplFor(bl, t0) || t0, x = G.tplInfo(t0), o = {h2: G.HEAD.max};
      if (x.n || x.any) Object.assign(o, {items: x.any ? 'сколько в ответах' : t.items.n, item_title: x.iTitle && x.iTitle.max, item_text: x.iText && x.iText.max, item_meta: x.iMeta && x.iMeta.max}); else if (x.text[0]) o.text = x.text[0].max; return o; });
    for (let k = 0; k < 2 && !j; k++) { try { j = await G.ask('Текст страницы', G.fill(G.prompt('compose').text, {'вход': JSON.stringify({facts: {...f, price: pkPriceText(f.price)}, hero: HLIM(), plan: blocks.map(({id, title, shape, from}, i) => ({id, title, shape, from, limits: limits[i]}))}, null, 1)}), {noManual: true}); if (!Array.isArray(j.blocks)) j = null; }
      catch (err) { if (err.message === 'cancel') { S.wait = ''; return chat(); } if (k) toast('Модель не ответила (' + err.message + ') — текст из ваших ответов как есть.'); } }
    if (PK !== S) return;
    blocks.forEach((b, i) => { const x = j && j.blocks.find(y => y && y.id === b.id), t = x ? String(x.text || '').replace(/\\n/g, '\n').trim() : ''; if (t && honest(b, t)) { draft.blocks[i].text = t; ok.add(i); } });
    sub = (j && String(j.subtitle || '').trim()) || ''; if (sub.length > L0.subtitle) sub = ''; ctT = (j && String(j.cta_title || '').trim()) || '';
    const t0 = (j && String(j.title || '').trim()) || ''; title = t0 && t0.length <= L0.title ? t0 : ''; }
  const H0 = pkHero(f, meta, sub, title), hero = H0.hero, act = H0.act, cta = pkCta(f, act, ctT, H0.href, meta.price);
  const p = G.newPage(String(f.what || 'Мероприятие').slice(0, 80), 'free', ''); p.pv = PV; if (S.page) p.id = S.page;
  /* баннер: первая строка — заголовок, остальное — текст, строка с кнопкой — кнопка */
  const banner = L => { let btn = L.find(l => /^\s*\[кнопка\]/i.test(l)); const last = L[L.length - 1];
    if (!btn && L.length > 1 && last.length <= 30 && !/[.!?]$/.test(last)) btn = '[кнопка] ' + last;
    const rest = L.filter(l => l !== btn && '[кнопка] ' + l !== btn);
    let h = rest[0] || 'Что ещё полезного', tail = rest.slice(1);
    if (h.length > 70) { const m = h.match(/^(.{12,70}?)(?::\s+|\.\s+)(.+)$/); if (m) { tail = [m[2], ...tail]; h = m[1]; } }
    return [`[h2] ${h}`, ...tail, btn || ''].filter(Boolean).join('\n'); };
  const bans = meta.banners.map(L => Object.assign(G.newBlock('block', banner(L)), {verbatim: 1, aids: [L.aid], view: 'accent', alt: ['banner', 'chess', 'text']}));
  /* блоки: текст из полей (или ответов как есть), шаблон — выбранный до текста и закреплённый до правки автором.
     Блок «только дописать», который модель не написала, — не ставим: в нём был бы черновик-заглушка */
  const mid = blocks.map((b, i) => { if (!b.from.length && !ok.has(i)) return null; const bl = draft.blocks[i];
    const nb = Object.assign(G.newBlock(b.role || KROLE[b.k] || 'block', bl.text), {aids: b.aids, view: bl.view, alt: bl.alt});
    if (api && bl.tpl) { nb.tpl = bl.tpl; nb.tplHold = true; }
    if (nb.role === 'location' && route && !/\[кнопка\]/.test(nb.text)) { nb.text += '\n' + route; nb.tplHold = false; } return nb; }).filter(Boolean);
  p.blocks = [G.newBlock('hero', hero), ...mid, G.newBlock('cta', cta), ...bans];
  p.text = p.blocks.map(b => b.text).join('\n\n'); p.intake = {text: S.text, D, sub, ctaTitle: ctT, title, titleFor: f.what}; p.look = {anim: {type: 'auto', trig: 'scroll'}, rhythm: 'alt'};
  p.seed = seed;
  if (old && old.blocks && old.blocks.length) { p.created = old.created || p.created; p.look = old.look || p.look; p.seo = old.seo; }
  G.fixByCode(p); G.autoPick(p); pkCtaTpl(p, f); pkFinal(p);
  A.page = p; A.view = 'edit'; A.sel = null;
  let note = miss.length ? `Страница собрана · гость застрянет в ${G.num(miss.length, 'месте', 'местах', 'местах')} — что дополнить, видно в редакторе` : '';
  if (api) { S.wait = 'Читаю страницу глазами гостя'; chat(); const keep = p.intake.built; p.intake.built = Object.fromEntries(p.blocks.map(b => [b.id, b.text]));
    const r0 = await guestRead(p, {quiet: true, build: true}); if (PK !== S) return; p.intake.built = keep;
    const nf = r0 ? r0.fixed.length + (r0.ops || 0) : 0; if (nf) note = (note ? note + '. ' : '') + `Гриди поправила ${G.num(nf, 'место', 'места', 'мест')}`; }
  pkFinal(p);
  G.autoImages(p); p.intake.built = Object.fromEntries(p.blocks.map(b => [b.id, b.text]));
  PK = null; G.ls.set('intakeDraft', null);
  location.hash = '#/p/' + p.id; document.body.classList.add('shell'); done(p, note); };
/* лимиты первого экрана — самые строгие среди шаблонов админки: заголовок и подзаголовок не обрезаются */
const HLIM = () => { const T = G.lib.all('templates').filter(t => t.type === 'Первый экран' && (t.fields || []).some(f => f.role === 'meta')), m = role => Math.min(...T.map(t => ((t.fields || []).find(x => x.role === role) || {}).max || 999));
  return T.length ? {title: m('title'), meta: m('meta'), subtitle: m('lead')} : {title: 40, meta: 60, subtitle: 70}; };
/* заголовок первого экрана: от модели — если влез; иначе суть события до двоеточия или тире, остальное — в подзаголовок */
const pkTitle = (what, title) => { const L0 = HLIM(); what = String(what || 'Мероприятие').trim(); if (title) return {t: title, rest: ''}; if (what.length <= L0.title) return {t: what, rest: ''};
  const m = what.match(/^(.{6,}?)\s*[:—–]\s*(.+)$/); if (m && m[1].length <= L0.title) return {t: m[1], rest: m[2][0].toUpperCase() + m[2].slice(1)};
  return {t: what, rest: ''}; };
/* главная кнопка — выбранное действие и ссылка автора; без ссылки регистрация и заявка ведут к форме на странице.
   Дата прошла — «Смотреть трансляцию» остаётся (это запись), регистрация и заявка — ошибка в проверке */
const pkAct = f => { const act = act3(f.action) || 'Зарегистрироваться'; return {act, href: f.link || '#cta'}; };
const pkHero = (f, meta, sub, title) => { let {act, href} = pkAct(f), act2 = '', href2 = '';
  if (meta && meta.act2 && meta.act2.label !== act) { act2 = meta.act2.label; href2 = meta.act2.href; } /* материалы события — второстепенной кнопкой */
  const date = f.when || 'Дата скоро', tm = f.time;
  /* строка фактов — одно поле первого экрана: не влезает — сначала уходит длительность, потом адрес до города */
  const L0 = HLIM(), place = f.format === 'Онлайн' ? 'Онлайн' : f.format === 'Офлайн и онлайн' ? [String(f.place || '').split(',')[0], 'онлайн'].filter(Boolean).join(' и ') : f.place;
  const variants = [[date, tm, ...((meta && meta.line) || []), place], [date, tm, place], [date, tm, String(place || '').split(',')[0]], [date, tm]];
  const line = variants.map(v => v.filter(Boolean).join(' · ')).find(x => x.length <= L0.meta) || date;
  const T0 = pkTitle(f.what, title), sb = [sub, T0.rest, meta && meta.who].find(x => x && x.length <= L0.subtitle) || '';
  return {act, href, hero: [`[h1] ${T0.t}`, line, sb, `[кнопка] ${act} | ${href}`, ...(act2 ? [`[кнопка] ${act2} | ${href2}`] : [])].filter(Boolean).join('\n')}; };
/* форма на странице — только когда гость оставляет данные здесь: регистрация, заявка, «узнать первым» без своей ссылки.
   Есть своя ссылка (продажа билетов, запись, внешняя регистрация) — блок с кнопкой, без формы */
const pkCtaTpl = (p, f) => { const c = p.blocks.find(b => b.role === 'cta'); if (!c || c.tplLock) return; const t = G.tpl(c.tpl) || {}, act = pkAct(f).act || '';
  const needForm = !f.link && !/смотреть/i.test(act);
  if (needForm || !/форма|^tf-/i.test(`${t.id} ${t.name}`)) return;
  const R0 = G.rank(c, p).filter(x => G.typeOf(x.t) === 'Регистрация'); if (R0.length) c.tpl = R0[0].t.id; };
/* блок действия внизу: заголовок, дата и полный адрес, условия участия (ответ про цену) и кнопка */
const pkCta = (f, act, ct, href, price) => { if (!price && f.price !== '' && f.price != null && +f.price > 0) price = 'Участие — ' + pkPriceText(f.price); const ln = [f.when, f.time, f.format === 'Онлайн' ? 'Онлайн' : f.place].filter(Boolean).join(' · ');
  const h = ct && ct.toLowerCase() !== act.toLowerCase() ? ct : /трансляц/i.test(act) ? (pkPast(f.when) ? 'Запись трансляции' : 'Смотрите трансляцию') : /заявк/i.test(act) ? 'Оставьте заявку' : 'Ждём вас';
  return [`[h2] ${h}`, ...(ln ? [ln] : []), ...(price ? [price] : []), `[кнопка] ${act}${href && href !== '#cta' ? ' | ' + href : ''}`].join('\n'); };
/* «Главное» поменяли в настройках: первый экран и регистрация пересобираются кодом */
const pkFacts = p => { const I0 = p.intake, f = I0.D.facts, meta = pkPlan(I0.D).meta, H0 = pkHero(f, meta, I0.sub, I0.titleFor === f.what ? I0.title : ''), cta = pkCta(f, H0.act, I0.ctaTitle, H0.href, meta.price);
  const h = p.blocks.find(b => b.role === 'hero'), c = p.blocks.find(b => b.role === 'cta');
  if (h) { h.text = H0.hero; h.values = null; I0.built[h.id] = h.text; } if (c) { c.text = cta; c.values = null; I0.built[c.id] = c.text; }
  pkCtaTpl(p, f); if (f.what) p.name = String(f.what).slice(0, 80); };
/* вернуться к ответам страницы: «Собрать» пересоберёт её, правленные руками блоки останутся */
let PKPG = null;
const pkReopen = p => { G.store.put(p); PKPG = p; PK = {text: p.intake.text, D: G.clone(p.intake.D), wait: '', page: p.id, re: true}; go('chat'); };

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

/* открывается превью — читать, а не править */

/* настройки: модель и импорт */
/* настройки — пунктами: модель текста, замер, сброс */
const settings = () => {
  const st = G.llmSettings();
  const s = sheet(`<div class="sh-h"><h2>Настройки</h2><button class="ib" data-close aria-label="Закрыть">${I.x}</button></div>
    <div class="sh-b"><div class="list">
        <button class="row ic" id="sModelR">${I.ai}<span><b>Модель текста</b><small>${st.mode === 'api' && st.key ? 'Свой ключ · ' + e(st.model || 'модель не указана') : 'Не подключена'}</small></span></button>
        <button class="row ic" id="sBench">${I.note}<span><b>Замер на наборе материалов</b><small>${(G.ls.get('bench', []) || []).length ? 'Последний: ' + new Date(G.ls.get('bench', [])[0].at).toLocaleString('ru') : '12 разных анонсов через всю сборку — нужна модель по API'}</small></span></button>
        <button class="row ic danger" id="sReset">${I.trash}<span><b>Сбросить данные в этом браузере</b><small>Страницы и ключ модели — всё, что Гриди хранит здесь</small></span></button>
      </div></div>`, {cls: 'tall'});
  s.$('#sModelR').onclick = () => { s.close(true); modelSheet(); };
  s.$('#sReset').onclick = () => { s.close(true); resetSheet(); };
  s.$('#sBench').onclick = () => { s.close(true); benchView(); };
};
/* замер: набор материалов (bench/events) проходит всю сборку — разбор, план, текст, чтение глазами гостя — без правок автора.
   По каждому: сколько чисел и имён из материала дошло до страницы, блоки и шаблоны, замечания проверки, правки Гриди, время, сбои модели.
   Прогоны хранятся в браузере: виден итог до и после изменений логики */
const BENCH = ['01-pismo', '02-ideya', '03-dlinnyi', '04-seriya', '05-gibrid', '06-zakrytoe', '07-bez-spikerov', '08-12-spikerov', '09-english', '10-programma-tablica', '11-banner', '12-proshlo', '13-gotovyi-tekst'];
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
    holes, holesT, notFit, plan: S.planSrc || '',
    /* разнообразие и форма: разных видов среди разделов; раздел-текст, в котором просится список; вопросы гостя, на которые уже был ответ; вопросы в «Вопросах и ответах» */
    views: new Set(p.blocks.filter(b => b.role !== 'hero' && !G.isCta(b) && !b.verbatim).map(b => G.viewOf(G.tpl(b.tpl)))).size,
    plain: p.blocks.filter(b => G.viewOf(G.tpl(b.tpl)) === 'text' && b.role !== 'hero' && !G.isCta(b) && ((b.text.match(/[.!?](\s|$)/g) || []).length >= 3 || /;\s/.test(b.text))).length,
    dupAsk: (D.asks || []).filter(q => { const W = t => new Set(String(t).toLowerCase().match(/[а-яёa-z0-9]{4,}/g) || []), w = W(q.q); return w.size && D.answers.some(a => { if (!pkLines(a).length) return false; const v = W(a.q + ' ' + pkLines(a).join(' ')); return [...w].filter(x => v.has(x)).length / w.size >= 0.7; }); }).length,
    faqN: ((p.blocks.find(b => b.role === 'faq') || {text: ''}).text.match(/^\s*-\s/gm) || []).length, ops: (pkRead(p).ops || 0),
    seq: p.blocks.filter(b => b.role !== 'hero' && !G.isCta(b)).map(b => (G.tpl(b.tpl) || {}).name || '—').join(' › '), action: p.intake.D.facts.action, format: p.intake.D.facts.format, stuckT: r.blk.map(x => x.text), doubtT: r.miss.map(x => x.text), fixedT: pkRead(p).fixed.map(x => `${x.wasLine} → ${x.nowLine}`), id: p.id}; };
const benchAvg = rs => { const ok = rs.filter(x => !x.fail), m = k => ok.length ? Math.round(ok.reduce((a, x) => a + (x[k] || 0), 0) / ok.length * 10) / 10 : 0;
    /* одинаковые сомнения на разных страницах и одинаковые последовательности шаблонов — признак шаблонности */
  const dT = {}; ok.forEach(x => new Set(x.doubtT || []).forEach(t => { dT[t] = (dT[t] || 0) + 1; })); const sameDoubt = Object.values(dT).filter(n => n > 1).reduce((a, n) => a + n, 0);
  const sq = ok.map(x => x.seq).filter(Boolean), sameSeq = sq.filter((x, i) => sq.indexOf(x) !== i).length;
  return {n: rs.length, ok: ok.length, keep: m('keep'), blocks: m('blocks'), views: m('views'), twins: m('twins'), plain: m('plain'), stuck: m('stuck'), doubt: m('doubt'), sameDoubt, sameSeq, dupAsk: m('dupAsk'), faqN: m('faqN'), fixed: m('fixed'), ops: m('ops'), dropped: m('dropped'), sec: m('intakeS') + m('buildS'), fails: m('fails'), holes: m('holes'), notFit: m('notFit')}; };
const benchView = () => { const runs = G.ls.get('bench', []) || [], st = G.llmSettings(), api = st.mode === 'api' && st.key;
  const el = document.createElement('div'); el.className = 'pv ex';
  const shut = () => { el.remove(); document.body.classList.remove('noscroll'); };
  const cols = [['keep', 'Факты дошли, %'], ['blocks', 'Блоков'], ['views', 'Видов на странице'], ['twins', 'Одинаковых подряд'], ['sameSeq', 'Одинаковых страниц'], ['plain', 'Текст вместо списка'], ['stuck', 'Застрянет'], ['doubt', 'Сомневается'], ['sameDoubt', 'Одинаковых сомнений'], ['dupAsk', 'Вопросов-дублей'], ['faqN', 'Вопросов и ответов'], ['fixed', 'Гриди поправила'], ['ops', 'Перестроила'], ['holes', 'Пустых полей'], ['notFit', 'Не встало'], ['sec', 'Сборка, с'], ['fails', 'Сбоев модели']];
  const sum = (a, b) => `<table class="bn-t"><tr><th></th>${cols.map(c => `<th>${c[1]}</th>`).join('')}</tr><tr><td>Сейчас</td>${cols.map(c => `<td>${a[c[0]] ?? '—'}${b && a[c[0]] != null && b[c[0]] != null ? `<small>${a[c[0]] === b[c[0]] ? '' : (a[c[0]] > b[c[0]] ? '+' : '') + Math.round((a[c[0]] - b[c[0]]) * 10) / 10}</small>` : ''}</td>`).join('')}</tr>${b ? `<tr class="mute"><td>Прошлый</td>${cols.map(c => `<td>${b[c[0]] ?? '—'}</td>`).join('')}</tr>` : ''}</table>`;
  const rows = rs => `<table class="bn-t"><tr><th>Материал</th><th>Факты, %</th><th>Блоки и шаблоны</th><th>Застрянет / сомн.</th><th>Поправила</th><th>Не дошло</th></tr>${rs.map(x => x.fail ? `<tr><td>${e(x.name)}</td><td colspan="5">${e(x.fail)}</td></tr>` : `<tr><td>${e(x.name)}<small>${x.intakeS + x.buildS} с${x.plan ? ' · план: ' + (x.plan === 'model' ? 'модель' : 'код') : ''}</small></td><td>${x.keep}</td><td><small>${x.roles.map((r, i) => e(r) + ': ' + e(x.tpls[i])).join('<br>')}</small></td><td>${x.stuck} / ${x.doubt}${(x.stuckT || []).length + (x.doubtT || []).length + (x.holesT || []).length ? `<details><summary><small>что</small></summary><small>${[...(x.stuckT || []).map(t => '⛔ ' + e(t)), ...(x.doubtT || []).map(e), ...(x.holesT || []).map(t => '▢ ' + e(t))].join('<br>')}</small></details>` : ''}</td><td>${x.fixed}${(x.fixedT || []).length ? `<details><summary><small>что</small></summary><small>${x.fixedT.map(e).join('<br>')}</small></details>` : ''}</td><td><small>${x.lost.map(e).join(', ') || '—'}</small></td></tr>`).join('')}</table>`;
  const draw = (busyMsg) => { const a = runs[0], b = runs[1];
    el.innerHTML = `<header class="hd"><button class="ib round" id="bX" aria-label="Закрыть">${I.x}</button><div class="ttl"><b>Замер</b><small>${BENCH.length} материалов из bench/events</small></div></header>
    <main class="ex-b bench">${busyMsg ? `<p class="hint">${e(busyMsg)}</p>` : ''}
      ${a ? `<p class="lbl">Итог · ${new Date(a.at).toLocaleString('ru')}${a.model ? ' · ' + e(a.model) : ''}</p>${sum(a.avg, b && b.avg)}<p class="lbl">По материалам</p>${rows(a.rows)}` : '<p class="hint">Прогонов ещё не было. Замер соберёт ' + BENCH.length + ' страниц — они появятся в списке с пометкой «Замер». Займёт 10–30 минут, вкладку не закрывайте.</p>'}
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
        <label class="lbl" for="sKey">Ключ — хранится только в этом браузере</label><input class="in" id="sKey" type="password" value="${e(st.key)}" autocomplete="off"></div>
      <p class="hint" id="sAsk" style="margin-top:16px">Нужен ключ для тестов? Обратитесь к автору Гриди.</p></div>
    <div class="sh-f"><button class="pill pri wide" id="sOk">Сохранить</button></div>`, {cls: 'tall'});
  s.$$('#sMode button').forEach(b => b.onclick = () => { mode = b.dataset.v; s.$$('#sMode button').forEach(x => x.classList.toggle('on', x === b)); s.$('#sApi').hidden = mode !== 'api'; });
  s.$('#sOk').onclick = () => { G.ls.set('llm', {mode, base: s.$('#sBase').value.trim(), model: s.$('#sModel').value.trim(), key: s.$('#sKey').value.trim()}); G._modelOkAt = 0; toast('Сохранено'); if (after) { s.close(true); after(); } else { back2set(s); if (A.view === 'chat') chat(); } }; };
/* сброс: всё, что Гриди хранит в этом браузере. Перед сбросом можно скачать итоги пилота */
const resetSheet = () => { const s = sheet(`<div class="sh-h"><div><h2>Сбросить данные?</h2><p class="sub">Удалятся страницы, ключ модели, свои шаблоны, сценарии и промты в этом браузере. Встроенная библиотека останется. Отменить нельзя</p></div><button class="ib" data-close aria-label="Закрыть">${I.x}</button></div>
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
  side: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16M15 10l-2 2 2 2"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z"/></svg>',
  nx: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
  cv: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
  ai: '<svg class="gx-ai" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></svg>',
  pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
  drag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>', dup: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  chk: '<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/><path d="M9 12l2 2 4-4"/>', reset: '<path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v5h5"/>', del: '<path d="M5 7h14M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', plus: '<path d="M12 5v14M5 12h14"/>', ans: '<path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12h5"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', pdf: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/>', zip: '<path d="M5 4h14v16H5z"/><path d="M12 4v8M10 6h4M10 9h4"/>',
  warn: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9L2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>', go: '<path d="M5 12h14M13 6l6 6-6 6"/>'};
const svgI = d => `<svg class="gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const gxStat = (ok, n, stuck) => n ? `<span class="gx-n${stuck ? ' st' : ''}">${n}</span>` : ok ? `<span class="gx-ok" aria-label="Готово">${I.check}</span>` : '';
const gxFld = (id, label, val, ta, extra = '') => `<label class="gx-f${ta ? ' ta' : ''}"><span>${e(label)}</span>${ta ? `<textarea id="${id}" placeholder=" ">${e(val || '')}</textarea>` : `<input id="${id}" value="${e(val || '')}" placeholder=" " autocomplete="off"${extra}>`}</label>`;
const gxSub = t => `<p class="gx-sub">${t}</p>`;
/* выпадающее поле, как в конструкторе брендбука: лейбл внутри, значение под ним, варианты — меню под полем.
   У вариантов тот же data-атрибут, что раньше был у чипсов, поэтому обработчики выбора не меняются */
const gxSel = (attr, label, list, cur, o = {}) => { const on = v => cur != null && String(cur) === String(v), c = list.find(([v]) => on(v));
  return `<div class="gx-sel${o.bad ? ' bad' : ''}"${o.id ? ` id="${o.id}"` : ''}><button type="button" class="gx-selb" aria-haspopup="listbox"><small>${e(label)}</small><span${o.val ? ' class="inh"' : c ? '' : ' class="ph"'}${o.val ? ' title="Как у страницы"' : ''}>${o.val ? e(o.val) : c ? e(c[1]) : e(o.ph || 'Выберите')}</span></button><div class="gx-lm" role="listbox" hidden${o.menu ? ' ' + o.menu : ''}>${list.map(([v, n]) => `<button type="button" role="option" aria-selected="${on(v)}" class="${on(v) ? 'on' : ''}" data-${attr || 'v'}="${e(v)}">${e(n)}</button>`).join('')}</div></div>`; };
const gxHx = (attr, v, t, ic) => `<button class="gx-hx" data-${attr}="${v}" title="${t}" aria-label="${t}">${svgI(ic)}</button>`;
const gxAiP = () => gxIc.ai.replace(/^<svg[^>]*>|<\/svg>$/g, '');
const gxR2 = (...a) => `<div class="gx-r2">${a.join('')}</div>`;
const gxSm = t => t ? `<small>${e(t)}</small>` : '';
/* меню полей: открыть, закрыть по клику мимо или Esc; выбранный вариант сразу виден в поле, даже если глава не перерисуется */
document.addEventListener('click', ev => { const t = ev.target.closest('.gx-selb'), all = [...document.querySelectorAll('.gx-lm:not([hidden])')];
  if (t) { const m = t.nextElementSibling, was = !m.hidden; all.forEach(x => { x.hidden = true; }); m.hidden = was; if (!was) setTimeout(() => m.scrollIntoView({block: 'nearest', behavior: 'smooth'}), 0); return; }
  const o = ev.target.closest('.gx-lm button'); if (o) { const m = o.parentElement, sp = m.previousElementSibling && m.previousElementSibling.querySelector('span');
    m.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === o); x.setAttribute('aria-selected', x === o); }); if (sp) { sp.textContent = o.textContent; sp.classList.remove('ph'); } }
  all.forEach(x => { x.hidden = true; }); });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape') document.querySelectorAll('.gx-lm:not([hidden])').forEach(x => { x.hidden = true; }); });
/* хост для старых окон (свойства, картинки): рисуют в главу панели, а не в шторку */
const gxHost = (el, cls) => { if (cls) el.classList.add(cls); return {root: el, sh: el, set: h => { el.innerHTML = h; }, $: q => el.querySelector(q), $$: q => [...el.querySelectorAll(q)], close() {}}; };
/* вопросы гостя: застрянет (блокеры) и сомневается; у каждого — где, что, «Ответить» или ✕ */
const gxIssues = p => { const r = ready(p.intake && p.intake.D, p); if (!r) return [];
  return [...r.blk.map(x => ({...x, lv: 'stuck'})), ...r.miss.map(x => ({...x, lv: 'doubt'}))].map((x, i) => ({...x, key: 'q' + i + ':' + x.text.slice(0, 40)})); };
const gxWhere = x => x.fix === 'main' ? 'Главное' : x.block ? roleName(x.block) : x.k ? (CJMN[x.k] || KSEC[x.k] || 'Страница') : 'Страница';
const gxIssue = (x, local) => { const open = GX.ans === x.key;
  /* без кнопок: строка целиком нажимается, по наведению — подсказка, что будет; ✕ — скрыть */
  const tip = x.fix === 'offer' && x.offer ? `Поправить: «${x.offer.nowLine.replace(/^\s*(\[[^\]]+\]|-)\s*/, '').split('|')[0].trim()}»` : x.fix === 'main' ? 'Указать в «Главном»' : x.fix === 'open' && x.block ? 'Открыть раздел' : x.fix === 'answer' ? 'Ответить' : '';
  const act = x.fix === 'offer' && x.offer ? ''
    : x.fix === 'main' ? ''
    : x.fix === 'open' && x.block ? ''
    : x.fix === 'answer' ? (open ? `${gxFld('gxA', x.k ? 'Что написать гостю' : 'Ответ гостю', '', 1)}<div class="gx-ab"><button class="gx-chip on" data-aok="${e(x.key)}">Добавить</button><button class="gx-lnk" data-ans="">Отмена</button></div>` : '') : '';
  const ck = tip && !open;
  return `<div class="gx-iss ${x.lv}${ck ? ' ck' : ''}"${ck ? ` data-iss="${e(x.key)}" role="button" tabindex="0" title="${e(tip)}"` : ''}><i></i><span>${local ? '' : `<b>${e(gxWhere(x))}.</b> `}${e(x.text)}</span><button class="gx-x" data-nv="${e(x.key)}" aria-label="Скрыть" title="Скрыть">✕</button>${act}</div>`; };
/* ответ — как есть: в свой блок строкой или новым разделом на своём месте; под шаблон подгонит обычная подгонка */
/* что знает страница: текст всех разделов, факты «Главного» и исходные материалы автора — для черновика ответа и встраивания */
const gxCtx = (p, skip) => { const D = p.intake && p.intake.D; return [D ? 'ФАКТЫ: ' + JSON.stringify(D.facts) : '', 'СТРАНИЦА:\n' + p.blocks.filter(b => b !== skip).map(b => b.text).join('\n\n').slice(0, 6000), p.intake && p.intake.text ? 'МАТЕРИАЛЫ АВТОРА:\n' + String(p.intake.text).slice(0, 6000) : ''].filter(Boolean).join('\n\n'); };
/* открыли ответ на замечание — модель сразу пишет черновик по всему, что уже есть на странице и в материалах; автор правит и добавляет */
const gxDraft = async q => { const st = G.llmSettings(), P = $app.querySelector('#gxP'), f = P && P.querySelector('#gxA'); if (!f || !(st.mode === 'api' && st.key)) return;
  const ph = f.placeholder; f.placeholder = 'Гриди пишет черновик…'; f.closest('.gx-f').classList.add('gx-drafting');
  try { const j = await G.ask('Черновик ответа', `Гость, читая страницу мероприятия, споткнулся: «${q.text}». Напиши черновик ответа автора — 1–3 короткие строки для гостя.
Бери только факты со страницы и из материалов автора ниже. Не выдумывай: если фактов для ответа нет — верни пустой список.
Верни только JSON: {"lines": ["строка", "..."]}

${gxCtx(A.page)}`, {noManual: true});
    const L = (Array.isArray(j && j.lines) ? j.lines : []).map(x => String(x || '').trim()).filter(Boolean), f2 = $app.querySelector('#gxA');
    if (f2 && GX.ans === q.key && !f2.value.trim()) { if (L.length) { f2.value = L.join('\n'); f2.focus(); } else f2.placeholder = 'На странице нет фактов для ответа — напишите сами'; } }
  catch (err) { const f2 = $app.querySelector('#gxA'); if (f2) f2.placeholder = ph; }
  { const f2 = $app.querySelector('#gxA'); if (f2) f2.closest('.gx-f').classList.remove('gx-drafting'); } };
/* ответ на замечание: сразу встаёт как есть, затем модель переписывает этот раздел целиком с учётом ответа — для гостя,
   с сохранением фактов и разметки строк; без модели остаётся как вставили. Всю страницу не пересобираем: ручные правки целы */
const gxWeave = async (b, q, ans) => { const st = G.llmSettings(); if (!(st.mode === 'api' && st.key)) return;
  const before = b.text, cb = () => $app.querySelector(`.cb[data-id="${b.id}"]`); { const el = cb(); if (el) el.classList.add('gx-busy'); }
  const prompt = `Ты редактор страницы мероприятия. Гость спрашивал: «${q}». Автор ответил: «${ans}».
Встрой ответ автора в текст раздела так, чтобы он читался естественно для гостя: не копируй ответ дословно, если он написан для себя, черновиком или обрывками; убери повторы с тем, что уже есть в разделе.
Правила: сохрани все числа, даты, время, цены, ссылки, имена и названия; не добавляй фактов, которых нет ни в разделе, ни в ответе; пиши просто, без восклицаний и канцелярита.
Разметку строк сохрани: метки в начале строки ([h2], [кнопка], [картинка] и подобные) и «- » у пунктов списка. Кнопку вида «[кнопка] Текст | ссылка» не меняй.
Остальная страница и материалы ниже — только чтобы не повторяться и не противоречить; в раздел из них ничего не переноси.
Верни только JSON: {"lines": ["строка", "..."]}

ТЕКСТ РАЗДЕЛА:
${b.text}

${gxCtx(A.page, b)}`;
  try { const j = await G.ask('Ответ в раздел', prompt, {noManual: true}); const L = (Array.isArray(j && j.lines) ? j.lines : []).map(x => String(x || '').trim()).filter(Boolean);
    if (L.length && b.text === before) { b.text = L.join('\n'); b.values = null; if (!b.tplLock) repick(b); save(); redrawBlock(b); if (A.sel === b.id) gxPanel(); else gxQRefresh(); fitToTpl(b); toast('Ответ встроен в «' + roleName(b) + '»'); } }
  catch (err) { if (err.message !== 'cancel') toast('Ответ вставлен как есть: ' + err.message); }
  { const el = cb(); if (el) el.classList.remove('gx-busy'); } };
const gxAnswer = (x, text) => { const p = A.page, D = p.intake && p.intake.D;
  if (x.k && D) { const id = pkUid(), q = QOF[x.k] || KSEC[x.k], a = {id, k: x.k, q, lines: text.split('\n').map(s => s.trim()).filter(Boolean), from: 'user'}; D.answers.push(a);
    const role = KROLE[x.k] || 'about', nb = G.newBlock(role, `[h2] ${KSEC[x.k] || q}\n${text}`); nb.aids = [id];
    const order = (sc().roles || []).map(r => r.id), at = order.indexOf(role); let i = at < 0 ? -1 : p.blocks.findIndex(b => order.indexOf(b.role) > at);
    const cta = p.blocks.findIndex(b => G.isCta(b)); if (i < 0 || (cta >= 0 && i > cta)) i = cta >= 0 ? cta : p.blocks.length;
    p.blocks.splice(i, 0, nb); if (p.intake.built) p.intake.built[nb.id] = nb.text; repick(nb); save(); gxDraw(); gxWeave(nb, x.text, text); return toast('Раздел добавлен на своё место'); }
  /* сомнение гостя без раздела — ответ в «Вопросы и ответы» (раздел появится перед регистрацией), модель оформит вопрос и ответ */
  if (!x.k && !x.block) { let fb = p.blocks.find(b => b.role === 'faq'); if (!fb) { fb = G.newBlock('faq', '[h2] Вопросы и ответы'); const ci = p.blocks.findIndex(b => G.isCta(b)); p.blocks.splice(ci < 0 ? p.blocks.length : ci, 0, fb); }
    fb.text = fb.text.replace(/\s+$/, '') + `\n- ${x.text.replace(/^не понимаю,?\s*/i, '').replace(/^./, c => c.toUpperCase()).replace(/[.?]?$/, '?')} — ${text}`; fb.values = null; fb.tplHold = false; p.dismissed = [...(p.dismissed || []), x.text]; save(); gxDraw(); gxWeave(fb, x.text, text); return toast('Ответ добавлен в «Вопросы и ответы»'); }
  if (x.block) { const b = x.block; b.text = String(b.text || '').replace(/\s+$/, '') + '\n' + text; b.values = null; b.tplLock = false; repick(b); p.dismissed = [...(p.dismissed || []), x.text]; save(); gxDraw(); gxWeave(b, x.text, text); return toast('Дописали в «' + roleName(b) + '»'); } };
/* вопросы гостя страницы — сверху панели; обновляются сами, пока автор печатает в «Главном» */
const gxQ = (Q, local) => `<div id="gxQ">${Q.length ? `<div class="gx-qb${Q.some(x => x.lv === 'stuck') ? ' st' : ''}">${Q.map(x => gxIssue(x, local)).join('')}</div>` : ''}</div>`;
/* замечания пересчитываются после любой правки: в «Главном» — пока печатаешь, в разделе — когда текст применился */
const gxQRefresh = () => { const el = $app.querySelector('#gxQ'); if (!el) return; setTimeout(gxMarks, 0); const Q = gxIssues(A.page), b = A.sel && A.page.blocks.find(x => x.id === A.sel); el.outerHTML = b ? gxQ(Q.filter(x => x.block === b), 1) : gxQ(Q); };
/* есть ли что сбрасывать в главе — для иконки в шапке; картинки не сбрасываются */
const gxRsOf = (k, b, p) => b ? (k === 'text' ? !!(blockOrig(b) && blockOrig(b) !== b.text) : k === 'tpl' ? !!b.tplLock : k === 'color' ? !!(b.look && b.look.bg) : k === 'anim' ? !!(b.look && animOf(b.look.anim)) : false)
  : k === 'look' ? (pl => !!(pl.bg || (pl.rhythm && pl.rhythm !== 'none') || animOf(pl.anim) || p.blocks.some(x => x.look && (x.look.bg || animOf(x.look.anim)))))(p.look || {}) : false;
/* правка в главе — иконка сброса появляется или пропадает сразу, без перерисовки главы */
const gxHxRefresh = () => { const acc = $app.querySelector('#gxAcc'), p = A.page; if (!acc || !p) return; const c = acc.querySelector('.gx-c.on[data-c]'); if (!c) return;
  const k = c.dataset.c, b = A.sel && p.blocks.find(x => x.id === A.sel), on = gxRsOf(k, b, p), btn = c.querySelector(':scope > .gx-hx');
  if (on && !btn) { c.querySelector(':scope > .gx-ch').insertAdjacentHTML('afterend', gxHx('hx', k, 'Сбросить', gxIc.reset)); c.classList.add('hx'); }
  if (!on && btn) { btn.remove(); c.classList.remove('hx'); } };
const gxPanel = () => { const p = A.page, b = A.sel && p.blocks.find(x => x.id === A.sel), P = $app.querySelector('#gxP'); if (!P) return;
  const Q = gxIssues(p), st = Q.filter(x => x.lv === 'stuck').length;
  /* «Сбросить» — одна иконка в шапке открытой главы, на всю главу; внутри глав своих «Вернуть» нет */
  const chap = (k, n, st0, on, sm, rs) => `<section class="gx-c${on ? ' on' : ''}${on && rs ? ' hx' : ''}" data-c="${k}"><button class="gx-ch" data-ch="${k}" aria-expanded="${!!on}"><b>${n}</b>${on ? '' : gxSm(sm)}${st0 || ''}${gxIc.cv}</button>${on && rs ? gxHx('hx', k, 'Сбросить', gxIc.reset) : ''}${on ? `<div class="gx-cb" id="gxB-${k}"></div>` : ''}</section>`;
  P.querySelector('#gxT').textContent = b ? 'Редактирование блока' : 'Редактирование страницы';
  const hb = P.querySelector('#gxHb'); hb.hidden = !b; P.querySelector('#gxHm').hidden = !!b;
  const acc = P.querySelector('#gxAcc'), ft = P.querySelector('#gxF'), scs = [acc, ...(() => { const o = []; let x = acc.parentElement; while (x && x !== P.parentElement) { o.push(x); x = x.parentElement; } return o; })()].map(x => [x, x.scrollTop]);
  const pk = (b ? b.id : 'page'); if (GX.pk !== pk) { GX.pk = pk; scs.length = 0; }
  requestAnimationFrame(() => { scs.forEach(([x, y]) => { if (x.isConnected && y) x.scrollTop = y; }); });
  acc.classList.toggle('opened', !!(b ? GX.sg : GX.grp));
  if (b) { const QB = Q.filter(x => x.block === b), t = G.tpl(b.tpl), slots = gxSlots(b, p).length, own = !!(b.look && b.look.bg), ownA = !!(b.look && b.look.anim);
    acc.innerHTML = gxQ(QB, 1)
      + chap('text', 'Текст', '', GX.sg === 'text', '', gxRsOf('text', b, p)) + chap('tpl', 'Макет', '', GX.sg === 'tpl', t ? tplLabel(t).name : '', gxRsOf('tpl', b, p))
      + chap('color', 'Цвет', '', GX.sg === 'color', own ? PAL_LBL[b.look.bg.hue] || 'Свой' : 'Как у страницы', gxRsOf('color', b, p)) + (slots ? chap('img', 'Картинки', '', GX.sg === 'img', G.num(slots, 'место', 'места', 'мест')) : '')
      + chap('anim', 'Анимации', '', GX.sg === 'anim', ownA ? ((AG[0][2].find(x => x[0] === animOf(b.look.anim).type) || [, 'Своя'])[1]) : 'Как у страницы', gxRsOf('anim', b, p));
    const acts = [['up', 'Выше', gxIc.up], ['down', 'Ниже', gxIc.down], ['dup', 'Дублировать', gxIc.dup], ...(blockOrig(b) ? [['back', 'Вернуть', gxIc.reset]] : []), ['del', 'Удалить', gxIc.del]];
    ft.innerHTML = `<div class="gx-acts" style="--n:${acts.length}">${acts.map(([k, n, d]) => `<button data-ba="${k}" title="${n}">${svgI(d)}<span>${n}</span></button>`).join('')}</div>`;
    const B = k => acc.querySelector('#gxB-' + k);
    if (B('text')) gxText(b, B('text'));
    if (B('tpl')) gxTpl(b, B('tpl'));
    if (B('color')) propSheet('color', 'block', gxHost(B('color'), 'sty'));
    if (B('img')) gxImgs(B('img'), [b]);
    if (B('anim')) propSheet('anim', 'block', gxHost(B('anim'), 'sty'));
  } else { const D = p.intake && p.intake.D;
    const pl = p.look || {}, nImg = p.blocks.reduce((n, x) => n + gxSlots(x, p).length, 0);
    acc.innerHTML = gxQ(Q) + chap('main', 'Главное', '', GX.grp === 'main', D ? [D.facts.when, D.facts.action].filter(Boolean).join(' · ') : '')
      + chap('path', 'Путь пользователя', '', GX.grp === 'path', G.num(p.blocks.length, 'раздел', 'раздела', 'разделов'))
      + chap('look', 'Оформление', '', GX.grp === 'look', [pl.bg ? PAL_LBL[pl.bg.hue] : 'Без цвета', pl.rhythm && pl.rhythm !== 'none' ? (RHY.find(x => x[0] === pl.rhythm) || [, ''])[1].toLowerCase() : ''].filter(Boolean).join(', '), gxRsOf('look', null, p))
      + chap('img', 'Картинки', '', GX.grp === 'img', nImg ? G.num(nImg, 'место', 'места', 'мест') : 'Нет');
    const pa = [['add', 'Добавить раздел', gxIc.plus], ['chk', 'Проверить', gxAiP()], ...(D ? [['re', 'Пересобрать', gxIc.ans]] : [])];
    ft.innerHTML = `<div class="gx-acts" style="--n:${pa.length}">${pa.map(([k, n, d]) => `<button data-pa="${k}" >${svgI(d)}<span>${n}</span></button>`).join('')}</div>`;
    const B = k => acc.querySelector('#gxB-' + k);
    if (B('main')) gxMain(B('main'));
    if (B('path')) gxPath(B('path'), Q);
    if (B('look')) { B('look').innerHTML = gxSub('Цвет') + '<div id="gxLc"></div>' + gxSub('Анимации') + '<div id="gxLa"></div>'; propSheet('color', 'page', gxHost(B('look').querySelector('#gxLc'), 'sty')); propSheet('anim', 'page', gxHost(B('look').querySelector('#gxLa'), 'sty')); }
    if (B('img')) gxImgs(B('img'), p.blocks); }
  gxFloats(); gxMarks(); };
/* «Главное»: факты события и публикация. Правка — сразу на странице */
const gxMain = el => { const p = A.page, D = p.intake && p.intake.D;
  if (!D) { el.innerHTML = gxFld('gxNm', 'Название страницы', p.name); el.querySelector('#gxNm').oninput = ev => { p.name = ev.target.value; save(); }; return; }
  const f = D.facts; if (f.action && !ACT3.includes(f.action)) f.action = act3(f.action);
  el.innerHTML = gxFld('gf-what', 'Что за событие', f.what) + gxR2(gxFld('gf-when', 'Когда', f.when), gxFld('gf-time', 'Во сколько', f.time))
    + gxSel('ffmt', 'Формат', ['Офлайн', 'Онлайн', 'Офлайн и онлайн'].map(x => [x, x]), f.format || 'Офлайн')
    + (f.format === 'Онлайн' ? '' : gxFld('gf-place', 'Где', f.place))
    + gxSel('fact', 'Что сделать гостю', ACT3.map(x => [x, x]), f.action) + gxFld('gf-link', linkLabel(f.action), f.link);
  let t = 0; const apply = () => { clearTimeout(t); t = setTimeout(() => { pkFacts(p); G.autoPick(p); save(); canvas(); gxQRefresh(); }, 450); };
  el.querySelectorAll('[id^="gf-"]').forEach(x => x.oninput = () => { f[x.id.slice(3)] = x.value.trim(); apply(); });
  el.querySelectorAll('#gf-when,#gf-time,#gf-link').forEach(x => x.addEventListener('change', () => pkNormField(x, x.id.slice(3), v => { f[x.id.slice(3)] = v.trim(); apply(); })));
  el.onclick = ev => { const c = ev.target.closest('[data-ffmt],[data-fact]'); if (!c) return;
    if (c.dataset.ffmt) f.format = c.dataset.ffmt; if (c.dataset.fact) f.action = c.dataset.fact;
    pkFacts(p); G.autoPick(p); save(); canvas(); gxCanvasBind(); gxPanel(); }; };
/* «Путь пользователя»: разделы (порядок — перетаскиванием, первый экран и запись закреплены), под ними — вопросы гостя */
const gxPath = (el, Q) => { const p = A.page;
  el.innerHTML = `<div class="gx-list">${p.blocks.map(b => { const has = Q.filter(x => x.block === b);
    return `<div class="gx-row" data-id="${e(b.id)}"><span class="gx-dg" draggable="true" title="Перетащите, чтобы поменять порядок" aria-label="Перетащить «${e(roleName(b))}»">${gxIc.drag}</span><button class="gx-nm" data-open="${e(b.id)}" aria-label="Настройки раздела «${e(roleName(b))}»"><span class="gx-n2"><b title="${e(blockName(b))}">${e(blockName(b))}</b>${headOf(b) && stepName(b) ? `<small>${e(stepName(b))}</small>` : ''}</span>${has.length ? `<i class="gx-dot${has.some(x => x.lv === 'stuck') ? ' st' : ''}"></i>` : ''}<span class="gx-go2">${gxIc.nx}</span></button></div>`; }).join('')}<i class="gx-drop" hidden></i></div>`;
  /* перетаскивание: за ручку; пока тащишь — синяя полоска там, куда встанет раздел; порядок меняется, когда отпустил */
  const L = el.querySelector('.gx-list'), bar = L.querySelector('.gx-drop'); let from = -1, to = -1;
  const rows = () => [...L.querySelectorAll('.gx-row')];
  const spot = y => { const R0 = rows(); let i = R0.length; for (let k = 0; k < R0.length; k++) { const r = R0[k].getBoundingClientRect(); if (y < r.top + r.height / 2) { i = k; break; } } return i; };
  const show = i => { const R0 = rows(), lr = L.getBoundingClientRect(), r = R0[Math.min(i, R0.length - 1)].getBoundingClientRect(); bar.hidden = i === from || i === from + 1; bar.style.top = ((i < R0.length ? r.top : r.bottom) - lr.top - 1) + 'px'; };
  const drop = () => { bar.hidden = true; rows().forEach(r => r.classList.remove('drag')); if (from < 0 || to < 0 || to === from || to === from + 1) { from = to = -1; return; }
    const [m] = p.blocks.splice(from, 1); p.blocks.splice(to > from ? to - 1 : to, 0, m); from = to = -1; save(); gxDraw(); toast('Порядок разделов изменён'); };
  L.addEventListener('dragstart', ev => { const h = ev.target.closest && ev.target.closest('.gx-dg'); if (!h) return; const r = h.closest('.gx-row'); from = rows().indexOf(r); r.classList.add('drag');
    ev.dataTransfer.effectAllowed = 'move'; try { ev.dataTransfer.setData('text/plain', r.dataset.id); ev.dataTransfer.setDragImage(r, 20, 26); } catch (_) {} });
  L.addEventListener('dragover', ev => { if (from < 0) return; ev.preventDefault(); to = spot(ev.clientY); show(to); });
  L.addEventListener('drop', ev => { ev.preventDefault(); drop(); });
  L.addEventListener('dragend', () => { if (from >= 0) drop(); });
  /* на телефоне и тачпаде — то же пальцем, за ручку */
  L.addEventListener('pointerdown', ev => { const h = ev.target.closest('.gx-dg'); if (!h || ev.pointerType === 'mouse') return; ev.preventDefault(); const r = h.closest('.gx-row'); from = rows().indexOf(r); r.classList.add('drag');
    const mv = e2 => { to = spot(e2.clientY); show(to); }, up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); drop(); };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); }); };
/* «Макет»: плитки-схемы подходящих шаблонов; выбрал — сразу на странице, текст подгоняется */
/* «Картинки»: все места под картинки и иконки — плиткой, как они выглядят на странице (человек без фото — аватар с инициалами).
   Нажал — одно окно выбора: подходящие из библиотеки и «Загрузить свою» */
const gxSlots = (b, p) => [...G.imageSlots(b, p).filter(o => !['video', 'map'].includes(o.kind)), ...iconSlots(b).map(o => ({...o, kind: 'icon'}))];
const gxTileOf = (b, o) => { if (o.kind === 'icon') { const f = G.iconFor(b, o.key); return f ? `<span class="gx-ti ic">${f.ic.svg}</span>` : '<span class="gx-ti ph">иконка</span>'; }
  if (o.data) return `<img src="${o.data}" alt="">`;
  if (o.kind === 'photo' && o.alt) { const w = String(o.alt).trim(), ini = w.split(/\s+/).slice(0, 2).map(x => x[0] || '').join('').toUpperCase(), hue = [...w].reduce((a, c) => a + c.charCodeAt(0), 0) % 6;
    return `<span class="gx-ti ava av${hue}">${e(ini)}</span>`; }
  return `<span class="gx-ti ph">${o.kind === 'logo' ? 'логотип' : o.kind === 'photo' ? 'фото' : 'картинка'}</span>`; };
const gxImgs = (el, list) => { const p = A.page, all = list.flatMap(b => gxSlots(b, p).map(o => ({b, o})));
  if (!all.length) { el.innerHTML = '<p class="gx-note">На странице нет картинок и иконок</p>'; return; }
  el.innerHTML = `<div class="gx-ig">${all.map(({b, o}) => `<button class="gx-it${o.kind === 'icon' ? ' ic' : ''}" data-asb="${e(b.id)}" data-ask2="${e(o.key)}" title="${e(roleName(b) + (o.n ? ' · ' + o.n : '') + (o.alt || o.title ? ' — ' + (o.alt || o.title) : ''))}">${gxTileOf(b, o)}</button>`).join('')}</div>`;
  el.onclick = ev => { const x = ev.target.closest('[data-asb]'); if (!x) return; const b = p.blocks.find(y => y.id === x.dataset.asb); pickAsset(b, x.dataset.ask2, () => gxImgs(el, list)); }; };
const pickAsset = (b, key, done) => { const p = A.page, ic = iconSlots(b).find(o => o.key === key); if (ic) return pickIcon(b, key, done);
  const o = G.imageSlots(b, p).find(y => y.key === key); if (!o) return; const t0 = G.tpl(b.tpl), type = t0 ? G.imgSlotType(t0) : 'фото';
  const busy = new Set(p.blocks.filter(x => x !== b).flatMap(x => Object.values(x.images || {}).map(v => v && v.lib).filter(Boolean)));
  const m = G.imgMatch(G.iconText(b, key), G.imgCtx(p), {type, n: 12}), lib = [...m, ...G.images().filter(x => x.type === type && !m.includes(x))].sort((a, c) => busy.has(a.id) - busy.has(c.id)).slice(0, 60);
  const own = ((b.images || {})[key] || {}).data, nm = o.kind === 'photo' ? 'Фото' : o.kind === 'logo' ? 'Логотип' : 'Картинка';
  const s = sheet(`<div class="sh-h"><div><h2>${nm}${o.n ? ' ' + o.n : ''}</h2>${o.alt || o.text ? `<p class="sub">${e(String(o.alt || o.text).slice(0, 60))}</p>` : ''}</div><button class="ib round ok" data-close aria-label="Готово">${I.check}</button></div>
    <div class="sh-b"><label class="gx-up">${svgI('<path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>')}<span>Загрузить свою</span><input type="file" accept="image/*" hidden></label>
      <div class="gx-ag">${own ? `<button class="on" data-own title="Своя картинка"><img src="${own}" alt=""></button>` : ''}${o.kind === 'img' ? lib.map(x => `<button class="${!own && x.id === o.lib ? 'on' : ''}" data-alib="${e(x.id)}" title="${e(x.alt)}" aria-label="${e(x.alt)}"><img src="${G.imgUrl(x.id, '1:1', 'S')}" alt="" loading="lazy"></button>`).join('') : ''}</div></div>`, {cls: 'tall'});
  const fin = () => { save(); redrawBlock(b); s.close(true); done && done(); };
  s.$$('[data-alib]').forEach(x => x.onclick = () => { b.images = b.images || {}; b.images[key] = {lib: x.dataset.alib}; fin(); });
  s.$('.gx-up input').onchange = async ev => { const f = ev.target.files[0]; if (!f) return; if (f.size > 25e6) return toast('Картинка больше 25 МБ — выберите поменьше.');
    try { const r = await webImage(f, o.ratio, o.size, o.kind); b.images = b.images || {}; b.images[key] = {...(b.images[key] || {}), data: r.data}; fin(); toast(`Картинка ${r.w}×${r.h}${r.cropped ? ' — обрезана под ' + o.ratio : ''}`); }
    catch (err) { toast('Не удалось открыть картинку: ' + err.message); } }; };
/* «Другие виды»: по одному шаблону каждого вида, которого нет среди подходящих, — чтобы любой блок можно было сделать вопросами, карточками, текстом… */
const OTHER_V = ['cards', 'list', 'chess', 'numbers', 'text', 'accent', 'faq'];
const otherViews = (b, p, have) => { if (b.role === 'hero' || G.isCta(b)) return []; const S = G.starterSet && G.starterSet();
  const all = G.tpls().filter(t => (!t.component || ['accordion', 'article-text'].includes(t.id)) && G.isLive(t) && (!S || S.has(t.id)) && !['Первый экран', 'Регистрация', 'Видео'].includes(G.typeOf(t)));
  return OTHER_V.filter(v => !have.has(v)).map(v => all.filter(t => G.viewOf(t) === v).map(t => { try { return {t, ...G.score(b, t, p)}; } catch (err) { return {t, tier: 9, score: 0}; } }).sort((a, c) => (a.tier || 0) - (c.tier || 0) || (c.score || 0) - (a.score || 0))[0]).filter(Boolean); };
/* примерка макета: рисуем блок с другим шаблоном и тут же возвращаем данные блока на место */
let peekT = null, peekId = null, peekWas = null; /* настоящее содержимое блока на время примерки */
const tplPeek = (b, id) => { clearTimeout(peekT); peekT = setTimeout(() => { const cur = G.tpl(b.tpl), t0 = id && G.tpl(id); if (!t0 || (cur && G.famOf(t0) === G.famOf(cur))) id = null; if (id === peekId) return; peekId = id;
  const el = $app.querySelector(`.cb[data-id="${b.id}"]`); if (!el) return;
  if (!id) { if (peekWas && peekWas.el === el) keepView(() => el.replaceChildren(...peekWas.nodes)); peekWas = null; return; }
  if (!peekWas || peekWas.el !== el) peekWas = {el, nodes: [...el.childNodes]};
  const was = {tpl: b.tpl, tplLock: b.tplLock, tplHold: b.tplHold, values: b.values, role: b.role};
  { const t = G.variant(b, t0, A.page) || t0; b.tpl = t.id; b.tplLock = true; b.values = null; if (G.viewOf(t) === 'faq') b.role = 'faq'; else if (b.role === 'faq') b.role = 'block'; }
  try { keepView(() => { el.innerHTML = bn(b, A.page.blocks.indexOf(b)) + blockHTML(b, A.page); }); } finally { Object.assign(b, was); } }, id ? 70 : 40); };
const gxTpl = (b, el) => { const p = A.page; let ranked = G.rank(b, p); const lv = ranked.filter(r => G.isLive(r.t)); if (lv.length) ranked = lv; ranked = ranked.filter(r => (r.tier || 0) <= 2).length ? ranked.filter(r => (r.tier || 0) <= 2 && !(G.tpl(r.t.id) || {}).component) : ranked;
  /* плитки по виду: карточки, список, шахматка… Порядок запоминаем, пока открыт этот раздел: выбор шаблона плитки не переставляет */
  /* плитка = макет: варианты по числу пунктов, кнопкам и стороне не показываем — их подбирает код под текст */
  { const cur = G.famOf(G.tpl(b.tpl)), seen = new Set(); ranked = ranked.filter(r => { const f = G.famOf(r.t); if (seen.has(f)) return false; seen.add(f); return true; }).map(r => G.famOf(r.t) === cur && G.tpl(b.tpl) ? {...r, t: G.tpl(b.tpl)} : r); }
  let top = ranked.slice(0, 15), oth;
  if (GX.tord && GX.tord.id === b.id) { const by = new Map(ranked.map(r => [r.t.id, r])); top = GX.tord.ids.map(id => by.get(id) || (G.tpl(id) ? {t: G.tpl(id)} : null)).filter(Boolean); oth = (GX.tord.oth || []).map(id => G.tpl(id)).filter(Boolean).map(t => ({t})); }
  else { if (b.tpl && !top.some(r => G.famOf(r.t) === G.famOf(G.tpl(b.tpl))) && G.tpl(b.tpl)) top.push({t: G.tpl(b.tpl)}); oth = otherViews(b, p, new Set(top.map(r => G.viewOf(r.t)))); GX.tord = {id: b.id, ids: top.map(r => r.t.id), oth: oth.map(r => r.t.id)}; }
  const order = [...new Set(top.map(r => G.viewOf(r.t)))], tile = r => `<button class="gx-tile${G.famOf(r.t) === G.famOf(G.tpl(b.tpl)) ? ' on' : ''}" data-tp="${e(r.t.id)}" title="${e(tplLabel(r.t).name)}"><span class="gx-sk">${tplSketch(r.t)}</span></button>`;
  el.innerHTML = order.map(v => `${order.length > 1 || oth.length ? `<p class="gx-sub">${e(G.VIEWS[v] || v)}</p>` : ''}<div class="gx-tiles">${top.filter(r => G.viewOf(r.t) === v).map(tile).join('')}</div>`).join('')
    + (oth.length ? `<p class="gx-sub">Другие виды</p><div class="gx-tiles">${oth.map(tile).join('')}</div>` : '');
  /* навели (или перешли клавишей Tab) — блок на странице сразу показывает этот макет; сам блок не меняется и модель не вызывается. Увели — возвращается как было */
  const tile1 = ev => { const x = ev.target.closest && ev.target.closest('[data-tp]'); return x && el.contains(x) ? x : null; };
  el.onpointerover = ev => { if (ev.pointerType === 'touch') return; const x = tile1(ev); if (x) tplPeek(b, x.dataset.tp); };
  el.onpointerleave = () => tplPeek(b, null);
  el.onfocusin = ev => { const x = tile1(ev); if (x && x.matches(':focus-visible')) tplPeek(b, x.dataset.tp); };
  el.onfocusout = ev => { if (!el.contains(ev.relatedTarget)) tplPeek(b, null); };
  /* выбор шаблона другого вида меняет и роль: аккордеон — блок вопросов; текст под новый шаблон раскладывает модель */
  el.onclick = ev => { const x = ev.target.closest('[data-tp]'); if (x) { clearTimeout(peekT); peekId = null; peekWas = null; const t0 = G.tpl(x.dataset.tp), t = G.variant(b, t0, p) || t0; b.tpl = t.id; b.tplLock = true; b.values = null;
      if (t && G.viewOf(t) === 'faq' && b.role !== 'faq') b.role = 'faq'; else if (t && G.viewOf(t) !== 'faq' && b.role === 'faq') b.role = 'block';
      save(); redrawBlock(b); gxTpl(b, el); fitToTpl(b, true); return; }
    if (ev.target.closest('[data-tpr]')) { b.tplLock = false; repick(b); save(); redrawBlock(b); gxTpl(b, el); } }; };
/* «Текст»: тот же редактор строк с ИИ, только в главе; изменения — когда уходишь из поля */
const gxText = (b, el) => textSheet(b, el);
/* справа сверху: размер экрана (меню) и «Поделиться» (меню); в превью — ⌂, «Редактировать», «Поделиться» */
const gxFloats = () => { const F = $app.querySelector('#gxFl'); if (!F) return; const r = ready(A.page.intake && A.page.intake.D, A.page), n = r ? r.blk.length + r.miss.length : 0, stuck = r ? r.blk.length : 0;
  const menu = () => GX.share === 'warn' ? `<div class="gx-menu" role="menu"><p class="gx-mh">Гость застрянет: ${stuck}</p><button data-sh="fix" class="neg">${svgI(gxIc.warn)}<span>Исправить</span></button><button data-sh="any">${svgI(gxIc.go)}<span>Поделиться всё равно</span></button></div>`
    : GX.share === 'fmt' ? `<div class="gx-menu" role="menu"><button data-sh="pdf">${svgI(gxIc.pdf)}<span>PDF на согласование</span></button><button data-sh="zip"${stuck ? ' class="off"' : ''}>${svgI(gxIc.zip)}<span>Архив для вёрстки</span></button></div>` : '';
  const dv = DEVS.find(d => d[0] === devW());
  F.innerHTML = GX.pv ? `<div class="gx-fl-l"><button class="gx-fb" data-f="home" aria-label="Все страницы" title="Все страницы">${gxIc.home}</button><button class="gx-fbl" data-f="edit">${gxIc.pen}<span>Редактировать</span>${n ? `<b class="gx-cnt">${n}</b>` : ''}</button></div><div class="gx-fl-r"><button class="gx-fbl dk" data-f="share">${gxIc.share}<span>Поделиться</span></button>${menu()}</div>`
    : `<span></span><div class="gx-fl-r"><div class="gx-dd"><button class="gx-fb" data-f="dev" aria-haspopup="menu" aria-expanded="${GX.dev}" title="Размер экрана: ${dv[1]}">${dv[2]}</button>${GX.dev ? `<div class="gx-menu" role="menu">${DEVS.map(([w, n0, ic]) => `<button data-w="${w}" class="${w === dv[0] ? 'on' : ''}">${ic}<span>${n0}</span>${w === dv[0] ? I.check : ''}</button>`).join('')}</div>` : ''}</div><div class="gx-dd"><button class="gx-fb" data-f="share" aria-label="Поделиться" title="Поделиться">${gxIc.share}</button>${menu()}</div></div>`; };
const gxDraw = () => { canvas(); gxCanvasBind(); gxPanel(); };
/* холст: клик по разделу — его настройки; превью — без выбора, как у гостя */
/* у раздела с замечанием карандаш при наведении — цвета замечания: красный «застрянет», жёлтый «сомневается» */
const gxMarks = () => { const M = $app.querySelector('#eMain'); if (!M || !A.page) return; const QI = GX.pv ? [] : gxIssues(A.page);
  M.querySelectorAll('.cb').forEach(x => { const q = QI.filter(y => y.block && y.block.id === x.dataset.id); x.classList.toggle('gx-er', q.some(y => y.lv === 'stuck')); x.classList.toggle('gx-wr', !!q.length && !q.some(y => y.lv === 'stuck')); }); };
const gxCanvasBind = () => { const M = $app.querySelector('#eMain'); if (!M) return; document.body.classList.toggle('gx-pv', GX.pv);
  gxMarks();
  M.querySelectorAll('.cb').forEach(x => { if (!GX.pv && !x.querySelector(':scope > .gx-pen')) x.insertAdjacentHTML('afterbegin', `<span class="gx-pen" aria-hidden="true">${gxIc.pen}</span>`); x.onmouseenter = null; x.ondblclick = null; x.classList.toggle('sel', !GX.pv && x.dataset.id === A.sel); x.classList.toggle('hl', !GX.pv && !A.sel && x.dataset.id === GX.hl);
    x.onclick = ev => { if (GX.pv || ev.target.closest('.tips')) return; ev.stopPropagation(); A.sel = x.dataset.id; GX.sg = 'text'; GX.ans = ''; gxCanvasBind(); gxPanel(); }; });
  M.onclick = null; if (GX.pv) { const cv = M.querySelector('.cvp'); if (cv) { cv.style.width = '100%'; cv.style.zoom = 1; cv.style.setProperty('--z', 1); } } else fitCv(M); };
const editor = () => {
  if (cat) { const h = cat; cat = null; h.close(true); } document.body.classList.remove('picking'); document.body.classList.add('gx');
  const p = A.page; if (A.sel && !p.blocks.some(b => b.id === A.sel)) A.sel = null;
  $app.innerHTML = `<aside class="gx-p" id="gxP" aria-label="Редактор"><div class="gx-top"><button class="gx-ib" id="gxHm" aria-label="Все страницы" title="Все страницы">${gxIc.home}</button><button class="gx-ib" id="gxHb" aria-label="Назад к странице" title="Назад к странице" hidden>${gxIc.back}</button><h1 id="gxT"></h1><button class="gx-ib" id="gxX" aria-label="Скрыть панель" title="Скрыть панель — посмотреть как гость">${gxIc.side}</button></div><div class="gx-acc" id="gxAcc"></div><div class="gx-ft" id="gxF"></div></aside>
    <div class="gx-w"><main id="eMain"></main><div class="gx-fl" id="gxFl"></div></div><div class="bbar" id="eGear" hidden></div>`;
  A.mode = 'page'; canvas(); gxCanvasBind(); gxPanel();
  const P = $app.querySelector('#gxP');
  P.querySelector('#gxHm').onclick = () => { save(); GX.pv = false; document.body.classList.remove('gx', 'gx-pv'); go('home'); };
  P.querySelector('#gxHb').onclick = () => { A.sel = null; GX.ans = ''; gxCanvasBind(); gxPanel(); };
  /* закрыть панель — превью заново: сверху, анимации с начала */
  P.querySelector('#gxX').onclick = () => { A.sel = null; GX.pv = true; GX.share = ''; GX.dev = false; save(); A.seen = Object.assign(new Set(), {page: A.page.id}); const M = $app.querySelector('#eMain'); if (M) M.scrollTop = 0; canvas(); gxFloats(); if (M) M.scrollTop = 0; };
  P.onclick = async ev => { const x = ev.target.closest('button,[data-hl],[data-iss]'); if (!x) return; const d = x.dataset, p = A.page, b = A.sel && p.blocks.find(y => y.id === A.sel);
    if (d.hx) { const k = d.hx;
      if (b) { if (k === 'text') { const o = blockOrig(b); if (o) b.text = o; b.values = null; b.tplLock = false; repick(b); }
        if (k === 'tpl') { b.tplLock = false; b.values = null; repick(b); }
        if (k === 'color' && b.look) b.look.bg = null; if (k === 'anim' && b.look) b.look.anim = null;
        save(); gxDraw(); if (k === 'anim') replayAnim(b); return toast('Сброшено — как собрала Гриди'); }
      if (k === 'look') { p.blocks.forEach(x => { if (x.look) { x.look.bg = null; x.look.anim = null; } }); p.look = {}; }
      save(); gxDraw(); return toast('Сброшено — как собрала Гриди'); }
    if (d.iss) { if (ev.target.closest('.gx-f,.gx-ab')) return; const q = gxIssues(p).find(y => y.key === d.iss); if (!q) return;
      if (q.fix === 'offer' && q.offer) { if (!readFix(p, q.offer)) return toast('Блок уже изменился — поправьте его сами'); const R0 = pkRead(p); R0.need = R0.need.filter(y => y.offer !== q.offer); R0.fixed.push({...q.offer}); p.intake.read = R0; save(); gxDraw(); return; }
      if (q.fix === 'main') { A.sel = null; GX.grp = 'main'; return gxPanel(); }
      if (q.fix === 'open' && q.block) { A.sel = q.block.id; GX.sg = 'text'; GX.ans = ''; gxCanvasBind(); gxPanel(); return; }
      if (q.fix === 'answer') { GX.ans = q.key; gxPanel(); const f = P.querySelector('#gxA'); if (f) f.focus(); gxDraft(q); } return; }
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
    /* новый раздел — сразу на странице, перед регистрацией, и сразу в правку текста */
    if (d.pa === 'add') { const nb = G.newBlock('about', '[h2] Новый раздел\nО чём этот раздел'); let i = p.blocks.findIndex(y => G.isCta(y)); if (i < 0) i = p.blocks.length;
      p.blocks.splice(i, 0, nb); A.sel = nb.id; GX.sg = 'text'; GX.ans = ''; save(); gxDraw();
      setTimeout(() => { const el = $app.querySelector(`.cb[data-id="${nb.id}"]`), M = $app.querySelector('#eMain'); if (el && M) M.scrollBy({top: el.getBoundingClientRect().top - M.getBoundingClientRect().top - 72, behavior: 'smooth'});
        const r = P.querySelector('#gxB-text .rte'); if (r) { r.focus(); const g = getSelection(), rg = document.createRange(); rg.selectNodeContents(r.firstElementChild || r); g.removeAllRanges(); g.addRange(rg); } }, 60); return; }
    if (d.pa === 're') { save(); return pkReopen(p); }
    if (d.pa === 'chk') { const st0 = G.llmSettings(), api = st0.mode === 'api' && st0.key; G.autoPick(p);
      if (!(api && p.intake && p.intake.built)) { save(); gxDraw(); const n = gxIssues(p).length; return toast(n ? 'Проверено: ' + G.num(n, 'вопрос', 'вопроса', 'вопросов') + ' гостя' : 'Проверено: гостю всё понятно'); }
      x.disabled = true; x.querySelector('span').textContent = 'Проверяю…'; const R1 = await guestRead(p); save(); gxDraw();
      if (R1) toast(R1.fixed.length ? `Поправила ${G.num(R1.fixed.length, 'место', 'места', 'мест')}` : R1.need.length ? 'Есть вопросы гостя' : 'Гостю всё понятно'); return; }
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
    if (d.sh === 'pdf') { GX.share = ''; gxFloats(); return pdfOpen(p); }
    if (d.sh === 'zip') { if (stuck) return toast('Архив соберётся, когда гость не будет застревать: ' + r.blk[0].text.toLowerCase()); GX.share = ''; gxFloats(); toast('Собираю архив…'); return G.doExport(p).catch(err => toast(err.message)); } };
  if (!window.__gxDoc) { window.__gxDoc = 1; document.addEventListener('click', ev => { if ((GX.dev || GX.share) && !ev.target.closest('.gx-fl-r')) { GX.dev = false; GX.share = ''; gxFloats(); } });
    document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && document.body.classList.contains('gx') && !document.querySelector('.sh-wrap') && !ev.target.matches('input,textarea,[contenteditable]')) { if (A.sel) { A.sel = null; gxCanvasBind(); gxPanel(); } } }); }
};
/* удалить блок: ответы, из которых он собран, уходят в «Не вошло» — вопрос гостя снова в чипсах, шкала честно падает */
const delBlock = b => { const p = A.page, i = p.blocks.indexOf(b); if (i < 0) return; p.blocks.splice(i, 1);
  const D = p.intake && p.intake.D; let back = 0;
  if (D && (b.aids || []).length) { D.answers = D.answers.filter(a => { if (!b.aids.includes(a.id)) return true; if (pkLines(a).length) { D.left.push({text: `${a.q} ${pkLines(a).join(' ')}`, reason: 'unclear'}); back++; } return false; }); }
  A.sel = null; save(); editor(); toast(back ? 'Блок удалён — ответ лежит в «Не вошло», вопрос гостя снова в подсказках' : 'Блок удалён'); };
/* к тексту блока: режим Текст, курсор в конце этого блока */
/* новый блок — чипсами ролей в конце страницы */
/* превью: страница в прототипе Нави, три ширины экрана */

/* 2а. Пустая страница: вставить текст и собрать */
/* новая страница открывается сразу редактором строк, как «Текст»: вставка из документа размечается сама,
   вид строки правится той же панелью. Памятка по разметке не нужна — неверную разметку поправит модель при сборке */
/* 2а'. Разбор — экран загрузки. Модель не подключена — промт и ответ здесь же, вторым шагом.
   Страница сохраняется только после разбора; отмена — назад к тексту, текст на месте. */
const done = async (p, note) => {
  if (p.name === 'Без названия') { const h = p.blocks.find(b => b.role === 'hero'); const t = h && G.src(h).title; if (t) p.name = t.slice(0, 80); }
  A.mode = 'page'; A.after = null; A.sel = null; GX.pv = true; await G.store.put(p); editor();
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
const sibling = (t, k) => G.rowTpl(t, k);
const rowsPlan = (b, t) => G.rowsFor(b, t);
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
/* анимация в редактировании проигрывается только по запросу: выбрали пресет — один раз проигрывается этот блок */
const replayAnim = b => requestAnimationFrame(() => { const M = document.getElementById('eMain'); if (!M) return; const v = visArea(M);
  const els = b ? [M.querySelector(`.cb[data-id="${b.id}"]`)] : [...M.querySelectorAll('.cvp .cb')].filter(x => { const r = x.getBoundingClientRect(); return r.bottom > v.top && r.top < v.bottom; });
  els.forEach(s => { if (!s || s.dataset.anim === 'none') return; const tog = s.dataset.ord === 'together';
    s.querySelectorAll(ANI_EL).forEach((el, i) => el.style.setProperty('--i', tog ? 0 : Math.min(i, 5)));
    s.classList.remove('lk-in', 'lk-still'); void s.offsetWidth; s.classList.add('lk-in'); clearTimeout(s._lk); s._lk = setTimeout(() => s.classList.add('lk-still'), 1800); }); });
/* лист страницы: в редактировании — номер блока и выбор; в превью — как у гостя */
const sheetHTML = (p, guest) => `<div class="cvw"><div class="cv cvp guest${guest ? '' : ' live'}">${p.blocks.filter(b => !guest || (b.role !== 'unparsed' && !G.isEmpty(b))).map((b, i) => guest
  ? `<div class="cb${lookCls(b, p)}" data-id="${e(b.id)}" ${lookAttr(b, p)}>${blockHTML(b, p)}</div>`
  : `<div class="cb ${A.sel === b.id ? 'sel' : ''}${lookCls(b, p)}" data-id="${e(b.id)}" ${lookAttr(b, p)}>${bn(b, i)}${blockHTML(b, p)}</div>`).join('')}</div></div>`;
/* PDF — страница как в превью: те же разделы, цвета, картинки и шрифты, без анимаций; ответы в вопросах раскрыты.
   Chrome и другие — одной длинной страницей по размеру макета; Safari размер листа из стилей не соблюдает — там A4, разделы по возможности не режутся */
const PDF_W = 1280;
const pdfOpen = p => { const w = window.open('', '_blank'); if (!w) return toast('Браузер не дал открыть окно — разрешите всплывающие окна для Гриди');
  const saf = /^((?!chrome|chromium|android|crios|fxios).)*safari/i.test(navigator.userAgent);
  const css = [...document.querySelectorAll('link[rel=stylesheet],style')].map(x => x.outerHTML).join('');
  w.document.open(); w.document.write(`<!doctype html><html lang="ru"><head><meta charset="utf-8"><base href="${e(document.baseURI)}"><title>${e(p.name)}</title>${css}<style>
html,body{margin:0!important;padding:0!important;height:auto!important;overflow:visible!important;background:#fff!important}
*{print-color-adjust:exact!important;-webkit-print-color-adjust:exact!important;animation:none!important;transition:none!important}
.pdf-s,.pdf-s .cvw{padding:0!important;margin:0 auto} .pdf-s{width:${PDF_W}px} .pdf-s .cv.cvp{width:100%!important;zoom:1!important;border-radius:0!important;box-shadow:none!important;overflow:visible!important}
.pdf-s .cb::before,.pdf-s .cb::after{display:none!important} .pdf-s summary{list-style:none}
.pdf-b{position:sticky;top:0;z-index:99;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 20px;background:#080808;color:#fff;font:500 15px/20px Onest,system-ui,sans-serif}
.pdf-b button{height:44px;padding:0 20px;border:0;border-radius:12px;background:#fff;color:#080808;font:600 15px/1 Onest,system-ui,sans-serif;cursor:pointer;flex:none}
@media print{.pdf-b{display:none!important}${saf ? '.pdf-s{zoom:.58}.pdf-s .cb{break-inside:avoid}.pdf-s .cb.lk{box-shadow:0 0 0 100vmax var(--lk-bg);clip-path:inset(0 -100vmax)}' : ''}}
${saf ? '@page{size:A4;margin:0}' : ''}</style></head><body><div class="pdf-b"><span>В окне печати выберите «Сохранить как PDF»</span><button id="pdfGo">Сохранить PDF</button></div><div class="pdf-s">${sheetHTML(p, true)}</div></body></html>`); w.document.close();
  const d = w.document; d.querySelectorAll('details').forEach(x => { x.open = true; });
  d.querySelectorAll('img').forEach(x => { x.loading = 'eager'; });
  const go = () => { if (w.closed) return; if (!saf) { const h = Math.ceil(d.querySelector('.pdf-s').getBoundingClientRect().height) + 1; let st = d.getElementById('pdfPg'); if (!st) { st = d.createElement('style'); st.id = 'pdfPg'; d.head.append(st); }
      /* предел листа PDF — 200 дюймов; страница длиннее делится на листы, раздел не режется */
      st.textContent = `@page{size:${PDF_W}px ${Math.min(h, 19000)}px;margin:0}${h > 19000 ? '.pdf-s .cb{break-inside:avoid}' : ''}`; }
    w.focus(); w.print(); };
  d.getElementById('pdfGo').onclick = go;
  /* печать — когда загрузились стили, шрифты и картинки, но не дольше 6 секунд */
  const load = x => new Promise(r => { x.onload = x.onerror = r; }), css2 = [...d.querySelectorAll('link[rel=stylesheet]')].filter(x => !x.sheet).map(load);
  Promise.race([Promise.all(css2).then(() => d.fonts && d.fonts.ready).then(() => Promise.all([...d.images].filter(x => !x.complete).map(load))), new Promise(r => setTimeout(r, 6000))]).then(() => w.setTimeout(go, 300)); };
/* итоговая страница файлом (в архив): разметка превью, только нужные ей стили, картинки внутри, кнопки — ссылками, анимации — как у гостя */
const asData = async u => { try { const c = new AbortController(), t = setTimeout(() => c.abort(), 8000), r = await fetch(u, {signal: c.signal}); if (!r.ok) throw 0; const bl = await r.blob(); clearTimeout(t);
  return await new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(bl); }); } catch (err) { return u; } };
const usedCss = doc => { const keys = [], hit = sel => { const s = sel.replace(/::[\w-]+(\([^)]*\))?|:(hover|active|focus-visible|focus-within|focus|visited|checked|disabled)\b/g, ''); try { return !!doc.querySelector(s.replace(/(^|[\s>+~,(])(?=$|[\s>+~,)])/g, '$1*')) || !!doc.querySelector(s); } catch (err) { return true; } };
  const walk = rs => [...rs].map(r => { if (r.selectorText != null) return hit(r.selectorText) ? r.cssText : ''; if (r.type === 7) { keys.push(r); return ''; }
    if (r.cssRules) { const x = walk(r.cssRules); return x ? r.cssText.slice(0, r.cssText.indexOf('{')) + '{' + x + '}' : ''; } return r.cssText; }).filter(Boolean).join('\n');
  let raw = ''; const css = [...document.styleSheets].map(s => { try { return walk(s.cssRules); } catch (err) { if (s.href && !/fonts\.googleapis/.test(s.href)) raw += `<link rel="stylesheet" href="${e(s.href)}">`; return ''; } }).join('\n');
  return {raw, css: css + '\n' + keys.filter(k => css.includes(k.name)).map(k => k.cssText).join('\n')}; };
G.pageFile = async p => { const doc = new DOMParser().parseFromString(`<!doctype html><html lang="ru"><head></head><body>${sheetHTML(p, true)}</body></html>`, 'text/html'), seo = p.intake && p.intake.D ? G.seoOf(p) : null, cv = doc.querySelector('.cvp');
  /* в превью кнопка — не ссылка; в файле ведёт туда, куда указал автор */
  p.blocks.forEach(b => { const el = doc.querySelector(`.cb[data-id="${b.id}"]`); if (!el) return; const L = [...b.text.matchAll(/^(?:\[[^\]]*\]\s*|-\s*)?(.*?)\s*\|\s*((?:https?:\/\/|#|mailto:|tel:|\/)\S+)\s*$/gm)];
    el.querySelectorAll('.wf-btn').forEach(x => { const m = L.find(l => l[1].split(' — ').pop().trim() === x.textContent.trim()) ; if (!m) return; const a = doc.createElement('a'); a.className = x.className; a.href = m[2]; a.innerHTML = x.innerHTML; a.style.textDecoration = 'none'; x.replaceWith(a); }); });
  await Promise.all([...doc.images].map(async x => { x.removeAttribute('loading'); const u = x.getAttribute('src') || ''; if (/^https?:/.test(u)) x.src = await asData(u); }));
  const {raw, css} = usedCss(doc), fonts = [...document.querySelectorAll('link[href*="fonts.googleapis.com/css"]')].map(x => x.outerHTML).join('');
  return `<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(seo ? seo.title : p.name)}</title>${seo ? `<meta name="description" content="${e(seo.description)}"><meta name="robots" content="${e(seo.robots)}">` : ''}
${fonts}${raw}
<style>
${css.replace(/<\/style/gi, '<\\/style')}
html,body{margin:0;padding:0;height:auto;min-height:0;overflow:visible;background:#fff;user-select:auto;-webkit-user-select:auto}html{overflow-x:clip}
.cvw{padding:0}.cv.cvp{width:100%!important;border-radius:0;box-shadow:none;overflow:visible}.cb::before,.cb::after{display:none!important}.cb summary,.cb a{cursor:pointer}
</style></head><body>
${cv ? cv.parentElement.outerHTML : ''}
<script>
/* появление блоков и параллакс — по мере прокрутки */
(function () { var cv = document.querySelector('.cvp'); if (!cv || !window.IntersectionObserver || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var EL = '${ANI_EL}'; cv.classList.add('lk-armed');
  var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (!x.isIntersecting) return; var t = x.target; t.classList.add('lk-in'); io.unobserve(t); setTimeout(function () { t.classList.add('lk-still'); }, 1800); }); }, {rootMargin: '0px 0px -8% 0px'});
  cv.querySelectorAll('[data-anim]').forEach(function (s) { s.querySelectorAll(EL).forEach(function (el, i) { el.style.setProperty('--i', s.dataset.ord === 'together' ? 0 : Math.min(i, 5)); }); io.observe(s); });
  var P = cv.querySelectorAll('[data-plx=on] [data-img] img'); if (!P.length) return;
  var f = function () { P.forEach(function (im) { var r = im.parentElement.getBoundingClientRect(); im.style.scale = '1.15'; im.style.translate = '0 ' + ((r.top + r.height / 2 - innerHeight / 2) * -.15).toFixed(1) + 'px'; }); }; addEventListener('scroll', f, {passive: true}); addEventListener('resize', f); f(); })();
<\/script></body></html>`; };
let GOFF = null;
/* один режим — страница как у гостя. Шестерёнка у блока при наведении (снаружи листа, если есть место) выбирает блок; остальные бледнеют */
/* без прыжков скролла: перед перерисовкой запоминаем, где стоит выбранный (или верхний видимый) раздел, и возвращаем его на то же место.
   Если страница стала короче, а мы внизу, браузер дёрнул бы скролл вверх — снизу держим пустое место, пока автор сам не прокрутит выше */
const keepPad = (M, px) => { let sp = M.querySelector(':scope > .keep-pad'); if (px <= 0) { if (sp) sp.remove(); return; } if (!sp) { sp = document.createElement('div'); sp.className = 'keep-pad'; sp.setAttribute('aria-hidden', 'true'); M.append(sp); } sp.style.height = px + 'px'; };
const keepView = (fn, M = $app.querySelector('#eMain')) => { if (!M) return fn(); const top0 = M.getBoundingClientRect().top;
  const bl = [...M.querySelectorAll('.cb')], vis = x => { const r = x.getBoundingClientRect(); return r.bottom > top0 && r.top < top0 + M.clientHeight; };
  const an = (A.sel && bl.find(x => x.dataset.id === A.sel && vis(x))) || bl.find(x => x.getBoundingClientRect().bottom > top0 + 8);
  const id = an && an.dataset.id, off = an ? an.getBoundingClientRect().top - top0 : 0, st = M.scrollTop; fn();
  if (!st) { M.scrollTop = 0; return; }
  const el = id && M.querySelector(`.cb[data-id="${id}"]`), want = el ? M.scrollTop + el.getBoundingClientRect().top - M.getBoundingClientRect().top - off : st;
  const sp0 = M.querySelector(':scope > .keep-pad'), cur = sp0 ? sp0.offsetHeight : 0; keepPad(M, Math.max(0, want + M.clientHeight - (M.scrollHeight - cur)));
  M.scrollTop = want;
  if (!M.__kp) { M.__kp = 1; M.addEventListener('scroll', () => { const sp = M.querySelector(':scope > .keep-pad'); if (!sp) return; keepPad(M, Math.min(sp.offsetHeight, M.scrollTop + M.clientHeight - (M.scrollHeight - sp.offsetHeight))); }, {passive: true}); } };
const canvas = () => keepView(canvas0);
const canvas0 = () => { if (GOFF) { GOFF(); GOFF = null; }
  const p = A.page, main = $app.querySelector('#eMain');
  if (!A.seen || A.seen.page !== p.id) A.seen = Object.assign(new Set(), {page: p.id});
  { const gg = document.getElementById('eGear'); if (gg && gg.parentNode === main) main.after(gg); }
  /* в редактировании появления не играют (кроме блока, у которого меняют анимацию); блок, который уже видели, в превью тоже стоит на месте */
  if (!GX.pv) p.blocks.forEach(b => A.seen.add(b.id));
  main.innerHTML = sheetHTML(p, false); fitCv(main); GOFF = guestOn(main, p, A.seen);
  gxCanvasBind();
};
/* «Дизайн» — одно окно: слева Макет, Цвет, Картинки, Анимации; последняя открытая вкладка запоминается */
/* схема макета для превью — как в прототипе: серые плашки вместо живого блока */
const tplSketch = t => { const o = [], m = t.media || {}, kd = m.kind, L = t.layout, it = t.items;
  const R = (x, y, w, h, r = 1.5, a = .16) => o.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(1, w).toFixed(1)}" height="${Math.max(1, h).toFixed(1)}" rx="${r}" fill-opacity="${a}"/>`);
  const has = (fs, role) => (fs || []).some(f => f.role === role), btn = has(t.fields, 'btn');
  /* шахматка с пунктами: строки «картинка — текст», картинка меняет сторону */
  if (it && L === 'listsplit') { R(6, 5, 30, 4); const n = Math.min(it.n || 3, 3), h = (47 - (n - 1) * 4) / n;
    for (let k = 0; k < n; k++) { const y = 14 + k * (h + 4), l = k % 2 === 0; R(l ? 6 : 74, y, 20, h, 2, .2); const x = l ? 30 : 6; R(x, y + 1, 30, 3, 1, .3); R(x, y + 6, 40, 2); if (h > 12) R(x, y + 10, 34, 2); }
    return `<svg class="sk" viewBox="0 0 100 66" preserveAspectRatio="none" fill="currentColor">${o.join('')}</svg>`; }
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
/* удаление — единственное, что нельзя «Вернуть» у блока: несколько секунд кнопка «Вернуть» в уведомлении */
const undoToast = (text, undo) => { document.querySelectorAll('.utoast').forEach(x => x.remove()); const t = document.createElement('div'); t.className = 'utoast'; t.setAttribute('role', 'status');
  t.innerHTML = `<span>${e(text)}</span><button class="pill sm">Вернуть</button>`; document.body.appendChild(t); const tm = setTimeout(() => t.remove(), 7000);
  t.querySelector('button').onclick = () => { clearTimeout(tm); t.remove(); undo(); }; };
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
const select = (id, still) => { A.sel = id; gxCanvasBind(); gxPanel();
  if (!still) requestAnimationFrame(() => { const el = $app.querySelector(`.cb[data-id="${id}"]`), M = document.getElementById('eMain'); if (!el || !M) return;
    const r = el.getBoundingClientRect(), b = M.getBoundingClientRect(); if (r.top < b.top + 72 || r.top > b.bottom - 160) M.scrollBy({top: r.top - b.top - 72, behavior: 'smooth'}); }); };
/* видимая часть полотна: под шапкой и над нижней панелью */
const visArea = M => { const b = M.getBoundingClientRect(), hd = document.getElementById('eHd'), dk = document.getElementById('eDockMain');
  const top = Math.max(b.top, hd ? hd.getBoundingClientRect().bottom : b.top) + 4, dt = dk && dk.offsetHeight ? dk.getBoundingClientRect().top : b.bottom;
  return {top, bottom: Math.min(b.bottom, dt) - 8}; };
const unselect = () => { A.sel = null; if (cat) { const h = cat; cat = null; h.close(true); } if (A.view === 'edit' && A.page) { gxCanvasBind(); gxPanel(); } };
const lookBlock = b => { const el = $app.querySelector(`.cb[data-id="${b.id}"]`); if (!el) return; const t = document.createElement('div'); t.innerHTML = `<div ${lookAttr(b, A.page)}></div>`; const n = t.firstChild;
  ['style', 'data-anim', 'data-trig', 'data-ord', 'data-btn', 'data-plx'].forEach(a => n.hasAttribute(a) ? el.setAttribute(a, n.getAttribute(a)) : el.removeAttribute(a));
  el.classList.toggle('lk', !!lookCls(b, A.page)); redrawBlock(b); };
const redrawBlock = b => keepView(() => redrawBlock0(b));
const redrawBlock0 = b => { const el = $app.querySelector(`.cb[data-id="${b.id}"]`); if (!el) return; const r = report(A.page);
  el.innerHTML = bn(b, A.page.blocks.indexOf(b)) + blockHTML(b, A.page);
  const nx = el.nextElementSibling; if (nx && nx.classList.contains('tips')) nx.remove(); el.insertAdjacentHTML('afterend', tipPlate(b, A.page)); bindTips(el.parentElement);
  const bd = $app.querySelector('#eOut .badge'); if (bd) { bd.textContent = r.count; bd.hidden = !r.count; bd.className = 'badge ' + r.grade.level; }
  gxCanvasBind(); };

/* панель выбранного блока: промты одной строкой + быстрые действия */
const tplLabel = t => { const c = t.ctor; if (!c) return {name: t.name, sub: '', type: t.component ? 'Компоненты' : t.name.split('-')[0]}; const q = c.p || {}, o = [];
  if (q.n) o.push(q.n + (c.type === 'Карточки' ? ' в ряд' : ''));
  if (q.pos) o.push({Lt: 'слева', Rt: 'справа', Ct: 'по центру', Bg: 'на фоне'}[q.pos] || q.pos);
  if (q.media && q.media !== 'нет') o.push({I: 'иконки', A: 'фото', L: 'большая картинка', M: 'картинка', S: 'малая картинка'}[q.media] || q.media);
  if (+q.btn) o.push(q.btn === '1' ? 'кнопка' : q.btn + ' кнопки'); if (q.ibtn === 'да') o.push('кнопки у карточек');
  return {name: c.type, sub: o.join(' · '), type: c.type}; };
const why = r => [...(r.bad || []), ...(r.why || []).filter(x => !/^(всё на месте|компонент|рекомендован|текстовый|ряды)/.test(x))].slice(0, 3).join(' · ');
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
const AG = [['type', 'Появление блока', [['auto', 'Как у страницы'], ['none', 'Нет'], ['fade', 'Проявление'], ['rise', 'Подъём'], ['left', 'Выезд слева'], ['right', 'Выезд справа'], ['grow', 'Увеличение'], ['blur', 'Размытие']]],
  ['ord', 'Порядок', [['auto', 'Как у страницы'], ['together', 'Одновременно'], ['seq', 'По очереди']]],
  ['btn', 'Кнопки', [['auto', 'Как у страницы'], ['none', 'Нет'], ['lift', 'Подъём'], ['theme', 'Смена цвета']]],
  ['plx', 'Параллакс картинок', [['auto', 'Как у страницы'], ['off', 'Нет'], ['on', 'Есть']]]];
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
    canvas(); if (A.sel) select(A.sel, true); };
  /* полоса шагов — как в univer.se: дискретные ячейки, выбранная в рамке */
  const strip = (id, items, cur) => `<div class="stp" id="${id}" role="radiogroup">${items.map(([v, c, n]) => `<button role="radio" aria-checked="${v === cur}" aria-label="${e(n)}" title="${e(n)}" data-v="${e(v)}" style="background:${c}"></button>`).join('')}</div>`;
  const draw = () => { let body = '';
    if (k === 'img') { const rows = (b ? [b] : p.blocks).map(x => ({b: x, sl: G.imageSlots(x, p), ic: iconSlots(x), t: G.tpl(x.tpl)})).filter(r => r.sl.length || r.ic.length);
      /* в окне «Дизайн»: у каждого места — заголовок (что это и к чему), под ним 1–2 строки выбора: своя картинка или подходящие из библиотеки; у иконок — подходящие иконки */
      const short = t => { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > 44 ? t.slice(0, 42) + '…' : t; };
      const libFor = (bb, o) => { const t0 = G.tpl(bb.tpl), type = t0 ? G.imgSlotType(t0) : 'фото', m = G.imgMatch(G.iconText(bb, o.key), G.imgCtx(p), {type, n: 8}), rest = G.images().filter(x => x.type === type && !m.includes(x)), L = [...m, ...rest].slice(0, 8);
        /* предложенные — всегда в одном порядке; выбранная из библиотеки, которой нет среди них, встаёт последней */
        if (o.lib && !L.some(x => x.id === o.lib)) { const cur = G.images().find(x => x.id === o.lib); if (cur) L[L.length - 1] = cur; } return L; };
      if (s.sh && s.sh.classList.contains('sty') && rows.length) body = rows.map(r => r.sl.map(o => `<p class="slt"><b>${o.n ? 'Картинка ' + o.n : 'Картинка'}</b><span>${e(short(o.text || o.alt || G.iconText(r.b, o.key)))}</span></p><div class="igr">${(() => { const up = ((r.b.images || {})[o.key] || {}).data; return up ? `<button class="on" data-imall="${e(r.b.id)}" title="Своя картинка"><img src="${up}" alt=""></button>` : ''; })()}${o.kind === 'img' ? libFor(r.b, o).map(x => `<button class="${x.id === o.lib && !((r.b.images || {})[o.key] || {}).data ? 'on' : ''}" data-libb="${e(r.b.id)}|${e(o.key)}|${e(x.id)}" title="${e(x.alt)}" aria-label="${e(x.alt)}"><img src="${G.imgUrl(x.id, o.ratio, 'S')}" alt="" loading="lazy"></button>`).join('') : ''}<button class="more" data-imall="${e(r.b.id)}" title="Все картинки и загрузка своей">Все</button></div>`).join('')
          + r.ic.map(o => { const f = G.iconFor(r.b, o.key), sug = G.iconMatch(G.iconText(r.b, o.key), 15), list = [...new Map([...sug, ...(f ? [f.ic] : []), ...G.icons()].map(ic => [ic.id, ic])).values()].slice(0, 13); if (f && !list.some(ic => ic.id === f.ic.id)) list[12] = f.ic;
            return `<p class="slt"><b>${o.n ? 'Иконка ' + o.n : 'Иконка'}</b><span>${e(short(o.title))}</span></p><div class="icr">${list.map(ic => `<button class="${f && ic.id === f.ic.id ? 'on' : ''}" data-icp="${e(r.b.id)}|${e(o.key)}|${e(ic.id)}" title="${e(ic.name)}" aria-label="${e(ic.name)}">${ic.svg}</button>`).join('')}<button class="more" data-icb="${e(r.b.id)}" data-ick="${e(o.key)}" title="Все иконки">Все</button></div>`; }).join('')).join('');
      else body = rows.length ? rows.map(r => `<p class="dvd"><span>${p.blocks.indexOf(r.b) + 1}. ${e(roleName(r.b))}</span><i>${e(r.t ? tplLabel(r.t).name : '')}</i></p><div class="list">${
          r.sl.map(o => `<label class="row pimg" title="${o.data ? 'Заменить картинку' : 'Загрузить картинку'}"><input type="file" accept="image/*" hidden data-upb="${e(r.b.id)}" data-key="${e(o.key)}"><span class="pimg-t">${o.data ? `<img src="${o.data}" alt="">` : `<i style="aspect-ratio:${o.ratio.replace(':', '/')}"></i>`}</span><span><b>${o.n ? 'Картинка ' + o.n : 'Картинка'} · ${e(o.ratio)}</b><small>${e(o.alt || '')}</small></span><em class="pimg-a">${o.data ? 'Заменить' : 'Загрузить'}</em></label>`).join('')
          + r.ic.map(o => { const f = G.iconFor(r.b, o.key); return `<button class="row pimg" data-icb="${e(r.b.id)}" data-ick="${e(o.key)}"><span class="pimg-t ic">${f ? f.ic.svg : sd('StarCircle', I.icons)}</span><span><b>${o.n ? 'Иконка ' + o.n : 'Иконка'}</b><small>${e((o.title || '').slice(0, 60))}${f && f.auto ? ' · подобрана' : ''}</small></span><em class="pimg-a">Сменить</em></button>`; }).join('')}</div>`).join('')
        : empty(b ? 'В шаблоне этого блока нет картинок и иконок' : 'На странице нет картинок и иконок', b ? 'Выберите шаблон с картинкой.' : ''); }
    if (k === 'anim') { const own = animOf((b ? b.look : p.look) && (b ? b.look : p.look).anim) || {}, res = animRes(b, p);
      const cur = g => b ? own[g] || 'auto' : own[g] && own[g] !== 'auto' ? own[g] : PAGE_ANIM[g];
      const AGS = {type: 'Появление', ord: 'Порядок', btn: 'Кнопки', plx: 'Параллакс'};
      /* у блока «Как у страницы» — в поле видно, что именно досталось от страницы */
      const AS = ([g, n, list]) => { const au = b && cur(g) === 'auto'; return gxSel('', AGS[g], list.filter(([v]) => b || v !== 'auto'), cur(g), {menu: `data-ag="${g}"`, val: au ? (list.find(x => x[0] === res[g]) || ['', ''])[1] : ''}); };
      if (host) body = gxR2(...AG.slice(0, 2).map(AS)) + gxR2(...AG.slice(2).map(AS));
      else body = AG.map(([g, n, list]) => `<p class="lbl">${n}${b && cur(g) === 'auto' && !(s.sh && s.sh.classList.contains('sty')) ? ` · сейчас: ${e((list.find(x => x[0] === res[g]) || ['', ''])[1].toLowerCase())}` : ''}</p><div class="opts" data-ag="${g}">${list.filter(([v]) => b || v !== 'auto').map(([v, t]) => `<button class="${cur(g) === v ? 'on' : ''}" data-v="${v}">${t}</button>`).join('')}</div>`).join('')
        + `<p class="hint sty-x">${b ? 'Блок проиграет' : 'Блоки на экране проиграют'} анимацию при выборе и ещё раз после закрытия окна. Кнопки оживают при наведении.</p>
        <div class="es-a"><button class="pill sm" id="${b ? 'aOff' : 'aAll'}">Вернуть</button></div>`; }
    if (k === 'color') { const own = b ? b.look && b.look.bg : p.look && p.look.bg, l = own || lookOf(b, p).bg, hue = l ? l.hue : null, step = l ? l.step : null;
      /* в выпадающем окне — список: кружок цвета и название, выбранный с галочкой; тон — узкой полосой под списком */
      const ddm = s.sh && s.sh.classList.contains('dd');
      const sty = s.sh && s.sh.classList.contains('sty');
      body = sty ? `${strip('cHue', PAL.hues.map(h => [h, PAL.c[h][8], PAL_LBL[h]]), hue)}<div style="height:8px"></div>${strip('cStep', TONE.map(st => [st, PAL.c[hue || 'gray'][PAL.steps.indexOf(st)], 'тон ' + st]), step)}`
        : ddm ? `<p class="lbl">Тон</p>${strip('cStep', TONE.map(st => [st, PAL.c[hue || 'gray'][PAL.steps.indexOf(st)], 'тон ' + st]), step)}<p class="lbl">Цвет</p><div class="ddl" id="cHue" role="radiogroup">${PAL.hues.map(h => `<button class="ddi${h === hue ? ' on' : ''}" role="radio" aria-checked="${h === hue}" data-v="${h}"><i class="sw" style="background:${PAL.c[h][8]}"></i><span>${PAL_LBL[h]}</span>${h === hue ? I.check : ''}</button>`).join('')}</div>`
        : `<p class="lbl">Цвет${hue ? ' · ' + PAL_LBL[hue] : ''}</p>${strip('cHue', PAL.hues.map(h => [h, PAL.c[h][8], PAL_LBL[h]]), hue)}`;
      body += `
        ${ddm || sty ? '' : `<p class="lbl">Тон</p>${strip('cStep', TONE.map(st => [st, PAL.c[hue || 'gray'][PAL.steps.indexOf(st)], 'тон ' + st]), step)}`}
        ${b ? '' : host ? `<div style="height:8px"></div>${gxSel('', 'Чередование', RHY, (p.look && p.look.rhythm) || 'none', {menu: 'id="cRh"'})}` : `<p class="lbl">Чередование</p><div class="opts" id="cRh">${RHY.map(([v, t]) => `<button class="${((p.look && p.look.rhythm) || 'none') === v ? 'on' : ''}" data-v="${v}">${t}</button>`).join('')}</div>`}
        <p class="hint sty-x">${b ? `На тёмном тоне текст становится светлым, на светлом — тёмным.${!own && l ? ' Сейчас — как у страницы.' : ''}` : 'Цвет страницы — основа чередования. Блоки со своим цветом его не меняют.'}</p>
        ${host ? '' : `<div class="es-a">${b ? `<button class="pill sm" id="cOff" ${own ? '' : 'disabled'}>Вернуть</button>` : '<button class="pill sm" id="cAll">Вернуть</button>'}</div>`}`; }
    s.set((host ? '<div>' : head()) + body + '</div>');
    if (!host) { const ea = s.$('.sh-b .es-a'), hh = s.$('.sh-h'); if (ea && hh) { ea.classList.add('top'); hh.insertBefore(ea, hh.querySelector('[data-close]')); } styHead(s); }
    s.$$('#pScope button').forEach(x => x.onclick = () => { b = x.dataset.v === 'block' ? selB : null; draw(); });
    s.$$('[data-icb]').forEach(x => x.onclick = () => { const bb = p.blocks.find(y => y.id === x.dataset.icb); pickIcon(bb, x.dataset.ick, () => draw()); });
    s.$$('[data-imall]').forEach(x => x.onclick = () => imageSheet(p.blocks.find(y => y.id === x.dataset.imall)));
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


/* выбрали макет руками — текст подгоняется под его поля и лимиты (модель; без модели — раскладывает код). Даты, числа, ссылки модель не трогает */
let fitT = null;
const fitToTpl = (b, now) => { clearTimeout(fitT); fitT = setTimeout(async () => { const p = A.page, t = G.tpl(b.tpl), st = G.llmSettings(); if (!t || !(st.mode === 'api' && st.key)) return;
  const v = G.values(b, p), lost = G.leftovers(b, G.tplFor(b, t), v || {}), over = (G.overflow ? G.overflow(b, p) : []).length; if (!lost.length && !over) return;
  try { const n = await G.runAdapt(p, 'fit', [b.id]); if (n) { b.tpl = t.id; b.tplLock = true; b.values = null; save(); redrawBlock(b); toast('Текст подогнан под макет'); } } catch (err) { if (err.message !== 'cancel') toast('Не получилось подогнать текст: ' + err.message); } }, 700); };
/* «Все картинки» раздела: загрузить свою или выбрать из всей библиотеки нужного типа */
/* иконки шаблона: у каждого пункта (или у блока) — своя, Гриди подбирает по словам, редактор может сменить */
const iconSlots = b => { const t = G.tpl(b.tpl); if (!t || !t.media || t.media.kind !== 'icon') return [];
  const s0 = G.src(b); return t.media.per && t.items ? s0.items.map((it, k) => ({key: 'i' + k, n: k + 1, title: it.title || it.text || ''})) : [{key: 'main', n: 0, title: s0.title || ''}]; };
const iconSheet = b => {
  const slots = iconSlots(b);
  const row = o => { const f = G.iconFor(b, o.key); return `<button class="row ic-row" data-ic="${e(o.key)}"><span class="ic-pv">${f ? f.ic.svg : ''}</span><span><b>${o.n ? 'Пункт ' + o.n : 'Иконка блока'}</b><small>${e(o.title.slice(0, 60))}${f && f.auto ? ' · подобрана' : f ? ' · выбрана' : ' · нет'}</small></span></button>`; };
  const s = sheet(`<div class="sh-h"><h2>Иконки</h2><button class="ib round ok" data-close aria-label="Готово">${I.check}</button></div><div class="sh-b"><div class="list">${slots.map(row).join('')}</div></div>`);
  s.$$('[data-ic]').forEach(x => x.onclick = () => pickIcon(b, x.dataset.ic, () => { s.close(true); iconSheet(b); }));
};
/* окно иконки — как у картинок: «Загрузить свою» (SVG), поиск и одна плитка: сначала подходящие по словам, потом все */
const svgClean = txt => { const d = new DOMParser().parseFromString(txt, 'image/svg+xml'), r = d.documentElement; if (!r || r.nodeName.toLowerCase() !== 'svg' || d.querySelector('parsererror')) return '';
  r.querySelectorAll('script,foreignObject,iframe,image').forEach(x => x.remove());
  [r, ...r.querySelectorAll('*')].forEach(x => [...x.attributes].forEach(a => { if (/^on/i.test(a.name) || (/href$/i.test(a.name) && /^\s*javascript:/i.test(a.value))) x.removeAttribute(a.name); }));
  if (!r.getAttribute('viewBox') && r.getAttribute('width') && r.getAttribute('height')) r.setAttribute('viewBox', `0 0 ${parseFloat(r.getAttribute('width'))} ${parseFloat(r.getAttribute('height'))}`);
  r.removeAttribute('width'); r.removeAttribute('height'); return new XMLSerializer().serializeToString(r); };
const pickIcon = (b, key, done) => {
  const all = G.icons(), sug = G.iconMatch(G.iconText(b, key), 12), base = [...new Map([...sug, ...all].map(ic => [ic.id, ic])).values()];
  const o = iconSlots(b).find(x => x.key === key) || {}, im = (b.images || {})[key] || {}, cur = G.iconFor(b, key);
  const grid = list => `${im.svg ? `<button class="on" data-own title="Своя иконка">${im.svg}</button>` : ''}${list.slice(0, 160).map(ic => `<button class="${!im.svg && cur && cur.ic.id === ic.id ? 'on' : ''}" data-pick="${e(ic.id)}" title="${e(ic.name)}" aria-label="${e(ic.name)}">${ic.svg}</button>`).join('')}`;
  const s = sheet(`<div class="sh-h"><div><h2>Иконка${o.n ? ' ' + o.n : ''}</h2>${o.title ? `<p class="sub">${e(String(o.title).slice(0, 60))}</p>` : ''}</div><button class="ib round ok" data-close aria-label="Готово">${I.check}</button></div>
    <div class="sh-b"><label class="gx-up">${svgI('<path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>')}<span>Загрузить свою</span><small>SVG</small><input type="file" accept=".svg,image/svg+xml" hidden></label>
      <input class="in gx-q" id="icQ" placeholder="Найти иконку" autocomplete="off"><div class="gx-ag ic" id="icAll">${grid(base)}</div></div>`, {cls: 'tall'});
  const fin = () => { save(); redrawBlock(b); s.close(true); done && done(); };
  const bind = () => s.$$('[data-pick]').forEach(x => x.onclick = () => { b.images = b.images || {}; b.images[key] = {icon: x.dataset.pick}; fin(); });
  s.$('#icQ').oninput = () => { const q = s.$('#icQ').value.trim().toLowerCase(); s.$('#icAll').innerHTML = grid(q ? all.filter(ic => (ic.name + ' ' + (ic.tags || '')).toLowerCase().includes(q)) : base); bind(); };
  s.$('.gx-up input').onchange = async ev => { const f = ev.target.files[0]; if (!f) return; if (f.size > 300e3) return toast('Иконка больше 300 КБ — выберите поменьше.');
    const svg = svgClean(await f.text()); if (!svg) return toast('Нужен файл SVG'); b.images = b.images || {}; b.images[key] = {svg}; fin(); toast('Своя иконка на месте'); };
  bind();
};
const imageSheet = b => {
  const p = A.page, slots = G.imageSlots(b, p), t0 = G.tpl(b.tpl);
  if (!slots.length && iconSlots(b).length) return iconSheet(b);
  /* картинки по теме слота: сначала подходящие по словам, затем остальные того же типа; занятые другими блоками — в конце */
  const busy = new Set(p.blocks.filter(x => x !== b).flatMap(x => Object.values(x.images || {}).map(v => v && v.lib).filter(Boolean)));
  const libFor = o => { const type = t0 ? G.imgSlotType(t0) : 'фото', m = G.imgMatch(G.iconText(b, o.key), G.imgCtx(p), {type, n: 12}), rest = G.images().filter(x => x.type === type && !m.includes(x)); return [...m, ...rest].sort((a, c) => busy.has(a.id) - busy.has(c.id)).slice(0, 60); };
  if (!slots.length) return toast('В этом макете нет картинок');
  const s = sheet(`<div class="sh-h"><h2>Все картинки</h2><button class="ib round ok" data-close aria-label="Готово">${I.check}</button></div>
    <div class="sh-b"><div class="imgs">${slots.map(o => `<div class="im"><div class="im-pv" style="aspect-ratio:${o.ratio.replace(':', '/')}">${o.data ? `<img src="${o.data}" alt="">` : `<span class="mono">${e(o.ratio)}${o.size ? ' · ' + e(o.size) : ''}</span>`}</div>
      <div class="im-b">${slots.length > 1 ? `<b>${o.n ? 'Элемент ' + o.n : 'Основная'}</b>` : ''}
      <div class="chips"><label class="chip">Загрузить<input type="file" accept="image/*" data-up="${e(o.key)}" hidden></label></div>
      ${o.kind === 'img' ? `<div class="im-lib">${libFor(o).map(x => `<button class="im-th${x.id === o.lib ? ' on' : ''}" data-lib="${e(o.key)}|${e(x.id)}" title="${e(x.alt)}" aria-label="${e(x.alt)}"><img src="${G.imgUrl(x.id, o.ratio, 'S')}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}</div></div>`).join('')}</div></div>`);
  const setLib = (key, id) => { b.images = b.images || {}; b.images[key] = {lib: id}; save(); redrawBlock(b); s.close(true); if (document.body.classList.contains('gx')) gxPanel(); imageSheet(b); };
  s.$$('[data-lib]').forEach(x => x.onclick = () => { const [k, id] = x.dataset.lib.split('|'); setLib(k, id); });
  s.$$('[data-up]').forEach(x => x.onchange = async () => { const f = x.files[0]; if (!f) return; if (f.size > 25e6) return toast('Картинка больше 25 МБ — выберите поменьше.');
    const o = slots.find(y => y.key === x.dataset.up);
    try { const r = await webImage(f, o.ratio, o.size, o.kind); b.images = b.images || {}; b.images[x.dataset.up] = {...(b.images[x.dataset.up] || {}), data: r.data};
      save(); redrawBlock(b); s.close(true); imageSheet(b); toast(`Картинка ${r.w}×${r.h}, ${r.type}, ${Math.round(r.bytes / 1024)} КБ${r.cropped ? ' — обрезана под ' + o.ratio : ''}`); }
    catch (err) { toast('Не удалось открыть картинку: ' + err.message); } });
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
const RTK = [['h2', 'Заголовок'], ['p', 'Текст'], ['li', 'Пункт'], ['btn', 'Кнопка']];
const TAI = [['better', 'Улучшить', 'сделай текст понятнее и убедительнее для гостя'], ['short', 'Короче', 'сократи примерно вдвое, оставь главное'], ['simple', 'Проще', 'перепиши проще, короткими фразами']];
const textSheet = (b, host) => { const src = lines(b.text), keep = src.filter(l => l.k === 'img').map(l => md(l.k, l.t));
  const L0 = src.filter(l => l.k !== 'img' && (l.t || l.k !== 'p')), kk = k => k === 'h1' || KIND[k] || k === 'h4' ? k : 'p';
  const ln = (k, t) => `<div data-k="${kk(k)}">${t ? e(t) : '<br>'}</div>`;
  let ed = null;
  const out = () => tidy([...[...ed.children].map(d => md(d.dataset.k || 'p', d.textContent.replace(/\s+/g, ' ').trim())), ...keep]);
  const orig = blockOrig(b); let back = false;
  const html = `<div class="sh-h"><div><h2>Текст</h2></div>${orig && orig !== b.text ? '<button class="pill sm" id="tBack">Вернуть</button>' : ''}<button class="pill sm pri" data-close>Готово</button></div>
    <div class="sh-b"><div class="tai" role="toolbar" aria-label="ИИ">${TAI.map(([k, n]) => `<button class="chip sm" data-ai="${k}">${gxIc.ai}<span>${n}</span></button>`).join('')}</div>
      <div class="rte" contenteditable="true" spellcheck="true">${(L0.length ? L0 : [{k: 'p', t: ''}]).map(l => ln(l.k, l.t)).join('')}</div>
      <p class="hint">Выделите текст — появится меню: вид строки и ИИ для выделенного. Кнопка — «Текст | ссылка».</p></div>
    <div class="rte-pop" id="tPop" role="toolbar" aria-label="Выделенный текст" hidden>${RTK.map(([k, n]) => `<button data-rk="${k}">${n}</button>`).join('')}</div>`;
  /* применить текст: поменяли — макет подбирается заново (макет всегда из текста); пусто — блок уходит только при закрытии окна */
  let keepTpl = false; /* правка ИИ по словам: шаблон не перевыбираем */
  const commit = fin => { const t = back ? orig : out(); if (t === b.text) return false; if (!t.trim()) { if (fin) delBlock(b); return false; } b.text = t; b.values = null; if (keepTpl) { keepTpl = false; save(); return true; } b.tplLock = false; b.tplHold = false; if (typeof GX !== 'undefined') GX.tord = null; repick(b); save(); return true; };
  if (window.__tMark) document.removeEventListener('selectionchange', window.__tMark); { const pp = document.getElementById('tPop'); if (pp) pp.remove(); }
  const s = host ? (host.innerHTML = html, {root: host, $: q => host.querySelector(q), $$: q => [...host.querySelectorAll(q)], close() {}})
    : sheet(html, {cls: 'tall text nodk tbig', onClose: () => { document.removeEventListener('selectionchange', mark); { const pp = document.getElementById('tPop'); if (pp) pp.remove(); }
      const t = back ? orig : out(); if (t !== b.text && !t.trim()) return delBlock(b); commit(); canvas(); select(b.id); }});
  ed = s.$('.rte'); { const tb = s.$('#tBack'); if (tb) tb.onclick = () => { back = true; if (host) { if (commit()) { canvas(); gxCanvasBind(); gxPanel(); } } else s.close(); toast('Текст блока — как собрала Гриди'); }; }
  /* в панели: текст применяется, когда уходишь из поля */
  if (host) ed.addEventListener('focusout', ev => { if (ev.relatedTarget && (ed.contains(ev.relatedTarget) || ev.relatedTarget.closest('#tPop'))) return; setTimeout(() => { if (document.activeElement && ed.contains(document.activeElement)) return; if (commit()) { canvas(); gxQRefresh(); } }, 0); });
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
Правила: сохрани все числа, даты, время, цены, ссылки, имена и названия; не добавляй фактов, которых нет; пиши просто, для гостя; без восклицаний и канцелярита. Перепиши формулировки по задаче — не возвращай текст без изменений.
Структуру не меняй: верни ровно столько строк, сколько дано, в том же порядке — строка N заменяет строку N. Если в строке есть « — », это пара (вопрос — ответ, заголовок — описание): верни тоже пару через « — », вопрос оставь вопросом. Без разметки и маркеров списка.
Верни только JSON: {"lines": ["строка", "..."]}

СТРОКИ (${src.length}):
${src.map(d => d.textContent.trim()).join('\n')}`;
    const chips = [...s.$$('[data-ai]'), ...pop.querySelectorAll('[data-ai]')], btn = chips.find(x => x.dataset.ai === TAI.find(([, , h]) => h === how)?.[0]), lab = btn && btn.innerHTML;
    if (chips.some(x => x.disabled)) return; chips.forEach(x => { x.disabled = true; }); if (btn) btn.innerHTML = '<span class="gx-dots"><i></i><i></i><i></i></span>';
    const done0 = () => { chips.forEach(x => { x.disabled = false; }); if (btn) btn.innerHTML = lab; };
    try { const j = await G.ask('Текст блока', prompt); done0();
      /* модели отвечают по-разному: список строк, текст с переносами, другое имя поля */
      const raw = j && (j.lines ?? j.text ?? j.result ?? (Array.isArray(j) ? j : null)), out = (Array.isArray(raw) ? raw : typeof raw === 'string' ? raw.split(/\n+/) : []).map(x => String(typeof x === 'object' && x ? x.text || x.line || '' : x).replace(/^\s*(\[[^\]]+\]|[-•])\s*/, '').trim()).filter(Boolean);
      if (!out.length) return toast('Модель не вернула текст — попробуйте ещё раз');
      if (out.join('\n') === src.map(d => d.textContent.trim()).join('\n')) return toast('Модель не нашла, что поменять');
      if (!ed.isConnected) return toast('Раздел закрыли — текст не изменён');
      /* правка слов не меняет структуру: столько же строк, пары «вопрос — ответ» остаются парами, цифры из исходника; иначе не применяем */
      const was = src.map(d => d.textContent.trim()), pair = t => / [—–-] /.test(t);
      if (out.length !== src.length || was.some((t, i) => pair(t) && !pair(out[i])) || !pkDigitsOk(out.join(' '), was.join(' '))) return toast('Не получилось сохранить структуру — текст не изменён, попробуйте ещё раз');
      out.forEach((t, i) => { src[i].textContent = t; });
      pop.hidden = true; keepTpl = true; if (host && commit()) { canvas(); gxQRefresh(); } toast(all ? 'Текст блока переписан' : 'Выделенное переписано'); }
    catch (err) { done0(); if (err.message !== 'cancel') toast(err.message); } };
  /* чипсы ИИ: есть выделение в тексте — переписать его, нет — весь блок; нажатие не сбрасывает выделение */
  s.$$('[data-ai]').forEach(x => { x.addEventListener('pointerdown', ev => ev.preventDefault()); x.onclick = () => { const how = TAI.find(([k]) => k === x.dataset.ai)[2], g = getSelection(), on = g.rangeCount && !g.isCollapsed && ed.contains(g.getRangeAt(0).commonAncestorContainer); aiRun(how, on ? selLines() : null); }; });
  ed.addEventListener('keydown', ev => { if (ev.key !== 'Enter' || ev.shiftKey) return; const d = cur(), k = d && d.dataset.k;
    if (k === 'li' && !d.textContent.trim()) { ev.preventDefault(); d.dataset.k = 'p'; mark(); return; }
    setTimeout(() => { norm(); const n = cur(); if (n && n !== d && k && k !== 'li') n.dataset.k = 'p'; mark(); }, 0); });
  ed.addEventListener('paste', ev => { ev.preventDefault(); const t = (ev.clipboardData || window.clipboardData).getData('text/plain'); document.execCommand('insertText', false, t); setTimeout(norm, 0); });
  ed.addEventListener('input', () => setTimeout(norm, 0));
  document.addEventListener('selectionchange', mark); window.__tMark = mark;
  if (!host) setTimeout(() => { ed.focus(); const r = document.createRange(); r.selectNodeContents(ed.lastElementChild); r.collapse(false); const g = getSelection(); g.removeAllRanges(); g.addRange(r); mark(); }, 120); };

/* ---------- старт ---------- */
const st = document.createElement('style'); st.textContent = G.WIRE_CSS; document.head.appendChild(st);
let lastHash = location.hash;
const route = () => {
  const S = G.ui;
  if (S.dirty && location.hash !== lastHash && !confirm('Есть несохранённые изменения. Уйти без сохранения?')) { history.replaceState(null, '', lastHash); return; }
  S.dirty = false; lastHash = location.hash;
  /* смена экрана закрывает открытые шторки (настройки → библиотека) */
  document.querySelectorAll('.sh-wrap').forEach(x => x._sheet ? x._sheet.close() : x.remove()); document.body.classList.remove('noscroll');
  if (location.hash === '#/new') { if (A.view !== 'chat') go('chat'); return; }
  const m = location.hash.match(/^#\/p\/(.+)$/);
  if (m && (!A.page || A.page.id !== m[1])) go('edit', m[1]); else if (!m && A.view !== 'home') go('home'); };
addEventListener('hashchange', route);
/* запуск: ссылка, страница, библиотека, новый ввод или список страниц */
{ const m0 = location.hash.match(/^#\/p\/(.+)$/); if (m0) go('edit', m0[1]); else if (location.hash === '#/new') go('chat'); else render(); }
/* полный набор иконок (1,3 МБ) грузим после показа экрана и перерисовываем то, что на экране */
G.iconsReady = new Promise(res => { const sc = document.createElement('script'), v = (document.querySelector('script[src*="core.js"]') || {}).src || '';
  sc.src = 'library/icons.js' + (v.includes('?') ? v.slice(v.indexOf('?')) : ''); sc.async = true;
  sc.onload = () => { res(true); try { if (A.view === 'home') home(); else if (A.view === 'edit' && A.page && $app.querySelector('#eMain')) gxDraw(); } catch (err) { console.warn(err); } };
  sc.onerror = () => res(false); document.head.append(sc); });
G.m = {A};
})();
