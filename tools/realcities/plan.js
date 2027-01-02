function rcPlan(i,x,W,H){const k=RC_CITIES[i]?.key;x.save();x.clearRect(0,0,W,H);const s=Math.min(W,H);
  const P=(a,b)=>[a*W,b*H];
  const poly=(pts,fill,stroke,lw=2)=>{x.beginPath();pts.forEach(([a,b],k)=>{const[q,w]=P(a,b);k?x.lineTo(q,w):x.moveTo(q,w)});x.closePath();if(fill){x.fillStyle=fill;x.fill()}if(stroke){x.strokeStyle=stroke;x.lineWidth=lw;x.stroke()}};
  const line=(pts,col,lw)=>{x.beginPath();pts.forEach(([a,b],k)=>{const[q,w]=P(a,b);k?x.lineTo(q,w):x.moveTo(q,w)});x.strokeStyle=col;x.lineWidth=lw;x.lineCap='round';x.lineJoin='round';x.stroke()};
  const curve=(pts,col,lw)=>{x.beginPath();const p=pts.map(([a,b])=>P(a,b));x.moveTo(...p[0]);for(let k=1;k<p.length-1;k++){const m=[(p[k][0]+p[k+1][0])/2,(p[k][1]+p[k+1][1])/2];x.quadraticCurveTo(...p[k],...m)}x.lineTo(...p[p.length-1]);x.strokeStyle=col;x.lineWidth=lw;x.lineCap='round';x.stroke()};
  const dot=(a,b,r,col)=>{const[q,w]=P(a,b);x.fillStyle=col;x.beginPath();x.arc(q,w,r*s,0,7);x.fill()};
  const blocks=(cx,cy,n,step,ang,col,cut,clip)=>{x.save();if(clip)clip();x.translate(cx*W,cy*H);x.rotate(ang);const b=step*s*.72,c=cut?b*.22:0;x.fillStyle=col;
    for(let u=-n;u<=n;u++)for(let v=-n;v<=n;v++){const X=u*step*s,Y=v*step*s;x.beginPath();x.moveTo(X-b/2+c,Y-b/2);x.lineTo(X+b/2-c,Y-b/2);x.lineTo(X+b/2,Y-b/2+c);x.lineTo(X+b/2,Y+b/2-c);x.lineTo(X+b/2-c,Y+b/2);x.lineTo(X-b/2+c,Y+b/2);x.lineTo(X-b/2,Y+b/2-c);x.lineTo(X-b/2,Y-b/2+c);x.closePath();x.fill()}x.restore()};
  const SEA='#4cb8f0',LAND='#9edb78',CITY='#f3ead6',ROOF='#c9d3e0';
  if(k==='paris'){ // Paris: oval city inside the ring road, the Seine curving through
    x.fillStyle=LAND;x.fillRect(0,0,W,H);
    const ring=[[.46,.07],[.62,.1],[.72,.2],[.8,.34],[.9,.48],[.9,.6],[.85,.7],[.79,.83],[.69,.9],[.52,.93],[.38,.92],[.27,.87],[.18,.8],[.1,.72],[.06,.6],[.06,.47],[.12,.36],[.23,.28],[.33,.17]];
    poly(ring,CITY,'#8f97a3',s*.035);
    x.save();poly(ring);x.clip();blocks(.5,.5,14,.06,.25,ROOF,0);x.restore();
    dot(.04,.56,.07,'#4f9d3a');dot(.95,.66,.06,'#4f9d3a');
    curve([[.85,.95],[.77,.8],[.66,.62],[.56,.52],[.47,.45],[.33,.4],[.22,.43],[.17,.5],[.1,.6],[0,.7]],SEA,s*.05);
    dot(.5,.47,.018,CITY);
    // Eiffel, Arc, Sacré-Cœur
    rcI_tower(x,.2*W,.47*H,s*.22);rcI_arc_(x,.22*W,.3*H,s*.06);rcI_dome(x,.45*W,.13*H,s*.05,'#fff');
  }else if(k==='barcelona'){ // Barcelona: sea to the south-east, the grid with cut corners
    x.fillStyle=LAND;x.fillRect(0,0,W,H);
    poly([[0,0],[1,0],[1,.32],[0,.32]],'#5ea84a');
    const coast=[[0,.95],[.18,.86],[.35,.83],[.55,.7],[.75,.55],[1,.36]];
    poly([[0,.3],[1,.3],...coast.slice().reverse()],CITY);
    blocks(.52,.55,12,.07,-.62,ROOF,1,()=>{poly([[0,.3],[1,.3],...coast.slice().reverse()]);x.clip()});
    line([[.08,.42],[.95,.72]],'#fff',s*.03);
    poly([...coast,[1,1],[0,1]],SEA,'#f6e3a8',s*.04);
    dot(.13,.72,.11,'#5ea84a');
    rcI_spires(x,.6*W,.46*H,s*.18);
  }else if(k==='beirut'){ // Beirut: a cape into the sea, mountains behind
    x.fillStyle=SEA;x.fillRect(0,0,W,H);
    const land=[[1,.18],[.8,.2],[.62,.17],[.42,.2],[.24,.24],[.12,.34],[.08,.48],[.11,.62],[.16,.78],[.22,1],[1,1]];
    poly(land,CITY,'#f6e3a8',s*.04);
    x.save();poly(land);x.clip();blocks(.55,.55,12,.065,.15,ROOF,0);x.restore();
    poly([[.72,1],[.8,.55],[.88,.42],[1,.38],[1,1]],'#5ea84a');
    rcI_tri(x,.86*W,.48*H,s*.18,'#3f8a3a');rcI_tri(x,.95*W,.44*H,s*.22,'#3f8a3a');
    curve([[.95,.2],[.7,.19],[.45,.22],[.25,.26],[.13,.36],[.1,.5],[.13,.64],[.18,.8]],'#fff',s*.02);
    rcI_rock(x,.04*W,.63*H,s*.06);rcI_rock(x,.08*W,.71*H,s*.045);
    poly([[.7,.06],[.98,.06],[.98,.17],[.7,.17]],'#c9d3e0');rcI_crane(x,.76*W,.15*H,s*.12);rcI_crane(x,.88*W,.15*H,s*.12);
    rcI_dome(x,.55*W,.4*H,s*.06,'#2f6fd6');
  }else if(k==='dubai'){ // Dubai: desert coast, the Palm in the sea, tall towers
    x.fillStyle='#f2d28a';x.fillRect(0,0,W,H);
    const coast=[[0,.72],[.3,.6],[.6,.42],[1,.2]];
    poly([[0,0],[1,0],...coast.slice().reverse()],SEA);
    line(coast,'#f9e6b3',s*.04);
    blocks(.62,.62,10,.07,-.5,ROOF,0,()=>{poly([...coast,[1,1],[0,1]]);x.clip()});
    // the Palm
    x.save();x.translate(.25*W,.45*H);x.rotate(-.48);x.fillStyle='#f9e6b3';x.fillRect(-s*.025,-s*.02,s*.05,s*.24);
    for(let k=0;k<8;k++){x.save();x.translate(0,-s*.02-k*s*.022);x.fillRect(-s*.13,-s*.008,s*.26,s*.014);x.restore()}
    x.strokeStyle='#f9e6b3';x.lineWidth=s*.02;x.beginPath();x.arc(0,-s*.12,s*.18,Math.PI*1.05,Math.PI*1.95);x.stroke();x.restore();
    rcI_sail(x,.47*W,.47*H,s*.12);rcI_needle(x,.75*W,.5*H,s*.4);
    curve([[.85,.27],[.9,.4],[.96,.5],[1,.56]],SEA,s*.035);
  }else if(k==='cairo'){ // Cairo: desert, the green Nile valley, the city, the Pyramids to the south-west
    x.fillStyle='#f2d28a';x.fillRect(0,0,W,H);
    poly([[.42,0],[.8,0],[.86,1],[.36,1]],'#8fcf6a');
    const city=[[.3,.05],[.85,.08],[.9,.5],[.82,.85],[.5,.92],[.3,.8],[.12,.86],[.22,.62],[.25,.3]];
    poly(city,CITY);x.save();poly(city);x.clip();blocks(.55,.5,12,.065,.05,'#dcc08e',0);x.restore();
    curve([[.6,1],[.55,.7],[.56,.45],[.58,.2],[.55,0]],SEA,s*.07);
    poly([[.52,.2],[.56,.12],[.6,.2],[.57,.42],[.53,.38]],'#8fcf6a');
    line([[.2,.82],[.55,.6]],'#fff',s*.025);
    for(const[a,b,h]of[[.11,.92,.26],[.2,.94,.2],[.04,.97,.12]]){x.fillStyle='#d9b06a';x.strokeStyle='#1d3557';x.lineWidth=1.3;x.beginPath();x.moveTo((a-h*.55)*W,b*H);x.lineTo(a*W,(b-h)*H);x.lineTo((a+h*.55)*W,b*H);x.closePath();x.fill();x.stroke();x.fillStyle='#f6e7c1';x.beginPath();x.moveTo(a*W,(b-h)*H);x.lineTo((a+h*.55)*W,b*H);x.lineTo((a+h*.2)*W,b*H);x.closePath();x.fill()}
    {const X=.53*W,Y=.42*H,h=s*.3;x.fillStyle='#c98f5f';x.strokeStyle='#1d3557';x.lineWidth=1.2;x.fillRect(X-h*.04,Y-h,h*.08,h);x.strokeRect(X-h*.04,Y-h,h*.08,h);x.beginPath();x.moveTo(X-h*.12,Y-h*.95);x.lineTo(X+h*.12,Y-h*.95);x.lineTo(X+h*.05,Y-h*.82);x.lineTo(X-h*.05,Y-h*.82);x.closePath();x.fill();x.stroke()}
    rcI_dome(x,.78*W,.6*H,s*.06,'#8696a8');x.fillStyle='#ece2cc';x.fillRect(.78*W-s*.11,.6*H-s*.16,s*.02,s*.16);x.fillRect(.78*W+s*.09,.6*H-s*.16,s*.02,s*.16);
  }else if(k==='rome'){ // Rome: the old city inside its brick walls, the Tiber winding through, St Peter's to the west
    x.fillStyle=LAND;x.fillRect(0,0,W,H);
    const wall=[[.36,.12],[.62,.1],[.85,.3],[.9,.55],[.8,.82],[.55,.9],[.35,.85],[.22,.7],[.2,.45],[.24,.25]];
    poly(wall,CITY,'#c0703f',s*.03);x.save();poly(wall);x.clip();blocks(.55,.5,12,.065,.2,'#e8a55c',0);x.restore();
    dot(.55,.22,.08,'#5ea84a');dot(.1,.62,.08,'#4f9d3a');
    curve([[.38,0],[.32,.2],[.36,.33],[.25,.42],[.33,.55],[.42,.62],[.35,.78],[.4,1]],SEA,s*.05);
    {const X=.66*W,Y=.62*H,r=s*.1;x.fillStyle='#dcc39a';x.strokeStyle='#1d3557';x.lineWidth=1.4;x.beginPath();x.ellipse(X,Y,r,r*.78,0,0,7);x.fill();x.stroke();x.fillStyle='#e8cf9a';x.beginPath();x.ellipse(X,Y,r*.55,r*.42,0,0,7);x.fill();x.stroke();
     x.fillStyle='#7a5a3e';for(let k=0;k<10;k++){const a=Math.PI*(.15+k*.07);x.fillRect(X+Math.cos(a)*r*.8-1,Y+Math.sin(a)*r*.62-2,2,4)}}
    rcI_dome(x,.12*W,.45*H,s*.06,'#a9bccd');
  }else if(k==='london'){ // London: the Thames snakes west to east, Big Ben, the London Eye and Tower Bridge
    x.fillStyle=LAND;x.fillRect(0,0,W,H);
    const city=[[.05,.15],[.4,.06],[.75,.1],[.95,.25],[.97,.75],[.8,.92],[.45,.95],[.12,.88],[.03,.6]];
    poly(city,CITY);x.save();poly(city);x.clip();blocks(.5,.5,12,.065,0,'#d4a08a',0);x.restore();
    dot(.17,.45,.09,'#5ea84a');dot(.3,.16,.07,'#5ea84a');
    curve([[0,.8],[.15,.82],[.3,.74],[.36,.56],[.45,.48],[.6,.47],[.72,.53],[.8,.62],[.84,.82],[.92,.84],[.95,.62],[1,.56]],SEA,s*.05);
    {const X=.33*W,Y=.6*H,h=s*.34;x.fillStyle='#d9b871';x.strokeStyle='#1d3557';x.lineWidth=1.2;x.fillRect(X-h*.07,Y-h*.8,h*.14,h*.8);x.strokeRect(X-h*.07,Y-h*.8,h*.14,h*.8);
     x.fillStyle='#fff';x.beginPath();x.arc(X,Y-h*.68,h*.055,0,7);x.fill();x.stroke();x.fillStyle='#4a5a6a';x.beginPath();x.moveTo(X-h*.08,Y-h*.8);x.lineTo(X,Y-h);x.lineTo(X+h*.08,Y-h*.8);x.closePath();x.fill();x.stroke()}
    {const X=.48*W,Y=.3*H,r=s*.11;x.strokeStyle='#ffffff';x.lineWidth=s*.022;x.beginPath();x.arc(X,Y,r,0,7);x.stroke();x.strokeStyle='#1d3557';x.lineWidth=1;x.beginPath();x.arc(X,Y,r+s*.013,0,7);x.stroke();
     for(let k=0;k<8;k++){const a=k/8*Math.PI*2;x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.cos(a)*r,Y+Math.sin(a)*r);x.stroke()}x.beginPath();x.moveTo(X-r*.5,Y+r*1.4);x.lineTo(X,Y);x.lineTo(X+r*.5,Y+r*1.4);x.stroke()}
    {const X=.7*W,Y=.52*H,h=s*.2;x.fillStyle='#d9cfb8';x.strokeStyle='#1d3557';x.lineWidth=1.2;for(const o of[-.45,.45]){x.fillRect(X+o*h-h*.1,Y-h,h*.2,h);x.strokeRect(X+o*h-h*.1,Y-h,h*.2,h)}
     x.fillStyle='#4aa3df';x.fillRect(X-h*.45,Y-h*.85,h*.9,h*.08);x.fillRect(X-h*.8,Y-h*.25,h*1.6,h*.08)}
  }else if(k==='istanbul'){ // Istanbul: the Bosphorus splits Europe and Asia, the Golden Horn, the old city with its mosques
    x.fillStyle=LAND;x.fillRect(0,0,W,H);
    const city=[[.05,.1],[.6,.05],[.72,.1],[.55,.75],[.05,.8]];poly(city,CITY);x.save();poly(city);x.clip();blocks(.4,.4,12,.065,.1,'#e9c9a0',0);x.restore();
    const asia=[[.92,.1],[1,.1],[1,.8],[.82,.78],[.78,.6]];poly(asia,CITY);x.save();poly(asia);x.clip();blocks(.9,.5,8,.065,0,'#e9c9a0',0);x.restore();
    poly([[0,.8],[.3,.77],[.5,.72],[.56,.62],[.6,.52],[.68,.35],[.74,.15],[.76,0],[.9,0],[.88,.2],[.82,.4],[.74,.55],[.72,.66],[.8,.8],[1,.85],[1,1],[0,1]],SEA);
    curve([[.62,.56],[.5,.5],[.4,.4],[.3,.28],[.22,.15]],SEA,s*.05);
    line([[.7,.22],[.88,.28]],'#ffffff',s*.03);x.fillStyle='#d8dde3';for(const a of[.74,.84])x.fillRect(a*W-1.5,(.18+(a-.7)*.33)*H,3,s*.1);
    {const X=.38*W,Y=.66*H,r=s*.07;rcI_dome(x,X,Y,r,'#7f9bbd');x.fillStyle='#ebe7df';x.strokeStyle='#1d3557';x.lineWidth=1;for(const o of[-1.7,-1.2,1.2,1.7]){x.fillRect(X+o*r-1.5,Y-r*1.9,3,r*2.8);x.beginPath();x.moveTo(X+o*r-2,Y-r*1.9);x.lineTo(X+o*r,Y-r*2.5);x.lineTo(X+o*r+2,Y-r*1.9);x.fill()}}
    {const X=.56*W,Y=.42*H,h=s*.22;x.fillStyle='#d6c3a0';x.strokeStyle='#1d3557';x.lineWidth=1.2;x.fillRect(X-h*.1,Y-h*.75,h*.2,h*.75);x.strokeRect(X-h*.1,Y-h*.75,h*.2,h*.75);x.fillStyle='#5f7088';x.beginPath();x.moveTo(X-h*.13,Y-h*.75);x.lineTo(X,Y-h);x.lineTo(X+h*.13,Y-h*.75);x.closePath();x.fill();x.stroke()}
    dot(.7,.6,.02,'#ffffff');
  }else if(k==='newyork'){ // New York: Manhattan between two rivers, Central Park, Liberty on her island
    x.fillStyle=LAND;x.fillRect(0,0,W,H);x.fillStyle=SEA;poly([[.18,0],[.86,0],[.8,.22],[.68,.5],[.66,.68],[.54,.82],[.5,1],[.05,1],[.12,.6]],SEA);
    const isl=[[.44,0],[.7,0],[.66,.2],[.56,.48],[.55,.62],[.43,.8],[.36,.76],[.36,.5]];poly(isl,CITY,'#f6e3a8',s*.02);x.save();poly(isl);x.clip();blocks(.5,.4,12,.06,.3,ROOF,0);x.restore();
    const bk=[[1,.1],[.86,.22],[.74,.5],[.72,.7],[.6,.86],[.57,1],[1,1]];poly(bk,CITY);x.save();poly(bk);x.clip();blocks(.85,.7,9,.065,-.2,'#dcb394',0);x.restore();
    poly([[.52,.04],[.6,.04],[.56,.26],[.485,.26]],'#4f9d3a');
    line([[.45,.73],[.66,.8]],'#a9825a',s*.035);x.fillStyle='#8f6b45';for(const a of[.52,.59])x.fillRect(a*W-2,(.73+(a-.45)*.33)*H-s*.07,4,s*.1);
    rcI_needle(x,.47*W,.6*H,s*.34);
    {const X=.2*W,Y=.86*H,h=s*.34;x.fillStyle='#7ed957';x.beginPath();x.ellipse(X,Y,h*.42,h*.13,0,0,7);x.fill();x.strokeStyle='#1d3557';x.lineWidth=1.1;x.fillStyle='#d9cdb4';x.fillRect(X-h*.13,Y-h*.3,h*.26,h*.3);x.strokeRect(X-h*.13,Y-h*.3,h*.26,h*.3);
      x.fillStyle='#6fbfa8';x.beginPath();x.moveTo(X-h*.12,Y-h*.3);x.lineTo(X-h*.07,Y-h*.72);x.lineTo(X-h*.17,Y-h*.98);x.lineTo(X-h*.1,Y-h);x.lineTo(X+h*.02,Y-h*.76);x.lineTo(X+h*.1,Y-h*.66);x.lineTo(X+h*.12,Y-h*.3);x.closePath();x.fill();x.stroke();
      x.beginPath();x.arc(X+h*.02,Y-h*.82,h*.075,0,7);x.fill();x.stroke();for(let q=-2;q<=2;q++){x.beginPath();x.moveTo(X+h*.02+q*h*.03,Y-h*.88);x.lineTo(X+h*.02+q*h*.065,Y-h*(1-Math.abs(q)*.02));x.stroke()}x.fillStyle='#ffd23f';x.beginPath();x.arc(X-h*.135,Y-h*1.04,h*.055,0,7);x.fill();x.stroke()}
  }else if(k==='rio'){ // Rio: green mountains, Guanabara bay, the curved beaches, Christ and the Sugarloaf
    x.fillStyle=LAND;x.fillRect(0,0,W,H);
    const city=[[.06,.04],[.62,.03],[.74,.2],[.66,.4],[.66,.58],[.56,.74],[.44,.88],[.12,.88],[.2,.6],[.06,.36]];poly(city,CITY);x.save();poly(city);x.clip();blocks(.4,.45,12,.065,.15,'#f0b79a',0);x.restore();
    poly([[.6,0],[.66,.12],[.73,.2],[.67,.36],[.66,.46],[.6,.52],[.64,.58],[.7,.54],[.8,.54],[.82,.62],[.7,.68],[.58,.73],[.5,.82],[.46,.9],[.3,.89],[0,.93],[0,1],[1,1],[1,.62],[.92,.5],[.95,.3],[.9,0]],SEA);
    curve([[.03,.92],[.3,.88],[.45,.89],[.5,.81],[.58,.725],[.69,.68]],'#f6e2ab',s*.035);
    dot(.3,.74,.065,SEA);dot(.09,.62,.13,'#4f9d3a');dot(.2,.56,.11,'#5ea84a');dot(.05,.78,.08,'#5ea84a');
    {const X=.3*W,Y=.6*H,h=s*.44;x.strokeStyle='#1d3557';x.lineWidth=1.2;x.fillStyle='#4f9d3a';x.beginPath();x.moveTo(X-h*.42,Y);x.quadraticCurveTo(X-h*.12,Y-h*.12,X-h*.07,Y-h*.45);x.lineTo(X+h*.07,Y-h*.45);x.quadraticCurveTo(X+h*.12,Y-h*.12,X+h*.42,Y);x.closePath();x.fill();x.stroke();
      x.fillStyle='#ffffff';x.beginPath();x.moveTo(X-h*.055,Y-h*.45);x.lineTo(X-h*.05,Y-h*.75);x.lineTo(X-h*.3,Y-h*.76);x.lineTo(X-h*.3,Y-h*.83);x.lineTo(X+h*.3,Y-h*.83);x.lineTo(X+h*.3,Y-h*.76);x.lineTo(X+h*.05,Y-h*.75);x.lineTo(X+h*.055,Y-h*.45);x.closePath();x.fill();x.stroke();x.beginPath();x.arc(X,Y-h*.9,h*.06,0,7);x.fill();x.stroke()}
    {const X=.78*W,Y=.63*H,h=s*.32;x.strokeStyle='#1d3557';x.lineWidth=1.2;x.fillStyle='#8b7d70';x.beginPath();x.moveTo(X-h*.33,Y);x.bezierCurveTo(X-h*.3,Y-h*.7,X-h*.18,Y-h,X,Y-h);x.bezierCurveTo(X+h*.2,Y-h,X+h*.28,Y-h*.6,X+h*.36,Y);x.closePath();x.fill();x.stroke();
      const U=X-h*.95;x.fillStyle='#5ea84a';x.beginPath();x.moveTo(U-h*.3,Y);x.quadraticCurveTo(U,Y-h*.9,U+h*.34,Y);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(U,Y-h*.45);x.lineTo(X,Y-h);x.stroke();x.fillStyle='#ffd23f';x.fillRect(X-h*.58,Y-h*.7,h*.2,h*.14);x.strokeRect(X-h*.58,Y-h*.7,h*.2,h*.14)}
    rcI_sail(x,.88*W,.32*H,s*.12);
  }else if(k==='tokyo'){ // Tokyo: the bay, the Sumida river, Mount Fuji, Tokyo Tower, a pagoda and cherry trees
    x.fillStyle=LAND;x.fillRect(0,0,W,H);
    const city=[[.26,.06],[.6,.02],[.95,.08],[.98,.6],[.76,.66],[.6,.62],[.52,.76],[.48,1],[.3,1],[.24,.6]];poly(city,CITY);x.save();poly(city);x.clip();blocks(.6,.4,13,.06,.08,'#c3ccd6',0);x.restore();
    poly([[.5,1],[.53,.78],[.6,.62],[.68,.66],[.8,.7],[1,.72],[1,1]],SEA);curve([[.7,0],[.8,.16],[.74,.34],[.7,.48],[.62,.64]],SEA,s*.05);
    poly([[.64,.82],[.78,.8],[.8,.9],[.66,.92]],CITY,'#f6e3a8',s*.02);line([[.52,.8],[.67,.86]],'#ffffff',s*.035);for(const a of[.56,.63]){x.fillStyle='#ffffff';x.fillRect(a*W-1.5,(.8+(a-.52)*.4)*H-s*.09,3,s*.1)}
    {const X=.13*W,Y=.8*H,h=s*.42;x.strokeStyle='#1d3557';x.lineWidth=1.2;x.fillStyle='#5f86b0';x.beginPath();x.moveTo(X-h*.75,Y);x.quadraticCurveTo(X-h*.25,Y-h*.3,X-h*.12,Y-h);x.lineTo(X+h*.12,Y-h);x.quadraticCurveTo(X+h*.25,Y-h*.3,X+h*.75,Y);x.closePath();x.fill();x.stroke();
      x.fillStyle='#ffffff';x.beginPath();x.moveTo(X-h*.12,Y-h);x.lineTo(X+h*.12,Y-h);x.lineTo(X+h*.23,Y-h*.6);x.lineTo(X+h*.1,Y-h*.7);x.lineTo(X,Y-h*.56);x.lineTo(X-h*.1,Y-h*.7);x.lineTo(X-h*.23,Y-h*.6);x.closePath();x.fill();x.stroke()}
    dot(.5,.36,.1,SEA);dot(.5,.36,.075,'#5fb04a');
    {const X=.43*W,Y=.76*H,h=s*.5;x.strokeStyle='#e8482a';x.lineWidth=s*.022;x.beginPath();x.moveTo(X-h*.24,Y);x.quadraticCurveTo(X-h*.06,Y-h*.4,X,Y-h);x.quadraticCurveTo(X+h*.06,Y-h*.4,X+h*.24,Y);x.moveTo(X-h*.13,Y-h*.24);x.lineTo(X+h*.13,Y-h*.24);x.moveTo(X-h*.19,Y-h*.1);x.lineTo(X+h*.12,Y-h*.26);x.moveTo(X+h*.19,Y-h*.1);x.lineTo(X-h*.12,Y-h*.26);x.stroke();x.fillStyle='#ffffff';x.strokeStyle='#1d3557';x.lineWidth=1.1;x.fillRect(X-h*.11,Y-h*.5,h*.22,h*.09);x.strokeRect(X-h*.11,Y-h*.5,h*.22,h*.09)}
    {const X=.88*W,Y=.56*H,h=s*.44;x.strokeStyle='#1d3557';x.lineWidth=1.1;for(let q=0;q<4;q++){const y=Y-q*h*.2,a=h*(.17-q*.025);x.fillStyle='#d8392b';x.fillRect(X-a,y-h*.13,a*2,h*.13);x.strokeRect(X-a,y-h*.13,a*2,h*.13);x.fillStyle='#5d6b7a';x.beginPath();x.moveTo(X-a*1.9,y-h*.12);x.quadraticCurveTo(X-a,y-h*.14,X-a*.7,y-h*.21);x.lineTo(X+a*.7,y-h*.21);x.quadraticCurveTo(X+a,y-h*.14,X+a*1.9,y-h*.12);x.closePath();x.fill();x.stroke()}x.beginPath();x.moveTo(X,Y-h*.8);x.lineTo(X,Y-h);x.stroke()}
    for(const[a,b]of[[.3,.16],[.35,.22],[.29,.28],[.6,.2],[.57,.14],[.33,.92],[.39,.9]])dot(a,b,.035,'#ff9cc2');
  }else if(k==='sydney'){ // Sydney: the harbour with its bays, the bridge, the Opera House sails and the surf beach
    x.fillStyle=LAND;x.fillRect(0,0,W,H);
    const south=[[0,.5],[.08,.46],[.12,.56],[.17,.46],[.24,.44],[.28,.6],[.32,.46],[.38,.44],[.41,.56],[.45,.44],[.5,.42],[.53,.56],[.58,.46],[.61,.58],[.66,.5],[.7,.6],[.75,.46],[.8,.3],[.85,.4],[.86,.62],[.8,.7],[.78,.78],[.83,.84],[.78,1],[0,1]];
    const north=[[0,.32],[.12,.3],[.2,.33],[.25,.24],[.3,.3],[.38,.28],[.42,.18],[.47,.28],[.54,.26],[.58,.32],[.63,.2],[.68,.08],[.72,0],[0,0]];x.fillStyle=SEA;x.fillRect(0,0,W,H);poly([[.8,0],[.95,0],[.93,.14],[.86,.16],[.83,.08]],LAND,'#f6e3a8',s*.025);
    poly(north,LAND,'#f6e3a8',s*.025);poly(south,CITY,'#f6e3a8',s*.025);x.save();poly(south);x.clip();blocks(.4,.82,13,.06,.12,'#dba58a',0);x.restore();dot(.6,.8,.09,'#5fb04a');curve([[.86,.62],[.8,.69],[.785,.78]],'#ffe49a',s*.05);for(const a of[.88,.93])curve([[a,.6],[a-.03,.7],[a-.02,.8]],'#ffffff',s*.012);
    {const X=.33*W,Y=.45*H,w=s*.3;x.strokeStyle='#4f5d68';x.lineWidth=s*.022;x.beginPath();x.moveTo(X-w,Y);x.quadraticCurveTo(X,Y-w*1.25,X+w,Y);x.moveTo(X-w,Y-w*.24);x.quadraticCurveTo(X,Y-w*1.55,X+w,Y-w*.24);x.moveTo(X-w*1.25,Y-w*.16);x.lineTo(X+w*1.25,Y-w*.16);x.stroke();x.lineWidth=s*.008;x.beginPath();for(let q=-4;q<=4;q++){const t=q/5,a=Y-w*.625*(1-t*t);x.moveTo(X+t*w,a-w*.24+w*.09*(1-t*t)*-.3);x.lineTo(X+t*w,Y-w*.16)}x.stroke();x.fillStyle='#e6d3ad';x.strokeStyle='#1d3557';x.lineWidth=1.1;for(const q of[-1,1]){x.fillRect(X+q*w-s*.03,Y-w*.5,s*.06,w*.55);x.strokeRect(X+q*w-s*.03,Y-w*.5,s*.06,w*.55)}}
    {const X=.62*W,Y=.5*H,h=s*.3;x.strokeStyle='#1d3557';x.lineWidth=1.3;x.fillStyle='#d8c0a0';x.fillRect(X-h*.85,Y-h*.1,h*1.7,h*.18);x.strokeRect(X-h*.85,Y-h*.1,h*1.7,h*.18);x.fillStyle='#ffffff';for(const[o,z]of[[.42,.55],[.12,.78],[-.24,1]]){x.beginPath();x.moveTo(X+(o-.32*z)*h,Y-h*.1);x.quadraticCurveTo(X+(o-.2*z)*h,Y-h*(.1+.75*z),X+(o+.42*z)*h,Y-h*(.1+.9*z));x.quadraticCurveTo(X+(o+.16*z)*h,Y-h*(.1+.5*z),X+(o+.24*z)*h,Y-h*.1);x.closePath();x.fill();x.stroke()}}
    rcI_sail(x,.93*W,.42*H,s*.13);
  }else if(k==='athens'){ // Athens: the bay of Piraeus, white houses, the Acropolis rock with its temple, Lycabettus and a sailing ship
    x.fillStyle=LAND;x.fillRect(0,0,W,H);x.save();x.beginPath();x.rect(0,0,W,H);x.clip();blocks(.5,.5,14,.075,.35,'#fffaf0',0);x.restore();dot(.98,.55,.34,'#b9abd6');dot(.9,.02,.2,'#b9abd6');dot(.08,.02,.2,'#a8c98a');
    poly([[0,.42],[.08,.5],[.15,.6],[.2,.56],[.25,.6],[.22,.68],[.16,.7],[.14,.8],[.22,.86],[.29,.78],[.33,.74],[.36,.66],[.42,.66],[.47,.74],[.5,.84],[.56,.93],[.6,1],[0,1]],SEA,'#f6e3a8',s*.025);line([[.44,.67],[.62,.45]],'#c3c9d1',s*.03);
    {const X=.8*W,Y=.42*H,h=s*.36;x.fillStyle='#5fae4a';x.strokeStyle='#1d3557';x.lineWidth=1.2;x.beginPath();x.moveTo(X-h*.62,Y);x.quadraticCurveTo(X-h*.2,Y-h*.25,X-h*.1,Y-h*.8);x.lineTo(X+h*.1,Y-h*.8);x.quadraticCurveTo(X+h*.2,Y-h*.25,X+h*.62,Y);x.closePath();x.fill();x.stroke();x.fillStyle='#ffffff';x.fillRect(X-h*.09,Y-h*.96,h*.18,h*.17);x.strokeRect(X-h*.09,Y-h*.96,h*.18,h*.17);x.fillStyle='#2f7fe0';x.beginPath();x.arc(X,Y-h*.96,h*.08,Math.PI,0);x.fill();x.stroke()}
    {const X=.56*W,Y=.5*H,h=s*.42;x.strokeStyle='#1d3557';x.lineWidth=1.3;x.fillStyle='#d8b07a';x.beginPath();x.moveTo(X-h*.98,Y+h*.18);x.lineTo(X-h*.82,Y-h*.2);x.lineTo(X+h*.82,Y-h*.2);x.lineTo(X+h*.98,Y+h*.18);x.closePath();x.fill();x.stroke();const b=Y-h*.2;x.fillStyle='#fff6df';x.fillRect(X-h*.62,b-h*.08,h*1.24,h*.08);x.strokeRect(X-h*.62,b-h*.08,h*1.24,h*.08);for(let q=0;q<6;q++){x.fillRect(X-h*.54+q*h*.196,b-h*.5,h*.1,h*.42);x.strokeRect(X-h*.54+q*h*.196,b-h*.5,h*.1,h*.42)}x.fillRect(X-h*.6,b-h*.6,h*1.2,h*.1);x.strokeRect(X-h*.6,b-h*.6,h*1.2,h*.1);x.beginPath();x.moveTo(X-h*.66,b-h*.6);x.lineTo(X,b-h*.88);x.lineTo(X+h*.66,b-h*.6);x.closePath();x.fill();x.stroke()}
    rcI_sail(x,.4*W,.92*H,s*.17);
  }else if(k==='amsterdam'){ // Amsterdam: half rings of canals under the wide IJ water, a windmill, canal houses and tulips
    x.fillStyle=LAND;x.fillRect(0,0,W,H);const cx=.52,cy=.3,R=(r,a)=>[cx+Math.cos(a)*r*s/W,cy+Math.sin(a)*r*s/H],arc=r=>Array.from({length:19},(_,q)=>R(r,-.05+q/18*(Math.PI+.1)));x.save();x.beginPath();x.rect(0,0,W,H);x.clip();poly([...arc(.66)],CITY);for(const r of[.6,.46,.32,.18]){for(let q=0;q<Math.round(r*46);q++){const[a,b]=R(r-.065,.06+q/Math.round(r*46)*3.05);x.fillStyle=['#d9633f','#e8a24f','#c9775a','#f0bf5a','#a83d2f'][(q+Math.round(r*50))%5];x.fillRect(a*W-s*.022,b*H-s*.022,s*.044,s*.044)}line(arc(r),SEA,s*.036)}
    line([[.6,.62],[.7,1.05]],SEA,s*.05);poly([[0,0],[.12,.02],[.36,.16],[.6,.2],[.82,.12],[1,.16],[1,.32],[.8,.28],[.56,.35],[.3,.31],[.1,.16],[0,.12]],SEA,'#f6e3a8',s*.02);
    ['#ff3f6e','#ffd23f','#ff6b35','#b56cff','#ffffff'].forEach((c,q)=>line([[.0,.8+q*.05],[.2-q*.012,.8+q*.05]],c,s*.045));
    {const X=.13*W,Y=.76*H,h=s*.42;x.strokeStyle='#1d3557';x.lineWidth=1.3;x.fillStyle='#c9654a';x.beginPath();x.moveTo(X-h*.24,Y);x.lineTo(X-h*.13,Y-h*.68);x.lineTo(X+h*.13,Y-h*.68);x.lineTo(X+h*.24,Y);x.closePath();x.fill();x.stroke();x.fillStyle='#2f7d5a';x.beginPath();x.arc(X,Y-h*.68,h*.14,Math.PI,0);x.closePath();x.fill();x.stroke();for(let q=0;q<4;q++){x.save();x.translate(X,Y-h*.7);x.rotate(.5+q*Math.PI/2);x.fillStyle='#ffffff';x.fillRect(0,-h*.5,h*.1,h*.42);x.strokeRect(0,-h*.5,h*.1,h*.42);x.beginPath();x.moveTo(0,0);x.lineTo(0,-h*.52);x.stroke();x.restore()}}
    ['#c9553a','#f0bf5a','#5f83a0'].forEach((c,q)=>{const w=s*.1,X=.84*W+(q-1)*w,Y=.9*H,h=s*(.27+(q%2)*.05);x.fillStyle=c;x.strokeStyle='#1d3557';x.lineWidth=1.2;x.beginPath();x.moveTo(X-w/2,Y);x.lineTo(X-w/2,Y-h);x.lineTo(X-w*.22,Y-h);x.lineTo(X-w*.22,Y-h-w*.35);x.lineTo(X+w*.22,Y-h-w*.35);x.lineTo(X+w*.22,Y-h);x.lineTo(X+w/2,Y-h);x.lineTo(X+w/2,Y);x.closePath();x.fill();x.stroke();x.fillStyle='#ffffff';for(let r=0;r<3;r++)for(const o of[-.25,.13])x.fillRect(X+o*w,Y-h+w*(.15+r*.75),w*.22,w*.4)});
  }else if(k==='marrakech'){ // Marrakech: snowy Atlas Mountains, the red town inside its wall, the Koutoubia tower, palms and a hot air balloon
    x.fillStyle='#f3cf8c';x.fillRect(0,0,W,H);x.lineJoin='round';
    [[.08,.34,.2],[.3,.4,.27],[.55,.36,.23],[.78,.42,.29],[1,.34,.21]].forEach(([a,b,h])=>{const X=a*W,Y=b*H+s*.05,q=s*h*1.25;x.fillStyle='#b87a50';x.strokeStyle='#1d3557';x.lineWidth=1.2;x.beginPath();x.moveTo(X-q*.95,Y);x.lineTo(X,Y-q);x.lineTo(X+q*.95,Y);x.closePath();x.fill();x.stroke();x.fillStyle='#fff';x.beginPath();x.moveTo(X,Y-q);x.lineTo(X-q*.42,Y-q*.56);x.lineTo(X-q*.18,Y-q*.64);x.lineTo(X,Y-q*.48);x.lineTo(X+q*.2,Y-q*.64);x.lineTo(X+q*.42,Y-q*.56);x.closePath();x.fill();x.stroke()});
    x.fillStyle='#f3cf8c';x.fillRect(0,.4*H,W,H*.6);const w=[[.24,.52],[.45,.45],[.66,.46],[.82,.57],[.83,.78],[.7,.92],[.42,.94],[.24,.82]];poly(w,'#f0b48c');x.save();poly(w);x.clip();blocks(.52,.7,9,.07,.2,'#d97a52',0);x.restore();poly(w,null,'#a8442a',s*.035);
    for(const[a,b,h]of[[.07,.95,.3],[.16,.88,.24],[.93,.93,.3]]){const X=a*W,Y=b*H,q=s*h;x.strokeStyle='#8a5a32';x.lineWidth=s*.022;x.beginPath();x.moveTo(X,Y);x.lineTo(X,Y-q);x.stroke();x.strokeStyle='#2f8f3a';x.lineWidth=s*.024;for(let k=0;k<6;k++){const t=-Math.PI*1.12+k/5*Math.PI*1.24;x.beginPath();x.moveTo(X,Y-q);x.quadraticCurveTo(X+Math.cos(t)*q*.3,Y-q+Math.sin(t)*q*.32,X+Math.cos(t)*q*.45,Y-q+Math.sin(t)*q*.2+q*.1);x.stroke()}}
    {const X=.47*W,Y=.82*H,q=s*.5;x.strokeStyle='#1d3557';x.lineWidth=1.3;x.fillStyle='#e8a878';x.fillRect(X-q*.13,Y-q,q*.26,q);x.strokeRect(X-q*.13,Y-q,q*.26,q);x.fillStyle='#1fa59a';x.fillRect(X-q*.13,Y-q*.95,q*.26,q*.09);x.fillStyle='#7a4527';for(const r of[.2,.45,.7])for(const o of[-.08,.03])x.fillRect(X+o*q,Y-q*r-q*.1,q*.05,q*.12);x.fillStyle='#e8a878';x.fillRect(X-q*.065,Y-q*1.2,q*.13,q*.2);x.strokeRect(X-q*.065,Y-q*1.2,q*.13,q*.2);x.beginPath();x.arc(X,Y-q*1.2,q*.065,Math.PI,0);x.fill();x.stroke();dot(X/W,(Y-q*1.31)/H,.018,'#f2b81f')}
    {const X=.86*W,Y=.2*H,r=s*.14;['#e63946','#ffd23f','#ff6b35','#ffd23f','#e63946'].forEach((c,k)=>{x.fillStyle=c;x.beginPath();x.ellipse(X,Y,r*(1-k*.2),r*1.08,0,0,7);x.fill()});x.strokeStyle='#1d3557';x.lineWidth=1.3;x.beginPath();x.ellipse(X,Y,r,r*1.08,0,0,7);x.stroke();x.beginPath();x.moveTo(X-r*.4,Y+r);x.lineTo(X-r*.2,Y+r*1.5);x.moveTo(X+r*.4,Y+r);x.lineTo(X+r*.2,Y+r*1.5);x.stroke();x.fillStyle='#a5622e';x.fillRect(X-r*.24,Y+r*1.5,r*.48,r*.36);x.strokeRect(X-r*.24,Y+r*1.5,r*.48,r*.36)}
  }else if(k==='capetown'){ // Cape Town: the postcard view from the bay, with flat Table Mountain, its cloud, Lion's Head, Bo-Kaap houses and a whale
    x.fillStyle='#bfe8ff';x.fillRect(0,0,W,H);x.lineJoin='round';x.strokeStyle='#1d3557';x.lineWidth=1.3;const M=(p,c)=>{x.fillStyle=c;x.beginPath();p.forEach(([a,b],q)=>q?x.lineTo(a*W,b*H):x.moveTo(a*W,b*H));x.closePath();x.fill();x.stroke()};
    M([[-.02,.62],[.02,.4],[.1,.24],[.15,.3],[.2,.42],[.27,.62]],'#8f9a68');M([[.7,.62],[.79,.4],[.84,.22],[.88,.2],[.92,.36],[1.02,.62]],'#93b458');
    M([[.14,.64],[.2,.45],[.24,.42],[.27,.17],[.72,.17],[.75,.42],[.8,.47],[.87,.64]],'#a39c90');x.fillStyle='#86b457';x.beginPath();x.moveTo(.15*W,.64*H);x.lineTo(.21*W,.45*H);x.quadraticCurveTo(.35*W,.5*H,.5*W,.43*H);x.quadraticCurveTo(.65*W,.5*H,.79*W,.46*H);x.lineTo(.86*W,.64*H);x.fill();
    x.strokeStyle='rgba(29,53,87,.35)';for(let q=0;q<8;q++){const a=(.31+q*.055)*W;x.beginPath();x.moveTo(a,.22*H);x.lineTo(a+(q%2?2:-2),.41*H);x.stroke()}
    x.fillStyle='#ffffff';for(let q=0;q<9;q++){x.beginPath();x.ellipse((.26+q*.04)*W,(.155+(q%2)*.02)*H,s*.055,s*.035,0,0,7);x.fill()}for(let q=0;q<4;q++){x.beginPath();x.ellipse((.29+q*.06)*W,(.21+(q%2)*.025)*H,s*.035,s*.03,0,0,7);x.fill()}
    x.strokeStyle='#1d3557';x.lineWidth=1.2;x.beginPath();x.moveTo(.66*W,.17*H);x.lineTo(.77*W,.56*H);x.stroke();x.fillStyle='#e63946';x.beginPath();x.arc(.71*W,.385*H,s*.035,0,7);x.fill();x.stroke();
    x.fillStyle='#8ccf5e';x.fillRect(0,.62*H,W,.14*H);x.fillStyle=SEA;x.fillRect(0,.75*H,W,.25*H);x.fillStyle='#f6e3a8';x.fillRect(0,.745*H,W,s*.025);
    ['#ff4f9a','#ffd23f','#29b6e8','#7ed957','#ff8c1a','#a06bff','#ff5a4d','#1fc4a8','#ffe066','#3d7dff'].forEach((c,q)=>{const w=.074*W,X=.1*W+q*w,h=s*(.15+(q*5%3)*.025),Y=.745*H;x.fillStyle=c;x.fillRect(X,Y-h,w,h);x.strokeRect(X,Y-h,w,h);x.fillStyle='#ffffff';x.fillRect(X+w*.18,Y-h*.8,w*.22,h*.3);x.fillRect(X+w*.6,Y-h*.8,w*.22,h*.3);x.fillStyle='#28425e';x.fillRect(X+w*.4,Y-h*.42,w*.22,h*.42)});
    {const X=.9*W,Y=.745*H,r=s*.11;x.strokeStyle='#ffffff';x.lineWidth=s*.025;x.beginPath();x.arc(X,Y-r*1.25,r,0,7);x.stroke();x.strokeStyle='#1d3557';x.lineWidth=1;for(let q=0;q<8;q++){const a=q*Math.PI/4;x.beginPath();x.moveTo(X,Y-r*1.25);x.lineTo(X+Math.cos(a)*r,Y-r*1.25+Math.sin(a)*r);x.stroke()}x.beginPath();x.moveTo(X-r*.6,Y);x.lineTo(X,Y-r*1.25);x.lineTo(X+r*.6,Y);x.stroke()}
    {const X=.26*W,Y=.92*H,r=s*.1;x.fillStyle='#34506b';x.beginPath();x.ellipse(X,Y,r*1.6,r*.7,0,Math.PI,0);x.fill();x.beginPath();x.moveTo(X-r*1.4,Y);x.quadraticCurveTo(X-r*2,Y-r*.3,X-r*2.1,Y-r);x.lineTo(X-r*2.6,Y-r*1.3);x.lineTo(X-r*1.7,Y-r*1.2);x.lineTo(X-r*1.7,Y-r*.6);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(X+r*.9,Y-r*.25,r*.13,0,7);x.fill();x.strokeStyle='#ffffff';x.lineWidth=s*.018;x.beginPath();x.moveTo(X+r*.3,Y-r*.75);x.quadraticCurveTo(X+r*.3,Y-r*1.4,X-r*.1,Y-r*1.35);x.moveTo(X+r*.3,Y-r*.75);x.quadraticCurveTo(X+r*.3,Y-r*1.4,X+r*.7,Y-r*1.35);x.stroke()}
    rcI_sail(x,.64*W,.94*H,s*.15);
  }else if(k==='singapore'){ // Singapore: the bay at sunset with the ship-roof hotel, supertrees, the big wheel and the Merlion
    const G=x.createLinearGradient(0,0,0,H*.7);G.addColorStop(0,'#ffb3cf');G.addColorStop(1,'#ffe9b8');x.fillStyle=G;x.fillRect(0,0,W,H);x.fillStyle=SEA;x.fillRect(0,.7*H,W,.3*H);x.strokeStyle='#1d3557';x.lineWidth=1.3;x.lineJoin='round';
    [[.3,.3],[.345,.42],[.39,.35]].forEach(([a,h],q)=>{x.fillStyle=['#8fb8de','#6e9cc8','#a7c7e7'][q];x.fillRect(a*W,(.7-h)*H,.04*W,h*H);x.strokeRect(a*W,(.7-h)*H,.04*W,h*H)});
    for(let q=0;q<3;q++){const X=(.49+q*.1)*W;x.fillStyle='#7fb8dc';x.beginPath();x.moveTo(X-.03*W,.7*H);x.lineTo(X-.012*W,.27*H);x.lineTo(X+.028*W,.27*H);x.lineTo(X+.034*W,.7*H);x.closePath();x.fill();x.stroke();x.strokeStyle='#ffffff';for(let r=1;r<6;r++){x.beginPath();x.moveTo(X-(.012+r*.002)*W,(.27+r*.07)*H);x.lineTo(X+.028*W,(.27+r*.07)*H);x.stroke()}x.strokeStyle='#1d3557'}
    x.fillStyle='#ffffff';x.beginPath();x.moveTo(.43*W,.2*H);x.lineTo(.8*W,.18*H);x.quadraticCurveTo(.77*W,.28*H,.71*W,.28*H);x.lineTo(.48*W,.28*H);x.quadraticCurveTo(.44*W,.27*H,.43*W,.2*H);x.fill();x.stroke();for(let q=0;q<5;q++){x.fillStyle='#3d8a3a';x.beginPath();x.arc((.5+q*.05)*W,.17*H,s*.026,0,7);x.fill()}
    [[.84,.36],[.93,.46],[.765,.24]].forEach(([a,h],q)=>{const X=a*W,Y=.71*H,h2=h*H,c=['#b04ad8','#ff5a9d','#8a5cf0'][q];x.strokeStyle=c;x.lineWidth=s*.035;x.beginPath();x.moveTo(X,Y);x.lineTo(X,Y-h2*.8);x.stroke();x.lineWidth=s*.012;for(let r=-3;r<=3;r++){x.beginPath();x.moveTo(X,Y-h2*.7);x.quadraticCurveTo(X+r*h2*.05,Y-h2*.85,X+r*h2*.13,Y-h2);x.stroke()}x.fillStyle='#4fae44';x.beginPath();x.arc(X,Y-h2*.25,s*.028,0,7);x.arc(X+s*.01,Y-h2*.5,s*.022,0,7);x.fill()});
    {const X=.17*W,r=s*.21,Y=.7*H-r*1.12;x.strokeStyle='#ffffff';x.lineWidth=s*.028;x.beginPath();x.arc(X,Y,r,0,7);x.stroke();x.strokeStyle='#1d3557';x.lineWidth=1;for(let q=0;q<12;q++){const a=q*Math.PI/6;x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.cos(a)*r,Y+Math.sin(a)*r);x.stroke();x.fillStyle=q%3?'#6fc3f0':'#e63946';x.beginPath();x.arc(X+Math.cos(a)*r,Y+Math.sin(a)*r,s*.024,0,7);x.fill()}x.beginPath();x.moveTo(X-r*.6,.7*H);x.lineTo(X,Y);x.lineTo(X+r*.6,.7*H);x.stroke()}
    x.fillStyle='#6cc24a';x.fillRect(0,.69*H,W,.045*H);
    {const X=.33*W,Y=.95*H,r=s*.085;x.strokeStyle='#ffffff';x.lineWidth=s*.035;x.beginPath();x.moveTo(X+r,Y-r*2.6);x.quadraticCurveTo(X+r*3.4,Y-r*3,X+r*4,Y);x.stroke();x.strokeStyle='#1d3557';x.lineWidth=1.3;x.fillStyle='#ffffff';x.beginPath();x.moveTo(X-r*.9,Y);x.quadraticCurveTo(X-r*1.1,Y-r*1.6,X-r*.6,Y-r*2.4);x.lineTo(X+r*.6,Y-r*2.2);x.quadraticCurveTo(X+r*.9,Y-r,X+r*.7,Y);x.closePath();x.fill();x.stroke();for(let q=0;q<9;q++){const a=q*.7;x.fillStyle='#e7eef3';x.beginPath();x.arc(X+Math.cos(a)*r*.95,Y-r*3+Math.sin(a)*r*.95,r*.42,0,7);x.fill();x.stroke()}x.fillStyle='#ffffff';x.beginPath();x.arc(X+r*.1,Y-r*3,r*.95,0,7);x.fill();x.beginPath();x.arc(X+r*.9,Y-r*2.7,r*.45,0,7);x.fill();x.stroke();x.fillStyle='#1d3557';x.beginPath();x.arc(X+r*.45,Y-r*3.3,r*.16,0,7);x.arc(X+r*1.25,Y-r*2.85,r*.13,0,7);x.fill()}
    {const X=.7*W,Y=.9*H,w=s*.42;x.fillStyle='#2b4a7a';x.beginPath();x.moveTo(X-w/2,Y-s*.05);x.lineTo(X+w*.56,Y-s*.05);x.lineTo(X+w*.44,Y+s*.035);x.lineTo(X-w*.44,Y+s*.035);x.closePath();x.fill();x.stroke();['#e63946','#ffd23f','#2a9d5c','#4c8dff','#ff6b35'].forEach((c,q)=>{x.fillStyle=c;x.fillRect(X-w*.28+q*w*.15,Y-s*.12,w*.14,s*.07)});x.fillStyle='#ffffff';x.fillRect(X-w*.46,Y-s*.17,w*.14,s*.12);x.strokeRect(X-w*.46,Y-s*.17,w*.14,s*.12)}
  }else if(k==='venice'){ // Venice: the fish-shaped island with its S-shaped Grand Canal, the bell tower and a gondola
    x.fillStyle=SEA;x.fillRect(0,0,W,H);x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=1.4;for(const[a,b]of[[.12,.16],[.5,.1],[.88,.2],[.9,.62],[.1,.66],[.6,.94]]){x.beginPath();x.arc(a*W,b*H,s*.04,Math.PI*1.15,Math.PI*1.85);x.stroke()}
    line([[0,.12],[.2,.34]],'#c3b594',s*.03);const isl=[[.16,.4],[.22,.28],[.36,.2],[.5,.24],[.58,.33],[.72,.32],[.86,.42],[.95,.44],[.93,.62],[.82,.6],[.7,.5],[.56,.53],[.5,.64],[.34,.66],[.22,.58]];poly(isl,CITY,'#f6e3a8',s*.025);
    x.save();x.beginPath();isl.forEach(([a,b],q)=>q?x.lineTo(a*W,b*H):x.moveTo(a*W,b*H));x.closePath();x.clip();for(let a=0;a<30;a++)for(let b=0;b<14;b++){x.fillStyle=['#d9775a','#e8a24f','#c9694a','#f0b9a0'][(a*3+b*5)%4];x.fillRect((.15+a*.028)*W,(.2+b*.036)*H,W*.02,H*.026)}x.restore();
    curve([[.15,.45],[.27,.4],[.36,.3],[.48,.32],[.5,.44],[.36,.46],[.34,.56],[.46,.58],[.58,.58]],SEA,s*.055);poly([[.2,.76],[.36,.74],[.52,.78],[.5,.83],[.3,.84],[.19,.81]],CITY,'#f6e3a8',s*.02);
    {const X=.63*W,Y=.5*H,w=s*.075,h=s*.3;x.strokeStyle='#1d3557';x.lineWidth=1.3;x.lineJoin='round';x.fillStyle='#c8644a';x.fillRect(X-w/2,Y-h,w,h);x.strokeRect(X-w/2,Y-h,w,h);x.fillStyle='#fff';x.fillRect(X-w*.6,Y-h-w*.6,w*1.2,w*.6);x.strokeRect(X-w*.6,Y-h-w*.6,w*1.2,w*.6);x.fillStyle='#5fae93';x.beginPath();x.moveTo(X-w*.6,Y-h-w*.6);x.lineTo(X,Y-h-w*2.1);x.lineTo(X+w*.6,Y-h-w*.6);x.closePath();x.fill();x.stroke();for(const q of[1.1,2.1]){x.fillStyle='#a9bccb';x.beginPath();x.arc(X+w*q,Y-w*.7,w*.5,Math.PI,0);x.closePath();x.fill();x.stroke();x.fillStyle='#fff4dc';x.fillRect(X+w*(q-.5),Y-w*.7,w,w*.7);x.strokeRect(X+w*(q-.5),Y-w*.7,w,w*.7)}}
    {const X=.74*W,Y=.84*H,L=s*.24;x.fillStyle='#1c1f27';x.beginPath();x.moveTo(X-L,Y-L*.38);x.quadraticCurveTo(X-L*.5,Y+L*.08,X,Y+L*.08);x.quadraticCurveTo(X+L*.6,Y+L*.08,X+L,Y-L*.5);x.quadraticCurveTo(X+L*.5,Y-L*.14,X,Y-L*.12);x.quadraticCurveTo(X-L*.5,Y-L*.12,X-L,Y-L*.38);x.fill();x.fillStyle='#d81f3c';x.fillRect(X-L*.12,Y-L*.26,L*.34,L*.16);x.fillStyle='#fff';x.fillRect(X-L*.62,Y-L*.62,L*.16,L*.4);x.fillStyle='#e63946';x.fillRect(X-L*.62,Y-L*.54,L*.16,L*.08);x.fillRect(X-L*.62,Y-L*.38,L*.16,L*.08);x.fillStyle='#e8b98f';x.beginPath();x.arc(X-L*.54,Y-L*.7,L*.1,0,7);x.fill();x.fillStyle='#f3d98a';x.fillRect(X-L*.7,Y-L*.82,L*.32,L*.07);x.strokeStyle='#a8743f';x.lineWidth=1.6;x.beginPath();x.moveTo(X-L*.5,Y-L*.45);x.lineTo(X-L*.9,Y+L*.2);x.stroke()}
  }else if(k==='hongkong'){ // Hong Kong: the harbour at dusk with the skyline in front of the Peak and a junk with red sails
    const G=x.createLinearGradient(0,0,0,H*.7);G.addColorStop(0,'#7a5be0');G.addColorStop(.6,'#ff8fb8');G.addColorStop(1,'#ffd79a');x.fillStyle=G;x.fillRect(0,0,W,H);x.strokeStyle='#1d3557';x.lineWidth=1.3;x.lineJoin='round';
    x.fillStyle='#4f9d52';x.beginPath();x.moveTo(0,.7*H);x.lineTo(0,.46*H);x.quadraticCurveTo(.14*W,.36*H,.26*W,.3*H);x.quadraticCurveTo(.36*W,.2*H,.47*W,.34*H);x.quadraticCurveTo(.62*W,.46*H,.76*W,.36*H);x.quadraticCurveTo(.9*W,.34*H,W,.5*H);x.lineTo(W,.7*H);x.closePath();x.fill();x.stroke();
    {const X=.35*W,Y=.255*H,r=s*.07;x.fillStyle='#ffffff';x.beginPath();x.moveTo(X-r,Y-r*.5);x.quadraticCurveTo(X,Y+r*.7,X+r,Y-r*.5);x.closePath();x.fill();x.stroke();x.fillRect(X-r*.3,Y,r*.6,r*.6)}
    const win=(a,y,w,h,c)=>{x.fillStyle=c;x.fillRect(a*W,y*H,w*W,h*H);x.strokeRect(a*W,y*H,w*W,h*H);x.fillStyle='#fff3a8';for(let u=0;u<2;u++)for(let v=.05;v<h-.05;v+=.07)if((u*3+Math.round(v*50)+Math.round(a*40))%4)x.fillRect((a+w*(.2+u*.38))*W,(y+v)*H,w*W*.24,H*.028)};
    [[.02,.42,.05],[.08,.5,.06],[.15,.38,.045],[.28,.46,.05],[.4,.4,.05],[.46,.5,.06],[.69,.44,.05],[.75,.52,.06],[.88,.4,.05],[.94,.5,.06]].forEach(([a,y,w],q)=>win(a,y,w,.7-y,['#5f8cf0','#ff7aa8','#35a5c8','#8a5cf0','#ff9a3c'][q%5]));
    {const a=.21,w=.058;win(a,.16,w,.54,'#86b8d8');x.strokeStyle='#ffffff';x.lineWidth=s*.012;for(let q=0;q<5;q++){x.beginPath();x.moveTo((a+w*q/4)*W,.16*H);x.lineTo((a+w*(.15+q*.175))*W,.1*H);x.stroke()}x.strokeStyle='#1d3557';x.lineWidth=1.3}
    {const X=.57*W,w=s*.15,y=.7*H;x.fillStyle='#79b4da';x.beginPath();x.moveTo(X-w/2,y);x.lineTo(X-w/2,.4*H);x.lineTo(X,.28*H);x.lineTo(X,.18*H);x.lineTo(X+w/2,.1*H);x.lineTo(X+w/2,y);x.closePath();x.fill();x.stroke();x.strokeStyle='#ffffff';x.lineWidth=s*.011;for(const[a,b]of[[.7,.4],[.4,.18]]){x.beginPath();x.moveTo(X-(a>.5?w/2:0),a*H);x.lineTo(X+w/2,b*H);x.moveTo(X+w/2,a*H);x.lineTo(X-(a>.5?w/2:0),b*H);x.stroke()}x.beginPath();x.moveTo(X+w*.2,.13*H);x.lineTo(X+w*.2,.03*H);x.moveTo(X+w*.38,.11*H);x.lineTo(X+w*.38,.03*H);x.stroke();x.strokeStyle='#1d3557';x.lineWidth=1.3}
    x.fillStyle=SEA;x.fillRect(0,.7*H,W,.3*H);x.fillStyle='rgba(255,255,255,.35)';for(let q=0;q<9;q++)x.fillRect((.03+q*.11)*W,(.75+(q%3)*.075)*H,W*.06,H*.014);
    {const X=.8*W,Y=.86*H,h=s*.48;x.fillStyle='#7a4420';x.beginPath();x.moveTo(X-h*.55,Y-h*.14);x.lineTo(X-h*.42,Y+h*.12);x.lineTo(X+h*.36,Y+h*.12);x.lineTo(X+h*.56,Y-h*.1);x.lineTo(X+h*.3,Y-h*.02);x.lineTo(X-h*.3,Y-h*.02);x.closePath();x.fill();x.stroke();[[-.32,.5,.24],[0,.86,.36],[.33,.56,.24]].forEach(([a,t,w])=>{x.fillStyle='#e0341f';x.beginPath();x.moveTo(X+(a+w*.4)*h,Y-h*.06);x.lineTo(X+(a-w*.55)*h,Y-h*.08);x.quadraticCurveTo(X+(a-w*.7)*h,Y-t*h*.6,X+(a-w*.2)*h,Y-t*h);x.lineTo(X+(a+w*.36)*h,Y-t*h*.86);x.closePath();x.fill();x.stroke();x.strokeStyle='#8a1a10';for(let q=1;q<5;q++){x.beginPath();x.moveTo(X+(a-w*.56)*h,Y-t*h*q*.19);x.lineTo(X+(a+w*.38)*h,Y-t*h*q*.175);x.stroke()}x.strokeStyle='#1d3557'})}
    {const X=.27*W,Y=.88*H,w=s*.5;x.fillStyle='#1f7a4a';x.beginPath();x.moveTo(X-w/2,Y-s*.03);x.lineTo(X+w/2,Y-s*.03);x.lineTo(X+w*.38,Y+s*.05);x.lineTo(X-w*.38,Y+s*.05);x.closePath();x.fill();x.stroke();x.fillStyle='#ffffff';x.fillRect(X-w*.38,Y-s*.11,w*.76,s*.08);x.strokeRect(X-w*.38,Y-s*.11,w*.76,s*.08);x.fillStyle='#33506e';for(let q=0;q<6;q++)x.fillRect(X-w*.34+q*w*.115,Y-s*.09,w*.075,s*.04);x.fillStyle='#ffffff';x.fillRect(X-w*.05,Y-s*.19,w*.1,s*.08);x.strokeRect(X-w*.05,Y-s*.19,w*.1,s*.08)}
  }else if(k==='mexico'){ // Mexico City: the smoking volcano, a pyramid, the golden angel, paper flags and a flower boat
    const G=x.createLinearGradient(0,0,0,H*.7);G.addColorStop(0,'#35b6ee');G.addColorStop(1,'#ffe3b0');x.fillStyle=G;x.fillRect(0,0,W,H);x.strokeStyle='#1d3557';x.lineWidth=1.3;x.lineJoin='round';
    const tri=(p,c)=>{x.fillStyle=c;x.beginPath();p.forEach(([a,b],q)=>q?x.lineTo(a*W,b*H):x.moveTo(a*W,b*H));x.closePath();x.fill();x.stroke()};
    x.fillStyle='#eef1f4';for(const[a,b,r]of[[.83,.2,.05],[.87,.13,.065],[.93,.07,.08]]){x.beginPath();x.arc(a*W,b*H,r*s,0,7);x.fill();x.stroke()}
    tri([[.3,.68],[.42,.4],[.48,.44],[.54,.33],[.6,.42],[.66,.4],[.76,.68]],'#7f8fa8');tri([[.42,.4],[.48,.44],[.54,.33],[.6,.42],[.66,.4],[.63,.5],[.56,.46],[.5,.52],[.44,.47]],'#ffffff');tri([[.58,.7],[.78,.25],[.85,.25],[1.04,.7]],'#8a7468');tri([[.72,.385],[.78,.25],[.85,.25],[.91,.385],[.86,.36],[.82,.43],[.77,.36]],'#ffffff');
    x.fillStyle='#6cc24a';x.fillRect(0,.66*H,W,.16*H);
    for(let q=0;q<4;q++){const w=(.3-q*.06)*W,y=(.7-q*.085)*H;x.fillStyle=q%2?'#c99a62':'#dcb27a';x.fillRect(.2*W-w/2,y-.085*H,w,.085*H);x.strokeRect(.2*W-w/2,y-.085*H,w,.085*H)}x.fillStyle='#f4dfb0';x.beginPath();x.moveTo(.165*W,.7*H);x.lineTo(.185*W,.36*H);x.lineTo(.215*W,.36*H);x.lineTo(.235*W,.7*H);x.closePath();x.fill();x.stroke();
    {const X=.48*W,Y=.74*H,h=s*.4;x.fillStyle='#f4ead6';x.fillRect(X-h*.2,Y-h*.16,h*.4,h*.16);x.strokeRect(X-h*.2,Y-h*.16,h*.4,h*.16);x.fillRect(X-h*.05,Y-h,h*.1,h*.86);x.strokeRect(X-h*.05,Y-h,h*.1,h*.86);x.fillStyle='#f7c12e';for(const e of[-1,1]){x.beginPath();x.moveTo(X,Y-h*1.18);x.quadraticCurveTo(X+e*h*.3,Y-h*1.45,X+e*h*.34,Y-h*1.3);x.quadraticCurveTo(X+e*h*.2,Y-h*1.1,X,Y-h*1.08);x.fill();x.stroke()}x.beginPath();x.moveTo(X-h*.09,Y-h);x.lineTo(X,Y-h*1.3);x.lineTo(X+h*.09,Y-h);x.closePath();x.fill();x.stroke();x.beginPath();x.arc(X,Y-h*1.34,h*.06,0,7);x.fill();x.stroke()}
    x.fillStyle=SEA;x.fillRect(0,.8*H,W,.2*H);
    {const X=.74*W,Y=.9*H,w=s*.62;x.fillStyle='#e63946';x.beginPath();x.moveTo(X-w*.56,Y-s*.05);x.lineTo(X+w*.56,Y-s*.05);x.lineTo(X+w*.44,Y+s*.045);x.lineTo(X-w*.44,Y+s*.045);x.closePath();x.fill();x.stroke();x.fillStyle='#ffd23f';x.fillRect(X-w*.4,Y-s*.2,w*.66,s*.05);x.strokeRect(X-w*.4,Y-s*.2,w*.66,s*.05);for(let q=0;q<4;q++){x.beginPath();x.moveTo(X-w*.37+q*w*.2,Y-s*.15);x.lineTo(X-w*.37+q*w*.2,Y-s*.05);x.stroke()}for(let q=0;q<9;q++){const a=Math.PI*(1+q/8);x.fillStyle=['#ff3b8a','#ffd23f','#ff8a1a','#ffffff'][q%4];x.beginPath();x.arc(X+w*.4+Math.cos(a)*s*.085,Y-s*.1+Math.sin(a)*s*.13,s*.032,0,7);x.fill();x.stroke()}}
    for(let q=0;q<8;q++){const a=(.03+q*.085)*W,b=(.05+Math.sin(q/7*Math.PI)*.05)*H;x.fillStyle=['#ff3b8a','#ffc21f','#19b5a8','#8a5cf0'][q%4];x.fillRect(a,b,W*.065,H*.1);x.strokeRect(a,b,W*.065,H*.1);x.fillStyle='#ffffff';x.beginPath();x.arc(a+W*.032,b+H*.05,s*.018,0,7);x.fill()}
  }else{ // later cities: simple teaser
    x.fillStyle=LAND;x.fillRect(0,0,W,H);
    const kk=(RC_CITIES[i]?.plan)||'river';
    if(kk==='river')curve([[.1,0],[.3,.35],[.6,.5],[.7,1]],SEA,s*.08);
    if(kk==='strait')curve([[.6,0],[.45,.4],[.55,.7],[.4,1]],SEA,s*.14);
    if(kk==='island'){x.fillStyle=SEA;x.fillRect(0,0,W,H);poly([[.42,.05],[.58,.05],[.6,.95],[.38,.95]],CITY,'#f6e3a8',s*.03)}
    if(kk==='bay'){poly([[0,1],[0,.55],[.4,.6],[.55,.45],[.8,.6],[1,.5],[1,1]],SEA)}
    x.globalAlpha=.9;dot(.5,.4,.12,'#fff');x.globalAlpha=1;x.fillStyle='#1d3557';x.font=`700 ${s*.12}px Fredoka`;x.textAlign='center';x.textBaseline='middle';x.fillText((RC_CITIES[i]?.n||'?').slice(0,1),.5*W,.4*H);
  }
  x.restore()}
// tiny landmark icons
function rcI_tower(x,X,Y,h){x.save();x.translate(X,Y);x.fillStyle='#7a5a3a';x.beginPath();x.moveTo(-h*.28,0);x.quadraticCurveTo(-h*.08,-h*.35,-h*.04,-h);x.lineTo(h*.04,-h);x.quadraticCurveTo(h*.08,-h*.35,h*.28,0);x.lineTo(h*.12,0);x.quadraticCurveTo(0,-h*.18,-h*.12,0);x.closePath();x.fill();x.fillRect(-h*.17,-h*.32,h*.34,h*.04);x.restore()}
function rcI_arc_(x,X,Y,w){x.save();x.translate(X,Y);x.fillStyle='#efe3c4';x.strokeStyle='#1d3557';x.lineWidth=1.5;x.fillRect(-w/2,-w*.9,w,w*.9);x.fillStyle='#4f6b8a';x.beginPath();x.moveTo(-w*.18,0);x.lineTo(-w*.18,-w*.4);x.arc(0,-w*.4,w*.18,Math.PI,0);x.lineTo(w*.18,0);x.fill();x.restore()}
function rcI_dome(x,X,Y,r,col){x.save();x.translate(X,Y);x.fillStyle=col;x.strokeStyle='#1d3557';x.lineWidth=1.5;x.fillRect(-r*1.2,0,r*2.4,r*.9);x.strokeRect(-r*1.2,0,r*2.4,r*.9);x.beginPath();x.arc(0,0,r,Math.PI,0);x.fill();x.stroke();x.restore()}
function rcI_spires(x,X,Y,h){x.save();x.translate(X,Y);x.fillStyle='#d8b27a';x.strokeStyle='#1d3557';x.lineWidth=1.2;[[-.3,.7],[-.12,.9],[0,1],[.12,.9],[.3,.7]].forEach(([o,t])=>{x.beginPath();x.moveTo(o*h-h*.07,0);x.lineTo(o*h,-t*h);x.lineTo(o*h+h*.07,0);x.closePath();x.fill();x.stroke()});x.restore()}
function rcI_tri(x,X,Y,h,col){x.fillStyle=col;x.beginPath();x.moveTo(X-h*.7,Y+h*.4);x.lineTo(X,Y-h*.5);x.lineTo(X+h*.7,Y+h*.4);x.fill();x.fillStyle='#fff';x.beginPath();x.moveTo(X-h*.18,Y-h*.27);x.lineTo(X,Y-h*.5);x.lineTo(X+h*.18,Y-h*.27);x.fill()}
function rcI_rock(x,X,Y,r){x.fillStyle='#b98a5a';x.strokeStyle='#1d3557';x.lineWidth=1.2;x.beginPath();x.moveTo(X-r,Y+r*.5);x.lineTo(X-r*.6,Y-r);x.lineTo(X+r*.5,Y-r*.8);x.lineTo(X+r,Y+r*.5);x.closePath();x.fill();x.stroke()}
function rcI_crane(x,X,Y,h){x.strokeStyle='#ff6b35';x.lineWidth=h*.08;x.beginPath();x.moveTo(X,Y);x.lineTo(X,Y-h);x.lineTo(X+h*.6,Y-h);x.moveTo(X-h*.2,Y-h);x.lineTo(X,Y-h);x.stroke()}
function rcI_sail(x,X,Y,h){x.fillStyle='#fff';x.strokeStyle='#1d3557';x.lineWidth=1.2;x.beginPath();x.moveTo(X,Y);x.lineTo(X,Y-h);x.quadraticCurveTo(X+h*.5,Y-h*.4,X+h*.35,Y);x.closePath();x.fill();x.stroke()}
function rcI_needle(x,X,Y,h){x.fillStyle='#b9c7d8';x.strokeStyle='#1d3557';x.lineWidth=1.2;x.beginPath();x.moveTo(X-h*.09,Y);x.lineTo(X-h*.05,Y-h*.5);x.lineTo(X-h*.015,Y-h*.8);x.lineTo(X,Y-h);x.lineTo(X+h*.015,Y-h*.8);x.lineTo(X+h*.05,Y-h*.5);x.lineTo(X+h*.09,Y);x.closePath();x.fill();x.stroke()}
