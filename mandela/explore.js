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

const prompts = [...document.querySelectorAll('.cp94b-prompt')];
for (const [i, prompt] of prompts.entries()) {
  const comparison = prompt.querySelector('.cp94b-comparison');
  const answer = prompt.querySelector('.cp94b-answer');
  const summary = prompt.querySelector('summary');
  const reset = prompt.querySelector('.reset');
  const skip = prompt.querySelector('.cp94b-skip');
  function clearPrompt() { answer.value = ''; comparison.open = false; prompt.open = false; }
  prompt.addEventListener('toggle', () => { if (!prompt.open) comparison.open = false; });
  reset.addEventListener('click', () => { clearPrompt(); summary.focus(); });
  skip.addEventListener('click', () => {
    clearPrompt();
    const next = prompts[i + 1];
    if (!next) {
      query.focus();
      return;
    }
    // Revisiting an open prompt must not reveal the comparison in advance.
    next.querySelector('.cp94b-comparison').open = false;
    next.open = true;
    next.querySelector('summary').focus();
  });
}
