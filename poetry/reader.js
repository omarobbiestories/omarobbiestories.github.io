(() => {
  const bar = document.querySelector('.collection-nav');
  const poems = [...document.querySelectorAll('.reading article')];
  const links = [...document.querySelectorAll('aside .list a')];
  const resizeBar = () => document.documentElement.style.setProperty('--bar', bar.offsetHeight + 'px');
  resizeBar();
  new ResizeObserver(resizeBar).observe(bar);
  if (poems.length) {
    const pages = document.createElement('select');
    pages.setAttribute('aria-label','Go to a poem by page');
    pages.add(new Option('Releasing','chapter-1'));
    poems.forEach((poem,i) => {
      const title = poem.querySelector('h2').textContent;
      pages.add(new Option('Page ' + (i+1) + ' · ' + title, poem.id));
      poem.querySelector('.label').append('   ·   Page ' + (i+1) + ' of ' + poems.length);
      poem.tabIndex = -1;
    });
    const picker = document.createElement('div');
    picker.className = 'page-picker';
    const counter = document.createElement('span');
    counter.setAttribute('aria-hidden','true');
    picker.append(counter,pages);
    bar.querySelector('nav').insertBefore(picker,bar.querySelector('.reflection'));
    resizeBar();
    pages.onchange = () => {
      const target = document.getElementById(pages.value);
      location.hash = target.id;
      target.scrollIntoView();
      target.focus({preventScroll:true});
    };
    let pending = false;
    function track() {
      pending = false;
      const line = Math.max(0,bar.getBoundingClientRect().bottom) + innerHeight * .2;
      const index = poems.filter(p => p.getBoundingClientRect().top <= line).length;
      pages.selectedIndex = index;
      const label = index ? 'Page ' + index + ' of ' + poems.length : 'Poems';
      if (counter.textContent !== label) counter.textContent = label;
      links.forEach((a,i) => {
        if (i+1 === index) {
          a.setAttribute('aria-current','page');
          const side = a.closest('aside');
          const rect = a.getBoundingClientRect(), box = side.getBoundingClientRect();
          if (rect.bottom > box.bottom || rect.top < box.top) side.scrollTop += rect.top - box.top - box.height/2;
        } else a.removeAttribute('aria-current');
      });
    }
    const schedule = () => {if (!pending) {pending=true;requestAnimationFrame(track)}};
    addEventListener('scroll',schedule,{passive:true});
    new ResizeObserver(schedule).observe(document.body);
    track();
  }
  const viewer = document.createElement('dialog');
  viewer.className = 'art-view';
  viewer.setAttribute('aria-label','Enlarged illustration');
  viewer.innerHTML = '<div class="controls"><button aria-label="Zoom out">−</button><output></output><button aria-label="Zoom in">+</button><button>Fit</button><button>Close</button></div><div class="pan" tabindex="0" aria-label="Scroll enlarged image"><img alt=""></div>';
  document.body.append(viewer);
  const [minus,plus,fit,close] = viewer.querySelectorAll('button');
  const pan = viewer.querySelector('.pan'), picture = viewer.querySelector('img');
  let scale = 1;
  function zoom(next) {
    const x = (pan.scrollLeft + pan.clientWidth/2)/pan.scrollWidth;
    const y = (pan.scrollTop + pan.clientHeight/2)/pan.scrollHeight;
    scale = Math.max(1,Math.min(5,next));
    picture.style.width = Math.min(pan.clientWidth,pan.clientHeight * picture.naturalWidth/picture.naturalHeight)*scale + 'px';
    pan.scrollLeft = x*pan.scrollWidth - pan.clientWidth/2;
    pan.scrollTop = y*pan.scrollHeight - pan.clientHeight/2;
    viewer.querySelector('output').textContent = scale*100 + '%';
    minus.disabled = scale===1;
    plus.disabled = scale===5;
  }
  function show(src,alt) {
    picture.alt = alt;
    picture.onload = () => zoom(1);
    picture.src = src;
    viewer.showModal();
    close.focus();
    if (picture.naturalWidth) zoom(1);
  }
  minus.onclick = () => zoom(scale-.5);
  plus.onclick = () => zoom(scale+.5);
  fit.onclick = () => zoom(1);
  close.onclick = () => viewer.close();
  new ResizeObserver(() => {if(viewer.open && picture.naturalWidth) zoom(scale)}).observe(pan);
  document.querySelectorAll('.single-image img,.cover img').forEach(img => {
    const button = document.createElement('button');
    button.className='zoom-art';
    button.setAttribute('aria-label','Enlarge illustration — ' + img.alt);
    img.replaceWith(button);
    button.append(img);
    button.onclick = () => show(img.src,img.alt);
  });
  const hero = document.querySelector('.hero');
  if (hero) {
    const button = document.createElement('button');
    button.className='expand';
    button.textContent='⤢ Enlarge';
    hero.append(button);
    hero.onclick = e => {
      if (e.target.closest('a')) return;
      const src = getComputedStyle(hero).getPropertyValue('--moon').trim().slice(4,-1).replace(/["']/g,'');
      show(src,'Releasing — Moonlit lagoon');
    };
  }
})();
