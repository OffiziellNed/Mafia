/* Mafia: Kota Kecil — Hewan, cuaca, sungai, transportasi, jadwal kota, PKL, yacht, reaksi kota */
// ---- hewan ternak & petani ----
const animals=[],farmers=[];
function animal(kind){const g=new THREE.Group(),L=[];const leg=(x,y,z,w,h,c,hoof)=>{const pv=limb(g,x,y,w,h,c);pv.position.z=z;if(hoof)box(pv,w+.01,.07,w+.02,hoof,0,-h-.07,0,{edge:false,cs:false});L.push(pv)};
  if(kind==='sapi'){const tp=pick(['fh','fh','coklat','bali','hitam']),c={fh:'#f4efe6',coklat:'#9a5f3a',bali:'#b9773f',hitam:'#2f2a28'}[tp],dk='#2b2420',pk='#e7b7a8';
    box(g,.52,.38,.62,c,0,.52,-.12);box(g,.54,.42,.4,c,0,.54,.24);box(g,.46,.12,.84,c,0,.43,.04,{edge:false});box(g,.5,.1,.3,c,0,.92,-.2,{edge:false});box(g,.5,.12,.22,c,0,.95,.3,{edge:false});
    if(tp==='fh'){for(let k=0;k<6;k++){const sd=R()<.5?-1:1;box(g,.02,.14+R()*.14,.14+R()*.2,dk,sd*.27,.5+R()*.22,-.3+R()*.6,{edge:false,cs:false})}box(g,.3,.02,.3,dk,(R()-.5)*.15,.98,(R()-.5)*.4,{edge:false,cs:false})}
    if(tp==='bali'){box(g,.4,.12,.3,'#f4efe6',0,.38,-.36,{edge:false});for(const[x,z]of[[-.16,.36],[.16,.36],[-.16,-.34],[.16,-.34]])box(g,.12,.16,.12,'#f4efe6',x,.12,z,{edge:false,cs:false})}
    box(g,.24,.12,.26,pk,0,.36,-.3,{edge:false});for(const[x,z]of[[-.06,-.24],[.06,-.24],[-.06,-.36],[.06,-.36]])add(CYL(.02,.02,.08,5),pk,g,x,.28,z,{edge:false,cs:false});
    const tl=new THREE.Group();tl.position.set(0,.92,-.44);g.add(tl);box(tl,.04,.5,.04,c,0,-.25,-.02,{rx:.12,edge:false});box(tl,.08,.14,.08,dk,0,-.55,-.06,{edge:false});g.userData.tail=tl;
    box(g,.18,.22,.1,c,0,.42,.44,{edge:false});
    const hd=new THREE.Group();hd.position.set(0,.86,.52);g.add(hd);box(hd,.28,.3,.3,c,0,-.1,.08);box(hd,.24,.22,.18,c,0,-.18,.24);box(hd,.26,.15,.14,pk,0,-.24,.34,{edge:false});
    if(tp!=='fh')box(hd,.1,.18,.02,'#f4efe6',0,-.05,.235,{edge:false,cs:false});else box(hd,.14,.22,.02,dk,R()<.5?-.06:.06,-.05,.235,{edge:false,cs:false});
    box(hd,.3,.06,.12,'#d8d0c0',0,.06,.04,{edge:false});
    for(const sg of[-1,1]){box(hd,.05,.05,.03,'#f6f4ef',sg*.12,-.04,.21,{edge:false,cs:false});box(hd,.03,.03,.02,'#151210',sg*.13,-.04,.225,{edge:false,cs:false});
      box(hd,.035,.03,.02,'#4a2f28',sg*.06,-.22,.415,{edge:false,cs:false});box(hd,.16,.07,.1,c,sg*.22,.0,.03,{rz:sg*.35});box(hd,.1,.04,.06,pk,sg*.22,.0,.065,{rz:sg*.35,edge:false,cs:false});
      add(CYL(.035,.025,.16,6),'#efe6cf',hd,sg*.18,.1,.04,{rz:-sg*1.1,edge:false});add(CONE(.025,.1,6),'#5a4a3a',hd,sg*.26,.18,.04,{rz:-sg*.4,edge:false})}
    if(R()<.5){box(g,.24,.05,.05,'#c2412f',0,.66,.62,{edge:false,cs:false});add(CYL(.05,.07,.1,8),'#e3b23c',g,0,.56,.66,{edge:false})}
    for(const[x,z]of[[-.16,.36],[.16,.36],[-.16,-.34],[.16,-.34]])leg(x,.5,z,.11,.42,c,dk);g.userData.head=hd}
  else if(kind==='domba'){/* domba: bulu krem bergumpal, muka & kaki putih, kuku gelap, telinga dalam pink */const wl=pick(['#efe6d0','#e9dfc6','#f2ead8']),sk='#f7f3ec',hf='#4a3b2c';
    for(const[x,y,z,r]of[[0,.52,.04,.23],[.12,.55,-.14,.2],[-.12,.55,-.14,.2],[.12,.53,.2,.19],[-.12,.53,.2,.19],[0,.64,.06,.2],[0,.62,-.16,.19],[0,.5,-.3,.18],[.15,.47,.04,.17],[-.15,.47,.04,.17],[0,.66,.24,.16]])add(new THREE.IcosahedronGeometry(r,1),wl,g,x,y,z,{edge:false});
    for(let k=0;k<8;k++){const a=k/8*6.283;add(new THREE.IcosahedronGeometry(.07,0),pick(['#e2d6b8','#f4ecda']),g,Math.cos(a)*.2,.6+Math.sin(k*1.7)*.08,Math.sin(a)*.28,{edge:false,cs:false})}
    const hd=new THREE.Group();hd.position.set(0,.66,.38);g.add(hd);add(new THREE.IcosahedronGeometry(.13,1),wl,hd,0,.08,-.06,{edge:false});box(hd,.15,.16,.2,sk,0,-.04,.08);box(hd,.12,.1,.08,sk,0,-.08,.2,{edge:false});
    box(hd,.07,.04,.02,'#2b2420',0,-.07,.245,{edge:false,cs:false});box(hd,.04,.015,.02,'#2b2420',0,-.115,.24,{edge:false,cs:false});
    for(const sg of[-1,1]){box(hd,.13,.05,.07,sk,sg*.13,.02,.03,{rz:sg*.35,edge:false});box(hd,.09,.03,.045,'#e8a3a0',sg*.14,.025,.05,{rz:sg*.35,edge:false,cs:false});box(hd,.025,.03,.02,'#2b2420',sg*.065,.01,.17,{edge:false,cs:false})}
    for(const[x,z]of[[-.11,.2],[.11,.2],[-.11,-.2],[.11,-.2]])leg(x,.38,z,.055,.36,sk,hf);g.userData.head=hd}
  else{const c=pick(['#f4efe6','#a0643c','#2b2420','#c9784a']);add(new THREE.IcosahedronGeometry(.13,1),c,g,0,.22,0,{edge:false});for(const sg of[-1,1])add(BX(.04,.1,.16),c,g,sg*.12,.23,-.02,{rx:-.2,edge:false});
    for(let i=0;i<3;i++)add(BX(.03,.16,.05),i===1?'#2f5d3a':c,g,(i-1)*.03,.33,-.13,{rx:-.6,edge:false});
    const hd=new THREE.Group();hd.position.set(0,.33,.1);g.add(hd);add(SPH0(.075),c,hd,0,0,0,{edge:false});for(let i=0;i<3;i++)box(hd,.02,.05,.03,'#d0342c',0,.06,-.03+i*.03,{edge:false});
    box(hd,.025,.04,.02,'#d0342c',0,-.06,.05,{edge:false});box(hd,.03,.025,.06,'#e3b23c',0,0,.08,{edge:false});for(const sg of[-1,1])box(hd,.005,.02,.02,'#2b2420',sg*.07,.02,.03,{edge:false});
    for(const x of[-.04,.04])leg(x,.12,0,.02,.1,'#e3b23c');g.userData.head=hd}
  g.userData.legs=L;return g}
PENS.forEach(p=>{const n=p.kind==='ayam'?8:p.kind==='domba'?6:3;for(let i=0;i<n;i++){const o=animal(p.kind),a=R()*6.28,r=R()*p.r;o.position.set(p.x+Math.cos(a)*r,.12,p.z+Math.sin(a)*r);o.rotation.y=R()*6.28;world.add(o);
  animals.push({o,pen:p,tx:o.position.x,tz:o.position.z,wait:R()*3,sp:p.kind==='ayam'?.9:.4})}});
B.filter(b=>b.kind==='sawah'||b.kind==='ladang').forEach((b,i)=>{const p=person({shirt:pick(['#6b8f4e','#8a6a44','#3f6e75']),pants:'#4a3b30',type:.7});p.userData.kgSembunyi=[add(CONE(.34,.18,10),'#d8c08a',p.userData.limbs.body,0,1.1,.006,{edge:false})];p.userData.petani=1;/* 57-npc-glb: model petani.glb (caping sudah ada di model) */
  p.position.set(b.x+(R()-.5)*b.w*.5,.12,b.z+(R()-.5)*b.d*.5);p.rotation.y=R()*6.28;p.scale.setScalar(1.05);world.add(p);farmers.push({o:p,ph:R()*6,b})});
B.filter(b=>['pkl','cafeP','umkmP','sewaBoat'].includes(b.kind)).forEach(b=>{const f=b.ry,cnt=b.kind==='cafeP'?4:1;for(let i=0;i<cnt;i++){const p=person();
  const lx=b.kind==='cafeP'?[0,-.8,.9,-1.2][i]:(b.w/2+.45),lz=b.kind==='cafeP'?[-.2,1.15,1.35,1.6][i]:0;p.position.set(b.x+lx*Math.cos(f)+lz*Math.sin(f),.12,b.z-lx*Math.sin(f)+lz*Math.cos(f));
  p.rotation.y=f+(b.kind==='cafeP'&&i?Math.PI:0);world.add(p);farmers.push({o:p,ph:R()*6,idle:1})}});
function stepFarm(dt){for(const a of animals){const o=a.o,dx=a.tx-o.position.x,dz=a.tz-o.position.z,dd=Math.hypot(dx,dz),L=o.userData.legs,hd=o.userData.head;
  if(a.wait>0){a.wait-=dt;if(hd)hd.rotation.x=.5+Math.sin(T*3)*.1;L.forEach(l=>l.rotation.x=0);if(a.wait<=0){const an=R()*6.28,r=R()*a.pen.r;a.tx=a.pen.x+Math.cos(an)*r;a.tz=a.pen.z+Math.sin(an)*r}continue}
  if(hd)hd.rotation.x=0;if(dd<.05){a.wait=1+R()*4;continue}const st=Math.min(dd,a.sp*dt);o.position.x+=dx/dd*st;o.position.z+=dz/dd*st;
  let d=Math.atan2(dx,dz)-o.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));o.rotation.y+=d*Math.min(1,dt*5);a.ph=(a.ph||0)+dt*a.sp*14;L.forEach((l,i)=>l.rotation.x=Math.sin(a.ph+(i%2?Math.PI:0)+(i>1?Math.PI/2:0))*.5)}
  for(const f of farmers){if(f.gerak)continue;/* petani sawah: 61-petani-gerak */f.ph+=dt*3;const L=f.o.userData.limbs;if(f.idle){L.aR.rotation.x=-.4+Math.sin(f.ph*.7)*.3;L.body.position.y=Math.abs(Math.sin(f.ph*.3))*.02;continue}L.aL.rotation.x=L.aR.rotation.x=-1+Math.sin(f.ph)*.6;L.body.rotation.x=.25+Math.sin(f.ph)*.08}}
const SPEED=[];
function speedboat0(){const g=new THREE.Group(),c=pick(['#e8692c','#2b9fa3','#c2412f','#3f7fb5']);add(hullGeo(2.6,.95,.42),M2('#f6f4ef'),g,0,0,0);add(deckGeo(2.6,.95,.4),M2('#d9d1c2'),g,0,0,0,{edge:false});
  box(g,.97,.1,1.6,c,0,.3,-.2,{edge:false});add(BX(.8,.32,.06),'#9cc9d9',g,0,.48,.35,{rx:-.5,edge:false});box(g,.5,.2,.4,'#3a3532',0,.4,-.25);box(g,.3,.55,.3,'#2b2420',0,.05,-1.35);
  g.userData.wake={visible:false};return g}
const FOAMG=new THREE.CircleGeometry(.5,14),FOAM=[];
function foam(x,z,vx,vz,sz,life){let f=FOAM.find(q=>!q.on);if(!f){if(FOAM.length>260)return;const m=new THREE.Mesh(FOAMG,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.raycast=()=>{};m.renderOrder=2;world.add(m);f={m};FOAM.push(f)}
  Object.assign(f,{on:1,x,z,vx,vz,sz,t:0,life});f.m.visible=true}
function stepFoam(dt){for(const f of FOAM){if(!f.on)continue;f.t+=dt;const k=f.t/f.life;if(k>=1){f.on=0;f.m.visible=false;continue}f.x+=f.vx*dt;f.z+=f.vz*dt;f.vx*=.97;f.vz*=.97;
  f.m.position.set(f.x,-.24+TIDE+.02+badaiY(f.x,f.z),f.z);f.m.scale.setScalar(f.sz*(.4+k*1.6));f.m.material.opacity=.75*(1-k)*(k<.08?k/.08:1)}}
{const sb=named['Sewa Speed Boat Ombak'];if(sb){const f=sb.ry,J=[sb.x+Math.sin(f)*-(sb.d/2+5.6),sb.z+Math.cos(f)*-(sb.d/2+5.6)];
  for(const lx of[-1.3,1.3]){const o=speedboat(),x=J[0]+lx*Math.cos(f),z=J[1]-lx*Math.sin(f);o.position.set(x,-.25,z);o.rotation.y=f+Math.PI;world.add(o);SPEED.push({o,home:[x,z],ry:f+Math.PI,busy:0})}}}
const BUOYS=[[94,25,9],[74,60,6],[86,0,8]];
function tour(sp,done){sp.busy=1;const[hx,hz]=sp.home,n=4+Math.floor(R()*4),wp=[[hx,hz],[hx+6,hz]];let a0=R()*6.28;
  for(let k=0;k<n;k++){let p;for(let t=0;t<20;t++){const r=10+R()*22,a=a0+k*(6.28/n)*(R()<.5?1:-1)*.9;p=[Math.max(hx+9,hx+10+Math.cos(a)*r*.8+r*.4),hz+Math.sin(a)*r];p[1]=Math.max(hz-26,Math.min(hz+26,p[1]));if(BUOYS.every(([x,z,q])=>Math.hypot(p[0]-x,p[1]-z)>q+4)&&boats.every(b=>Math.hypot(p[0]-b.position.x,p[1]-b.position.z)>6))break}wp.push(p)}
  wp.push([hx+7,hz+(R()-.5)*4],[hx+.5,hz]);const pts=crSample(wp,1);
  sp.o.userData.wake.visible=true;mover(sp.o,pts,10,0,()=>{sp.o.userData.wake.visible=false;sp.o.rotation.y=sp.ry;sp.busy=0;done&&done()})}
let npcBoatT=20;
function stepBoats(dt){stepFoam(dt);stepWater(dt);for(const sp of SPEED){const o=sp.o,P=o.position,lp=sp.lp||[P.x,P.z],vx=(P.x-lp[0])/Math.max(dt,1e-3),vz=(P.z-lp[1])/Math.max(dt,1e-3),v=Math.hypot(vx,vz);sp.lp=[P.x,P.z];
  o.position.y=-.27+TIDE+Math.sin(T*2+sp.home[1])*.04+(v>2?.05:0);o.rotation.x=v>2?-.08:0;
  if(v>2&&dt>0){sp.ft=(sp.ft||0)-dt;if(sp.ft<=0){sp.ft=.045;const fx=vx/v,fz=vz/v,sx=-fz,sz=fx;
    for(const sd of[-1,1])foam(P.x-fx*1.2+sx*sd*.45,P.z-fz*1.2+sz*sd*.45,sx*sd*1.6-fx*.6,sz*sd*1.6-fz*.6,.55,1.8);
    foam(P.x-fx*1.5,P.z-fz*1.5,-fx*.3,-fz*.3,.7,1.2);foam(P.x+fx*1.1+sx*(R()-.5)*.6,P.z+fz*1.1+sz*(R()-.5)*.6,sx*(R()<.5?1:-1)*1.2,sz*(R()<.5?1:-1)*1.2,.25,.5)}}}if(!S.role)return;npcBoatT-=dt*S.speed;
  if(npcBoatT<=0){npcBoatT=30+R()*30;const sp=SPEED.find(q=>!q.busy);if(sp){const p=person();seatJet(p,true);sp.o.add(p);let p2=null;if(R()<.55){p2=person();seatJet(p2,false);sp.o.add(p2)}tour(sp,()=>{sp.o.remove(p);if(p2)sp.o.remove(p2)})}}}
function rideBoat(b){const sp=SPEED.find(q=>!q.busy);if(!sp){log('Semua speed boat sedang dipakai. Coba lagi nanti.');return}wait(.05,()=>{me.busy=1});me.o.visible=false;
  const rd=person(LOOK[S.role]||LOOK.preman);seatJet(rd,true);sp.o.add(rd);cam.follow=sp.o;bubble(sp.o,'Wuuush!',1.6,'',1.4);
  tour(sp,()=>{sp.o.remove(rd);const f=b.ry||0;me.o.position.set(b.x+Math.sin(f)*(b.d/2+1.3),.04,b.z+Math.cos(f)*(b.d/2+1.3));me.o.visible=true;me.busy=0;cam.follow=me.o;log('Kamu kembali ke dermaga setelah keliling laut.','ok')})}
// ---- cuaca ----
const RAIN={on:false,k:0,t:150+R()*200},RN=1600,RPOS=new Float32Array(RN*6),RG2=new THREE.BufferGeometry();
for(let i=0;i<RN;i++){const x=(R()-.5)*90,y=R()*32,z=(R()-.5)*90;RPOS.set([x,y,z,x+.12,y+.75,z+.05],i*6)}RG2.setAttribute('position',new THREE.BufferAttribute(RPOS,3));
const RAINM=new THREE.LineBasicMaterial({color:0xb7cad8,transparent:true,opacity:0,depthWrite:false}),RAINL=new THREE.LineSegments(RG2,RAINM);RAINL.frustumCulled=false;RAINL.raycast=()=>{};RAINL.visible=false;scene.add(RAINL);
const UMBG=new THREE.ConeGeometry(.5,.2,8),GRAY=new THREE.Color(0x8a939c);
function umbrella(o){const U=o.userData;if(U.umb)return U.umb;const L=U.limbs;if(!L)return null;const u=new THREE.Group();add(CYL(.012,.012,.78,5),'#2b2420',u,0,.27,0,{edge:false,cs:false});add(CYL(.02,.018,.12,6),'#5a4030',u,0,-.06,0,{edge:false,cs:false});
  add(UMBG,pick(['#c2412f','#3f7fb5','#2b2420','#e3b23c','#2f9e5b','#7b5ea7','#e86a8a']),u,0,.74,0,{edge:false});/* batch3: gagang payung digenggam tangan kanan (menempel di tulang lengan, tetap tegak) */u.position.set(0,-.37,.022);u.visible=false;L.aR.add(u);U.umb=u;(window.UMBH||(window.UMBH=new Set())).add(o);return u}
let umbT=0;const RIPG=new THREE.RingGeometry(.06,.11,10),RIPM=new THREE.MeshBasicMaterial({color:0xe6eef3,transparent:true,opacity:.6,depthWrite:false,side:THREE.DoubleSide}),RIPS=[];
for(let i=0;i<140;i++){const m=new THREE.Mesh(RIPG,RIPM.clone());m.rotation.x=-Math.PI/2;m.visible=false;m.raycast=()=>{};scene.add(m);RIPS.push({m,t:9,life:.5})}
function stepRipples(dt){const k=RAIN.k,c=sun.target.position;for(const r of RIPS){r.t+=dt;if(r.t>=r.life){if(k>.25&&R()<k*.5){r.t=0;r.life=.35+R()*.35;r.m.position.set(c.x+(R()-.5)*70,.07,c.z+(R()-.5)*70);r.m.visible=true}else{r.m.visible=false;continue}}
  const q=r.t/r.life;r.m.scale.setScalar(1+q*3.5);r.m.material.opacity=.65*(1-q)*Math.min(1,k*1.4)}}
let FLASH=0,boltT=6;const BOLTM=new THREE.LineBasicMaterial({color:0xf4f8ff}),BOLT=new THREE.Line(new THREE.BufferGeometry(),BOLTM);BOLT.visible=false;BOLT.frustumCulled=false;scene.add(BOLT);
function stepWeather(dt){if(S.role){RAIN.t-=dt;if(RAIN.t<=0){RAIN.on=!RAIN.on;RAIN.storm=RAIN.on&&R()<.4;RAIN.t=RAIN.on?90+R()*150:200+R()*320;log(RAIN.on?(RAIN.storm?'Badai petir! Warga, mobil & ojol pulang ke rumah masing-masing.':'Langit mendung… hujan turun. Warga buka payung.'):'Hujan reda. Jalanan basah mengilap. Warga keluar lagi.',RAIN.on?(RAIN.storm?'hot':''):'ok');if(!RAIN.on)RAIN.storm=false}}
  RAIN.k+=((RAIN.on?1:0)-RAIN.k)*Math.min(1,dt*.5);const k=RAIN.k;RAINL.visible=k>.02;RAINM.opacity=(RAIN.storm?.7:.5)*k;
  if(RAINL.visible){const c=sun.target.position;RAINL.position.set(c.x,0,c.z);for(let i=0;i<RN;i++){const o=i*6;let y=RPOS[o+1]-dt*(RAIN.storm?40:30);if(y<0)y+=32;RPOS[o+1]=y;RPOS[o+4]=y+.75}RG2.attributes.position.needsUpdate=true}
  if(k>.01){scene.background.lerp(GRAY,k*(RAIN.storm?.75:.55));scene.fog.color.copy(scene.background);sun.intensity*=1-(RAIN.storm?.75:.55)*k;hemi.intensity*=1-(RAIN.storm?.3:.18)*k}
  if(RAIN.storm&&k>.5){boltT-=dt;if(boltT<=0){boltT=3+R()*7;FLASH=1;const c=sun.target.position,x=c.x+(R()-.5)*80,z=c.z+(R()-.5)*80,P=[];let px=x,pz=z;for(let y=45;y>=0;y-=3){P.push(px,y,pz);px+=(R()-.5)*2.4;pz+=(R()-.5)*2.4}P.push(x+(R()-.5),0,z+(R()-.5));
    BOLT.geometry.dispose();BOLT.geometry=new THREE.BufferGeometry();BOLT.geometry.setAttribute('position',new THREE.Float32BufferAttribute(P,3));BOLT.visible=true;for(let i=0;i<8;i++)wait(i*.03,()=>{})}}
  FLASH=Math.max(0,FLASH-dt*3.5);BOLT.visible=FLASH>.45;if(FLASH>0){const f=FLASH*(.6+.4*Math.sin(T*60));scene.background.lerp(new THREE.Color(0xf2f5ff),f*.7);hemi.intensity+=f*1.3}
  const um=(o,th)=>{let u=o.userData.umb;const want=k>th;if(!u){if(!want)return;u=umbrella(o);if(!u)return;u.scale.setScalar(.01)}const s=u.scale.x+((want?1:0)-u.scale.x)*Math.min(1,dt*2.5);u.scale.set(s,want?Math.min(1,s*1.3):s,s);u.visible=s>.05};
  for(const a of agents)if(a.kind==='p'&&!a.dead){if(a.umk===undefined)a.umk=.12+R()*.75;if(a.st==='in'){if(a.o.userData.umb)a.o.userData.umb.visible=false;continue}if(a.o.parent!==world){const u=a.o.userData.umb;if(u){u.visible=false;u.scale.setScalar(.01)}continue}/* duduk di bajaj/kendaraan: payung ditutup, dibuka lagi setelah turun */um(a.o,a.umk)}/* pemain tidak berpayung saat naik/dibonceng motor (me.o menempel ke motor/perahu, bukan ke world) */if(me.o){if(me.o.parent===world)um(me.o,.3);else{const u=me.o.userData.umb;if(u){u.visible=false;u.scale.setScalar(.01)}}}}
// ---- sungai mengalir & perenang ----
const FLOW=(()=>{const cv=document.createElement('canvas');cv.width=64;cv.height=256;const c=cv.getContext('2d');c.clearRect(0,0,64,256);
  for(let i=0;i<46;i++){const x=R()*64,y=R()*256,l=12+R()*34;c.strokeStyle='rgba(255,255,255,'+(.25+R()*.45)+')';c.lineWidth=1+R()*1.6;c.beginPath();c.moveTo(x,y);c.lineTo(x+(R()-.5)*3,y+l);c.stroke()}
  const tx=new THREE.CanvasTexture(cv);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;const P=RIV.filter(p=>p[0]<coastX(p[1])+.6),[L,Rr]=sides(P,4.1),pos=[],uv=[],idx=[];let v=0;
  P.forEach((p,i)=>{if(i)v+=Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]);pos.push(L[i][0],-.46,L[i][1],Rr[i][0],-.46,Rr[i][1]);uv.push(0,v/5,1,v/5);if(i){const a=(i-1)*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tx,transparent:true,opacity:.55,depthWrite:false}));m.renderOrder=1;m.raycast=()=>{};world.add(m);return tx})();
let swimT=25;
function swimmer(){const P=RIV.filter(p=>p[0]>-26&&p[0]<44);if(P.length<40)return;const i=Math.floor(R()*(P.length-36)),seg=P.slice(i,i+30+Math.floor(R()*6));if(R()<.5)seg.reverse();
  const off=(R()-.5)*2,[L]=sides(seg,2*off),pts=L.map(p=>[p[0],p[1]]),sk=pick(SKIN),fem=R()<.4,sw=pick(['#e8456b','#2b9fa3','#7b5ea7','#e3b23c','#2f5d7a']),o=fem?person({skin:sk,shirt:sw,pants:sk,type:.65}):person({skin:sk,shirt:sk,pants:pick(['#2f5d7a','#c2412f','#2b2420','#3f8a5e']),type:.75}),U=o.userData.limbs;U.body.rotation.x=1.35;o.position.set(pts[0][0],-.66,pts[0][1]);world.add(o);
  mover(o,pts,1.1,0,()=>world.remove(o));tween(pts.length*.5/1.1+1,()=>{o.position.y=-.66+Math.sin(T*3)*.03;U.aL.rotation.x=T*5;U.aR.rotation.x=T*5+Math.PI;U.lL.rotation.x=Math.sin(T*9)*.4;U.lR.rotation.x=-Math.sin(T*9)*.4;
    if(R()<.08)foam(o.position.x+(R()-.5)*.6,o.position.z+(R()-.5)*.6,(R()-.5)*.4,(R()-.5)*.4,.25,1)});if(R()<.4)bubble(o,pick(['Segerr!','Byur!','Airnya dingin!']),1.4)}
// ---- buih perahu yang bergerak ----
function wakeFor(o,st,dt,fs){const P=o.position,lp=st.lp||[P.x,P.z],vx=(P.x-lp[0])/Math.max(dt,1e-3),vz=(P.z-lp[1])/Math.max(dt,1e-3),v=Math.hypot(vx,vz);st.lp=[P.x,P.z];if(v<.25||dt<=0)return;
  st.ft=(st.ft||0)-dt;if(st.ft>0)return;st.ft=.09/Math.min(2,v);const fx=vx/v,fz=vz/v,sx=-fz,sz=fx;for(const sd of[-1,1])foam(P.x-fx*1.1+sx*sd*.35,P.z-fz*1.1+sz*sd*.35,sx*sd*.7,sz*sd*.7,fs,1.6);foam(P.x+fx*1.2,P.z+fz*1.2,0,0,fs*.5,.5)}
// ---- burung camar ----
function gull(){const g=new THREE.Group(),b=add(SPH(.1,8),'#f6f4ef',g,0,0,0,{edge:false});b.scale.set(.8,.75,1.5);add(SPH(.07,8),'#f6f4ef',g,0,.06,.15,{edge:false});add(CONE(.025,.09,5),'#e8a13a',g,0,.05,.25,{rx:Math.PI/2,edge:false,cs:false});
  box(g,.12,.03,.14,'#3a3532',0,-.01,-.2,{edge:false,cs:false});const W=[];for(const sd of[-1,1]){const w=new THREE.Group();w.position.set(sd*.06,.03,0);box(w,.42,.02,.16,'#c9ccce',sd*.21,0,0,{edge:false,cs:false});box(w,.12,.021,.15,'#3a3532',sd*.4,0,0,{edge:false,cs:false});g.add(w);W.push([w,sd])}
  for(const sd of[-1,1])add(CYL(.008,.008,.12,4),'#e8a13a',g,sd*.04,-.1,0,{edge:false,cs:false});g.userData.W=W;return g}
const GULLS=[];
function perch(){const r=R();if(r<.25)return[50.5+R()*14,.45,24+(R()-.5)*1.4];const z=-5+R()*62;return[coastX(z)+2+R()*4,.02,z]}
for(let i=0;i<12;i++){const o=gull();o.position.set(80+R()*60,8+R()*6,-10+R()*70);world.add(o);GULLS.push({o,st:'fly',t:R()*8,dur:8,a:null,b:null})}
function stepGulls(dt){for(const q of GULLS){q.t+=dt;const o=q.o,W=o.userData.W;
  if(q.st==='fly'||q.st==='leave'){if(!q.a){q.a=[o.position.x,o.position.y,o.position.z];q.b=q.st==='fly'?perch():[90+R()*60,10+R()*6,-20+R()*90];q.dur=Math.hypot(q.b[0]-q.a[0],q.b[2]-q.a[2])/5+1;q.t=0}
    const k=Math.min(1,q.t/q.dur),e=k*k*(3-2*k),x=q.a[0]+(q.b[0]-q.a[0])*e,z=q.a[2]+(q.b[2]-q.a[2])*e,y=q.a[1]+(q.b[1]-q.a[1])*e+Math.sin(k*Math.PI)*3;o.rotation.y=Math.atan2(q.b[0]-q.a[0],q.b[2]-q.a[2]);o.position.set(x,y,z);
    const fl=k>.85&&q.st==='fly'?Math.sin(T*30)*.9:Math.sin(T*14+q.dur)*.8;W.forEach(([w,sd])=>{w.rotation.set(0,0,sd*fl);w.scale.set(1,1,1)});
    if(k>=1){q.a=null;if(q.st==='fly'){q.st='sit';q.dur=8+R()*22;q.t=0}else{q.st='wait';q.dur=6+R()*20;q.t=0;o.visible=false}}}
  else if(q.st==='sit'){W.forEach(([w,sd])=>{w.rotation.set(-.12,sd*1.4,sd*-.25);w.scale.set(.55,1,1)});o.position.y=(o.position.y>.3?.45:.02)+Math.max(0,Math.sin(q.t*3.1))*(R()<.002?.15:0);o.children[1].position.y=.06+Math.max(0,Math.sin(q.t*2.3))*.02;if(R()<.004)o.rotation.y+=(R()-.5)*1.5;if(q.t>q.dur||(RAIN.storm&&RAIN.k>.4)){q.st='leave';q.t=0}}
  else if(q.st==='wait'&&q.t>q.dur&&!(RAIN.on&&RAIN.k>.4)){o.visible=true;q.st='fly';q.t=0}}}
// ---- kucing kota ----
function cat(){const g=new THREE.Group(),c=pick(['#e8a15a','#2b2420','#f4efe6','#8c8c86','#c98a4a','#5a4a3a']);const b=add(SPH(.11,8),c,g,0,.18,0,{edge:false});b.scale.set(.75,.72,1.55);
  const h=new THREE.Group();h.position.set(0,.27,.17);g.add(h);add(SPH(.08,8),c,h,0,0,0,{edge:false});for(const s of[-1,1]){add(CONE(.028,.06,4),c,h,s*.045,.07,0,{edge:false,cs:false});box(h,.018,.018,.01,'#9bd16a',s*.03,.01,.075,{edge:false,cs:false})}box(h,.02,.014,.01,'#e7a0a0',0,-.015,.08,{edge:false,cs:false});
  const L=[];for(const[x,z]of[[-.05,.1],[.05,.1],[-.05,-.1],[.05,-.1]]){const p=new THREE.Group();p.position.set(x,.13,z);add(CYL(.018,.015,.13,5),c,p,0,-.065,0,{edge:false,cs:false});g.add(p);L.push(p)}
  const tl=new THREE.Group();tl.position.set(0,.2,-.16);add(CYL(.014,.01,.24,5),c,tl,0,.11,0,{edge:false,cs:false});tl.rotation.x=-.6;g.add(tl);g.userData.cat={L,tl,h};return g}
const CATS=[];
function catWalk(q){const P=q.o.position;let e,i;if(q.on){const n=nearestOnEdge(P.x,P.z);e=n.e;i=n.i}if(!e||e.out||e.pts.length<14){const E=EDGES.filter(e=>!e.out&&e.pts.length>34);e=pick(E);i=Math.floor(R()*(e.pts.length-20))}
  const fw=R()<.5,j=fw?Math.min(e.pts.length-1,i+8+Math.floor(R()*12)):Math.max(0,i-8-Math.floor(R()*12));let seg=fw?e.pts.slice(i,j+1):e.pts.slice(j,i+1).reverse();if(seg.length<3){q.rest=2;return}const SS=sides(seg,3.25).map(a=>a.map(p=>[p[0],p[1]])).filter(sd=>sd.every(p=>!inRiv(p[0],p[1])&&!inSea(p[0],p[1])));if(!SS.length){q.rest=2;q.on=0;return}
  let side=SS[0];if(q.on){if(SS[1]&&Math.hypot(SS[1][0][0]-P.x,SS[1][0][1]-P.z)<Math.hypot(SS[0][0][0]-P.x,SS[0][0][1]-P.z))side=SS[1];if(Math.hypot(side[0][0]-P.x,side[0][1]-P.z)>2.5||inRiv(P.x,P.z)){q.o.position.set(side[0][0],.03,side[0][1])}else side=[[P.x,P.z],...side]}else{side=SS[Math.floor(R()*SS.length)];q.o.position.set(side[0][0],.03,side[0][1]);q.on=1}q.mv=1;mover(q.o,side,.8+R()*.5,0,()=>{q.mv=0;q.rest=3+R()*8})}
for(let i=0;i<8;i++){const o=cat();world.add(o);const q={o,mv:0,rest:R()*3};CATS.push(q)}
function stepCats(dt){for(const q of CATS){const C=q.o.userData.cat;if(!q.mv){q.rest-=dt;C.tl.rotation.z=Math.sin(T*2+q.rest)*.4;C.L.forEach(p=>p.rotation.x=0);C.h.rotation.y=Math.sin(T*.8+q.rest)*.5;if(q.rest<=0&&!(RAIN.on&&RAIN.k>.5&&R()<.7))catWalk(q)}
  else{C.L.forEach((p,i)=>p.rotation.x=Math.sin(T*10+(i%2?Math.PI:0)+(i>1?Math.PI/2:0))*.6);C.tl.rotation.z=Math.sin(T*4)*.25;C.h.rotation.y=0}}}
// ---- kapal penjaring ikan ----
const NET=(()=>{const fb=boat('motor');fb.position.set(76,fb.userData.y0,38);fb.rotation.y=.5;world.add(fb);boats.push(fb);
  const f1=person({shirt:'#c2412f',type:.55}),f2=person({shirt:'#3f7fb5',type:.45});f1.position.set(.25,-.17,.35);f2.position.set(0,-5,0);f2.visible=false;crouch(f1);f1.rotation.y=Math.PI/2;f2.rotation.y=Math.PI/2;fb.add(f1,f2);
  const ng=new THREE.Group(),mesh=new THREE.Mesh(new THREE.CircleGeometry(1,18,0),new THREE.MeshBasicMaterial({color:0xf4efe4,wireframe:true,transparent:true,opacity:.85}));mesh.rotation.x=-Math.PI/2;ng.add(mesh);
  const flo=[];for(let i=0;i<14;i++){const a=i/14*6.283,s=add(SPH(.07,6),'#e8692c',ng,Math.cos(a),0,Math.sin(a),{edge:false,cs:false});flo.push(s)}
  const fish=[];for(let i=0;i<5;i++){const f=new THREE.Group();box(f,.06,.08,.24,pick(['#c9d6dd','#e3b23c','#d8a07a']),0,0,0,{edge:false,cs:false});box(f,.02,.1,.07,'#9fb0b8',0,0,-.14,{edge:false,cs:false});f.visible=false;ng.add(f);fish.push(f)}
  world.add(ng);return{fb,f1,f2,ng,mesh,flo,fish,t:R()*12}})();
function stepNet(dt){if(!NET.fb.visible||!NET.fb.parent){NET.ng.visible=false;return}const N=NET,b=N.fb,t=(N.t+=dt)%13,f=b.rotation.y,side=[Math.cos(f),-Math.sin(f)],B0=[b.position.x+side[0]*.6,b.position.z+side[1]*.6],B1=[b.position.x+side[0]*3.4,b.position.z+side[1]*3.4],wy=-.28+TIDE;
  const L1=N.f1.userData.limbs,L2=N.f2.userData.limbs;let r=.3,p=0,y=wy,show=true,lift=0;
  if(t<1.4){const k=t/1.4;r=.3+k*2.1;p=k;y=wy+Math.sin(k*Math.PI)*1.6+.4*(1-k);L1.aL.rotation.x=L1.aR.rotation.x=-2.6+k*2.2;N.splash=1}
  else if(t<5.5){r=2.4;p=1;y=wy-.04-Math.min(.1,(t-1.4)*.05);L1.aL.rotation.x=L1.aR.rotation.x=-.4;if(N.splash){N.splash=0;for(let i=0;i<18;i++){const a=i/18*6.283;foam(B1[0]+Math.cos(a)*2.3,B1[1]+Math.sin(a)*2.3,Math.cos(a)*.6,Math.sin(a)*.6,.4,1.4)}}}
  else if(t<9){const k=(t-5.5)/3.5;r=2.4-k*2.1;p=1-k*.85;y=wy-.04+k*.1;const s=Math.sin(t*7)*.6;L1.aL.rotation.x=-1.2+s;L1.aR.rotation.x=-1.2-s;L2.aL.rotation.x=-1+s;L2.aR.rotation.x=-1-s;if(R()<.3)foam(B0[0]+(B1[0]-B0[0])*p+(R()-.5)*r,B0[1]+(B1[1]-B0[1])*p+(R()-.5)*r,0,0,.3,.8)}
  else if(t<10.6){const k=(t-9)/1.6;r=.35;p=.15*(1-k);y=wy+k*1.1;lift=1;L1.aL.rotation.x=L1.aR.rotation.x=-2.4;L2.aL.rotation.x=L2.aR.rotation.x=-2.2}
  else{show=false;L1.aL.rotation.x=L1.aR.rotation.x=L2.aL.rotation.x=L2.aR.rotation.x=-.3}
  N.ng.visible=show;N.ng.position.set(B0[0]+(B1[0]-B0[0])*p,y,B0[1]+(B1[1]-B0[1])*p);N.mesh.scale.set(r,r,1);N.mesh.position.y=t>1.4&&t<9?-.02:0;
  N.flo.forEach((s,i)=>{const a=i/14*6.283;s.position.set(Math.cos(a)*r,(t>1.4&&t<9?.04+Math.sin(T*3+i)*.03:0),Math.sin(a)*r)});
  N.fish.forEach((fi,i)=>{fi.visible=lift>0||(t>10.6&&t<12);if(fi.visible){fi.position.set((i-2)*.08,-.1+Math.abs(Math.sin(T*8+i))*.25,(i%2-.5)*.1);fi.rotation.z=Math.sin(T*14+i)*.8}});
  if(t>10.6&&t<12)N.ng.visible=false}
// ---- SPBU aktif ----
const SHIP={busy:false,t:240};
function voyage(kind){const k=boats.find(b=>b.userData.kargo);if(!k)return;if(SHIP.busy){log('Kapal barang sedang berlayar. Tunggu kembali dulu.');return}SHIP.busy=true;const h=[k.position.x,k.position.z],r0=k.rotation.y;
  const out=crSample([h,[h[0]+6,h[1]+.5],[h[0]+20,h[1]+4],[h[0]+55,h[1]+2],[h[0]+110,h[1]-6]],2);k.userData.voy=1;k.userData.wk={};bubble(k,kind==='impor'?'Berangkat jemput impor':'Berangkat ekspor!',2,'',3);
  mover(k,out,5,0,()=>{k.visible=false;wait(45+R()*30,()=>{k.visible=true;mover(k,out.slice().reverse(),5,0,()=>{k.position.x=h[0];k.position.z=h[1];k.rotation.y=r0;k.userData.voy=0;SHIP.busy=false;SHIP.t=260+R()*180;
    const msg={ekspor:'Kapal barang kembali dari ekspor. Devisa masuk, buruh pelabuhan dapat upah.',impor:'Kapal barang bersandar membawa beras & BBM. Harga di pasar turun.',selundup:'Kapal barang bersandar. Kontainer "kosong" diturunkan malam-malam.',npc:'Kapal barang niaga bersandar. Bongkar muat di dermaga ramai.'}[kind];
    log(msg,kind==='selundup'?'hot':'ok');if(kind==='ekspor')S.kas+=2;if(kind==='impor')S.apprMod+=1;bubble(k,'Bongkar muat!',2,'',3)})})})}
// ---- bus antar kota, truk pabrik ----
function traveler(){const p=person(),Lm=p.userData.limbs;if(Math.random()<.6){box(Lm.aR,.2,.26,.09,['#2b2420','#c2412f','#3f7fb5','#5d5a55'][Math.floor(Math.random()*4)],0,-.62,0,{edge:false,cs:false});box(Lm.aR,.03,.08,.02,'#1d1b1a',0,-.36,0,{edge:false,cs:false})}else box(Lm.body,.22,.28,.12,['#3f8a5e','#2b2420','#e3b23c'][Math.floor(Math.random()*3)],0,.5,-.14,{edge:false,cs:false});return p}
function busV(){return busV2()}
function busV0(){const g=new THREE.Group();g.userData.wheels=[];const big=Math.random()<.5,L=big?5.2:3.2,W=big?1.25:1.05,H=big?1.5:1.1,c=(big?['#2f6b6e','#c2412f','#3f7fb5','#7b5ea7']:['#e3b23c','#f6f4ef','#3f8a5e','#e8692c'])[Math.floor(Math.random()*4)];
  box(g,W,H,L,c,0,.25,0);box(g,W+.02,H*.36,L-.5,'#3c4a52',0,.25+H*.5,-.1,{edge:false});box(g,W+.02,.1,L+.02,'#f6f4ef',0,.25+H*.38,0,{edge:false});box(g,W-.05,H*.4,.06,'#3c4a52',0,.25+H*.5,L/2,{edge:false});
  if(big){box(g,W*.8,.12,1.4,'#5d5a55',0,.25+H,-.6,{edge:false});box(g,.5,.3,.06,'#e3b23c',0,.25+H*.85,L/2+.01,{edge:false,cs:false})}lights(g,W,.45,L/2+.01,-L/2-.01);
  const wz=big?[1.8,-1.6,-.9]:[1,-1];for(const z of wz)for(const x of[-W/2+.05,W/2-.05])wheel(g,x,z,big?.26:.2,.16);g.userData.len=L;texify(g,3);return g}
const XO=()=>{const e=EDGES.find(q=>q.out);return e.pts[e.pts.length-3]};
let busT=12,truckT=20;
function frontOf(b,lx,dz){const f=b.ry||0,lz=b.d/2+dz;return[b.x+Math.cos(f)*lx+Math.sin(f)*lz,b.z-Math.sin(f)*lx+Math.cos(f)*lz]}
function stepTransit(dt){if(!S.role)return;busT-=dt;truckT-=dt;const tb=named['Terminal Bus'];
  if(busT<=0&&tb&&tb.bay){busT=70+Math.random()*40;const bay=tb.bay,sl=bay.slots.find(q=>!q.busy);if(!sl)return;sl.busy=1;const{L,hw,z0,z1}=bay,v=busV(),F=frontOf(tb,0,tb.d/2+.2>0?2.2:2.2),X=XO();/* batch3: rute bus tetap: masuk lewat jalan barat W2-K2-W5, ke timur P3-S2, lalu ke terminal; keluar lewat S2-S1-bundaran-W1-W2 ke luar kota */
    const chain=W=>{let r=[];for(let i=0;i+1<W.length;i++){const q=route(W[i][0],W[i][1],W[i+1][0],W[i+1][1]);if(q.length<2)return null;r=r.length?r.concat(q.slice(1)):q}return r};
    const nd=k=>ND[k];let pts=null,outPts=null;/* batch4: rute masuk berakhir tepat di depan gerbang masuk (sisi kanan), bus langsung belok kanan masuk, tidak ke tengah dulu */const EN=(()=>{const q=L(hw-.9,z0+1.2),n=nearestOnEdge(q[0],q[1]);return n.e.pts[n.i]})();try{if(['W2','K2','W5','P3','S2','S1','RS','RW','W1'].every(nd)){pts=chain([X,nd('W2'),nd('K2'),nd('W5'),nd('P3'),nd('S2'),EN]);outPts=chain([F,nd('S2'),nd('S1'),nd('RS'),nd('RW'),nd('W1'),nd('W2'),X])}}catch(e){pts=null}
    if(!pts||!outPts){pts=route(X[0],X[1],EN[0],EN[1]);outPts=pts.slice().reverse()}if(pts.length<2||!clearAt(X[0],X[1],null)){sl.busy=0;busT=8;return}
    /* masuk lewat lajur kanan, putar balik (setengah lingkaran) di belakang petak, maju ke petak DEPAN menghadap jalan → keluar tinggal gas lurus */const LX=hw-.9,ZT=-4.8,rr=(LX-sl.x)/2,cx=(LX+sl.x)/2,arc=[];for(let t=1;t<6;t++){const a=t/6*Math.PI;arc.push(L(cx+rr*Math.cos(a),ZT-rr*Math.sin(a)))}
    const inP=[L(LX,z0+.5),L(LX,z0-.6),L(LX,ZT),...arc,L(sl.x,ZT),L(sl.x,-3),L(sl.x,-1.3)],outP=[L(sl.x,-1.3),L(sl.x,z0-.2),F],LK=()=>L(-1.7+(Math.random()-.5)*1.2,-10.1-Math.random()*.4);
    /* potong rute jalan ±4 satuan sebelum mulut gerbang: sisanya diganti busur belok halus (tidak patah) */{let left=4;while(pts.length>2&&left>0){const a=pts[pts.length-2],b=pts[pts.length-1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<=left){pts.pop();left-=l}else{const t=(l-left)/l;pts[pts.length-1]=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];left=0}}}/* belok kanan mulai sebelum gerbang: busur halus */
    v.position.set(pts[0][0],.04,pts[0][1]);world.add(v);
    mover(v,pts,9,.6,()=>{/* busur Bezier dari posisi bus di jalan → lajur masuk: kontrol = titik potong arah jalan dengan lajur */const f=tb.ry||0,A=[v.position.x,v.position.z],dx=A[0]-tb.x,dz=A[1]-tb.z,az=Math.sin(f)*dx+Math.cos(f)*dz,C=L(LX,az),G=L(LX,z0-1.2),bz=[A];
      for(let t=1;t<=8;t++){const u=t/8,a=(1-u)*(1-u),b2=2*u*(1-u),c=u*u;bz.push([A[0]*a+C[0]*b2+G[0]*c,A[1]*a+C[1]*b2+G[1]*c])}v.userData.cv=5;
      mover(v,[...bz,...inP.slice(2)],4,0,()=>{v.userData.cv=0;PARKV.add(v);bubble(v,'Terminal Tanjung Sari!',1.8,'',2);const P=[v.position.x,v.position.z];
      for(let i=0;i<4;i++)wait(.5*i,()=>{const p=traveler();p.position.set(P[0],.04,P[1]);world.add(p);mover(p,[P,LK()],1.3,0,()=>world.remove(p))});
      wait(6,()=>{for(let i=0;i<3;i++)wait(.6*i,()=>{const k0=LK(),p=traveler();p.position.set(k0[0],.04,k0[1]);world.add(p);mover(p,[k0,P],1.3,0,()=>world.remove(p))})});
      wait(10,()=>{bubble(v,'Berangkat ke luar kota',1.6,'',2);PARKV.delete(v);mover(v,outP,3.2,0,()=>{sl.busy=0;mover(v,outPts,9,.6,()=>world.remove(v))})})})})}
  const pb=named['PT Tekstil Sinar Jaya'];if(truckT<=0&&pb){truckT=110+Math.random()*60;const out=Math.random()<.5,v=vehicle('truk'),IN=frontOf(pb,pb.w/2-1.4,-1.6),F=frontOf(pb,pb.w/2-1.4,2.2),X=XO();let pts=route(F[0],F[1],X[0],X[1]);if(pts.length<2)return;pts=[IN,F,...pts];if(!out)pts.reverse();{const c0=out?F:pts[0];if(!clearAt(c0[0],c0[1],null)){truckT=8;return}}
    v.position.set(pts[0][0],.04,pts[0][1]);world.add(v);if(out)bubble(v,'Kirim tekstil ke luar kota',1.6,'',2);mover(v,pts,7,.6,()=>world.remove(v))}}
// ---- pasar ikan: pembeli & nelayan ----
const FMK=[];
function fishMarket(){const pi=named['Pasar Ikan Tanjung'];if(!pi)return;for(let i=0;i<9;i++){const p=person();if(i%3===0)box(p.userData.limbs.body,.07,.06,.3,'#c9d6dd',.2,.45,.12,{edge:false,cs:false});const c=frontOf(pi,(Math.random()-.5)*4,-pi.d/2-.2);p.position.set(c[0],.04,c[1]);world.add(p);FMK.push({p,t:Math.random()*3,mv:0})}}
function stepFMK(dt){const pi=named['Pasar Ikan Tanjung'];if(!pi)return;for(const q of FMK){q.t-=dt;if(q.t<=0&&!q.mv){q.t=2+Math.random()*4;const c=frontOf(pi,(Math.random()-.5)*(pi.w+1),-pi.d/2+Math.random()*(pi.d+1.6)-.2),cx=coastX(c[1]),tx=Math.max(cx+2.4,Math.min(cx+7,c[0]));q.mv=1;
  mover(q.p,[[q.p.position.x,q.p.position.z],[tx,c[1]]],.9,0,()=>{q.mv=0;if(Math.random()<.5)say(q.p,FMKS,'fmk',3.4,2)})}}}
const FMKS=['Berapa sekilo?','Murah, murah!','Kakapnya segar, Bu!','Tawar dikit dong','Cumi masih hidup!','Bandengnya ada?','Udangnya sekilo berapa?','Bisa dibersihin sekalian?','Tongkol buat balado','Kepitingnya masih gerak!','Lima puluh ribu dua kilo, mau?','Kemarin lebih murah lho','Ambil semua deh, Pak','Timbangannya bener kan?','Buat arisan, borong!','Ikan asinnya juga, Bu','Pagi-pagi udah ramai ya','Dari kapal Pak Udin ini','Kerapu ada nggak?','Pakai es ya, biar awet'];
const FSLOT=[{busy:0,dz:-4},{busy:0,dz:0},{busy:0,dz:4}];let fishT=25;
function stepFisher(dt){if(!S.role)return;fishT-=dt;if(fishT>0)return;fishT=30+Math.random()*40;const pi=named['Pasar Ikan Tanjung'];if(!pi)return;const sl=FSLOT.find(s=>!s.busy),cand=boats.filter(b=>b.userData.orb&&!b.userData.trip);if(!sl||!cand.length)return;
  const bt=cand[Math.floor(Math.random()*cand.length)];sl.busy=1;bt.userData.trip=1;const orb=bt.userData.orb;bt.userData.orb=null;const z=pi.z+sl.dz,sx=coastX(z)+9,st=[bt.position.x,bt.position.z],pts=crSample([st,[(st[0]+sx)/2+5,(st[1]+z)/2+sl.dz],[sx+3,z],[sx,z]],1);
  mover(bt,pts,3.5,0,()=>{const f=person({shirt:'#3f7fb5',type:.45});box(f.userData.limbs.body,.32,.2,.26,'#8a6a44',0,.5,.2,{edge:false});f.userData.nelayan=1;if(typeof kgNpc==='function')kgNpc(f,'nelayan');const shore=[coastX(z)+5.5,z];f.position.set(sx-1.2,.04,z);world.add(f);
    mover(f,[[sx-1.2,z],shore,frontOf(pi,(Math.random()-.5)*2,-pi.d/2-.5)],1.4,0,()=>{say(f,['Ikan segar!','Tongkol, kakap, cumi!','Hasil melaut hari ini','Ombak tinggi, tapi dapat banyak','Kakap merah, Bu, langka!'],'fmk',3.4,2);
      wait(3,()=>mover(f,[[f.position.x,f.position.z],shore,[sx-1.2,z]],1.4,0,()=>{world.remove(f);mover(bt,pts.slice().reverse(),3.5,0,()=>{orb.a=Math.atan2(bt.position.z-orb.cz,bt.position.x-orb.cx);bt.userData.orb=orb;bt.userData.trip=0;sl.busy=0})}))})})}
// ---- kebakaran acak ----
let fireT=300+Math.random()*240;
function stepRandomFire(dt){if(!S.role)return;fireT-=dt;if(fireT>0)return;fireT=360+Math.random()*360;const L=B.filter(b=>b.g&&b.g.parent&&!['puing','garasi','park','sawah','ladang','pkl','lapak','billboard','galian','tpu','kandang','umkmP','cafeP','sewaBoat','ikan'].includes(b.kind));if(!L.length)return;
  const b=L[Math.floor(Math.random()*L.length)];log('Kebakaran di '+b.name+'! Warga panik, damkar dipanggil.','hot');fire(b,12)}
// ---- warga belanja di UMKM ----
let shopT=4;
function stepShop(dt){if(!S.role||!agents)return;shopT-=dt;if(shopT>0)return;shopT=2.5;const SH=B.filter(b=>['umkm','umkmP','pkl','lapak'].includes(b.kind)&&!b.dalam&&b.g&&b.g.parent&&b.g.visible);
  for(let tries=0;tries<6;tries++){const a=agents[Math.floor(Math.random()*agents.length)];if(!a||a.kind!=='p'||a.dead||a.st!=='out'||a.follow||(a.q&&a.q.length)||a.qw>0)continue;const P=a.o.position,s0=SH.find(b=>Math.hypot(b.x-P.x,b.z-P.z)<7);if(!s0)continue;
    const F=frontOf(s0,(Math.random()-.5)*.8,.75),nm=s0.name;a.q=[F,[F[0],F[1],3+Math.random()*3,0,()=>bubble(a.o,pick(['Beli satu, Bang','Berapa?','Yang ini ya','Bungkus!','Kembaliannya ambil aja']),1.6)],[P.x,P.z,0]];break}}
// ---- pesawat amfibi ----
function amphibPlane0(){const g=new THREE.Group(),w='#f6f4ef';const f=add(CYL(.38,.3,3.6,10),w,g,0,0,0,{rx:Math.PI/2});add(CONE(.38,.6,10),w,g,0,0,2.1,{rx:Math.PI/2});add(CONE(.3,1.2,8),w,g,0,.05,-2.35,{rx:-Math.PI/2});
  box(g,.78,.06,3.4,'#2f5d7a',0,-.02,0,{edge:false});box(g,.6,.3,.9,'#9cc9d9',0,.3,.9,{edge:false});box(g,6.4,.08,.95,w,0,.42,.4);box(g,6.4,.09,.2,'#c2412f',0,.43,.05,{edge:false});
  box(g,.08,.9,.7,w,0,.2,-2.6);box(g,2,.06,.55,w,0,.15,-2.7);for(const sx of[-1,1]){box(g,.32,.28,3.1,'#e3b23c',sx*1.15,-1.05,.1);for(const sz of[-.7,.9])box(g,.06,.85,.06,'#5d5a55',sx*1.1,-.7,sz,{edge:false})}
  const pr=new THREE.Group();pr.position.set(0,0,2.42);g.add(pr);box(pr,1.6,.12,.04,'#2b2420',0,-.06,0,{edge:false});box(pr,.12,1.6,.04,'#2b2420',0,-.8,0,{edge:false});g.userData.prop=pr;return g}
let amT=500+Math.random()*300,amBusy=false;
const AML=[92,8];
let toastT=null;function toast(ic,title,msg,act,fn){let el=document.getElementById('toast');if(!el){el=document.createElement('div');el.id='toast';document.body.appendChild(el)}el.innerHTML='';const i=document.createElement('div');i.className='ic';i.textContent=ic;const t=document.createElement('div');const b=document.createElement('b');b.textContent=title;t.append(b,document.createTextNode(msg));el.append(i,t);
  if(act){const k=document.createElement('button');k.textContent=act;k.onclick=()=>{fn&&fn();el.classList.remove('show')};el.append(k)}const x=document.createElement('button');x.className='x';x.textContent='✕';x.onclick=()=>el.classList.remove('show');el.append(x);requestAnimationFrame(()=>el.classList.add('show'));clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('show'),9000)}
function amphib(player){if(amBusy){if(player)log('Pesawat amfibi sudah ada di laut.');return}amBusy=true;const L=AML,wy=()=>-.28+TIDE+1.05,pl=window.AMFIBI=amphibPlane();world.add(pl);const A=[L[0]+90,26,L[1]+30],Bp=[L[0]+16,wy()+.25,L[1]+6],Cp=[L[0]+3,wy(),L[1]+1.2];let tl=0;
  const set=(p,q,k)=>{pl.position.set(p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k,p[2]+(q[2]-p[2])*k);pl.rotation.y=Math.atan2(q[0]-p[0],q[2]-p[2])};const spin=()=>pl.userData.prop.rotation.z+=.9;
  const spray=(n,s)=>{const h=pl.rotation.y,fx=Math.sin(h),fz=Math.cos(h);for(let i=0;i<n;i++)for(const sx of[-1,1])foam(pl.position.x-fx*1.2+Math.cos(h)*sx*.6,pl.position.z-fz*1.2-Math.sin(h)*sx*.6,-fx*s+Math.cos(h)*sx*.8,-fz*s-Math.sin(h)*sx*.8,.5,1.4)};
  if(!player)log('Pesawat amfibi tak dikenal terlihat mendekat dari laut lepas…','hot');
  tween(9,k=>{set(A,Bp,k);pl.rotation.x=-.08;spin()},()=>tween(3,k=>{const e=1-(1-k)*(1-k);set(Bp,Cp,e);pl.position.y=Bp[1]+(wy()-Bp[1])*Math.min(1,k*2);pl.rotation.x=-.05*(1-k);spin();if(k>.3)spray(1,2.5*(1-k))},()=>{
    tween(2,k=>{set(Cp,[L[0],wy(),L[1]],k);spin();spray(k<.5?1:0,.6)},()=>{tl=T;bubble(pl,'…',1.4);toast('🛬','Pesawat amfibi mendarat di laut!',player?'Pesawat sewaanmu sudah menunggu di tengah laut. Speedboat meluncur ke sana.':'Pesawat tak dikenal mendarat di perairan Tanjung Sari. Ada yang mau dijemput?','Lihat',()=>{cam.follow=pl;cam.dist=Math.min(cam.dist,42)});log('Pesawat amfibi mendarat di laut lepas Tanjung Sari.','hot');const sp=SPEED.find(q=>!q.busy);const meet=()=>{wait(Math.max(3,120-(T-tl)),()=>takeoff())};
      if(sp){sp.busy=1;/* pengemudi speedboat (NPC) duduk di jok depan memegang setang; pemain yang ikut (jemput paket) dibonceng di jok belakang */const drv=person({shirt:'#2b2420',pants:'#3d4a3a',type:.6});sp.o.add(drv);seatJet(drv,true);
        if(player===2&&JOBRIDE){JOBRIDE(sp.o);if(me.o&&me.o.parent===sp.o)seatJet(me.o,false)}const s0=[sp.o.position.x,sp.o.position.z],pts=crSample([s0,[s0[0]+6,s0[1]],[(s0[0]+L[0])/2,(s0[1]+L[1])/2+3],[L[0]-3.2,L[1]+.8]],1);sp.o.userData.wake.visible=true;
        mover(sp.o,pts,8,0,()=>{bubble(sp.o,player?'Barang diterima.':'Serah terima…',2,player?'bad':'',1.4);if(player)log('Paket berpindah tangan di tengah laut. Tidak ada saksi… semoga.','hot');wait(5,()=>{mover(sp.o,pts.slice().reverse(),8,0,()=>{sp.o.rotation.y=sp.ry;sp.busy=0;sp.o.remove(drv);if(player===2&&CARGOCB)CARGOCB()});meet()})})}else{meet();if(player===2&&CARGOCB)CARGOCB()}})}))
  function takeoff(){const h=pl.rotation.y,fx=Math.sin(h),fz=Math.cos(h),P0=[pl.position.x,wy(),pl.position.z],C=[22,20,24],W=[-140,42,34];log('Pesawat amfibi lepas landas, terbang rendah di atas kota.');
    const pts=[P0,[P0[0]+fx*22,wy(),P0[2]+fz*22],[P0[0]+fx*40,6,P0[2]+fz*40],[(P0[0]+fx*40+C[0])/2+12,14,(P0[2]+fz*40+C[2])/2],[C[0],C[1],C[2]],[(C[0]+W[0])/2,32,(C[2]+W[2])/2],W];
    const cat=(a,b,c,d,t)=>{const t2=t*t,t3=t2*t;return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3)},at=u=>{const n=pts.length-1,f=Math.min(n-1e-6,u*n),i=Math.floor(f),t=f-i,p=k=>pts[Math.max(0,Math.min(n,k))];return[0,1,2].map(j=>cat(p(i-1)[j],p(i)[j],p(i+1)[j],p(i+2)[j],t))};
    let lh=h;tween(34,k=>{const u=k<.25?k*k*4*.25:k,P=at(u),Q=at(Math.min(1,u+.004));pl.position.set(P[0],P[1],P[2]);const nh=Math.atan2(Q[0]-P[0],Q[2]-P[2]);let dh=Math.atan2(Math.sin(nh-lh),Math.cos(nh-lh));lh=nh;pl.rotation.y=nh;pl.rotation.z+=(Math.max(-.6,Math.min(.6,-dh*25))-pl.rotation.z)*.08;pl.rotation.x=-Math.max(0,Math.min(.25,(Q[1]-P[1])*6));spin();if(P[1]<wy()+.4)spray(2,4)},
      ()=>{if(cam.follow===pl)cam.follow=me.o||null;world.remove(pl);amBusy=false;amT=600+Math.random()*400})}}
function stepAmphib(dt){if(!S.role||amBusy)return;amT-=dt;if(amT<=0){amT=600+Math.random()*400;amphib(0)}}
// ---- sport center: pemain futsal & pengunjung kafetaria ----
const LW=(b,lx,lz)=>{const f=b.ry||0;return[b.x+Math.cos(f)*lx+Math.sin(f)*lz,b.z-Math.sin(f)*lx+Math.cos(f)*lz]};
const FUT={pl:[],ball:null,bp:[0,0],bv:[0,0],hold:null,t:0,pause:0,kick:null};
function sitDown(p){const L=p.userData.limbs;L.lL.rotation.x=L.lR.rotation.x=-1.45;L.aL.rotation.x=L.aR.rotation.x=-.5}
function sportInit(){const ft=named['Lapangan Futsal'];if(ft){const sh=['#c2412f','#3f7fb5'],D=ft.d/2,Wd=ft.w/2;
    const form=[[0,-(D-.5)],[0,D-.5],[-1.3,-D*.55],[1.3,D*.55],[1.3,-D*.5],[-1.3,D*.5],[-.2,-D*.12],[.2,D*.12],[1.6,-D*.15],[-1.6,D*.15]];
    for(let i=0;i<10;i++){const tm=i%2,gk=i<2,p=person({shirt:gk?(tm?'#e3b23c':'#2b2420'):sh[tm],pants:gk?'#2b2420':'#f6f4ef',type:.7});const U=p.userData;U.tm=tm;U.gk=gk;U.home=form[i];U.lp=form[i].slice();U.v=[0,0];U.jit=[0,0];U.jt=Math.random()*2;U.spd=2.6+Math.random()*.8;
      const P=LW(ft,...U.lp);p.position.set(P[0],.1,P[1]);world.add(p);FUT.pl.push(p)}
    FUT.ball=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),M('#f6f4ef'));world.add(FUT.ball);FUT.hold=FUT.pl[6];FUT.t=1}
  const kf=named['Kafetaria Gemerlap'];if(kf&&kf.seats){kf.seats.forEach(st=>{if(Math.random()<.4)return;const p=person();sitDown(p);const P=LW(kf,st.x,st.z);p.position.set(P[0],.17,P[1]);p.rotation.y=(kf.ry||0)+st.ry;world.add(p);st.p=p});
    {const p=person({shirt:'#f6f4ef'});const P=LW(kf,0,-kf.d/2+.35);p.position.set(P[0],.12,P[1]);p.rotation.y=kf.ry||0;world.add(p);const L=p.userData.limbs;tween(1e6,()=>{L.aR.rotation.x=-.6+Math.sin(T*3)*.4})}}
  B.filter(b=>b.pijG).forEach(b=>{b.beds.forEach((bd,i)=>{if(i===2&&Math.random()<.4)return;const c=person();c.rotation.x=Math.PI/2;c.position.set(bd.x,.77,bd.z-.72);b.pijG.add(c);
      const m=person({shirt:pick(['#ff9ad5','#c58cff','#f6f4ef'])});m.position.set(bd.x+.62,.16,bd.z);m.rotation.y=-Math.PI/2;b.pijG.add(m);const L=m.userData.limbs,ph=Math.random()*6;tween(1e6,()=>{const k=Math.sin(T*5+ph);L.aL.rotation.x=L.aR.rotation.x=-1.15+k*.25;L.body.position.y=-.03+k*.02;m.position.z=bd.z+Math.sin(T*.35+ph)*.45})});
    for(const x of[-1.6,1.6]){if(Math.random()<.5)continue;const c=person();sitDown(c);c.position.set(x,.1,b.d/2-.95);b.pijG.add(c);const t=person({shirt:'#ff9ad5'});t.position.set(x,.16,b.d/2-.2);t.rotation.y=Math.PI;sitDown(t);t.position.set(x,-.15,b.d/2+.05);b.pijG.add(t);const L=t.userData.limbs;tween(1e6,()=>{L.aL.rotation.x=L.aR.rotation.x=-.9+Math.sin(T*4+x)*.3})}});
  B.filter(b=>b.kulG).forEach(b=>{b.stalls.forEach((st,i)=>{const p=person({shirt:pick(['#f6f4ef','#e3b23c','#c2412f'])});p.position.set(st.x,.08,st.z-.2);b.kulG.add(p);const L=p.userData.limbs;tween(1e6,()=>{L.aR.rotation.x=-.7+Math.sin(T*(3+i)+i)*.5;L.aL.rotation.x=-.4})});
  })}
function stepSport(dt){const ft=named['Lapangan Futsal'];if(ft&&FUT.ball){const W=ft.w/2-.25,D=ft.d/2,GW=.72,pl=FUT.pl,bp=FUT.bp,bv=FUT.bv,cl=(v,a)=>Math.max(-a,Math.min(a,v));
    const goalZ=tm=>tm?-D:D;
    if(FUT.pause>0){FUT.pause-=dt;if(FUT.pause<=0){bp[0]=0;bp[1]=0;bv[0]=bv[1]=0;FUT.hold=pl[6+((FUT.last||0)?0:1)];FUT.t=1}}
    const kickTo=(p,tx,tz,sp)=>{const dx=tx-bp[0],dz=tz-bp[1],l=Math.hypot(dx,dz)||1;bv[0]=dx/l*sp;bv[1]=dz/l*sp;FUT.hold=null;FUT.lastK=p;FUT.cool=.45;p.userData.kick=.3};
    FUT.cool=Math.max(0,(FUT.cool||0)-dt);
    const h=FUT.hold;
    if(h&&FUT.pause<=0){const U=h.userData,gz=goalZ(U.tm),f=Math.sign(gz);FUT.t-=dt;
      const fx=Math.sin(U.face||0),fz=Math.cos(U.face||0);bp[0]+=((U.lp[0]+fx*.32)-bp[0])*Math.min(1,dt*12);bp[1]+=((U.lp[1]+fz*.32)-bp[1])*Math.min(1,dt*12);
      if(FUT.t<=0){const dg=Math.abs(gz-U.lp[1]);
        if(!U.gk&&dg<D*.75&&Math.random()<.55){kickTo(h,(Math.random()-.5)*GW*2.4,gz+f*.4,7.5+Math.random()*2)}
        else{const mates=pl.filter(q=>q!==h&&q.userData.tm===U.tm&&!q.userData.gk);const fwd=mates.filter(q=>(q.userData.lp[1]-U.lp[1])*f>-.5);const tg=(fwd.length&&Math.random()<.75?fwd:mates)[Math.floor(Math.random()*(fwd.length?fwd.length:mates.length))];
          if(tg)kickTo(h,tg.userData.lp[0]+tg.userData.v[0]*.35,tg.userData.lp[1]+tg.userData.v[1]*.35,5+Math.random()*1.5)}
        FUT.t=.8+Math.random()*1.4}}
    else if(!h){bp[0]+=bv[0]*dt;bp[1]+=bv[1]*dt;const fr=Math.exp(-1.1*dt);bv[0]*=fr;bv[1]*=fr;
      if(Math.abs(bp[0])>W){bp[0]=Math.sign(bp[0])*W;bv[0]*=-.6}
      if(Math.abs(bp[1])>D-.1){if(Math.abs(bp[0])<GW&&FUT.pause<=0){FUT.pause=2.2;FUT.last=bp[1]>0?0:1;const gp=LW(ft,0,bp[1]);bubble(new THREE.Vector3(gp[0],1.2,gp[1]),'GOOOL!',1.4,'',0);bp[1]=Math.sign(bp[1])*(D+.3);bv[0]=bv[1]=0}
        else if(FUT.pause<=0){bp[1]=Math.sign(bp[1])*(D-.1);bv[1]*=-.6}}
      if(FUT.pause<=0&&FUT.cool<=0){for(const p of pl){const U=p.userData;if(Math.hypot(U.lp[0]-bp[0],U.lp[1]-bp[1])<.38&&Math.hypot(bv[0],bv[1])<(U.gk?9:6.5)){FUT.hold=p;FUT.t=.4+Math.random()*1.1;bv[0]=bv[1]=0;if(U.gk)FUT.t=1;break}}}}
    if(h&&FUT.pause<=0){for(const p of pl){const U=p.userData;if(U.tm===h.userData.tm||U.gk)continue;if(Math.hypot(U.lp[0]-bp[0],U.lp[1]-bp[1])<.42&&Math.random()<dt*1.4){FUT.hold=p;FUT.t=.5+Math.random();FUT.cool=.3;break}}}
    const chaser=[0,1].map(tm=>{let best=null,bd=1e9;for(const p of pl){const U=p.userData;if(U.tm!==tm||U.gk||p===FUT.hold)continue;const d=Math.hypot(U.lp[0]-bp[0],U.lp[1]-bp[1]);if(d<bd){bd=d;best=p}}return best});
    for(const p of pl){const U=p.userData;let tx,tz,mx=U.spd;U.jt-=dt;if(U.jt<=0){U.jt=1+Math.random()*2;U.jit=[(Math.random()-.5)*1.4,(Math.random()-.5)*1.4]}
      const att=FUT.hold?FUT.hold.userData.tm:-1,f=Math.sign(goalZ(U.tm));
      if(U.gk){tx=cl(bp[0]*.45,GW-.1);tz=U.home[1]-Math.sign(U.home[1])*Math.max(0,1.2-Math.abs(bp[1]-U.home[1])*.25);mx=2.4;if(!FUT.hold&&Math.abs(bp[1]-U.home[1])<2.2&&Math.abs(bp[0])<1.6){tx=bp[0];tz=bp[1];mx=3.4}}
      else if(p===FUT.hold){const gz=goalZ(U.tm);tx=U.lp[0]+(cl(-U.lp[0]*.3+U.jit[0]*.8,1.5));tz=U.lp[1]+f*1.5;mx=U.spd*.72;const opp=pl.find(q=>q.userData.tm!==U.tm&&!q.userData.gk&&Math.hypot(q.userData.lp[0]-U.lp[0],q.userData.lp[1]-U.lp[1])<1);if(opp)tx+=Math.sign(U.lp[0]-opp.userData.lp[0]||1)*.8}
      else if(p===chaser[U.tm]&&FUT.pause<=0){tx=bp[0]+bv[0]*.25;tz=bp[1]+bv[1]*.25;mx=U.spd*(att===U.tm?.6:1.05)}
      else{const push=att===U.tm?f*1.6:att>=0?-f*1.2:0;tx=U.home[0]*.75+bp[0]*.3+U.jit[0];tz=cl(U.home[1]*.55+bp[1]*.45+push+U.jit[1]*.6,D-.6);mx=U.spd*.75}
      if(FUT.pause>0&&!U.gk){tx=U.home[0];tz=U.home[1]*.6;mx=1.4}
      tx=cl(tx,W);tz=cl(tz,D-.15);const dx=tx-U.lp[0],dz=tz-U.lp[1],dl=Math.hypot(dx,dz),arr=Math.min(1,dl/.6),dvx=dl>.02?dx/dl*mx*arr:0,dvz=dl>.02?dz/dl*mx*arr:0,ac=Math.min(1,dt*5);
      U.v[0]+=(dvx-U.v[0])*ac;U.v[1]+=(dvz-U.v[1])*ac;for(const q of pl){if(q===p)continue;const Q=q.userData,sx=U.lp[0]-Q.lp[0],sz=U.lp[1]-Q.lp[1],sd=Math.hypot(sx,sz);if(sd<.5&&sd>1e-3){U.v[0]+=sx/sd*(.5-sd)*6*dt*4;U.v[1]+=sz/sd*(.5-sd)*6*dt*4}}
      U.lp[0]+=U.v[0]*dt;U.lp[1]+=U.v[1]*dt;const P=LW(ft,U.lp[0],U.lp[1]);p.position.set(P[0],.1,P[1]);
      const sp=Math.hypot(U.v[0],U.v[1]);let want=sp>.35?Math.atan2(U.v[0],U.v[1]):Math.atan2(bp[0]-U.lp[0],bp[1]-U.lp[1]);if(p===FUT.hold)want=Math.atan2(U.v[0]+.001,U.v[1]+f*.5);
      let dd=want-(U.face||0);dd=Math.atan2(Math.sin(dd),Math.cos(dd));U.face=(U.face||0)+dd*Math.min(1,dt*7);p.rotation.y=(ft.ry||0)+U.face;
      const L=U.limbs;U.ph=(U.ph||0)+dt*sp*4.2;const amp=Math.min(1,sp/2.6)*.85,sw=Math.sin(U.ph)*amp;L.lL.rotation.x=sw;L.lR.rotation.x=-sw;L.aL.rotation.x=-sw*.9;L.aR.rotation.x=sw*.9;L.body.position.y=Math.abs(Math.cos(U.ph))*.05*amp;L.body.rotation.x=.12*amp;
      if(U.kick>0){U.kick-=dt;L.lR.rotation.x=-1.3*Math.sin((.3-U.kick)/.3*Math.PI)}}
    const B0=LW(ft,bp[0],bp[1]),bs=Math.hypot(bv[0],bv[1]);FUT.ball.position.set(B0[0],.22+(FUT.hold?Math.abs(Math.sin(T*9))*.04:Math.min(.5,bs*.04)*Math.abs(Math.sin(T*6))),B0[1]);FUT.ball.rotation.x+=dt*(FUT.hold?6:bs*3)}
  const kf=named['Kafetaria Gemerlap'];if(kf&&SPORT&&kf.seats){kfT-=dt;if(kfT<=0){kfT=5+Math.random()*7;const free=kf.seats.filter(q=>!q.p&&!q.res),busy=kf.seats.filter(q=>q.p),fz=kf.d/2,road=[[SPORT.x,SPORT.z1],[SPORT.x,SPORT.z0]];
      if(busy.length&&(Math.random()<.45||!free.length)){const st=busy[Math.floor(Math.random()*busy.length)],p=st.p;st.p=null;rest(p);p.position.y=.12;const out=[[p.position.x,p.position.z],LW(kf,st.x,st.z+.75),LW(kf,0,st.z+.75),LW(kf,0,fz+.3),...road];mover(p,out,1.3,0,()=>world.remove(p))}
      else if(free.length){const st=free[Math.floor(Math.random()*free.length)];st.res=1;const p=person(),S0=[SPORT.x+(Math.random()-.5)*.8,SPORT.z0],Cn=LW(kf,0,-fz+1.3),Sp=LW(kf,st.x,st.z);p.position.set(S0[0],.04,S0[1]);world.add(p);
        mover(p,[S0,[SPORT.x,SPORT.z1],LW(kf,0,fz+.3),LW(kf,0,st.z+.75>-fz+1.3?-fz+1.3:st.z+.75),Cn],1.3,0,()=>{p.position.y=.12;p.rotation.y=(kf.ry||0)+Math.PI;bubble(p,pick(['Nasi goreng satu!','Es teh manis ya','Mie ayam, Bu','Kopi susu satu','Ayam geprek level 3']),1.6);wait(3,()=>mover(p,[Cn,LW(kf,0,st.z+.75),LW(kf,st.x,st.z+.75),Sp],1.1,0,()=>{sitDown(p);p.position.y=.17;p.rotation.y=(kf.ry||0)+st.ry;st.p=p;st.res=0}))})}}}}
// ---- r29: pengunjung datang-pergi, truk pasar, ambulans & mobil jenazah, pemancing dermaga, parkir sport hidup ----
const SAYG={};function say(o,list,key,gap=2.6,sec=1.7){if((SAYG[key]||0)>T)return;SAYG[key]=T+gap;bubble(o,pick(list),sec)}
const VIS=[];function visLoop(b,c){VIS.push({b,c,t:1+Math.random()*4,ppl:[]})}
function visRoad(W){const n=nearestOnEdge(W[0],W[1]),r=n.e.pts[n.i],dx=W[0]-r[0],dz=W[1]-r[1],l=Math.hypot(dx,dz)||1;return[r[0]+dx/l*Math.min(1.7,l*.6),r[1]+dz/l*Math.min(1.7,l*.6)]}
let ADOPTN=0;
function adoptAgent(o,kind){const[,sp,lat]=KINDS[kind];const n=nearestOnEdge(o.position.x,o.position.z),e=n.e,dir=Math.random()<.5?1:-1;if(kind!=='p'&&!o.userData.len){o.userData.len=1.15;o.userData.hw=.24}
  const hb=new THREE.Mesh(kind==='c'?CYL(1,1,1.3,8):CYL(.45,.45,1.4,6),hbM);hb.position.y=.7;hb.visible=false;o.add(hb);
  const a={o,kind,home:false,leave:17.3+Math.random()*2.2,back:5.2+Math.random()*2.8,st:'out',v:0,wt:0,e,dir,s:dir>0?e.cum[n.i]:e.len-e.cum[n.i],sp:sp[0]+Math.random()*(sp[1]-sp[0]),lat:lat(),init:1};
  a.id=identity(kind,o);const aid=agents.length;o.traverse(m=>{m.userData.aid=aid});agents.push(a);if(VEH&&kind!=='p')VEH.push(a);ADOPTN++;return a}
function freeAgentNear(x,z,R,kind='p'){let best=null,bd=R;for(const a of agents){if(!a.o.parent||a.kind!==kind||a.dead||a.st!=='out'||a.follow||a.hold||(a.q&&a.q.length)||a.qw>0||!a.o.visible||a.vis||a.pit)continue;const d=Math.hypot(a.o.position.x-x,a.o.position.z-z);if(d<bd){bd=d;best=a}}return best}
const visRm=(V,q)=>{const i=V.ppl.indexOf(q);if(i>=0)V.ppl.splice(i,1)};
function stepVis(dt){if(!S.role)return;const rain=RAIN.on&&RAIN.k>.5;for(const V of VIS){const{b,c}=V;if(!b.g||!b.g.parent)continue;
  if(rain&&c.rain)for(const q of V.ppl.slice())if(q.st==='stay')visLeave(V,q,1);
  V.t-=dt;if(V.t>0)continue;V.t=c.every[0]+Math.random()*(c.every[1]-c.every[0]);if((rain&&c.rain)||V.ppl.length>=(typeof c.max==='function'?c.max():c.max)||(c.when&&!c.when()))continue;
  let sp;if(c.seats){const fr=(c.seats(b)||[]).filter(q=>!q.v);if(!fr.length)continue;sp=pick(fr);sp.v=1}else{const L=c.spots(b)||[];const fr=L.filter(q=>!V.ppl.some(o=>o.sp&&Math.hypot(o.sp.x-q.x,o.sp.z-q.z)<.3));if(!fr.length)continue;sp=pick(fr)}
  const W=LW(b,sp.x,sp.z),path=c.path?c.path(b,sp):[visRoad(W),W],q={sp,st:'go',path};V.ppl.push(q);
  if(c.bike&&Math.random()<.45&&c.bike.arrive(V,q))continue;
  const a=c.spawn?null:freeAgentNear(path[0][0],path[0][1],c.R||13);
  if(a){q.a=a;q.p=a.o;a.vis=1;q.home=[a.o.position.x,a.o.position.z];a.q=[...path.slice(0,-1).map(p=>[p[0],p[1]]),[W[0],W[1],0,0,()=>visArrive(V,q)]]}
  else{const p=c.spawn?c.spawn():person();q.p=p;q.tmp=1;p.position.set(path[0][0],.04,path[0][1]);world.add(p);mover(p,path,1.2,0,()=>visArrive(V,q))}}}
function visArrive(V,q){const{b,c}=V,sp=q.sp,p=q.p;if(q.st!=='go')return;q.st='stay';const pose=()=>{if(q.st!=='stay')return;p.position.y=c.y!==undefined?c.y:.06;p.rotation.y=(b.ry||0)+(sp.ry!==undefined?sp.ry:Math.PI);if(c.seats)sitDown(p);else rest(p)};pose();wait(.05,pose);
  if(c.say&&Math.random()<.55)say(p,c.say(b,sp),'v'+b.id,3.2);if(c.vanish&&q.tmp){wait(.3,()=>{world.remove(p);visRm(V,q)});return}if(c.inside)wait(.25,()=>{if(q.st==='stay')p.visible=false});
  const st=c.until?1e6:c.stay[0]+Math.random()*(c.stay[1]-c.stay[0]);if(q.a){q.a.qw=st;q.a.qend=()=>visLeave(V,q)}else if(!c.until)wait(st,()=>visLeave(V,q));if(c.until){const chk=()=>{if(q.st!=='stay')return;if(c.until())visLeave(V,q);else wait(2+Math.random()*3,chk)};wait(3,chk)}}
function visLeave(V,q,fast){if(q.st!=='stay')return;q.st='out';const p=q.p;p.visible=true;rest(p);p.position.y=.04;if(fast)say(p,['Hujan! Bubar, bubar!','Neduh dulu!','Basah semua!'],'rain'+V.b.id,1.5);
  if(q.a){const a=q.a;a.qend=null;a.qw=0;a.q=[...q.path.slice(0,-1).reverse().map(t=>[t[0],t[1]]),[q.home[0],q.home[1],0,0,()=>{a.vis=0;if(V.c.seats)q.sp.v=0;visRm(V,q)}]];return}
  if(V.c.bike&&!q.bike){const sl=V.c.bike.slots().find(x=>x.m&&!x.res);if(sl&&Math.random()<.5)q.bike=sl}
  if(q.bike&&V.c.bike){V.c.bike.leave(V,q,fast);return}
  const path=q.path.slice().reverse();path[0]=[p.position.x,p.position.z];
  mover(p,path,fast?2.4:1.2,0,()=>{if(V.c.seats)q.sp.v=0;visRm(V,q);if(!V.c.spawn&&ADOPTN<30){p.position.y=.04;adoptAgent(p,'p')}else world.remove(p)})}
// mancing di sungai: warga yang sedang jalan mampir mancing, lalu lanjut aktivitas
let RB=null,rfT=12,rfN=0;
function stepRiverFish(dt){if(!S.role)return;rfT-=dt;if(rfT>0)return;rfT=15+Math.random()*20;if(rfN>=3||(RAIN.on&&RAIN.k>.5))return;
  if(!RB){RB=[];const RV=RIV.filter(p=>p[0]>-28&&p[0]<coastX(p[1])-6);for(let i=3;i<RV.length-3;i+=5){const a=RV[i-1],b=RV[i+1],tx=b[0]-a[0],tz=b[1]-a[1],l=Math.hypot(tx,tz)||1,nx=tz/l,nz=-tx/l;for(const sd of[-1,1]){const x=RV[i][0]+nx*sd*3.25,z=RV[i][1]+nz*sd*3.25;if(gd(RG,x,z,3.5)<3.4||RECTS.some(q=>dRect(q,x,z)<1))continue;RB.push({x,z,nx:nx*sd,nz:nz*sd,b:0})}}}
  const fr=RB.filter(q=>!q.b);if(!fr.length)return;const sp=pick(fr),a=agents.filter(a=>a.kind==='p'&&!a.dead&&a.st==='out'&&!a.follow&&!a.hold&&!(a.q&&a.q.length)&&!a.vis&&a.o.visible&&Math.hypot(a.o.position.x-sp.x,a.o.position.z-sp.z)<16&&((a.o.position.x-sp.x)*sp.nx+(a.o.position.z-sp.z)*sp.nz)>0)[0];if(!a)return;
  sp.b=1;rfN++;a.vis=1;const P=[a.o.position.x,a.o.position.z],o=a.o,L=o.userData.limbs;let rod=null,ln=null,t=0,nx=8+Math.random()*10;
  a.q=[[sp.x,sp.z,0,0,()=>{a.qw=50+Math.random()*70;wait(.05,()=>{sitDown(o);o.position.y=-.12;o.rotation.y=Math.atan2(-sp.nx,-sp.nz);L.aL.rotation.x=L.aR.rotation.x=-1.1;rod=add(CYL(.012,.018,1.9,4),'#3a3532',L.body,0,.75,.75,{rx:1.05,edge:false,cs:false});ln=add(BX(.006,.9,.006),'#f6f4ef',o,0,.15,1.55,{edge:false,cs:false})});
    const tk=()=>{if(!rod)return;t+=.5;if(t>nx){nx=t+12+Math.random()*14;say(o,['Strike!','Dapet lele!','Sepi, ikannya pada tidur…','Umpannya dimakan!','Lumayan buat lauk'],'rf',4)}if(a.qw>0)wait(.5,tk)};wait(1,tk);
    a.qend=()=>{if(rod)L.body.remove(rod);if(ln)o.remove(ln);rod=null;rest(o);o.position.y=.04}}],[P[0],P[1],0,0,()=>{a.vis=0;sp.b=0;rfN--}]]}
// pegadaian: warga menggadaikan rumah/usaha, segel kalau gagal tebus (20% ke kas pemerintah)
const GADAI=[];
function sealMark(b,txt){if(!b.g)return;if(b.seal)b.g.remove(b.seal);const m=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.34),new THREE.MeshBasicMaterial({map:signTex(txt,txt==='DISEGEL'?'#c2412f':'#e8692c')}));m.position.set(0,1.25,b.d/2+.12);m.userData.keep=1;b.g.add(m);b.seal=m}
function unseal(b){if(b.seal&&b.g)b.g.remove(b.seal);b.seal=null}
function gadaiDay(){const pg=named['Pegadaian Tanjung Sari'];if(!pg)return;
  for(let i=GADAI.length-1;i>=0;i--){const g=GADAI[i],b=g.b;if(S.day<g.due)continue;GADAI.splice(i,1);
    if(Math.random()<.55){b.status='Legal';unseal(b);log(g.nm+' menebus '+b.name+' dari Pegadaian. Segelnya dicopot.')}
    else{b.status='Disegel';sealMark(b,'DISEGEL');const cut=Math.round(g.v*.2*10)/10;S.kas+=cut;log(g.nm+' tak mampu menebus '+b.name+'. Tim Pegadaian menyegelnya; '+jt(cut)+' (20%) masuk kas Pemerintah.','hot')}}
  if(S.myGadai&&S.day>=S.myGadai.due){const g=S.myGadai;S.myGadai=null;if(S.wallet>=g.v){S.wallet-=g.v;log('Gadaianmu jatuh tempo, otomatis ditebus '+jt(g.v)+'.')}else{S.kas+=g.v*.2;log('Kamu gagal menebus gadai. Perhiasanmu dilelang Pegadaian; 20% hasilnya masuk kas Pemerintah.','hot')}}
  if(Math.random()<.5){const L=B.filter(b=>['men','kum','umkm','elit'].includes(b.kind)&&b.owner!=='Kamu'&&b.status==='Legal'&&b.g&&b.g.parent);if(L.length){const b=pick(L),v=Math.round((1+Math.random()*3)*10)/10,nm=pick(NL)+' '+pick(LN),due=S.day+4+Math.floor(Math.random()*4);
    b.status='Gadai';sealMark(b,'GADAI');GADAI.push({b,v,due,nm});log(nm+' menggadaikan '+b.name+' ke Pegadaian senilai '+jt(v)+'. Jatuh tempo '+tglT(due)+'.')}}}
// kendaraan berangkat dari garasi, mampir beberapa titik, pulang lagi ke garasi
function garageTrip(gb,type,stops,done,bx=0){const v=vehicle(type),IN=LW(gb,bx,-.4),DOOR=LW(gb,bx,gb.d/2+.3),F=LW(gb,bx,gb.d/2+2.2);v.position.set(IN[0],.04,IN[1]);v.rotation.y=gb.ry||0;world.add(v);let cur=F;
  const go=k=>{PARKV.delete(v);if(k>=stops.length){const n=nearestOnEdge(F[0],F[1]),r=n.e.pts[n.i];let pts=routeV(cur[0],cur[1],r[0],r[1]);if(pts.length<2)pts=[cur,r];wait(Math.max(0,Math.hypot(r[0]-v.position.x,r[1]-v.position.z)/9-1.5),()=>garage(gb,true));mover(v,[[v.position.x,v.position.z],...pts,F,DOOR,IN],9,.6,()=>{garage(gb,false);world.remove(v);done&&done()});return}
    const sp=stops[k],n=nearestOnEdge(sp.p[0],sp.p[1]),r=n.e.pts[n.i];let pts=routeV(cur[0],cur[1],r[0],r[1]);if(pts.length<2)pts=[cur,r];if(k===0)pts=[IN,DOOR,F,...pts];else pts=[[v.position.x,v.position.z],...pts];cur=r;
    mover(v,pts,sp.sp||9,.6,()=>{PARKV.add(v);if(k===0)garage(gb,false);
      /* stop dengan jalur masuk lahan parkir (sp.inP): belok masuk pelan, muat, lalu keluar lagi ke jalan */
      if(sp.inP&&sp.inP.length){const R0=[v.position.x,v.position.z];mover(v,[R0,...sp.inP],3.2,0,()=>{sp.fn&&sp.fn(v);wait(sp.w||3,()=>{const back=sp.inP.slice().reverse();mover(v,[[v.position.x,v.position.z],...back.slice(1),R0],3.2,0,()=>go(k+1))})});return}
      sp.fn&&sp.fn(v);wait(sp.w||3,()=>go(k+1))})};
  garage(gb,true,()=>go(0));return v}
function npcDeath(o){const gb=named['Garasi Ambulans RSUD'],rs=named['RSUD Tanjung Sari'],tp=named['TPU Kampung Bawah']||B.find(b=>b.kind==='tpu'),P=[o.position.x,o.position.z];
  if(!gb||!rs){callVehicle('ambulans',P[0],P[1],rs||B[0],()=>world.remove(o));return}log('Ambulans keluar dari garasi RSUD menjemput korban.','hot');
  garageTrip(gb,'ambulans',[{p:P,sp:12,w:2.5,fn(v){bubble(v,'Ambulans!',1.6,'',1.7);world.remove(o)}},{p:frontOf(rs,0,1.5),sp:12,w:3,fn(v){bubble(v,'Ke kamar jenazah RSUD',1.8,'',1.8)}}],null,-gb.w/4);
  wait(60+Math.random()*60,()=>garageTrip(gb,'jenazah',[{p:frontOf(rs,0,1.5),w:5,fn(v){bubble(v,'Mobil jenazah menjemput',1.8,'',1.8)}},{p:tp?[tp.x,tp.z]:P,w:6,fn(v){bubble(v,'Dimakamkan di '+(tp?tp.name:'TPU'),2,'',1.8);log('Jenazah warga dibawa mobil jenazah hitam ke '+(tp?tp.name:'TPU')+'.')}}],null,gb.w/4))}
// truk pasar: ambil hasil sawah & ikan, bongkar di Pasar Sembako
// pedagang kecil dekat Kantor Koran: buka pagi, bubar saat hujan atau jam 9 malam
const VEND=[];let vendT=2;
function cartObj(i){const g=new THREE.Group(),c=['#c2412f','#3f7fb5','#e3b23c','#3f8a5e'][i%4];box(g,.95,.6,.55,c,0,.25,0);box(g,1,.05,.6,'#f6efe1',0,.85,0,{edge:false});for(const s of[-1,1])add(CYL(.14,.14,.05,10),'#26221f',g,s*.5,.16,0,{rz:Math.PI/2,edge:false});
  add(CYL(.025,.025,1.3,5),'#6d5a48',g,-.38,1.3,0,{edge:false});add(CONE(.62,.3,8),['#d2693f','#3f8a8c','#e0b04a','#7b5ea7'][i%4],g,-.38,2.05,0,{});if(i%2)add(CYL(.12,.12,.28,8),'#bdb8ae',g,.2,1.0,0,{});else for(let k=0;k<5;k++)add(SPH0(.07),pick(['#e3b23c','#d0342c','#7fb84f']),g,-.05+k*.1,.93,0,{edge:false,cs:false});return g}
function stepVend(dt){if(!S.role||!window.VENDP)return;vendT-=dt;if(vendT>0)return;vendT=2;const open=HOUR>=6&&HOUR<21&&!(RAIN.on&&RAIN.k>.4);
  VENDP.forEach((v,i)=>{const V=VEND[i]||(VEND[i]={st:'off'});const n=nearestOnEdge(v.x,v.z),r=n.e.pts[n.i],dx=v.x-r[0],dz=v.z-r[1],l=Math.hypot(dx,dz)||1,S0=[r[0]+dx/l*1.7,r[1]+dz/l*1.7];
    if(open&&V.st==='off'&&Math.random()<.35){V.st='go';const c=cartObj(i),p=person({shirt:pick(['#f6efe1','#c2412f','#3f7fb5'])});c.position.set(S0[0],.04,S0[1]);p.position.set(S0[0],.04,S0[1]);world.add(c);world.add(p);V.c=c;V.p=p;
      mover(c,[S0,[v.x,v.z]],.8,0,()=>{c.rotation.y=v.ry+Math.PI/2;V.st='on'});mover(p,[S0,[v.x+Math.sin(v.ry)*-.7,v.z+Math.cos(v.ry)*-.7]],.8,0,()=>{p.rotation.y=v.ry;const L=p.userData.limbs;V.tw=1;tween(1e6,()=>{if(V.tw)L.aR.rotation.x=-.6+Math.sin(T*3+i)*.4})})}
    else if(!open&&V.st==='on'){V.st='leave';V.tw=0;rest(V.p);say(V.p,HOUR>=21||HOUR<6?['Tutup dulu, besok lagi!','Pulang, udah malam']:['Hujan! Tutup dulu','Neduh, neduh!'],'vend',2);
      mover(V.c,[[v.x,v.z],S0],1,0,()=>{});mover(V.p,[[V.p.position.x,V.p.position.z],S0],1,0,()=>{world.remove(V.c);V.p.position.y=.04;if(ADOPTN<30)adoptAgent(V.p,'p');else world.remove(V.p);V.st='off'})}})}
// ---- jadwal harian kota ----
const inH=(a,b)=>a<b?HOUR>=a&&HOUR<b:HOUR>=a||HOUR<b,isJumat=()=>S.day%7===5,SHOLAT=[[4.5,5.3],[11.9,12.8],[15.1,15.8],[17.9,18.6],[19.1,19.8]];
const sholat=()=>SHOLAT.some(([a,b])=>inH(a,b)),doorSpots=(n,dz=.45)=>b=>{const r=[];for(let i=0;i<n;i++)r.push({x:(i-(n-1)/2)*.45,z:b.d/2+dz+(i%2)*.3,ry:Math.PI});return r};
function scheduleInit(){const N=n=>B.filter(b=>b.name===n||b.kind===n);
  N('masjid').forEach(b=>visLoop(b,{spots:doorSpots(8),every:[.5,1.4],max:()=>isJumat()&&inH(11.9,12.8)?22:10,when:sholat,until:()=>!sholat(),inside:1,R:22,say:()=>['Assalamualaikum','Ayo sholat dulu','Jumatan, jangan telat!']}));
  N('sekolah').forEach(b=>visLoop(b,{spots:doorSpots(10,.5),every:[.4,1.1],max:16,when:()=>inH(6,7.4),until:()=>!inH(6,13),inside:1,spawn:()=>{const p=person({shirt:'#f6f4ef',pants:Math.random()<.5?'#7a8c96':'#34548a',type:.75});p.scale.setScalar(.85);box(p.userData.limbs.body,.24,.3,.12,pick(['#c2412f','#3f7fb5','#2b2420']),0,.45,-.15,{edge:false,cs:false});return p},say:()=>['Pagi, Bu Guru!','PR matematika udah?','Telat nih!','Upacara hari ini?']}));
  [...N('puskes'),...N('rs'),...N('rss')].forEach(b=>visLoop(b,{spots:doorSpots(4),every:[5,11],max:4,when:()=>b.kind==='puskes'?inH(7,16):true,stay:[25,55],inside:1,R:18,say:()=>['Batuk terus, Dok','Antre nomor berapa?','Kontrol tensi','Anak saya demam']}));
  N('bank').forEach(b=>visLoop(b,{spots:b=>[0,1,2].map(i=>({x:(i-1)*.3,z:b.d/2+.35,ry:Math.PI})),every:[3,6],max:5,when:()=>inH(8,15),stay:[10,20],inside:1,R:18,say:()=>['Antre lama banget','Mau setor tunai','Transfer ke kampung','Ambil gaji bulanan']}));
  N('hotel').forEach(b=>{visLoop(b,{spots:doorSpots(3),every:[10,20],max:3,when:()=>inH(13,22),inside:1,vanish:1,spawn:traveler,say:()=>['Check-in atas nama Budi','Kamar yang lihat laut ya','Dari terminal langsung ke sini']});
    let ht=8;VIS.push({b,c:{every:[1,1],max:0},t:1e9,ppl:[],tick(dt){if(!S.role||!inH(6,11))return;ht-=dt;if(ht>0)return;ht=12+Math.random()*14;const F=frontOf(b,0,.5),p=traveler(),S0=visRoad(F);p.position.set(F[0],.04,F[1]);world.add(p);say(p,['Check-out, makasih!','Lanjut ke terminal'],'ht'+b.id,3);mover(p,[F,S0],1.2,0,()=>{if(ADOPTN<30)adoptAgent(p,'p');else world.remove(p)})}})});
  [...N('club'),...N('karaoke')].forEach(b=>visLoop(b,{spots:doorSpots(5),every:[3,8],max:8,when:()=>inH(20,3),until:()=>!inH(20,3.2),inside:1,R:20,say:()=>['Malam ini pesta!','Room VIP masih ada?','Ladies night, Bro','Satu botol lagi']}));
  const mm=named['Minimarket 24 Jam'];if(mm)visLoop(mm,{spots:b=>[-1,0,1].map(i=>({x:i*.25,z:b.d/2+.32,ry:Math.PI})),every:[3,7],max:()=>inH(22,5)?2:5,stay:[8,16],inside:1,R:15,say:()=>['Kopi sachet sepuluh','Pulsa dua puluh ribu','Ada promo?','Rokoknya satu bungkus','Mi instan lima']})}
// ---- pedagang kaki lima buka pagi, bubar saat hujan atau jam 9 malam ----
let pklT=3;function stepPKL(dt){if(!S.role)return;pklT-=dt;if(pklT>0)return;pklT=2;const rain=RAIN.on&&RAIN.k>.4;
  B.filter(b=>(b.kind==='pkl'||b.kind==='lapak')&&b.g&&b.g.parent&&!b.gone&&!(typeof KD!=='undefined'&&b===KD.pecel)).forEach((b,i)=>{if(b.ofs===undefined)b.ofs=Math.random()*.8;const open=!rain&&inH(6+b.ofs,21-b.ofs*.5);const st=b.pst||'on';
    const n=nearestOnEdge(b.x,b.z),r=n.e.pts[n.i],dx=b.x-r[0],dz=b.z-r[1],l=Math.hypot(dx,dz)||1,S0=[r[0]+dx/l*1.7,r[1]+dz/l*1.7];
    if(!open&&st==='on'&&Math.random()<.5){b.pst='leave';b.g.visible=false;const c=cartObj(i),p=person({shirt:pick(['#f6efe1','#c2412f','#3f7fb5','#3f8a5e'])});c.position.set(b.x,.04,b.z);p.position.set(b.x+.6,.04,b.z);world.add(c);world.add(p);
      say(p,rain?['Hujan! Tutup dulu','Neduh, neduh!','Dagangan basah semua']:['Tutup dulu, besok lagi!','Pulang, udah malam','Laris hari ini, alhamdulillah'],'pkl',2.5);
      mover(c,[[b.x,b.z],S0],1,0,()=>{});mover(p,[[p.position.x,p.position.z],S0],1,0,()=>{world.remove(c);if(ADOPTN<30)adoptAgent(p,'p');else world.remove(p);b.pst='off'})}
    else if(open&&st==='off'&&Math.random()<.15){b.pst='come';const c=cartObj(i),p=person({shirt:pick(['#f6efe1','#c2412f','#3f7fb5','#3f8a5e'])});c.position.set(S0[0],.04,S0[1]);p.position.set(S0[0],.04,S0[1]);world.add(c);world.add(p);
      mover(p,[S0,[b.x+.6,b.z]],.9,0,()=>{});mover(c,[S0,[b.x,b.z]],.9,0,()=>{world.remove(c);world.remove(p);b.g.visible=true;b.pst='on'})}})}
// ---- kapal yacht di tengah laut: titik transaksi barang, dibawa speedboat ke Gedung Tua ----
const YL=[96,34];let yBusy=false,yT=900+Math.random()*400;
function yachtObj(){/* superyacht abu-perak: lambung gelap bergaris merah, 3 tingkat, dek kayu belakang, dek atas biru muda, pagar, tiang antena */const g=new THREE.Group(),SV='#b4b9be',SV2='#cdd1d5',WD='#c98b5a',GL='#2b3a4a',NI={edge:false,cs:false};
  const hl=hullGeo(7,1.9,.95);add(hl,SV,g,0,0,0);{const r=add(hl,'#c2412f',g,0,-.01,0,{edge:false});r.scale.set(1.012,.37,1.004);const k=add(hl,'#1f2328',g,0,-.02,0,{edge:false});k.scale.set(1.022,.32,1.008)}
  box(g,1.86,.06,6.2,WD,0,.72,-.1,{edge:false});for(let i=0;i<10;i++)box(g,1.84,.004,.02,'#9c6a42',0,.78,-3+i*.62,NI);
  box(g,1.62,.56,3.9,SV2,0,.78,-.15);box(g,1.64,.2,3.4,GL,0,.95,-.2,NI);for(const sx of[-1,1])for(let k=0;k<5;k++)box(g,.02,.06,.16,'#e9ecef',sx*.83,1.2,.6+k*-.3,{ry:sx*.5,edge:false,cs:false});
  box(g,1.7,.05,4.1,SV,0,1.34,-.2);box(g,1.4,.46,2.7,SV2,0,1.39,-.5);box(g,1.42,.16,2.3,GL,0,1.55,-.45,NI);box(g,1.5,.05,1.2,WD,0,1.86,-1.75,{edge:false});box(g,1.5,.05,1.0,WD,0,1.37,-2.75,{edge:false});
  box(g,1.05,.16,1.5,'#8ec3e0',0,1.85,-.15);box(g,.9,.12,.5,GL,0,1.88,.45,NI);
  for(const[x,z]of[[-.5,-.2],[.5,-.2],[-.5,-1.1],[.5,-1.1]])box(g,.04,.5,.04,SV,x,2.0,z,{edge:false});box(g,1.25,.05,1.15,'#d9dde0',0,2.5,-.65);
  add(CYL(.025,.03,1.2,6),'#d9d6cf',g,0,3.0,-.5,{edge:false});box(g,.4,.03,.03,'#d9d6cf',0,3.2,-.5,{edge:false,cs:false});box(g,.05,.05,.05,'#ff4a3a',0,3.62,-.5,NI);add(CYL(.015,.015,.6,5),'#d9d6cf',g,.25,2.8,-.9,{edge:false});
  box(g,.75,.1,.55,'#efe6cf',-.25,.78,2.0,{edge:false});box(g,.55,.1,.55,'#efe6cf',.35,.78,1.55,{edge:false});add(CYL(.26,.26,.06,12),'#7fd0e6',g,0,.79,2.75,{edge:false});
  {const rl=(x0,z0,x1,z1,y)=>{const len=Math.hypot(x1-x0,z1-z0),ry=Math.atan2(x1-x0,z1-z0);box(g,.025,.025,len,'#e9ecef',(x0+x1)/2,y+.26,(z0+z1)/2,{ry,edge:false,cs:false});const n=Math.max(1,Math.round(len/.45));for(let k=0;k<=n;k++)box(g,.02,.26,.02,'#e9ecef',x0+(x1-x0)*k/n,y,z0+(z1-z0)*k/n,{edge:false,cs:false})};
    for(const sx of[-1,1]){rl(sx*.9,-3.1,sx*.9,2.2,.78);rl(sx*.72,-2.35,sx*.72,-1.15,1.9)}rl(-.9,-3.1,.9,-3.1,.78);rl(-.72,-2.35,.72,-2.35,1.9)}
  box(g,.18,.18,.18,'#2b2420',0,.3,-3.45,{edge:false});return g}
function yacht(player){if(yBusy){if(player)log('Kapal yacht sudah berlabuh di tengah laut.');return}yBusy=true;const y=yachtObj(),A=[YL[0]+70,YL[1]-30];y.position.set(A[0],-.25+TIDE,A[1]);y.rotation.y=Math.atan2(YL[0]-A[0],YL[1]-A[1]);world.add(y);
  tween(22,k=>{const e=1-(1-k)*(1-k);y.position.set(A[0]+(YL[0]-A[0])*e,-.25+TIDE+Math.sin(T*1.3)*.05+badaiY(y.position.x,y.position.z)*.7,A[1]+(YL[1]-A[1])*e);if(k<.9)for(const sx of[-1,1])if(Math.random()<.3)foam(y.position.x-Math.sin(y.rotation.y)*4.6+Math.cos(y.rotation.y)*sx*.8,y.position.z-Math.cos(y.rotation.y)*4.6-Math.sin(y.rotation.y)*sx*.8,0,0,.5,1.2)},()=>{
    toast('🛥️','Kapal yacht berlabuh di tengah laut',player?'Speedboat sewaanmu meluncur menjemput barang.':'Kapal asing tanpa bendera. Speedboat terlihat menghampirinya…','Lihat',()=>{cam.follow=y;cam.dist=Math.min(cam.dist,42)});log('Kapal yacht misterius berlabuh di tengah laut.','hot');
    const bob=()=>{if(!y.parent)return;y.position.y=-.25+TIDE+Math.sin(T*1.3)*.05+badaiY(y.position.x,y.position.z)*.7;y.rotation.z=Math.sin(T*.9)*.03*(1+SEAMAT.uniforms.uB.value);wait(SEAMAT.uniforms.uB.value>.01?0:.1,bob)};bob();
    const sp=SPEED.find(q=>!q.busy),done=()=>wait(Math.max(5,140-15),()=>{log('Kapal yacht mengangkat jangkar dan menghilang di cakrawala.');const P0=[y.position.x,y.position.z],E=[P0[0]+90,P0[1]+50];y.rotation.y=Math.atan2(E[0]-P0[0],E[1]-P0[1]);tween(20,k=>{y.position.x=P0[0]+(E[0]-P0[0])*k*k;y.position.z=P0[1]+(E[1]-P0[1])*k*k},()=>{if(cam.follow===y)cam.follow=me.o||null;world.remove(y);yBusy=false;yT=900+Math.random()*500})});
    if(!sp){done();if(player===2&&CARGOCB)CARGOCB();return}sp.busy=1;if(player===2&&JOBRIDE)JOBRIDE(sp.o);const gt=B.find(b=>b.name==='Gedung Tua'),s0=[sp.o.position.x,sp.o.position.z],sh=[coastX(-7)+2.2,-7],hy=y.rotation.y,sisi=(a,l)=>[YL[0]+Math.sin(hy)*a-Math.cos(hy)*l,YL[1]+Math.cos(hy)*a+Math.sin(hy)*l],/* merapat di lambung samping yacht, bukan di haluannya */to=crSample([s0,[s0[0]+8,s0[1]],[(s0[0]+YL[0])/2,(s0[1]+YL[1])/2-3],sisi(8,3),sisi(-1.2,2.05)],1);sp.o.userData.wake.visible=true;
    mover(sp.o,to,8,0,()=>{bubble(sp.o,player?'Barang diterima, Bos.':'Serah terima…',2,player?'bad':'',1.4);wait(6,()=>{const to2=crSample([[sp.o.position.x,sp.o.position.z],sisi(-4.5,3.4),sisi(-3.5,6),[YL[0]-20,(YL[1]+sh[1])/2],[sh[0]+8,sh[1]+2],sh],1);
      mover(sp.o,to2,8,0,()=>{const p=person({shirt:'#2b2420'});box(p.userData.limbs.body,.36,.26,.3,'#8a6a44',0,.98,0,{edge:false});p.position.set(sh[0]-1.6,.04,sh[1]);world.add(p);const G=gt?frontOf(gt,0,.6):[42,-10];
        mover(p,[[sh[0]-1.6,sh[1]],[44.4,-9],[44.1,-12.2],[42.9,-12.75],G],1.3,0,()=>{bubble(p,'Masuk gedung, cepat!',1.6,'bad');log((player?'Barangmu':'Barang selundupan')+' masuk ke Gedung Tua lewat jalur laut.','hot');if(player===1){S.wallet+=5;S.heat+=8}if(player===2&&CARGOCB)CARGOCB();wait(1.2,()=>world.remove(p))});
        wait(3,()=>{const back=crSample([[sp.o.position.x,sp.o.position.z],[sh[0]+10,sh[1]+12],sp.home],1);mover(sp.o,back,8,0,()=>{sp.o.rotation.y=sp.ry;sp.o.userData.wake.visible=false;sp.busy=0})});done()})})})})}
function stepYacht(dt){if(!S.role||yBusy)return;yT-=dt;if(yT<=0){yT=900+Math.random()*500;yacht(0)}}
// ---- kota yang bereaksi: jendela menyala malam, jalan berlubang, grafiti wilayah, demo & karangan bunga ----
const WINL=[],POT={g:null,pts:[]},GRAF=[];let winT=0,demoG=null,flowG=null;
function cityInit(){const late=new Set(['cafe','cafeK','cafeS','cafeP','club','karaoke','hotel','rs','rss','mini','polres','pos','terminal','spbu','kost']),office=new Set(['gov','kantor','sekolah','bank','dinas','puskes','pabrik','gadai']);
  B.forEach(b=>{if(!b.g)return;const mats=new Map();b.g.traverse(o=>{if(!o.isMesh||!o.material||!o.material.color)return;const hx='#'+o.material.color.getHexString();if(hx!=='#566e7c'&&hx!=='#566e7d')return;if(!mats.has(hx)){const m=o.material.clone();mats.set(hx,m)}o.material=mats.get(hx)});
    /* tengah kota (sekitar alun-alun): gedung-gedung menyala sepanjang malam; yang tak punya kaca diberi jendela kecil */const ctr=Math.hypot(b.x-RC[0],b.z-RC[1])<24&&!['park','parkir','billboard','pkl','lapak','tpu','puing','galian','umkmP','cafeP','sewaBoat','kuliner','futsal','padel','sawah','ladang','kandang'].includes(b.kind);
    if(!mats.size)return;const on=ctr?17.3+Math.random()*.8:17.6+Math.random()*1.6,kind=ctr||late.has(b.kind)?'late':office.has(b.kind)?'office':'home';const off=kind==='late'?30:kind==='office'?18.5+Math.random()*1.5:22+Math.random()*3.5;let j=0;for(const m of mats.values())WINL.push({m,on:on+j++*.6,off:off-j*.4,lit:-1})});
  const E=EDGES.filter(e=>!e.out);for(let i=0;i<36;i++){const e=pick(E),k=6+Math.floor(Math.random()*(e.pts.length-12));if(k<0||!e.pts[k])continue;const[x,z]=posAt(e,1,e.cum[k],(Math.random()-.5)*1.4);POT.pts.push([x,z,.18+Math.random()*.2,Math.random()*3])}
  POT.g=new THREE.Group();world.add(POT.g);updPot();grafiti();demoCheck()}
function stepCity(dt){winT-=dt;if(winT>0)return;winT=1;const h=HOUR<6?HOUR+24:HOUR;for(const w of WINL){const lit=h>=w.on&&h<w.off?1:0;if(lit!==w.lit){w.lit=lit;w.m.color.set(lit?'#ffd98a':'#566e7c');if(w.m.emissive)w.m.emissive.set(lit?'#7a5a20':'#000000')}}}
function updPot(){if(!POT.g)return;for(const c of [...POT.g.children])POT.g.remove(c);const n=Math.round((1-(S.road??.8))*POT.pts.length);for(let i=0;i<n;i++){const[x,z,r,a]=POT.pts[i];const m=new THREE.Mesh(new THREE.CircleGeometry(r,9),M('#4a4540'));m.rotation.x=-Math.PI/2;m.rotation.z=a;m.scale.y=.7;m.position.set(x,.05,z);m.raycast=()=>{};POT.g.add(m);
  if(i%3===0){const c=new THREE.Mesh(new THREE.CircleGeometry(r*.5,7),M('#6a8fa0'));c.rotation.x=-Math.PI/2;c.position.set(x+.05,.055,z);c.raycast=()=>{};POT.g.add(c)}}if(MERGEB&&n){mergeGroup(POT.g);POT.g.children.forEach(c=>c.raycast=()=>{})}}
const GFT={};function grafTex(t,c){const k=t+c;if(GFT[k])return GFT[k];const cv=document.createElement('canvas');cv.width=256;cv.height=96;const g=cv.getContext('2d');g.translate(128,52);g.rotate(-.08);g.font='bold italic 40px sans-serif';g.textAlign='center';g.lineWidth=9;g.strokeStyle='#1d1b1a';g.strokeText(t,0,12);g.fillStyle=c;g.fillText(t,0,12);for(let i=0;i<14;i++){g.fillStyle=c;g.globalAlpha=.6;g.fillRect(-110+Math.random()*220,22+Math.random()*16,2,6+Math.random()*10)}return GFT[k]=new THREE.CanvasTexture(cv)}
function grafiti(){GRAF.forEach(([b,m])=>{if(b.g)b.g.remove(m)});GRAF.length=0;const me2=S.role==='preman'||S.role==='mafia';
  B.forEach(b=>{if(!b.g||!b.g.parent||['park','sawah','ladang','kandang','pkl','lapak','billboard','tpu','parkir','futsal','padel','galian','umkmP','cafeP','sewaBoat','puing','kuliner'].includes(b.kind))return;let t=null,c=null;
    if(b.owner==='Kamu'&&me2){t=S.role==='preman'?'GENG PASAR':'KELUARGA BARU';c='#ffd34f'}else if(/Wiranata/.test(b.owner)){t='WRN';c='#ff4f9a'}else if(/Preman|Bang Jali/.test(b.owner)){t='JALI CREW';c='#7fd3ff'}if(!t)return;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(b.d*.8,2.2),.8),new THREE.MeshBasicMaterial({map:grafTex(t,c),transparent:true,depthWrite:false}));m.position.set(b.w/2+.04,.75,0);m.rotation.y=Math.PI/2;m.userData.keep=1;b.g.add(m);GRAF.push([b,m])})}
