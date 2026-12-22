/* An exploded study of the museum, drawn from the four schematic plans.
   Low walls show gallery boundaries. This drawing is for the portfolio.
*/
window.drawMuseum = function drawMuseum(page, showPlan) {
  'use strict';
  const canvas = page.querySelector('#museum');
  const ctx = canvas.getContext('2d');
  const view = canvas.closest('.model');
  const labels = [...view.querySelectorAll('.level')];
  const homeAngle = -0.445, orange = '#fa4b00', graphite = '#50514e';
  const width = 2130, height = 1830;
  let angle = homeAngle, c, s, frame, scale, active = -1;
  const floors = [
    {
      floor: [[652,288],[902,288],[902,190],[1086,190],[1086,288],[1338,288],[1338,800],[652,800]],
      walls: [[652,340,817,340],[652,405,807,405],[807,405,838,438],[840,475,840,550],[839,565,803,682],[803,682,652,682],[1115,404,1282,404],[1115,404,1115,492],[1115,526,1115,585],[1115,585,1338,585],[735,750,735,800],[1210,750,1210,800]],
      stairs: [[995,265,132,150]], lift: [[886,303],[1104,303]],
      zones: [[675,430,120,190],[1182,436,117,97],[786,701,88,55],[1176,677,113,84]],
      posts: [[860,420,4,0,74],[1094,420,4,0,74],[685,370,4,42,0]],
      route: [[732,796],[732,695],[893,695],[893,296]]
    },
    {
      floor: [[115,849],[279,849],[279,718],[352,718],[352,576],[382,576],[382,371],[284,371],[284,464],[142,464],[142,325],[459,325],[459,574],[507,574],[507,331],[819,331],[819,190],[824,190],[824,118],[990,118],[990,220],[1103,220],[1103,288],[1200,288],[1200,223],[1253,223],[1253,258],[1376,258],[1376,572],[1548,572],[1548,696],[1751,696],[1751,940],[1519,940],[1519,652],[1112,652],[1112,710],[1078,710],[1078,850],[913,850],[913,710],[870,710],[870,652],[405,652],[405,781],[336,781],[336,980],[115,980]],
      walls:[[309,777,309,845],[382,371,429,371],[515,494,720,494],[786,494,883,494],[712,331,712,419],[718,481,718,530],[718,557,718,652],[638,580,638,652],[434,574,616,574],[684,574,776,574],[825,576,870,576],[790,651,790,624],[790,594,790,520],[888,333,888,252],[905,227,989,227],[955,227,955,298],[988,375,1087,375],[1087,375,1087,289],[888,417,1087,417],[888,417,888,514],[1087,417,1087,504],[1142,335,1367,335],[1258,260,1258,335],[1114,568,1231,568],[1279,568,1376,568],[1209,568,1209,625],[1306,568,1306,652],[1589,704,1589,938],[1657,701,1657,936],[1519,695,1548,695],[907,697,1078,697]],
      stairs:[[843,299],[1138,299],[844,531],[1138,531],[344,646],[1601,721],[995,603,90,69],[995,790,100,91]],
      lift:[[928,821],[1063,821],[855,549],[1118,688]],zones:[[134,884,166,57],[542,359,126,88],[567,504,111,40],[1191,386,140,128],[997,250,65,80],[857,135,93,64],[151,345,103,86],[1633,733,54,161]],
      posts:[[561,609,13,69,0],[527,348,6,62,0],[1151,389,3,0,59],[958,497,3,36,0]],
      route:[[928,821],[928,623],[773,623],[773,535],[847,535]]
    },
    {
      floor:[[130,799],[274,799],[274,719],[481,719],[481,652],[426,652],[426,601],[383,601],[383,441],[450,441],[450,252],[1420,252],[1420,441],[1481,441],[1481,601],[1385,601],[1385,720],[1599,720],[1599,835],[1760,835],[1760,983],[1576,983],[1576,796],[1037,796],[1037,872],[829,872],[829,796],[511,796],[511,764],[389,764],[389,983],[130,983]],
      walls:[[278,799,323,799],[388,730,388,781],[523,718,758,718],[780,718,823,718],[824,718,824,790],[451,344,738,344],[736,251,736,367],[677,443,798,443],[469,443,558,443],[579,443,636,443],[444,601,698,601],[749,601,826,601],[827,601,827,676],[1042,588,1042,676],[1042,601,1137,601],[1163,601,1386,601],[1041,724,1220,724],[1261,724,1385,724],[1220,724,1220,794],[1325,724,1325,796],[1490,723,1490,795],[1100,253,1100,357],[1100,393,1100,443],[1098,443,1200,443],[1230,443,1414,443],[857,441,821,475],[1006,440,1041,476],[821,572,858,607],[1007,607,1041,572],[821,476,821,493],[1041,476,1041,493],[865,825,1000,825]],
      stairs:[[308,755],[802,408],[1060,408],[803,633],[1063,633],[1635,820],[936,723,106,73],[937,837,119,46]],
      lift:[[795,636],[1023,816]],
      zones:[[157,843,161,106],[477,274,204,50],[487,367,163,53],[1195,282,189,133],[512,477,185,86],[1168,479,214,80],[1070,641,240,49],[1637,864,88,93]],
      posts:[[417,457,6,63,0],[416,579,6,63,0],[1110,457,6,62,0],[1110,580,6,62,0],[752,289,4,63,0],[547,738,5,61,0],[1080,740,7,63,0]],
      route:[[801,632],[1060,632],[1060,517],[1162,517],[1162,453]]
    },
    {
      floor:[[309,474],[752,474],[752,221],[824,221],[824,235],[1060,235],[1060,221],[1144,221],[1144,474],[1591,474],[1591,651],[1144,651],[1144,940],[1058,940],[1058,919],[824,919],[824,940],[752,940],[752,651],[309,651]],
      holes:[[[472,518],[783,518],[842,472],[842,332],[1031,332],[1031,462],[1088,518],[1421,518],[1421,598],[1094,598],[1025,651],[1025,826],[838,826],[838,656],[781,598],[472,598]]],
      walls:[[754,293,833,293],[834,293,834,370],[753,358,834,358],[1063,223,1063,321],[1063,321,1144,321],[1063,370,1144,370],[838,740,838,890],[1026,718,1026,890],[415,476,415,527],[415,610,415,650],[1481,477,1481,526],[1481,602,1481,650]],
      stairs:[[796,439],[1103,439],[798,685],[1105,685]],lift:[[780,681],[1083,906]],
      zones:[[331,497,61,124],[1498,499,70,109],[862,270,143,41],[865,847,138,50],[1082,244,41,60]],
      posts:[[526,505,5,54,0],[526,613,5,54,0],[1149,506,5,57,0],[1149,613,5,57,0],[809,718,4,0,46],[1059,718,4,0,46]],
      route:[[1204,503],[1527,503]]
    }
  ];
  function project(x,y,h=0,z=0) {
    // Register vertical transitions on the exploded drawing.
    const shifts=[[34,525],[0,0],[46,-97],[4,-147]];
    x+=shifts[z][0]-960; y+=shifts[z][1]-530;
    return [923+(x*c-y*s)*.922, [1350,1090,740,374][z]+(x*s+y*c)*.41-h];
  }
  const line=(pts,color=graphite,lw=1.8,fill=null,close=false)=>{
    ctx.beginPath();
    for (const p of pts) ctx.lineTo(...p);
    if(close)ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(color){ctx.lineWidth=lw;ctx.strokeStyle=color;ctx.stroke()}
  };
  function circ([x,y],r,fill,stroke,w=2){
    ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}
  }
  function render(){
    c=Math.cos(angle);s=Math.sin(angle);
    ctx.setTransform(scale,0,0,scale,0,0);
    ctx.clearRect(0,0,width,height);ctx.lineJoin='round';ctx.lineCap='round';
    const ink='#64665f', charcoal='#383934';
    const paths=[];
    ctx.setLineDash([7,10]);
    for(const [x,y,a,b] of [[803,690,1,3],[1105,692,1,3],[795,451,1,3],[1108,451,1,3],[291,788,1,2],[1636,808,1,2],[765,733,0,1],[1100,763,0,1]]){
      let top=project(x,y,0,b),base=project(x,y,0,a);line([top,[top[0],base[1]]],'#9b9c95',1.9);
    }
    ctx.setLineDash([]);
    floors.forEach((d,z)=>{
      const P=(x,y,h=0)=>project(x,y,h,z);
      const ring=(p,h=0)=>p.map(v=>P(...v,h));
      const outline=p=>p.map((pt,i)=>[...pt,...p[(i+1)%p.length]]);
      const rect=(x,y,w,b)=>[[x,y],[x+w,y],[x+w,y+b],[x,y+b]];
      const rims=[d.floor,...(d.holes||[])];
      const rimEdges=rims.flatMap(outline);
      const plane=(h)=>{ctx.beginPath();for(const poly of rims){const pts=ring(poly,h);ctx.moveTo(...pts[0]);for(const p of pts.slice(1))ctx.lineTo(...p);ctx.closePath()}};
      ctx.save();
      ctx.shadowColor='rgba(33,31,23,.23)'; ctx.shadowBlur=scale*48;ctx.shadowOffsetY=scale*34;
      plane(-25);ctx.fillStyle='#979891';ctx.fill('evenodd');ctx.restore();
      const sort=(a,b)=>((a[0]+a[2]-b[0]-b[2])*s+(a[1]+a[3]-b[1]-b[3])*c);
      function face([x,y,u,v],lo,hi,w=1.7) {
        const a=P(x,y,lo),b=P(u,v,lo);
        const shade=Math.abs(a[0]-b[0])/Math.max(1,Math.hypot(x-u,y-v));
        const val=Math.round(116+shade*77);
        line([a,b,P(u,v,hi),P(x,y,hi)],ink,w,'rgb('+val+','+(val+1)+','+(val-4)+')',true);
      }
      for(const edge of rimEdges.sort(sort))face(edge,-26,0);
      plane(0); ctx.fillStyle=active===z?'#ffe9dd':'#fafaf8';ctx.fill('evenodd');
      ctx.save();ctx.clip('evenodd');
      for(let i=0;i<1900;i+=48)line([P(i,0),P(i,1060)],'#d7d8d3',1.1);
      for(let i=0;i<1080;i+=48)line([P(0,i),P(1850,i)],'#d7d8d3',1.1);
      for(const [x,y,w,b] of d.zones){
        line(ring(rect(x,y,w,b)),'#aaaba4',1.5,'#e5e6e1',true);
        for(let k=5;k<w;k+=11)line([P(x+k,y),P(x+k,y+b)],'#c9cac4',1.3);
      }
      for(const [x,y,w=61,b=58] of d.stairs){
        line(ring(rect(x-w/2,y-b/2,w,b)),ink,2,'white',true);
        for(let j=1;j<=9;j++)line([P(x-w/2,y-b/2+j*b/10),P(x+w/2,y-b/2+j*b/10)],ink,1.8);
        line([P(x,y-b/2),P(x,y+b/2)],charcoal,3);
      }
      if(z===2){
        for(const r of [88,72])line(Array.from({length:60},(_,i)=>P(934+r*Math.cos(i*Math.PI/30),521+r*Math.sin(i*Math.PI/30))),'#989a96',2,null,true);
      }
      // Shallow shadows cast inside the plan.
      for(const [x,y,u,v] of [...rimEdges,...d.walls])line([P(x,y),P(u,v),P(u+20,v+25),P(x+20,y+25)],null,0,'rgba(63,66,60,.12)',true);
      ctx.restore();
      for (const [x,y] of d.lift) {
        const box=rect(x-16,y-19,32,38);
        for(const e of outline(box).sort(sort))face(e,0,20);
        line(ring(box,20),ink,2,'#f2f3eb',true);
        line([P(x-16,y-19,20),P(x+16,y+19,20)],ink,2);
        line([P(x+16,y-19,20),P(x-16,y+19,20)],ink,2);
      }
      for(const [x,y,count,dx,dy] of d.posts)for(let i=0;i<count;i++){
        const X=x+i*dx,Y=y+i*dy;
        line([P(X,Y),P(X,Y,18)],'#767771',8);circ(P(X,Y,18),4,'#fcfcfa',ink,1.2);
      }
      function wall([x,y,u,v],h){
        const dx=u-x,dy=v-y,L=Math.max(1,Math.hypot(dx,dy)),a=dy/L*7,b=-dx/L*7;
        face([x,y,u,v],0,h,1.45);
        line([P(x,y,h),P(u,v,h),P(u+a,v+b,h),P(x+a,y+b,h)],'#555750',1.5,'#fdfdfd',true);
        line([P(x+a,y+b,h),P(x+a,y+b),P(x,y)],ink,1.1);
      }
      for(const edge of [...rimEdges,...d.walls].sort(sort))wall(edge,d.walls.includes(edge)?23:32);
      paths.push(ring(d.route,12));
      const right=ring(d.floor).sort((a,b)=>b[0]-a[0])[0];
      const y=[1547,1122,747,356][z], a=[Math.min(1810,right[0]+12),right[1]-8];
      line([a,[Math.min(1825,a[0]+48),y],[1850,y]],'#8c8e89',1.65);
      circ(a,5.6,active===z?orange:charcoal);
      labels[z].style.top=(y/height*100)+'%';
    });
    const route=paths.flat();
    line(route,'rgba(255,255,255,.95)',19);
    line(route,orange,12.5);
    for (const p of paths.slice(1))circ(p[0],13,'#fff',orange,6);
    const first=route[0],last=route[route.length-1];
    circ(first,46,'rgba(255,74,0,.16)');circ(first,27,'white',orange,7);circ(first,14,orange);
    const [x,y]=last;
    ctx.save();ctx.translate(x,y);
    ctx.fillStyle=orange;ctx.beginPath();ctx.moveTo(0,0);
    ctx.bezierCurveTo(-10,-14,-44,-48,-44,-78);ctx.arc(0,-78,44,Math.PI,Math.PI*2);ctx.bezierCurveTo(44,-48,10,-14,0,0);
    ctx.fill();circ([0,-78],16,'white');ctx.restore();
  }
  const draw=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(render)};
  function resize(){
    const w=canvas.clientWidth;
    scale=Math.min(2.2,Math.max(.45,w*Math.max(2,devicePixelRatio)/width));
    canvas.width=width*scale;canvas.height=height*scale;draw();
  }
  let startX,origin,dragId;
  function rotate(next){angle=next;view.classList.toggle('moved',Math.abs(angle-homeAngle)>.01);draw()}
  canvas.addEventListener('pointerdown', e=>{
    if(!e.isPrimary||e.button!==0)return;
    dragId=e.pointerId;startX=e.clientX;origin=angle;canvas.setPointerCapture(dragId);
  });
  canvas.addEventListener('pointermove', e=>{
    if(e.pointerId===dragId)rotate(origin+(e.clientX-startX)*5.2/canvas.clientWidth);
  });
  canvas.addEventListener('lostpointercapture',()=>dragId=null);
  canvas.addEventListener('keydown', e=>{
    if(!['ArrowLeft','ArrowRight','Home'].includes(e.key))return;
    e.preventDefault();rotate(e.key==='Home'?homeAngle:angle+(e.key==='ArrowLeft'?-.16:.16));
  });
  view.querySelector('.reset').onclick=()=>{rotate(homeAngle);canvas.focus({preventScroll:true})};
  labels.forEach((el,i)=>{
    el.onmouseenter=()=>{active=i;draw()};
    el.onmouseleave=()=>{active=-1;draw()};
    el.onclick=()=>showPlan(i);
  });
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  return () => observer.disconnect();
};
