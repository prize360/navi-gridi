/* Гриди — подбор шаблонов, заполнение полей, проверки */
'use strict';
(() => {
const G = window.Gridi;

const TEXT_ROLES = ['lead', 'text', 'body', 'table'];
const META_ROLES = ['badge', 'meta', 'qname', 'qcap'];
const GALLERY = ['gallery', 'gal', 'mosaic', 'carousel', 'figure', 'ctgal'];
const FORMS = ['naviform', 'naviprog', 'navifcta'];
/* ряды: в сетке больше 4 пунктов — несколько шаблонов подряд, меньший ряд первым (5=2+3, 7=3+4, 8=4+4) */
G.GRID_LAYOUTS = ['grid', 'gridct', 'people', 'stats', 'cols'];
/* группа: больше 4 пунктов в шаблоне-сетке — ряды подряд, но это ОДИН блок.
   Поля, лимиты и адаптация считаются по всем пунктам: шаблон «растягивается» до числа пунктов, лимиты — на каждый пункт. */
/* склейка: пунктов больше, чем в самом большом варианте макета, — несколько вариантов подряд (5 = 2 + 3, 8 = 4 + 4).
   Для автора это один раздел и один макет; в админку уходит несколько шаблонов одного семейства.
   Сетка — до 4 в ряд (логотипы — сколько есть в макете); списки, шаги и программа — сколько в самом длинном варианте */
G.ROW_LAYOUTS = [...G.GRID_LAYOUTS, 'program', 'timeline', 'olist'];
G.rowMax = t => { if (!t || !t.items) return 0; const big = () => Math.max(...G.family(t).map(x => (x.items && x.items.n) || 0), t.items.n || 0);
  return ['program', 'timeline', 'olist'].includes(t.layout) || (t.media && t.media.kind === 'logo') ? big() : 4; };
G.rowsFor = (b, t = G.tpl(b.tpl)) => { if (!t || !t.items || t.items.any || !G.ROW_LAYOUTS.includes(t.layout)) return null; const n = G.src(b).items.length, m = G.rowMax(t); return n > m ? G.rowsOf(n, m) : null; };
G.tplFor = (b, t = G.tpl(b.tpl)) => { const plan = G.rowsFor(b, t); return plan ? {...t, items: {...t.items, n: plan.reduce((a, x) => a + x, 0)}, _rows: plan} : t; };
G.rowsOf = (n, m = 4) => { if (n <= m) return [n]; const r = Math.ceil(n / m), base = Math.floor(n / r), extra = n % r; return Array.from({length: r}, (_, i) => base + (i >= r - extra ? 1 : 0)); };
/* шаблон ряда: вариант того же макета на k пунктов; нет такого — тот же шаблон, растянутый до k */
G.rowTpl = (t, k) => { const same = x => x.ctor && t.ctor && Object.keys({...x.ctor.p, ...t.ctor.p}).every(q => q === 'n' || String(x.ctor.p[q]) === String(t.ctor.p[q]));
  const x = G.family(t).find(y => y.items && y.items.n === k && same(y)) || G.family(t).find(y => y.items && y.items.n === k); return x || {...t, items: {...t.items, n: k}, cols: Math.min(k, 4), _virtual: true}; };

/* ---------- что в шаблоне ---------- */
G.tplInfo = t => {
  if (!t) return null;
  if (t._info) return t._info;
  const f = t.fields || [], r = (t.items && t.items.fields) || [];
  const info = {
    h1: f.some(x => x.k === 'h1' || /^H1$/i.test(x.label)),
    h2: f.some(x => x.role === 'title' && (x.k === 'h2' || /^H2$/i.test(x.label))),
    title: f.find(x => x.role === 'title') || null,
    text: f.filter(x => TEXT_ROLES.includes(x.role)),
    meta: f.filter(x => META_ROLES.includes(x.role)),
    cap: f.find(x => x.role === 'cap') || null,
    btn: f.filter(x => x.role === 'btn').length,
    n: t.items ? t.items.n : 0, any: !!(t.items && t.items.any),
    iTitle: r.find(x => x.role === 'title' || x.role === 'num2') || null,
    iText: r.find(x => ['text', 'itemFull', 'body'].includes(x.role)) || null,
    iMeta: r.find(x => x.role === 'meta') || null,
    iBtn: r.some(x => x.role === 'btn'),
    iCap: r.find(x => x.role === 'itemFull' && /подпис/i.test(x.label)) || null,
    media: t.media || null,
    gallery: GALLERY.includes(t.layout),
    form: FORMS.includes(t.layout),
  };
  Object.defineProperty(t, '_info', {value: info, enumerable: false, configurable: true});
  return info;
};

/* ---------- что в блоке ---------- */
G.blockInfo = b => {
  const s = G.src(b), it = s.items;
  return {
    title: !!s.title, level: s.level, meta: s.meta.length > 0, lead: G.len(s.lead), n: it.length,
    iTitle: it.some(i => i.title), iText: it.some(i => i.text), iMeta: it.some(i => i.meta),
    iBtn: it.filter(i => i.cta).length, btn: s.cta.length, img: s.images.length,
    iLen: it.length ? Math.round(it.reduce((a, i) => a + G.len(i.text || i.title), 0) / it.length) : 0,
    table: s.table, faq: it.length >= 2 && it.filter(i => /\?\s*$/.test(i.title)).length >= it.length / 2,
  };
};
G.blockSummary = b => {
  const i = G.blockInfo(b), o = [];
  if (i.title) o.push('заголовок');
  if (i.n) o.push(G.num(i.n, 'пункт', 'пункта', 'пунктов'));
  if (i.btn + i.iBtn) o.push(G.num(i.btn + i.iBtn, 'кнопка', 'кнопки', 'кнопок'));
  if (i.img) o.push(G.num(i.img, 'картинка', 'картинки', 'картинок'));
  if (i.meta) o.push('метаданные');
  const chars = G.len(G.src(b).lead) + G.src(b).items.reduce((a, x) => a + G.len(x.title) + G.len(x.text), 0);
  if (chars) o.push(chars + ' зн.');
  return o.join(', ');
};

/* ---------- шаблон по ссылке сценария: id, название (старые сценарии) или {type, …параметры конструктора} ---------- */
G.refTpls = ref => { const out = [];
  for (const r of (Array.isArray(ref) ? ref : ref ? [ref] : [])) {
    if (r && typeof r === 'object') { G.tpls().forEach(t => { if (t.type === r.type && Object.entries(r).every(([k, v]) => k === 'type' || (t.ctor && t.ctor.p && String(t.ctor.p[k]) === String(v)))) out.push(t); }); }
    else { const t = G.tpl(r) || G.tplByName(r); if (t) out.push(t); }
  }
  return [...new Set(out)]; };
G.cut = (x, n) => { x = String(x || '').replace(/\s+/g, ' ').trim(); return x.length > n ? x.slice(0, n - 1) + '…' : x; };
/* Р7: куски текста блока, которых нет ни в одном поле шаблона */
G.leftovers = (b, t, v) => {
  if (!t || t.verbatim || t.component) return [];
  const s = G.src(b), all = [v.head || '', ...Object.values(v.top || {}), ...(v.items || []).flatMap(o => Object.values(o))].join('\n');
  const has = x => !x || all.includes(String(x).trim());
  const out = [];
  if (s.title && !has(s.title)) out.push(s.title);
  s.meta.forEach(m => { if (!has(m) && !m.split(/\s*[,—–]\s*/).every(has)) out.push(m); });
  /* абзац мог разойтись по двум полям: «Имя, должность» — в имя и должность цитаты */
  s.paras.forEach(p => { if (!has(p) && !p.split(/\s*[,—–]\s*/).every(has)) out.push(p); });
  /* пункт мог разойтись по слотам через « — »: должность и тема, тема и описание шага */
  s.items.forEach(i => [i.title, i.text, i.meta, i.cta].forEach(x => { if (x && !has(x) && !String(x).split(/\n|\s+—\s+/).every(has) && !String(x).split(/\n|\s+—\s+|,\s+/).every(has)) out.push(x); }));
  s.cta.forEach(c => { if (!has(c)) out.push(c); });
  return out;
};

/* ---------- кого вообще можно ставить в блок ---------- */
/* первый экран — по роли, а не по месту: блок не по порядку остаётся собой, Гриди предложит переставить */
const isHeroRole = b => b.role === 'hero';
const isCtaRole = r => r === 'cta' || r === 'subscribe';
/* стартовый набор (настройки библиотеки): подбор и каталог берут только его; нет подходящего в наборе — вся библиотека */
/* в библиотеке только стандартный набор — отдельный стартовый список не нужен */
G.starterSet = () => null;
/* спикеры — люди с фото, не логотипы: логотипы — для партнёров */
/* вид шаблона — как блок выглядит на странице: по нему чередуются соседние блоки и группируются плитки «Макета» */
const VIEW = {grid: 'cards', people: 'cards', stats: 'numbers', olist: 'list', program: 'list', timeline: 'list', split: 'chess', listsplit: 'chess',
  stack: 'text', center: 'text', promo: 'text', bannerct: 'text', body: 'text', callout: 'accent', ctatext: 'accent', quote: 'accent', pull: 'accent',
  gal: 'gallery', figure: 'gallery', wide: 'media', faq: 'faq', table: 'table', naviform: 'form', bg: 'banner'};
G.VIEWS = {cards: 'Карточки', list: 'Список', chess: 'Шахматка', numbers: 'Цифры', text: 'Текст', accent: 'Врезка', gallery: 'Галерея', media: 'Видео', faq: 'Вопросы', table: 'Таблица', form: 'Форма', banner: 'Баннер', other: 'Другое'};
G.viewOf = t => (t && VIEW[t.layout]) || 'other';
/* пункты — люди: «Имя Фамилия — должность» у всех пунктов */
const isPeople = G.isPeople = b => { const it = G.src(b).items; return it.length >= 1 && it.every(i => /^[А-ЯЁA-Z][а-яёa-z]+(?:-[А-ЯЁA-Z][а-яёa-z]+)? [А-ЯЁA-Z][а-яёa-z]+/.test(i.title || i.text || '')) && it.every(i => String(i.title || '').split(' ').length <= 4); };
G.pool = (b, page) => { let r = G.pool0(b, page);
  /* спикеры и любые пункты-люди — шаблоны людей с фото; логотипы — только для партнёров */
  if (b.role === 'speakers' || (b.role !== 'partners' && isPeople(b))) { const pp = r.filter(t => t.layout === 'people' || t.layout === 'olist' || (b.role !== 'speakers' && G.typeOf(t) === 'Цитата' && t.items)); if (pp.some(t => t.layout === 'people')) r = pp; else { const nl = r.filter(t => !(t.media && t.media.kind === 'logo')); if (nl.length) r = nl; } }
  /* видео — только там, где есть что смотреть: блок действия «Смотреть…» или ссылка на видео в тексте */
  if (!['cta', 'video'].includes(b.role) && !/https?:\/\/\S*(youtu|vk\.com\/video|rutube|vimeo|\.mp4|live)/i.test(b.text || '')) { const nv = r.filter(t => G.typeOf(t) !== 'Видео'); if (nv.length) r = nv; }
  const S = G.starterSet(); if (!S) return r; const f = r.filter(t => S.has(t.id)); return f.length ? f : r; };
G.pool0 = (b, page) => {
  const sc = G.scenario(page.scenario), role = G.roleOf(sc, b.role), all = G.tpls();
  const allowed = G.refTpls(role.templates || role.tpl);
  /* регистрация: кнопка ведёт на внешний сайт — шаблоны с кнопкой; ссылки нет — форма на странице */
  /* форма — только если гость оставляет данные: «Добавить в календарь», «Смотреть запись» без ссылки — тоже кнопка */
  /* запись или трансляция со ссылкой — целевое действие и есть плеер: гость пришёл смотреть */
  if (allowed.length && isCtaRole(b.role)) { const vids = allowed.filter(t => G.typeOf(t) === 'Видео'); if (vids.length && /\[кнопка\]\s*смотреть[^|\n]*\|\s*https?:/i.test(b.text || '')) return vids; }
  const allowedNV = allowed.filter(t => G.typeOf(t) !== 'Видео');
  if (allowed.length && isCtaRole(b.role)) { const allowed = allowedNV; const ext = G.src(b).urls.some(u => /^https?:/i.test(u)) || /\[кнопка\]\s*(добавить в календарь|смотреть)/i.test(b.text || ''), form = allowed.filter(t => t.layout === 'naviform'), rest = allowed.filter(t => t.layout !== 'naviform');
    return ext ? (rest.length ? rest : allowed) : (form.length ? form : allowed); }
  if (allowed.length) return allowed;
  const hero = isHeroRole(b), bi = G.blockInfo(b), prefer = G.refTpls(role.prefer);
  return all.filter(t => {
    const ti = G.tplInfo(t);
    if (t.heading) return false;
    if (t.type === 'Регистрация' && !isCtaRole(b.role)) return false; /* семейство вопроса «Как записаться» — только для регистрации */
    if (t.scope === 'article' && sc.kind !== 'article') return false;
    if (t.component && t.roles) return t.roles.includes(b.role) && (!t.scenarios || t.scenarios.includes(sc.id));
    if (t.component) return prefer.includes(t) || (t.id === 'table' && bi.table) || (t.id === 'accordion' && bi.faq);
    if (hero) return ti.h1;
    return !ti.h1 && !ti.h2; /* H2 раздела — всегда отдельный блок гриды */
  });
};

/* ---------- балл 0–100 ---------- */
/* ---------- балл: 100 минус штрафы ----------
   Грида статична: пустое поле шаблона — плохо, текст без поля — нельзя,
   длиннее лимита — обрежется. Медиа не учитывается. */
/* пункт — один формат для карточек, шагов, списков: метка (время, дата, «Шаг 1»), заголовок, текст, подпись, кнопка.
   Метка — короткая строка в начале пункта; если её нет, у шаблона с меткой Гриди ставит «Шаг N» */
G.MARK_RE = /^(?:\d{1,2}[:.]\d{2}(?:\s*[–—-]\s*\d{1,2}[:.]\d{2})?|\d{1,2}(?:\s*[–—-]\s*\d{1,2})?\s+(?:январ|феврал|март|апрел|ма[яй]|июн|июл|август|сентябр|октябр|ноябр|декабр)[а-яё]*|\d{1,2}\.\d{1,2}(?:\.\d{2,4})?|(?:шаг|этап|день|неделя|урок|модуль|часть|неделя)\s*\d+|\d+\s*(?:мин|ч|час)[а-яё.]*)$/i;
G.isMark = x => G.MARK_RE.test(String(x || '').trim());
G.autoMark = i => 'Шаг ' + (i + 1);
G.itemParts = it => { it = it || {};
  if (it.title && G.isMark(it.title)) { let title = it.text || '', text = it.meta || '';
    if (!text && / — /.test(title)) { const k = title.indexOf(' — '); text = title.slice(k + 3).trim(); title = title.slice(0, k).trim(); }
    return {mark: it.title, title, text, meta: '', cta: it.cta || '', markUsed: true}; }
  return {mark: '', title: it.title || '', text: it.text || '', meta: it.meta || '', cta: it.cta || ''}; };
/* автор цитаты без подписи «@»: короткая последняя строка без точки, перед ней — текст */
G.quoteWho = s => { const P = s.paras || []; const w = P[P.length - 1]; return P.length >= 2 && w && G.len(w) <= 90 && !/[.!?…]$/.test(w.trim()) ? w : ''; };
const hasMarkF = t => !!(t && t.items && t.items.fields.some(f => f.role === 'mark'));
G.score = (b, t, page) => {
  const bi = G.blockInfo(b), ti = G.tplInfo(t), s = G.src(b), why = [], bad = [];
  const sc = G.scenario(page.scenario), role = G.roleOf(sc, b.role), cta = isCtaRole(b.role);
  if (t.component && t.verbatim) {
    if (t.id === 'article-text') return b.role === 'content' ? {score: 100, why: ['текстовый редактор'], bad: [], over: 0, tier: 0} : {score: 0, why: [], bad: ['только для текста статьи'], over: 0, tier: 4};
    const ok = (t.id === 'table' && bi.table && !bi.n) || (t.id === 'accordion' && bi.n > 0);
    return {score: ok ? 100 : 0, why: [ok ? 'компонент сайта' : ''], bad: ok ? [] : ['структура не совпадает'], over: 0, tier: ok ? 0 : 4};
  }
  let score = 100, over = 0, tier = 0;
  /* что придётся менять: 1 сократить · 2 переписать в поля · 3 число пунктов · 4 текст под дизайн */
  const TIER = {len: 1, fields: 2, count: 3, design: 4};
  const pen = (kind, n, text) => { score -= n; tier = Math.max(tier, TIER[kind]); if (text) why.push(text); };
  const badk = (kind, text) => { tier = Math.max(tier, TIER[kind]); if (kind === 'design') bad.push(text); else { score -= 25; why.push(text); } };
  const fieldsTop = t.fields || [];
  const has = r => fieldsTop.filter(f => r.includes(f.role));
  /* заголовок внутри шаблона (H1 первого экрана, H3/H4 блока) */
  const titleF = has(['title'])[0];
  const blockTitle = s.title && !G.needsHead(b, t) ? s.title : '';
  if (titleF && !blockTitle) pen('fields', 20, 'пустой заголовок');
  if (blockTitle && !titleF) badk('design', 'заголовку нет поля');
  /* текст блока */
  const textF = has(['lead', 'text', 'body', 'table']);
  if (s.lead && !textF.length && !ti.iText) badk('design', 'тексту нет поля');
  if (!s.lead) textF.forEach(f => pen('fields', 20, `пустое поле «${f.label}»`));
  /* метаданные */
  const metaF = has(['badge', 'meta', 'qname', 'qcap']);
  if (s.meta.length && !metaF.length && !ti.iMeta) badk('design', 'метаданным нет поля');
  const v0 = G.autoFill(b, t, page);
  metaF.forEach(f => { if (!v0 || !String(v0.top[f.k] || '').trim()) pen('fields', 20, `пустое поле «${f.label}»`); });
  /* кнопки блока */
  const btnF = ti.btn, btnB = s.cta.length || (cta && (ti.btn || ti.form) ? 1 : 0);
  if (btnB > btnF && !ti.form) badk('design', btnF ? 'кнопок больше, чем полей' : 'в тексте кнопка, в шаблоне её нет');
  /* кнопки в шаблоне — «до N»: меньше кнопок — нормально; нет ни одной — заполнить поле */
  if (btnF && !btnB) pen('fields', 10, 'пустая кнопка');
  /* элементы */
  if (ti.gallery) {
    const want = ti.n || 1;
    if (!bi.img) badk('design', 'в блоке нет картинок');
    else if (bi.img > want) badk('count', `картинок ${bi.img}, мест ${want}`);
    else if (bi.img < want) pen('count', 20 * (want - bi.img), `пустых картинок: ${want - bi.img}`);
    if (bi.n) badk('design', 'пунктам нет места');
  } else if (bi.n) {
    if (!t.items) badk('design', 'пунктам нет места');
    else if (!ti.any && G.ROW_LAYOUTS.includes(t.layout) && bi.n > G.rowMax(t) && !bi.faq) {
      /* пунктов больше, чем в самом большом варианте, — склейка рядами; шаблон берётся под самый длинный ряд */
      const plan = G.rowsOf(bi.n, G.rowMax(t)), k = Math.max(...plan);
      if (ti.n === k) why.push(`ряды ${plan.join(' + ')}`);
      else if (plan.includes(ti.n)) pen('count', 5, `ряды ${plan.join(' + ')}`);
      else badk('count', `пунктов ${bi.n}: ряды ${plan.join(' + ')}, в шаблоне ${ti.n}`);
    }
    else if (!ti.any) {
      if (bi.n > ti.n) badk('count', `пунктов ${bi.n}, мест ${ti.n}`);
      else if (bi.n < ti.n) pen('count', 20 * (ti.n - bi.n), `пустых элементов: ${ti.n - bi.n}`);
    }
    if (t.items) {
      const iT = (t.items.fields.find(f => f.role === 'title') || {}).max || 140;
      const rf = t.items.fields, its = hasMarkF(t) ? s.items.map(G.itemParts).map(i => !i.title && i.text && G.len(i.text) <= iT ? {...i, title: i.text, text: ''} : i) : s.items;
      const need = {title: its.some(i => i.title), text: its.some(i => i.text), meta: its.some(i => i.meta), btn: its.some(i => i.cta)};
      const hasR = rr => rf.some(f => rr.includes(f.role));
      if (need.btn && !hasR(['btn'])) badk('design', 'у пунктов кнопки, в шаблоне нет');
      if (!need.btn && hasR(['btn'])) { score -= 2; why.push('кнопки у пунктов — если есть'); } /* кнопка пункта — «если есть»: пустая не видна, уровень не меняет */
      const metaK = (rf.find(f => f.role === 'meta') || {}).k; if (metaK && v0 && (v0.items || []).some(o => o[metaK])) need.meta = true;
      if (!need.meta && hasR(['meta'])) pen('fields', 15, 'пустые должности');
      /* у шага с меткой текст — по желанию: шаг может быть одной строкой */
      /* текст пункта — «если есть»: пустой не показывается, поэтому почти не штраф */
      if (!need.text && hasR(['text']) && hasR(['title', 'num2']) && !hasMarkF(t) && t.layout !== 'people') pen('fields', t.layout === 'stats' ? 1 : 3, 'пустой текст у элементов');
      /* нумерованные шаги — только у программы и «как это работает»: польза или для кого — не последовательность */
      if (G.typeOf(t) === 'Шаги' && b.role && !['program', 'how', 'block'].includes(b.role) && !hasMarkF(t)) pen('design', 15, 'это не шаги');
      /* программа в «Цифрах» — только если в заголовках пунктов чистые числа («8», «3 200», «95%»); «День 1», «15 апреля» — это шаги */
      if (b.role === 'program' && t.items.fields.some(f => f.role === 'num') && !s.items.every(i => /^[\d\s.,%+×x]{1,8}$/.test((i.title || '').trim()))) pen('design', 25, 'программа — не показатели');
      /* время и даты — не цифры: «9:00 — Сбор» в шаблоне «Цифры» читается как показатель */
      if (its.length > 1 && t.items.fields.some(f => f.role === 'num') && !hasMarkF(t) && s.items.every(i => G.isMark(i.title || '') || /^\d{1,2}[:.]\d{2}/.test(i.title || i.text || ''))) pen('design', 25, 'время и даты — не показатели');
      /* даты и время в начале пунктов — место им в метке шаблона, а не в заголовке рядом с номером */
      if (its.length > 1 && !hasMarkF(t) && hasR(['num']) && s.items.every(i => G.isMark(i.title || ''))) pen('fields', 20, 'даты встали в заголовки, а не в метки');
      if (need.title && hasR(['title'])) { const k = its.filter(i => !i.title).length; if (k) pen('fields', 10 * k, `пустых заголовков у элементов: ${k}`); }
      if (need.text && hasR(['text'])) { const k = its.filter(i => !i.text).length; if (k) pen('fields', 10 * k, `пустых текстов у элементов: ${k}`); }
    }
  } else if (t.items && !ti.form) badk('design', `ждёт ${ti.n} элементов`);
  if (bi.img && !ti.media) why.push('картинке нет места');
  /* Р6: таблица — только в таблицу */
  if (bi.table && t.id !== 'table') badk('fields', 'таблица станет текстом');
  /* знаки: длиннее — обрежется */
  /* больше 4 пунктов в сетке — шаблон растягивается рядами: заполняем и считаем потери по всем пунктам */
  const tR = G.tplFor(b, t) || t, v = G.autoFill(b, tR, page);
  const chk = (f, val) => { const l = G.len(val); if (f.max && l > f.max) over += l - f.max; };
  if (v) { fieldsTop.forEach(f => chk(f, v.top[f.k])); (v.items || []).forEach(it => (t.items.fields || []).forEach(f => chk(f, it[f.k]))); if (v.head) chk(G.HEAD, v.head); }
  if (over) pen('len', Math.min(30, Math.ceil(over / 10)), `длиннее на ${over} зн.`);
  /* Р7: что не встало ни в одно поле — шаблон не подходит, текст не теряется молча */
  const lost = v ? G.leftovers(b, tR, v) : [];
  if (lost.length) badk('design', 'не встало в шаблон: ' + lost.map(x => `«${G.cut(x, 40)}»`).join(', '));
  /* смысловые проверки */
  /* метки (время, дата) без своего поля остаются заголовками пунктов: текст не теряется, шаблон годится */
  /* шаги с меткой — для шагов: в пунктах есть метки или блок по роли — шаги («Как попасть», «Программа»); иначе преимущества стали бы шагами */
  if (hasMarkF(t) && bi.n && !s.items.some(i => G.isMark(i.title)) && !G.roleFamily(b, page).has('Шаги')) badk('design', 'это не шаги');
  if (t.layout === 'people' && !(bi.iMeta || s.items.every(i => /^[А-ЯЁA-Z][а-яёa-z]+ [А-ЯЁA-Z][а-яёa-z]+/.test(i.title)))) badk('design', 'в пунктах нет людей');
  /* цитата: текст и автор — подписью или короткой последней строкой («Имя Фамилия, должность») */
  if (ti.meta.some(f => f.role === 'qname') && !((bi.meta || G.quoteWho(s)) && bi.lead && !bi.n)) badk('design', 'это не цитата');
  if (t.layout === 'promo' && (bi.n || bi.meta)) badk('design', 'крупный текст без пунктов');
  /* «Цифры» — для чисел и коротких фактов («2 дня», «Онлайн», «Бесплатно»); обычные пункты пользы цифрами не делаем */
  const FACT = /^(онлайн|офлайн|оффлайн|гибрид\S*|бесплатно|вход свободный|свободный вход|по регистрации|с записью|запись|трансляция|на русском|на английском|без опыта|для всех)$/i;
  if (ti.iTitle && ti.iTitle.role === 'num2' && bi.n && s.items.filter(i => { const x = String(i.title || i.text || '').trim(); return /^\d|\d\s*(%|\+)?$/.test(x) || FACT.test(x); }).length < bi.n / 2) badk('design', 'в пунктах нет чисел и фактов');
  /* отзывы в кавычках — цитатами, а не карточками людей; партнёры — логотипами */
  const quoted = bi.n && s.items.filter(i => /^[«"„“]/.test(String(i.text || '').trim()) || / — [«"„“]/.test(String(i.text || ''))).length * 2 >= bi.n;
  if (t.layout === 'people' && (quoted || b.role === 'proof')) pen('design', 10, 'отзывы — цитатами');
  if (b.role === 'partners' && G.typeOf(t) !== 'Партнёры' && !t.component) pen('design', 10, 'партнёры — логотипами');
  if (G.typeOf(t) === 'Партнёры' && b.role !== 'partners') badk('design', 'логотипы — только для партнёров');
  /* карточки и шахматка с заголовком пункта, а у пунктов длинный текст без заголовка — пустые H3: лучше список */
  if (t.items && ['grid', 'listsplit'].includes(t.layout) && bi.n && ti.iTitle && ti.iTitle.role === 'title' && s.items.filter(i => !i.title && G.len(i.text || '') > (ti.iTitle.max || 30)).length * 2 > bi.n) pen('fields', 15, 'у пунктов нет заголовков');
  /* короткие факты («2 дня», «Онлайн», «Бесплатно») — строкой «Цифр», а не карточками или шахматкой */
  if (bi.n >= 2 && t.layout !== 'stats' && !t.component && !['partners', 'speakers', 'program'].includes(b.role) && s.items.every(i => { const x = String(i.title || i.text || '').trim(); return !(i.title && i.text) && G.len(x) <= 20 && (/^\d/.test(x) || FACT.test(x)); })) pen('design', 5, 'короткие факты — цифрами');
  /* факты одной строкой — вариант «Цифр» без подписи; отзывы в кавычках — цитатами */
  if (t.layout === 'stats' && bi.n && t.items.fields.some(f => f.role === 'text') && s.items.every(i => !(i.title && i.text))) pen('fields', 1, 'подписи пустые — строкой');
  if (quoted && G.typeOf(t) !== 'Цитата' && !t.component) pen('design', 5, 'отзывы — цитатами');
  /* цитаты карточками — только отзывы: блок «Отзывы» или пункты-цитаты в кавычках */
  if (G.typeOf(t) === 'Цитата' && t.items && b.role !== 'proof' && !quoted) badk('design', 'это не отзывы');
  /* вопросы — в аккордеон; карточками и шагами их не раскладываем */
  if (bi.faq && !t.component && t.items && bi.n > 4) badk('count', 'вопросы — в аккордеон');
  if (t.component && t.roles && t.roles.includes(b.role)) { score += 5; why.unshift('компонент для этой роли'); }
  if (G.refTpls(role.prefer).includes(t)) { score += 5; why.unshift('рекомендован сценарием'); }
  score = Math.max(0, Math.min(100, score));
  if (bad.length) score = Math.min(score, 30);
  if (!why.length) why.push('всё на месте');
  /* пункты, слитые в текст шаблона без пунктов, — структура потеряна: хуже, чем отдельная кнопка или абзац не на месте */
  const flat = bi.n > 0 && !t.items && !t.verbatim ? 1 : 0;
  return {score, why, bad, over, tier, flat, lostN: lost.reduce((a, x) => a + G.len(x), 0)};
};
const tieW = (x, b) => (x.t.component && x.t.roles && x.t.roles.includes(b.role) ? 2 : 0) + (x.why[0] === 'рекомендован сценарием' ? 1 : 0) + (x.t.status.prod ? 1 : 0);
G.rank = (b, page) => G.pool(b, page).map(t => ({t, ...G.score(b, t, page)})).sort((a, c) => (a.tier || 0) - (c.tier || 0) || (a.flat || 0) - (c.flat || 0) || (a.lostN || 0) - (c.lostN || 0) || c.score - a.score || tieW(c, b) - tieW(a, b) || a.over - c.over);
G.TIERS = ['Подходит', 'Сократить текст', 'Переписать в поля', 'Изменить число пунктов', 'Изменить текст под дизайн'];
/* все шаблоны считаются доступными: выбор — по вопросу гостя и тексту, а не по тому, заведён ли шаблон в админке */
G.isLive = t => !!t;

/* назначить лучший шаблон, если не закреплён вручную */

/* ---------- поля шаблона из текста блока, без модели ---------- */
/* пункты в шаблоне без пунктов (текст статьи, лид) не должны пропадать: они идут в текстовое поле.
   Текст статьи (verbatim) — в исходном порядке, как написал автор; остальным — списком в конце текста. */
G.autoFill = (b, t, page) => {
  const v = autoFill0(b, t, page); t = t || G.tpl(b.tpl);
  if (!v || !t || t.items) return v;
  const s = G.src(b); if (!s.items.length) return v;
  const f = (t.fields || []).find(x => ['lead', 'text', 'body'].includes(x.role)); if (!f) return v;
  const li = i => '- ' + [i.title, i.text].filter(Boolean).join(i.title && i.text ? (i.sep || ' — ') : '');
  if (t.verbatim) {
    const skipTitle = !!s.title; let titled = false;
    const out = String(b.text || '').split('\n').map(x => x.trim()).filter(l => {
      if (skipTitle && !titled && /^\[h[1-4]\]/i.test(l)) { titled = true; return false; }
      return !/^\[(кнопка|ссылка|button|btn|link|картинка|фото|image|img)\]/i.test(l) && !/^@/.test(l);
    }).map(l => l.replace(/^\[h[1-4]\]\s*/i, '').replace(/^(?:[-–•*]|\d+[.)])\s+/, '- '));
    v.top[f.k] = out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  } else v.top[f.k] = [v.top[f.k], s.items.map(li).join('\n')].filter(Boolean).join('\n');
  return v;
};
const autoFill0 = (b, t, page) => {
  t = t || G.tpl(b.tpl); if (!t) return null;
  const s = G.src(b), sc = G.scenario(page.scenario), top = {}, items = [];
  let lead = s.lead, btn = 0, meta = 0, titleUsed = false;
  const metas = [...s.meta];
  /* кнопки после списка разбор цепляет к последнему пункту; если у пунктов шаблона кнопок нет — это кнопки блока */
  const itemBtns = t.items && !t.items.fields.some(f => f.role === 'btn') ? s.items.map(i => i.cta).filter(Boolean) : [];
  const own = [...itemBtns, ...s.cta], btns = own.length ? own : (isCtaRole(b.role) && sc.button ? [sc.button] : []);
  /* слоты шаблона — по порядку из абзацев блока (подписи «@» больше нет):
     бейдж — короткая первая строка без точки, если после неё есть текст; автор цитаты — короткая последняя строка;
     два текстовых поля — первый абзац в первое (подзаголовок), остальное — во второе */
  const F = t.fields || [], P = [...s.paras], textFs = F.filter(f => TEXT_ROLES.includes(f.role) && f.role !== 'table');
  const short = (x, n) => x && G.len(x) <= n && !/[.!?…]$/.test(x.trim());
  if (!metas.length && F.some(f => f.role === 'qname') && P.length >= 2 && short(P[P.length - 1], 90)) metas.push(P.pop());
  if (!metas.length && F.some(f => f.role === 'badge' || f.role === 'meta') && P.length >= (textFs.length ? 2 : 1) && short(P[0], 60)) metas.push(P.shift());
  if (!s.table) lead = P.join('\n\n');
  const leads = textFs.length >= 2 && P.length >= 2 ? [P[0], P.slice(1).join('\n\n')] : [lead];
  let li = 0;
  for (const f of F) {
    let v = '';
    if (f.role === 'title' && !titleUsed) { v = G.needsHead(b, t) ? '' : s.title; titleUsed = true; }
    else if (f.role === 'title') v = '';
    else if (TEXT_ROLES.includes(f.role)) { v = leads[li++] || ''; if (li >= leads.length) lead = ''; }
    else if (f.role === 'btn') v = btns[btn++] || '';
    else if (f.role === 'badge' || f.role === 'meta') { v = metas.splice(0, metas.length).join(' · '); }
    else if (f.role === 'qname' || f.role === 'qcap') {
      if (metas.length === 1 && (t.fields || []).some(x => x.role === 'qcap') && /[,—–]/.test(metas[0])) { const m = metas[0].split(/\s*[,—–]\s*/); metas.splice(0, 1, m[0], m.slice(1).join(', ')); }
      v = metas[meta++] || '';
    }
    else if (f.role === 'cap') { v = s.images[0] || s.title || lead; if (v === lead) lead = ''; }
    top[f.k] = v || '';
  }
  /* подпись блока без своего поля — в текстовое поле блока первой строкой (в пределах блока) */
  if (metas.length && !(t.fields || []).some(f => ['badge', 'meta', 'qname', 'qcap'].includes(f.role))) { const tf = (t.fields || []).find(f => TEXT_ROLES.includes(f.role)); if (tf) top[tf.k] = [metas.join(' · '), top[tf.k]].filter(Boolean).join('\n'); }
  if (t.items) {
    const ti = G.tplInfo(t);
    const n = t.items.any ? Math.max(s.items.length, 1) : t.items.n;
    const src = ti.gallery && s.images.length ? s.images.map(c => ({title: '', text: c})) : s.items;
    const mk = hasMarkF(t);
    for (let i = 0; i < n; i++) {
      /* у шаблона с меткой пункт раскладывается как «метка — заголовок, текст»; метки нет — «Шаг N» */
      const raw = src[i] || {}, it = mk && !ti.gallery ? {...G.itemParts(raw)} : {...raw}, o = {};
      /* должность и тема без подписи: «Имя — должность — тема» — второе тире делит текст пункта на подпись и текст */
      if (!mk && !it.meta && t.items.fields.some(f => f.role === 'meta') && / — /.test(it.text || '')) { const k = it.text.indexOf(' — '); Object.assign(it, {meta: it.text.slice(0, k).trim(), text: it.text.slice(k + 3).trim()}); }
      /* люди: «Имя — должность» — короткое пояснение без точки и есть должность */
      else if (!mk && !it.meta && t.layout === 'people' && it.title && it.text && !/[.!?]$/.test(it.text.trim())) { const mf = t.items.fields.find(f => f.role === 'meta'), tf = t.items.fields.find(f => f.role === 'text'), x = it.text.trim(), mx = (mf && mf.max) || 60;
        /* длинная должность: до первой запятой — должность, остальное — в описание (если оно есть у шаблона) */
        if (mf && G.len(x) <= mx) Object.assign(it, {meta: x, text: ''});
        else if (mf) { const k = x.indexOf(', '); if (k > 0 && k <= mx && tf) Object.assign(it, {meta: x.slice(0, k), text: x.slice(k + 2)}); else if (G.len(x) <= 2 * mx) Object.assign(it, {meta: x, text: ''}); } }
      /* у шагов с меткой время из текста пункта уходит в метку: «Сбор, 16:00» → метка «16:00», а не «Шаг 1» */
      if (mk && !ti.gallery && !it.mark) { const TM = /(?:^|[\s,(—–-])(\d{1,2}[:.]\d{2}(?:\s*[–—-]\s*\d{1,2}[:.]\d{2})?)(?=$|[\s,).—–-])/;
        for (const k of ['title', 'text']) { const m = String(it[k] || '').match(TM); if (!m || G.len(m[1]) > 11) continue;
          it.mark = m[1].replace('.', ':').replace(/\s*[–—-]\s*/, '–'); it[k] = String(it[k]).replace(m[1], '').replace(/^[\s,—–-]+|[\s,—–-]+$/g, '').replace(/\s{2,}/g, ' ').trim();
          if (it.text && it.title && it.text.toLowerCase() === it.title.toLowerCase()) it.text = ''; if (!it.title && it.text) { it.title = it.text; it.text = ''; } break; } }
      /* пункт одной строкой, без заголовка: в шаге с меткой он и есть заголовок, если влезает */
      /* пункт одной короткой строкой — это заголовок пункта: «Кейсы», «Контакты»; текст пункта — по желанию */
      if (!it.title && it.text && ti.iTitle && G.len(it.text) <= (ti.iTitle.max || 140)) { it.title = it.text; it.text = ''; }
      for (const f of t.items.fields) {
        if (f.role === 'num') o[f.k] = String(i + 1);
        else if (f.role === 'mark') o[f.k] = it.mark || (src[i] ? G.autoMark(i) : '');
        else if (f.role === 'title' || f.role === 'num2') o[f.k] = it.title || '';
        else if (f.role === 'itemFull') o[f.k] = it.title && it.text ? it.title + ' — ' + it.text : it.title || it.text || '';
        else if (f.role === 'meta') o[f.k] = it.meta || '';
        else if (f.role === 'btn') o[f.k] = it.cta || '';
        else o[f.k] = it.text || (it.title && !ti.iTitle ? it.title : '');
      }
      /* подпись пункта без своего поля — в текст пункта новой строкой (в пределах элемента, не между элементами) */
      if (it.meta && !t.items.fields.some(f => f.role === 'meta')) { const tf = t.items.fields.find(f => ['text', 'itemFull'].includes(f.role)); if (tf) o[tf.k] = [o[tf.k], it.meta].filter(Boolean).join('\n'); }
      /* что из пункта не встало ни в одно поле — в пустые поля по порядку: текст не теряется */
      const used = new Set(Object.values(o).filter(Boolean)), left = [it.title, it.text, it.meta].filter(x => x && ![...used].some(u => u.includes(x)));
      for (const f of t.items.fields) if (!o[f.k] && left.length && !['num', 'btn', 'mark'].includes(f.role)) o[f.k] = left.shift();
      items.push(o);
    }
  }
  const head = G.needsHead(b, t) ? s.title : undefined;
  return head !== undefined ? {top, items, head, headLvl: s.level === 'h3' ? 'h3' : 'h2'} : {top, items};
};
/* заголовок раздела над блоком: в тексте есть, в шаблоне нет поля — ставится шаблоном «Текст-H2» */
G.HEAD = {label: 'Заголовок раздела (H2)', max: 50, tpl: 'Заголовок-H2-Lt'};
G.needsHead = (b, t) => !!t && !!G.src(b).title && !((t.fields || []).some(f => f.role === 'title') && (t.fields || []).every(f => ['title', 'btn', 'badge', 'meta'].includes(f.role))) && G.src(b).level !== 'h1' && b.role !== 'hero' && !t.heading && (G.src(b).level !== 'h3' || !(t.fields || []).some(f => f.role === 'title'));
G.headTpl = b => G.src(b).level === 'h3' ? 'Заголовок-H3-Lt' : 'Заголовок-H2-Lt';
/* текущие поля блока: адаптированные или собранные из текста */
G.values = (b, page) => {
  const t = G.tpl(b.tpl); if (!t) return null;
  /* один источник правды — текст блока: поля всегда собираются из него; группа — все пункты, не первый ряд */
  return G.autoFill(b, G.tplFor(b, t), page);
};
/* текст в шаблоне → разметка блока: вкладка «Текст» показывает то же, что шаблон */
G.valuesToMarkup = (b, t, v) => {
  const out = [], s = G.src(b), lvl = s.level === 'h3' ? 'h3' : 'h2', has = x => x != null && String(x).trim();
  if (has(v.head)) out.push(`[${lvl}] ${v.head}`);
  const top = t.fields || [], get = f => v.top[f.k];
  top.filter(f => f.role === 'title' && has(get(f))).forEach(f => out.push(`[${b.role === 'hero' ? 'h1' : has(v.head) ? 'h3' : lvl}] ${get(f)}`));
  const qm = top.filter(f => ['qname', 'qcap'].includes(f.role) && has(get(f))).map(get).join(', ');
  top.filter(f => ['badge', 'meta'].includes(f.role) && has(get(f))).forEach(f => out.push(String(get(f))));
  top.filter(f => ['lead', 'text', 'body', 'cap', 'table', 'num2'].includes(f.role) && has(get(f))).forEach(f => out.push(String(get(f))));
  if (qm) out.push(qm);
  if (b.images && b.images.main && has(b.images.main.alt)) out.push('[картинка] ' + b.images.main.alt);
  if (t.items) (v.items || []).forEach((it, i) => {
    const F = t.items.fields, val = r => { const f = F.find(x => r.includes(x.role) && has(it[x.k])); return f ? String(it[f.k]) : ''; };
    /* метка «Шаг N», поставленная Гриди, в текст не пишется: в тексте только то, что написал автор */
    const mk = val(['mark']), mark = mk && mk !== G.autoMark(i) ? mk : '';
    let ti = val(['title', 'num2']), tx = val(['text', 'itemFull']), me = val(['meta', 'cap']); const bt = val(['btn']);
    /* пункт одной строкой: метка — заголовок — подпись — текст; подписи «@» нет */
    const parts = mark ? [mark, ti, me, tx] : [ti, me, tx];
    if (parts.some(Boolean)) out.push('- ' + parts.filter(Boolean).join(' — '));
    if (bt) out.push('[кнопка] ' + bt);
  });
  top.filter(f => f.role === 'btn' && has(get(f))).forEach((f, i) => { const u = s.urls[i]; out.push(u ? `[кнопка] ${get(f)} | ${u}` : '[кнопка] ' + get(f)); });
  return out.join('\n');
};
/* правка полей = правка текста: поля переводятся в разметку и записываются в текст блока */
G.setValues = (b, vals, by) => {
  const t = G.tpl(b.tpl); b.values = null; b.valuesBy = by;
  if (t && !t.verbatim && !t.component) { const md = G.valuesToMarkup(b, t, vals); if (md.trim() && md !== b.text) { b.orig = b.orig || b.text; b.text = md; } }
};
G.overflow = (b, page) => {
  const t = G.tpl(b.tpl), v = G.values(b, page); if (!t || !v || t.verbatim || G.roleOf(G.scenario(page.scenario), b.role).verbatim) return [];
  const o = [];
  if (v.head && G.len(v.head) > G.HEAD.max) o.push({label: G.HEAD.label, over: G.len(v.head) - G.HEAD.max});
  for (const f of t.fields || []) { const l = G.len(v.top[f.k]); if (f.max && l > f.max) o.push({label: f.label, over: l - f.max}); }
  if (t.items) v.items.forEach((it, i) => { for (const f of t.items.fields) { const l = G.len(it[f.k]); if (f.max && l > f.max) o.push({label: `${f.label} ${i + 1}`, over: l - f.max}); } });
  return o;
};

/* ---------- проверки ---------- */
const BAD_CTA = /^(подробнее|узнать больше|нажмите|кликните|перейти|далее|здесь|отправить|читать далее|ок|ok)$/i;
const URGENT = /(только сегодня|успейте|успеть|последний шанс|осталось\s+\d+\s+мест|места ограничены|торопитесь|спешите)/i;
G.checks = page0 => {
  /* пустые блоки — маска сценария: на страницу не идут, проверяется только написанное */
  const page = {...page0, blocks: page0.blocks.filter(b => !G.isEmpty(b))};
  const sc = G.scenario(page.scenario), out = [], add = (level, text, block, fix) => out.push({level, text, block, fix});
  const art = sc.kind === 'article';
  if (!page.blocks.length) { add('info', 'Страница пока пустая: напишите текст в блоки или вставьте документ.'); return out; }
  /* М1: модель поправила разметку автора — показываем, что именно, чтобы автор мог вернуть своё в «Тексте» */
  const mf = page.markFixes || []; if (mf.length) add('warn', `Модель поправила разметку в ${G.num(mf.length, 'строке', 'строках', 'строках')}: ${mf.slice(0, 3).map(x => `«${G.cut(x.from, 40)}» → «${G.cut(x.to, 40)}»`).join('; ')}${mf.length > 3 ? '…' : ''}. Проверьте в «Тексте».`);
  /* ошибки — только то, что ломает гриду */
  const heroes = page.blocks.filter(b => b.role === 'hero'), ctas = page.blocks.filter(b => G.isCta(b));
  if (heroes.length > 1) add('error', `Первых экранов ${heroes.length} — на странице он один.`, heroes[1]);
  if (ctas.length > 1) add('error', `Целевых действий ${ctas.length} — на странице оно одно.`, ctas[1]);
  /* подсказки по сценарию: редактор может оставить как есть */
  /* структура: обязательный раздел сценария не написан — рекомендация на странице (пустой блок-маска уже есть — дописать его) */
  /* пустой блок-маска уже подсказывает сам — рекомендация только когда раздела нет совсем */
  for (const r of sc.roles) if (r.req && !page0.blocks.some(b => b.role === r.id)) add('info', `Обычно на странице есть «${r.name.split(':')[0]}» — добавьте этот раздел.`, null, {addRole: r.id});
  if (!art) {
    const order = sc.roles.map(r => r.id); let last = -1, broken = false;
    for (const b of page.blocks) { const i = order.indexOf(b.role); if (i >= 0) { if (i < last) broken = true; last = Math.max(last, i); } }
    if (broken) add('info', 'Порядок блоков отличается от сценария — так задумано?', null, {reorder: true});
    const dup = {}; page.blocks.forEach(b => { if (!['hero', 'cta', 'subscribe'].includes(b.role) && !G.roleOf(sc, b.role).repeat) dup[b.role] = (dup[b.role] || 0) + 1; });
    for (const k in dup) if (dup[k] > 1) add('info', `Роль «${G.roleOf(sc, k).name}» встречается ${dup[k]} раза — так задумано?`);
  }
  let h1 = 0;
  page.blocks.forEach((b, i) => {
    const s = G.src(b), t = G.tpl(b.tpl), name = G.roleOf(sc, b.role).name;
    if (s.level === 'h1') { h1++; if (b.role !== 'hero' && i > 0) add('error', 'H1 — только в первом экране.', b); }
    if (G.isEmpty(b)) return; /* пустой блок — маска сценария: на страницу не идёт, замечаний нет */
    if (!t) add('warn', `У блока «${name}» нет шаблона.`, b);
    else {
      if (!t.status.prod && !t.component) add('info', `«${name}»: нужен дизайн шаблона «${t.name}».`, b);
      const best = G.score(b, t, page);
      /* Р7: текст, которому нет места в шаблоне, — ошибка, а не тишина */
      const lostX = G.leftovers(b, G.tplFor(b, t), G.values(b, page) || {top: {}, items: []});
      if (lostX.length) { const s0 = G.src(b), split = (s0.paras.length && s0.items.length && !G.tplInfo(t).text.length) || (s0.cta.length && !G.tplInfo(t).btn && lostX.some(x => s0.cta.includes(x)));
        add('error', `«${name}»: не встало в шаблон «${t.name}» — ${lostX.slice(0, 2).map(x => `«${G.cut(x, 40)}»`).join(', ')}${lostX.length > 2 ? ` и ещё ${lostX.length - 2}` : ''}. Выберите другой шаблон или поправьте текст.`, b); }
      if (best.tier >= 2) { const what = [...best.bad, ...best.why.filter(w => !/^(всё на месте|компонент|рекомендован)/.test(w))].slice(0, 2).join(', ');
        add(best.tier >= 3 ? 'warn' : 'info', `«${name}» в шаблоне «${t.name}»: ${G.TIERS[best.tier].toLowerCase()}${what ? ' — ' + what : ''}.`, b); }
      const ov = G.overflow(b, page);
      if (ov.length) add('warn', `«${name}»: ${ov.length > 1 ? ov.length + ' поля длиннее лимита' : ov[0].label + ' длиннее на ' + ov[0].over + ' зн.'} — адаптируйте текст.`, b, {adapt: true});
      if (G.stale(b)) add('info', `Текст блока «${name}» правили после адаптации — при желании адаптируйте ещё раз.`, b, {adapt: true});
      const v = G.values(b, page);
      if (v) (t.fields || []).filter(f => f.role === 'btn').map(f => v.top[f.k]).filter(Boolean).forEach(x => { if (BAD_CTA.test(x.trim())) add('warn', `Кнопка «${x}» не говорит, что будет. Нужен глагол и результат.`, b); });
      if (t.media && !t.media.per && !(b.images.main && (b.images.main.data || b.images.main.lib)) && !(t.media.kind === 'icon' && G.iconFor(b, 'main'))) add('info', `«${name}»: ${t.media.kind === 'icon' ? 'нет иконки' : t.media.kind === 'photo' ? 'нет фото' : 'нет картинки' + (t.media.ratio ? ' ' + t.media.ratio : '')}.`, b);
    }
    if (/\[нужно от автора/i.test(b.text)) add('warn', `«${name}»: есть пометка «нужно от автора» — не хватает фактов.`, b);
    if (URGENT.test(b.text)) add('warn', `«${name}»: ложная срочность в тексте.`, b);
  });
  if (!h1 && page.blocks[0]) add('warn', 'Нет H1 в первом экране — поставьте [h1] перед заголовком.', page.blocks[0]);
  if (art) {
    const max = (sc.rhythm && sc.rhythm.maxRun) || 1000; let run = 0, runB = null, textAll = 0, vrez = 0, h2 = 0;
    const kinds = new Set();
    for (const b of page.blocks) {
      if (b.role === 'content') { const l = G.len(G.src(b).lead); run += l; textAll += l; if (G.src(b).title) h2++; if (!runB) runB = b; if (run > max * 1.6) { add('warn', `Полотно текста: ${run} зн. без вреза.`, runB, {split: true}); run = 0; runB = null; } }
      else if (b.role === 'vrez') { run = 0; runB = null; vrez++; const t = G.tpl(b.tpl); if (t) kinds.add(t.layout); }
    }
    if (vrez && textAll / vrez > 1100) add('warn', `Мало врезов: ${G.num(vrez, 'врез', 'вреза', 'врезов')} на ${textAll} зн. Нужен примерно один на 2–3 абзаца.`);
    if (vrez >= 3 && kinds.size === 1) add('info', 'Все врезы одного вида — чередуйте цифры, цитаты, карточки, картинки.');
    if (textAll > 3000 && !h2) add('warn', 'В статье больше 3000 знаков без подзаголовков. Добавьте [h2] каждые 3–5 абзацев.');
  }
  /* группа: текст и структура / шаблоны */
  out.forEach(c => { c.cat = /шаблон|длиннее|адаптир|Кнопка «|картинк|иконк|нет фото|баллов|изменился после/i.test(c.text) ? 'tpl' : 'text'; });
  /* навигация по правилам Нави: первый экран, целевое действие, главная кнопка */
  const nav = (level, text, block, rule) => out.push({level, text, block, cat: 'navi', rule});
  const hero = heroes[0], cta = ctas[0], btnOf = b => { if (!b) return ''; const t = G.tpl(b.tpl), v = t && G.values(b, page); const f = t && (t.fields || []).find(x => x.role === 'btn' && v && v.top[x.k]); const c0 = (G.src(b).cta || [])[0]; return f ? String(v.top[f.k]).trim() : c0 ? String(c0.text || c0).trim() : ''; };
  const hb = btnOf(hero), cb = btnOf(cta);
  if (hero && page.blocks[0] !== hero) nav('warn', 'Первый экран — всегда первый блок: от него Нави показывает липкую панель и островок.', hero, 'IA-2');
  if (!hero) nav('warn', 'Нет первого экрана — Нави не покажет липкую панель.', null, 'IA-2');
  if (hb && !cta) nav('warn', `На первом экране кнопка «${hb}», а целевого действия нет — кнопке некуда вести.`, hero, 'CLR-1');
  if (cta && hb && cb && hb.toLowerCase() !== cb.toLowerCase()) nav('warn', `Подписи главной кнопки разные: «${hb}» и «${cb}». По гайду подпись одна во всех местах.`, cta, 'CLR-2');
  [hb, cb].filter(Boolean).forEach(x => { if (x.length > 24) nav('warn', `Подпись «${x}» длиннее 24 знаков — в островке не поместится в строку.`, cta || hero); });
  if (cta && page.blocks[page.blocks.length - 1] !== cta && !art) nav('info', 'Целевое действие не в конце страницы — островок исчезнет раньше, чем человек дочитает. Так задумано?', cta, 'CLR-1');
  if (art && cta) nav('info', 'У статьи по гайду нет целевого действия. Блок есть — Нави покажет кнопку в островке. Так задумано?', cta, 'CLR-1');
  if (cta && !hb && !art) nav('info', 'На первом экране нет кнопки-якоря к целевому действию.', hero, 'CLR-1');
  const anc = page.blocks.filter(b => b.role !== 'hero' && b.role !== 'cta' && G.src(b).title && G.src(b).level !== 'h3').length;
  if (anc >= 3) nav('info', `Нави соберёт оглавление из ${anc} заголовков блоков.`);
  const W = {error: 0, warn: 1, info: 2}, seen = new Set();
  /* одинаковые подсказки схлопываются только в пределах блока: «нет фото» у двух блоков — два замечания */
  return out.filter(c => { if (c.level !== 'info') return true; const k = (c.block ? c.block.id : '') + '|' + c.text; return !seen.has(k) && seen.add(k); }).sort((a, b) => W[a.level] - W[b.level]);
};
/* правила гайда — из library/rules.js (собран из rules.yaml), общие с Нави */
G.rule = id => ((window.GUIDE_RULES || {}).rules || []).find(r => r.id === id) || null;
})();

/* ---------- выбор шаблона для блока ---------- */
(() => {
const G = window.Gridi;
/* выбор: лучший из админки, если подходит; иначе лучший «нужен дизайн» */
/* тип шаблона — его семейство; у компонентов сайта — своё название */
const COMP = {'article-text': 'Текст статьи', accordion: 'Аккордеон', table: 'Таблица', 'tf-reg': 'Форма'};
G.typeOf = t => (t ? t.type || COMP[t.id] || '' : '');
/* П9: семейство блока — из роли сценария (prefer/templates) и из формы текста. Форма сильнее роли:
   время в начале всех пунктов → Шаги, имена с подписями → Люди, числа → Цифры, 2+ картинки → Галерея, цитата → Цитата */
G.formFamily = b => { const s = G.src(b), it = s.items, bi = G.blockInfo(b), o = [];
  if (s.table || bi.table) o.push('Таблица');
  if (it.length && it.filter(x => /\?/.test(x.title || x.text)).length * 2 >= it.length) o.push('Аккордеон', 'Список');
  if (it.length >= 2 && it.every(x => /^\d{1,2}[:.]\d{2}/.test(x.title || x.text))) o.push('Шаги');
  /* длинные пункты-предложения (больше 50 знаков в среднем) — список: в карточку они встанут только обрезанными */
  if (it.length >= 3 && it.reduce((n, x) => n + G.len([x.title, x.text].filter(Boolean).join(' — ')), 0) / it.length > 50) o.push('Список');
  if (it.length >= 2 && it.every(x => /\d/.test(x.title || '')) && !it.every(x => G.isMark(x.title))) o.push('Цифры');
  if (s.images.length >= 2 && !it.length) o.push('Галерея');
  if (!it.length && /^[«"„“]/.test(s.lead || '') && (s.meta.length || G.quoteWho(s))) o.push('Цитата');
  return o; };
G.roleFamily = (b, page) => { const role = G.roleOf(G.scenario(page.scenario), b.role), out = new Set();
  for (const t of G.refTpls([].concat(role.prefer || [], role.templates || role.tpl || []))) if (G.typeOf(t)) out.add(G.typeOf(t));
  return out; };
/* кандидаты блока: шаблоны семейства по форме, затем по роли — если с ними достаточно поправить текст (уровни 0–2);
   «изменить число пунктов» в семействе не берём: модель выдумывает недостающие пункты (третьего спикера, даты). Иначе все по рангу */
const lv = x => (x ? x.tier || 0 : 9);
G.candidates = (b, page) => { const r = G.rank(b, page);
  for (const F of [new Set(G.formFamily(b)), G.roleFamily(b, page)]) { if (!F.size) continue;
    const fam = r.filter(x => F.has(G.typeOf(x.t)) && lv(x) <= 2); if (fam.length) return fam; }
  return r; };
/* П8 внутри кандидатов: шаблон из админки, пока с ним достаточно поправить текст (уровни 0–2);
   если в админке только «изменить число пунктов» или «изменить текст под дизайн», а без админки есть подходящий лучше, — он, с пометкой «нужен дизайн» */
/* решено: считаем, что в админке есть всё — «в админке или нет» на выбор не влияет. Берём самый низкий уровень (меньше всего правок текста) */
const bestOf = c => c.reduce((a, x) => !a || lv(x) < lv(a) ? x : a, null);
/* маска сценария: пустой блок показывает пример своей роли — серым в «Тексте» и в шаблоне в «Шаблонах»; на страницу и в выгрузку не идёт */
G.isEmpty = b => !String(b.text || '').trim();
G.ghostText = (role, sc) => { const name = role.name.split(':')[0];
  if (role.example) return role.example.replace(/\[кнопка\] ([^|\n]+?) \| \S+/g, '[кнопка] $1');
  if (role.id === 'hero') return `[h1] Заголовок страницы\n${role.meaning ? role.meaning[0].toUpperCase() + role.meaning.slice(1) : 'Подзаголовок'}${sc.button ? '\n[кнопка] ' + sc.button : ''}`;
  if (role.id === 'cta') return `[h2] ${name}\n${role.meaning || ''}${sc.button ? '\n[кнопка] ' + sc.button : ''}`;
  if (role.items) return `[h2] ${name}\n- Пункт — ${role.meaning || 'пояснение'}\n- Пункт — пояснение\n- Пункт — пояснение`;
  return `[h2] ${name}\n${role.meaning ? role.meaning[0].toUpperCase() + role.meaning.slice(1) + '.' : 'Текст блока.'}`; };
G.ghostBlock = (b, page) => ({...b, text: G.ghostText(G.roleOf(G.scenario(page.scenario), b.role), G.scenario(page.scenario)), _src: null, _srcFor: null});
/* подбор шаблонов на всю страницу сразу: у каждого блока — шаблоны, где текст встаёт почти так же, как в лучшем;
   из них выбирается сочетание, где соседние блоки разного вида (карточки — список — шахматка) и меньше всего правок текста.
   Спикеры — сначала люди с фото. Закреплённый автором шаблон не меняется. page.seed перебирает равные варианты («Другой дизайн») */
/* макет = семейство шаблонов: тот же тип и вид, а количество пунктов, кнопки, сторона картинки — параметры.
   Сборка и автор выбирают макет, а вариант под текст подбирает код (G.variant) */
const VARK = ['n', 'pos', 'btn', 'role', 'text', 'sub'];
G.famOf = t => { if (!t) return ''; if (t.component || !t.ctor) return t.id; const p = {...t.ctor.p}; VARK.forEach(k => delete p[k]); if (/^(I|нет)$/.test(p.media || '') || !p.media) delete p.ratio; if (p.title === 'да') delete p.title; if (p.media === 'нет' && (t.ctor.type || t.type) === 'Шаги') delete p.media;
  return (t.ctor.type || t.type) + '|' + t.layout + '|' + Object.keys(p).sort().map(k => k + '=' + p[k]).join(','); };
G.family = t => { const f = G.famOf(t); return G.tpls().filter(x => G.famOf(x) === f); };
G.variant = (b, t, page) => { if (!t || !b) return t; const V = G.family(t); if (V.length < 2) return t;
  /* сколько пунктов — столько в варианте; кнопок — сколько есть у раздела (лишняя кнопка — пустое место) */
  const S = G.src(b), cnt = S.items.length, btns = (String(b.text || '').match(/^\[(кнопка|ссылка|button|btn|link)\]/gim) || []).length;
  const dn = x => x.items && cnt ? Math.abs((x.items.n || 0) - cnt) : 0, nb = x => Math.abs((x.fields || []).filter(f => f.role === 'btn').length - btns);
  const r = V.map(x => { try { return {t: x, ...G.score(b, x, page)}; } catch (err) { return {t: x, tier: 9, score: -1e9}; } })
    .sort((a, c) => (a.tier || 0) - (c.tier || 0) || (a.lostN || 0) - (c.lostN || 0) || dn(a.t) - dn(c.t) || (a.flat || 0) - (c.flat || 0) || (c.score || 0) - (a.score || 0) || nb(a.t) - nb(c.t) || (a.over || 0) - (c.over || 0) || (c.t.id === t.id) - (a.t.id === t.id));
  return r[0].t; };
G.autoPick = (page, force) => {
  const seed = page.seed || 0, hash = t => { let h = seed * 7919; for (const ch of t) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h % 1000 / 1000; };
  const steps = [];
  for (const [bi, b0] of page.blocks.entries()) {
    if (b0.role === 'unparsed') continue;
    /* закреплён автором или выбран сборкой до текста (tplHold) — не меняется, пока автор не поправит текст */
    if ((b0.tplLock || b0.tplHold) && !force && G.tpl(b0.tpl)) { steps.push({b0, opts: [{id: b0.tpl, view: G.viewOf(G.tpl(b0.tpl)), cost: 0}]}); continue; }
    const b = G.isEmpty(b0) ? G.ghostBlock(b0, page) : b0, c = G.candidates(b, page), best = bestOf(c);
    if (!best) { steps.push({b0, opts: [{id: null, view: '', cost: 0}]}); continue; }
    const fixed = b.role === 'content' || G.tpl(best.t.id).component, ppl = b.role === 'speakers' || G.isPeople(b);
    /* программа со временем — шаги со временем, а не карточки или шахматка */
    const its = G.src(b).items, timed = its.length >= 2 && its.filter(x => /^\s*\d{1,2}[:.]\d{2}/.test(x.title || x.text || '')).length * 2 >= its.length;
    const pool = fixed ? [best] : [...new Map([...c.filter(x => lv(x) <= lv(best)), ...G.rank(b, page).filter(x => lv(x) <= lv(best) + (lv(best) <= 1 ? 1 : 0) && !G.tpl(x.t.id).component)].map(x => [x.t.id, x])).values()].slice(0, 14);
    steps.push({b0, opts: pool.map(x => ({id: x.t.id, view: G.viewOf(x.t), role: b0.role, cost: (lv(x) - lv(best)) * 2 + (c.includes(x) ? 0 : 0.3) + (timed ? (x.t.layout === 'program' ? 0 : x.t.layout === 'timeline' ? 1.5 : 4) : 0) + (ppl ? (x.t.layout === 'people' ? -Math.min(2, (lv(x) - lv(best)) * 2) : 3) : 0) + (seed ? hash(bi + G.famOf(x.t)) * 0.9 : (x === best ? 0 : 0.05))
      /* вид из плана сборки: другой вид — дороже, если он не в списке «тоже подойдёт» */
      + (b0.view && G.viewOf(x.t) !== b0.view && !(b0.alt || []).includes(G.viewOf(x.t)) ? 1.5 : 0)}))});
  }
  /* соседи: тот же шаблон — дорого, тот же вид — заметно (кроме вопросов, формы, баннера) */
  /* ритм: два тяжёлых раздела подряд (карточки, шахматка, галерея, видео) — чуть дороже, чем тяжёлый и лёгкий */
  const HEAVY = new Set(['cards', 'chess', 'gallery', 'media']);
  /* программа по дням — блоки подряд одного макета, это одна программа: соседство не штрафуем */
  const pair = (a, z) => a.role === 'program' && z.role === 'program' ? 0 : (HEAVY.has(a.view) && HEAVY.has(z.view) ? 1 : 0) + (a.id && G.famOf(G.tpl(a.id)) === G.famOf(G.tpl(z.id)) ? 5 : 0) + (a.view && a.view === z.view && !['faq', 'form', 'banner', 'other'].includes(a.view) ? 3 : 0);
  let row = steps.length ? steps[0].opts.map(o => ({c: o.cost, from: -1})) : [];
  const back = [row];
  for (let k = 1; k < steps.length; k++) { const P = steps[k - 1].opts;
    row = steps[k].opts.map(o => { let bestC = Infinity, from = 0; P.forEach((q, qi) => { const v = back[k - 1][qi].c + pair(q, o); if (v < bestC) { bestC = v; from = qi; } }); return {c: bestC + o.cost, from}; });
    back.push(row); }
  if (!steps.length) return;
  let k = steps.length - 1, at = back[k].reduce((m, x, xi, A) => x.c < A[m].c ? xi : m, 0);
  for (; k >= 0; k--) { const {b0, opts} = steps[k]; let nt = opts[at].id;
    /* вариант макета под текст: столько пунктов, сколько есть, кнопки — по действию */
    if (nt) { const v = G.variant(G.isEmpty(b0) ? G.ghostBlock(b0, page) : b0, G.tpl(nt), page); if (v) nt = v.id; }
    if (nt !== b0.tpl) { b0.tpl = nt; b0.values = null; } at = back[k][at].from; }
  G.alternate(page);
};
/* картинка меняет сторону: раздел с картинкой сбоку ставит её с другой стороны, чем предыдущий такой раздел */
G.alternate = page => { let last = '';
  for (const b of page.blocks) { const t = G.tpl(b.tpl), pos = t && t.ctor && t.ctor.p && t.ctor.p.pos; if (!t || !/^(Lt|Rt)$/.test(pos || '') || !t.media) continue;
    const want = last === 'Lt' ? 'Rt' : last === 'Rt' ? 'Lt' : pos;
    if (want !== pos) { const same = x => Object.keys({...x.ctor.p, ...t.ctor.p}).every(k => k === 'pos' || String(x.ctor.p[k]) === String(t.ctor.p[k]));
      const m = G.family(t).find(x => x.ctor && x.ctor.p.pos === want && same(x)); if (m) { b.tpl = m.id; b.values = null; last = want; continue; } }
    last = pos; } };
/* шаблоны, которых не хватает: ТЗ дизайнерам (служебное «Не разобрано» не считается) */
G.missing = page => page.blocks.filter(b => b.role !== 'unparsed' && !G.isEmpty(b)).filter(b => { const t = G.tpl(b.tpl); if (!t) return true; if (!G.isLive(t)) return true; return (G.score(b, t, page).tier || 0) >= 3; }).map(b => ({b, t: G.tpl(b.tpl), role: G.roleOf(G.scenario(page.scenario), b.role).name, need: G.blockSummary(b), best: G.rank(b, page)[0]}));
})();
