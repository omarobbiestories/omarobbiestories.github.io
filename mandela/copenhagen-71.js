(function(){
'use strict';
function mount(root){
if(!root || root.dataset.ready)return;
root.dataset.ready='true';
const get=id=>root.querySelector('#c71-'+id);
// Explorer uses the address hash to switch readings. Keep jumps within this reading local.
if(root.closest('#reveal')) root.addEventListener('click',event=>{
 const link=event.target.closest('a[href^="#"]');
 if(!link || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)return;
 const dest=link.hash==='#copenhagen'?root:root.querySelector(link.hash);
 if(!dest)return;
 event.preventDefault();
 dest.tabIndex=-1;
 dest.focus({preventScroll:true});
 dest.scrollIntoView({block:'start'});
});
const stages=[...get('sequence').querySelectorAll('button')];
const labels=[
 ['Two dots to the right of centre, one slightly above and to the left of the other.','Look just to the right of centre. Can you see one dot above the other?'],
 ['Seven widely spaced dots, now on both sides of the frame.','Five more electrons have arrived. Can you still pick out the first two?'],
 ['Scattered white dots, with more near the centre.','Each dot marks one arrival. Do any parts look busier than others yet?'],
 ['Several faint, roughly vertical columns of dots appear.','Look for narrow gaps between groups of dots. Compare this with 209.'],
 ['Five bands of closely spaced dots, strongest in the middle.','The brightest band is in the middle. Can you make out two more on either side?']
];
const y=[125,403,680,958,1235];
let stage=0;
function show(i){
 stage=i;
 get('plate').style.transform='translateY(-'+(100*y[i]/1504)+'%)';
 get('plate').alt=labels[i][0];
 get('count').textContent=stages[i].textContent+' electrons';
 get('step').textContent='Image '+(i+1)+' of 5';
 get('interpret').textContent=labels[i][1];
 stages.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 get('forward').textContent=i===4?'Start again ↺':'Next image →';
 get('forward').setAttribute('aria-label',i===4?'Start again at 2 electrons':'Next image, '+stages[i+1].textContent+' electrons');
}
stages.forEach((b,i)=>b.addEventListener('click',()=>show(i)));
get('forward').addEventListener('click',()=>show((stage+1)%stages.length));
show(0);
const stations=[2580,2460,2380,2320,2080,1520,-120,-1340,-2160,-2320,-2360,-2400,-2500];
const slider=get('slider'), strips=[...get('strip').querySelectorAll('img')], buttons=[...get('preset').querySelectorAll('button')];
const presets=[3,6,9];
function position(i){
 slider.value=String(i);
 const label=(stations[i]<0?'−':'+')+Math.abs(stations[i]).toLocaleString('en-AU')+' nm';
 const desc=['Slit 1. A broad streak runs across the centre. Compare it with the view through slit 2.','Both slits are open. Look for a row of bright peaks, separated by dimmer gaps.','Slit 2. The broad central streak is back. Compare it with the view through both slits.'][presets.indexOf(i)]||
 (i<3?'The mask is approaching the slit 1 setting. Watch the brightness at the centre.':i<6?'The second opening is coming into play. Look for dips along the bright streak.':i<9?'The mask is moving towards the slit 2 setting. Watch the gaps between the peaks.':'The mask has moved beyond the slit 2 setting. Look at the centre again.');
 get('distance').textContent=label;
 slider.setAttribute('aria-valuetext','Position '+(i+1)+' of 13, '+label);
 strips.forEach((im,j)=>im.hidden=i!==j);
 get('viewtext').textContent='Position '+(i+1)+' of 13 · '+desc;
 get('strip').setAttribute('aria-label',desc);
 buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(presets[j]===i)));
}
buttons.forEach((b,i)=>b.addEventListener('click',()=>position(presets[i])));
slider.addEventListener('input',()=>position(Number(slider.value)));
position(6);
}
mount(document.getElementById('copenhagen'));
document.addEventListener('readingopened',ev=>mount(ev.target.querySelector('#copenhagen')));
let folded=[];
window.addEventListener('beforeprint',()=>{
 folded=Array.from(document.querySelectorAll('#copenhagen details:not([open])'));
 folded.forEach(el=>el.open=true);
});
window.addEventListener('afterprint',()=>{folded.forEach(el=>el.open=false);folded=[]});
})();
