/* Mafia: Kota Kecil — Kendaraan bergaya kartun: bodi melengkung, kaca biru muda, lampu bulat, garis tinta */
/* rbox: loft sepanjang sumbu z dengan penampang superelips (kotak membulat). ring: [z, setengahLebar, setengahTinggi, pusatY, kebulatan n] */
function rbox(key,rings,seg=24){if(GC[key])return GC[key];const P=[],I=[];
  rings.forEach(([z,hw,hh,cy,n=4])=>{const e=2/n;for(let i=0;i<seg;i++){const a=i/seg*Math.PI*2,c=Math.cos(a),s=Math.sin(a);P.push(hw*Math.sign(c)*Math.pow(Math.abs(c),e),cy+hh*Math.sign(s)*Math.pow(Math.abs(s),e),z)}});
  for(let r=0;r<rings.length-1;r++)for(let i=0;i<seg;i++){const j=(i+1)%seg,A=r*seg+i,B=r*seg+j,C=A+seg,D=B+seg;I.push(A,C,B,B,C,D)}
  let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  const mid=Math.floor(rings.length/2)*seg;if(g.attributes.normal.getX(mid)<0){for(let k=0;k<I.length;k+=3){const t=I[k+1];I[k+1]=I[k+2];I[k+2]=t}g.setIndex(I);g.computeVertexNormals()}
  /* batch3: tutup ujung depan & belakang loft (sebelumnya bolong, bagian belakang bus/damkar/ambulans terlihat aneh) */
  if(rings.length>1){const dir=Math.sign(rings[rings.length-1][0]-rings[0][0])||1;for(const[ri,out]of[[0,-dir],[rings.length-1,dir]]){const base=P.length/3,r0=ri*seg,[z,,,cy]=rings[ri];
      P.push(0,cy,z);for(let i=0;i<seg;i++)P.push(P[(r0+i)*3],P[(r0+i)*3+1],P[(r0+i)*3+2]);
      for(let i=0;i<seg;i++){const a=base+1+i,b=base+1+(i+1)%seg;if(out>0)I.push(base,a,b);else I.push(base,b,a)}}
    g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals()}
  return GC[key]=g}
const VCOLS=['#c2412f','#3f7fb5','#e9e4d8','#2b2420','#e3b23c','#7a8c96','#8a9a6a','#c98a5a','#5e9a92','#b5525e','#6b8fc2','#d9b98a'];
const vb=(g,key,rings,c,k='cat',seg)=>add(rbox(key,rings,seg),MP(c,k),g,0,0,0,{edge:false,ink:true});
const vglass=c=>MP(c||'#9fd0e3','kaca');
const vdisc=(g,r,c,x,y,z,lit,ry=0)=>{const m=add(CYL(r,r,.03,16),lit?glow(c):MP(c,'kilap'),g,x,y,z,{rx:Math.PI/2,edge:false,cs:false,noink:true});if(ry){m.rotation.set(0,0,Math.PI/2);m.rotation.y=ry}return m};
/* garis putih pantulan diagonal di kaca. nx,nz = arah normal kaca */
function vstreak(g,x,y,z,w,h,ry,tilt=0){for(const[o,t]of[[-.22,.05],[.05,.025]]){const s=add(BX(t*w*4,h*.9,.006),glow('#f2fbff'),g,0,0,0,{edge:false,cs:false,noink:true});
  const q=new THREE.Group();q.position.set(x,y,z);q.rotation.order='YXZ';q.rotation.y=ry;q.rotation.x=tilt;g.add(q);q.add(s);s.position.set(o*w,0,.004);s.rotation.z=-.55}}
const vlights=(g,hw,y,zf,zb,r=.065)=>{for(const s of[-1,1]){vdisc(g,r*1.3,'#cfcac2',s*hw,y,zf-.01);vdisc(g,r,'#fff6cf',s*hw,y,zf+.008,1);glowBox(g,.13,.07,.03,'#d23b2e',s*(hw+.02),y,zb)}};
const vplate=(g,z,y,bg='#f4efe4',fg='#2b2420',t)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(.2,.06),new THREE.MeshBasicMaterial({map:signTex(t||('B '+(1000+Math.floor(Math.random()*8999))),bg,fg)}));m.position.set(0,y,z);if(z<0)m.rotation.y=Math.PI;m.userData.noink=1;g.add(m)};
const vmirror=(g,x,y,z,c)=>{for(const s of[-1,1]){box(g,.03,.02,.03,'#2b2420',s*x,y,z,{edge:false,cs:false});const m=box(g,.05,.07,.04,c,s*(x+.04),y,z,{edge:false,cs:false});m.userData.ink=1}};
const vtext=(g,t,bg,fg,w,h,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:signTex(t,bg,fg),transparent:bg==='rgba(0,0,0,0)'}));m.position.set(x,y,z);m.rotation.y=ry;m.userData.noink=1;g.add(m);return m};

/* batch6: atap kabin rapi: kaca membulat + atap warna bodi yang membungkus puncak kaca (tanpa celah/papan melayang) + tiang A/B/C */
function cabRoof(g,key,zr,zf,zr1,zf1,top,bp){vb(g,key,[[zr-.035,.3,.02,.815],[zr,.378,.05,.8],[zf,.378,.05,.8],[zf+.035,.3,.02,.815]],top);
  const pil=(z0,y0,z1,y1)=>{const L=Math.hypot(z1-z0,y1-y0),a=Math.atan2(z1-z0,y1-y0);for(const sd of[-1,1]){const m=add(BX(.035,L,.05),MP(top,'cat'),g,sd*.352,(y0+y1)/2,(z0+z1)/2,{edge:false,cs:false});m.rotation.x=a}};
  pil(zf,.79,zf1-.02,.55);pil(zr,.79,zr1+.02,.56);if(bp!==null)box(g,.755,.3,.07,top,0,.5,bp,{edge:false})}

/* ---------- SEDAN RETRO (juga dasar mobil polisi & pickup) ---------- */
function carBase(g,c,o={}){const top=o.top||c;
  vb(g,'sedL',[[-.97,.3,.06,.33],[-.955,.4,.15,.33],[-.86,.43,.17,.33],[.55,.43,.17,.33],[.8,.42,.155,.315],[.93,.39,.115,.3],[.965,.3,.05,.3]],o.lower||c);
  if(o.pick){vb(g,'pkC',[[-.24,.3,.02,.5,3],[-.2,.37,.12,.6,3],[-.12,.37,.17,.66,3],[.13,.37,.17,.66,3],[.31,.35,.11,.6,3],[.37,.3,.02,.52,3]],'#9fd0e3','kaca');
    cabRoof(g,'pkR6',-.13,.13,-.22,.33,top,null);vstreak(g,0,.67,.33,.6,.2,0,-.6);
    for(const s of[-1,1])box(g,.05,.17,.72,c,s*.405,.49,-.6);box(g,.86,.17,.05,c,0,.49,-.95);box(g,.76,.03,.72,'#3a3532',0,.5,-.6,{edge:false});
    box(g,.86,.19,.05,c,0,.49,-.24)}
  else{/* batch6: kabin tertutup rapi: cangkang kabin warna atap menempel di bodi + kaca jendela tertanam (bukan gelembung kaca bertutup papan melayang) */
    vb(g,'sedC',[[-.63,.3,.02,.5,3],[-.58,.37,.12,.6,3],[-.42,.37,.17,.66,3],[.12,.37,.17,.66,3],[.31,.35,.11,.6,3],[.37,.3,.02,.52,3]],'#9fd0e3','kaca');
    cabRoof(g,'sedR6',-.43,.12,-.6,.33,top,-.15);for(const s of[-1,1])vstreak(g,s*.372,.66,-.15,.5,.22,s*Math.PI/2);vstreak(g,0,.67,.33,.6,.2,0,-.6)}
  for(const z of[.975,-.975]){vb(g,'bmp'+(z>0?'f':'r'),z>0?[[.93,.36,.03,.21],[.955,.44,.045,.21],[.985,.43,.04,.21],[1.0,.36,.025,.21]]:[[-1.0,.36,.025,.21],[-.985,.43,.04,.21],[-.955,.44,.045,.21],[-.93,.36,.03,.21]],'#cfcac2','kilap')}
  vlights(g,.27,.37,.955,-.965);box(g,.26,.1,.04,'#2b2420',0,.28,.955,{edge:false,cs:false});for(let i=0;i<3;i++)box(g,.24,.012,.045,'#8f8b84',0,.3+i*.03,.957,{edge:false,cs:false});
  for(const s of[-1,1]){box(g,.005,.2,.005,'#2b2420',s*.432,.32,-.12,{edge:false,cs:false});box(g,.012,.015,.06,'#cfcac2',s*.434,.42,.0,{edge:false,cs:false})}
  vplate(g,-.99,.3);vmirror(g,.4,.56,.3,c);
  for(const[x,z]of[[-.4,.6],[.4,.6],[-.4,-.6],[.4,-.6]])wheel(g,x,z)}

/* ---------- MOBIL POLISI: hitam-putih, lightbar merah-biru, garis emas ---------- */
function policeCar(g){const K='#1b1b1e',W='#f4f2ec';carBase(g,K,{top:W});
  vb(g,'polD',[[-.5,.43,.12,.33],[-.49,.437,.178,.33],[.3,.437,.178,.33],[.31,.43,.12,.33]],W);
  for(const s of[-1,1]){box(g,.006,.035,.8,'#d9a520',s*.44,.34,-.1,{edge:false,cs:false});vtext(g,'POLISI','rgba(0,0,0,0)','#1b1b1e',.32,.06,s*.442,.43,-.3,s*Math.PI/2)}
  box(g,.58,.05,.16,'#2b2420',0,.825,-.18,{edge:false});
  g.userData.siren=[glowBox(g,.24,.09,.15,'#ff2d2d',-.15,.855,-.18),glowBox(g,.24,.09,.15,'#2f6bff',.15,.855,-.18)];
  for(const s of[-1,1])box(g,.05,.22,.05,K,s*.16,.2,1.04,{edge:false});box(g,.4,.05,.05,K,0,.38,1.04,{edge:false});box(g,.4,.04,.05,K,0,.25,1.05,{edge:false});
  /* batch6: antena menempel di tutup bagasi (dulu melayang di belakang mobil) */add(CYL(.006,.006,.35,4),'#2b2420',g,.25,.49+.175,-.78,{edge:false,cs:false});box(g,.03,.015,.03,'#2b2420',.25,.49,-.78,{edge:false,cs:false})}

/* ---------- VAN / ANGKOT (seperti mobil van kartun) ---------- */
function vanBody(g,c,o={}){const s=o.s||1;g.scale.setScalar(s);
  vb(g,'van',[[-.99,.44,.38,.6,6],[-.965,.48,.44,.6,6],[.68,.48,.44,.6,6],[.84,.48,.41,.57,6],[.95,.475,.32,.47,6],[1.01,.45,.22,.39,6],[1.035,.38,.12,.37,6]],c);
  vb(g,'vanL',[[-1.0,.44,.06,.27,6],[-.98,.495,.11,.27,6],[1.0,.495,.11,.27,6],[1.04,.44,.06,.27,6]],'#9d9ca6');
  for(const sd of[-1,1]){for(let i=0;i<3;i++){const z=-.68+i*.5;add(BX(.02,.24,.42),vglass(),g,sd*.481,.76,z,{edge:false,cs:false,noink:true});vstreak(g,sd*.493,.76,z,.42,.22,sd*Math.PI/2)}
    box(g,.006,.03,1.75,'#e8892c',sd*.486,.5,-.05,{edge:false,cs:false});}
  {const ws=add(BX(.84,.34,.02),vglass(),g,0,.8,.9,{rx:-.62,edge:false,cs:false,noink:true});vstreak(g,0,.8,.915,.8,.3,0,-.62)}
  add(BX(.8,.26,.02),vglass(),g,0,.78,-.98,{edge:false,cs:false,noink:true});
  for(const sd of[-1,1]){vdisc(g,.075,'#d9d6cf',sd*.3,.43,1.04);vdisc(g,.058,'#fff6cf',sd*.3,.43,1.055,1);glowBox(g,.07,.05,.02,'#ffd34f',sd*.3,.33,1.05);glowBox(g,.1,.12,.03,'#d23b2e',sd*.4,.4,-1.0)}
  box(g,.32,.12,.03,'#3a3532',0,.38,1.04,{edge:false,cs:false});for(let i=0;i<3;i++)box(g,.3,.014,.035,'#a8a49c',0,.4+i*.032,1.042,{edge:false,cs:false});glowBox(g,.04,.04,.02,'#e8692c',0,.45,1.05);
  {const bm=box(g,.94,.08,.08,'#cfcac2',0,.17,1.05,{edge:false});bm.userData.ink=1;const br=box(g,.94,.08,.08,'#cfcac2',0,.17,-1.03,{edge:false});br.userData.ink=1}
  if(o.rack!==false){for(const x of[-.36,.36])box(g,.03,.03,1.3,'#3a3532',x,1.06,-.15,{edge:false,cs:false});for(let i=0;i<5;i++)box(g,.75,.02,.025,'#3a3532',0,1.08,-.75+i*.3,{edge:false,cs:false});
    if(Math.random()<.5)box(g,.4,.14,.35,'#c9a46b',.05,1.09,-.3)}
  {const n=String(1+Math.floor(Math.random()*9));for(const sd of[-1,1])vtext(g,n,'#c2417a','#ffffff',.1,.1,sd*.487,.55,.42,sd*Math.PI/2)}
  vplate(g,-1.03,.28);vmirror(g,.5,.75,.82,c);
  for(const[x,z]of[[-.44,.62],[.44,.62],[-.44,-.62],[.44,-.62]])wheel(g,x,z,.17,.15)}

/* ---------- TRUK BAK (kabin datar) ---------- */
function truckBody(g,c){const dk='#'+new THREE.Color(c).multiplyScalar(.75).getHexString(),lt='#'+new THREE.Color(c).lerp(new THREE.Color('#ffffff'),.35).getHexString();
  box(g,.8,.12,3.0,'#2f2f35',0,.22,-.2,{edge:false});
  vb(g,'trC',[[.74,.46,.38,.84,5],[.78,.53,.47,.84,5],[1.26,.53,.47,.84,5],[1.37,.52,.43,.8,5],[1.45,.5,.35,.75,5],[1.5,.46,.24,.7,5]],c);
  vb(g,'trB',[[1.3,.48,.06,.33,5],[1.34,.56,.1,.33,5],[1.58,.56,.1,.33,5],[1.62,.48,.06,.33,5]],'#a9a8b0','kilap');
  {const ws=add(BX(.88,.34,.02),vglass(),g,0,1.02,1.47,{rx:-.28,edge:false,cs:false,noink:true});vstreak(g,0,1.02,1.485,.86,.3,0,-.28);
    for(const sd of[-1,1]){add(BX(.02,.26,.3),vglass(),g,sd*.531,1.06,1.06,{edge:false,cs:false,noink:true});vstreak(g,sd*.542,1.06,1.06,.3,.24,sd*Math.PI/2);
      box(g,.006,.22,.006,'#2b2420',sd*.534,.66,.9,{edge:false,cs:false});const st=vtext(g,String(1+Math.floor(Math.random()*9)),'#f6f4ef','#2b2420',.12,.14,sd*.535,.72,1.1,sd*Math.PI/2)}}
  box(g,1.0,.025,.02,'#e3c04a',0,.58,1.505,{edge:false,cs:false});
  for(const sd of[-1,1]){box(g,.13,.13,.03,'#2b2420',sd*.32,.68,1.49,{edge:false,cs:false});vdisc(g,.05,'#fff6cf',sd*.32,.68,1.51,1);glowBox(g,.07,.04,.02,'#ffd34f',sd*.32,.8,1.47);vdisc(g,.04,'#fff3a0',sd*.42,.33,1.585,1)}
  box(g,.34,.16,.03,'#2b2420',0,.66,1.5,{edge:false,cs:false});for(let i=0;i<4;i++)box(g,.32,.014,.035,'#a8a49c',0,.6+i*.04,1.505,{edge:false,cs:false});
  box(g,.7,.04,.05,'#2b2420',0,1.32,1.12,{edge:false});for(let i=0;i<4;i++)vdisc(g,.04,'#ffd34f',-.24+i*.16,1.37,1.15,1);
  vmirror(g,.56,1.02,1.4,c);add(CYL(.04,.04,.9,8),'#2b2420',g,.36,.75,.7,{edge:false});
  /* bak */
  box(g,1.04,.08,2.2,'#3a3a40',0,.36,-.6);for(const sd of[-1,1]){box(g,.05,.3,2.2,c,sd*.5,.44,-.6);for(const y of[.52,.62])box(g,.012,.025,2.1,lt,sd*.527,y,-.6,{edge:false,cs:false})}
  box(g,1.04,.3,.05,c,0,.44,-1.7);box(g,1.04,.42,.06,dk,0,.44,.48);
  add(CYL(.09,.09,.42,10),'#c2412f',g,-.42,.3,.15,{rx:Math.PI/2,edge:false});
  if(Math.random()<.6){box(g,.36,.26,.32,'#c9a46b',(Math.random()-.5)*.4,.44,-.4-Math.random()*.6);if(Math.random()<.5)box(g,.3,.22,.3,'#b8925a',(Math.random()-.5)*.4,.44,-1.2)}
  glowBox(g,.12,.08,.03,'#d23b2e',-.4,.3,-1.73);glowBox(g,.12,.08,.03,'#d23b2e',.4,.3,-1.73);vplate(g,-1.74,.22);
  for(const[x,z]of[[-.48,1.05],[.48,1.05],[-.48,-1.0],[.48,-1.0],[-.48,-1.42],[.48,-1.42]])wheel(g,x,z,.2,.18)}

/* ---------- BUS SEKOLAH ---------- */
function schoolBus(g,c,big){const L=big?5.2:3.2,W=big?1.25:1.05,H=big?1.25:.95,hood=big?.8:.65,y0=.28,cy=y0+H/2,zb=L/2-hood;
  vb(g,'bus'+big,[[-L/2,W/2*.9,H/2*.88,cy,8],[-L/2+.05,W/2,H/2,cy,8],[zb,W/2,H/2,cy,8],[zb+.04,W/2*.92,H/2*.9,cy,8]],c);
  vb(g,'busH'+big,[[zb-.05,W*.4,H*.22,y0+H*.22,5],[zb+hood*.6,W*.42,H*.22,y0+H*.22,5],[L/2-.03,W*.4,H*.18,y0+H*.2,5],[L/2,W*.34,H*.12,y0+H*.2,5]],c);
  const wy=y0+H*.66,wh=H*.3,n=Math.floor((L-hood-.6)/.42);
  for(const sd of[-1,1]){for(let i=0;i<n;i++){const z=-L/2+.4+i*.42;add(BX(.02,wh,.32),MP('#2f3b44','kaca'),g,sd*(W/2+.004),wy,z,{edge:false,cs:false,noink:true})}
    for(const y of[y0+H*.3,y0+H*.22])box(g,.006,.03,L-hood-.1,'#1d1b1a',sd*(W/2+.006),y,-hood/2,{edge:false,cs:false});
    add(BX(.02,wh,.3),MP('#2f3b44','kaca'),g,sd*(W/2+.004),wy,zb-.25,{edge:false,cs:false,noink:true})}
  for(const sd of[-1,1]){add(BX(W*.42,wh*1.05,.02),MP('#2f3b44','kaca'),g,sd*W*.23,wy,zb+.045,{edge:false,cs:false,noink:true});vstreak(g,sd*W*.23,wy,zb+.06,W*.4,wh,0)}
  add(BX(W*.5,wh,.02),MP('#2f3b44','kaca'),g,0,wy,-L/2-.005,{edge:false,cs:false,noink:true});
  for(const sd of[-1,1]){glowBox(g,.1,.06,.03,'#ffb347',sd*W*.36,y0+H-.1,zb+.05);glowBox(g,.08,.05,.03,'#ff4d3d',sd*W*.2,y0+H-.1,zb+.05);glowBox(g,.1,.06,.03,'#ffb347',sd*W*.36,y0+H-.1,-L/2-.01);
    vdisc(g,.07,'#ff6b4a',sd*W*.34,y0+.3,-L/2-.012,1);vdisc(g,.06,'#fff6cf',sd*W*.3,y0+H*.25,L/2+.005,1)}
  box(g,W*.45,H*.22,.03,'#2b2420',0,y0+H*.1,L/2-.005,{edge:false,cs:false});for(let i=0;i<4;i++)box(g,W*.43,.014,.035,'#a8a49c',0,y0+H*.13+i*.045,L/2-.002,{edge:false,cs:false});
  {const b1=box(g,W*.9,.1,.1,'#2b2420',0,y0-.08,L/2+.03,{edge:false});b1.userData.ink=1;const b2=box(g,W*.95,.12,.08,'#2b2420',0,y0-.06,-L/2-.03,{edge:false});b2.userData.ink=1}
  vmirror(g,W/2,y0+H*.55,zb+.3,'#2b2420');vplate(g,-L/2-.075,y0);
  const r=big?.24:.19,wz=big?[L/2-.45,-L/2+.9,-L/2+1.35]:[L/2-.4,-L/2+.65];for(const z of wz)for(const x of[-W/2+.06,W/2-.06])wheel(g,x,z,r,.16);g.userData.len=L}

/* ---------- PENGGANTI vehicle() & busV() ---------- */
function vehicle(type){if(type!=='sedan'&&type!=='polisi'&&type!=='angkot'&&type!=='pickup'&&type!=='truk')return vehicle0(type);
  const g=new THREE.Group();g.userData.wheels=[];g.userData.len=type==='truk'||type==='angkot'?3.4:2;g.userData.job={sedan:'Pengusaha',angkot:'Sopir angkot',pickup:'Pedagang sayur',truk:'Sopir truk',polisi:'Polisi patroli'}[type];
  const c=VCOL||rp(VCOLS);
  if(type==='sedan')carBase(g,c);else if(type==='pickup')carBase(g,c,{pick:1});else if(type==='polisi')policeCar(g);
  else if(type==='angkot')vanBody(g,VCOL||rp(['#f2efe6','#2f7fb8','#e3b23c','#3f8a5e','#c2412f','#7b5ea7','#9fc8c0','#e8892c']),{});
  else truckBody(g,VCOL||rp(['#5fb8a2','#e8692c','#c2412f','#3f7fb5','#e3b23c','#7b5ea7','#8bbf5a','#d9d3c4']));
  if(g.userData.siren)g.userData.siren.forEach(m=>m.userData.keep=1);vehStyle(g,3);return g}
function busV2(){const g=new THREE.Group();g.userData.wheels=[];const r=Math.random(),c=rp(['#e3a72f','#2f7fd0','#c2412f','#3f8a5e','#7b5ea7','#e8692c','#f2efe6','#2fa3a0']);
  if(r<.7)schoolBus(g,c,r<.42);else{const s=1.12;vanBody(g,c,{s,rack:Math.random()<.5});g.userData.len=2.1*s}
  vehStyle(g,3);return g}

/* =================== MOTOR =================== */
/* tabung di antara dua titik */
const _up=new THREE.Vector3(0,1,0);
function seg(g,a,b,r1,r2,mat,o={}){const A=new THREE.Vector3(...a),Bv=new THREE.Vector3(...b),d=Bv.clone().sub(A),L=d.length();const m=add(CYL(r2,r1,q2(L)||.05,o.s||8),mat,g,(A.x+Bv.x)/2,(A.y+Bv.y)/2,(A.z+Bv.z)/2,{edge:false,cs:false,noink:o.noink});
  m.quaternion.setFromUnitVectors(_up,d.normalize());return m}
/* pengendara bergaya realistis (duduk) */
function rider(g,o={}){const jk=o.jk||rp(SHIRT),pn=o.pn||rp(PANTS),sk=o.sk||rp(SKIN),sy=o.sy||.5,sz=o.sz||-.12,hy=o.hy||.78,hz=o.hz||.3,MJ=MP(jk),MPn=MP(pn),MS=MP(sk,'kulit');
  add(SPH(.075,8),MPn,g,0,sy+.04,sz,{edge:false,cs:false}).scale.set(1.15,.7,1);
  for(const s of[-1,1]){seg(g,[s*.055,sy+.04,sz],[s*.075,sy+.06,sz+.24],.045,.04,MPn);seg(g,[s*.075,sy+.06,sz+.24],[s*.085,.22,sz+.3],.036,.03,MPn);
    const sh=add(SPH(.032,6),MP('#2b2420','kilap'),g,s*.085,.2,sz+.33,{edge:false,cs:false});sh.scale.set(.8,.6,1.5)}
  const tz=sz+.05+(o.lean||.08),t=seg(g,[0,sy+.08,sz],[0,sy+.36,tz],.09,.11,MJ);t.scale.z=.7;
  add(SPH(.105,8,.5),MJ,g,0,sy+.35,tz,{edge:false,cs:false}).scale.set(1.05,.4,.7);
  for(const s of[-1,1]){const S=[s*.11,sy+.33,tz],H=[s*.17,hy,hz],E=[s*.15,(S[1]+hy)/2-.03,(tz+hz)/2-.02];seg(g,S,E,.035,.032,MJ);seg(g,E,H,.03,.026,o.short?MS:MJ);add(SPH(.026,6),MS,g,H[0],H[1],H[2],{edge:false,cs:false})}
  seg(g,[0,sy+.36,tz],[0,sy+.41,tz+.005],.028,.026,MS);const hy2=sy+.47;const hd=add(headGeo('headm',false),MS,g,0,hy2,tz+.01,{edge:false,cs:false});
  if(o.hm){const h=add(SPH(.078,10,.62),MP(o.hm,'kilap'),g,0,hy2+.008,tz,{edge:false,cs:false});h.rotation.x=-.2;const v=add(SPH(.08,10,.22),MP('#2f3b44','kaca'),g,0,hy2,tz+.005,{edge:false,cs:false,noink:true});v.rotation.x=1.15}
  else add(headGeo('hairm',false,1.1,{tl:Math.PI*.5,tilt:-.5}),MP(rp(HAIRC),'kilap'),g,0,hy2,tz+.01,{edge:false,cs:false})}
const rimDisc=(g,r,c,x,y,z)=>add(CYL(r,r,.015,12),MP(c,'kilap'),g,x,y,z,{rz:Math.PI/2,edge:false,cs:false,noink:true});

/* café racer preman (varian 0) & scrambler (varian 1) */
function premanBike(g,v,c){c=c||'#c8382c';const dk='#'+new THREE.Color(c).multiplyScalar(.55).getHexString();
  if(v===0){wheel(g,0,.42,.17,.12,c);wheel(g,0,-.42,.17,.12,c);
    vb(g,'crT',[[-.14,.05,.04,.5,3],[-.08,.11,.11,.5,3],[.1,.125,.13,.51,3],[.25,.1,.1,.53,3],[.3,.04,.04,.54,3]],c);
    vb(g,'crS',[[-.12,.06,.04,.52,4],[-.24,.065,.045,.54,4],[-.38,.05,.07,.6,4],[-.43,.025,.05,.63,4]],dk);
    box(g,.27,.13,.28,'#56565e',0,.36,.02).userData.ink=1;add(CYL(.09,.09,.2,10),M('#a9a8a2'),g,0,.3,.04,{rz:Math.PI/2,edge:false});
    for(let i=0;i<4;i++)box(g,.22,.012,.12,'#7d7c78',0,.38+i*.025,.12,{edge:false,cs:false});
    seg(g,[.08,.3,.16],[.1,.16,.02],.04,.04,MP('#e0927e'));seg(g,[.1,.16,.02],[.1,.18,-.3],.035,.035,MP('#e0927e'));
    for(const s of[-1,1]){seg(g,[s*.07,.6,.34],[s*.07,.3,.41],.026,.026,MP('#7ec0b5'));seg(g,[s*.07,.3,.41],[s*.07,.17,.43],.03,.03,MP('#e3b23c'));box(g,.02,.04,.42,'#56565e',s*.08,.2,-.2,{edge:false,cs:false})}
    box(g,.34,.025,.03,'#2b2420',0,.64,.33,{edge:false,cs:false});for(const s of[-1,1]){box(g,.07,.06,.06,'#2b2420',s*.05,.6,.42,{edge:false,cs:false});vdisc(g,.022,'#fff3c4',s*.05,.6,.455,1)}
    vtext(g,'42','rgba(0,0,0,0)','#2b2420',.1,.05,0,.63,.02,0).rotation.x=-Math.PI/2}
  else{wheel(g,0,.42,.16,.09,'#3a3a3a');wheel(g,0,-.42,.16,.09,'#3a3a3a');
    vb(g,'scT',[[.0,.04,.03,.55,3],[.05,.09,.07,.56,3],[.24,.1,.08,.58,3],[.32,.06,.05,.58,3],[.35,.02,.02,.58,3]],c,'cat');
    for(const s of[-1,1])vtext(g,'★','rgba(0,0,0,0)','#ffffff',.08,.08,s*.101,.57,.17,s*Math.PI/2);
    box(g,.2,.06,.44,'#9a5a2e',0,.55,-.18).userData.ink=1;box(g,.21,.15,.16,c,0,.42,-.14).userData.ink=1;
    box(g,.18,.17,.2,'#b8b6b0',0,.32,.08).userData.ink=1;box(g,.16,.08,.18,'#3a3a3e',0,.22,.06,{edge:false});
    seg(g,[0,.58,.36],[0,.3,.2],.02,.02,MP('#9a9aa0','kilap'));seg(g,[0,.3,.2],[0,.25,-.1],.02,.02,MP('#9a9aa0','kilap'));
    for(const s of[-1,1]){seg(g,[s*.06,.72,.32],[s*.06,.16,.43],.022,.022,MP('#c9c7c2','kilap'));box(g,.02,.03,.42,'#9a9aa0',s*.08,.22,-.22,{edge:false,cs:false})}
    seg(g,[.1,.28,.12],[.12,.18,.0],.025,.025,MP('#8f8e8a','kilap'));seg(g,[.12,.18,.0],[.12,.2,-.5],.025,.025,MP('#8f8e8a','kilap'));
    for(const s of[-1,1]){seg(g,[s*.06,.72,.32],[s*.12,.8,.28],.014,.014,MP('#c9c7c2','kilap'));seg(g,[s*.12,.8,.28],[s*.24,.8,.24],.014,.014,MP('#c9c7c2','kilap'));box(g,.06,.03,.03,'#c8382c',s*.22,.8,.24,{edge:false,cs:false})}
    add(CYL(.055,.055,.03,6),glow('#ffd34f'),g,0,.63,.42,{rx:Math.PI/2,edge:false,cs:false,noink:true})}
  glowBox(g,.06,.04,.03,'#d23b2e',0,.5,-.45)}

/* bagger hitam khusus mafia */
function mafiaBike(g){const K='#1c1c20',CR='#e6e2d6',CH='#d9d6cf';wheel(g,0,.44,.16,.12,CH);wheel(g,0,-.44,.16,.12,CH);
  vb(g,'bgF',[[.24,.05,.03,.3,4],[.3,.1,.09,.29,4],[.44,.1,.11,.27,4],[.58,.09,.07,.22,4],[.63,.04,.03,.18,4]],K);
  vb(g,'bgR',[[-.66,.05,.04,.36,4],[-.6,.17,.15,.36,4],[-.3,.18,.19,.35,4],[-.02,.15,.17,.36,4],[.1,.08,.08,.42,4]],K);
  vb(g,'bgT',[[-.02,.05,.04,.56,3],[.04,.12,.1,.57,3],[.26,.13,.11,.58,3],[.36,.08,.07,.6,3],[.4,.03,.03,.6,3]],K);
  for(const s of[-1,1]){const p=add(SPH(.1,10),MP(CR),g,s*.1,.58,.17,{edge:false,cs:false,noink:true});p.scale.set(.25,.6,1.2);for(let i=0;i<3;i++)box(g,.02,.025,.16,'#3a3a40',s*.13,.26+i*.05,.12,{edge:false,cs:false})}
  add(SPH(.08,10,.5),MP('#7a4a2a','kilap'),g,0,.6,-.1,{edge:false,cs:false}).scale.set(1.2,.5,1.8);
  add(CYL(.06,.07,.34,10),MP(K),g,0,.55,.42,{rx:.3,edge:false,cs:false});vdisc(g,.07,'#bdb8ae',0,.66,.5);vdisc(g,.055,'#f2e6c0',0,.66,.515,1);
  for(const s of[-1,1]){vdisc(g,.022,'#ff9a2e',s*.11,.52,.56,1);seg(g,[s*.15,.18,.12],[s*.18,.17,-.66],.03,.03,MP(CH,'kilap'),{s:10});rimDisc(g,.06,CH,s*.17,.28,-.05)}
  for(const s of[-1,1]){seg(g,[s*.04,.7,.4],[s*.14,.8,.34],.014,.014,MP(CH,'kilap'));seg(g,[s*.14,.8,.34],[s*.27,.79,.26],.014,.014,MP(CH,'kilap'));box(g,.07,.03,.03,'#1c1c20',s*.28,.79,.25,{edge:false,cs:false})}
  vdisc(g,.035,'#ff3b30',0,.42,-.665,1)}

/* skuter (ojol hijau + box, atau warga warna lain) */
function scooter(g,c,withBox){const CH='#cfcac2';g.userData.skuter=c;/* 70-npc-baru: skuter warga → Vespa GLB berwarna */wheel(g,0,.38,.12,.1,'#c9c4bc');wheel(g,0,-.36,.12,.1,'#c9c4bc');
  vb(g,'skFl',[[-.06,.08,.02,.22,6],[-.04,.1,.04,.22,6],[.16,.1,.04,.22,6],[.18,.08,.02,.22,6]],c);
  vb(g,'skSh',[[.12,.08,.16,.42,4],[.18,.12,.24,.45,4],[.27,.11,.23,.45,4],[.31,.06,.16,.44,4]],c);
  vb(g,'skFf',[[.27,.05,.03,.2,4],[.33,.08,.06,.19,4],[.45,.07,.05,.16,4],[.5,.03,.02,.14,4]],c);
  vb(g,'skRb',[[-.5,.04,.03,.33,4],[-.44,.12,.11,.33,4],[-.22,.14,.14,.33,4],[-.04,.12,.12,.32,4],[.02,.06,.06,.3,4]],c);
  vb(g,'skSe',[[-.4,.05,.02,.49,6],[-.36,.1,.035,.5,6],[-.04,.1,.035,.5,6],[0,.05,.02,.49,6]],'#2b2420','kilap');
  seg(g,[0,.6,.29],[0,.78,.27],.035,.04,MP(c));vdisc(g,.05,'#e8e2d0',0,.78,.315);vdisc(g,.038,'#fff3c4',0,.78,.325,1);
  box(g,.34,.025,.025,CH,0,.8,.26,{edge:false,cs:false});for(const s of[-1,1]){box(g,.06,.03,.03,'#3a3a3a',s*.19,.8,.26,{edge:false,cs:false});seg(g,[s*.08,.8,.26],[s*.13,.92,.24],.008,.008,MP(CH));add(SPH(.035,8),MP('#3a3a3a','kilap'),g,s*.13,.94,.24,{edge:false,cs:false}).scale.z=.5}
  glowBox(g,.07,.04,.03,'#d23b2e',0,.36,-.5);
  if(withBox){vb(g,'skBx',[[-.66,.14,.13,.72,8],[-.64,.17,.16,.72,8],[-.32,.17,.16,.72,8],[-.3,.14,.13,.72,8]],c);box(g,.35,.012,.35,'#1d6b3c',0,.83,-.48,{edge:false,cs:false});for(const s of[-1,1])box(g,.04,.05,.02,'#2b2420',s*.08,.8,-.31,{edge:false,cs:false})}}

/* ---- pengganti motor(), motorP(), + motor mafia & motor parkir ---- */
/* pengendara ojol & preman dibuat di grup sendiri (digabung terpisah) supaya bisa diganti model GLB yang duduk & pegang stang (57-npc-glb) */
function riderPisah(g,key,o){const r=new THREE.Group();rider(r,o);r.userData.inkAll=1;mergeGroup(r);r.userData.keepTree=1;g.add(r);g.userData.kgRider={r,key,I:null}}
function motor(){const g=new THREE.Group();g.userData.wheels=[];const r=R();
  if(r<.5){scooter(g,'#2f9e5b',R()<.7);riderPisah(g,'gojek',{jk:'#2f9e5b',hm:'#2f9e5b',sy:.52,sz:-.16,hy:.8,hz:.24});g.userData.ojol=true}
  else if(r<.78){premanBike(g,R()<.5?0:1,rp(['#c8382c','#c8382c','#2b2420','#3a5a8a','#5a6b3a']));riderPisah(g,'preman',{jk:rp(['#1d1b1a','#2b2420','#3a3532','#4a3b30','#5a2a22']),hm:R()<.4?null:rp(['#1d1b1a','#7a1f1f']),sy:.52,sz:-.14,hy:.66,hz:.3,lean:.14});g.userData.preman=true}
  else{scooter(g,rp(['#c2412f','#3f7fb5','#e9e4d8','#e3b23c','#7b5ea7','#2b2420','#e88aa0']),false);rider(g,{hm:rp(['#2b2420','#c2412f','#e9e4d8','#3f7fb5']),sy:.52,sz:-.16,hy:.8,hz:.24,short:R()<.5})}
  vehStyle(g,3);return g}
KINDS.m[0]=motor;
function motorP(){const g=new THREE.Group();g.userData.wheels=[];g.userData.len=1.15;g.userData.hw=.24;premanBike(g,0,'#c8382c');vehStyle(g,3);return g}
function motorMafia(){const g=new THREE.Group();g.userData.wheels=[];g.userData.len=1.35;g.userData.hw=.26;mafiaBike(g);vehStyle(g,3);return g}
function parkedMotor(){const g=new THREE.Group();g.userData.wheels=[];g.userData.len=1.15;g.userData.hw=.24;const r=Math.random();
  if(r<.35){scooter(g,'#2f9e5b',Math.random()<.6);g.userData.ojolP=1/* Gojek parkir → Vespa (64) */}else if(r<.7)scooter(g,rp(['#c2412f','#3f7fb5','#e9e4d8','#e3b23c','#7b5ea7','#2b2420','#e88aa0']),false);else{premanBike(g,Math.random()<.5?0:1);g.userData.parkirLama=1/* parkir → Vespa (101) */}
  vehStyle(g,3);return g}

/* =================== TRUK DAMKAR =================== */
function damkarTruck(){const g=new THREE.Group();g.userData.wheels=[];g.userData.len=3.8;const RD='#d22a24',WH='#f4f2ec',GR='#b8b7b4',CH='#d9d6cf';
  box(g,.9,.14,3.6,'#2f2f35',0,.26,0,{edge:false});
  vb(g,'dmC',[[.85,.52,.48,.84,6],[.9,.565,.54,.84,6],[1.76,.565,.54,.84,6],[1.86,.55,.5,.82,6],[1.92,.52,.42,.8,6]],RD);
  vb(g,'dmW',[[.89,.53,.15,1.2,6],[.92,.575,.2,1.2,6],[1.78,.575,.2,1.2,6],[1.87,.55,.17,1.18,6],[1.91,.5,.12,1.16,6]],WH);
  vb(g,'dmB',[[-1.92,.53,.48,.8,8],[-1.88,.565,.52,.8,8],[.48,.565,.52,.8,8],[.52,.53,.48,.8,8]],RD);
  for(const sd of[-1,1]){add(BX(.42,.32,.02),MP('#2f3b44','kaca'),g,sd*.22,1.13,1.915,{rx:-.08,edge:false,cs:false,noink:true});vstreak(g,sd*.22,1.13,1.928,.4,.3,0,-.08)}
  box(g,.04,.34,.03,WH,0,1.13,1.915,{edge:false,cs:false});
  for(const sd of[-1,1]){for(const z of[1.02,1.32,1.63]){add(BX(.02,.28,.24),MP('#2f3b44','kaca'),g,sd*.572,1.12,z,{edge:false,cs:false,noink:true});vstreak(g,sd*.584,1.12,z,.24,.26,sd*Math.PI/2)}
    for(const z of[1.17,1.48])box(g,.006,.5,.006,'#3a3a40',sd*.574,.62,z,{edge:false,cs:false});
    box(g,.006,.03,3.7,WH,sd*.57,.82,0,{edge:false,cs:false});box(g,.006,.012,3.7,WH,sd*.57,.76,0,{edge:false,cs:false});
    /* pintu kompartemen rol */
    for(const[z,w]of[[-1.5,.7],[-.75,.7],[0,.62]]){box(g,.014,.62,w,WH,sd*.568,.42,z,{edge:false,cs:false});box(g,.02,.56,w-.06,GR,sd*.572,.45,z,{edge:false,cs:false});for(let i=0;i<9;i++)box(g,.024,.008,w-.08,'#8f8e8a',sd*.575,.48+i*.06,z,{edge:false,cs:false});
      box(g,.03,.3,.015,'#c9c7c2',sd*.585,.62,z+w/2-.06,{edge:false,cs:false})}
    /* panel pompa */
    box(g,.06,.92,.34,GR,sd*.54,.32,.68).userData.ink=1;box(g,.02,.5,.26,'#2b2b30',sd*.575,.55,.68,{edge:false,cs:false});
    for(let i=0;i<6;i++)rimDisc(g,.022,i%2?'#f4f2ec':'#d9d6cf',sd*.588,.62+Math.floor(i/2)*.1,.6+(i%2)*.16);
    box(g,.08,.08,.1,'#3a3a40',sd*.6,.28,.68,{edge:false,cs:false});
    vmirror(g,.6,1.15,1.78,'#2b2420')}
  /* depan */
  box(g,.4,.32,.03,'#2b2420',0,.5,1.92,{edge:false,cs:false});for(let i=0;i<6;i++)box(g,.38,.016,.04,CH,0,.53+i*.045,1.925,{edge:false,cs:false});
  for(const sd of[-1,1]){vdisc(g,.07,CH,sd*.36,.66,1.9);vdisc(g,.055,'#fff6cf',sd*.36,.66,1.915,1);glowBox(g,.07,.05,.02,'#ffb347',sd*.36,.53,1.91);glowBox(g,.07,.05,.02,'#d23b2e',sd*.46,.53,1.91)}
  box(g,1.16,.06,.02,WH,0,.43,1.93,{edge:false,cs:false});
  {const b=box(g,1.18,.14,.3,RD,0,.24,2.04);b.userData.ink=1;box(g,1.1,.02,.26,GR,0,.38,2.04,{edge:false,cs:false});box(g,1.18,.03,.02,WH,0,.33,2.195,{edge:false,cs:false})}
  /* atap: lightbar, klakson, tangga */
  box(g,.74,.06,.16,'#2b2420',0,1.42,1.62,{edge:false});box(g,.12,.05,.14,'#f4f2ec',0,1.47,1.62,{edge:false});
  g.userData.siren=[glowBox(g,.28,.09,.15,'#ff2d2d',-.22,1.45,1.62),glowBox(g,.28,.09,.15,'#2f6bff',.22,1.45,1.62)];
  for(const sd of[-1,1]){seg(g,[sd*.3,1.42,1.3],[sd*.3,1.48,1.42],.025,.05,MP('#1d1b1a'));add(CYL(.005,.005,.3,4),'#2b2420',g,sd*.38,1.55,1.2,{edge:false,cs:false})}
  box(g,.9,.12,2.2,'#8f8e8a',0,1.32,-.7,{edge:false});
  for(const x of[-.3,.3])for(const y of[1.48,1.6]){box(g,.03,.03,2.3,CH,x,y,-.7,{edge:false,cs:false})}
  for(let i=0;i<12;i++){const z=-1.75+i*.19;box(g,.6,.02,.02,CH,0,1.48,z,{edge:false,cs:false});box(g,.6,.02,.02,CH,0,1.6,z,{edge:false,cs:false})}
  for(const z of[-1.75,.35])for(const x of[-.3,.3])box(g,.025,.16,.025,CH,x,1.42,z,{edge:false,cs:false});
  /* belakang */
  for(const sd of[-1,1]){glowBox(g,.1,.08,.02,'#d23b2e',sd*.42,1.18,-1.93);glowBox(g,.1,.08,.02,'#ffb347',sd*.3,1.18,-1.93);glowBox(g,.1,.08,.02,'#d23b2e',sd*.42,.42,-1.93);box(g,.02,.5,.02,CH,sd*.3,.7,-1.94,{edge:false,cs:false})}
  box(g,1.0,.08,.22,GR,0,.24,-2.0).userData.ink=1;box(g,1.1,.03,.02,WH,0,.82,-1.93,{edge:false,cs:false});
  for(const[x,z]of[[-.52,1.35],[.52,1.35],[-.52,-.95],[.52,-.95],[-.52,-1.42],[.52,-1.42]])wheel(g,x,z,.24,.17);
  g.userData.siren.forEach(m=>m.userData.keep=1);vehStyle(g,3);return g}

/* =================== KAPAL NELAYAN, PERAHU DAYUNG, JET SKI, PESAWAT AMFIBI =================== */
/* tiap kapal nelayan dapat kombinasi cat acak: atap kabin, bibir lambung, dan pita lambung */
const FBTH=[{r:'#e98a2c',w:'#c98a4e',b:'#1f4f7a'},{r:'#2f7fb8',w:'#f1eee6',b:'#1f4f7a'},{r:'#c2412f',w:'#f1eee6',b:'#7a2a2a'},{r:'#3f8a5e',w:'#e6d9b8',b:'#2a6e5a'},{r:'#7b5ea7',w:'#e6e3dc',b:'#3b2f5e'},{r:'#2b9fa3',w:'#f1eee6',b:'#1d5f6b'},{r:'#e3b23c',w:'#2f7fb8',b:'#1f4f7a'},{r:'#f1eee6',w:'#c2412f',b:'#7a2a2a'},{r:'#e86aa0',w:'#f1eee6',b:'#2a6e5a'}];
function fishBoat(g){const TH=rp(FBTH),W=TH.w,BL=TH.b;
  const R=[[-1.62,.3,.18,.02,3],[-1.5,.42,.24,0,3],[-.8,.47,.26,-.02,3],[.3,.46,.26,-.02,3],[1.0,.38,.27,.02,3],[1.45,.2,.27,.08,3],[1.7,.04,.24,.14,3]];
  vb(g,'fbW',R.map(([z,hw,hh,cy,n])=>[z,hw*.99,hh*.62,cy-.1,n]),'#e6e3dc');
  vb(g,'fbB',R.map(([z,hw,hh,cy,n])=>[z,hw*1.005,hh*.55,cy+.08,n]),BL);
  vb(g,'fbR',R.map(([z,hw,hh,cy,n])=>[z,hw*1.03+.01,.03,cy+.25,n]),W,'kilap');
  vb(g,'fbD',R.map(([z,hw,hh,cy,n])=>[z,Math.max(.01,hw*.93-.02),.02,cy+.22,n]),'#dca06a');
  for(const z of[.35,.85])box(g,.84,.04,.12,'#a86c3a',0,.24,z,{edge:false,cs:false});
  /* kabin */
  box(g,.62,.42,.52,'#f1eee6',0,.22,-.7).userData.ink=1;box(g,.64,.05,.54,TH.w,0,.3,-.7,{edge:false,cs:false});
  add(BX(.5,.16,.02),MP('#2f3b44','kaca'),g,0,.5,-.43,{edge:false,cs:false,noink:true});for(const s of[-1,1])add(BX(.02,.16,.36),MP('#2f3b44','kaca'),g,s*.312,.5,-.7,{edge:false,cs:false,noink:true});
  {const r=box(g,.8,.05,.72,TH.r,0,.64,-.66);r.userData.ink=1;r.rotation.x=-.08}
  add(CYL(.065,.065,.14,10),MP('#2b3550','kilap'),g,.05,.8,-.62,{rx:Math.PI/2,edge:false,cs:false});vdisc(g,.05,'#f2f6ff',.05,.8,-.54,1);
  add(new THREE.TorusGeometry(.085,.022,6,12),MP('#e5392e'),g,-.17,.7,-.85,{rx:Math.PI/2,edge:false,cs:false});
  /* tiang bendera, antena, rangka A, tali */
  seg(g,[-.26,.3,-1.05],[-.26,1.45,-1.05],.014,.014,MP('#9a9aa0','kilap'));{const f=new THREE.Mesh(new THREE.PlaneGeometry(.28,.2),MP('#d22a24','baju',{ds:true}));f.position.set(-.26,1.35,-1.2);f.rotation.y=Math.PI/2;g.add(f)}
  seg(g,[.3,.3,-1.45],[.33,1.2,-1.52],.008,.01,MP('#7d7c78'));
  for(const s of[-1,1])seg(g,[s*.3,.25,1.0],[0,1.55,1.28],.016,.016,MP('#a9a8a2','kilap'));box(g,.07,.08,.07,'#8a5a35',0,1.55,1.28,{edge:false,cs:false});
  seg(g,[0,1.55,1.28],[-.26,1.4,-1.05],.006,.006,MP('#a8784a'));
  add(CYL(.1,.1,.2,10),MP('#5fa8c8'),g,.18,.34,-.15,{edge:false,cs:false,ink:true});add(CYL(.07,.07,.14,8),MP('#3f6b3a'),g,.32,.31,-.3,{edge:false,cs:false});
  for(const[x,z]of[[.49,.65],[.48,-.15],[.47,-.95],[-.49,.3],[-.48,-.6]])add(SPH(.07,8),MP('#e03fa0','kilap'),g,x,0,z,{edge:false,cs:false,ink:true});
  g.userData.y0=-.22}
function rowBoat(g){const W=rp(['#8a5a35','#8a5a35','#2f7fb8','#c2412f','#3f8a5e','#e3b23c','#f1eee6','#2b9fa3']);
  const R=[[-1.22,.03,.05,.14,3],[-1.1,.18,.16,.05,3],[-.6,.36,.2,0,3],[.4,.38,.2,0,3],[.95,.24,.18,.05,3],[1.22,.03,.06,.14,3]];
  vb(g,'rbH',R,W);vb(g,'rbI',R.map(([z,hw,hh,cy,n])=>[z,Math.max(.01,hw*.9-.02),.02,cy+.17,n]),'#5e3a20');
  for(const z of[-.5,.1,.6])box(g,.66,.04,.16,'#9b6b43',0,.12,z,{edge:false,cs:false});
  for(const z of[-1.22,1.22])box(g,.05,.16,.05,W,0,.16,z,{edge:false,cs:false}).userData.ink=1;
  /* batch3: dayung tetap di sampan dihapus, nelayan sudah memegang dayung sendiri */
  g.userData.y0=-.12}
/* pose jongkok: paha naik ke depan, lutut menekuk penuh (lutut diatur otomatis), badan condong */
function crouch(p){const L=p.userData.limbs;if(!L)return;L.lL.rotation.x=L.lR.rotation.x=-2.2;L.lL.rotation.z=.18;L.lR.rotation.z=-.18;L.aL.rotation.x=L.aR.rotation.x=-.7;L.body.rotation.x=.25}
function boatman(g,y,z){const p=person({shirt:rp(['#3f7fb5','#8a6a44','#f6efe1','#3f8a5e','#c2412f','#2b2420']),type:.45});p.userData.kgSembunyi=[add(CONE(.13,.07,10),MP('#d8c08a'),p.userData.limbs.body,0,1.0,0,{edge:false,cs:false,ink:true})];p.userData.nelayan=1;if(typeof kgNpc==='function')kgNpc(p,'nelayan');/* 55-pemain-glb: model nelayan.glb */
  p.position.set(0,y,z);p.scale.setScalar(.95);crouch(p);p.userData.keep=1;g.add(p);return p}
const _boat0=boat;
boat=function(type){if(type!=='motor'&&type!=='jukung')return _boat0(type);const g=new THREE.Group();if(type==='motor')fishBoat(g);else rowBoat(g);g.userData.btype=type;mergeGroup(g);if(type==='jukung')boatman(g,-.22,-.15);return g};
/* ganti kapal lama yang dibuat sebelum file ini dimuat */
boats.forEach(b=>{const t=b.userData.btype;if(t!=='motor'&&t!=='jukung')return;while(b.children.length)b.remove(b.children[0]);const n=boat(t);while(n.children.length)b.add(n.children[0]);b.userData.y0=n.userData.y0;b.position.y=n.userData.y0});

let _jsk=0;
function speedboat(){const g=new THREE.Group(),c=(_jsk++%2)?'#d8342c':'#3b8fd6';g.scale.setScalar(1.25);
  vb(g,'jsH',[[-.82,.24,.08,.02,4],[-.72,.32,.13,.02,4],[.4,.32,.13,.02,4],[.75,.22,.1,.04,4],[.92,.05,.04,.08,3]],'#3a3a40');
  vb(g,'jsT',[[-.8,.26,.06,.2,4],[-.62,.31,.11,.21,4],[.2,.31,.11,.21,4],[.62,.22,.09,.22,4],[.88,.05,.03,.22,3]],'#f4f2ec');
  vb(g,'jsS',[[-.79,.27,.035,.15,4],[-.62,.316,.04,.15,4],[.2,.316,.04,.15,4],[.62,.226,.035,.16,4],[.86,.06,.02,.17,3]],c);
  vb(g,'jsSe',[[-.74,.07,.02,.36,6],[-.68,.13,.06,.37,6],[-.12,.13,.06,.37,6],[-.04,.08,.03,.36,6]],'#3a3a40','kilap');
  vb(g,'jsC',[[-.02,.05,.03,.36,4],[.12,.16,.1,.36,4],[.42,.12,.07,.31,4],[.6,.04,.02,.27,4]],'#f4f2ec');
  seg(g,[0,.4,.06],[0,.58,0],.03,.035,MP('#3a3a40'));seg(g,[-.22,.6,-.02],[.22,.6,-.02],.014,.014,MP('#cfcac2','kilap'));
  for(const s of[-1,1])add(CYL(.026,.026,.08,8),MP(c,'kilap'),g,s*.24,.6,-.02,{rz:Math.PI/2,edge:false,cs:false});
  vehStyle(g,3);g.userData.wake={visible:false};return g}

function amphibPlane(){const g=new THREE.Group(),Y='#f2c230',WH='#f4f2ec',BL='#36b8e6',CH='#d9d6cf';
  const F=[[-2.6,.05,.07,.28,4],[-2.2,.15,.18,.2,4],[-1.0,.32,.4,.06,5],[.6,.38,.48,0,5],[1.5,.36,.43,-.02,5],[2.0,.27,.3,-.05,5],[2.22,.1,.12,-.05,4]];
  vb(g,'apY',F,Y);vb(g,'apW',F.map(([z,hw,hh,cy,n])=>[z,hw*1.012,hh*.55,cy-hh*.48,n]),WH);vb(g,'apB',F.map(([z,hw,hh,cy,n])=>[z,hw*1.02,hh*.09,cy-hh*.05,n]),BL);
  for(const s of[-1,1]){add(BX(.02,.22,.55),MP('#2f3b44','kaca'),g,s*.385,.2,1.15,{edge:false,cs:false,noink:true});vstreak(g,s*.395,.2,1.15,.5,.2,s*Math.PI/2);vtext(g,'TANJUNG AIR','rgba(0,0,0,0)','#ffffff',1.1,.2,s*.4,-.12,-.6,s*Math.PI/2)}
  add(BX(.5,.22,.02),MP('#2f3b44','kaca'),g,0,.3,1.72,{rx:-.5,edge:false,cs:false,noink:true});
  {const w=box(g,7.0,.1,1.0,Y,0,.5,.6);w.userData.ink=1;box(g,7.02,.05,.18,WH,0,.56,1.02,{edge:false,cs:false})}
  for(const s of[-1,1]){seg(g,[s*1.7,.5,.65],[s*.36,-.2,.65],.04,.04,MP(WH));box(g,.12,.08,.34,Y,s*.38,.0,1.85,{edge:false})}
  {const fin=box(g,.08,.95,.7,Y,0,.2,-2.42);fin.userData.ink=1;fin.rotation.x=-.25;box(g,2.0,.06,.5,Y,0,.22,-2.45).userData.ink=1}
  for(const s of[-1,1]){vb(g,'apF',[[-1.75,.04,.04,-1.05,4],[-1.55,.18,.13,-1.05,4],[1.2,.2,.14,-1.05,4],[1.7,.13,.09,-1.0,4],[1.88,.03,.03,-.95,4]],WH).position.x=s*1.1;
    vb(g,'apFb',[[-1.7,.05,.02,-.93,4],[-1.5,.19,.025,-.93,4],[1.2,.21,.025,-.93,4],[1.65,.14,.02,-.95,4],[1.85,.03,.01,-.95,4]],BL).position.x=s*1.1;
    for(const z of[-.6,.9])seg(g,[s*1.1,-.92,z],[s*.3,-.3,z],.035,.035,MP(CH,'kilap'))}
  for(const z of[-.6,.9])seg(g,[-1.1,-.92,z],[1.1,-.92,z],.025,.025,MP(CH,'kilap'));
  const pr=new THREE.Group();pr.position.set(0,0,2.42);pr.userData.keep=1;g.add(pr);add(CONE(.12,.25,10),MP(CH,'kilap'),pr,0,0,0,{rx:Math.PI/2,edge:false});
  for(let i=0;i<3;i++){const b=box(pr,.07,.75,.02,'#1d1b1a',0,0,.02,{edge:false,cs:false});b.position.set(Math.sin(i*2.094)*.37,Math.cos(i*2.094)*.37,.02);b.rotation.z=-i*2.094}
  g.userData.prop=pr;vehStyle(g,3);return g}

/* motor parkir acak di pinggir jalan, satu per satu */
function roadsideMotors(n){const E=EDGES.filter(e=>!e.out&&e.len>12),placed=[];let tries=0;
  while(placed.length<n&&tries++<400){const e=E[Math.floor(Math.random()*E.length)],s=5+Math.random()*(e.len-10),sd=Math.random()<.5?1:-1,P=posAt(e,1,s,sd*1.32),Q=posAt(e,1,s+.6,sd*1.32);
    if(Object.values(ND).some(q=>Math.hypot(q[0]-P[0],q[1]-P[1])<5))continue;if(RIV.some(q=>(q[0]-P[0])**2+(q[1]-P[1])**2<12))continue;if(placed.some(q=>Math.hypot(q[0]-P[0],q[1]-P[1])<7))continue;
    if(B.some(b=>b.R&&dRect(b.R,P[0],P[1])<.15))continue;
    const m=parkedMotor();m.position.set(P[0],.04,P[1]);m.rotation.y=Math.atan2(Q[0]-P[0],Q[1]-P[1])+(Math.random()<.5?Math.PI:0);world.add(m);placed.push(P)}}

/* =================== KAPAL KONTAINER =================== */
function containerShip(g){const R=[[-4.0,.82,.56,.6,4],[-3.8,1.06,.6,.6,4],[2.0,1.1,.6,.6,4],[3.2,.86,.6,.62,4],[3.85,.38,.58,.66,3],[4.12,.08,.5,.7,3]];
  vb(g,'csD',R.map(([z,hw,hh,cy,n])=>[z,hw*1.004,hh*.5,cy-hh*.5,n]),'#3d2f5c');
  vb(g,'csM',R.map(([z,hw,hh,cy,n])=>[z,hw,hh*.62,cy+hh*.2,n]),'#b48aa6');
  vb(g,'csR',R.map(([z,hw,hh,cy,n])=>[z,hw*1.012+.01,.07,cy+hh*.9,n]),'#d9e8e2');
  vb(g,'csK',R.map(([z,hw,hh,cy,n])=>[z,Math.max(.02,hw*.94-.03),.02,cy+hh*.93,n]),'#8f8b98');
  const CC=['#f2994a','#e8494a','#b07a5a','#a888a8','#f5b041','#e8494a','#f2994a'];
  for(const z of[-1.55,-.1,1.35])for(const x of[-.5,.5]){const n=2+Math.floor(Math.random()*2);for(let k=0;k<n;k++){const c=box(g,.94,.42,1.36,CC[Math.floor(Math.random()*CC.length)],x,1.2+k*.43,z);c.userData.ink=1}}
  box(g,1.3,1.6,1.1,'#f2f0ea',0,1.2,-3.05).userData.ink=1;box(g,1.5,.12,1.3,'#f2f0ea',0,2.8,-3.05).userData.ink=1;box(g,1.1,.32,.9,'#f2f0ea',0,2.92,-3.05).userData.ink=1;
  add(BX(1.12,.14,.02),MP('#2a2a33','kaca'),g,0,3.06,-2.6,{edge:false,cs:false,noink:true});
  for(let r=0;r<4;r++)for(let c=0;c<3;c++){box(g,.16,.14,.02,'#2a2a33',-.36+c*.36,1.4+r*.34,-2.495,{edge:false,cs:false});for(const s of[-1,1])box(g,.02,.14,.16,'#2a2a33',s*.655,1.4+r*.34,-2.75-c*.3,{edge:false,cs:false})}
  seg(g,[0,3.24,-3.2],[0,3.9,-3.2],.02,.02,MP('#cfcac2'));box(g,.5,.04,.04,'#cfcac2',0,3.7,-3.2,{edge:false,cs:false});box(g,.18,.1,.06,'#2a2a33',.1,3.95,-3.2,{edge:false,cs:false});
  g.userData.y0=-.55}
const _boat1=boat;
boat=function(type){if(type!=='kargo')return _boat1(type);const g=new THREE.Group();containerShip(g);g.userData.btype='kargo';mergeGroup(g);return g};
boats.forEach(b=>{if(b.userData.btype!=='kargo')return;while(b.children.length)b.remove(b.children[0]);const n=boat('kargo');while(n.children.length)b.add(n.children[0]);b.userData.y0=n.userData.y0;b.position.y=n.userData.y0});

/* =================== AMBULANS =================== */
function ambulanceBody(g){const W='#f6f4ef',RD='#d8342c';
  vb(g,'amB',[[-1.0,.46,.48,.72,8],[-.97,.5,.52,.72,8],[.52,.5,.52,.72,8],[.55,.47,.49,.72,8]],W);
  vb(g,'amN',[[.5,.47,.3,.5,6],[.56,.49,.33,.5,6],[.82,.49,.31,.48,6],[.98,.47,.22,.42,6],[1.04,.42,.14,.38,6]],W);
  {const ws=add(BX(.86,.3,.02),MP('#5fb3b8','kaca'),g,0,.98,.66,{rx:-.55,edge:false,cs:false,noink:true});vstreak(g,0,.98,.672,.8,.26,0,-.55)}
  for(const sd of[-1,1]){add(BX(.02,.26,.3),MP('#5fb3b8','kaca'),g,sd*.503,.95,.33,{edge:false,cs:false,noink:true});vstreak(g,sd*.514,.95,.33,.3,.24,sd*Math.PI/2);
    box(g,.008,.11,2.04,RD,sd*.503,.4,0,{edge:false,cs:false});box(g,.008,.04,1.52,RD,sd*.503,.68,-.23,{edge:false,cs:false});
    box(g,.008,.26,.08,'#2f6bd8',sd*.505,.88,-.45,{edge:false,cs:false});box(g,.008,.08,.26,'#2f6bd8',sd*.505,.97,-.45,{edge:false,cs:false});
    glowBox(g,.04,.06,.06,'#ff3b30',sd*.5,1.12,.45);glowBox(g,.04,.06,.06,'#ff3b30',sd*.5,1.12,-.95);vmirror(g,.5,.88,.58,W)}
  box(g,.26,.08,.008,'#2f6bd8',0,.85,-1.003,{edge:false,cs:false});box(g,.08,.26,.008,'#2f6bd8',0,.76,-1.003,{edge:false,cs:false});
  box(g,.98,.09,.02,RD,0,.38,1.035,{edge:false,cs:false});box(g,.34,.14,.03,'#2b2420',0,.5,1.04,{edge:false,cs:false});
  for(const sd of[-1,1]){glowBox(g,.13,.11,.03,'#ffd98a',sd*.32,.52,1.04);glowBox(g,.1,.12,.03,'#d23b2e',sd*.38,.5,-1.0)}
  {const b1=box(g,1.0,.12,.1,'#2b2420',0,.15,1.07,{edge:false});b1.userData.ink=1;const b2=box(g,1.0,.12,.1,'#2b2420',0,.15,-1.04,{edge:false});b2.userData.ink=1}
  box(g,.62,.05,.18,'#2b2420',0,1.25,.3,{edge:false});box(g,.14,.1,.16,'#f6f4ef',0,1.3,.3,{edge:false});
  g.userData.siren=[glowBox(g,.22,.1,.16,'#ff2d2d',-.19,1.28,.3),glowBox(g,.22,.1,.16,'#2f6bff',.19,1.28,.3)];
  for(const[x,z]of[[-.44,.65],[.44,.65],[-.44,-.62],[.44,-.62]])wheel(g,x,z,.17,.15,'#bdb8c8')}
{const v0=vehicle;vehicle=function(type){if(type!=='ambulans')return v0(type);const g=new THREE.Group();g.userData.wheels=[];g.userData.len=2.1;ambulanceBody(g);g.userData.siren.forEach(m=>m.userData.keep=1);vehStyle(g,3);return g}}

/* =================== DUDUK DI JET SKI =================== */
/* pengemudi: duduk mengangkang, tangan di stang; penumpang: duduk di belakang, tangan ke pinggang pengemudi */
function seatJet(p,driver){const L=p.userData.limbs;p.scale.setScalar(.9);p.position.set(0,-.05,driver?-.3:-.6);p.rotation.set(0,0,0);
  L.lL.rotation.x=L.lR.rotation.x=-1.4;L.lL.rotation.z=-.32;L.lR.rotation.z=.32;
  if(driver){L.aL.rotation.x=L.aR.rotation.x=-1.2;L.aL.rotation.z=-.22;L.aR.rotation.z=.22;L.body.rotation.x=.12}else{L.aL.rotation.x=L.aR.rotation.x=-.95;L.aL.rotation.z=.25;L.aR.rotation.z=-.25;L.body.rotation.x=.05}}
