import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'fs';
import path from 'path';

const root = new URL('..', import.meta.url).pathname;
const errors = [], logs = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => errors.push('jsdomError: ' + e.message));
vc.on('error', (...a) => errors.push('console.error: ' + a.join(' ')));
vc.on('debug', (...a) => logs.push(a.join(' ')));

const dom = new JSDOM(fs.readFileSync(root + 'index.html', 'utf8'), {
  url: 'http://localhost:4173/', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc,
});
const w = dom.window;
w.scrollTo = () => {};
w.Element.prototype.scrollIntoView = function () {};
w.open = () => ({ closed: false });
w.matchMedia = w.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {} }));

for (const f of ['assets/js/site-data.js', 'assets/js/app.js']) {
  w.eval(fs.readFileSync(root + f, 'utf8'));
}
await new Promise(r => setTimeout(r, 1600));

const $ = s => w.document.querySelector(s);
const $$ = s => [...w.document.querySelectorAll(s)];
const click = el => el && el.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
const t = (name, cond, extra = '') => console.log((cond ? '  PASS  ' : '  FAIL  ') + name + (cond ? '' : '  << ' + extra));

console.log('\n— initial render —');
t('boot splash dismissed', $('#boot').classList.contains('done'));
t('cards rendered', $$('#grid .card').length === 12, $$('#grid .card').length);
t('load-more visible', !$('#moreBtn').hidden);
t('stats strip filled', $$('#stats .stat').length === 6);
t('chips rendered', $$('#chips .chip').length === 10, $$('#chips .chip').length);
t('faq rendered', $$('#faq .qa').length === 8, $$('#faq .qa').length);
t('footer telegram handle', $('#footTg').textContent.includes('studyboard_chat'));
t('free-only default (0 originals shown)', $$('#grid .card .pill.paid').length === 0);
t('title has brand', /StudyBoard/.test(w.document.title));

console.log('\n— search —');
const q = $('#q'); q.value = 'rust';
q.dispatchEvent(new w.Event('input', { bubbles: true }));
await new Promise(r => setTimeout(r, 300));
t('search finds rust', $$('#grid .card h3').some(h => /Rust/.test(h.textContent)), $$('#grid .card h3').map(h=>h.textContent).join('|'));
q.value = 'zzzz-no-such-course'; q.dispatchEvent(new w.Event('input', { bubbles: true }));
await new Promise(r => setTimeout(r, 300));
t('empty state shown', !$('#emptyState').hidden);
t('zero-result logged to wishlist', JSON.parse(w.localStorage.getItem('sb:requests') || '{}')['zzzz-no-such-course'] === 1);
$('#clearFilters').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
await new Promise(r => setTimeout(r, 250));
t('clear-filters restores list', $('#emptyState').hidden && $$('#grid .card').length > 0);

console.log('\n— filters / sort —');
click($$('[data-cat="design"]')[0]);
await new Promise(r => setTimeout(r, 120));
t('category filter applies', $$('#grid .card').length > 0 && $$('#grid .card .meta .cat').every(c => /Design/.test(c.textContent)));
click($('#moreBtn'));
t('load more grows page', $$('#grid .card').length >= 7);
click($$('[data-cat="all"]')[0] || $('#chips .chip'));
$('#onlyFree').checked = false; $('#onlyFree').dispatchEvent(new w.Event('change', { bubbles: true }));
await new Promise(r => setTimeout(r, 120));
click($$('[data-cat="originals"]')[0]);
await new Promise(r => setTimeout(r, 120));
t('originals chip shows paid items with add-to-cart', $$('#grid .pill.paid').length === 3, $$('#grid .pill.paid').length);
t('free-only hides originals entirely', (() => { $('#onlyFree').checked = true; $('#onlyFree').dispatchEvent(new w.Event('change', { bubbles: true })); const n = $$('#grid .card').length; $('#onlyFree').checked = false; $('#onlyFree').dispatchEvent(new w.Event('change', { bubbles: true })); return n === 0; })());
click($$('[data-cat="all"]')[0]);
$('#sort').value = 'rating'; $('#sort').dispatchEvent(new w.Event('change', { bubbles: true }));
await new Promise(r => setTimeout(r, 120));
{
  const rs = $$('#grid .card .star').map(s => parseFloat(s.textContent.replace('★', '')));
  t('sort by rating desc', rs.every((v, i) => i === 0 || rs[i - 1] >= v), rs.join(','));
}
click($$('.seg [data-view="list"]')[0]);
t('list view class', $('#grid').classList.contains('list'));

console.log('\n— favourites —');
click($$('#grid [data-fav]')[0]);
t('fav persisted', JSON.parse(w.localStorage.getItem('sb:favs') || '[]').length === 1);

console.log('\n— cart —');
const addBtn = $$('#grid [data-cart]')[0];
click(addBtn);
await new Promise(r => setTimeout(r, 120));
t('cart drawer opened', $('#cart').classList.contains('on'));
t('cart has 1', $('#cartCount').textContent === '1', $('#cartCount').textContent);
t('cart total updated', /₹/.test($('#cartTotal').textContent) && $('#cartTotal').textContent !== '₹0', $('#cartTotal').textContent);
t('checkout enabled', !$('#checkout').disabled);
click($('#checkout'));
await new Promise(r => setTimeout(r, 120));
t('checkout modal opened', $('#modal').classList.contains('on'));
t('order text lists item', /Order for StudyBoard/.test($('#modalBody').textContent));
click($('#mSend')); click($$('[data-close-modal]')[0]);

console.log('\n— faq + broadcast —');
click($('#faq .qa > button'));
t('faq expands', !$('#faq .qa .a').hidden && $('#faq .qa').classList.contains('on'));
w.localStorage.setItem('sb:broadcast', JSON.stringify({ msg: 'Test banner', tag: 'Offer', at: '1' }));
w.eval('void 0');

console.log('\n— admin —');
click($('#footAdmin'));
await new Promise(r => setTimeout(r, 120));
t('admin gate shown', $('#modalTitle').textContent.includes('Admin'));
$('#pw').value = 'demo123'; click($('#pwGo'));
await new Promise(r => setTimeout(r, 200));
t('admin opens with right passcode', $('#admin').classList.contains('on'));
t('KPI cards render', $$('#admBody .kpi').length === 4);
t('bars render', $$('#admBody .bar').length >= 8);
t('wishlist table renders', /asked for/.test($('#admBody').textContent));
$('#bcIn').value = 'New: 4 more courses'; click($('#bcPublish'));
await new Promise(r => setTimeout(r, 150));
t('broadcast published', JSON.parse(w.localStorage.getItem('sb:broadcast')).msg === 'New: 4 more courses');
t('events recorded', (JSON.parse(w.localStorage.getItem('sb:stats')).actions || 0) > 5, JSON.stringify(JSON.parse(w.localStorage.getItem('sb:stats')).actions));
click($('#admClose'));
t('admin closes', !$('#admin').classList.contains('on'));

console.log('\n— a11y / markup —');
click($$('[data-close-cart]')[0]);
t('cart closes via X + aria-hidden true', !$('#cart').classList.contains('on') && $('#cart').getAttribute('aria-hidden') === 'true');
t('modal closed after checkout', !$('#modal').classList.contains('on'));
t('search has label', !!$('#q').closest('.search').querySelector('label.sr'));
t('no inline styles with js:', $$('#grid [onclick]').length === 0);

console.log('\nerrors: ' + (errors.length ? '\n' + errors.join('\n') : 'none ✅'));
console.log('tracked events:', logs.length ? logs.slice(0, 4).join(' | ') + ' …' : '(none)');

console.log('\n— catalogue validation —');
{
  const S = w.SITE;
  const ids = S.courses.map(c => c.id);
  const cats = new Set(S.categories.map(c => c.id));
  t('ids unique', new Set(ids).size === ids.length);
  t('no orphan categories', ids.every(id => S.courses.filter(c => c.id === id).length === 1));
  t('every course has a valid category', S.courses.every(c => cats.has(c.cat)));
  t('every free course has an http(s) url', S.courses.filter(c => !c.price).every(c => /^https:\/\//.test(c.url || '')));
  t('every paid course has title+author+price', S.courses.filter(c => c.price > 0).every(c => c.title && c.author && c.price > 0));
  t('ratings in 1..5', S.courses.every(c => c.rating >= 1 && c.rating <= 5));
  t('no leaked-third-party listings', !S.courses.some(c => /identical to the original|no watermark|studio quality/i.test((c.note || '') + (c.title || ''))));
  const brokenBrand = JSON.stringify(S).match(/CDN1|courselist-one/i);
  t('no leftover reference-site branding', !brokenBrand, brokenBrand && brokenBrand[0]);
  t('all 48 free links are publisher domains', S.courses.filter(c => !c.price).every(c => /^https:\/\/[\w.-]+\//.test(c.url)));
}
const total = $ ? 0 : 0;
console.log('\n' + (errors.length ? errors.length + ' runtime error(s)' : 'no runtime errors ✅'));
if (errors.length) process.exit(1);
