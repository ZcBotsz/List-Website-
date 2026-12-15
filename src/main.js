import 'lenis/dist/lenis.css';
import './styles/base.css';
import './styles/fallback.css';
import { gsap } from 'gsap';
import Lenis from 'lenis';
import { initCopy } from './ui/copy.js';
import { splitWords } from './ui/split.js';
import { initReveal } from './ui/reveal.js';
import { initCursor } from './ui/cursor.js';
import { initMagnetic } from './ui/magnetic.js';
import { createPreloader } from './ui/preloader.js';
import { createScrollMap } from './scroll.js';

const html = document.documentElement;
initCopy();

if (html.classList.contains('has-3d')) {
  boot3D().catch((err) => {
    console.warn('3D mode failed, using the fallback.', err);
    toFallback();
  });
}

function toFallback() {
  html.classList.remove('has-3d', 'theme-dark', 'has-cursor', 'reveal-ready');
  html.classList.add('no-3d');
  document.getElementById('preloader')?.remove();
  document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in'));
  gsap.set('#hero-title .split-inner, [data-intro]', { clearProps: 'all' });
}

// Small tile of noise for the film-grain overlay (made once, no image download).
function makeGrain() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(128, 128);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 170 + Math.random() * 85; // light noise, so white stays white
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  document.querySelector('.grain').style.backgroundImage = `url(${c.toDataURL()})`;
}

async function boot3D() {
  const preloader = createPreloader();
  preloader.set(0.12);
  makeGrain();

  // Hero text waits under the loader for the intro.
  const words = splitWords(document.getElementById('hero-title'));
  gsap.set(words, { yPercent: 110 });
  gsap.set('[data-intro]', { opacity: 0, y: 24 });

  const fonts = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]);
  const { createWorld } = await import('./scene/world.js');
  preloader.set(0.35);
  await fonts;
  preloader.set(0.45);

  const world = await createWorld({
    canvas: document.getElementById('webgl'),
    onProgress: (v) => preloader.set(0.45 + v * 0.5),
    onTooSlow: () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      world.dispose();
      toFallback();
    },
  });

  // ----- Smooth scroll -----
  const lenis = new Lenis({ lerp: 0.1, anchors: true });
  lenis.stop();
  window.scrollTo(0, 0);

  const sections = [...document.querySelectorAll('.scene')];
  const map = createScrollMap(sections);
  const names = sections.map((s) => s.dataset.name);
  const siRoot = document.querySelector('.scene-index');
  const siNum = document.getElementById('si-num');
  const siName = document.getElementById('si-name');
  const labelA = document.getElementById('label-a');
  const labelB = document.getElementById('label-b');
  let sceneIdx = -1;
  let dark = false;

  function placeLabels(info) {
    const vw = window.innerWidth, vh = window.innerHeight, r = info.orbR;
    const clampX = (x, el) => Math.min(Math.max(x, 12), vw - el.offsetWidth - 12);
    const clampY = (y) => Math.min(Math.max(y, 80), vh - 60);
    const ax = clampX(info.orbX + r * 0.55, labelA), ay = clampY(info.orbY - r * 1.55);
    const bx = clampX(info.orbX - r * 1.25 - labelB.offsetWidth * 0.5, labelB), by = clampY(info.orbY + r * 1.2);
    const bob = Math.sin(performance.now() / 900) * 4;
    labelA.style.transform = `translate3d(${ax}px, ${ay + bob}px, 0)`;
    labelB.style.transform = `translate3d(${bx}px, ${by - bob}px, 0)`;
    labelA.style.opacity = labelB.style.opacity = info.labels.toFixed(3);
  }

  function tick(time) {
    lenis.raf(time * 1000);
    const p = map.progress(lenis.scroll);
    const info = world.update(p, lenis.velocity);
    placeLabels(info);

    html.classList.toggle('is-scrolled', lenis.scroll > 24);
    siRoot.classList.toggle('is-hidden', p > 2.82);
    const isDark = info.night > 0.5;
    if (isDark !== dark) { dark = isDark; html.classList.toggle('theme-dark', dark); }
    const idx = Math.min(names.length - 1, Math.round(p));
    if (idx !== sceneIdx) {
      sceneIdx = idx;
      siNum.textContent = String(idx + 1).padStart(2, '0');
      siName.textContent = names[idx];
    }
  }
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  const onResize = () => { world.resize(); map.measure(); };
  window.addEventListener('resize', onResize);
  new ResizeObserver(() => map.measure()).observe(document.body);

  // ----- Intro: loader out, orb grows, headline rises -----
  await preloader.done();
  const exit = preloader.exit();
  gsap.to(world.intro, { v: 1, duration: 2.2, ease: 'power3.out', delay: 0.35 });
  gsap.timeline({ delay: 0.75 })
    .to(words, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.06 })
    .to('[data-intro]', { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08 }, 0.15);
  await exit;
  lenis.start();
  if (!html.dataset.force3d) world.startMonitor();

  initReveal();
  initCursor();
  initMagnetic();
}
