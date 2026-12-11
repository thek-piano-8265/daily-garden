const assert = require('assert');
const G = require('../garden.js');

function days(from, n, skip) {
  const s = {};
  for (let i = 0; i < n; i++) { const k = G.addDays(from, i); if (!(skip || []).includes(k)) s[k] = true; }
  return s;
}

assert.strictEqual(G.addDays('2026-12-31', 1), '2027-01-01');
assert.strictEqual(G.stage(0).name, 'Seed');
assert.strictEqual(G.stage(3).name, 'Sprout');
assert.strictEqual(G.stage(45).name, 'Blooming tree');
assert.strictEqual(G.stage(5).toNext, 5);

// 5 done days ending today
let s = days('2026-12-07', 5);
assert.strictEqual(G.streak(s, '2026-12-11').days, 5);
// today not yet done -> streak counts up to yesterday
assert.strictEqual(G.streak(s, '2026-12-12').days, 5);
// gap of one day with no rain day -> streak resets
s = days('2026-12-01', 11, ['2026-12-05']);
assert.strictEqual(G.streak(s, '2026-12-11').days, 6);
// 7 done days earn a rain day that bridges the gap
s = days('2026-12-01', 11, ['2026-12-08']);
const r = G.streak(s, '2026-12-11');
assert.strictEqual(r.days, 10);
assert.strictEqual(r.rainDaysUsed, 1);
assert.strictEqual(r.rainDaysLeft, 0);

// week: 2026-12-11 is a Friday -> Mon..Fri
assert.strictEqual(G.weekCount(days('2026-12-01', 11), '2026-12-11'), 5);
const hm = G.heatmap({}, '2026-12-11', 12);
assert.strictEqual(hm.length, 84);
assert.strictEqual(hm[0].date, '2026-09-21');
assert.strictEqual(hm.filter(c => c.future).length, 2);

assert.strictEqual(G.validate(null), null);
assert.strictEqual(G.validate({ habits: 'x' }), null);
const v = G.validate({ habits: [{ name: 'a'.repeat(60), target: 99, done: { 'bad': true, '2026-12-01': true } }, { name: 5 }] });
assert.strictEqual(v.habits.length, 1);
assert.strictEqual(v.habits[0].name.length, 40);
assert.strictEqual(v.habits[0].target, 7);
assert.deepStrictEqual(Object.keys(v.habits[0].done), ['2026-12-01']);

console.log('all garden tests passed');
