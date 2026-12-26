(()=>{
 const style=document.createElement('style')
 style.textContent=`
 .zoom-link{position:relative;display:block;cursor:zoom-in}
 .zoom-link:after{content:'⤢ Enlarge';position:absolute;right:8px;bottom:8px;padding:5px 9px;line-height:1.3;background:#173b39;color:white;border-radius:5px;font:600 13px/1.3 system-ui;pointer-events:none}
 #image-viewer{box-sizing:border-box;position:fixed;inset:0;margin:auto;border:0;padding:12px;background:#fffdf7;color:#153b39;border-radius:10px;width:min(96vw,1250px);max-height:94dvh;overflow:auto}
 #image-viewer::backdrop{background:rgba(10,26,25,.85)}
 #image-viewer .zoom-heading{display:flex;justify-content:space-between;align-items:center;gap:10px;font:600 16px/1.4 system-ui;padding:0 0 8px}
 #image-viewer button{border-radius:6px;border:1px solid #a3b9b4;background:#153b39;color:white;padding:8px 14px;cursor:pointer;min-height:44px;font:600 14px system-ui}
 #image-viewer img{display:block;object-fit:contain;max-width:100%;max-height:78dvh;width:auto;height:auto;margin:auto}
 .home-grid .card>h3 a{color:inherit;text-decoration:underline;text-underline-offset:3px}
 `
 document.head.append(style)
 const dlg=document.createElement('dialog');dlg.id='image-viewer';dlg.setAttribute('aria-labelledby','image-viewer-title')
 dlg.innerHTML='<div class="zoom-heading"><span id="image-viewer-title">Enlarged image</span><button type="button" autofocus>Close ×</button></div><img alt="">'
 document.body.append(dlg)
 const close=dlg.querySelector('button'),pic=dlg.querySelector('img')
 let opener=null,scrollX=0,scrollY=0
 close.addEventListener('click',()=>dlg.close())
 dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()})
 dlg.addEventListener('close',()=>{
  pic.removeAttribute('src');if(opener?.isConnected)opener.focus({preventScroll:true});window.scrollTo(scrollX,scrollY);opener=null
 })
 const imageRef=a=>a && /\.(?:webp|png|jpg|jpeg|gif|svg)(?:[?#].*)?$/i.test(a.getAttribute('href')||'') && a.querySelector('img') && a.origin===location.origin
 function decorate(root){
  for(const a of root.querySelectorAll('a[href]'))if(imageRef(a)&&!a.classList.contains('zoom-link')){
   a.classList.add('zoom-link');a.title='Enlarge image';if(!a.getAttribute('aria-label'))a.setAttribute('aria-label','Enlarge image: '+(a.querySelector('img').alt||'illustration'))
  }
  if(document.body.dataset.zoomHome)for(const img of root.querySelectorAll('main img')){
   if(img.closest('a,button'))continue
   const a=document.createElement('a');a.href=img.getAttribute('src');img.before(a);a.append(img);a.className='zoom-link';a.setAttribute('aria-label','Enlarge image: '+(img.alt||'illustration'));a.title='Enlarge image'
  }
 }
 decorate(document)
 document.addEventListener('readingopened',()=>decorate(document))
 const panel=document.getElementById('panel')
 if(panel)new MutationObserver(()=>decorate(panel)).observe(panel,{childList:true,subtree:true})
 document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  const a=e.target.closest('a[href]');if(!imageRef(a)||typeof dlg.showModal!=='function')return
  e.preventDefault();opener=a;scrollX=window.scrollX;scrollY=window.scrollY
  pic.alt=a.querySelector('img').alt;pic.src=a.href;dlg.showModal();close.focus()
 })
})()
