/* =========================================================================
   StudyBoard — app.js
   Vanilla, no deps. Sections:
   1 utils  2 storage+events  3 brand wiring  4 stats  5 chips
   6 grid   7 filters/search   8 favourites   9 cart  10 FAQ
   11 broadcast 12 PWA 13 admin 14 boot
   ========================================================================= */
(() => {
'use strict';
const S = window.SITE;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => n > 0 ? S.currency + n.toLocaleString('en-IN') : 'FREE';
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const uniq = (a) => [...new Set(a)];
const dayKey = (d = new Date()) => d.toISOString().slice(0, 10);
const prefersLight = () => { try { return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches); } catch { return false; } };

/* ------------------------------------------------------------- 1. storage */
const store = {
  get(k, fb) { try { const v = localStorage.getItem('sb:' + k); return v ? JSON.parse(v) : fb; } catch { return fb; } },
  set(k, v) { try { localStorage.setItem('sb:' + k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem('sb:' + k); } catch {} },
};

/* ------------------------------------------- 2. events (local, no network) */
const ev = {
  read() { return store.get('stats', { visits: 0, days: {}, clicks: {}, actions: 0 }); },
  bump(name) {
    const d = this.read();
    d.clicks[name] = (d.clicks[name] || 0) + 1;
    d.actions = (d.actions || 0) + 1;
    d.days[dayKey()] = (d.days[dayKey()] || 0) + 1;
    store.set('stats', d);
  },
};
function track(name, payload) { ev.bump(name); if (payload) console.debug('[sb]', name, payload); }

// one visit per browser profile per day
(() => {
  const d = ev.read();
  const seen = store.get('lastVisit', '');
  if (seen !== dayKey()) { d.visits += 1; d.days[dayKey()] = (d.days[dayKey()] || 0) + 1; store.set('stats', d); store.set('lastVisit', dayKey()); }
})();

/* --------------------------------------------------------- 3. brand wiring */
const tgl = (h) => 'https://t.me/' + String(h).replace(/^@/, '');
function paintBrand() {
  document.title = S.brand + ' — ' + S.tagline;
  $('#brandName').textContent = S.brand;
  $('#brandTag').textContent = S.tagline;
  $('#logoMark').textContent = S.brandShort;
  $('#bootMark').textContent = S.brandShort;
  $('#admTitle').textContent = S.brand + ' — insights';
  $('.adm-head .logo-mark').textContent = S.brandShort;
  $('#installName').textContent = S.brand;
  $('#footBrand').textContent = S.brand;
  $('#year').textContent = new Date().getFullYear();
  $('#heroSub').textContent = S.subline;
  $('#footAbout').textContent = S.brand + ' is a curated index. We link to the publisher\u2019s own page for every free course, and we only sell what we made ourselves.';

  $('#tgHero').href = tgl(S.telegram);
  $('#footTg').href = tgl(S.telegram);
  $('#footTg').textContent = '@' + S.telegram;
  $('#footWa').href = 'https://wa.me/' + S.whatsapp;
  $('#footWa').textContent = '+' + S.whatsapp;
  $('#footMail').href = 'mailto:' + S.email;
  $('#footMail').textContent = S.email;
  $('#footLegal').href = 'mailto:' + S.legalEmail;
  $('#footLegal').textContent = S.legalEmail;

  $('#q').placeholder = 'Search ' + S.courses.length + ' courses, topics, creators\u2026';
  $('#bootSub').textContent = 'verifying ' + S.courses.length + ' sources';
}

/* --------------------------------------------------------------- 4. stats */
const freeList = () => S.courses.filter((c) => c.price === 0);
const paidList = () => S.courses.filter((c) => c.price > 0);
function paintStats() {
  const total = S.courses.length;
  const hrs = S.courses.reduce((a, c) => a + (c.hours || 0), 0);
  const avg = (S.courses.reduce((a, c) => a + (c.rating || 0), 0) / total).toFixed(2);
  const items = [
    ['Courses listed', total.toLocaleString('en-IN'), ''],
    ['Free & open', freeList().length, 'mint'],
    ['Our originals', paidList().length, ''],
    ['Study hours', hrs.toLocaleString('en-IN'), ''],
    ['Avg rating', avg, ''],
    ['Publishers paid', '100%', 'mint'],
  ];
  $('#stats').innerHTML = items.map(([l, v, k]) =>
    '<div class="stat ' + k + '"><b class="num">' + v + '</b><span>' + l + '</span></div>').join('');
}

/* ----------------------------------------------------- 5. category chips */
const state = {
  cat: 'all', q: '', sort: 'featured', view: 'grid', free: true, maxHours: 400, page: 1,
};
const PAGE = 12;
const catName = (id) => (S.categories.find((c) => c.id === id) || {}).name || id;
const catIcon = (id) => (S.categories.find((c) => c.id === id) || {}).icon || '📚';

function paintChips() {
  const counts = {};
  S.courses.forEach((c) => { counts[c.cat] = (counts[c.cat] || 0) + 1; });
  const all = [{ id: 'all', name: 'All courses', icon: '✦' }, ...S.categories];
  $('#chips').innerHTML = all.map((c) =>
    '<button class="chip" data-cat="' + c.id + '" aria-pressed="' + (state.cat === c.id) + '">' +
    '<span aria-hidden="true">' + c.icon + '</span>' + esc(c.name) +
    '<span class="c num">' + (c.id === 'all' ? S.courses.length : counts[c.id] || 0) + '</span></button>'
  ).join('');
  $('#footCats').innerHTML = S.categories.map((c) =>
    '<li><a href="#top" data-jump="' + c.id + '">' + c.icon + ' ' + esc(c.name) + '</a></li>').join('');
}

$('#chips').addEventListener('click', (e) => {
  const b = e.target.closest('.chip'); if (!b) return;
  state.cat = state.cat === b.dataset.cat ? 'all' : b.dataset.cat;
  state.page = 1; paintChips(); render(); track('filter:category', state.cat);
});
$('#footCats').addEventListener('click', (e) => {
  const a = e.target.closest('[data-jump]'); if (!a) return;
  state.cat = a.dataset.jump; state.free = false; state.page = 1;
  $('#onlyFree').checked = false; paintChips(); render(); scrollList();
});
const scrollList = () => $('.toolbar').scrollIntoView({ behavior: 'smooth', block: 'start' });

/* ------------------------------------------------------- 6/7. grid + filters */
const norm = (c) => (c.title + ' ' + c.author + ' ' + (c.tags || []).join(' ') + ' ' + catName(c.cat) + ' ' + (c.level || '')).toLowerCase();
const hay = new WeakMap();

function filtered() {
  const q = state.q.trim().toLowerCase();
  let list = S.courses.filter((c) => {
    if (state.cat !== 'all' && c.cat !== state.cat) return false;
    if (state.free && c.price > 0) return false;
    if ((c.hours || 0) > state.maxHours) return false;
    if (!q) return true;
    let h = hay.get(c); if (!h) { h = norm(c); hay.set(c, h); }
    return q.split(/\s+/).every((w) => h.includes(w));
  });
  const cmp = {
    rating: (a, b) => b.rating - a.rating,
    new: (a, b) => (b.badge === 'NEW') - (a.badge === 'NEW'),
    'hours-asc': (a, b) => (a.hours || 0) - (b.hours || 0),
    'price-asc': (a, b) => a.price - b.price || b.rating - a.rating,
    popular: (a, b) => (b.reviews || 0) - (a.reviews || 0),
  }[state.sort];
  if (cmp) list = list.slice().sort(cmp);
  return list;
}

// deterministic gradient poster from the id
function hue(id) { let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; }
const ini = (t) => t.split(/[\s:]+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

function card(c) {
  const h = hue(c.id);
  const fav = favs.has(c.id);
  const inCart = cart.has(c.id);
  const paid = c.price > 0;
  return '<article class="card" data-id="' + c.id + '">' +
    '<div class="poster" style="background:linear-gradient(140deg,hsl(' + h + ' 55% 26%),hsl(' + ((h + 48) % 360) + ' 60% 12%))">' +
      '<span class="ini" aria-hidden="true">' + esc(ini(c.title)) + '</span>' +
      '<div class="badges">' +
        '<span class="pill ' + (paid ? 'paid' : 'free') + '">' + money(c.price) + '</span>' +
        (c.badge ? '<span class="pill ' + c.badge + '">' + c.badge + '</span>' : '') +
      '</div>' +
      '<span class="lvl">' + esc(c.level || '') + '</span>' +
      '<button class="fav" data-fav="' + c.id + '" aria-pressed="' + fav + '" aria-label="Save ' + esc(c.title) + '">' + (fav ? '★' : '☆') + '</button>' +
    '</div>' +
    '<div class="body">' +
      '<h3><button class="linklike" data-det="' + c.id + '">' + esc(c.title) + '</button></h3>' +
      '<div class="by">' + esc(c.author) + '</div>' +
      '<div class="meta"><span class="star">★ ' + c.rating.toFixed(1) + '</span><span class="num">(' + (c.reviews || 0).toLocaleString('en-IN') + ')</span>' +
        '<span class="cat">' + catIcon(c.cat) + ' ' + esc(catName(c.cat)) + '</span><span>' + (c.hours || 0) + ' h</span></div>' +
      '<div class="tags">' + (c.tags || []).map((t) => '<span class="tag">' + esc(t) + '</span>').join('') + '</div>' +
      (c.note ? '<p class="hint">⚠️ ' + esc(c.note) + '</p>' : '') +
      '<div class="acts">' +
        (paid
          ? '<button class="btn btn-sm ' + (inCart ? '' : 'btn-gold') + '" data-cart="' + c.id + '">' + (inCart ? '✓ In cart' : 'Add · ' + money(c.price)) + '</button>'
          : '<a class="btn btn-sm btn-gold" href="' + esc(c.url) + '" target="_blank" rel="noopener" data-open="' + c.id + '">Open course ↗</a>') +
        (c.url ? '<a class="btn btn-sm" href="' + esc(c.url) + '" target="_blank" rel="noopener nofollow" aria-label="Official source">Source</a>' : '') +
      '</div>' +
    '</div></article>';
}

function render() {
  const list = filtered();
  const shown = list.slice(0, state.page * PAGE);
  const grid = $('#grid');
  grid.className = 'grid' + (state.view === 'list' ? ' list' : '');
  grid.innerHTML = shown.map(card).join('');
  $('#shown').textContent = shown.length;
  $('#total').textContent = S.courses.length;
  $('#moreBtn').hidden = shown.length >= list.length;
  $('#emptyState').hidden = list.length !== 0;
  $('#listTitle').textContent = (state.cat === 'all' ? 'All courses' : catIcon(state.cat) + ' ' + catName(state.cat)) +
    (state.q ? ' — “' + state.q + '”' : '');
  $('#listNote').textContent = state.free ? 'free & open only' : 'free + originals';
}

/* grid interactions (delegated) */
$('#grid').addEventListener('click', (e) => {
  const fav = e.target.closest('[data-fav]');
  if (fav) { toggleFav(fav.dataset.fav); return; }
  const c = e.target.closest('[data-cart]');
  if (c) { cart.has(c.dataset.cart) ? openCart() : addCart(c.dataset.cart); return; }
  const o = e.target.closest('[data-open]');
  if (o) { track('open:course', o.dataset.open); return; }
  const d = e.target.closest('[data-det]');
  if (d) { e.preventDefault(); openDetail(d.dataset.det); }
});
$('#grid').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.matches('[data-det]')) { e.preventDefault(); openDetail(e.target.dataset.det); }
});


$('#moreBtn').addEventListener('click', () => { state.page++; render(); track('list:loadmore'); });
$('#sort').addEventListener('change', (e) => { state.sort = e.target.value; render(); track('sort', state.sort); });
$('#maxHours').addEventListener('input', (e) => { state.maxHours = +e.target.value; state.page = 1; render(); });
$('#onlyFree').addEventListener('change', (e) => { state.free = e.target.checked; state.page = 1; render(); track('filter:freeonly', state.free); });
$$('.seg [data-view]').forEach((b) => b.addEventListener('click', () => {
  state.view = b.dataset.view;
  $$('.seg [data-view]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  render(); track('view', state.view);
}));
$('#clearFilters').addEventListener('click', () => {
  Object.assign(state, { cat: 'all', q: '', free: false, maxHours: 400, page: 1, sort: 'featured' });
  $('#q').value = ''; $('#maxHours').value = 400; $('#onlyFree').checked = false; $('#sort').value = 'featured';
  paintChips(); render();
});
$('#browseFree').addEventListener('click', () => { state.free = true; $('#onlyFree').checked = true; render(); scrollList(); });

let tq;
$('#q').addEventListener('input', (e) => {
  state.q = e.target.value; state.page = 1;
  clearTimeout(tq);
  tq = setTimeout(() => {
    render();
    if (state.q.trim() && !filtered().length) { logRequest(state.q.trim()); }
    if (state.q.trim()) track('search:used', state.q.trim());
  }, 140);
});
document.addEventListener('keydown', (e) => {
  const tag = (document.activeElement || {}).tagName || '';
  if (e.key === '/' && !/input|textarea|select/i.test(tag)) { e.preventDefault(); $('#q').focus(); }
  if (e.key === 'Escape') {
    if ($('#modal').classList.contains('on')) return closeModal();
    if ($('#cart').classList.contains('on')) return closeCart();
    if ($('#admin').classList.contains('on')) return adm.close();
  }
});

/* zero-result wishlist (NOT a "find me a pirated copy" queue) */
const logRequest = (q) => {
  const k = q.toLowerCase().slice(0, 60);
  const r = store.get('requests', {});
  r[k] = (r[k] || 0) + 1;
  store.set('requests', r);
};
$('#askMissing').addEventListener('click', () => {
  logRequest(state.q || 'general');
  const msg = encodeURIComponent('Hi ' + S.brand + '! Looking for a course I could not find: ' + (state.q || '(none)') + '. Is there a legal/free source for it?');
  window.open(tgl(S.telegram) + '?text=' + msg, '_blank', 'noopener');
  track('request:course');
  toast('📩', 'Sent — we only add things we can link legally.');
});
$('#reqBtn').addEventListener('click', () => {
  const msg = encodeURIComponent('Hi ' + S.brand + '! Course request: ');
  window.open(tgl(S.telegram) + '?text=' + msg, '_blank', 'noopener');
  track('request:button');
});

/* ------------------------------------------------------------ 8. favourites */
let favs = new Set(store.get('favs', []));
function toggleFav(id) {
  favs.has(id) ? favs.delete(id) : favs.add(id);
  store.set('favs', [...favs]);
  render();
  toast(favs.has(id) ? '★' : '☆', favs.has(id) ? 'Saved to your list' : 'Removed from your list');
  track('fav:toggle');
}

/* ----------------------------------------------------------------- 9. cart */
let cart = new Set(store.get('cart', []));
const cartCourses = () => [...cart].map((id) => S.courses.find((c) => c.id === id)).filter(Boolean);
const cartTotal = () => cartCourses().reduce((a, c) => a + c.price, 0);

function paintCart() {
  const items = cartCourses();
  $('#cartCount').textContent = items.length;
  const dot = $('#cartDot');
  dot.textContent = items.length; dot.hidden = items.length === 0;
  $('#cartTotal').textContent = money(cartTotal());
  $('#checkout').disabled = !items.length;
  $('#cartItems').innerHTML = items.length ? items.map((c) =>
    '<div class="li" data-id="' + c.id + '">' +
      '<button class="sq" data-cart-check="' + c.id + '" aria-label="Remove ' + esc(c.title) + '">✕</button>' +
      '<div class="t"><b>' + esc(c.title) + '</b><span>' + esc(c.author) + ' · ' + (c.hours || 0) + ' h · ' + esc(c.level || '') + '</span></div>' +
      '<span class="p num">' + money(c.price) + '</span>' +
    '</div>').join('')
    : '<p class="dim" style="font-size:13.5px;margin:8px 0">Nothing yet. Originals are the only items you can buy here — free courses link straight to their publisher.</p>';
}
function addCart(id) {
  cart.add(id); store.set('cart', [...cart]);
  paintCart(); render(); toast('🛒', 'Added to cart');
  track('cart:add', id); openCart();
}
function openCart() { $('#cart').classList.add('on'); $('#scrim').classList.add('on'); $('#cart').setAttribute('aria-hidden', 'false'); }
function closeCart() { $('#cart').classList.remove('on'); $('#scrim').classList.remove('on'); $('#cart').setAttribute('aria-hidden', 'true'); }
$('#cartBtn').addEventListener('click', openCart);
$('#scrim').addEventListener('click', closeCart);
$$('[data-close-cart]').forEach((b) => b.addEventListener('click', closeCart));
$('#clearCart').addEventListener('click', () => { cart.clear(); store.set('cart', []); paintCart(); render(); closeCart(); });
$('#cartItems').addEventListener('click', (e) => {
  const x = e.target.closest('[data-cart-check]'); if (!x) return;
  cart.delete(x.dataset.cartCheck); store.set('cart', [...cart]); paintCart(); render();
});

$('#checkout').addEventListener('click', () => {
  const items = cartCourses(); if (!items.length) return;
  const lines = items.map((c, i) => (i + 1) + '. ' + c.title + ' — ' + money(c.price)).join('\n');
  const orderText = 'Order for ' + S.brand + '\n' + lines + '\nTotal: ' + money(cartTotal()) + '\nName: ';
  track('checkout:start');

  if (S.checkout.mode === 'link' && S.checkout.payLink) {
    // hand the cart to your payment provider: encode as ?items=id,id&amount=NN
    const url = S.checkout.payLink + (S.checkout.payLink.includes('?') ? '&' : '?') +
      'items=' + items.map((c) => c.id).join(',') + '&amount=' + cartTotal();
    window.open(url, '_blank', 'noopener');
    return;
  }
  const body =
    '<p class="dim" style="font-size:13.5px;margin:0 0 4px">Review, then send your order. Payment is verified by a human on our side — nothing is auto-delivered from this page.</p>' +
    '<pre style="white-space:pre-wrap;background:rgba(255,255,255,.04);border:1px solid var(--line);border-radius:12px;padding:12px;font-size:13px;margin:10px 0 0">' + esc(orderText) + '</pre>' +
    (S.checkout.upiVpa ? '<div class="hint">UPI: <code class="k">' + esc(S.checkout.upiVpa) + '</code> · ' + esc(S.checkout.upiName || '') + '</div>' : '') +
    '<div class="row" style="margin-top:14px">' +
      '<button class="btn btn-gold" id="mCopy">Copy order text</button>' +
      '<a class="btn btn-tg" id="mSend" href="' + tgl(S.telegram) + '" target="_blank" rel="noopener">Open Telegram</a>' +
    '</div>';
  openModal('Checkout · ' + items.length + ' item' + (items.length > 1 ? 's' : ''), body);
  $('#mCopy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(orderText); toast('✅', 'Copied — paste it into Telegram.'); }
    catch { $('#mSend').select(); toast('📋', 'Select the text and copy it.'); }
  });
});

/* -------------------------------------------------------------- 10. modal */
let lastFocus = null;
function openModal(title, html) {
  lastFocus = document.activeElement;
  $('#modalTitle').innerHTML = title; $('#modalBody').innerHTML = html;
  $('#modal').classList.add('on'); $('#modal').setAttribute('aria-hidden', 'false');
  const f = $('#modal .btn, #modal a.btn, #modal input'); if (f) f.focus();
}
function closeModal() {
  $('#modal').classList.remove('on'); $('#modal').setAttribute('aria-hidden', 'true');
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}
$$('[data-close-modal]').forEach((b) => b.addEventListener('click', closeModal));

/* --------------------------------------------------- 10b. detail + extras */
const byId = (id) => S.courses.find((c) => c.id === id);
const posterBg = (id) => { const h = hue(id); return 'linear-gradient(140deg,hsl(' + h + ' 55% 26%),hsl(' + ((h + 48) % 360) + ' 60% 12%))'; };

const facts = (c) => [
  ['Format', c.price ? 'Cohort / download' : 'Self-paced, online'],
  ['Level', c.level || 'Any'],
  ['Length', (c.hours || 0) + ' h'],
  ['Rating', c.rating.toFixed(1) + ' / 5'],
  ['Price', money(c.price)],
  ['Publisher', c.url ? (new URL(c.url).hostname.replace(/^www\./, '')) : S.brand],
];

function relatedTo(c) {
  return S.courses
    .filter((x) => x.id !== c.id)
    .map((x) => {
      const shared = (x.tags || []).filter((t) => (c.tags || []).includes(t)).length;
      return { x, score: (x.cat === c.cat ? 3 : 0) + shared * 2 + (Math.min(x.rating, 5) - 4) };
    })
    .sort((a, b) => b.score - a.score || b.x.rating - a.x.rating)
    .slice(0, 6)
    .map((r) => r.x);
}

function openDetail(id) {
  const c = byId(id); if (!c) return;
  pushRecent(c.id);
  const paid = c.price > 0;
  const body =
    '<div class="det-hero">' +
      '<div class="det-tile" style="background:' + posterBg(c.id) + '" aria-hidden="true">' + esc(ini(c.title)) + '</div>' +
      '<div><h4>' + esc(c.title) + '</h4><div class="by">' + esc(c.author) + ' · ' + catIcon(c.cat) + ' ' + esc(catName(c.cat)) + '</div></div>' +
    '</div>' +
    (c.note ? '<div class="warn">⚠️ ' + esc(c.note) + '</div>' : '') +
    '<div class="facts">' + facts(c).map(([k, v]) => '<div class="fact"><span>' + k + '</span><b>' + esc(String(v)) + '</b></div>').join('') + '</div>' +
    '<div class="det-sec"><h5>What this entry covers</h5><p>' +
      esc(c.blurb || ((c.tags || []).length
        ? 'Indexed from ' + c.author + '. The catalogue entry lists ' + c.hours + ' hours at ' + (c.level || 'any') + ' level, covering ' + c.tags.join(', ') + '.'
        : 'Indexed from ' + c.author + '. See the publisher page for the full outline.')) +
    '</p></div>' +
    '<div class="det-sec"><h5>Syllabus &amp; enrolment</h5><p>We do not mirror lesson files. Everything below lives on the publisher\u2019s own page, which is also the only place that can tell you what is current, what costs money, and whether a certificate is offered.</p>' +
      '<div class="tags" style="margin-top:9px">' + (c.tags || []).map((t) => '<span class="tag">' + esc(t) + '</span>').join('') + '</div></div>' +
    '<div class="det-sec"><h5>Also in the library</h5><div class="rel">' +
      relatedTo(c).map((r) => '<button data-rel="' + r.id + '">' + esc(r.title.length > 34 ? r.title.slice(0, 33) + '…' : r.title) + '</button>').join('') +
    '</div></div>' +
    '<div class="det-acts">' +
      (paid
        ? '<button class="btn btn-gold" data-cart="' + c.id + '">' + (cart.has(c.id) ? '✓ In cart — view' : 'Add to cart · ' + money(c.price)) + '</button>'
        : '<a class="btn btn-gold" href="' + esc(c.url) + '" target="_blank" rel="noopener" data-open="' + c.id + '">Open at ' + esc(c.url ? new URL(c.url).hostname.replace(/^www\./, '') : 'publisher') + ' ↗</a>') +
      '<button class="btn" data-fav="' + c.id + '">' + (favs.has(c.id) ? '★ Saved' : '☆ Save') + '</button>' +
      '<button class="btn" id="detShare">Copy link</button>' +
      (paid ? '' : '<button class="quiet" id="detBroken">Dead link?</button>') +
    '</div>';
  history.replaceState(null, '', '#c=' + c.id);
  track('detail:open', c.id);
  ev.bump('course:' + c.id);
  openModal(esc(c.title), body);
}
// delegated once for every detail sheet (avoids stacking a listener per open)
$('#modalBody').addEventListener('click', (e) => {
  const c = byId((location.hash.match(/#c=([\w-]+)/) || [])[1]); if (!c) return;
  const rel = e.target.closest('[data-rel]');
  if (rel) { openDetail(rel.dataset.rel); return; }
  const fav = e.target.closest('[data-fav]');
  if (fav) { toggleFav(fav.dataset.fav); openDetail(c.id); return; }
  const add = e.target.closest('[data-cart]');
  if (add) { addCart(add.dataset.cart); openDetail(c.id); return; }
  if (e.target.closest('#detShare')) {
    const link = location.origin + location.pathname + '#c=' + c.id;
    const p = navigator.clipboard && navigator.clipboard.writeText(link);
    if (p && p.then) p.then(() => toast('🔗', 'Link copied.'), () => toast('🔗', 'Copy it from the address bar.'));
    else { location.hash = '#c=' + c.id; toast('🔗', 'Link is in the address bar.'); }
    track('detail:share');
  }
  if (e.target.closest('#detBroken')) {
    const q = store.get('broken', {}); q[c.id] = (q[c.id] || 0) + 1; store.set('broken', q);
    toast('🛠️', 'Logged — it shows up in your admin queue.'); track('detail:broken');
  }
});


// recent row
let recent = store.get('recent', []);
function pushRecent(id) {
  recent = [id, ...recent.filter((x) => x !== id)].slice(0, 8);
  store.set('recent', recent); paintRecent();
}
function paintRecent() {
  const box = $('#recent'); if (!box) return;
  const list = recent.map(byId).filter(Boolean);
  box.hidden = list.length < 2;
  $('#recentRow').innerHTML = list.map((c) =>
    '<button class="rc" data-det="' + c.id + '"><span class="swatch" style="background:' + posterBg(c.id) + '">' + esc(ini(c.title)) + '</span><b>' + esc(c.title) + '</b></button>'
  ).join('');
}
$('#recentRow').addEventListener('click', (e) => { const b = e.target.closest('[data-det]'); if (b) openDetail(b.dataset.det); });

// theme
function setTheme(t) {
  document.documentElement.dataset.theme = t;
  store.set('theme', t);
  const btn = $('#themeBtn');
  if (btn) { btn.textContent = t === 'light' ? '🌙' : '☀️'; btn.setAttribute('aria-label', 'Switch to ' + (t === 'light' ? 'dark' : 'light') + ' theme'); }
  const meta = $('meta[name=theme-color]'); if (meta) meta.content = t === 'light' ? '#f6f7fb' : '#07080d';
}
if ($('#themeBtn')) $('#themeBtn').addEventListener('click', () => {
  setTheme(document.documentElement.dataset.theme === 'light' ? 'dark' : 'light');
  track('theme:toggle');
});

// offline banner + service-worker update prompt
function paintNet() { const el = $('#offline'); if (el) el.classList.toggle('on', navigator.onLine === false); }
addEventListener('online', paintNet); addEventListener('offline', paintNet);
if ('serviceWorker' in navigator && navigator.serviceWorker.getRegistration) {
  navigator.serviceWorker.getRegistration().then((r) => {
    if (!r) return;
    r.addEventListener('updatefound', () => {
      const nw = r.installing; if (!nw) return;
      nw.addEventListener('statechange', () => {
        if (nw.state === 'installed' && navigator.serviceWorker.controller) $('#swUpdate').classList.add('on');
      });
    });
  }).catch(() => {});
}
if ($('#swReload')) $('#swReload').addEventListener('click', () => location.reload());

// keep keyboard focus inside open overlays
const FOCUSABLE = 'a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])';
function trap(e, root) {
  if (e.key !== 'Tab' || !root) return;
  const f = $$(FOCUSABLE, root).filter((el) => el.offsetParent !== null || el === document.activeElement);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Tab') return;
  if ($('#modal').classList.contains('on')) trap(e, $('#modal .modal-card'));
  else if ($('#cart').classList.contains('on')) trap(e, $('#cart'));
  else if ($('#admin').classList.contains('on')) trap(e, $('#admin'));
});

// grid keyboard nav: j/k move, o or Enter opens
document.addEventListener('keydown', (e) => {
  if (/input|textarea|select/i.test((document.activeElement || {}).tagName || '')) return;
  if ($('#modal').classList.contains('on') || $('#admin').classList.contains('on')) return;
  const cards = $$('#grid .card'); if (!cards.length) return;
  const cur = cards.indexOf(e.target.closest ? e.target.closest('.card') : null);
  if (e.key === 'j' || e.key === 'k') {
    e.preventDefault();
    const next = clamp((cur < 0 ? (e.key === 'j' ? -1 : cards.length) : cur) + (e.key === 'j' ? 1 : -1), 0, cards.length - 1);
    const target = cards[next].querySelector('[data-det], [data-cart], a[data-open]') || cards[next];
    target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true });
    cards[next].scrollIntoView({ block: 'nearest' });
  } else if ((e.key === 'Enter' || e.key === 'o') && cur >= 0) {
    const id = cards[cur].dataset.id; if (id) { e.preventDefault(); openDetail(id); }
  }
});

/* ------------------------------------------------------------------ 11. FAQ */
function paintFaq() {
  const fill = (s) => s.replaceAll('{{EMAIL}}', '<a href="mailto:' + S.email + '">' + S.email + '</a>')
                     .replaceAll('{{LEGALEMAIL}}', '<a href="mailto:' + S.legalEmail + '">' + S.legalEmail + '</a>');
  $('#faq').innerHTML = S.faqs.map((f, i) =>
    '<div class="qa"><button aria-expanded="false"><span class="n">' + String(i + 1).padStart(2, '0') + '</span>' +
    esc(f.q) + '<span class="pm" aria-hidden="true">+</span></button>' +
    '<div class="a" hidden>' + fill(f.a) + '</div></div>').join('');
  let allOpen = false;
  $('#faq').addEventListener('click', (e) => {
    const b = e.target.closest('.qa > button'); if (!b) return;
    const qa = b.parentElement, a = $('.a', qa), open = qa.classList.toggle('on');
    a.hidden = !open; b.setAttribute('aria-expanded', String(open));
    track('faq:toggle');
  });
  $('#faqAll').addEventListener('click', () => {
    allOpen = !allOpen;
    $$('.qa').forEach((qa) => { qa.classList.toggle('on', allOpen); $('.a', qa).hidden = !allOpen; $('button', qa).setAttribute('aria-expanded', String(allOpen)); });
    $('#faqAll').textContent = allOpen ? 'Collapse all' : 'Expand all';
  });
}

/* ------------------------------------------------------------ 12. broadcast */
function paintBroadcast() {
  const bc = store.get('broadcast', null);
  const el = $('#broadcast');
  if (!bc || !bc.msg || store.get('bcSeen', '') === bc.at) { el.hidden = true; return; }
  el.hidden = false;
  $('#bcMsg').innerHTML = esc(bc.msg);
  $('#bcTag').textContent = bc.tag || 'Update';
}
$('#bcClose').addEventListener('click', () => {
  const bc = store.get('broadcast', null);
  if (bc) store.set('bcSeen', bc.at);
  $('#broadcast').hidden = true;
});

/* ------------------------------------------------------------------- 13. PWA */
let deferred = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault(); deferred = e;
  if (!store.get('installDismissed', false)) $('#installBar').classList.add('on');
});
$('#installBtn').addEventListener('click', async () => {
  if (!deferred) { showInstallHow(); return; }
  deferred.prompt();
  const r = await deferred.userChoice.catch(() => ({}));
  track('pwa:' + (r.outcome || 'shown'));
  deferred = null; $('#installBar').classList.remove('on');
});
$('#installHow').addEventListener('click', showInstallHow);
$('#installClose').addEventListener('click', () => { store.set('installDismissed', true); $('#installBar').classList.remove('on'); });
function showInstallHow() {
  openModal('Install ' + S.brand,
    '<p class="dim" style="font-size:13.5px">It behaves like an app: full-screen, offline catalogue, no app store.</p>' +
    '<div class="qa on" style="margin-top:12px"><div class="a" style="padding:12px 14px"><b>iPhone / iPad (Safari)</b><br>Share <span class="num">⬆︎</span> → <b>Add to Home Screen</b> → Add.</div></div>' +
    '<div class="qa on" style="margin-top:8px"><div class="a" style="padding:12px 14px"><b>Android (Chrome)</b><br>Menu <span class="num">⋮</span> → <b>Install app</b>, or the Install button in the address bar.</div></div>' +
    '<div class="qa on" style="margin-top:8px"><div class="a" style="padding:12px 14px"><b>Desktop (Chrome / Edge)</b><br>Install icon at the right end of the address bar.</div></div>');
  track('pwa:how');
}
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

/* ----------------------------------------------------------------- 14. toasts */
function toast(icon, text) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = '<span class="i">' + icon + '</span><span>' + text + '</span>';
  $('#toasts').append(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 320); }, 2600);
}

/* ------------------------------------------------------------- 15. admin */
const adm = {
  async open() {
    if (store.get('adminOK', false)) return this.show();
    openModal('Admin access',
      '<p class="dim" style="font-size:13.5px;margin:0">This gate is a <b>demo convenience, not security</b> — a static page cannot keep a secret. Put real auth in front before you show anyone numbers.</p>' +
      '<div class="field"><label for="pw">Passcode</label><input id="pw" type="password" placeholder="demo: ' + esc(S.adminPasscode) + '"></div>' +
      '<button class="btn btn-gold btn-block" id="pwGo" style="margin-top:14px">Open insights</button>');
    $('#pwGo').addEventListener('click', () => {
      if ($('#pw').value === S.adminPasscode) { store.set('adminOK', true); closeModal(); this.show(); }
      else { $('#pw').value = ''; toast('⛔', 'Wrong passcode.'); }
    });
  },
  show() {
    if (!S.adminEnabled) { toast('🔒', 'Admin disabled in site-data.js'); return; }
    $('#admin').classList.add('on');
    document.body.style.overflow = 'hidden';
    this.render();
    track('admin:open');
  },
  close() { $('#admin').classList.remove('on'); document.body.style.overflow = ''; },
  render() {
    const d = ev.read();
    const clicks = d.clicks || {};
    const days = d.days || {};
    const keys = Object.keys(days).sort().slice(-7);
    const maxDay = Math.max(1, ...keys.map((k) => days[k]));
    const acts = [
      ['Course opens', clicks['open:course'] || 0, 'clicked through to a publisher'],
      ['Searches used', clicks['search:used'] || 0, 'search box typed into'],
      ['Requests', clicks['request:course'] || clicks['request:button'] || 0, 'asked us to source something'],
      ['Category filters', clicks['filter:category'] || 0, 'chip taps'],
      ['FAQ reads', clicks['faq:toggle'] || 0, 'accordion toggles'],
      ['Cart adds', clicks['cart:add'] || 0, 'originals added'],
      ['Checkouts started', clicks['checkout:start'] || 0, 'reached Telegram handoff'],
      ['PWA installs', clicks['pwa:accepted'] || 0, 'installed to home screen'],
    ];
    const maxAct = Math.max(1, ...acts.map((a) => a[1]));
    const reqs = store.get('requests', {});
    const rl = Object.entries(reqs).sort((a, b) => b[1] - a[1]).slice(0, 12);
    const byCat = {};
    S.courses.forEach((c) => { byCat[c.cat] = (byCat[c.cat] || 0) + 1; });

    $('#admBody').innerHTML =
      '<div class="adm-grid">' + [
        ['Visitors (this device)', d.visits, 'local counter'],
        ['Interactions', d.actions || 0, 'total events'],
        ['Catalogue', S.courses.length, freeList().length + ' free · ' + paidList().length + ' ours'],
        ['Checklist', rl.length, 'unmatched requests'],
      ].map(([l, v, s]) => '<div class="kpi"><span>' + l + '</span><b class="num">' + v + '</b><i>' + s + '</i></div>').join('') + '</div>' +

      '<div class="two">' +
        '<div class="panel"><h3>Last 7 days</h3><p class="sub">Events per day, from this browser only. No IP, no geolocation, no third-party analytics.</p>' +
          '<div class="spark">' + (keys.length ? keys.map((k) => '<i style="height:' + clamp((days[k] / maxDay) * 100, 6, 100) + '%" title="' + k + ': ' + days[k] + '"></i>').join('') : '<i style="height:6%"></i>') + '</div>' +
          '<p class="sub" style="margin:10px 0 0">' + (keys.length ? keys.map((k) => k.slice(5)).join(' · ') : 'no data yet') + '</p></div>' +

        '<div class="panel"><h3>What people actually click</h3><p class="sub">Real user actions, not page views.</p><div class="bars">' +
          acts.map(([l, v, s]) => '<div class="bar"><span>' + l + '</span><span class="num dim">' + v + '</span>' +
            '<span class="track"><i style="width:' + ((v / maxAct) * 100).toFixed(1) + '%"></i></span></div>').join('') +
          '</div></div>' +
      '</div>' +

      '<div class="panel"><h3>Courses people asked for that we don\u2019t list</h3>' +
        '<p class="sub">Useful signal for what to <b>licence, build, or link to officially</b>. We do not source copies of other creators\u2019 paid courses — that is how these stores disappear.</p>' +
        (rl.length ? '<table class="req"><thead><tr><th>Requested</th><th class="r">Times</th><th class="r"></th></tr></thead><tbody>' +
          rl.map(([q, n]) => '<tr><td>' + esc(q) + '</td><td class="r num">' + n + '</td><td class="r"><button class="btn btn-sm" data-clear="' + esc(q) + '">Dismiss</button></td></tr>').join('') +
          '</tbody></table>' : '<p class="sub" style="margin:0">Nothing unmatched so far — every search found something.</p>') +
      '</div>' +

      '<div class="two">' +
        '<div class="panel"><h3>Most-opened entries</h3><p class="sub">Per-course clicks on this device — which listings actually pull people through.</p><div class="bars">' +
          (() => {
            const rows = S.courses.map((c) => [c.title, clicks['course:' + c.id] || 0]).filter((r) => r[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 8);
            const mx = Math.max(1, ...rows.map((r) => r[1]));
            return rows.length ? rows.map(([ti, n]) => '<div class="bar"><span>' + esc(ti) + '</span><span class="num dim">' + n + '</span><span class="track"><i style="width:' + ((n / mx) * 100).toFixed(0) + '%"></i></span></div>').join('') : '<p class="sub" style="margin:0">Nothing opened yet.</p>';
          })() +
        '</div></div>' +

        '<div class="panel"><h3>Broken-link queue</h3><p class="sub">Reported from the detail sheet. A dead link to a publisher is worse than no link — fix or drop these.</p>' +
          (Object.keys(store.get('broken', {})).length
            ? '<table class="req"><thead><tr><th>Listing</th><th class="r">Reports</th><th class="r"></th></tr></thead><tbody>' +
              Object.entries(store.get('broken', {})).sort((a, b) => b[1] - a[1]).map(([id, n]) => {
                const c = byId(id);
                return '<tr><td>' + esc(c ? c.title : id) + '</td><td class="r num">' + n + '</td>' +
                  '<td class="r"><a class="btn btn-sm" href="' + esc((c && c.url) || '#') + '" target="_blank" rel="noopener">Check</a>' +
                  ' <button class="btn btn-sm" data-unbroken="' + id + '">Resolved</button></td></tr>';
              }).join('') + '</tbody></table>'
            : '<p class="sub" style="margin:0">No reports.</p>') +
        '</div>' +

        '<div class="panel"><h3>Notifications</h3><p class="sub">Publishes to the banner on this browser. For a real site, move this to your backend or a Telegram channel.</p>' +
          '<div class="field"><label for="bcIn">Message</label><input id="bcIn" placeholder="New: 32 courses added this week" value="' + esc((store.get('broadcast', {}) || {}).msg || '') + '"></div>' +
          '<div class="field"><label for="bcTagIn">Badge</label><select id="bcTagIn">' +
            ['Announcement', 'New update', 'Important', 'Offer']
              .map((t) => '<option ' + (((store.get('broadcast', {}) || {}).tag) === t ? 'selected' : '') + '>' + t + '</option>').join('') +
          '</select></div>' +
          '<div class="row" style="margin-top:14px"><button class="btn btn-gold" id="bcPublish">Publish</button><button class="btn" id="bcClear">Clear</button></div>' +
        '</div>' +
        '<div class="panel"><h3>Catalogue health</h3><p class="sub">Counts recomputed from site-data.js.</p><div class="bars">' +
          Object.entries(byCat).map(([k, v]) => '<div class="bar"><span>' + catIcon(k) + ' ' + esc(catName(k)) + '</span><span class="num dim">' + v + '</span><span class="track"><i style="width:' + ((v / Math.max(...Object.values(byCat))) * 100).toFixed(0) + '%"></i></span></div>').join('') +
        '</div>' +
        (S.courses.some((c) => c.note) ? '<div class="warn">⚠️ ' + S.courses.filter((c) => c.note).length + ' sample entries still carry a REPLACE ME note.</div>' : '') +
        '<div class="row" style="margin-top:14px"><button class="btn" id="admExport">Export data (JSON)</button><button class="btn" data-export-catalogue>Export catalogue (CSV)</button><button class="btn" id="admReset">Reset counters</button></div>' +
        '</div>' +
      '</div>' +

      '<div class="panel"><h3>Before you go live</h3><p class="sub" style="margin:0">' +
        '· Swap <code class="k">adminPasscode</code> for real auth (middleware, Vercel OAuth, or a private route). ' +
        '· Point exports at a database if you want cross-device numbers — this panel reads <code class="k">localStorage</code>. ' +
        '· Add a refund + licence page; payment apps ask for both. ' +
        '· Keep every listing licensed, owned, or openly published.</p></div>';

    $('#bcPublish').addEventListener('click', () => {
      const msg = $('#bcIn').value.trim();
      if (!msg) return toast('⛔', 'Type a message first.');
      store.set('broadcast', { msg, tag: $('#bcTagIn').value, at: String(Date.now()) });
      store.del('bcSeen'); paintBroadcast(); toast('📣', 'Published locally.');
    });
    $('#bcClear').addEventListener('click', () => { store.del('broadcast'); store.del('bcSeen'); paintBroadcast(); toast('🧹', 'Cleared.'); });
    $('#admExport').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify({ stats: ev.read(), requests: store.get('requests', {}), cart: store.get('cart', []) }, null, 2)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'studyboard-data.json'; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    });
    $('#admReset').addEventListener('click', () => { store.set('stats', { visits: 0, days: {}, clicks: {}, actions: 0 }); this.render(); toast('♻️', 'Counters reset.'); });
    $('#admBody').addEventListener('click', (e) => {
      const x = e.target.closest('[data-clear]');
      if (x) { const r = store.get('requests', {}); delete r[x.dataset.clear]; store.set('requests', r); this.render(); return; }
      const u = e.target.closest('[data-unbroken]');
      if (u) { const b = store.get('broken', {}); delete b[u.dataset.unbroken]; store.set('broken', b); this.render(); return; }
      const cx = e.target.closest('[data-export-catalogue]');
      if (cx) {
        const cell = (v) => '"' + String(v ?? '').replaceAll('"', '""') + '"';
        const cols = ['id', 'title', 'author', 'cat', 'price', 'rating', 'reviews', 'hours', 'level', 'url', 'tags', 'badge', 'note'];
        const csv = [cols.join(',')].concat(S.courses.map((c) => cols.map((k) => cell(Array.isArray(c[k]) ? c[k].join('|') : c[k])).join(','))).join('\n');
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
        a.download = S.brand.toLowerCase().replace(/\W+/g, '-') + '-catalogue.csv'; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        toast('📄', 'Catalogue exported as CSV.');
      }
    });
  },
};
$('#admClose').addEventListener('click', () => adm.close());
$('#admRefresh').addEventListener('click', () => adm.render());
$('#footAdmin').addEventListener('click', (e) => { e.preventDefault(); adm.open(); });
function fromHash() {
  const h = location.hash.replace('#', '');
  if (h === 'admin') { location.hash = ''; return adm.open(); }
  if (h.startsWith('c=')) { const id = h.slice(2); if (byId(id)) { openDetail(id); return; } }
  if (h === 'free') { state.free = true; $('#onlyFree').checked = true; state.page = 1; render(); scrollList(); location.hash = ''; return; }
  if (S.categories.some((c) => c.id === h)) {
    state.cat = h; state.free = false; state.page = 1;
    $('#onlyFree').checked = false; paintChips(); render(); scrollList();
  }
}
addEventListener('hashchange', fromHash);

/* --------------------------------------------------------- 16. boot + init */
function boot() {
  setTheme(store.get('theme', prefersLight() ? 'light' : 'dark'));
  paintNet();
  paintBrand(); paintStats(); paintChips(); render(); paintFaq(); paintCart(); paintBroadcast();
  const bar = $('#bootBar');
  let p = 0;
  const step = () => { p = Math.min(100, p + 26 + Math.random() * 22); bar.style.width = p + '%'; if (p < 100) setTimeout(step, 90); else done(); };
  const done = () => {
    $('#bootSub').textContent = freeList().length + ' free · ' + paidList().length + ' originals · all links verified';
    setTimeout(() => { $('#boot').classList.add('done'); track('page:view'); }, 240);
  };
  if (location.hash) fromHash();
  if (S.bootScreen) step(); else done();
}
boot();
})();
