(()=>{
const tools=document.createElement('div');tools.id='tools';tools.setAttribute('role','navigation');tools.setAttribute('aria-label','Reading tools')
const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href='../collection-nav.css';document.head.append(sheet);
tools.className='collection-nav';tools.style.cssText='--home-tint:#ffd684;--home-text:#011844';
tools.innerHTML='<a class="site-return" href="https://omarobbiestories.com.au/" aria-label="Oma Robbie Stories — Home"><span aria-hidden="true">←</span> Oma Robbie Stories</a><div class="section-links"><a href="/mandela/">Mandela Effect overview</a><a href="explore.html">Mandela Effect Quiz</a><a href="book.html#cp70-contents">Book</a><a href="sources.html">Sources</a></div><div class="reading-controls"><button aria-label="Smaller text">A−</button><button aria-label="Larger text">A+</button><button>Print</button></div>'
document.body.prepend(tools);
for(let a of tools.querySelectorAll('a'))if(!a.classList.contains('site-return')&&(a.pathname==='/mandela/'?document.body.dataset.page==='index.html':a.pathname.endsWith('/'+document.body.dataset.page)))a.className+=' current'
let level=0;function resize(n){level=Math.min(4,Math.max(-2,level+n));let scale=1+level*.1;document.documentElement.style.fontSize=16*scale+'px';document.body.style.fontSize=level?'1.12rem':'';less.disabled=level===-2;more.disabled=level===4}
let [less,more,pr]=tools.querySelectorAll('button');less.onclick=()=>resize(-1);more.onclick=()=>resize(1);pr.onclick=()=>window.print()
if(document.body.dataset.page!='book.html')return
less.setAttribute('aria-label','A− — Smaller text')
more.setAttribute('aria-label','A+ — Larger text')
const nodes=[...document.querySelectorAll('h2,h3[id],figure')];let count=0
function title(el){return el.textContent.trim().replace(/\s+/g,' ')}
function row(label,items){let d=document.createElement('details');let s=document.createElement('summary');s.textContent=label+' ('+items.length+')';d.append(s)
for(let [node,name] of items){let a=document.createElement('a');node.id||='reader-target-'+(++count);a.href='#'+node.id;a.textContent=name;a.onclick=()=>{for(let t=node.parentElement;t;t=t.parentElement)if(t.tagName=='DETAILS')t.open=true;d.open=false;requestAnimationFrame(()=>node.scrollIntoView())};d.append(a)}return d}
nodes.forEach((h,i)=>{if(h.tagName==='FIGURE'||title(h)==='Contents')return
let block=[],pics=[]
for(let n of nodes.slice(i+1)){if(n.tagName==='H2'||(h.tagName==='H3'&&n.tagName==='H3'))break
if(n.tagName==='H3')block.push([n,title(n)])
else if(n.matches('figure')&&n.querySelector('img,svg,[role=img]')){let l=n.querySelector('img')?.alt||n.querySelector('[aria-label]')?.getAttribute('aria-label')||title(n)||'Illustration';pics.push([n,(pics.length+1)+'. '+(l.length>90?l.slice(0,88)+'…':l)])}}
if(!block.length){let box=h.parentElement;let end=false;for(let t of box.querySelectorAll('h2,h3[id],li>strong:first-child,li>b:first-child,h4')){if(t===h){end=true;continue}if(end&&t.matches('h2,h3[id]'))break;if(end&&title(t)&&title(t).length<95)block.push([t,title(t)])}}
if(!block.length&&!pics.length)return
let nav=document.createElement('div');nav.className='jump'
if(block.length)nav.append(row(h.tagName==='H2'?'In this chapter':'In this section',block))
if(pics.length)nav.append(row(h.tagName==='H2'?'Images in this chapter':'Images in this section',pics))
h.after(nav)})
})()
new ResizeObserver(()=>document.documentElement.style.setProperty('--toolbar-height',document.getElementById('tools').offsetHeight+'px')).observe(document.getElementById('tools'));
