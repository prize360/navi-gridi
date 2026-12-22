/* Гриди — промты, модель, разбор ответов */
'use strict';
(() => {
const G = window.Gridi;

G.fill = (text, vars) => String(text).replace(/\{\{\s*([^}]+?)\s*\}\}/g, (m, k) => vars[k] != null ? vars[k] : '');
G.parseJSON = t => {
  t = String(t || '').trim(); const f = t.match(/```(?:json)?\s*([\s\S]*?)```/); if (f) t = f[1].trim();
  try { return JSON.parse(t); } catch (e) {}
  const a = Math.min(...['{', '['].map(c => t.indexOf(c)).filter(i => i >= 0)), z = Math.max(t.lastIndexOf('}'), t.lastIndexOf(']'));
  if (isFinite(a) && z > a) { try { return JSON.parse(t.slice(a, z + 1)); } catch (e) {} }
  return null;
};

/* ---------- модель: свой ключ или вручную ---------- */
G.llmSettings = () => ({mode: 'manual', base: 'https://api.deepseek.com', model: 'deepseek-chat', key: '', ...G.ls.get('llm', {})});
G.log = [];
/* один запрос к модели: текст ответа; у части бесплатных моделей ответ лежит в reasoning, а content пустой */
/* OpenRouter: рассуждения выключены — гибридные модели (DeepSeek V3.1+, V4) иначе думают по умолчанию: ответ в разы дольше и дороже,
   а при коротком max_tokens рассуждение съедает весь лимит и JSON не приходит. Модель, у которой рассуждение обязательно, отклонит
   выключение — тогда тот же запрос уходит без него */
const OR_RX = /openrouter\.ai/i;
G.callModel = async (st, prompt, {signal, max_tokens} = {}) => {
  const body = {model: st.model, messages: [{role: 'user', content: prompt}], temperature: 0.2}; if (max_tokens) body.max_tokens = max_tokens;
  if (OR_RX.test(st.base) && !G._reasonMust?.[st.model]) body.reasoning = {enabled: false};
  const send = () => fetch(st.base.replace(/\/$/, '') + '/chat/completions', {method: 'POST', signal, headers: {'Content-Type': 'application/json', Authorization: 'Bearer ' + st.key}, body: JSON.stringify(body)});
  let r = await send(), t = await r.text();
  if (!r.ok && r.status === 400 && body.reasoning && /reason/i.test(t)) { (G._reasonMust = G._reasonMust || {})[st.model] = 1; delete body.reasoning; r = await send(); t = await r.text(); }
  if (!r.ok) { let m = ''; try { m = JSON.parse(t).error.message; } catch (e) {} const err = new Error(G.httpReason(r.status) + (m ? ` (${m.slice(0, 120)})` : '')); err.status = r.status; throw err; }
  let msg = {}; try { msg = JSON.parse(t).choices[0].message || {}; } catch (e) { throw new Error('Сервис ответил не в формате OpenAI API.'); }
  return String(msg.content || msg.reasoning_content || msg.reasoning || '').trim();
};
G.httpReason = c => c === 401 ? 'Ключ не подходит' : c === 402 ? 'Закончились деньги или лимит на ключе' : c === 404 ? 'Модель с таким названием не найдена' : c === 429 ? 'Лимит бесплатного тарифа: слишком много запросов, попробуйте через минуту' : c >= 500 ? 'Сервис модели сейчас недоступен' : 'Модель ответила ошибкой ' + c;
/* перед работой — короткая проверка, что модель отвечает и умеет вернуть JSON; результат помним 10 минут */
G.modelReady = async () => {
  const st = G.llmSettings(); if (st.mode !== 'api' || !st.key) return false;
  if (G._modelOkAt && Date.now() - G._modelOkAt < 600000) return true;
  const busy = G.ui.busy('Проверяю, что модель отвечает', {limit: 90});
  try { const a = await G.callModel(st, 'Верни только JSON без пояснений: {"ok": true}', {signal: busy.signal, max_tokens: 2000}); const j = G.parseJSON(a);
    if (!j) throw new Error('модель отвечает, но не возвращает JSON — для адаптации она не подойдёт');
    G._modelOkAt = Date.now(); return true;
  } catch (e) { G.ui.toast(`Модель не готова: ${busy.timedOut ? 'не ответила за 90 секунд' : e.name === 'AbortError' ? 'проверка отменена' : e.message}. Этот запрос — вручную.`); return false; }
  finally { busy.done(); }
};
G.ask = async (label, prompt, {noManual = false} = {}) => {
  /* прошлый запрос считается идущим, только пока на экране его окно: шторка с промтом, экран разбора или полоска «модель думает».
     Окно закрыли переходом или перерисовкой — запрос брошен, новый не блокируется */
  if (G._asking && !(G._askEl && G._askEl.isConnected)) G._asking = false;
  if (G._asking) throw new Error('Модель ещё отвечает на прошлый запрос — дождитесь или отмените его.');
  const s = G.llmSettings(), rec = {label, prompt, at: new Date(), raw: '', ok: false};
  G.log.unshift(rec); G.log = G.log.slice(0, 30);
  G._asking = true;
  try {
    if (s.mode === 'api' && s.key && (noManual || await G.modelReady())) {
      const busy = G.ui.busy(label, {limit: 240, slow: 'Бесплатные модели бывают медленными: ответ может идти 1–3 минуты.'});
      try { rec.raw = await G.callModel(s, prompt, {signal: busy.signal}); if (!rec.raw) throw new Error('Модель вернула пустой ответ'); }
      catch (e) {
        rec.err = e.message; G._modelOkAt = 0;
        if (e.name === 'AbortError' && !busy.timedOut) throw new Error('cancel');
        const why = busy.timedOut ? 'Модель не ответила за 4 минуты' : /Failed to fetch|NetworkError|Load failed/i.test(e.message) ? 'Модель недоступна из браузера' : e.message; rec.err = why;
        if (!noManual) G.ui.toast(why + '. Переключаюсь на ручной режим для этого запроса.');
        rec.raw = '';
      } finally { busy.done(); }
    }
    if (!rec.raw && noManual && s.mode === 'api' && s.key) throw new Error(rec.err || 'Модель не ответила');
    if (!rec.raw) rec.raw = await G.ui.manualAsk(label, prompt);
  } finally { G._asking = false; }
  const json = G.parseJSON(rec.raw); rec.ok = !!json;
  { const st = G.ls.get('stats', {asks: {}}), a = st.asks[label] || (st.asks[label] = {n: 0, ok: 0, api: 0}); a.n++; if (json) a.ok++; if (s.mode === 'api' && s.key && !rec.err) a.api++; G.ls.set('stats', st); }
  if (!json) throw new Error('В ответе модели нет JSON. Попросите её вернуть только JSON.');
  return json;
};

/* несколько запросов сразу (текст по блокам): только по API, одна полоска «модель думает», ответ каждого — JSON или null.
   Упавший запрос не роняет остальные; одна попытка повтора на каждый. Сколько готово — в подписи */
G.askMany = async (label, prompts, {tries = 3} = {}) => {
  const s = G.llmSettings(); if (!(s.mode === 'api' && s.key)) throw new Error('Нужна модель по API');
  if (G._asking && !(G._askEl && G._askEl.isConnected)) G._asking = false;
  if (G._asking) throw new Error('Модель ещё отвечает на прошлый запрос — дождитесь или отмените его.');
  G._asking = true; let n = 0;
  const busy = G.ui.busy(`${label}: 0 из ${prompts.length}`, {limit: 240, slow: 'Бесплатные модели бывают медленными: ответ может идти 1–3 минуты.'});
  const one = async (prompt, i) => { for (let k = 0; k < tries; k++) {
    const rec = {label: `${label} · ${i + 1}`, prompt, at: new Date(), raw: '', ok: false}; G.log.unshift(rec); G.log = G.log.slice(0, 30);
    try { rec.raw = await G.callModel(s, prompt, {signal: busy.signal}); const j = G.parseJSON(rec.raw); rec.ok = !!j; if (j) return j; }
    catch (e) { rec.err = e.message; if (e.name === 'AbortError' && !busy.timedOut) throw new Error('cancel');
      if (/лимит|credit|429|rate/i.test(e.message)) await new Promise(r => setTimeout(r, 2500 * (k + 1))); } }
    return null; };
  /* не больше 3 запросов сразу: на ключах с лимитом баланса параллельные запросы упираются в «нет денег» */
  const out = new Array(prompts.length); let next = 0;
  const worker = async () => { while (next < prompts.length) { const i = next++; out[i] = await one(prompts[i], i); n++; if (busy.label) busy.label(`${label}: ${n} из ${prompts.length}`); } };
  try { await Promise.all(Array.from({length: Math.min(3, prompts.length)}, worker)); return out; }
  finally { busy.done(); G._asking = false; }
};

/* ---------- разбор: одна кнопка «Разобрать» ----------
   1) Гриди собирает страницу по разметке (G.assemble) — это основа, текст не теряется;
   2) модель видит строки с номерами и текущие блоки и возвращает только группировку и роли:
      какие строки — какой блок, какая строка заголовок/пункт/подпись, подсказка к блоку.
   Текст пишет не модель: Гриди собирает блоки из исходных строк, разметка автора (кнопки, ссылки, списки) остаётся как была.
   Правил про конкретные слова («Содержание», «Читайте также»…) нет: всё решается по форме, служебное встаёт в подходящий шаблон. */
const span = ids => { if (!ids.length) return ''; const out = []; let a = ids[0], p = a; for (const x of ids.slice(1).concat([null])) { if (x === p + 1) { p = x; continue; } out.push(a === p ? '' + a : a + '-' + p); a = p = x; } return out.join(','); };
const nums = (v, n) => { const out = []; for (const part of String(v == null ? '' : v).split(/[,;\s]+/).filter(Boolean)) { const m = part.match(/^(\d+)(?:\s*[-–]\s*(\d+))?$/); if (!m) continue; const a = +m[1], b = m[2] ? +m[2] : a; for (let i = Math.min(a, b); i <= Math.max(a, b) && i <= n; i++) if (i >= 1) out.push(i); } return out; };
/* ---------- сборка по разметке, без модели ---------- */
G.assemble = page => {
  const sc = G.scenario(page.scenario), lines = String(page.text || '').split('\n'), blocks = [];
  if (sc.kind === 'article') {
    let cur = null, mode = ''; const h3s = new Set();
    const flush = () => { if (cur && cur.lines.join('').trim()) blocks.push(G.newBlock(cur.role, cur.lines.join('\n').trim())); cur = null; mode = ''; };
    const start = (role, l) => { flush(); cur = {role, lines: l ? [l] : []}; };
    for (const raw of lines) {
      const l = raw.trim(); if (!l) continue;
      if (/^-{3,}$/.test(l)) { flush(); continue; } /* --- — новый блок */
      const isH1 = /^\[h1\]/i.test(l), isH2 = /^\[h[23]\]/i.test(l), isList = /^(?:[-–•*]|\d+[.)])\s+/.test(l), isImg = /^\[(картинка|фото)\]/i.test(l), isBtn = /^\[кнопка\]/i.test(l), isMeta = /^@/.test(l), isTable = l.includes(' | ');
      if (isH1) { start('hero', l); mode = 'hero'; continue; }
      if (mode === 'hero' && (isMeta)) { cur.lines.push(l); continue; }
      /* короткие строки сразу под заголовком (автор, дата, рубрика) — подписи первого экрана */
      if (mode === 'hero' && cur.lines.length < 4 && !/^\[|^(?:[-–•*]|\d+[.)])\s/.test(l) && l.length <= 80 && !/[.!?…]$/.test(l)) { cur.lines.push(l); continue; }
      /* раздел: заголовок, открывающий блок, — H2 (H3 исходника тоже: в гриде это самостоятельный блок) */
      if (isH2) { start('content', l.replace(/^\[h3\]/i, '[h2]')); if (/^\[h3\]/i.test(l)) h3s.add(blocks.length); mode = 'text'; continue; }
      if (isImg) { if (mode !== 'img') { start('vrez'); mode = 'img'; } cur.lines.push(l); continue; }
      if (isTable) { if (mode !== 'table') { start('vrez'); mode = 'table'; } cur.lines.push(l); continue; }
      if (isList) { if (mode !== 'list') { const last = cur && cur.role === 'content' ? cur.lines[cur.lines.length - 1] || '' : '';
        /* заголовок списка: раздел из одного заголовка или короткая строка без точки прямо перед пунктами */
        const keepTitle = cur && cur.role === 'content' && cur.lines.length === 1 && /^\[h2\]/i.test(cur.lines[0]) ? cur.lines.pop() : last && !/^\[|^@/.test(last) && last.length <= 80 && !/[.!?…:;,]$/.test(last) ? '[h2] ' + cur.lines.pop() : null; if (keepTitle !== null && !cur.lines.length) cur = null; start('vrez', keepTitle); mode = 'list'; } cur.lines.push(l); continue; }
      if (isBtn) {
        if (cur && cur.role === 'content') { const prev = cur.lines[cur.lines.length - 1] || ''; const take = prev && !/^\[/.test(prev) && prev.length <= 240 ? cur.lines.pop() : null; start('vrez', take); cur.lines.push(l); mode = 'cta'; }
        else if (cur && mode !== 'quote') cur.lines.push(l); else { start('vrez', l); mode = 'cta'; }
        continue;
      }
      if (isMeta && cur && cur.role === 'content') { const prev = cur.lines[cur.lines.length - 1] || ''; if (/^[«"„“]/.test(prev)) { cur.lines.pop(); start('vrez', prev); cur.lines.push(l); mode = 'quote'; continue; } }
      if (mode === 'hero' && !blocks.some(b => b.role === 'lead')) { start('lead', l); mode = 'lead'; continue; }
      if (mode !== 'text') { start('content'); mode = 'text'; }
      cur.lines.push(l);
    }
    flush();
    /* подряд несколько коротких подразделов H3 (заголовок + один короткий абзац) — это перечисление: один врез с пунктами-H3 */
    const shortSub = (b, i) => h3s.has(i) && b.role === 'content' && b.text.split('\n').length === 2 && b.text.split('\n')[1].length <= 300 && !/^\[/.test(b.text.split('\n')[1]);
    for (let i = 0; i < blocks.length; i++) { let j = i; while (j < blocks.length && shortSub(blocks[j], j)) j++;
      if (j - i >= 2) { const v = G.newBlock('vrez', blocks.slice(i, j).map(b => b.text.replace(/^\[h2\]/i, '[h3]')).join('\n')); blocks.splice(i, j - i, v); for (const k of [...h3s]) { h3s.delete(k); if (k >= j) h3s.add(k - (j - i) + 1); } } }
    blocks.forEach(b => { if (b.role === 'vrez' && G.src(b).table) { b.tpl = 'table'; b.tplLock = true; } });
  } else {
    const order = sc.roles.map(r => r.id).filter(r => r !== 'hero');
    let cur = null;
    for (const raw of lines) {
      const l = raw.trim();
      if (/^-{3,}$/.test(l)) { if (cur) blocks.push(cur); cur = G.newBlock('', ''); continue; } /* --- — новый блок */
      if (/^\[h[12]\]/i.test(l)) { if (cur) blocks.push(cur); cur = G.newBlock(/^\[h1\]/i.test(l) ? 'hero' : '', l); continue; }
      if (!cur) cur = G.newBlock('hero', '');
      cur.text += (cur.text ? '\n' : '') + l;
    }
    if (cur) blocks.push(cur);
    blocks.forEach(b => b.text = b.text.trim());
    const used = new Set(['hero']), free = () => order.filter(r => !used.has(r));
    blocks.forEach((b, i) => {
      if (b.role) return;
      const title = G.src(b).title, last = i === blocks.length - 1, btnOnly = G.src(b).cta.length && !G.src(b).items.length;
      let best = null, bs = 0;
      for (const r of free()) { const rr = G.roleOf(sc, r); if (rr.repeat) continue; /* «Свободный блок» — запасной вариант, не по заголовку */ const sc0 = G.roleMatch(rr, title); if (sc0 > bs) { bs = sc0; best = r; } }
      /* блок, которого нет в сценарии (цифры на странице продукта), — общая роль, если заголовок прямо о ней */
      if (!best) for (const r of G.allRoles(sc).slice(sc.roles.length)) { if (used.has(r.id)) continue; const s1 = G.roleMatch(r, title); if (s1 >= 3 && s1 > bs) { bs = s1; best = r.id; } }
      if (!best && last && btnOnly && free().includes('cta')) best = 'cta';
      if (!best) best = free().find(r => r !== 'cta') || order[order.length - 1];
      b.role = best; if (!G.roleOf(sc, best).repeat) used.add(best); /* repeat-роль («Свободный блок») может стоять у нескольких блоков */
    });
    blocks.forEach(b => { const s0 = G.src(b); if (s0.table && !s0.items.length) { b.tpl = 'table'; b.tplLock = true; } });
  }
  page.blocks = blocks; page.story = [];
  G.autoPick(page);
};
/* роль по заголовку блока: ключевые слова роли + её название и смысл */
/* слова для узнавания блока по заголовку — в сценарии (role.keys), а не в коде */
G.roleMatch = (role, title) => {
  const t = String(title || '').toLowerCase(); if (!t) return 0;
  let s = 0;
  for (const k of [...(role.keys || []), ...(role.keywords || [])]) if (t.includes(k)) s += 3;
  for (const w of (role.name + ' ' + (role.meaning || '')).toLowerCase().split(/[^а-яёa-z]+/).filter(w => w.length > 4)) if (t.includes(w.slice(0, 5))) s += 1;
  return s;
};

/* ---------- адаптация и прогоны ---------- */
const spec = t => {
  const top = (t.fields || []).filter(f => f.role !== 'num').map(f => `${f.k} (${f.label}) ≤${f.max}`).join('; ');
  const rep = t.items ? `\nЭлементы: ${t.items.any ? 'сколько угодно' : 'ровно ' + t.items.n + ' шт.'}; поля: ${t.items.fields.filter(f => f.role !== 'num').map(f => `${f.k} (${f.label}) ≤${f.max}`).join('; ')}` : '';
  return `Шаблон «${t.name}»\nПоля: ${top || 'нет'}${rep}`;
};
/* задание на блок: что именно не так с текстом в выбранном шаблоне — из тех же правил, что и группы в меню шаблона */
G.blockTask = (b, page) => {
  const t0 = G.tpl(b.tpl); if (!t0) return ''; const t = G.tplFor(b, t0), r = G.score(b, t0, page), s = G.src(b), ti = t.items, out = [];
  if (ti && !ti.any && s.items.length < ti.n) out.push(`сделай ровно ${ti.n} пунктов из того, что есть: раздели крупные или переформулируй; новых фактов не выдумывай`);
  if (ti && !ti.any && s.items.length > ti.n) out.push(`сведи к ${ti.n} пунктам: объедини близкие по смыслу так, чтобы содержание всех ${s.items.length} пунктов сохранилось — ничего не выбрасывай`);
  if (r.over) { const of = G.overflow(b, page); out.push(`сократи до лимита каждое поле: ${of.map(x => `${x.label} — на ${x.over}+ зн.`).join(', ') || 'текст длиннее на ' + r.over + ' зн.'}; лимит — жёсткий потолок, целься на 10% короче; переформулируй, а не обрывай`); }
  const why = r.why || [];
  if (why.some(w => /лишняя кнопка|пустая кнопка/.test(w))) out.push('в шаблоне кнопок больше, чем в тексте — предложи подпись по смыслу блока и целевого действия: глагол и результат');
  if (s.meta.length && (t.fields || []).some(f => ['badge', 'meta', 'qname', 'qcap'].includes(f.role))) out.push('бейдж, дату, автора, имя и должность бери из исходника без изменений');
  why.filter(w => /^пуст(ое|ой|ые) (поле|заголовок|текст)/.test(w)).forEach(w => out.push('заполни ' + w.replace(/^пуст\S+ (поле )?/, '').replace(/[«»]/g, '') + ' по смыслу блока'));
  if (why.some(w => /пустые (должности|кнопки у элементов)/.test(w))) out.push('заполни недостающие поля у пунктов по смыслу, без новых фактов');
  r.bad.forEach(x => out.push('учти: ' + x));
  return out.length ? 'Задача: ' + out.join('; ').replace(/\.+$/, '') + '.' : '';
};
const srcText = b => {
  const s = G.src(b), o = [];
  if (s.title) o.push('Заголовок: ' + s.title);
  if (s.meta.length) o.push('Мета: ' + s.meta.join(' · '));
  if (s.lead) o.push('Текст: ' + s.lead);
  s.items.forEach((it, i) => o.push(`Пункт ${i + 1}: ${[it.title, it.text, it.meta].filter(Boolean).join(' | ')}${it.cta ? ' | кнопка: ' + it.cta : ''}`));
  if (s.images.length) o.push('Подписи картинок: ' + s.images.join('; '));
  if (s.cta.length) o.push('Кнопки: ' + s.cta.join(', '));
  return o.join('\n');
};
const fieldsJSON = (b, page) => {
  const t = G.tplFor(b), v = G.values(b, page), lab = f => ({value: '', label: f.label, max: f.max});
  const top = {}; (t.fields || []).forEach(f => { if (f.role !== 'num') top[f.k] = {...lab(f), value: v.top[f.k] || ''}; });
  const items = (v.items || []).map(it => { const o = {}; (t.items.fields || []).forEach(f => { if (f.role !== 'num') o[f.k] = {...lab(f), value: it[f.k] || ''}; }); return o; });
  if (v.head !== undefined) top.head = {value: v.head, label: G.HEAD.label, max: G.HEAD.max};
  return JSON.stringify({id: b.id, template: t.name, top, items});
};
G.adaptable = (b, prompt, page) => { const t = G.tpl(b.tpl), r = G.roleOf(G.scenario(page.scenario), b.role); return !!t && !t.verbatim && !r.verbatim && (prompt.input !== 'source' || b.text.trim()); };
G.adaptPrompt = (page, p, part, askVals = {}) => {
  const sc = G.scenario(page.scenario);
  const blocks = part.map(b => p.input === 'source'
    ? `### id: ${b.id} (${G.roleOf(sc, b.role).name})\n${spec(G.tplFor(b))}${G.blockTask(b, page) ? '\n' + G.blockTask(b, page) : ''}${G.needsHead(b, G.tpl(b.tpl)) ? `\nЗаголовок раздела над блоком — ключ head в top, ≤${G.HEAD.max}` : ''}\nИсходник:\n${srcText(b)}`
    : fieldsJSON(b, page)).join('\n\n');
  /* контекст страницы: текст остальных блоков — для промтов, которые пишут текст по смыслу страницы */
  const ids = part.map(b => b.id), ctx = page.blocks.filter(b => !ids.includes(b.id) && b.text.trim()).map(b => `[${G.roleOf(sc, b.role).name.split(':')[0]}]\n${b.text}`).join('\n\n').slice(0, 8000);
  return G.fill(p.text, {...askVals, 'тип': sc.name, 'действие': sc.action, 'блоки': blocks, 'контекст': ctx || '(пока пусто)', 'роль': part.map(b => G.roleOf(sc, b.role).name).join('; ')});
};
/* ---------- исправление по проверке: сначала код, потом модель только по замечаниям ---------- */
/* замечания, которые правятся текстом блока (остальные — шаблон, дизайн, порядок — модель не трогает) */
const FIXABLE = /длиннее|Кнопка «|ложная срочность|Пустой блок/i;
/* что чинится без модели: H1 вне первого экрана → H2, второй первый экран и второе целевое действие → обычный блок */
G.fixByCode = page => {
  const sc = G.scenario(page.scenario), plain = (sc.roles.find(r => !['hero', 'cta', 'subscribe'].includes(r.id)) || {id: 'content'}).id;
  let n = 0;
  page.blocks.forEach((b, i) => { if (i > 0 && b.role !== 'hero' && /^\s*\[h1\]/im.test(b.text)) { b.text = b.text.replace(/^(\s*)\[h1\]/im, '$1[h2]'); n++; } });
  const heroes = page.blocks.filter(b => b.role === 'hero'); heroes.slice(1).forEach(b => { b.role = plain; b.text = b.text.replace(/^(\s*)\[h1\]/im, '$1[h2]'); n++; });
  const ctas = page.blocks.filter(b => G.isCta(b) && (b.role === 'cta' || b.role === 'subscribe')); ctas.slice(1).forEach(b => { b.role = plain; n++; });
  /* первый экран не первым — наверх (текст не меняется, только порядок) */
  const h0 = page.blocks.find(b => b.role === 'hero'); if (h0 && page.blocks[0] !== h0) { page.blocks.splice(page.blocks.indexOf(h0), 1); page.blocks.unshift(h0); n++; }
  const K = l => G.lineKind(l).k, lines = b => b.text.split('\n').map(x => x.trim()).filter(Boolean);
  const drop = () => { page.blocks = page.blocks.filter(b => b.text.trim()); };
  /* Ф9: служебное — картинка, подпись которой похожа на имя файла или на ошибку, — в «Не разобрано», сбоку от страницы */
  const SERVICE = /^\S+\.(png|jpe?g|svg|webp|gif)$|^[a-z0-9]+(?:[-_][a-z0-9]+)+$|(?:error|status|статус)\s*\d{3}|^ошибка(?![а-яё])/i;
  const svc = []; page.blocks.forEach(b => { if (b.role === 'unparsed') return; const L = lines(b), keep = L.filter(l => !(K(l) === 'img' && SERVICE.test(G.lineKind(l).t))); if (keep.length < L.length) { svc.push(...L.filter(l => !keep.includes(l))); b.text = keep.join('\n'); n++; } });
  if (svc.length) { let u = page.blocks.find(b => b.role === 'unparsed'); if (!u) { u = G.newBlock('unparsed', ''); page.blocks.push(u); } u.text = [u.text, ...svc].filter(Boolean).join('\n'); u.tips = ['Служебное: декоративные картинки и ошибки сборки текста. На страницу не идёт — удалите или перенесите, если нужно.']; }
  drop();
  /* Ф6: блок из одних подписей — к блоку выше */
  for (let i = 1; i < page.blocks.length; i++) { const L = lines(page.blocks[i]); if (L.length && L.every(l => K(l) === 'meta') && page.blocks[i].role !== 'unparsed') { page.blocks[i - 1].text += '\n' + L.join('\n'); page.blocks.splice(i, 1); i--; n++; } }
  /* Ф7: заголовок в конце блока, после которого в блоке ничего нет, — в начало следующего (если тот не начинается своим заголовком раздела) */
  for (let i = 0; i < page.blocks.length - 1; i++) { const L = lines(page.blocks[i]), nx = page.blocks[i + 1], NL = lines(nx); let k = L.length;
    while (k > 1 && /^h[23]$/.test(K(L[k - 1]))) k--;
    if (k === L.length || k === 0 || nx.role === 'unparsed' || (NL.length && /^h[12]$/.test(K(NL[0])))) continue;
    page.blocks[i].text = L.slice(0, k).join('\n'); nx.text = [...L.slice(k), ...NL].join('\n'); nx.tplLock = false; n++; }
  /* Ф8: в тексте, который не режется по шаблону (текст статьи), картинки, кнопки и списки не показываются — выносим их врезами на своё место.
     Так длинный текст сам делится на текст и врезы. Заголовок [h3] прямо перед списком или картинкой уходит вместе с ними */
  const vrezRole = sc.roles.some(r => r.id === 'vrez') ? 'vrez' : null;
  for (let i = 0; i < page.blocks.length; i++) { const b = page.blocks[i], t = G.tpl(b.tpl), role = G.roleOf(sc, b.role);
    if (!vrezRole || b.role === 'unparsed' || !(role.verbatim || (t && t.verbatim))) continue;
    const L = lines(b), parts = []; let cur = {k: 'text', l: []};
    const push = k => { if (cur.l.length) parts.push(cur); cur = {k, l: []}; };
    for (let j = 0; j < L.length; j++) { const k = K(L[j]);
      const ins = k === 'img' || k === 'btn' || (k === 'li' && (K(L[j + 1] || '') === 'li' || cur.k === 'ins')) || (k === 'meta' && cur.k === 'ins');
      if (ins) { if (cur.k !== 'ins') { const h = cur.l.length > 1 && K(cur.l[cur.l.length - 1]) === 'h3' ? cur.l.pop() : null; push('ins'); if (h) cur.l.push(h); } cur.l.push(L[j]); }
      else { if (cur.k !== 'text') push('text'); cur.l.push(L[j]); } }
    push('');
    if (!parts.some(p => p.k === 'ins')) continue;
    const nb = parts.map(p => { const x = G.newBlock(p.k === 'ins' ? vrezRole : b.role, p.l.join('\n')); if (p.k !== 'ins') { x.tpl = b.tpl; x.tplLock = b.tplLock; } return x; });
    nb[0].id = b.id; nb[0].tips = b.tips || []; page.blocks.splice(i, 1, ...nb); i += nb.length - 1; n++; }
  /* Ф10: подряд два и больше коротких подраздела «[h3] + один абзац до 300 знаков» внутри текста — врез с карточками (как С5 при сборке без модели) */
  for (let i = 0; i < page.blocks.length; i++) { const b = page.blocks[i], t = G.tpl(b.tpl), role = G.roleOf(sc, b.role);
    if (!vrezRole || b.role === 'unparsed' || !(role.verbatim || (t && t.verbatim))) continue;
    const L = lines(b), sub = j => K(L[j]) === 'h3' && L[j + 1] && K(L[j + 1]) === 'p' && L[j + 1].length <= 300 && (!L[j + 2] || K(L[j + 2]) !== 'p');
    let j = 0, done = false;
    while (j < L.length && !done) { if (!sub(j)) { j++; continue; } let e = j; while (e < L.length && sub(e)) e += 2;
      if ((e - j) / 2 >= 2) { const before = L.slice(0, j), mid = L.slice(j, e), after = L.slice(e);
        const nb = [before.length && Object.assign(G.newBlock(b.role, before.join('\n')), {tpl: b.tpl, tplLock: b.tplLock}), G.newBlock(vrezRole, mid.join('\n')), after.length && Object.assign(G.newBlock(b.role, after.join('\n')), {tpl: b.tpl, tplLock: b.tplLock})].filter(Boolean);
        page.blocks.splice(i, 1, ...nb); n++; done = true; } else j = e; } }
  drop(); if (n) G.autoPick(page);
  /* вводный текст над пунктами, которому нет места в шаблоне, — отдельным блоком над ними */
  for (let i = 0; i < page.blocks.length; i++) { const b = page.blocks[i], t = G.tpl(b.tpl), s0 = G.src(b);
    if (!t || t.component || !s0.paras.length || !s0.items.length || G.tplInfo(t).text.length) continue;
    const v = G.values(b, page); if (!v || !G.leftovers(b, G.tplFor(b, t), v).some(x => s0.paras.includes(x))) continue;
    const L = b.text.split('\n'), head = [], rest = []; let seenItem = false;
    for (const l of L) { const k = G.lineKind(l).k; if (k === 'li' || k === 'h3') seenItem = true; (!seenItem && (k === 'p' || /^h[12]$/.test(k) || k === 'meta') ? head : rest).push(l); }
    if (!head.some(l => G.lineKind(l).k === 'p') || !rest.length) continue;
    const nb = G.newBlock(b.role, head.join('\n').trim()); b.text = rest.join('\n').trim(); b.tplLock = false; page.blocks.splice(i, 0, nb); i++; n++; }
  /* кнопки блока, которым нет места в шаблоне, — отдельным блоком сразу после */
  for (let i = 0; i < page.blocks.length; i++) { const b = page.blocks[i], t = G.tpl(b.tpl), s0 = G.src(b);
    if (!t || t.component || !s0.cta.length || G.tplInfo(t).btn || G.tplInfo(t).iBtn) continue;
    const L = b.text.split('\n'), btn = L.filter(l => G.lineKind(l).k === 'btn'), rest = L.filter(l => G.lineKind(l).k !== 'btn');
    if (!btn.length || !rest.some(l => l.trim())) continue;
    b.text = rest.join('\n').trim(); const nb = G.newBlock(b.role, btn.join('\n')); page.blocks.splice(i + 1, 0, nb); i++; n++; }
  if (n) G.autoPick(page);
  return n;
};
/* ---------- переписать текст по запросу автора (режим «Текст») ----------
   Модель получает разметку блоков и возвращает её же. Строки с « | » (кнопки со ссылкой, таблицы) — неприкосновенны:
   пропала такая строка — она возвращается на своё место по порядку. «Не разобрано» не отправляется. */
G.runAdapt = async (page, promptId, blockIds, askVals = {}) => {
  const p = G.prompt(promptId);
  /* укладка всей страницы — только блоки, где текст не подходит шаблону; свои промты и один блок — как выбрано */
  const needs = b => { const t = G.tpl(b.tpl), r = t && G.score(b, t, page); return !r || (r.tier || 0) > 0 || r.over > 0; };
  const list = page.blocks.filter(b => (!blockIds || blockIds.includes(b.id)) && G.adaptable(b, p, page) && (blockIds || p.id !== 'fit' || needs(b)));
  if (!list.length) { G.ui.toast(p.id === 'fit' && !blockIds ? 'Текст всех блоков уже подходит шаблонам — укладывать нечего.' : 'Нечего адаптировать: у блоков нет шаблонов или их текст не адаптируется.'); return 0; }
  let done = 0;
  /* один запрос на все блоки */
  { const part = list;
    const json = await G.ask(p.name, G.adaptPrompt(page, p, part, askVals));
    G.lastNotes = (json && Array.isArray(json.notes) ? json.notes : []).map(String).filter(Boolean);
    const got = Array.isArray(json) ? json : json.blocks || [];
    for (const [ri, r] of got.entries()) {
      /* блок — по id; если модель перепутала id, а блоков столько же — по порядку */
      const b = part.find(x => x.id === r.id) || (got.length === part.length ? part[ri] : null); if (!b) continue;
      const tt = G.tpl(b.tpl), byLabel = o => { if (!o || typeof o !== 'object') return o; const m = {}; for (const [k, x] of Object.entries(o)) { const f = [...(tt.fields || []), ...((tt.items && tt.items.fields) || [])].find(f => f.k === k || f.label === k); m[f ? f.k : k] = x; } return m; };
      r.top = byLabel(r.top) || {}; if (Array.isArray(r.items)) r.items = r.items.map(byLabel);
      /* модель положила поля шаблона в items, хотя у шаблона их нет (частая ошибка у цитаты: имя и должность) */
      if (!tt.items && Array.isArray(r.items)) r.items.forEach(it => Object.entries(it || {}).forEach(([k, x]) => { if ((tt.fields || []).some(f => f.k === k) && r.top[k] == null) r.top[k] = x; }));
      const t = G.tpl(b.tpl), cur = G.values(b, page), s = G.src(b), top = {}, items = [];
      const val = x => (x && typeof x === 'object' ? x.value : x);
      let bi = 0;
      for (const f of t.fields || []) {
        let v = r.top && r.top[f.k] != null ? String(val(r.top[f.k])) : cur.top[f.k] || '';
        if (f.role === 'btn' && p.input === 'source') { v = s.cta[bi] || v; bi++; }
        top[f.k] = v;
      }
      if (t.items) (cur.items || []).forEach((it, k) => { const ri = (r.items || [])[k] || {}, o = {}; for (const f of t.items.fields) o[f.k] = f.role === 'num' ? String(k + 1) : ri[f.k] != null ? String(val(ri[f.k])) : it[f.k] || ''; items.push(o); });
      if (t.items && p.input === 'source' && t.items.any && (r.items || []).length > items.length) for (let k = items.length; k < r.items.length; k++) { const o = {}; for (const f of t.items.fields) o[f.k] = String(val(r.items[k][f.k]) || ''); items.push(o); }
      const nv = {top, items}; if (cur.head !== undefined) nv.head = r.top && r.top.head != null ? String(val(r.top.head)) : cur.head;
      G.setValues(b, nv, p.id); done++;
    }
  }
  return done;
};
})();
