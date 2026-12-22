// ---------- world map with real coastlines; one pin per real city ----------
const RCW={x:0,y:0,z:300};
const rcMx=lon=>lon*Math.PI/180,rcMy=lat=>-Math.log(Math.tan(Math.PI/4+lat*Math.PI/360));
// first view: the part of the world around the player's newest open level (far cities are reached with the arrow pills at the edge)
function rcWorldFit(f=0){const L=RC_CITIES.filter(l=>Math.abs(l.lon-RC_CITIES[f].lon)<60);let a=1e9,b=-1e9,c=1e9,d=-1e9;L.forEach(l=>{a=Math.min(a,rcMx(l.lon));b=Math.max(b,rcMx(l.lon));c=Math.min(c,rcMy(l.lat));d=Math.max(d,rcMy(l.lat))});RCW.x=(a+b)/2;RCW.y=(c+d)/2;return[b-a,d-c]}
// opts: {open:n levels open, info:i=>'' small line, mine:i=>bool, pick:i=>{}}
function rcWorld(cv,opts){const draw=()=>{const W=cv.clientWidth||320,H=cv.clientHeight||300,dpr=Math.min(2,devicePixelRatio||1);if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=W*dpr;cv.height=H*dpr}
  const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);const S=(lon,lat)=>[W/2+(rcMx(lon)-RCW.x)*RCW.z,H/2+(rcMy(lat)-RCW.y)*RCW.z];
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#5fd0ff');g.addColorStop(1,'#2f9be8');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=2;x.lineCap='round';for(let lo=-180;lo<180;lo+=7)for(let la=-50;la<70;la+=6){const o=((lo*7+la*13)%5+5)%5;const[px,py]=S(lo+o,la+o*.6);if(px<-20||py<-20||px>W+20||py>H+20)continue;x.beginPath();x.arc(px,py,5,Math.PI*1.15,Math.PI*1.85);x.stroke()}
  const paths=RC_LAND.map(p=>{const pa=new Path2D();for(let i=0;i<p.length;i+=2){const[px,py]=S(p[i],p[i+1]);i?pa.lineTo(px,py):pa.moveTo(px,py)}pa.closePath();return pa});
  x.lineJoin='round';x.strokeStyle='#f6e3a8';x.lineWidth=Math.max(3,RCW.z/70);paths.forEach(p=>x.stroke(p));x.fillStyle='#86d160';paths.forEach(p=>x.fill(p));x.strokeStyle='rgba(47,125,60,.5)';x.lineWidth=1;paths.forEach(p=>x.stroke(p));
  const pts=RC_CITIES.map(l=>S(l.lon,l.lat));
  x.setLineDash([3,11]);x.lineWidth=6;x.strokeStyle='#fff6d6';x.beginPath();pts.forEach(([px,py],i)=>{if(!i)return x.moveTo(px,py);const[qx,qy]=pts[i-1],dx=px-qx,dy=py-qy;x.quadraticCurveTo((px+qx)/2-dy*.18,(py+qy)/2+dx*.18,px,py)});x.stroke();x.setLineDash([]);
  x.textAlign='center';x.textBaseline='middle';cv._hits=[];const busy=[];
  RC_CITIES.forEach((l,i)=>{const[px,py]=pts[i];const open=i<opts.open,mine=opts.mine&&opts.mine(i),r=open?20:16;
    x.fillStyle='rgba(29,53,87,.25)';x.beginPath();x.ellipse(px,py+r*.9,r*.9,r*.3,0,0,7);x.fill();
    if(mine){x.fillStyle='rgba(255,210,63,.5)';x.beginPath();x.arc(px,py,r+8,0,7);x.fill()}
    x.fillStyle=open?l.col:'#dfe6ee';x.strokeStyle='#1d3557';x.lineWidth=3;x.beginPath();x.arc(px,py,r,0,7);x.fill();x.stroke();
    x.fillStyle=open?'#fff':'#1d3557';x.font=`700 ${open?17:14}px Fredoka,sans-serif`;x.fillText(i+1,px,py+1);
    if(!open){x.save();x.translate(px+r*.8,py-r*.75);x.scale(.7,.7);x.fillStyle='#1d3557';x.beginPath();x.roundRect(-8,-3,16,13,3);x.fill();x.strokeStyle='#1d3557';x.lineWidth=3.5;x.beginPath();x.arc(0,-4,5.5,Math.PI,0);x.stroke();x.restore()}
    x.font='700 13px Fredoka,sans-serif';const t=l.n,tw=x.measureText(t).width+16,pl=l.lbl||'right';const bx=pl==='right'?px+r+5:pl==='left'?px-r-5-tw:px-tw/2,by=pl==='below'?py+r+5:pl==='above'?py-r-27:py-11;
    x.fillStyle=open?'#ffd23f':'#fff';x.strokeStyle='#1d3557';x.lineWidth=2.5;x.beginPath();x.roundRect(bx,by,tw,22,11);x.fill();x.stroke();x.fillStyle='#1d3557';x.fillText(t,bx+tw/2,by+11.5);
    cv._hits.push({i,x:px,y:py,r:r+12});busy.push([px-r,py-r,r*2,r*2],[bx,by,tw,22])});
  // a city outside the picture: an arrow pill at that edge, tap it to go there
  for(const s of[-1,1]){let b=-1,m=1e9;pts.forEach(([px],i)=>{const o=s<0?-px:px-W;if(o>0&&o<m){m=o;b=i}});if(b<0)continue;
    const l=RC_CITIES[b],t=s<0?`◀ ${b+1} ${l.n}`:`${b+1} ${l.n} ▶`;x.font='700 13px Fredoka,sans-serif';const tw=x.measureText(t).width+18,bx=s<0?6:W-6-tw,y0=Math.max(8,Math.min(H-34,pts[b][1]-13));
    let by=y0;for(let k=0;k<30;k++){const y=y0+(k%2?-1:1)*Math.ceil(k/2)*12;if(y<8||y>H-34)continue;if(!busy.some(([a,c,w,h])=>a<bx+tw+4&&a+w>bx-4&&c<y+30&&c+h>y-4)){by=y;break}}
    x.fillStyle=l.col;x.strokeStyle='#1d3557';x.lineWidth=2.5;x.beginPath();x.roundRect(bx,by,tw,26,13);x.fill();x.stroke();x.fillStyle='#fff';x.fillText(t,bx+tw/2,by+13.5);cv._hits.unshift({i:b,go:1,x:bx+tw/2,y:by+13,r:Math.max(26,tw/2)})}};
  if(!cv._rcInit){cv._rcInit=1;const P=new Map();let moved=0,pinch=0;
    const zoom=f=>{RCW.z=Math.max(110,Math.min(2400,RCW.z*f));RCW.y=Math.max(rcMy(72),Math.min(rcMy(-50),RCW.y))};
    cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);moved=0;if(P.size===2){const[a,b]=[...P.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1])}});
    cv.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;const o=P.get(e.pointerId),n=[e.clientX,e.clientY];if(P.size===1){RCW.x-=(n[0]-o[0])/RCW.z;RCW.y-=(n[1]-o[1])/RCW.z;moved+=Math.abs(n[0]-o[0])+Math.abs(n[1]-o[1])}
      P.set(e.pointerId,n);if(P.size===2){const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);zoom(d/pinch);pinch=d;moved=99}cv._draw()});
    cv.addEventListener('pointerup',e=>{if(P.size===1&&moved<8&&cv._pick){const b=cv.getBoundingClientRect(),X=e.clientX-b.left,Y=e.clientY-b.top;const h=(cv._hits||[]).find(h=>Math.hypot(X-h.x,Y-h.y)<h.r);if(h&&h.go){const l=RC_CITIES[h.i];RCW.x=rcMx(l.lon);RCW.y=rcMy(l.lat);cv._draw()}else if(h)cv._pick(h.i)}P.delete(e.pointerId)});
    cv.addEventListener('pointercancel',e=>P.delete(e.pointerId));
    cv.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1.15:1/1.15);cv._draw()},{passive:false});cv._zoom=zoom}
  cv._pick=opts.pick;cv._draw=draw;
  const foc=Math.max(0,Math.min(opts.open||1,RC_CITIES.length)-1);if(RCW.set!==foc+1){RCW.set=foc+1;const[w,h]=rcWorldFit(foc);const W=cv.clientWidth||320,H=cv.clientHeight||300;RCW.z=Math.max(110,Math.min(w?900:300,Math.min((W-120)/Math.max(w,.01),(H-80)/Math.max(h,.01))))}
  draw()}
