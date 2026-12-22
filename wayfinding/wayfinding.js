/* Standalone and Swup entry point. All listeners belong to this page. */
window.initWayfindingPage = function initWayfindingPage() {
  const page = document.querySelector('.wayfinding-page');
  if (!page) return () => {};
  if (page.disposeWayfinding) return page.disposeWayfinding;
  const one = selector => page.querySelector(selector);
  const all = selector => [...page.querySelectorAll(selector)];
  const events = new AbortController();
  function listen(target,name,handler) {
    target.addEventListener(name,handler,{signal:events.signal,passive:true});
  }

  const dialog = one('.viewer');
  const pan = one('.pan');
  const image = pan.querySelector('img');
  const zoom = one('.magnify');
  function zoomImage() {
    const big=pan.classList.toggle('big');
    zoom.textContent=big?'Zoom out':'Zoom in';
    pan.scrollTo(big?(pan.scrollWidth-pan.clientWidth)/2:0,0);
  }
  function show(src,title,alt=title,portrait=false) {
    image.src=src;
    image.alt=alt;
    pan.classList.remove('big');
    pan.classList.toggle('portrait',portrait);
    one('#image-title').textContent=title;
    zoom.textContent='Zoom in';
    dialog.showModal();
    pan.scrollTo(0,0);
    one('.close').focus({preventScroll:true});
  }
  listen(one('.close'),'click',()=>dialog.close());
  listen(zoom,'click',zoomImage);
  listen(image,'click',zoomImage);
  all('[data-zoom]').forEach(btn=>{
    const img=btn.querySelector('img');
    const title=btn.closest('figure').querySelector('figcaption').firstChild.textContent.replace(' ↗','');
    listen(btn,'click',()=>show(img.src,title,img.alt,img.naturalHeight>img.naturalWidth));
  });
  const plans = ['Entry Hall','Lower Level','Main Level','Balcony Level'];
  const stopMuseum=window.drawMuseum(page,i=>{
    const path='wayfinding/images/'+plans[i].toLowerCase().replace(' ','-')+'.webp';
    show(path,plans[i],plans[i]+' floor plan from the museum prototype');
  });
  const articles=all('.observations article'), sheets=all('.sheet');
  let current=-1;
  function turnTo(index) {
    if (index===current) return;
    current=index;
    sheets.forEach((sheet,i)=>{
      sheet.classList.toggle('current',i===index);
      sheet.inert=i!==index;
      sheet.setAttribute('aria-hidden',i!==index);
    });
  }
  const trees=all('.tree').map((tree,i)=>{
    const open=document.createElement('button'), chart=tree.querySelector('.chart');
    const map=window.drawDecisionMap(chart,i===1);
    const title=i?'Mobile decision map':'Kiosk decision map';
    open.setAttribute('aria-label','View the complete '+title.toLowerCase());
    open.className='open-tree';
    chart.append(open);
    listen(open,'click',()=>show(map.source,title));
    return {tree,map};
  });

  // Same entrance timing as the surrounding project pages.
  const reveal = new IntersectionObserver(entries=>{
    for(const entry of entries) if(entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      reveal.unobserve(entry.target);
    }
  },{threshold:.12,rootMargin:'0px 0px -8% 0px'});
  all('[data-reveal]').forEach(el=>reveal.observe(el));
  const scenes=all('.scene').map(el=>({
    el,copy:el.querySelector('.copy'),visual:el.querySelector('.visual'),
    map:trees.find(item=>el.contains(item.tree))?.map
  }));
  const problem=one('.problem'),before=one('.before'),after=one('.after');
  const shortcut=one('.shortcut'),walk=one('.walk'),turns=one('.turns');
  const motion=matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 550px)');
  const clamp=t=>Math.min(1,Math.max(0,t));
  const ramp=(p,a,b)=>clamp((p-a)/(b-a));
  function appear(el,opacity,y=0) {
    const visible=opacity>.001;
    el.style.opacity=opacity;
    el.style.visibility=visible?'visible':'hidden';
    el.style.transform=y?'translateY('+y+'px)':'none';
    if(el.inert===visible) el.inert=!visible;
  }
  let frame=0;
  function update() {
    frame=0;
    const h=innerHeight;
    const rects=articles.map(el=>el.getBoundingClientRect());
    const measures=[...scenes.map(s=>s.el),problem].map(el=>el.getBoundingClientRect());
    const distances=rects.map(r=>Math.abs(r.top+r.height/2-h*.52));
    turnTo(distances.indexOf(Math.min(...distances)));
    if (!motion.matches) return;
    const progress=r=>clamp(-r.top/Math.max(1,r.height-h));
    scenes.forEach(({el,copy,visual,map},i)=>{
      const rect=measures[i];
      if (map) {
        // Scrolling only changes the scene. Once the diagram appears,
        // its branches keep drawing even if the reader stops scrolling.
        const showing = rect.top <= -h * .27;
        el.classList.toggle('show-tree',showing);
        copy.inert = showing;
        visual.inert = !showing;
        if (showing && rect.bottom > h * .24) map.play();
        return;
      }
      const p=progress(rect);
      const out=ramp(p,.26,.49);
      const enter=ramp(p,.44,.67);
      appear(copy,1-out,-18*out);
      appear(visual,enter,20*(1-enter));
    });
    const p=progress(measures[scenes.length]);
    const change=ramp(p,.22,.4);
    const second=ramp(p,.37,.54);
    appear(before,1-change,-18*change);
    appear(after,second,20*(1-second));
    shortcut.style.opacity=1-change;
    turns.style.opacity=ramp(p,.38,.55);
    walk.style.strokeDashoffset=1-ramp(p,.49,.86);
  }
  function request() {if(!frame) frame=requestAnimationFrame(update)}
  function layout() {
    page.classList.toggle('motion',motion.matches);
    [...scenes.map(s=>s.el),problem].forEach(el=>el.classList.toggle('motion-stage',motion.matches));
    if(!motion.matches) {
      for(const {copy,visual,map} of scenes) {
        if (map) {
          copy.inert=false;
          visual.inert=false;
          map.finish();
        } else {
          appear(copy,1);appear(visual,1);
        }
      }
      appear(before,1);appear(after,1);
      turns.style.opacity=1;walk.style.strokeDashoffset=0;
    }
    update();
  }
  listen(window,'scroll',request);
  listen(window,'resize',request);
  listen(window,'pageshow',request);
  listen(motion,'change',layout);
  layout();
  page.disposeWayfinding=()=>{
    events.abort();
    if(dialog.open)dialog.close();
    cancelAnimationFrame(frame);
    reveal.disconnect();
    trees.forEach(({map})=>map.dispose());
    stopMuseum();
    delete page.disposeWayfinding;
  };
  return page.disposeWayfinding;
};
