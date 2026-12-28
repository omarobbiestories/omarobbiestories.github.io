(() => {
  const bar = document.querySelector('header.collection-nav');
  if (!bar) return;
  const less = bar.querySelector('[data-step="-1"]');
  const more = bar.querySelector('[data-step="1"]');
  const original = parseFloat(getComputedStyle(document.body).fontSize);
  let step = 0;
  function adjust(delta) {
    step = Math.max(-2, Math.min(5, step + delta));
    const size = original + 2 * step;
    document.body.style.fontSize = step ? size + 'px' : '';
    document.documentElement.style.fontSize = step ? (100 * size / original) + '%' : '';
    less.disabled = step === -2;
    more.disabled = step === 5;
  }
  less.onclick = () => adjust(-1);
  more.onclick = () => adjust(1);
})();
