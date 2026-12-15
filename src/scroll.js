// Maps the page scroll to a continuous scene position p in [0, sections-1].
// p = 1.5 means "halfway from scene 2 into scene 3". Each step runs while the
// next section's top travels from the bottom of the viewport to the top.
export function createScrollMap(sections) {
  let tops = [];
  let vh = window.innerHeight;

  function measure() {
    vh = window.innerHeight;
    const y = window.scrollY;
    tops = sections.map((el) => el.getBoundingClientRect().top + y);
  }

  function progress(scrollY) {
    let p = 0;
    for (let i = 1; i < tops.length; i++) {
      const f = (scrollY - (tops[i] - vh)) / vh;
      p += Math.min(1, Math.max(0, f));
    }
    return p;
  }

  measure();
  return { measure, progress };
}
