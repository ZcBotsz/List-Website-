# StudyBoard — open learning library

A fast, dark, "premium-feeling" course catalogue: searchable, filterable, installable as a PWA, with a cart, a
Telegram handoff for paid items, and a local insights panel.

Vanilla JS + CSS. **No build step, no framework, no dependencies.** Whole site is ~110 KB.

```
index.html                 one page: header, hero, chips, grid, FAQ, footer
assets/css/styles.css      design system (custom props, cards, drawers, admin)
assets/js/site-data.js     ← EDIT THIS: brand, contacts, categories, courses, FAQ
assets/js/app.js           behaviour: search, filters, cart, detail sheets, admin, PWA
manifest.webmanifest       PWA manifest
sw.js                      service worker (network-first page, cache-first assets)
icons/                     SVG + generated PNGs (192 / 512 / maskable)
og/card.png                1200×630 social share card
vercel.json                cache headers for hosting
c/*.html                   52 generated listing pages (commit these, or build in CI)
sitemap.xml · robots.txt · catalogue.json    generated
tools/build.mjs            regenerates all of the above from site-data.js
tools/smoke.mjs            70-assertion DOM smoke test (jsdom)
```

---

## Run it locally

Any static server works:

```bash
python3 -m http.server 4173 --bind 0.0.0.0
# → http://localhost:4173
```

After editing `site-data.js`, regenerate the listing pages, sitemap and feed:

```bash
node tools/build.mjs          # → c/*.html, sitemap.xml, robots.txt, catalogue.json
SITE_URL=https://your.domain node tools/build.mjs    # for real canonical URLs
```

Opening `index.html` directly from disk also works, except the service worker / install prompt, which need http.

## Deploy

**Vercel** — `npm i -g vercel`, then `vercel --prod`. Framework preset: *Other*. Done.
**Netlify** — drag the folder onto app.netlify.com/drop.
**GitHub Pages** — push, then Settings → Pages → branch `main` / root. If it serves from a subpath
(`/username/repo/`), change these three to relative paths first:

- `manifest.webmanifest`: `"start_url": "./"`, `"scope": "./"`
- `index.html`: `href="./assets/…"`, `href="./manifest.webmanifest"`
- `sw.js`: `navigator.serviceWorker.register('./sw.js')` and the `ASSETS` list

---

## Brand / contact checklist

Everything brand-shaped lives at the top of `assets/js/site-data.js`. Grep for these keys — nothing else
needs touching:

| Key | Where it shows up |
|---|---|
| `brand`, `brandShort` | title, header, boot splash, admin, footer, order text |
| `tagline`, `subline` | header subtitle, hero paragraph |
| `telegram` | Request button, checkout handoff, footer |
| `telegramChannel` | announcement link (wire into the broadcast banner if you want it live) |
| `whatsapp`, `email`, `legalEmail` | footer, refund + takedown copy in FAQ |
| `checkout` | what the Checkout button does — see below |
| `currency` | price pills, cart, totals |
| `adminPasscode` | the demo gate (⚠ not security, see below) |
| `categories`, `courses`, `faqs` | the catalogue itself |

Poster artwork is generated from each course's initials + a gradient seeded by its `id`, so there are no image
files to upload and nothing to hotlink. Give every course a distinct `id` and the tiles stay distinct.

## Adding a course

```js
{
  id: "cs50x",                       // unique; also seeds the poster gradient
  title: "CS50x: Introduction to Computer Science",
  author: "Harvard University",
  cat: "tech",                       // must match a categories[].id
  price: 0,                          // 0 → FREE pill + "Open course ↗" link
  rating: 4.9, reviews: 41200,
  hours: 100, level: "Beginner",
  url: "https://cs50.harvard.edu/x/",// required when price is 0
  tags: ["C", "Algorithms"],
  badge: "TOP",                      // "NEW" | "TOP" | "EDITOR" | ""
  note: "",                          // optional warning line on the card
}
```

Set `price` above 0 and the card flips to **Add to cart** instead of an outbound link — that's how your own
products behave. The three `originals` entries carry a `REPLACE ME` note so you can't forget to swap them.

## Selling: the three supported modes

Pick one in `checkout.mode`:

1. **`telegram`** (default) — Checkout opens your Telegram chat and copies a formatted order
   (items + total) to the clipboard, so you verify payment by hand. Zero backend.
2. **`link`** — Checkout redirects to `checkout.payLink` with `?items=<ids>&amount=<total>` appended, so a
   Razorpay/Stripe/Instamojo/Gumroad page can pre-fill the order. Set `mode: "link"` and `payLink: "…"`.
3. **`upi`** — fill `upiVpa` + `upiName`; they're shown in the checkout sheet next to the copy-order button.

To make this an **affiliate** catalogue instead, set `price: 0` on the listing, point `url` at the partner link,
and add `rel="nofollow sponsored"` (already on the secondary `Source` link) plus an affiliate disclosure line
in `faqs`. To let **other creators self-list**, add a `partner@…` mailto in the footer — you'd be linking out to
their own checkout, which is the version of this that keeps you out of copyright disputes.

> This repo deliberately ships with openly-licensed / publisher-hosted courses and your own originals. It has no
> machinery for listing or delivering copies of third parties' paid courses, and adding that is what gets these
> stores sued and their payment rails frozen. If you want volume without licensing pain, the affiliate mode above
> is the usual answer.

## Admin insights (`#admin`, or the footer link)

KPIs, a 7-day sparkline, click breakdowns, the "asked for but not listed" wishlist queue, a notification
banner composer, catalogue health, and JSON export.

- ⚠ **The passcode is not authentication.** A static page can't hold a secret — anyone who can load the site can
  read the script. It exists so you don't trip over the panel in a demo. Before you show numbers to anyone else,
  either put real auth in front (`vercel.json` + middleware, Netlify password protection, or Cloudflare Access)
  or move the panel behind a login on your backend.
- ⚠ **Counters are per-browser.** Events live in `localStorage` under the `sb:` prefix, so the dashboard shows
  *your* device only. To get real cross-visitor numbers you need to POST events somewhere — swap the body of
  `track()` in `app.js` for a `fetch('/api/event')` call and everything else keeps working.
- **No IP geolocation, no fingerprinting, no third-party cookies, no ad pixels.** That's what the original
  version of this kind of site does (it prints a visitor's city), and it's a privacy-policy problem on day one.

## PWA

Manifest + service worker are wired up, so Chrome/Edge show an install button and Safari gets the
"How?" sheet with the right instructions. Offline, the cached catalogue and your last render still load.
Bump `CACHE` in `sw.js` (`sb-v1` → `sb-v2`) whenever you change CSS/JS.

## What the app does beyond the grid

- **Detail sheet on every listing** (`#c=<id>`, shareable, back-button friendly): facts row, what the entry
  covers, related courses scored on category + shared tags, Save, and a **Dead link?** report that feeds the
  admin queue.
- **Continue where you left off** — last 8 views, localStorage, appears once you have looked at two things.
- **Light/dark theme**, remembered, following `prefers-color-scheme` on first visit; also swaps `theme-color`
  so the mobile chrome matches.
- **Keyboard**: `/` search · `j`/`k` move through cards · `o` or `Enter` opens · `Esc` closes the top-most layer.
  Focus is trapped inside open overlays, and there is a skip link as the first focusable element.
- **Offline**: the cached catalogue keeps working, with a small "Offline" flag; a reload prompt appears when a
  new service-worker version is installed.
- **Print stylesheet** — the catalogue prints as a clean list with URLs spelled out after each link.
- **Admin extras**: per-course open leaderboard, broken-link queue with *Check*/*Resolved*, CSV catalogue
  export, and JSON export of all local data.

## Tests

```bash
npm i --no-save jsdom && node tools/smoke.mjs
```

Renders `index.html` in jsdom, runs the real scripts, and asserts boot, search, empty-state capture, category
chips, sort, list/grid toggle, favourites, cart → checkout, detail sheets (including the deep link, related
navigation and dead-link reporting), the recent row, theme persistence, keyboard nav, focus/aria state and the
whole admin panel — 70 checks, all passing, zero runtime errors.

It also validates the catalogue: unique ids, valid categories, every free course carrying a URL, ratings in
range, and no leftover reference-site branding.

## Worth doing next

- Serve `catalogue.json` from a CMS (Sanity/Sheets/Airtable) so non-devs can edit listings without a deploy.
- Add a per-course detail page with syllabus + instructor bio — biggest SEO win, since the current page is one route.
- Per-listing OG images in `tools/build.mjs` (one card per course instead of the shared one).
- Real payments: Razorpay/Stripe Checkout orders, then a member area for delivery instead of a Telegram paste.
- A `/license` page — refund + licence terms are the two things payment gateways ask you to prove.
