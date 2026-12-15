// Adds .is-in to [data-reveal] elements when they scroll into view (once).
export function initReveal() {
  const items = document.querySelectorAll('[data-reveal]');
  if (!items.length) return;
  document.documentElement.classList.add('reveal-ready');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.25, rootMargin: '0px 0px -8% 0px' });
  items.forEach((el) => io.observe(el));
}
