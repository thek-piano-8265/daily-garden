/* Daily Garden — procedural SVG plant. Same habit id always grows the same shape. */
(function (root) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  function rng(seed) {
    var h = 2166136261;
    for (var i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000) / 1000; };
  }
  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var PETALS = ['#e86a92', '#f2b134', '#9b6bd3', '#f07c4a', '#5b8fb9'];

  // stageIndex 0..4, progress 0..1 inside the stage, thirsty = streak broken today
  function drawPlant(id, stageIndex, progress, thirsty) {
    var r = rng(id);
    var svg = el('svg', { viewBox: '0 0 120 140', 'aria-hidden': 'true' });
    el('ellipse', { cx: 60, cy: 128, rx: 44, ry: 9, fill: '#8a5a3b' }, svg);
    var leaf = thirsty ? '#a3a86b' : '#2f6b3a', leaf2 = thirsty ? '#c2bf86' : '#7fb069';
    var growth = Math.min(1, (stageIndex + progress) / 4);
    if (stageIndex === 0) {
      el('ellipse', { cx: 60, cy: 122, rx: 7, ry: 5, fill: '#5e3b23' }, svg);
      if (progress > 0) el('path', { d: 'M60 120 q2 -' + (4 + progress * 8) + ' 6 -' + (6 + progress * 8),
        stroke: leaf2, 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }, svg);
      return svg;
    }
    var h = 22 + growth * 88, lean = (r() - 0.5) * 16, topX = 60 + lean, topY = 124 - h;
    var g = el('g', { 'class': 'grow' }, svg);
    if (thirsty) g.setAttribute('transform', 'rotate(' + (lean > 0 ? 6 : -6) + ' 60 124)');
    el('path', { d: 'M60 124 Q' + (60 - lean) + ' ' + (124 - h / 2) + ' ' + topX + ' ' + topY,
      stroke: stageIndex >= 3 ? '#6b4a2f' : leaf, 'stroke-width': 2 + stageIndex * 1.5,
      fill: 'none', 'stroke-linecap': 'round' }, g);
    var leaves = 2 + stageIndex * 2 + Math.floor(progress * 2);
    for (var i = 0; i < leaves; i++) {
      var t = 0.25 + 0.7 * (i / leaves), side = i % 2 ? 1 : -1;
      var x = 60 + lean * t * t, y = 124 - h * t, s = 6 + stageIndex * 2 + r() * 4;
      el('ellipse', { cx: x + side * s * 0.8, cy: y, rx: s, ry: s * 0.45, fill: i % 3 ? leaf : leaf2,
        transform: 'rotate(' + (side * (20 + r() * 25)) + ' ' + x + ' ' + y + ')' }, g);
    }
    if (stageIndex >= 3) {
      el('circle', { cx: topX, cy: topY + 4, r: 14 + stageIndex * 4 + progress * 4, fill: leaf, opacity: 0.85 }, g);
      el('circle', { cx: topX - 8, cy: topY + 10, r: 10 + stageIndex * 2, fill: leaf2, opacity: 0.8 }, g);
    }
    if (stageIndex === 4 && !thirsty) {
      var color = PETALS[Math.floor(r() * PETALS.length)];
      for (var f = 0; f < 5; f++)
        el('circle', { cx: topX + (r() - 0.5) * 34, cy: topY + (r() - 0.3) * 26, r: 3.5, fill: color }, g);
    }
    return svg;
  }
  root.drawPlant = drawPlant;
})(typeof self !== 'undefined' ? self : this);
