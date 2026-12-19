// Checks that every lesson's setup, example and answers still work.
// Run with: npm test
import fs from 'node:fs';
import initSqlJs from 'sql.js';

const src = fs.readFileSync(new URL('../js/lessons.js', import.meta.url), 'utf8');
const { BASE, LESSONS } = new Function(src + '\nreturn { BASE, LESSONS };')();
const SQL = await initSqlJs();
const db = new SQL.Database();
db.exec(BASE);

let failures = 0;
const fail = (msg) => { failures++; console.log('  ✗ ' + msg); };
const ids = new Set();

for (const [i, l] of LESSONS.entries()) {
  console.log(`${i + 1}. ${l.t}`);
  if (ids.has(l.id)) fail(`duplicate lesson id "${l.id}"`);
  ids.add(l.id);
  for (const key of ['id', 'lv', 't', 'c', 's', 'k']) if (!l[key]) fail(`missing "${key}"`);
  if (l.setup) { try { db.exec(l.setup); } catch (e) { fail('setup: ' + e.message); } }
  if (!l.k.some(t => t.a === l.s)) { try { db.exec(l.s); } catch (e) { fail('example: ' + e.message); } }
  l.k.forEach((t, j) => {
    const name = `exercise ${j + 1}`;
    if (t.t === 'error') {
      try { db.exec(t.a); fail(`${name}: expected an error containing "${t.m}" but it ran`); }
      catch (e) { if (!e.message.includes(t.m)) fail(`${name}: wrong error: ${e.message}`); }
    } else {
      try { db.exec(t.a); } catch (e) { return fail(`${name}: answer failed: ${e.message}`); }
      if (t.t === 'state') {
        try { if (!db.exec(t.v)[0]?.values[0]?.[0]) fail(`${name}: check query is false after the answer ran`); }
        catch (e) { fail(`${name}: check query failed: ${e.message}`); }
      }
    }
  });
}

console.log(failures ? `\n${failures} problem(s) found.` : `\nAll ${LESSONS.length} lessons OK.`);
process.exit(failures ? 1 : 0);
