/* Daily Garden — UI. All user text is rendered with textContent only. */
(function () {
  'use strict';
  var G = window.Garden, KEY = 'daily-garden-v2', OLD = 'daily-garden-v1';
  var $ = function (id) { return document.getElementById(id); };
  var state = load();

  function load() {
    try {
      var raw = localStorage.getItem(KEY) || localStorage.getItem(OLD);
      var v = raw && G.validate(JSON.parse(raw));
      if (v) return v;
    } catch (e) { /* fall through to empty garden */ }
    return { version: 2, habits: [] };
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { say('Could not save on this device.'); } }
  function say(t) { $('msg').textContent = t; }
  function today() { return G.key(new Date()); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  for (var n = 7; n >= 1; n--) {
    var o = document.createElement('option'); o.value = n; o.textContent = n + (n === 1 ? ' day' : ' days');
    $('target').appendChild(o);
  }

  $('add').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('name').value.trim().slice(0, 40);
    if (!name) return;
    state.habits.push({ id: uid(), name: name, target: +$('target').value, created: today(), done: {} });
    $('name').value = ''; save(); render(); say('Planted "' + name + '".');
  });

  function toggle(h) {
    var t = today();
    if (h.done[t]) delete h.done[t]; else h.done[t] = true;
    save(); render();
  }
  function remove(h) {
    if (!confirm('Remove "' + h.name + '" and its history?')) return;
    state.habits = state.habits.filter(function (x) { return x.id !== h.id; });
    save(); render(); say('Removed "' + h.name + '".');
  }

  function plantCard(h, t) {
    var node = $('tpl-plant').content.firstElementChild.cloneNode(true);
    var tot = G.total(h.done), st = G.stage(tot), sk = G.streak(h.done, t);
    var thirsty = !h.done[t] && !h.done[G.addDays(t, -1)] && tot > 0;
    node.querySelector('.art').appendChild(window.drawPlant(h.id, st.index, st.progress, thirsty));
    node.querySelector('.pname').textContent = h.name;
    node.querySelector('.stage').textContent = st.name + (st.toNext ? ' · ' + st.toNext + (st.toNext === 1 ? ' more day to grow' : ' more days to grow') : ' · fully grown');
    node.querySelector('.bar span').style.width = Math.round(st.progress * 100) + '%';
    var wk = G.weekCount(h.done, t);
    node.querySelector('.stats').textContent = 'Streak ' + sk.days + ' · This week ' + wk + '/' + h.target +
      ' · Rain days ' + sk.rainDaysLeft + (sk.rainDaysUsed ? ' (' + sk.rainDaysUsed + ' used)' : '');
    var heat = node.querySelector('.heat'), cells = G.heatmap(h.done, t, 12), on = 0;
    cells.forEach(function (c) {
      var i = document.createElement('i');
      if (c.done) { i.className = 'on'; on++; } else if (c.future) i.className = 'future';
      i.title = c.date; heat.appendChild(i);
    });
    heat.setAttribute('aria-label', on + ' days done in the last 12 weeks');
    var w = node.querySelector('.water');
    w.textContent = h.done[t] ? 'Watered today' : 'Water today';
    w.classList.toggle('done', !!h.done[t]);
    w.setAttribute('aria-pressed', h.done[t] ? 'true' : 'false');
    w.addEventListener('click', function () { toggle(h); });
    node.querySelector('.del').addEventListener('click', function () { remove(h); });
    return node;
  }

  function render() {
    var t = today(), g = $('garden');
    while (g.firstChild) g.removeChild(g.firstChild);
    var best = 0, checked = 0;
    state.habits.forEach(function (h) {
      g.appendChild(plantCard(h, t));
      best = Math.max(best, G.streak(h.done, t).days);
      if (h.done[t]) checked++;
    });
    var n = state.habits.length;
    $('empty').hidden = n > 0;
    $('summary').hidden = n === 0;
    $('summary').textContent = n + (n === 1 ? ' plant' : ' plants') + ' · ' + checked + ' watered today · best streak ' + best + (best === 1 ? ' day' : ' days');
  }

  $('export').addEventListener('click', function () {
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'daily-garden-' + today() + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    say('Backup downloaded.');
  });

  $('import').addEventListener('change', function (e) {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    if (f.size > 2e6) { say('That file is too large to be a garden backup.'); return; }
    var r = new FileReader();
    r.onload = function () {
      var v = null;
      try { v = G.validate(JSON.parse(r.result)); } catch (err) { v = null; }
      if (!v) { say('That file is not a Daily Garden backup. Nothing changed.'); return; }
      if (state.habits.length && !confirm('Replace your current garden with this backup?')) return;
      state = v; save(); render(); say('Restored ' + v.habits.length + ' plants.');
    };
    r.readAsText(f); e.target.value = '';
  });

  $('sample').addEventListener('click', function () {
    var t = today();
    function hist(days, skip) {
      var d = {};
      for (var i = 0; i < days; i++) if (i % skip !== skip - 1) d[G.addDays(t, -i - 1)] = true;
      return d;
    }
    state.habits = [
      { id: uid(), name: 'Read 10 pages', target: 5, created: G.addDays(t, -60), done: hist(45, 6) },
      { id: uid(), name: 'Walk 20 minutes', target: 4, created: G.addDays(t, -20), done: hist(12, 4) },
      { id: uid(), name: 'Drink water before coffee', target: 7, created: t, done: {} }
    ];
    save(); render(); say('Sample garden planted. Remove plants any time.');
  });

  render();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(function () { /* offline mode is optional */ });
  }
})();
