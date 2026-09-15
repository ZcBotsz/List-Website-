/*
 * Static build: per-course pages + sitemap + JSON feed.
 * Run: node tools/build.mjs   (re-run after editing site-data.js)
 *
 * Each c/<id>.html is a real, crawlable page (no JS needed) that links back
 * into the app. This is what makes the catalogue indexable instead of one route.
 */
import fs from 'fs';
import path from 'path';
import vm from 'vm';

const root = path.resolve(new URL('..', import.meta.url).pathname);
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'assets/js/site-data.js'), 'utf8'), ctx);
const S = ctx.window.SITE;

const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
const catName = (id) => (S.categories.find((c) => c.id === id) || {}).name || id;
const money = (n) => (n > 0 ? S.currency + n.toLocaleString('en-IN') : 'Free');
const base = (process.env.SITE_URL || 'https://' + S.domain).replace(/\/$/, '');
const outDir = path.join(root, 'c');
fs.mkdirSync(outDir, { recursive: true });

const page = (c) => {
  const desc = `${c.author} — ${catName(c.cat)}, ${c.hours} h, ${c.level}. ${money(c.price)} on ${S.brand}.`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: c.title,
    description: desc,
    provider: { '@type': 'Organization', name: c.author, ...(c.url ? { sameAs: c.url } : {}) },
    educationalLevel: c.level,
    isAccessibleForFree: c.price === 0,
    ...(c.rating ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: c.rating, reviewCount: c.reviews } } : {}),
    ...(c.url ? { url: c.url } : {}),
  };
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(c.title)} — ${esc(c.author)} | ${esc(S.brand)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${base}/c/${c.id}.html">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(c.title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${base}/og/card.png">
<meta property="og:url" content="${base}/c/${c.id}.html">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#07080d">
<link rel="icon" href="/icons/icon.svg" type="image/svg+xml">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="stylesheet" href="/assets/css/styles.css">
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>
<body class="standalone">
<header class="top"><div class="wrap top-in">
  <a class="logo" href="/"><span class="logo-mark">${esc(S.brandShort)}</span><span><b>${esc(S.brand)}</b><span>${esc(S.tagline)}</span></span></a>
  <nav class="top-act"><a class="btn" href="/">← All courses</a>${c.price ? `<a class="btn btn-gold" href="/#c=${c.id}">Add to cart</a>` : `<a class="btn btn-gold" href="${esc(c.url)}" rel="nofollow noopener" target="_blank">Open at ${esc(host(c.url || ''))} ↗</a>`}</nav>
</div></header>
<main class="wrap" style="padding:34px 20px 60px;max-width:820px">
  <p class="eyebrow">${esc(catName(c.cat))} · ${esc(c.level || 'All levels')}</p>
  <h1 style="font-size:clamp(26px,4.6vw,38px);letter-spacing:-.02em;line-height:1.12;margin:14px 0 6px">${esc(c.title)}</h1>
  <p class="dim" style="margin:0">by ${esc(c.author)}</p>
  <div class="facts" style="margin-top:22px">
    ${[['Price', money(c.price)], ['Length', c.hours + ' h'], ['Rating', c.rating ? c.rating.toFixed(1) + ' / 5' : '—'], ['Reviews', (c.reviews || 0).toLocaleString('en-IN')], ['Format', c.price ? 'Cohort / download' : 'Self-paced'], ['Publisher', host(c.url || '') || S.brand]].map(([k, v]) => `<div class="fact"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('\n    ')}
  </div>
  <div class="det-sec"><h5>What this entry covers</h5><p>${esc(c.blurb || `Curated listing on ${S.brand}. ${c.tags && c.tags.length ? 'Topics include ' + c.tags.join(', ') + '. ' : ''}The full outline, enrolment steps and any fees live with ${esc(c.author)}.`)}</p></div>
  ${c.tags && c.tags.length ? `<div class="det-sec"><h5>Topics</h5><div class="tags">${c.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div></div>` : ''}
  ${c.note ? `<div class="warn">⚠️ ${esc(c.note)}</div>` : ''}
  ${!c.price && c.url ? `<div class="det-sec"><h5>Where it lives</h5><p>Not hosted here. This entry links to <a href="${esc(c.url)}" rel="nofollow noopener" target="_blank">${esc(host(c.url))}</a>, the publisher's own page — that is also the only place that can tell you what is current and whether a certificate is offered.</p></div>` : ''}
  <div class="det-acts">
    ${c.url ? `<a class="btn btn-gold" href="${esc(c.url)}" rel="nofollow noopener" target="_blank">Go to the course ↗</a>` : ''}
    <a class="btn" href="/#c=${c.id}">Open in ${esc(S.brand)}</a>
    <a class="btn" href="/#admin">Admin</a>
  </div>
  <p class="dim" style="font-size:12.5px;margin-top:26px">Listing curated by <a href="/">${esc(S.brand)}</a>. Content belongs to ${esc(c.author)}.</p>
</main>
</body>
</html>
`;
};

let n = 0;
for (const c of S.courses) { fs.writeFileSync(path.join(outDir, c.id + '.html'), page(c)); n++; }

fs.writeFileSync(path.join(root, 'sitemap.xml'),
`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${base}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>
${S.courses.map((c) => `  <url><loc>${base}/c/${c.id}.html</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>`).join('\n')}
</urlset>
`);

fs.writeFileSync(path.join(root, 'robots.txt'),
`User-agent: *
Allow: /
Sitemap: ${base}/sitemap.xml
`);

fs.writeFileSync(path.join(root, 'catalogue.json'), JSON.stringify({
  brand: S.brand, updated: new Date().toISOString(),
  categories: S.categories,
  courses: S.courses.map((c) => ({ ...c, page: '/c/' + c.id + '.html' })),
}, null, 2));

console.log(`built ${n} course pages → c/ · sitemap.xml · robots.txt · catalogue.json`);
