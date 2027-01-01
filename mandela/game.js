(()=>{
const $=id=>document.getElementById(id),D=JSON.parse($('data').textContent),byId=new Map(D.map(e=>[e.id,e])), quick=JSON.parse($('quick').textContent)
let active=null,revealed=false,pool=[],order=[],cursor=0
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’' .:–—-]/g,'')
function make(t,txt,cls){let el=document.createElement(t);el.textContent=txt;if(cls)el.className=cls;return el}
function btn(label,fn,cls){let b=make('button',label,cls);b.type='button';b.onclick=fn;return b}
const questions=D.filter(e=>e.q)
const cats=e=>[e.cat,...(e.cats||[])]
const inCat=(e,cat)=>cats(e).includes(cat)
const inlineReadings=D.filter(e=>e.inlineReading||e.bookOnly)
const alphabet=new Intl.Collator('en-AU',{numeric:true,sensitivity:'base'})
let mode='',category='',historyStack=[],selection=null
for(let cat of ['',...new Set(questions.flatMap(cats))].sort(alphabet.compare)){
 let button=btn(cat||'All categories',()=>{category=cat;if(!['Products','Shops & Restaurants'].includes(cat))country.value='';filter();$('results').scrollIntoView({block:'nearest'})})
 button.dataset.category=cat
 $('try').append(button)
}
const country=$('country')
const local=e=>!country.value||e.markets?.includes(country.value)
country.onchange=()=>{
 if(country.value&&!['Products','Shops & Restaurants'].includes(category))category=''
 filter()
}
function previous(){
 if(!historyStack.length)return
 let old=historyStack.pop()
 mode=old.mode;order=old.order;cursor=old.cursor
 ask(order[cursor],old.selection)
}
function remember(){
 if(active)historyStack.push({mode,order,cursor,selection})
}
function backButton(){
 let b=btn('← Previous',previous)
 b.disabled=!historyStack.length
 return b
}
function filter(){
 const q=fold($('query').value)
 pool=questions.filter(e=>local(e)&&(!category||inCat(e,category))&&(!q||(q==='cern'?/\bcern\b/i.test(e.search):fold(e.search).includes(q))))
 if(q&&!category&&!country.value)pool.push(...inlineReadings.filter(e=>fold(e.keywords).includes(q)))
 pool.sort((a,b)=>alphabet.compare(a.title.trim(),b.title.trim()))
 for(let b of $('try').children)b.setAttribute('aria-pressed',String(b.dataset.category===category&&(category!==''||!country.value)))
 $('random').disabled=!pool.some(e=>e.q)
 $('results').textContent=pool.length?pool.length+' '+(pool.length===1?'subject':'subjects')+' · A–Z':'No matches. Try another subject or clear the search.'
 $('grid').replaceChildren(...pool.map(e=>{let b=btn(e.title,()=>catalogue(e));b.append(make('small',(e.q?(category&&inCat(e,category)?category:cats(e).join(' · ')):e.cat+' · Reading')));return b}))
}
function hide(){document.body.classList.remove('compact79');active=null;revealed=false;$('panel').replaceChildren();$('panel').hidden=true;document.body.classList.remove('playing')}
function browse(){remember();hide();if(location.hash)history.replaceState(null,'',location.pathname+location.search);category='';country.value='';$('query').value='';filter();$('search').scrollIntoView();$('query').focus({preventScroll:true})}
const resumeKey='mandela.quiz.1054'
function checkpoint(){
 if(!active?.q)return
 try{sessionStorage.setItem(resumeKey,JSON.stringify({order,cursor,mode,open:revealed}))}catch{}
}
function resumeQuiz(){
 try{
 const saved=JSON.parse(sessionStorage.getItem(resumeKey))
 if(!Array.isArray(saved?.order)||!Number.isInteger(saved.cursor))return
 const valid=id=>!!byId.get(id)?.q
 const before=saved.order.slice(0,saved.cursor).filter(valid).length
 saved.order=saved.order.filter(valid)
 if(!saved.order.length)return
 saved.cursor=Math.min(before,saved.order.length-1)
 const run=()=>{order=saved.order;cursor=saved.cursor;mode=saved.mode
 historyStack=order.slice(0,cursor).map((_,cursor)=>({order,cursor,mode,selection:null}))
 ask(order[cursor],saved.open?-1:null)}
 if(location.hash==='#resume'){history.replaceState(null,'',location.pathname+location.search);run()}
 else if(!location.hash){const a=btn('Continue where you left off · '+byId.get(saved.order[saved.cursor]).title,run,'solid no-print');$('mandela-main').prepend(a);a.onclick=()=>{a.remove();run()}}
 }catch{}
}
function focus(){checkpoint();mobileNav();let h=$('panel').querySelector('h2');h.tabIndex=-1;h.focus({preventScroll:true});$('panel').scrollIntoView({block:'start'})}
function catalogue(e,preferred=category){
 if(e.inlineReading){start(e.id,[e.id],'Reading');return}
 if(!e.q){location.replace('book.html#'+e.book);return}
 if(!local(e))country.value=""
 const selected=preferred&&inCat(e,preferred)?preferred:e.cat
 const group=questions.filter(x=>local(x)&&inCat(x,selected)).sort((a,b)=>alphabet.compare(a.title.trim(),b.title.trim()))
 start(e.id,group.map(x=>x.id),country.value||'A–Z')
}
function mobileNav(){
 if(!active?.q)return
 const panel=$('panel')
 if(panel.querySelector('.phone79'))return
 const nav=make('nav','','phone79 no-print')
 nav.setAttribute('aria-label','Quiz controls')
 const prev=btn('Previous',previous)
 prev.disabled=!historyStack.length
 const more=btn('More ☰',()=>{
  const d=document.createElement('dialog')
  d.className='more79'
  d.setAttribute('aria-label','More quiz options')
  d.append(btn('Close ×',()=>d.close()),btn('Find another question',()=>{d.close();browse()}))
  for(const [name,path] of [['Book · this section','book.html#'+active.book],['Sources','sources.html'],['Mandela Effect overview','/mandela/'],['Home · Oma Robbie Stories','/']]){
   const a=make('a',name);a.href=path;d.append(a)
  }
  const controls=document.querySelectorAll('#tools button')
  ;['Smaller text','Larger text','Print'].forEach((label,i)=>d.append(btn(label,()=>{if(i===2)d.close();controls[i]?.click()})))
  d.onclose=()=>d.remove()
  document.body.append(d);d.showModal()
 })
 more.setAttribute('aria-haspopup','dialog')
 nav.append(btn('Quiz menu',browse),prev,btn(cursor+1<order.length?'Next →':'Finish',next,'solid'),more)
 panel.prepend(nav)
 const end=make("div","","phoneEnd79 no-print")
 if(revealed)end.append(btn("Back to question",()=>ask(active.id)))
 end.append(btn("Find another question",browse))
 panel.append(end)
 document.body.classList.add('compact79')
}

function exampleNav(){
 const nav=make('nav','','example-nav no-print');nav.setAttribute('aria-label','Example navigation');
 const back=btn('Quiz menu',browse);nav.append(back);
 for(const [label,href,cls] of [['Mandela Effect overview','/mandela/','mandela-home'],['Oma Robbie Stories','https://omarobbiestories.com.au/','']]){
  const a=make('a',label,cls);a.href=href;if(label==='Oma Robbie Stories'){a.setAttribute('aria-label','Oma Robbie Stories — Home');a.innerHTML='<span aria-hidden="true">←</span> Oma Robbie Stories'}nav.append(a)
 }
 return nav
}
function locationLine(e){
 const line=make('div','','where9')
 line.append(make('span',mode+' · '+cats(e).join(' / ')),make('span',e.inlineReading?([259,263].includes(e.id)?'Reading':'Illustrated essay'):'Question '+(cursor+1)+' of '+order.length))
 const link=make('a','Book · '+(e.part||e.cat)+' ↗')
 link.href='book.html#'+e.book;link.target='_blank';link.rel='noopener'
 link.title='Open the book at this section in a new tab'
 line.append(link);return line
}
function start(id,ids,label){remember();mode=label;order=ids;cursor=ids.indexOf(id);ask(id)}
function next(){if(cursor+1<order.length){remember();ask(order[++cursor])}else browse()}
const labels55=e=>e.choices||[e.a,e.b,'Something else or unsure']
const notes55=new Map()
function ask(id,choice=null){
 selection=choice
 hide();active=byId.get(id);if(!active)return
 let e=active, panel=$('panel');panel.hidden=false;document.body.classList.add("playing")
 panel.append(exampleNav(),locationLine(e),make('h2',e.title))
 if(choice!==null){reveal(choice);return}
 if(!e.q){reveal(-1);return}
 if(e.cat==='Animals'&&!e.revealOnly&&$('animal54')){
 const intro=$('animal54').content.cloneNode(true)
 if(e.compactIntro){
  const detail=make('details','','context63')
  const title=intro.querySelector('strong')
  detail.append(make('summary',title.textContent));title.remove()
  detail.append(intro);panel.append(detail)
 }else panel.append(intro)
 }
 if(e.choices&&!e.revealOnly){
 const pic=$('answer-'+id).content.querySelector('.ani55>figure')
 if(pic){let box=make('div','','portrait55');box.append(pic.cloneNode(true));panel.append(box)}
 }
 const scene=$('scene-'+e.id)
 if(scene)panel.append(scene.content.cloneNode(true))
 panel.append(make('p',e.q,'question'))
 if(e.id===54&&$('maps54'))panel.append($('maps54').content.cloneNode(true))
 ;labels55(e).forEach((label,i)=>{let b=btn(label,()=>reveal(i),'option');b.prepend(make('b','ABCDE'[i]));b.setAttribute('aria-keyshortcuts',(i+1)+' '+'ABCDE'[i]);panel.append(b)})
 let bar=make('div','','hline no-print')
 bar.append(backButton(),btn('Skip',next),btn('Find another question',browse),make('small',e.choices?'No right or wrong answers. Choose A–'+'ABCDE'[e.choices.length-1]+' or 1–'+e.choices.length+'.':'Tap a choice or press A, B, C or 1, 2, 3.'))
 panel.append(bar,exampleNav());focus()
}
function reveal(i){
 let e=active;selection=i;revealed=true
 let panel=$('panel');panel.replaceChildren(exampleNav(),locationLine(e),make('h2',e.title))
 if(i>=0)panel.append(make('p','You chose “'+labels55(e)[i]+'”.','meta'))
 function actions(){
  let bar=make('div','','hline no-print')
  bar.append(backButton())
  if(cursor+1<order.length){let forward=btn('Next →',next,'solid');forward.title='Next · '+byId.get(order[cursor+1]).title;bar.append(forward)}
  if(e.q)bar.append(btn('Try again',()=>ask(e.id)))
  bar.append(btn('Find another question',browse));return bar
 }
 panel.append(actions())
 let answer=make('div');answer.id='reveal'
 answer.append($('answer-'+e.id).content.cloneNode(true));if(e.choices){
 let label=make('label','Your memory (optional) · Only on this page until you refresh or close it.','note55'),note=make('textarea')
 note.rows=2;note.maxLength=800;note.autocomplete='off';note.value=notes55.get(e.id)||'';note.oninput=()=>notes55.set(e.id,note.value)
 label.append(note);answer.append(label)
 }
 answer.querySelectorAll('a[href]').forEach(a=>{
  if(a.origin!==location.origin&&/^https?:$/.test(a.protocol)){a.target='_blank';a.rel='noopener noreferrer'}
 })
 panel.append(answer)
 if(e.q){
  const rail=make('nav','','quizRail no-print')
  rail.setAttribute('aria-label','Continue the quiz')
  rail.append(btn('↑ Back to question',()=>ask(e.id)),btn('Quiz menu',browse))
  if(cursor+1<order.length)rail.append(btn('Next →',next,'solid'))
  panel.append(rail)
 }
 if(e.inlineReading)answer.dispatchEvent(new CustomEvent('readingopened',{bubbles:true}))
 panel.insertBefore(actions(),panel.querySelector('.quizRail'));if(!e.q)panel.append(exampleNav())
 answer.querySelectorAll('a[href^="#"]').forEach(a=>{let n=D.find(t=>t.alias.includes(a.getAttribute('href').slice(1)));if(n)a.onclick=ev=>{ev.preventDefault();if(e===n){let d=answer.querySelector('.extra');if(d){d.open=true;d.scrollIntoView()}}else catalogue(n)}})
 focus()
}
document.addEventListener('keydown',ev=>{
 if(!active||revealed||ev.repeat||ev.metaKey||ev.ctrlKey||ev.altKey||ev.target.matches('input,select,textarea')||!$('panel').contains(document.activeElement))return
 let k=ev.key.toLowerCase(),n=labels55(active).length,i=('12345'.slice(0,n)+'abcde'.slice(0,n)).indexOf(k)
 if(i>=0){ev.preventDefault();reveal(i%n)}
})
$('query').oninput=()=>{hide();filter()}
$('clear').onclick=()=>{hide();$('query').value='';category='';country.value='';filter()}
$('play').onclick=()=>start(quick[0],quick,'Favourites')
$('random').onclick=()=>{let ids=pool.filter(e=>e.q).map(e=>e.id);if(!ids.length)return;for(let i=ids.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}start(ids[0],ids,country.value?'Random · '+country.value:'Random')}

document.addEventListener("click",ev=>{if(active&&!ev.metaKey&&!ev.ctrlKey&&ev.target.closest("#tools a.current")){ev.preventDefault();focus()}})
function direct(){let key=location.hash.slice(1);if(key==='essays'){hide();return}let item=key&&D.find(e=>e.alias.includes(key));if(item){country.value='';catalogue(item,key==='us-states-landmarks'||key==='memory-79'||key==='answer-79'?'Landmarks':undefined)}}
for(const link of document.querySelectorAll('#essays a[href^="#"]')){
 link.addEventListener('click',ev=>{
  if(ev.ctrlKey||ev.shiftKey||ev.altKey||ev.metaKey)return
  $('essays').open=false
  if(location.hash===link.hash){ev.preventDefault();direct()}
 })
}
filter();addEventListener('hashchange',direct);direct();resumeQuiz()
})()
