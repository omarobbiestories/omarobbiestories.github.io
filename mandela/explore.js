const query = document.getElementById('query');
const entries = document.querySelectorAll('.entry');
const count = document.getElementById('count');

function filterCatalogue() {
  const term = query.value.trim().toLowerCase();
  let matches = 0;
  for (const entry of entries) {
    entry.hidden = !entry.textContent.toLowerCase().includes(term);
    if (!entry.hidden) matches++;
  }
  count.textContent = matches === 1 ? '1 entry shown' : matches + ' entries shown';
}

query.addEventListener('input', filterCatalogue);
document.getElementById('clear').addEventListener('click', () => {
  query.value = '';
  filterCatalogue();
  query.focus();
});
window.addEventListener('pageshow', filterCatalogue);
filterCatalogue();

for (const reset of document.querySelectorAll('.reset')) {
  const prompt = reset.closest('details');
  const comparison = prompt.querySelector('details');
  const summary = prompt.querySelector('summary');

  prompt.addEventListener('toggle', () => {
    if (!prompt.open) comparison.open = false;
  });
  reset.addEventListener('click', () => {
    comparison.open = false;
    prompt.open = false;
    summary.focus();
  });
}
