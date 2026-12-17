import json,sys
F='/home/user/villa-valley/index.html'
s=open(F).read()
def rep(a,b,cnt=1):
    global s
    n=s.count(a);assert n==cnt,(n,a[:100]);s=s.replace(a,b)
R=lambda f:open('/root/rc/'+f).read()
land=open('/root/prev/land.json').read()
code=R('realcity.js')+'\n'+R('plan.js')+'\n'+R('world.js')+'\nconst RC_LAND='+land+';\n'
# label placement on the map
code=code.replace("{key:'barcelona',n:'Barcelona',","{key:'barcelona',lbl:'below',n:'Barcelona',").replace("{key:'dubai',n:'Dubai',","{key:'dubai',lbl:'below',n:'Dubai',")
# insert after inMaskedArea
i=s.index('function inMaskedArea(');j=s.index('\n',i)+1
s=s[:j]+code+s[j:]
# terrain
rep("function buildTerrain(key){SHAPE=SHAPES[key]||SHAPES.valley;terrain.clear();const sh=SHAPE;",
"function buildTerrain(key){terrain.userData.rcBoats=null;const rc=rcCityOf(key);if(rc){SHAPE={name:rc.n,desc:rc.desc,mask:[],feature:'none',ground:rc.ground,trees:'leafy',hills:null,map:rc.col};terrain.clear();\n    const g0=mk(new THREE.PlaneGeometry(900,900),new THREE.MeshStandardMaterial({map:groundTex(rc.ground==='sand'?'sand':'grass'),roughness:1}),0,0,0,1,1,1,false);g0.rotation.x=-Math.PI/2;terrain.add(g0);rcBuild(rc,terrain);return}\n  SHAPE=SHAPES[key]||SHAPES.valley;terrain.clear();const sh=SHAPE;")
# levels
rep("const LEVELS=[{shape:'valley',kind:'Town'},{shape:'river',kind:'River town'},{shape:'lake',kind:'Lake town'},{shape:'island',kind:'Island'},{shape:'desert',kind:'Oasis'},{shape:'snow',kind:'Mountain city'}];",
"const LEVELS=RC_CITIES.map(c=>({shape:c.key,kind:c.n}));")
rep("const levelIndexOf=shape=>Math.max(0,LEVELS.findIndex(l=>l.shape===shape));","const levelIndexOf=shape=>rcLevelOf(shape);\nconst shapeName=shape=>rcCityOf(shape)?.n||SHAPES[shape]?.name||'';")
a=s.index("function drawLevels(cv,opts={}){");b=s.index("function mapTapHandler(")
s=s[:a]+"function drawLevels(cv,opts={}){cv.style.height=(opts.small?230:360)+'px';cv.style.touchAction='none';cv.style.cursor='grab';\n  rcWorld(cv,{open:opts.preview?1:openLevels(),mine:i=>!opts.preview&&citiesOn(i).some(([,c])=>isMine(c)),pick:cv._pickFn})}\n"+s[b:]
rep("function mapTapHandler(cv,fn){cv.onclick=e=>{const b=cv.getBoundingClientRect(),mx=e.clientX-b.left,my=e.clientY-b.top;const h=(cv._hits||[]).find(h=>Math.hypot(mx-h.cx,my-h.cy)<h.r);if(h)fn(h.L)}}","function mapTapHandler(cv,fn){cv._pickFn=fn;cv._pick=fn}")
rep("function levelSheet(L){const lv=LEVELS[L],sh=SHAPES[lv.shape],open=L<openLevels(),cs=citiesOn(L);\n  modal(`<h2>Level ${L+1}: ${esc(sh.name)}</h2><p>${esc(sh.desc)}.</p>",
"function levelSheet(L){const lv=LEVELS[L],rc=RC_CITIES[L],sh={name:rc.n+', '+rc.c,desc:rc.desc},open=L<openLevels(),cs=citiesOn(L);\n  modal(`<h2>Level ${L+1}: ${esc(sh.name)}</h2><canvas id=\"lvPlan\" style=\"width:100%;height:150px;border-radius:14px;border:3px solid var(--ink);display:block\"></canvas><p>${esc(sh.desc)}.</p>")
rep("    $('lc').onclick=closeModal;if($('mkL'))","    {const c=$('lvPlan'),w=c.clientWidth||300,h=150;c.width=w*2;c.height=h*2;const x=c.getContext('2d');x.scale(2,2);rcPlan(L,x,w,h)}\n    $('lc').onclick=closeModal;if($('mkL'))")
rep("<small>Level ${levelIndexOf(c.shape)+1}, ${esc(SHAPES[c.shape].name)} ·","<small>Level ${levelIndexOf(c.shape)+1}, ${esc(shapeName(c.shape))} ·")
rep("<p style=\"text-align:center\"><small>Grow a city into a Town to open the next level.</small></p>","<p style=\"text-align:center\"><small>Every level is a real city. Grow a city into a Town to open the next one. Drag and pinch the map, tap a city.</small></p>")
rep("function newCity(shape='valley'){const body=$('startBody');const sh=SHAPES[shape],L=levelIndexOf(shape);","function newCity(shape='paris'){const body=$('startBody');const rc=rcCityOf(shape)||RC_CITIES[0],sh={name:rc.n,desc:rc.desc},L=levelIndexOf(shape);")
rep("  drawCityForm(body.querySelector('.form canvas').getContext('2d'),60,40,30,shape,0,3,false);","  {const c=body.querySelector('.form canvas');c.width=240;c.height=168;c.style.width='120px';c.style.height='84px';const x=c.getContext('2d');x.scale(2,2);rcPlan(L,x,120,84)}")
rep("buildTerrain('valley');\n(async()=>{","buildTerrain('paris');\n(async()=>{")
rep("controls.maxDistance=190;","controls.maxDistance=300;")
rep("  renderer.render(scene,camera);requestAnimationFrame(loop)}","  if(terrain.userData.rcBoats)rcTick(terrain,dt);renderer.render(scene,camera);requestAnimationFrame(loop)}")
rep("controls.maxDistance=300;","controls.maxDistance=800;")
rep("scene.fog.density=.0014+night*.0016;","scene.fog.density=(.0014+night*.0016)*(camera.position.distanceTo(controls.target)>300?.4:1);")
rep("const camera=new THREE.PerspectiveCamera(42,1,.1,600);","const camera=new THREE.PerspectiveCamera(42,1,.1,1600);")
rep("  if(terrain.userData.rcBoats)rcTick(terrain,dt);","  if(terrain.userData.rcBoats)rcTick(terrain,dt);{const nr=camera.position.distanceTo(controls.target)>260?1.5:.1;if(camera.near!==nr){camera.near=nr;camera.updateProjectionMatrix()}}")
rep('<button class="btn" id="socS" aria-label="Share a photo of my city">📷<small>Share</small></button>`;','<button class="btn" id="socS" aria-label="Share a photo of my city">📷<small>Share</small></button><button class="btn" id="socC" aria-label="See the whole city">🗺️<small>City</small></button>`;')
rep("$('socP').onclick=()=>peopleMenu();$('socS').onclick=()=>shareMenu();","$('socP').onclick=()=>peopleMenu();$('socS').onclick=()=>shareMenu();\n$('socC').onclick=()=>{if(view!=='city')return hint('Go back to the City first');const far=camera.position.distanceTo(controls.target)>420;if(far)flyTo([0,0,4],[0,82,92]);else{const[t,p]=rcOverview(CDATA?.shape||'paris');flyTo(t,p);hint('This is '+SHAPE.name+'! Tap City again to go back to your plots',4000)}};")
open(F,'w').write(s)
print('ok',len(s))
