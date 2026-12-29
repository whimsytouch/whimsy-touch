(function () {
  var D = {
    white: { name: 'White Christmas', n: 5, guests: ['8–10 guests'], price: [2500], runner: 'Pearl White', set: 'Christmas set: White Christmas',
      inc: ['1 Pearl White cheesecloth runner', '1 snow garland (6 ft) with white berries and snow pinecones already attached', '8 glass candle holders', '8 cream LED taper candles', '10 LED tea lights', '10 gold placemats', '10 white cloth napkins', '10 printed name cards with holders'],
      need: { 'Glass candle holders': 8, 'Cream LED taper candles': 8, 'LED tea lights': 10, 'Sheer gold placemats': 10, 'White cloth napkins': 10, 'Name card holders': 10 } },
    ember: { name: 'Ember', n: 5, guests: ['8–10 guests', '16–20 guests'], price: [2500, 4500], runner: 'Cherry Red', set: 'Christmas set: Ember',
      inc: ['1 Cherry Red cheesecloth runner', '1 green garland (6 ft) with red berries and pinecones already attached', '8 tiered gold candle holders with velvet ribbon', '8 red LED taper candles', '10 LED tea lights', '10 gold placemats', '10 white cloth napkins', '10 printed name cards with holders'],
      need: { 'Tiered gold candle holders': 8, 'Red LED taper candles': 8, 'LED tea lights': 10, 'Sheer gold placemats': 10, 'White cloth napkins': 10, 'Name card holders': 10 } },
    willow: { name: 'Willow', n: 6, guests: ['10–15 guests'], price: [3000], runner: '', set: 'Christmas set: Willow',
      inc: ['1 willow garland (2.7 m) with pinecones and holly berries already attached', '15 red LED taper candles', '15 tiered gold candle holders with velvet ribbon', '15 LED tea lights', '15 jute placemats', '15 white cloth napkins', '15 printed name cards with holders'],
      need: { 'Tiered gold candle holders': 15, 'Red LED taper candles': 15, 'LED tea lights': 15, 'Jute placemats': 15, 'White cloth napkins': 15, 'Name card holders': 15 } }
  };
  var DEP = 500, GM = [1500, 2000], GM_OFF = [['2026-12-15', '2026-12-19']];
  var P = function (n) { return '₱' + Number(n).toLocaleString('en-US'); };
  var MO = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  function nice(v) { var d = new Date(v + 'T00:00:00'); return MO[d.getMonth()] + ' ' + d.getDate(); }
  function t12(v) { if (!v) return ''; var p = v.split(':'), h = +p[0]; return (h % 12 || 12) + ':' + p[1] + (h < 12 ? ' AM' : ' PM'); }
  var $ = function (id) { return document.getElementById(id); };
  function xmGo(id) { setTimeout(function () { var el = $(id); if (!el || el.offsetParent === null) return; var h = el.previousElementSibling && /^H3$/.test(el.previousElementSibling.tagName) ? el.previousElementSibling : el; window.scrollTo({ top: h.getBoundingClientRect().top + window.scrollY - 100, behavior: 'smooth' }); }, 60); }   // jump to the next step
  var s = { k: null, sets: 1, gm: false, date: '', av: null, busy: false, card: 'wood', nap: 'none', lay: 'own' };
  // name cards (wooden holders included) and napkin cards
  var NAPSHAPE = { oval: 'Oval', arch: 'Arch', wavy: 'Wavy', rect: 'Rectangle' };
  function guestsN() { return s.k === 'willow' ? 15 : 10 * s.sets; }
  function foldP() { return guestsN() <= 15 ? 100 : 150; }
  function useFold() { return s.card === 'fold' && s.nap === 'none'; }   // napkin cards replace the name cards
  function napP(lay) { var own = 300; return own + ((lay || s.lay) === 'design' ? 100 : 0); }
  function cardsP() { return (useFold() ? foldP() : 0) + (s.nap !== 'none' ? napP() : 0); }
  function napTxt() { return 'Napkin cards · ' + NAPSHAPE[s.nap] + (s.lay === 'design' ? ' · designed by us' : ' · your layout'); }

  // design tiles (overview) + one detail view at a time
  var grid = $('xmGrid');
  if (!grid) {
  // Book a Table page: the Christmas booking opens right there (no grid/tiles)
  function show() { $('xmBook').hidden = false; try { render(); } catch (e) {} }
  window.WT_XMAS = function (k) { s.k = k || null; s.sets = 1; s.lock = false; $('xmBook').hidden = false; try { render(); } catch (e) {} };
  var qg = document.querySelector('.q-grid');
  window.WT_XMAS_OPEN = function () { if (qg) qg.hidden = true; s.k = null; s.sets = 1; s.lock = false; $('xmBook').hidden = false; try { render(); } catch (e) {} var top = $('xmBook').getBoundingClientRect().top + window.scrollY - 90; window.scrollTo(0, top); };
  window.WT_XMAS_CLOSE = function () { $('xmBook').hidden = true; if (qg) qg.hidden = false; };
  $('xmBkBack').addEventListener('click', function (e) { e.preventDefault(); window.WT_XMAS_CLOSE(); });
  document.querySelectorAll('[data-xmas]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); window.WT_XMAS_OPEN(); }); });
  if (/[?&]style=xmas\b/.test(location.search)) setTimeout(window.WT_XMAS_OPEN, 0);
  } else {
  var tiles = document.createElement('div'); tiles.className = 'xm-tiles'; grid.parentNode.insertBefore(tiles, grid);
  Object.keys(D).forEach(function (k) {
    var d = D[k];
    var t = document.createElement('a'); t.className = 'xm-tile'; t.href = '#' + k;
    t.innerHTML = '<span class="xm-ti"><img loading="lazy" decoding="async" src="img/xm-' + k + '-1-s.jpg" alt="' + d.name + ' Christmas table"></span><span class="xm-tn">' + d.name + '</span><span class="xm-tp">' + (d.price[1] ? 'from ' : '') + P(d.price[0]) + '</span><span class="xm-tg">' + (d.price[1] ? '8–20 guests' : d.guests[0]) + '</span>';
    tiles.appendChild(t);
    var sl = '', dots = '';
    for (var i = 1; i <= d.n; i++) { sl += '<img src="img/xm-' + k + '-' + i + '.jpg" alt="" loading="lazy">'; dots += '<i></i>'; }
    var c = document.createElement('div'); c.className = 'xm-det'; c.id = 'd-' + k; c.hidden = true;
    c.innerHTML = '<a class="xm-back" href="#all">← All Christmas tables</a>' +
      '<div class="xm-dn">' + d.name + '</div><div class="xm-dp">' + P(d.price[0]) + ' <span>· ' + d.guests[0] + '</span>' + (d.price[1] ? '<br><small>' + P(d.price[1]) + ' · ' + d.guests[1] + ' (2 sets connected)</small>' : '') + '</div>' +
      '<div class="xm-sl">' + sl + '</div><div class="xm-dots">' + dots + '</div>' +
      '<div class="xm-di"><h4>What’s included</h4><ul>' + d.inc.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '<li>Spare batteries and a setup guide card</li><li>24-hour rental, starting when you receive the items</li></ul>' +
      '<a class="btn" href="#xmBook" data-pick="' + k + '">Book ' + d.name + '</a></div>';
    grid.appendChild(c);
    var slider = c.querySelector('.xm-sl'), ds = c.querySelectorAll('.xm-dots i');
    ds[0].className = 'on';
    slider.addEventListener('scroll', function () { var n = Math.round(slider.scrollLeft / slider.clientWidth); ds.forEach(function (x, j) { x.className = j === n ? 'on' : ''; }); }, { passive: true });
    ds.forEach(function (x, j) { x.addEventListener('click', function () { slider.scrollTo({ left: j * slider.clientWidth, behavior: 'smooth' }); }); });
  });
  function show() {
    var m = location.hash.match(/^#(book-)?(white|ember|willow)$/), k = m && m[2], bk = !!(m && m[1]);
    tiles.hidden = !!k; grid.querySelectorAll('.xm-det').forEach(function (c) { c.hidden = bk || c.id !== 'd-' + k; });
    document.querySelector('.xm-hero').hidden = !!k;
    document.querySelector('.xm-note').hidden = bk;
    grid.closest('section').style.display = bk ? 'none' : '';
    $('xmBook').hidden = !bk;   // booking opens as its own page, only for the table they picked
    if (k) { s.k = k; if (!bk) s.sets = 1; s.lock = bk; $('xmBkBack').href = '#' + k; $('xmBkBack').textContent = '← Back to ' + D[k].name; try { render(); } catch (e) {} window.scrollTo(0, 0); }
  }
  window.addEventListener('hashchange', show);
  grid.querySelectorAll('[data-pick]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); s.sets = 1; location.hash = '#book-' + a.getAttribute('data-pick'); }); });
  grid.querySelectorAll('.xm-back').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); history.pushState('', '', location.pathname); show(); }); });
  setTimeout(show, 0);
  }

  // lightbox
  var lb = $('xmLb'), lim = lb.querySelector('img'), lc = lb.querySelector('.c'), L = [], li = 0;
  function sh(i) { li = (i + L.length) % L.length; lim.src = L[li].href; lc.textContent = L[li].dataset.nm + '  ·  ' + (li + 1) + ' / ' + L.length; }
  Object.keys(D).forEach(function (k) {
    var A = [].slice.call(document.querySelectorAll('a[data-g="' + k + '"]'));
    A.forEach(function (a, i) { a.dataset.nm = D[k].name; a.addEventListener('click', function (e) { e.preventDefault(); L = A; sh(i); lb.classList.add('on'); document.body.style.overflow = 'hidden'; }); });
  });
  function cl() { lb.classList.remove('on'); document.body.style.overflow = ''; }
  lb.querySelector('.x').onclick = cl; lb.querySelector('.pv').onclick = function () { sh(li - 1); }; lb.querySelector('.nx').onclick = function () { sh(li + 1); };
  lb.addEventListener('click', function (e) { if (e.target === lb) cl(); });
  document.addEventListener('keydown', function (e) { if (!lb.classList.contains('on')) return; if (e.key === 'Escape') cl(); if (e.key === 'ArrowLeft') sh(li - 1); if (e.key === 'ArrowRight') sh(li + 1); });

  // availability
  function freeSets(k) { var it = s.av && s.av.items; var v = it && it[D[k].set]; return typeof v === 'number' ? v : (k === 'ember' ? 2 : 1); }
  function why(k, sets) {   // '' if this design (and size) can be booked on the date
    if (!s.av) return '';
    var d = D[k];
    if (freeSets(k) < sets) return 'booked';
    if (d.runner && (s.av['b' + sets] || []).indexOf(d.runner) >= 0) return 'booked';
    var it = s.av.items || {};
    for (var n in d.need) if (typeof it[n] === 'number' && it[n] < d.need[n] * sets) return 'booked';
    return '';
  }
  function gmOff() { return s.date && GM_OFF.some(function (r) { return s.date >= r[0] && s.date <= r[1]; }); }
  var CLOSED = [['2026-12-14', '2026-12-19'], ['2026-12-25', '2026-12-25']];   // we're closed on these dates (no bookings)
  function check() {
    var v = $('xmDate').value; s.av = null;
    if (CLOSED.some(function (r) { return v >= r[0] && v <= r[1]; })) {
      $('xmDate').value = ''; s.date = ''; render();
      var am = $('xmAv'); am.textContent = 'Sorry, we’re closed on ' + nice(v) + ' and not taking bookings for that date. Please pick another date.'; am.classList.add('warn');
      return;
    }
    s.date = v;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) { render(); return; }
    s.busy = true; render();
    fetch(window.WT_SHEETS_URL + '?avail=' + v).then(function (r) { return r.json(); }).then(function (j) { if (s.date !== v) return; s.av = j && j.b1 ? j : null; s.busy = false; render(); })
      .catch(function () { if (s.date !== v) return; s.busy = false; render(); });
  }
  $('xmDate').addEventListener('change', function () { check(); if ($('xmDate').value) xmGo('xmSetup'); });

  function opt(label, sub, on, fn, dis) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'xm-o'; b.innerHTML = label + (sub ? '<small>' + sub + '</small>' : '');
    b.setAttribute('aria-pressed', on ? 'true' : 'false'); if (dis) b.disabled = true; else b.addEventListener('click', fn); return b;
  }
  function price() { if (!s.k) return 0; var d = D[s.k]; return d.price[s.sets - 1] + (s.gm ? GM[s.sets - 1] : 0) + cardsP(); }
  function render() {
    var box = $('xmDesign'); box.innerHTML = '';
    if (s.lock && s.k) {
      var w0 = why(s.k, 1), d0 = D[s.k];
      box.style.gridTemplateColumns = '1fr';
      var sum = document.createElement('div'); sum.className = 'xm-o'; sum.setAttribute('aria-pressed', 'true'); sum.style.display = 'flex'; sum.style.justifyContent = 'space-between'; sum.style.alignItems = 'center'; sum.style.cursor = 'Default';
      sum.innerHTML = '<span>' + d0.name + '<small>' + (w0 ? 'Booked on ' + nice(s.date) : P(d0.price[0]) + ' · ' + d0.guests[0]) + '</small></span><a href="#" style="color:#E7E1D2;font:600 11px var(--sans);letter-spacing:.12em;text-transform:uppercase">Change</a>';
      sum.querySelector('a').addEventListener('click', function (e) { e.preventDefault(); history.pushState('', '', location.pathname); show(); window.scrollTo(0, 0); });
      box.appendChild(sum);
    } else box.style.gridTemplateColumns = '';
    if (!(s.lock && s.k)) Object.keys(D).forEach(function (k) {
      var w = why(k, 1);
      if (w && s.k !== k) return;
      box.appendChild(opt('<img class="xm-th" src="img/xm-' + k + '-1-s.jpg" alt=""><b style="font-weight:600">' + D[k].name + '</b>', w ? 'Booked on ' + nice(s.date) : P(D[k].price[0]) + ' · ' + D[k].guests[0], s.k === k, function () { s.k = k; s.sets = 1; render(); xmGo(k === 'ember' ? 'xmSetsBox' : 'xmDate'); }, !!w && s.k !== k));
    });
    if (s.k && why(s.k, s.sets)) { if (s.sets === 2 && !why(s.k, 1)) s.sets = 1; }
    var sb = $('xmSetsBox'); sb.hidden = s.k !== 'ember';
    if (s.k === 'ember') {
      var sx = $('xmSets'); sx.innerHTML = '';
      [1, 2].forEach(function (n) {
        var w = why('ember', n);
        if (w && s.sets !== n) return;
        sx.appendChild(opt(n === 1 ? '1 table set' : '2 sets, connected', w ? 'Booked on ' + nice(s.date) : P(D.ember.price[n - 1]) + ' · ' + D.ember.guests[n - 1], s.sets === n, function () { s.sets = n; render(); xmGo('xmDate'); }, !!w && s.sets !== n));
      });
    }
    var am = $('xmAv'); am.classList.remove('warn');
    if (!s.date) am.textContent = 'Pick your date to check if your table is available.';
    else if (s.busy) am.textContent = 'Checking what’s available on ' + nice(s.date) + '…';
    else if (s.k && why(s.k, s.sets)) { am.textContent = 'Sorry, ' + D[s.k].name + ' is already booked on ' + nice(s.date) + '. Please pick another design or date.'; am.classList.add('warn'); }
    else if (s.k) am.textContent = D[s.k].name + ' is available on ' + nice(s.date) + ' ✓';
    else am.textContent = '';
    if (gmOff()) s.gm = false;
    var su = $('xmSetup'); su.innerHTML = '';
    su.appendChild(opt('I’ll set it up', 'DIY · with our setup guide card', !s.gm, function () { s.gm = false; render(); }));
    if (!gmOff()) su.appendChild(opt('Fairy Godmother Service', 'we set up & pack down · +' + P(GM[s.sets - 1]), s.gm, function () { s.gm = true; render(); }));
    $('xmTimeLbl').textContent = s.gm ? 'Reservation time' : 'Delivery arrival time'; $('xmTimeNote').textContent = s.gm ? 'Your reservation or event start time. We’ll arrive 1–2 hours before to set up your table.' : '';
    $('xmSetupNote').textContent = gmOff() ? 'Fairy Godmother Service isn’t available on ' + nice(s.date) + ', so this date is DIY setup with our setup guide card.' : s.gm ? 'Delivery and pickup are included within Roxas–Lanang–Indangan. Farther venues are ₱25/km each way, and we’ll confirm it with you.' : 'Our rider delivers and picks up. The fee follows the Grab rate to your venue and is paid directly to the rider.';
    var nb = $('xmName'), np = $('xmNap'), nl = $('xmLay'); nb.innerHTML = ''; np.innerHTML = ''; nl.innerHTML = '';
    var th = function (src) { return '<img class="xm-th" src="' + src + '" alt="">'; };
    nb.appendChild(opt(th('img/namecard-wood.jpg') + 'Wooden holder', 'Included', s.card !== 'fold', function () { s.card = 'wood'; render(); }));
    nb.appendChild(opt(th('img/namecard-fold.jpg') + 'Folded card', '+' + P(foldP()), s.card === 'fold', function () { s.card = 'fold'; render(); }));
    var rep = s.nap !== 'none'; nb.hidden = rep; if (nb.previousElementSibling) nb.previousElementSibling.hidden = rep;
    var rn = $('xmNameRep'); if (!rn) { rn = document.createElement('p'); rn.id = 'xmNameRep'; rn.className = 'xm-msg'; nb.parentNode.insertBefore(rn, nb.nextSibling); } rn.hidden = !rep; rn.textContent = 'Your napkin cards replace the included name cards. Tap your napkin card again to go back to name cards.';
    var nd = $('xmNameDes'); if (nd) { nd.hidden = rep; if (nd.previousElementSibling) nd.previousElementSibling.hidden = rep; }
    if (nd) { nd.innerHTML = ''; nd.appendChild(opt('Designed by us', '<span style="display:block;text-transform:none;letter-spacing:0;font-style:italic;font-weight:400;opacity:.85;margin-top:3px">Our signature design</span>', !s.ncOwn, function () { s.ncOwn = false; render(); })); nd.appendChild(opt('I’ll send my design', '<span style="display:block;text-transform:none;letter-spacing:0;font-style:italic;font-weight:400;opacity:.85;margin-top:3px">Send your HD file after booking</span>', !!s.ncOwn, function () { s.ncOwn = true; render(); })); }
    Object.keys(NAPSHAPE).forEach(function (k) { np.appendChild(opt(th('img/napcard-' + k + '.jpg') + NAPSHAPE[k], 'From +' + P(napP('own')), s.nap === k, function () { s.nap = s.nap === k ? 'none' : k; render(); })); });
    nl.hidden = s.nap === 'none';
    if (s.nap !== 'none') {
      nl.appendChild(opt('I’ll send my layout', '+' + P(napP('own')) + '<span style="display:block;text-transform:none;letter-spacing:0;font-style:italic;font-weight:400;opacity:.85;margin-top:3px">HD file (9 × 13 cm) via Google Drive or email</span>', s.lay !== 'design', function () { s.lay = 'own'; render(); }));
      nl.appendChild(opt('Design it for me', '+' + P(napP('design')) + '<span style="display:block;text-transform:none;letter-spacing:0;font-style:italic;font-weight:400;opacity:.85;margin-top:3px">Share your inspiration and we’ll send a draft for your review</span>', s.lay === 'design', function () { s.lay = 'design'; render(); }));
    }
    $('xmCardNote').textContent = 'Send your guest names on our Name Cards page after booking.';
    var sum = $('xmSum');
    if (!s.k) { sum.innerHTML = '<div>Pick a design to see your total.</div>'; return; }
    var d = D[s.k], rent = price(), dp = Math.round(rent / 2);
    sum.innerHTML = '<div><span>' + d.name + ' · ' + d.guests[s.sets - 1] + '</span><span>' + P(d.price[s.sets - 1]) + '</span></div>' +
      (s.gm ? '<div><span>Fairy Godmother Service</span><span>' + P(GM[s.sets - 1]) + '</span></div>' : '') +
      (useFold() ? '<div><span>Folded name cards</span><span>' + P(foldP()) + '</span></div>' : '') +
      (s.nap !== 'none' ? '<div><span>' + napTxt() + '</span><span>' + P(napP()) + '</span></div>' : '') +
      '<div><span>Security deposit (refundable)</span><span>' + P(DEP) + '</span></div>' +
      '<div class="t"><span>Total</span><span>' + P(rent + DEP) + '</span></div>' +
      '<div style="font-size:14.5px;color:var(--muted)"><span>Downpayment now: ' + P(dp) + ' · the rest (' + P(rent - dp + DEP) + ') is due 1 day before</span></div>';
  }
  render();

  // return pickup (next-day pickup can be from another address)
  var pw = f0('pickup_when'), rs = $('xmRetSame');
  function f0(n) { return document.querySelector('#xmForm [name="' + n + '"]'); }
  function retUI() {
    var next = /^Next/.test(pw.value), other = next && !rs.checked;
    $('xmRet').hidden = !next; $('xmRetBox').hidden = !other;
    $('xmRetName').required = other; $('xmRetLink').required = other;
  }
  pw.addEventListener('change', retUI); rs.addEventListener('change', retUI); retUI();
  function retPlace(fd) {
    if (!/^Next/.test(fd.get('pickup_when'))) return 'Same venue, after the event';
    if (rs.checked) return 'Same venue as delivery';
    return String(fd.get('ret_name')).trim() + ' · ' + String(fd.get('ret_link')).trim();
  }

  // submit
  var f = $('xmForm'), go = $('xmGo'), err = $('xmErr');
  f.addEventListener('submit', function (e) {
    e.preventDefault(); err.hidden = true;
    var tm0 = String((f.querySelector('[name="time"]') || {}).value || '');
    var gmT = s.gm && s.av && s.av.gm && tm0 ? s.av.gm.filter(function (g) { return Math.abs(g - (+tm0.slice(0, 2) * 60 + +tm0.slice(3, 5))) < 120; }) : [];
    if (gmT.length) { err.textContent = 'Our Fairy Godmother is already booked at ' + s.av.gm.map(function (m) { var h = Math.floor(m / 60); return (h % 12 || 12) + ':' + ('0' + m % 60).slice(-2) + (h < 12 ? ' AM' : ' PM'); }).join(' and ') + ' on ' + nice(s.date) + '. Please pick a reservation time at least 2 hours apart.'; err.hidden = false; return; }
    if (s.date === '2026-12-20' && tm0 && tm0 < '12:00') { err.textContent = 'On December 20, we deliver from 12:00 PM onwards. Please pick a delivery time from 12:00 PM.'; err.hidden = false; return; }
    var msg = !s.k ? 'Please pick a design.' : !s.date ? 'Please pick your event date.' : s.busy ? 'Still checking availability, please wait a moment.' : why(s.k, s.sets) ? 'Sorry, that table is booked on ' + nice(s.date) + '.' : '';
    if (!msg) { var bad = [].slice.call(f.querySelectorAll('[required]')).filter(function (el) { return el.type === 'checkbox' ? !el.checked : !String(el.value).trim(); }); if (bad.length) { msg = bad[0].type === 'checkbox' ? 'Please agree to the Terms & Conditions.' : 'Please fill in all the details above.'; bad[0].focus(); } }
    if (!msg && !$('xmIg').value.trim() && !$('xmFb').value.trim()) { msg = 'Please add your Instagram or Facebook (the account you message us from).'; $('xmIg').focus(); }
    if (msg) { err.textContent = msg; err.hidden = false; return; }
    var fd = new FormData(f), d = D[s.k], k = s.sets, rent = price(), dp = Math.round(rent / 2), rest = rent - dp + DEP;
    var ref = 'WT-' + Date.now().toString(36).toUpperCase().slice(-6), first = String(fd.get('name')).trim().split(/\s+/)[0];
    var dd = new Date(s.date + 'T00:00:00'), due = new Date(dd.getTime() - 864e5), dueTxt = MO[due.getMonth()] + ' ' + due.getDate();
    var social = [fd.get('ig') ? 'IG: ' + String(fd.get('ig')).trim() : '', fd.get('fb') ? 'FB: ' + String(fd.get('fb')).trim() : ''].filter(String).join(' · ');
    var place = retPlace(fd);
    var pick = fd.get('pickup_when') + ', ' + t12(fd.get('pickup_time')) + (/^Next/.test(fd.get('pickup_when')) ? ' · pick up at: ' + place : '');
    var inc0 = s.nap !== 'none' ? d.inc.filter(function (x) { return !/name card/i.test(x); }).concat(['Napkin cards for every guest (instead of name cards)']) : d.inc;
    var inc = inc0.map(function (x) { return x.replace(/^(\d+)/, function (n) { return String(+n * k); }).replace(/^1 (Pearl White|Cherry Red)/, k + ' $1').replace(/^1 green garland/, k + ' green garland'); });
    var order = 'WHIMSY CHRISTMAS: ' + d.name + ' · ' + d.guests[k - 1] + (s.k === 'ember' ? ' · ' + k + (k > 1 ? ' sets' : ' set') : '') + ': ' + P(d.price[k - 1]) + '\n' +
      inc.map(function (x) { return '   – ' + x; }).join('\n') + '\n' +
      (s.gm ? '• Setup: Fairy Godmother Service — ' + P(GM[k - 1]) + '\n' : '• Setup: DIY with our setup guide card\n') +
      (useFold() ? '• Folded name cards — +' + P(foldP()) + '\n' : '') + (s.ncOwn && s.nap === 'none' ? '• Name cards: your own design\n' : '') + (s.nap !== 'none' ? '• ' + napTxt() + ' — +' + P(napP()) + '\n' : '') +
      '• Security deposit (refundable): ' + P(DEP) + '\nTotal: ' + P(rent + DEP) + ' (' + P(rent) + ' rental + ' + P(DEP) + ' refundable deposit)\nPickup: ' + pick;
    var summary = 'Booking summary (Ref: ' + ref + ')\n• ' + d.name + ' Christmas table for ' + d.guests[k - 1] + ': ' + P(d.price[k - 1]) + '\n' + (s.gm ? '• Fairy Godmother Service: ' + P(GM[k - 1]) + '\n' : '') + (useFold() ? '• Folded name cards: ' + P(foldP()) + '\n' : '') + (s.nap !== 'none' ? '• ' + napTxt() + ': ' + P(napP()) + '\n' : '') +
      '• Security deposit (refundable): ' + P(DEP) + '\nTotal: ' + P(rent + DEP) + '\n\nDate: ' + MO[dd.getMonth()] + ' ' + dd.getDate() + ', ' + dd.getFullYear() + (s.gm ? '\nReservation: ' + t12(fd.get('time')) + ' at ' + fd.get('venue_name') + ' (we\'ll arrive 1–2 hours before to set up)' : '\nDelivery: ' + t12(fd.get('time')) + ' at ' + fd.get('venue_name')) + '\nPickup: ' + pick + '\n' +
      (s.gm ? '' : 'Delivery fee is paid directly to the rider (Grab rate).\n');
    var pay = 'Hi ' + first + '! Thank you for booking with Whimsy Touch 🌸\n\n' + summary + '\nTo lock in your date, please send the ' + P(dp) + ' downpayment through the QR above. The remaining ' + P(rest) + ' is due on ' + dueTxt + '.';
    var conf = 'Hi ' + first + '! We\'ve received your downpayment of ' + P(dp) + ', so your date is officially booked 🌸\n\nYour invoice has been sent to your email (Ref: ' + ref + '). Your total remaining balance of ' + P(rest) + ' (' + P(rent - dp) + ' rental balance + ' + P(DEP) + ' refundable security deposit) is due on ' + dueTxt + ', one day before your event.\n\nPlease send your exact Google Maps pin so we can arrange delivery. Thank you po! ☺️';
    var b = new URLSearchParams();
    b.set('ref', ref); b.set('name', fd.get('name')); b.set('phone', fd.get('phone')); b.set('email', fd.get('email')); b.set('social', social); b.set('pickup_place', place);
    b.set('date', s.date); b.set('time', fd.get('time')); b.set('venue', fd.get('venue_name') + ' · ' + fd.get('venue_link')); b.set('order', order); b.set('total', String(rent));
    b.set('notes', 'WHIMSY CHRISTMAS' + (fd.get('notes') ? '\n' + fd.get('notes') : '')); b.set('runners', d.runner ? d.runner + ' x' + k : '');
    b.set('payment_msg', pay); b.set('confirm_msg', conf); b.set('agree', 'yes'); b.set('request_ack', 'yes');
    b.set('delivery_fee', '0'); b.set('delivery_info', s.gm ? 'Fairy Godmother · free within Roxas–Lanang–Indangan, ₱25/km beyond (to confirm)' : 'Our rider · Grab rate, paid to rider before each trip');
    go.disabled = true; go.textContent = 'Sending…';
    fetch(window.WT_SHEETS_URL, { method: 'POST', mode: 'no-cors', body: b }).then(function () {
      $('xmRef').textContent = ref; var plan = 'dp', payNow = dp;
      var paintPay = function () { payNow = plan === 'full' ? rent + DEP : dp; $('xmDp').textContent = P(payNow) + (plan === 'full' ? ' full payment' : ' downpayment'); $('xmRest').textContent = plan === 'full' ? 'This includes your ' + P(DEP) + ' refundable security deposit.' : 'The remaining ' + P(rest) + ' is due 1 day before your event.'; $('xmPayOpt').querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x.dataset.p === plan); }); };
      $('xmPayOpt').querySelectorAll('button').forEach(function (x) { x.onclick = function () { plan = x.dataset.p; paintPay(); }; }); paintPay(); f.hidden = true; $('xmDone').hidden = false; window.scrollTo(0, $('xmDone').getBoundingClientRect().top + window.scrollY - 90);
      $('xmRcptGo').onclick = function () {
        var file = $('xmRcpt').files && $('xmRcpt').files[0], note = $('xmRcptNote'), btn = this;
        if (!file) { note.textContent = 'Please choose a screenshot of your receipt first.'; note.classList.add('warn'); return; }
        btn.disabled = true; btn.textContent = 'Sending…'; note.classList.remove('warn');
        var rd = new FileReader(); rd.onload = function () { var img = new Image(); img.onload = function () {
          var q = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * q); c.height = Math.round(img.height * q);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          var rb = new URLSearchParams(); rb.set('type', 'receipt'); rb.set('ref', ref); rb.set('amount', P(payNow)); rb.set('plan', plan); rb.set('file', c.toDataURL('image/jpeg', 0.85).split(',')[1]);
          fetch(window.WT_SHEETS_URL, { method: 'POST', mode: 'no-cors', body: rb }).then(function () { btn.textContent = 'Receipt sent ✓'; note.textContent = 'Thank you! Your table is held for your date while we check your payment. We’ll email your invoice shortly.'; })
            .catch(function () { btn.disabled = false; btn.textContent = 'Send my receipt'; note.textContent = 'Sorry, that didn’t go through. Please try again, or send your receipt to us on Instagram or Facebook.'; note.classList.add('warn'); });
        }; img.src = rd.result; }; rd.readAsDataURL(file);
      };
    }).catch(function () { go.disabled = false; go.textContent = 'Book my Christmas table'; err.textContent = 'Sorry, that didn’t go through. Please try again, or message us on Instagram or Facebook.'; err.hidden = false; });
  });
})();
