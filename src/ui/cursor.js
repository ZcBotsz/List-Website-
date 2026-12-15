import { gsap } from 'gsap';

// Custom cursor (dot + ring) for mouse users only. Native cursor comes back
// if this never runs, because the hiding class is added here.
export function initCursor() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const root = document.querySelector('.cursor');
  if (!root) return;
  const dot = root.querySelector('.cursor-dot');
  const ring = root.querySelector('.cursor-ring');
  const dx = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power3' });
  const dy = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power3' });
  const rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' });
  const ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });
  let shown = false;

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (!shown) {
      shown = true;
      document.documentElement.classList.add('has-cursor');
      gsap.set([dot, ring], { x: e.clientX, y: e.clientY });
    }
    dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
  }, { passive: true });

  document.addEventListener('pointerover', (e) => {
    root.classList.toggle('is-hover', !!e.target.closest('a, button'));
  });
  document.addEventListener('pointerleave', () => gsap.to(root, { opacity: 0, duration: 0.2 }));
  document.addEventListener('pointerenter', () => gsap.to(root, { opacity: 1, duration: 0.2 }));
}
