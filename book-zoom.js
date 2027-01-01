// The three participating books opt in explicitly. Keep interactive diagrams independent.
(() => {
 const book = document.currentScript.dataset.book;
 const modal = document.createElement('dialog');
 if (!modal.showModal) return;
 modal.id='book-zoom';
 modal.setAttribute('aria-label','Enlarged artwork');
 modal.innerHTML=`<div class="bz-tools">
 <div><button aria-label="Zoom out">−</button><output>100%</output><button aria-label="Zoom in">+</button><button>Fit</button></div>
 <div><button>Previous</button><button>Next</button><button class="bz-close" autofocus>Close</button></div></div>
 <div class="bz-pan" tabindex="0" role="region" aria-label="Enlarged picture. Scroll or drag to explore"><img draggable="false" alt=""></div>
 <div class="bz-caption" aria-live="polite"></div>`;
 const style=document.createElement('style');
 style.textContent=`
 .zoom-link{position:relative;display:block;cursor:zoom-in}
 .zoom-link:after,.bz-open{position:absolute;right:8px;bottom:8px;content:'⤢ Enlarge';background:#173b39;color:white;padding:7px 10px;border-radius:6px;font:600 14px/1.3 system-ui}
 .bz-open{position:static;display:block;margin:5px auto;border:0;min-height:44px;cursor:zoom-in}
 .bz-photo{position:relative}.waterway-views .bz-open{padding:2px 4px;font-size:12px}.cg07-title-image .bz-open{position:absolute;margin:0;bottom:10px;right:10px}
 html:has(#book-zoom[open]){overflow:hidden}
 #book-zoom{position:fixed;inset:0;box-sizing:border-box;width:100%;max-width:none;height:100vh;height:100dvh;max-height:none;border:0;background:#211e23;color:white;padding:0;margin:0;overflow:hidden}
 #book-zoom[open]{display:grid;grid-template-rows:auto minmax(0,1fr) auto}
 #book-zoom .bz-tools,#book-zoom .bz-tools div{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px}
 #book-zoom .bz-tools{padding:8px 4px}
 #book-zoom button,#book-zoom output{display:inline-grid;place-items:center;width:auto;min-width:44px;min-height:44px;box-sizing:border-box;margin:0;padding:4px 11px;font:600 15px system-ui;letter-spacing:normal;color:white;background:#39343e;border:1px solid #e6dddf;border-radius:7px;cursor:pointer;text-transform:none}
 #book-zoom output{border:0;background:none;min-width:64px;cursor:auto}
 #book-zoom button.bz-close{background:#563d57}
 #book-zoom button:disabled{opacity:.48;cursor:default}
 #book-zoom :focus-visible{outline:3px solid #ffde93;outline-offset:1px}
 #book-zoom .bz-pan{display:flex;overflow:auto;overscroll-behavior:contain;cursor:grab}
 #book-zoom .bz-pan img{display:block;flex:none;max-width:none;max-height:none;height:auto;margin:auto;padding:0;border:0;user-select:none;cursor:inherit}
 #book-zoom .bz-caption{font:15px/1.4 system-ui;color:white;text-align:center;overflow:auto;max-height:16dvh;padding:6px 12px max(8px,env(safe-area-inset-bottom))}
 @media print{#book-zoom,.bz-open,.zoom-link:after,.zoom-art:after,.expand{display:none!important}}`;
 document.head.append(style);
 document.body.append(modal);
 const [less,more,fit,prev,next,close]=modal.querySelectorAll('button');
 const pan=modal.querySelector('.bz-pan'), img=pan.querySelector('img'), caption=modal.querySelector('.bz-caption');
 let items=[],at=0,scale=1,opener,scrollTop,drag;
 function zoom(value){
   if(!img.naturalWidth)return;
   const x=(pan.scrollLeft+pan.clientWidth/2)/pan.scrollWidth;
   const y=(pan.scrollTop+pan.clientHeight/2)/pan.scrollHeight;
   scale=Math.min(5,Math.max(1,value));
   img.style.width=Math.min(pan.clientWidth,pan.clientHeight*img.naturalWidth/img.naturalHeight)*scale+'px';
   pan.scrollLeft=x*pan.scrollWidth-pan.clientWidth/2;
   pan.scrollTop=y*pan.scrollHeight-pan.clientHeight/2;
   modal.querySelector('output').textContent=scale*100+'%';
   less.disabled=scale===1;more.disabled=scale===5;
 }
 function display(index){
   if(index<0||index>=items.length)return;
   at=index;
   const item=items[at];
   prev.disabled=!at;next.disabled=at===items.length-1;
   scale=1;
   img.alt=item.alt;
   caption.textContent=(at+1)+' / '+items.length+'   '+item.caption;
   img.onload=()=>zoom(1);
   img.onerror=()=>{caption.textContent='Image unavailable. '+item.alt};
   img.src=item.src;
   if(img.complete) zoom(1);
 }
 function register(el,src,alt,description){
   const item={el,src,alt,caption:description||alt};
   el.setAttribute('aria-haspopup','dialog');
   el.addEventListener('click',e=>{
     if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button)return;
     e.preventDefault();
     opener=el;scrollTop=window.scrollY;
     items=gallery.filter(i=>i===item||i.el.getClientRects().length);
     modal.showModal();display(items.indexOf(item));close.focus();
   });
   gallery.push(item);
 }
 const gallery=[];
 const hero=document.querySelector('.hero');
 if(book==='poetry'&&hero){
   const b=document.createElement('button');b.className='expand';b.textContent='⤢ Enlarge';hero.append(b);
   register(b,getComputedStyle(hero).getPropertyValue('--moon').trim().slice(4,-1).replace(/["']/g,''),hero.dataset.artTitle || 'Releasing — Moonlit lagoon');
   hero.addEventListener('click',e=>{if(!e.target.closest('a,button'))b.click()});
 }
 const selector=book==='poetry'?'.cover img,.single-image img':book==='crystal'?'.cg07-title-art,figure img':'a[href] img,figure > img,header > img';
 const known=new WeakSet();
 function setup(){
   for(const photo of document.querySelectorAll(selector)){
     if(known.has(photo)||photo.closest('button,dialog,[role=button]')||!photo.getAttribute('src'))continue;
     known.add(photo);
     let el=photo.closest('a');
     const alt=photo.alt||'Illustration';
     if(el){
       if(!/\.(png|jpe?g|webp|gif|svg)([?#]|$)/i.test(el.href)||el.origin!==location.origin)continue;
       el.classList.add('zoom-link');
     }else if(book==='poetry'){
       el=document.createElement('button');el.className='zoom-art';photo.replaceWith(el);el.append(photo);
     }else{
       el=document.createElement('button');el.type='button';el.className='bz-open';el.textContent='⤢ Enlarge';
       let frame=photo.parentElement;
       if(frame.closest('.waterway-views')){frame=document.createElement('div');photo.replaceWith(frame);frame.append(photo)}
       frame.classList.add('bz-photo');
       photo.after(el);
       photo.style.cursor='zoom-in';
       photo.addEventListener('click',()=>el.click());
     }
     if(!el.hasAttribute('aria-label'))el.setAttribute('aria-label','Enlarge illustration — '+alt);
     register(el,el.href||photo.src,alt,photo.closest('figure')?.querySelector('figcaption')?.innerText.trim().replace(/\n+/g,' · '));
   }
 }
 setup();
 document.addEventListener('readingopened',setup);
 less.onclick=()=>zoom(scale-.5);more.onclick=()=>zoom(scale+.5);fit.onclick=()=>zoom(1);
 prev.onclick=()=>display(at-1);next.onclick=()=>display(at+1);
 close.onclick=()=>modal.close();
 modal.onclose=()=>{opener.focus({preventScroll:true});window.scrollTo({top:scrollTop,behavior:'instant'})};
 pan.onpointerdown=e=>{
   if(e.pointerType!=='mouse'||e.button)return;
   pan.setPointerCapture(e.pointerId);drag=[e.clientX+pan.scrollLeft,e.clientY+pan.scrollTop];
 };
 pan.onpointermove=e=>{if(drag){pan.scrollLeft=drag[0]-e.clientX;pan.scrollTop=drag[1]-e.clientY}};
 pan.onlostpointercapture=()=>drag=null;
 new ResizeObserver(()=>{if(modal.open)zoom(scale)}).observe(pan);
})();
