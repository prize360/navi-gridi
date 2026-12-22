/* Гриди — схема страницы (wireframe) из шаблонов и текста */
'use strict';
(() => {
const G = window.Gridi, e = G.esc;

const FAM = {
  split: 'split', listsplit: 'split', quote: 'split', wide: 'wide', center: 'center', ctgal: 'center', bannerct: 'center', promo: 'center', pull: 'pull',
  bg: 'bg', stack: 'stack', text: 'stack', lead: 'stack', body: 'stack', twocol: 'twocol', callout: 'callout', ctatext: 'callout', figure: 'figure',
  grid: 'grid', gridct: 'grid', people: 'grid', stats: 'grid', logos: 'grid', cols: 'grid',
  program: 'rows', timeline: 'rows', olist: 'rows', table: 'table', tablec: 'table', faq: 'faq', faqsplit: 'faq',
  gallery: 'gal', gal: 'gal', mosaic: 'gal', carousel: 'gal',
  navihero: 'navihero', naviform: 'form', naviprog: 'prog', navifcta: 'center',
};
const hTag = f => (/^h1$/i.test(f.k) || f.label === 'H1') ? 'h1' : (/h2/i.test(f.k) || f.label === 'H2') ? 'h2' : 'h3';
const paras = s => String(s || '').split(/\n+/).filter(Boolean).map(p => `<p>${e(p)}</p>`).join('');
const empty = f => `<span class="wf-empty wf-miss" title="Пустое поле: заполните или выберите шаблон без него">${e(f.label)} — пусто</span>`;

const media = (t, img, opts = {}) => {
  const m = t.media; if (!m) return '';
  const ratio = (m.ratio || '1:1').split(':'), ar = `${ratio[0]} / ${ratio[1] || 1}`;
  const cls = `wf-media wf-m-${m.kind}${opts.small ? ' wf-m-sm' : ''}`;
  if (m.kind === 'icon') return `<div class="${cls}${img && img.svg ? ' wf-has-ic' + (img.auto ? ' wf-ic-auto' : '') : ''}" data-img="${opts.key || 'main'}" title="${img && img.name ? e(img.name) + (img.auto ? ' — подобрана автоматически' : '') : 'Иконка'}">${img && img.svg ? img.svg : ''}</div>`;
  if (img && img.data) return `<div class="${cls}" style="aspect-ratio:${m.kind === 'photo' ? '1/1' : ar}" data-img="${opts.key || 'main'}"><img src="${img.data}" alt="${e(img.alt || '')}"></div>`;
  /* человек без фото — аватар с инициалами, а не пустая рамка */
  if (m.kind === 'photo' && opts.who) { const ini = String(opts.who).trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase(), hue = [...String(opts.who)].reduce((a, c) => a + c.charCodeAt(0), 0) % 6;
    return `<div class="${cls} wf-ava wf-ava-${hue}" style="aspect-ratio:1/1" data-img="${opts.key || 'main'}" aria-hidden="true"><span>${e(ini)}</span></div>`; }
  /* видео записи и карта места — свои заглушки: плеер с кнопкой и карта с меткой, а не серый прямоугольник */
  if (m.kind === 'video') return `<div class="${cls} wf-video" style="aspect-ratio:${ar}" data-img="${opts.key || 'main'}"><span class="wf-play" aria-hidden="true"></span><span>видео</span></div>`;
  if (m.kind === 'map') return `<div class="${cls} wf-map" style="aspect-ratio:${ar}" data-img="${opts.key || 'main'}"><span class="wf-pin" aria-hidden="true"></span><span>карта</span></div>`;
  const label = m.kind === 'photo' ? 'фото' : m.kind === 'logo' ? 'логотип' : (m.ratio || '');
  return `<div class="${cls}" style="aspect-ratio:${m.kind === 'photo' ? '1/1' : ar}" data-img="${opts.key || 'main'}"><span>${e(label)}${m.size && m.kind === 'img' ? ' · ' + m.size : ''}</span></div>`;
};
const field = (f, v, opts = {}) => { const out = field0(f, v, opts); return opts.path && out ? out.replace(/^<(\w+)/, `<$1 data-path="${opts.path}"`) : out; };
const field0 = (f, v, opts = {}) => {
  let x = v == null ? '' : String(v);
  /* грида статична: длиннее лимита — обрезается */
  if (f.max && f.role !== 'table' && f.role !== 'body' && x.length > f.max) x = x.slice(0, Math.max(1, f.max - 1)).trimEnd() + '…';
  if (f.role === 'num') return `<span class="wf-num">${e(x)}</span>`;
  /* кнопки шаблона — «до N»: пустая вторая кнопка не ошибка и не показывается */
  if (!x.trim() && f.role === 'btn' && /^b[2-9]$/.test(f.k)) return '';
  /* пустое поле: красное — только ядро (заголовок, число, метка шага, главная кнопка, единственный текст блока). Остальное «если есть»: пустое просто не показывается */
  if (!x.trim()) return opts.skipEmpty || !opts.core ? '' : empty(f);
  switch (f.role) {
    case 'title': return `<${hTag(f)} class="wf-${hTag(f)}">${e(x)}</${hTag(f)}>`;
    case 'lead': return `<div class="wf-lead">${paras(x)}</div>`;
    case 'text': case 'body': return `<div class="wf-text">${paras(x)}</div>`;
    case 'btn': return `<span class="wf-btn pv-btn">${e(x)}</span>`;
    case 'badge': return `<span class="wf-badge">${e(x)}</span>`;
    case 'mark': return `<b class="wf-mark">${e(x)}</b>`;
    case 'meta': return `<span class="wf-meta">${e(x)}</span>`;
    case 'qname': return `<b class="wf-qname">${e(x)}</b>`;
    case 'qcap': case 'cap': return `<span class="wf-meta">${e(x)}</span>`;
    case 'num2': return `<b class="wf-big">${e(x)}</b>`;
    case 'itemFull': return `<div class="wf-text"><p>${e(x)}</p></div>`;
    case 'table': return table(x);
    default: return `<div class="wf-text">${paras(x)}</div>`;
  }
};
const table = x => {
  const rows = String(x).split('\n').filter(l => l.includes('|')).map(l => l.split('|').map(c => c.trim()));
  if (!rows.length) return `<div class="wf-text">${paras(x)}</div>`;
  return `<div class="wf-tablewrap"><table class="wf-table"><thead><tr>${rows[0].map(c => `<th>${e(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(r => `<tr>${r.map(c => `<td>${e(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
};
const topHTML = (t, v, roles) => {
  const fs = (t.fields || []).filter(f => !roles || roles.includes(f.role));
  const btn = fs.filter(f => f.role === 'btn'), rest = fs.filter(f => f.role !== 'btn');
  const badges = rest.filter(f => f.role === 'badge').map(f => field(f, v.top[f.k], {path: 'top.' + f.k})).join('');
  const solo = rest.filter(f => f.role !== 'badge').length === 1, coreTop = f => f.role === 'title' || f.role === 'num' || (f.role === 'btn' && f.k === 'b1') || (solo && !t.items);
  const body = rest.filter(f => f.role !== 'badge').map(f => f.role === 'title' && v.head && !v.top[f.k] ? '' : field(f, v.top[f.k], {path: 'top.' + f.k, core: coreTop(f)})).join('');
  const bt = btn.map(f => field(f, v.top[f.k], {path: 'top.' + f.k, core: coreTop(f)})).join('');
  return (badges ? `<div class="wf-badges">${badges}</div>` : '') + body + (bt ? `<div class="wf-actions">${bt}</div>` : '');
};
const itemHTML = (t, it, i, imgs) => {
  const per = t.media && t.media.per;
  /* шаг с меткой: текст по желанию — пустой не показывается, если у шага есть заголовок */
  const opt = f => f.role === 'text' && (t.layout === 'people' || t.items.fields.some(x => x.role === 'mark')) && t.items.fields.some(x => x.role === 'title' && String(it[x.k] || '').trim());
  return `<div class="wf-item">${per ? media(t, imgs['i' + i], {key: 'i' + i, small: t.media.size === 'S', who: (t.items.fields.find(f => f.role === 'title') || {}).k ? it[t.items.fields.find(f => f.role === 'title').k] : ''}) : ''}<div class="wf-item-body">${t.items.fields.map(f => field(f, it[f.k], {path: `items.${i}.${f.k}`, skipEmpty: opt(f), core: (['title', 'num', 'mark'].includes(f.role) || t.items.fields.length === 1) && !t.items.fields.some(x => x !== f && String(it[x.k] || '').trim())})).join('')}</div></div>`;
};
const itemsHTML = (t, v, imgs, cls = '') => t.items ? `<div class="wf-items ${cls}" style="--cols:${t.cols || Math.min(3, (v.items || []).length || 1)}">${(() => { const its = [...(v.items || [])], n = t.items.any ? 0 : (t.items.n || 0); const extra = 0; /* пунктов меньше, чем в макете, — показываем сколько есть, без красных заглушек: вариант макета подбирает код */ return its.map((it, i) => itemHTML(t, it, i, imgs)).join('') + Array.from({length: extra}, (_, j) => `<div class="wf-item wf-item-miss"><div class="wf-item-body">${t.items.fields.filter(f => f.role !== 'num').map(f => empty(f).replace('<span', `<span data-path="items.${its.length + j}.${f.k}"`)).join('')}</div></div>`).join(''); })()}</div>` : '';

/* картинки блока для схемы; у иконок — выбранная или подобранная по словам */
G.wireImgs = (b, t) => {
  if (!t || !t.media) return b.images || {};
  if (t.media.kind !== 'icon') { const out = {}; Object.entries(b.images || {}).forEach(([k, v]) => { out[k] = v && v.lib && !v.data ? {...v, data: G.imgUrl(v.lib, t.media.ratio, t.media.size, t.media.kind), alt: v.alt || (G.imgOf(v.lib) || {}).alt || ''} : v; }); return out; }
  const out = {...(b.images || {})}, keys = t.media.per && t.items ? Array.from({length: Math.max(t.items.n || 0, G.src(b).items.length)}, (_, i) => 'i' + i) : ['main'];
  keys.forEach(k => { const r = G.iconFor(b, k); if (r) out[k] = {...(out[k] || {}), svg: r.ic.svg, name: r.ic.name, auto: r.auto}; });
  return out;
};
G.wireBlock = (t, v, imgs = {}) => {
  if (!t) return `<section class="wf wf-none"><div class="wf-empty">Шаблон не выбран</div></section>`;
  v = v || {top: {}, items: []};
  const fam = FAM[t.layout] || 'generic', m = media(t, imgs.main, {key: 'main'}), rev = t.reverse ? ' wf-rev' : '';
  let inner;
  switch (fam) {
    case 'split': inner = `<div class="wf-split${rev}"><div class="wf-col">${topHTML(t, v)}${itemsHTML(t, v, imgs, 'wf-list')}</div>${t.media && !t.media.per ? `<div class="wf-col wf-col-m">${m}</div>` : ''}</div>`; break;
    case 'wide': inner = `<div class="wf-stack">${topHTML(t, v)}</div>${m}`; break;
    case 'center': inner = `<div class="wf-center">${topHTML(t, v)}</div>${t.media && !t.media.per ? m : ''}${itemsHTML(t, v, imgs, 'wf-grid')}`; break;
    case 'pull': inner = `<div class="wf-pull">${t.media && !t.media.per ? m : ''}<div>${topHTML(t, v)}</div></div>`; break;
    case 'bg': inner = `<div class="wf-bg">${m}<div class="wf-bg-text">${topHTML(t, v)}</div></div>`; break;
    case 'twocol': inner = `<div class="wf-twocol"><div>${topHTML(t, v, ['title'])}</div><div>${topHTML(t, v, ['lead', 'text', 'body', 'btn'])}</div></div>`; break;
    case 'callout': inner = `<div class="wf-callout">${m}<div>${topHTML(t, v)}</div></div>`; break;
    case 'figure': inner = `<figure class="wf-figure">${m}<figcaption>${topHTML(t, v)}</figcaption></figure>`; break;
    case 'grid': inner = `${(t.fields || []).length ? `<div class="wf-stack">${topHTML(t, v)}</div>` : ''}${t.media && !t.media.per ? m : ''}${itemsHTML(t, v, imgs, 'wf-grid wf-' + t.layout)}`; break;
    case 'rows': inner = `${topHTML(t, v)}${itemsHTML(t, v, imgs, 'wf-rows wf-' + t.layout)}`; break;
    case 'table': inner = topHTML(t, v); break;
    case 'faq': inner = `${topHTML(t, v)}<div class="wf-faq">${(v.items || []).map(it => { const [q, a] = t.items.fields; return `<details><summary>${e(it[q.k] || q.label)}</summary>${field(a, it[a.k])}</details>`; }).join('')}</div>`; break;
    case 'gal': inner = `${topHTML(t, v)}${t.items ? itemsHTML(t, v, imgs, 'wf-grid wf-gal wf-' + t.layout) : m}`; break;
    case 'navihero': inner = `<div class="wf-navihero">${topHTML(t, v, ['title'])}<div class="wf-badges">${field((t.fields || []).find(f => f.role === 'badge') || {role: 'badge', label: 'Бейджи'}, v.top.badge || '', {skipEmpty: true})}<span class="wf-chip">Поделиться</span></div>${topHTML(t, v, ['btn'])}</div>`; break;
    case 'form': inner = `<div class="wf-formbox"><div>${topHTML(t, v, ['title', 'text', 'lead'])}</div><div class="wf-form"><span class="wf-input">Имя</span><span class="wf-input">Телефон или почта</span>${topHTML(t, v, ['btn'])}</div></div>`; break;
    case 'prog': inner = `${topHTML(t, v, ['title'])}${itemsHTML(t, v, imgs, 'wf-rows wf-program')}${topHTML(t, v, ['btn'])}`; break;
    default: inner = `${topHTML(t, v)}${t.media && !t.media.per ? m : ''}${itemsHTML(t, v, imgs, 'wf-grid')}`;
  }
  const hl = v.headLvl === 'h3' ? 'h3' : 'h2', head = v.head ? `<${hl} class="wf-${hl}" data-path="head">${e(v.head)}</${hl}>` : '';
  return `<section class="wf wf-f-${fam}">${head}${inner}</section>`;
};

/* стили схемы: в приложении и в выгрузке wireframe.html */
G.WIRE_CSS = `
/* стиль шаблонов админки — названия переменных как токены дизайн-системы (sdds), значения — по макету «Шаблоны» */
.wf-page{container-type:inline-size;--surface-solid-primary:#f4f4f4;--surface-solid-card:#fff;--surface-solid-tertiary:#e6e6e6;--text-primary:#080808;--text-secondary:#737373;--outline-solid-primary:#e0e0e0;--border-radius-s:8px;--border-radius-l:16px;--wf-media:#c4c4c4;--wf-ink:var(--text-primary);--wf-mute:var(--text-secondary);--wf-line:var(--outline-solid-primary);--wf-fill:var(--surface-solid-primary);--wf-acc:var(--text-primary);font:14px/1.45 "Onest",system-ui,sans-serif;color:var(--wf-ink);background:var(--surface-solid-card)}
.wf-page *{box-sizing:border-box}
.wf{padding:48px 48px;display:flex;flex-direction:column;gap:24px}
.wf p{margin:0 0 .6em}.wf p:last-child{margin:0}
.wf h1,.wf h2,.wf h3{margin:0;letter-spacing:-.015em;line-height:1.15;text-wrap:balance}
.wf-h1{font-size:40px;font-weight:500;line-height:1.1}.wf-h2{font-size:28px;font-weight:500}.wf-h3{font-size:18px;font-weight:500;line-height:1.25}
.wf-lead{font-size:14px;font-weight:500;color:var(--wf-mute);max-width:52ch}.wf-text{max-width:68ch;font-size:13px}.wf-text p{white-space:pre-line}
.wf-meta{color:var(--wf-ink);font-size:14px;display:block}.wf-qname{display:block;font-weight:600}
.wf-badges{display:flex;gap:6px;flex-wrap:wrap}.wf-badge,.wf-chip{font-size:11px;padding:3px 10px;border-radius:99px;background:var(--surface-solid-tertiary);color:var(--wf-ink)}
.wf-actions{display:flex;gap:10px;flex-wrap:wrap}.wf-btn{display:inline-flex;align-items:center;height:36px;padding:0 16px;border-radius:var(--border-radius-s);background:var(--wf-acc);color:#fff;font-size:13px;font-weight:600}.wf-btn+.wf-btn{background:var(--surface-solid-tertiary);color:var(--wf-ink);box-shadow:none}
.wf-item .wf-btn{height:32px;padding:0 12px;background:var(--surface-solid-primary);color:var(--wf-ink);align-self:flex-start}
.wf-cut{color:inherit}
.wf-miss{color:#c62828!important;border-color:#e57373!important;background:#fff1f1}.wf-item-miss{outline:1.5px dashed #e57373;outline-offset:4px;border-radius:8px}.wf-m-icon svg{width:100%;height:100%;display:block}.wf-m-icon.wf-has-ic{background:none!important}.wf-ic-auto{opacity:.75}.wf-empty{display:inline-block;color:#b0b7b2;border:1px dashed #c9cfca;border-radius:6px;padding:2px 8px;font-size:12px}
.wf-media{width:100%;background:var(--wf-media);border-radius:0;display:flex;align-items:center;justify-content:center;overflow:hidden;color:var(--wf-mute);font-size:12px}
.wf-media img{width:100%;height:100%;object-fit:cover;display:block}
.wf-m-icon{width:36px;height:36px;border-radius:var(--border-radius-s);background:var(--wf-media);flex:none}
.wf-m-photo{width:72px;border-radius:50%;flex:none}.wf-video{position:relative;display:grid;place-items:center;background:#1d1d1f!important;color:#fff;border-radius:var(--border-radius-l)}.wf-video>span:last-child{position:absolute;bottom:12px;left:16px;font-size:12px;opacity:.7}.wf-play{width:64px;height:64px;border-radius:50%;background:rgba(255,255,255,.18);position:relative}.wf-play::after{content:'';position:absolute;left:26px;top:20px;border-style:solid;border-width:12px 0 12px 20px;border-color:transparent transparent transparent #fff}.wf-map{position:relative;display:grid;place-items:center;background:repeating-linear-gradient(0deg,#e9ecef 0 1px,transparent 1px 32px),repeating-linear-gradient(90deg,#e9ecef 0 1px,transparent 1px 32px),#f6f7f8!important;border-radius:var(--border-radius-l)}.wf-map>span:last-child{position:absolute;bottom:12px;left:16px;font-size:12px;color:#737373}.wf-pin{width:22px;height:22px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#21a038;box-shadow:0 0 0 6px rgba(33,160,56,.18)}.wf-grid .wf-mark{display:block;font-size:12px;font-weight:600;color:var(--wf-acc,#21a038);margin-bottom:4px}.wf-ava{display:grid;place-items:center;font-weight:600;font-size:22px;letter-spacing:.02em;color:#fff}.wf-ava-0{background:#21a038}.wf-ava-1{background:#2a72f8}.wf-ava-2{background:#7d4ce8}.wf-ava-3{background:#e8813a}.wf-ava-4{background:#16a5b8}.wf-ava-5{background:#5a6b7d}.wf-m-logo{border-radius:8px}
.wf-m-sm{max-width:120px}
.wf-split{display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:center}.wf-rev .wf-col-m{order:-1}
.wf-col{display:flex;flex-direction:column;gap:16px}
.wf-stack,.wf-center{display:flex;flex-direction:column;gap:14px}.wf-center{align-items:center;text-align:center}.wf-center .wf-lead{margin:0 auto}
.wf-twocol{display:grid;grid-template-columns:1fr 2fr;gap:40px}
.wf-pull{display:flex;gap:24px;align-items:flex-start;border-left:4px solid var(--wf-ink);padding-left:24px}.wf-pull .wf-lead{font-size:21px;font-style:italic}
.wf-bg{position:relative;border-radius:0;overflow:hidden}.wf-bg .wf-media{border-radius:0;min-height:260px}.wf-bg-text{position:absolute;inset:auto 0 0 0;padding:28px;background:linear-gradient(transparent,rgba(244,244,244,.9) 35%);display:flex;flex-direction:column;gap:12px}
.wf-callout{display:flex;gap:16px;background:var(--wf-fill);border-radius:var(--border-radius-l);padding:24px}.wf-callout>div{display:flex;flex-direction:column;gap:10px}
.wf-figure{margin:0;display:flex;flex-direction:column;gap:8px}
.wf-items{display:grid;gap:16px}
.wf-grid{grid-template-columns:repeat(var(--cols,3),minmax(0,1fr))}
.wf-item{display:flex;flex-direction:column;gap:10px;min-width:0}.wf-item-body{display:flex;flex-direction:column;gap:6px}
.wf-grid>.wf-item{background:var(--wf-fill);border-radius:var(--border-radius-l);padding:20px}
/* карточки с картинкой — без подложки, как в шаблонах админки; с иконкой и текстом — белые карточки */
.wf-grid>.wf-item:has(>.wf-media:not(.wf-m-icon):not(.wf-m-photo)){background:none;padding:0;border-radius:0}
.wf-people>.wf-item{background:none;padding:0}.wf-people[style*="--cols:1"]>.wf-item{display:grid;grid-template-columns:auto minmax(0,1fr);gap:24px;align-items:center;max-width:720px}.wf-stats>.wf-item{background:none;border-top:2px solid var(--wf-ink);border-radius:0;padding:12px 0 0}
.wf-big{font-size:40px;font-weight:500;line-height:1}
.wf-gal>.wf-item{background:none;padding:0}.wf-gal>.wf-item .wf-media{border-radius:0}
.wf-mosaic{grid-template-columns:2fr 1fr 1fr}.wf-mosaic>.wf-item:first-child{grid-row:span 2}
.wf-carousel{grid-auto-flow:column;grid-template-columns:none;grid-auto-columns:calc(33% - 10px);overflow:hidden}
.wf-list{grid-template-columns:1fr}.wf-list>.wf-item{border-top:1px solid var(--wf-line);padding-top:12px}
.wf-rows{grid-template-columns:1fr;gap:0}.wf-rows>.wf-item{flex-direction:row;border-top:1px solid var(--wf-line);padding:14px 0}.wf-rows .wf-item-body{display:grid;grid-template-columns:120px 1fr;gap:4px 16px;width:100%}.wf-rows .wf-item-body>:nth-child(n+3){grid-column:2}
.wf-olist .wf-item-body{grid-template-columns:1fr}.wf-num{font-weight:500;font-size:16px;color:var(--wf-ink)}.wf-mark{display:block;font-weight:500;font-size:18px;line-height:1.25}
.wf-faq details{border-top:1px solid var(--wf-line);padding:14px 0}.wf-faq summary{font-weight:500;cursor:pointer}.wf-faq details .wf-text{padding-top:8px}
.wf-tablewrap{overflow:auto}.wf-table{border-collapse:collapse;width:100%;font-size:14px}.wf-table th,.wf-table td{border-bottom:1px solid var(--wf-line);padding:8px 10px;text-align:left;vertical-align:top}.wf-table th{font-weight:600;background:var(--wf-fill)}
.wf-navihero{display:flex;flex-direction:column;gap:14px;padding:12px 0}
.wf-formbox{display:grid;grid-template-columns:1fr 1fr;gap:32px;background:var(--wf-fill);border-radius:var(--border-radius-l);padding:28px}.wf-formbox>div{display:flex;flex-direction:column;gap:12px}
.wf-form{display:flex;flex-direction:column;gap:10px}.wf-input{display:block;background:var(--surface-solid-card);border-radius:var(--border-radius-s);padding:11px 14px;color:var(--wf-mute);font-size:14px}
@container (max-width:900px){
 .wf{padding:40px 32px}.wf-h1{font-size:34px}.wf-h2{font-size:26px}
 .wf-grid:not([style*="--cols:1"]){grid-template-columns:repeat(2,minmax(0,1fr))}.wf-carousel{grid-auto-columns:45%}
 .wf-stats{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@container (max-width:600px){
 .wf{padding:28px 16px}.wf-h1{font-size:28px}.wf-h2{font-size:22px}
 .wf-split,.wf-twocol,.wf-formbox{grid-template-columns:1fr}.wf-rev .wf-col-m{order:0}
 .wf-grid,.wf-grid:not([style*="--cols:1"]){grid-template-columns:1fr}.wf-gal,.wf-stats,.wf-logos{grid-template-columns:repeat(2,minmax(0,1fr))}
 .wf-mosaic{grid-template-columns:1fr 1fr}.wf-carousel{grid-auto-columns:75%}
 .wf-rows .wf-item-body{grid-template-columns:1fr}.wf-rows .wf-item-body>:nth-child(n+3){grid-column:1}
}`;
})();
