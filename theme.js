// theme.js: lets the visitor swap between interchangeable theme stylesheets.
// Runs on every page. The choice is remembered in localStorage; on a first
// visit it follows the visitor's operating-system light/dark preference.
(function () {
  const link = document.getElementById('themeLink');
  const select = document.getElementById('themeSelect');
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
  if (!link || !select) return;

  let theme = null;
  try { theme = localStorage.getItem('theme'); } catch (e) { /* storage blocked */ }
  if (!theme && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    theme = 'css/theme-dark.css';
  }
  if (theme) { link.href = theme; select.value = theme; }

  select.addEventListener('change', () => {
    link.href = select.value;
    try { localStorage.setItem('theme', select.value); } catch (e) {}
  });
})();
