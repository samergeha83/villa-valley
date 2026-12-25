// ================= v47 real world cities: each level is a real city (its own coast, river, streets and landmarks) =================
// Cities are data in RC_CITIES (positions in km from a centre point, x = east, z = south). The player's 4x4 plots sit in
// one real district (RC.d); the rest of the city is built around it. To add a city: add an entry and, if needed, landmark builders.
const RC_K=44;                                   // game metres per real km
const RC_LS=1.6;                                 // landmark scale
const RC_M={};const rcMat=(c,o={})=>{const k=c+JSON.stringify(o);return RC_M[k]||(RC_M[k]=new THREE.MeshStandardMaterial({color:c,roughness:o.r??.85,metalness:o.m??0,transparent:!!o.t,opacity:o.t??1,emissive:o.e||'#000000',side:o.ds?THREE.DoubleSide:THREE.FrontSide}))};
const RCG={box:(()=>{const g=new THREE.BoxGeometry(1,1,1);g.translate(0,.5,0);return g})(),cyl:(()=>{const g=new THREE.CylinderGeometry(.5,.5,1,20);g.translate(0,.5,0);return g})(),oct:(()=>{const g=new THREE.CylinderGeometry(.5,.5,1,8);g.rotateY(Math.PI/8);g.translate(0,.5,0);return g})(),ball:new THREE.SphereGeometry(.5,18,12),cylc:new THREE.CylinderGeometry(.5,.5,1,20),cone:(()=>{const g=new THREE.ConeGeometry(.5,1,12);g.translate(0,.5,0);return g})()};
function rcMk(geo,m,x,y,z,sx=1,sy=1,sz=1){const o=new THREE.Mesh(geo,typeof m==='string'?rcMat(m):m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.receiveShadow=true;return o}
const rcBox=(g,c,x,y,z,w,h,d)=>{const o=rcMk(RCG.box,c,x,y,z,w,h,d);g.add(o);return o};
const rcCyl=(g,c,x,y,z,r,h,r2)=>{const o=rcMk(RCG.cyl,c,x,y,z,r*2,h,(r2??r)*2);g.add(o);return o};
const rcBall=(g,c,x,y,z,r,ry)=>{const o=rcMk(RCG.ball,c,x,y,z,r*2,(ry??r)*2,r*2);g.add(o);return o};
const rcCone=(g,c,x,y,z,r,h)=>{const o=rcMk(RCG.cone,c,x,y,z,r*2,h,r*2);g.add(o);return o};
const RC_WATER=new THREE.MeshStandardMaterial({color:'#3aa7e6',roughness:.12,metalness:.1});
function rcLabel(text,bg='#ffffff'){const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');let fs=56;do{x.font=`700 ${fs}px Fredoka, sans-serif`;fs-=2}while(fs>30&&x.measureText(text).width>436);const tw=Math.min(500,x.measureText(text).width+60);x.fillStyle=bg;x.strokeStyle='#1d3557';x.lineWidth=9;x.beginPath();x.roundRect(256-tw/2,10,tw,104,50);x.fill();x.stroke();x.fillStyle='#1d3557';x.textAlign='center';x.textBaseline='middle';x.fillText(text,256,64);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,sizeAttenuation:false,fog:false}));s.scale.set(.1,.025,1);s.renderOrder=9;s.userData.rcLabel=1;return s}

// ---------- 2D helpers ----------
const rcIn=(p,poly)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const[a,b]=poly[i],[d,e]=poly[j];if((b>p[1])!==(e>p[1])&&p[0]<(d-a)*(p[1]-b)/(e-b)+a)c=!c}return c};
const rcSeg=(p,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz)};
function rcLine(p,pts){let m=1e9,k=0;for(let i=0;i<pts.length-1;i++){const d=rcSeg(p,pts[i],pts[i+1]);if(d<m){m=d;k=i}}return[m,k]}
function rcSmooth(pts,n=6,closed=false){if(pts.length<3)return pts;const c=new THREE.CatmullRomCurve3(pts.map(([x,z])=>new THREE.Vector3(x,0,z)),closed,'catmullrom',.5);return c.getPoints(pts.length*n).map(v=>[v.x,v.z])}
// the area kept for the player's plots and the gifts (school, market...)
const rcClear=(p,m=0)=>(Math.abs(p[0])<HALF+12+m&&Math.abs(p[1])<HALF+12+m)||(p[0]>-HALF-40-m&&p[0]<-HALF&&Math.abs(p[1])<42+m);
function rcCut(pts,m=0){const out=[];let cur=[];const push=()=>{if(cur.length>1)out.push(cur);cur=[]};
  for(let i=0;i<pts.length;i++){if(i){const a=pts[i-1],b=pts[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3);for(let k=1;k<n;k++){const q=[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n];if(rcClear(q,m))push();else cur.push(q)}}
    if(rcClear(pts[i],m))push();else cur.push(pts[i])}push();return out}
function rcRibbon(par,pts,w,y,m,closed=false){if(pts.length<2)return;const P=[],I=[];const n=pts.length;
  for(let i=0;i<n;i++){const a=pts[closed?(i-1+n)%n:Math.max(0,i-1)],b=pts[closed?(i+1)%n:Math.min(n-1,i+1)];let dx=b[0]-a[0],dz=b[1]-a[1];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const hw=(Array.isArray(w)?w[i]:w)/2;
    P.push(pts[i][0]-dz*hw,y,pts[i][1]+dx*hw,pts[i][0]+dz*hw,y,pts[i][1]-dx*hw)}
  for(let i=0;i<(closed?n:n-1);i++){const a=i*2,b=((i+1)%n)*2;I.push(a,b,a+1,b,b+1,a+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  const o=new THREE.Mesh(g,typeof m==='string'?rcMat(m):m);o.receiveShadow=true;par.add(o);return o}
function rcShape(par,pts,y,m,holes=[]){const s=new THREE.Shape(pts.map(([x,z])=>new THREE.Vector2(x,-z)));holes.forEach(h=>s.holes.push(new THREE.Path(h.map(([x,z])=>new THREE.Vector2(x,-z)))));const g=new THREE.ShapeGeometry(s,3);g.rotateX(-Math.PI/2);const o=new THREE.Mesh(g,typeof m==='string'?rcMat(m):m);o.position.y=y;o.receiveShadow=true;par.add(o);return o}
const RC_HOLES=[[[-HALF-12,-HALF-12],[HALF+12,-HALF-12],[HALF+12,HALF+12],[-HALF-12,HALF+12]],[[-HALF-40,-42],[-HALF-12.5,-42],[-HALF-12.5,42],[-HALF-40,42]]];

// ---------- landmarks (built in landmark units, scaled by RC_LS) ----------
const RC_LM={
 eiffel(g){const br=rcMat('#8a5d3b',{m:.3,r:.6});const up=new THREE.Vector3(0,1,0);
   const lat=(r1,r2,h)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r2,r1,h,4,6,true),new THREE.MeshStandardMaterial({color:'#8a5d3b',wireframe:true}));o.geometry.rotateY(Math.PI/4);return o};
   for(const[sx,sz]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const b=new THREE.Vector3(sx*7.2,0,sz*7.2),t=new THREE.Vector3(sx*3.6,15.6,sz*3.6),d=t.clone().sub(b),l=d.length();const leg=new THREE.Mesh(new THREE.CylinderGeometry(1,1.9,l,4),br);leg.geometry.rotateY(Math.PI/4);leg.position.copy(b).add(t).multiplyScalar(.5);leg.quaternion.setFromUnitVectors(up,d.normalize());g.add(leg)}
   for(const s of[-1,1]){const a=new THREE.Mesh(new THREE.TorusGeometry(4.3,.45,8,24,Math.PI),br);a.position.set(0,7.4,s*5.6);a.scale.y=.85;g.add(a);const b=a.clone();b.rotation.y=Math.PI/2;b.position.set(s*5.6,7.4,0);g.add(b)}
   rcBox(g,br,0,15.2,0,12,1.2,12);const s2=new THREE.Mesh(new THREE.CylinderGeometry(2.1,4.4,15,4),br);s2.geometry.rotateY(Math.PI/4);s2.position.y=23.9;g.add(s2);
   rcBox(g,br,0,31.4,0,5,.9,5);const s3=new THREE.Mesh(new THREE.CylinderGeometry(.5,1.9,18,4),br);s3.geometry.rotateY(Math.PI/4);s3.position.y=41.3;g.add(s3);rcBox(g,br,0,50,0,1.5,1.3,1.5);rcCyl(g,'#d9d2c4',0,51.3,0,.15,4)},
 arc(g){const m='#efe3c4';for(const x of[-3.3,3.3])for(const z of[-2.1,2.1])rcBox(g,m,x,0,z,2.8,7.4,2.2);rcBox(g,m,0,7.4,0,9.4,3.6,6.4);rcBox(g,'#dccaa0',0,9.2,0,9.6,.6,6.6);rcBox(g,'#e8dab6',0,11,0,9.8,.7,6.8)},
 notre(g){const st='#e2d3ad';rcBox(g,st,0,0,0,16,6,5.5);const r=new THREE.Mesh(new THREE.CylinderGeometry(3.2,3.2,15,3),rcMat('#5a6a7a'));r.rotation.z=Math.PI/2;r.position.set(.5,7,0);r.scale.set(1,.6,1);g.add(r);
   rcBox(g,st,-8.5,0,-1.8,3.2,10.5,2.6);rcBox(g,st,-8.5,0,1.8,3.2,10.5,2.6);rcBox(g,st,-8.5,0,0,2.6,8,1.2);rcCone(g,'#5a6a7a',2,8,0,.6,7)},
 louvre(g){const m='#efe3c4',r='#7b8da3';const w=(x,z,a,b)=>{rcBox(g,m,x,0,z,a,4.2,b);rcBox(g,r,x,4.2,z,a-.4,1.1,b-.6)};w(-2,-8,28,4);w(-2,8,28,4);w(10,0,4,20);
   const p=new THREE.Mesh(new THREE.ConeGeometry(4.2,5,4),rcMat('#bfe9ff',{t:.8,m:.3,r:.1}));p.rotation.y=Math.PI/4;p.position.set(-6,2.5,0);g.add(p)},
 sacre(g){const w='#fbfaf4';rcBall(g,'#7fcf5a',0,-6,6,34,14);g.position.y=0;const t=new THREE.Group();t.position.y=7.5;g.add(t);rcBox(t,w,0,0,0,12,6,8);for(const[x,z]of[[-4,3],[4,3],[-4,-3],[4,-3]]){rcCyl(t,w,x,6,z,1.2,1.6);rcBall(t,w,x,7.6,z,1.3)}
   rcCyl(t,w,0,6,0,2.5,4.5);rcBall(t,w,0,10.4,0,2.7,3.2);rcCyl(t,w,0,13.4,0,.5,2.2);rcCyl(t,w,-5,6,-5,1,9);rcBall(t,w,-5,15.5,-5,1,1.2)},
 invalides(g){rcBox(g,'#e8dcc0',0,0,0,12,4,12);rcCyl(g,'#e8dcc0',0,4,0,3,4);rcBall(g,rcMat('#f2c230',{m:.6,r:.3}),0,8.6,0,3.1,3.5);rcCyl(g,'#f2c230',0,11.5,0,.3,3)},
 montp(g){rcBox(g,rcMat('#3a4250',{m:.4,r:.35}),0,0,0,6,30,4);for(let k=1;k<15;k++)rcBox(g,'#6f8fb5',0,k*2,0,6.1,.25,4.1)},
 obelisk(g){rcBox(g,'#d8c7a0',0,0,0,1.2,7,1.2);rcCone(g,'#f2c230',0,7,0,.6,1.2)},
 column(g){rcCyl(g,'#e8dcc0',0,0,0,1.8,1.2);rcCyl(g,'#4a8a6a',0,1.2,0,.7,12);rcBall(g,'#f2c230',0,14,0,.6,.9)},
 pantheon(g){rcBox(g,'#ece1c6',0,0,0,8,5,12);rcCyl(g,'#ece1c6',0,5,0,2.5,4);rcBall(g,'#cfd8e3',0,9,0,2.5);rcCyl(g,'#ece1c6',0,11.4,0,.4,2)},
 opera(g){rcBox(g,'#e7d7ac',0,0,0,8,6,12);rcCyl(g,'#4a9a7a',0,6,1,2.5,3);rcBox(g,'#4a9a7a',0,6,-4,7,2.5,2.4);rcBall(g,'#f2c230',0,10,1,.5)},
 towers(g,o){const n=o.n||10;for(let k=0;k<n;k++){const x=(k%4)*9-14+(k*7%5),z=Math.floor(k/4)*10-10,h=18+(k*13%5)*7;rcBox(g,rcMat(['#8fb8de','#6e9cc8','#a7c7e7'][k%3],{m:.5,r:.2}),x,0,z,6,h,6)}},
 grandearche(g){rcBox(g,'#f4f6f8',-5,0,0,2,12,8);rcBox(g,'#f4f6f8',5,0,0,2,12,8);rcBox(g,'#f4f6f8',0,12,0,12,2,8);rcBox(g,'#f4f6f8',0,0,0,12,1,8)},
 // Barcelona
 sagrada(g){const s='#d8b27a',d='#b88a52';rcBox(g,s,0,0,0,14,10,8);[[-5,-4.5,22],[-1.7,-4.5,26],[1.7,-4.5,26],[5,-4.5,22],[-5,4.5,20],[-1.7,4.5,24],[1.7,4.5,24],[5,4.5,20]].forEach(([x,z,h])=>{rcCyl(g,s,x,0,z,1.1,h*.75);rcCone(g,d,x,h*.75,z,1.1,h*.3);rcBall(g,'#ff6b35',x,h*1.05,z,.5)});
   rcCyl(g,s,0,10,0,2.4,22);rcCone(g,d,0,32,0,2.4,10);rcBall(g,'#ffffff',0,42.5,0,.9);for(const x of[-4,4])rcCone(g,d,x,10,0,1.6,12)},
 agbar(g){const o=rcMk(RCG.cyl,rcMat('#e2553d',{m:.2,r:.4}),0,0,0,9,26,9);g.add(o);const t=rcMk(RCG.ball,rcMat('#3d6fe2',{m:.2,r:.4}),0,26,0,9,14,9);g.add(t);for(let k=0;k<8;k++)rcBox(g,['#ff8a3d','#3dbbe2','#ffd23f'][k%3],0,k*3.2+1,0,9.15,.5,9.15)},
 columbus(g){rcCyl(g,'#c9b590',0,0,0,2.4,3);rcCyl(g,'#4c6b5c',0,3,0,.8,15);rcBall(g,'#4c6b5c',0,18.6,0,.9,1.2)},
 whotel(g){const s=new THREE.Mesh(new THREE.CylinderGeometry(9,9,24,24,1,false,-.7,1.4),rcMat('#9fc9e6',{m:.5,r:.15}));s.position.y=12;s.scale.z=.35;g.add(s)},
 castle(g){rcBox(g,'#c9b590',0,0,0,14,4,14);for(const[x,z]of[[-7,-7],[7,-7],[-7,7],[7,7]])rcBox(g,'#bfa77e',x,0,z,3,5.5,3);rcCyl(g,'#c9b590',0,4,0,1.2,3);rcBox(g,'#e63946',0,7,1,.1,1.4,2)},
 stadium(g){const o=new THREE.Mesh(new THREE.CylinderGeometry(15,16,6,40,1,true),rcMat('#3d5ba8',{ds:1}));o.position.y=3;o.scale.z=.8;g.add(o);const f=rcMk(RCG.cyl,'#4fae44',0,0,0,24,.3,19);g.add(f);rcBox(g,'#ffffff',0,.31,0,.3,.05,15)},
 guell(g){const cols=['#ff6b35','#4cc3ff','#ffd23f','#7ed957','#ff4f7b'];for(let k=0;k<14;k++){const a=k/14*Math.PI*2;rcBall(g,cols[k%5],Math.cos(a)*7,1,Math.sin(a)*5,1.1,.6)}rcBox(g,'#e9d7b0',-2,0,0,3,4,3);rcCone(g,'#ffffff',-2,4,0,1.6,2.5);rcBox(g,'#e9d7b0',2,0,1,3,3.5,3);rcCone(g,'#7a4f9a',2,3.5,1,1.6,2.5)},
 tibidabo(g){rcBox(g,'#e8dcc0',0,0,0,8,6,8);rcCyl(g,'#e8dcc0',0,6,0,1.6,8);rcBall(g,'#f2c230',0,15,0,1.2,1.8);const w=new THREE.Mesh(new THREE.TorusGeometry(4,.25,6,20),rcMat('#ff4f7b'));w.position.set(9,5,0);g.add(w);rcBox(g,'#8a8f99',9,0,0,.4,5,.4)},
 // Beirut
 mosque(g){const s='#e9d8b4',b='#2f6fd6';rcBox(g,s,0,0,0,14,6,14);rcCyl(g,s,0,6,0,3.6,2);rcBall(g,b,0,8,0,3.8,4.2);rcCyl(g,'#f2c230',0,12,0,.15,1.6);for(const[x,z]of[[-4.5,-4.5],[4.5,-4.5],[-4.5,4.5],[4.5,4.5]])rcBall(g,b,x,6,z,1.6,1.4);
   for(const[x,z]of[[-8.5,-8.5],[8.5,-8.5],[-8.5,8.5],[8.5,8.5]]){rcCyl(g,s,x,0,z,.9,18);rcCyl(g,s,x,12,z,1.3,.8);rcCone(g,b,x,18,z,.9,3)}},
 martyrs(g){rcBox(g,'#cbbfa6',0,0,0,4,2,4);rcBox(g,'#4f5b4a',0,2,0,1.2,6,1.2);rcBall(g,'#4f5b4a',0,8.4,0,.8);rcBox(g,'#4f5b4a',-.9,5.6,0,2.6,.5,.5);rcBox(g,'#4f5b4a',1.3,3.2,0,.6,2.2,.6)},
 rocks(g){const m=rcMat('#c49a6c',{r:.95});const a=new THREE.Mesh(new THREE.DodecahedronGeometry(1,0),m);a.scale.set(7,14,6);a.position.set(0,5,0);g.add(a);const b=new THREE.Mesh(new THREE.DodecahedronGeometry(1,0),m);b.scale.set(5,9,5);b.position.set(-12,3,6);g.add(b);
   const arch=new THREE.Mesh(new THREE.TorusGeometry(3,1.4,8,16,Math.PI),m);arch.position.set(-6,0,3);arch.rotation.y=.5;g.add(arch)},
 lighthouse(g){for(let k=0;k<6;k++)rcCyl(g,k%2?'#ffffff':'#1d1d1d',0,k*3,0,1.6-k*.12,3);rcCyl(g,'#ffd23f',0,18,0,1.1,1.6);rcCone(g,'#c0392b',0,19.6,0,1.3,1.6)},
 clocktower(g){rcBox(g,'#e8dcc0',0,0,0,10,5,6);rcBox(g,'#e8dcc0',0,0,0,3,14,3);rcCone(g,'#7a4430',0,14,0,2.2,3.5);for(const z of[1.52])rcCyl(g,'#ffffff',0,11,z,.9,.1)},
 hotel(g){rcBox(g,'#cfc8bb',0,0,0,8,32,6);for(let k=1;k<26;k++)rcBox(g,'#6b7480',0,k*1.2,0,8.05,.35,6.05);rcBox(g,'#aab2bd',0,32,0,6,2,4)},
 port(g){rcBox(g,'#b8bec6',0,0,0,60,.6,28);const cc=['#e63946','#4c8dff','#2a9d5c','#ffd23f','#ff6b35','#8e5cd9'];let k=0;for(let i=0;i<8;i++)for(let j=0;j<4;j++){const h=1+((i*7+j*3)%3);for(let q=0;q<h;q++){rcBox(g,cc[(k++)%6],-22+i*5,.6+q*2.4,-6+j*4.4,4.4,2.4,2.2)}}
   for(let i=0;i<4;i++){const x=-22+i*13;rcBox(g,'#ff8c1a',x-2.5,.6,10,.8,18,.8);rcBox(g,'#ff8c1a',x+2.5,.6,10,.8,18,.8);rcBox(g,'#ff8c1a',x,18.6,6,6,1.2,20)}
   rcBox(g,'#d9d4c7',22,.6,-8,8,9,10);for(let i=0;i<4;i++)rcCyl(g,'#d9d4c7',18+i*3,.6,-8,1.3,13)},
 ship(g,o){rcBox(g,o.c||'#2b4a7a',0,0,0,40,3,8);rcBox(g,'#ffffff',-16,3,0,6,6,7);const cc=['#e63946','#4c8dff','#2a9d5c','#ffd23f'];for(let i=0;i<6;i++)for(let q=0;q<2;q++)rcBox(g,cc[(i+q)%4],-9+i*4.5,3+q*2.4,0,4.2,2.4,6.4)},
 marina(g){for(let k=0;k<8;k++){rcBox(g,'#ffffff',k*4-14,0,(k%2)*5,3,1.2,1.2);rcCyl(g,'#ffffff',k*4-14,1.2,(k%2)*5,.08,5)}},
 // Dubai
 burjkhalifa(g){const m=rcMat('#c9d6e6',{m:.6,r:.2});const tiers=[[9,0,30],[7.5,30,30],[6,60,30],[4.6,90,25],[3.4,115,20],[2.3,135,15],[1.4,150,10]];
   tiers.forEach(([r,y,h])=>{for(let k=0;k<3;k++){const a=k/3*Math.PI*2;const o=rcMk(RCG.cyl,m,Math.cos(a)*r*.35,y,Math.sin(a)*r*.35,r*.95,h,r*.95);g.add(o)}});rcCyl(g,m,0,160,0,.6,22);rcCyl(g,'#e6eef7',0,182,0,.2,10)},
 burjalarab(g){rcCyl(g,'#e9d8b4',0,0,0,9,1);const s=new THREE.Shape();s.moveTo(0,0);s.quadraticCurveTo(14,18,2,40);s.lineTo(0,40);s.lineTo(0,0);const ge=new THREE.ExtrudeGeometry(s,{depth:7,bevelEnabled:false});ge.translate(0,0,-3.5);const o=new THREE.Mesh(ge,rcMat('#f7f7f2',{r:.4}));o.position.y=1;g.add(o);rcBox(g,'#d9d4c7',-2,1,0,3,40,8);rcCyl(g,'#c0c6cf',-3,41,0,.25,8);rcCyl(g,'#4c8dff',5,26,4,2.4,.5)},
 frame(g){const m=rcMat('#e2b33c',{m:.7,r:.25});rcBox(g,m,-8,0,0,3,40,3);rcBox(g,m,8,0,0,3,40,3);rcBox(g,m,0,37,0,19,3,3);rcBox(g,m,0,0,0,19,2,3)},
 museum(g){const t=new THREE.Mesh(new THREE.TorusGeometry(7,3.2,16,40),rcMat('#cfd6de',{m:.8,r:.2}));t.position.y=10;t.scale.z=.8;g.add(t);rcBox(g,'#7ed957',0,0,0,24,1.5,14)},
 wheel(g){const m=rcMat('#e8ecf1',{m:.5,r:.3});const w=new THREE.Mesh(new THREE.TorusGeometry(16,.6,8,48),m);w.position.y=19;g.add(w);for(let k=0;k<24;k++){const a=k/24*Math.PI*2;rcBall(g,'#bfe9ff',Math.cos(a)*16,19+Math.sin(a)*16,0,.9)}rcBox(g,m,-6,0,0,.8,20,.8).rotation.z=-.3;rcBox(g,m,6,0,0,.8,20,.8).rotation.z=.3},
 mall(g){rcBox(g,'#e8e1d2',0,0,0,30,6,18);rcBox(g,rcMat('#9fd3ff',{m:.3}),0,6,0,20,1,10)},
 dhows(g){for(let k=0;k<5;k++){const b=new THREE.Group();rcBox(b,'#8a5a32',0,0,0,7,1.4,2.4);rcBox(b,'#a8743f',0,1.4,0,5,.8,2);b.position.set(k*7-14,0,(k%2)*4);b.rotation.y=(k%3)*.2;g.add(b)}},
 palmisland(g,o){}, // drawn as land (see Dubai)
 // Cairo
 pyramids(g0){const g=new THREE.Group();g.scale.setScalar(1.6);g0.add(g);const st=rcMat('#e2c37f',{r:.95}),cap=rcMat('#f3ead2',{r:.8});const pyr=(x,z,b,c)=>{const o=new THREE.Mesh(new THREE.ConeGeometry(b*.7071,b*.64,4),st);o.geometry.rotateY(Math.PI/4);o.position.set(x,b*.32,z);g.add(o);
     if(c){const t=new THREE.Mesh(new THREE.ConeGeometry(b*.16,b*.145,4),cap);t.geometry.rotateY(Math.PI/4);t.position.set(x,b*.64-b*.072,z);g.add(t)}};
   pyr(0,0,17,0);pyr(-14,18,16,1);pyr(-25,34,8.5,0);for(const z of[-6,0,6])pyr(13,z,3.6,0);for(const x of[-31,-28,-25])pyr(x,42,2.6,0);
   const sp=new THREE.Group();sp.position.set(10,0,22);sp.rotation.y=-Math.PI/2;g.add(sp);const s='#d6b06a';rcBox(sp,s,0,0,0,2.2,1.6,7);rcBox(sp,s,0,1.4,-2.4,2,1.6,2.2);rcBox(sp,s,0,2.6,-2.9,1.5,1.6,1.4);rcBox(sp,'#3f6fb5',0,2.6,-2.5,1.9,1.2,.9);
   for(const x of[-.6,.6])rcBox(sp,s,x,0,-4.6,.7,.7,2.6);rcBox(sp,'#e7d3a2',0,0,0,7,.2,10)},
 cairotower(g){const t=rcMat('#c98f5f',{r:.7});rcCyl(g,'#e7dcc6',0,0,0,3.2,1.2);for(let k=0;k<12;k++)rcCyl(g,t,0,1.2+k*2.6,0,1.25+k*.035,2.6,1.25+k*.035);for(let k=0;k<12;k++)rcBox(g,'#a86f45',0,1.2+k*2.6+1.2,0,2.9+k*.07,.25,.25).rotation.y=k*.5;
   const lot=new THREE.Mesh(new THREE.CylinderGeometry(3.3,1.8,3.2,16),t);lot.position.set(0,33.4,0);g.add(lot);rcCyl(g,rcMat('#bfe9ff',{t:.85,m:.3,r:.1}),0,35,0,2.8,2.2);rcCyl(g,'#ffffff',0,37.2,0,3.1,.6);rcCyl(g,'#c98f5f',0,37.8,0,1.4,1.6);rcCyl(g,'#e63946',0,39.4,0,.15,5)},
 citadel(g){const w='#c9a877',st='#ece2cc',d=rcMat('#8696a8',{m:.3,r:.5});rcBox(g,w,0,0,0,40,4,3).position.z=-14;rcBox(g,w,0,0,14,40,4,3);rcBox(g,w,-20,0,0,3,4,31);rcBox(g,w,20,0,0,3,4,31);
   for(const[x,z]of[[-20,-14],[20,-14],[-20,14],[20,14],[0,14]]){rcCyl(g,w,x,0,z,2.6,6);rcCyl(g,'#b8945f',x,6,z,2.9,.8)}
   rcBox(g,st,0,0,-2,16,7,14);rcCyl(g,st,0,7,-2,4.6,2.5);rcBall(g,d,0,9.5,-2,4.8,4.6);rcCyl(g,'#f2c230',0,14,-2,.2,1.8);for(const[x,z]of[[-5,-6],[5,-6],[-5,2.5],[5,2.5]])rcBall(g,d,x,7,z,2.2,1.9);
   for(const x of[-7.2,7.2]){rcCyl(g,st,x,0,4.8,.75,30);rcCyl(g,st,x,20,4.8,1.15,.6);rcCyl(g,st,x,26,4.8,1.05,.5);rcCone(g,d,x,30,4.8,.8,4.5)}rcBox(g,st,0,0,8,16,5,7)},
 azhar(g){const s='#dcc49c',dk='#b99a6a';rcBox(g,s,0,0,0,18,5,16);rcBox(g,'#efe3c6',0,5,0,10,.3,8);rcCyl(g,s,4,5,-5,2,1.5);rcBall(g,'#cdb48a',4,6.5,-5,2.1,2.4);
   const mn=(x,z,h)=>{rcCyl(g,s,x,0,z,1.1,h*.5);rcCyl(g,dk,x,h*.5,z,1.35,.5);rcCyl(g,s,x,h*.5+.5,z,.85,h*.3);rcCyl(g,dk,x,h*.8+.5,z,1.05,.45);rcCyl(g,s,x,h*.8+1,z,.6,h*.15);rcBall(g,'#f2c230',x,h*.95+1,z,.6,1)};
   mn(-6.5,8,20);mn(-2,8.4,22);mn(3,8,18);mn(8,-7,16)},
 egmuseum(g){const r='#d9826b';rcBox(g,r,0,0,0,26,7,12);rcBox(g,'#c8705a',0,7,0,26.4,.6,12.4);rcBox(g,r,0,0,5,8,9,4);const a=new THREE.Mesh(new THREE.TorusGeometry(2.2,.5,8,16,Math.PI),rcMat('#f4e3c6'));a.position.set(0,4.5,7.05);g.add(a);rcBox(g,'#3a2a20',0,0,7.02,4.4,4.5,.1);
   rcCyl(g,'#c8705a',0,9,0,3,1.6);rcBall(g,'#c8705a',0,10.6,0,3,1.6);rcBox(g,'#7ed957',0,0,13,20,.3,8);for(const x of[-6,6])rcBox(g,'#e2c37f',x,.3,13,1.2,3,1.2)},
 khan(g){const cols=['#e63946','#ffd23f','#4cc3ff','#7ed957','#ff6b35','#b56cff'];for(let i=0;i<5;i++)for(let j=0;j<3;j++){const x=i*4.5-9,z=j*5-5,h=3+((i+j)%3)*1.5;rcBox(g,'#e2cfa6',x,0,z,4,h,4);rcBox(g,cols[(i*3+j)%6],x,h-1.2,z+2.3,4,.2,1.4)}
   rcCyl(g,'#e2cfa6',-11,0,-9,1,16);rcCyl(g,'#b99a6a',-11,16,-9,1.3,.5);rcCone(g,'#b99a6a',-11,16.5,-9,.9,2.5);for(let k=0;k<6;k++)rcBall(g,cols[k],-8+k*3.2,5.6,9,.55,.8)},
 felucca(g){const sail=rcMat('#ffffff',{ds:1,r:.6});for(let k=0;k<5;k++){const b=new THREE.Group();b.position.set(k*9-18,0,(k%2)*7-3);b.rotation.y=k*.7;g.add(b);rcBox(b,['#2a9d8f','#e9c46a','#e76f51','#4c8dff','#ffffff'][k],0,0,0,6,1,2);rcBox(b,'#8a5a32',0,.9,0,6.1,.25,2.05);rcCyl(b,'#6b4423',.6,1,0,.12,6);
   const sh=new THREE.Shape();sh.moveTo(-2.6,0);sh.lineTo(3.4,9.5);sh.lineTo(2.4,0);sh.closePath();const m=new THREE.Mesh(new THREE.ShapeGeometry(sh),sail);m.position.set(-.2,1.8,0);b.add(m)}},
 // Rome
 colosseum(g){const c=new THREE.Group();c.scale.z=.83;g.add(c);const st=rcMat('#dcc39a',{ds:1,r:.9}),dk='#7a5a3e';
   const ring=(r1,r2,h,y,ts,tl,m)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,48,1,true,ts||0,tl||Math.PI*2),m);o.position.y=y;c.add(o);return o};
   ring(9,9,6.2,3.1,0,0,st);ring(9,9,2.6,7.5,-1.2,3.6,st);ring(6.2,6.2,4.2,2.1,0,0,st);ring(8.7,5,5,3.6,0,0,rcMat('#c9ad82',{ds:1}));rcCyl(c,'#e8cf9a',0,0,0,5.6,.5);
   for(let r=0;r<4;r++)for(let i=0;i<32;i++){let a=i/32*Math.PI*2;const an=a>Math.PI?a-2*Math.PI:a;if(r===3&&(an<-1.1||an>2.3))continue;const o=rcBox(c,dk,Math.sin(a)*9.05,.5+r*2.05,Math.cos(a)*9.05,r===3?.5:1,r===3?.7:1.45,.2);o.rotation.y=a}
   for(let i=0;i<6;i++){const a=2.6+i*.22;rcBox(c,'#cfb68c',Math.sin(a)*9,6.2,Math.cos(a)*9,1.4,.4+((i*7)%3)*.5,.6).rotation.y=a}},
 forum(g){const m='#ece2cc';rcBox(g,'#d8c9a0',0,0,0,14,.2,10);for(let i=0;i<6;i++)rcCyl(g,m,-6+i*1.2,0,-3,.42,6);rcBox(g,m,-3,6,-3,7.6,1,1.3);
   for(let i=0;i<3;i++)rcCyl(g,m,2.2+i*1.3,0,1.5,.48,8);rcBox(g,m,3.5,8,1.5,3.8,.9,1.2);
   rcBox(g,'#e9dcc0',-3.5,0,2.5,5,5,2);rcBox(g,'#6b5a48',-3.5,0,3.52,1.6,3.2,.05);rcBox(g,'#6b5a48',-3.5,0,1.48,1.6,3.2,.05);
   for(let k=0;k<9;k++)rcCyl(g,m,-6+(k*37%12),0,-1+(k*5%4),.38,.8+(k%3)*.9)},
 vittoriano(g){const w='#f6f3ec',gd=rcMat('#e2b33c',{m:.6,r:.3});rcBox(g,w,0,0,0,18,1.5,10);rcBox(g,w,0,1.5,.6,16,1.5,8);rcBox(g,w,0,3,2,14,3,5);
   for(let i=0;i<16;i++)rcCyl(g,w,-7+i*.93,6,-.2,.3,4);rcBox(g,w,0,10,1.6,15.2,1,5.6);for(const s of[-1,1]){rcBox(g,w,s*7,6,1.6,2.4,4,4.2);rcBox(g,gd,s*7,11,1.6,1.8,1.6,2.6);rcBall(g,gd,s*7,13.3,1.6,.8)}
   rcBox(g,'#e9dcc0',0,3,-2.4,2,1.8,3);rcBox(g,'#5d6b4f',0,4.8,-2.4,.9,1.8,2.2);rcBox(g,'#4caf50',-1.5,0,-4.6,1,.6,.6);rcBox(g,'#ffffff',0,0,-4.6,1,.6,.6);rcBox(g,'#e63946',1.5,0,-4.6,1,.6,.6)},
 rpantheon(g){const m='#ece2cc';rcCyl(g,'#d9c9a6',0,0,1.5,4.2,5);rcBall(g,'#b9b2a5',0,5,1.5,4.2,2.8);rcCyl(g,'#efe6d0',0,7.75,1.5,.6,.1);
   for(let i=0;i<8;i++)rcCyl(g,m,-3.5+i,0,-4.2,.35,4.5);rcBox(g,m,0,0,-3.2,8.4,4.5,2.2);rcBox(g,m,0,4.5,-3.6,8.6,.8,3.2);
   const sh=new THREE.Shape();sh.moveTo(-4.3,0);sh.lineTo(4.3,0);sh.lineTo(0,1.8);sh.closePath();const pg=new THREE.ExtrudeGeometry(sh,{depth:3.2,bevelEnabled:false});pg.translate(0,0,-1.6);const p=new THREE.Mesh(pg,rcMat('#e3d6b8'));p.position.set(0,5.3,-3.6);g.add(p)},
 trevi(g){const m='#efe6d0';rcBox(g,m,0,0,0,10,8,2.4);rcBox(g,'#e9dcc0',0,8,0,10.2,1.5,2.6);rcBox(g,'#d9cba8',0,0,1.25,3,6,.3);for(const x of[-4.2,-1.8,1.8,4.2])rcCyl(g,m,x,0,1.35,.3,6.5);
   rcBox(g,'#cfc3a6',0,0,2.4,8,1.2,2);rcBox(g,'#ffffff',0,.8,1.6,.9,2.4,.6);for(const x of[-2.2,2.2])rcBox(g,'#ffffff',x,1.2,2.6,1.2,.9,.8);
   g.add(rcMk(RCG.cyl,'#e9dcc0',0,0,4.2,10.6,.45,5.4));g.add(rcMk(RCG.cyl,RC_WATER,0,.1,4.2,10,.5,5))},
 spanish(g){const s='#f3ece0',ch='#f1dcc8';for(let k=0;k<12;k++){rcBox(g,s,0,0,-k*.8,7-k*.12,(k+1)*.55,.8);if(k%2===0)for(const x of[-1,1])rcBox(g,'#ff7eb6',x*(3.3-k*.06),(k+1)*.55,-k*.8,.5,.3,.5)}
   rcBox(g,ch,0,0,-12.4,8,12.6,3);for(const x of[-3,3]){rcBox(g,ch,x,12.6,-12.4,1.6,3.6,1.6);rcCone(g,'#7d7d7d',x,16.2,-12.4,.9,1.6)}rcBox(g,'#6b4a3a',0,6.6,-10.88,1.6,2.6,.05);
   rcBox(g,'#e0d0b0',0,6.6,-10,.6,5,.6);rcCone(g,'#e0d0b0',0,11.6,-10,.3,.8);g.add(rcMk(RCG.cyl,RC_WATER,0,0,2.4,3.4,.5,1.8));rcBox(g,'#d9cba8',0,0,2.4,2.4,.8,1)},
 stpeters(g){const t='#ece1c6',d=rcMat('#a9bccd',{m:.3,r:.5}),pv='#d8d0c0';
   rcBox(g,t,-9,0,0,18,10,8);rcBox(g,t,-12,0,0,8,9,18);rcBox(g,t,.5,0,0,1.6,11,14);for(let i=0;i<8;i++)rcCyl(g,'#f3ebd8',1.5,0,-5.25+i*1.5,.35,9);for(let i=0;i<7;i++)rcBox(g,'#ffffff',1,11,-4.5+i*1.5,.4,1,.4);
   rcCyl(g,t,-12,10,0,4,3.5);rcBall(g,d,-12,13.5,0,4.1,5.4);rcCyl(g,t,-12,18.6,0,.8,1.8);rcCone(g,d,-12,20.4,0,.8,1.6);rcBox(g,'#f2c230',-12,22,0,.15,1.2,.15);for(const z of[-6.5,6.5])rcBall(g,d,-9,9,z,1.3,1.6);
   g.add(rcMk(RCG.cyl,pv,12,0,0,18,.15,22));rcBox(g,pv,4.5,0,0,6,.15,14);
   for(const s of[-1,1])for(let k=0;k<=15;k++){const a=-1.15+k/15*2.3,x=12+9*Math.sin(a),z=s*11*Math.cos(a);rcCyl(g,t,x,0,z,.45,3.5);rcBox(g,t,x,3.5,z,1.8,.6,1.8);if(k%2===0)rcBox(g,'#ffffff',x,4.1,z,.35,.9,.35)}
   rcBox(g,'#d8c7a0',12,0,0,.9,8,.9);rcCone(g,'#d8c7a0',12,8,0,.45,1);for(const z of[-5.5,5.5])g.add(rcMk(RCG.cyl,RC_WATER,12,0,z,1.8,.6,1.8))},
 castel(g){rcBox(g,'#c9a877',0,0,0,11,2.5,11);for(const x of[-5.5,5.5])for(const z of[-5.5,5.5])rcCyl(g,'#c2a06e',x,0,z,1.3,3);rcCyl(g,'#cfae7f',0,2.5,0,4.6,4.5);
   rcBox(g,'#e0c9a0',0,7,0,5,2.4,4);rcBox(g,'#b5532f',0,9.4,0,5.2,.6,4.2);rcCyl(g,'#4f6b5c',0,10,0,.35,1.8);rcBox(g,'#4f6b5c',0,11,0,1.8,.8,.15);
   rcBox(g,'#e9dcc0',0,0,9.8,2.6,1.2,9);for(let k=0;k<5;k++)for(const x of[-1.15,1.15])rcBox(g,'#ffffff',x,1.2,6.4+k*1.7,.3,.9,.3)},
 // London
 parliament(g){const s='#dcc48a',dk='#b99a5e',gd=rcMat('#e2b33c',{m:.6,r:.3}),sl='#5d6b78';
   rcBox(g,s,0,0,0,5,5,16);rcBox(g,sl,0,5,0,4.6,.9,15.6);rcBox(g,s,-3.6,0,-1,2.4,4,7);rcBox(g,sl,-3.6,4,-1,2.2,.7,6.8);
   for(let k=0;k<9;k++)for(const x of[-2.4,2.4])rcCone(g,dk,x,5,-7.6+k*1.9,.25,1.5);
   for(let k=0;k<8;k++)rcBox(g,'#4f6b8a',2.52,1.6,-7+k*2,.06,2.2,.7);
   rcBox(g,s,0,0,8,4.4,15,4.4);for(const x of[-2,2])for(const z of[6,10])rcCone(g,dk,x,15,z,.35,2.2);rcBox(g,sl,0,15,8,3.6,1.4,3.6);
   rcCyl(g,'#ffffff',0,16.4,8,.07,3);rcBox(g,'#012169',0,18.4,8.8,.06,1,1.6);rcBox(g,'#ffffff',0,18.75,8.8,.08,.3,1.6);rcBox(g,'#c8102e',0,18.8,8.8,.1,.16,1.6);
   rcBox(g,s,0,5,0,2.2,4,2.2);const cs=new THREE.Mesh(new THREE.ConeGeometry(1.5,4.5,8),rcMat(sl));cs.position.set(0,9+2.25,0);g.add(cs);
   const Z=-9.6;rcBox(g,s,0,0,Z,2.6,13,2.6);for(let k=0;k<4;k++)rcBox(g,dk,0,2+k*2.6,Z,2.75,.3,2.75);
   rcBox(g,'#d9b871',0,13,Z,3.2,3.2,3.2);
   for(const[a,b]of[[0,1],[0,-1],[1,0],[-1,0]]){rcBox(g,'#ffffff',a*1.62,13.4,Z+b*1.62,a?.1:2.4,2.4,a?2.4:.1);rcBox(g,'#1d3557',a*1.69,14.5,Z+b*1.69,a?.08:.18,1,a?.18:.08);rcBox(g,'#1d3557',a*1.69,14.5,Z+b*1.69+(a?.35:0)-(a?0:0),a?.08:.7,.16,a?.7:.08)}
   rcBox(g,gd,0,16.2,Z,2.8,1.4,2.8);const sp=new THREE.Mesh(new THREE.ConeGeometry(1.8,5,4),rcMat('#4a5a6a'));sp.geometry.rotateY(Math.PI/4);sp.position.set(0,17.6+2.5,Z);g.add(sp);rcCyl(g,gd,0,22.6,Z,.08,1.4)},
 londoneye(g){const W=rcMat('#ffffff',{r:.4,m:.3}),cap=rcMat('#bfe9ff',{t:.9,m:.2,r:.1}),R=7,C=R+1.3;
   for(const z of[-.6,.6]){const rim=new THREE.Mesh(new THREE.TorusGeometry(R,.2,8,48),W);rim.position.set(0,C,z);g.add(rim)}
   for(let k=0;k<16;k++){const a=k/16*Math.PI*2;const o=rcBox(g,'#e8eef5',0,C,0,.1,R,.1);o.rotation.z=a;rcBall(g,cap,-Math.sin(a)*(R+.5),C+Math.cos(a)*(R+.5),0,.55,.45)}
   for(let k=0;k<32;k++){const a=k/32*Math.PI*2;const o=rcBox(g,'#ffffff',-Math.sin(a)*R,C+Math.cos(a)*R,-.6,.12,.12,1.2);o.rotation.z=a}
   rcBall(g,'#cfd8e3',0,C,0,.8);rcBeam(g,'#e8eef5',[-3.6,0,-5.5],[0,C,-.7],.32);rcBeam(g,'#e8eef5',[3.6,0,-5.5],[0,C,-.7],.32);rcBeam(g,'#e8eef5',[0,0,-6],[0,C,-.7],.12);
   rcBox(g,'#cfd8e3',0,0,0,8,1.2,3);rcBox(g,'#4aa3df',0,1.2,0,8.2,.15,3.1)},
 buckingham(g){const st='#ece6d8',rf='#9aa3ad',gd=rcMat('#e2b33c',{m:.6,r:.3});
   rcBox(g,st,0,0,0,22,6,4);rcBox(g,rf,0,6,0,22.2,.6,4.2);for(const x of[-10,10])rcBox(g,st,x,0,-6,4,6,10);rcBox(g,st,0,0,-11.5,22,6,3.5);rcBox(g,'#7ed957',0,0,-5.5,15,.15,7);
   for(let i=0;i<10;i++)for(const y of[1.4,3.8])rcBox(g,'#4f6b8a',-9.5+i*2.1,y,2.01,.8,1.2,.06);
   for(let i=0;i<6;i++)rcCyl(g,'#f6f2e8',-2.5+i,0,2.6,.28,5.4);rcBox(g,st,0,5.4,2.6,6.4,.9,1.1);
   rcCyl(g,'#ffffff',0,6.6,0,.08,3.6);rcBox(g,'#012169',.85,9.1,0,1.7,1,.06);rcBox(g,'#ffffff',.85,9.45,0,1.7,.3,.08);rcBox(g,'#ffffff',.85,9.1,0,.3,1,.08);rcBox(g,'#c8102e',.85,9.52,0,1.7,.16,.1);rcBox(g,'#c8102e',.85,9.1,0,.16,1,.1);
   rcBox(g,'#2b2b2b',0,0,6.6,23,1,.12);for(let i=0;i<12;i++)rcBox(g,gd,-11+i*2,1,6.6,.2,.25,.2);
   for(const x of[-4,-1.5,1.5,4]){rcBox(g,'#c8102e',x,0,5.4,.5,1.3,.4);rcBox(g,'#111111',x,1.3,5.4,.45,.8,.45)}
   g.add(rcMk(RCG.cyl,'#d8d0c0',0,0,11,9,.2,9));g.add(rcMk(RCG.cyl,RC_WATER,0,.2,11,7,.25,7));rcBox(g,'#f6f2e8',0,.2,11,2.4,3,2.4);rcCyl(g,'#f6f2e8',0,3.2,11,.7,1.8);rcCone(g,gd,0,5,11,.55,1.4);rcBall(g,gd,0,6.6,11,.4)},
 towerbridge(g){const st='#d9cfb8',bl='#4aa3df',sl='#5d6b78';
   for(const z of[-3,3]){rcBox(g,'#bfb6a0',0,0,z,4,1,3.2);rcBox(g,st,0,1,z,3,11,2.4);
     for(const x of[-1.35,1.35])for(const zz of[-1.05,1.05]){rcCyl(g,st,x,1,z+zz,.42,11.6);rcCone(g,sl,x,12.6,z+zz,.5,1.7)}
     const sp=new THREE.Mesh(new THREE.ConeGeometry(1.9,3,4),rcMat(sl));sp.geometry.rotateY(Math.PI/4);sp.position.set(0,12+1.5,z);g.add(sp);
     for(const x of[-1.52,1.52])for(const y of[4,7.5])rcBox(g,'#4f6b8a',x,y,z,.05,1.6,.7);rcBox(g,'#f2c230',0,12,z,.15,.15,2.6)}
   for(const x of[-1,1])rcBox(g,bl,x,9.3,0,.8,1.1,3.8);
   rcBox(g,bl,0,2.2,0,3.4,.5,3.7);rcBox(g,'#8f97a3',0,2.7,0,2.6,.05,3.7);
   for(const s of[-1,1]){rcBox(g,bl,0,2.2,s*6.6,3.4,.5,4.9);rcBox(g,'#8f97a3',0,2.7,s*6.6,2.6,.05,4.9);rcBox(g,st,0,0,s*9.4,4,3.2,1.6);
     for(const x of[-1.65,1.65])rcBeam(g,bl,[x,9.5,s*4.1],[x,3.2,s*9],.18)}},
 toweroflondon(g){const w='#d8ccb0',wt='#efe9dc',ld='#8a96a3';
   rcBox(g,'#6cc24a',0,0,0,17,.2,17);for(const[x,z,a,b]of[[0,-8,17,1.2],[0,8,17,1.2],[-8,0,1.2,17],[8,0,1.2,17]])rcBox(g,w,x,0,z,a,3,b);
   for(const x of[-8,8])for(const z of[-8,8]){rcCyl(g,w,x,0,z,1.3,4);rcCyl(g,'#c9bd9f',x,4,z,1.5,.5)}rcBox(g,w,0,0,8.4,3.2,4.6,2.2);
   rcBox(g,wt,0,0,0,6.5,7,5.5);for(let k=0;k<5;k++)for(const z of[-2.76,2.76])rcBox(g,'#4f6b8a',-2.4+k*1.2,3.5,z,.4,1,.06);
   for(const x of[-3,3])for(const z of[-2.5,2.5]){rcCyl(g,wt,x,0,z,.8,8.8);rcBall(g,ld,x,8.8,z,.85,1.1)}rcCyl(g,'#ffffff',3,9.8,2.5,.06,2.6);rcBox(g,'#c8102e',3.7,11.6,2.5,1.4,.8,.06);
   for(const[x,z]of[[-5,4],[-4.2,5],[5,-5]])rcBall(g,'#111111',x,.5,z,.35,.3)},
 shard(g){const gl=rcMat('#a9c9e6',{m:.5,r:.15});rcBox(g,'#cfd6dd',0,0,0,8,.3,8);const o=new THREE.Mesh(new THREE.ConeGeometry(3.4,34,6),gl);o.position.y=17.2;g.add(o);
   for(let k=0;k<6;k++){const a=k/6*Math.PI*2+.5;rcBox(g,'#e6f2fb',Math.cos(a)*.35,30.5,Math.sin(a)*.35,.12,3.6,.4).rotation.y=-a}},
 stpauls(g){const t='#ece4d0',d=rcMat('#9fb0be',{m:.3,r:.5}),gd=rcMat('#e2b33c',{m:.6,r:.3});
   rcBox(g,t,0,0,0,20,7,6);rcBox(g,'#8a96a3',0,7,0,19.6,.6,5.6);rcBox(g,t,0,0,0,6,6.5,15);rcBox(g,t,9.5,0,0,2,6,4.5);
   rcCyl(g,t,0,7,0,3.6,3.4);for(let k=0;k<16;k++){const a=k/16*Math.PI*2;rcCyl(g,'#f6f0e2',Math.cos(a)*3.9,7,Math.sin(a)*3.9,.22,3)}rcCyl(g,t,0,10,0,4.2,.5);
   rcBall(g,d,0,10.5,0,3.6,4.4);rcCyl(g,t,0,14.4,0,.7,1.8);rcBall(g,gd,0,16.4,0,.45);rcBox(g,gd,0,16.8,0,.15,1.3,.15);rcBox(g,gd,0,17.6,0,.7,.15,.15);
   for(const z of[-2.2,2.2]){rcBox(g,t,-10.2,0,z,2,9,2);rcCyl(g,t,-10.2,9,z,.9,2);rcBall(g,d,-10.2,11.2,z,.8,1.2)}
   for(let i=0;i<6;i++)rcCyl(g,'#f6f0e2',-11.6,0,-1.6+i*.64,.25,5);rcBox(g,t,-11.6,5,0,1.4,.8,4.4);for(let k=0;k<8;k++)rcBox(g,'#e9dcc0',-12.6-k*.25,0,0,.25,.15*(8-k),5)},
 nelson(g){rcBox(g,'#d8d0c0',0,0,0,12,.2,9);rcBox(g,'#e8e0cc',0,.2,0,2.2,2.2,2.2);rcCyl(g,'#e8e0cc',0,2.4,0,.55,13);rcBox(g,'#c9b78a',0,15.4,0,1.4,.6,1.4);rcCyl(g,'#7a7a7a',0,16,0,.3,1.6);rcBall(g,'#7a7a7a',0,17.8,0,.32);
   for(const[x,z]of[[1.9,0],[-1.9,0],[0,1.9],[0,-1.9]]){rcBox(g,'#3b3b3b',x,.2,z,x?1.4:.6,.9,z?1.4:.6);rcBox(g,'#3b3b3b',x*1.2,.2,z*1.2,.7,1.3,.7)}
   for(const x of[-3.8,3.8]){g.add(rcMk(RCG.cyl,'#e8e0cc',x,.2,1.5,3,.4,3));g.add(rcMk(RCG.cyl,RC_WATER,x,.25,1.5,2.6,.45,2.6));rcCyl(g,'#ffffff',x,.6,1.5,.22,1.6)}
   rcBox(g,'#e9dcc0',0,0,-6.5,14,4,3);for(let i=0;i<6;i++)rcCyl(g,'#f6f0e2',-1.8+i*.72,0,-4.8,.22,3.6);rcBox(g,'#e9dcc0',0,3.6,-4.8,4.6,.6,.8);rcCyl(g,'#e9dcc0',0,4,-6.5,1.2,1);rcBall(g,'#9fb0be',0,5,-6.5,1.2,1.2)},
 redbus(g){const bus=z=>{rcBox(g,'#d7261e',0,.45,z,1.6,2.7,6.4);rcBox(g,'#1d2a38',0,1.15,z,1.64,.55,6.1);rcBox(g,'#1d2a38',0,2.3,z,1.64,.55,6.1);rcBox(g,'#f4efe0',0,3.15,z,1.62,.06,6.42);rcBox(g,'#ffd23f',0,2.95,z+3.21,1,.35,.04);
   for(const zz of[-2.2,2.2])for(const xx of[-.78,.78])rcBox(g,'#111111',xx,0,z+zz,.22,.85,.85)};bus(0);bus(9)},
 battersea(g){const b='#a8553a';rcBox(g,b,0,0,0,10,7,7);rcBox(g,'#934a33',0,7,0,6,2,7);for(const x of[-4.6,4.6])for(const z of[-3.2,3.2]){rcCyl(g,'#f4f1ea',x,7,z,.6,8);rcCyl(g,'#d9d4c8',x,14.6,z,.66,.4)}},
 hagiasophia(g){const w='#e9a985',d=rcMat('#8fa4b8',{m:.3,r:.5}),m='#efe6d6';
   rcBox(g,w,0,0,0,14,6,12);rcBox(g,w,-8.5,0,0,3,4.5,8);rcBox(g,w,0,6,0,9,2.2,9);rcCyl(g,w,0,8.2,0,4,1.2);rcBall(g,d,0,9.4,0,4.2,3.3);rcBox(g,'#ffd23f',0,12.6,0,.15,1.3,.15);
   for(const x of[-4.6,4.6])rcBall(g,d,x,6.1,0,2.8,2.2);for(const[x,z]of[[-4.5,-4.5],[4.5,-4.5],[-4.5,4.5],[4.5,4.5]])rcBall(g,d,x,6,z,1.4,1.2);
   for(const[x,z]of[[-1,-6.1],[1,-6.1],[-1,6.1],[1,6.1]])rcBox(g,'#d98f6a',x*5,0,z,1.4,7,.9);
   for(const[x,z]of[[-8,-7],[8,-7],[-8,7],[8,7]]){rcCyl(g,m,x,0,z,.55,14);rcCyl(g,m,x,10,z,.85,.4);rcCone(g,'#7f8ea0',x,14,z,.56,3.2);rcBox(g,'#ffd23f',x,17.1,z,.1,.7,.1)}},
 bluemosque(g,o){const s='#ebe7df',d=rcMat('#7f9bbd',{m:.3,r:.45}),c='#d9d3c7',four=o&&o.four;
   rcBox(g,s,0,0,0,13,6,13);rcCyl(g,s,0,6,0,3.6,1.6);rcBall(g,d,0,7.6,0,3.8,3.4);rcBox(g,'#ffd23f',0,10.9,0,.15,1.3,.15);
   for(const[x,z]of[[-4.3,0],[4.3,0],[0,-4.3],[0,4.3]])rcBall(g,d,x,6,z,2.4,2);
   for(const[x,z]of[[-4.5,-4.5],[4.5,-4.5],[-4.5,4.5],[4.5,4.5]]){rcCyl(g,s,x,6,z,1.2,.6);rcBall(g,d,x,6.6,z,1.25,1.1)}
   rcBox(g,c,10.5,0,0,8,3,13);rcBox(g,'#f6f1e8',10.5,3,0,6,.1,10);for(const[x,z]of[[8.5,-4.5],[12.5,-4.5],[8.5,4.5],[12.5,4.5],[8.5,0],[12.5,0]])rcBall(g,d,x,3,z,1,.9);
   const mn=(x,z,h)=>{rcCyl(g,s,x,0,z,.5,h);for(let k=0;k<(h>15?3:2);k++)rcCyl(g,s,x,h*.5+k*2.6,z,.82,.35);rcCone(g,'#6f87a8',x,h,z,.55,3.4);rcBox(g,'#ffd23f',x,h+3.3,z,.1,.8,.1)};
   mn(-6.5,-6.5,17);mn(6.5,-6.5,17);mn(-6.5,6.5,17);mn(6.5,6.5,17);if(!four){mn(14.6,-6.5,13);mn(14.6,6.5,13)}},
 suleymaniye(g){RC_LM.bluemosque(g,{four:1})},
 topkapi(g){const w='#f1e6cf',r=rcMat('#8696a8',{m:.3,r:.5}),wl='#d9c6a0';
   g.add(rcMk(RCG.box,'#7cc85a',0,0,0,30,.2,22));rcBox(g,wl,0,0,-11,30,3,1);rcBox(g,wl,0,0,11,30,3,1);rcBox(g,wl,-15,0,0,1,3,22);rcBox(g,wl,15,0,0,1,3,22);
   for(const z of[-2,2]){rcCyl(g,w,-15,0,z,1.4,7);rcCone(g,'#6f7e90',-15,7,z,1.5,4)}rcBox(g,w,-15,0,0,1.6,5,3.2);
   rcBox(g,w,-3,0,-6,14,3.5,4);rcBox(g,w,6,0,4,12,3.5,5);rcBox(g,w,9,0,-5,6,4,6);rcBox(g,w,-1,0,8.5,13,3.5,3);
   for(let i=0;i<5;i++)rcBall(g,r,-8+i*2.6,3.5,-6,1.1,.9);for(let i=0;i<4;i++)rcBall(g,r,1.5+i*3,3.5,4,1.3,1);rcBall(g,r,9,4,-5,2,1.8);
   rcBox(g,w,-2,0,1,2.6,11,2.6);rcBox(g,'#e4d6b8',-2,11,1,3,1,3);rcCone(g,'#6f7e90',-2,12,1,2,5);rcBox(g,'#ffd23f',-2,17,1,.12,1,.12);
   for(let i=0;i<6;i++)rcCyl(g,w,-6+i*2,3.5,8.5,.35,2.2);for(const[x,z]of[[-8,1],[3,-1],[10,8],[12,0]])rcBall(g,'#3f9a3a',x,1.5,z,1.6)},
 galatatower(g){const s='#d6c3a0';rcCyl(g,s,0,0,0,3.2,18);for(let k=0;k<5;k++)rcBox(g,'#6b5a45',0,3+k*3,3.1,.6,1.3,.3);rcCyl(g,'#efe6d6',0,18,0,3.6,.5);rcCyl(g,s,0,18.5,0,3,3);
   for(let k=0;k<10;k++){const a=k/10*Math.PI*2;rcBox(g,'#4b5b6e',Math.cos(a)*3,19.2,Math.sin(a)*3,.6,1.5,.6).rotation.y=-a}rcCyl(g,'#efe6d6',0,21.5,0,3.5,.4);rcCone(g,'#5f7088',0,21.9,0,3.3,7.5);rcBall(g,'#ffd23f',0,29.5,0,.35)},
 maidenstower(g){g.add(rcMk(RCG.cyl,'#a59a8a',0,0,0,13,1.3,9));rcBox(g,'#f3efe6',-1,1.3,0,7,3.2,5);rcBox(g,'#c8553d',-1,4.5,0,7.2,.3,5.2);rcBox(g,'#f3efe6',2,1.3,0,2.8,8,2.8);rcBox(g,'#e9e2d2',2,9.3,0,3.2,.5,3.2);
   rcCyl(g,'#f3efe6',2,9.8,0,1.2,1.6);rcCone(g,rcMat('#8696a8',{m:.3,r:.5}),2,11.4,0,1.3,3.2);rcBox(g,'#e63946',2,14.5,0,.12,1.4,.12);rcBox(g,'#e63946',2.2,15.4,0,.9,.6,.05)},
 bosbridge(g){const st='#d8dde3',c='#c9d1d9';rcBox(g,'#9aa4ae',0,6,0,48,.8,4);rcBox(g,'#5f6b78',0,6.8,0,48,.1,3.2);
   for(const x of[-13,13]){for(const z of[-1.8,1.8])rcBox(g,st,x,0,z,1,23,1);for(const y of[8,15,22])rcBox(g,st,x,y,0,.9,.8,4.4)}
   for(const z of[-1.8,1.8]){const P=[];for(let k=0;k<=12;k++){const t=k/12;P.push([-13+26*t,23-15.5*(1-(2*t-1)**2),z])}
     for(let k=0;k<12;k++)rcBeam(g,c,P[k],P[k+1],.2);for(let k=1;k<12;k++)rcBeam(g,c,[P[k][0],6.8,z],P[k],.06);
     rcBeam(g,c,[-24,7,z],[-13,23,z],.2);rcBeam(g,c,[24,7,z],[13,23,z],.2)}
   for(const x of[-24,24])rcBox(g,'#b9c1c9',x,0,0,3,7,5)},
 dolmabahce(g){const w='#f7f3ea',t='#e2d8c4',dm=rcMat('#9fb3c6',{m:.3,r:.45});g.add(rcMk(RCG.box,'#7cc85a',0,0,-7.5,36,.2,7));
   rcBox(g,w,0,0,0,36,6,8);rcBox(g,t,0,6,0,36.4,.5,8.4);rcBox(g,w,0,0,0,10,9,9);rcBox(g,t,0,9,0,10.4,.5,9.4);rcCyl(g,w,0,9.5,0,3,1.5);rcBall(g,dm,0,11,0,3.1,2.4);
   for(let i=0;i<14;i++){const x=-17+i*2.6;if(Math.abs(x)<5.5)continue;rcCyl(g,'#ffffff',x,0,4.2,.3,5.8)}for(let i=0;i<4;i++)rcCyl(g,'#ffffff',-3.6+i*2.4,0,4.8,.35,8.6);
   rcBox(g,w,22,0,-3,2.2,10,2.2);rcBox(g,t,22,10,-3,2.6,.4,2.6);rcBall(g,'#ffffff',22,8,-1.9,.75,.75);rcCyl(g,w,22,10.4,-3,.9,1.6);rcBall(g,dm,22,12,-3,.95,.9)},
 bazaar(g){const w='#e8d3a8',d=rcMat('#9aa9b8',{m:.25,r:.5});rcBox(g,w,0,0,0,16,3,11);for(let i=0;i<6;i++)for(let j=0;j<4;j++)rcBall(g,d,-6.5+i*2.6,3,-3.8+j*2.55,1,.7);rcBox(g,'#c8553d',-8.1,0,0,.4,4.4,2.6);rcBox(g,'#ffd23f',-8.2,3.4,0,.2,.6,2)},
 ferry(g){const f=z=>{rcBox(g,'#ffffff',0,0,z,3,1.6,9);rcBox(g,'#1d3557',0,1.6,z,3.05,.3,9.05);rcBox(g,'#ffffff',0,1.9,z,2.6,1.4,6);rcBox(g,rcMat('#8fd3ff',{t:.85}),0,2.3,z,2.65,.6,5.4);rcCyl(g,'#f4efe0',0,3.3,z,.45,1.4);rcCyl(g,'#1d2a38',0,4.4,z,.47,.4)};f(0);f(16)},
 // New York
 liberty(g){const v='#6fbfa8',vd='#58a690',st='#d9cdb4',gd=rcMat('#ffd23f',{m:.5,r:.3,e:'#7a5200'});
   rcCyl(g,'#7fcf5a',0,.3,0,7.6,.3);for(const a of[0,Math.PI/4])rcBox(g,st,0,.6,0,9,1.6,9).rotation.y=a;rcTap(g,'#cbbd9f',0,2.2,0,2.9,2.3,6,4);rcBox(g,st,0,8.2,0,4.6,.7,4.6);
   rcTap(g,v,0,8.9,0,2,1.25,9,14);for(let k=0;k<7;k++){const a=k/7*Math.PI*2;rcBeam(g,vd,[Math.sin(a)*1.95,8.9,Math.cos(a)*1.95],[Math.sin(a+.25)*1.2,17,Math.cos(a+.25)*1.2],.16)}
   rcBeam(g,vd,[-1.35,17,.7],[1.5,11.5,1.5],.28);rcBall(g,v,0,17.9,0,1.45,.9);rcCyl(g,v,0,18.4,0,.45,.8);rcBall(g,v,0,19.9,0,.95,1.1);rcBall(g,vd,0,20,-.35,.95,1);
   rcCyl(g,vd,0,20.5,0,1.08,.4);for(let k=0;k<7;k++){const a=(k-3)*.42;rcBeam(g,v,[Math.sin(a)*.9,20.8,Math.cos(a)*.6],[Math.sin(a)*2.5,22.3+Math.cos(a)*.5,Math.cos(a)*1.3],.12)}
   rcBeam(g,v,[-1.1,18,0],[-2.2,23.4,.3],.48);rcTap(g,vd,-2.3,23.3,.3,.3,.8,1.2,10);rcBall(g,gd,-2.3,25.3,.3,.7,1.1);
   rcBeam(g,v,[1.1,18,0],[1.9,15.3,.9],.45);rcBox(g,vd,1.9,14.7,1.2,1.5,2.5,.4).rotation.z=-.18},
 empire(g){const s='#d9d2c2',w='#7d93ad',top='#c3ccd6';const tier=(y,a,h,b)=>{rcBox(g,s,0,y,0,a,h,b);for(let k=0;k<4;k++){const x=-a*.36+k*a*.24;rcBox(g,w,x,y+.5,0,a*.09,h-.9,b+.08)}for(let k=0;k<3;k++){const z=-b*.3+k*b*.3;rcBox(g,w,0,y+.5,z,a+.08,h-.9,b*.1)}};
   tier(0,9,4.5,7);tier(4.5,7.4,5,5.8);tier(9.5,5.8,21,4.8);tier(30.5,4.6,3.5,3.8);tier(34,3.4,2.4,2.9);rcCyl(g,top,0,36.4,0,1.1,3.6);rcCyl(g,rcMat('#4cc3ff',{e:'#1b6fa8'}),0,37.2,0,1.14,1.8);rcCone(g,top,0,40,0,1.1,1.6);rcCyl(g,'#aab4c0',0,41.2,0,.18,6)},
 chrysler(g){const s='#e6e3dc',w='#6f7f92',m=rcMat('#d3dde8',{m:.75,r:.2});rcBox(g,s,0,0,0,6.6,6,6.6);rcBox(g,s,0,6,0,5.2,18,5.2);for(let k=0;k<4;k++){const o=-1.8+k*1.2;rcBox(g,w,o,1,0,.45,22.5,5.26);rcBox(g,w,0,1,o,5.26,22.5,.45)}
   for(const x of[-2.6,2.6])for(const z of[-2.6,2.6])rcBall(g,m,x,24,z,.5);
   for(let k=0;k<6;k++){const r=2.5-k*.38,y=24+k*1.45;rcBox(g,m,0,y,0,r*2,1.5,r*2);for(const q of[0,Math.PI/2]){const o=rcMk(RCG.cyl,m,0,y+1.4,0,r*2,r*2,r*2.02);o.geometry=RCG.cylc;o.rotation.set(Math.PI/2,0,q);g.add(o)}
     for(const[a,b]of[[0,1],[0,-1],[1,0],[-1,0]])for(const q of[-.5,0,.5])rcBox(g,'#ffe08a',a*(r+.03)+(a?0:q*r),y+.6,b*(r+.03)+(b?0:q*r),a?.06:.32,.7,b?.06:.32)}
   rcCone(g,m,0,33.4,0,.75,9)},
 onewtc(g){const gl=rcMat('#8fc3ea',{m:.55,r:.12,ds:1});rcBox(g,'#cfdbe6',0,0,0,7,4,7);const h=36,a=3.5,b=2.5,P=[],q=[[-a,-a],[a,-a],[a,a],[-a,a]],t=[[0,-b*1.41],[b*1.41,0],[0,b*1.41],[-b*1.41,0]];
   for(let k=0;k<4;k++){const n=(k+1)%4;P.push(q[k][0],0,q[k][1],t[k][0],h,t[k][1],q[n][0],0,q[n][1],q[n][0],0,q[n][1],t[k][0],h,t[k][1],t[n][0],h,t[n][1])}
   const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(P,3));ge.computeVertexNormals();const o=new THREE.Mesh(ge,gl);o.position.y=4;g.add(o);
   rcBox(g,'#dfe8f0',0,39.9,0,5,.6,5).rotation.y=Math.PI/4;rcCyl(g,'#dfe8f0',0,40.5,0,1.7,.9);rcCyl(g,'#c9d3dd',0,41.4,0,.28,11);rcBall(g,rcMat('#ff5a5a',{e:'#a01818'}),0,52.6,0,.45);
   for(const z of[7.5,13])for(const[c,s]of[['#4a5a6a',4.4],[RC_WATER,3.6]])rcBox(g,c,2,0,z,s,c===RC_WATER?.42:.36,s)},
 brooklynbridge(g){const s='#c39a6b',d='#8f6b45',c='#e6ecf2';rcBox(g,'#a9825a',0,5,0,46,.7,4.2);rcBox(g,'#5f6b78',0,5.7,0,46,.08,3.4);rcBox(g,'#d9b98a',0,5.75,0,46,.25,.8);
   for(const x of[-10,10]){rcBox(g,d,x,0,0,3.4,3,6.4);for(const z of[-2.4,0,2.4])rcBox(g,s,x,3,z,2.2,11,1.1);rcBox(g,s,x,13.4,0,2.3,3.2,5.9);rcBox(g,d,x,16.6,0,2.7,.6,6.4);
     for(const z of[-1.2,1.2])for(const q of[-1,1]){const b=rcBox(g,s,x,12.3,z+q*.42,2.15,1.5,.42);b.rotation.x=q*.6}}
   for(const z of[-2.1,2.1]){const Y=t=>6.6+10*t*t;for(let k=0;k<10;k++){const a=-1+k*.2,b=a+.2;rcBeam(g,c,[a*10,Y(a),z],[b*10,Y(b),z],.17);rcBeam(g,c,[a*10,5.7,z],[a*10,Y(a),z],.06)}
     for(const q of[-1,1]){rcBeam(g,c,[q*10,16.6,z],[q*22.5,5.8,z],.17);for(let k=1;k<6;k++){rcBeam(g,c,[q*10,16,z],[q*(10+k*2),5.8,z],.05);rcBeam(g,c,[q*10,16,z],[q*(10-k*1.6),5.8,z],.05)}}}
   for(const x of[-21.5,21.5])rcBox(g,d,x,0,0,3,5,5)},
 steelbridge(g){const s='#7f9bb8',c='#a9bccd';rcBox(g,s,0,4.6,0,36,.9,3.4);rcBox(g,'#5f6b78',0,5.5,0,36,.08,2.8);for(const x of[-9,9])for(const z of[-1.6,1.6]){rcBeam(g,s,[x-.7,0,z],[x,14,z],.35);rcBeam(g,s,[x+.7,0,z],[x,14,z],.35);rcBox(g,s,x,9.5,0,.6,.6,3.4);rcBox(g,s,x,13.4,0,.7,.7,3.6)}
   for(const z of[-1.6,1.6]){const Y=t=>6.2+7.6*t*t;for(let k=0;k<8;k++){const a=-1+k*.25,b=a+.25;rcBeam(g,c,[a*9,Y(a),z],[b*9,Y(b),z],.15);rcBeam(g,c,[a*9,5.5,z],[a*9,Y(a),z],.06)}for(const q of[-1,1])rcBeam(g,c,[q*9,13.8,z],[q*17.5,5.6,z],.15)}},
 timessquare(g){const cs=['#ff4f7b','#ffd23f','#4cc3ff','#7ed957','#ff6b35','#b56cff'];const scr=(x,y,z,w,h,rx,k)=>{const c=cs[k%6];rcBox(g,rcMat(c,{e:c,r:.4}),x,y,z,rx?.18:w,h,rx?w:.18);rcBox(g,'#ffffff',x+(rx?-Math.sign(x)*.1:0),y+h*.3,z+(rx?0:.1),rx?.06:w*.6,h*.14,rx?w*.6:.06);rcBox(g,'#1d3557',x+(rx?-Math.sign(x)*.1:0),y+h*.56,z+(rx?0:.1),rx?.06:w*.4,h*.12,rx?w*.4:.06)};
   let k=0;for(const s of[-1,1])for(let i=0;i<4;i++){const h=9+((i*5+(s>0?2:0))%4)*2.6,z=-7.5+i*5;rcBox(g,['#55637a','#6b7a90','#7a6a86'][(i+(s>0?1:0))%3],s*5.4,0,z,4.4,h,4.4);scr(s*3.1,1.8,z,3.4,2.6,1,k++);scr(s*3.1,5,z,3.4,3.2,1,k+++2);scr(s*5.4,h-3.6,z+2.3,3.4,3,0,k)}
   rcBox(g,'#8a94a3',0,0,-11.5,3.6,17,3.2);for(let q=0;q<4;q++)scr(0,2+q*3.6,-9.8,3.1,3,0,q+1);
   rcCyl(g,'#e8eef5',0,17,-11.5,.14,6);rcBall(g,rcMat('#fff3a8',{e:'#c79a1a',m:.3,r:.2}),0,21.2,-11.5,1.15);
   for(let q=0;q<5;q++)rcBox(g,'#e63946',0,.2+q*.4,10.4+q*.55,3.6,.4,.55)},
 flatiron(g){const sh=new THREE.Shape();sh.moveTo(-3.2,-4);sh.lineTo(2.2,-4);sh.quadraticCurveTo(2.6,-3.8,2.4,-3);sh.lineTo(.5,6);sh.quadraticCurveTo(0,6.8,-.5,6);sh.lineTo(-3.4,-3);sh.closePath();
   const fl=(c,y,h,s)=>{const ge=new THREE.ExtrudeGeometry(sh,{depth:h,bevelEnabled:false});ge.rotateX(-Math.PI/2);const o=new THREE.Mesh(ge,rcMat(c));o.position.y=y;o.scale.set(s,1,s);g.add(o)};
   fl('#cdb48a',0,3,1.03);for(let k=0;k<9;k++){fl('#e8d6b0',3+k*1.5,.8,1);fl('#8a7a63',3.8+k*1.5,.7,.97)}fl('#e8d6b0',16.5,1,1);fl('#cdb48a',17.5,.8,1.1)},
 guggenheim(g){const w='#fbfaf5',d='#8a94a3';rcBox(g,w,0,0,0,15,2.4,7);rcBox(g,w,5,2.4,0,4.6,3.6,5);for(let k=0;k<5;k++){rcTap(g,w,-3,2.4+k*1.7,0,2.6+k*.42,2.85+k*.42,1.35,28);rcCyl(g,d,-3,3.75+k*1.7,0,2.5+k*.42,.35)}rcBall(g,rcMat('#bfe9ff',{t:.85,m:.3,r:.1}),-3,10.6,0,3,1);rcBox(g,'#8d7a62',3,2.4,-3.5,6,8,2.2)},
 unhq(g){rcBox(g,rcMat('#7fb8c9',{m:.45,r:.2}),0,0,0,2,15,8);for(let k=1;k<10;k++)rcBox(g,'#dfeaf0',0,k*1.5,0,2.06,.2,7.9);for(const z of[-4.1,4.1])rcBox(g,'#f4f6f8',0,0,z,2.2,15.3,.3);rcBox(g,'#f1efe8',-1,0,-7.5,5,3,5);
   ['#e63946','#ffd23f','#4c8dff','#2a9d5c','#ff6b35','#ffffff','#b56cff'].forEach((c,i)=>{rcCyl(g,'#dfe4ea',-4.2,0,-5+i*1.6,.07,3.4);rcBox(g,c,-4.2,2.5,-4.5+i*1.6,.06,.8,1)})},
 cpark(g){g.add(rcMk(RCG.cyl,RC_WATER,0,.12,0,13,.12,8));rcBeam(g,'#f6efe0',[-3,.4,4.2],[-1,1.5,0],.45);rcBeam(g,'#f6efe0',[-1,1.5,0],[1,.4,-4.2],.45);
   rcCyl(g,'#ff4f7b',-1,.1,7.5,2.2,.4);for(let k=0;k<6;k++){const a=k/6*Math.PI*2;rcCyl(g,'#ffd23f',-1+Math.cos(a)*1.8,.5,7.5+Math.sin(a)*1.8,.1,2);rcBall(g,'#ffffff',-1+Math.cos(a)*1.8,1.3,7.5+Math.sin(a)*1.8,.35)}rcCone(g,'#4cc3ff',-1,2.5,7.5,2.6,1.7);
   for(const[x,z,c]of[[3,1.5,'#ffffff'],[-3.6,-1,'#ff6b35'],[2,-2.2,'#ffd23f']])rcBox(g,c,x,.24,z,1.2,.4,.5)},
 taxi(g){const t=(x,z)=>{rcBox(g,'#ffc81f',x,.35,z,1.7,.9,4);rcBox(g,'#1d2a38',x,1.25,z-.1,1.45,.7,2.1);rcBox(g,'#ffc81f',x,1.95,z-.1,1.45,.1,2);rcBox(g,'#ffffff',x,2.05,z,.7,.35,.4);for(const s of[-1,1])for(const q of[-1.2,1.2])rcBox(g,'#222222',x+s*.75,0,z+q,.3,.7,.7)};t(0,0);t(0,8);t(0,-7)},
 siferry(g){const b=z=>{rcBox(g,'#ff7a1a',0,0,z,5,2.4,14);rcBox(g,'#ffa14d',0,2.4,z,4.4,1.6,12);rcBox(g,rcMat('#bfe9ff',{t:.85}),0,2.8,z,4.5,.7,11);for(const q of[-4,4])rcBox(g,'#ffffff',0,4,z+q,2,1.1,1.8);rcCyl(g,'#1d3557',0,4,z,.7,1.8)};b(0)},
 // Rio de Janeiro
 christ(g){const w='#f4f1e8',sh='#dcd7c8',M=[[21,0],[17.5,6],[12.5,14],[8,23],[5,30],[3.4,34],[0,34.4]];rcLathe(g,'#4f9d3a',0,0,0,M);
   for(let k=0;k<5;k++){const a=k*1.3+.4;rcBall(g,k%2?'#8a8378':'#9a9388',Math.cos(a)*7.5,20+k%3,Math.sin(a)*7.5,3,5.5)}for(let k=0;k<26;k++){const a=k*2.4,t=(k%6)/6,r=19.5-t*11;rcBall(g,['#3f8a36','#5fb04a','#6cc24a'][k%3],Math.cos(a)*r,2.5+t*17,Math.sin(a)*r,2.3,1.8)}
   rcCyl(g,'#cfc8b8',0,33.6,0,5.4,.9);rcBox(g,'#5b5f66',0,34.5,0,4.6,2.6,4.6);const c=new THREE.Group();c.position.y=37.1;c.scale.setScalar(1.7);g.add(c);
   rcTap(c,w,0,0,0,1.55,1.05,8.6,14);for(let k=0;k<5;k++)rcBox(c,sh,-.9+k*.45,.3,1.02+(k===2?.14:0),.14,6.4,.3);rcBox(c,w,0,7.4,0,3.2,2,1.7);
   for(const q of[-1,1]){rcBeam(c,w,[q*1,8.6,0],[q*6.6,8.5,0],.62);rcTap(c,w,q*4.6,6.5,0,.35,.95,1.7,10);rcBeam(c,w,[q*6.4,8.5,0],[q*7.8,8.5,.1],.32)}
   rcCyl(c,w,0,9.2,0,.45,.9);rcBall(c,w,0,10.9,.05,.85,1.1);rcBall(c,sh,0,10.8,-.3,.92,1.15)},
 sugarloaf(g){const r='#8b7d70',gr='#4f9d3a';rcLathe(g,gr,0,0,0,[[15,0],[13,3],[10.5,5.5],[9,6]]);rcLathe(g,r,0,3,0,[[10.6,0],[10.2,6],[9.2,14],[7.6,21],[5.2,26.5],[2.6,29.2],[0,30]],1,.82);
   rcBall(g,gr,0,31.4,0,3.6,1.6);rcBox(g,'#f4f1e8',0,32,0,4,1.6,3);rcBox(g,'#e63946',0,33.6,0,4.3,.3,3.3);
   rcLathe(g,gr,-29,0,1,[[12,0],[11,5],[8.5,10],[5,13],[0,14]],1,.75);rcBall(g,r,-26,6,6.4,5,5.5);rcBox(g,'#f4f1e8',-29,13.4,1,4,1.6,3);rcBox(g,'#e63946',-29,15,1,4.3,.3,3.3);
   const A=[-27,15.8,1],B=[-2,33.4,0],at=t=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t-8*t*(1-t),A[2]+(B[2]-A[2])*t];for(const z of[-.5,.5])for(let k=0;k<10;k++){const a=at(k/10),b=at((k+1)/10);a[2]+=z;b[2]+=z;rcBeam(g,'#2b3440',a,b,.13)}
   for(const[t,c]of[[.33,'#ffd23f'],[.7,'#ff6b35']]){const q=at(t);rcBeam(g,'#2b3440',[q[0],q[1]-1.3,q[2]],q,.15);rcBox(g,c,q[0],q[1]-3.4,q[2],3.2,2.2,2.2);rcBox(g,'#bfe9ff',q[0],q[1]-2.6,q[2],3.26,.9,2.26)}},
 copacabana(g){const w='#fbf8f0';rcBox(g,w,0,0,-11,20,8,5);rcBox(g,w,0,8,-11,9,2,5);rcBox(g,'#c9b98f',0,10,-11,9.4,.4,5.4);rcBox(g,'#c9b98f',0,7.9,-11,20.4,.4,5.4);for(let k=0;k<9;k++)for(const y of[1.2,3.6,5.8])rcBox(g,'#4f6b8a',-8.6+k*2.15,y,-8.46,.9,1.4,.08);rcBox(g,rcMat('#4cc3ff'),0,0,-6.2,8,.35,2.6);
   rcBox(g,w,0,.05,-1.6,34,.3,3.2);const wv=(x0,c)=>{for(let k=0;k<6;k++){const a=k/6,b=(k+1)/6,f=t=>[x0+Math.sin(t*Math.PI*2)*.55,.22,-3.1+t*3];rcBeam(g,c,f(a),f(b),.2)}};for(let k=0;k<21;k++)wv(-16+k*1.6,'#22262c');
   rcBox(g,'#f6e2ab',0,.02,4,34,.2,8);['#e63946','#ffd23f','#4cc3ff','#7ed957','#ff6b35','#b56cff','#ff4f7b'].forEach((c,k)=>{const x=-14+k*4.6,z=3+(k%3)*1.9;rcCyl(g,'#ffffff',x,.2,z,.1,2.3);rcCone(g,c,x,2.1,z,1.5,.9);rcBox(g,c,x+1.3,.2,z+.4,.8,.2,1.8)});
   for(let k=0;k<6;k++)rcPalm(g,-15+k*6,.8,6.5+(k%2));rcBox(g,'#ffffff',9,1.6,6.6,.06,.9,3.4);for(const z of[4.9,8.3])rcCyl(g,'#e63946',9,.2,z,.1,2.4)},
 maracana(g){const el=(r1,r2,h,y,c)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r2,r1,h,44,1,true),rcMat(c,{ds:1}));o.position.y=y+h/2;o.scale.z=.84;g.add(o)};el(14.5,15,5,0,'#e9e4d8');el(15.1,15.1,.5,5,'#4f8fd6');for(let k=0;k<30;k++){const a=k/30*Math.PI*2;rcBox(g,'#c9c2b2',Math.cos(a)*15,0,Math.sin(a)*12.6,.5,5.2,.5).rotation.y=-a}
   el(9.2,14.2,4.6,.4,'#ffd23f');el(11,14.4,1.4,3.7,'#3f7fd0');const rf=new THREE.Mesh(new THREE.RingGeometry(10,15.6,44),rcMat('#ffffff',{ds:1,r:.5}));rf.rotation.x=-Math.PI/2;rf.scale.y=.84;rf.position.y=6.4;g.add(rf);
   rcBox(g,'#4fae44',0,.2,0,15,.3,10);for(let k=0;k<5;k++)rcBox(g,'#5fc452',-6+k*3,.21,0,1.5,.32,10);for(const x of[-7.2,0,7.2])rcBox(g,'#ffffff',x,.24,0,.2,.34,9.6);for(const z of[-4.7,4.7])rcBox(g,'#ffffff',0,.24,z,14.6,.34,.2);for(const x of[-7.2,7.2]){rcBox(g,'#ffffff',x,.5,0,.2,1.6,2.8)}rcBall(g,'#ffffff',1.6,1.1,1,.55)},
 lapa(g){const w='#fbfaf4';for(let k=0;k<12;k++){const x=-13.75+k*2.5;for(const y of[0,4.6])rcBox(g,w,x,y,0,.75,3.4,1.9)}
   const sh=new THREE.Shape();sh.moveTo(-1.25,0);sh.lineTo(-.9,0);sh.absarc(0,0,.9,Math.PI,0,true);sh.lineTo(1.25,0);sh.lineTo(1.25,1.3);sh.lineTo(-1.25,1.3);sh.closePath();const ge=new THREE.ExtrudeGeometry(sh,{depth:1.9,bevelEnabled:false,curveSegments:8});
   for(let k=0;k<11;k++)for(const y of[3.3,7.9]){const o=rcMk(ge,w,-12.5+k*2.5,y,-.95);g.add(o)}rcBox(g,'#e9e4d6',0,9.1,0,28.6,.4,2.3);
   rcBox(g,'#ffd23f',2,9.9,0,5,.8,1.5);rcBox(g,'#7a4a24',2,9.6,0,5.4,.3,1.6);for(const q of[-2.3,-.8,.8,2.3])for(const z of[-.65,.65])rcCyl(g,'#ffd23f',2+q,10.7,z,.1,1.3);rcBox(g,'#ffd23f',2,12,0,5.6,.35,1.8);rcBox(g,'#2b6fd6',2,10.2,.78,3.2,.3,.06)},
 riocathedral(g){rcTap(g,'#a79f92',0,0,0,8,3.4,17,28);for(let k=0;k<11;k++){const t=k/11,r=8-4.6*t;const o=rcCyl(g,k%2?'#8a8276':'#bdb5a6',0,.4+k*1.5,0,r+.12,.5)}
   ['#ff4f7b','#ffd23f','#4cc3ff','#7ed957'].forEach((c,k)=>{const a=k*Math.PI/2+.4,d=new THREE.Vector3(Math.cos(a),0,Math.sin(a));rcBeam(g,rcMat(c,{e:c}),[d.x*7.9,1.2,d.z*7.9],[d.x*3.6,16.6,d.z*3.6],.75)});rcCyl(g,'#dfe9f2',0,17,0,3.3,.3);rcBox(g,'#ffffff',0,17.3,0,.3,.3,4);rcBox(g,'#ffffff',0,17.3,0,4,.3,.3)},
 selaron(g){const cs=['#e63946','#ffd23f','#2a9d5c','#2b6fd6','#ff6b35','#ffffff'];for(let k=0;k<12;k++){rcBox(g,cs[0],0,0,5-k,4.4,.45*(k+1),1);for(let i=0;i<6;i++)rcBox(g,cs[(i*5+k*2)%6],-1.85+i*.74,.45*k+.05,5.52-k,.55,.34,.06)}
   for(const q of[-1,1])for(let k=0;k<3;k++){rcBox(g,['#4cc3ff','#ff8fab','#ffd98a','#7ed9a0','#ffb26b','#c9a2ff'][k+(q>0?3:0)],q*4.1,k*1.6,3.6-k*3.8,3.4,5.5,3.4);rcBox(g,'#b5532f',q*4.1,k*1.6+5.5,3.6-k*3.8,3.7,.5,3.7);for(const z of[-.8,.8])rcBox(g,'#4f6b8a',q*2.36,k*1.6+3,3.6-k*3.8+z,.06,1.3,.8)}},
 sambadrome(g){rcBox(g,'#cfd3d8',0,.1,0,5,.15,30);for(const q of[-1,1])for(let k=0;k<5;k++){const z=-11.6+k*5.4;for(let i=0;i<4;i++)rcBox(g,['#f4f1e8','#ffd23f','#f4f1e8','#4cc3ff'][i],q*(3.4+i*1.1),0,z,1.1,1.2+i*1.1,4.6)}
   for(const q of[-1,1])rcBeam(g,'#ffffff',[q*3.4,0,-16.5],[q*1.9,10,-16.5],.6);for(let k=0;k<8;k++){const f=t=>[Math.cos(t*Math.PI)*-1.9,10-Math.sin(t*Math.PI)*2.6,-16.5];rcBeam(g,'#ffffff',f(k/8),f((k+1)/8),.5)}
   [['#ff4f7b','#ffd23f',-6],['#7ed957','#b56cff',2],['#4cc3ff','#ff6b35',9.5]].forEach(([a,b,z])=>{rcBox(g,a,0,.25,z,3.4,1.5,5);rcBox(g,b,0,1.75,z-.8,2.6,1,2.8);for(let k=0;k<7;k++){const t=(k-3)*.4;rcBeam(g,k%2?a:b,[0,2.6,z-1.4],[Math.sin(t)*3.2,2.6+Math.cos(t)*3.4,z-1.7],.24)}rcBall(g,'#ffe08a',0,3.6,z-.4,.8)})},
 tomorrow(g){const w='#ffffff';rcBox(g,'#d9d4c8',0,.02,0,12,.6,34);rcBox(g,RC_WATER,0,.3,0,10.6,.4,32);rcBox(g,'#e9eef3',0,.6,1,5.4,3,22);rcBox(g,rcMat('#8fd3ff',{t:.85,m:.3,r:.15}),0,1.4,1,5.5,1.6,21);
   const sh=new THREE.Shape();sh.moveTo(-17,5.2);sh.quadraticCurveTo(-4,7.6,17,5.6);sh.quadraticCurveTo(-2,4.6,-17,5.2);const ge=new THREE.ExtrudeGeometry(sh,{depth:4.6,bevelEnabled:false,curveSegments:10});ge.rotateY(Math.PI/2);ge.translate(-2.3,0,0);g.add(new THREE.Mesh(ge,rcMat(w)));
   for(let k=0;k<15;k++){const z=-14+k*2,l=3.2+Math.sin(k/14*Math.PI)*3.2;for(const q of[-1,1]){const o=rcBox(g,w,q*(1.6+l/2),6.1,z,l,.2,.9);o.rotation.z=q*.26}}for(let k=0;k<9;k++)for(const q of[-1,1])rcBeam(g,w,[q*2.8,.6,-7+k*2],[q*2.1,5.4,-6+k*2],.17)},
 doisirmaos(g){const r='#7d7468',gr='#4f9d3a';rcLathe(g,gr,0,0,0,[[21,0],[17,5],[11,9],[0,11]],1,.8);rcLathe(g,r,-5,0,0,[[11,0],[9.5,12],[6.5,24],[3.4,31],[0,33.5]],1,.85);rcLathe(g,r,8,0,3,[[9.5,0],[8,10],[5.4,18],[2.6,22.5],[0,24]],1,.85);rcBall(g,gr,-5,31.8,0,3.6,2.4);rcBall(g,gr,8,22.6,3,3,2);
   [['#ff4f7b','#ffd23f',4,38,10],['#4cc3ff','#ffffff',16,31,14],['#7ed957','#ff6b35',-9,28,17]].forEach(([a,b,x,y,z])=>{for(const q of[-1,1]){const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-1.6,0,0,1,q*4.2,.5,1.4],3));ge.computeVertexNormals();const o=new THREE.Mesh(ge,rcMat(q<0?a:b,{ds:1}));o.position.set(x,y,z);g.add(o)}rcBox(g,'#1d3557',x,y-1.3,z,.4,.4,1.8)})},
 mac(g){rcCyl(g,RC_WATER,0,.1,0,5,.3);rcTap(g,'#ffffff',0,0,0,1.5,2.1,3,20);rcTap(g,'#ffffff',0,3,0,2.1,7,3.4,32);rcCyl(g,'#33506e',0,6.4,0,6.95,1);rcTap(g,'#ffffff',0,7.4,0,7.2,5.6,1.5,32);rcCyl(g,'#e9eef3',0,8.9,0,2.2,.4);
   for(let k=0;k<14;k++){const a=k/14*5.4,b=(k+1)/14*5.4,R=t=>7.5-t*.35;rcBeam(g,'#e63946',[Math.cos(a)*R(a),.3+a*.62,Math.sin(a)*R(a)],[Math.cos(b)*R(b),.3+b*.62,Math.sin(b)*R(b)],.42)}},
 niteroi(g,o){rcNit(g,0)},niteroimid(g){rcNit(g,1)},
 sdu(g){rcBox(g,'#5f6b78',0,.08,0,3.2,.2,28);for(let k=0;k<9;k++)rcBox(g,'#ffffff',0,.12,-12+k*3,.25,.2,1.5);const p=new THREE.Group();p.position.set(0,7,-12);p.rotation.x=-.2;g.add(p);const w='#ffffff';const f=rcMk(RCG.cylc,w,0,0,0,1.5,8,1.5);f.rotation.x=Math.PI/2;p.add(f);rcBall(p,w,0,0,4,.75,.75);rcBall(p,'#2a9d5c',0,0,-4,.75,.75);rcBox(p,w,0,-.2,0,10,.2,1.7);rcBox(p,'#ffd23f',0,.4,-3.7,.2,2.3,1.4);rcBox(p,w,0,.4,-3.9,3.6,.16,1);for(const q of[-2.4,2.4])rcBox(p,'#2b6fd6',q,-.9,.4,.7,.7,1.6);rcBox(g,'#e9eef3',5,0,3,3.4,2.4,12);rcCyl(g,'#e9eef3',5,2.4,-4,.6,4);rcCyl(g,'#33506e',5,6.4,-4,1.1,1)},
 // Tokyo
 skytree(g){const w='#e8f0f6',b='#9fb9cc',L=(r,y,k,o)=>[Math.cos(k/3*Math.PI*2+o)*r,y,Math.sin(k/3*Math.PI*2+o)*r];rcCyl(g,'#cfd8df',0,0,0,8,.5);rcBox(g,'#d9e4ec',-7,0,4,12,4,7);rcBox(g,rcMat('#8fc3ea',{m:.4,r:.2}),-7,1,4,12.1,1.6,7.1);
   rcTap(g,b,0,.5,0,2.6,2,44,14);const R=t=>5.6-3.1*Math.pow(t,.6);
   for(let q=0;q<11;q++){const t=q/11,u=(q+1)/11,y=.5+t*43,Y=.5+u*43;for(let k=0;k<3;k++){rcBeam(g,w,L(R(t),y,k,.5),L(R(u),Y,k,.5),.5);rcBeam(g,w,L(R(t),y,k,.5),L(R(u),Y,k+1,.5),.17);rcBeam(g,w,L(R(t),y,k+1,.5),L(R(u),Y,k,.5),.17);rcBeam(g,w,L(R(u),Y,k,.5),L(R(u),Y,k+1,.5),.17)}}
   const gl=rcMat('#4c9fd6',{m:.4,r:.2});const deck=(y,a)=>{rcTap(g,w,0,y,0,a*.62,a,2,24);rcCyl(g,gl,0,y+2,0,a*.97,1.3);rcCyl(g,w,0,y+3.3,0,a,.5)};deck(41,4.7);rcTap(g,w,0,44.5,0,2,1.7,8,14);deck(51.5,3.5);
   rcTap(g,w,0,55,0,1.5,1.1,5,12);rcCyl(g,b,0,60,0,.8,6);rcCyl(g,w,0,66,0,.45,8);for(const y of[62,65.6,70])rcCyl(g,w,0,y,0,1,.35);rcBall(g,rcMat('#b56cff',{e:'#6a2fb0'}),0,74,0,.5)},
 tokyotower(g){const o='#f0532d',w='#ffffff',P=[[7,0],[4.6,6],[3.2,12],[2.3,18.5],[1.7,25],[1.1,31],[.7,36]],C=[[1,1],[1,-1],[-1,-1],[-1,1]];
   rcBox(g,'#d9d4c7',0,0,0,8,3,8);rcBox(g,'#7f93a8',0,1,0,8.1,1,8.1);
   for(let i=0;i<6;i++){const[a,y]=P[i],[b,Y]=P[i+1],c=i===3||i===5?w:o,r=.62-i*.07;for(let k=0;k<4;k++){const[s,t]=C[k],[u,v]=C[(k+1)%4];rcBeam(g,c,[s*a,y,t*a],[s*b,Y,t*b],r);if(i){rcBeam(g,c,[s*a,y,t*a],[u*b,Y,v*b],r*.4);rcBeam(g,c,[u*a,y,v*a],[s*b,Y,t*b],r*.4)}rcBeam(g,c,[s*b,Y,t*b],[u*b,Y,v*b],r*.6)}}
   for(const[s,t]of C){const[u,v]=[t,-s];for(let k=0;k<6;k++){const f=q=>{const A=q*Math.PI;return[(s*(1+Math.cos(A))/2+u*(1-Math.cos(A))/2)*5.4,2.4+Math.sin(A)*3.4,(t*(1+Math.cos(A))/2+v*(1-Math.cos(A))/2)*5.4]};rcBeam(g,o,f(k/6),f((k+1)/6),.28)}}
   rcBox(g,w,0,17,0,6.4,1,6.4);rcBox(g,rcMat('#4c6f94',{m:.4,r:.2}),0,18,0,6.1,1.5,6.1);rcBox(g,w,0,19.5,0,6.4,.6,6.4);rcCyl(g,w,0,29.5,0,1.9,1.7);rcCyl(g,'#4c6f94',0,30,0,1.95,.7);
   rcCyl(g,o,0,36,0,.5,3);rcCyl(g,w,0,39,0,.36,3);rcCyl(g,o,0,42,0,.24,3)},
 sensoji(g){const r='#d8392b',w='#fbf3e2',gr='#5d6b7a',gd='#ffcf3f';rcBox(g,'#d9d2c4',0,0,0,27,.3,36);
   rcBox(g,'#c9c1b0',0,.3,-10,16,1.4,11);rcBox(g,w,0,1.7,-10,12.4,4.6,8);for(let k=0;k<7;k++)for(const z of[-14.2,-5.8])rcCyl(g,r,-6.3+k*2.1,1.7,z,.32,4.6);for(const x of[-6.3,6.3])for(const z of[-11.4,-8.6])rcCyl(g,r,x,1.7,z,.32,4.6);rcBox(g,r,0,5.6,-10,13.4,.7,9.2);rcRoof(g,gr,0,6.3,-10,18,6.4,14,.5);rcBox(g,gd,0,12.5,-10,8.6,.5,.7);
   for(let k=0;k<4;k++)rcBox(g,'#e6decd',0,.3,-3.8+k*.5,5,1.4-k*.35,.6);
   for(const x of[-4.4,-1.8,1.8,4.4])for(const z of[13,15.4])rcCyl(g,r,x,.3,z,.42,5.4);rcBox(g,r,0,5.2,14.2,10.4,1,3.4);rcRoof(g,gr,0,6.2,14.2,13.4,3.4,6.4,.62);rcBall(g,'#e8402f',0,3.3,15.6,1.35,1.75);for(const y of[1.5,4.7])rcCyl(g,'#22262c',0,y,15.6,.9,.35);rcBox(g,'#22262c',0,2.7,16.9,.35,1.3,.12);for(const q of[-3.1,3.1])rcBox(g,w,q,.3,14.2,1.9,4.7,2);
   for(let k=0;k<5;k++)for(const q of[-1,1]){rcBox(g,['#fff6e6','#ffe3c2'][k%2],q*4.4,.3,10.4-k*2.6,2.6,1.7,2.2);rcBox(g,[r,'#2a9d5c','#ffcf3f','#4c8dff',r][k],q*4.2,2,10.4-k*2.6,3.3,.35,2.4)}
   for(let k=0;k<5;k++){const s=5.2-k*.55,y=.8+k*3.1;rcBox(g,r,-9.6,y,-2,s,2,s);rcBox(g,w,-9.6,y+.4,-2,s+.06,1,s*.6);rcRoof(g,gr,-9.6,y+1.9,-2,s+3.4,1.5,s+3.4,.45)}rcBox(g,'#c9c1b0',-9.6,.3,-2,7,.5,7);rcCyl(g,gd,-9.6,16.4,-2,.16,4.4);for(let k=0;k<4;k++)rcCyl(g,gd,-9.6,17+k*.8,-2,.55-k*.08,.18);rcBall(g,gd,-9.6,20.8,-2,.3)},
 edopalace(g){const st='#a8a49a',w='#fdfcf7',gr='#5f7480';const ring=(a,b,c,y)=>{const o=rcMk(RCG.box,c,0,y,0,a,.3,b);g.add(o)};ring(34,34,RC_WATER,.02);ring(27,27,'#8d897f',.1);ring(26,26,'#7cc85a',.2);
   const yag=(x,z,s,n)=>{rcTap(g,st,x,.2,z,4.6*s,3.8*s,3.2*s,4);for(let k=0;k<n;k++){const a=(5-k*1.2)*s,y=(3.4+k*2.9)*s;rcBox(g,w,x,y,z,a,2*s,a*.86);rcBox(g,'#33414d',x,y+.7*s,z,a+.05,.5*s,a*.5);rcRoof(g,gr,x,y+2*s,z,a+2*s,1.5*s,a*.86+2*s,.42)}};yag(-9.5,9.5,1.15,2);yag(9.5,-9.5,1.15,3);
   rcBox(g,'#c9c5ba',0,.3,-2,17,1.2,9);rcBox(g,w,0,1.5,-2,14.5,3,6.4);for(let k=0;k<9;k++)rcBox(g,'#7a5a3a',-7+k*1.75,1.5,1.24,.3,3,.12);rcRoof(g,'#5f8f7d',0,4.4,-2,18.5,3.4,10,.55);
   for(let k=0;k<16;k++){const a=k*2.39,q=7.5+(k%4)*1.3,x=Math.cos(a)*q,z=Math.sin(a)*q;if(Math.abs(x)<9&&z>-8&&z<4||Math.hypot(x+9.5,z-9.5)<5||Math.hypot(x-9.5,z+9.5)<5)continue;rcCyl(g,'#7a5230',x,.3,z,.22,1.4);rcBall(g,['#ffb7d0','#3f8f3a','#ff9fc0'][k%3],x,2.5,z,1.35,1.15)}
   rcBox(g,'#d6d1c4',3,2.6,15.2,2.6,.5,5.4);for(const x of[1.8,4.2])rcBox(g,'#efeadd',x,3.1,15.2,.2,.7,5.4);const br=new THREE.Mesh(new THREE.TorusGeometry(1.5,.45,8,16,Math.PI),rcMat('#c4bfb1'));br.rotation.y=Math.PI/2;br.position.set(3,.9,15.2);br.scale.z=2.6;g.add(br)},
 shibuya(g){const w='#ffffff';rcBox(g,'#5b626c',0,.1,0,19,.16,19);const zeb=(x,z,rot,n)=>{const q=new THREE.Group();q.position.set(x,.27,z);q.rotation.y=rot;g.add(q);for(let k=0;k<n;k++)rcBox(q,w,(k-(n-1)/2)*1.1,0,0,.62,.05,2.6)};zeb(0,-6,0,9);zeb(0,6,0,9);zeb(-6,0,Math.PI/2,9);zeb(6,0,Math.PI/2,9);zeb(0,0,Math.PI/4,13);
   const cs=['#ff4f7b','#ffd23f','#4cc3ff','#7ed957','#ff6b35','#b56cff'];const scr=(x,y,z,W,h,rx,k)=>{const c=cs[k%6];rcBox(g,rcMat(c,{e:c,r:.4}),x,y,z,rx?.2:W,h,rx?W:.2);rcBox(g,w,x-(rx?Math.sign(x)*.12:0),y+h*.2,z-(rx?0:Math.sign(z)*.12),rx?.08:W*.55,h*.16,rx?W*.55:.08);rcBall(g,w,x-(rx?Math.sign(x)*.1:0),y+h*.68,z-(rx?0:Math.sign(z)*.1),h*.13)};
   [[-1,-1,15,'#8fb8de'],[1,-1,19,'#d9dee4'],[-1,1,12,'#e9e4d8'],[1,1,14,'#aebccb']].forEach(([a,b,h,c],i)=>{rcBox(g,c,a*12,0,b*12,7,h,7);for(let k=1;k<h/2.4;k++)rcBox(g,'#6d8298',a*12,k*2.4,b*12,7.05,.5,7.05);rcBox(g,'#5b626c',a*12,h,b*12,3,1.2,3);scr(a*8.4,3,b*12,5.4,5.4,1,i);scr(a*12,h*.42,b*8.4,5.6,h*.45,0,i+2)});
   rcCyl(g,'#e9eef3',9.6,0,-9.6,2.2,21);for(let k=0;k<6;k++)rcCyl(g,cs[k],9.6,3+k*3,-9.6,2.28,.8);
   for(let k=0;k<30;k++){const t=(k*37%60)/60-.5,l=k%3,x=l===0?t*13:l===1?t*10:(k%2?6:-6)+((k*7)%5-2)*.4,z=l===0?-t*13*(k%2?1:.96)+((k*5)%4-1.5)*.5:l===1?(k%2?6:-6)+((k*3)%5-2)*.4:t*10;rcCyl(g,cs[(k*5)%6],x,.27,z,.26,1.05);rcBall(g,['#f1c7a0','#c98d62','#8a5a3a'][k%3],x,1.62,z,.27)}
   rcBox(g,'#c9c5ba',-7.6,.2,7.9,1.6,1,1.2);rcBox(g,'#8a6a3f',-7.6,1.2,7.9,.7,1,.6);rcBall(g,'#8a6a3f',-7.6,2.5,8,.45)},
 shinjuku(g){const s='#cfd3d6',d='#6f7f92';rcBox(g,s,0,0,0,17,8,7);for(let k=1;k<6;k++)rcBox(g,d,0,k*1.4,0,17.05,.4,7.05);for(const x of[-5.4,5.4]){rcBox(g,s,x,8,0,6,15,6);for(let k=0;k<9;k++)rcBox(g,d,x,8.6+k*1.6,0,6.05,.5,6.05);for(const q of[-1.7,1.7])rcBox(g,'#e6e9eb',x+q,23,0,2.2,5,4);rcCyl(g,'#ffffff',x,23,0,.2,8)}rcBox(g,s,0,8,0,5,9,5);
   const cg=rcMat('#e9f1f6',{m:.3,r:.3});g.add(rcMk(RCG.ball,rcMat('#5d86a8',{m:.5,r:.2}),17,13,3,9.4,30,8.4));for(let k=0;k<9;k++)for(const q of[-1,1]){const f=t=>{const y=-13+t*26,r=Math.sqrt(Math.max(0,1-(y/15)**2)),a=k/9*Math.PI*2+q*t*1.7;return[17+Math.cos(a)*4.8*r,13+y,3+Math.sin(a)*4.3*r]};for(let i=0;i<6;i++)rcBeam(g,cg,f(i/6),f((i+1)/6),.2)}
   [[-15,-3,25,'#8fb8de'],[-14,7,20,'#b9a98f'],[-3,11,28,'#7ea6c9'],[8,-10,31,'#d9d4c7'],[-5,-11,23,'#6e9cc8']].forEach(([x,z,h,c])=>{rcBox(g,rcMat(c,{m:.3,r:.35}),x,0,z,6,h,5.4);for(let k=1;k<h/3;k++)rcBox(g,'#f0f4f7',x,k*3,z,6.05,.3,5.45)})},
 meiji(g){const w='#a8703c',wd='#7d5028';rcBox(g,'#e6dcc4',0,.05,0,6,.2,24);const tori=(z,s)=>{for(const x of[-4,4]){rcTap(g,w,x*s,0,z,.8*s,.62*s,9.4*s,14);rcCyl(g,wd,x*s,0,z,1*s,.7*s)}rcBox(g,w,0,6.6*s,z,10.4*s,.8*s,.7*s);rcBox(g,w,0,9.2*s,z,12.4*s,.9*s,1.3*s);rcBox(g,wd,0,10.1*s,z,13.2*s,.55*s,1.7*s);for(const q of[-1,1])rcBeam(g,wd,[q*5.6*s,10.35*s,z],[q*7.2*s,10.95*s,z],.42*s);rcBox(g,w,0,7.4*s,z,.7*s,1.8*s,.5*s);for(const x of[-2,0,2])rcCyl(g,'#ffcf3f',x*s,9.5*s,z+.62*s,.34*s,.35*s)};tori(9,1.25);
   rcBox(g,'#cfc8b8',0,.05,-9,16,1,9);rcBox(g,'#c08a55',0,1,-9,12,3.4,5.6);for(let k=0;k<6;k++)rcCyl(g,wd,-6+k*2.4,1,-5.7,.28,3.4);for(let k=0;k<4;k++)rcBox(g,'#fdf6e6',-3.6+k*2.4,1.3,-6.15,1.5,2.5,.1);rcRoof(g,'#6fa392',0,4.3,-9,16.5,4.6,10.5,.55);
   for(let k=0;k<4;k++)for(const q of[-1,1]){rcBox(g,'#b9b4a8',q*3.8,.1,5-k*2.6,.5,1.5,.5);rcBox(g,'#fff0b8',q*3.8,1.6,5-k*2.6,.9,.7,.9);rcCone(g,'#8d897f',q*3.8,2.3,5-k*2.6,.9,.6)}
   for(let k=0;k<30;k++){const q=k%2?1:-1,x=q*(9.6+(k*7%5)*1.2),z=-13+(k*5%15)*1.85;rcCyl(g,'#6b4a2a',x,0,z,.28,2.4);rcBall(g,['#2f7d34','#3f8f3a','#4f9d3a'][k%3],x,3.7,z,1.9,2)}},
 tokyostation(g){const b='#b4553c',w='#f4ece0',s='#55606c';rcBox(g,b,0,0,0,40,5.4,5);for(const y of[1.5,3.3,5.1])rcBox(g,w,0,y,0,40.1,.32,5.1);for(let k=0;k<22;k++)for(const y of[.4,2.1,3.8])rcBox(g,'#3f5468',-18.9+k*1.8,y,2.53,.75,1,.06);rcBox(g,s,0,5.4,0,39,1.5,3.8);
   for(const x of[-14,14]){g.add(rcMk(RCG.oct,b,x,0,.4,9,7.4,8));g.add(rcMk(RCG.oct,w,x,7.1,.4,9.3,.4,8.3));const d=rcMk(RCG.ball,s,x,7.4,.4,7.6,7.4,7);g.add(d);rcCyl(g,w,x,10.6,.4,1,1);rcCone(g,s,x,11.6,.4,1.2,1.5);for(const q of[-4.6,4.6]){rcBox(g,b,x+q,0,2.2,1.4,8,1.4);rcCone(g,s,x+q,8,2.2,1.1,2)}rcCyl(g,w,x,7.6,3.4,.8,.1);rcBox(g,w,x,6.6,4,2,2,.5)}rcBox(g,b,0,0,.6,7,7,5.5);rcBox(g,w,0,5.1,.6,7.1,.32,5.1);rcRoof(g,s,0,7,.6,7.6,2.2,5.6,.4);
   rcBox(g,'#8f97a3',0,0,-7.5,46,1.4,7);const tr=(z,c,x0)=>{for(let k=0;k<5;k++){const x=x0+k*6.3;rcBox(g,'#fbfcfd',x,1.7,z,6,2,2.1);rcBox(g,c,x,2.05,z,6.04,.45,2.14);for(let i=0;i<4;i++)rcBox(g,'#33506e',x-2.1+i*1.4,2.85,z,.8,.45,2.16)}
     for(const[q,x]of[[-1,x0-3],[1,x0+28.2]]){const n=rcMk(RCG.cone,'#fbfcfd',x,2.65,z,2.1,4.6,1.95);n.rotation.z=-q*Math.PI/2;g.add(n);rcBox(g,'#22313f',x+q*.9,3.1,z,1.2,.4,1.1)}};tr(-5.9,'#2b6fd6',-14);tr(-9.2,'#19a463',-10)},
 tokyodome(g){const w='#f8f9fa';rcTap(g,'#dfe4e8',0,0,0,10.5,11.4,4.4,36);rcTap(g,'#4c8dff',0,1.8,0,11,11.16,.8,36);const d=rcMk(RCG.ball,w,0,4.4,0,22.6,9.4,22.6);g.add(d);const f=(u,v)=>{const y2=1-(u/11.3)**2-(v/11.3)**2;return[u,4.5+Math.sqrt(Math.max(0,y2))*4.7,v]};for(let k=-3;k<=3;k++){const c=k*2.7,m=Math.sqrt(10.7*10.7-c*c);for(let i=0;i<8;i++){const a=-m+i*m/4,b=a+m/4;rcBeam(g,'#c3ccd4',f(a,c),f(b,c),.12);rcBeam(g,'#c3ccd4',f(c,a),f(c,b),.12)}}
   rcBox(g,'#ffffff',13.6,0,3,.5,7,.5);rcBall(g,'#ffffff',13.6,8.2,3,1.5);for(const q of[-.7,.7])rcBox(g,'#e63946',13.6+q,8,4.2,.16,1.5,.5);const wh=new THREE.Mesh(new THREE.TorusGeometry(5,.35,8,28),rcMat('#ff4f7b'));wh.position.set(-14,6.5,2);g.add(wh);for(let k=0;k<10;k++){const a=k/10*Math.PI*2;rcBall(g,['#ffd23f','#4cc3ff','#7ed957'][k%3],-14+Math.cos(a)*5,6.5+Math.sin(a)*5,2,.7)}for(const q of[-1,1])rcBeam(g,'#e9eef3',[-14+q*3,0,1],[-14,6.5,1],.3)},
 rainbowbridge(g){const w='#ffffff',c='#dfe6ec';rcBox(g,c,0,6,0,54,.8,3.6);rcBox(g,'#5f6b78',0,6.8,0,54,.1,3);rcBox(g,c,0,4.7,0,54,.4,3);for(let k=0;k<27;k++)for(const z of[-1.5,1.5])rcBeam(g,c,[-26+k*2,k%2?6:5,z],[-24+k*2,k%2?5:6,z],.1);
   for(const x of[-14,14]){rcBox(g,'#c3cad1',x,0,0,4,1.4,6.4);for(const z of[-2.1,2.1])rcTap(g,w,x,0,z,1.15,.8,20,4);for(const y of[9,14.5,18.8])rcBox(g,w,x,y,0,1,1.1,4.4)}
   const cs=['#ff4f5e','#ff9a3d','#ffd23f','#5fd068','#4cc3ff','#8f7bff'];for(const z of[-2.1,2.1]){const Y=x=>7.6+12.2*(x/14)**2;for(let k=0;k<14;k++){const a=-14+k*2,b=a+2;rcBeam(g,w,[a,Y(a),z],[b,Y(b),z],.2);rcBeam(g,w,[a,6.8,z],[a,Y(a),z],.06);rcBall(g,rcMat(cs[Math.floor(k*6/14)],{e:cs[Math.floor(k*6/14)]}),a+1,Y(a+1)+.35,z,.34)}for(const q of[-1,1]){rcBeam(g,w,[q*14,19.8,z],[q*26,7,z],.2);for(let k=1;k<6;k++)rcBeam(g,w,[q*(14+k*2),6.8,z],[q*(14+k*2),19.8-k*2.13,z],.06)}}
   for(const x of[-25.5,25.5])rcBox(g,'#b9c1c9',x,0,0,3,5,4.6)},
 odaiba(g){const s='#c9d3dc',d='#5f7f9c';for(const[x,W]of[[-7,6],[7,6]]){rcBox(g,s,x,0,0,W,17,6);for(let k=1;k<8;k++)rcBox(g,d,x,k*2.1,0,W+.05,.9,6.05)}for(const y of[3.5,8,12.5])for(const z of[-2.2,2.2])rcBox(g,s,0,y,z,9,1.4,1.4);for(const x of[-2.4,2.4])rcBox(g,s,x,3.5,0,.8,13,.8);rcBox(g,s,0,15,0,20,2.4,6);rcBall(g,rcMat('#dfe7ee',{m:.7,r:.18}),2.4,14.6,0,4.3);const e=new THREE.Mesh(new THREE.TorusGeometry(4.32,.28,8,30),rcMat('#4c6f94'));e.rotation.x=Math.PI/2;e.position.set(2.4,14.6,0);g.add(e);
   rcBox(g,'#f1d999',0,.02,-13,26,.3,6);for(let k=0;k<6;k++)rcPalm(g,-11+k*4.4,-11.6,3.6);for(let k=0;k<4;k++){rcCyl(g,'#ffffff',-8+k*5.2,.3,-14.2,.09,1.8);rcCone(g,['#ff4f7b','#ffd23f','#4cc3ff','#7ed957'][k],-8+k*5.2,1.9,-14.2,1.3,.7)}const m=new THREE.Group();m.position.set(-15,0,-7);m.rotation.y=Math.PI;m.scale.setScalar(.42);g.add(m);RC_LM.liberty(m)},
 yakata(g){rcBox(g,'#7a4a24',0,.1,0,9,1.1,2.8);rcBox(g,'#fff0c9',0,1.2,0,7,1.3,2.4);rcBox(g,'#c8372b',0,2.5,0,7.8,.35,3);for(let k=0;k<6;k++)for(const z of[-1.4,1.4])rcBall(g,rcMat('#ff5a3c',{e:'#b02a14'}),-3.2+k*1.28,2.1,z,.3,.4)},
 fuji(g){const S=[[62,0],[46,7],[32,16.5],[21,27],[13,36.5],[8,43],[6,44.2]];rcLathe(g,'#5f86b0',0,0,0,S);const sn=rcLathe(g,'#ffffff',0,.35,0,[[22.6,26],[21,27.4],[13,37],[8,43.6],[6,44.6],[4.6,43.4],[0,42.4]]);{const p=sn.geometry.attributes.position,n=p.count/27;for(let k=1;k<27;k+=2){const i=k*n,q=(k%4===1?31:28.4)/22.6;p.setXYZ(i,p.getX(i)*q,k%4===1?18:20.4,p.getZ(i)*q)}sn.geometry.computeVertexNormals()}for(let k=0;k<22;k++){const a=k*2.4,q=47+(k%4)*3;rcBall(g,['#3f8f3a','#4f9d3a','#5fae4a'][k%3],Math.cos(a)*q,3,Math.sin(a)*q,6,4)}},
 // Sydney
 operahouse(g){const sd='#d8c0a0',w='#fffdf6';rcBox(g,'#c9ae8c',0,0,0,14,1.2,21);rcBox(g,sd,0,1.2,.8,12.6,.9,17.6);for(let k=0;k<6;k++)rcBox(g,k%2?'#cdb391':sd,0,0,10.4+k*.55,11,2.1-k*.34,.6);
   const hall=(x,z,s,a)=>{const h=new THREE.Group();h.position.set(x,2.1,z);h.rotation.y=a;h.scale.setScalar(s);g.add(h);rcBox(h,'#8a5a3c',0,0,-.6,4.6,1.2,13);rcShell(h,w,0,-1.4,Math.PI,3.5,10,7.2);rcShell(h,w,0,-4.6,Math.PI,2.9,7.6,5);rcShell(h,w,0,-7.4,Math.PI,2.2,5,3.8);rcShell(h,w,0,3.4,0,2.8,6.2,5)};
   hall(-3.2,.6,1,.05);hall(3.3,1.2,.84,-.05);const r=new THREE.Group();r.position.set(-4.9,2.1,8);g.add(r);rcShell(r,w,0,-.6,Math.PI,1.3,2.9,2.2);rcShell(r,w,0,.5,0,1.3,2.6,2.2);
   for(let k=0;k<14;k++){const x=(k*5%13)-6,z=11+(k*3%4)*.7;rcCyl(g,['#e63946','#4c8dff','#ffd23f','#2a9d5c'][k%4],x,z<12?1.2:.6,z,.16,.8);rcBall(g,'#f1c7a0',x,(z<12?1.2:.6)+.95,z,.18)}},
 harbourbridge(g){const s='#66757f',d='#7d8c96',st='#dcc9a4',N=14,L=15,lo=x=>1.2+11.6*(1-(x/L)**2),up=x=>7.4+8.6*(1-(x/L)**2);
   for(const z of[-2.2,2.2])for(let k=0;k<N;k++){const a=-L+k*2*L/N,b=a+2*L/N;rcBeam(g,s,[a,lo(a),z],[b,lo(b),z],.42);rcBeam(g,s,[a,up(a),z],[b,up(b),z],.36);rcBeam(g,d,[a,lo(a),z],[a,up(a),z],.17);rcBeam(g,d,k<N/2?[a,up(a),z]:[a,lo(a),z],k<N/2?[b,lo(b),z]:[b,up(b),z],.15);if(lo(b)>5.6&&k<N-1)rcBeam(g,d,[b,5.2,z],[b,lo(b),z],.11);if(z<0)rcBeam(g,d,[b,up(b),-2.2],[b,up(b),2.2],.15)}
   rcBeam(g,d,[L,lo(L),-2.2],[L,up(L),-2.2],.17);rcBeam(g,d,[L,lo(L),2.2],[L,up(L),2.2],.17);rcBox(g,s,0,4.5,0,41,.7,5);rcBox(g,'#5b626c',0,5.2,0,41,.08,4.4);for(let k=0;k<20;k++)rcBox(g,'#ffffff',-19+k*2,5.28,0,.9,.03,.16);
   ['#ffd23f','#e63946','#4cc3ff','#ffffff','#2a9d5c','#ff6b35'].forEach((c,i)=>{rcBox(g,c,-15+i*6,5.28,i%2?1.1:-1.1,1.5,.6,.75);rcBox(g,'#33506e',-15.1+i*6,5.8,i%2?1.1:-1.1,.8,.4,.7)});
   for(const x of[-16.4,16.4])for(const z of[-3.1,3.1]){rcTap(g,st,x,0,z,1.75,1.45,11.4,4);rcBox(g,'#c9b48c',x,8.4,z,2.5,.4,2.5);rcBox(g,st,x,11.4,z,2.4,.7,2.4)}for(const x of[-19.3,19.3])rcBox(g,st,x,0,0,2.6,4.5,4.6);
   for(const z of[-1,1]){rcCyl(g,'#ffffff',0,16.2,z*1.4,.09,3.4);rcBox(g,z<0?'#1d3f94':'#111111',.95,18.2,z*1.4,1.8,1.2,.07);if(z<0){rcBox(g,'#ffffff',.5,18.9,-1.4,.9,.14,.1);rcBox(g,'#e63946',.5,18.8,-1.4,.14,.5,.12);for(const[a,b]of[[1.3,19],[1.6,18.7],[1.3,18.4]])rcBall(g,'#ffffff',a,b,-1.4,.09)}else{rcBox(g,'#e0342b',.95,18.2,1.4,1.8,.6,.09);rcBall(g,'#ffd23f',.95,18.8,1.4,.27)}}},
 sydneytower(g){const gd=rcMat('#e8b437',{m:.45,r:.32}),w='#efe9da';rcBox(g,'#cdbfa6',0,0,0,8,5,8);rcBox(g,rcMat('#8fc3ea',{m:.4,r:.2}),0,1.2,0,8.1,2.6,8.1);rcCyl(g,w,0,5,0,.62,22);for(let k=0;k<12;k++){const a=k/12*Math.PI*2,b=a+1.5;rcBeam(g,'#f6f2e8',[Math.cos(a)*2.6,5,Math.sin(a)*2.6],[Math.cos(b)*1.5,27,Math.sin(b)*1.5],.07);rcBeam(g,'#f6f2e8',[Math.cos(a)*2.6,5,Math.sin(a)*2.6],[Math.cos(a-1.5)*1.5,27,Math.sin(a-1.5)*1.5],.07)}
   rcTap(g,gd,0,26,0,1.4,3.2,2.2,24);rcCyl(g,gd,0,28.2,0,3.2,2.6);for(const y of[28.7,29.7])rcCyl(g,'#5b3f1c',0,y,0,3.25,.42);rcTap(g,gd,0,30.8,0,3.3,2.5,1.3,24);rcCyl(g,'#fff4cf',0,32.1,0,2,1.2);rcCyl(g,gd,0,33.3,0,1.3,1.6);rcCyl(g,w,0,34.9,0,.3,5);rcCyl(g,'#e63946',0,39.9,0,.14,3.4)},
 lunapark(g){const y='#ffd98a',b='#2f6fd6';rcBox(g,'#c9c1b0',0,0,-3,20,.4,15);const f=rcMk(RCG.ball,y,0,5,3,9.4,10,3);g.add(f);
   for(const q of[-1,1]){g.add(rcMk(RCG.ball,'#ffffff',q*1.9,6.4,4.15,2.1,2.5,.9));g.add(rcMk(RCG.ball,'#2f8fe0',q*1.8,6.3,4.55,1.1,1.4,.5));g.add(rcMk(RCG.ball,'#111111',q*1.75,6.3,4.77,.5,.7,.2));rcBeam(g,'#7a3b1c',[q*1,8.45,3.95],[q*2.9,8.1,3.75],.22);g.add(rcMk(RCG.ball,'#ff8f8f',q*3.2,4.4,4,1.5,1.2,.6));
     rcBox(g,'#fbe7bd',q*7.2,.4,3,3,9,3);for(let k=0;k<4;k++){rcBox(g,[b,'#e63946','#ffd23f','#2a9d5c'][k],q*7.2,1.4+k*2.1,3,3.1,.6,3.1)}rcCone(g,b,q*7.2,9.4,3,1.7,4.6);rcBall(g,'#ffd23f',q*7.2,14.2,3,.4)}
   g.add(rcMk(RCG.ball,'#ffc05c',0,5.2,4.55,1.2,1.2,1));g.add(rcMk(RCG.ball,'#c8202a',0,2.7,3.75,5.8,3.7,1.9));g.add(rcMk(RCG.ball,'#5a0f18',0,2.5,4.05,4.9,2.7,1.5));for(let k=0;k<7;k++)rcBox(g,'#ffffff',-1.8+k*.6,3.1,4.85-Math.abs(k-3)*.12,.54,.75,.3);
   for(let k=0;k<13;k++){const a=k/12*Math.PI,c=['#ff6b35','#ffd23f','#ff4f7b'][k%3];const o=rcCone(g,c,Math.cos(a)*4.7,5.2+Math.sin(a)*4.8,2.7,.65,2.6);o.rotation.z=a-Math.PI/2}
   const wh=new THREE.Mesh(new THREE.TorusGeometry(4.6,.25,8,28),rcMat('#ffffff'));wh.position.set(5.4,6.2,-6);g.add(wh);for(let k=0;k<10;k++){const a=k/10*Math.PI*2;rcBeam(g,'#e9eef3',[5.4,6.2,-6],[5.4+Math.cos(a)*4.6,6.2+Math.sin(a)*4.6,-6],.08);rcBall(g,['#ff4f7b','#ffd23f','#4cc3ff','#7ed957'][k%4],5.4+Math.cos(a)*4.6,6.2+Math.sin(a)*4.6,-6,.7)}for(const q of[-1,1])rcBeam(g,b,[5.4+q*2.4,.4,-6.8],[5.4,6.2,-6.4],.25);
   const T=t=>[-5+Math.cos(t)*4.6,3.6+Math.sin(t*2)*2.2,-5.6+Math.sin(t)*3.6];for(let k=0;k<24;k++){const p=T(k/24*Math.PI*2);rcBeam(g,'#e63946',p,T((k+1)/24*Math.PI*2),.24);if(k%2)rcBeam(g,'#ffffff',[p[0],.4,p[2]],p,.12)}for(let k=0;k<3;k++){const p=T(.4+k*.27);rcBox(g,['#ffd23f','#4cc3ff','#7ed957'][k],p[0],p[1]+.15,p[2],1.1,.9,1.1)}},
 taronga(g){g.add(rcMk(RCG.cyl,'#7ecb5a',0,0,0,24,.7,17));g.add(rcMk(RCG.cyl,'#e6cf97',-3.5,.05,2,12,.75,9));g.add(rcMk(RCG.cyl,RC_WATER,6.4,.1,3.6,6,.75,4.2));
   const gir=(x,z,a,s)=>{const p=new THREE.Group();p.position.set(x,.8,z);p.rotation.y=a;p.scale.setScalar(s);g.add(p);const c='#f7c653',d='#a8622a';for(const u of[-.9,.9])for(const v of[-.4,.4])rcCyl(p,c,u,0,v,.16,2.6);g.updateMatrix();p.add(rcMk(RCG.ball,c,0,3.2,0,2.9,1.7,1.4));rcBeam(p,c,[1,3.5,0],[2,7.4,0],.33);p.add(rcMk(RCG.ball,c,2.4,7.6,0,1.5,.8,.75));for(const v of[-.2,.2]){rcCyl(p,d,2.1,7.9,v,.06,.6);rcBall(p,d,2.1,8.5,v,.12)}for(const[u,y,v]of[[-.7,3.5,.55],[.2,3.1,.68],[.7,3.7,.5],[-.2,3.8,.45],[-.7,3.5,-.55],[.3,3.2,-.68],[1.3,4.7,.27],[1.6,5.8,.27],[1.4,5.1,-.27]])rcBall(p,d,u,y,v,.24)};gir(-6,1,.3,1);gir(-3,3.6,-.5,.82);
   const e=new THREE.Group();e.position.set(1,.8,-1.5);e.rotation.y=-.4;g.add(e);const c='#9aa7b5';for(const u of[-1.1,1.1])for(const v of[-.7,.7])rcCyl(e,c,u,0,v,.42,1.7);e.add(rcMk(RCG.ball,c,0,2.5,0,4,2.8,2.6));rcBall(e,c,2.2,3.1,0,1);for(const v of[-1,1])e.add(rcMk(RCG.ball,'#b9c4cf',1.9,3.2,v*1.05,.5,1.9,1.5));rcBeam(e,c,[3,2.8,0],[3.5,1.2,0],.27);rcBeam(e,c,[3.5,1.2,0],[4.1,.9,0],.2);for(const v of[-.4,.4])rcBeam(e,'#ffffff',[2.9,2.6,v],[3.8,2.4,v],.1);
   const roo=(x,z,a,s)=>{const p=new THREE.Group();p.position.set(x,.8,z);p.rotation.y=a;p.scale.setScalar(s);g.add(p);const c='#c07a42',l='#e8bd8e';for(const v of[-.45,.45]){rcBox(p,c,.3,0,v,1.5,.25,.35);rcBall(p,c,-.1,.8,v,.55,.75)}p.add(rcMk(RCG.ball,c,0,1.7,0,1.4,2.4,1.2));p.add(rcMk(RCG.ball,l,.3,1.6,0,1.1,1.9,.9));rcBeam(p,c,[-.4,.9,0],[-2.2,.15,0],.24);rcBall(p,c,.45,3.2,0,.5,.45);rcBall(p,l,.9,3.1,0,.27);for(const v of[-.25,.25])rcBeam(p,c,[.3,3.5,v],[.15,4.5,v*1.5],.15);for(const v of[-.4,.4])rcBeam(p,c,[.5,2.3,v],[1.1,1.9,v],.13)};roo(5.5,-3,.4,1.15);roo(8.2,-1.6,2.6,.85);roo(3.2,6,-.7,.9);
   rcCyl(g,'#8a6a4a',-9,.7,-2.5,.35,6);rcBall(g,'#5fae5a',-9,7,-2.5,2.3,1.6);const k=[-8.4,4,-2.1];rcBall(g,'#9aa3ad',k[0],k[1],k[2],.75,.95);rcBall(g,'#a8b1ba',k[0]+.1,k[1]+1.25,k[2]+.15,.62);for(const v of[-.62,.62])rcBall(g,'#c9d0d6',k[0]+v,k[1]+1.7,k[2]+.1,.36);rcBall(g,'#22262c',k[0]+.2,k[1]+1.2,k[2]+.75,.2,.28);
   for(let i=0;i<9;i++){const a=2.6+i*.42,x=Math.cos(a)*10.6,z=Math.sin(a)*7.4;rcCyl(g,'#7a5230',x,.5,z,.25,2);rcBall(g,['#3f8f3a','#58b04a','#a77be0'][i%3],x,3.3,z,1.5,1.4)}rcBox(g,'#f4e3c0',0,.5,8,.8,3.4,.8);rcBox(g,'#f4e3c0',4,.5,8,.8,3.4,.8);rcBox(g,'#2a9d5c',2,3.7,8,6,1.2,.7)},
 bondi(g){const cs=['#ff4f7b','#ffd23f','#4cc3ff','#7ed957','#ff6b35','#b56cff'];for(let k=0;k<11;k++){const x=-10+k*2,z=-1.6+(k*7%4)*1.1;rcCyl(g,'#ffffff',x,.1,z,.1,1.9);rcCone(g,cs[k%6],x,1.7,z,1.15,.7);rcBox(g,cs[(k+3)%6],x+1,.12,z+.5,.6,.08,1.4)}
   rcBox(g,'#f6e7c4',0,0,-6.2,17,2.8,3.4);rcBox(g,'#e98a5a',0,2.8,-6.2,17.4,.6,3.8);rcBox(g,'#f6e7c4',0,0,-6,4.6,4.4,4.2);rcBox(g,'#e98a5a',0,4.4,-6,5,.7,4.6);for(let k=0;k<9;k++)if(k!==4)for(const q of[0])rcBox(g,'#7a5a42',-7.6+k*1.9,.2,-4.48,1,1.8,.06);
   for(const x of[-6,6]){for(const q of[-.7,.7])rcBox(g,'#ffffff',x+q,0,2.6,.2,2,.2);rcBox(g,'#ffd23f',x,2,2.6,2,1.6,1.6);rcBox(g,'#e63946',x,3.6,2.6,2.4,.35,2)}for(const x of[-2.4,2.4]){rcCyl(g,'#ffffff',x,0,3,.08,2.6);rcBox(g,'#e63946',x+.6,2.1,3,1.1,.45,.06);rcBox(g,'#ffd23f',x+.6,1.65,3,1.1,.45,.06)}
   for(let r=0;r<3;r++)for(let k=0;k<5;k++)g.add(rcMk(RCG.ball,'#ffffff',-9+k*4.6+(r%2)*2,.15,6.6+r*2.8+Math.sin(k*2)*.4,4,.5,.6));
   for(let k=0;k<5;k++){const x=-7.6+k*3.8,z=8.1+(k%3)*2.4,p=new THREE.Group();p.position.set(x,.3,z);p.rotation.y=(k%2?1:-1)*.5;g.add(p);p.add(rcMk(RCG.ball,cs[k],0,.25,0,.95,.2,3.2));rcBeam(p,'#d99a6c',[0,.3,-.3],[0,1.2,0],.17);rcBeam(p,'#d99a6c',[0,.3,.4],[0,1.2,0],.17);rcCyl(p,cs[(k+2)%6],0,1.1,0,.27,.9);rcBeam(p,'#d99a6c',[0,1.8,-.9],[0,1.8,.9],.11);rcBall(p,'#d99a6c',0,2.3,0,.27)}
   rcBox(g,'#ffffff',-14.6,.1,5.2,5.4,.9,8);const w=rcBox(g,rcMat('#35c8ee',{r:.15}),-14.6,.2,5.2,4.4,.86,7);for(const q of[-1,0,1])rcBox(g,'#ffffff',-14.6+q*1.1,1.05,5.2,.1,.04,6.8);rcBox(g,'#f4f8fb',-15,0,-.8,5,3.4,3);rcBox(g,'#2f8fe0',-15,3.4,-.8,5.2,.4,3.2)},
 stmarys(g){const s='#dba866',d='#b98549',r='#66717d';rcBox(g,s,0,0,-1,5.4,6,15);rcRidge(g,r,0,6,-1,5.8,3,15.4);rcBox(g,s,0,0,-2.6,12,5.6,4.4);const t=new THREE.Group();t.position.set(0,5.6,-2.6);t.rotation.y=Math.PI/2;g.add(t);rcRidge(t,r,0,0,0,4.8,2.6,12.2);rcBox(g,s,0,6,-2.6,3.2,6.2,3.2);for(const x of[-1.4,1.4])for(const z of[-4,-1.2])rcCone(g,d,x,12.2,z,.35,1.6);
   for(const x of[-2.7,2.7]){rcBox(g,s,x,0,6.8,2.7,11,2.7);rcBox(g,d,x,7.4,6.8,2.85,.4,2.85);rcBox(g,'#5b4a3a',x,8.2,8.18,.8,2.1,.06);rcTap(g,'#c9954f',x,11,6.8,1.75,.05,8.4,4);for(const u of[-1.1,1.1])for(const v of[-1.1,1.1])rcCone(g,d,x+u,11,6.8+v,.28,1.7);rcBox(g,'#fff4cf',x,19.2,6.8,.12,1.1,.12);rcBox(g,'#fff4cf',x,19.7,6.8,.6,.12,.12)}
   const w=rcMk(RCG.cylc,rcMat('#4c8dff',{e:'#1b3f8a'}),0,6,6.9,2,.5,2);w.rotation.x=Math.PI/2;g.add(w);rcBox(g,'#6b4326',0,0,7,1.6,3,.6);for(let k=0;k<4;k++)rcBox(g,'#e8cfa4',0,0,8.6+k*.5,7.6,.9-k*.22,.6);for(let k=0;k<6;k++)for(const x of[-2.75,2.75]){rcBox(g,d,x*1.06,0,-7.6+k*2.4,.5,5,.5);rcBox(g,'#4f79b8',x,1.6,-6.4+k*2.4,.06,2.8,.8)}},
 darlingharbour(g){rcBox(g,'#d6cbb6',0,0,0,19,.35,13);const wh=new THREE.Mesh(new THREE.TorusGeometry(4.4,.25,8,30),rcMat('#ffffff'));wh.position.set(-5.6,6,-2);g.add(wh);for(let k=0;k<12;k++){const a=k/12*Math.PI*2;rcBeam(g,'#e9eef3',[-5.6,6,-2],[-5.6+Math.cos(a)*4.4,6+Math.sin(a)*4.4,-2],.07);rcBall(g,['#e63946','#ffd23f','#4cc3ff'][k%3],-5.6+Math.cos(a)*4.4,6+Math.sin(a)*4.4,-2,.6)}for(const q of[-1,1])for(const z of[-3,-1])rcBeam(g,'#2f6fd6',[-5.6+q*2.3,.35,z],[-5.6,6,-2],.2);
   for(let k=0;k<4;k++){const x=1.4+k*2.3;rcCyl(g,'#e9eef3',x,.3,-3,.14,5.6);const m=rcTap(g,rcMat('#ffffff',{ds:1}),x,2.6,-3,2.1,.15,2.9,4);m.scale.z=1.4}rcBox(g,rcMat('#8fc3ea',{m:.4,r:.2}),4.9,.35,-3,9,2.2,4.4);
   rcBox(g,'#2f8fe0',5.6,.35,3,6.4,2.4,3.6);for(let k=0;k<4;k++)rcBall(g,'#4cc3ff',3.4+k*1.5,2.7,3,1.05,.9);const sh=new THREE.Group();sh.position.set(5.6,4.4,5);g.add(sh);sh.add(rcMk(RCG.ball,'#8296a8',0,0,0,3.4,1,1));rcCone(sh,'#8296a8',-.1,.3,0,.4,1.1);const tl=rcCone(sh,'#8296a8',-1.9,-.6,0,.35,1.3);tl.rotation.z=.5;rcBall(sh,'#ffffff',1.2,.1,.4,.13);
   rcBox(g,'#7a4a24',-4.6,.5,4.6,7.4,1.3,1.9);rcBox(g,'#f6f2e8',-4.6,1.7,4.6,7.5,.25,2);for(const[x,h]of[[-6.8,6],[-4.7,7.6],[-2.6,6]]){rcCyl(g,'#7a4a24',x,1.8,4.6,.13,h);for(let k=0;k<3;k++)rcBox(g,'#fffaf0',x,2.6+k*h*.27,4.75,2-k*.35,h*.22,.12)}},
 fortdenison(g){const s='#d9bd8e',d='#b99763';g.add(rcMk(RCG.cyl,'#a89a80',0,0,0,13,.8,6.4));g.add(rcMk(RCG.cyl,d,0,.6,0,11.4,.9,5));rcBox(g,s,-2,1.4,0,5.6,2,2.8);rcRidge(g,'#a5573c',-2,3.4,0,2.9,1,0);rcBox(g,'#a5573c',-2,3.4,0,5.8,.5,3);for(let k=0;k<4;k++)rcBox(g,'#5b4a3a',-4+k*1.35,2,1.42,.5,.8,.06);rcTap(g,s,2.8,1.4,0,2.3,1.9,4.6,20);rcTap(g,d,2.8,6,0,2.1,2.1,.7,20);rcCyl(g,'#ffffff',2.8,6.7,0,.07,3.2);rcBox(g,'#1d3f94',3.6,9,0,1.5,.9,.06);rcCyl(g,'#ffffff',5.2,1.2,0,.5,1.6);rcCone(g,'#e63946',5.2,2.8,0,.6,.7)},
 anzacbridge(g){const c='#d6cdbd',w='#ffffff';rcBox(g,c,0,3.6,0,27,.6,4);rcBox(g,'#5b626c',0,4.2,0,27,.06,3.4);for(const x of[-6.4,6.4]){for(const z of[-1,1]){rcBeam(g,c,[x,0,z*1.7],[x,4,z*2.5],.5);rcBeam(g,c,[x,4,z*2.5],[x,13,z*.35],.45)}rcBox(g,c,x,12.6,0,1.1,4,1.3);rcCyl(g,w,x,16.6,0,.08,2.6);rcBox(g,x<0?'#1d3f94':'#1d2f7a',x+.8,18.1,0,1.5,.95,.06);
     for(let k=1;k<7;k++)for(const q of[-1,1])for(const z of[-1.8,1.8])rcBeam(g,w,[x,16-k*.42,z*.15],[x+q*k*1.03,4.2,z],.06)}for(const x of[-13,13])rcBox(g,c,x,0,0,1.6,3.6,3.6);['#e63946','#ffd23f','#4cc3ff','#ffffff'].forEach((k,i)=>rcBox(g,k,-9+i*6,4.25,i%2?.8:-.8,1.3,.6,.7))},
 hornby(g){for(let k=0;k<5;k++)rcBall(g,['#c9a877','#b8945f','#d8bb8a'][k%3],Math.cos(k*1.3)*2.4,.3,Math.sin(k*1.3)*2.2,2,1.1);for(let k=0;k<7;k++)rcCyl(g,k%2?'#ffffff':'#e0342b',0,1+k*1.1,0,1.25-k*.06,1.1);rcCyl(g,'#ffffff',0,8.7,0,1.3,.25);rcCyl(g,rcMat('#fff0a8',{e:'#8a6a10'}),0,8.95,0,.75,1.2);rcCone(g,'#e0342b',0,10.15,0,1.05,1.2);rcBox(g,'#f6f2e8',3.4,.9,0,2.6,1.5,2);rcRidge(g,'#a5573c',3.4,2.4,0,2.4,.9,2.8)},
 manlyferry(g){rcFerry(g)},
 cruise(g){const w='#ffffff';const s=new THREE.Shape();s.moveTo(-12,-1.9);s.lineTo(8,-1.9);s.quadraticCurveTo(11.6,-1.3,13.4,0);s.quadraticCurveTo(11.6,1.3,8,1.9);s.lineTo(-12,1.9);s.closePath();const hull=(y,h,c)=>{const e=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});e.rotateX(-Math.PI/2);g.add(rcMk(e,c,0,y,0))};hull(0,.7,'#1d3557');hull(.7,1.7,w);for(let k=0;k<4;k++){rcBox(g,w,-1.6+k*-.3,2.4+k*.85,0,18-k*1.7,.85,3.5-k*.15);rcBox(g,'#4c9fd6',-1.6+k*-.3,2.62+k*.85,0,18.05-k*1.7,.34,3.55-k*.15)}rcBox(g,'#35c8ee',1.6,5.85,0,4,.1,1.9);rcBox(g,'#e63946',-5.4,5.8,0,2.2,2.2,1.4);rcBox(g,'#1d3557',-5.6,8,0,2.3,.45,1.5);rcCyl(g,w,4.6,5.8,0,.1,2.4);for(let k=0;k<7;k++)for(const z of[-1.85,1.85])rcBox(g,'#ff8c1a',-8+k*2.2,2.5,z,1.4,.5,.4)},
 yachts(g){const cs=['#e63946','#ffd23f','#2f8fe0','#2a9d5c','#ff6b35','#b56cff'];for(let k=0;k<6;k++){const b=new THREE.Group();b.position.set((k%3)*8-8,0,Math.floor(k/3)*8-4+(k%2)*2);b.rotation.y=.3+(k%3)*.12;g.add(b);b.add(rcMk(RCG.ball,'#ffffff',0,.35,0,5.4,1.3,1.6));rcBox(b,cs[k],0,.55,0,3.4,.35,1.1);rcCyl(b,'#c9d3dc',.3,.8,0,.08,8);
     const t=(p,c)=>{const s=new THREE.Shape();s.moveTo(...p[0]);s.lineTo(...p[1]);s.lineTo(...p[2]);s.closePath();b.add(rcMk(new THREE.ShapeGeometry(s),rcMat(c,{ds:1,r:.6}),0,0,0))};t([[.2,1.5],[.2,8.6],[-2.4,1.5]],'#ffffff');t([[.45,1.2],[.45,7.6],[2.6,1.1]],cs[k])}},
 manlybeach(g){const cs=['#ff4f7b','#ffd23f','#4cc3ff','#7ed957','#ff6b35'];for(let k=0;k<8;k++){const z=-11+k*3.2;rcCyl(g,'#7a5230',-3,0,z,.25,2);for(let q=0;q<4;q++)rcCone(g,q%2?'#2f7d44':'#3f9152',-3,1.2+q*1.7,z,1.7-q*.33,2)}for(let k=0;k<7;k++){const z=-10+k*3.3,x=.4+(k%2)*1.4;rcCyl(g,'#ffffff',x,0,z,.1,1.8);rcCone(g,cs[k%5],x,1.6,z,1.1,.7)}for(let k=0;k<5;k++)g.add(rcMk(RCG.ball,'#ffffff',7+(k%2)*2.4,.15,-9+k*4.4,.6,.45,4))},
 threesisters(g){const r=['#d49a5c','#c98a4c','#e0ab6e'];g.add(rcMk(RCG.ball,'#5f93a8',-14,0,-4,60,22,34));g.add(rcMk(RCG.ball,'#6fa58f',12,0,2,44,17,28));[[2,14,2.9],[9,17,3.1],[16,15.5,2.8]].forEach(([x,h,w],i)=>{for(let k=0;k<5;k++)rcTap(g,r[(k+i)%3],x+Math.sin(k*2+i)*.4,5+k*h/5,9,w*(1.25-k*.14),w*(1.18-k*.16),h/5,7);rcBall(g,'#5fae5a',x,5+h,9,w*.42,.7)});for(let k=0;k<16;k++)rcBall(g,['#4f8f5a','#5f9f72','#4a8a80'][k%3],-20+k*3.1,3+(k%3),13+(k*7%5),2.8,2.2)},
};
// Japanese roof: curved slopes and wide eaves. w, d: size at the eaves, t: how long the ridge is (0 to 1)
function rcRoof(g,c,x,y,z,w,h,d,t=.5){const P=[[1,.1],[.8,.2],[.62,.38],[.5,.62],[.42,1]],V=[],I=[];const at=(k,i)=>{const[r,u]=P[k],s=(1-r)/.58,X=w/2*(1+(t-1)*s),Z=d/2*(1-.94*s);return[(i===0||i===3?-1:1)*X,u*h,(i<2?-1:1)*Z]};
  const quad=(a,b,e,f)=>{V.push(...a,...b,...e,...a,...e,...f)};for(let i=0;i<4;i++){const j=(i+1)%4;for(let k=0;k<4;k++)quad(at(k,i),at(k+1,i),at(k+1,j),at(k,j));const a=at(0,i),b=at(0,j);quad([a[0],0,a[2]],a,b,[b[0],0,b[2]])}
  quad(at(4,0),at(4,3),at(4,2),at(4,1));const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(V,3));ge.computeVertexNormals();const o=rcMk(ge,rcMat(c,{ds:1,r:.7}),x,y,z);g.add(o);return o}
// one Opera House sail: two curved halves that meet at a ridge, open at the front (+z), with a glass wall inside. w: half width, h: height, L: length
function rcShell(par,c,x,z,rot,w,h,L){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;par.add(g);const n=7,A=[0,h*.12,-L*.62],T=[0,h,L*.5];const at=(s,a,b,f)=>[s*(f*w+a*f*4*w*.2+b*f*4*w*.24),a*A[1]+b*T[1]+4*a*b*h*.2+4*b*f*h*.05,a*A[2]+b*T[2]-4*a*b*L*.1+f*L*.08];
  const V=[];for(const s of[-1,1])for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){const p=(u,v)=>at(s,u/n,v/n,(n-u-v)/n);V.push(...p(i,j),...p(i+1,j),...p(i,j+1));if(i+j<n-1)V.push(...p(i+1,j),...p(i+1,j+1),...p(i,j+1))}
  const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(V,3));ge.computeVertexNormals();g.add(rcMk(ge,rcMat(c,{ds:1,r:.45,e:'#6e6c66'}),0,0,0));
  const G=[],q=(s,k)=>{const p=at(s,0,k/n,1-k/n);return[p[0]*.93,p[1]*.95,p[2]-L*.07]};for(let k=0;k<n;k++){const a=q(-1,k),b=q(1,k),d=q(1,k+1),e=q(-1,k+1);G.push(...a,...b,...d,...a,...d,...e)}const gl=new THREE.BufferGeometry();gl.setAttribute('position',new THREE.Float32BufferAttribute(G,3));gl.computeVertexNormals();g.add(rcMk(gl,rcMat('#b9824a',{ds:1,r:.4,e:'#5c3a1a'}),0,0,0));
  for(const s of[-1,1])for(let k=0;k<n;k++)rcBeam(g,'#e9e2d2',at(s,0,k/n,1-k/n),at(s,0,(k+1)/n,1-(k+1)/n),.1)}
// simple house roof with a ridge along z. w, d: size, h: height
function rcRidge(g,c,x,y,z,w,h,d){if(!d)return;const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.closePath();const e=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});e.translate(0,0,-d/2);const o=rcMk(e,c,x,y,z);g.add(o);return o}
// green and gold Sydney ferry
function rcFerry(g){const s=new THREE.Shape();s.moveTo(-5.4,0);s.quadraticCurveTo(-4,-1.5,-2,-1.5);s.lineTo(2,-1.5);s.quadraticCurveTo(4,-1.5,5.4,0);s.quadraticCurveTo(4,1.5,2,1.5);s.lineTo(-2,1.5);s.quadraticCurveTo(-4,1.5,-5.4,0);const e=new THREE.ExtrudeGeometry(s,{depth:1.2,bevelEnabled:false});e.rotateX(-Math.PI/2);g.add(rcMk(e,'#1f6b45',0,0,0));rcBox(g,'#ffd23f',0,1.2,0,8,.18,2.6);rcBox(g,'#fbf3d8',0,1.35,0,7.4,1,2.4);rcBox(g,'#33506e',0,1.65,0,7.45,.42,2.45);rcBox(g,'#fbf3d8',0,2.35,0,5.4,.9,2);rcBox(g,'#33506e',0,2.6,0,5.45,.38,2.05);rcBox(g,'#1f6b45',0,3.25,0,5.7,.18,2.3);rcCyl(g,'#ffd23f',0,3.4,0,.42,1.3);rcCyl(g,'#1f6b45',0,4.7,0,.45,.3);for(const x of[-2.1,2.1])rcBox(g,'#fbf3d8',x,3.4,0,.9,.8,1.2)}
function rcNit(g,mid){const L=32.4,y=7,c='#dfe4e8';rcBox(g,c,0,y,0,L,1.1,2.6);rcBox(g,'#5f6b78',0,y+1.1,0,L,.08,2.2);for(const x of mid?[-13,13]:[-12,-4,4,12]){for(const z of[-.8,.8])rcCyl(g,'#c3cad1',x,0,z,.55,y);rcBox(g,c,x,y-.7,0,1.4,.8,2.6)}
  ['#e63946','#ffd23f','#4cc3ff','#ffffff'].forEach((k,i)=>rcBox(g,k,-12+i*7.6,y+1.15,i%2?.55:-.55,1.8,.7,.75))}
function rcLathe(g,c,x,y,z,pts,sx=1,sz=1){const o=new THREE.Mesh(new THREE.LatheGeometry(rcSmoothY(pts),26),rcMat(c,{ds:1}));o.position.set(x,y,z);o.scale.set(sx,1,sz);o.receiveShadow=true;g.add(o);return o}
const rcSmoothY=p=>new THREE.SplineCurve(p.map(([a,b])=>new THREE.Vector2(a,b))).getPoints(p.length*3).map(v=>new THREE.Vector2(Math.max(0,v.x),v.y));
function rcPalm(g,x,z,h){rcBeam(g,'#9a7448',[x,0,z],[x+.5,h,z],.22);for(let k=0;k<7;k++){const a=k/7*Math.PI*2;rcBeam(g,k%2?'#3f9a3a':'#58b84c',[x+.5,h,z],[x+.5+Math.cos(a)*2.1,h-.6,z+Math.sin(a)*2.1],.24)}}
function rcBeam(g,c,a,b,r){const A=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(A),L=d.length();const o=rcMk(RCG.cyl,c,A.x,A.y,A.z,r*2,L,r*2);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());g.add(o);return o}
function rcTap(g,c,x,y,z,r1,r2,h,n=16){let ge=new THREE.CylinderGeometry(r2,r1,h,n);if(n===4)ge.rotateY(Math.PI/4);ge.translate(0,h/2,0);if(n===4){ge=ge.toNonIndexed();ge.computeVertexNormals()}const o=rcMk(ge,c,x,y,z);g.add(o);return o}

// ---------- the cities ----------
// d: real district where the player's plots go. ground: grass or sand. water: sea polygons and rivers. roads: [a,b,width km].
// span: how far (game metres) ordinary buildings reach from the plots. blocks: how the ordinary buildings look. lm: [builder, [x,z], rotation, label]. All positions in km.
const RC_CITIES=[
 {key:'paris',n:'Paris',c:'France',lon:2.35,lat:48.86,col:'#ff6b35',desc:'The river Seine, the Eiffel Tower, the Arc de Triomphe and Montmartre hill',d:[1.9,-1.7],ov:[-1.4,-1.1],ground:'grass',
  outline:[[-.6,-5.2],[1.3,-4.9],[2.6,-4.1],[3.4,-2.6],[4.4,-1.2],[4.5,.4],[4.0,1.6],[3.4,3.0],[2.4,3.8],[.6,4.2],[-1.0,4.1],[-2.6,3.6],[-3.9,2.9],[-5.0,2.1],[-6.3,1.4],[-6.9,.2],[-6.9,-1.1],[-6.2,-2.2],[-5.0,-3.0],[-3.6,-4.1],[-2.1,-4.8]],ring:1,
  rivers:[{pts:[[3.6,4.0],[2.6,2.8],[1.9,1.9],[1.2,1.0],[.6,.35],[0,.05],[-.6,-.35],[-1.2,-.72],[-2.1,-1.1],[-2.9,-1.25],[-3.6,-1.2],[-4.3,-.8],[-4.7,-.2],[-5.4,.65],[-6.2,1.25],[-7.4,1.9],[-8.6,2.0]],w:.26}],
  islands:[[[-.2,-.08],.7,.2,.55],[[.42,.2],.36,.16,.55]],
  star:{at:[-4.0,-2.3],n:12,len:1.4},
  roads:[[[-4.0,-2.3],[-2.1,-1.42],.13],[[-2.1,-1.42],[1.35,-.15],.1],[[-.1,-4.4],[-.05,-.4],.1],[[-.25,.5],[-.45,3.9],.1],[[1.35,-.15],[3.6,-1.0],.09],[[1.35,-.15],[2.4,-3.6],.09],[[1.35,-.15],[3.0,1.2],.09],[[-4.6,-1.2],[-4.0,-2.3],.09],[[-4.1,-.45],[-4.6,-1.2],.11],[[-3.4,.3],[-.25,.85],.09],[[-.25,.85],[2.1,.9],.09],[[-2.85,-.15],[-2.7,-1.42],.1],[[-1.4,-2.0],[-1.05,-.95],.09],[[-1.4,-2.0],[-4.0,-2.3],.09],[[-1.4,-2.0],[-.5,-3.5],.08],[[-1.8,1.6],[-3.6,3.0],.09],[[-1.8,1.6],[-.25,.85],.09],[[-1.8,1.6],[-.8,4.0],.09],[[-6.5,-.8],[-4.6,-1.2],.09],[[-6.0,2.0],[-4.1,-.45],.09],[[-.55,-.15],[-.75,-.7],.1],[[.1,-.25],[.1,.45],.1],[[1.0,.55],[1.6,1.15],.1],[[-1.3,-.3],[-1.2,-1.05],.1],[[-5.0,.6],[-5.4,-.1],.1],[[-2.1,-.95],[-2.1,-1.42],.1]],
  parks:[[[-3.75,-.1],1.0,.25,.62,1],[[-1.57,-1.16],.75,.2,.42,1],[[-.95,.8],.32,.25,0,1],[[-4.55,-1.0],.3,.2,-.9,0],[[-2.85,-.45],.22,.32,0,0],[[-8.3,0],1.4,1.6,0,2],[[5.9,1.4],1.3,1.0,0,2],[[-.5,-3.6],.5,.4,0,0]],
  trees:[[[-4.0,-2.3],[-2.1,-1.42],.1]],
  lm:[['eiffel',[-4.1,-.45],.35,'Eiffel Tower'],['arc',[-4.0,-2.3],-.5,'Arc de Triomphe'],['notre',[.02,.02],.55,'Notre-Dame'],['louvre',[-1.0,-.92],.42,'Louvre'],['sacre',[-.5,-3.8],0,'Sacré-Cœur'],['invalides',[-2.85,-.15],0],['montp',[-1.8,1.6],.3],['obelisk',[-2.1,-1.42],0],['column',[1.35,-.15],0],['pantheon',[-.25,.85],0],['opera',[-1.4,-2.0],.6],['towers',[-9.4,-3.2],0,'La Défense'],['grandearche',[-8.9,-2.9],.3]],
  blocks:{step:.21,size:[.15,.18],h:[6,8.5],walls:['#f3e7c9','#efe0bd','#f6edd6','#ead9b2'],roofs:['#6f8299','#7d8fa6','#66788f'],roofH:1.8,angle:'road',suburb:['#ffd9a8','#ffc2c2','#cfe7ff','#fff1a8'],subRoof:'#c8553d'}},
 {key:'barcelona',lbl:'below',n:'Barcelona',c:'Spain',lon:2.17,lat:41.39,col:'#ff4f7b',desc:'Beaches, square blocks with cut corners, the Sagrada Família and Montjuïc hill',d:[-1.6,-1.3],ov:[-.5,-.4],ground:'grass',
  sea:[[[-4,6.5],[-1.5,4.2],[.2,2.4],[.7,1.35],[1.5,1.25],[1.8,.8],[2.6,0],[3.8,-1.2],[5.3,-2.8],[7.5,-5],[12,-5],[12,12],[-6,12],[-6,6.5]]],beach:[[1.5,1.25],[1.8,.8],[2.6,0],[3.8,-1.2],[5.3,-2.8],[6.5,-4]],
  hills:[[[-1.0,2.55],1.1,.9,30,'#6fbf55'],[[-5.5,-2.8],2.2,1.6,46,'#4f9d3a'],[[-3.2,-4.6],2.2,1.5,52,'#4f9d3a'],[[-.5,-5.8],2.4,1.4,44,'#4f9d3a']],
  roads:[[[-5,.2],[-2.25,-.67],.12],[[-2.25,-.67],[4.2,-2.55],.12],[[0,0],[.65,1.25],.08],[[-4.5,2.2],[4.5,-3.3],.12],[[0,0],[-.9,-2.3],.1],[[.65,1.25],[2.5,0],.1],[[-3.5,3],[-.4,.2],.1]],
  grid:{c:[.3,-1.2],ang:-.72,r:3.4,step:.2},
  parks:[[[-1.45,-3.05],.35,.3,0,1],[[1.9,.4],.3,.2,-.6,1]],
  lm:[['sagrada',[.37,-1.84],0,'Sagrada Família'],['agbar',[1.5,-1.65],0,'Torre Glòries'],['columbus',[.65,1.25],0,'Columbus'],['whotel',[1.65,1.9],-.6,'W Hotel'],['castle',[-.4,2.6],0,'Montjuïc'],['stadium',[-3.95,.65],-.6,'Camp Nou'],['guell',[-1.45,-3.05],0,'Park Güell'],['tibidabo',[-4.3,-3.9],0,'Tibidabo']],
  blocks:{step:.2,size:[.17,.18],h:[4.5,6],walls:['#e9c99a','#f0d9b5','#e3b98a','#f4e3c6'],roofs:['#d9cdb6','#cdbf9e'],roofH:.6,angle:-.72,shape:'oct',suburb:['#f3d7b0','#efe4cf','#e8c9a0'],subRoof:'#c8553d'}},
 {key:'beirut',n:'Beirut',c:'Lebanon',lon:35.5,lat:33.89,col:'#22a447',desc:'A city on the sea: the Corniche, Pigeon Rocks, the port and the mountains behind',d:[1.9,1.2],ov:[-.4,-.2],ground:'grass',
  sea:[[[7,-1.3],[3.5,-1.0],[2.4,-.9],[2.3,-1.7],[.6,-1.75],[.4,-.6],[-1.1,-.45],[-2.0,-.6],[-2.7,-.55],[-3.15,-.2],[-3.3,.4],[-3.3,1.0],[-2.95,2.0],[-2.5,3.5],[-2.0,5],[-1.6,7.5],[-1.4,12],[-12,12],[-12,-9],[7,-9]]],
  beach:[[-3.3,1.0],[-2.95,2.0],[-2.5,3.5],[-2.0,5]],corniche:[[-1.1,-.45],[-2.0,-.6],[-2.7,-.55],[-3.15,-.2],[-3.3,.4],[-3.3,1.0],[-2.95,2.0],[-2.5,3.5]],
  rivers:[{pts:[[3.5,-1.1],[3.7,.4],[3.9,1.8],[4.4,3.5],[5.2,6]],w:.09}],
  hills:[[[7.6,2.5],2.8,2.2,40,'#5ea84a'],[[9.6,-.5],3.2,2.6,58,'#4f9d3a'],[[8.8,6],3.4,2.8,50,'#4f9d3a'],[[11.5,3],3.5,3,80,'#4a8f3a']],snow:1,
  roads:[[[-1.1,-.3],[3.4,-.4],.1],[[0,0],[1.5,3.5],.1],[[0,0],[-2.6,.3],.09],[[-1.1,1.2],[3.5,1.0],.09],[[-2.2,2.8],[3.4,2.6],.09],[[0,0],[-.6,4.5],.09],[[3.4,-.4],[3.5,4.5],.1]],
  parks:[[[-2.35,-.35],.45,.2,0,1],[[-.9,1.6],.3,.25,0,1]],
  lm:[['mosque',[.1,.15],0,'Al-Amin Mosque'],['martyrs',[-.05,-.25],0,"Martyrs' Square"],['rocks',[-3.5,.85],.4,'Pigeon Rocks'],['lighthouse',[-3.0,-.2],0,'Manara'],['clocktower',[-2.35,-.35],0,'AUB'],['hotel',[-1.06,-.2],0],['port',[1.4,-1.25],0,'Port of Beirut'],['ship',[1.6,-2.05],0],['marina',[-.75,-.6],0,'Zaitunay Bay']],
  blocks:{step:.16,size:[.1,.13],h:[6,14],tall:.06,tallH:[20,34],glass:['#d8d2c4','#c9c3b5','#e4ddd0','#9fb8cc'],walls:['#f4efe4','#ebe1cc','#f7f3ea','#e4d6bb','#efe6d6'],roofs:['#cfc8bb','#d9d2c4','#b8b0a2'],roofH:.6,angle:.1,suburb:['#f4efe4','#ebe1cc','#e4d6bb'],subRoof:'#b84a30'}},
 {key:'dubai',lbl:'below',n:'Dubai',c:'UAE',lon:55.27,lat:25.2,col:'#ffb000',desc:'Desert and sea: the Palm island, Burj Al Arab, Burj Khalifa and the Creek',d:[-2.0,1.8],ov:[-1.6,.2],ground:'sand',
  sea:[[[-12,5.5],[-10,4.2],[-6.5,1.8],[-3.5,-.3],[-1,-2.0],[1.8,-3.6],[3.2,-4.3],[5,-5.3],[8,-7],[10,-8.2],[10,-14],[-12,-14]]],beach:[[-10,4.2],[-6.5,1.8],[-3.5,-.3],[-1,-2.0],[1.8,-3.6],[3.2,-4.3]],
  rivers:[{pts:[[3.2,-4.4],[3.8,-3.6],[4.2,-2.5],[5.0,-1.6],[6.5,-.8],[8.5,.6]],w:.35}],
  palm:{at:[-7.4,2.6],dir:[-.53,-.85],len:2.4},islandsLand:[[[-4.0,-.8],.13],[[-8.0,1.7],.35]],
  roads:[[[-11,6.4],[8,-5.4],.16],[[-9,7.5],[7,-2.5],.1],[[-2,-1.3],[1.5,4],.09],[[1.5,-2.8],[3.5,1.5],.09],[[-5.5,.9],[-3.5,4],.09]],
  parks:[[[3.0,-1.5],.45,.35,0,1],[[.35,.35],.3,.2,0,3]],
  lm:[['burjkhalifa',[0,0],0,'Burj Khalifa'],['mall',[.5,.5],-.55],['burjalarab',[-4.0,-.8],2.6,'Burj Al Arab'],['frame',[3.0,-1.5],-.55,'Dubai Frame'],['museum',[1.5,-1.0],-.55,'Museum of the Future'],['wheel',[-8.0,1.7],-.55,'Ain Dubai'],['dhows',[4.3,-2.4],1.1,'Dubai Creek']],
  blocks:{step:.19,size:[.1,.13],h:[3,5],tall:.25,tallH:[30,70],tallNear:[[[-11,6.4],[8,-5.4]],[[-1.2,-.8],[1.6,1.2]]],walls:['#efe3c8','#f4ead6','#e6d4b0'],roofs:['#d9c9a6','#cbb98f'],roofH:.5,angle:-.55,suburb:['#efe3c8','#e6d4b0'],subRoof:'#cbb98f',glass:['#7fb3df','#5e95c8','#9cc4e6','#4f7fae']}},
 {key:'cairo',lbl:'left',n:'Cairo',c:'Egypt',lon:31.24,lat:30.04,col:'#d4a017',desc:'The great river Nile, the Pyramids of Giza and the Sphinx, the Cairo Tower and the old Citadel',d:[-3.5,2.4],ov:[.7,.7],ground:'sand',
  outline:[[-5.6,-4.6],[-2.2,-5.6],[1.4,-5.4],[3.9,-4.2],[4.5,-1.6],[3.9,1.0],[3.3,3.6],[1.6,5.6],[-1.4,6.2],[-4.6,5.6],[-7.2,5.9],[-8.4,5.7],[-8.6,6.6],[-9.0,5.4],[-7.6,4.4],[-6.2,3.6],[-5.7,1.4],[-6.2,-1.6]],
  rivers:[{pts:[[-.2,9],[-.7,6.5],[-.85,4.6],[-.7,3],[-.55,1.5],[-.55,.4],[-.5,-.6],[-.42,-2],[-.3,-3.4],[-.3,-4.8],[-.5,-6.5],[-.9,-9]],w:.42},
          {pts:[[-.6,.6],[-1.35,-.3],[-1.6,-1.6],[-1.4,-3],[-.4,-3.9]],w:.16},{pts:[[-.85,4.3],[-1.15,3.2],[-1.0,1.9],[-.6,1.4]],w:.1}],
  hills:[[[5.6,2.6],1.4,3.2,36,'#d9b77a']],
  roads:[[[-4.6,-.75],[-1.6,-.6],.1],[[-1.6,-.6],[1.4,-.95],.1],[[0,0],[1.1,-2.3],.09],[[.2,-.35],[3.3,-.1],.08],[[0,0],[-.2,3.2],.09],[[-1.3,3.3],[-8.6,6.4],.12],[[-2.1,4.8],[-2.0,-4.6],.1],
         [[3.6,-3],[3.4,.3],.1],[[3.4,.3],[2.9,3.6],.1],[[-.35,-4.5],[-.45,-1.2],.08],[[-.5,-.9],[-.65,4.3],.08],[[0,0],[-1.6,.25],.08],[[-1.6,.25],[-3.4,.2],.09],[[-5.4,-3.8],[-5.0,4.6],.09],[[-.2,3.2],[2.6,2.0],.08]],
  parks:[[[2.85,.45],.55,1.1,0,1],[[-1.6,2.1],.45,.45,0,1],[[-1.05,-1.1],.5,.3,1.3,0],[[-1.9,1.35],.25,.25,0,1],[[-.15,-.7],.2,.2,0,0],[[-6.5,8.2],2.2,1.2,0,0]],
  trees:[[[-1.3,3.3],[-5.5,5.1],.1]],
  lm:[['pyramids',[-9.8,7.3],0,'Pyramids of Giza'],['cairotower',[-1.08,-.2],0,'Cairo Tower'],['citadel',[2.3,1.75],.2,'Citadel'],['azhar',[2.7,-.05],0,'Al-Azhar Mosque'],['khan',[1.9,-.95],.1,'Khan el-Khalili'],['egmuseum',[-.12,-.32],0,'Egyptian Museum'],['felucca',[-.55,1.05],1.5,'River Nile']],
  blocks:{step:.17,size:[.11,.15],h:[6,11],tall:.05,tallH:[22,38],tallNear:[[[-.3,-4],[-.45,.2]],[[-.45,.2],[-.75,3.5]]],walls:['#e8d3a8','#dcc08e','#efe0c0','#d9b98a','#f0e4cc'],roofs:['#cdb894','#bfa57c','#d8c7a5'],roofH:.5,angle:.05,suburb:['#e8d3a8','#efe0c0','#dcc08e'],subRoof:'#bfa57c',glass:['#8fb8de','#6e9cc8','#a7c7e7']}},
 {key:'rome',n:'Rome',c:'Italy',lon:12.48,lat:41.9,col:'#c0392b',desc:'The river Tiber, the Colosseum, the Roman Forum, St Peter\'s and the Trevi Fountain',d:[.5,-3.9],ov:[-.6,-.1],ground:'grass',
  rivers:[{pts:[[-.3,-5.6],[-.66,-4.88],[-1.23,-4.38],[-1.29,-3.84],[-1.11,-2.87],[-1.05,-2.31],[-.87,-1.74],[-.72,-1.08],[-.76,-.81],[-1.0,-.66],[-1.29,-.59],[-1.44,-.49],[-1.42,-.03],[-1.2,.2],[-.97,.39],[-.6,.52],[-.37,.6],[-.22,.74],[-.35,1.2],[-.61,1.7],[-1.1,2.13],[-1.0,2.7],[-.79,3.23],[-.65,3.8],[-.9,4.4],[-1.6,5.0],[-2.4,5.8]],w:.12}],
  islands:[[[-.37,.62],.28,.09,.35]],
  hills:[[[.45,.95],.25,.2,12,'#7fc35a'],[[-.15,1.55],.32,.28,10,'#7fc35a'],[[-1.75,.55],.3,.95,22,'#6cb04a'],[[-2.9,-3.0],.7,1.1,44,'#4f9d3a']],
  roads:[[[-.46,-1.64],[0,-.12],.09],[[.12,.18],[.8,.55],.1],[[-1.3,-.72],[-1.75,-.72],.1],[[.25,-.2],[1.2,-.74],.09],[[.5,.25],[1.6,-.5],.08],[[-.1,0],[-1.25,-.45],.08],[[.55,-.8],[.65,-1.5],.08],[[1.54,2.5],[2.6,5.2],.08],[[-.5,.65],[-1.0,2.1],.08],[[-.46,-1.64],[-.95,-3.9],.09],
         [[1.2,-.74],[1.55,-1.48],.08],[[1.55,-1.48],[2.6,-3.4],.08],[[1.05,-1.45],[1.5,-4.4],.08],[[.8,.6],[1.54,2.5],.09],[[.8,.6],[2.2,1.14],.09],[[1.6,-.5],[2.8,.5],.08],[[-.05,2.2],[1.54,2.5],.08],[[-1.0,2.1],[-.05,2.2],.08]],
  parks:[[[.3,-1.85],1.2,.85,.25,1],[[.25,1.28],.62,.14,-.43,0],[[-2.8,.6],1.2,1.0,0,2],[[-1.75,.55],.25,.8,0,1],[[1.9,3.6],.5,1.6,-.4,2],[[1.2,.25],.3,.3,0,1]],
  trees:[[[1.54,2.5],[2.6,5.2],.1],[[.12,.18],[.8,.55],.1],[[-.46,-1.64],[-.95,-3.9],.1]],
  lm:[['colosseum',[.98,.62],0,'Colosseum'],['forum',[.42,.47],-.4,'Roman Forum'],['vittoriano',[.05,.1],0,'Vittoriano'],['rpantheon',[-.43,-.29],0,'Pantheon'],['trevi',[.2,-.55],0,'Trevi Fountain'],['spanish',[.1,-1.12],0,'Spanish Steps'],['stpeters',[-2.5,-.7],0,"St Peter's"],['castel',[-1.36,-.86],.72,"Castel Sant'Angelo"]],
  blocks:{step:.19,size:[.13,.17],h:[5,8],walls:['#e8a55c','#d98b4a','#f0c27a','#e9b77d','#c97b4a','#f2d39b'],roofs:['#b5532f','#c4683f','#a94a2a'],roofH:.8,angle:'road',suburb:['#f0c27a','#e9b77d','#f2d39b'],subRoof:'#b5532f'}},
 {key:'london',lbl:'above',n:'London',c:'United Kingdom',lon:-0.13,lat:51.51,col:'#2b59c3',desc:'The river Thames, Big Ben, the London Eye, Tower Bridge and Buckingham Palace',d:[1.2,-3.3],ov:[1.3,.4],ground:'grass',
  rivers:[{pts:[[-6.5,4.4],[-4.3,4.4],[-3.3,3.05],[-2.67,2.85],[-1.52,2.66],[-.97,2.58],[.07,2.29],[.31,1.5],[.41,.95],[.47,.6],[.58,.17],[.79,-.08],[1.64,-.2],[2.79,.01],[3.65,.28],[4.37,.39],[5.06,.5],[5.75,.17],[6.58,-.06],[6.93,.89],[7.14,1.78],[7.6,2.35],[8.18,2.44],[9.0,2.1],[9.43,.89],[9.6,.1],[10.5,-.2],[12,.3]],w:.26}],
  hills:[[[-1.65,-3.75],.3,.25,10,'#7fc35a'],[[-1.6,-6.2],1.3,.9,26,'#5ea84a'],[[8.8,3.4],.6,.5,14,'#6cb04a']],
  roads:[[[-.48,.58],[-.12,.12],.09],[[0,.1],[.12,.5],.09],[[0,0],[1.0,-.25],.08],[[1.0,-.25],[1.85,-.55],.08],[[-2.14,-.55],[-.94,-.78],.09],[[-.94,-.78],[-.2,-.89],.09],[[-.2,-.89],[1.0,-.75],.08],[[1.0,-.75],[1.9,-.75],.08],
         [[-.94,-.78],[-.6,-.25],.08],[[-.6,-.25],[-.15,-.05],.08],[[-.46,-.22],[-1.71,.59],.08],[[-1.71,.59],[-2.14,-.55],.08],[[-1.71,.59],[-4.0,.55],.08],[[-2.14,-.55],[-4.3,-.45],.08],
         [[-2.4,-1.9],[-.35,-2.2],.09],[[-.35,-2.2],[.28,-2.55],.09],[[.28,-2.55],[1.5,-2.65],.09],[[1.5,-2.65],[2.7,-1.8],.08],[[2.7,-1.8],[2.6,-.8],.08],[[1.5,-2.65],[1.75,-4.6],.08],[[.35,-.85],[.55,-.2],.07],[[-.2,-.89],[-.35,-2.2],.07],
         [[.15,.8],[.75,.74],.08],[[.65,-.25],[1.0,.2],.08],[[1.6,-.45],[1.72,.08],.08],[[2.72,-.2],[2.86,.3],.08],[[-.15,2.2],[.32,2.45],.08],
         [[.75,.74],[1.3,1.1],.08],[[1.0,.2],[1.3,1.1],.08],[[1.3,1.1],[2.6,1.4],.08],[[2.86,.3],[2.6,1.4],.08],[[1.3,1.1],[1.5,2.6],.08],[[.32,2.45],[1.3,1.1],.08],
         [[3.8,.55],[3.85,1.6],.08],[[3.4,-.65],[4.8,-.55],.08],[[3.4,-.65],[2.6,-.8],.08],[[3.6,-.45],[6.5,-.2],.09],[[-1.05,.95],[-.15,2.2],.08],[[2.6,1.4],[5.5,1.2],.08]],
  parks:[[[-2.35,.05],1.3,1.0,0,1],[[-3.6,.05],1.1,1.0,0,1],[[-2.45,.12],.8,.12,-.35,3],[[-1.3,.12],.45,.3,.6,1],[[-.25,.62],.5,.22,-.1,1],[[-.25,.62],.32,.06,-.1,3],
         [[-1.95,-2.6],1.3,1.15,0,1],[[-1.8,3.25],1.0,.6,0,1],[[8.9,3.3],.9,.8,0,2],[[5.4,-1.6],1.0,.7,0,1]],
  trees:[[[-.48,.58],[-.12,.12],.1],[[-1.71,.59],[-4.0,.55],.1]],
  lm:[['parliament',[.13,.92],0,'Big Ben'],['londoneye',[.72,.5],-1.4,'London Eye'],['buckingham',[-.98,.72],1.57,'Buckingham Palace'],['nelson',[-.02,.0],0,'Trafalgar Square'],
      ['stpauls',[2.05,-.64],0,"St Paul's"],['shard',[2.88,.44],0,'The Shard'],['toweroflondon',[3.25,-.36],0,'Tower of London'],['towerbridge',[3.68,.25],-.3,'Tower Bridge'],
      ['battersea',[-1.14,3.0],0],['towers',[7.55,.45],0,'Canary Wharf'],['redbus',[.05,.3],.18],['redbus',[-1.25,-.71],1.76],['redbus',[1.25,-.35],1.9]],
  blocks:{step:.18,size:[.12,.16],h:[5,8],tall:.05,tallH:[24,45],tallNear:[[[2.3,-.8],[3.4,-.4]],[[7.1,.1],[7.9,.8]]],walls:['#b5654a','#c47a5a','#efe6d6','#a85a43','#e8dcc6','#d08b6a'],roofs:['#6b7280','#5f6672','#7a808a'],roofH:.7,angle:'road',suburb:['#c47a5a','#b5654a','#e8dcc6'],subRoof:'#5f6672',glass:['#8fb8de','#6e9cc8','#a7c7e7','#b9d3ea']}},
 {key:'istanbul',n:'Istanbul',c:'Türkiye',lon:28.97,lat:41.01,col:'#e63946',desc:'Two continents and the Bosphorus sea, Hagia Sophia, the Blue Mosque, Galata Tower and the big bridge',d:[.6,-3.3],ov:[1.4,.2],ground:'grass',
  sea:[[[6.4,-12],[6.6,-8.5],[6.0,-7.2],[5.75,-6.3],[5.6,-5.3],[5.05,-4.25],[4.45,-3.25],[3.8,-2.9],[3.0,-2.55],[2.45,-2.0],[1.75,-1.4],[1.25,-.95],[.8,-.55],[.35,-.3],[.15,.1],[-.05,.32],[.5,.45],[1.15,.45],[1.05,.95],[.95,1.45],[.78,1.85],[0,2.0],[-1.1,1.95],[-2.0,2.05],[-3.0,2.35],[-3.6,2.6],[-4.4,3.0],[-6,3.4],[-9,3.6],[-9,12],[14,12],[14,6.8],[9,6.6],[7.2,6.0],[5.8,5.6],[5.0,5.2],[4.5,4.5],[4.25,3.7],[4.35,3.15],[4.0,3.05],[3.7,2.4],[3.35,1.6],[3.15,.85],[2.95,.05],[3.3,-.6],[4.0,-1.2],[4.75,-1.75],[5.7,-2.35],[6.35,-3.3],[6.85,-4.6],[7.2,-6.1],[7.8,-7.4],[8.1,-9],[8.3,-12]]],
  rivers:[{pts:[[.4,.1],[-.1,-.1],[-.5,-.2],[-1.0,-.42],[-1.6,-.95],[-2.1,-1.55],[-2.6,-2.2],[-3.15,-2.85],[-3.55,-3.5],[-3.8,-4.3]],w:.38}],
  hills:[[[8.1,-.8],1.5,1.3,30,'#5ea84a'],[[-.2,.8],.9,.6,8,'#9edb78']],
  roads:[[[.12,-.36],[-.12,.32],.08],[[-.8,-.7],[-1.2,-.12],.08],[[.98,-1.95],[.1,-1.0],.08],[[.1,-1.0],[.0,-.5],.07],[[.45,1.38],[-.6,1.05],.09],[[-.6,1.05],[-1.6,1.15],.1],[[-1.6,1.15],[-3.9,.6],.1],[[-1.2,-.12],[-1.6,1.15],.09],
         [[1.05,.6],[.85,1.7],.08],[[.85,1.7],[-1.1,1.82],.08],[[-1.1,1.82],[-3.0,2.2],.08],[[-3.0,2.2],[-4.4,2.85],.08],[[.4,-.5],[1.65,-1.6],.09],[[1.65,-1.6],[2.9,-2.75],.09],[[2.9,-2.75],[4.25,-3.35],.09],[[4.25,-3.35],[5.4,-5.5],.08],
         [[.98,-1.95],[.9,-3.0],.09],[[.9,-3.0],[1.1,-4.8],.09],[[1.1,-4.8],[2.1,-8],.1],[[2.9,-2.75],[2.4,-4.4],.08],[[4.3,-3.3],[3.2,-3.75],.08],[[3.2,-3.75],[1.0,-4.6],.08],[[.98,-1.95],[1.6,-1.6],.07],
         [[3.6,-.85],[3.55,.6],.08],[[3.55,.6],[4.1,2.2],.08],[[4.1,2.2],[4.65,3.1],.08],[[6.05,-2.45],[7.3,-1.8],.09],[[7.3,-1.8],[9.5,-1.4],.09],[[3.6,-.85],[5.0,-1.1],.08],[[4.65,3.1],[6.5,4.4],.08],[[-1.6,-1.0],[-3.6,.6],.08],[[-2.4,-1.95],[-4.2,-.8],.08]],
  parks:[[[.6,.62],.32,.5,-.3,1],[[.42,1.38],.28,.2,0,0],[[3.3,-3.25],.6,.6,0,1],[[1.2,-2.25],.45,.3,0,1],[[4.35,-1.45],.5,.45,0,2],[[6.2,-9],1.4,1.0,0,2],[[-3.9,-2.0],.6,.5,0,1]],
  trees:[[[.98,-1.95],[.9,-3.0],.1],[[-1.6,1.15],[-3.9,.6],.1]],
  lm:[['hagiasophia',[.66,1.12],.2,'Hagia Sophia'],['bluemosque',[.2,1.66],-.2,'Blue Mosque'],['topkapi',[1.0,.82],-.6,'Topkapı Palace'],['galatatower',[.08,-.72],0,'Galata Tower'],['maidenstower',[2.6,-.18],0,"Maiden's Tower"],
      ['bosbridge',[5.22,-2.83],-.42,'Bosphorus Bridge'],['dolmabahce',[2.0,-1.95],.74,'Dolmabahçe Palace'],['suleymaniye',[-.8,.36],0,'Süleymaniye'],['bazaar',[-.45,.98],.1,'Grand Bazaar'],['ferry',[1.9,-.3],.5],['ferry',[3.4,1.8],-.3],['ferry',[5.7,-4.6],.4]],
  blocks:{step:.18,size:[.12,.16],h:[5,9],tall:.05,tallH:[26,50],tallNear:[[[1.1,-4.8],[2.1,-8]]],walls:['#f2ead8','#e9d8b8','#f5e1c8','#dcc7a6','#f0d0b0','#e6e1d4','#f3c9a8'],roofs:['#b5532f','#c4683f','#a94a2a'],roofH:.8,angle:'road',suburb:['#f2ead8','#f5e1c8','#f0d0b0'],subRoof:'#b5532f',glass:['#8fb8de','#6e9cc8','#a7c7e7','#b9d3ea']}},
 {key:'newyork',n:'New York',c:'USA',lon:-74,lat:40.72,col:'#4c6fff',desc:'The Statue of Liberty, the Empire State Building, Times Square, Central Park and the Brooklyn Bridge',d:[4.3,3.5],ov:[-1.95,1.9,1.4],ground:'grass',
  outline:[[-6.4,8],[-6.2,5],[-4.9,1.5],[-4.3,-1.5],[-2.8,-4.8],[-0.8,-8],[2,-11],[5.4,-10.6],[7,-7],[8.6,-3.6],[10.6,-1],[11.2,3],[10.6,7],[8,10],[4,11.6],[0,11.4],[-3,10.4]],
  sea:[[[-9.5,16],[-7.1,10.9],[-6.2,8.2],[-5.6,6.6],[-5.35,5.2],[-3.95,3.9],[-3.75,2.6],[-3.23,0.93],[-2.72,-1.84],[-1.25,-4.6],[0.6,-7.95],[2.5,-11.5],[4.2,-14.6],[5.0,-14.4],[3.3,-11.3],[2.1,-7.95],[0.94,-5.73],[-0.32,-3.5],[-1.5,-1.29],[-2.0,0.6],[-2.17,2.38],[-2.72,4.1],[-2.55,5.25],[-2.13,5.3],[-1.12,4.43],[-0.3,4.36],[0.65,4.2],[0.98,3.3],[1.15,2.38],[0.96,1.49],[1.53,-0.07],[2.25,-1.18],[3.55,-3.06],[3.65,-3.9],[4.75,-5.4],[4.33,-6.84],[4.3,-9.06],[4.86,-11.3],[6.3,-13.8],[6.6,-13.7],[5.15,-11.2],[4.58,-9.06],[4.65,-6.95],[5.2,-6.15],[6.2,-5.7],[8.0,-6.0],[11,-6.6],[14,-7],[14,-4.6],[11,-4.0],[8.6,-3.9],[6.55,-4.3],[5.3,-3.5],[4.3,-2.6],[3.2,-0.84],[2.42,0.38],[2.06,2.04],[1.82,3.26],[1.5,4.3],[0.95,4.86],[-0.28,4.95],[-1.15,5.7],[-1.85,6.8],[-2.7,8.15],[-2.6,9.8],[-4.4,12.6],[-4.6,16]]],
  islands:[[[2.95,-1.42],2.9,.16,-.954]],islandsLand:[[[-4.2,5.95],.27],[[-4.45,5.05],.16]],hills:[[[-2.75,6.95],.4,.28,4,'#7fc35a']],
  grid:{c:[.97,-1.8],ang:-.506,r:4.7,step:.175},
  roads:[[[-0.91,1.84],[3.05,-5.39],0.09],[[-1.61,1.35],[2.3,-5.8],0.08],[[-0.3,2.29],[3.92,-5.43],0.08],[[-0.14,2.61],[2.12,-1.51],0.08],[[-2.08,0.64],[1.38,-5.68],0.08],[[-2.11,0.39],[0.83,2.0],0.07],[[-1.8,-0.18],[0.83,1.26],0.07],[[-1.32,-1.05],[1.17,0.32],0.07],[[-1.2,-1.28],[1.3,0.09],0.07],[[-0.33,-2.55],[2.17,-1.18],0.07],[[1.91,-6.02],[4.45,-4.63],0.07],[[-2.25,4.95],[-1.55,3.35],0.09],[[-1.55,3.35],[-0.46,1.39],0.09],[[-0.46,1.39],[-0.22,0.45],0.08],[[-0.22,0.45],[0.02,-1.07],0.08],[[0.02,-1.07],[0.32,-2.19],0.08],[[0.32,-2.19],[0.75,-4.6],0.08],[[-2.05,2.35],[0.95,3.2],0.08],[[-2.45,4.7],[-2.0,2.35],0.08],[[-1.5,3.4],[0.45,3.9],0.07],[[-0.15,5.05],[1.5,8.7],0.1],[[-1.1,6.3],[9.0,8.0],0.09],[[1.65,4.2],[7.0,7.2],0.08],[[2.2,2.6],[2.4,6.9],0.08],[[1.5,8.7],[3.0,11],0.09],[[3.25,-0.6],[9.0,1.8],0.1],[[3.25,-0.6],[9.5,-1.4],0.09],[[3.9,-2.2],[4.6,0.0],0.08],[[2.5,1.0],[6.0,1.0],0.08]],
  parks:[[[0.89,-2.34],0.74,0.81,0.506,1],[[1.27,-3.04],0.74,0.81,0.506,1],[[1.66,-3.74],0.74,0.81,0.506,1],[[2.04,-4.44],0.74,0.81,0.506,1],[[2.42,-5.14],0.74,0.81,0.506,1],[[1.88,-4.21],0.6,0.62,0,3],[[1.41,9.6],1.2,1.5,0.3,1],[[-5.9,5.6],0.7,1.6,0.3,1],[[-0.95,2.02],0.2,0.2,0.5,0],[[5.6,-3.0],0.5,0.5,0,1],[[8.6,3.9],1.2,1.0,0,2]],
  lm:[['liberty',[-4.2,5.95],.5,'Statue of Liberty'],['onewtc',[-2.3,3.9],-.3,'World Trade Center'],['brooklynbridge',[-.72,4.66],-.51,'Brooklyn Bridge'],['empire',[-.12,.0],-.506,'Empire State'],
      ['chrysler',[0.88,-0.39],-.506,'Chrysler'],['timessquare',[-.02,-1.02],-.26,'Times Square'],['flatiron',[-.1,.98],2.6,'Flatiron'],['cpark',[1.16,-2.84],-.506,'Central Park'],['guggenheim',[2.43,-3.74],1.06,'Guggenheim'],
      ['unhq',[1.57,-0.05],-.506],['steelbridge',[1.18,3.86],-.57],['steelbridge',[2.7,-.95],-.56],['siferry',[-3.2,7.6],.4],['taxi',[0.77,-1.23],-.506],['taxi',[-0.79,-0.14],-.506],['taxi',[-1.0,2.35],-.51],['taxi',[0.61,0.62],-.506]],
  blocks:{step:.18,size:[.12,.155],h:[6,11],tall:.05,tallH:[20,40],tallNear:[[[-2.35,3.7],[-1.7,4.8]],[[-0.43,-0.29],[1.13,-1.48]],[[0.72,0.11],[1.68,-1.64]],[[-.3,5.9],[.4,6.1]],[[2.8,.3],[3.4,-.3]]],walls:['#b5654a','#c98a5e','#e0cba6','#a5573f','#d9d2c4','#c7a27a','#efe3cc'],roofs:['#8a8f99','#a39a8c','#7a808a'],roofH:.6,angle:'road',suburb:['#c98a5e','#b5654a','#e0cba6'],subRoof:'#7a808a',glass:['#8fb8de','#6e9cc8','#a7c7e7','#b9d3ea','#7fa8c4']}},
 {key:'rio',n:'Rio de Janeiro',c:'Brazil',lon:-43.19,lat:-22.94,col:'#009c3b',desc:'Christ the Redeemer on his mountain, the Sugarloaf cable car, Copacabana beach and the Maracanã football stadium',d:[-.1,-1.6],ov:[.45,-1.25,1.55],ground:'grass',
  outline:[[-6.6,-5.4],[-2.6,-6.6],[1.4,-6.3],[3.5,-4.6],[2.9,-2.0],[3.4,.5],[2.7,2.4],[1.0,4.7],[-1.2,5.1],[-3.9,5.1],[-4.4,3.7],[-3.5,2.0],[-2.9,.1],[-3.5,-1.1],[-5.6,-1.7],[-6.9,-3.4]],
  sea:[[[-12,5.7],[-7,5.5],[-5.6,5.4],[-4.6,5.15],[-3.9,4.78],[-2.7,4.6],[-1.5,4.62],[-.75,4.72],[-.35,4.95],[.1,4.8],[.32,4.5],[.36,4.1],[.5,3.5],[.9,2.85],[1.5,2.32],[2.1,2.1],[2.45,1.85],[2.6,1.3],[3.3,1.25],[4.05,.95],[4.2,.45],[3.8,.02],[2.9,0],[2.5,-.15],[2.2,.15],[2.1,.52],[1.7,.72],[1.2,.62],[.97,.3],[1.25,-.08],[1.75,-.42],[1.95,-.8],[1.86,-1.4],[1.95,-2.0],[2.05,-2.6],[2.3,-3.0],[3.05,-3.15],[3.15,-4.5],[2.4,-4.6],[2.0,-4.95],[1.5,-5.5],[.9,-5.7],[0,-5.6],[-1.0,-5.5],[-1.8,-6.0],[-2.2,-7.0],[-2.4,-9],[-2,-14],
    [8,-14],[7.2,-9],[6.8,-7],[6.3,-5.4],[6.6,-4.7],[6.1,-4.4],[6.05,-3.8],[6.9,-3.1],[7.0,-2.2],[6.4,-1.3],[5.9,-.6],[6.2,.4],[7.2,1.1],[9,1.6],[14,1.9],[14,14],[-12,14]]],
  beach:[[-3.9,4.78],[-2.7,4.6],[-1.5,4.62],[-.75,4.72],[-.35,4.95],[.1,4.8],[.32,4.5],[.36,4.1],[.5,3.5],[.9,2.85],[1.5,2.32],[2.1,2.1]],
  corniche:[[1.95,1.86],[1.38,2.08],[.72,2.66],[.28,3.4],[.12,4.1],[-.1,4.45],[-.8,4.42],[-1.5,4.36],[-2.7,4.33],[-3.8,4.45]],
  hills:[[[-4.1,.35],1.25,1.3,50,'#5ea84a'],[[-5.7,1.5],1.7,1.5,66,'#4f9d3a'],[[-6.6,-.7],1.5,1.2,56,'#4a9238'],[[-.35,2.4],.62,.5,42,'#5ea84a'],[[1.75,1.38],.55,.36,41,'#5ea84a'],[[-.35,.72],.6,.62,26,'#7fc35a'],[[8.6,-.6],1.3,1.1,46,'#4f9d3a'],[[8.2,-5.8],.9,.8,30,'#5ea84a']],
  roads:[[[1.3,-4.95],[-2.4,-4.1],.13],[[1.15,-5.35],[1.75,-3.4],.1],[[1.75,-3.4],[1.6,-2.3],.09],[[1.6,-2.3],[1.45,-.7],.09],[[1.45,-.7],[.8,.05],.09],[[.8,.05],[.95,.9],.09],[[.95,.9],[1.2,1.95],.08],[[.8,.35],[-1.0,1.55],.09],[[-1.0,1.55],[-1.0,4.2],.08],[[1.5,1.95],[.1,3.5],.08],[[.1,3.5],[-1.0,4.0],.08],[[-1.0,4.1],[-3.7,4.15],.08],[[-3.45,2.2],[-3.4,4.2],.08],
    [[-2.4,-4.1],[-3.3,-3.3],.1],[[-3.3,-3.3],[-3.2,-2.4],.08],[[-3.2,-2.4],[-5.8,-2.1],.09],[[-2.4,-4.1],[-2.3,-5.8],.1],[[-2.4,-4.1],[-5.0,-4.7],.09],[[-2.3,-5.6],[.9,-5.4],.08],[[-1.7,-3.3],[-2.4,-4.1],.08],[[-1.7,-3.3],[1.4,-3.25],.08],[[-4.0,-4.45],[-4.9,-2.2],.08],[[7.1,-6.8],[7.4,-2.6],.09],[[7.4,-2.6],[6.7,-.6],.08]],
  parks:[[[-2.2,3.0],1.75,1.6,0,3],[[1.68,-1.75],.24,1.1,0,1],[[-3.9,2.6],.6,.7,0,1],[[-3.1,-5.0],.75,.55,0,1],[[-2.1,2.02],1.0,.25,0,1]],
  trees:[[[1.3,-4.95],[-2.4,-4.1],.1],[[-1.0,4.1],[-3.7,4.15],.1]],
  lm:[['christ',[-2.1,.9],.75,'Christ the Redeemer'],['sugarloaf',[3.6,.55],.2,'Sugarloaf'],['copacabana',[.9,2.85],.88,'Copacabana'],['maracana',[-4.12,-3.64],.3,'Maracanã'],['lapa',[.75,-3.72],-.1,'Lapa Arches'],['selaron',[1.72,-2.92],-.5],
      ['riocathedral',[.35,-4.35],0],['sambadrome',[-1.0,-3.95],.2,'Carnival'],['tomorrow',[.75,-5.95],.1,'Museum of Tomorrow'],['doisirmaos',[-5.0,4.55],0,'Two Brothers'],['mac',[6.35,-4.15],0,'MAC Niterói'],['sdu',[2.72,-3.85],0],
      ['niteroi',[-1.9,-7.3],0],['niteroi',[-0.722,-7.3],0],['niteroi',[0.456,-7.3],0],['niteroimid',[1.634,-7.3],0,'Rio-Niterói Bridge'],['niteroi',[2.812,-7.3],0],['niteroi',[3.99,-7.3],0],['niteroi',[5.168,-7.3],0],['niteroi',[6.346,-7.3],0],['felucca',[4.4,-1.6],.6],['felucca',[2.6,3.5],-.5]],
  blocks:{step:.18,size:[.115,.155],h:[6,11],tall:.05,tallH:[20,38],tallNear:[[[1.45,-4.5],[1.75,-3.9]],[[1.0,-.4],[.7,.6]]],walls:['#f7f3ea','#ffe0a8','#f4efe4','#ffc9b0','#bfe6dc','#f7f3ea','#ffd1dc','#fff0b8'],roofs:['#c4683f','#d9d2c4','#b5532f','#cfc8bb'],roofH:.7,angle:'road',suburb:['#ff9f80','#ffd36b','#8fd6c2','#9cc9f2','#f7a8c0'],subRoof:'#b5532f',glass:['#8fb8de','#6e9cc8','#a7c7e7','#b9d3ea']}},
 {key:'tokyo',n:'Tokyo',c:'Japan',lon:139.75,lat:35.69,col:'#e6007e',desc:'The Tokyo Skytree, the red Tokyo Tower, the Senso-ji temple, the busy Shibuya crossing and pink cherry trees',d:[-2.4,-2.0],ov:[.95,1.1,2.0],span:400,ground:'grass',
  outline:[[-7.6,-5.0],[-4.0,-6.4],[0,-6.7],[4.0,-6.5],[7.6,-5.3],[9.0,-1.0],[9.2,2.6],[8.6,5.4],[5.0,5.0],[3.0,4.4],[1.6,3.3],[.8,4.2],[.3,6.6],[-.3,9.2],[-2.6,9.2],[-4.8,7.4],[-6.8,4.6],[-7.7,1.0]],
  sea:[[[-1.6,16],[-.9,11],[-.45,8.5],[-.1,6.9],[.1,5.8],[.3,4.7],[.7,3.75],[1.1,3.2],[1.6,3.05],[2.2,3.6],[3.0,4.15],[4.2,4.3],[5.2,4.75],[6.8,5.0],[8.0,5.1],[9.2,5.3],[11,5.6],[15,6.0],[15,16]]],
  rivers:[{pts:[[2.6,-9.5],[3.2,-7.4],[4.5,-5.8],[4.75,-4.4],[4.4,-3.2],[4.15,-2.2],[3.5,-1.2],[3.35,-.1],[3.05,1.0],[2.4,2.0],[1.8,2.75],[1.5,3.2]],w:.2},{pts:[[4.2,-9.5],[6.3,-6.8],[8.0,-4.6],[8.7,-2.4],[8.75,0],[8.5,2.4],[8.45,5.1]],w:.42}],
  islands:[[[2.35,6.75],2.9,1.25,.25],[[4.9,6.0],1.5,.9,.2]],
  roads:[[[-.95,-.95],[.95,-.95],.09],[[.95,-.95],[.95,1.0],.09],[[.95,1.0],[-.95,1.0],.09],[[-.95,1.0],[-.95,-.95],.09],[[.95,1.95],[2.15,.1],.09],[[2.15,.1],[1.8,-3.6],.09],[[.5,1.0],[1.7,2.5],.09],[[-.95,-.2],[-6.4,-.05],.09],[[-.95,1.0],[-4.0,2.35],.1],
    [[3.0,-1.1],[-.95,-.95],.08],[[1.9,-3.1],[7.9,-3.6],.08],[[-3.9,2.1],[-3.7,-.1],.08],[[-3.7,-.1],[-3.9,-4.9],.08],[[-.4,1.0],[-1.5,3.3],.09],[[-1.5,3.3],[-1.3,8.6],.09],[[.6,1.0],[.2,3.4],.08],[[.2,3.4],[-.35,5.0],.08],[[-.35,5.0],[-.7,8.6],.08],
    [[3.2,.7],[8.3,1.0],.09],[[3.6,-1.15],[8.4,-1.4],.09],[[6.5,-5.2],[6.3,4.6],.09],[[4.3,2.9],[8.2,3.0],.08],[[4.3,.9],[4.4,4.1],.08],[[-6.9,-4.6],[-6.9,1.6],.09],[[-6.9,1.6],[-4.6,5.8],.09],[[-4.6,5.8],[-1.3,6.6],.09],[[-5.5,3.5],[-1.4,3.9],.08],
    [[1.8,-3.6],[-.4,-5.0],.08],[[-.4,-5.0],[-6.8,-4.8],.09],[[-.5,-3.1],[-.4,-6.2],.08],[[1.8,-3.6],[3.2,-6.2],.08]],
  parks:[[[1.45,-3.75],.5,1.1,.2,1],[[1.2,-3.35],.28,.24,0,3],[[-5.0,.75],1.5,1.2,0,2],[[-3.05,.25],.75,.5,0,1],[[-2.0,.55],.55,.6,0,1],[[.35,1.45],.35,.4,0,1],[[-.35,3.4],.4,.5,0,1],[[.75,2.95],.4,.4,0,1],[[7.4,-.4],.7,.8,0,1],[[5.3,1.7],.6,.6,0,1],[[2.7,5.95],.9,.35,.25,1],[[1.45,6.55],.55,.45,.25,1],[[4.9,6.0],.8,.45,.2,1]],
  trees:[[[-.95,1.0],[-4.0,2.35],.1],[[-1.12,-1.0],[-1.12,1.0],.1],[[4.15,-4.6],[3.9,-2.1],.1],[[3.2,.9],[8.2,1.0],.1]],treeCols:['#ffb3cf','#4fae44','#ff9cc2','#ffd1e2','#3d8a3a','#ffa8c8'],
  lm:[['skytree',[5.5,-2.55],0,'Skytree'],['tokyotower',[-.75,2.75],.3,'Tokyo Tower'],['sensoji',[3.25,-4.0],0,'Senso-ji Temple'],['edopalace',[0,0],0,'Imperial Palace'],['shibuya',[-4.7,2.95],.25,'Shibuya Crossing'],['shinjuku',[-5.75,-.95],0,'Shinjuku'],
      ['meiji',[-5.05,.95],0,'Meiji Shrine'],['tokyostation',[1.6,.72],-1.4,'Tokyo Station'],['tokyodome',[-.1,-2.3],0,'Tokyo Dome'],['rainbowbridge',[.95,5.55],-.55,'Rainbow Bridge'],['odaiba',[2.5,6.75],-.25,'Odaiba'],['yakata',[1.5,4.3],.7],['yakata',[2.9,5.1],-.2],['ferry',[.6,7.8],.3],
      ['fuji',[-9.9,6.6],0,'Mount Fuji (far away)']],
  blocks:{step:.175,size:[.105,.145],h:[6,12],tall:.06,tallH:[22,42],tallNear:[[[1.3,1.3],[1.9,-.4]],[[-3.0,3.0],[-1.5,2.6]],[[-5.4,-1.7],[-4.6,-.3]],[[-.1,4.4],[-.6,6.4]],[[3.2,3.2],[4.6,3.6]]],walls:['#fbf8f0','#ffe3b8','#dcebf5','#f7f3ea','#ffd0c2','#fff0b8','#cfe8dc','#f1d9e6'],roofs:['#7f93b5','#c9cdd1','#5f7f9c','#d98b6a','#a8b0b8'],roofH:.7,angle:'road',suburb:['#fbf8f0','#ffe3b8','#dcebf5','#ffd0c2'],subRoof:'#5d7288',glass:['#8fb8de','#6e9cc8','#a7c7e7','#b9d3ea','#7fa8c4']}},
 {key:'sydney',n:'Sydney',c:'Australia',lon:151.21,lat:-33.86,col:'#0a8f6a',desc:'The white sails of the Opera House, the Harbour Bridge, Bondi Beach surfers, the green ferries and the animals of Taronga Zoo',d:[1.0,3.5],ov:[1.75,.3,2.05],span:430,ground:'grass',
  outline:[[-7.4,-3.2],[-3.6,-4.7],[0,-5.0],[2.6,-4.8],[4.6,-3.4],[6.8,-2.4],[7.0,1.2],[6.7,4.4],[4.8,6.4],[2.6,8.4],[-1.4,8.6],[-5.2,7.0],[-7.6,3.8],[-8.0,0]],
  sea:[[[-14,-1.2],[-9,-1.0],[-7.4,-.8],[-6.0,-1.15],[-5.2,-.7],[-5.5,.2],[-6.1,1.0],[-5.6,1.3],[-4.9,.6],[-4.4,-.3],[-3.7,-.65],[-3.0,-.75],[-2.45,-.3],[-2.2,.15],[-2.5,.5],[-3.3,.75],[-3.35,1.0],[-3.0,1.15],[-3.1,1.8],[-2.7,2.0],[-2.4,1.75],[-2.35,1.2],[-2.2,.75],[-1.95,.75],[-1.85,1.2],[-1.85,1.8],[-1.5,1.8],[-1.48,1.0],[-1.45,.2],[-1.3,-.15],[-.95,-.3],[-.7,-.2],[-.6,.1],[-.52,.5],[-.18,.5],[-.12,.05],[0,-.32],[.4,-.32],[.52,.1],[.58,.6],[.9,.65],[1.0,.25],[1.12,.05],[1.24,.4],[1.2,1.2],[1.38,1.2],[1.45,.65],[1.6,.5],[1.75,.7],[1.65,1.35],[1.75,1.85],[2.0,1.85],[2.25,1.05],[2.45,1.1],[2.6,1.8],[2.95,1.75],[3.15,.95],[3.35,1.0],[3.55,1.75],[4.3,1.75],[4.6,1.1],[4.65,.4],[5.0,-.2],[5.4,-.7],[5.8,-1.2],[5.85,-2.0],[6.1,-2.6],[6.4,-2.2],[6.6,-1.2],[6.75,0],[6.7,1.2],[6.55,2.3],[6.65,3.2],[6.5,3.85],[6.2,3.65],[5.85,3.65],[5.5,3.95],[5.4,4.35],[5.75,4.65],[5.7,5.0],[5.35,5.1],[5.1,5.5],[5.2,6.0],[4.6,6.7],[4.1,7.1],[4.5,7.7],[4.2,9.2],[4.4,11],[3.8,16],
    [22,16],[22,-16],[8.2,-16],[7.3,-9.6],[6.9,-8.4],[6.8,-7.2],[7.0,-6.4],[7.6,-6.2],[8.1,-5.2],[8.2,-4.1],[7.8,-3.7],[7.2,-3.9],[6.9,-4.8],[6.6,-5.7],[6.1,-6.1],[5.7,-5.6],[5.3,-4.9],[4.6,-5.2],[3.8,-5.5],[3.1,-6.3],[2.6,-7.4],[1.6,-8.2],[1.3,-8.0],[2.2,-7.1],[2.6,-6.2],[2.8,-5.3],[3.3,-4.6],[3.6,-4.1],[4.4,-4.0],[4.7,-3.6],[4.4,-3.0],[3.9,-2.6],[3.5,-1.9],[3.15,-1.1],[2.9,-.85],[2.65,-1.2],[2.1,-1.35],[1.85,-1.9],[1.65,-1.9],[1.6,-1.25],[1.4,-1.1],[1.2,-1.5],[.95,-1.75],[.8,-1.3],[.55,-1.25],[.3,-1.3],[0,-1.12],[-.35,-1.3],[-.75,-1.32],[-.95,-1.5],[-1.15,-1.45],[-1.3,-1.25],[-1.6,-1.7],[-1.8,-1.35],[-2.1,-1.3],[-2.4,-1.9],[-3.1,-1.6],[-3.5,-2.2],[-4.4,-2.0],[-6.0,-1.9],[-7.4,-1.6],[-9,-1.8],[-14,-2.0]]],
  beaches:[[[6.2,3.65],[5.85,3.65],[5.5,3.95],[5.4,4.35]],[[7.3,-9.6],[6.9,-8.4],[6.8,-7.2],[7.0,-6.4]],[[5.1,5.45],[5.35,5.1]],[[3.3,-4.6],[3.6,-4.1],[4.3,-4.0]]],
  routes:[{pts:[[-.35,.1],[-.3,-.6],[.6,-.85],[2.2,-.3],[3.6,-.6],[4.7,-1.7],[5.5,-3.3],[6.2,-4.6],[6.2,-5.7]],n:3},{pts:[[-.3,.1],[-.3,-.7],[1.3,-.8],[2.35,-.9]],n:2},{pts:[[-.35,.1],[-.4,-.7],[-1.6,-.8],[-3.2,-1.2],[-5.5,-1.5],[-9,-1.4]],n:2}],
  hills:[[[4.2,-3.1],.75,.6,9,'#6cbf58'],[[7.5,-4.8],.7,.95,14,'#6cbf58'],[[-13.5,-2],3.2,4.5,60,'#7fa9bf'],[[-14.5,8],3.4,4.6,70,'#8ab2c6'],[[-13.8,-9],3.4,3.6,52,'#86afc2']],
  roads:[[[-.85,.3],[-.95,2.9],.08],[[-.4,.85],[-.45,2.6],.08],[[-1.15,.4],[-1.2,2.5],.07],[[-.45,2.6],[2.8,4.6],.1],[[2.8,4.6],[5.25,4.6],.09],[[-.45,2.35],[1.4,2.2],.09],[[1.4,2.2],[4.7,2.15],.09],[[4.7,2.15],[5.9,.6],.08],[[5.9,.6],[6.15,-1.7],.07],[[2.8,4.6],[5.0,2.9],.08],[[5.0,2.9],[6.1,1.4],.08],[[5.0,2.9],[6.05,3.35],.07],
    [[-.95,2.9],[.6,5.4],.1],[[.6,5.4],[1.4,8.6],.1],[[-.95,2.9],[-7.4,3.9],.1],[[-2.0,3.1],[-4.2,6.4],.09],[[-.95,2.9],[-.9,7.8],.09],[[-3.9,1.45],[-7.4,2.5],.09],[[-3.9,1.45],[-3.6,3.3],.08],[[-4.0,.2],[-4.4,1.5],.08],[[2.8,4.6],[3.4,6.9],.08],[[.6,5.4],[4.4,6.2],.08],
    [[-.6,-1.65],[-.9,-3.0],.11],[[-.9,-3.0],[-4.6,-4.4],.1],[[-.9,-3.0],[1.6,-5.6],.1],[[-.3,-2.7],[3.3,-3.0],.09],[[3.9,-5.9],[5.0,-7.8],.09],[[5.0,-7.8],[6.2,-7.2],.08],[[5.0,-7.8],[6.2,-10.4],.09],[[-2.6,-2.6],[-2.4,-3.6],.08]],
  parks:[[[.62,1.12],.7,.62,0,1],[[-.2,2.62],.32,.5,0,1],[[2.5,5.55],1.3,1.0,.2,1],[[2.5,5.6],.4,.3,.2,3],[[4.2,-3.1],.8,.6,0,2],[[7.5,-4.8],.8,1.2,.1,2],[[2.85,-1.5],.3,.4,0,2],[[6.25,-.4],.35,.7,0,1],[[-2.9,4.0],.8,.6,0,1],[[-1.75,-1.75],.25,.3,0,2],[[5.4,-7.0],.5,.4,0,1],[[-6.4,.0],.7,.5,0,1],[[-1.32,.12],.2,.3,0,1]],
  trees:[[[-.45,2.6],[2.8,4.6],.1],[[-.6,-1.65],[-.9,-3.0],.1],[[-.95,2.9],[-3.9,3.35],.1],[[.6,5.4],[4.4,6.2],.1]],treeCols:['#3f9a3a','#5bbf4e','#a77be0','#4fae44','#8f6bd6','#3d8a3a'],
  lm:[['operahouse',[.2,.14],0,'Opera House'],['harbourbridge',[-.76,-.79],1.45,'Harbour Bridge'],['sydneytower',[-.68,1.75],0,'Sydney Tower'],['stmarys',[.12,1.98],0],['lunapark',[-1.0,-1.86],.1,'Luna Park'],['darlingharbour',[-1.72,2.2],0,'Darling Harbour'],['anzacbridge',[-2.75,1.5],.1],
      ['fortdenison',[1.3,-.45],.2],['taronga',[2.42,-1.85],0,'Taronga Zoo'],['bondi',[5.72,3.72],.62,'Bondi Beach'],['hornby',[6.12,-2.3],0],['manlybeach',[6.75,-7.7],-.12,'Manly Beach'],['cruise',[3.0,.2],.35],['yachts',[4.0,-.5],.4],['yachts',[8.2,-1.4],-.3],['ship',[9.2,3.0],1.2],
      ['threesisters',[-10.2,4.8],1.2,'Blue Mountains (far away)']],
  blocks:{step:.175,size:[.105,.145],h:[4.5,8],tall:.06,tallH:[22,44],tallNear:[[[-1.0,.45],[-1.05,2.7]],[[-.4,.8],[-.4,1.6]],[[-.75,-2.3],[-.95,-3.0]]],walls:['#fbf8f0','#ffe3b8','#f4c9b0','#dcebf5','#f7f3ea','#ffd0c2','#cfe8dc','#fff0b8'],roofs:['#c9603c','#b5532f','#d17a4a','#8b98a5'],roofH:.7,angle:'road',suburb:['#fbf8f0','#ffe3b8','#f4c9b0','#dcebf5'],subRoof:'#c9603c',glass:['#8fb8de','#6e9cc8','#a7c7e7','#b9d3ea','#7fc0c9']}},
];
const RC_BY={};RC_CITIES.forEach((c,i)=>{c.i=i;RC_BY[c.key]=c});
const RC_OLD=['valley','river','lake','island','desert','snow'];          // old lands: an old city in level k now shows real city k
const rcLevelOf=shape=>RC_BY[shape]?RC_BY[shape].i:Math.max(0,RC_OLD.indexOf(shape));
const rcCityOf=shape=>RC_BY[shape]||RC_CITIES[RC_OLD.indexOf(shape)]||null;

// ---------- build one city around the player's plots ----------
function rcBuild(city,par){const C=city,K=RC_K;const T=p=>[(p[0]-C.d[0])*K,(p[1]-C.d[1])*K];const B=C.blocks;
  let rs=11;const rnd=()=>(rs=(rs*16807)%2147483647)/2147483647;
  const ground=C.ground==='sand'?'#ecd49a':'#d9e9b8';
  // sea, beaches
  const seas=(C.sea||[]).map(s=>s.map(T));seas.forEach(s=>rcShape(par,s,.06,RC_WATER));
  (C.beaches||(C.beach?[C.beach]:[])).forEach(b=>rcCut(rcSmooth(b.map(T),4)).forEach(l=>rcRibbon(par,l,14,.08,'#f1d999')));
  const inSea=p=>seas.some(s=>rcIn(p,s));
  // city ground inside the outline (or around it)
  const outline=C.outline?rcSmooth(C.outline.map(T),5,true):null;
  if(outline){rcShape(par,outline,.03,C.ground==='sand'?'#efe1c0':'#ece3cf',RC_HOLES);if(C.ring)rcCut(outline.concat([outline[0]])).forEach(l=>rcRibbon(par,l,6,.09,'#7d8692'))}
  // rivers
  const rivers=(C.rivers||[]).map(r=>({pts:rcSmooth(r.pts.map(T),8),w:r.w*K}));
  rivers.forEach(r=>{rcCut(r.pts,-8).forEach(l=>{rcRibbon(par,l,r.w+7,.07,'#cbb994');rcRibbon(par,l,r.w,.1,RC_WATER)})});
  (C.islands||[]).forEach(([c,len,wid,ang])=>{const cc=T(c),pts=[];for(let k=0;k<24;k++){const a=k/24*Math.PI*2,lx=Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.6)*len*K/2,lz=Math.sign(Math.sin(a))*Math.pow(Math.abs(Math.sin(a)),.6)*wid*K/2;pts.push([cc[0]+lx*Math.cos(ang)-lz*Math.sin(ang),cc[1]+lx*Math.sin(ang)+lz*Math.cos(ang)])}rcShape(par,pts,.14,'#e8dcc0')});
  (C.islandsLand||[]).forEach(([c,r])=>{const o=rcMk(RCG.cyl,'#f1d999',...[T(c)[0],0,T(c)[1]],r*K*2,.3,r*K*2);par.add(o)});
  // the Palm (Dubai)
  if(C.palm){const p=C.palm,b=T(p.at),dx=p.dir[0],dz=p.dir[1],L=p.len*K,sand='#f1d999';const along=t=>[b[0]+dx*t,b[1]+dz*t];
    rcRibbon(par,[along(-10),along(L*.9)],10,.12,sand);
    for(let k=0;k<8;k++){const t=L*(.3+k*.08),c=along(t);for(const s of[-1,1]){const ex=[c[0]-dz*s*L*.35,c[1]+dx*s*L*.35],tip=[ex[0]+dx*L*.18,ex[1]+dz*L*.18];rcRibbon(par,[c,ex,tip],5,.12,sand)}}
    const cc=along(L*.62),pts=[];for(let k=0;k<=30;k++){const a=Math.atan2(dz,dx)-Math.PI*.75+k/30*Math.PI*1.5;pts.push([cc[0]+Math.cos(a)*L*.62,cc[1]+Math.sin(a)*L*.62])}rcRibbon(par,pts,6,.12,sand)}
  // hills and mountains
  (C.hills||[]).forEach(([c,rx,rz,h,col])=>{const p=T(c);const o=rcMk(RCG.ball,col,p[0],-h*.15,p[1],rx*K*2,h*2,rz*K*2);par.add(o);if(C.snow&&h>45){const s=rcMk(RCG.ball,'#ffffff',p[0],h*.62,p[1],rx*K*.5,h*.6,rz*K*.5);par.add(s)}});
  // roads (and the star at the Arc)
  const ROADS=(C.roads||[]).map(([a,b,w])=>({a:T(a),b:T(b),w:w*K}));
  if(C.star){const c=C.star.at;for(let k=1;k<C.star.n;k++){const a=k/C.star.n*Math.PI*2+.12,len=C.star.len*[1,.8,1,.7,1,.85][k%6];ROADS.push({a:T([c[0]+Math.cos(a)*.3,c[1]+Math.sin(a)*.3]),b:T([c[0]+Math.cos(a)*len,c[1]+Math.sin(a)*len*.95]),w:.075*K})}
    const p=T(c);if(!rcClear(p,20))par.add(rcMk(RCG.cyl,'#8f97a3',p[0],.1,p[1],.42*K,.1,.42*K))}
  ROADS.forEach(r=>rcCut([r.a,r.b]).forEach(l=>{rcRibbon(par,l,r.w,.16,'#8f97a3');rcRibbon(par,l,.35,.18,'#f4efe0')}));
  if(C.corniche){const l=rcSmooth(C.corniche.map(T),4);rcCut(l).forEach(q=>rcRibbon(par,q,6,.17,'#c9c1b0'))}
  // parks: kind 0 lawn, 1 garden with trees, 2 forest, 3 water
  const TREES=[];const parks=[];
  (C.parks||[]).forEach(([c,w,d,ang,kind])=>{const p=T(c),W=w*K,D=d*K;if(rcClear(p,10))return;parks.push({p,r:Math.max(W,D)/2+3});
    if(kind===3){const o=rcMk(RCG.cyl,RC_WATER,p[0],.05,p[1],W,.15,D);par.add(o);return}
    const o=rcMk(RCG.box,kind===2?'#5aa842':'#6cc24a',p[0],.02,p[1],W,.14,D);o.rotation.y=-ang;par.add(o);
    const n=kind===2?Math.round(W*D/50):kind===1?Math.round(W*D/90):0;for(let k=0;k<n;k++){const u=(rnd()-.5)*W*.9,v=(rnd()-.5)*D*.9;TREES.push([p[0]+u*Math.cos(ang)-v*Math.sin(ang),p[1]+u*Math.sin(ang)+v*Math.cos(ang),.9+rnd()*.6])}});
  (C.trees||[]).forEach(([a,b])=>{const A=T(a),Bb=T(b),n=Math.round(Math.hypot(Bb[0]-A[0],Bb[1]-A[1])/7),dx=Bb[0]-A[0],dz=Bb[1]-A[1],l=Math.hypot(dx,dz);for(let k=1;k<n;k++){const t=k/n,x=A[0]+dx*t,z=A[1]+dz*t;for(const s of[-1,1]){const q=[x-dz/l*s*5,z+dx/l*s*5];if(!rcClear(q))TREES.push([q[0],q[1],.8])}}});
  // landmarks
  const LMZ=[];
  (C.lm||[]).forEach(([fn,pos,rot,name])=>{const p=T(pos);if(rcClear(p,6)||!RC_LM[fn])return;const g=new THREE.Group();g.position.set(p[0],0,p[1]);g.rotation.y=rot||0;g.scale.setScalar(RC_LS);RC_LM[fn](g,{});
    g.traverse(o=>{if(o.isMesh){o.castShadow=false}});par.add(g);
    const bb=new THREE.Box3().setFromObject(g);LMZ.push([p,Math.max(bb.max.x-bb.min.x,bb.max.z-bb.min.z)/2+5]);
    if(name){const l=rcLabel(name,fn==='towers'?'#ffffff':'#ffd23f');l.position.set(p[0],bb.max.y+6,p[1]);par.add(l)}});
  // ordinary buildings
  const list=[];const step=B.step*K;const near=(p,pts,d)=>{for(let i=0;i<pts.length-1;i++)if(rcSeg(p,pts[i],pts[i+1])<d)return true;return false};
  const tallNear=(B.tallNear||[]).map(l=>l.map(T));const span=C.span||(outline?330:300);
  const grid=C.grid?{c:T(C.grid.c),ang:C.grid.ang,r:C.grid.r*K,step:C.grid.step*K}:null;
  const tryAt=(p,ang,sub)=>{if(rcClear(p,4)||inSea(p))return;if(outline&&!sub&&!rcIn(p,outline))return;
    for(const r of rivers)if(rcLine(p,r.pts)[0]<r.w/2+7)return;
    for(const r of ROADS)if(rcSeg(p,r.a,r.b)<r.w/2+3)return;
    for(const[c,r]of LMZ)if(Math.hypot(p[0]-c[0],p[1]-c[1])<r)return;for(const q of parks)if(Math.hypot(p[0]-q.p[0],p[1]-q.p[1])<q.r)return;
    if(C.palm&&inPalm(p))return;
    if(C.corniche&&rcLine(p,rcSmooth(C.corniche.map(T),2))[0]<7)return;
    for(const[c,rx,rz,h]of(C.hills||[])){const q=T(c);const e=((p[0]-q[0])/(rx*K))**2+((p[1]-q[1])/(rz*K))**2;if(e<.75&&h>40)return}
    const s=(B.size[0]+rnd()*(B.size[1]-B.size[0]))*K;let h=B.h[0]+rnd()*(B.h[1]-B.h[0]),tall=false;
    if(!sub&&B.tall&&(tallNear.length?tallNear.some(l=>near(p,l,26)):true)&&rnd()<(tallNear.length?.4:B.tall)){h=B.tallH[0]+rnd()*(B.tallH[1]-B.tallH[0]);tall=true}
    let y0=0;for(const[c,rx,rz,hh]of(C.hills||[])){const q=T(c);const e=1-((p[0]-q[0])/(rx*K))**2-((p[1]-q[1])/(rz*K))**2;if(e>0)y0=Math.max(y0,Math.sqrt(e)*hh*.85-hh*.15)}
    list.push([p[0],p[1],ang,sub?s*.8:s,sub?h*.55:h,y0,sub?1:0,tall])};
  function inPalm(p){const pa=C.palm,b=T(pa.at),L=pa.len*K;const dx=pa.dir[0],dz=pa.dir[1];const t=(p[0]-b[0])*dx+(p[1]-b[1])*dz,u=-(p[0]-b[0])*dz+(p[1]-b[1])*dx;return t>-20&&t<L*1.4&&Math.abs(u)<L*.75}
  for(let gx=-span;gx<=span;gx+=step)for(let gz=-span;gz<=span;gz+=step){let p=[gx+(rnd()-.5)*3,gz+(rnd()-.5)*3],ang=0;
    if(grid&&Math.hypot(p[0]-grid.c[0],p[1]-grid.c[1])<grid.r)continue;
    const inside=outline?rcIn(p,outline):Math.hypot(p[0],p[1])<240;
    if(B.angle==='road'){let best=1e9;for(const r of ROADS){const d=rcSeg(p,r.a,r.b);if(d<best){best=d;ang=-Math.atan2(r.b[1]-r.a[1],r.b[0]-r.a[0])}}for(const r of rivers){const[d,k]=rcLine(p,r.pts);if(d<30){ang=-Math.atan2(r.pts[k+1][1]-r.pts[k][1],r.pts[k+1][0]-r.pts[k][0])}}}else ang=B.angle;
    if(inside)tryAt(p,ang,false);else if(rnd()<.35&&Math.hypot(p[0],p[1])<Math.max(330,span))tryAt(p,rnd()*3,true)}
  if(grid){for(let u=-grid.r;u<=grid.r;u+=grid.step)for(let v=-grid.r;v<=grid.r;v+=grid.step){if(u*u+v*v>grid.r*grid.r)continue;const ca=Math.cos(-grid.ang),sa=Math.sin(-grid.ang);const p=[grid.c[0]+u*ca-v*sa,grid.c[1]+u*sa+v*ca];tryAt(p,grid.ang,false)}}
  if(list.length){const geo=B.shape==='oct'?RCG.oct:RCG.box,n=list.length;
    const body=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({roughness:.85,flatShading:B.shape==='oct'}),n),roof=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({roughness:.6,metalness:.1}),n);
    const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),col=new THREE.Color(),v=new THREE.Vector3(),sc=new THREE.Vector3();
    list.forEach(([x,z,a,s,h,y0,sub,tall],i)=>{q.setFromEuler(e.set(0,a,0));m.compose(v.set(x,y0,z),q,sc.set(s,h,s));body.setMatrixAt(i,m);
      body.setColorAt(i,col.set(tall?(B.glass||['#8fb8de','#a7c7e7','#6e9cc8'])[i%(B.glass||[0,0,0]).length]:sub?B.suburb[i%B.suburb.length]:B.walls[i%B.walls.length]));
      m.compose(v.set(x,y0+h,z),q,sc.set(s*.9,tall?1:B.roofH*(sub?.8:1),s*.9));roof.setMatrixAt(i,m);roof.setColorAt(i,col.set(sub?B.subRoof:B.roofs[i%B.roofs.length]))});
    body.receiveShadow=roof.receiveShadow=true;par.add(body,roof)}
  // trees (treeCols: a city's own colours, such as Tokyo's cherry blossom)
  if(TREES.length){const TC=C.treeCols||['#3f9a3a','#4fae44','#5bbf4e','#3d8a3a'];const n=TREES.length,trunk=new THREE.InstancedMesh(RCG.cyl,rcMat('#7a5230'),n),top=new THREE.InstancedMesh(RCG.ball,new THREE.MeshStandardMaterial({roughness:.9}),n);const m=new THREE.Matrix4(),q=new THREE.Quaternion(),col=new THREE.Color(),v=new THREE.Vector3(),sc=new THREE.Vector3();
    TREES.forEach(([x,z,s],i)=>{m.compose(v.set(x,0,z),q,sc.set(.5*s,2.4*s,.5*s));trunk.setMatrixAt(i,m);m.compose(v.set(x,3.6*s,z),q,sc.set(4*s,3.6*s,4*s));top.setMatrixAt(i,m);top.setColorAt(i,col.set(TC[i%TC.length]))});par.add(trunk,top)}
  // boats on rivers and sea
  const boats=[];rivers.forEach((r,ri)=>{for(let k=0;k<3;k++){const b=new THREE.Group();rcBox(b,'#ffffff',0,0,0,8,1.3,2.6);rcBox(b,'#ff6b35',0,1.2,0,8.1,.25,2.7);rcBox(b,rcMat('#8fd3ff',{t:.8}),0,1.4,0,5.4,1.3,2);par.add(b);boats.push({b,pts:r.pts,t:(k+ri)/3.3,v:(k%2?1:-1)*.00006})}});
  (C.routes||[]).forEach((r,ri)=>{const pts=rcSmooth(r.pts.map(T),8);for(let k=0;k<r.n;k++){const b=new THREE.Group();b.scale.setScalar(1.15);rcFerry(b);par.add(b);boats.push({b,pts,t:(k+ri*.3+.2)/r.n%1,v:(k%2?1:-1)*.00006})}});
  par.userData.rcBoats=boats}
function rcTick(par,dt){const bs=par.userData.rcBoats;if(!bs)return;bs.forEach(o=>{o.t=(o.t+o.v*dt*16+1)%1;const n=o.pts.length-1,f=o.t*n,i=Math.min(n-1,Math.floor(f)),u=f-i,a=o.pts[i],b=o.pts[i+1];const x=a[0]+(b[0]-a[0])*u,z=a[1]+(b[1]-a[1])*u;o.b.position.set(x,.15,z);o.b.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);o.b.visible=!rcClear([x,z],-6)})}

function rcOverview(key){const c=rcCityOf(key),k=c?.ov?.[2]||1;const o=c&&c.ov?[(c.ov[0]-c.d[0])*RC_K,(c.ov[1]-c.d[1])*RC_K]:[-20,-40];return[[o[0],0,o[1]],[o[0]+30,470*k,o[1]+420*k]]}
