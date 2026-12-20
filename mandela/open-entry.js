(() => {
  function showEntry() {
    const entry = document.getElementById(location.hash.slice(1));
    if (!entry?.matches('details.entry')) return;
    if (entry.hidden) {
      const search = document.getElementById('query');
      search.value = '';
      search.dispatchEvent(new Event('input'));
    }
    entry.open = true;
    requestAnimationFrame(() => entry.scrollIntoView({block:'start'}));
  }
  window.addEventListener('hashchange', showEntry);
  window.addEventListener('pageshow', showEntry);
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (link && link.hash === location.hash) showEntry();
  });
})();
