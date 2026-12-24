/* The book and Explorer share the same interactive reading. */
(()=>{
function mount(root){
 if(!root || root.dataset.ready)return
 root.dataset.ready="true"
 const $=id=>root.querySelector('#c68-'+id), $$=sel=>Array.from(root.querySelectorAll(sel))
function toggle(attr,b){for(const item of $$('[data-'+attr+']'))item.setAttribute('aria-pressed',String(b===item))}
for(const b of $$('[data-det]'))b.onclick=()=>{
 const off=b.getAttribute('aria-pressed')==='true'
 toggle('det',off?null:b)
 $('marker').style.left=b.dataset.x+'%';$('marker').style.top=b.dataset.y+'%';$('marker').hidden=off
 for(const t of $$('[data-fact]'))t.hidden=t.dataset.fact!==(off?'all':b.dataset.det)
}
for(const b of $$('[data-map]'))b.onclick=()=>{
 toggle('map',b);for(const sheet of $$('[data-sheet]'))sheet.hidden=b.dataset.map!==sheet.dataset.sheet
}
for(const b of $$('[data-unit]'))b.onclick=()=>{
 toggle('unit',b)
 for(const num of $$('[data-km]'))num.textContent=num.dataset[b.dataset.unit]+' '+b.dataset.unit
}
const slider=$('cross')
function redraw(){
 const y=Number(slider.value),abs=Math.abs(y),r=Math.sqrt(Math.max(0,58*58-y*y))
 $('orb').setAttribute('cy',137+y)
 $('slice').setAttribute('r',abs>58?0:Math.max(1.5,r))
 $('chord').setAttribute('x1',150-r);$('chord').setAttribute('x2',150+r)
 $('chord').style.opacity=abs>58?0:1
 const phrase=abs>58?(y<0?'The ball is above the paper. There is no circle yet.':'The ball is below the paper. The circle has disappeared.'):abs===58?'Just one point touches the paper.':y===0?'The paper cuts through the centre. The circle is at its widest.':y<0?'As the ball moves down, the circle grows.':'As the ball moves down, the circle shrinks.'
 $('status').textContent=phrase
 slider.setAttribute('aria-valuetext',phrase)
 toggle('pos',document.querySelector('[data-pos="'+y+'"]'))
}
slider.addEventListener('input',redraw);redraw()
for(const b of $$('[data-pos]'))b.onclick=()=>{slider.value=b.dataset.pos;redraw()}
const dlg=$('zoom'),full=$('pan').querySelector('img')
function enlarge(value){
 $('pan').classList.toggle('expanded',value)
 $('big').textContent=value?'Fit image':'Zoom in'
 requestAnimationFrame(()=>{
 $('pan').scrollTop=value?Math.max(0,($('pan').scrollHeight-$('pan').clientHeight)/2):0
 $('pan').scrollLeft=value?Math.max(0,($('pan').scrollWidth-$('pan').clientWidth)/2):0
 })
}
for(const b of $$('[data-open]'))b.onclick=()=>{
 const im=$(b.dataset.open)
 if(!dlg.showModal){im.scrollIntoView();return}
 full.src=im.src;full.alt=im.alt;$('which').textContent=im.alt
 dlg.showModal();enlarge(false);$('shut').focus()
}
$('big').onclick=()=>enlarge(!$('pan').classList.contains('expanded'))
full.onclick=$('big').onclick
$('shut').onclick=()=>dlg.close()
dlg.onclick=ev=>{if(ev.target===dlg)dlg.close()}

}
mount(document.getElementById('cern-reading'))
document.addEventListener('readingopened',ev=>mount(ev.target.querySelector('#cern-reading')))
// The book index also links to headings and pictures in the other two maps.
function revealMap(hash){
 const target=document.getElementById(hash.slice(1))
 const sheet=target?.closest('#cern-reading [data-sheet]')
 if(!sheet || !sheet.hidden)return
 const choices=document.querySelectorAll('#cern-reading [data-map]')
 Array.from(choices).find(b=>b.dataset.map===sheet.dataset.sheet)?.click()
 requestAnimationFrame(()=>target.scrollIntoView({block:'start'}))
}
if(document.getElementById('cern')){
 document.addEventListener('click',event=>{
  const a=event.target.closest?.('#cern + .jump a')
  if(a)revealMap(a.hash)
 },true)
 window.addEventListener('hashchange',()=>revealMap(location.hash))
 window.addEventListener('load',()=>revealMap(location.hash))
}
let folded=[]
window.addEventListener('beforeprint',()=>{
 folded=Array.from(document.querySelectorAll('#cern-reading details:not([open])'))
 folded.forEach(el=>el.open=true)
})
window.addEventListener('afterprint',()=>{for(const el of folded)el.open=false;folded=[]})
})()
