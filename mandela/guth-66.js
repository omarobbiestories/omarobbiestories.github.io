/* The same article is present in the book and cloned by the Explorer. */
(() => {
  const initialise = root => {
    if (!root || root.dataset.ready) return
    root.dataset.ready = 'true'
    const el = name => root.querySelector('#g66-' + name)
    const frame = root.querySelector('.frame')
    const descriptions = root.querySelectorAll('.printSteps p')
    const buttons = root.querySelectorAll('button[data-step]')
    for (const button of buttons) {
      button.onclick = () => {
        const step = button.dataset.step
        frame.dataset.stage = step
        for (const other of buttons) other.setAttribute('aria-pressed',String(other===button))
        el('steptext').replaceChildren(...descriptions[step].cloneNode(true).childNodes)
      }
    }
    const slider = el('size')
    function drawCurve(){
      const k = Math.pow(20,slider.value/100), r = 194*k
      const arc = (dy=0) => Array.from({length:181},(_,i)=>{
        const x=i*2-180, y=63+dy+r-Math.sqrt(r*r-x*x)
        return (i?'L':'M')+(240+x)+' '+y.toFixed(2)
      }).join(' ')
      el('balloon').setAttribute('d',arc()+'L420 215H60Z')
      el('arc').setAttribute('d',arc())
      const lines=Array.from({length:13},(_,n)=>{
        const x=(n-6)*29,y=r-Math.sqrt(r*r-x*x)
        return 'M'+(240+x)+' '+(63+y)+'L'+(240+x*(1-(164-y)/(r-y)))+' 227'
      })
      el('grids').setAttribute('d',[24,48,72,96,120,144].map(arc).join(' ')+lines.join(' '))
      el('scale').textContent=k.toFixed(1)+'×'
      slider.setAttribute('aria-valuetext',k.toFixed(1)+' times the starting radius')
    }
    slider.oninput=drawCurve
    drawCurve()
    const dlg=root.querySelector('dialog'), box=dlg.querySelector('.dimg')
    const zoomButton=dlg.querySelector('.zoom66'), close=dlg.querySelector('.close66')
    const setZoom=zoom=>{
      box.classList.toggle('big',zoom)
      zoomButton.textContent=zoom?'Fit image':'Zoom in'
      box.scrollTop=box.scrollLeft=0
    }
    for(const button of root.querySelectorAll('[data-image]')){
      button.onclick=()=>{
        const image=root.querySelector('#'+button.dataset.image)
        if (!dlg.showModal){ window.open(image.src,'_blank','noopener');return }
        const big=box.querySelector('img')
        big.src=image.src
        big.alt=image.alt
        dlg.querySelector('.dCaption').textContent=button.dataset.desc || image.alt
        setZoom(false)
        dlg.showModal()
        close.focus()
      }
    }
    close.onclick=()=>dlg.close()
    zoomButton.onclick=()=>setZoom(!box.classList.contains('big'))
    dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()})
  }
  initialise(document.getElementById('alan-guth'))
  document.addEventListener('readingopened',e=>initialise(e.target.querySelector('#alan-guth')))
  let closed=[]
  addEventListener('beforeprint',()=>{
    closed=Array.from(document.querySelectorAll('#alan-guth details:not([open])'))
    for(const d of closed)d.open=true
  })
  addEventListener('afterprint',()=>{for(const d of closed)d.open=false;closed=[]})
})()
