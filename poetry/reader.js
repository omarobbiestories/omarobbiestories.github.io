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
    const hero = document.querySelector('.hero');
    const titleText = hero.querySelector('h1').textContent;
    const labelText = document.querySelector('aside .label').textContent + ' · ' + titleText;
    pages.add(new Option(titleText,hero.id));
    poems.forEach((poem,i) => {
      const title = poem.querySelector('h2').textContent;
      pages.add(new Option('Page ' + (i+1) + ' · ' + title, poem.id));
      poem.querySelector('.label').textContent = labelText;
      const number = document.createElement('div');
      number.className='folio';number.textContent='Page '+(i+1)+' of '+poems.length;
      poem.querySelector('h2').after(number);
      poem.tabIndex = -1;
    });
    const picker = document.createElement('div');
    picker.className = 'page-picker';
    const counter = document.createElement('span');
    counter.setAttribute('aria-hidden','true');
    picker.append(counter,pages);
    bar.querySelector('nav').append(picker);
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
  const chapter = document.querySelector('#contents details[name="chapters"]');
  function openList(){
    if(chapter && location.hash==='#contents') chapter.open=true;
  }
  openList();
  addEventListener('hashchange',openList);
  bar.querySelector('a[href="#contents"]')?.addEventListener('click',()=>chapter.open=true);
  const controls=bar.querySelector('.reading-controls');
  const printButton=document.createElement('button');
  printButton.textContent='Print';
  controls.append(printButton);
  printButton.onclick=()=>window.print();
  if(!poems.length) return;

  const key=document.getElementById('chapter-2') ? 'robin-poetry-war-position' : 'robin-poetry-releasing-position';
  // Use a visible line as the anchor. A raw scroll offset drifts as earlier poems grow.
  function place(){
    const top=Math.max(0,bar.getBoundingClientRect().bottom);
    const poem=poems.filter(p=>p.getBoundingClientRect().top<=top+innerHeight*.2).pop();
    if(!poem)return null;
    const blocks=[...poem.querySelectorAll('.label,h2,.poem-text p,.single-image')];
    const index=blocks.findIndex(el=>el.getBoundingClientRect().bottom>top+4);
    const el=blocks[index]||poem;
    const rect=el.getBoundingClientRect();
    const mark={id:poem.id,index,offset:rect.top-top};
    if(el.matches('p')&&rect.top<top){
      const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
      const range=document.createRange();
      let node,n=0;
      while((node=walker.nextNode())){
        for(let i=0;i<node.length;i++){
          range.setStart(node,i);range.setEnd(node,i+1);
          const box=range.getBoundingClientRect();
          if(box.height&&box.top>=top-2){
            return {...mark,n,i,offset:box.top-top};
          }
        }
        n++;
      }
    }
    return mark;
  }
  function restore(mark){
    const poem=poems.find(p=>p.id===mark?.id);
    if(!poem)return;
    const el=poem.querySelectorAll('.label,h2,.poem-text p,.single-image')[mark.index]||poem;
    let y=el.getBoundingClientRect().top;
    if(mark.n!=null){
      const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
      let node;
      for(let i=0;i<=mark.n;i++)node=walker.nextNode();
      if(node&&node.length>mark.i){
        const r=document.createRange();r.setStart(node,mark.i);r.setEnd(node,mark.i+1);
        y=r.getBoundingClientRect().top;
      }
    }
    window.scrollBy({top:y-Math.max(0,bar.getBoundingClientRect().bottom)-mark.offset,behavior:'instant'});
  }
  for(const button of controls.querySelectorAll('[data-step]')){
    const change=button.onclick;
    button.onclick=()=>{
      const anchor=place();
      change();
      resizeBar();
      restore(anchor);
    };
  }
  function remember(){
    if(document.querySelector('dialog[open]'))return;
    const mark=place();
    if(mark)try{localStorage.setItem(key,JSON.stringify(mark))}catch{}
  }
  let timer;
  addEventListener('scroll',()=>{clearTimeout(timer);timer=setTimeout(remember,250)},{passive:true});
  addEventListener('pagehide',remember);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)remember()});
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    const poem=poems.find(p=>p.id===saved?.id);
    if(poem){
      const resume=document.createElement('button');
      resume.className='resume';resume.textContent='Continue reading · '+poem.querySelector('h2').textContent;
      document.querySelector('.hero .start').after(resume);
      resume.onclick=()=>{restore(saved);poem.focus({preventScroll:true})};
    }
  }catch{}
  const printDialog=document.createElement('dialog');
  printDialog.className='print-options';
  printDialog.setAttribute('aria-label','Print poetry');
  printDialog.innerHTML='<h3>Print poetry</h3><button>Current poem</button><button>Whole chapter</button><button>Cancel</button>';
  document.body.append(printDialog);
  const [one,all,cancel]=printDialog.querySelectorAll('button');
  printButton.onclick=()=>{
    const poem=document.getElementById(place()?.id)||poems[0];
    one.textContent='Print '+poem.querySelector('h2').textContent;
    one.onclick=()=>printPoems(poem);
    printDialog.showModal();
  };
  function printPoems(selected){
    printDialog.close();
    if(selected)selected.classList.add('print-one');
    const images=[...(selected||document).querySelectorAll('.single-image img')];
    images.forEach(img=>img.loading='eager');
    Promise.allSettled(images.map(img=>img.decode())).then(()=>window.print());
  }
  addEventListener('afterprint',()=>poems.forEach(p=>p.classList.remove('print-one')));
  all.onclick=()=>printPoems();
  cancel.onclick=()=>printDialog.close();
})();
