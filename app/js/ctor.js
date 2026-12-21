/* Гриди — конструктор шаблона: тип → параметры, которые меняют вид → превью и паспорт */
'use strict';
(() => {
const G = window.Gridi, e = G.esc;

/* параметры каждого типа: только то, что видно в превью и влияет на подбор */
const P = {
  pos: (o) => ({k: 'pos', label: 'Расположение', opts: o}),
  media: (o) => ({k: 'media', label: 'Медиа', opts: o}),
  count: (a, z) => ({k: 'n', label: 'Сколько', opts: Array.from({length: z - a + 1}, (_, i) => String(a + i))}),
  bool: (k, label) => ({k, label, opts: ['нет', 'да']}),
  btn: (z) => ({k: 'btn', label: 'Кнопки', opts: Array.from({length: z + 1}, (_, i) => String(i))}),
};
const MEDIA = {'нет': null, 'L': {kind: 'img', size: 'L'}, 'M': {kind: 'img', size: 'M'}, 'S': {kind: 'img', size: 'S'}, 'I': {kind: 'icon'}, 'A': {kind: 'photo'}};
const RATIO = {k: 'ratio', label: 'Соотношение картинки', opts: ['16:9', '21:9', '3:2', '4:3', '1:1', '3:4', '9:16'], when: p => ['L', 'M', 'S'].includes(p.media)};
const med = (p, per) => { const m = MEDIA[p.media]; if (!m) return null; const o = {...m}; if (o.kind === 'img') o.ratio = p.ratio; if (per) o.per = true; return o; };
const F = (k, label, max, role) => ({k, label, max, role});
const TYPES = {
  /* строка фактов — дата, время, место одной строкой под H1, отдельно от подзаголовка */
  'Первый экран': {params: [P.pos(['Lt', 'Rt', 'Ct', 'Bg']), P.media(['L', 'I', 'нет']), RATIO, P.bool('badge', 'Бейдж'), P.bool('meta', 'Строка фактов'), P.bool('sub', 'Подзаголовок'), P.btn(2)],
    def: {pos: 'Lt', media: 'L', ratio: '16:9', badge: 'нет', meta: 'нет', sub: 'да', btn: '1'},
    build: p => ({layout: p.pos === 'Bg' ? 'bg' : p.pos === 'Ct' ? 'center' : 'split', reverse: p.pos === 'Rt', media: med(p.pos === 'Bg' && p.media === 'нет' ? {...p, media: 'L'} : p),
      fields: [p.badge === 'да' && F('badge', 'Бейдж', 20, 'badge'), F('h1', 'H1', 60, 'title'), p.meta === 'да' && F('meta', 'Факты', 60, 'meta'), p.sub === 'да' && F('sub', 'Подзаголовок', 140, 'lead'), ...btns(p)]})},
  /* регистрация — повтор даты и места рядом с кнопками; заголовок раздела — отдельной строкой над шаблоном, как везде */
  'Регистрация': {params: [P.pos(['Ct', 'Lt', 'Rt', 'Bg']), P.media(['нет', 'L', 'I']), RATIO, P.bool('meta', 'Строка фактов'), P.bool('text', 'Текст'), P.btn(2)],
    def: {pos: 'Ct', media: 'нет', ratio: '4:3', meta: 'да', text: 'да', btn: '1'},
    build: p => ({layout: p.pos === 'Bg' ? 'bg' : p.pos === 'Ct' ? 'center' : 'split', reverse: p.pos === 'Rt', media: med(p.pos === 'Bg' && p.media === 'нет' ? {...p, media: 'L'} : p),
      fields: [p.meta === 'да' && F('meta', 'Дата и место', 60, 'meta'), p.text === 'да' && F('t', 'Текст', 200, 'lead'), ...btns(p)]})},
  'Заголовок': {params: [P.pos(['Lt', 'Ct']), {k: 'lvl', label: 'Уровень', opts: ['H2', 'H3']}, P.bool('sub', 'Подзаголовок'), P.btn(2)],
    def: {pos: 'Lt', lvl: 'H2', sub: 'нет', btn: '0'},
    build: p => ({heading: true, layout: p.pos === 'Ct' ? 'center' : 'stack', fields: [F(p.lvl.toLowerCase(), p.lvl, 60, 'title'), p.sub === 'да' && F('sub', 'Подзаголовок', 140, 'lead'), ...btns(p)]})},
  'Текст': {params: [P.pos(['Lt', 'Ct']), {k: 'size', label: 'Размер текста', opts: ['обычный', 'крупный']}, P.btn(2)],
    def: {pos: 'Lt', size: 'обычный', btn: '0'},
    build: p => ({layout: p.size === 'крупный' ? 'promo' : p.pos === 'Ct' ? (+p.btn ? 'bannerct' : 'center') : 'stack', fields: [F('t', 'Текст', p.size === 'крупный' ? 100 : 300, p.size === 'крупный' ? 'title' : 'text'), ...btns(p)]})},
  'Шахматка': {params: [P.pos(['Lt', 'Rt']), P.media(['L', 'M', 'S']), RATIO, P.count(0, 6), P.bool('sub', 'Текст'), P.btn(2)],
    def: {pos: 'Lt', media: 'L', ratio: '16:9', n: '0', sub: 'да', btn: '0'},
    build: p => ({layout: p.pos === 'Bg' ? 'bg' : +p.n ? 'listsplit' : 'split', reverse: p.pos === 'Rt', media: med(p),
      fields: [p.sub === 'да' && F('t', 'Текст', 300, 'text'), ...btns(p)], items: +p.n ? {n: +p.n, fields: [F('h', 'H3', 30, 'title'), F('t', 'Текст', 60, 'text')]} : null})},
  'Карточки': {params: [P.count(2, 8), P.media(['нет', 'I', 'S', 'M', 'L']), RATIO, P.bool('text', 'Текст'), P.bool('ibtn', 'Кнопка у каждой')],
    def: {n: '3', media: 'M', ratio: '3:2', text: 'да', ibtn: 'нет'},
    build: p => ({layout: 'grid', cols: Math.min(+p.n, 4), media: med(p, true),
      items: {n: +p.n, fields: [F('h', 'H3', 30, 'title'), p.text === 'да' && F('t', 'Текст', 100, 'text'), p.ibtn === 'да' && F('b', 'Кнопка', 20, 'btn')].filter(Boolean)}})},
  'Список': {params: [P.count(2, 8)], def: {n: '5'},
    build: p => ({layout: 'olist', items: {n: +p.n, fields: [F('t', 'Пункт', 160, 'itemFull')]}})},
  'Цифры': {params: [P.count(2, 6)], def: {n: '3'},
    build: p => ({layout: 'stats', cols: Math.min(+p.n, 4), items: {n: +p.n, fields: [F('n', 'Число', 10, 'num2'), F('t', 'Подпись', 60, 'text')]}})},
  'Цитата': {params: [P.bool('photo', 'Фото')], def: {photo: 'нет'},
    build: p => ({layout: p.photo === 'да' ? 'quote' : 'pull', media: p.photo === 'да' ? MEDIA.A : null, fields: [F('q', 'Цитата', 300, 'lead'), F('name', 'Имя', 30, 'qname'), F('cap', 'Должность', 60, 'qcap')]})},
  'Галерея': {params: [P.count(1, 6), P.media(['M', 'L']), RATIO, P.bool('cap', 'Подписи')],
    def: {n: '3', media: 'M', ratio: '4:3', cap: 'нет'},
    build: p => +p.n === 1 ? {layout: 'figure', media: med(p), fields: p.cap === 'да' ? [F('cap', 'Подпись', 140, 'cap')] : []}
      : {layout: 'gal', cols: Math.min(+p.n, 3), media: med(p, true), items: {n: +p.n, fields: p.cap === 'да' ? [F('cap', 'Подпись', 60, 'itemFull')] : []}}},
  'Шаги': {params: [P.count(2, 8), {k: 'mark', label: 'Метка шага', opts: ['номер', 'время', 'дата']}, P.media(['нет', 'I', 'S']), RATIO, P.bool('title', 'Заголовок шага'), P.bool('text', 'Текст')],
    def: {n: '4', mark: 'номер', media: 'нет', ratio: '1:1', title: 'да', text: 'да'},
    build: p => ({layout: p.mark === 'время' ? 'program' : p.mark === 'дата' ? 'timeline' : 'grid', cols: Math.min(+p.n, 4), media: med(p, true),
      /* метка шага — короткий текст: время, дата или «Шаг 1»; нет в пункте — Гриди ставит «Шаг N» */
      items: {n: +p.n, style: 'steps', fields: [p.mark === 'номер' ? F('num', 'Номер', 0, 'num') : F('m', 'Метка', 12, 'mark'),
        p.title === 'да' && F('h', 'Заголовок', p.mark === 'время' ? 140 : 40, 'title'),
        p.text === 'да' && F('t', 'Текст', 140, 'text')].filter(Boolean)}})},
  'Люди': {params: [P.count(2, 8), P.bool('role', 'Должность'), P.bool('text', 'Описание')], def: {n: '3', role: 'да', text: 'да'},
    build: p => ({layout: 'people', cols: Math.min(+p.n, 4), media: {kind: 'photo', per: true},
      items: {n: +p.n, fields: [F('name', 'Имя', 25, 'title'), p.role === 'да' && F('h', 'Должность', 40, 'meta'), p.text === 'да' && F('t', 'Описание', 80, 'text')].filter(Boolean)}})},
  'Врезка': {params: [P.bool('icon', 'Иконка'), P.btn(1)], def: {icon: 'да', btn: '0'},
    build: p => ({layout: +p.btn ? 'ctatext' : 'callout', media: p.icon === 'да' ? MEDIA.I : null, fields: [F('t', 'Текст', 300, 'text'), ...btns(p)]})},
};
function btns(p) { return Array.from({length: +p.btn || 0}, (_, i) => F('b' + (i + 1), 'Кнопка ' + (i + 1), 20, 'btn')); }
G.CTOR_TYPES = Object.keys(TYPES); G.CTOR_DEF = TYPES;

/* название по параметрам */
const nameOf = (type, p, t) => {
  const part = [type];
  if (p.lvl) part.push(p.lvl);
  if (p.pos) part.push(p.pos);
  if (p.size === 'крупный') part.push('Крупный');
  if (p.n && (+p.n > 1 || type === 'Шахматка' && +p.n > 0)) part.push('X' + p.n);
  if (p.media && p.media !== 'нет') part.push(p.media + (['L', 'M', 'S'].includes(p.media) && p.ratio ? p.ratio.replace(':', 'x') : ''));
  if (p.photo === 'да') part.push('A');
  if (p.meta === 'да') part.push('Факты');
  if (p.icon === 'да') part.push('I');
  if (p.mark && p.mark !== 'номер') part.push(p.mark === 'время' ? 'Время' : 'Дата');
  const txt = [...(t.fields || []), ...((t.items && t.items.fields) || [])].filter(f => ['text', 'lead', 'itemFull'].includes(f.role)).reduce((a, f) => Math.max(a, f.max), 0);
  if (txt > 400) part.push('TextM'); else if (txt > 150 && type !== 'Цитата' && type !== 'Текст' && type !== 'Врезка') part.push('TextS');
  if (+p.btn || p.ibtn === 'да') part.push(+p.btn === 2 ? 'Кн2' : 'Кн');
  return part.join('-');
};
G.buildTpl = (type, p, limits = {}) => {
  const t = TYPES[type].build({...TYPES[type].def, ...p});
  t.fields = (t.fields || []).filter(Boolean);
  if (!t.media) delete t.media;
  if (!t.items) delete t.items;
  if (!t.reverse) delete t.reverse;
  const apply = f => { if (limits[f.k] != null) f.max = +limits[f.k]; };
  t.fields.forEach(apply); if (t.items) t.items.fields.forEach(f => { if (limits['i.' + f.k] != null) f.max = +limits['i.' + f.k]; });
  t.name = nameOf(type, {...TYPES[type].def, ...p}, t); t.type = type;
  return t;
};
const dummyText = (max, label) => { const s = (label + ' — пример текста, чтобы увидеть, как поле заполнится по лимиту. ').repeat(20); return s.slice(0, Math.max(3, Math.round(Math.min(max, 400) * 0.9))).trim(); };
const dummy = t => {
  const top = {}; (t.fields || []).forEach(f => top[f.k] = f.role === 'btn' ? 'Действие' : f.role === 'table' ? 'Тариф | Срок | Цена\nБазовый | 1 месяц | 0 ₽\nСтандарт | 6 месяцев | 990 ₽\nПро | 12 месяцев | 1 990 ₽' : f.role === 'body' ? dummyText(600, 'Текст статьи') + '\n' + dummyText(400, 'Второй абзац') : dummyText(f.max, f.label));
  const items = []; if (t.items) for (let i = 0; i < Math.min(t.items.n, t.items.any ? 4 : 12); i++) { const o = {}; t.items.fields.forEach(f => o[f.k] = f.role === 'num' ? String(i + 1) : f.role === 'num2' ? (i + 2) * 10 + '%' : f.role === 'btn' ? 'Действие' : dummyText(f.max, f.label)); items.push(o); }
  return {top, items};
};

})();
