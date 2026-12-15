# ZC Hub — zerocourse.shop

A one-page site with a scroll-driven 3D journey. A glossy ZC orb, its ring and the Telegram paper plane travel through four full-screen scenes. In the third scene the page dissolves into a dark world, and in the fourth it dissolves back.

## Stack

- **Vite** for the build. It outputs a static `dist/` folder.
- **Three.js** for the WebGL 3D. Every object is built in code, so there are no model files to download.
- **GSAP** for the intro, the custom cursor and the magnetic buttons.
- **Lenis** for smooth scrolling.

## Run it

```bash
npm install
npm run dev       # local dev server
npm run build     # production build into dist/
npm run preview   # serve the built dist/ locally
```

## Deploy on Vercel

`vercel.json` already sets the build (`npm run build` → `dist`) and cache headers.

1. Sign in at vercel.com with GitHub, choose **Add New → Project**, and import this repository.
2. Leave the detected settings (preset **Vite**) and click **Deploy**. Test the `*.vercel.app` link.
3. Go to **Settings → Domains**, add `zerocourse.shop`, and accept `www.zerocourse.shop` as a redirect.
4. At your registrar (Namecheap: **Advanced DNS**; GoDaddy: **DNS**), remove the old `@` and `www` records, including any AAAA or forwarding records. Add the records Vercel shows: usually `A @ 76.76.21.21` plus a `CNAME www` to the target in the domain card.
5. Wait for **Valid Configuration**. HTTPS is issued automatically. Every push to `main` redeploys.

## How the 3D decides to run

An inline script in `index.html` picks a mode before the first paint, so nothing flashes:

- **3D mode** runs when WebGL2 is available, reduced motion is off, and the device is not a low-end phone (4 or fewer CPU cores with touch, 2 GB of memory or less, or Data Saver on).
- **Fallback mode** shows the original CSS orb design, with the same content and links.
- **Speed guard:** in 3D mode, if the page runs under about 32 fps it lowers the resolution. If it still runs under about 26 fps, it switches to the fallback.

To test a mode, add `?3d=1` to force 3D (this also turns off the speed guard) or `?3d=0` to force the fallback.

## Where things are

| File | What it does |
| --- | --- |
| `index.html` | All content and links |
| `src/main.js` | Boot, loading screen, scroll, intro, fallback switch |
| `src/scroll.js` | Turns scroll position into a scene position (0–3) |
| `src/scene/world.js` | Renderer, camera, the four scene states, frame loop |
| `src/scene/orb.js` | Orb and the four-piece ring |
| `src/scene/plane.js` | Telegram plane (extruded from the logo SVG) and its trail |
| `src/scene/particles.js` | Drifting specks |
| `src/scene/background.js` | Day/night background, halo and dissolve shader |
| `src/ui/*` | Loading screen, headline split, cursor, magnetic buttons, copy button |
| `src/styles/base.css` | Main styles |
| `src/styles/fallback.css` | Original CSS orb (fallback) |

To change where the orb sits in each scene, edit `sceneStates()` in `src/scene/world.js`.
