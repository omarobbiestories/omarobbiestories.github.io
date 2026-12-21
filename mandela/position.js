(() => {
  const label = document.querySelector('#location');
  const bar = document.querySelector('.bookmark span');
  const headings = Array.from(document.querySelectorAll('main .text-section > h2[id], main .text-section > h3[id]'));
  const major = headings.filter(h => h.tagName === 'H2');
  let active, pending = false;
  function progress() {
    pending = false;
    let current, number = 0;
    for (const h of headings) {
      if (h.getBoundingClientRect().top > (document.getElementById('tools')?.offsetHeight || 0) + 110) break;
      if (h.tagName === 'H2') number++;
      current = h;
    }
    if (current !== active) {
      active = current;
      label.textContent = current ? number + ' / ' + major.length + ' · ' + current.textContent.trim() : 'Start reading';
      label.href = '#' + (current ? current.id : 'examples');
      label.title = label.textContent;
    }
    bar.style.transform = 'scaleX(' + Math.min(1,Math.max(0,window.scrollY / Math.max(1,document.documentElement.scrollHeight-window.innerHeight))) + ')';
  }
  function queue() {
    if (!pending) { pending = true; requestAnimationFrame(progress); }
  }
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue);
  window.addEventListener('pageshow',queue);
  new ResizeObserver(queue).observe(document.body);
  progress();
})();
