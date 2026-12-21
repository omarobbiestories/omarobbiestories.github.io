(()=>{
const $=id=>document.getElementById(id),D=JSON.parse($('data').textContent),byId=new Map(D.map(e=>[e.id,e])), quick=JSON.parse($('quick').textContent)
let active=null,revealed=false,pool=[],order=[],cursor=0
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’' .:–—-]/g,'')
function make(t,txt,cls){let el=document.createElement(t);el.textContent=txt;if(cls)el.className=cls;return el}
function btn(label,fn,cls){let b=make('button',label,cls);b.type='button';b.onclick=fn;return b}
for(let cat of [...new Set(D.map(e=>e.cat))].sort())$('category').add(new Option(cat,cat))
function filter(){
 const q=fold($('query').value)
 pool=D.filter(e=>(!$('category').value||e.cat===$('category').value)&&(!q||fold(e.search).includes(q)))
 $('results').textContent=pool.length?pool.length+' '+(pool.length===1?'subject':'subjects')+' · Choose any title':'No matches. Try another subject or clear the search.'
 $('grid').replaceChildren(...pool.map(e=>{let b=btn(e.title,()=>start(e.id,pool.map(x=>x.id)));b.append(make('small',e.cat+(e.q?'':' · Reading')));return b}))
}
function hide(){active=null;revealed=false;$('panel').replaceChildren();$('panel').hidden=true;document.body.classList.remove('playing')}
function browse(){hide();$('category').value='';$('query').value='';filter();$('search').scrollIntoView();$('category').focus({preventScroll:true})}
function focus(){let h=$('panel').querySelector('h2');h.tabIndex=-1;h.focus({preventScroll:true});$('panel').scrollIntoView({block:'start'})}
function start(id,ids){order=ids;cursor=ids.indexOf(id);ask(id)}
function next(){if(cursor+1<order.length)ask(order[++cursor]);else browse()}
function ask(id){
 hide();active=byId.get(id);if(!active)return
 let e=active, panel=$('panel');panel.hidden=false;document.body.classList.add("playing")
 panel.append(make('span',e.cat+'   ·   '+(cursor+1)+' of '+order.length,'kick'),make('h2',e.title))
 if(!e.q){reveal(-1);return}
 panel.append(make('p',e.q,'question'))
 ;[e.a,e.b,'Something else or unsure'].forEach((label,i)=>{let b=btn(label,()=>reveal(i),'option');b.prepend(make('b','ABC'[i]));b.setAttribute('aria-keyshortcuts',(i+1)+' '+'ABC'[i]);panel.append(b)})
 let bar=make('div','','hline no-print')
 bar.append(btn('Skip',next),btn('Browse all',browse),make('small','Tap a choice or press A, B, C or 1, 2, 3.'))
 panel.append(bar);focus()
}
function reveal(i){
 let e=active;revealed=true
 let panel=$('panel');panel.replaceChildren(make('span',e.q?'Your comparison':'Further reading','kick'),make('h2',e.title))
 if(i>=0)panel.append(make('p','You chose “'+[e.a,e.b,'Something else or unsure'][i]+'”.','meta'))
 function actions(){
  let bar=make('div','','hline no-print')
  if(cursor+1<order.length)bar.append(btn('Next →',next,'solid'))
  if(e.q)bar.append(btn('Try again',()=>ask(e.id)))
  bar.append(btn('Browse all',browse));return bar
 }
 panel.append(actions())
 let answer=make('div');answer.id='reveal'
 answer.append($('answer-'+e.id).content.cloneNode(true));panel.append(answer,actions())
 answer.querySelectorAll('a[href^="#"]').forEach(a=>{let n=D.find(t=>t.alias.includes(a.getAttribute('href').slice(1)));if(n)a.onclick=ev=>{ev.preventDefault();if(e===n){let d=answer.querySelector('.extra');if(d){d.open=true;d.scrollIntoView()}}else start(n.id,[n.id])}})
 focus()
}
document.addEventListener('keydown',ev=>{
 if(!active||revealed||ev.repeat||ev.metaKey||ev.ctrlKey||ev.altKey||ev.target.matches('input,select,textarea')||!$('panel').contains(document.activeElement))return
 let k=ev.key.toLowerCase(),i=['1','2','3','a','b','c'].indexOf(k)
 if(i>=0){ev.preventDefault();reveal(i%3)}
})
$('query').oninput=$('category').onchange=()=>{hide();filter()}
$('clear').onclick=()=>{hide();$('query').value='';$('category').value='';filter()}
$('play').onclick=()=>start(quick[0],quick)
$('random').onclick=()=>{let ids=pool.filter(e=>e.q).map(e=>e.id);if(!ids.length)ids=quick.slice();for(let i=ids.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}start(ids[0],ids)}
for(let i of [24,25,183])$('try').append(btn(({24:"Moses",25:"The Scream",183:"Kit Kat"})[i],()=>start(i,[i,...quick.filter(n=>n!==i)])))
function direct(){let key=location.hash.slice(1);let item=key&&D.find(e=>e.alias.includes(key));if(item)start(item.id,[item.id,...quick.filter(k=>k!==item.id)])}
filter();addEventListener('hashchange',direct);direct()
})()
