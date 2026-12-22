/* Redrawn from the Kiosk WireFrame whiteboard. Each row has an incoming
   connector and a label layer. Each map plays once on its own clock.
   The expanded view always contains the complete diagram. */
window.drawDecisionMap = function drawDecisionMap(container, mobile) {
  const ns = 'http://www.w3.org/2000/svg';
  const colors = {start:'#e4ebff', plan:'#ffbdb4', pink:'#ffe1dc', way:'#fff0bf', pale:'#fff5d9', amenity:'#e3f1ec', note:'#c9fb80'};
  function add(tag, attrs, parent) {
    const n = document.createElementNS(ns,tag);
    for (const [key,val] of Object.entries(attrs)) n.setAttribute(key,val);
    parent.append(n);
    return n;
  }
  const svg = add('svg',{viewBox:'0 0 1480 700',xmlns:ns,role:'img','aria-label': mobile ?
    'Early mobile flow. Resume a plan or find a starting point using the last stop, a known exhibit, or a landmark on the current floor.' :
    'Early kiosk flow. Pick interests and review a plan, or choose a destination and route preference. Both paths lead to the phone.'},container);
  const routes = add('g',{stroke:'#7c8077','stroke-width':1.15,fill:'none','stroke-linejoin':'round','stroke-linecap':'round'},svg);
  const boxes = add("g",{"font-family":"Helvetica Neue,Arial,sans-serif",fill:"#23241f","text-anchor":"middle"},svg);
  const layers = [];
  const seq = (el,step,line=false) => {
    layers.push({el, step, line, last:-1});
    return el;
  };
  const nodes = {};
  function note(id,x,y,w,h,color,title,step,sz=17) {
    const group = seq(add('g',{transform:'translate('+x+' '+y+')'},boxes),step);
    nodes[id]={x,y,w,h};
    add('rect',{x:-w/2,y:-h/2,width:w,height:h,rx:2,fill:colors[color],stroke:'#514f42','stroke-opacity':.26,'stroke-width':1},group);
    const lines = title.split('|'), gap=sz*1.13;
    lines.forEach((t,i)=>{
      add('text',{x:0,y:gap*(i-(lines.length-1)/2)+sz*.34,'font-size':sz},group).textContent=t;
    });
  }
  function line(d,step) {
    seq(add('path',{d,pathLength:1,'stroke-dasharray':'1 1'},routes),step,true);
  }
  function connect(from,to,step,at) {
    const a=nodes[from],b=nodes[to], end=b.y-b.h/2, start=a.y+a.h/2;
    const mid=at??(start+end)/2;
    line('M'+a.x+' '+start+' V'+mid+' H'+b.x+' V'+end,step);
  }
  function split(root,items,step,at) {
    items.forEach(id=>connect(root,id,step,at));
  }
  function merge(items,root,step,at) {
    items.forEach(id=>connect(id,root,step,at));
  }
  if (!mobile) {
    note('k',740,42,218,60,'start','Kiosk',0,29);
    note('p',335,132,225,56,'plan','Plan your visit',1,22);
    note('w',1080,132,225,56,'way','Find your way',1,22);
    split('k',['p','w'],1,88);
    note('n',1190,41,436,70,'note','Keep a back button on every screen.|Show closures and timed events.|Reset the kiosk when the visitor leaves.',1.6,16);
    line('M849 42H972',1.6);
    note('r',335,216,256,50,'pink','Recommend exhibits',2,18);
    note('l',1080,216,342,50,'pale','Use the kiosk as the starting point',2,18);
    connect('p','r',2);connect('w','l',2);
    const cats=['Family|Favorites','The Human|Experience','Space &|Innovation','Earth &|Environment','Transportation|& Engineering','Must-Sees'];
    const ids = cats.map((title,i)=>{
      const k='c'+i;
      note(k,[56,164,272,382,503,620][i],315,[100,102,101,110,122,98][i],66,'pink',title,3+i*.055,15);
      return k;
    });
    split('r',ids,3);
    note('it',335,420,290,54,'pink','A personalized route for the day',4.25,17);
    merge(ids,'it',4.25,372);
    note('rv',335,517,252,54,'pink','Review, save or remove stops',5.4,17);
    note('qr',335,651,300,56,'plan','Scan to take the plan with you',7,18);
    connect('it','rv',5.4);connect('rv','qr',7);
    const types=['Exit','Parking','Exhibit','Amenities'];
    types.forEach((t,i)=>note('d'+i,[756,912,1080,1325][i],315,[110,132,136,168][i],56,i===3?'amenity':'way',t,3+.07*i,19));
    split('l',['d0','d1','d2','d3'],3);
    note('park',912,408,154,58,'pale','A, B, C or|skip this step',4,16);
    note('ex',1080,408,158,58,'pale','Type a name,|select an exhibit',4,16);
    note('wc',1219,408,100,58,'amenity','Restrooms',4,16);
    note('coat',1325,408,100,58,'amenity','Coat check',4,16);
    note('food',1430,408,88,58,'amenity','Food',4,16);
    connect('d1','park',4);connect('d2','ex',4);
    split('d3',['wc','coat','food'],4);
    note('a',1080,501,294,50,'pale','Would you like an accessible route?',5,16);
    merge(['d0','park','ex','wc','coat','food'],'a',5,456);
    note('an',1347,506,204,60,'note','If yes, take the elevator|between floors.',5.2,16);
    line('M1227 501H1245',5.2);
    note('dir',1080,577,230,46,'pale','Show the route',6,17);
    note('scan',1080,651,299,56,'way','Scan for directions on the phone',7,18);
    connect('a','dir',6);connect('dir','scan',7);
  } else {
    note('m',740,42,218,60,'start','Mobile',0,29);
    note('p',332,132,215,56,'plan','My plan',1,22);
    note('w',1070,132,225,56,'way','Find your way',1,22);
    split('m',['p','w'],1,88);
    note('back',403,40,330,60,'note','Keep “Back” and “I’m lost”|within reach.',1.5,17);
    line('M631 40H568',1.5);
    ['Start visit','Continue visit','Complete stop'].forEach((s,i)=>note('s'+i,140+i*192,233,178,52,'pink',s,2+.09*i,18));
    split('p',['s0','s1','s2'],2);
    note('first',140,332,194,64,'pink','Directions to|the first stop',3,18);
    note('stop',395,332,220,64,'pink','Show the current stop',3,18);
    connect('s0','first',3);merge(['s1','s2'],'stop',3,280);
    note('next',332,438,254,50,'pink','Continue to the next stop',4,18);
    merge(['first','stop'],'next',4);
    note('ticket',130,545,225,68,'note','Does the exhibit need|a separate ticket?',4.4,17);
    line('M205 438H130V511',4.4);
    note('scan',449,545,282,68,'note','Start from the kiosk where|the visitor scanned the code.',4.7,17);
    line('M332 463V486H449V511',4.7);
    note('here',1070,233,270,54,'way','Where are you now?',2,21);
    connect('w','here',2);
    note('new',921,322,236,56,'pale','Start from a new location',3,18);
    note('last',1220,322,255,56,'pale','Start from my last stop',3.2,18);
    split('here',['new','last'],3);
    note('n',1335,157,238,112,'note','Keep My Plan available.|If someone goes off track,|how can I update the plan|without losing it?',2.3,16.5);
    line('M1205 233H1335V213',2.3);
    note('name',782,409,188,52,'pale','I know the exhibit',4,18);
    note('unsure',1144,409,185,52,'way','I’m not sure',4.3,19);
    split('new',['name','unsure'],4);
    note('where',782,492,197,52,'pale','Where are you going?',5,17);
    note('go',782,578,190,54,'pale','Get directions',6,18);
    connect('name','where',5);connect('where','go',6);
    note('fl',1144,492,240,52,'pale','Which level are you on?',5,18);
    connect('unsure','fl',5);
    const levels=['Entry Hall','Lower','Main','Balcony'];
    levels.forEach((s,i)=>note('fl'+i,950+i*131,572,119,50,'pale',s,6+.06*i,17));
    split('fl',['fl0','fl1','fl2','fl3'],6);
    note('see',1144,655,460,64,'way','What can you see?|Pick a nearby landmark or look up an exhibit.',7,18);
    merge(['fl0','fl1','fl2','fl3'],'see',7,610);
  }
  function update(value) {
    const p=value*7.65;
    for (const layer of layers) {
      const t=Math.max(0,Math.min(1,(p-layer.step+(layer.line ? .56 : 0))/.64));
      if (t===layer.last) continue;
      layer.last=t;
      if (layer.line) layer.el.setAttribute('stroke-dashoffset',1-t);
      else layer.el.setAttribute('opacity',t);
    }
  }
  const full=svg.cloneNode(true);
  const source = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(full)],{type:'image/svg+xml'}));
  let animation = 0, played = false;
  const duration = 4200;
  update(0);

  function play() {
    if (played) return;
    played = true;
    const start = performance.now() + 220;
    function draw(now) {
      const elapsed = Math.max(0, now - start);
      update(Math.min(1, elapsed / duration));
      if (elapsed < duration) animation = requestAnimationFrame(draw);
    }
    animation = requestAnimationFrame(draw);
  }

  function finish() {
    cancelAnimationFrame(animation);
    played = true;
    update(1);
  }

  function dispose() {
    cancelAnimationFrame(animation);
    URL.revokeObjectURL(source);
    container.replaceChildren();
  }
  return {play,finish,source,dispose};
};
