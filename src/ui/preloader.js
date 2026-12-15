import { gsap } from 'gsap';

// Full-screen loader with a 000 -> 100 counter that follows real loading steps.
// done() resolves once the counter has reached 100 and a minimum time has passed.
export function createPreloader({ minTime = 1100 } = {}) {
  const el = document.getElementById('preloader');
  const num = document.getElementById('pre-num');
  const bar = document.getElementById('pre-bar');
  const start = performance.now();
  const shown = { v: 0 };
  let target = 0;
  let tween;

  function render() {
    const v = Math.round(shown.v);
    num.textContent = String(v).padStart(3, '0');
    bar.style.transform = `scaleX(${shown.v / 100})`;
  }

  function set(fraction) {
    target = Math.max(target, Math.min(1, fraction) * 100);
    tween?.kill();
    tween = gsap.to(shown, { v: target, duration: 0.6, ease: 'power2.out', onUpdate: render });
  }

  async function done() {
    set(1);
    const wait = Math.max(0, minTime - (performance.now() - start));
    await new Promise((r) => setTimeout(r, Math.max(wait, 650)));
  }

  // Slide the loader up and off the screen.
  function exit() {
    return new Promise((resolve) => {
      if (!el) return resolve();
      el.style.animation = 'none';
      el.style.clipPath = 'inset(0 0 0% 0)';
      gsap.timeline({ onComplete: () => { el.remove(); resolve(); } })
        .to(el.querySelector('.pre-bottom'), { yPercent: -30, opacity: 0, duration: 0.5, ease: 'power2.in' })
        .to(el, { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, '-=0.15');
    });
  }

  function remove() { el?.remove(); }

  return { set, done, exit, remove };
}
