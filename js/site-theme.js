/* One site-chrome preference; never reads or changes virtual iPhone data. */
(() => {
  'use strict';
  const root = document.documentElement;
  if (new URLSearchParams(location.search).get('reader') === '1' || root.classList.contains('reader-mode')) return;
  const key = 'fablyphone:site-theme';
  const legacy = ['fablyphone:landing-theme', 'fablyphone:editor-theme'];
  const valid = value => value === 'light' || value === 'dark';
  function read(migrate = false) {
    try {
      const saved = localStorage.getItem(key);
      if (valid(saved)) return saved;
      if (migrate) {
        // Stable precedence across entry pages, even if old preferences conflict.
        const old = legacy.map(k => localStorage.getItem(k)).find(valid);
        if (old) {
          try {
            localStorage.setItem(key, old);
            for (const k of legacy) localStorage.removeItem(k);
          } catch {}
          return old;
        }
      }
      return 'light';
    } catch { return null; }
  }
  function apply(value) {
    if (!valid(value)) return;
    if (root.dataset.theme === value) return;
    root.dataset.theme = value;
    root.dispatchEvent(new Event('themechange'));
  }
  function set(value) {
    if (!valid(value)) return;
    // Write before notifying local listeners; a denied write must not break the UI.
    try { localStorage.setItem(key, value); } catch {}
    apply(value);
  }
  function refresh() { apply(read()); }
  apply(read(true) || 'light');
  window.addEventListener('storage', event => {
    if (event.key !== key && event.key !== null) return;
    try { if (event.storageArea !== localStorage) return; } catch { return; }
    refresh();
  });
  // Also refresh a document restored from the back/forward cache.
  window.addEventListener('pageshow', event => { if (event.persisted) refresh(); });
  function bind(button) {
    if (!button) return;
    const sync = () => button.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
    root.addEventListener('themechange', sync);
    sync();
    button.addEventListener('click', () => set(root.dataset.theme === 'dark' ? 'light' : 'dark'));
  }
  window.SiteTheme = Object.freeze({key, set, bind});
})();
