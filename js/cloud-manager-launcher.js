/* Keep opening independent of Studio panel placement and inline handlers. */
(() => {
  const moduleUrl = new URL('cloud-manager.mjs?v=1.25.3', document.currentScript.src).href;
  let opening = false;
  document.addEventListener('click', async event => {
    const button = event.target.closest?.('[data-open-fably-cloud]');
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    if (opening || document.querySelector('dialog.fably-cloud-dialog[open]')) return;
    opening = true;
    button.disabled = true;
    try {
      const manager = await import(moduleUrl);
      await manager.openCloudManager();
    } catch (error) {
      console.error('Fably Cloud: unable to open manager', error);
      const message = window.SiteLanguage?.text('Não foi possível abrir o Fably Cloud. Recarregue a página e tente novamente.', 'Could not open Fably Cloud. Reload the page and try again.') || 'Could not open Fably Cloud.';
      const status = document.getElementById('shareStatus');
      if (status) status.textContent = message;
      alert(message);
    } finally {
      button.disabled = false;
      opening = false;
    }
  }, true);
})();
