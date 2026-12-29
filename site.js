// Google Sheets booking link (Apps Script web app URL). Leave empty to use Netlify Forms only.
window.WT_SHEETS_URL = 'https://script.google.com/macros/s/AKfycbwBF9dTUUOXc9hJaLkaX9sUT13Zm3yHvShqUjbZ_RGCtVI449radiaShyzjko81mDfj/exec';

// Always open pages at the top (not a remembered scroll position)
(function () {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (location.hash && location.hash !== '#top') return;
  function top() {
    window.scrollTo(0, 0);
    if (document.scrollingElement) document.scrollingElement.scrollTop = 0;
    document.documentElement.scrollTop = 0; document.body.scrollTop = 0;
  }
  top();
  document.addEventListener('DOMContentLoaded', top);
  window.addEventListener('load', function () { top(); setTimeout(top, 60); setTimeout(top, 300); });
  window.addEventListener('pageshow', top);
})();

// Mobile menu
(function () {
  var btn = document.querySelector('.nav-toggle');
  var menu = document.getElementById('menu');
  if (!btn || !menu) return;
  btn.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  menu.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { menu.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
  });
})();

// Runners page: build cards + gathering filter
(function () {
  var root = document.getElementById('runners');
  if (!root || !window.RUNNER_GROUPS) return;
  var TIERS = ['Sweetheart', 'Storybook', 'Once Upon', 'Ever After'];
  var LABEL = ['Sweetheart only', 'Up to Storybook', 'Up to Once Upon', 'Up to Ever After'];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var html = '';
  window.RUNNER_GROUPS.forEach(function (g) {
    html += '<section class="fabric"><div class="fabric-head"><h2>' + esc(g.title) + '</h2><p>' + esc(g.desc) + '</p></div><div class="runner-grid">';
    g.items.forEach(function (r) {
      var ph = r.img
        ? '<div class="ph"><img src="' + esc(r.img) + '" alt="' + esc(r.name + ' ' + r.fabric) + ' runner on a wooden table with candles and flowers" loading="lazy"></div>'
        : '<div class="ph empty">Photo coming soon</div>';
      html += '<article class="runner" data-max="' + r.max + '">' + ph +
        '<div class="meta"><div class="sw" style="background:' + esc(r.hex) + '"></div><div><div class="name">' + esc(r.name) + '</div><div class="fab">' + esc(r.fabric) + '</div></div></div>' +
        '<div class="tags"><span class="pill">' + LABEL[r.max] + (r.soon ? ' · ' + TIERS[r.soon.max] + ' from ' + ['January','February','March','April','May','June','July','August','September','October','November','December'][+r.soon.from.slice(5, 7) - 1] : '') + '</span>' + '' + '</div></article>';
    });
    html += '</div></section>';
  });
  root.innerHTML = html;

  var cards = root.querySelectorAll('.runner');
  var note = document.querySelector('.filter-note');
  var buttons = document.querySelectorAll('.filter-pills button');
  function apply(t) {
    var n = 0;
    cards.forEach(function (c) {
      var ok = t < 0 || Number(c.getAttribute('data-max')) >= t;
      c.classList.toggle('dim', !ok);
      if (ok) n++;
    });
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', Number(b.getAttribute('data-tier')) === t ? 'true' : 'false'); });
    if (note) note.textContent = t < 0 ? '' : n + ' runners available for ' + TIERS[t];
  }
  buttons.forEach(function (b) { b.addEventListener('click', function () { apply(Number(b.getAttribute('data-tier'))); }); });
})();

// ---------- Shared helpers ----------
var WT = (function () {
  var TIERS = ['Sweetheart', 'Storybook', 'Once Upon', 'Ever After'];
  var LABEL = ['Sweetheart only', 'Up to Storybook', 'Up to Once Upon', 'All gatherings'];
  function runners() {
    var out = [];
    (window.RUNNER_GROUPS || []).forEach(function (g) { g.items.forEach(function (r) { out.push(r); }); });
    return out;
  }
  function peso(n) { return '₱' + n.toLocaleString('en-US'); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function fabricLabel(g) { var f = {}; g.items.forEach(function (r) { f[r.fabric] = 1; }); return Object.keys(f).join(' & '); }
  // write a color name in its own runner color, with a soft dark outline on light colors so it stays readable
  function ink(node, hex, script) {
    var c = String(hex || '').replace('#', ''); if (c.length !== 6) return;
    var v = [0, 2, 4].map(function (i) { var x = parseInt(c.substr(i, 2), 16) / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
    var lum = 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2], light = lum > 0.42;   // only colors that fade into the cream background
    node.style.color = '#' + c;
    node.style.textShadow = lum > 0.85 ? '0 1px 1px rgba(60,45,35,.55), 0 0 3px rgba(60,45,35,.45), 0 0 10px rgba(60,45,35,.3)' : '';   // only White needs a shadow
  }
  // runners a gathering uses: 5-meter runners (long) need fewer
  function nr(r, t) { return (r && r.long ? [1, 1, 2, 3] : [1, 1, 3, 4])[t]; }
  // highest gathering a runner can do on a date (more pieces arriving later)
  function maxOn(r, date) { return r.soon && date && date >= r.soon.from ? r.soon.max : r.max; }
  function label(r) { return LABEL[r.max] + (r.soon ? ' · ' + TIERS[r.soon.max] + ' from ' + ['January','February','March','April','May','June','July','August','September','October','November','December'][+r.soon.from.slice(5, 7) - 1] : ''); }
  return { fabricLabel: fabricLabel, TIERS: TIERS, LABEL: LABEL, runners: runners, peso: peso, el: el, ink: ink, nr: nr, maxOn: maxOn, label: label };
})();

// ---------- Runner color picker (runners page) ----------
(function () {
  var sw = document.getElementById('pickerSwatches');
  if (!sw || !window.RUNNER_GROUPS) return;
  var img = document.getElementById('pickerImg'), img2 = document.getElementById('pickerImg2');
  var nameEl = document.getElementById('pickerName'), fabEl = document.getElementById('pickerFab');
  var tierEl = document.getElementById('pickerTier'), quote = document.getElementById('pickerQuote');
  var list = WT.runners(), btns = [];
  var idx = 0;
  window.RUNNER_GROUPS.forEach(function (g) {
    var row = WT.el('div', 'sw-group', '<span class="sw-label">' + WT.fabricLabel(g) + '</span>');
    var box = WT.el('div', 'sw-row');
    g.items.forEach(function (r) {
      var i = idx++;
      var b = WT.el('button', 'swatch');
      b.type = 'button';
      b.style.background = r.hex;
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-label', r.name + ' ' + r.fabric);
      b.title = r.name + ' · ' + r.fabric;
      b.addEventListener('click', function () { pick(i, true); });
      b.addEventListener('mouseenter', function () { new Image().src = r.img; });
      box.appendChild(b); btns.push(b);
    });
    row.appendChild(box); sw.appendChild(row);
  });
  var cur = -1;
  function pick(i, animate) {
    if (i === cur) return;
    var r = list[i]; cur = i;
    btns.forEach(function (b, j) { b.setAttribute('aria-checked', j === i ? 'true' : 'false'); });
    nameEl.textContent = r.name; WT.ink(nameEl, r.hex, true);
    fabEl.textContent = r.fabric + (r.m ? ' · ' + r.m + ' meters' : '');
    tierEl.textContent = WT.label(r);
    quote.href = 'book.html?runner=' + encodeURIComponent(r.name);
    if (!animate) { img.src = r.img; img.alt = r.name + ' ' + r.fabric + ' runner on the table'; return; }
    img2.src = r.img;
    img2.onload = function () {
      img2.classList.add('show');
      setTimeout(function () {
        img.src = r.img; img.alt = r.name + ' ' + r.fabric + ' runner on the table';
        img2.classList.remove('show');
      }, 380);
    };
  }
  var start = 0;
  list.forEach(function (r, i) { if (r.name === 'Blush Pink') start = i; });
  pick(start, false);
  // tapping a card below shows it in the picker
  document.addEventListener('click', function (e) {
    var card = e.target.closest && e.target.closest('.runner');
    if (!card) return;
    var idx = Array.prototype.indexOf.call(document.querySelectorAll('#runners .runner'), card);
    if (idx < 0) return;
    pick(idx, true);
    document.querySelector('.picker').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
})();

// ---------- Build-your-table quote (home page) ----------
(function () {
  var root = document.getElementById('quote');
  if (!root || !window.RUNNER_GROUPS) return;
  var BASE = [500, 1000, 2000, 3000], GUESTS = ['2 guests', '10–15 guests', '15–30 guests', '30–40 guests'];
  var FD = { tiered: [60, 200, 250], glass: [100, 350, 500] }, FB = [700, 1000, 2000];
  // Full Bloom price change: bookings made from Dec 1, 2026 use the new rate (10–15 ₱2,500 · 15–30 stays ₱4,000)
  
  var XFL = [0, 300, 500, 700], XFL_UNTIL = '2027-01-31';   // Full Bloom Christmas flower swap (pine, red berries, eucalyptus), until end of January
  var GERB = [0, 300, 500, 0];   // gerbera vase swap: 10–15 guests (8 small vases, 16 gerberas), 15–30 guests (15 small vases, 30 gerberas); not 30–40 (stock: 30 gerberas)
  var GERB_V = [0, 8, 15, 0];   // small vases per tier, 2 gerberas each
  function gerbOk(t) { return !!GERB_V[t] && (!(avDate && AV && AV.items) || (freeOf('Gerberas') >= 2 * GERB_V[t] && freeOf('Small glass vases') >= GERB_V[t])); }
  var TAPER = [50, 150, 300, 450], GM = [1000, 1000, 1500], LAYER_PER_RUNNER = 200;
  // layering: ₱200 for every runner in the gathering
  function layerFee(t) { if (s.pic) return PIC.layer; return LAYER_PER_RUNNER * WT.nr(s.runner != null ? RUN[s.runner] : null, t); }
  var ALA = [
    { id: 'cakestand', name: 'Gold cake stand', set: '25 cm wide × 20 cm tall', price: 100, max: 1, img: 'img/cake-stand.jpg' },
    { id: 'napbow', name: 'Pink bow disposable napkins', set: 'pack of 10', price: 30, img: 'img/napkin-pink-bow.jpg' },
    { id: 'napflo', name: 'Floral disposable napkins', set: 'pack of 10', price: 30 }
  ], ALA_DEP = 200;
  // how many single pieces each à la carte set uses, for the stock check per date
  var SETS = { cakestand: ['Gold cake stands', 1], napbow: ['Pink bow disposable napkins', 10], napflo: ['Floral disposable napkins', 10], cream: ['Cream LED taper candles', 6], pink: ['Pink LED taper candles', 6], pillar: ['LED pillar candles', 6],
    tiered: ['Tiered gold candle holders', 6], short: ['Gold candle holders', 6], glass: ['Glass candle holders', 6], vase: ['Glass vases', 4] };
  var NICE = { 'Gold cake stands': 'gold cake stands', 'Pink bow disposable napkins': 'pink bow napkins', 'Floral disposable napkins': 'floral napkins', 'Ivory roses': 'faux roses', 'Eucalyptus stems': 'faux eucalyptus', 'Ivory carnations': 'faux carnations', 'Sheer gold placemats': 'gold placemats', 'Jute placemats': 'jute placemats', 'White cloth napkins': 'white cloth napkins', 'Leaf napkin rings': 'leaf napkin rings', 'Red satin napkins': 'red satin napkins', 'Gold napkin rings': 'gold napkin rings', 'Napkin rings': 'napkin rings', 'Name card holders': 'name card holders', 'Cream LED taper candles': 'cream LED taper candles', 'Pink LED taper candles': 'pink LED taper candles',
    'LED pillar candles': 'LED pillar candles', 'Tiered gold candle holders': 'tiered gold candle holders', 'Gold candle holders': 'short gold candle holders',
    'Glass candle holders': 'glass candle holders', 'Glass vases': 'glass vases', 'Clear acrylic vases': 'clear acrylic vases' };
  var MAXG = [2, 15, 30, 40];
  // Full Bloom flowers match the runner: each vase gets 3 flowers in the runner's color, 3 ivory carnations and 3 eucalyptus.
  // Flowers are booked as a whole set per color per day (one Full Bloom per flower color per day).
  var FLOWER_OF = { 'Sage Green': 'Mint Green', 'Dusty Sage': 'Mint Green', 'Aquamarine Blue': 'Baby Blue', 'Buttercup Yellow': 'Yellow', 'Marigold Yellow': 'Yellow',
    'Tangerine Orange': 'Burnt Orange', 'Blush Pink': 'Baby Pink', 'Pearl White': 'White', 'Coffee Brown': 'Brown', 'Rust Brown': 'Brown',
    'Cherry Red': 'Red', 'Ruby Red': 'Red', 'Midnight Black': 'Black', 'Lilac Purple': 'Purple' };
  var FLOWER_STOCK = { 'Mint Green': 12, 'Baby Blue': 12, 'Yellow': 24, 'Burnt Orange': 12, 'Baby Pink': 36, 'White': 36, 'Brown': 24, 'Red': 36, 'Red Roses': 48, 'Black': 25, 'Purple': 12 };   // backup if the sheet can't be reached
  function flowerKey(c) { return 'Faux flowers: ' + c; }
  var FLOWER_HEX = { 'Mint Green': '#b9d5bc', 'Baby Blue': '#bcd3e6', 'Yellow': '#f2d96a', 'Burnt Orange': '#d8763d', 'Baby Pink': '#f1bfcc', 'White': '#f8f5ee', 'Brown': '#8a6349', 'Red': '#c0272f', 'Red Roses': '#9e1b2c', 'Black': '#242424', 'Purple': '#9070b3' };
  // can this flower color be used for a Full Bloom of this size on the chosen date? (one color only, the whole set is booked for the day)
  function flowerOwn(c) { var o = AV && AV.flowers; return o && typeof o[c] === 'number' ? o[c] : (FLOWER_STOCK[c] || 0); }
  // Fairy Godmother: one team, so reservations on the same day must be at least 2 hours apart
  var GM_GAP = 120;   // at least 2 hours apart
  function gmClash(tm) { var g = AV && avDate && AV.gm; if (!g || !g.length || !/^\d{1,2}:\d{2}/.test(tm || '')) return null; var m = +tm.slice(0, 2) * 60 + +tm.slice(3, 5); for (var i = 0; i < g.length; i++) if (Math.abs(g[i] - m) < GM_GAP) return g[i]; return null; }
  function gmBooked() { return AV && avDate && AV.gm && AV.gm.length ? AV.gm.map(function (m) { var h = Math.floor(m / 60), mm = ('0' + m % 60).slice(-2); return (h % 12 || 12) + ':' + mm + (h < 12 ? ' AM' : ' PM'); }) : []; }
  function flowerName(c) { return c === 'Red Roses' ? 'red roses' : c === 'Black' ? 'black roses' : c.toLowerCase() + ' peonies'; }
  function flowerColorOk(c, t) {
    var have = flowerOwn(c);
    if (have < 3 * [1, 4, 8, 12][t]) return false;
    return !avDate || freeOf(flowerKey(c)) >= have;
  }
  // flower colors for the chosen runner(s) and how many of each a Full Bloom needs: { 'Mint Green': 12 } or { 'Mint Green': 6, 'Baby Blue': 6 }
  function fbFlowers(t) {
    var cols = [], NV = [1, 4, 8, 12][t], need = 3 * NV, out = {};
    if (s.fls && s.fls.length) { s.fls.forEach(function (c) { out[c] = need; }); return out; }
    // Mint Green flowers only go with the green runners (Sage Green, Dusty Sage): not offered as a pick for other runners   // flower colors picked by the client (free): 1 color, or 2 with layered runners (3 of each per vase)
    [s.runner, s.layer ? s.runner2 : null].forEach(function (i) { if (i != null && RUN[i]) { var f = FLOWER_OF[RUN[i].name]; if (f && cols.indexOf(f) < 0) cols.push(f); } });
    if (!cols.length) return null;
    cols.forEach(function (c) { out[c] = need; });   // layered runners in 2 colors: 3 of each color per vase, no ivory carnations
    return out;
  }
  // why Full Bloom can't be booked with these flowers ('' = it can)
  function fbFlowerIssue(t) {
    if (s.xfl) return '';   // Christmas flowers: no peonies needed
    if (s.runner == null) return '';
    var fl = fbFlowers(t); if (!fl) return 'not with ' + RUN[s.runner].name;
    var cols = Object.keys(fl), need = 3 * [1, 4, 8, 12][t];
    if (cols.some(function (c) { return flowerOwn(c) < need; })) return 'Not available for ' + GUESTS[t] + ' in this color';
    if (avDate && cols.some(function (c) { return freeOf(flowerKey(c)) < flowerOwn(c); })) return 'flowers fully booked on ' + niceDate(avDate);
    return '';
  }
  // pieces a table uses, for a given setup c = { t, up, holder, taper, mat, ala }
  function needFor(c, extra) {
    var n = {}, add = function (k, q) { if (q) n[k] = (n[k] || 0) + q; };
    var t = c.t, NV = [1, 4, 8, 12][t], NT = [3, 8, 16, 24][t], G = MAXG[t];
    if (c.pic) {   // Whimsy Picnic pieces (the table, mat, blanket and cushions are one set: 1 picnic a day)
      add('Small glass vases', 6); add('Cream LED taper candles', 5); add('Gold candle holders', 5); add('Jute placemats', 10); add('White cloth napkins', 10); add('Leaf napkin rings', 10);
      if (c.picFl === 'roses') { add('Ivory roses', 12); add('Eucalyptus stems', 6); } else add('Gerberas', 12);
      if (c.picCloth) add('Satin tablecloth', 1);
      if (c.ala) ALA.forEach(function (it) { var q = (s.ala[it.id] || 0) + (extra === it.id ? 1 : 0); if (q) add(SETS[it.id][0], q * SETS[it.id][1]); });
      return n;
    }
    if (c.cld) {   // Calla Lily Dream pieces
      var k = c.t === 3 ? 2 : 1;   // 20–40 guests is double
      add('Glass candle holders', 10 * k); add('Cream LED taper candles', 10 * k); add('LED pillar candles', 9 * k);
      add('White cloth napkins', 20 * k); add('Jute placemats', 20 * k); if ((s.card !== 'fold' || sameDay_()) && !napReplaces()) add('Name card holders', 20 * k); add('Calla lilies', 12 * k); add('Ivory carnations', 15 * k); add('Glass vases', 9 * k);
      if (c.ala) ALA.forEach(function (it) { var q = (s.ala[it.id] || 0) + (extra === it.id ? 1 : 0); if (q) add(SETS[it.id][0], q * SETS[it.id][1]); });
      return n;
    }
    if (c.gerb) { add('Small glass vases', GERB_V[t]); add('Gerberas', 2 * GERB_V[t]); }   // gerbera swap: each vase -> 2 small glass vases, 2 gerberas each (Standard, Fairy Dust, Full Bloom)
    else {
    add(c.up === 'fb' ? 'Glass vases' : 'Clear acrylic vases', NV);   // Full Bloom uses glass vases
    if (c.up !== 'fb') { add('Ivory roses', 3 * NV); add('Eucalyptus stems', 3 * NV); add('Ivory carnations', 3 * NV); }
    }
    if (c.up === 'fb') {
      if (!c.gerb) { if (c.xfl) add('Christmas flower vases', NV); else if (!(fbFlowers(t) && Object.keys(fbFlowers(t)).length > 1)) add('Ivory carnations', 3 * NV);
      add('Eucalyptus stems', 3 * NV); }
      add('LED pillar candles', NV); add('LED tea lights', 3 * NV);   // 3 tea lights per vase if (!fbFaux()) add(c.mat === 'jute' ? 'Jute placemats' : 'Sheer gold placemats', G);
      add(c.nap === 'red' ? 'Red satin napkins' : 'White cloth napkins', G); add(c.ring === 'gold' ? 'Gold napkin rings' : 'Leaf napkin rings', G);
      if (!fbFaux() && !napReplaces()) add('Name card holders', G);
    }
    add(c.taper === 'red' ? 'Red LED taper candles' : c.taper ? 'Pink LED taper candles' : 'Cream LED taper candles', NT);
    add(c.up === 'none' ? 'Gold candle holders' : (c.holder === 'glass' ? 'Glass candle holders' : 'Tiered gold candle holders'), NT);
    if (c.ala) ALA.forEach(function (it) { var q = (s.ala[it.id] || 0) + (extra === it.id ? 1 : 0); if (q) add(SETS[it.id][0], q * SETS[it.id][1]); });
    return n;
  }
  function goTo(id) { setTimeout(function () { var el = document.getElementById(id), fs = el && (el.closest('fieldset') || el); if (fs && !fs.hidden) window.scrollTo({ top: fs.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' }); }, 60); }   // after each step, jump to the next one
  function cur() { return { t: s.tier, up: s.up, holder: s.holder, taper: s.taper, gerb: !!s.gerb, mat: s.mat, nap: s.nap, ring: s.ring, ala: true, cld: !!s.cld, pic: !!s.pic, picFl: s.picFl, picCloth: !!s.picCloth, xfl: !!s.xfl && s.up === 'fb' }; }
  function needs(extra) { return needFor(cur(), extra); }
  function freeOf(k) { var f = AV && AV.items; return f && typeof f[k] === 'number' ? f[k] : Infinity; }
  function fits(c) { var n = needFor(c); return Object.keys(n).every(function (k) { return n[k] <= freeOf(k); }); }
  // can this gathering be set at all on the chosen date, with any candle and holder option?
  function tierOk(t) {
    if (!AV || !AV.items) return true;
    var ups = t < 3 ? ['none', 'fd'] : ['none'];
    return ups.some(function (up) { return ['tiered', 'glass'].some(function (h) { return [false, true].some(function (tp) { return fits({ t: t, up: up, holder: h, taper: tp, mat: 'gold', ala: false }); }); }); });
  }
  function shortList(extra) {
    var free = AV && AV.items, out = [];
    if (!free) return out;
    var n = needs(extra);
    Object.keys(n).forEach(function (k) { if (typeof free[k] === 'number' && n[k] > free[k]) out.push([k, Math.max(0, free[k])]); });
    return out;
  }
  function shortMsg() {
    var sl = shortList(); if (!sl.length) return '';
    var extraNames = ALA.map(function (it) { return SETS[it.id][0]; });
    var tableShort = sl.filter(function (x) { return extraNames.indexOf(x[0]) < 0; });
    var nm = function (x) { return NICE[x[0]] || x[0]; };
    if (tableShort.length) return 'Sorry, ' + (s.pic ? 'the picnic' : GUESTS[s.tier]) + ' is fully booked on ' + niceDate(avDate) + ' (not enough ' + tableShort.map(nm).join(' and ') + ' left). ' + (s.pic ? 'Please pick another date' + (s.picFl === 'roses' || s.picFl === 'gerbera' ? ' or the other flowers' : '') + '.' : 'Please pick a smaller gathering or another date.');
    return 'Sorry, we only have ' + sl.map(function (x) { return x[1] + ' ' + nm(x); }).join(' and ') + ' left on ' + niceDate(avDate) + '. Please lower the amount.';
  }

  var RUN = WT.runners();
  var s = { tier: 1, runner: null, vase: 'acrylic', up: 'none', holder: 'tiered', mat: 'gold', nap: 'white', ring: 'leaf', layer: false, runner2: null, ribbon: 'match', ribbonColor: '', taper: false, gm: false, alc: false, ala: {}, pic: false, picFl: 'gerbera', picTable: false, picCloth: false, picHow: 'pickup', card: 'auto', napCard: 'none', napLay: 'own' };
  var q = new URLSearchParams(location.search).get('runner');
  var OLDNAME = { 'Green': 'Sage Green', 'Blue': 'Aquamarine Blue', 'Buttercup': 'Buttercup Yellow', 'Orange': 'Tangerine Orange', 'Pink': 'Blush Pink', 'White': 'Pearl White', 'Marigold': 'Marigold Yellow', 'Mocha Brown': 'Coffee Brown', 'Purple': 'Lilac Purple' };
  if (q) { q = OLDNAME[q] || q; RUN.forEach(function (r, i) { if (r.name === q) s.runner = i; }); }
  // runner availability for the chosen date (from the bookings sheet)
  var AV = null, avDate = '', avBusy = false, avLost = '', avAt = 0;
  // delivery (Full Bloom / Fairy Godmother): zone check runs in the bookings sheet
  var DLV = null, DLVP = null, dlvBusy = false, dlvFor = '';
  function needsDelivery() { return !s.alc && s.gm; }  // only Fairy Godmother has a computed delivery fee; everyone else pays our rider the Grab rate on the day
  var ZONE_NAME = { buhangin: 'Buhangin', lanang: 'Roxas–Lanang–Indangan', picnic: 'Crocodile Park–Azuela–Indangan' };
  function freeArea() { return s.pic ? 'Crocodile Park–Azuela–Indangan' : 'Roxas–Lanang–Indangan'; }
  var DLV_PER_KM = 25, DLV_MAX_KM = 20;   // venues outside Roxas–Lanang–Indangan: per km past it, each way; farther = message us
  // price of ONE trip (drop-off or pickup) for a checked location; null = too far, message us
  function tripPrice(q) {
    if (!q) return null;
    if (q.zone !== 'outside') return s.gm ? 0 : (q.zone === 'buhangin' ? 100 : 200);
    if (q.km <= DLV_MAX_KM) return DLV_PER_KM * q.km;   // per km past Roxas–Lanang–Indangan, each way
    return null;
  }
  function tripWhere(q) {
    if (q.zone !== 'outside') return ZONE_NAME[q.zone];
    return q.km <= DLV_MAX_KM ? q.km + ' km past ' + freeArea() + ', ' + WT.peso(DLV_PER_KM) + '/km' : 'over ' + DLV_MAX_KM + ' km past ' + freeArea();
  }
  function fmt12(tm) { if (!/^\d{1,2}:\d{2}/.test(tm || '')) return ''; var h = +tm.split(':')[0]; return (h % 12 || 12) + ':' + tm.split(':')[1] + ' ' + (h < 12 ? 'AM' : 'PM'); }
  // Extra rental days: 30% of the tablescape price for every day after the first 24 hours
  var EXTRA_RATE = 0.3, EXTRA_MAX = 5;
  function tsPrice() { var t = s.tier; return s.pic ? PIC.price : s.cld ? cldX('price') : BASE[t] + (s.up === 'fd' ? FD[s.holder][t] : s.up === 'fb' ? fbPrice(t) : 0); }
  // Name cards and napkin cards, for every style. Full Bloom and Calla Lily Dream already include name cards in wooden holders.
  var NAPSHAPE = { oval: 'Oval', arch: 'Arch', wavy: 'Wavy', rect: 'Rectangle' };
  var NC_ADD = [100, 250, 450, 600], FOLD = [50, 100, 200, 250], NAPC = { own: [150, 350, 650, 850], design: [250, 450, 750, 950] }, FOLD_X = [0, 50, 100, 150];
  function cardsOk() { return !s.alc && !sameDay_(); }   // no card add-ons for same-day bookings (included wooden name cards stay)
  function ncIncluded() { return !s.pic && (s.cld || (s.up === 'fb' && !fbFaux())); }
  function ct() { return s.pic ? 1 : s.tier; }
  function cardKind() { var k = s.card === 'auto' ? (ncIncluded() ? 'wood' : 'none') : s.card; return k === 'none' && ncIncluded() ? 'wood' : k; }   // wooden holders included (Full Bloom, Calla); folded is an add-on
  function napReplaces() { return cardsOk() && ncIncluded() && s.napCard !== 'none'; }   // napkin cards replace the included name cards
  function namePrice(kind) {
    if (napReplaces()) return 0;
    var t = ct(); kind = kind || cardKind();
    if (kind === 'none') return 0;
    if (s.cld && !s.pic) return kind === 'fold' ? (t === 3 ? 250 : 150) : 0;
    return ncIncluded() ? (kind === 'fold' ? FOLD[t] : 0) : NC_ADD[t] + (kind === 'fold' ? FOLD_X[t] : 0);
  }
  var NAPC_INC = { fb: [0, 300, 500, 700], cld: { 2: 300, 3: 500 } };   // napkin cards when name cards are included (they replace them); designed by us +₱100
  function napCardPrice(t, lay) { var own = (lay || s.napLay) !== 'design', d = own ? 0 : 100; if (s.cld && !s.pic) return NAPC_INC.cld[t === 3 ? 3 : 2] + d; if (ncIncluded()) return NAPC_INC.fb[t] + d; return NAPC[own ? 'own' : 'design'][s.pic ? 1 : t]; }
  function nameLine() { var k = cardKind(); return napReplaces() || k === 'none' ? '' : (k === 'fold' ? 'Folded name cards' : 'Name cards in wooden holders') + (s.ncOwn ? ' · your own design' : ''); }
  // rental items only: no security deposit, delivery, Fairy Godmother (labor) or disposable napkins
  function rentalItems() {
    var t = s.tier, v = tsPrice();
    if (!s.cld && s.layer && s.runner != null) v += layerFee(t);
    if (!s.cld && !s.pic && s.taper) v += TAPER[t];
    if (!s.cld && !s.pic && s.gerb) v += GERB[t];
    if (s.up === 'fb' && s.xfl && !s.gerb) v += XFL[t];
    if (s.pic) v += (s.picTable ? PIC.table : 0) + (s.picCloth ? PIC.cloth : 0);
    v += (s.ala.cakestand || 0) * 100;
    return v;
  }
  function extraPerDay() { return Math.round(rentalItems() * EXTRA_RATE / 10) * 10; }
  function extraFee() { return s.alc ? 0 : (s.extra || 0) * extraPerDay(); }
  function addDays_(v, n) { var p = String(v).split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2] + n, 12); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function pickupText() {
    var pre = s.extra && !s.alc ? 'After ' + s.extra + ' extra rental day' + (s.extra > 1 ? 's' : '') + (avDate ? ' (return by ' + niceDate(addDays_(avDate, s.extra + 1)) + ')' : '') + ' · ' : '';
    return pre + pickupText0();
  }
  function pickupText0() {
    var w = document.querySelector('input[name="pickup_when"]:checked'), t = document.getElementById('qPickTime'), tt = fmt12(t ? t.value : '');
    var e = document.getElementById('qEndTime'), et = s.gm && e ? fmt12(e.value) : '', v = w ? w.value : '', how = '';
    if (s.gm && !s.alc) {
      how = v.indexOf('Same') === 0 ? 'We pack down at the venue' + (tt ? ', ' + tt : '') + (lateFee() ? ' (late-night pack-down, +' + WT.peso(LATE_FEE) + ')' : '')
        : v.indexOf('Next') === 0 ? 'Next-day pickup from the venue' + (tt ? ', venue opens / pickup ' + tt : '') + ' (you pack up, boxes left with you)'
        : 'Next-day pickup from another place' + (tt ? ', ' + tt : '') + ' (you pack up, boxes left with you)';
      return (et ? 'Event ends ' + et + ' · ' : '') + how;
    }
    how = v.indexOf('Same') === 0 ? 'Same day' : 'Next day';
    if (s.pic && !s.alc) return how + (tt ? ', ' + tt : '') + (s.picHow === 'grab' ? ', we collect it' : ', back at Deca Cabantian');
    return how + (tt ? ', ' + tt : '');
  }
  var LATE_FEE = 300;
  function lateFee() {
    if (!s.gm || s.alc) return 0;
    var w = document.querySelector('input[name="pickup_when"]:checked'), t = document.getElementById('qPickTime');
    if (!w || w.value.indexOf('Same') !== 0 || !t || !/^\d{1,2}:\d{2}/.test(t.value)) return 0;
    var mm = toMin_(t.value);
    return (mm >= 23 * 60 || mm <= 90) ? LATE_FEE : 0;   // 11:00 PM to 1:30 AM
  }
  function toMin_(v) { var p = String(v || '').split(':'); return (+p[0]) * 60 + (+p[1] || 0); }
  // pickup time problems: same-day pack-down only until 1:30 AM; next-day pickup from 8:00 AM
  function pickTimeError() {
    var w = document.querySelector('input[name="pickup_when"]:checked'), t = document.getElementById('qPickTime');
    if (s.alc || !w || !t || !/^\d{1,2}:\d{2}/.test(t.value)) return '';
    var mm = toMin_(t.value), same = w.value.indexOf('Same') === 0;
    if (same && s.gm && mm > 90 && mm < 8 * 60) return 'We pack down at the venue until 1:30 AM at the latest. If your event ends later, please choose next-day pickup: pack the items into our boxes, keep them safe overnight, and we’ll pick them up the next day from 8:00 AM.';
    if (!same && mm < 8 * 60) return 'Next-day pickup starts at 8:00 AM. Please choose a time from 8:00 AM.';
    // every rental is 24 hours from delivery, so a next-day pickup can't be later than the delivery time
    var dIn = document.querySelector('input[name="time"]');
    if (!same && dIn && /^\d{1,2}:\d{2}/.test(dIn.value) && mm > toMin_(dIn.value)) {
      var dm = toMin_(dIn.value), h = Math.floor(dm / 60), m2 = ('0' + (dm % 60)).slice(-2);
      return 'Every rental is for 24 hours from delivery, so next-day pickup must be by ' + ((h % 12) || 12) + ':' + m2 + (h < 12 ? ' AM' : ' PM') + '. Please choose an earlier pickup time.';
    }
    return '';
  }
  function syncPick() {
    var gm = !s.alc && s.gm, eb = document.getElementById('qEndBox'), q = document.getElementById('qPickQ'), lb = document.getElementById('qPickTimeLbl');
    if (!eb) return;
    eb.hidden = !gm;
    var ep = document.getElementById('qElse'), nd = document.getElementById('qNextDay');
    if (ep) { ep.hidden = !gm; if (!gm && ep.querySelector('input').checked) document.querySelector('input[name="pickup_when"]').checked = true; }
    var st = document.getElementById('qSameTxt'), nt = document.getElementById('qNextTxt'), et = document.getElementById('qElseTxt');
    var picR = s.pic && !s.alc && !gm;
    if (st) st.textContent = gm ? 'We pack down at the venue' : picR ? 'Same day' : 'Same day, after the event';
    if (nt) nt.textContent = gm ? 'Next day, from the venue' : 'Next day';
    if (et) et.textContent = 'Next day, from another place';
    q.textContent = picR ? (s.picHow === 'grab' ? 'Return (we collect it)' : 'Return to Deca Cabantian') : 'Pickup';
    try { var vh = document.getElementById('qVenueH'); if (vh) vh.textContent = s.pic && !s.alc ? 'Picnic spot & return' : 'Venue & pickup'; var tl = document.getElementById('qTimeLbl'), tn = document.getElementById('qTimeNote'); var pu = s.pic && !s.alc && !gm && s.picHow !== 'grab';
      if (tl) tl.textContent = pu ? 'Pickup time (Deca Cabantian)' : gm ? 'Reservation time' : 'Delivery arrival time';
      if (tn) tn.textContent = pu ? 'This is when you’ll pick up the picnic in Cabantian. The table is about 9 kg, so bring a car.' : gm ? 'Your reservation or event start time. We’ll arrive 1–2 hours before to set up your table.' + (gmBooked().length ? ' Our Fairy Godmother is already booked at ' + gmBooked().join(' and ') + ' on this date, so please pick a time at least 2 hours apart.' : '') : 'This is when your items arrive at the venue, so pick a time that gives you enough time to set up before your event starts.';
      var vn = document.getElementById('qVenueName'); if (vn) vn.placeholder = s.pic && !s.alc ? 'Where’s your picnic? e.g. your garden, a park' : 'e.g. Rustica Bistro, Lanang branch'; } catch (e) {}
    var w = document.querySelector('input[name="pickup_when"]:checked'), v = w ? w.value : '';
    var el = gm && v.indexOf('Picked') === 0, nv = gm && v.indexOf('Next') === 0;
    var pw = document.getElementById('qPickWrap'), ps = document.getElementById('qPickSame'), pb = document.getElementById('qPickBox');
    if (pw) {
      pw.style.display = gm && !el ? 'none' : '';
      ps.parentNode.style.display = el ? 'none' : '';
      pb.hidden = el ? false : ps.checked;
    }
    var rn = document.getElementById('qRentNote'); if (rn) rn.hidden = gm;
    var pn = document.getElementById('qPackNote');
    if (pn) {
      pn.hidden = !gm;
      pn.innerHTML = !gm ? '' : (!el && !nv)
        ? 'Included until <b>11 PM</b>. From 11 PM to <b>1:30 AM</b>, add ' + WT.peso(LATE_FEE) + '. Ending later than 1:30 AM? Please choose next-day pickup.'
        : 'You pack the items into our boxes, switch off all candles, and send us photos.' +
          (nv ? ' Please arrange with the venue to keep them safe overnight.' : '') + ' Pickup from 8:00 AM.' +
          (s.pic ? ' Free pickup within our picnic area.' : ' Free pickup within Roxas–Lanang–Indangan.');
    }
    lb.textContent = picR ? 'Return time' : el ? 'Pickup time' : nv ? 'Pickup time (when the venue opens)' : gm ? 'Pack-down time' : 'Pickup time';
  }
  function selfReturn() { return false; }
  function elsePick() { var x = document.querySelector('#qElse input'); return !!(s.gm && x && x.checked); }
  function pickupSame() { if (elsePick()) return false; var c = document.getElementById('qPickSame'); return selfReturn() || !c || c.checked; }
  function pickQ() { return pickupSame() ? DLV : DLVP; }
  function dlvFar() { return !!(DLV && (tripPrice(DLV) === null || (pickQ() && tripPrice(pickQ()) === null))); }
  function deliveryLine() {
    if (!needsDelivery() || !DLV || !pickQ() || dlvFar()) return null;
    var a = tripPrice(DLV), sr = selfReturn(), b = sr ? 0 : tripPrice(pickQ());
    var note = 'Drop-off (' + tripWhere(DLV) + '): ' + (a ? WT.peso(a) : 'free') + (sr ? ' · Return: by you' : ' · Pickup (' + tripWhere(pickQ()) + '): ' + (b ? WT.peso(b) : 'free'));
    return [sr ? 'Delivery' : 'Delivery & pickup', a + b, null, note];
  }
  function isBooked(r, n) { return !!(AV && AV['b' + n] && AV['b' + n].indexOf(r.name) >= 0); }
  function niceDate(v) { var p = String(v).split('-'); var mo = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; return p.length === 3 ? mo[+p[1] - 1] + ' ' + (+p[2]) : v; }
  // Dates we're fully booked (no bookings at all on these days)
  var BLOCKED = ['2026-11-27', '2026-11-28', '2026-12-06', '2026-12-07'], avBlocked = '';
  var CLOSED = [['2026-12-14', '2026-12-19'], ['2026-12-25', '2026-12-25']];   // we're closed on these dates (no bookings)
  function isClosed(v) { return CLOSED.some(function (r) { return v >= r[0] && v <= r[1]; }); }
  // stock today (before a date is picked): extras that are sold out are not shown at all
  var STOCK0 = null;
  setTimeout(function () { try { if (window.WT_SHEETS_URL && document.getElementById('qAla')) fetch(window.WT_SHEETS_URL + '?avail=' + todayStr_()).then(function (r) { return r.json(); }).then(function (j) { if (j && j.items) { STOCK0 = j.items; try { render(); } catch (e) {} } }).catch(function () {}); } catch (e) {} }, 300);
  function soldOut(k, n) { var f = (AV && AV.items) || STOCK0; return !!(f && typeof f[k] === 'number' && f[k] < n); }
  function checkAvail(v, done) {
    if (BLOCKED.indexOf(v) >= 0 || isClosed(v)) {
      avBlocked = v; AV = null; avDate = '';
      ['qAvDate', 'qDate'].forEach(function (id) { var x = document.getElementById(id); if (x) x.value = ''; });
      var er = document.getElementById('qErr'), fm = document.getElementById('qForm');
      if (er && fm && !fm.hidden) { er.hidden = false; er.textContent = isClosed(v) ? 'Sorry, we’re closed on ' + niceDate(v) + ' and not taking bookings for that date. Please pick another date.' : 'Sorry, we’re fully booked on ' + niceDate(v) + '. Please pick another date.'; }
      render(); if (done) done(); return;
    }
    avBlocked = '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v || '') || !window.WT_SHEETS_URL) { AV = null; avDate = ''; render(); if (done) done(); return; }
    avBusy = true; avDate = v; render();
    var days = [v], nx = s.alc ? 0 : (s.extra || 0); for (var k = 1; k <= nx; k++) days.push(addDays_(v, k));
    Promise.all(days.map(function (d) { return fetch(window.WT_SHEETS_URL + '?avail=' + d).then(function (r) { return r.json(); }); })).then(function (js) {
      if (avDate !== v) return;
      var j = js[0];
      if (j && j.b1 && js.length > 1) {   // a longer rental needs the items free on every day
        js.slice(1).forEach(function (o) {
          if (!o || !o.b1) return;
          ['b1', 'b2', 'b3', 'b4'].forEach(function (b) { (o[b] || []).forEach(function (n) { if ((j[b] || []).indexOf(n) < 0) (j[b] = j[b] || []).push(n); }); });
          if (o.picnic) j.picnic = Math.max(j.picnic || 0, o.picnic);
          if (o.items && j.items) Object.keys(o.items).forEach(function (k2) { if (typeof o.items[k2] === 'number') j.items[k2] = Math.min(typeof j.items[k2] === 'number' ? j.items[k2] : Infinity, o.items[k2]); });
        });
      }
      AV = (j && j.b1) ? j : null; avAt = Date.now(); avBusy = false; render(); if (done) done();
    }).catch(function () { if (avDate !== v) return; AV = null; avBusy = false; render(); if (done) done(); });
  }

  var GM_PAUSED = false;   // Fairy Godmother: same dates as Full Bloom
  var FB_CLOSED = [];   // Full Bloom not bookable on these dates, e.g. [['2026-12-24', '2026-12-26']] (from, to)
  // Special booking link only (book.html?special=bloom): Full Bloom with colored faux flowers, upgraded holders, pillar candles
  // and napkins, no placemats or name cards. Works only on the date below.
  var FB_FAUX = { date: '2026-11-03', price: [0, 800, 1500] };
  var SPECIAL_LINK = /[?&]special=bloom\b/.test(location.search);
  // Calla Lily Dream: a special setup (own price, 2 runners, 10–20 guests). Book page opens with it picked from calla-lily-dream.html.
  var CLD = { price: 3000, deposit: 500, runners: 2, colors: ['Pearl White', 'Blush Pink', 'Sage Green', 'Ruby Red', 'Cherry Red', 'Buttercup Yellow', 'Midnight Black'], img: 'img/cld-main.jpg',
    big: { price: 6000, deposit: 1000, runners: 4, colors: ['Pearl White', 'Blush Pink', 'Sage Green'] } };   // 20–40 guests: only colors with 4 runners
  // Fairy Godmother by guest count (change these when the rates change)
  var GM_RATE = { fb: [1500, 1500, 2000], cld: { 2: 1500, 3: 2500 } };
  function gmPrice(t) { return s.pic ? PIC.gm : s.cld ? GM_RATE.cld[t === 3 ? 3 : 2] : GM_RATE.fb[t]; }
  function cldX(k) { return s.tier === 3 ? CLD.big[k] : CLD[k]; }
  if (/[?&]special=calla\b/.test(location.search)) { s.cld = true; s.tier = 2; }
  // Whimsy Picnic: up to 10 guests, 1 runner, one picnic a day, pickup at Deca Cabantian (delivery on request, subject to availability; Fairy Godmother within the picnic area)
  var PIC = { price: 4000, deposit: 800, gm: 1500, table: 300, cloth: 100, layer: 200, img: { gerbera: 'img/pic-main-1.jpg', roses: 'img/pic-brown-1.jpg' } };
  function picBooked() { return !!(AV && (AV.picnic || 0) >= 1); }
  // Tablescape styles (Book a Table step 1). ?style=std|fd|fb|calla picks one from the Tablescapes page.
  var STYLE_NAME = { none: 'Standard Whimsy', fd: 'Fairy Dust', fb: 'Full Bloom' };
  var styleMsg = '';
  var STYLE_LOCK = /[?&](style=(std|fd|fb|calla|picnic)|special=calla)\b/.test(location.search);
  (function () { var m = location.search.match(/[?&]style=(std|fd|fb|calla|picnic)\b/); if (!m) return; if (m[1] === 'picnic') { s.pic = true; s.tier = 1; } else if (m[1] === 'calla') { s.cld = true; s.tier = 2; } else { s.cld = false; s.up = m[1] === 'std' ? 'none' : m[1]; } })();
  function pickStyle(k) {
    styleMsg = ''; DLV = null; DLVP = null; dlvFor = '';
    if (k === 'pic') { s.pic = true; s.cld = false; s.tier = 1; s.alc = false; s.up = 'none'; s.taper = false; s.gm = false; return; }
    if (s.pic) { s.pic = false; s.gm = false; s.layer = false; s.runner2 = null; }
    if (k === 'cld') { s.cld = true; s.tier = 2; s.alc = false; s.up = 'none'; s.layer = false; s.runner2 = null; s.taper = false; return; }
    if (s.cld) { s.cld = false; s.tier = 1; s.gm = false; }
    s.alc = false; s.up = k; if (k !== 'fb') s.gm = false; if (k !== 'none' && s.tier === 3) s.tier = 2;
  }
  function fbFaux() { return SPECIAL_LINK && !!avDate && avDate === FB_FAUX.date; }
  // Full Bloom goes up on bookings made from Dec 1, 2026 (₱2,500 for 10–15; 15–30 stays ₱4,000)
  var FB_NEW = { from: '2026-12-01', price: [700, 1500, 2500] };
  function fbList() { return todayStr_() >= FB_NEW.from ? FB_NEW.price : FB; }
  function fbPrice(t) { return fbFaux() ? FB_FAUX.price[t] : fbList()[t]; }
  function fbOpen() { return !avDate || fbFaux() || !FB_CLOSED.some(function (r) { return avDate >= r[0] && avDate <= r[1]; }); }
  function napTxt() { return (s.nap === 'red' ? 'Red satin' : 'White cloth') + ' napkins with ' + (s.ring === 'gold' ? 'gold' : 'leaf') + ' rings'; }
  function opt(label, sub, on, click, disabled) {
    var b = WT.el('button', 'q-opt', label + (sub ? '<small>' + sub + '</small>' : ''));
    b.type = 'button'; b.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (disabled) { b.disabled = true; b.hidden = true; } else b.addEventListener('click', click);   // not available: not shown
    return b;
  }
  function todayStr_() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function sameDay_() { var di = document.getElementById('qDate'); return !s.alc && !!di && di.value === todayStr_(); }
  // a small round photo of the chosen runner that stays on the side of the screen, so they can see it without scrolling
  function updBubble() {
    var b = document.getElementById('qBubble');
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'qBubble'; b.className = 'q-bubble'; b.setAttribute('aria-label', 'Your runner'); document.body.appendChild(b);
      b.addEventListener('click', function () { b.classList.toggle('big'); }); }
    var R1 = s.runner != null && !s.alc ? RUN[s.runner] : null, R2b = s.runner2 != null && s.layer ? RUN[s.runner2] : null;
    var form = document.getElementById('quote'), fr = form ? form.getBoundingClientRect() : null;
    var onForm = !!(fr && fr.top < innerHeight - 120 && fr.bottom > 160);
    var ph = document.getElementById('qPhoto'), pr = ph ? ph.getBoundingClientRect() : null, photoSeen = !!(pr && pr.top < innerHeight && pr.bottom > 0 && pr.height > 50);
    var show = !!(R1 && R1.img && onForm && !photoSeen);
    b.hidden = !show; if (!show) return;
    var key = R1.name + '|' + (R2b ? R2b.name : '');
    if (b._k !== key) { b._k = key;
      b.innerHTML = '<span class="q-bub-ph"><img src="' + R1.img + '" alt="">' + (R2b && R2b.img ? '<img class="l2" src="' + R2b.img + '" alt="">' : '') + '</span><span class="q-bub-t">' + R1.name + (R2b ? ' + ' + R2b.name : '') + '</span>'; }
  }
  addEventListener('scroll', function () { try { updBubble(); } catch (e) {} }, { passive: true });
  function render() {
    setTimeout(function () { try { updBubble(); } catch (e) {} }, 0);
    try { var sn = document.getElementById('qSameNote'); if (sn) sn.hidden = !(avDate && avDate === todayStr_()); } catch (e) {}
    if (!fbOpen() && s.up === 'fb') s.up = 'none';
    if (GM_PAUSED) s.gm = false;
    try { syncPick(); } catch (e) {}
    var t = s.tier, $ = function (id) { return document.getElementById(id); };
    // 1 tier
    var tierBox = $('qTier'); tierBox.innerHTML = '';
    if (s.pic) tierBox.appendChild(opt('Up to 10 guests', WT.peso(PIC.price) + ' · picnic', true, function () {}));
    else if (s.cld) {
      tierBox.appendChild(opt('10–20 guests', WT.peso(CLD.price) + ' · up to 2 tables', t !== 3, function () { s.tier = 2; render(); goTo('qAvDate'); }));
      var bigOk = !avDate || fits(Object.assign(cur(), { t: 3 })) && CLD.big.colors.some(function (n) { return !(AV && AV.b4 && AV.b4.indexOf(n) >= 0); });
      if (!bigOk && t === 3) { s.tier = 2; t = 2; tierBox.firstChild.setAttribute('aria-pressed', 'true'); }
      tierBox.appendChild(opt('20–40 guests', bigOk ? WT.peso(CLD.big.price) + ' · up to 4 tables' : 'fully booked on ' + niceDate(avDate), t === 3, function () { s.tier = 3; render(); goTo('qAvDate'); }, !bigOk));
    }
    else WT.TIERS.forEach(function (n, i) {
      if (i === 0) return;   // Sweetheart is no longer offered
      var tOk = !avDate || tierOk(i), noUp = s.up !== 'none' && i === 3;
      var add = s.up === 'fd' ? FD.tiered[i] : s.up === 'fb' && i < 3 ? fbPrice(i) : 0;
      var sub = noUp ? 'Not available for ' + STYLE_NAME[s.up] : !tOk ? 'Fully booked on ' + niceDate(avDate) : (s.up === 'fd' ? 'from ' : '') + WT.peso(BASE[i] + add) + ' · ' + ['', '1 table', 'up to 3 tables', 'up to 4 tables'][i];
      tierBox.appendChild(opt(GUESTS[i], sub, !s.alc && t === i, function () { s.tier = i; s.alc = false; render(); goTo('qAvDate'); }, (noUp || !tOk) && t !== i));
    });
    document.querySelectorAll('.q-pkg').forEach(function (f) { f.hidden = s.alc; });
    // à la carte picker
    var ab = $('qAla'); ab.innerHTML = '';
    ALA.forEach(function (it) {
      var q = s.ala[it.id] || 0;
      var row = WT.el('div', 'q-ala-row' + (q ? ' on' : ''), (it.img ? '<img class="q-ala-img" src="' + it.img + '" alt="">' : '') + '<span class="q-ala-name">' + it.name + '<small>' + it.set + ' · ' + WT.peso(it.price) + '</small></span>');
      var st = WT.el('span', 'q-step-qty');
      var minus = WT.el('button', '', '−'); minus.type = 'button'; minus.setAttribute('aria-label', 'Remove one ' + it.name); minus.disabled = !q;
      minus.addEventListener('click', function () { s.ala[it.id] = Math.max(0, q - 1); render(); });
      var num = WT.el('b', '', String(q));
      var full = !!avDate && shortList(it.id).some(function (x) { return x[0] === SETS[it.id][0]; });
      if (!q && (full || soldOut(SETS[it.id][0], SETS[it.id][1]))) return;   // sold out or booked: don't show it
      if (it.max === 1) {   // only one piece: a simple add / remove toggle
        if (full && !q) row.classList.add('q-ala-full');
        var tg = WT.el('button', 'q-ala-tg' + (q ? ' on' : ''), q ? 'Added ✓' : (full ? 'Booked' : 'Add')); tg.type = 'button'; tg.setAttribute('aria-pressed', q ? 'true' : 'false');
        tg.disabled = !q && ((s.alc && !avDate) || full);
        tg.addEventListener('click', function () { s.ala[it.id] = q ? 0 : 1; render(); });
        row.appendChild(tg); ab.appendChild(row); return;
      }
      var plus = WT.el('button', '', '+'); plus.type = 'button'; plus.setAttribute('aria-label', 'Add one ' + it.name); plus.disabled = q >= (it.max || 10) || (s.alc && !avDate) || full;
      if (full) row.classList.add('q-ala-full');
      plus.addEventListener('click', function () { s.ala[it.id] = q + 1; render(); });
      st.appendChild(minus); st.appendChild(num); st.appendChild(plus); row.appendChild(st); ab.appendChild(row);
    });
    try { var ai = $('qAlaDate'); if (ai && avDate && !ai.value) ai.value = avDate; var ad = $('qAlaDateBox'); if (ad) ad.hidden = !s.alc; var an = $('qAlaNote'); if (an) { an.textContent = s.alc ? (!avDate ? 'Pick your event date first to see what’s available.' : avBusy ? 'Checking what’s available on ' + niceDate(avDate) + '…' : shortMsg()) : ''; an.classList.toggle('warn', !!(s.alc && avDate && shortList().length)); } var sn2 = $('qStockNote'); if (sn2) { var m2 = !s.alc && avDate ? shortMsg() : ''; sn2.textContent = m2; sn2.hidden = !m2; } } catch (e) {}
    ab.appendChild(WT.el('p', 'q-note', 'Disposable napkins are yours to keep.'));
    var alaLines = ALA.filter(function (it) { return s.ala[it.id]; }).map(function (it) { var q = s.ala[it.id]; return [q + ' × ' + it.name + ' (' + it.set + ')', q * it.price]; });
    // 2 runner
    var mx = function (r) { return s.cld ? (cldX('colors').indexOf(r.name) >= 0 ? 9 : -1) : WT.maxOn(r, avDate); }, need = function (r) { return s.cld ? cldX('runners') : s.pic ? 1 : WT.nr(r, t); };
    avLost = '';
    if (s.runner != null && isBooked(RUN[s.runner], need(RUN[s.runner]))) { avLost = RUN[s.runner].name; s.runner = null; }
    var nMain = s.runner != null ? need(RUN[s.runner]) : [1, 1, 3, 4][t];
    if (s.runner2 != null && isBooked(RUN[s.runner2], need(RUN[s.runner2]))) { avLost = RUN[s.runner2].name; s.runner2 = null; }
    if (s.runner != null && mx(RUN[s.runner]) < t) s.runner = null;
    if (s.runner2 != null && (mx(RUN[s.runner2]) < t || s.runner2 === s.runner)) s.runner2 = null;
    var dBox = $('qDlv');
    if (dBox) {
      dBox.hidden = !needsDelivery(); dBox.style.display = needsDelivery() ? '' : 'none';
      var pw = $('qPickWrap'); if (pw) pw.hidden = false;
      var dN = $('qDlvNote'), dlNow = deliveryLine();
      dN.classList.remove('warn');
      if (dlvBusy) dN.textContent = 'Checking your location…';
      else if (DLV === false || DLVP === false) { dN.textContent = 'We couldn’t read that link. Please copy the Google Maps link again (Share → Copy link) and paste it above.'; dN.classList.add('warn'); }
      else if (dlvFar()) { dN.innerHTML = '<b>This location is outside our usual delivery area.</b><br><small>Please message us on Instagram or Facebook before booking, and we’ll see what we can do.</small>'; dN.classList.add('warn'); }
      else if (dlNow) dN.innerHTML = '<b>' + dlNow[0] + ': ' + (dlNow[1] ? WT.peso(dlNow[1]) : 'free') + '</b><br><small>' + dlNow[3] + '</small>' + (DLV.place ? '<br><small>📍 ' + DLV.place + '</small>' : '') + '<br><small>We’ll double-check your location and let you know if anything changes.</small>';
      else dN.textContent = '';
    }
    var avN = $('qAvNote');
    if (avN) {
      avN.classList.toggle('warn', !!avLost || !!avBlocked);
      avN.textContent = avBlocked ? (isClosed(avBlocked) ? 'Sorry, we’re closed on ' + niceDate(avBlocked) + ' and not taking bookings for that date. Please pick another date.' : 'Sorry, we’re fully booked on ' + niceDate(avBlocked) + '. Please pick another date.') : avBusy ? 'Checking what’s available on ' + niceDate(avDate) + '…' :
        avLost ? 'Sorry, ' + avLost + ' is already booked on ' + niceDate(avDate) + '. Please pick another color.' :
        AV && RUN.some(function (r) { return mx(r) >= t && isBooked(r, need(r)); }) ? 'Faded colors are booked on ' + niceDate(avDate) + '.' :
        AV || avDate ? '' : 'Pick your event date first to see which runners are available.';
    }
    var rb = $('qRunner'); rb.innerHTML = '';
    function chips(sel, exclude, pickFn, layerPick) {
      var wrap = WT.el('div', 'q-runners');
      var groups = window.RUNNER_GROUPS;
      groups.forEach(function (g) {
        var row = WT.el('div', 'q-rgroup', '<span class="q-rlabel">' + (g.label || WT.fabricLabel(g)) + '</span>');
        var box = WT.el('div', 'q-rrow');
        g.items.forEach(function (r) {
          if (mx(r) < t) return;   // not offered for this guest count: hide it
          var i = RUN.indexOf(r), cnt = need(r),   // each color needs its own count (long runners need fewer)
              booked = mx(r) >= t && isBooked(r, cnt), ok = mx(r) >= t && i !== exclude && !booked && !!avDate;
          var b = WT.el('button', 'q-chip' + (booked ? ' is-booked' : ''), '<i style="background:' + r.hex + '"></i>' + r.name);
          b.type = 'button'; b.title = r.name + ' · ' + r.fabric + (booked ? ' · booked on ' + niceDate(avDate) : '');
          b.setAttribute('aria-label', r.name + ' ' + r.fabric + (booked ? ' (booked on this date)' : ''));
          b.setAttribute('aria-pressed', sel === i ? 'true' : 'false');
          if (!ok) b.disabled = true; else b.addEventListener('click', function () { pickFn(i); render(); });
          box.appendChild(b);
        });
        if (box.children.length) { row.appendChild(box); wrap.appendChild(row); }
      });
      return wrap;
    }
    rb.appendChild(chips(s.runner, -1, function (i) { s.runner = i; goTo('qUp'); }));
    var R = s.runner != null ? RUN[s.runner] : null;
    var R2 = s.layer && s.runner2 != null ? RUN[s.runner2] : null;
    var canLayer = !s.cld && R && RUN.some(function (r, i) { return i !== s.runner && mx(r) >= t && !isBooked(r, need(r)); });
    if (R && !canLayer) { s.layer = false; s.runner2 = null; }
    if (R && canLayer) {
      var lr = WT.el('div', 'q-layer');
      lr.appendChild(opt(s.layer ? 'Layering ✓' : 'Layer it with a second color', '+' + WT.peso(layerFee(t)) + ' · two runners, one on top of the other', s.layer, function () { s.layer = !s.layer; if (!s.layer) s.runner2 = null; render(); }));
      rb.appendChild(lr);
      if (s.layer) {
        rb.appendChild(WT.el('p', 'q-sublabel', 'Second color'));
        rb.appendChild(chips(s.runner2, s.runner, function (i) { s.runner2 = i; }, true));
        rb.appendChild(WT.el('p', 'q-note', 'Both colors are reserved for your date as soon as you book. The +' + WT.peso(layerFee(t)) + ' is part of your downpayment.'));
      }
    } else if (!R) { s.layer = false; s.runner2 = null; }
    var runnerName = R ? (R2 ? R.name + ' + ' + R2.name + ' (layered)' : R.name + (s.layer ? ' + second color to choose' : '')) : '';
    $('qRunnerNote').classList.remove('warn');
    $('qRunnerNote').textContent = R ? (R2 ? R.name + ' ' + R.fabric.toLowerCase() + ' layered with ' + R2.name + ' ' + R2.fabric.toLowerCase() : R.name + ' · ' + R.fabric) : 'Tap a runner.';
    s.vase = 'acrylic';
    // 3 upgrade
    if (t === 3) { s.up = 'none'; s.gm = false; }
    if (s.cld || s.pic) { s.up = 'none'; s.taper = false; }
    try { var upFs = $('qUp').closest('fieldset'); if (upFs) upFs.hidden = !!s.cld || !!s.alc || (s.up === 'none' && !s.pic); } catch (e) {}
    try { var sn = 0; document.querySelectorAll('.q-steps > fieldset').forEach(function (f) { var sp = f.querySelector('legend > span'); if (!f.hidden && sp) sp.textContent = ++sn; }); } catch (e) {}
    var NTt = [3, 8, 16, 24][t], NVt = [1, 4, 8, 12][t], stockOn = !!(avDate && AV && AV.items);
    var shortGoldOut = stockOn && freeOf('Gold candle holders') < NTt, tieredOut = stockOn && freeOf('Tiered gold candle holders') < NTt, glassOut = stockOn && freeOf('Glass candle holders') < NTt;
    var fbFlowerWhy = fbFlowerIssue(t);
    var fbItemsOut = stockOn && ['LED pillar candles', 'Glass vases'].concat(fbFaux() ? [] : ['Name card holders']).some(function (k) { return freeOf(k) < (k === 'Name card holders' ? MAXG[t] : NVt); });
    var RED_NAP_MAX = 1;   // red satin napkins (24 pcs): Storybook only
    var whiteNapOut = stockOn && freeOf('White cloth napkins') < MAXG[t];
    var redNapOff = t > RED_NAP_MAX, redNapOut = !redNapOff && stockOn && freeOf('Red satin napkins') < MAXG[t];
    // napkin rings: leaf (100) or gold (24 only, so up to 15 guests)
    var leafOut = stockOn && freeOf('Leaf napkin rings') < MAXG[t];
    var goldRingOff = t > RED_NAP_MAX, goldRingOut = !goldRingOff && stockOn && freeOf('Gold napkin rings') < MAXG[t];
    if (whiteNapOut && (redNapOff || redNapOut)) fbItemsOut = true;
    if (leafOut && (goldRingOff || goldRingOut)) fbItemsOut = true;
    var goldMatOut = stockOn && freeOf('Sheer gold placemats') < MAXG[t], juteOut = stockOn && freeOf('Jute placemats') < MAXG[t];
    if (goldMatOut && juteOut && !fbFaux()) fbItemsOut = true;
    if (s.up === 'fb' && (fbItemsOut || fbFlowerWhy)) { s.up = 'none'; s.gm = false; styleMsg = 'Full Bloom ' + (fbFlowerWhy && !fbItemsOut ? 'flowers in this color aren’t available on ' + niceDate(avDate) : 'is booked on ' + niceDate(avDate)) + ', so we switched you to Standard Whimsy. You can pick another color or date.'; }
    if (shortGoldOut && t < 3 && s.up === 'none' && !s.cld && !s.pic && !(tieredOut && glassOut)) { s.up = 'fd'; styleMsg = 'Our Standard gold holders are fully booked on ' + niceDate(avDate) + ', so your table comes as Fairy Dust (tiered gold or glass holders).'; }
    if (s.up !== 'none') { if (s.holder === 'tiered' && tieredOut && !glassOut) s.holder = 'glass'; if (s.holder === 'glass' && glassOut && !tieredOut) s.holder = 'tiered'; }
    if (s.up === 'fb') { if (s.mat === 'gold' && goldMatOut) s.mat = 'jute'; if (s.mat === 'jute' && juteOut) s.mat = 'gold'; if (s.nap === 'red' && (redNapOff || redNapOut)) s.nap = 'white'; if (s.nap === 'white' && whiteNapOut) s.nap = 'red'; if (s.ring === 'gold' && (goldRingOff || goldRingOut)) s.ring = 'leaf'; if (s.ring === 'leaf' && leafOut) s.ring = 'gold'; }
    var ub = $('qUp'); ub.innerHTML = '';
    var stB = $('qStyle');
    if (stB && STYLE_LOCK) {   // came from a style page: show only the chosen style
      stB.innerHTML = ''; stB.classList.add('st-locked');
      var LK = s.pic ? ['Whimsy Picnic', 'img/pic-main-1-s.jpg', WT.peso(PIC.price) + ' · up to 10 guests'] : s.cld ? ['Calla Lily Dream', 'img/cld-main-s.jpg', (t === 3 ? WT.peso(CLD.big.price) + ' · 20–40 guests' : WT.peso(CLD.price) + ' · 10–20 guests')] :
        s.up === 'fb' ? ['Full Bloom', 'img/ts-fb-1-s.jpg', 'from ' + WT.peso(BASE[1] + fbPrice(1))] : s.up === 'fd' ? ['Fairy Dust', 'img/ts-fd-1-s.jpg', 'from ' + WT.peso(BASE[1] + FD.tiered[1])] : ['Standard Whimsy', 'img/ts-std-1-s.jpg', 'from ' + WT.peso(BASE[1])];
      var lk = WT.el('div', 'st-lock', '<img src="' + LK[1] + '" alt=""><span><b>' + LK[0] + '</b><small>' + LK[2] + '</small></span><a href="#" class="st-chg">Change</a>');
      lk.querySelector('a').addEventListener('click', function (e) { e.preventDefault(); STYLE_LOCK = false; stB.classList.remove('st-locked'); render(); });
      stB.appendChild(lk);
      var sNote0 = $('qStyleNote'); if (sNote0) { sNote0.textContent = styleMsg; sNote0.classList.toggle('warn', !!styleMsg); }
    } else if (stB) {
      stB.innerHTML = '';
      var xm = WT.el('a', 'st-opt st-xmas', '<img src="img/xm-ember-1-s.jpg" alt=""><span>Whimsy Christmas<small>from ₱2,500 · until January</small></span>'); xm.href = 'christmas.html'; xm.addEventListener('click', function (e) { if (window.WT_XMAS_OPEN) { e.preventDefault(); window.WT_XMAS_OPEN(); } });
      stB.appendChild(xm);
      [['cld', 'Calla Lily Dream', 'img/cld-main-s.jpg', WT.peso(CLD.price) + ' · special', false],
       ['fb', 'Full Bloom', 'img/ts-fb-1-s.jpg', t === 3 ? 'not available for 30–40 guests' : !fbOpen() ? 'Not available on ' + niceDate(avDate) : fbItemsOut ? 'Fully booked on ' + niceDate(avDate) : 'from ' + WT.peso(BASE[1] + fbPrice(1)) + (fbFaux() ? ' · special' : ''), t === 3 || !fbOpen() || fbItemsOut],
       ['fd', 'Fairy Dust', 'img/ts-fd-1-s.jpg', 'from ' + WT.peso(BASE[1] + FD.tiered[1]), false],
       ['none', 'Standard Whimsy', 'img/ts-std-1-s.jpg', 'from ' + WT.peso(BASE[1]), shortGoldOut && t < 3 && !(tieredOut && glassOut)],
       ['pic', 'Whimsy Picnic', 'img/pic-main-1-s.jpg', picBooked() ? 'Fully booked on ' + niceDate(avDate) : WT.peso(PIC.price) + ' · up to 10', picBooked()]].forEach(function (x) {
        var on = x[0] === 'pic' ? !!s.pic : x[0] === 'cld' ? !!s.cld && !s.pic : !s.cld && !s.pic && !s.alc && s.up === x[0];
        var b = WT.el('button', 'st-opt', '<img src="' + x[2] + '" alt=""><span>' + x[1] + '<small>' + x[3] + '</small></span>');
        b.type = 'button'; b.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (x[4] && !on) b.disabled = true; else b.addEventListener('click', function () { pickStyle(x[0]); render(); goTo('qTier'); });   // jump to guest count
        stB.appendChild(b);
      });
      if (s.pic && picBooked()) styleMsg = 'Sorry, the picnic is already booked on ' + niceDate(avDate) + '. We take one picnic a day, so please pick another date.';
      var sNote = $('qStyleNote'); if (sNote) { sNote.textContent = styleMsg; sNote.classList.toggle('warn', !!styleMsg); }
    }
    var sub = $('qUpSub'); sub.innerHTML = '';
    if (s.pic && !s.alc) {
      var gerOut = stockOn && freeOf('Gerberas') < 12, roseOut = stockOn && (freeOf('Ivory roses') < 12 || freeOf('Eucalyptus stems') < 6);
      if (s.picFl === 'gerbera' && gerOut && !roseOut) s.picFl = 'roses';
      if (s.picFl === 'roses' && roseOut && !gerOut) s.picFl = 'gerbera';
      var pf = WT.el('div', 'q-subrow', '<span class="lbl">Flowers</span>');
      pf.appendChild(opt('<img class="pm-thumb" src="img/gerbera-vase.jpg" alt="">Gerberas', gerOut ? 'Fully booked on ' + niceDate(avDate) : '2 gerberas per vase', s.picFl === 'gerbera', function () { s.picFl = 'gerbera'; render(); }, gerOut && s.picFl !== 'gerbera'));
      pf.appendChild(opt('<img class="pm-thumb" src="img/rose-vase.jpg" alt="">Ivory roses', roseOut ? 'Fully booked on ' + niceDate(avDate) : '2 roses + 1 eucalyptus per vase', s.picFl === 'roses', function () { s.picFl = 'roses'; render(); }, roseOut && s.picFl !== 'roses'));
      uniRow(pf);
      sub.appendChild(pf);
      sub.appendChild(WT.el('p', 'q-note', 'Same price for both. Every picnic comes with 10 brown seat cushions.'));
    }
    function uniRow(r) {   // photo rows (flowers, candles): same 3-column grid and same card size for every style
      r.classList.add('q-uni'); r.style.display = 'grid'; r.style.gridTemplateColumns = 'repeat(3,minmax(0,1fr))';
      [].forEach.call(r.querySelectorAll('.q-opt'), function (b) { b.style.minWidth = '0'; b.style.padding = '9px 10px'; var im = b.querySelector('img'); if (im) { im.style.width = '100%'; im.style.height = 'auto'; im.style.aspectRatio = '1'; } });
    }
    function candleRow() {   // Candles: cream (default), pink or red (+₱150 / ₱300 / ₱450), in Your style choices
      if (s.cld || s.pic || s.alc) return;
      var cOut = stockOn && freeOf('Cream LED taper candles') < NTt, pOut = stockOn && freeOf('Pink LED taper candles') < NTt, rOut = stockOn && freeOf('Red LED taper candles') < NTt;
      if (s.taper === true) s.taper = 'pink';
      if (cOut && !pOut && s.taper !== 'red') s.taper = 'pink';
      if (pOut && s.taper === 'pink') s.taper = false;
      if (rOut && s.taper === 'red') s.taper = false;
      var cr = WT.el('div', 'q-subrow', '<span class="lbl">Candles</span>');
      var th = function (f) { return '<img class="pm-thumb" src="img/' + f + '" alt="" style="width:110px;height:110px">'; };
      cr.appendChild(opt(th('taper-cream.jpg') + 'Cream', cOut ? 'Fully booked on ' + niceDate(avDate) : 'Default', !s.taper, function () { s.taper = false; render(); }, cOut && !!s.taper));
      cr.appendChild(opt(th('taper-pink.jpg') + 'Pink', pOut ? 'Fully booked on ' + niceDate(avDate) : '+' + WT.peso(TAPER[t]), s.taper === 'pink', function () { s.taper = 'pink'; render(); }, pOut && s.taper !== 'pink'));
      cr.appendChild(opt(th('taper-red.jpg') + 'Red', rOut ? 'Fully booked on ' + niceDate(avDate) : '+' + WT.peso(TAPER[t]), s.taper === 'red', function () { s.taper = 'red'; render(); }, rOut && s.taper !== 'red'));
      uniRow(cr);
      sub.appendChild(cr);
    }
    if (!s.cld && !s.pic && !s.alc && (s.up === 'none' || s.up === 'fd')) {   // Flowers: roses (included) or gerberas (+₱300, 10–15 guests)
      var gOk0 = gerbOk(t);
      if (!gOk0) s.gerb = false;
      var rfs = WT.el('div', 'q-subrow', '<span class="lbl">Flowers</span>');
      rfs.appendChild(opt('<img class="pm-thumb" src="img/rose-vase.jpg" alt="" style="width:110px;height:110px">Roses & carnations', 'Default', !s.gerb, function () { s.gerb = false; render(); }));
      rfs.appendChild(opt('<img class="pm-thumb" src="img/gerbera-vase.jpg" alt="" style="width:110px;height:110px">Gerberas', !GERB_V[t] ? 'For 10–30 guests only' : gOk0 ? '+' + WT.peso(GERB[t]) + '<span style="display:block;text-transform:none;letter-spacing:0;font-style:italic;font-weight:400;opacity:.85;margin-top:3px">' + (t === 2 ? '15 small vases with 2 gerberas each' : 'Each vase becomes 2 small vases with 2 gerberas each') + '</span>' : 'fully booked on ' + niceDate(avDate), !!s.gerb, function () { s.gerb = true; render(); }, !gOk0 && !s.gerb));
      uniRow(rfs);
      sub.appendChild(rfs);
    }
    if (s.up === 'none') candleRow();
    if (s.up !== 'none') {
      if (s.up === 'fb' && !fbFaux()) {   // Full Bloom flowers: peonies (default), gerberas (+₱300, 10–15 guests), Christmas (until end of January)
        var xSeason = !avDate || avDate <= XFL_UNTIL;
        var xOk0 = xSeason && (!stockOn || freeOf('Christmas flower vases') >= NVt);
        if (!xOk0) s.xfl = false;
        var gOkF = gerbOk(t);
        if (!gOkF) s.gerb = false;
        if (s.gerb) s.xfl = false;
        var rf = WT.el('div', 'q-subrow', '<span class="lbl">Flowers</span>');
        var pfl = fbFlowers(t), pcol = pfl ? Object.keys(pfl) : [];
        rf.appendChild(opt('<img class="pm-thumb" src="img/fb-peony-vase.jpg" alt="" style="width:110px;height:110px">Peonies', 'Default · ' + (pcol.length ? pcol.join(' & ') + ' to match your runner' + (pcol.length > 1 ? 's' : '') : 'Colors match your runner(s)'), !s.xfl && !s.gerb, function () { s.xfl = false; s.gerb = false; render(); }));
        rf.appendChild(opt('<img class="pm-thumb" src="img/gerbera-vase.jpg" alt="" style="width:110px;height:110px">Gerberas', !GERB_V[t] ? 'For 10–30 guests only' : gOkF ? '+' + WT.peso(GERB[t]) + '<span style="display:block;text-transform:none;letter-spacing:0;font-style:italic;font-weight:400;opacity:.85;margin-top:3px">' + (t === 2 ? '15 small vases with 2 gerberas each' : 'Each vase becomes 2 small vases with 2 gerberas each') + '</span>' : 'Fully booked on ' + niceDate(avDate), !!s.gerb, function () { s.gerb = true; s.xfl = false; render(); }, !gOkF && !s.gerb));
        if (xSeason) rf.appendChild(opt('<img class="pm-thumb" src="img/fb-xmas-vase.jpg" alt="" style="width:110px;height:110px;object-position:center center">Christmas', xOk0 ? '+' + WT.peso(XFL[t]) : 'Fully booked on ' + niceDate(avDate), !!s.xfl, function () { s.xfl = true; s.gerb = false; render(); }, !xOk0 && !s.xfl));
        uniRow(rf);
        sub.appendChild(rf);
        if (!s.xfl && !s.gerb) {   // Flower color: matched to the runner(s) by default, or pick colors we own (free). 1 color, or up to 2 with layered runners (3 of each per vase)
          var lay2 = !!(s.layer && s.runner2 != null);
          s.fls = (s.fls || []).filter(function (c) { return flowerColorOk(c, t) && (c !== 'Mint Green' || [s.runner, s.layer ? s.runner2 : null].some(function (i) { return i != null && RUN[i] && FLOWER_OF[RUN[i].name] === 'Mint Green'; })); });
          if (!lay2 && s.fls.length > 1) s.fls = s.fls.slice(0, 1);
          var mfl = (function () { var k = s.fls; s.fls = null; var m = fbFlowers(t); s.fls = k; return m ? Object.keys(m) : []; })();
          var fc = WT.el('div', 'q-subrow', '<span class="lbl">Flower color</span>');
          fc.appendChild(opt('Match my runner' + (lay2 ? 's' : ''), 'Default' + (mfl.length ? ' · ' + mfl.join(' & ') : ''), !s.fls.length, function () { s.fls = []; render(); }));
          var greenRun = [s.runner, lay2 ? s.runner2 : null].some(function (i) { return i != null && RUN[i] && FLOWER_OF[RUN[i].name] === 'Mint Green'; });
          Object.keys(FLOWER_STOCK).forEach(function (c) {
            if (c === 'Mint Green' && !greenRun) return;   // green flowers: only with a Sage Green or Dusty Sage runner
            var on = s.fls.indexOf(c) >= 0;
            fc.appendChild(opt('<span style="display:inline-block;width:16px;height:16px;border-radius:50%;vertical-align:-2px;margin-right:8px;box-shadow:inset 0 0 0 1px rgba(46,42,36,.25);background:' + FLOWER_HEX[c] + '"></span>' + (c === 'Red Roses' ? 'Red' : c), (c === 'Black' || c === 'Red Roses') ? 'Roses' : 'Peonies', on, function () {
              if (!lay2) s.fls = on ? [] : [c];
              else if (on) s.fls = s.fls.filter(function (x) { return x !== c; });
              else { s.fls = s.fls.concat([c]); if (s.fls.length > 2) s.fls = s.fls.slice(-2); }
              render();
            }, !flowerColorOk(c, t) && !on));
          });
          sub.appendChild(fc);
          sub.appendChild(WT.el('p', 'q-note', lay2 ? 'With layered runners, you can mix up to 2 colors: 3 of each in every vase. Colors already booked on your date are not shown.' : 'Pick one flower color for every vase. Colors already booked on your date are not shown.'));
        }
      }
      candleRow();
      var row = WT.el('div', 'q-subrow', '<span class="lbl">Candle holder</span>');
      row.appendChild(opt('<img class="pm-thumb hd-thumb" src="img/holder-tiered.jpg" alt="">Tiered gold', tieredOut ? 'Fully booked on ' + niceDate(avDate) : s.up === 'fd' ? WT.peso(FD.tiered[t]) : '', s.holder === 'tiered', function () { s.holder = 'tiered'; render(); }, tieredOut && s.holder !== 'tiered'));
      row.appendChild(opt('<img class="pm-thumb hd-thumb" src="img/holder-glass.jpg" alt="">Glass', glassOut ? 'Fully booked on ' + niceDate(avDate) : s.up === 'fd' ? WT.peso(FD.glass[t]) : '', s.holder === 'glass', function () { s.holder = 'glass'; render(); }, glassOut && s.holder !== 'glass'));
      sub.appendChild(row);
      {
        var rr = WT.el('div', 'q-subrow', '<span class="lbl">Ribbon</span>');
        rr.appendChild(opt('Match my runner', '', s.ribbon === 'match', function () { s.ribbon = 'match'; render(); }));
        rr.appendChild(opt('Choose a color', '', s.ribbon === 'custom', function () { s.ribbon = 'custom'; render(); var i = document.getElementById('qRibbon'); if (i) i.focus(); }));
        sub.appendChild(rr);
        if (s.ribbon === 'custom') {
          var ri = document.createElement('input');
          ri.id = 'qRibbon'; ri.className = 'q-text'; ri.placeholder = 'Ribbon color, e.g. dusty blue, champagne';
          ri.value = s.ribbonColor; ri.setAttribute('aria-label', 'Ribbon color');
          ri.addEventListener('input', function () { s.ribbonColor = ri.value; });
          ri.addEventListener('change', function () { s.ribbonColor = ri.value; render(); });
          ri.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); s.ribbonColor = ri.value; ri.blur(); } });
          sub.appendChild(ri);
        }
      }
      if (s.up === 'fb' && !fbFaux()) {
        var row2 = WT.el('div', 'q-subrow', '<span class="lbl">Placemat</span>');
        row2.appendChild(opt('<img class="pm-thumb" src="img/placemat-gold.jpg" alt="">Gold', goldMatOut ? 'Fully booked on ' + niceDate(avDate) : '', s.mat === 'gold', function () { s.mat = 'gold'; render(); }, goldMatOut && s.mat !== 'gold'));
        row2.appendChild(opt('<img class="pm-thumb" src="img/placemat-jute.jpg" alt="">Jute', juteOut ? 'Fully booked on ' + niceDate(avDate) : '', s.mat === 'jute', function () { s.mat = 'jute'; render(); }, juteOut && s.mat !== 'jute'));
        sub.appendChild(row2);
      }
      if (s.up === 'fb') {
        var row3 = WT.el('div', 'q-subrow', '<span class="lbl">Napkin</span>');
        row3.appendChild(opt('<img class="pm-thumb" src="img/napkin-white.jpg" alt="">White', whiteNapOut ? 'Fully booked on ' + niceDate(avDate) : '', s.nap === 'white', function () { s.nap = 'white'; render(); }, whiteNapOut && s.nap !== 'white'));
        row3.appendChild(opt('<img class="pm-thumb" src="img/napkin-red.jpg" alt="">Red satin', redNapOff ? 'up to 15 guests only' : redNapOut ? 'Fully booked on ' + niceDate(avDate) : '', s.nap === 'red', function () { s.nap = 'red'; render(); }, (redNapOff || redNapOut) && s.nap !== 'red'));
        sub.appendChild(row3);
        var row4 = WT.el('div', 'q-subrow', '<span class="lbl">Napkin ring</span>');
        row4.appendChild(opt('Leaf', leafOut ? 'Fully booked on ' + niceDate(avDate) : '', s.ring === 'leaf', function () { s.ring = 'leaf'; render(); }, leafOut && s.ring !== 'leaf'));
        row4.appendChild(opt('Gold', goldRingOff ? 'up to 15 guests only' : goldRingOut ? 'Fully booked on ' + niceDate(avDate) : 'Limited', s.ring === 'gold', function () { s.ring = 'gold'; render(); }, (goldRingOff || goldRingOut) && s.ring !== 'gold'));
        sub.appendChild(row4);
        if (!fbFaux() && todayStr_() < FB_NEW.from) sub.appendChild(WT.el('p', 'q-note', 'Full Bloom for 10–15 guests goes up to ₱2,500 for bookings made from Dec 1. Book now to keep today’s rate.'));
        if (goldRingOut) sub.appendChild(WT.el('p', 'q-note', 'Gold napkin rings are fully booked on ' + niceDate(avDate) + ', so only leaf rings are available.'));
      }
    }
    if (!s.alc && sameDay_()) sub.appendChild(WT.el('p', 'q-note', 'Folded name cards and napkin cards aren’t available for same-day bookings.' + (ncIncluded() ? ' Your name cards come in wooden holders' + (s.cld ? '.' : ' as usual.') : '')));
    if (cardsOk()) {
      var inc0 = ncIncluded(), kind = cardKind(), sg = function (k) { var p = namePrice(k); return p ? '+' + WT.peso(p) : 'Included'; };
      var rc = WT.el('div', 'q-subrow', '<span class="lbl">Name card</span>');
      if (!inc0) { var cn = opt('None', '', kind === 'none', function () { s.card = 'none'; render(); }); cn.classList.add('q-none'); rc.appendChild(cn); }
      rc.appendChild(opt('<img class="pm-thumb" src="img/namecard-wood.jpg" alt="">Wooden holder', sg('wood'), kind === 'wood', function () { s.card = 'wood'; render(); }));
      rc.appendChild(opt('<img class="pm-thumb" src="img/namecard-fold.jpg" alt="">Folded card', sg('fold'), kind === 'fold', function () { s.card = 'fold'; render(); }));
      if (napReplaces()) { sub.appendChild(WT.el('div', 'q-subrow', '<span class="lbl">Name card</span><p class="q-note" style="margin:6px 0 0">Your napkin cards replace the included name cards. Tap your napkin card again to go back to name cards.</p>')); } else sub.appendChild(rc);
      if (kind !== 'none' && !napReplaces()) {
        var rd = WT.el('div', 'q-subrow q-two', '<span class="lbl">Name card design</span>');
        rd.appendChild(opt('Designed by us', '<span style="display:block;text-transform:none;letter-spacing:0;font-style:italic;font-weight:400;opacity:.85;margin-top:3px">Our signature design</span>', !s.ncOwn, function () { s.ncOwn = false; render(); }));
        rd.appendChild(opt('I’ll send my design', '<span style="display:block;text-transform:none;letter-spacing:0;font-style:italic;font-weight:400;opacity:.85;margin-top:3px">Send your HD file after booking</span>', !!s.ncOwn, function () { s.ncOwn = true; render(); }));
        sub.appendChild(rd);
      }
      var tN = s.pic ? 1 : t;
      var rn = WT.el('div', 'q-subrow', '<span class="lbl">Napkin card<small style="display:block;letter-spacing:.08em;opacity:.7;margin-top:2px">optional</small></span>');
      Object.keys(NAPSHAPE).forEach(function (k) {
        rn.appendChild(opt('<img class="pm-thumb" src="img/napcard-' + k + '.jpg" alt="">' + NAPSHAPE[k], 'From +' + WT.peso(napCardPrice(tN, 'own')), s.napCard === k, function () { s.napCard = s.napCard === k ? 'none' : k; render(); }));   // tap again to remove
      });
      sub.appendChild(rn);
      if (s.napCard !== 'none') {
        var rl = WT.el('div', 'q-subrow q-two', '<span class="lbl">Napkin card layout</span>');
        rl.appendChild(opt('I’ll send my layout', '+' + WT.peso(napCardPrice(tN, 'own')) + '<span style="display:block;text-transform:none;letter-spacing:0;font-style:italic;font-weight:400;opacity:.85;margin-top:3px">HD file (9 × 13 cm) via Google Drive or email</span>', s.napLay !== 'design', function () { s.napLay = 'own'; render(); }));
        rl.appendChild(opt('Design it for me', '+' + WT.peso(napCardPrice(tN, 'design')) + '<span style="display:block;text-transform:none;letter-spacing:0;font-style:italic;font-weight:400;opacity:.85;margin-top:3px">Share your inspiration and we’ll send a draft for your review</span>', s.napLay === 'design', function () { s.napLay = 'design'; render(); }));
        sub.appendChild(rl);
      }
      if (kind !== 'none' || s.napCard !== 'none') sub.appendChild(WT.el('p', 'q-note', 'Send your guest names on our Name Cards page after booking.'));
    }
    try { var upFs3 = $('qUp').closest('fieldset'); if (upFs3 && !s.alc && sub.children.length) { upFs3.hidden = false; $('qUp').hidden = !!s.cld || (s.up === 'none' && !s.pic); } else if ($('qUp')) $('qUp').hidden = false; } catch (e) {}   // cards show for every style
    // 4 extras
    var eb = $('qExtras'); eb.innerHTML = '';
    var creamOut = stockOn && freeOf('Cream LED taper candles') < NTt, pinkOut = stockOn && freeOf('Pink LED taper candles') < NTt;
    var redOut = stockOn && freeOf('Red LED taper candles') < NTt, redOk = !redOut;
    var pinkOk = !pinkOut, pinkForced = creamOut && !pinkOut && s.taper !== 'red';
    if (s.taper === true) s.taper = 'pink';
    if (pinkForced) s.taper = 'pink';
    if (!pinkOk && s.taper === 'pink') s.taper = false;
    if (!redOk && s.taper === 'red') s.taper = false;
    if (s.up !== 'fb' && !s.cld && !s.pic) s.gm = false;
    function check(label, price, on, ok, why, set, locked) {
      if (!ok && !on) return;   // not available: not shown
      var l = WT.el('label', 'q-check' + (ok ? '' : ' off'));
      var c = document.createElement('input'); c.type = 'checkbox'; c.checked = on; c.disabled = !ok || !!locked;
      c.addEventListener('change', function () { set(c.checked); render(); });
      l.appendChild(c);
      l.appendChild(WT.el('span', '', label + ' <b>+' + WT.peso(price) + '</b>' + (ok && !locked ? '' : '<small>' + why + '</small>')));
      eb.appendChild(l);
    }
    if (s.pic) {
      var clothOut = stockOn && freeOf('Satin tablecloth') < 1;
      if (clothOut) s.picCloth = false;
      check('<img src="img/pic-table-s.jpg" alt="" style="width:44px;height:44px;object-fit:cover;border-radius:8px;display:inline-block;vertical-align:middle;margin-right:8px">Extra wooden table <small style="display:inline">(90 × 60 cm, about 10 kg)</small>', PIC.table, s.picTable, true, '', function (v) { s.picTable = v; });
      check('White satin tablecloth', PIC.cloth, s.picCloth, !clothOut, 'Fully booked on ' + niceDate(avDate) + '.', function (v) { s.picCloth = v; });
    }
    if (!s.cld && !s.pic && s.alc) check('<img src="img/taper-pink.jpg" alt="" style="width:44px;height:44px;object-fit:cover;border-radius:8px;display:inline-block;vertical-align:middle;margin-right:8px">Upgrade to pink LED taper candles <small style="display:block;font-style:italic;opacity:.75">instead of cream, same number of candles</small>', TAPER[t], s.taper === 'pink', pinkOk, pinkForced ? 'Our cream candles are fully booked on ' + niceDate(avDate) + ', so your table comes with pink LED taper candles.' : 'Pink candles are fully booked on ' + niceDate(avDate) + '.', function (v) { s.taper = v ? 'pink' : false; }, pinkForced);
    try { if (!s.cld && !s.pic && s.alc && eb.lastChild) eb.lastChild.classList.add('q-swap'); } catch (e) {}
    if (!s.cld && !s.pic && s.alc) check('<img src="img/taper-red.jpg" alt="" style="width:44px;height:44px;object-fit:cover;border-radius:8px;display:inline-block;vertical-align:middle;margin-right:8px">Upgrade to red LED taper candles <small style="display:block;font-style:italic;opacity:.75">instead of cream, same number of candles</small>', TAPER[t], s.taper === 'red', redOk, 'Red candles are fully booked on ' + niceDate(avDate) + '.', function (v) { s.taper = v ? 'red' : false; });
    try { if (!s.cld && !s.pic && s.alc && eb.lastChild) eb.lastChild.classList.add('q-swap'); } catch (e) {}
    if (!s.cld && !s.pic && !s.alc && (s.up === 'none' || s.up === 'fd' || (s.up === 'fb' && !fbFaux()))) {
      if (!gerbOk(t)) s.gerb = false;
    } else s.gerb = false;
    if (s.up === 'fb' && !fbFaux() && !s.alc && !s.cld && !s.pic) {
      var xflSeason = !avDate || avDate <= XFL_UNTIL, xflOk = xflSeason && (!stockOn || freeOf('Christmas flower vases') >= NVt);
      if (!xflOk || s.gerb) s.xfl = false;
    } else s.xfl = false;
    var xw = $('qXday');
    if (xw) {
      if (s.alc || !avDate) { xw.innerHTML = ''; xw._d = ''; }
      else {
        var per = extraPerDay(), nd = s.extra || 0, maxD = addDays_(avDate, EXTRA_MAX + 1), minD = avDate, freeD = addDays_(avDate, 1);
        if (xw._d !== avDate) {   // rebuild when the event date changes
          xw._d = avDate;
          xw.innerHTML = '<label class="q-xret">Need it longer? Return date <small>(optional)</small><input type="date" id="qRetDate"></label><p class="q-note" id="qRetNote"></p>';
          var ri0 = xw.querySelector('#qRetDate');
          ri0.addEventListener('change', function () {
            var v = this.value; if (!v) { s.extra = 0; } else {
              if (v < avDate) v = avDate; if (v > addDays_(avDate, EXTRA_MAX + 1)) v = addDays_(avDate, EXTRA_MAX + 1);
              var d = Math.round((new Date(v + 'T12:00') - new Date(avDate + 'T12:00')) / 864e5); s.extra = Math.max(0, d - 1);
            }
            checkAvail(avDate);
          });
        }
        var ri = xw.querySelector('#qRetDate'); ri.min = minD; ri.max = maxD;
        if (nd && !ri.value) ri.value = addDays_(avDate, nd + 1);
        xw.querySelector('#qRetNote').innerHTML = nd ? 'Extra ' + nd + ' day' + (nd > 1 ? 's' : '') + ': <b>+' + WT.peso(per * nd) + '</b> (' + WT.peso(per) + ' per day, 30% of your rental). All pieces stay reserved until ' + niceDate(addDays_(avDate, nd + 1)) + '.'
          : 'Leave this blank for a regular rental (24 hours, same day or next day pickup). For a later return, each extra day is <b>+' + WT.peso(per) + '</b> (30% of your rental).';
        try { var rq = document.querySelector('#qPickWhen .q-radio'), pq = document.getElementById('qPickQ'); if (rq) rq.style.display = nd ? 'none' : ''; var picRet = s.pic && !s.alc && !s.gm; if (pq) pq.textContent = nd ? (picRet ? 'Return on ' : 'Pickup on ') + niceDate(addDays_(avDate, nd + 1)) : picRet ? (s.picHow === 'grab' ? 'Return (we collect it)' : 'Return to Deca Cabantian') : 'Pickup'; } catch (e) {}
        if (avLost && nd) xw.querySelector('#qRetNote').innerHTML = '<b>' + avLost + ' is already booked on one of those days.</b> Please pick an earlier return date, or go back and choose another color.';
      }
    }
    // 4 setup
    var sb = $('qSetup'); sb.innerHTML = '';
    // Dates when Fairy Godmother Service is not available (edit this list anytime: ['start', 'end'])
    var GM_OFF = FB_CLOSED.concat([['2026-12-15', '2026-12-19']]);   // no Fairy Godmother Service on these dates (from, to)
    var gmOffDay = !!avDate && GM_OFF.some(function (r) { return avDate >= r[0] && avDate <= r[1]; });
    if (gmOffDay) s.gm = false;
    var gmOk = (s.cld || t < 3 && s.up === 'fb') && !gmOffDay;
    var gmStyle = s.cld || s.up === 'fb';
    if (s.pic) {
      sb.appendChild(opt('I’ll pick it up', 'at Deca Cabantian · I set it up', !s.gm && s.picHow !== 'grab', function () { s.gm = false; s.picHow = 'pickup'; render(); }));
      sb.appendChild(opt('Request delivery', 'subject to availability · Grab Car rate', !s.gm && s.picHow === 'grab', function () { s.gm = false; s.picHow = 'grab'; render(); }));
      sb.appendChild(opt('Fairy Godmother Service', GM_PAUSED ? 'paused for now' : gmOffDay ? 'Not available on ' + niceDate(avDate) : 'we bring, set up & pack down · +' + WT.peso(PIC.gm), s.gm, function () { s.gm = true; render(); }, GM_PAUSED || gmOffDay));
      $('qSetupNote').textContent = s.gm ? 'Only within our picnic area: free delivery between Crocodile Park, Azuela and Indangan. Farther venues are ₱25/km each way, worked out from your Google Maps pin on the next step.'
        : s.picHow === 'grab' ? 'The picnic is pickup only. Delivery is subject to availability, and the delivery fee follows the Grab Car rate for your location. We’ll confirm it with you after you book. You set up the picnic yourself.'
        : 'Pickup only, at Deca Cabantian. The full address is sent once your booking is confirmed. You set up the picnic yourself. The table is about 9 kg.';
    } else {
    sb.appendChild(opt('I’ll set it up', 'DIY setup · with our setup guide card', !s.gm, function () { s.gm = false; render(); }));
    if (gmStyle) sb.appendChild(opt('Fairy Godmother Service', GM_PAUSED ? 'paused for now' : gmOffDay ? 'Not available on ' + niceDate(avDate) : (t < 3 || s.cld) ? 'we set up & pack down · +' + WT.peso(gmPrice(t)) : 'not available for 30–40 guests', s.gm, function () { s.gm = true; render(); }, GM_PAUSED || !gmOk));
    $('qSetupNote').textContent = !gmStyle ? 'You’ll set up the table yourself with our setup guide card. Setup is not included with ' + (s.up === 'fd' ? 'Fairy Dust' : 'Standard Whimsy') + '. Fairy Godmother Service (we set it up for you) is only available with Full Bloom, Calla Lily Dream and the Whimsy Picnic.' : GM_PAUSED ? 'Fairy Godmother Service is paused for now. Every table comes with our setup guide card to guide your setup.' : gmOffDay ? 'Fairy Godmother Service isn’t available on ' + niceDate(avDate) + ', but you can still book your table and set it up yourself with our setup guide card.' : gmOk ? 'Free delivery within Roxas–Lanang–Indangan. Farther venues have a delivery fee, shown when you enter your venue.' : (t < 3 ? 'Fairy Godmother Service is available with Full Bloom.' : '');
    }
    // summary
    var lines = [], total = s.alc ? 0 : s.pic ? PIC.price : s.cld ? cldX('price') : BASE[t];
    if (s.alc) lines.push(['À la carte order', 0]);
    else {
    var NV = [1, 4, 8, 12][t], NT = [3, 8, 16, 24][t], NR = R ? WT.nr(R, t) : WT.nr(null, t);
    var ribTxt = s.ribbon === 'custom' ? (s.ribbonColor.trim() ? s.ribbonColor.trim() + ' ribbon' : 'ribbon, color to confirm') : 'ribbon matched to your runner';
    var holderTxt = NT + ' ' + (s.holder === 'tiered' ? 'tiered gold' : 'glass') + ' candle holders with ' + ribTxt;
    var incG = [
      NR + (NR > 1 ? ' runners' : ' runner') + (R ? ' in ' + runnerName : ''),
      s.gerb ? GERB_V[t] + ' small glass vases with faux gerberas (2 each)' : NV + (s.up === 'fb' ? (NV > 1 ? ' glass vases' : ' glass vase') : (NV > 1 ? ' clear acrylic vases' : ' clear acrylic vase')) + (s.up === 'fb' ? '' : ' with faux flowers (3 ivory roses, 3 eucalyptus, 3 ivory carnations each)')
    ];
    if (s.up === 'fb' && s.xfl) incG.push(NV + (NV > 1 ? ' Christmas flower arrangements, one at every vase' : ' Christmas flower arrangement') + ' (pine, red berries and eucalyptus)');
    else if (s.up === 'fb' && s.gerb) incG.push(NV + (NV > 1 ? ' LED pillar candles' : ' LED pillar candle'), (3 * NV) + ' LED tea lights');
    else if (s.up === 'fb') incG.push(
      NV + (NV > 1 ? ' faux flower arrangements, one at every vase' : ' faux flower arrangement') + (function () { var fl = fbFlowers(t), cs = fl ? Object.keys(fl) : [], mt = !(s.fls && s.fls.length) ? ' to match your runner' + (cs.length > 1 ? 's' : '') : '';
        if (cs.length > 1) return ' (3 ' + flowerName(cs[0]) + ', 3 ' + flowerName(cs[1]) + mt + ' and 3 eucalyptus each)';
        return ' (3 ' + (cs.length ? flowerName(cs[0]) : 'colored peonies') + mt + ', 3 ivory carnations and 3 eucalyptus each)'; })(),
      NV + (NV > 1 ? ' LED pillar candles, one at every vase' : ' LED pillar candle'), (3 * NV) + ' LED tea lights');
    incG.push(NT + ' ' + (s.taper === 'red' ? 'red' : s.taper ? 'pink' : 'cream') + ' LED taper candles');
    incG.push(s.up === 'none' ? NT + ' gold candle holders' : holderTxt);
    if (s.up === 'fb') incG.push.apply(incG, fbFaux() ? [napTxt()] : [(s.mat === 'gold' ? 'Gold' : 'Jute') + ' placemats', napTxt(), napReplaces() ? 'Napkin cards for every guest (instead of name cards)' : (cardsOk() && cardKind() === 'fold' ? 'Folded name cards' : 'Name cards in wooden holders') + ', printed with your guests’ names' + (s.ncOwn ? ' (your own design)' : '')]);
    incG.push('Spare batteries and a setup guide card');
    incG.push('24-hour rental, starting when you receive the items');
    if (s.pic) {
      incG = ['Low wooden picnic table', 'Waterproof picnic mat with a soft picnic blanket on top', '10 brown seat cushions', R ? (R2 ? 'Layered runners: ' + R.name + ' + ' + R2.name : '1 runner in ' + runnerName) : '1 runner',
        '6 small glass vases with ' + (s.picFl === 'roses' ? 'ivory roses (2 roses and 1 eucalyptus each)' : 'gerberas (2 each)'), '5 LED taper candles in short gold holders', '10 jute placemats', '10 white cloth napkins with leaf rings',
        '24-hour rental, starting when you ' + (!s.gm && s.picHow !== 'grab' ? 'pick it up' : 'receive the items')];
      lines.push(['Whimsy Picnic (up to 10 guests)', PIC.price, incG, 'Food, paper plates and tableware (glasses and cutlery) not included']);
    } else if (s.cld) {
      var ck = t === 3 ? 2 : 1, cg = t === 3 ? 40 : 20;
      incG = [cldX('runners') + ' runners' + (R ? ' in ' + R.name : ''), (9 * ck) + ' glass vases: ' + (4 * ck) + ' with calla lilies (3 each), ' + (5 * ck) + ' with carnations (3 each)', (10 * ck) + ' cream LED taper candles in glass holders',
        (9 * ck) + ' LED pillar candles', cg + ' jute placemats', 'Table napkins for up to ' + cg + ' guests', (napReplaces() ? 'Napkin cards for up to ' + cg + ' guests (instead of name cards)' : (cardsOk() && cardKind() === 'fold' ? 'Folded name cards' : 'Printed name cards in wooden holders') + ' for up to ' + cg + ' guests, with your guests’ names' + (s.ncOwn ? ' (your own design)' : '')), 'Spare batteries and a setup guide card', '24-hour rental, starting when you receive the items'];
      lines.push(['Calla Lily Dream (special setup, ' + (t === 3 ? '20–40' : '10–20') + ' guests)', cldX('price'), incG, 'Tableware (plates, glasses and cutlery) not included']);
    } else
    lines.push([(s.up === 'none' ? 'Standard Whimsy · ' : '') + GUESTS[t] + ' · ' + WT.TIERS[t] + ' gathering', BASE[t], s.up === 'none' ? incG : null, null, s.up === 'none' ? 'Standard Whimsy · ' + GUESTS[t] : 'Table for ' + GUESTS[t]]);
    if (s.up === 'fd') lines.push(['Fairy Dust', FD[s.holder][t], incG]);
    if (s.up === 'fb') lines.push([fbFaux() ? 'Full Bloom special (colored faux flowers, no placemats or name cards)' : 'Full Bloom', fbPrice(t), incG, 'Tableware (plates, glasses and cutlery) not included']);
    if (s.layer && R) lines.push([R2 ? 'Layering: ' + R2.name : 'Layering: second color to choose', layerFee(t)]);
    if (s.taper) lines.push([(s.taper === 'red' ? 'Red' : 'Pink') + ' LED taper candles (upgrade)', TAPER[t]]);
    if (s.gerb) lines.push(['Gerbera vases (upgrade)', GERB[t]]);
    if (s.up === 'fb' && s.xfl) lines.push(['Christmas flowers (upgrade)', XFL[t]]);
    if (s.pic && s.picTable) lines.push(['Extra wooden table (90 × 60 cm)', PIC.table]);
    if (s.pic && s.picCloth) lines.push(['White satin tablecloth', PIC.cloth]);
    if (cardsOk() && namePrice()) lines.push([nameLine(), namePrice()]);
    if (cardsOk() && s.napCard !== 'none') lines.push(['Napkin cards · ' + NAPSHAPE[s.napCard] + (s.napLay === 'design' ? ' · designed by us' : ' · your layout'), napCardPrice(s.pic ? 1 : t)]);
    if (s.gm) lines.push(['Setup: Fairy Godmother Service', gmPrice(t)]);
    if (lateFee()) lines.push(['Late-night pack-down (after 11 PM)', LATE_FEE]);
    if (extraFee()) lines.push(['Extra rental days: ' + s.extra + (avDate ? ' (return by ' + niceDate(addDays_(avDate, s.extra + 1)) + ')' : ''), extraFee()]);
    var dl = deliveryLine();
    }
    alaLines.forEach(function (l) { lines.push(l); });
    if (s.alc && !alaLines.length) lines.push(['Add at least one item', 0]);
    var ul = $('qLines'); ul.innerHTML = '';
    lines.forEach(function (l, i) {
      total += i ? l[1] : 0;
      var inc = (l[2] ? '<ul class="q-inc">' + l[2].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' : '') + (l[3] ? '<em class="q-inc-note">' + l[3] + '</em>' : '');
      ul.appendChild(WT.el('li', (l[2] ? 'has-inc' : '') + (i === 0 && !s.alc && s.up !== 'none' ? ' q-joined' : ''), '<span>' + (l[4] || l[0]) + inc + '</span><span>' + (i === 0 ? (s.alc ? '' : WT.peso(l[1])) : l[1] ? (s.alc ? WT.peso(l[1]) : '+' + WT.peso(l[1])) : (s.alc ? '' : 'Included')) + '</span>'));
    });
    var depAmt = s.alc ? (alaLines.length ? ALA_DEP : 0) : s.pic ? PIC.deposit : s.cld ? cldX('deposit') : (s.up === 'fb' ? [500, 500, 600, 500] : [300, 300, 300, 500])[t];
    if (depAmt) ul.appendChild(WT.el('li', '', '<span>Security deposit<em class="q-inc-note">Refundable</em></span><span>+' + WT.peso(depAmt) + '</span>'));
    if (s.pic && !s.alc && !s.gm) ul.appendChild(WT.el('li', '', s.gm ? ''
      : s.picHow === 'grab' ? '<span>Delivery (requested)<em class="q-inc-note">Subject to availability · fee follows the Grab Car rate</em></span><span>Grab Car rate</span>'
      : '<span>Pickup at Deca Cabantian<em class="q-inc-note">Full address sent once your booking is confirmed</em></span><span>free</span>'));
    else if (!needsDelivery()) ul.appendChild(WT.el('li', '', '<span>Delivery &amp; pickup<em class="q-inc-note">Grab rate, paid to the rider (their QR or cash)</em></span><span>to rider</span>'));
    if (dl) { total += dl[1]; ul.appendChild(WT.el('li', '', '<span>' + dl[0] + (dl[3] ? '<em class="q-inc-note">' + dl[3] + '</em>' : '') + '</span><span>' + (dl[1] ? '+' + WT.peso(dl[1]) : 'free') + '</span>')); }
    var tot = $('qTotal'), newTxt = WT.peso(total), shown = WT.peso(total + depAmt);
    var pending = needsDelivery() && !DLV;
    var info = $('qDlvInfo');
    var R24 = '';
    var RIDER = 'Our rider delivers and picks up. Before each trip, pay the rider the <b>Grab rate</b> through <b>their QR code</b>, or in <b>exact cash</b> on arrival.';
    if (s.pic && !s.alc) RIDER = s.gm ? ''
      : s.picHow === 'grab' ? 'The picnic is <b>pickup only</b>. Delivery is <b>subject to availability</b>, and the delivery fee follows the <b>Grab Car rate</b> for your location.'
      : 'Pickup only, at <b>Deca Cabantian</b>. The full address is sent once your booking is confirmed.';
    if (info) info.innerHTML = !needsDelivery() ? RIDER + R24 :
      'Delivery is <b>free within ' + freeArea() + '</b>. Farther venues: ' + WT.peso(DLV_PER_KM) + ' per km past it, each way.' + R24;
    var fine = $('qFine');
    if (fine) fine.textContent = needsDelivery() ? (DLV ? 'Includes delivery and the refundable security deposit.' : 'Includes the refundable security deposit.') :
      'Includes the refundable security deposit.';
    if (pending) tot.innerHTML = shown + '<small>+ delivery</small>';
    else if (tot.textContent !== shown) { tot.textContent = shown; tot.classList.remove('pop'); void tot.offsetWidth; tot.classList.add('pop'); }
    var ph = $('qPhoto'), want = s.pic && !s.alc ? PIC.img[s.picFl] || PIC.img.gerbera : s.cld && !s.alc ? CLD.img : (!s.alc && R) ? R.img : ({ none: 'img/ts-std-1.jpg', fd: 'img/ts-fd-1.jpg', fb: 'img/ts-fb-1.jpg' }[s.up] || 'img/standard-setup.jpg');
    if (ph.getAttribute('src') !== want) { ph.classList.add('fade'); var pre = new Image(); pre.onload = pre.onerror = function () { if (ph._want === want) { ph.src = want; ph.classList.remove('fade'); } }; ph._want = want; pre.src = want; }
    ph.alt = R ? R.name + ' ' + R.fabric + ' runner' : 'Standard setup';
    ph.parentNode.hidden = !!s.alc;
    var inset = $('qInset'), upImg = s.alc || !R ? '' : s.up === 'fb' ? 'img/ts-fb-1-s.jpg' : s.up === 'fd' ? (s.holder === 'glass' ? 'img/fairydust-glass.jpg' : 'img/fairydust-tiered.jpg') : '';
    if (s.pic && !s.alc) upImg = 'img/pic-layered-s.jpg';
    inset.hidden = !upImg;
    if (upImg) { inset.querySelector('img').src = upImg; inset.querySelector('figcaption').textContent = s.pic ? 'Two layers: mat + blanket' : s.up === 'fb' ? 'Full Bloom' : 'Fairy Dust · ' + (s.holder === 'glass' ? 'glass' : 'tiered'); }
    // customer-facing lines for the payment / confirmation messages
    var PAX = [2, 15, 30, 40], DEP = [300, 300, 300, 500];
    var rib = s.ribbon === 'custom' ? (s.ribbonColor.trim() ? s.ribbonColor.trim() + ' ribbon' : 'ribbon color to confirm') : 'ribbon matched to runner';
    var ml = [], P = WT.peso;
    var holderTxt = (s.holder === 'tiered' ? 'tiered gold' : 'glass') + ' holders' + (s.ribbon === 'custom' && s.ribbonColor.trim() ? ', ' + s.ribbonColor.trim() + ' ribbon' : '');
    var runTxt = R ? (R2 ? R.name + ' + ' + R2.name + ' runners' : R.name + ' runner') : '';
    var first;
    if (s.pic) first = 'Whimsy Picnic for up to 10 pax' + (runTxt ? ', ' + runTxt : '') + ', ' + (s.picFl === 'roses' ? 'ivory roses' : 'gerberas') + ': ' + P(PIC.price);
    else if (s.cld) first = 'Calla Lily Dream for ' + (s.tier === 3 ? '20–40' : '10–20') + ' pax' + (R ? ', ' + R.name + ' runners' : '') + ': ' + P(cldX('price'));
    else {
      var pax = t === 0 ? '2 pax' : GUESTS[t].replace(' guests', ' pax');
      var bits = [(STYLE_NAME[s.up] || 'Standard Whimsy') + ' for ' + pax];
      if (runTxt) bits.push(runTxt);
      var price = BASE[t];
      if (s.up === 'fd') { bits.push(holderTxt); price += FD[s.holder][t]; }
      if (s.up === 'fb') {
        bits.push(holderTxt);
        if (!fbFaux() && !s.xfl && !s.gerb && s.fls && s.fls.length) bits.push('flowers in ' + s.fls.join(' & '));
        if (!fbFaux()) bits.push((s.mat === 'gold' ? 'gold' : 'jute') + ' placemats');
        bits.push((s.nap === 'red' ? 'red satin' : 'white') + ' napkins with ' + (s.ring === 'gold' ? 'gold' : 'leaf') + ' rings');
        price += fbPrice(t);
      }
      first = bits.join(', ') + ': ' + P(price);
    }
    ml.push(first);
    if (R2) ml.push('Layered runner: ' + P(layerFee(t)));
    if (s.taper) ml.push((s.taper === 'red' ? 'Red' : 'Pink') + ' LED taper candles (upgrade): ' + P(TAPER[t]));
    if (s.gerb) ml.push('Gerbera vases (upgrade): ' + P(GERB[t]));
    if (s.up === 'fb' && s.xfl) ml.push('Christmas flowers (upgrade): ' + P(XFL[t]));
    if (s.pic && s.picTable) ml.push('Extra wooden table (90 × 60 cm): ' + P(PIC.table));
    if (s.pic && s.picCloth) ml.push('White satin tablecloth: ' + P(PIC.cloth));
    if (cardsOk() && namePrice()) ml.push(nameLine() + ': ' + P(namePrice()));
    if (cardsOk() && s.napCard !== 'none') ml.push('Napkin cards (' + NAPSHAPE[s.napCard] + ', ' + (s.napLay === 'design' ? 'designed by us' : 'your layout') + '): ' + P(napCardPrice(s.pic ? 1 : t)));
    if (s.gm) ml.push('Fairy Godmother Service (setup & pack-down): ' + P(gmPrice(t)));
    if (lateFee()) ml.push('Late-night pack-down (after 11 PM): ' + P(LATE_FEE));
    if (extraFee()) ml.push(s.extra + ' extra rental day' + (s.extra > 1 ? 's' : '') + (avDate ? ' (return by ' + niceDate(addDays_(avDate, s.extra + 1)) + ')' : '') + ': ' + P(extraFee()));
    if (dl && dl[1]) ml.push('Delivery: ' + P(dl[1]));
    alaLines.forEach(function (l) { ml.push(l[0] + ': ' + P(l[1])); });
    if (s.alc) ml = alaLines.map(function (l) { return l[0] + ': ' + WT.peso(l[1]); });
    root._msg = { lines: ml, total: total, deposit: s.alc ? ALA_DEP : depAmt, layer: 0, delivery: dl ? dl[1] : 0 };
    root._total = newTxt; root._hasRunner = (s.alc ? alaLines.length > 0 && !!avDate : (!!avDate && !!R && (!s.layer || !!R2))) && !shortList().length && !(s.pic && !s.alc && picBooked());
    root._summary = 'My Whimsy Touch table:\n' + lines.map(function (l, i) { return '• ' + l[0] + (i === 0 ? ' — ' + WT.peso(l[1]) : l[1] ? ' — +' + WT.peso(l[1]) : '') + (l[2] ? l[2].map(function (x) { return '\n   – ' + x; }).join('') + '\n' : ''); }).join('\n') + (depAmt ? '\n• Security deposit (refundable) — +' + WT.peso(depAmt) : '') + (dl ? '\n• ' + dl[0] + (dl[1] ? ' — +' + WT.peso(dl[1]) : ' — free') : '') + '\nTotal: ' + shown + (depAmt ? ' (' + newTxt + ' rental + ' + WT.peso(depAmt) + ' refundable deposit)' : '');
  }
  document.getElementById('qCopy').addEventListener('click', function () {
    render();
    var b = this, txt = root._summary;
    function done() { b.textContent = 'Copied! Paste it in your booking'; setTimeout(function () { b.textContent = 'Copy my picks'; }, 2200); }
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, function () { window.prompt('Copy your picks:', txt); });
    else window.prompt('Copy your picks:', txt);
  });
  function R_missing() { if (s.pic && !s.alc && picBooked()) return 'Sorry, the picnic is already booked on ' + niceDate(avDate) + '. Please pick another date.'; if (avDate && shortList().length) return shortMsg(); if (s.alc) return !avDate ? 'Pick your event date first, then choose your pieces.' : 'Add at least one à la carte item first.'; if (!avDate) return 'Pick your event date first, then choose your runner.'; return s.runner == null ? 'Pick a runner color first, then book.' : 'Pick your second layering color, or turn layering off.'; }
  // ready-to-send messages for Whimsy Touch (saved in the bookings sheet)
  function buildMessages(ref, f) {
    var M = root._msg, peso = WT.peso;
    var first = String(f.get('name') || '').trim().split(/\s+/)[0] || 'there';
    var mo = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    var d = String(f.get('date') || '').split('-'), when = '', due = '';
    if (d.length === 3) {
      var dt = new Date(+d[0], +d[1] - 1, +d[2]), pd = new Date(+d[0], +d[1] - 1, +d[2] - 1);
      when = mo[dt.getMonth()] + ' ' + dt.getDate() + ', ' + dt.getFullYear();
      due = mo[pd.getMonth()] + ' ' + pd.getDate();
    }
    var tm = String(f.get('time') || ''), tt = '';
    if (/^\d{1,2}:\d{2}/.test(tm)) { var h = +tm.split(':')[0], m = tm.split(':')[1]; tt = (h % 12 || 12) + ':' + m + ' ' + (h < 12 ? 'AM' : 'PM'); }
    var vname = String(f.get('venue') || '').replace(/\s*·?\s*https?:\/\/\S+/g, '').trim();
    var dateLine = 'Date: ' + when + '\n' + (s.gm ? 'Reservation: ' + (tt ? tt + ' at ' : '') + vname + ' (we\'ll arrive 1–2 hours before to set up)' : 'Delivery: ' + (tt ? tt + ' at ' : '') + vname);
    var venue = (pickupText() ? 'Pickup: ' + pickupText() : '') + (!M.delivery && !s.gm ? (pickupText() ? '\n' : '') + 'Delivery fee is paid directly to the rider (Grab rate).' : '');
    var picPU = s.pic && !s.alc && !s.gm && s.picHow !== 'grab';
    if (s.pic && !s.alc && !s.gm) {
      dateLine = 'Date: ' + when + '\n' + (picPU ? 'Pickup: ' + (tt ? tt + ' at ' : '') + 'Deca Cabantian (we\'ll send the full address)' : 'Delivery: ' + (tt ? tt + ' at ' : '') + vname + ' (subject to availability)');
      venue = (pickupText() ? 'Return: ' + pickupText() : '') + (picPU ? '' : (pickupText() ? '\n' : '') + 'Delivery is subject to availability. The delivery fee follows the Grab Car rate for your location.');
    }
    var summary = 'Booking summary (Ref: ' + ref + ')\n' + M.lines.map(function (l) { return '• ' + l; }).join('\n') +
      '\n• Security deposit (refundable): ' + peso(M.deposit) + '\nTotal: ' + peso(M.total + M.deposit);
    var nc = '';
    if (!s.alc && (s.cld || (s.up === 'fb' && !fbFaux())) && d.length === 3) {
      var nd = new Date(+d[0], +d[1] - 1, +d[2] - 2);
      nc = 'Please send us your guests\' names by ' + mo[nd.getMonth()] + ' ' + nd.getDate() + ' for the name cards. ';
    }
    var LF = M.layer || 0, DF = M.delivery || 0, half = Math.round((M.total - LF - DF) / 2), rest = M.total - LF - DF - half;
    var layerBit = (DF ? ' + ' + peso(DF) + ' delivery' : '') + (LF ? ' + ' + peso(LF) + ' layering, once your second color is confirmed' : '');
    var closer = s.pic && !s.alc ? (s.gm ? 'We can\'t wait to set up your picnic!' : 'We hope you have the loveliest picnic!') : s.gm ? 'We can\'t wait to set your table!' : 'We hope you have the loveliest time setting up your table!';
    var pinAsk = picPU ? 'We\'ll send you the full pickup address in Deca Cabantian.' : '';
    var pay = 'Hi ' + first + '! Thank you for booking with Whimsy Touch 🌸\n\n' + summary + '\n\n' + dateLine + (venue ? '\n' + venue.replace(/^\n/, '') : '') + '\n\n' +
      'To lock in your date, please send the ' + peso(half) + ' downpayment through the QR above. The remaining ' + peso(rest + LF + DF + M.deposit) + ' is due on ' + due + '.\n\n' +
      nc + 'Thank you po! ☺️';
    var conf = 'Hi ' + first + '! We\'ve received your ' + peso(half) + ' downpayment, so your date is officially booked 🌸\n\n' +
      'Your invoice has been sent to your email (Ref: ' + ref + '). Your total remaining balance of ' + peso(rest + LF + DF + M.deposit) + (DF || LF ? ' (including ' + [DF ? peso(DF) + ' delivery' : '', LF ? peso(LF) + ' layering, once your second color is confirmed' : ''].filter(String).join(' and ') + ')' : '') + ' is due on ' + due + ', one day before your event.\n\n' +
      (pinAsk ? pinAsk + ' ' : '') + closer + ' Thank you po! ☺️';
    // event today or tomorrow: full payment + deposit now
    var rush = false, dayWord = '';
    if (d.length === 3) {
      var t0 = new Date(); t0.setHours(0, 0, 0, 0);
      var days = Math.round((new Date(+d[0], +d[1] - 1, +d[2]) - t0) / 86400000);
      if (days <= 1) { rush = true; dayWord = days <= 0 ? 'today' : 'tomorrow'; }
    }
    if (rush) {
      var full = M.total + M.deposit;
      pay = 'Hi ' + first + '! Thank you for booking with Whimsy Touch 🌸\n\n' + summary + '\n\n' + dateLine + (venue ? '\n' + venue.replace(/^\n/, '') : '') + '\n\n' +
        'Since your event is ' + dayWord + ', please send the full ' + peso(full) + ' today through the QR above to lock in your date.\n\n' +
        (nc ? 'Please send us your guests\' names as soon as you can for the name cards. ' : '') + 'Thank you po! ☺️';
      conf = 'Hi ' + first + '! We\'ve received your full payment of ' + peso(full) + ', so your date is officially booked 🌸\n\n' +
        'Your invoice has been sent to your email (Ref: ' + ref + '). Your ' + peso(M.deposit) + ' security deposit will be returned once every piece is back safe and sound.\n\n' +
        (pinAsk ? pinAsk + ' ' : '') + closer + ' Thank you po! ☺️';
    }
    return { pay: pay, conf: conf, due: rush ? M.total + M.deposit : half, rush: rush, rest: rush ? 0 : rest + LF + DF + M.deposit, restDue: due, df: DF, dep: M.deposit };
  }
  // booking form (Netlify Forms)
  var form = document.getElementById('qForm'), bookBtn = document.getElementById('qBookBtn');
  var dateIn = document.getElementById('qDate');
  if (dateIn) dateIn.min = todayStr_();   // same-day allowed as a request (we confirm availability first)
  var avIn = document.getElementById('qAvDate');
  var alaIn = document.getElementById('qAlaDate');
  if (alaIn && dateIn) {
    alaIn.min = dateIn.min;
    alaIn.addEventListener('change', function () { dateIn.value = alaIn.value; if (avIn) avIn.value = alaIn.value; checkAvail(alaIn.value); });
    dateIn.addEventListener('change', function () { if (alaIn.value !== dateIn.value) alaIn.value = dateIn.value; });
  }
  if (avIn && dateIn) {
    avIn.min = dateIn.min;
    avIn.addEventListener('change', function () { dateIn.value = avIn.value; checkAvail(avIn.value); if (avIn.value) goTo('qRunner'); });
    dateIn.addEventListener('change', function () { if (avIn.value !== dateIn.value) { avIn.value = dateIn.value; checkAvail(dateIn.value); } });
  }
  // Special booking link: open on the special date with the Full Bloom special picked
  if (SPECIAL_LINK && avIn && dateIn && !avIn.value) { avIn.value = dateIn.value = FB_FAUX.date; s.up = 'fb'; checkAvail(FB_FAUX.date); }
  function showPayment(ref, mm) {
    var box = document.getElementById('qPay'); if (!box || !mm) return;
    box.hidden = false;
    var restEl = document.getElementById('qPayRest'), plan = 'dp', payNow = mm.due;
    function paint() {
      var full = plan === 'full' || mm.rush;
      payNow = full ? mm.due + mm.rest : mm.due;
      document.getElementById('qPayAmt').textContent = WT.peso(payNow);
      document.getElementById('qPayWhat').textContent = mm.rush ? 'Full payment (your event is very soon)' : full ? 'Full payment' : '50% downpayment';
      if (restEl) { restEl.hidden = full || !mm.rest; if (!full && mm.rest) restEl.innerHTML = '<span>Remaining balance' + (mm.restDue ? ', due ' + mm.restDue : '') + '<small>' + ['rental balance', mm.df ? 'delivery' : '', 'refundable security deposit'].filter(String).join(' + ') + '</small></span><b>' + WT.peso(mm.rest) + '</b>'; }
      var po = document.getElementById('qPayOpt');
      if (po) { po.hidden = !!mm.rush || !mm.rest; po.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.p === plan); }); }
    }
    (function () { var po = document.getElementById('qPayOpt'); if (po) po.querySelectorAll('button').forEach(function (b) { b.onclick = function () { plan = b.dataset.p; paint(); }; }); })();
    paint();
    var fileIn = document.getElementById('qRcpt'), btn = document.getElementById('qRcptSend'), note = document.getElementById('qRcptNote');
    var pdl = document.getElementById('qPayDlv');
    if (pdl && s.pic && !s.alc && !s.gm) pdl.innerHTML = s.gm ? '<b>Delivery and setup</b> are included with your Fairy Godmother Service.' : s.picHow === 'grab' ? '<b>Delivery</b> is not included above. It is subject to availability, and the fee follows the Grab Car rate for your location.' : '<b>Pickup</b> is at Deca Cabantian. We’ll send you the full address.';
    else if (pdl) pdl.innerHTML = needsDelivery() ? (mm.df ? '<b>Delivery</b> (' + WT.peso(mm.df) + ') is included in your remaining balance.' : '<b>Delivery</b> is free for your venue.') :
      '<b>Delivery &amp; pickup</b> are not included above. Before each trip, our rider sends you the Grab fare and <b>their QR code</b>: pay before they head out, or have the <b>exact amount in cash</b> ready. It is never deducted from your security deposit.';
    document.getElementById('qPayCopy').onclick = function () { var b = this; if (navigator.clipboard) navigator.clipboard.writeText('15454836781').then(function () { b.textContent = 'Copied!'; }); };
    btn.onclick = function () {
      var f = fileIn.files && fileIn.files[0];
      if (!f) { note.textContent = 'Please choose a screenshot of your receipt first.'; note.classList.add('warn'); return; }
      btn.disabled = true; btn.textContent = 'Sending…'; note.classList.remove('warn'); note.textContent = '';
      var rd = new FileReader();
      rd.onload = function () {
        var img = new Image();
        img.onload = function () {
          var k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
          c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          var body = new URLSearchParams(); body.set('type', 'receipt'); body.set('ref', ref); body.set('amount', WT.peso(payNow)); body.set('plan', plan === 'full' || mm.rush ? 'full' : 'dp');
          body.set('file', c.toDataURL('image/jpeg', 0.85).split(',')[1]);
          fetch(window.WT_SHEETS_URL, { method: 'POST', mode: 'no-cors', body: body }).then(function () {
            btn.textContent = 'Receipt sent ✓'; fileIn.disabled = true;
            note.textContent = 'Thank you! Your runner is now held for your date while we check your payment. We’ll email your invoice shortly.';
          }).catch(function () {
            btn.disabled = false; btn.textContent = 'Send my receipt';
            note.textContent = 'Sorry, that didn’t go through. Please try again, or send your receipt to us on Instagram or Facebook.'; note.classList.add('warn');
          });
        };
        img.onerror = function () { btn.disabled = false; btn.textContent = 'Send my receipt'; note.textContent = 'Please upload an image (a screenshot of your receipt).'; note.classList.add('warn'); };
        img.src = rd.result;
      };
      rd.readAsDataURL(f);
    };
  }
  var venueIn = document.getElementById('qVenueLink'), venueName = document.getElementById('qVenueName'), dlvBtn = document.getElementById('qDlvBtn');
  if (venueIn) venueIn.addEventListener('input', function () { if (DLV !== null || DLVP !== null || dlvFor) { DLV = null; DLVP = null; dlvFor = ''; render(); } });
  var pickIn = document.getElementById('qPickLink'), pickSame = document.getElementById('qPickSame');
  function resetDlv() { if (DLV !== null || DLVP !== null || dlvFor) { DLV = null; DLVP = null; dlvFor = ''; render(); } }
  if (pickIn) pickIn.addEventListener('input', resetDlv);
  var lastElse = false;
  document.querySelectorAll('input[name="pickup_when"]').forEach(function (x) { x.addEventListener('change', function () { var e = elsePick(); if (e !== lastElse) { lastElse = e; resetDlv(); } render(); }); });
  var ptIn0 = document.getElementById('qPickTime');
  function pickWarn() {
    var w = document.getElementById('qPickWarn'), m = pickTimeError();
    if (!w && ptIn0) { w = document.createElement('p'); w.id = 'qPickWarn'; w.className = 'q-note'; w.style.color = '#9B3B3B'; ptIn0.parentNode.insertAdjacentElement('afterend', w); }
    if (w) { w.textContent = m; w.hidden = !m; }
  }
  if (ptIn0) ptIn0.addEventListener('change', function () { render(); pickWarn(); });
  var dtIn0 = document.querySelector('#qForm input[name="time"]');
  if (dtIn0) dtIn0.addEventListener('change', function () { pickWarn(); });
  document.querySelectorAll('input[name="pickup_when"]').forEach(function (r) { r.addEventListener('change', function () { setTimeout(pickWarn, 0); }); });
  if (pickSame) pickSame.addEventListener('change', function () { document.getElementById('qPickBox').hidden = pickSame.checked; resetDlv(); });
  function dlvKey() { return (s.pic ? 'picnic|' : '') + venueIn.value.trim() + '|' + (pickupSame() ? '' : pickIn.value.trim()); }
  function quote(q) { return fetch(window.WT_SHEETS_URL + '?delivery=' + encodeURIComponent(q) + (s.pic ? '&zone=picnic' : '')).then(function (r) { return r.json(); }).then(function (j) { return j && j.ok ? j : false; }).catch(function () { return false; }); }
  if (dlvBtn) dlvBtn.addEventListener('click', function () {
    var q = venueIn.value.trim(), pq = pickupSame() ? '' : pickIn.value.trim();
    var bad = !isMapsLink(q) ? venueIn : (!pickupSame() && !isMapsLink(pq)) ? pickIn : null;
    if (bad) { DLV = null; DLVP = null; dlvFor = ''; render(); $('qDlvNote').textContent = 'Please paste a Google Maps link (it starts with https://maps.app.goo.gl/ or https://www.google.com/maps/).'; $('qDlvNote').classList.add('warn'); bad.focus(); return; }
    var key = dlvKey(); dlvBusy = true; dlvFor = key; DLV = null; DLVP = null; render(); dlvBtn.disabled = true;
    Promise.all([quote(q), pq ? quote(pq) : Promise.resolve(null)]).then(function (r) {
      if (dlvFor !== key) return; DLV = r[0]; DLVP = r[1];
    }).then(function () { dlvBusy = false; dlvBtn.disabled = false; render(); });
  });
  function isMapsLink(v) { return /^https?:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|(www\.)?google\.[a-z.]+\/maps|maps\.google\.[a-z.]+)\S*/i.test(String(v || '').trim()); }
  function runnersField() {
    if (s.alc || s.runner == null) return '';
    var n = s.cld ? cldX('runners') : s.pic ? 1 : WT.nr(RUN[s.runner], s.tier), out = [RUN[s.runner].name + ' x' + n];
    if (s.layer && s.runner2 != null) out.push(RUN[s.runner2].name + ' x' + (s.pic ? 1 : WT.nr(RUN[s.runner2], s.tier)));
    return out.join(', ');
  }
  function detailsMode(on) {
    var qs = document.getElementById('quote'), grid = qs.querySelector('.q-grid'), bk = document.getElementById('book');
    grid.classList.toggle('is-details', on);
    try { document.getElementById('qTotLbl').textContent = on ? 'Total' : 'Subtotal'; } catch (e) {}
    try { render(); } catch (e) {}
    qs.classList.toggle('is-details', on);
    ['.eyebrow', '.script-title', '.lead'].forEach(function (sel) { var el = qs.querySelector('.wrap > ' + sel); if (el) el.style.display = on ? 'none' : ''; });
    if (bk) bk.style.display = on ? 'none' : '';
    document.getElementById('qBack').hidden = !on;
    document.getElementById('qVenueStep').hidden = !on;
    // details page order: your details -> delivery -> total, then notes and send
    var vs = document.getElementById('qVenueStep'), sb = document.getElementById('qSumBlock'), nl = document.getElementById('qNotesLbl');
    if (on && nl) { nl.parentNode.insertBefore(vs, nl); nl.parentNode.insertBefore(sb, nl); }
    else if (!on) { var ph = qs.querySelector('.q-photo'); if (ph) { ph.parentNode.insertBefore(vs, ph); ph.parentNode.insertBefore(sb, ph.nextSibling); } }
    document.getElementById('qCopy').style.display = on ? 'none' : '';
    if (!on) { form.hidden = true; bookBtn.hidden = false; document.getElementById('qErr').hidden = true; }
    window.scrollTo(0, Math.max(0, qs.getBoundingClientRect().top + window.pageYOffset - 90));
  }
  document.getElementById('qBack').addEventListener('click', function () { detailsMode(false); });
  bookBtn.addEventListener('click', function () {
    if (!root._hasRunner) {
      var n = document.getElementById('qRunnerNote'); n.textContent = R_missing(); n.classList.add('warn');
      document.getElementById(s.alc ? 'qAla' : 'qRunner').scrollIntoView({ behavior: 'smooth', block: 'center' }); return;
    }
    form.hidden = false; bookBtn.hidden = true;
    detailsMode(true);
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var self = this, fdate = dateIn ? dateIn.value : '';
    var tmIn = form.querySelector('[name="time"]'), dIn = document.getElementById('qDate');
    var OPEN_FROM = { '2026-12-20': '12:00' };   // first day back: deliveries from this time only
    if (dIn && OPEN_FROM[dIn.value] && tmIn && tmIn.value && tmIn.value < OPEN_FROM[dIn.value]) {
      var er8 = document.getElementById('qErr'); er8.hidden = false; er8.textContent = 'On December 20, we deliver from 12:00 PM onwards. Please pick a delivery time from 12:00 PM.';
      tmIn.focus(); return;
    }
    if (s.gm && !s.alc && tmIn && gmClash(tmIn.value) != null) {
      var er9 = document.getElementById('qErr'); er9.hidden = false; er9.textContent = 'Our Fairy Godmother is already booked at ' + gmBooked().join(' and ') + ' on this date. Please pick a reservation time at least 2 hours apart.';
      tmIn.focus(); return;
    }
    if (!venueName.value.trim()) {
      var er3 = document.getElementById('qErr'); er3.hidden = false; er3.textContent = 'Please add your venue name at the top.';
      venueName.focus(); return;
    }
    if (!pickupSame() && pickIn.value.trim() && !isMapsLink(pickIn.value)) {
      var er4 = document.getElementById('qErr'); er4.hidden = false; er4.textContent = 'Please paste a Google Maps link for pickup (it starts with https://maps.app.goo.gl/), or tick “Pick up the items from the same place”.';
      pickIn.focus(); return;
    }
    if ((needsDelivery() || (s.pic && s.gm && !s.alc) || venueIn.value.trim()) && !isMapsLink(venueIn.value)) {
      var er1 = document.getElementById('qErr'); er1.hidden = false; er1.textContent = 'Please paste the Google Maps link of your exact venue (open Google Maps, tap your venue, then Share → Copy link).';
      venueIn.focus(); return;
    }
    var endIn = document.getElementById('qEndTime');
    if ((needsDelivery() || (s.pic && s.gm && !s.alc)) && endIn && !endIn.value) {
      var er6 = document.getElementById('qErr'); er6.hidden = false; er6.textContent = 'Please add what time your event finishes.';
      endIn.focus(); return;
    }
    var ptIn = document.getElementById('qPickTime');
    if (ptIn && !ptIn.value) {
      var er5 = document.getElementById('qErr'); er5.hidden = false; er5.textContent = 'Please add your pickup time.';
      ptIn.focus(); return;
    }
    if (pickTimeError()) {
      var er7 = document.getElementById('qErr'); er7.hidden = false; er7.textContent = pickTimeError();
      ptIn.focus(); return;
    }
    document.getElementById('qVenue').value = venueName.value.trim() + (venueIn.value.trim() ? ' · ' + venueIn.value.trim() : ' · (Google Maps pin to follow)');
    var ig = document.getElementById('qIg').value.trim(), fb = document.getElementById('qFb').value.trim();
    if (!ig && !fb) {
      var er2 = document.getElementById('qErr'); er2.hidden = false; er2.textContent = 'Please add your Instagram or Facebook (the account you message us from).';
      document.getElementById('qIg').focus(); return;
    }
    document.getElementById('qSocial').value = [ig ? 'IG: ' + ig : '', fb ? 'FB: ' + fb : ''].filter(String).join(' · ');
    if (needsDelivery() && (dlvFar() || !deliveryLine() || dlvFor !== dlvKey())) {
      var er0 = document.getElementById('qErr'); er0.hidden = false;
      er0.textContent = dlvFar() ? 'This location is outside our usual delivery area. Please message us on Instagram or Facebook before booking.' : 'Please tap “Check delivery fee” first, so your delivery is included in your total.';
      document.getElementById('qVenueStep').scrollIntoView({ behavior: 'smooth', block: 'center' }); return;
    }
    if (!e._checked && fdate && !(avDate === fdate && AV && avAt && Date.now() - avAt < 180000)) {
      var sendBtn = document.getElementById('qSend'); sendBtn.disabled = true; sendBtn.textContent = 'Checking your date…';
      if (avIn) avIn.value = fdate;
      checkAvail(fdate, function () {
        sendBtn.disabled = false; sendBtn.textContent = 'Send my booking';
        if (!root._hasRunner) {
          if (shortList().length || s.alc) { var e3 = document.getElementById('qErr'); e3.hidden = false; e3.textContent = R_missing(); document.getElementById(s.alc ? 'qAla' : 'qRunner').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
          var n = document.getElementById('qRunnerNote'); n.textContent = (avLost || 'That color') + ' was just booked for ' + niceDate(fdate) + '. Please pick another runner, then send again.'; n.classList.add('warn');
          document.getElementById('qRunner').scrollIntoView({ behavior: 'smooth', block: 'center' }); return;
        }
        var ev = new Event('submit', { cancelable: true }); ev._checked = true; self.dispatchEvent(ev);
      });
      return;
    }
    render();
    var err = document.getElementById('qErr'), send = document.getElementById('qSend');
    err.hidden = true;
    var ref = 'WT-' + Date.now().toString(36).toUpperCase().slice(-6);
    var agreedAt = new Date().toLocaleString('en-PH', { timeZone: 'Asia/Manila' });
    document.getElementById('qOrder').value = ref + '\n' + root._summary + '\nPickup: ' + pickupText() + '\nUnderstood this is a booking request, not a confirmed booking: yes\nRead the full Terms & Conditions and agreed: ' + agreedAt;
    document.getElementById('qOrderTotal').value = root._total;
    send.disabled = true; send.textContent = 'Sending…';
    var body = new URLSearchParams(new FormData(form)).toString();
    var sheetBody = new URLSearchParams(new FormData(form)); sheetBody.set('ref', ref); if (sameDay_()) sheetBody.set('same_day', 'yes'); sheetBody.set('runners', runnersField());
    var mm = null;
    try { mm = buildMessages(ref, new FormData(form)); sheetBody.set('payment_msg', mm.pay); sheetBody.set('confirm_msg', mm.conf); } catch (err) {}
    try {   // where the items are picked up after the event (shown beside the venue on the sheet)
      var pwv = (document.querySelector('input[name="pickup_when"]:checked') || {}).value || '';
      var place = (s.pic && !s.alc && !s.gm && s.picHow !== 'grab') ? 'Deca Cabantian (client brings it back)'
        : !pickupSame() ? (pickIn.value.trim() || 'Google Maps pin to follow')
        : /^Same/.test(pwv) ? 'Same venue, after the event' : 'Same venue as delivery';
      sheetBody.set('pickup_place', place);
    } catch (err) {}
    var dlx = deliveryLine();
    if (dlx) { var pq0 = pickQ(); sheetBody.set('delivery_fee', String(dlx[1])); sheetBody.set('delivery_info', WT.peso(dlx[1]) + ' · ' + dlx[3] + (DLV.km ? ' · venue ' + DLV.km + ' km from ' + (DLV.from || 'edge') : '') + (DLV.place ? ' · ' + DLV.place : '') + (selfReturn() ? '' : pickupSame() ? ' · pickup same as venue' : ' · pickup: ' + pickIn.value.trim() + (pq0 && pq0.place ? ' (' + pq0.place + ')' : '')) + ' · pickup time: ' + pickupText()); }
    else if (s.pic && !s.alc && !s.gm) { sheetBody.set('delivery_fee', '0'); sheetBody.set('delivery_info', (s.gm ? 'Picnic · Fairy Godmother (within picnic area)' : s.picHow === 'grab' ? 'Picnic · delivery requested (subject to availability, Grab Car rate)' : 'Picnic · pickup at Deca Cabantian') + ' · return: ' + pickupText()); }
    else { sheetBody.set('delivery_fee', '0'); sheetBody.set('delivery_info', 'Our rider · Grab rate, paid to rider before each trip' + (pickupSame() ? ' · pickup same as venue' : ' · pickup: ' + (pickIn.value.trim() || 'pin to follow')) + ' · pickup time: ' + pickupText()); }
    // Send to the sheet without waiting for Google's reply (the booking is saved on their side either way)
    var toSheet = !window.WT_SHEETS_URL ? Promise.reject(new Error('no sheet'))
      : (navigator.sendBeacon && navigator.sendBeacon(window.WT_SHEETS_URL, sheetBody)) ? Promise.resolve(true)
      : fetch(window.WT_SHEETS_URL, { method: 'POST', mode: 'no-cors', body: sheetBody }).then(function () { return true; });
    toSheet
      .then(function () {
        var f = new FormData(form);
        var copy = root._summary + '\n\nName: ' + f.get('name') + '\nMobile: ' + f.get('phone') + '\nInstagram/Facebook: ' + f.get('social') + '\nDate: ' + f.get('date') + '\nDelivery arrival: ' + f.get('time') + '\nVenue: ' + f.get('venue') + '\nPickup: ' + pickupText() + (f.get('notes') ? '\nNotes: ' + f.get('notes') : '');
        document.getElementById('qRef').textContent = 'Booking reference: ' + ref;
        if (sameDay_()) {
          document.querySelector('#qDone h4').textContent = 'Same-day request sent!';
          document.getElementById('qDoneNote').hidden = true;
          document.getElementById('qSameDay').hidden = false;
          document.getElementById('qNotifyTxt').innerHTML = '<strong>Message us to confirm:</strong>';
        } else showPayment(ref, mm);
        try { var nc = document.getElementById('qNc'); if (nc && !s.alc && (s.cld || s.up === 'fb')) { nc.hidden = false; document.getElementById('qNcLink').href = 'namecards.html?ref=' + encodeURIComponent(ref); } } catch (e) {}
        document.getElementById('qCopyTxt').textContent = copy;
        form.hidden = true; document.querySelector('.q-actions').hidden = true;
        var done = document.getElementById('qDone'), qs = document.getElementById('quote'), wrap = qs.querySelector('.wrap');
        Array.prototype.forEach.call(wrap.children, function (el) { el.style.display = 'none'; });
        var bk = document.getElementById('book'); if (bk) bk.style.display = 'none';
        wrap.appendChild(done); done.classList.add('q-done-page'); done.hidden = false; qs.classList.add('is-details');
        window.scrollTo(0, Math.max(0, qs.getBoundingClientRect().top + window.pageYOffset - 90));
        document.getElementById('qCopy2').onclick = function () {
          var b = this; if (navigator.clipboard) navigator.clipboard.writeText('Ref ' + ref + '\n' + copy).then(function () { b.textContent = 'Copied!'; });
        };
      })
      .catch(function () {
        send.disabled = false; send.textContent = 'Send my booking';
        err.hidden = false;
        err.innerHTML = 'Sorry, that didn’t go through. Please try again, or message us on <a href="https://ig.me/m/thewhimsytouch" target="_blank" rel="noopener">Instagram</a> or <a href="https://m.me/61594083157602" target="_blank" rel="noopener">Facebook</a>.';
      });
  });
  render();
})();

// ---------- Gentle scroll animations ----------
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var sel = '.eyebrow, .script-title, .lead, .about p, .doily, .stem, .gathering, .standard, .addon, .addon-foot, .godmother, .alacarte table, .q-grid, .fabric-head, .picker, .cta-strip, .book .wrap > *';
  var items = document.querySelectorAll(sel);
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach(function (el) { el.classList.add('rv'); io.observe(el); });
  // polaroids drop onto the table one by one
  var ms = document.querySelectorAll('.moment');
  ms.forEach(function (m, i) {
    var rot = ((i * 37) % 11) - 5;
    m.style.setProperty('--drop', rot + 'deg');
    m.style.transitionDelay = (i * 70) + 'ms';
    m.classList.add('drop');
  });
  var grid = document.querySelector('.moments-grid');
  if (grid) new IntersectionObserver(function (es, o) {
    es.forEach(function (e) { if (e.isIntersecting) { ms.forEach(function (m) { m.classList.add('in'); }); o.disconnect(); setTimeout(function () { ms.forEach(function (m) { m.style.transitionDelay = ''; }); }, 1800); } });
  }, { rootMargin: '0px 0px -15% 0px' }).observe(grid);
  // runner cards (built by JS) fade in too
  document.querySelectorAll('#runners .runner').forEach(function (c, i) { c.classList.add('rv'); c.style.transitionDelay = (i % 4) * 60 + 'ms'; io.observe(c); });
})();

// Moments videos: only one plays at a time
(function () {
  var vids = document.querySelectorAll('.mvid video');
  vids.forEach(function (v) { v.addEventListener('play', function () { vids.forEach(function (o) { if (o !== v) o.pause(); }); }); });
})();

// Terms & Conditions pop-up (opens over the page instead of leaving it)
(function () {
  var cache = null, box = null, needAgree = false;
  var agreeBox = document.getElementById('qAgree');
  function build(html) {
    box = document.createElement('div');
    box.className = 'tc-modal';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Terms and Conditions');
    box.innerHTML = '<div class="tc-backdrop"></div><div class="tc-panel"><button type="button" class="tc-close" aria-label="Close">×</button><div class="tc-body">' + html + '</div><div class="tc-actions"><p class="tc-hint">Scroll to the end to continue</p><button type="button" class="btn tc-ok">Close</button></div></div>';
    document.body.appendChild(box);
    box.querySelector('.tc-backdrop').onclick = close;
    box.querySelector('.tc-close').onclick = close;
    box.querySelector('.tc-ok').onclick = function () {
      if (needAgree && agreeBox) {
        agreeBox.disabled = false; agreeBox.checked = true;
        var l = document.getElementById('qAgreeLabel'); l.classList.remove('is-locked'); l.classList.add('is-done');
        document.getElementById('qAgreeText').innerHTML = 'I have read and agree to the <a href="terms.html">Terms &amp; Conditions</a>.';
      }
      close();
    };
    box.querySelector('.tc-panel').addEventListener('scroll', check);
  }
  function check() {
    if (!needAgree) return;
    var p = box.querySelector('.tc-panel'), ok = box.querySelector('.tc-ok');
    var end = p.scrollTop + p.clientHeight >= p.scrollHeight - 30;
    if (end) { ok.disabled = false; box.querySelector('.tc-hint').style.visibility = 'hidden'; }
  }
  function open(html, agreeMode) {
    if (!box) build(html);
    needAgree = !!agreeMode && !!agreeBox;
    var ok = box.querySelector('.tc-ok'), hint = box.querySelector('.tc-hint');
    ok.textContent = needAgree ? 'I have read and agree' : 'Close';
    ok.disabled = needAgree;
    hint.style.display = needAgree ? '' : 'none'; hint.style.visibility = 'visible';
    box.classList.add('open');
    document.documentElement.style.overflow = 'hidden';
    box.querySelector('.tc-panel').scrollTop = 0;
    box.querySelector('.tc-close').focus();
    setTimeout(check, 50);
  }
  function close() { if (box) box.classList.remove('open'); document.documentElement.style.overflow = ''; }
  function show(agreeMode) {
    if (cache) return open(cache, agreeMode);
    fetch('terms.html').then(function (r) { return r.text(); }).then(function (t) {
      var d = new DOMParser().parseFromString(t, 'text/html');
      var sec = d.querySelector('.terms .wrap');
      cache = sec ? sec.innerHTML : '';
      if (!cache) { location.href = 'terms.html'; return; }
      open(cache, agreeMode);
    }).catch(function () { location.href = 'terms.html'; });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  document.addEventListener('click', function (e) {
    var r = e.target.closest && e.target.closest('#qReadTerms, #qAgreeLabel.is-locked');
    if (r) { e.preventDefault(); show(true); return; }
    var a = e.target.closest && e.target.closest('a[href="terms.html"]');
    if (!a) return;
    e.preventDefault();
    show(!!(agreeBox && agreeBox.disabled && a.closest('.q-form')));
  });
})();

// Gatherings header: letter-by-letter reveal + labels
(function () {
  var h = document.getElementById('gHero');
  if (!h) return;
  h.querySelectorAll('[data-split]').forEach(function (el) {
    var t = el.textContent, out = '', c = 0;
    for (var i = 0; i < t.length; i++) out += t[i] === ' ' ? ' ' : '<span class="ch" style="--c:' + (c++) + '">' + t[i] + '</span>';
    el.setAttribute('aria-label', t); el.innerHTML = out;
  });
  function go() { requestAnimationFrame(function () { h.classList.add('on'); }); }
  var img = h.querySelector('img');
  if (img.complete) go(); else { img.addEventListener('load', go); setTimeout(go, 1500); }
})();

// Runners page: Daylight / Candlelight photos
(function () {
  var btns = document.querySelectorAll('.daynight button');
  if (!btns.length) return;
  function nightSrc(src) { return src.replace('/runner-', '/night-').replace(/^img\/runner-/, 'img/night-'); }
  function daySrc(src) { return src.replace('/night-', '/runner-').replace(/^img\/night-/, 'img/runner-'); }
  var mode = 'day';
  function apply(m) {
    mode = m;
    document.body.classList.toggle('is-night', m === 'night');
    btns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-mode') === m ? 'true' : 'false'); });
    document.querySelectorAll('#runners .runner .ph img, #pickerImg').forEach(function (img) {
      var s = img.getAttribute('src'); if (!s) return;
      var n = m === 'night' ? nightSrc(s) : daySrc(s);
      if (n !== s) { img.classList.add('swap'); var pre = new Image(); pre.onload = function () { img.src = n; img.classList.remove('swap'); }; pre.onerror = function () { img.classList.remove('swap'); }; pre.src = n; }
    });
  }
  btns.forEach(function (b) { b.addEventListener('click', function () { apply(b.getAttribute('data-mode')); }); });
  // keep picker in the chosen mode when a new color is picked
  var pi = document.getElementById('pickerImg'), p2 = document.getElementById('pickerImg2');
  [pi, p2].forEach(function (img) {
    if (!img) return;
    new MutationObserver(function () {
      var s = img.getAttribute('src') || '';
      if (mode === 'night' && s.indexOf('runner-') > -1) img.setAttribute('src', nightSrc(s));
    }).observe(img, { attributes: true, attributeFilter: ['src'] });
  });
})();

// Full Bloom gallery: filter, arrows, lightbox
(function () {
  var g = document.getElementById('fullbloomGallery');
  if (!g) return;
  var strip = g.querySelector('.fbg-strip'), items = [].slice.call(g.querySelectorAll('.fbg-item'));
  g.querySelectorAll('.fbg-tabs button').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-f');
      g.querySelectorAll('.fbg-tabs button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      items.forEach(function (it) { it.hidden = f !== 'all' && it.getAttribute('data-kind') !== f; });
      strip.scrollLeft = 0;
    });
  });
  function step(d) { strip.scrollBy({ left: d * strip.clientWidth * 0.8, behavior: 'smooth' }); }
  g.querySelector('.fbg-nav.prev').addEventListener('click', function () { step(-1); });
  g.querySelector('.fbg-nav.next').addEventListener('click', function () { step(1); });
  var box = document.createElement('div');
  box.className = 'fbg-box'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Full Bloom photo');
  box.innerHTML = '<img alt=""><button type="button" class="x" aria-label="Close">×</button><button type="button" class="p" aria-label="Previous">‹</button><button type="button" class="n" aria-label="Next">›</button><div class="c"></div>';
  document.body.appendChild(box);
  var bi = box.querySelector('img'), cap = box.querySelector('.c'), cur = 0, vis = [];
  function show(i) { cur = (i + vis.length) % vis.length; var it = vis[cur]; bi.src = it.getAttribute('data-src'); bi.alt = it.querySelector('img').alt; cap.textContent = (cur + 1) + ' / ' + vis.length; }
  function close() { box.classList.remove('open'); document.documentElement.style.overflow = ''; }
  items.forEach(function (it) {
    it.addEventListener('click', function () {
      vis = items.filter(function (x) { return !x.hidden; });
      show(vis.indexOf(it)); box.classList.add('open'); document.documentElement.style.overflow = 'hidden';
    });
  });
  box.querySelector('.x').onclick = close;
  box.querySelector('.p').onclick = function () { show(cur - 1); };
  box.querySelector('.n').onclick = function () { show(cur + 1); };
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  document.addEventListener('keydown', function (e) {
    if (!box.classList.contains('open')) return;
    if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') show(cur - 1); else if (e.key === 'ArrowRight') show(cur + 1);
  });
  var sx = null;
  box.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', function (e) { if (sx == null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1)); sx = null; });
})();

// Shared-moment story carousels
(function () {
  document.querySelectorAll('.story').forEach(function (s) {
    var tr = s.querySelector('.story-track'), n = tr.children.length, cnt = s.querySelector('.story-count'), dots = s.querySelectorAll('.story-dots i');
    function upd() { var i = Math.round(tr.scrollLeft / tr.clientWidth); if (cnt) cnt.textContent = (i + 1) + ' / ' + n; dots.forEach(function (d, j) { d.classList.toggle('on', j === i); }); tr.querySelectorAll('video').forEach(function (v) { v.pause(); }); }
    tr.addEventListener('scroll', function () { clearTimeout(tr._t); tr._t = setTimeout(upd, 80); });
    tr.addEventListener('click', function (e) { if (e.target.tagName === 'VIDEO') return; var i = Math.round(tr.scrollLeft / tr.clientWidth); tr.scrollTo({ left: ((i + 1) % n) * tr.clientWidth, behavior: 'smooth' }); });
    upd();
  });
})();

// Share your moments form -> Google Drive (via the same Apps Script)
(function () {
  var f = document.getElementById('shareForm');
  if (!f) return;
  var input = document.getElementById('sfFiles'), prev = document.getElementById('sfPrev'), err = document.getElementById('sfErr'), send = document.getElementById('sfSend');
  var MAXV = 25 * 1024 * 1024;
  function pick() {
    var all = [].slice.call(input.files), imgs = all.filter(function (x) { return /^image\//.test(x.type) || /\.(heic|heif)$/i.test(x.name); }).slice(0, 8);
    var vid = all.filter(function (x) { return /^video\//.test(x.type); })[0] || null;
    return { imgs: imgs, vid: vid, extra: all.length - imgs.length - (vid ? 1 : 0) };
  }
  function shrink(file) {
    return new Promise(function (res, rej) {
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var s = Math.min(1, 2000 / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        res(c.toDataURL('image/jpeg', 0.85).split(',')[1]);
      };
      img.onerror = function () { rej(new Error('bad image')); };
      img.src = url;
    });
  }
  function readB64(file) {
    return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(String(r.result).split(',')[1]); }; r.onerror = rej; r.readAsDataURL(file); });
  }
  function msg(t) { err.hidden = false; err.innerHTML = t; }
  input.addEventListener('change', function () {
    prev.innerHTML = ''; err.hidden = true;
    var p = pick();
    p.imgs.forEach(function (file) { var i = new Image(); i.src = URL.createObjectURL(file); prev.appendChild(i); });
    if (p.vid) { var v = WT.el('span', 'sf-vid', '▶ ' + p.vid.name); prev.appendChild(v); }
    if (p.vid && p.vid.size > MAXV) msg('That video is over 25 MB. Please send a shorter clip, or message it to us on Instagram or Facebook.');
    else if (p.extra > 0) msg('Only 8 photos and 1 video will be sent.');
  });
  f.addEventListener('submit', function (e) {
    e.preventDefault(); err.hidden = true;
    var fd = new FormData(f), p = pick();
    if (!String(fd.get('name') || '').trim()) return msg('Please add your name.');
    if (!p.imgs.length && !p.vid) return msg('Please choose at least one photo or video.');
    if (p.vid && p.vid.size > MAXV) return msg('That video is over 25 MB. Please send a shorter clip, or message it to us on Instagram or Facebook.');
    if (!fd.get('consent')) return msg('Please tick the box to let us repost your photos and videos.');
    if (!window.WT_SHEETS_URL) return msg('Sharing isn’t set up yet. Please message us instead.');
    send.disabled = true; send.textContent = 'Sending… please keep this page open';
    Promise.all([Promise.all(p.imgs.map(shrink)), p.vid ? readB64(p.vid) : Promise.resolve(null)]).then(function (r) {
      var body = new URLSearchParams();
      body.set('type', 'moment'); body.set('name', fd.get('name')); body.set('social', fd.get('social') || '');
      body.set('note', fd.get('note') || ''); body.set('consent', 'yes');
      body.set('consent_at', new Date().toLocaleString('en-PH', { timeZone: 'Asia/Manila' }));
      r[0].forEach(function (d, i) { body.set('photo' + i, d); });
      body.set('count', String(r[0].length));
      if (r[1]) { body.set('video', r[1]); body.set('video_type', p.vid.type || 'video/mp4'); body.set('video_name', p.vid.name); }
      return fetch(window.WT_SHEETS_URL, { method: 'POST', mode: 'no-cors', body: body });
    }).then(function () {
      f.hidden = true; document.getElementById('sfDone').hidden = false;
    }).catch(function () {
      send.disabled = false; send.textContent = 'Share my moment';
      msg('Sorry, that didn’t go through. Please try again, or send them to us on <a href="https://ig.me/m/thewhimsytouch" target="_blank" rel="noopener">Instagram</a>.');
    });
  });
})();

// Client-shared moments (approved in the sheet) shown on the Moments page
(function () {
  var box = document.getElementById('clientMoments');
  if (!box || !window.WT_SHEETS_URL) return;
  function esc(t) { return String(t || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  fetch(window.WT_SHEETS_URL + '?moments=1').then(function (r) { return r.json(); }).then(function (list) {
    if (!list || !list.length) return;
    var html = '';
    list.forEach(function (m) {
      var media = m.photos.map(function (u) { return '<img src="' + esc(u) + '" alt="Shared by ' + esc(m.name) + '" loading="lazy" referrerpolicy="no-referrer">'; })
        .concat(m.videos.map(function (u) { return '<iframe src="' + esc(u) + '" allow="autoplay" loading="lazy" title="Video shared by ' + esc(m.name) + '"></iframe>'; }));
      var n = media.length, dots = new Array(n + 1).join('<i></i>');
      html += '<article class="story cm"><div class="story-media"><div class="story-track">' + media.join('') + '</div>' +
        (n > 1 ? '<span class="story-count">1 / ' + n + '</span><div class="story-dots">' + dots + '</div>' : '') + '</div>' +
        '<div class="story-body">' + (m.note ? '<p class="cm-quote">“' + esc(m.note) + '”</p>' : '') +
        '<p class="cm-by">— ' + esc(m.name) + (m.social ? ' <span>' + esc(m.social) + '</span>' : '') + '</p></div></article>';
    });
    document.getElementById('cmList').innerHTML = html;
    box.hidden = false;
    box.querySelectorAll('.story').forEach(function (s) {
      var tr = s.querySelector('.story-track'), n = tr.children.length, cnt = s.querySelector('.story-count'), dots = s.querySelectorAll('.story-dots i');
      function upd() { var i = Math.round(tr.scrollLeft / tr.clientWidth); if (cnt) cnt.textContent = (i + 1) + ' / ' + n; dots.forEach(function (d, j) { d.classList.toggle('on', j === i); }); }
      tr.addEventListener('scroll', function () { clearTimeout(tr._t); tr._t = setTimeout(upd, 80); });
      upd();
    });
  }).catch(function () {});
})();

// Moments: tap a polaroid to see it bigger
(function () {
  var ms = [].slice.call(document.querySelectorAll('.moment img'));
  if (!ms.length) return;
  var box = document.createElement('div');
  box.className = 'pl-box'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Photo');
  box.innerHTML = '<figure><img alt=""></figure><button type="button" class="x" aria-label="Close">×</button><button type="button" class="p" aria-label="Previous">‹</button><button type="button" class="n" aria-label="Next">›</button>';
  document.body.appendChild(box);
  var bi = box.querySelector('img'), cur = 0, sx = null;
  function show(i) { cur = (i + ms.length) % ms.length; bi.src = ms[cur].src; bi.alt = ms[cur].alt; }
  function close() { box.classList.remove('open'); document.documentElement.style.overflow = ''; }
  ms.forEach(function (im, i) { im.parentNode.style.cursor = 'zoom-in'; im.parentNode.addEventListener('click', function () { show(i); box.classList.add('open'); document.documentElement.style.overflow = 'hidden'; }); });
  box.querySelector('.x').onclick = close;
  box.querySelector('.p').onclick = function (e) { e.stopPropagation(); show(cur - 1); };
  box.querySelector('.n').onclick = function (e) { e.stopPropagation(); show(cur + 1); };
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  document.addEventListener('keydown', function (e) { if (!box.classList.contains('open')) return; if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') show(cur - 1); else if (e.key === 'ArrowRight') show(cur + 1); });
  box.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', function (e) { if (sx == null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1)); sx = null; });
})();

// Moments videos: swipe dots on phones
(function () {
  var row = document.querySelector('.moment-videos');
  if (!row) return;
  var n = row.children.length, dots = document.createElement('div');
  dots.className = 'mv-dots'; dots.innerHTML = new Array(n + 1).join('<i></i>');
  row.parentNode.insertBefore(dots, row.nextSibling);
  var ds = dots.querySelectorAll('i');
  function upd() { var w = row.children[0].getBoundingClientRect().width + 16, i = Math.min(n - 1, Math.round(row.scrollLeft / w)); ds.forEach(function (d, j) { d.classList.toggle('on', j === i); }); }
  row.addEventListener('scroll', function () { clearTimeout(row._t); row._t = setTimeout(function () { upd(); row.querySelectorAll('video').forEach(function (v) { var r = v.getBoundingClientRect(); if (r.left < 0 || r.right > innerWidth) v.pause(); }); }, 80); });
  upd();
})();

// Scheduled price text: <span data-from="YYYY-MM-DD" data-new="₱…">old</span> switches on that date (Philippine time on the visitor's device)
(function () {
  var d = new Date(), today = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  document.querySelectorAll('[data-from][data-new]').forEach(function (el) { if (today >= el.getAttribute('data-from')) el.textContent = el.getAttribute('data-new'); });
  document.querySelectorAll('[data-until]').forEach(function (el) { if (today >= el.getAttribute('data-until')) el.style.display = 'none'; });
})();

