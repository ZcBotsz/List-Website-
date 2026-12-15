// Copy the official owner username, with a status message for screen readers.
export function initCopy() {
  const btn = document.getElementById('copy-username');
  const status = document.getElementById('copy-status');
  if (!btn || !status) return;
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('@ZCQXx');
      status.textContent = 'Copied!';
    } catch {
      status.textContent = 'Please copy: @ZCQXx';
    }
  });
}
