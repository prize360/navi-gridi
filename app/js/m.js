/* Гриди — мобильный интерфейс: один размеченный текст, два режима.
   Заметки — текст и разметка (как заметки на телефоне), Страница — тот же текст в шаблонах.
   Любая правка в любом режиме — правка разметки блока (b.text). Логика сборки, подбора и выгрузки — общая с основным Гриди. */
'use strict';
(() => {
const G = window.Gridi, e = G.esc;
const A = {page: null, view: 'home', mode: 'note', sel: null, line: null};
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
const noLink = (k, t) => k === 'btn' && t && !/\s\|\s+\S/.test(t) ? ' data-nolink' : '';

/* гиперссылка внутри абзаца — «[текст](адрес)», это не кнопка; метатеги — «@дата», «@время», «@тип», «@чтение» */
const MTAGS = [['дата', 'Дата'], ['время', 'Время'], ['тип', 'Тип страницы'], ['чтение', 'Время чтения']];
const MT_RX = /@(дата|время|тип|чтение)(?![а-яё])/g, LINK_RX = /\[([^\]\n]+)\]\(((?:https?:\/\/|www\.|\/|#|mailto:|tel:)[^)\s]+)\)/g;
const richLine0 = t => e(t).replace(LINK_RX, (m, a, u) => `<a class="il" data-u="${u}">${a}</a>`).replace(MT_RX, (m, k) => `<span class="mt" contenteditable="false" data-t="${k}">${(MTAGS.find(x => x[0] === k) || [k, k])[1]}</span>`);
const richLine = (t, k = 'p') => richLine0(t);
const lineMd = d => [...d.childNodes].map(n => n.nodeType === 3 ? n.textContent : n.nodeType !== 1 ? '' : n.classList.contains('mt') ? '@' + n.dataset.t : n.classList.contains('tsep') ? ' | ' : n.classList.contains('burl') ? ' | ' + n.dataset.u : n.tagName === 'A' ? `[${lineMd(n)}](${n.dataset.u || n.getAttribute('href') || ''})` : n.tagName === 'BR' ? '' : lineMd(n)).join('');
const MON2 = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const mtVal = (k, p = A.page) => { const d = new Date(); if (k === 'дата') return `${d.getDate()} ${MON2[d.getMonth()]} ${d.getFullYear()}`;
  if (k === 'время') return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  if (k === 'тип') return G.scenario(p.scenario).name; if (k === 'чтение') { const n = G.len(p.blocks.map(x => x.text).join('')); return Math.max(1, Math.round(n / 1200)) + ' мин чтения'; } return ''; };
/* на странице (Шаблоны, превью): метатеги — реальные значения, гиперссылки — ссылки */
const pageRich = (html, p = A.page) => String(html).replace(MT_RX, (m, k) => e(mtVal(k, p))).replace(/\[([^\]<\n]+)\]\(((?:https?:\/\/|www\.|\/|#|mailto:|tel:)[^)\s<]+)\)/g, '<a href="$2" style="color:inherit;text-decoration:underline;text-underline-offset:3px">$1</a>');

const lineHTML = (k, t) => `<div class="ln"${k === 'p' && t && t.includes(' | ') ? ' data-tr' : ''} data-k="${k}" data-g="${e((KIND[k] || KIND.p).g)}"${noLink(k, t)}>${t ? richLine(t, k) : '<br>'}</div>`;
const mkLine = (k, t) => { const d = document.createElement('div'); d.className = 'ln'; d.dataset.k = k; d.dataset.g = (KIND[k] || KIND.p).g; if (t) d.textContent = t; else d.innerHTML = '<br>'; return d; };
const setKind = (d, k) => { d.dataset.k = k; d.dataset.g = (KIND[k] || KIND.p).g; };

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
const guestErr = p => report(p).checks.filter(c => c.guest);
/* шкала готовности: блокеры (гость застрянет) и вопросы гостя по весу для решения прийти. Конверсию не обещает — только сколько барьеров страница снимает */
const RQ = {for_whom: 3, value: 3, program: 2, speakers: 1.5, price_includes: 1, place_how: 1};
const RMISS = {for_whom: 'Гость не поймёт, ему ли это', value: 'Гость не поймёт, что получит', program: 'Гость не знает, что будет', speakers: 'Гость не знает, кто выступает', price_includes: 'Гость не поймёт, за что платит', place_how: 'Гость не знает, как добраться'};
const RLV = {stuck: 'Гость застрянет', doubt: 'Гость сомневается', ready: 'Гость готов записаться'};
const ready = (D, p) => { if (!D || !D.facts) return null; const f = D.facts;
  const blk = p && p.intake && p.intake.built ? guestChecks(p).map(c => ({text: c.text, block: c.block})) : pkIssues(D).filter(x => x[0] === 'err').map(x => ({text: x[1], tag: x[2]}));
  const has = k => D.answers.some(a => a.k === k && pkLines(a).length);
  const ks = Object.keys(RQ).filter(k => !(k === 'place_how' && f.format === 'Онлайн') && !(k === 'price_includes' && !(+f.price > 0)));
  const tot = ks.reduce((s, k) => s + RQ[k], 0), got = ks.filter(has).reduce((s, k) => s + RQ[k], 0);
  const miss = ks.filter(k => !has(k)).sort((a, b) => RQ[b] - RQ[a]).map(k => ({k, text: RMISS[k], q: QOF[k]}));
  const pct = Math.round(100 * got / (tot || 1)), lv = blk.length ? 'stuck' : pct < 70 ? 'doubt' : 'ready';
  return {lv, pct, blk, miss, tip: blk[0] ? blk[0].text : miss[0] ? `${miss[0].text} — ответьте на «${miss[0].q}»` : 'Гостю хватает ответов, чтобы решить'}; };
const scoreBar = r => `<i class="scb sc-${r.lv}"><i style="width:${Math.max(8, r.lv === 'stuck' ? Math.min(r.pct, 33) : r.pct)}%"></i></i>`;
/* виджет в шапке: шкала и подпись; на странице — это кнопка «Поделиться» */
const syncScore = () => { const o = document.getElementById('eOut'); if (!o || !A.page) return; o.outerHTML = scoreBtn(ready(A.page.intake && A.page.intake.D, A.page), 'eOut'); document.getElementById('eOut').onclick = exportView; };
const scoreBtn = (r, id, label = 'Поделиться') => r ? `<button class="nv-share sc sc-${r.lv}" id="${id}" title="${e(r.tip)}">${scoreBar(r)}<span class="sc-t">${RLV[r.lv]}</span>${label ? `<b>${label}</b>` : ''}</button>` : `<button class="nv-share" id="${id}">${label || 'Поделиться'}</button>`;
const sc = () => G.scenario(A.page.scenario);
const roleName = b => { const n = G.roleOf(sc(), b.role).name || b.role; return n.split(':')[0]; };
/* замечание блока — в его названии рядом с номером и ролью; видно, когда блок выделен */
const blockNote = () => '';
const blockNote0 = (b, p, T = A.mode === 'note') => { const R = report(p).rows, pick = l => (l.find(x => x.b === b) || {}).text || '';
  return T ? pick(R.stop) || pick(R.rule) : pick(R.stop) || pick(R.rule) || pick(R.fit); };
/* подсказки модели и рекомендации по блоку — плашкой прямо под блоком, в обоих режимах: видно без выбора блока */
const tipPlate = () => '';
const tipPlate1 = (b, p) => { const H = report(p).rows.hint.filter(x => x.b === b), GE = guestErr(p).filter(c => c.block === b);
  const ge = GE.length ? `<div class="tips" data-tips="${e(b.id)}">${GE.map(c => `<div class="tip err"><span class="tip-t">${e(c.text)}</span><button class="pill sm" data-reopen>Править ответы</button></div>`).join('')}</div>` : '';
  if (!H.length) return ge; return ge + tipPlate0(b, p, H); };
const tipPlate0 = (b, p, H) => {
  /* рекомендация по структуре: раздела сценария нет совсем — кнопка «Добавить раздел» ставит пустой блок-маску */
  const addOf = x => { const c = (report(p).checks || []).find(c => c.text === x.text); return c && c.fix && c.fix.addRole; };
  return `<div class="tips" data-tips="${e(b ? b.id : 'page')}">${H.map(x => `<div class="tip"><span class="tip-i">${I.ai}</span><span class="tip-t">${e(x.text)}</span>${addOf(x) ? `<button class="pill sm" data-tipadd="${e(addOf(x))}">Добавить раздел</button>` : ''}<button class="tip-x" data-tipx="${e(x.text)}" aria-label="Скрыть подсказку" title="Скрыть">${I.x}</button></div>`).join('')}</div>`; };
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
const H = {past: [], fut: [], last: null, at: 0, id: null, lock: false};
const snap = () => JSON.stringify({name: A.page.name, scenario: A.page.scenario, seed: A.page.seed, blocks: A.page.blocks});
const histMark = () => { if (!A.page || H.lock) return; if (H.id !== A.page.id) { H.past = []; H.fut = []; H.last = snap(); H.id = A.page.id; return; }
  const s1 = snap(); if (s1 === H.last) return; const now = Date.now();
  if (now - H.at > 800 || !H.past.length) H.past.push(H.last); H.at = now; H.last = s1; H.fut = []; if (H.past.length > 80) H.past.shift(); histBtns(); };
const histBtns = () => { const u = document.getElementById('eUndo'), r = document.getElementById('eRedo'); if (u) u.disabled = !H.past.length; if (r) { r.disabled = !H.fut.length; r.classList.toggle('nv-hide', !H.fut.length); } };
const histGo = d => { const from = d < 0 ? H.past : H.fut, to = d < 0 ? H.fut : H.past; if (!from.length) return;
  to.push(H.last); H.last = from.pop(); const v = JSON.parse(H.last); H.lock = true; Object.assign(A.page, v); H.lock = false; H.at = 0;
  A.sel = null; clearTimeout(saveT); saveT = setTimeout(() => A.page && A.page.blocks.length && G.store.put(A.page), 300); editor(); toast(d < 0 ? 'Отменено' : 'Возвращено'); };
addEventListener('keydown', ev => { if (A.view !== 'edit' || !(ev.metaKey || ev.ctrlKey) || ev.key.toLowerCase() !== 'z') return;
  const t = ev.target; if (t && (t.isContentEditable || /INPUT|TEXTAREA/.test(t.tagName))) { setTimeout(histMark, 0); return; }
  ev.preventDefault(); histGo(ev.shiftKey ? 1 : -1); });
const save = () => { const ch = A.page && A.page.intake ? G.autoImages(A.page) : []; if (ch.length) setTimeout(() => ch.forEach(b => redrawBlock(b)), 0); histMark(); clearTimeout(saveT); saveT = setTimeout(() => A.page && A.page.blocks.length && G.store.put(A.page), 300); };

/* текст страницы для чата: блоки через границы с ролью; вставка такого текста восстанавливает страницу */
/* в строке блока — роль, выбранный шаблон и иконки: «--- Роль · шаблон: id · иконки: i0=id, i1=id». Картинки в чат не идут — только в архив */
const shareMeta = b => { const t = b.tpl ? ' · шаблон: ' + b.tpl : '', ic = Object.entries(b.images || {}).filter(([, v]) => v && v.icon).map(([k, v]) => k + '=' + v.icon).join(', '), im = Object.entries(b.images || {}).filter(([, v]) => v && v.lib && !v.data).map(([k, v]) => k + '=' + v.lib).join(', ');
  return t + (ic ? ' · иконки: ' + ic : '') + (im ? ' · картинки: ' + im : ''); };
const shareText = p => [`=== ${p.name} · ${G.scenario(p.scenario).name}`, ...p.blocks.map(b => `--- ${G.roleOf(G.scenario(p.scenario), b.role).name}${shareMeta(b)}\n${b.text}`)].join('\n');
const isShare = t => /^---\s+\S/m.test(t);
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
const toast = text => {
  let box = document.querySelector('.toasts'); if (!box) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('role', 'status'); document.body.appendChild(box); }
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = text; box.appendChild(t); setTimeout(() => t.remove(), 4200);
};
const sheet = (html, {onClose, cls = '', free = false, onFull} = {}) => {
  const root = document.createElement('div'); root.className = 'sh-wrap' + (free ? ' free' : '');
  root.innerHTML = `<div class="sh-dim"></div><div class="sh ${cls}" role="dialog" aria-modal="${free ? 'false' : 'true'}"><div class="sh-grab"></div><div class="sh-in">${html}</div></div>`;
  document.body.appendChild(root); requestAnimationFrame(() => root.classList.add('on'));
  const sh = root.querySelector('.sh');
  const h = {root, sh, $: s => root.querySelector(s), $$: s => [...root.querySelectorAll(s)], closed: false,
    set: html2 => { root.querySelector('.sh-in').innerHTML = html2; },
    full: on => { sh.classList.toggle('full', on); if (onFull) onFull(on); },
    close: (silent) => { if (h.closed) return; h.closed = true; root.classList.remove('on'); setTimeout(() => root.remove(), 200); if (!silent && onClose) onClose(); }};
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
  const h = {signal: ctl.signal, timedOut: false, done: () => { clearInterval(tick); el.remove(); }};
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
const sure = (btn, label, run) => { if (btn.dataset.sure) return run(); btn.dataset.sure = 1; btn.textContent = label + ' — нажмите ещё раз'; setTimeout(() => { if (btn.isConnected) { delete btn.dataset.sure; } }, 4000); };
/* вопросы промта (например, тон или тема интеграции) — шторкой */
const askVals = pr => new Promise(res => {
  const s = sheet(`<div class="sh-h"><h2>${e(pr.name)}</h2><button class="ib" data-close aria-label="Закрыть">${I.x}</button></div>
    <div class="sh-b">${pr.ask.map(a => `<label class="lbl" for="ask-${e(a.k)}">${e(a.label)}</label><textarea class="ta" rows="3" id="ask-${e(a.k)}" placeholder="${e(a.placeholder || '')}"></textarea>${a.chips ? `<div class="chips rw-q">${a.chips.map(c => `<button class="chip sm" data-ac="${e(a.k)}">${e(c)}</button>`).join('')}</div>` : ''}`).join('')}</div>
    <div class="sh-f"><button class="pill pri wide" id="askOk">Запустить</button></div>`, {onClose: () => res(null)});
  s.$$('[data-ac]').forEach(x => x.onclick = () => { const q = s.$('#ask-' + CSS.escape(x.dataset.ac)); q.value = [q.value.trim(), x.textContent.toLowerCase()].filter(Boolean).join(', '); q.focus(); });
  setTimeout(() => { const q = s.$('textarea'); if (q) q.focus(); }, 60);
  s.$('#askOk').onclick = () => { const o = {}; pr.ask.forEach(a => o[a.k] = s.$('#ask-' + CSS.escape(a.k)).value.trim()); s.close(true); res(o); };
});

/* пустое состояние: что здесь будет и одно-два действия */
const empty = (title, text, acts = []) => `<div class="es"><b>${e(title)}</b>${text ? `<p>${e(text)}</p>` : ''}${acts.length ? `<div class="es-a">${acts.map(([id, label, pri]) => `<button class="pill sm ${pri ? 'pri' : ''}" data-es="${e(id)}">${e(label)}</button>`).join('')}</div>` : ''}</div>`;
/* ---------- экраны ---------- */
/* смена экрана — короткое проявление, без снимков страницы (они тормозили на длинных страницах) */
const morph = fn => fn();
const appear = () => { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) $app.animate([{opacity: .4}, {opacity: 1}], {duration: 140, easing: 'ease-out'}); };
const render = () => { A.view === 'home' ? home() : A.view === 'chat' ? chat() : A.view === 'lib' ? libView() : editor(); };
const go = async (view, id) => {
  A.view = view; A.sel = null; A.line = null;
  if (view === 'edit') { A.page = await G.store.get(id); if (!A.page) { A.view = 'home'; } else { A.page.blocks.forEach(b => { b.role = G.roleId(b.role); if (/^\s*@/m.test(b.text)) b.text = G.dropMeta(b.text); }); A.mode = A.page.blocks.length ? 'prev' : 'note'; } }
  location.hash = view === 'edit' && A.page ? '#/p/' + A.page.id : view === 'chat' ? '#/new' : '#/';
  document.body.classList.toggle('shell', A.view === 'edit'); render(); appear(); scrollTo(0, 0);
};

/* 1. Главная: прошлые страницы сеткой обложек и одна кнопка «Создать» — разговор с моделью, сценарий «Свободный» */
const cover = p => { const b = p.blocks.find(x => x.role === 'hero') || p.blocks[0]; if (p.draft) return `<div class="tl-empty">${e(p.name)}</div>`;
  if (!b) return `<div class="tl-empty">${e((p.text || p.name).slice(0, 60))}</div>`;
  return `<div class="tl-pv">${blockHTML(b, p, undefined, true)}</div>`; };
const seed = async () => {
  if (G.ls.get('seeded', false)) return; G.ls.set('seeded', true);
  for (const x of G.examples) { const p = G.fromExample(x); p.name = p.name.replace(/\s*\([^)]*\)\s*$/, ''); if (!p.blocks.length && p.text) G.assemble(p);
    /* первый экран: подзаголовок и кнопка — шаблоны первого экрана в админке с кнопкой */
    const h = p.blocks.find(b => b.role === 'hero'); if (h) h.text = '[h1] Как работает Гриди\nСобрать страницу из текста: вставить, разобрать, проверить и передать.\n[кнопка] Создать страницу | https://prize360.github.io/navi-gridi/\n[кнопка] Открыть Нави | https://prize360.github.io/navi-gridi/navi.html';
    G.autoPick(p, true); await G.store.put(p); }
};
const home = async () => {
  const raw = await G.store.list();
  for (const x of raw) if (x.guide) await G.store.del(x.id); /* старая инструкция-страница */
  /* старый черновик из браузера — страницей-черновиком в списке */
  const od = G.ls.get('intakeDraft', null); if (od && od.D) { const d = {...G.newPage(String(od.D.facts.what || 'Новая страница').slice(0, 80), 'free', od.text || ''), draft: 1, intake: {text: od.text || '', D: od.D}}; await G.store.put(d); raw.push(d); G.ls.set('intakeDraft', null); }
  for (const x of raw) if (!x.blocks.length && !x.draft && !String(x.text || '').trim()) await G.store.del(x.id); /* пустые страницы без текста — их создали и бросили */
  const pages = raw.filter(x => (x.blocks.length || x.draft) && !x.guide).sort((a, b) => (b.updated || 0) - (a.updated || 0)), slots = Math.max(0, 9 - pages.length);
  $app.innerHTML = `<header class="hd"><div class="logo"><img class="lg-mark" src="${G.LOGO || ''}" alt="">Гриди</div><button class="ib round" id="hMenu" aria-label="Настройки">${I.menu}</button></header>
    <main class="home">${(d => d && (d.D || String(d.text || '').trim()) ? `<button class="pk-draft" id="hDraft"><b>Черновик: ${e(String((d.D && d.D.facts.what) || d.text || 'новая страница').slice(0, 60))}</b><small>Продолжить</small></button>` : '')(G.ls.get('intakeDraft', null) && !G.ls.get('intakeDraft', null).D ? G.ls.get('intakeDraft', null) : null)}${pages.length ? `<div class="grid">${pages.map(p => `<div class="tlw"><button class="tl" data-id="${e(p.id)}">${cover(p)}<span class="tl-n">${p.draft ? '<i class="tl-b">Ответы</i>' : ''}${e(p.name)}</span>${(r => r ? scoreBar(r) : '')(ready(p.intake && p.intake.D, p.draft ? null : p))}</button><button class="ib round tl-del" data-del="${e(p.id)}" aria-label="Удалить страницу" title="Удалить">${I.x}</button></div>`).join('')}${'<span class="tl-slot"></span>'.repeat(slots)}</div>`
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
  const dr = $app.querySelector('#hDraft'); if (dr) dr.onclick = () => { PK = null; go('chat'); };
  $app.querySelector('#hMenu').onclick = settings;
  requestAnimationFrame(() => $app.querySelectorAll('.tl-pv').forEach(x => x.style.setProperty('--k', x.clientWidth / 560)));
};

/* 1а. «Создать» (документ «Гриди «Создать»: анализ опыта»): материалы → разбор (запрос 1) → «Что узнает гость» → сборка (запрос 2) → превью.
   Ответы на вопросы гостя — исходник страницы, а не её текст. Структуру решает код: факты — в первый экран, длинные ответы — свои блоки,
   короткие — в «Вопросы и ответы», порядок — по пути гостя. Модель разбирает материалы, предлагает вопросы и ответы, пишет текст блоков. */
const QOF = {next: 'Что ещё полезного?', for_whom: 'Мне ли это?', value: 'Что я получу?', program: 'Что там будет?', speakers: 'Кто будет выступать?', price_includes: 'Что входит в цену?', place_how: 'Как добраться?', partners: 'Кто это делает вместе с вами?', faq: 'А если у меня вопрос?'};
const KSEC = {for_whom: 'Кому подойдёт', value: 'Что вы получите', program: 'Программа', speakers: 'Спикеры', price_includes: 'Что входит в цену', place_how: 'Как добраться', partners: 'Партнёры', proof: 'Отзывы'};
const KROLE = {for_whom: 'audience', value: 'benefits', program: 'program', speakers: 'speakers', price_includes: 'pricing', place_how: 'location', faq: 'faq', proof: 'proof'};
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
const pkScoreSync = () => { const o = document.getElementById('cSc'); if (!o || !PK || !PK.D) return; o.outerHTML = scoreBtn(ready(PK.D, null), 'cSc', ''); pkScoreBind(); };
const pkScoreBind = () => { const o = document.getElementById('cSc'); if (!o) return; o.onclick = () => { const t = document.querySelector(ready(PK.D, null).blk.length ? '.pk-notes' : '#pkAsks') || document.querySelector('.pk-notes'); if (t) t.scrollIntoView({block: 'center', behavior: 'smooth'}); }; };
const pkLines = a => (a.lines || []).filter(x => String(x).trim());
/* ответ модели → к схеме; неизвестный вид — свой вопрос */
/* цена — число рублей строкой: 0 — бесплатно; пусто — не знаем */
const pkPrice = x => { const t = String(x == null ? '' : x).trim(); if (!t) return ''; if (/бесплат|free|^0$/i.test(t)) return '0'; const d = t.replace(/[^\d]/g, ''); return d ? String(+d) : ''; };
const pkPriceText = v => v === '' ? '' : +v ? (+v).toLocaleString('ru-RU') + ' ₽' : 'Бесплатно';
const pkNorm = j => { const f = (j && j.facts) || {}, str = x => String(x == null ? '' : x).trim(), K = Object.keys(KSTAGE).concat('faq');
  const facts = {what: str(f.what), when: str(f.when), time: str(f.time), format: /онлайн/i.test(f.format) ? 'Онлайн' : str(f.format) || (str(f.place) ? 'Офлайн' : ''), place: /онлайн/i.test(f.format) ? '' : str(f.place), price: pkPrice(f.price), action: str(f.action), link: str(f.link) || (/^https?:/i.test(str(f.place)) ? str(f.place) : '')};
  const lines = x => (Array.isArray(x) ? x : String(x || '').split('\n')).map(str).filter(Boolean);
  let answers = (Array.isArray(j && j.answers) ? j.answers : []).filter(a => a && (a.q || a.k)).map(a => ({k: K.includes(a.k) ? a.k : 'own', q: str(a.q) || QOF[a.k] || 'Что ещё важно знать?', lines: lines(a.lines), from: a.from === 'draft' ? 'draft' : 'materials', id: pkUid()}));
  if (!answers.some(a => a.k === 'for_whom')) answers.unshift({k: 'for_whom', q: QOF.for_whom, lines: [], from: 'user', id: pkUid()});
  const asks = (Array.isArray(j && j.asks) ? j.asks : []).filter(a => a && a.q).map(a => ({q: str(a.q), k: K.includes(a.k) ? a.k : 'own'}));
  const left = (Array.isArray(j && j.left) ? j.left : []).filter(x => x && str(x.text)).map(x => ({text: str(x.text), reason: x.reason === 'internal' ? 'internal' : 'unclear'}));
  return {facts, answers, asks, left, order: []}; };
/* что не хватает гостю: пустые факты и противоречия; собрать можно, опубликовать — нет */
const pkProblems = () => pkIssues(PK.D);
const pkIssues = D => { const f = D.facts, L = [];
  ['what', 'when', 'place', 'price', 'action'].forEach(k => { if (!f[k] && !(k === 'place' && f.format === 'Онлайн')) L.push(['err', FSTORY[k], 'f-' + k]); });
  if (/купить/i.test(f.action) && !f.link) L.push(['err', FSTORY.link, 'f-link']);
  D.answers.filter(a => a.k === 'next' && pkLines(a).length && !pkLines(a).some(l => /https?:\/\/|\|\s*\S/.test(l))).forEach(a => L.push(['err', 'Гость нажмёт кнопку баннера, а она никуда не ведёт — добавьте ссылку', 'a-' + a.id]));
  if (/трансляц|запись/i.test(f.action) && !f.link) L.push(['err', 'Гость не сможет посмотреть трансляцию — нужна ссылка', 'f-link']);
  /* факт противоречит ответу: другая дата в ответах */
  const d0 = (f.when.match(new RegExp(`\\d{1,2}\\s+(${MONTHS})`, 'i')) || [])[0];
  if (d0) D.answers.forEach(a => pkLines(a).filter(l => /пройд|состоит|начал|старт|дата|перенес|встреч|мероприят|событ/i.test(l)).forEach(l => { const d = (l.match(new RegExp(`\\d{1,2}\\s+(${MONTHS})`, 'i')) || [])[0]; if (d && d.toLowerCase() !== d0.toLowerCase() && !f.when.toLowerCase().includes(d.toLowerCase())) L.push(['err', `Гость запутается: в «Главном» ${d0}, а в ответе «${a.q.replace(/\?$/, '')}» — ${d}`, 'a-' + a.id]); }));
  if (D.left.some(x => !x.done && x.reason !== 'internal')) L.push(['rec', 'Часть материала никуда не попала — решите, нужна ли она гостю', 'pkLeft']);
  return L; };
const chat = () => {
  if (!PK) { const d = G.ls.get('intakeDraft', null); PK = {text: (d && d.text) || '', D: null, wait: ''}; }
  const S = PK, H = `<header class="hd"><button class="ib round" id="cBack" aria-label="Назад">${I.back}</button><div class="ch-t"><b>${S.D ? 'Что узнает гость' : 'Новая страница'}</b></div>${S.D && !S.wait ? scoreBtn(ready(S.D, null), 'cSc', '') : ''}<button class="ib round" id="cMenu" aria-label="Настройки">${I.menu}</button></header>`;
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
const pkAnswers = H => { const S = PK, D = S.D, f = D.facts, P = S.tried ? pkProblems() : pkProblems().filter(x => x[0] === 'rec' || /запутается/.test(x[1])), asks = pkAsks();
  const F = (k, label, ph, wide) => `<label class="${wide ? 'wide' : ''} ${S.tried && P.some(x => x[2] === 'f-' + k) ? 'bad' : ''}" id="f-${k}">${label}<input class="in" data-fk="${k}" value="${e(f[k])}" placeholder="Например: ${ph}"></label>`;
  $app.innerHTML = `${H}<main class="ch cr">
    ${P.length ? `<div class="pk-notes">${P.map(([lv, t, to]) => `<button class="pk-note ${lv}" data-to="${e(to)}"><b>${lv === 'rec' ? 'Гость не увидит' : /запутается/.test(t) ? 'Гость запутается' : 'Гость застрянет'}</b>${e(t)}</button>`).join('')}</div>` : ''}
    <div class="cr-card"><b class="cr-qq">Главное</b><div class="pk-facts">
      ${F('what', 'Что за событие', 'Бизнес-завтрак про экспорт', 1)}${F('when', 'Когда', '12 февраля')}${F('time', 'Во сколько', '9:00')}
      <label>Формат<span class="chips">${['Офлайн', 'Онлайн'].map(x => `<button class="chip ${f.format === x ? 'on' : ''}" data-fmt="${x}">${x}</button>`).join('')}</span></label>
      ${f.format === 'Онлайн' ? '<span></span>' : F('place', 'Где', 'Москва, ул. Тверская, 1')}
      <label class="wide" id="f-action">Что должен сделать гость<span class="chips">${[...new Set([...ACTIONS, ...(f.action && !ACTIONS.includes(f.action) ? [f.action] : [])])].map(x => `<button class="chip ${f.action === x ? 'on' : ''}" data-act="${e(x)}">${e(x)}</button>`).join('')}</span></label>
      ${F('link', /трансляц/i.test(f.action) ? 'Ссылка на трансляцию' : /купить/i.test(f.action) ? 'Ссылка на продажу билетов' : 'Ссылка, если это на другом сайте', 'https://…', 1)}
      <label class="${S.tried && P.some(x => x[2] === 'f-price') ? 'bad' : ''}" id="f-price">Цена, ₽<span class="pk-price"><input class="in" type="number" inputmode="numeric" min="0" step="100" data-fk="price" value="${e(f.price)}" placeholder="0"><small>${f.price === '0' ? 'Бесплатно' : '0 — бесплатно'}</small></span></label></div></div>
    <p class="pk-sub">Ответы на вопросы гостя — как разложить их по странице, решит сборка</p>
    ${D.answers.map((a, i) => `<div class="cr-card pk-ans" id="a-${a.id}"><div class="pk-ah"><input class="pk-q" data-q="${i}" value="${e(a.q)}" aria-label="Вопрос гостя"><button class="ib pk-ai" data-ai="${i}" aria-label="${pkLines(a).length ? 'Дописать ответ' : 'Предложить ответ'}" title="${pkLines(a).length ? 'Дописать ответ' : 'Предложить ответ'}">${sd('Ai', I.ai)}</button><button class="ib" data-del="${i}" aria-label="Удалить">${I.x}</button></div>
      <textarea class="ta" data-l="${i}" rows="${Math.max(2, pkLines(a).length + 1)}" placeholder="${a.k === 'next' ? 'Текст баннера. Последней строкой — [кнопка] Подпись | ссылка' : 'Ответ. Если пунктов несколько — по строке на пункт'}">${e(a.lines.join('\n'))}</textarea>
      <small class="pk-src">${a.from === 'draft' ? 'Черновик модели' : a.from === 'materials' ? 'Из ваших материалов' : 'Добавлено вами'}</small></div>`).join('')}
    <div class="cr-card" id="pkAsks"><b class="cr-qq">Что ещё спросит гость?</b><p class="hint">Нажмите — добавим вопрос, останется ответить</p>
      <div class="chips">${asks.map((a, i) => `<button class="chip" data-ask="${i}">${e(a.q)}</button>`).join('')}<button class="chip morech" id="pkMore" ${D.noMore ? 'disabled' : ''}>${D.noMore ? 'Больше вопросов нет' : '+ Ещё вопросы'}</button></div></div>
    <button class="pk-add" id="pkOwn">+ Свой вопрос</button>
    ${D.left.some(x => !x.done) ? `<p class="pk-sub" id="pkLeft">Не вошло</p>${D.left.map((x, i) => x.done ? '' : `<div class="cr-card pk-left"><div class="pk-ah"><b>${x.reason === 'internal' ? 'Внутреннее — не для гостей' : 'Не нашлось, к какому вопросу'}</b><button class="ib" data-lout="${i}" aria-label="Убрать">${I.x}</button></div><p>${e(x.text)}</p>${x.reason === 'internal' ? '' : `<button class="chip" data-lin="${i}">Добавить как ответ</button>`}</div>`).join('')}` : ''}
    <p class="hint err" id="pkErr"></p></main>
    <div class="dock ch-dock pk-dock"><button class="pill ghost" id="pkBack">Назад</button><button class="pill grad" id="pkBuild">Собрать страницу</button></div>`;
  const redraw = () => { pkSave(); chat(); }, focusA = id => setTimeout(() => { const c = document.getElementById('a-' + id); if (c) { c.scrollIntoView({block: 'center', behavior: 'smooth'}); setTimeout(() => c.querySelector('textarea').focus({preventScroll: true}), 300); } }, 30);
  $app.querySelector('#cMenu').onclick = settings;
  $app.querySelector('#cBack').onclick = () => { pkSave(); PK = null; go('home'); };
  $app.querySelector('#pkBack').onclick = () => { S.D = null; S.tried = false; redraw(); };
  $app.querySelectorAll('[data-fk]').forEach(x => x.oninput = () => { f[x.dataset.fk] = x.dataset.fk === 'price' ? pkPrice(x.value) : x.value.trim(); x.closest('label').classList.remove('bad'); const hint = x.dataset.fk === 'price' && x.parentElement.querySelector('small'); if (hint) hint.textContent = f.price === '0' ? 'Бесплатно' : '0 — бесплатно'; pkSave(); });
  $app.querySelectorAll('[data-fmt]').forEach(b => b.onclick = () => { f.format = b.dataset.fmt; redraw(); });
  $app.querySelectorAll('[data-act]').forEach(b => b.onclick = () => { f.action = b.dataset.act; redraw(); });
  $app.querySelectorAll('[data-q]').forEach(x => x.oninput = () => { D.answers[+x.dataset.q].q = x.value; pkSave(); });
  $app.querySelectorAll('[data-l]').forEach(x => x.oninput = () => { const a = D.answers[+x.dataset.l]; a.lines = x.value.split('\n'); if (a.from === 'draft') a.from = 'user'; pkSave(); });
  $app.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { D.answers.splice(+b.dataset.del, 1); redraw(); });
  $app.querySelectorAll('[data-ask]').forEach(b => b.onclick = () => { const q = asks[+b.dataset.ask], a = {k: q.k, q: q.q, lines: [], from: 'user', id: pkUid()}; D.answers.push(a); redraw(); focusA(a.id); });
  $app.querySelector('#pkOwn').onclick = () => { const a = {k: 'own', q: 'Ваш вопрос гостя?', lines: [], from: 'user', id: pkUid()}; D.answers.push(a); redraw(); setTimeout(() => { const c = document.getElementById('a-' + a.id); if (c) { c.scrollIntoView({block: 'center'}); c.querySelector('.pk-q').select(); } }, 30); };
  $app.querySelectorAll('[data-lin]').forEach(b => b.onclick = () => { const x = D.left[+b.dataset.lin]; x.done = true; D.answers.push({k: 'own', q: 'Что ещё важно знать?', lines: [x.text], from: 'materials', id: pkUid()}); redraw(); });
  $app.querySelectorAll('[data-lout]').forEach(b => b.onclick = () => { D.left[+b.dataset.lout].done = true; redraw(); });
  $app.querySelectorAll('[data-to]').forEach(b => b.onclick = () => { const c = document.getElementById(b.dataset.to); if (!c) return; c.scrollIntoView({block: 'center', behavior: 'smooth'}); const x = c.querySelector('input,textarea'); if (x) setTimeout(() => x.focus({preventScroll: true}), 300); });
  const ctx = () => JSON.stringify({facts: {...f, price: pkPriceText(f.price)}, answers: D.answers.map(a => ({q: a.q, lines: pkLines(a)}))}, null, 1);
  $app.querySelectorAll('[data-ai]').forEach(b => b.onclick = async () => { const a = D.answers[+b.dataset.ai], had = pkLines(a).length; b.disabled = true; b.classList.add('busy-ai');
    try { const j = await G.ask(had ? 'Дописать ответ' : 'Предложить ответ', G.fill(G.prompt('answer').text, {'задача': had ? 'Дополни и улучши ответ автора на вопрос гостя, не теряя его фактов.' : 'Предложи ответ на вопрос гостя по фактам и другим ответам автора.', 'данные': ctx() + '\n\nВопрос гостя: ' + a.q + '\nТекущий ответ:\n' + (pkLines(a).join('\n') || '(пусто)')}), {noManual: true});
      const L = (Array.isArray(j && j.lines) ? j.lines : []).map(x => String(x).trim()).filter(Boolean); if (L.length) { a.lines = L; a.from = 'draft'; } }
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
const pkPlan = D => { const blocks = [], short = [], meta = {line: [], who: '', banners: []};
  /* несколько ответов «Мне ли это?» — один: смысл один, повторять его в разных блоках нельзя */
  const whos = D.answers.filter(a => a.k === 'for_whom' && pkLines(a).length), list = whos.length > 1 ? [{...whos[0], lines: whos.flatMap(pkLines)}, ...D.answers.filter(a => a.k !== 'for_whom')] : D.answers;
  list.forEach(a => { const L = pkLines(a); if (!L.length) return; const len = L.join(' ').length;
    if (a.k === 'next') { meta.banners.push(Object.assign(L, {aid: a.id})); return; } /* баннер — словами автора, после регистрации: «что ещё», когда главное решение принято или гость решил не идти */
    if (/длится|продолжительн/i.test(a.q) && L.length === 1 && len < 40) { meta.line.push(L[0]); return; }
    if (a.k === 'for_whom' && L.length === 1 && len <= 140) { meta.who = L[0]; return; }
    if (!KOWN.includes(a.k) && (a.k === 'faq' || (L.length === 1 && len <= 140))) { short.push(a); return; }
    const timed = L.filter(l => /^\s*\d{1,2}[:.]\d{2}/.test(l)).length * 2 >= L.length;
    const shape = a.k === 'program' && timed ? 'time' : a.k === 'speakers' ? 'people' : L.length > 1 ? 'cards' : 'text';
    blocks.push({id: 'b' + blocks.length, k: a.k, title: KSEC[a.k] || a.q.replace(/\?$/, ''), shape, from: [{q: a.q, lines: L}], aids: [a.id], stage: KSTAGE[a.k] ?? 8}); });
  if (short.length) blocks.push({id: 'faq', k: 'faq', title: 'Вопросы и ответы', shape: 'faq', from: short.map(a => ({q: a.q, lines: pkLines(a)})), aids: short.map(a => a.id), stage: 9});
  blocks.sort((x, y) => x.stage - y.stage);
  return {blocks, meta}; };
/* запрос 2 и сборка: первый экран и регистрация — из фактов кодом; блоки — текст модели; шаблоны — код; укладка — если не влезло */
const pkBuild = async () => { const S = PK, D = S.D, f = D.facts; S.tried = true;
  const {blocks, meta} = pkPlan(D), miss = pkProblems().filter(x => x[0] === 'err');
  const raw = b => `[h2] ${b.title}\n` + (b.shape === 'faq' ? b.from.map(a => `- ${a.q} — ${a.lines.join(' ')}`) : b.shape === 'text' ? b.from[0].lines : b.from[0].lines.map(l => '- ' + l)).join('\n');
  /* шаблон до текста: код подбирает шаблон под ответ как есть, модель пишет сразу в его лимиты — укладка и обрезка не нужны */
  const draft = G.newPage('', 'free', ''); draft.blocks = blocks.map(b => G.newBlock(KROLE[b.k] || 'block', raw(b))); G.autoPick(draft, true);
  const limits = blocks.map((b, i) => { const bl = draft.blocks[i], t0 = G.tpl(bl.tpl); if (!t0) return null; const t = G.tplFor(bl, t0) || t0, x = G.tplInfo(t0), o = {h2: G.HEAD.max};
    if (x.n || x.any) Object.assign(o, {items: x.any ? 'сколько в ответах' : t.items.n, item_title: x.iTitle && x.iTitle.max, item_text: x.iText && x.iText.max, item_meta: x.iMeta && x.iMeta.max});
    else if (x.text[0]) o.text = x.text[0].max;
    if (b.shape === 'time' && o.items) { o.item_text = x.iTitle && x.iTitle.max; delete o.item_title; } /* «9:00 — Тема»: до тире — время, лимит у темы */
    return o; });
  S.wait = 'Пишу текст страницы под шаблоны'; chat(); let j = null;
  if (blocks.length) for (let k = 0; k < 2 && !j; k++) { try { j = await G.ask('Текст страницы', G.fill(G.prompt('compose').text, {'вход': JSON.stringify({facts: {...f, price: pkPriceText(f.price)}, plan: blocks.map(({id, title, shape, from}, i) => ({id, title, shape, from, limits: limits[i]}))}, null, 1)}), {noManual: true}); if (!Array.isArray(j.blocks)) j = null; }
    catch (err) { if (err.message === 'cancel') { S.wait = ''; return chat(); } if (k) toast('Модель не ответила (' + err.message + ') — текст из ваших ответов как есть.'); } }
  if (PK !== S) return;
  /* факты не выдумываются: время, которого нет в ответах, или лишние пункты у людей и программы — блок берётся из ответов как есть */
  const honest = (b, t) => { const src = b.from.map(a => a.lines.join(' ')).join(' ') + ' ' + JSON.stringify(f), items = t.split('\n').filter(l => /^\s*-\s/.test(l)).length, n = b.from.reduce((x, a) => x + a.lines.length, 0);
    if ((t.match(/\b\d{1,2}[:.]\d{2}\b/g) || []).some(x => !src.includes(x) && !src.includes(x.replace('.', ':')))) return false;
    if ((b.shape === 'people' || b.shape === 'time') && items > n) return false;
    if (/в материалах|не указан|нет данных|уточняется у организатор/i.test(t)) return false; return true; };
  const got = id => { const x = j && j.blocks.find(b => b && b.id === id), b = blocks.find(y => y.id === id), t = x ? String(x.text || '').replace(/\\n/g, '\n').trim() : ''; return t && honest(b, t) ? t : ''; };
  const sub = (j && String(j.subtitle || '').trim()) || '', ctT = (j && String(j.cta_title || '').trim()) || '';
  const H0 = pkHero(f, meta, sub), hero = H0.hero, act = H0.act, cta = pkCta(f, act, ctT);
  const p = G.newPage(String(f.what || 'Мероприятие').slice(0, 80), 'free', ''); if (S.page) p.id = S.page;
  /* баннер: первая строка — заголовок, остальное — текст, строка с кнопкой — кнопка */
  const banner = L => { let btn = L.find(l => /^\s*\[кнопка\]/i.test(l)); const last = L[L.length - 1];
    if (!btn && L.length > 1 && last.length <= 30 && !/[.!?]$/.test(last)) btn = '[кнопка] ' + last; /* «Перейти в Академию» последней строкой — кнопка */
    const rest = L.filter(l => l !== btn && '[кнопка] ' + l !== btn); return [`[h2] ${rest[0] || 'Что ещё полезного'}`, ...rest.slice(1), btn || ''].filter(Boolean).join('\n'); };
  const bans = meta.banners.map(L => Object.assign(G.newBlock('block', banner(L)), {verbatim: 1, aids: [L.aid]}));
  p.blocks = [G.newBlock('hero', hero), ...blocks.map(b => Object.assign(G.newBlock(KROLE[b.k] || 'block', got(b.id) || raw(b)), {aids: b.aids})), G.newBlock('cta', cta), ...bans];
  p.text = p.blocks.map(b => b.text).join('\n\n'); p.intake = {text: S.text, D, sub, ctaTitle: ctT}; p.look = {anim: {type: 'auto', trig: 'scroll'}};
  G.fixByCode(p); G.autoPick(p, true);
  A.page = p; A.view = 'edit'; A.sel = null;
  let note = miss.length ? `Страница собрана · гость застрянет в ${G.num(miss.length, 'месте', 'местах', 'местах')} — что дополнить, видно в «Поделиться»` : '';
  if (report(p).rows.fit.length) { S.wait = 'Укладываю текст в шаблоны'; chat(); try { await G.runAdapt(p, 'fit', p.blocks.filter(b => b.role !== 'hero' && b.role !== 'cta' && !bans.includes(b)).map(b => b.id)); } catch (err) { note = (note ? note + ' ' : '') + 'Текст не уложен в шаблоны — уложить можно в меню ИИ.'; } }
  /* пересборка: оформление, картинки и закреплённые шаблоны остаются; блок, поправленный руками, не перезаписывается — если его ответы изменились, автор решит сам */
  const sigOf = b => JSON.stringify((b.aids || []).map(id => (D.answers.find(a => a.id === id) || {}).lines || []));
  const old = S.page ? await G.store.get(S.page) : null, oi = old && old.intake; let fresh = 0;
  if (old && old.blocks && old.blocks.length) { p.created = old.created || p.created; p.look = old.look || p.look; const keyOf = x => x.role === 'hero' || x.role === 'cta' ? x.role : JSON.stringify(x.aids || []);
    p.blocks = p.blocks.map(nb => { const ob = old.blocks.find(x => keyOf(x) === keyOf(nb)); if (!ob) return nb;
      if (ob.look) nb.look = ob.look; if (ob.images) nb.images = ob.images; if (ob.tplLock) { nb.tpl = ob.tpl; nb.tplLock = true; }
      const manual = oi && oi.built && oi.built[ob.id] !== undefined && oi.built[ob.id] !== ob.text && nb.role !== 'hero' && nb.role !== 'cta';
      if (!manual) return nb; const k = {...nb, text: ob.text, tpl: ob.tpl, tplLock: ob.tplLock, values: ob.values, _gen: nb.text};
      if ((oi.sig || {})[ob.id] !== sigOf(nb)) { k.fresh = nb.text; fresh++; } return k; }); }
  if (fresh) note = (note ? note + '. ' : '') + `Ответы изменились в ${G.num(fresh, 'блоке', 'блоках', 'блоках')}, которые вы правили руками — решите, обновлять ли их`;
  G.autoImages(p); p.intake.built = Object.fromEntries(p.blocks.map(b => [b.id, b._gen !== undefined ? b._gen : b.text])); p.intake.sig = Object.fromEntries(p.blocks.map(b => [b.id, sigOf(b)])); p.blocks.forEach(b => delete b._gen);
  PK = null; G.ls.set('intakeDraft', null);
  location.hash = '#/p/' + p.id; document.body.classList.add('shell'); A.after = fresh ? 'page' : 'prev'; done(p, note); };
/* первый экран и регистрация — кодом из «Главного»: правка фактов меняет страницу сразу, без модели. «Сейчас» меняет кнопку и строку с датой */
const STATES = ['Идёт набор', 'Мест нет', 'Перенесли', 'Прошло'];
const pkHero = (f, meta, sub) => { const st = f.state || ''; let act = f.when ? (f.action || 'Зарегистрироваться') : 'Узнать первым', href = f.link || '#cta';
  if (st === 'Мест нет') { act = 'Узнать о следующем'; href = '#cta'; }
  if (st === 'Прошло') { act = f.link && /запис|трансляц|смотреть/i.test(f.action) ? 'Смотреть запись' : 'Узнать о следующем'; href = act === 'Смотреть запись' ? f.link : '#cta'; }
  const rec = /запись/i.test(act), when = f.when;
  const date = st === 'Перенесли' ? (when ? 'Перенесли на ' + when : 'Перенесли — новая дата скоро') : st === 'Прошло' ? (when ? 'Прошло ' + when : 'Прошло') : rec ? (when ? 'Запись от ' + when : 'Запись') : when || 'Дата скоро';
  const line = [date, rec || st === 'Прошло' ? '' : f.time, ...((meta && meta.line) || []), f.format === 'Онлайн' ? 'Онлайн' : f.place, st === 'Прошло' ? '' : pkPriceText(f.price), st === 'Мест нет' ? 'Мест нет' : ''].filter(Boolean).join(' · ');
  return {act, hero: [`[h1] ${f.what || 'Мероприятие'}`, line, sub || (meta && meta.who), `[кнопка] ${act} | ${href}`].filter(Boolean).join('\n')}; };
const pkCta = (f, act, ct) => [`[h2] ${ct && ct.toLowerCase() !== act.toLowerCase() && !/следующ|запись/i.test(act) ? ct : act === 'Узнать первым' ? 'Узнайте первым о дате' : act === 'Узнать о следующем' ? 'Сообщим о следующем событии' : act === 'Смотреть запись' ? 'Запись доступна' : 'Ждём вас'}`, `[кнопка] ${act}${act !== 'Узнать о следующем' && f.link ? ' | ' + f.link : ''}`].join('\n');
/* «Главное» поменяли в настройках: первый экран и регистрация пересобираются кодом */
const pkFacts = p => { const I0 = p.intake, f = I0.D.facts, meta = pkPlan(I0.D).meta, H0 = pkHero(f, meta, I0.sub), cta = pkCta(f, H0.act, I0.ctaTitle);
  const h = p.blocks.find(b => b.role === 'hero'), c = p.blocks.find(b => b.role === 'cta');
  if (h) { h.text = H0.hero; h.values = null; I0.built[h.id] = h.text; } if (c) { c.text = cta; c.values = null; I0.built[c.id] = c.text; }
  if (f.what && !p.nameOwn) p.name = String(f.what).slice(0, 80); };
/* ответ изменился, а блок правили руками — плашка в режиме правки */
const freshPlate = b => b.fresh ? `<div class="tips"><div class="tip"><span class="tip-t">Ответ изменился — обновить блок?</span><button class="pill sm" data-fresh="${e(b.id)}">Обновить</button><button class="pill sm ghost" data-keep="${e(b.id)}">Оставить</button></div></div>` : '';
const bindFresh = main => { const p = A.page;
  main.querySelectorAll('[data-fresh]').forEach(x => x.onclick = ev => { ev.stopPropagation(); const b = p.blocks.find(y => y.id === x.dataset.fresh); b.text = b.fresh; delete b.fresh; b.values = null; b.tplLock = false; repick(b); if (p.intake) p.intake.built[b.id] = b.text; save(); editor(); });
  main.querySelectorAll('[data-keep]').forEach(x => x.onclick = ev => { ev.stopPropagation(); const b = p.blocks.find(y => y.id === x.dataset.keep); delete b.fresh; save(); editor(); }); };
/* вернуться к ответам страницы: «Собрать» пересоберёт её, правленные руками блоки останутся */
const pkReopen = p => { G.store.put(p); PK = {text: p.intake.text, D: G.clone(p.intake.D), wait: '', page: p.id}; go('chat'); };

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
const openGuide = () => { G.ls.set('guideSeen', 1); document.querySelector('.hello')?.remove(); preview(G.guidePage()); };

/* настройки: модель и импорт */
/* что Гриди понял из строки Krea app */
const kreaNote = raw => { const a = G.parseKrea(raw); if (!a) return 'Не задан — у картинок будет только «Текст для Krea»';
  return [a.api ? `API: app ${a.id.slice(0, 8)}…, поле «${a.input}»` : a.id ? 'Нет имени поля текста — вставьте пример запроса целиком' : '', a.url ? 'ссылка для ручного режима' : ''].filter(Boolean).join(' · ') || 'Не похоже на ссылку Krea'; };
/* настройки — пунктами: модель текста, картинки Krea, библиотека, сброс. Модель и Krea открываются своими шторками */
const settings = () => {
  const st = G.llmSettings(), ks = G.kreaSettings(), kn = (G.lib.settings().krea || []).filter(k => G.parseKrea(k.url)).length;
  const s = sheet(`<div class="sh-h"><h2>Настройки</h2><button class="ib" data-close aria-label="Закрыть">${I.x}</button></div>
    <div class="sh-b"><div class="list">
        <button class="row ic" id="sModelR">${I.ai}<span><b>Модель текста</b><small>${st.mode === 'api' && st.key ? 'Свой ключ · ' + e(st.model || 'модель не указана') : 'Вручную — промт копируется в свою модель'}</small></span></button>
        <button class="row ic" id="sKreaR">${I.img}<span><b>Картинки — Krea</b><small>${ks.mode === 'api' && ks.key ? 'Свой ключ' : 'Вручную'} · ${kn ? G.num(kn, 'app задан', 'app задано', 'app задано') : 'app не заданы'}</small></span></button>
        <label class="row ic file">${I.plus}<span><b>Страница от коллеги</b><small>Архив или page.json</small></span><input type="file" id="sImp" accept=".zip,.json,application/zip,application/json"></label>
        <button class="row ic danger" id="sReset">${I.trash}<span><b>Сбросить данные в этом браузере</b><small>Страницы, ключи, правки библиотеки — всё, что Гриди хранит здесь</small></span></button>
      </div></div>`, {cls: 'tall'});
  s.$('#sModelR').onclick = () => { s.close(true); modelSheet(); };
  s.$('#sKreaR').onclick = () => { s.close(true); kreaSheet(); };
  s.$('#sReset').onclick = () => { s.close(true); resetSheet(); };
  s.$('#sImp').onchange = async ev => { try { await G.importProject(ev.target.files[0]); s.close(); toast('Страница добавлена'); home(); } catch (err) { toast(err.message); } };
};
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
const kreaSheet = () => { const ks = G.kreaSettings(); let kmode = ks.mode;
  const s = sheet(`<div class="sh-h"><div><h2>Картинки — Krea</h2><p class="sub">Вручную — Гриди скопирует текст для картинки и откроет app. Свой ключ — сам запустит app и положит картинку в блок</p></div><button class="ib" data-close aria-label="Закрыть">${I.x}</button></div>
    <div class="sh-b"><div class="seg wide" id="sKMode"><button data-v="manual" class="${kmode !== 'api' ? 'on' : ''}">Вручную</button><button data-v="api" class="${kmode === 'api' ? 'on' : ''}">Свой ключ</button></div>
      <div id="sKApi" ${kmode === 'api' ? '' : 'hidden'}><label class="lbl" for="sKKey">Ключ API Krea — хранится только в этом браузере</label><input class="in" id="sKKey" type="password" value="${e(ks.key)}" autocomplete="off"></div>
      ${(G.lib.settings().krea || []).map(k => `<label class="lbl" for="sK${e(k.size)}">${e(k.name)} · ${e(k.size)}</label><textarea class="ta krea-in" id="sK${e(k.size)}" data-kr="${e(k.size)}" rows="2" placeholder="Ссылка на app или пример запроса со страницы API app">${e(k.url || '')}</textarea><p class="hint krea-st" data-krs="${e(k.size)}"></p>`).join('')}</div>
    <div class="sh-f"><button class="pill pri wide" id="sOk">Сохранить</button></div>`, {cls: 'tall'});
  s.$$('#sKMode button').forEach(b => b.onclick = () => { kmode = b.dataset.v; s.$$('#sKMode button').forEach(x => x.classList.toggle('on', x === b)); s.$('#sKApi').hidden = kmode !== 'api'; });
  s.$$('[data-kr]').forEach(x => { const st0 = s.$(`[data-krs="${x.dataset.kr}"]`), upd = () => { st0.textContent = kreaNote(x.value); }; upd(); x.oninput = upd; });
  s.$('#sOk').onclick = () => { G.ls.set('krea', {mode: kmode, key: s.$('#sKKey').value.trim()});
    const urls = {}; s.$$('[data-kr]').forEach(x => { if (x.value.trim()) urls[x.dataset.kr] = x.value.trim(); }); G.ls.set('settings', {...G.ls.get('settings', {}), kreaUrls: urls});
    toast('Сохранено'); back2set(s); }; };
/* сброс: всё, что Гриди хранит в этом браузере. Перед сбросом можно скачать итоги пилота */
const resetSheet = () => { const s = sheet(`<div class="sh-h"><div><h2>Сбросить данные?</h2><p class="sub">Удалятся страницы, ключи модели и Krea, свои шаблоны, сценарии и промты в этом браузере. Встроенная библиотека останется. Отменить нельзя</p></div><button class="ib" data-close aria-label="Закрыть">${I.x}</button></div>
    <div class="sh-b"><div class="list"><button class="row ic" id="rPilot">${I.out}<span><b>Сначала скачать итоги пилота</b><small>Архив без текстов страниц</small></span></button></div></div>
    <div class="sh-f"><button class="pill wide danger" id="rGo">Сбросить всё</button></div>`);
  s.$('#rPilot').onclick = async () => { try { await G.pilotExport(false); toast('Архив итогов скачан'); } catch (err) { toast(err.message); } };
  s.$('#rGo').onclick = async () => { try { Object.keys(localStorage).filter(k => k.startsWith(G.NS + '.')).forEach(k => localStorage.removeItem(k)); } catch (err) {}
    try { await new Promise(res => { const r = indexedDB.deleteDatabase(G.NS); r.onsuccess = r.onerror = r.onblocked = () => res(); }); } catch (err) {}
    location.hash = ''; location.reload(); }; };

/* 2. Редактор */
const editor = () => {
  if (PVX) { PVX(); PVX = null; }
  if (H.id !== (A.page && A.page.id)) histMark();
  if (cat) { const h = cat; cat = null; h.close(true); } document.body.classList.remove('picking');
  const sc0 = document.getElementById('eMain'), y0 = sc0 ? sc0.scrollTop : 0, p = A.page, b = A.sel && p.blocks.find(x => x.id === A.sel), v = b && verdict(b);
  const miss = p.blocks.length ? report(p).count : 0;
  const title = p.intake && p.intake.D ? `<b>${e(p.name)}</b><small>${e([p.intake.D.facts.when, p.intake.D.facts.state].filter(Boolean).join(' · ') || 'Страница')}</small>` : `<b>${e(p.name)}</b><small>${e(sc().name)}${(n => n ? ' · ' + (n < 1000 ? n + ' знаков' : (n / 1000).toFixed(1).replace('.0', '') + 'k знаков') : '')(G.len(p.blocks.map(x => x.text).join('')))}</small>`;
  $app.innerHTML = `<header class="hd nv" id="eHd"><div class="hd-edit"><div class="hfield" id="eField"></div><button class="ib round ok" id="eOk" aria-label="Готово">${I.check}</button></div>
    <div class="nv-pg${A.mode === 'prev' ? ' pv-mode' : ''}"><button class="ib nv-ib" id="eBack" aria-label="Ко всем страницам" title="Ко всем страницам">${sd('HomeAlt', I.back)}</button><button class="ttl" id="eTtl" title="Настройки страницы">${title}</button>
      <i class="nv-div" aria-hidden="true"></i><button class="ib nv-ib" id="eUndo" aria-label="Отменить" title="Отменить · Ctrl+Z" ${H.past.length ? '' : 'disabled'}>${sd('RotateCcw', I.back)}</button><button class="ib nv-ib ${H.fut.length ? '' : 'nv-hide'}" id="eRedo" aria-label="Вернуть" title="Вернуть · Ctrl+Shift+Z" ${H.fut.length ? '' : 'disabled'}>${sd('RotateCw', I.back)}</button></div>
    <span class="grow"></span>
    ${p.blocks.length ? `<button class="pill sm nv-edit ${A.mode === 'prev' ? '' : 'on'}" id="eEdit">${A.mode === 'prev' ? 'Редактировать' : 'Готово'}</button>
    ${scoreBtn(ready(p.intake && p.intake.D, p), 'eOut')}` : `<button class="ib round" id="eTune" aria-label="Настройки страницы">${I.tune}</button>`}</header>
    <main id="eMain"></main><div class="dock" id="eDock"><div id="eDockMain"><div class="bar"><div id="eAct"></div><i class="bar-div" aria-hidden="true"></i><div id="eSw"></div></div></div></div>`;
  $app.querySelector('#eBack').onclick = () => { if (A.sel) { unselect(); return; } save(); go('home'); };
  $app.querySelector('#eTtl').onclick = () => { if (!A.sel) pageSettings(); };
  $app.querySelector('#eOk').onclick = () => { const a = document.activeElement; if (a && a.blur) a.blur(); getSelection().removeAllRanges(); fmtSync(); };
  const tn = $app.querySelector('#eTune'); if (tn) tn.onclick = pageSettings;
  const ee = $app.querySelector('#eEdit'); if (ee) ee.onclick = () => setMode(A.mode === 'prev' ? 'page' : 'prev');
  $app.querySelector('#eUndo').onclick = () => histGo(-1); $app.querySelector('#eRedo').onclick = () => histGo(1);
  /* «Другой дизайн»: следующий вариант шаблонов внутри семейства, без модели; закреплённые вручную не трогаем */
  const out = $app.querySelector('#eOut'); if (out) out.onclick = exportView;
  if (A.mode === 'prev') { A.sel = null; const pm = $app.querySelector('#eMain'); pm.classList.add('pvhost'); preview(A.page, null, pm); $app.querySelector('#eDockMain').innerHTML = ''; return; }
  A.mode === 'note' ? notes() : canvas();
  island();
  if (A.sel) { select(A.sel); if (A.openCat && A.mode === 'page') catalog(); } A.openCat = false;
  /* перерисовка не сбрасывает положение; прокрутка к блоку — только когда к нему переходят */
  const M = document.getElementById('eMain');
  if (A.jump) { const el = $app.querySelector(`[data-id="${A.jump}"]`); if (el && M) M.scrollTop += el.getBoundingClientRect().top - M.getBoundingClientRect().top - (A.jumpTop ? 92 : M.clientHeight / 3); A.jump = null; A.jumpTop = false; } else if (M) M.scrollTop = y0;
};
/* нижний островок: только Текст ↔ Шаблоны; на экране остаётся тот же блок */
/* нижняя панель как в Фигме: слева — действия выделенного блока, справа — всегда переключатель «Текст | Шаблоны».
   Выделение при переключении сохраняется. */
let PVX = null;
const setMode = m => { if (m === 'prev') { A.sel = null; A.mode = 'prev'; save(); editor(); appear(); return; } const p = A.page, keep = A.sel, top = [...$app.querySelectorAll('#eMain [data-id]')].find(el => el.getBoundingClientRect().bottom > 120);
  A.mode = m; if (A.mode === 'page') G.autoPick(p); save();
  if (keep) { A.sel = keep; A.jump = keep; } else { A.jump = top && top.dataset.id; A.jumpTop = true; }
  editor(); appear(); };
/* док: в «Шаблонах» — подписанные свойства (ИИ, Шаблоны, Картинки, Анимации, Цвет), в «Тексте» — ИИ и действия абзаца */
/* тулбар выбранного блока — в порядке того, как часто им пользуются; без выбора — то, что меняется у всей страницы */
const DOCK_B = [['text', 'Текст', () => sd('Text', I.note)], ['img', 'Картинка', () => sd('PictureCopy', I.img)], ['tpl', 'Шаблон', () => sd('CardstackHoriz', I.grid)], ['anim', 'Анимация', () => sd('PlayCircle', I.eye)], ['color', 'Цвет', () => sd('Palette', I.star)], ['ai', 'ИИ', () => sd('Ai', I.ai)]];
const DOCK_P = [['anim', 'Анимации', () => sd('PlayCircle', I.eye)], ['color', 'Цвет', () => sd('Palette', I.star)], ['ai', 'ИИ', () => sd('Ai', I.ai)]];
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
    dock.innerHTML = `<nav class="nvd" aria-label="${b ? 'Блок' : 'Страница'}">${(b ? DOCK_B : DOCK_P).map(([k, n, ic]) => `<button data-d="${k}" class="${k === 'ai' ? 'ai' : ''}" title="${n}">${ic()}<span>${n}</span></button>`).join('')}</nav>`;
    dock.onclick = ev => { const x = ev.target.closest('[data-d]'); if (!x) return; ev.stopPropagation(); const k = x.dataset.d;
      if (k === 'ai') return aiSheet();
      if (k === 'tpl') return catalog();
      if (k === 'text' && b) return textSheet(b);
      if (k === 'img' && b) return imageSheet(b);
      return propSheet(k, b ? 'block' : 'page'); };
    return; }
  if (A.mode === 'note') return noteDock();
  if (!dock.querySelector('#eSw')) dock.innerHTML = '<div class="bar"><div id="eAct"></div><i class="bar-div" aria-hidden="true"></i><div id="eSw"></div></div>';
  const sw = dock.querySelector('#eSw');
  sw.innerHTML = `<button class="ib sw-ai" id="eAI" aria-label="ИИ" title="ИИ: пересобрать страницу, свой запрос">${sd('Ai', I.ai)}</button>`;
  sw.querySelector('#eAI').onclick = ev => { ev.stopPropagation(); aiSheet(); };
  if (!A.sel) dock.querySelector('#eAct').innerHTML = '';
  dock.querySelector('.bar').classList.toggle('solo', !A.sel);
};
/* к тексту блока: режим Текст, курсор в конце этого блока */
const toText = b => { unselect(); A.mode = 'note'; A.jump = b.id; save(); editor();
  const ed = $app.querySelector(`.ed[data-id="${b.id}"]`); if (ed) { const last = ed.lastElementChild; caretTo(last, last ? last.textContent.length : 0); } };
/* новый блок — чипсами ролей в конце страницы */
const addChips = () => { const s0 = sc(), roles = (s0.roles || []).filter(r => r.id !== 'hero' || !A.page.blocks.some(b => b.role === 'hero'));
  return `<div class="add"><p class="lbl">Добавить блок</p><div class="chips">${roles.map(r => `<button class="chip" data-add="${e(r.id)}">${I.plus}${e(r.name.split(':')[0])}</button>`).join('')}</div></div>`; };
const bindAdd = main => main.querySelectorAll('[data-add]').forEach(c => c.onclick = () => {
  const nb = G.newBlock(c.dataset.add, ''); A.page.blocks.push(nb); save();
  if (A.mode === 'note') { notes(); const ed = $app.querySelector(`.ed[data-id="${nb.id}"]`); if (ed) { ed.scrollIntoView({block: 'center'}); caretTo(ed.firstChild, 0); } }
  else toText(nb); });
/* превью: страница в прототипе Нави, три ширины экрана */
const GOAL = {event: 'event', article: 'info', course: 'course', sale: 'sale', product: 'sale'};
const naviPayload = (p, notes) => { const GE = notes ? guestErr(p) : [], gn = b => GE.filter(c => c.block === b).map(c => `<div class="g-note">${e(c.text)}</div>`).join(''); const s0 = G.scenario(p.scenario), goal = GOAL[s0.id] || (s0.kind === 'article' ? 'info' : 'event');
  const hero = p.blocks.find(b => b.role === 'hero'), hs = hero ? G.src(hero) : {};
  const blocks = p.blocks.filter(b => b.role !== 'unparsed' && !G.isEmpty(b)).map(b => { const t = G.tpl(b.tpl), s = G.src(b); return {kind: b.role === 'hero' ? 'hero' : G.isCta(b) ? 'cta' : 'grid', navi: false, title: s.level === 'h3' || s.level === 'h1' ? '' : s.title || '', html: `${gn(b)}<section class="blk${lookCls(b, p)}" ${lookAttr(b, p)}>${blockHTML(b, p, undefined, true)}</section>`}; });
  const cta = p.blocks.find(b => G.isCta(b)), cs = cta ? G.src(cta) : {};
  return {type: 'gridi:page', cat: {id: 'g-' + p.id, name: hs.title || p.name, goal, lead: hs.lead || '', meta: (hs.meta || [])[0] || ''},
    fill: {overlay: true, name: hs.title || p.name, goal, blocks, program: [], programTitle: '',
      hero: {title: hs.title || '', lead: hs.lead || '', badge: (hs.meta || [])[0] || '', btn: (hs.cta || [])[0] || ''},
      cta: {title: cs.title || '', text: cs.lead || '', btn: (cs.cta || [])[0] || ''}},
    css: G.WIRE_CSS + '.wf-miss,.wf-item-miss{display:none!important}.g-note{margin:12px 16px;padding:10px 14px;border-radius:12px;background:#fde8e6;color:#8a1c12;font:500 14px/1.4 system-ui,sans-serif}' + LOOK_CSS}; };
const naviPayload0 = naviPayload;
const DEV = [['mob', 375, 'Телефон', '<svg viewBox="0 0 24 24"><rect x="7" y="3" width="10" height="18" rx="2"/></svg>'], ['desk', 1440, 'Компьютер', '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="11" rx="1.5"/><path d="M9 20h6"/></svg>']];
const preview = (p = A.page, shared = null, host = null) => {
  G.autoPick(p);
  let dev = G.ls.get('dev', innerWidth >= 900 ? 'desk' : 'mob'); if (!DEV.some(x => x[0] === dev)) dev = 'mob';
  const el = document.createElement('div'); el.className = 'pv pvn' + (host ? ' pvin' : '');
  el.innerHTML = host ? `<span class="pvw" id="pvW" aria-live="polite"></span><div class="pvn-stage"><div class="pvn-dev"><iframe title="Прототип Нави" src="navi.html?embed"></iframe></div><button class="pvh" id="pvH" aria-label="Ширина страницы: тяните или стрелками" title="Тяните, чтобы менять ширину · двойной клик — во всю ширину"></button></div>` : `<header class="hd">${shared ? '<button class="pill sm pri" id="pvOpen" title="Сохранить страницу себе и открыть в редакторе">Открыть в Гриди</button><span class="grow"></span>' : `<button class="ib round" id="pvX" aria-label="Закрыть">${I.x}</button><div class="ttl"><b>Превью</b><small>${e(p.name)}</small></div>`}
    <span class="pvw" id="pvW" aria-live="polite"></span></header>
    <div class="pvn-stage"><div class="pvn-dev"><iframe title="Прототип Нави" src="navi.html?embed"></iframe></div><button class="pvh" id="pvH" aria-label="Ширина страницы: тяните или стрелками" title="Тяните, чтобы менять ширину · двойной клик — во всю ширину"></button></div>`;
  if (host) { host.innerHTML = ''; host.appendChild(el);
    /* над превью — на чём гость застрянет; клик по строке — к блоку, кнопка — назад к ответам */
    const GX = []; if (GX.length) { const g = document.createElement('div'); g.className = 'pv-guest';
      g.innerHTML = `<b>Гость застрянет · ${GX.length}</b>${GX.map(c => `<button class="pvg-r" data-go="${e(c.block.id)}">${e(c.text)}<small>блок ${p.blocks.indexOf(c.block) + 1}</small></button>`).join('')}<button class="pill sm pri" data-reopen>Править ответы</button>`;
      el.prepend(g); g.querySelector('[data-reopen]').onclick = () => pkReopen(p);
      g.querySelectorAll('[data-go]').forEach(x => x.onclick = () => { A.mode = 'page'; A.sel = x.dataset.go; A.jump = x.dataset.go; A.jumpTop = true; editor(); }); } } else { document.body.appendChild(el); document.body.classList.add('noscroll'); el.animate([{opacity: 0}, {opacity: 1}], {duration: 140}); }
  const fr = el.querySelector('iframe'), box = el.querySelector('.pvn-dev'), stage = el.querySelector('.pvn-stage');
  /* iframe — ровно нужной ширины (сайт Нави переключает вёрстку по ширине окна), уменьшаем рамку целиком.
     На телефоне «компьютер» — 1024 и высота с ограничением: огромная картинка 1440 роняла вкладку */
  const CHROME = 'html.embed .stage{padding:0!important;background:none!important;background-image:none!important;overflow:hidden!important}html.embed .device-wrap{width:100%!important;height:100%!important;transform:none!important;margin:0!important;box-shadow:none!important;border:0!important;border-radius:0!important}html.embed .device{border-radius:0!important;box-shadow:none!important}html.embed .resize-h,html.embed .shell__bar,html.embed .pop,html.embed .pop-bg{display:none!important}html.embed .hstage,html.embed #naviRoot,html.embed .nvr,html.embed .shell,html.embed .shell__body,html.embed body{background:none!important;background-image:none!important;padding:0!important}';
  let PW = G.ls.get('pvw', dev === 'mob' ? 375 : 1440); const SNAP = [360, 375, 768, 1024, 1280, 1440];
  const widthOf = () => Math.max(320, Math.min(1600, PW));
  const strip = () => { try { const d = fr.contentDocument; if (d && d.head && !d.getElementById('gridi-chrome')) { const st = d.createElement('style'); st.id = 'gridi-chrome'; st.textContent = CHROME; d.head.appendChild(st); }
    if (fr.contentWindow.NV && !strip.done) { strip.done = true; fr.contentWindow.NV.size('fit'); } } catch (err) {} };
  const fit = () => { const w = widthOf(), k = Math.min(1, (stage.clientWidth - 16) / w), h = Math.min((stage.clientHeight - 16) / k, innerWidth < 600 ? 2000 : 4000);
    box.style.width = w + 'px'; box.style.height = h + 'px'; box.style.transform = k < 1 ? `scale(${k})` : '';
    const wl = el.querySelector('#pvW'); if (wl) wl.textContent = w + ' px';
    const hd = el.querySelector('#pvH'); if (hd) { const br = box.getBoundingClientRect(), sr = stage.getBoundingClientRect(); hd.style.left = Math.min(br.right - sr.left + 6, stage.clientWidth - 16) + 'px'; } };
  const send = () => { strip(); try { fr.contentWindow.postMessage(JSON.parse(JSON.stringify(naviPayload(p, false)).replace(/@(дата|время|тип|чтение)(?![а-яё])/g, (m, k) => mtVal(k, p).replace(/"/g, '\\"'))), '*'); } catch (err) {} setTimeout(strip, 400); };
  const onMsg = ev => { if (ev.source === fr.contentWindow && ev.data && ev.data.type === 'navi:ready') send(); };
  addEventListener('message', onMsg); fr.addEventListener('load', () => setTimeout(send, 200));
  let rt = null; const onRes = () => { clearTimeout(rt); rt = setTimeout(fit, 150); };
  addEventListener('resize', onRes); fit();
  const setW = (w, snap) => { if (snap) { const s0 = SNAP.find(x => Math.abs(x - w) <= 24); if (s0) w = s0; } PW = Math.round(w); G.ls.set('pvw', PW); fit(); clearTimeout(setW.t); setW.t = setTimeout(() => { try { fr.contentWindow.NV && fr.contentWindow.NV.size('fit'); } catch (err) {} }, 80); };
  const hdl = el.querySelector('#pvH');
  hdl.onpointerdown = ev => { ev.preventDefault(); hdl.setPointerCapture(ev.pointerId); el.classList.add('drag'); const x0 = ev.clientX, w0 = PW, k = Math.min(1, (stage.clientWidth - 16) / w0);
    hdl.onpointermove = mv => setW(w0 + (mv.clientX - x0) * 2 / k, true);
    hdl.onpointerup = () => { hdl.onpointermove = null; el.classList.remove('drag'); }; };
  hdl.ondblclick = () => setW(1440);
  hdl.onkeydown = ev => { if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') { ev.preventDefault(); const st = ev.shiftKey ? 1 : 0; const nx = ev.key === 'ArrowRight' ? (st ? PW + 10 : SNAP.find(x => x > PW) || 1600) : (st ? PW - 10 : [...SNAP].reverse().find(x => x < PW) || 320); setW(nx); } };
  const shut = () => { removeEventListener('message', onMsg); removeEventListener('resize', onRes); el.remove(); document.body.classList.remove('noscroll'); };
  if (host) PVX = shut;
  const px = el.querySelector('#pvX'); if (px) px.onclick = shut;
  const po = el.querySelector('#pvOpen'); if (po) po.onclick = async () => { const r = shared(); shut(); await G.store.put(r.page); history.replaceState(null, '', '#/p/' + r.page.id); await go('edit', r.page.id);
    toast(['Страница сохранена у вас — можно править', r.scAdded ? 'сценарий автора добавлен в библиотеку' : '', r.tpls ? G.num(r.tpls, 'шаблон', 'шаблона', 'шаблонов') + ' автора — только для этой страницы' : ''].filter(Boolean).join(' · ')); };
};

/* настройки страницы: название и сценарий */
/* настройки страницы из «Создать»: название, «Главное», что сейчас с событием, действия со страницей */
const pageSettingsI = () => { const p = A.page, D = p.intake.D, f = {...D.facts};
  const F = (k, label, ph, wide, type) => `<label class="${wide ? 'wide' : ''}">${label}<input class="in" data-fk="${k}" ${type ? `type="${type}" inputmode="numeric" min="0" step="100"` : ''} value="${e(f[k] || '')}" placeholder="${e(ph)}"></label>`;
  const chips = (k, list) => `<span class="chips">${list.map(x => `<button class="chip ${(f[k] || (k === 'state' ? 'Идёт набор' : '')) === x ? 'on' : ''}" data-ch="${k}" data-v="${e(x)}">${e(x)}</button>`).join('')}</span>`;
  const s = sheet('', {cls: 'tall'});
  const draw = () => { s.set(`<div class="sh-h"><h2>Страница</h2><button class="ib" data-close aria-label="Закрыть">${I.x}</button></div>
    <div class="sh-b"><label class="lbl" for="psName">Название</label><input class="in" id="psName" value="${e(p.name)}">
      <p class="lbl">Главное</p><div class="pk-facts">
        ${F('what', 'Что за событие', 'Бизнес-завтрак про экспорт', 1)}${F('when', 'Когда', '12 февраля')}${F('time', 'Во сколько', '9:00')}
        <label>Формат${chips('format', ['Офлайн', 'Онлайн'])}</label>${f.format === 'Онлайн' ? '<span></span>' : F('place', 'Где', 'Москва, ул. Тверская, 1')}
        <label class="wide">Что должен сделать гость${chips('action', [...new Set([...ACTIONS, ...(f.action && !ACTIONS.includes(f.action) ? [f.action] : [])])])}</label>
        ${F('link', 'Ссылка', 'https://…', 1)}${F('price', 'Цена, ₽ (0 — бесплатно)', '0', 0, 'number')}</div>
      <p class="lbl">Сейчас</p>${chips('state', STATES)}<p class="hint">Меняет кнопку и строку с датой на первом экране.</p>
      <div class="list" style="margin-top:12px"><button class="row ic" id="psAns">${I.note}<span><b>Править ответы</b><small>Что узнает гость. После правки — «Собрать страницу»</small></span></button>
        <button class="row ic" id="psRe">${I.ai}<span><b>Пересобрать</b><small>Заново написать текст из ответов. Блоки, которые вы правили, останутся</small></span></button>
        <button class="row ic" id="psDup">${I.page}<span><b>Дублировать</b><small>Те же ответы — для события в другой день или городе</small></span></button>
        <button class="row ic danger" id="psDel">${I.trash}<b>Удалить</b></button></div></div>
    <div class="sh-f"><button class="pill pri wide" id="psOk">Готово</button></div>`);
    s.$$('[data-fk]').forEach(x => x.oninput = () => { f[x.dataset.fk] = x.dataset.fk === 'price' ? pkPrice(x.value) : x.value.trim(); });
    s.$$('[data-ch]').forEach(x => x.onclick = () => { f.name = s.$('#psName').value; f[x.dataset.ch] = x.dataset.ch === 'state' && x.dataset.v === 'Идёт набор' ? '' : x.dataset.v; const nm = f.name; delete f.name; draw(); s.$('#psName').value = nm; });
    const apply = () => { const nm = s.$('#psName').value.trim(); if (nm && nm !== p.name) { p.name = nm; p.nameOwn = 1; } D.facts = {...D.facts, ...f}; pkFacts(p); G.autoPick(p); save(); };
    s.$('#psOk').onclick = () => { apply(); s.close(true); editor(); };
    s.$('#psAns').onclick = () => { apply(); s.close(true); pkReopen(p); };
    s.$('#psRe').onclick = async () => { apply(); await G.store.put(p); s.close(true); PK = {text: p.intake.text, D: G.clone(D), wait: '', page: p.id}; A.view = 'chat'; pkBuild(); };
    s.$('#psDup').onclick = async () => { apply(); const n = {...G.clone(p), id: G.uid('p'), name: p.name + ' (копия)', created: Date.now(), updated: Date.now()}; delete n.nameOwn; await G.store.put(n); s.close(true); await go('edit', n.id); pageSettings(); toast('Копия создана — поменяйте дату или место'); };
    s.$('#psDel').onclick = () => { s.close(true); delAsk(p); }; };
  draw(); };
const pageSettings = () => { if (A.page.intake && A.page.intake.D && A.page.intake.built) return pageSettingsI();
  const p = A.page, all = G.lib.all('scenarios');
  const s = sheet(`<div class="sh-h"><h2>Страница</h2><button class="ib" data-close aria-label="Закрыть">${I.x}</button></div>
    <div class="sh-b"><label class="lbl" for="psName">Название</label><input class="in" id="psName" value="${e(p.name)}">
    <p class="lbl">Сценарий</p><div class="chips" id="psSc">${all.map(x => `<button class="chip ${x.id === p.scenario ? 'on' : ''}" data-id="${e(x.id)}">${e(x.name)}</button>`).join('')}</div>
    ${p.blocks.length ? '<p class="hint">Сценарий — какие блоки обычно есть на такой странице. Роли общие: при смене сценария блоки и текст остаются.</p>' : ''}
    ${p.intake ? '<button class="pill ghost wide" id="psAns">Править ответы</button><p class="hint">Страница пересоберётся из ответов — правки текста в блоках не сохранятся.</p>' : ''}<button class="pill ghost wide" id="psMemo">Как писать текст</button></div>
    <div class="sh-f"><button class="pill pri wide" id="psOk">Готово</button></div>`);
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
const build = async text => {
  const p = A.page; text = String(text || '').trim(); if (!text) return toast('Сначала напишите или вставьте текст.');
  /* пересборка: отмена возвращает страницу как была */
  const prev = G.clone(p.blocks), back = () => { p.blocks = prev; editor(); };
  p.text = text;
  if (isShare(text)) { fromShare(p, text); return done(p); }
  /* В-правила: разметка по форме строк при вставке — один раз, видна в «Тексте» */
  const pm = G.premark(text); p.text = text = pm.text;
  /* сборка — три шага: разбор (модель), шаблоны (код, по семейству роли), укладка (модель; не нужна, если текст сохраняется как есть) */
  const main = $app.querySelector('#eMain'), dock = $app.querySelector('#eDock'); dock.innerHTML = '';
  /* «Сохранить текст как есть» больше нет: пересборка всегда укладывает текст в шаблоны */
  delete p.verbatim; const asks = 2; let askN = 0;
  main.innerHTML = `<div class="ld"><h2>Собираем страницу</h2><ol class="ld-st">
      <li data-s="1" class="on">Разбираем текст на блоки <small class="ldT"></small></li><li data-s="2">Подбираем шаблоны</li><li data-s="3">Укладываем текст в шаблоны <small class="ldT"></small></li></ol>
    <div id="ldX"></div><button class="pill ghost" id="ldCancel">Отменить</button></div>`;
  const st = (n, cls) => { const li = main.querySelector(`[data-s="${n}"]`); if (li) li.className = cls; };
  let ctl = new AbortController(), manualRej = null, cancelled = false;
  main.querySelector('#ldCancel').onclick = () => { cancelled = true; ctl.abort(); if (manualRej) manualRej(new Error('cancel')); };
  const ui = G.ui, keep = {busy: ui.busy, manualAsk: ui.manualAsk};
  ui.busy = () => { G._askEl = main.querySelector('.ld'); const el = main.querySelector('.ld-st .on .ldT'), t0 = Date.now(), tm = setInterval(() => { if (el) el.textContent = Math.round((Date.now() - t0) / 1000) + ' с'; }, 1000);
    ctl = new AbortController(); const h = {signal: ctl.signal, timedOut: false, done: () => clearInterval(tm)}; setTimeout(() => { if (!h.signal.aborted) { h.timedOut = true; ctl.abort(); } }, 240000); return h; };
  ui.manualAsk = (label, prompt) => new Promise((res, rej) => { manualRej = rej; askN++; const x = main.querySelector('#ldX'); G._askEl = main.querySelector('.ld');
    x.innerHTML = `<div class="ld-man"><p><b>Шаг ${askN} из ${asks}.</b> Модель не подключена: скопируйте промт, отправьте в свою модель и вставьте ответ.</p>
      <button class="pill pri" id="mCopy">Скопировать промт</button> <span class="hint">${prompt.length.toLocaleString('ru-RU')} зн.</span>
      <textarea class="ta" id="mAns" rows="5" placeholder="Ответ модели целиком"></textarea><p class="hint err" id="mErr"></p>
      <button class="pill pri wide" id="mOk">Продолжить</button></div>`;
    x.querySelector('#mCopy').onclick = async () => { await G.copy(prompt); toast('Промт скопирован'); };
    x.querySelector('#mOk').onclick = () => { const v = x.querySelector('#mAns').value; if (!G.parseJSON(v)) { x.querySelector('#mErr').textContent = 'В ответе нет JSON. Попросите модель: «верни только JSON».'; return; } x.innerHTML = ''; res(v); }; });
  const mine = {busy: ui.busy, manualAsk: ui.manualAsk};
  let j = null, note = '', parseErr = false;
  try { j = await G.ask('Разбор: ' + sc().name, G.parsePrompt(p)); }
  catch (err) { if (cancelled || err.message === 'cancel') { Object.assign(ui, keep); return back(); } parseErr = true; note = `Модель не разобрала текст: ${err.message} Страница собрана по разметке — можно собрать заново.`; }
  if (cancelled) { Object.assign(ui, keep); return back(); }
  st(1, 'done'); st(2, 'on');
  const r = G.applyParse(p, j);
  /* что чинится без модели — сразу: только порядок блоков и разметка, слова не меняются (Ф1–Ф5); шаблоны — по семейству роли (П9) */
  const fixed = G.fixByCode(p); G.autoPick(p);
  st(2, 'done'); st(3, 'on');
  /* укладка — один запрос на страницу; отмена или ошибка не теряют разбор: текст можно уложить позже из меню ИИ */
  let fitNote = '';
  if (!parseErr) { Object.assign(ui, mine); cancelled = false;
    try { await G.runAdapt(p, 'fit'); }
    catch (err) { fitNote = cancelled || err.message === 'cancel' ? 'Текст не уложен в шаблоны — уложить можно в меню ИИ.' : `Текст не уложен: ${err.message} Уложить можно в меню ИИ.`; } }
  Object.assign(ui, keep);
  if (j && !r.byModel) note = 'Модель разобрала плохо — страница собрана по разметке. Можно собрать заново другой моделью.';
  if (!r.byModel && !/^\s*\[h[12]\]/im.test(text)) note = (note ? note + ' ' : '') + 'Разметки разделов в тексте нет, поэтому без модели страница собрана почти одним блоком. Соберите заново или отметьте заголовки разделов.';
  else if (pm.used.length && !note) note = 'Гриди разметил при вставке: ' + pm.used.map(k => ({'В2': 'списки без маркеров', 'В3': 'кнопки со ссылкой'})[k]).join(', ') + ' — проверьте в «Тексте».';
  if (r.markFixes) note = (note ? note + ' ' : '') + `Модель поправила разметку в ${G.num(r.markFixes, 'строке', 'строках', 'строках')} — замечание сверху.`;
  if (fixed) note = (note ? note + ' ' : '') + `Гриди сам поправил ${G.num(fixed, 'место', 'места', 'мест')}: порядок блоков и то, что не встало в шаблон, — без изменения текста.`;
  if (r.lost) note = (note ? note + ' ' : '') + `Модель пропустила ${G.num(r.lost, 'строку', 'строки', 'строк')} — Гриди вернул их на место, к соседним строкам.`;
  if (fitNote) note = (note ? note + ' ' : '') + fitNote;
  done(p, note);
};
const done = async (p, note) => {
  if (p.name === 'Без названия') { const h = p.blocks.find(b => b.role === 'hero'); const t = h && G.src(h).title; if (t) p.name = t.slice(0, 80); }
  A.mode = A.after || 'page'; A.after = null; await G.store.put(p); editor();
  const R = report(p).rows, fixN = R.stop.length + R.fit.length; toast(note || `Готово: ${G.num(p.blocks.length, 'блок', 'блока', 'блоков')}${fixN ? ' · ' + G.num(fixN, 'блок', 'блока', 'блоков') + ' поправить' : ''}${R.hint.length ? ' · ' + G.num(R.hint.length, 'подсказка', 'подсказки', 'подсказок') : ''}`);
};

/* 2б. Заметки: блоки — линии с ролью, строки — разметка */
/* серый пример в пустом блоке — что сюда писать по роли; в «Шаблонах» тот же пример виден в шаблоне */
const ghostPh = b => G.ghostText(G.roleOf(sc(), b.role), sc()).split('\n').map(l => { const x = G.lineKind(l); return x.k === 'li' ? '• ' + x.t : x.k === 'btn' ? '▸ ' + x.t : x.k === 'img' ? '▣ ' + x.t : x.t; }).join('\n');
/* пустой блок начинается с той строки, что в примере: первый экран — с H1, раздел — с H2 */
const firstKind = b => { const k = G.lineKind(G.ghostText(G.roleOf(sc(), b.role), sc()).split('\n')[0]).k; return /^h[123]$/.test(k) ? k : 'p'; };
const notes = () => {
  const p = A.page, main = $app.querySelector('#eMain'), iss = report(p).byBlock;
  if (!p.blocks.length) { main.innerHTML = `<div class="note">${empty('На странице нет блоков', 'Добавьте первый блок ниже или вставьте текст заново.')}${addChips()}</div>`; bindAdd(main); return; }
  main.innerHTML = `<div class="note">${p.blocks.map((b, i) => `<section class="nb" data-id="${e(b.id)}">
      <div class="nb-head"><button class="nb-tag" data-role="${e(b.id)}" title="Сменить роль"><b>${i + 1}</b><span>${e(roleName(b))}</span><i class="nb-chev"></i>${blockNote(b, p, true) ? `<i class="nv-warn ${noteLv(b, p) === 'stop' ? 'stop' : ''}" data-warn="${e(b.id)}" title="${e(blockNote(b, p, true))}">!</i>` : ''}</button>${G.isEmpty(b) ? '<em class="nb-empty">пусто — на страницу не попадёт</em>' : ''}
        <span class="nb-bar" role="toolbar" aria-label="Блок ${i + 1}">${[['up', sd('ArrowUp', I.up), 'Выше', !i], ['down', sd('ArrowDown', I.down), 'Ниже', i >= p.blocks.length - 1], ['add', sd('Plus', I.plus), 'Добавить блок ниже'], ['more', sd('DotsHorizontal', I.dots), 'Ещё']].map(([k, ic, n, dis]) => `<button data-nba="${k}" data-id="${e(b.id)}" aria-label="${n}" title="${n}" ${dis ? 'disabled' : ''}>${ic}</button>`).join('')}</span></div>
      <div class="ed ${G.isEmpty(b) ? 'is-empty' : ''}" contenteditable="true" spellcheck="true" data-id="${e(b.id)}" data-ph="${e(ghostPh(b))}">${(lines(b.text).length ? lines(b.text) : [{k: firstKind(b), t: ''}]).map(l => lineHTML(l.k, l.t)).join('')}</div>${tipPlate(b, p)}</section>`).join('')}
    ${tipPlate(null, p)}</div>`;
  main.querySelectorAll('.ed').forEach(bindEd); bindTips(main);
  main.querySelectorAll('[data-role]').forEach(x => x.onclick = ev => { ev.stopPropagation(); const b = p.blocks.find(y => y.id === x.dataset.role); if (ev.target.closest('[data-warn]')) return warnSheet(b); roleSheet(b); });
  main.querySelectorAll('[data-nba]').forEach(x => x.onmousedown = ev => ev.preventDefault()); bindMedia(main);
  main.querySelectorAll('[data-nba]').forEach(x => x.onclick = ev => { ev.stopPropagation(); const b = p.blocks.find(y => y.id === x.dataset.id), i = p.blocks.indexOf(b), k = x.dataset.nba;
    if (k === 'more') return blockMenu(b.id);
    if (k === 'del') return delBlock(b);
    if (k === 'add') return addSheet(i + 1);
    const j = i + (k === 'up' ? -1 : 1); p.blocks.splice(i, 1); p.blocks.splice(j, 0, b); save(); A.jump = b.id; editor(); });
  main.addEventListener('focusin', ev => { if (A.sel && ev.target.closest('.ed')) unselect(); });
  main.onclick = ev => { if (A.sel && !ev.target.closest('.nb-line,.add,.sel-float')) unselect(); };
  fmtBar();
};

/* картинка из шаблона: в тексте её нет, слот даёт шаблон — подпись на линии блока, чтобы не было сюрприза на странице */
const mediaHint = b => { const t = G.tpl(b.tpl); if (G.isEmpty(b)) return '<em class="nb-m">пусто — на страницу не попадёт</em>'; if (!t || !t.media || lines(b.text).some(l => l.k === 'img')) return '';
  const what = t.media.kind === 'icon' ? 'иконки' : t.media.kind === 'photo' ? 'фото' : 'картинки'; return `<em class="nb-m">${what} из шаблона</em>`; };
/* редактор строк: один блок — один contenteditable, строка — div с видом разметки */
const blockOf = ed => A.page.blocks.find(b => b.id === ed.dataset.id);
const sync = ed => {
  [...ed.childNodes].forEach(n => {
    if (n.nodeType === 3) { if (n.textContent.trim()) ed.replaceChild(mkLine('p', n.textContent), n); else n.remove(); }
    else if (n.nodeType === 1 && !n.classList.contains('ln')) { if (n.tagName === 'BR') n.remove(); else { n.className = 'ln'; setKind(n, n.dataset.k || 'p'); } }
  });
  if (!ed.children.length) ed.appendChild(mkLine('p', ''));
  const b = blockOf(ed); if (!b) return;
  [...ed.children].forEach(d => { const m0 = lineMd(d).trim(); d.toggleAttribute('data-nolink', !!noLink(d.dataset.k, m0)); d.toggleAttribute('data-tr', d.dataset.k === 'p' && m0.includes(' | ')); });
  b.text = tidy([...ed.children].map(d => md(d.dataset.k, lineMd(d).replace(/\u00a0/g, ' ').trim())));
  ed.classList.toggle('is-empty', G.isEmpty(b));
  b.values = null; save();
};
const curLine = () => { const s = getSelection(); if (!s.rangeCount) return null; const n = s.anchorNode; const el = n && (n.nodeType === 1 ? n : n.parentElement); return el ? el.closest('.ln') : null; };
const caretTo = (node, off) => { if (!node) return; const r = document.createRange(), s = getSelection(); const tn = node.firstChild && node.firstChild.nodeType === 3 ? node.firstChild : node; r.setStart(tn, Math.min(off, tn.nodeType === 3 ? tn.length : 0)); r.collapse(true); s.removeAllRanges(); s.addRange(r); node.closest('.ed') && node.closest('.ed').focus(); };
const splitAt = ln => { const s = getSelection(), r = s.getRangeAt(0); const a = document.createRange(); a.selectNodeContents(ln); a.setEnd(r.startContainer, r.startOffset); const z = document.createRange(); z.selectNodeContents(ln); z.setStart(r.endContainer, r.endOffset); return {before: a.toString(), after: z.toString()}; };

/* метатеги: «@» — список у каретки, выбор вставляет тег-чип; в Шаблонах и превью — значение */
let mtEl = null;
const mtClose = () => { if (mtEl) { mtEl.remove(); mtEl = null; } };
const mtMenu = ed => { mtClose(); const sl = getSelection(); if (!sl.rangeCount) return; const rg = sl.getRangeAt(0), n = rg.startContainer, o = rg.startOffset;
  if (n.nodeType !== 3 || n.textContent[o - 1] !== '@' || (o > 1 && !/\s/.test(n.textContent[o - 2]))) return;
  const r = rg.getBoundingClientRect(); mtEl = document.createElement('div'); mtEl.className = 'mt-pop'; mtEl.setAttribute('role', 'listbox');
  mtEl.innerHTML = MTAGS.map(([k, n2], i) => `<button role="option" data-mt="${k}" class="${i ? '' : 'on'}"><span class="mt">${n2}</span><small>${e(mtVal(k))}</small></button>`).join('');
  document.body.appendChild(mtEl); mtEl.style.left = Math.min(innerWidth - mtEl.offsetWidth - 12, r.left) + 'px'; mtEl.style.top = (r.bottom + 6) + 'px';
  mtEl.addEventListener('mousedown', x => x.preventDefault());
  const pick = k => { mtClose(); const t = n; if (!t.isConnected) return; const at = Math.min(o, t.length); t.deleteData(at - 1, 1);
    const sp = document.createElement('span'); sp.className = 'mt'; sp.contentEditable = 'false'; sp.dataset.t = k; sp.textContent = MTAGS.find(x => x[0] === k)[1];
    const tail = t.splitText(at - 1); tail.before(sp); sp.after(document.createTextNode(' ')); const rr = document.createRange(); rr.setStart(sp.nextSibling, 1); rr.collapse(true); sl.removeAllRanges(); sl.addRange(rr); sync(ed); };
  mtEl.onclick = x => { const b = x.target.closest('[data-mt]'); if (b) pick(b.dataset.mt); };
  const key = ev => { if (!mtEl) { document.removeEventListener('keydown', key, true); return; } const bs = [...mtEl.querySelectorAll('[data-mt]')], i = bs.findIndex(b => b.classList.contains('on'));
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); ev.stopPropagation(); const j = (i + (ev.key === 'ArrowDown' ? 1 : bs.length - 1)) % bs.length; bs.forEach((b, x) => b.classList.toggle('on', x === j)); }
    else if (ev.key === 'Enter' || ev.key === 'Tab') { ev.preventDefault(); ev.stopImmediatePropagation(); document.removeEventListener('keydown', key, true); pick(bs[i].dataset.mt); }
    else if (ev.key === 'Escape') { mtClose(); document.removeEventListener('keydown', key, true); } };
  document.addEventListener('keydown', key, true); };

const SHORT = [[/^###\s$/, 'h3'], [/^##\s$/, 'h2'], [/^#\s$/, 'h1'], [/^[-*•]\s$/, 'li']];
const shortcut = ed => { const ln = curLine(); if (!ln || !ed.contains(ln)) return false; const t = ln.textContent.replace(/\u00a0/g, ' ');
  if (t.trim() === '---' && ln.previousElementSibling) { ln.innerHTML = '<br>'; A.line = ln; splitBlock(); return true; }
  for (const [rx, k] of SHORT) if (rx.test(t)) { if (k === 'h1' && (blockOf(ed) || {}).role !== 'hero') return false; setKind(ln, k); ln.innerHTML = '<br>'; caretTo(ln, 0); sync(ed); noteDock(); if (k === 'meta') metaSheet(ln); return true; }
  return false; };
const bindEd = ed => {
  ed.addEventListener('input', ev => { if (shortcut(ed)) return; sync(ed); if (ev.data === '@') mtMenu(ed); else mtClose(); });

  ed.addEventListener('keydown', ev => {
    const ln = curLine(); if (!ln || !ed.contains(ln)) return;
    if (ev.key === 'Enter' && ev.altKey) { ev.preventDefault(); A.line = ln; return splitBlock(); }
    if (ev.key === 'Tab' && ln.hasAttribute('data-tr') && ln.childNodes.length === 1 && ln.firstChild.nodeType === 3) { ev.preventDefault();
      const tn = ln.firstChild, t = tn.textContent, at = getSelection().getRangeAt(0).startOffset, rr = document.createRange();
      const nx = ev.shiftKey ? t.lastIndexOf(' | ', Math.max(0, at - 4)) : t.indexOf(' | ', at); if (nx < 0) return;
      const st = ev.shiftKey ? (t.lastIndexOf(' | ', nx - 1) < 0 ? 0 : t.lastIndexOf(' | ', nx - 1) + 3) : nx + 3, en = ev.shiftKey ? nx : (t.indexOf(' | ', st) < 0 ? t.length : t.indexOf(' | ', st));
      rr.setStart(tn, st); rr.setEnd(tn, en); const sl2 = getSelection(); sl2.removeAllRanges(); sl2.addRange(rr); return; }
    if (ev.key === 'Enter' && !ev.shiftKey) {
      ev.preventDefault(); const {before, after} = splitAt(ln), k = ln.dataset.k;
      /* выход из списка: пустая строка остаётся разделителем — дальше текст и кнопки относятся к блоку, а не к пункту */
      if (k === 'li' && !before.trim() && !after.trim()) { setKind(ln, 'p'); const nl = mkLine('p', ''); ln.after(nl); caretTo(nl, 0); sync(ed); fmtSync(); return; }
      const sl0 = getSelection(), r0 = sl0.getRangeAt(0); if (!r0.collapsed) r0.deleteContents();
      const tl = document.createRange(); tl.selectNodeContents(ln); tl.setStart(r0.endContainer, r0.endOffset); const frag = tl.extractContents();
      if (!ln.textContent.trim() && !ln.querySelector('.mt')) ln.innerHTML = '<br>';
      const nl = mkLine(k === 'li' ? 'li' : 'p', ''); if (frag.textContent.trim() || (frag.querySelector && frag.querySelector('.mt'))) { nl.innerHTML = ''; nl.appendChild(frag); }
      ln.after(nl); const rr = document.createRange(); rr.setStart(nl, 0); rr.collapse(true); sl0.removeAllRanges(); sl0.addRange(rr); nl.closest('.ed').focus(); sync(ed); return;
    }
    if (ev.key === 'Backspace') {
      const s = getSelection(); if (!s.isCollapsed) return; const {before, after} = splitAt(ln); if (before) return;
      if (ln.dataset.k !== 'p') { ev.preventDefault(); setKind(ln, 'p'); sync(ed); fmtSync(); return; }
      const prev = ln.previousElementSibling; if (!prev) return;
      ev.preventDefault(); [...prev.childNodes].forEach(n => { if (n.nodeName === 'BR') n.remove(); }); const mark = document.createTextNode(''); prev.appendChild(mark);
      [...ln.childNodes].forEach(n => { if (n.nodeName !== 'BR') prev.appendChild(n); }); if (!prev.textContent && !prev.querySelector('.mt')) prev.innerHTML = '<br>'; ln.remove();
      const rr = document.createRange(); if (mark.isConnected) rr.setStartAfter(mark); else rr.setStart(prev, 0); rr.collapse(true); const sl1 = getSelection(); sl1.removeAllRanges(); sl1.addRange(rr); sync(ed);
    }
  });
  ed.addEventListener('paste', ev => {
    ev.preventDefault(); const cd = ev.clipboardData || window.clipboardData, html = cd.getData('text/html'); const txt = (html && /<(h[1-6]|li|table|a\s)/i.test(html) && G.htmlToMarkup(html)) || cd.getData('text/plain') || '';
    /* вставка размечается как при сборке: списки без маркеров, кнопки со ссылкой, подписи — в пункты */
    const ls = G.premark(txt).text.split(/\r?\n/).map(x => x.trim()).filter(Boolean); if (!ls.length) return;
    /* первая строка в пустую строку — с её разметкой: «[h1] Заголовок» становится заголовком, а не текстом со скобками */
    const c0 = curLine(), x0 = parseLine(ls[0]);
    if (c0 && !c0.textContent.trim() && x0.k !== 'p') { setKind(c0, x0.k); document.execCommand('insertText', false, x0.t); } else document.execCommand('insertText', false, ls[0]);
    let at = curLine(); ls.slice(1).forEach(l => { const x = parseLine(l), nl = mkLine(x.k, x.t); at.after(nl); at = nl; });
    if (ls.length > 1) caretTo(at, at.textContent.length);
    sync(ed);
    /* вставили документ с разделами — сразу блоки по заголовкам, без модели; пустые блоки маски уходят */
    if (ls.filter(l => /^h[12]$/.test(G.lineKind(l).k)).length >= 2) splitPasted(ed);
  });
};

const splitPasted = ed => { const p = A.page, b = blockOf(ed); if (!b) return;
  const tmp = G.newPage('', p.scenario, b.text); G.assemble(tmp); if (tmp.blocks.length < 2) return;
  const i = p.blocks.indexOf(b); p.blocks.splice(i, 1, ...tmp.blocks);
  if (tmp.blocks.length >= 3) p.blocks = p.blocks.filter(x => !G.isEmpty(x));
  if (!p.text) p.text = tmp.text; if (p.name === 'Без названия') { const h = p.blocks.find(x => x.role === 'hero'), t = h && G.src(h).title; if (t) p.name = t.slice(0, 80); }
  G.autoPick(p); save(); A.sel = null; editor();
  toast(`Текст разделён на ${G.num(tmp.blocks.length, 'блок', 'блока', 'блоков')} по заголовкам. Точнее — «ИИ → Пересобрать страницу»`); };
/* панель разметки над клавиатурой: вид строки и разделить блок */
let fmtEl = null;
const fmtBar = (into) => {
  if (fmtEl) fmtEl.remove();
  fmtEl = document.createElement('div'); fmtEl.className = 'fmt'; fmtEl.hidden = true;
  /* роли строки — в шапке на месте названия, рядом ✓: клавиатура их не закрывает */
fmtEl.innerHTML = `<div class="fmt-in pt"><button data-pa="ai" title="ИИ для блока" aria-label="ИИ">${sd('Ai', I.ai)}</button><i class="pt-d"></i>
    <button data-pa="type" class="pt-dd" title="Тип абзаца" aria-label="Тип абзаца"><b class="pt-k">Аа</b><i class="nb-chev"></i></button>
    <button data-pa="li" title="Пункт списка" aria-label="Пункт списка">${sd('ListView', I.note)}</button><i class="pt-d"></i>
    <button data-pa="table" title="Вставить таблицу" aria-label="Вставить таблицу">${sd('Table', I.grid)}</button>
    <button data-pa="img" title="Вставить картинку" aria-label="Вставить картинку">${sd('Picture', I.img)}</button><i class="pt-d"></i>
    <button data-pa="split" title="Разделить блок здесь · Alt+Enter" aria-label="Разделить блок">${I.cut}</button></div><div class="pt-pop" hidden></div>`;
  const host = into || document.querySelector('#eMain .note'); (host || document.body).appendChild(fmtEl); fmtEl.classList.add('float-fmt');
  fmtEl.addEventListener('pointerdown', ev => { if (!ev.target.closest('input,select')) ev.preventDefault(); });
  fmtEl.onclick = ev => { const x = ev.target.closest('[data-pa],[data-pk]'); if (!x) return; ev.stopPropagation(); paraAct(x); };
  if (!fmtBar.bound) { fmtBar.bound = true; document.addEventListener('focusout', () => setTimeout(fmtSync, 50)); }
};
const touch = matchMedia('(pointer: coarse)').matches;
/* клавиатура на телефоне: оболочка редактора занимает ровно видимую область, окно держим в нуле —
   iOS не на что сдвигать страницу, шапка остаётся на месте, прокручивается только текст */
const fitShell = () => { const vv = window.visualViewport; if (!vv) return;
  const r = document.documentElement.style; r.setProperty('--vh', vv.height + 'px'); r.setProperty('--vt', Math.max(0, vv.offsetTop) + 'px');
  if (document.body.classList.contains('shell') && window.scrollY) window.scrollTo(0, 0); };
/* пока клавиатура выезжает, iOS пытается сдвинуть страницу — возвращаем её на место и сами прокручиваем текст к каретке */
const caretIntoView = () => { const M = document.getElementById('eMain'), s0 = getSelection(); if (!M || !s0.rangeCount) return;
  let r = s0.getRangeAt(0).getBoundingClientRect(); if (!r.height) { const ln = curLine(); if (!ln) return; r = ln.getBoundingClientRect(); }
  const box = M.getBoundingClientRect(), bottom = box.top + M.clientHeight - 24;
  if (r.bottom > bottom) M.scrollTop += r.bottom - bottom + 40; else if (r.top < box.top + 8) M.scrollTop -= box.top + 8 - r.top + 40; };
document.addEventListener('focusin', ev => { if (!document.body.classList.contains('shell') || !ev.target.closest || !ev.target.closest('.ed')) return;
  const t0 = performance.now(); const tick = () => { fitShell(); if (performance.now() - t0 < 900) requestAnimationFrame(tick); else caretIntoView(); }; requestAnimationFrame(tick); });
const pin = fitShell;
if (window.visualViewport) { visualViewport.addEventListener('resize', () => { fitShell(); caretIntoView(); }); visualViewport.addEventListener('scroll', fitShell); fitShell(); }
const keyboardOpen = () => { if (!touch) return true; const vv = window.visualViewport; return !!vv && innerHeight - vv.height > 120; };
const fmtSync = () => {
  if (!fmtEl || !fmtEl.isConnected) return;
  const ln = curLine(), ed = document.activeElement && document.activeElement.closest && document.activeElement.closest('.ed');
  /* панель — только пока редактируешь: курсор в тексте и, на телефоне, открыта клавиатура */
  const on = !!(ln && ed && ed.contains(ln) && A.view === 'edit');
  if (on) A.line = ln;
  const hasSel = !getSelection().isCollapsed && !!String(getSelection()).trim();
  fmtEl.hidden = !on || hasSel; document.body.classList.toggle('typing', on); noteDock(); selBarText();
  const dock = document.getElementById('eDock'); if (dock) dock.classList.toggle('typing', on); pin();
  const cur = (A.line && A.line.isConnected) ? A.line.dataset.k : '';
  const KL = {p: 'Аа', h1: 'H1', h2: 'H2', h3: 'H3', h4: 'H4', meta: '@', li: 'Аа', btn: 'Аа', img: 'Аа'}; const pk = fmtEl.querySelector('.pt-k'); if (pk) pk.textContent = KL[cur] || 'Аа';
  fmtEl.querySelectorAll('[data-pa]').forEach(x => x.classList.toggle('on', (x.dataset.pa === 'li' && cur === 'li') || (x.dataset.pa === 'img' && cur === 'img')));
  if (!on) { const pp = fmtEl.querySelector('.pt-pop'); if (pp) pp.hidden = true; }
  placeFmt();
};
/* панель ролей — над строкой с курсором (под ней, если строка у самого верха); она часть текста и едет вместе с ним */
const placeFmt = () => { if (!fmtEl || fmtEl.hidden || !A.line || !A.line.isConnected) return;
  const host = fmtEl.parentElement, M = document.getElementById('eMain'); if (!host || !M) return;
  const hr = host.getBoundingClientRect(), lr = A.line.getBoundingClientRect(), top = M.getBoundingClientRect().top + (parseFloat(getComputedStyle(M).paddingTop) || 0), h = fmtEl.offsetHeight || 52;
  fmtEl.style.top = Math.round(lr.top - top < h + 12 || !A.line.previousElementSibling ? lr.bottom - hr.top + 8 : lr.top - hr.top - h - 8) + 'px'; };
document.addEventListener('selectionchange', () => { const ln = curLine(), live = !!(ln && ln.closest('.ed') && document.activeElement && document.activeElement.contains(ln)); document.querySelectorAll('.ln.cur').forEach(x => (x !== ln || !live) && x.classList.remove('cur')); if (live) { A.line = ln; ln.classList.add('cur'); } fmtSync(); });


let selTb = null;
const selBarText = () => { if (touch) return; const sel = getSelection(), ln = curLine(), ed = ln && ln.closest('.ed');
  if (!ed || sel.isCollapsed || A.mode !== 'note' || !String(sel).trim()) { if (selTb) { selTb.remove(); selTb = null; } return; }
if (!selTb) { selTb = document.createElement('div'); selTb.className = 'stb one'; selTb.setAttribute('role', 'toolbar');
    selTb.innerHTML = `<button data-st="link" title="Сделать ссылкой-кнопкой" aria-label="Ссылка">${sd('Link', I.out)}</button>`;
    selTb.addEventListener('mousedown', ev => ev.preventDefault()); document.body.appendChild(selTb);
    selTb.onclick = ev => { if (!ev.target.closest('[data-st]')) return; const sel0 = getSelection(); if (!sel0.rangeCount) return; const rg = sel0.getRangeAt(0).cloneRange(), l = A.line; selTb.remove(); selTb = null; linkSheet(l, rg); }; }
  const r = sel.getRangeAt(0).getBoundingClientRect(); selTb.style.left = Math.max(12, Math.min(innerWidth - selTb.offsetWidth - 12, r.left + r.width / 2 - selTb.offsetWidth / 2)) + 'px'; selTb.style.top = Math.max(84, r.top - selTb.offsetHeight - 10) + 'px'; };
document.addEventListener('selectionchange', () => { if (A.mode !== 'note') return; selBarText(); if (fmtEl) { const hs = !getSelection().isCollapsed && !!String(getSelection()).trim(); if (hs) fmtEl.hidden = true; } });

/* ссылка на фрагменте: в Гриди ссылка — кнопка. Строка делится: текст до · [кнопка] фрагмент | адрес · текст после */
const linkSheet = (ln, rg) => { const ed = ln && ln.closest('.ed'); if (!ed) return; const mid = rg.toString().trim();
  const s = sheet(`<div class="sh-h"><div><h2>Ссылка</h2><p class="sub">«${e(mid.slice(0, 60))}» — подчёркнутый текст со ссылкой. Кнопка — это тип всего абзаца.</p></div><button class="ib" data-close aria-label="Закрыть">${I.x}</button></div>
    <div class="sh-b"><label class="lbl" for="lUrl">Адрес</label><input class="in" id="lUrl" placeholder="https://" inputmode="url"></div>
    <div class="sh-f"><button class="pill pri wide" id="lOk">Готово</button></div>`);
  setTimeout(() => s.$('#lUrl').focus(), 50);
  const go = () => { const u = s.$('#lUrl').value.trim(); if (!/^(https?:\/\/|www\.|\/|#|mailto:|tel:)/.test(u)) return toast('Адрес начинается с https://, www., / или #');
    const a = document.createElement('a'); a.className = 'il'; a.dataset.u = u; try { a.appendChild(rg.extractContents()); rg.insertNode(a); } catch (err) { return toast('Выделите текст внутри одного абзаца'); }
    sync(ed); s.close(true); toast('Ссылка добавлена'); };
  s.$('#lOk').onclick = go; s.$('#lUrl').onkeydown = ev => { if (ev.key === 'Enter') go(); }; };
document.addEventListener('click', ev => { const u = ev.target.closest && ev.target.closest('.ed .burl'); if (!u) return; ev.preventDefault(); const ln = u.closest('.ln'); A.line = ln; btnSheet(ln); });
/* клик по ссылке в тексте — сменить или убрать */
document.addEventListener('click', ev => { const a = ev.target.closest && ev.target.closest('.ed a.il'); if (!a) return; ev.preventDefault(); const ed = a.closest('.ed');
  const s = sheet(`<div class="sh-h"><div><h2>Ссылка</h2><p class="sub">«${e(a.textContent.slice(0, 60))}»</p></div><button class="ib" data-close aria-label="Закрыть">${I.x}</button></div>
    <div class="sh-b"><label class="lbl" for="lUrl2">Адрес</label><input class="in" id="lUrl2" value="${e(a.dataset.u || '')}"></div>
    <div class="sh-f"><button class="pill ghost" id="lDel">Убрать ссылку</button><button class="pill pri wide" id="lOk2">Готово</button></div>`);
  s.$('#lOk2').onclick = () => { a.dataset.u = s.$('#lUrl2').value.trim(); sync(ed); s.close(true); };
  s.$('#lDel').onclick = () => { a.replaceWith(document.createTextNode(a.textContent)); sync(ed); s.close(true); }; });

/* разделить блок по текущей строке: эта строка и ниже — новый блок */
const splitBlock = () => {
  const ln = A.line; if (!ln || !ln.isConnected) return toast('Поставьте курсор в строку, с которой начнётся новый блок.');
  const ed = ln.closest('.ed'), b = blockOf(ed), p = A.page; if (!ln.previousElementSibling) return toast('Это уже начало блока.');
  const tail = []; let n = ln; while (n) { tail.push(n); n = n.nextElementSibling; }
  const nb = G.newBlock(b.role === 'hero' ? defRole() : b.role, tidy(tail.map(d => md(d.dataset.k, lineMd(d).trim()))));
  tail.forEach(d => d.remove()); sync(ed); b.tplLock = false;
  p.blocks.splice(p.blocks.indexOf(b) + 1, 0, nb); save(); editor();
  const ned = $app.querySelector(`.ed[data-id="${nb.id}"]`); ned && caretTo(ned.firstChild, 0);
};

/* «Ещё»: добавить сверху, снизу, удалить — везде; объединить — в тексте, подобрать заново — в шаблонах */
const blockMenu = id => {
  const p = A.page, b = p.blocks.find(x => x.id === id), i = p.blocks.indexOf(b), T = A.mode === 'note';
  const s = sheet(`<div class="sh-h"><h2>${i + 1}. ${e(roleName(b))}</h2><button class="ib" data-close aria-label="Закрыть">${I.x}</button></div>
    <div class="sh-b"><div class="list"><button class="row ic" id="bmNewU">${I.addUp}<b>Добавить блок сверху</b></button><button class="row ic" id="bmNewD">${I.addDown}<b>Добавить блок снизу</b></button>
      ${T ? (i ? `<button class="row ic" id="bmMerge">${I.merge}<b>Объединить с блоком выше</b></button>` : '') : `<button class="row ic" id="bmAuto">${I.grid}<span><b>Подобрать шаблон заново</b><small>Гриди выберет лучший под текст блока</small></span></button>`}
      <button class="row ic danger" id="bmDel">${I.trash}<b>Удалить блок</b></button></div></div>`);
  const ins = d => { const nb = G.newBlock(b.role === 'hero' ? defRole() : b.role, ''); p.blocks.splice(i + d, 0, nb); save(); s.close(true);
    if (T) { unselect(); render(); const ed = $app.querySelector(`.ed[data-id="${nb.id}"]`); if (ed) { ed.scrollIntoView({block: 'center'}); caretTo(ed.firstChild, 0); } }
    else { A.sel = nb.id; A.jump = nb.id; render(); } };
  s.$('#bmNewU').onclick = () => ins(0); s.$('#bmNewD').onclick = () => ins(1);
  s.$('#bmDel').onclick = () => { s.close(); delBlock(b); };
  const mg = s.$('#bmMerge'); if (mg) mg.onclick = () => { const pr0 = p.blocks[i - 1]; pr0.text = [pr0.text, b.text].filter(Boolean).join('\n'); pr0.tips = [...(pr0.tips || []), ...(b.tips || [])]; pr0.tplLock = false; pr0.values = null; p.blocks.splice(i, 1); repick(pr0); save(); s.close(true); A.sel = pr0.id; render(); toast('Блоки объединены'); };
  const au = s.$('#bmAuto'); if (au) au.onclick = () => { b.tplLock = false; b.tpl = null; b.values = null; repick(b); save(); s.close(); redrawBlock(b); toast('Шаблон подобран заново'); };
};

/* ---------- ряды: больше 4 пунктов — несколько шаблонов подряд, меньший ряд первым ----------
   В тексте блок один; на странице он раскладывается на ряды по 2–4 пункта. */
const GRID = G.GRID_LAYOUTS;
const sibling = (t, k) => { const c = t.ctor; if (c) { const key = o => JSON.stringify({...o, n: 0}); const x = G.tpls().find(y => y.ctor && y.ctor.type === c.type && key(y.ctor.p) === key(c.p) && +y.ctor.p.n === k); if (x) return x; }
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
  const lostHTML = v => { const L = G.leftovers(b, t, v || {}); return L.length ? `<div class="wf-lost"><b>Не встало в шаблон — выберите другой шаблон или поправьте текст</b>${L.map(x => `<p>${e(x)}</p>`).join('')}</div>` : ''; };
  if (!plan) { const v = t && (t.id === b.tpl ? G.values(b, p) : G.autoFill(b, t, p)); return `<div class="wf-page">${G.wireBlock(t, v, G.wireImgs(b, t))}</div>${!bare && t.id === b.tpl ? lostHTML(v) : ''}`; }
  const all = G.autoFill(b, {...t, items: {...t.items, n: G.src(b).items.length}}, p), imgs = G.wireImgs(b, t); let at = 0;
  return plan.map((k, i) => { const tt = sibling(t, k), v = {...all, top: i ? {} : all.top, head: i ? undefined : all.head, items: all.items.slice(at, at + k)};
    const im = {}; for (let j = 0; j < k; j++) if (imgs['i' + (at + j)]) im['i' + j] = imgs['i' + (at + j)]; if (!i && imgs.main) im.main = imgs.main; at += k;
    return `<div class="wf-page${i ? ' wf-row-next' : ''}">${G.wireBlock(tt, v, im)}</div>`; }).join('');
};

/* 2в. Страница: тот же текст в шаблонах */
const canvas = () => {
  const p = A.page, main = $app.querySelector('#eMain'), iss = report(p).byBlock;
  main.innerHTML = `<div class="cv">${p.blocks.map((b, i) => `<div class="cb ${A.sel === b.id ? 'sel' : ''}${lookCls(b, p)}" data-id="${e(b.id)}" ${lookAttr(b, p)}>${bn(b, i)}${blockHTML(b, p)}</div>${freshPlate(b)}`).join('')}${tipPlate(null, p)}${addChips()}</div>`;
  main.querySelectorAll('.cb').forEach(x => x.onclick = ev => { ev.stopPropagation(); if (A.sel) { unselect(); return; } select(x.dataset.id); });
  /* клик мимо блока снимает выбор */
  main.onclick = ev => { if (A.sel && !ev.target.closest('.cb,.add,.sel-float')) unselect(); };
  bindAdd(main); bindTips(main); bindFresh(main);
};
let cat = null;
const BK = () => A.mode === 'note' ? '.nb' : '.cb';
const select = id => { A.sel = id; document.body.classList.add('picking');
  $app.querySelectorAll(BK()).forEach(x => x.classList.toggle('sel', x.dataset.id === id));
  selBar();
  requestAnimationFrame(() => { const el = $app.querySelector(`${BK()}[data-id="${id}"]`), M = document.getElementById('eMain'); if (!el || !M) return;
    const r = el.getBoundingClientRect(), v = visArea(M);
    if (r.top < v.top || r.top > v.bottom - 160) { M.scrollBy({top: r.top - v.top - 12, behavior: 'smooth'}); } }); };
/* видимая часть полотна: под шапкой и над нижней панелью */
const visArea = M => { const b = M.getBoundingClientRect(), hd = document.getElementById('eHd'), dk = document.getElementById('eDockMain');
  const top = Math.max(b.top, hd ? hd.getBoundingClientRect().bottom : b.top) + 4, dt = dk && dk.offsetHeight ? dk.getBoundingClientRect().top : b.bottom;
  return {top, bottom: Math.min(b.bottom, dt) - 8}; };
/* панель блока — у самого блока: под ним, если помещается, иначе над ним; длинный блок — панель у края экрана внутри блока */
let selEl = null;
const placeSel = () => { if (!selEl || !selEl.isConnected || !A.sel) return; const M = document.getElementById('eMain'), el = $app.querySelector(`${BK()}[data-id="${A.sel}"]`); if (!M || !el) return;
  const host = selEl.parentElement.getBoundingClientRect(), r = el.getBoundingClientRect(), v = visArea(M), h = selEl.offsetHeight, g = 10;
  let y = r.bottom + g + h <= v.bottom ? r.bottom + g : r.top - g - h >= v.top ? r.top - g - h : Math.min(Math.max(v.bottom - h, r.top + g), r.bottom - h - g);
  y = Math.max(v.top, Math.min(y, v.bottom - h));
  selEl.style.top = Math.round(y - host.top) + 'px'; };
const unselect = () => { A.sel = null; $app.querySelectorAll('.nvb').forEach(x => x.remove()); $app.querySelectorAll('.nv-tag').forEach(x => { x.classList.remove('nv-tag'); x.onclick = null; x.querySelectorAll('.nv-warn').forEach(y => y.remove()); }); if (selEl) { selEl.remove(); selEl = null; } document.body.classList.remove('picking'); const ea = $app.querySelector('#eAct'); if (ea) ea.innerHTML = ''; $app.querySelectorAll('.cb.sel,.nb.sel').forEach(x => x.classList.remove('sel')); if (cat) { const h = cat; cat = null; h.close(true); } if (A.view === 'edit' && A.page && A.page.blocks.length) island(); };
const redrawBlock = b => { if (A.mode === 'note') { const id = A.sel; notes(); if (id) select(id); const bd = $app.querySelector('#eOut .badge'), r = report(A.page); if (bd) { bd.textContent = r.count; bd.hidden = !r.count; bd.className = 'badge ' + r.grade.level; } return; } const el = $app.querySelector(`.cb[data-id="${b.id}"]`); if (!el) return; const r = report(A.page);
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
    if (n) { repick(b); save(); A.mode === 'note' ? (notes(), select(b.id)) : redrawBlock(b); toast(`«${P.name}»: текст блока обновлён — и в заметке тоже`); }
    else toast(`«${P.name}»: модель не вернула изменений для этого блока — попробуйте ещё раз или другую модель`);
  } catch (err) { if (err.message !== 'cancel') toast(err.message); }
  finally { G.adaptable = adp; if (G._tplIndex) delete G._tplIndex.__free; if (b.tpl === '__free') { b.tpl = keep.tpl; b.tplLock = keep.lock; } } };
/* панель выделенного блока. Текст — смысл и структура, Шаблоны — дизайн; каждое действие в одном месте, «Ещё» — что не влезло */

/* панель выделенного блока — иконки в общей плашке с переключателем.
   Везде: ИИ, выше, ниже, «Ещё» (добавить сверху, снизу, удалить). Текст — роль; Шаблоны — каталог и картинки, если они есть в шаблоне. */
const selBar = () => {
  if (A.mode === 'page') return blkBar();
  if (A.mode === 'note') return noteDock();
  const p = A.page, b = p.blocks.find(x => x.id === A.sel), dock = $app.querySelector('#eAct'); if (!b || !dock) return;
  document.body.classList.add('has-sel'); dock.closest('.bar') && dock.closest('.bar').classList.remove('solo');
  const i = p.blocks.indexOf(b), slots = G.imageSlots(b, p), icons = iconSlots(b), T = A.mode === 'note', hot = G.fixNotes(b, p).length;
  const acts = [...(T ? [['role', I.tag, 'Роль']] : [['cat', sd('CardstackHoriz', I.grid), 'Шаблон'], ...(slots.length ? [['img', I.img, 'Картинки']] : icons.length ? [['img', sd('StarCircle', I.icons), 'Иконки']] : [])]),
    ['up', I.up, 'Выше', !i], ['down', I.down, 'Ниже', i >= p.blocks.length - 1], ['more', I.dots, 'Ещё']];
  dock.innerHTML = `<div class="bacts" role="toolbar" aria-label="Блок ${i + 1}">${acts.map(([k, ic, n, dis, cls]) => `<button data-a="${k}" aria-label="${n}" title="${n}" class="${cls || ''}" ${dis ? 'disabled' : ''}>${ic}</button>`).join('')}</div>`;
  dock.onclick = ev => { const a = ev.target.closest('[data-a]'); if (!a) return; ev.stopPropagation();
    const k = a.dataset.a;
    if (k === 'ai') aiSheet(b);
    if (k === 'img') imageSheet(b);
    if (k === 'role') roleSheet(b);
    if (k === 'cat') catalog();
    if (k === 'more') blockMenu(b.id);
    if (k === 'up' || k === 'down') { const M = document.getElementById('eMain'), el0 = $app.querySelector(`${BK()}[data-id="${b.id}"]`), y0 = el0 ? el0.getBoundingClientRect().top : 0;
      const j = i + (k === 'up' ? -1 : 1); p.blocks.splice(i, 1); p.blocks.splice(j, 0, b); save(); A.mode === 'note' ? notes() : canvas();
      const el1 = $app.querySelector(`${BK()}[data-id="${b.id}"]`); if (M && el1) M.scrollTop += el1.getBoundingClientRect().top - y0;
      A.sel = b.id; document.body.classList.add('picking'); $app.querySelectorAll(BK()).forEach(x => x.classList.toggle('sel', x.dataset.id === b.id)); selBar(); }
  };
};

/* ===== свойства: Шаблоны, Картинки, Анимации, Цвет. Выделен блок — сверху «блок / вся страница», как у ИИ ===== */
const PAL = {"steps":["50","100","150","200","250","300","400","500","600","700","800","850","900","950","1000"],"hues":["gray","coolGray","warmGray","red","orange","amber","gold","sunny","spring","herbal","green","malachite","arctic","skyBlue","blue","electricBlue","orchid","fuchsia","pink"],"c":{"gray":["#F9F9F9","#F5F5F5","#ECECEC","#DDDDDD","#C7C7C7","#B3B3B3","#949494","#858585","#7A7A7A","#707070","#4E4E4E","#363636","#262626","#171717","#080808"],"coolGray":["#F7F9FB","#F2F5F8","#E8EEF2","#D5DFE6","#C0CBD3","#ADB9C2","#8A959D","#7B868E","#707C84","#657179","#485056","#30373C","#23292D","#13181B","#060A0C"],"warmGray":["#F7F8FB","#F4F5FB","#ECEDF4","#D8DCE8","#C4C7D4","#AEB2C2","#9194A1","#828592","#777A88","#6C707F","#4B4C58","#32353E","#25262D","#16181D","#07080B"],"red":["#FFFFFF","#FFF5F6","#FFE0E3","#FECDD2","#FEB3BB","#FF8F9A","#FF3D51","#FF293E","#F31B31","#E31227","#9C1422","#6B1019","#4A0D13","#2E090D","#120809"],"orange":["#FFFFFF","#FFF5F0","#FEE2D2","#FFD1B8","#FFB38A","#FD9C68","#FF7024","#FA5F05","#E85702","#D14D00","#85380C","#5C2709","#3D1D0A","#291205","#100904"],"amber":["#FFFFFF","#FFF6E5","#FFE4AE","#FFD37A","#F7BA40","#F3A912","#CC8800","#BB7F07","#AF7604","#A16B00","#694907","#493203","#332200","#211807","#0F0A01"],"gold":["#FFFFFF","#FFF7D6","#FFE88A","#FFD83D","#F0C105","#DCB104","#B79201","#A68503","#997B06","#8F7200","#5E4D08","#403507","#2B2408","#1F1903","#0D0B03"],"sunny":["#FFFFFF","#FDFBC9","#F9EE2F","#EBDF00","#DBD000","#C3B904","#A29A07","#918A0D","#847E0B","#7B7609","#55510C","#39370F","#28260B","#1C1B03","#0C0B04"],"spring":["#FFFFFF","#EEFCD4","#C5FC5F","#A8F31B","#93E006","#83C804","#6FA706","#629405","#588604","#567D0C","#3C570A","#2B3C0B","#1E290A","#151C08","#080A05"],"herbal":["#FFFFFF","#E0FFE0","#94FF94","#69F769","#3CE73C","#17D317","#15B015","#0C9C0C","#0B8C0B","#108210","#055C05","#084008","#082B08","#071F07","#050A05"],"green":["#FFFFFF","#E0FFE9","#9EFAAF","#77F38E","#45E362","#28D247","#24B23E","#1A9E32","#108E26","#0D8523","#095C18","#0A4014","#0A2B10","#071F0C","#050A06"],"malachite":["#FFFFFF","#E6FCFC","#88F9FB","#18EFF2","#00DDE0","#04C6C9","#0DA8AB","#0C9597","#0C8688","#007D80","#0C585A","#0A3D3D","#0D2A2B","#0A1C1C","#040A0A"],"arctic":["#FFFFFF","#DBFFF5","#8DFBDC","#52F2C5","#3FE0B1","#14CC98","#00AC7B","#05996F","#0A8A66","#197D61","#0E5944","#093E2F","#072B21","#041F17","#040A08"],"skyBlue":["#FFFFFF","#E8FAFF","#B8F0FF","#8AE6FF","#4AD6FC","#12C2F3","#00A4D1","#0492B9","#0382A6","#007899","#04566C","#073C4B","#052933","#061B21","#020B0D"],"blue":["#FFFFFF","#EDF8FF","#CFECFF","#B0DFFF","#85CEFF","#52BAFF","#199AF0","#118CDF","#0B7ECB","#0C72B6","#0D5382","#0D3B59","#0C283B","#0A1924","#030A0E"],"electricBlue":["#FFFFFF","#F2F7FF","#DEE9FF","#C7DAFF","#A9C7FE","#8BB2FC","#528EFF","#3F81FD","#2A72F8","#2969E3","#1549AB","#0C327A","#082254","#0A162B","#010712"],"orchid":["#FFFFFF","#FBF5FF","#F4E3FF","#EAD0FB","#DEB7F7","#D39CF7","#C46BFF","#B559F3","#AD42F5","#A139E5","#722BA1","#501A74","#36154C","#200F2B","#0B080D"],"fuchsia":["#FFFFFF","#FFF2FD","#FDE3F8","#F9CDF2","#F7B0EB","#F391E2","#F155D7","#E833CA","#D62BBA","#C427AA","#8A2178","#5E1A53","#450E3C","#290923","#0D050B"],"pink":["#FFFFFF","#FFF5F9","#FFE0ED","#FFCCE0","#FFADCE","#FF8FBC","#FF4791","#FF1F78","#F00563","#DB0D60","#9B0D46","#6C0931","#4B0B25","#2B0A17","#0D080A"]}};
const PAL_LBL = {gray: 'Серый', coolGray: 'Холодный серый', warmGray: 'Тёплый серый', red: 'Красный', orange: 'Оранжевый', amber: 'Янтарный', gold: 'Золотой', sunny: 'Солнечный', spring: 'Весенний', herbal: 'Травяной', green: 'Зелёный', malachite: 'Малахит', arctic: 'Арктика', skyBlue: 'Небесный', blue: 'Синий', electricBlue: 'Электрик', orchid: 'Орхидея', fuchsia: 'Фуксия', pink: 'Розовый'};
/* цвет — токен палитры: оттенок + шаг. Шаги — не каждые 50, а через заметную разницу по контрасту.
   Тёмный фон (от 700) — текст светлый того же оттенка, и наоборот */
const TONE = ['50', '150', '250', '400', '600', '800', '900', '1000'];
const animOf = v => v === true ? {type: 'fade', trig: 'scroll'} : v && typeof v === 'object' ? v : null;
const RHYTHM = [['none', 'Без ритма'], ['alt', 'Через один'], ['accent', 'Акценты'], ['up', 'Светлый → тёмный'], ['down', 'Тёмный → светлый']];
const rhythmBg = (b, p) => { const pl = p.look || {}, r = pl.rhythm; if (!r || r === 'none' || !b) return undefined; const base = pl.bg || {hue: 'gray', step: '150'}, i = p.blocks.indexOf(b);
  if (r === 'alt') return i % 2 ? base : null;
  if (r === 'accent') return b.role === 'hero' || G.isCta(b) ? {hue: base.hue, step: '900'} : pl.bg || null;
  if (r === 'up' || r === 'down') { const n = Math.max(1, p.blocks.length - 1), k = Math.round((r === 'up' ? i : n - i) / n * (TONE.length - 1)); return {hue: base.hue, step: TONE[k]}; } };
const lookOf = (b, p) => { const pl = (p && p.look) || {}, bl = (b && b.look) || {}, rb = p ? rhythmBg(b, p) : undefined;
  const a0 = animOf(bl.anim) || animOf(pl.anim) || {type: 'none'}, a = a0.type === 'auto' ? {type: !b ? 'fade' : b.role === 'hero' ? 'fade' : b.role === 'program' || b.role === 'steps' ? 'left' : G.isCta(b) ? 'zoom' : 'up'} : a0; return {bg: bl.bg || (rb !== undefined ? rb : pl.bg) || null, anim: {type: a.type, trig: 'scroll'}}; };
const tones = bg => { if (!bg) return null; const c = PAL.c[bg.hue]; if (!c) return null; const k = PAL.steps.indexOf(bg.step); if (k < 0) return null; const dark = k >= 9;
  return {bg: c[k], ink: dark ? c[0] : c[13], mute: dark ? c[4] : c[10], fill: dark ? c[k >= 12 ? k - 2 : k + 2] : c[k <= 3 ? k + 3 : k - 3], dark}; };
const lookAttr = (b, p) => { const l = lookOf(b, p), t = tones(l.bg); return `${t ? `style="--lk-bg:${t.bg};--lk-ink:${t.ink};--lk-mute:${t.mute};--lk-fill:${t.fill}"` : ''} ${l.anim.type !== 'none' ? `data-anim="${l.anim.type}" data-trig="${l.anim.trig}"` : ''}`; };
G.blockColors = (b, p) => { const t = tones(lookOf(b, p).bg); return t ? {background: t.bg, shape: t.fill, text: t.ink} : null; };
const lookCls = (b, p) => tones(lookOf(b, p).bg) ? ' lk' : '';
/* анимируются элементы блока, фон стоит на месте; медленнее и раньше — пока блок в середине экрана */
const ANI_EL = '.wf>*,.wf-items>*';
const LOOK_CSS = `.lk.blk{box-shadow:0 0 0 100vmax var(--lk-bg);clip-path:inset(-1px -100vmax);background:var(--lk-bg)}
.lk .wf,.lk.blk .wf{border-bottom:0!important}.lk.blk+.blk,.blk+.lk.blk{border-top:0!important}
.lk .wf-btn,.lk .wf-btn:first-child{background:var(--lk-ink)!important;color:var(--lk-bg)!important;box-shadow:none!important}.lk .wf-btn+.wf-btn{background:transparent!important;color:var(--lk-ink)!important;box-shadow:inset 0 0 0 1.5px var(--lk-ink)!important}
.lk .wf-page,.lk.wf-page{background:var(--lk-bg)!important;--wf-ink:var(--lk-ink);--wf-mute:var(--lk-mute);--wf-fill:var(--lk-fill);--wf-acc:var(--lk-ink);--wf-line:color-mix(in srgb,var(--lk-ink) 18%,transparent)}
.lk .wf-btn{color:var(--lk-bg)!important}.lk .wf-btn+.wf-btn{color:var(--lk-ink)!important}.lk .wf-bg-text{background:linear-gradient(transparent,color-mix(in srgb,var(--lk-bg) 95%,transparent) 30%)}
@keyframes lk-fade{from{opacity:0}}@keyframes lk-up{from{opacity:0;transform:translateY(64px)}}@keyframes lk-zoom{from{opacity:0;transform:scale(.85)}}@keyframes lk-left{from{opacity:0;transform:translateX(-80px)}}
[data-trig=scroll] :is(${ANI_EL}){animation:lk-fade 2s cubic-bezier(.16,1,.3,1) both}
[data-trig=scroll][data-anim=up] :is(${ANI_EL}){animation-name:lk-up}[data-trig=scroll][data-anim=zoom] :is(${ANI_EL}){animation-name:lk-zoom}[data-trig=scroll][data-anim=left] :is(${ANI_EL}){animation-name:lk-left}
@supports (animation-timeline:view()){[data-trig=scroll] :is(${ANI_EL}){animation-duration:auto;animation-timing-function:cubic-bezier(.16,1,.3,1);animation-timeline:view();animation-range:entry 0% cover 65%}}
[data-trig=hover] :is(${ANI_EL}){transition:transform .5s cubic-bezier(.2,.7,.2,1),opacity .5s}
[data-trig=hover][data-anim=fade]:hover :is(${ANI_EL}){opacity:.75}[data-trig=hover][data-anim=up]:hover :is(${ANI_EL}){transform:translateY(-8px)}[data-trig=hover][data-anim=left]:hover :is(${ANI_EL}){transform:translateX(8px)}[data-trig=hover][data-anim=zoom]:hover :is(${ANI_EL}){transform:scale(1.04)}
@media (prefers-reduced-motion:reduce){[data-anim] *{animation:none!important;transition:none!important}}`;
(() => { const st = document.createElement('style'); st.textContent = LOOK_CSS; document.head.appendChild(st); })();
const ANIMS = [['auto', 'Авто'], ['none', 'Без анимации'], ['fade', 'Появление'], ['up', 'Снизу'], ['left', 'Слева'], ['zoom', 'Увеличение']];
const PROPN = {img: 'Картинки', anim: 'Анимации', color: 'Цвет'};
const propSheet = (k, scope) => {
  const p = A.page, selB = (A.sel && p.blocks.find(x => x.id === A.sel)) || null; let b = scope === 'page' ? null : selB;
  const s = sheet('', {cls: 'tall'});
  const head = () => `<div class="sh-h"><div><h2>${PROPN[k]}</h2><p class="sub">${b ? `${p.blocks.indexOf(b) + 1}. ${e(roleName(b))}` : 'Вся страница'}</p></div><button class="ib" data-close aria-label="Закрыть">${I.x}</button></div>
    <div class="sh-b">${selB ? `<div class="seg wide" id="pScope"><button data-v="page" class="${b ? '' : 'on'}">Вся страница</button><button data-v="block" class="${b ? 'on' : ''}">${p.blocks.indexOf(selB) + 1}. ${e(roleName(selB))}</button></div>` : ''}`;
  const redraw = () => { A.mode === 'page' ? (canvas(), A.sel && select(A.sel)) : editor(); };
  /* полоса шагов — как в univer.se: дискретные ячейки, выбранная в рамке */
  const strip = (id, items, cur) => `<div class="stp" id="${id}" role="radiogroup">${items.map(([v, c, n]) => `<button role="radio" aria-checked="${v === cur}" aria-label="${e(n)}" title="${e(n)}" data-v="${e(v)}" style="background:${c}"></button>`).join('')}</div>`;
  const draw = () => { let body = '';
    if (k === 'img') { const rows = (b ? [b] : p.blocks).map(x => ({b: x, sl: G.imageSlots(x, p), ic: iconSlots(x), t: G.tpl(x.tpl)})).filter(r => r.sl.length || r.ic.length);
      body = rows.length ? rows.map(r => `<p class="dvd"><span>${p.blocks.indexOf(r.b) + 1}. ${e(roleName(r.b))}</span><i>${e(r.t ? tplLabel(r.t).name : '')}</i></p><div class="list">${
          r.sl.map(o => `<label class="row pimg" title="${o.data ? 'Заменить картинку' : 'Загрузить картинку'}"><input type="file" accept="image/*" hidden data-upb="${e(r.b.id)}" data-key="${e(o.key)}"><span class="pimg-t">${o.data ? `<img src="${o.data}" alt="">` : `<i style="aspect-ratio:${o.ratio.replace(':', '/')}"></i>`}</span><span><b>${o.n ? 'Картинка ' + o.n : 'Картинка'} · ${e(o.ratio)}</b><small>${e(o.alt || '')}</small></span><em class="pimg-a">${o.data ? 'Заменить' : 'Загрузить'}</em></label>`).join('')
          + r.ic.map(o => { const f = G.iconFor(r.b, o.key); return `<button class="row pimg" data-icb="${e(r.b.id)}" data-ick="${e(o.key)}"><span class="pimg-t ic">${f ? f.ic.svg : sd('StarCircle', I.icons)}</span><span><b>${o.n ? 'Иконка ' + o.n : 'Иконка'}</b><small>${e((o.title || '').slice(0, 60))}${f && f.auto ? ' · подобрана' : ''}</small></span><em class="pimg-a">Сменить</em></button>`; }).join('')}</div>`).join('')
        : empty(b ? 'В шаблоне этого блока нет картинок и иконок' : 'На странице нет картинок и иконок', b ? 'Выберите шаблон с картинкой.' : ''); }
    if (k === 'anim') { const own = b ? animOf(b.look && b.look.anim) : animOf(p.look && p.look.anim), a = own || lookOf(b, p).anim;
      body = `<p class="lbl">Анимация</p>${`<div class="opts" id="aType">${ANIMS.map(([v, n]) => `<button class="${a.type === v ? 'on' : ''}" data-v="${v}">${n}</button>`).join('')}</div>`}
        <p class="hint">«Авто» — по роли блока: первый экран проявляется, программа выезжает слева, карточки поднимаются, регистрация увеличивается. Видно в превью.${b && !own ? ' Сейчас — как у страницы.' : ''}</p>
        <div class="es-a">${b ? `<button class="pill sm" id="aOff" ${own ? '' : 'disabled'}>Как у страницы</button>` : '<button class="pill sm" id="aAll">Сбросить у всех</button>'}</div>`; }
    if (k === 'color') { const own = b ? b.look && b.look.bg : p.look && p.look.bg, l = own || lookOf(b, p).bg, hue = l ? l.hue : null, step = l ? l.step : null;
      const Q = [['none', 'Без фона', null], ['light', 'Светлый', {hue: 'gray', step: '50'}], ['accent', 'Акцент', {hue: 'green', step: '150'}], ['dark', 'Тёмный', {hue: 'gray', step: '900'}]], qOn = q => q[2] ? !!l && l.hue === q[2].hue && l.step === q[2].step : !l;
      body = `<p class="lbl">Фон</p><div class="opts" id="cQ">${Q.map(q => `<button class="${qOn(q) ? 'on' : ''}" data-q="${q[0]}">${q[1]}</button>`).join('')}</div>
        <details class="more-c" ${l && !Q.some(q => q[2] && qOn(q)) ? 'open' : ''}><summary>Другие цвета</summary><p class="lbl">Цвет · ${hue ? PAL_LBL[hue] : 'нет'}</p>${strip('cHue', PAL.hues.map(h => [h, PAL.c[h][8], PAL_LBL[h]]), hue)}
        <p class="lbl">Тон${step ? ' · токен ' + step : ''}</p>${strip('cStep', TONE.map(st => [st, PAL.c[hue || 'gray'][PAL.steps.indexOf(st)], 'токен ' + st]), step)}
        <p class="hint">Цвета — токены палитры. На тёмном тоне текст становится светлым, на светлом — тёмным.${b && !own ? ' Сейчас — как у страницы.' : ''}</p>
        </details>${b ? '' : `<p class="lbl">Ритм</p><div class="opts" id="cRh">${RHYTHM.map(([v, n]) => `<button class="${((p.look && p.look.rhythm) || 'none') === v ? 'on' : ''}" data-v="${v}">${n}</button>`).join('')}</div>`}
        <div class="es-a">${b ? `<button class="pill sm" id="cOff" ${own ? '' : 'disabled'}>Как у страницы</button>` : '<button class="pill sm" id="cAll">Сбросить у всех</button>'}</div>`; }
    s.set(head() + body + '</div>');
    s.$$('#pScope button').forEach(x => x.onclick = () => { b = x.dataset.v === 'block' ? selB : null; draw(); });
    s.$$('[data-icb]').forEach(x => x.onclick = () => { const bb = p.blocks.find(y => y.id === x.dataset.icb); pickIcon(bb, x.dataset.ick, () => draw()); });
    s.$$('[data-upb]').forEach(x => x.onchange = async () => { const f = x.files[0]; if (!f) return; if (f.size > 25e6) return toast('Картинка больше 25 МБ — выберите поменьше.');
      const bb = p.blocks.find(y => y.id === x.dataset.upb), o = G.imageSlots(bb, p).find(y => y.key === x.dataset.key); if (!o) return;
      try { const r = await webImage(f, o.ratio, o.size, o.kind); bb.images = bb.images || {}; bb.images[o.key] = {...(bb.images[o.key] || {}), data: r.data}; save(); redrawBlock(bb); draw();
        toast(`Картинка ${r.w}×${r.h}${r.cropped ? ' — обрезана под ' + o.ratio : ''}`); } catch (err) { toast('Не удалось открыть картинку: ' + err.message); } });
    const tgt = () => b || p, setLook = (key, v) => { const o = tgt(); o.look = {...(o.look || {}), [key]: v}; save(); redraw(); draw(); };
    s.$$('#aType button').forEach(x => x.onclick = () => { const cur = animOf(tgt().look && tgt().look.anim) || lookOf(b, p).anim; setLook('anim', {type: x.dataset.v, trig: 'scroll'}); });
    const aO = s.$('#aOff'); if (aO) aO.onclick = () => setLook('anim', null);
    const aA = s.$('#aAll'); if (aA) aA.onclick = () => { p.blocks.forEach(x => { if (x.look) x.look.anim = null; }); setLook('anim', null); toast('Анимации сброшены у всех блоков'); };
    s.$$('#cHue button').forEach(x => x.onclick = () => { const cur = (tgt().look && tgt().look.bg) || lookOf(b, p).bg; setLook('bg', {hue: x.dataset.v, step: cur ? cur.step : '150'}); });
    s.$$('#cStep button').forEach(x => x.onclick = () => { const cur = (tgt().look && tgt().look.bg) || lookOf(b, p).bg; setLook('bg', {hue: cur ? cur.hue : 'gray', step: x.dataset.v}); });
    s.$$('#cRh button').forEach(x => x.onclick = () => setLook('rhythm', x.dataset.v));
    s.$$('#cQ button').forEach(x => x.onclick = () => setLook('bg', {light: {hue: 'gray', step: '50'}, accent: {hue: 'green', step: '150'}, dark: {hue: 'gray', step: '900'}}[x.dataset.q] || null));
    const cO = s.$('#cOff'); if (cO) cO.onclick = () => setLook('bg', null);
    const cA = s.$('#cAll'); if (cA) cA.onclick = () => { p.blocks.forEach(x => { if (x.look) x.look.bg = null; }); p.look = {...(p.look || {}), rhythm: 'none'}; setLook('bg', null); toast('Цвет и ритм сброшены у всех блоков'); };
  };
  draw(); };


/* ===== Текст: док по месту курсора; тип строки, кнопка, картинка, разделить. Разметка та же — G.lineKind ===== */
const TKINDS = () => { const b = A.line && A.line.isConnected && blockOf(A.line.closest('.ed')); return [['p', 'Текст', 'Аа'], ...(b && b.role === 'hero' ? [['h1', 'Заголовок H1', 'H1']] : []), ['h2', 'Заголовок H2', 'H2'], ['h3', 'Заголовок H3', 'H3'], ['btn', 'Кнопка: «Текст | ссылка»', '▸']]; };
const lineOn = () => !!(A.line && A.line.isConnected && document.activeElement && document.activeElement.closest && document.activeElement.closest('.ed'));
const NDOCK_PAGE = [['ai', 'ИИ', () => sd('Ai', I.ai)], ['add', 'Добавить блок', () => sd('Plus', I.plus)], ['sc', 'Сценарий', () => I.tune]];
const NDOCK_LINE = [['ai', 'ИИ', () => sd('Ai', I.ai)], ['type', 'Тип', () => sd('Text', I.note)], ['btn', 'Кнопка', () => sd('Link', I.out)], ['img', 'Картинка', () => sd('Picture', I.img)], ['split', 'Разделить', () => I.cut]];
const noteDock = () => { const dock = $app.querySelector('#eDockMain'); if (!dock || A.mode !== 'note') return; dock.innerHTML = ''; dock.dataset.ndk = ''; return; if (!dock.querySelector('.nvd')) dock.dataset.ndk = '';
  const on = false, items = NDOCK_PAGE, key = 'page';
  if (dock.dataset.ndk !== key) { dock.dataset.ndk = key;
    dock.innerHTML = `<nav class="nvd" aria-label="${on ? 'Строка' : 'Страница'}">${items.map(([k, n, ic]) => `<button data-nd="${k}" class="${k === 'ai' ? 'ai' : ''}" title="${n}">${ic()}<span>${n}</span></button>`).join('')}</nav>`;
    dock.querySelectorAll('[data-nd]').forEach(x => x.onmousedown = ev => ev.preventDefault());
    dock.onclick = ev => { const x = ev.target.closest('[data-nd]'); if (!x) return; ev.stopPropagation(); noteAct(x.dataset.nd); }; }
  const cur = on ? A.line.dataset.k : ''; dock.querySelectorAll('[data-nd]').forEach(x => x.classList.toggle('on', (x.dataset.nd === 'btn' && cur === 'btn') || (x.dataset.nd === 'img' && cur === 'img'))); };
const blockAt = () => A.line && A.line.isConnected ? blockOf(A.line.closest('.ed')) : null;
const noteAct = k => { const ln = A.line && A.line.isConnected ? A.line : null, ed = ln && ln.closest('.ed'), b = blockAt();
  if (k === 'ai') { const keep = A.sel; A.sel = b ? b.id : null; aiSheet(); A.sel = keep; return; }
  if (k === 'add') return addSheet(A.page.blocks.length);
  if (k === 'sc') return pageSettings();
  if (!ln) return;
  if (k === 'type') return typeMenu(ln);
  if (k === 'split') return splitBlock();
  if (k === 'img') { if (ln.dataset.k === 'img') setKind(ln, 'p'); else if (!ln.textContent.trim()) setKind(ln, 'img'); else { const nl = mkLine('img', ''); ln.after(nl); caretTo(nl, 0); A.line = nl; } sync(ed); noteDock(); return; }
  if (k === 'btn') return btnSheet(ln); };
/* тип строки — меню над доком; та же разметка, что и раньше */
const typeMenu = ln => { const ed = ln.closest('.ed'), cur = ln.dataset.k;
  const s = sheet(`<div class="sh-h"><h2>Тип строки</h2><button class="ib" data-close aria-label="Закрыть">${I.x}</button></div>
    <div class="sh-b"><div class="list">${TKINDS().map(([k, n, g]) => `<button class="row tk ${cur === k ? 'on' : ''}" data-tk="${k}"><i class="tk-g">${g}</i><b>${n}</b>${cur === k ? I.check : ''}</button>`).join('')}</div>
    <p class="hint">Быстрее с клавиатуры: «## » — H2, «### » — H3, «- » — пункт, «@ » — данные, «---» — разделить блок.</p></div>`);
  s.$$('[data-tk]').forEach(x => x.onclick = () => { setKind(ln, x.dataset.tk); sync(ed); s.close(true); caretTo(ln, ln.textContent.length); noteDock(); }); };
/* кнопка: текст строки + адрес; в разметке — «[кнопка] Текст | адрес» */
const btnSheet = ln => { const ed = ln.closest('.ed'), was = ln.dataset.k === 'btn', sp = G.splitBtn(lineMd(ln).trim());
  const s = sheet(`<div class="sh-h"><h2>Кнопка</h2><button class="ib" data-close aria-label="Закрыть">${I.x}</button></div>
    <div class="sh-b"><label class="lbl" for="bTx">Текст кнопки</label><input class="in" id="bTx" value="${e(sp.txt)}">
    <label class="lbl" for="bUrl">Ссылка</label><input class="in" id="bUrl" value="${e(sp.url)}" placeholder="https://" inputmode="url">
    <p class="hint">Ссылки в Гриди — это кнопки: на странице они встанут в кнопку шаблона.</p></div>
    <div class="sh-f">${was ? '<button class="pill ghost" id="bOff">Сделать текстом</button>' : ''}<button class="pill pri wide" id="bOk">Готово</button></div>`);
  s.$('#bOk').onclick = () => { const t = s.$('#bTx').value.trim(), u = s.$('#bUrl').value.trim(); if (!t) return toast('Напишите текст кнопки');
    setKind(ln, 'btn'); ln.textContent = u ? `${t} | ${u}` : t; sync(ed); s.close(true); noteDock(); };
  const off = s.$('#bOff'); if (off) off.onclick = () => { setKind(ln, 'p'); ln.textContent = sp.txt; sync(ed); s.close(true); noteDock(); }; };
/* добавить: роль блока или компонент — таблица, аккордеон. Разметка: таблица — строки «a | b», аккордеон — блок роли «Вопросы» */
const addSheet = at => { const p = A.page, roles = roleList().filter(r => r.id !== 'hero' || !p.blocks.some(b => b.role === 'hero')), faq = roles.find(r => r.id === 'faq');
  const s = sheet(`<div class="sh-h"><h2>Добавить блок</h2><button class="ib" data-close aria-label="Закрыть">${I.x}</button></div>
    <div class="sh-b"><p class="lbl">Компоненты</p><div class="list">
      <button class="row" data-ad="table"><b>Таблица</b><small>Строки и столбцы — на сайте компонент таблицы</small></button>
      ${faq ? '<button class="row" data-ad="faq"><b>Аккордеон</b><small>Вопросы и ответы, раскрываются по нажатию</small></button>' : ''}
      <button class="row" data-ad="img"><b>Картинка</b><small>Слот под картинку с подписью</small></button></div>
      <p class="lbl">По смыслу</p><div class="chips">${roles.map(r => `<button class="chip" data-ar="${e(r.id)}">${I.plus}${e(r.name.split(':')[0])}</button>`).join('')}</div></div>`);
  const put = (role, text) => { const nb = G.newBlock(role, text); p.blocks.splice(at, 0, nb); save(); s.close(true); A.jump = nb.id; editor();
    const ned = $app.querySelector(`.ed[data-id="${nb.id}"]`); if (ned) caretTo(ned.firstElementChild, 0); };
  s.$$('[data-ar]').forEach(x => x.onclick = () => put(x.dataset.ar, ''));
  s.$$('[data-ad]').forEach(x => x.onclick = () => { const k = x.dataset.ad;
    if (k === 'table') return put(defRole(), '[h2] Таблица\nСтолбец 1 | Столбец 2 | Столбец 3\nЗначение | Значение | Значение\nЗначение | Значение | Значение');
    if (k === 'faq') return put('faq', '[h2] Частые вопросы\n- Вопрос — ответ\n- Вопрос — ответ');
    if (k === 'img') return put(defRole(), '[картинка] Подпись к картинке'); }); };


/* ===== тулбар абзаца: всё, кроме ссылки, действует на абзац целиком. Разметка — та же ===== */
const paraAct = x => { const ln = A.line && A.line.isConnected ? A.line : null; if (!ln) return; const ed = ln.closest('.ed'), b = blockOf(ed), pop = fmtEl.querySelector('.pt-pop');
  if (x.dataset.pk) { const k = x.dataset.pk; pop.hidden = true;
    if (k === 'meta') { setKind(ln, 'meta'); sync(ed); return metaSheet(ln); }
    setKind(ln, k); sync(ed); caretTo(ln, ln.textContent.length); fmtSync(); return; }
  const a = x.dataset.pa;
  if (a === 'type') { if (!pop.hidden) { pop.hidden = true; return; } const cur = ln.dataset.k;
    pop.innerHTML = TKINDS().map(([k, n, g]) => `<button data-pk="${k}" class="${cur === k ? 'on' : ''}"><i>${g}</i>${n}</button>`).join(''); pop.hidden = false; return; }
  pop.hidden = true;
  if (a === 'ai') return noteAct('ai');
  if (a === 'li') { setKind(ln, ln.dataset.k === 'li' ? 'p' : 'li'); sync(ed); fmtSync(); return; }
  if (a === 'img') { const nl = mkLine('img', ''); ln.after(nl); sync(ed); caretTo(nl, 0); A.line = nl; fmtSync(); return; }
  if (a === 'table') { /* таблица — компонент на весь блок: отдельный блок сразу после текущего */
    const p0 = A.page, nb = G.newBlock(b.role === 'hero' ? defRole() : b.role, 'Столбец 1 | Столбец 2 | Столбец 3\nЗначение | Значение | Значение\nЗначение | Значение | Значение');
    p0.blocks.splice(p0.blocks.indexOf(b) + 1, 0, nb); save(); A.jump = nb.id; editor();
    const ned = $app.querySelector(`.ed[data-id="${nb.id}"]`), first = ned && ned.firstElementChild; if (first) { ned.focus(); const rg = document.createRange(), c0 = first.firstChild; if (c0 && c0.nodeType === 3) { rg.setStart(c0, 0); rg.setEnd(c0, c0.length); } else rg.selectNodeContents(first); const sl = getSelection(); sl.removeAllRanges(); sl.addRange(rg); }
    return toast('Таблица — отдельным блоком. Строка — ряд, « | » — граница столбцов'); }
  if (a === 'split') return splitBlock();
  if (a === 'add') return addSheet(A.page.blocks.indexOf(b) + 1);
  if (a === 'more') return blockMenu(b.id); };

/* метаданные «@»: чипы складываются в одну строку «@ 12 ноября · 15:00 · Онлайн» — разметка прежняя */
const META = [['date', 'Дата', 'date'], ['time', 'Время', 'time'], ['format', 'Формат', ['Онлайн', 'Офлайн', 'Гибрид']], ['place', 'Место', 'text'], ['dur', 'Длительность', 'text'], ['price', 'Цена', 'text'], ['age', 'Возраст', ['0+', '6+', '12+', '16+', '18+']], ['cat', 'Категория', 'text'], ['author', 'Автор', 'text']];
const MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const metaAuto = () => { const p = A.page, sc0 = sc(), txt = p.blocks.map(x => x.text).join(' '), words = txt.split(/\s+/).filter(Boolean).length, d = new Date();
  return [['kind', 'Тип страницы', sc0.name], ...(sc0.kind === 'article' ? [['read', 'Время чтения', Math.max(1, Math.round(words / 180)) + ' мин']] : []), ['pub', 'Дата публикации', `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`]]; };
const metaSheet = ln => { const ed = ln.closest('.ed'); let chips = ln.textContent.split(' · ').map(x => x.trim()).filter(Boolean);
  const s = sheet('', {cls: 'tall'});
  const put = () => { setKind(ln, 'meta'); ln.textContent = chips.join(' · '); if (!chips.length) ln.innerHTML = '<br>'; sync(ed); };
  const draw = (k) => { const f = META.find(m => m[0] === k);
    s.set(`<div class="sh-h"><div><h2>Данные</h2><p class="sub">Встанут в шапку блока одной строкой</p></div><button class="ib" data-close aria-label="Закрыть">${I.x}</button></div>
      <div class="sh-b"><div class="mchips">${chips.length ? chips.map((c, n) => `<span class="mchip">${e(c)}<button data-rm="${n}" aria-label="Убрать">${I.x}</button></span>`).join('') : '<span class="hint">Пока пусто</span>'}</div>
      ${f ? `<label class="lbl" for="mV">${f[1]}</label>${Array.isArray(f[2]) ? `<div class="opts">${f[2].map(o => `<button data-mo="${e(o)}">${e(o)}</button>`).join('')}</div>` : `<div class="mrow"><input class="in" id="mV" type="${f[2]}" ${f[2] === 'text' ? `placeholder="${f[1]}"` : ''}><button class="pill pri" id="mAdd">Добавить</button></div>`}<button class="pill ghost sm" id="mBack">← Другие</button>`
        : `<p class="lbl">Добавить</p><div class="opts">${META.map(([k2, n]) => `<button data-mk="${k2}">${n}</button>`).join('')}</div>
           <p class="lbl">Подставить автоматически</p><div class="opts">${metaAuto().map(([k2, n, v]) => `<button data-ma="${e(v)}" class="auto" title="${e(n)}">${e(n)}: ${e(v)}</button>`).join('')}</div>`}
      </div>`);
    s.$$('[data-rm]').forEach(x => x.onclick = () => { chips.splice(+x.dataset.rm, 1); put(); draw(k); });
    s.$$('[data-mk]').forEach(x => x.onclick = () => draw(x.dataset.mk));
    s.$$('[data-ma]').forEach(x => x.onclick = () => { if (!chips.includes(x.dataset.ma)) chips.push(x.dataset.ma); put(); draw(); });
    s.$$('[data-mo]').forEach(x => x.onclick = () => { chips.push(x.dataset.mo); put(); draw(); });
    const mb = s.$('#mBack'); if (mb) mb.onclick = () => draw();
    const ad = s.$('#mAdd'); if (ad) { const inp = s.$('#mV'); inp.focus();
      const go = () => { let v = inp.value.trim(); if (!v) return; if (f[2] === 'date') { const [y, m, d0] = v.split('-').map(Number); v = `${d0} ${MON[m - 1]}${y !== new Date().getFullYear() ? ' ' + y : ''}`; } chips.push(v); put(); draw(); };
      ad.onclick = go; inp.onkeydown = ev => { if (ev.key === 'Enter') go(); }; } };
  draw(); };


/* картинки и иконки шаблона — в тексте под блоком: видно, что шаблон их ждёт, загрузка — прямо отсюда */
const mediaStrip = (b, p) => { if (G.isEmpty(b)) return ''; const sl = G.imageSlots(b, p), ic = iconSlots(b); if (!sl.length && !ic.length) return '';
  return `<div class="nb-media" contenteditable="false">${sl.map(o => `<label class="nm ${o.data ? 'has' : ''}" title="${o.data ? 'Заменить' : 'Загрузить'} · ${e(o.ratio)}" style="aspect-ratio:${o.ratio.replace(':', '/')}"><input type="file" accept="image/*" hidden data-upb="${e(b.id)}" data-key="${e(o.key)}">${o.data ? `<img src="${o.data}" alt="${e(o.alt || '')}">` : `<span>${sd('Picture', I.img)}<small>${e(o.ratio)}</small></span>`}</label>`).join('')}
    ${ic.map(o => { const f = G.iconFor(b, o.key); return `<button class="nm ic" data-icb="${e(b.id)}" data-ick="${e(o.key)}" title="Сменить иконку">${f ? f.ic.svg : sd('StarCircle', I.icons)}</button>`; }).join('')}<span class="nm-cap">${sl.length ? 'картинки в шаблоне блока' : 'иконки в шаблоне блока'}</span></div>`; };
const bindMedia = root => {
  root.querySelectorAll('.nb-media [data-icb]').forEach(x => x.onclick = ev => { ev.preventDefault(); const bb = A.page.blocks.find(y => y.id === x.dataset.icb); pickIcon(bb, x.dataset.ick, () => notes()); });
  root.querySelectorAll('.nb-media [data-upb]').forEach(x => x.onchange = async () => { const f = x.files[0]; if (!f) return; if (f.size > 25e6) return toast('Картинка больше 25 МБ — выберите поменьше.');
    const bb = A.page.blocks.find(y => y.id === x.dataset.upb), o = G.imageSlots(bb, A.page).find(y => y.key === x.dataset.key); if (!o) return;
    try { const r = await webImage(f, o.ratio, o.size, o.kind); bb.images = bb.images || {}; bb.images[o.key] = {...(bb.images[o.key] || {}), data: r.data}; save(); notes(); toast(`Картинка ${r.w}×${r.h}${r.cropped ? ' — обрезана под ' + o.ratio : ''}`); }
    catch (err) { toast('Не удалось открыть картинку: ' + err.message); } }); };

/* замечание к блоку — коротко и с действием */
/* как в выгрузке: ошибки и правила Нави — красные, лимиты текста — оранжевые */
const noteLv = (b, p) => { const R = report(p).rows; return R.stop.some(x => x.b === b) || R.rule.some(x => x.b === b) ? 'stop' : 'warn'; };
const warnSheet = b => { const p = A.page, i = p.blocks.indexOf(b), note = blockNote(b, p), hero = b.role === 'hero' && i > 0;
  const acts = [...(hero ? [['first', 'Поставить первым', true]] : []), ...(!hero && G.adaptable(b, G.prompt('fit'), p) && /не влез|длинн|символ|знак|лимит/i.test(note) ? [['fit', 'Уложить в шаблон', true]] : []), ['role', 'Сменить роль'], ['tpl', 'Выбрать шаблон']];
  const s = sheet(`<div class="sh-h"><div><h2>${hero ? 'Первый экран не первым' : 'Замечание'}</h2><p class="sub">${i + 1}. ${e(roleName(b))}</p></div><button class="ib" data-close aria-label="Закрыть">${I.x}</button></div>
    <div class="sh-b"><p class="warn-t">${hero ? 'Первый экран с H1 должен стоять в начале страницы. Поставьте его первым или смените роль блока.' : e(note)}</p>
    <div class="es-a">${acts.map(([k, n, pri]) => `<button class="pill sm ${pri ? 'pri' : ''}" data-w="${k}">${n}</button>`).join('')}</div></div>`);
  s.$$('[data-w]').forEach(x => x.onclick = () => { const k = x.dataset.w; s.close(true);
    if (k === 'first') { p.blocks.splice(i, 1); p.blocks.unshift(b); save(); A.sel = b.id; A.jump = b.id; editor(); return toast('Первый экран — в начале страницы'); }
    if (k === 'fit') return runPrompt(b, 'fit');
    if (k === 'role') return roleSheet(b);
    if (k === 'tpl') return catalog(); }); };

/* бар на блоке (Шаблоны): ↑ ↓ ＋ ⋯; тип и замечание — в плашке блока слева */
const blkBar = () => { const p = A.page, b = p.blocks.find(x => x.id === A.sel); island(); $app.querySelectorAll('.nvb').forEach(x => x.remove()); if (!b) return;
  const el = $app.querySelector(`.cb[data-id="${b.id}"]`); if (!el) return; const i = p.blocks.indexOf(b);
  const bar = document.createElement('div'); bar.className = 'nvb'; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', `Блок ${i + 1}`);
  bar.innerHTML = [['up', sd('ArrowUp', I.up), 'Выше', !i], ['down', sd('ArrowDown', I.down), 'Ниже', i >= p.blocks.length - 1], ['add', sd('Plus', I.plus), 'Добавить ниже'], ['del', sd('Trash', I.trash), 'Удалить блок'], ['more', sd('DotsHorizontal', I.dots), 'Ещё']]
    .map(([k, ic, n, dis]) => `<button data-a="${k}" aria-label="${n}" title="${n}" ${dis ? 'disabled' : ''}>${ic}</button>`).join('');
  el.appendChild(bar);
  const tag = el.querySelector('.bn'); if (tag) { const cs = getComputedStyle(tag); bar.style.top = cs.top; bar.style.transform = cs.transform === 'none' ? '' : cs.transform; }
  if (tag) { tag.classList.add('nv-tag'); tag.title = 'Сменить роль'; const nt = tag.querySelector('.bn-n');
    tag.querySelectorAll('.nv-warn').forEach(x => x.remove());
    if (nt) tag.insertAdjacentHTML('beforeend', `<i class="nv-warn ${noteLv(b, p) === 'stop' ? 'stop' : ''}" title="${e(nt.textContent)}" role="button" aria-label="Замечание к блоку">!</i>`);
    tag.onclick = ev => { ev.stopPropagation(); if (ev.target.closest('.nv-warn')) return warnSheet(b); roleSheet(b); }; }
  bar.onclick = ev => { const a = ev.target.closest('[data-a]'); if (!a) return; ev.stopPropagation(); const k = a.dataset.a;
    if (k === 'more') return blockMenu(b.id);
    if (k === 'del') return delBlock(b);
    if (k === 'add') { const nb = G.newBlock(defRole(), ''); p.blocks.splice(i + 1, 0, nb); save(); return toText(nb); }
    const M = document.getElementById('eMain'), y0 = el.getBoundingClientRect().top, j = i + (k === 'up' ? -1 : 1);
    p.blocks.splice(i, 1); p.blocks.splice(j, 0, b); save(); canvas();
    const el1 = $app.querySelector(`.cb[data-id="${b.id}"]`); if (M && el1) M.scrollTop += el1.getBoundingClientRect().top - y0;
    A.sel = b.id; document.body.classList.add('picking'); $app.querySelectorAll('.cb').forEach(x => x.classList.toggle('sel', x.dataset.id === b.id)); blkBar(); }; };
/* ИИ: список улучшений блока — системные и свои промты; у каждого — что он сделает */
/* ИИ — одно окно из переключателя. Мало действий: пересобрать страницу, свой запрос, уложить в шаблоны, свои промты.
   Если блок выделен — сверху выбор: вся страница или этот блок. Данные для запроса спрашиваются при запуске */
const aiSheet = () => {
  const p = A.page, selB = (A.sel && p.blocks.find(x => x.id === A.sel)) || null; let b = selB;
  const own = G.lib.all('prompts').filter(y => y.stage === 'adapt' && !y.system).map(y => [y.id, y.name, y.description || '']);
  const list = () => b ? [['rewrite', 'Свой запрос', 'Напишите, что сделать с текстом блока: короче, проще, другой тон…'],
      ...(!G.isEmpty(b) && G.adaptable(b, G.prompt('fit'), p) ? [['fit', 'Уложить в шаблон', 'Сократит и разложит текст по полям шаблона']] : []),
      ['write', 'Придумать текст', G.isEmpty(b) ? 'Напишет текст блока по смыслу остальной страницы' : 'Напишет текст блока заново по смыслу страницы'], ...own]
    : [['rebuild', 'Пересобрать страницу', 'Модель заново разделит весь текст на блоки, подберёт шаблоны и уложит текст — порядок и шаблоны могут поменяться', 'hot'],
      ['rewrite', 'Свой запрос', 'Напишите, что сделать с текстом страницы: короче, проще, другой тон…'],
      ['fit', 'Уложить в шаблоны', 'Сократит и разложит текст блоков, которые не влезают'], ...own];
  const s = sheet('', {cls: 'tall'});
  const draw = () => { s.set(`<div class="sh-h"><div><h2>ИИ</h2><p class="sub">${b ? `${p.blocks.indexOf(b) + 1}. ${e(roleName(b))}` : 'Вся страница'}</p></div><button class="ib" data-close aria-label="Закрыть">${I.x}</button></div>
    <div class="sh-b">${selB ? `<div class="seg wide" id="aiSc"><button data-v="page" class="${b ? '' : 'on'}">Вся страница</button><button data-v="block" class="${b ? 'on' : ''}">${p.blocks.indexOf(selB) + 1}. ${e(roleName(selB))}</button></div>` : ''}
      <div class="list">${list().map(([id, n, d, cls]) => `<button class="row ${cls || ''}" data-p="${e(id)}"><b>${e(n)}</b>${d ? `<small>${e(d)}</small>` : ''}</button>`).join('')}</div>
      <p class="hint">Свои промты — в библиотеке, раздел «Промты».</p></div>`);
    s.$$('#aiSc button').forEach(x => x.onclick = () => { b = x.dataset.v === 'block' ? selB : null; draw(); });
    s.$$('[data-p]').forEach(x => x.onclick = () => { const id = x.dataset.p; s.close(true);
      aiRun(b, id).catch(err => { console.error(err); if (err.message !== 'cancel') toast('Не получилось: ' + err.message); }); }); };
  draw(); };
/* запуск одного действия ИИ: свой запрос и промты по разметке — для любого блока; поля шаблона — только fit и write */
const aiRun = async (b, id) => { const p = A.page, P = G.prompt(id);
  if (id === 'rebuild') return build(p.blocks.map(x => x.text).filter(t => t.trim()).join('\n'));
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
const roleList = () => G.allRoles ? G.allRoles(sc()) : (sc().roles || []);
const setRole = (b, r) => { if (b.role === r) return false; b.role = r; b.tpl = null; b.tplLock = false; b.values = null; repick(b); save(); return true; };
/* роль — что это за часть страницы. Сначала роли сценария, остальные общие — свёрнуты в «Другие» */
const roleSheet = b => { const p = A.page, roles = roleList(), own = (sc().roles || []).length;
  const row = r => `<button class="row rr ${r.id === b.role ? 'on' : ''}" data-r="${e(r.id)}"><span><b>${e(r.name.split(':')[0])}</b>${r.meaning ? `<small>${e(r.meaning)}</small>` : ''}</span>${r.id === b.role ? I.check : ''}</button>`;
  const more = roles.slice(own), moreOn = more.some(r => r.id === b.role);
  const s = sheet(`<div class="sh-h"><div><h2>Роль блока</h2><p class="sub">Что это за часть страницы. От роли зависят шаблоны и проверка «чего не хватает»</p></div><button class="ib round ok" data-close aria-label="Готово">${I.check}</button></div>
    <div class="sh-b"><p class="lbl">Обычно на странице «${e(sc().name)}»</p><div class="list">${roles.slice(0, own).map(row).join('')}</div>
    ${more.length ? `<details class="more-roles" ${moreOn ? 'open' : ''}><summary class="lbl">Другие · ${more.length}</summary><div class="list">${more.map(row).join('')}</div></details>` : ''}</div>`, {cls: 'tall'});
  s.$$('[data-r]').forEach(x => x.onclick = () => { setRole(b, x.dataset.r); s.close(); A.mode === 'note' ? notes() : canvas(); select(b.id); }); };
/* каталог шаблонов: категории по типу, сначала подходящие, у каждого — почему не подходит */
const catalog = () => {
  const p = A.page, b = p.blocks.find(x => x.id === A.sel); if (!b) return;
  const i = p.blocks.indexOf(b); let ranked = [], types = [];
  const rerank = () => { ranked = G.rank(b, p); const lv = ranked.filter(r => G.isLive(r.t)); if (lv.length) ranked = lv; types = []; ranked.forEach(r => { const t = tplLabel(r.t).type; if (!types.includes(t)) types.push(t); }); };
  rerank();
  /* подходящих нет — открыть категорию текущего шаблона, а не пустой экран */
  const tab0 = () => ranked.some(r => (r.tier || 0) <= 1) || !b.tpl || !G.tpl(b.tpl) ? 'fit' : tplLabel(G.tpl(b.tpl)).type;
  let tab = tab0();
  /* карточка: превью, название и одна метка; параметры шаблона и что поменять — во всплывающей подсказке */
  const card = r => { const l = tplLabel(r.t), w = why(r), tier = r.tier || 0, bad = tier >= 2, live = G.isLive(r.t);
    const tag = G.TIERS[tier], tip = [l.name, l.sub, tier ? G.TIERS[tier] + (w ? ': ' + w : '') : ''].filter(Boolean).join(' · ');
    return `<button class="tc ${r.t.id === b.tpl ? 'on' : ''} ${bad ? 'dim' : ''}" data-t="${e(r.t.id)}" title="${e(tip)}"><div class="tc-pv">${blockHTML(b, p, r.t, true)}${r.t.id === b.tpl ? `<i class="tc-ok">${I.check}</i>` : ''}</div>
      <span class="tc-n">${e(l.name)}</span><span class="tc-v ${bad ? 'bad' : ''} ${!tier ? 'ok' : ''}">${e(tag)}</span></button>`; };
  const list = () => tab === 'fit' ? ranked.filter(r => (r.tier || 0) <= 1) : ranked.filter(r => tplLabel(r.t).type === tab);
  const draw = () => { const L = list();
    cat.set(`<div class="sh-h"><div><h2>Шаблон · ${i + 1}. ${e(roleName(b))}</h2><p class="sub">${ranked.length} шаблонов${b.tplLock ? ' · выбран вручную' : ''}</p></div>${b.tplLock ? '<button class="pill sm" id="catReset">Сбросить выбор</button>' : ''}<button class="ib round ok" data-close aria-label="Готово">${I.check}</button></div>
      <div class="cat-tabs">${[['fit', 'Подходящие', ranked.filter(r => (r.tier || 0) <= 1).length], ...types.map(t => [t, t, ranked.filter(r => tplLabel(r.t).type === t).length])].map(([k, n, c]) => `<button class="chip ${k === tab ? 'on' : ''}" data-tab="${e(k)}">${e(n)} <i>${c}</i></button>`).join('')}</div>
      <div class="sh-b">${L.length ? `<div class="tgrid">${L.map(card).join('')}</div>` : !ranked.length ? empty('Шаблонов для этой роли нет', 'Попробуйте другую роль блока или добавьте шаблон в библиотеке.', [['role', 'Сменить роль', true]]) : empty('Подходящих шаблонов нет', 'Поменяйте текст блока или попробуйте другую роль. В категориях выше — все шаблоны и что в них придётся поменять.', [['text', 'Изменить текст', true], ['role', 'Сменить роль']])}</div>`);
    const cr = cat.$('#catReset'); if (cr) cr.onclick = () => { b.tplLock = false; repick(b); save(); canvas(); select(b.id); draw(); toast('Шаблон подобран автоматически'); };
    requestAnimationFrame(() => { if (!cat) return; cat.$$('.tc-pv').forEach(x => x.style.setProperty('--k', x.clientWidth / 560)); }); };
  if (cat) cat.close(true);
  cat = sheet('', {cls: 'full cat', onClose: () => { cat = null; }});
  draw();
  cat.root.addEventListener('click', ev => {
    const tb = ev.target.closest('[data-tab]'), tp = ev.target.closest('[data-t]'), es = ev.target.closest('[data-es]');
    if (es) { const k = es.dataset.es; cat.close(); if (k === 'text') toText(b); if (k === 'role') roleSheet(b); return; }
    if (tb) { tab = tb.dataset.tab; draw(); cat.$('.sh-b').scrollTop = 0; }
    if (tp) { b.tpl = tp.dataset.t; b.tplLock = true; b.values = null; save(); redrawBlock(b); if (!cat.$('#catReset')) { const ok = cat.$('.sh-h [data-close]'); if (ok) { ok.insertAdjacentHTML('beforebegin', '<button class="pill sm" id="catReset">Сбросить выбор</button>'); cat.$('#catReset').onclick = () => { b.tplLock = false; repick(b); save(); redrawBlock(b); cat.$('#catReset').remove(); cat.$$('.tc').forEach(x => x.classList.toggle('on', x.dataset.t === b.tpl)); toast('Шаблон подобран автоматически'); }; } }
      cat.$$('.tc').forEach(x => { x.classList.toggle('on', x === tp); const o = x.querySelector('.tc-ok'); if (o) o.remove(); });
      tp.querySelector('.tc-pv').insertAdjacentHTML('beforeend', `<i class="tc-ok">${I.check}</i>`); }
  });
};
const blockSheet = selBar;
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
  const s = sheet(`<div class="sh-h"><h2>Иконка</h2><button class="ib" data-close aria-label="Закрыть">${I.x}</button></div>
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
  if (!slots.length) { const s0 = sheet(`<div class="sh-h"><h2>Картинки</h2><button class="ib round" data-close aria-label="Закрыть">${I.x}</button></div><div class="sh-b">${empty('В этом шаблоне нет картинок', 'Выберите шаблон с картинкой — она появится здесь.', [['tpl', 'Шаблоны', true]])}</div>`); s0.$('[data-es]').onclick = () => { s0.close(true); catalog(); }; return; }
  const s = sheet(`<div class="sh-h"><h2>Картинки</h2><button class="ib round" data-close aria-label="Закрыть">${I.x}</button></div>
    <div class="sh-b"><div class="imgs">${slots.map(o => `<div class="im"><div class="im-pv" style="aspect-ratio:${o.ratio.replace(':', '/')}">${o.data ? `<img src="${o.data}" alt="">` : `<span class="mono">${e(o.ratio)}${o.size ? ' · ' + e(o.size) : ''}</span>`}</div>
      <div class="im-b"><b>${o.n ? 'Элемент ' + o.n : 'Основная'}</b><small>${e(o.alt || '')}</small>
      <div class="chips"><label class="chip">Загрузить<input type="file" accept="image/*" data-up="${e(o.key)}" hidden></label>${kApi && ka(o) && ka(o).api ? `<button class="chip pri" data-gen="${e(o.key)}">${I.ai} Сгенерировать</button>` : ''}<button class="chip" data-krea="${e(o.key)}">Текст для Krea</button>${ka(o) && ka(o).url ? `<a class="chip" href="${e(ka(o).url)}" target="_blank" rel="noopener">Krea</a>` : ''}${o.data ? `<button class="chip" data-rm="${e(o.key)}">Убрать</button>` : ''}${o.kind === 'img' ? `<button class="chip" data-next="${e(o.key)}">Другая картинка</button>` : ''}</div>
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
const textSheet = b => {
  const s = sheet(`<div class="sh-h ts-h"><div class="ts-field"><h2>${e(roleName(b))}</h2></div><button class="ib round ok" data-close aria-label="Готово">${I.check}</button></div>
    <div class="sh-b"><div class="ed solo" contenteditable="true" spellcheck="true" data-id="${e(b.id)}">${(lines(b.text).length ? lines(b.text) : [{k: 'p', t: ''}]).map(l => lineHTML(l.k, l.t)).join('')}</div></div>`,
    {onClose: () => { if (!b.text.trim()) A.page.blocks = A.page.blocks.filter(x => x.id !== b.id); else repick(b); save(); if (fmtEl) fmtEl.hidden = true; document.body.classList.remove('typing'); canvas(); if (b.text.trim()) select(b.id); else unselect(); }, cls: 'full text'});
  const ed = s.$('.ed'); bindEd(ed); fmtBar(s.$('.ts-field'));
  setTimeout(() => caretTo(ed.lastElementChild, ed.lastElementChild.textContent.length), 120);
};

/* 3. «Поделиться»: шкала готовности, на чём гость застрянет и в чём сомневается, три способа передать. Технических ошибок автор не видит: шаблоны и лимиты — забота сборки */
const exportView = () => {
  const p = A.page; G.autoPick(p);
  const el = document.createElement('div'); el.className = 'pv ex';
  const draw = () => { const r = ready(p.intake && p.intake.D, p), stuck = r && r.blk.length;
    const nb = b => b ? `блок ${p.blocks.indexOf(b) + 1}` : '';
    el.innerHTML = `<header class="hd"><button class="ib round" id="xX" aria-label="Закрыть">${I.x}</button><div class="ttl"><b>Поделиться</b><small>${e(p.name)}</small></div></header>
      <main class="ex-b">
        ${r ? `<div class="xs sc-${r.lv}"><b>${RLV[r.lv]}</b>${scoreBar(r)}<small>${r.lv === 'stuck' ? 'Пока это не закрыто, архив для вёрстки не соберётся' : e(r.tip)}</small></div>
          ${r.blk.length ? `<p class="lbl err">Гость застрянет · ${r.blk.length}</p><div class="xrs red">${r.blk.map(x => `<div class="xr go" ${x.block ? `data-go="${e(x.block.id)}"` : ''} role="button" tabindex="0"><div class="xr-t">${e(x.text)}${x.block ? `<small>${nb(x.block)}</small>` : ''}</div></div>`).join('')}</div>` : ''}
          ${r.miss.length ? `<p class="lbl warn">Гость сомневается · ${r.miss.length}</p><div class="xrs orange">${r.miss.map(x => `<div class="xr go" data-ans role="button" tabindex="0"><div class="xr-t">${e(x.text)}<small>ответьте на «${e(x.q)}»</small></div></div>`).join('')}</div>` : ''}
          ${r.blk.length || r.miss.length ? '<div class="fixall" style="margin:8px 0 4px"><button class="pill pri" id="xAns">Править ответы</button></div>' : ''}` : ''}
        <p class="lbl">Передать</p>
        <div class="list"><button class="row" id="xLink"><b>Ссылка на превью</b><small>Откроется страница как у гостя и кнопка «Открыть в Гриди» — коллега получит свою копию</small></button>
          <button class="row" id="xPdf"><b>PDF на согласование</b><small>Схема страницы в новой вкладке — сохраните её в PDF через печать</small></button>
          <button class="row${stuck ? ' off' : ''}" id="xZip" ${stuck ? 'aria-disabled="true"' : ''}><b>Архив для вёрстки</b><small>${stuck ? 'Соберётся, когда гостю хватит данных' : 'Текст по полям, схема, картинки, ТЗ на картинки'}</small></button></div>
      </main>`;
    el.querySelector('#xX').onclick = close;
    el.querySelectorAll('[data-go]').forEach(x => { x.onclick = () => goTo(x.dataset.go); x.onkeydown = ev => { if (ev.key === 'Enter') goTo(x.dataset.go); }; });
    const ans = () => { shut(); save(); pkReopen(p); };
    el.querySelectorAll('[data-ans]').forEach(x => x.onclick = ans); const xa = el.querySelector('#xAns'); if (xa) xa.onclick = ans;
    el.querySelector('#xLink').onclick = async () => { try { const u = await G.pageLink(p);
        if (u.length <= G.LINK_MAX) { await G.copy(u); toast('Ссылка на превью скопирована'); }
        else toast(`Страница длинная: ссылка ${(u.length / 1000).toFixed(1)} тыс. знаков, в сообщение влезает до 4. Передайте архив`); } catch (err) { toast(err.message); } };
    el.querySelector('#xPdf').onclick = () => { G.openWire(p, true); };
    el.querySelector('#xZip').onclick = async () => { if (stuck) return toast('Архив соберётся, когда гостю хватит данных: ' + r.blk[0].text.toLowerCase()); try { await G.doExport(p); } catch (err) { toast(err.message); } };
  };
  const shut = () => { el.remove(); document.body.classList.remove('noscroll'); };
  const close = () => { shut(); editor(); };
  const goTo = id => { if (!p.blocks.some(b => b.id === id)) return; shut(); A.mode = 'page'; A.sel = id; A.jump = id; A.jumpTop = true; editor(); };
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
G.m = {A, shareText, fromShare, build, lines, parseLine, imageSheet, exportView};
})();
