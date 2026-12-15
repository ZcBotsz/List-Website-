// Wraps each word of an element in a masked span for a line-reveal animation.
// Keeps nested elements (like the orange <span>) and their styling intact.
export function splitWords(el) {
  const inners = [];
  const label = el.textContent.replace(/\s+/g, ' ').trim();

  function wrapText(node) {
    const frag = document.createDocumentFragment();
    node.textContent.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
      const outer = document.createElement('span');
      outer.className = 'split-line';
      outer.style.display = 'inline-block';
      const inner = document.createElement('span');
      inner.className = 'split-inner';
      inner.textContent = part;
      outer.appendChild(inner);
      frag.appendChild(outer);
      inners.push(inner);
    });
    node.replaceWith(frag);
  }

  function walk(node) {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) wrapText(child);
      else if (child.nodeType === Node.ELEMENT_NODE) walk(child);
    });
  }

  walk(el);
  el.setAttribute('aria-label', label);
  inners.forEach((s) => s.setAttribute('aria-hidden', 'true'));
  return inners;
}
