/* SQL practice lab — app logic. Lesson content lives in js/lessons.js. */
{
/* Set this to your repository address to show a "View source on GitHub" link in the footer. */
const REPO_URL = 'https://github.com/BTL5010TEJA/sql-practice-lab_game';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const HUES = [212, 145, 32, 280, 350, 185, 55, 255, 15, 110];
const gcol = (i, a) => `hsla(${HUES[i % HUES.length]},80%,52%,${a})`;
let db = null, SQLJS = null, cur = 0, lastDiff = {};
let st = {done:{}, lesson:0, edits:{}};
try { Object.assign(st, JSON.parse(localStorage.getItem('sqllab.v1') || '{}')); } catch (e) {}
st.edits = st.edits || {};
const edits = st.edits;
function stamp(){ const t = new Date(); $('saved').textContent = 'Saved in this browser at ' + t.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) + '.'; }
const save = () => { try { localStorage.setItem('sqllab.v1', JSON.stringify(st)); stamp(); } catch (e) { $('saved').textContent = 'This browser is blocking saving (private mode?). Use "Save progress file" instead.'; } };

/* IndexedDB keeps the student's tables between visits */
const IDB = {
  open(){ return new Promise((res, rej) => { const r = indexedDB.open('sqllab', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); },
  async req(mode, fn){ const d = await this.open(); return new Promise((res, rej) => { const tx = d.transaction('kv', mode); const r = fn(tx.objectStore('kv')); tx.oncomplete = () => res(r.result); tx.onerror = () => rej(tx.error); }); },
  get(k){ return this.req('readonly', s => s.get(k)); },
  set(k, v){ return this.req('readwrite', s => s.put(v, k)); },
  del(k){ return this.req('readwrite', s => s.delete(k)); }
};
function exportDB(){ const bytes = db.export(); db.exec('PRAGMA foreign_keys = ON;'); return bytes; }
let saveT = 0;
function saveDB(){ clearTimeout(saveT); saveT = setTimeout(() => { if (db) IDB.set('db', exportDB()).then(stamp).catch(() => {}); }, 400); }
cur = Math.min(Math.max(0, st.lesson | 0), LESSONS.length - 1);

/* ---------- lessons UI ---------- */
function total(){ let a = 0, d = 0; LESSONS.forEach(l => l.k.forEach((t, j) => { a++; if (st.done[l.id + '.' + j]) d++; })); $('pnum').textContent = d + ' / ' + a; }
function renderNav(){
  let lv = '', h = '';
  LESSONS.forEach((l, i) => {
    if (l.lv !== lv) { lv = l.lv; h += `<div class="lvl">${lv}</div>`; }
    const d = l.k.filter((t, j) => st.done[l.id + '.' + j]).length;
    h += `<button class="lb${i === cur ? ' on' : ''}${d === l.k.length ? ' full' : ''}" data-i="${i}"><span class="n">${i + 1}</span><span>${l.t}</span><i>${d}/${l.k.length}</i></button>`;
  });
  $('nav').innerHTML = h; total();
  const on = $('nav').querySelector('.on'); if (on && innerWidth < 1000) on.scrollIntoView({block:'nearest', inline:'center'});
}
function renderLesson(){
  const l = LESSONS[cur];
  $('lesson').innerHTML = `<span class="tag">${l.lv} · Lesson ${cur + 1} of ${LESSONS.length}</span><h2>${l.t}</h2>${l.c}
  <h3 class="tt">Practice</h3><ol class="tasks">${l.k.map((t, j) => `<li class="task${st.done[l.id + '.' + j] ? ' done' : ''}"><span class="ck">${st.done[l.id + '.' + j] ? '✓' : j + 1}</span><div><p>${t.q}</p><details><summary>Show answer</summary><pre>${esc(t.a)}</pre><button class="sm" data-use="${j}">Put in editor</button></details></div></li>`).join('')}</ol>
  <div class="navb"><button class="sm" id="prev" ${cur ? '' : 'disabled'}>← Previous</button><button class="sm" id="next" ${cur < LESSONS.length - 1 ? '' : 'disabled'}>Next lesson →</button></div>`;
}
function openLesson(i, keepEd){
  edits[LESSONS[cur].id] = $('ed').value;
  cur = i; st.lesson = i; save();
  renderNav(); renderLesson();
  if (!keepEd) $('ed').value = edits[LESSONS[cur].id] ?? LESSONS[cur].s;
  if (db) { runSetup(); renderDB(); }
  $('out').innerHTML = ''; if (db) $('status').textContent = 'Ready. Press Run.';
}
$('nav').addEventListener('click', e => { const b = e.target.closest('.lb'); if (b) { openLesson(+b.dataset.i); if (innerWidth < 1000) $('lesson').scrollIntoView({behavior:'smooth'}); } });
$('lesson').addEventListener('click', e => {
  const u = e.target.closest('[data-use]');
  if (u) { $('ed').value = LESSONS[cur].k[+u.dataset.use].a; $('ed').focus(); if (innerWidth < 1100) $('ed').scrollIntoView({behavior:'smooth', block:'center'}); }
  if (e.target.id === 'prev') { openLesson(cur - 1); scrollTo({top:0, behavior:'smooth'}); }
  if (e.target.id === 'next') { openLesson(cur + 1); scrollTo({top:0, behavior:'smooth'}); }
});

/* ---------- database helpers ---------- */
function q(sql){ const r = db.exec(sql); return r[r.length - 1] || {columns:[], values:[]}; }
function tables(){ return q("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").values.map(r => r[0]); }
function snap(){
  const s = {};
  for (const t of tables()) {
    try { const r = q(`SELECT rowid AS __r, * FROM "${t}" LIMIT 400`); s[t] = {cols:r.columns.slice(1), rows:new Map(r.values.map(v => [v[0], v.slice(1)]))}; }
    catch (e) { s[t] = {cols:[], rows:new Map()}; }
  }
  return s;
}
function diff(a, b){
  const d = {};
  for (const t in b) {
    if (!a[t]) { d[t] = {created:true, add:new Set(b[t].rows.keys()), chg:new Set(), del:[]}; continue; }
    const add = new Set(), chg = new Set(), del = [];
    for (const [k, v] of b[t].rows) { if (!a[t].rows.has(k)) add.add(k); else if (JSON.stringify(a[t].rows.get(k)) !== JSON.stringify(v)) chg.add(k); }
    for (const [k, v] of a[t].rows) if (!b[t].rows.has(k)) del.push(v);
    if (add.size || chg.size || del.length || a[t].cols.join() !== b[t].cols.join()) d[t] = {add, chg, del};
  }
  for (const t in a) if (!b[t]) d[t] = {dropped:true};
  return d;
}
function runSetup(){ const s = LESSONS[cur].setup; if (s) { try { db.exec(s); } catch (e) { console.log(e); } } }
function freshDB(){ if (db) db.close(); db = new SQLJS.Database(); db.exec(BASE); runSetup(); }
function openBytes(bytes){ if (db) db.close(); db = new SQLJS.Database(bytes); db.exec('PRAGMA foreign_keys = ON;'); runSetup(); }

const cell = v => v === null ? '<span class="nul">NULL</span>' : esc(typeof v === 'number' && !Number.isInteger(v) ? +v.toFixed(4) : v);

/* ---------- database explorer ---------- */
function renderDB(){
  const rels = [], cards = [];
  for (const t of tables()) {
    const info = q(`PRAGMA table_info("${t}")`).values;
    const fks = q(`PRAGMA foreign_key_list("${t}")`).values;
    const fkc = new Map(fks.map(f => [f[3], f[2] + '.' + (f[4] || 'id')]));
    fks.forEach(f => rels.push(`${esc(t)}.${esc(f[3])} → ${esc(f[2])}.${esc(f[4] || 'id')}`));
    const n = q(`SELECT COUNT(*) FROM "${t}"`).values[0][0];
    const d = lastDiff[t];
    const rows = q(`SELECT rowid AS __r, * FROM "${t}" LIMIT 30`);
    let body = rows.values.map(r => `<tr class="${d && d.add && d.add.has(r[0]) ? 'add' : d && d.chg && d.chg.has(r[0]) ? 'chg' : ''}">${r.slice(1).map(v => `<td>${cell(v)}</td>`).join('')}</tr>`).join('');
    if (d && d.del) body += d.del.map(r => `<tr class="del">${r.map(v => `<td>${cell(v)}</td>`).join('')}</tr>`).join('');
    cards.push(`<div class="card${d ? ' chg' : ''}"><h3>${esc(t)} <small>${n.toLocaleString()} row${n === 1 ? '' : 's'}</small>${d ? `<span class="badge">${d.created ? 'new' : 'changed'}</span>` : ''}</h3>
    <ul>${info.map(c => `<li><b>${esc(c[1])}</b>${c[5] ? '<span class="b pk">PK</span>' : ''}${fkc.has(c[1]) ? `<span class="b fk" title="points to ${esc(fkc.get(c[1]))}">FK → ${esc(fkc.get(c[1]))}</span>` : ''}${c[3] && !c[5] ? '<span class="b nn">NOT NULL</span>' : ''}<em>${esc(c[2] || 'any')}</em></li>`).join('')}</ul>
    <details${d && !d.dropped ? ' open' : ''}><summary>Show rows</summary><div class="scroll"><table class="vt"><thead><tr>${rows.columns.slice(1).map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>${n > 30 ? `<div class="more">Showing 30 of ${n.toLocaleString()} rows</div>` : ''}</details></div>`);
  }
  for (const t in lastDiff) if (lastDiff[t].dropped) cards.push(`<div class="card chg"><h3>${esc(t)} <span class="badge">dropped</span></h3><p class="more">This table was just deleted.</p></div>`);
  $('rels').innerHTML = rels.length ? rels.map(r => `<span>${r}</span>`).join('') : '';
  $('cards').innerHTML = cards.join('');
}

/* ---------- SQL parsing for the visuals ---------- */
const mask = s => s.replace(/'(?:[^']|'')*'/g, m => "'" + '_'.repeat(m.length - 2) + "'");
function findTop(u, from, w){
  const re = new RegExp(w + '\\b', 'iy'); let d = 0;
  for (let i = from; i < u.length; i++) {
    const c = u[i];
    if (c === '(') d++; else if (c === ')') d--;
    else if (d === 0 && /\W/.test(u[i - 1] || ' ')) { re.lastIndex = i; if (re.test(u)) return i; }
  }
  return -1;
}
function parse(s){
  const u = mask(s);
  if (!/^select\b/i.test(u) || findTop(u, 6, 'union') > -1) return null;
  const f = findTop(u, 6, 'from'); if (f < 0) return {sel:s.slice(6)};
  const at = {};
  for (const [k, w] of [['where','where'],['group','group\\s+by'],['having','having'],['order','order\\s+by'],['limit','limit']]) { const i = findTop(u, f + 4, w); if (i > -1) at[k] = i; }
  const ends = Object.values(at);
  const part = k => { if (at[k] == null) return null; const e = Math.min(s.length, ...ends.filter(x => x > at[k])); return s.slice(at[k], e).replace(/^\w+(\s+by)?\s*/i, '').trim(); };
  return {sel:s.slice(6, f).trim(), from:s.slice(f + 4, Math.min(s.length, ...ends)).trim(), where:part('where'), group:part('group'), having:part('having'), order:part('order'), limit:part('limit'), u};
}
const STEPS = {FROM:'pick the table', JOIN:'glue tables together', WHERE:'keep matching rows', 'GROUP BY':'make buckets', HAVING:'keep matching buckets', SELECT:'choose columns', 'ORDER BY':'sort', LIMIT:'cut to n rows', WITH:'build named temporary results'};
function pipeline(s, p){
  const u = mask(s), has = [];
  if (/^with\b/i.test(u)) has.push('WITH');
  const main = p || {};
  const inner = /^with\b/i.test(u);
  const test = (k, re) => inner ? re.test(u) : k;
  has.push('FROM');
  if (test(main.from && /\bjoin\b/i.test(mask(main.from)), /\bjoin\b/i)) has.push('JOIN');
  if (test(main.where != null, /\bwhere\b/i)) has.push('WHERE');
  if (test(main.group != null, /\bgroup\s+by\b/i)) has.push('GROUP BY');
  if (test(main.having != null, /\bhaving\b/i)) has.push('HAVING');
  has.push('SELECT');
  if (test(main.order != null, /\border\s+by\b/i)) has.push('ORDER BY');
  if (test(main.limit != null, /\blimit\b/i)) has.push('LIMIT');
  const all = ['WITH','FROM','JOIN','WHERE','GROUP BY','HAVING','SELECT','ORDER BY','LIMIT'].filter(k => k !== 'WITH' || has.includes('WITH'));
  let n = 0;
  return `<h4>How SQL runs your query</h4><div class="pipe">${all.map(k => { const on = has.includes(k); const h = `<span class="chip${on ? ' on' : ''}" style="animation-delay:${on ? (n++) * .25 : 0}s" title="${STEPS[k]}">${k}</span>`; return h; }).join('<span class="arr">→</span>')}</div>
  <div class="cap" style="color:var(--sl);font-size:13px">${has.map((k, i) => `${i + 1}. ${k} ${STEPS[k]}`).join(' · ')}</div>`;
}
const colsIn = (txt, cols) => { if (!txt) return new Set(); const w = new Set((mask(txt).match(/\w+/g) || []).map(x => x.toLowerCase())); return new Set(cols.filter(c => w.has(c.toLowerCase()))); };

function vtable(cols, rows, opt){
  const {sel = new Set(), flt = new Set(), cls = () => '', grp = () => null, max = 18} = opt;
  const shown = rows.slice(0, max);
  return `<div class="scroll"><table class="vt"><thead><tr>${cols.map(c => `<th class="${sel.has(c) ? 'sel' : flt.has(c) ? 'flt' : ''}">${esc(c)}</th>`).join('')}</tr></thead><tbody>${shown.map(r => { const g = grp(r); return `<tr class="${cls(r)}">${r.v.map((v, i) => `<td${i === 0 && g != null ? ` class="g" style="border-left-color:${gcol(g, 1)};background:${gcol(g, .16)}"` : g != null ? ` style="background:${gcol(g, .16)}"` : ''}>${cell(v)}</td>`).join('')}${r.note ? `<td><span class="tag2">${r.note}</span></td>` : ''}</tr>`; }).join('')}</tbody></table></div>${rows.length > max ? `<div class="more">+ ${rows.length - max} more rows not drawn</div>` : ''}`;
}

function filterViz(p){
  const tm = p.from.match(/^"?(\w+)"?(?:\s+(?:as\s+)?(\w+))?$/i); if (!tm) return '';
  const t = tm[1], al = tm[2] ? ' ' + tm[2] : '';
  const all = q(`SELECT rowid AS __r, * FROM "${t}" LIMIT 400`);
  const cols = all.columns.slice(1);
  let rows = all.values.map(v => ({id:v[0], v:v.slice(1)}));
  const W = p.where ? ' WHERE ' + p.where : '';
  let keep = null, gmap = null, gkeep = null, gN = 0;
  if (p.where) keep = new Set(q(`SELECT rowid FROM "${t}"${al}${W}`).values.map(r => r[0]));
  if (p.group) {
    try {
      const g = q(`SELECT rowid, ${p.group} FROM "${t}"${al}${W}`).values;
      const ids = new Map(); gmap = new Map();
      g.forEach(r => { const k = JSON.stringify(r.slice(1)); if (!ids.has(k)) ids.set(k, ids.size); gmap.set(r[0], ids.get(k)); });
      gN = ids.size;
      if (p.having) { gkeep = new Set(q(`SELECT ${p.group} FROM "${t}"${al}${W} GROUP BY ${p.group} HAVING ${p.having}`).values.map(r => ids.get(JSON.stringify(r)))); }
    } catch (e) { gmap = null; }
  }
  if (keep) rows.sort((a, b) => (keep.has(b.id) ? 1 : 0) - (keep.has(a.id) ? 1 : 0));
  if (gmap) rows.sort((a, b) => (gmap.get(a.id) ?? 999) - (gmap.get(b.id) ?? 999));
  const sel = p.sel.trim() === '*' ? new Set(cols) : colsIn(p.sel, cols);
  const flt = colsIn(p.where, cols);
  let cap = `Starting table <b>${esc(t)}</b> has ${all.values.length} rows.`;
  if (keep) cap += ` <b>WHERE</b> kept <b>${keep.size}</b> and crossed out ${all.values.length - keep.size}.`;
  if (gmap) cap += ` <b>GROUP BY</b> made <b>${gN}</b> bucket${gN === 1 ? '' : 's'}; each colour becomes one result row.`;
  if (gkeep) cap += ` <b>HAVING</b> kept ${gkeep.size} bucket${gkeep.size === 1 ? '' : 's'}; faded buckets were dropped.`;
  cap += ` Yellow headers are the columns you selected${flt.size ? ', underlined ones are used in the filter' : ''}.`;
  return `<h4>What happened to the table</h4><p class="cap">${cap}</p>` + vtable(cols, rows, {sel, flt,
    cls: r => (keep && !keep.has(r.id)) || (gkeep && gmap && gmap.has(r.id) && !gkeep.has(gmap.get(r.id))) ? 'out' : '',
    grp: r => gmap && gmap.has(r.id) ? gmap.get(r.id) : null});
}

function joinViz(p){
  const KW = '(?:inner|left|right|full|cross|join|on|where|natural|outer)\\b';
  const re = new RegExp(`^"?(\\w+)"?(?:\\s+(?:as\\s+)?(?!${KW})(\\w+))?\\s+(?:(inner|left|right|full)(?:\\s+outer)?\\s+)?join\\s+"?(\\w+)"?(?:\\s+(?:as\\s+)?(?!${KW})(\\w+))?\\s+on\\s+\\(?\\s*(\\w+)\\.(\\w+)\\s*=\\s*(\\w+)\\.(\\w+)`, 'i');
  const m = mask(p.from).match(re); if (!m) return '';
  const [, t1, a1, ty, t2, a2, x1, c1, x2, c2] = m;
  const kind = (ty || 'inner').toUpperCase();
  const isL = x => x.toLowerCase() === (a1 || t1).toLowerCase() || x.toLowerCase() === t1.toLowerCase();
  const lk = isL(x1) ? c1 : c2, rk = isL(x1) ? c2 : c1;
  const L = q(`SELECT * FROM "${t1}" LIMIT 400`), R = q(`SELECT * FROM "${t2}" LIMIT 400`);
  const li = L.columns.findIndex(c => c.toLowerCase() === lk.toLowerCase()), ri = R.columns.findIndex(c => c.toLowerCase() === rk.toLowerCase());
  if (li < 0 || ri < 0) return '';
  const lset = new Set(L.values.map(r => r[li])), rset = new Set(R.values.map(r => r[ri]));
  const cmap = new Map();
  [...lset].filter(k => k !== null && rset.has(k)).forEach(k => cmap.set(k, cmap.size));
  const keepL = kind === 'LEFT' || kind === 'FULL', keepR = kind === 'RIGHT' || kind === 'FULL';
  const mk = (vals, i, keep) => vals.map(v => ({v, k:v[i], note:cmap.has(v[i]) ? '' : keep ? 'kept, NULLs' : 'dropped'})).sort((a, b) => (cmap.get(a.k) ?? 999) - (cmap.get(b.k) ?? 999));
  const lrows = mk(L.values, li, keepL), rrows = mk(R.values, ri, keepR);
  const opt = (cols, key, keep) => ({sel:new Set([cols.find(c => c.toLowerCase() === key.toLowerCase())]), cls:r => cmap.has(r.k) ? '' : keep ? '' : 'out', grp:r => cmap.has(r.k) ? cmap.get(r.k) : null, max:14});
  const more = (mask(p.from).match(/\bjoin\b/gi) || []).length > 1 ? ' Your query has more joins; this shows the first one.' : '';
  const say = {INNER:'Only rows whose key appears on <b>both</b> sides survive. Uncoloured rows found no partner and are dropped.', LEFT:'Every row of the <b>left</b> table survives. Left rows with no partner stay, with NULLs on the right side.', RIGHT:'Every row of the <b>right</b> table survives. Right rows with no partner stay, with NULLs on the left.', FULL:'Every row from <b>both</b> tables survives. Rows without a partner get NULLs.'}[kind];
  return `<h4>${kind} JOIN on ${esc(t1)}.${esc(lk)} = ${esc(t2)}.${esc(rk)}</h4><p class="cap">${say} Same colour = matching key, so those rows are glued into result rows.${more}</p>
  <div class="jw"><div><h5>${esc(t1)} (left)</h5>${vtable(L.columns, lrows, opt(L.columns, lk, keepL))}</div><div><h5>${esc(t2)} (right)</h5>${vtable(R.columns, rrows, opt(R.columns, rk, keepR))}</div></div>`;
}

function planViz(o){
  const di = o.cols.indexOf('detail');
  return `<h4>Query plan, in plain words</h4><ul class="plan">${o.rows.map(r => { const d = String(r[di]); const fast = /SEARCH/.test(d) || /COVERING INDEX/.test(d); const slow = /^SCAN/.test(d) && !fast;
    const msg = fast ? 'Fast: the database jumps straight to the matching rows using an index.' : slow ? 'Slow on big tables: the database reads every single row.' : /TEMP B-TREE/.test(d) ? 'Builds a temporary sorted structure (for ORDER BY, GROUP BY or DISTINCT).' : 'A step in the plan.';
    return `<li class="${fast ? 'fast' : slow ? 'slow' : ''}"><b>${esc(d)}</b>${msg}</li>`; }).join('')}</ul>`;
}

/* ---------- errors ---------- */
const HELP = [
  [/UNIQUE constraint failed|PRIMARY KEY/i, 'That value already exists in a column marked UNIQUE or PRIMARY KEY, and duplicates are not allowed.'],
  [/NOT NULL constraint failed/i, 'A required column (NOT NULL) was left empty.'],
  [/CHECK constraint failed/i, 'The value broke a CHECK rule on the column.'],
  [/FOREIGN KEY constraint failed/i, 'You pointed to a row that does not exist in the parent table (or tried to delete a row other rows still point to).'],
  [/no such table/i, 'That table does not exist. Check the spelling, or look at "Your database right now" below. If you dropped or never created it, press Reset database or create it first.'],
  [/no such column/i, 'That column does not exist in the table. Check the spelling and which table it belongs to.'],
  [/already exists/i, 'Something with that name already exists. Use DROP TABLE name; first, or pick a new name.'],
  [/syntax error|incomplete input/i, 'SQL could not understand the command near the word shown. Check commas between columns, closing brackets, single quotes around text, and the semicolon at the end.'],
  [/misuse of aggregate/i, 'An aggregate like AVG() or COUNT() was used in the wrong place. Inside a filter, aggregates belong in HAVING, not WHERE.'],
  [/ambiguous column/i, 'Two joined tables both have a column with this name. Put the table alias in front, like s.student_id.'],
  [/values for .* columns/i, 'The number of values does not match the number of columns you listed.']
];

/* ---------- checking exercises ---------- */
function same(o, a){
  let r; try { const x = db.exec(a); r = x[x.length - 1]; } catch (e) { return false; }
  if (!r || r.columns.length !== o.cols.length || r.values.length !== o.rows.length) return false;
  const n = v => typeof v === 'number' ? String(Math.round(v * 1e4) / 1e4) : v === null ? '∅' : String(v);
  const A = o.rows.map(x => x.map(n).join('|')), B = r.values.map(x => x.map(n).join('|'));
  if (!/\border\s+by\b/i.test(a.replace(/over\s*\([^)]*\)/gi, ''))) { A.sort(); B.sort(); }
  return A.every((x, i) => x === B[i]);
}
function check(outs, err){
  const l = LESSONS[cur], got = [];
  const last = [...outs].reverse().find(o => o.cols.length);
  l.k.forEach((t, j) => {
    const id = l.id + '.' + j; if (st.done[id]) return;
    let ok = false;
    if (t.t === 'error') ok = !!err && err.includes(t.m);
    else if (t.t === 'state') { try { ok = !!q(t.v).values[0]?.[0]; } catch (e) { ok = false; } }
    else if (last) ok = same(last, t.a);
    if (ok) { st.done[id] = 1; got.push(j + 1); }
  });
  if (got.length) { save(); renderNav(); renderLesson(); }
  return got;
}

/* ---------- run ---------- */
function run(){
  const sql = $('ed').value; if (!sql.trim() || !db) return;
  const before = snap(), outs = []; let err = null;
  const t0 = performance.now();
  try {
    for (const s of db.iterateStatements(sql)) {
      const text = s.getSQL(), cols = s.getColumnNames(), rows = [];
      while (s.step()) rows.push(s.get());
      outs.push({text, cols, rows});
    }
  } catch (e) { err = String(e.message || e); }
  const ms = performance.now() - t0;
  lastDiff = diff(before, snap());
  const got = check(outs, err);
  const last = [...outs].reverse().find(o => o.cols.length);
  let h = '';
  if (got.length) h += `<div class="box win">Exercise ${got.join(' and ')} done. Nice work!</div>`;
  if (err) { const help = HELP.find(x => x[0].test(err)); h += `<div class="box err"><h4>Error</h4><p class="mono" style="font-size:14px">${esc(err)}</p>${help ? `<p><b>What it means:</b> ${help[1]}</p>` : ''}${outs.length ? `<p style="font-size:14px">${outs.length} statement${outs.length > 1 ? 's' : ''} before it ran fine; the rest were skipped.</p>` : ''}</div>`; }
  if (last) {
    const s = last.text.replace(/--[^\n]*/g, ' ').replace(/\s+/g, ' ').trim().replace(/;$/, '');
    if (/^explain/i.test(s) && last.cols.includes('detail')) h += `<div class="box">${planViz(last)}</div>`;
    else {
      let p = null; try { p = parse(s); } catch (e) {}
      let v = '';
      if (/^(select|with)\b/i.test(s)) v += pipeline(s, p);
      if (p && p.from) { try { v += /\bjoin\b/i.test(mask(p.from)) ? joinViz(p) : (!/\bselect\b/i.test(mask(p.from)) && !/,/.test(p.from) ? filterViz(p) : ''); } catch (e) {} }
      if (v) h += `<div class="box">${v}</div>`;
      h += `<div class="box"><h4>Result: ${last.rows.length} row${last.rows.length === 1 ? '' : 's'}</h4>${last.cols.length ? vtable(last.cols, last.rows.map(v => ({v})), {max:200}) : ''}${last.rows.length ? '' : '<p class="more">No rows matched.</p>'}</div>`;
    }
  }
  const ch = Object.entries(lastDiff);
  if (ch.length) h += `<div class="box"><h4>Changes to your tables</h4><p class="cap" style="margin:0">${ch.map(([t, d]) => d.dropped ? `<b>${esc(t)}</b> dropped` : d.created ? `<b>${esc(t)}</b> created${d.add.size ? ` with ${d.add.size} row${d.add.size > 1 ? 's' : ''}` : ''}` : `<b>${esc(t)}</b>: ${[d.add.size && d.add.size + ' added', d.chg.size && d.chg.size + ' changed', d.del.length && d.del.length + ' deleted'].filter(Boolean).join(', ') || 'structure changed'}`).join(' · ')}. Scroll down to see them highlighted.</p></div>`;
  else if (!last && !err) h += `<div class="box"><p class="cap" style="margin:0">Ran fine, but nothing changed and no rows were returned.</p></div>`;
  $('out').innerHTML = h;
  edits[LESSONS[cur].id] = $('ed').value; save(); saveDB();
  $('status').textContent = `${outs.length} statement${outs.length === 1 ? '' : 's'} ran in ${ms < 1 ? ms.toFixed(2) : ms.toFixed(1)} ms${err ? ', then an error stopped it' : ''}.`;
  renderDB();
}
$('run').addEventListener('click', run);
$('ed').addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(); }
  if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); const a = e.target, i = a.selectionStart; a.setRangeText('  ', i, a.selectionEnd, 'end'); }
});
$('ex').addEventListener('click', () => { $('ed').value = LESSONS[cur].s; });
$('clr').addEventListener('click', () => { $('ed').value = ''; $('ed').focus(); });
$('rst').addEventListener('click', () => { if (!db) return; freshDB(); lastDiff = {}; renderDB(); $('out').innerHTML = '<div class="box"><p class="cap" style="margin:0">Database reset to the starting data. Your exercise progress is kept.</p></div>'; $('status').textContent = 'Ready. Press Run.'; saveDB(); });

/* ---------- save, load, start over ---------- */
function ask(text){ return new Promise(res => { $('mtext').textContent = text; $('modal').hidden = false; $('myes').focus();
  const done = v => { $('modal').hidden = true; $('myes').onclick = $('mno').onclick = null; res(v); };
  $('myes').onclick = () => done(true); $('mno').onclick = () => done(false); }); }
function download(name, blob){ const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }
const toB64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
const fromB64 = b => Uint8Array.from(atob(b), c => c.charCodeAt(0));
let edT = 0;
$('ed').addEventListener('input', () => { clearTimeout(edT); edT = setTimeout(() => { edits[LESSONS[cur].id] = $('ed').value; save(); }, 600); });
$('exp').addEventListener('click', () => {
  edits[LESSONS[cur].id] = $('ed').value;
  const data = {app:'sql-practice-lab', version:1, savedAt:new Date().toISOString(), done:st.done, lesson:cur, edits, db:db ? toB64(exportDB()) : null};
  const d = new Date(), day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  download(`sql-lab-progress-${day}.json`, new Blob([JSON.stringify(data)], {type:'application/json'}));
});
$('imp').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    if (data.app !== 'sql-practice-lab') throw new Error('not ours');
    if (!(await ask(`Load the progress saved on ${new Date(data.savedAt).toLocaleString()}? It replaces the progress in this browser.`))) return;
    st.done = data.done || {}; Object.keys(edits).forEach(k => delete edits[k]); Object.assign(edits, data.edits || {});
    st.lesson = cur = Math.min(Math.max(0, data.lesson | 0), LESSONS.length - 1); save();
    if (data.db && SQLJS) openBytes(fromB64(data.db)); saveDB();
    lastDiff = {}; renderNav(); renderLesson(); $('ed').value = edits[LESSONS[cur].id] ?? LESSONS[cur].s; if (db) renderDB();
    $('out').innerHTML = '<div class="box win">Progress loaded. Welcome back!</div>';
  } catch (err) { $('out').innerHTML = '<div class="box err"><h4>That file could not be loaded</h4><p>Choose a file made with "Save progress file" in this lab.</p></div>'; }
});
$('dlb').addEventListener('click', () => { if (db) download('sql-practice.sqlite', new Blob([exportDB()], {type:'application/x-sqlite3'})); });
$('wipe').addEventListener('click', async () => {
  if (!(await ask('Start over? This clears every tick, your saved SQL and your tables in this browser. Save a progress file first if you want to keep them.'))) return;
  st.done = {}; Object.keys(edits).forEach(k => delete edits[k]); st.lesson = cur = 0; save();
  try { await IDB.del('db'); } catch (e) {}
  if (SQLJS) freshDB(); lastDiff = {}; renderNav(); renderLesson(); $('ed').value = LESSONS[0].s; if (db) renderDB(); $('out').innerHTML = '';
});
$('modal').addEventListener('keydown', e => { if (e.key === 'Escape') $('mno').click(); });

/* ---------- start ---------- */
if (REPO_URL) { $('repo').href = REPO_URL; $('repo').hidden = false; }
renderNav(); renderLesson();
$('ed').value = edits[LESSONS[cur].id] ?? LESSONS[cur].s;
if (Object.keys(st.done).length) $('saved').textContent = 'Welcome back! Your progress was restored.';

/* Engine: the fast WebAssembly build first; the plain-JavaScript build works even when the page is opened as a file. */
const ENGINES = [
  {src:'lib/sql-wasm.js', cfg:{locateFile:f => 'lib/' + f}},
  {src:'lib/sql-asm.js', cfg:{}},
  {src:'https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/sql-asm.js', cfg:{}}
];
async function start(S){
  SQLJS = S;
  let saved = null; try { saved = await IDB.get('db'); } catch (e) {}
  if (saved) { try { openBytes(saved); } catch (e) { freshDB(); } } else freshDB();
  renderDB(); $('run').disabled = false; $('status').textContent = saved ? 'Ready. Your tables from last time are loaded.' : 'Ready. Press Run.';
}
function load(i){
  if (i >= ENGINES.length) { $('status').textContent = 'Could not load the SQL engine. Reload the page, or check your internet connection.'; return; }
  const sc = document.createElement('script'); sc.src = ENGINES[i].src;
  sc.onload = () => initSqlJs(ENGINES[i].cfg).then(start).catch(() => { window.initSqlJs = undefined; load(i + 1); });
  sc.onerror = () => load(i + 1);
  document.head.appendChild(sc);
}
load(0);
}
