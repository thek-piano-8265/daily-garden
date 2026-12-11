/* Daily Garden — pure habit logic (browser + node). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Garden = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var DAY = 86400000;
  var STAGES = [
    { min: 0, name: 'Seed' }, { min: 3, name: 'Sprout' },
    { min: 10, name: 'Sapling' }, { min: 21, name: 'Young tree' },
    { min: 40, name: 'Blooming tree' }
  ];

  function key(d) {
    var y = d.getFullYear(), m = d.getMonth() + 1, x = d.getDate();
    return y + '-' + (m < 10 ? '0' : '') + m + '-' + (x < 10 ? '0' : '') + x;
  }
  function parse(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(k, n) { var d = parse(k); d.setDate(d.getDate() + n); return key(d); }

  function stage(total) {
    var s = 0;
    for (var i = 0; i < STAGES.length; i++) if (total >= STAGES[i].min) s = i;
    var next = STAGES[s + 1];
    return { index: s, name: STAGES[s].name,
      progress: next ? (total - STAGES[s].min) / (next.min - STAGES[s].min) : 1,
      toNext: next ? next.min - total : 0 };
  }

  // Streak with forgiveness: "rain days" bridge a missed day without breaking.
  // Each 7 consecutive done-days earns 1 rain day (max 2 banked).
  function streak(doneSet, today) {
    var k = doneSet[today] ? today : addDays(today, -1);
    var run = 0, bank = 0, earned = 0, used = 0, guard = 0;
    // walk backwards; collect sequence first, then replay forwards for bank
    var seq = [];
    while (guard++ < 3660) {
      if (doneSet[k]) seq.push(1);
      else if (seq.length && doneSet[addDays(k, -1)]) seq.push(0);
      else break;
      k = addDays(k, -1);
    }
    seq.reverse();
    for (var i = 0; i < seq.length; i++) {
      if (seq[i]) { run++; earned++; if (earned % 7 === 0 && bank < 2) bank++; }
      else if (bank > 0) { bank--; used++; }
      else { run = 0; earned = 0; used = 0; }
    }
    return { days: run, rainDaysLeft: bank, rainDaysUsed: used };
  }

  function weekCount(doneSet, today) {
    var d = parse(today), dow = (d.getDay() + 6) % 7, n = 0;
    for (var i = 0; i <= dow; i++) if (doneSet[addDays(today, -i)]) n++;
    return n;
  }

  function heatmap(doneSet, today, weeks) {
    var d = parse(today), dow = (d.getDay() + 6) % 7;
    var start = addDays(today, -(dow + 7 * (weeks - 1)));
    var cells = [];
    for (var i = 0; i < weeks * 7; i++) {
      var k = addDays(start, i);
      cells.push({ date: k, done: !!doneSet[k], future: k > today });
    }
    return cells;
  }

  function total(doneSet) { var n = 0; for (var k in doneSet) if (doneSet[k]) n++; return n; }

  function validate(data) {
    if (!data || typeof data !== 'object' || !Array.isArray(data.habits)) return null;
    var out = { version: 2, habits: [] };
    data.habits.forEach(function (h) {
      if (!h || typeof h.name !== 'string') return;
      var done = {};
      if (h.done && typeof h.done === 'object')
        Object.keys(h.done).forEach(function (k) { if (/^\d{4}-\d{2}-\d{2}$/.test(k) && h.done[k]) done[k] = true; });
      out.habits.push({ id: String(h.id || Math.random().toString(36).slice(2)),
        name: h.name.slice(0, 40), target: Math.min(7, Math.max(1, +h.target || 7)),
        created: typeof h.created === 'string' ? h.created : null, done: done });
    });
    return out;
  }

  return { STAGES: STAGES, key: key, addDays: addDays, stage: stage, streak: streak,
    weekCount: weekCount, heatmap: heatmap, total: total, validate: validate };
});
