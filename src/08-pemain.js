/* Mafia: Kota Kecil — Karakter pemain, rute, adegan 3D */
/* ---------- KARAKTER PEMAIN, RUTE & ADEGAN 3D ---------- */
const fxBox=$('#fx');
const movers=[],tweens=[],bubs=[];
function smoothPath(P,k=4){if(P.length<7)return P;const o=[P[0]];for(let i=1;i<P.length-1;i++){let x=0,z=0,n=0;for(let j=Math.max(0,i-k);j<=Math.min(P.length-1,i+k);j++){x+=P[j][0];z+=P[j][1];n++}o.push([x/n,z/n])}o.push(P[P.length-1]);return o}
function mover(o,pts,sp,lat,onDone){const U0=o.userData||{};if((U0.wheels||U0.limbs)&&pts.length>2){const P=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[i+1];P.push(a);if(b){const l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let t=.5;t<l;t+=.5)P.push([a[0]+(b[0]-a[0])*t/l,a[1]+(b[1]-a[1])*t/l])}}pts=smoothPath(P,U0.wheels?Math.max(5,Math.round((U0.len||3)*2.2)):3)}for(let j=movers.length-1;j>=0;j--)if(movers[j].o===o)movers.splice(j,1);const m={o,pts,cum:cumOf(pts),s:0,sp,lat,onDone};m.len=m.cum[m.cum.length-1];if(U0.wheels&&lat>0){m.c0=curbLat(o,pts[0]);m.c1=curbLat(o,pts[pts.length-1])}movers.push(m);return m}
/* batch4: kendaraan yang berhenti/berangkat di badan jalan menepi ke pinggir (bukan di tengah jalan) */
function curbLat(o,p){if(!p||typeof gd!=='function'||gd(RG,p[0],p[1],3)>.55||onOut(p[0],p[1]))return null;return Math.max(.3,1.25-vHW(o)-.06)}
const rest=o=>{const L=o.userData.limbs;if(L){L.lL.rotation.x=L.lR.rotation.x=L.aL.rotation.x=L.aR.rotation.x=0}};
/* batch4: animasi jalan natural: ayunan kaki/lengan sesuai kecepatan dengan easing, badan naik-turun & bergoyang halus,
   lengan kanan memegang payung saat hujan; NPC jauh dari kamera diperbarui lebih jarang (hemat) */
let WFR=0;const WCP=new THREE.Vector3();
function umbPose(o,L,dt){const u=o.userData.umb;if(!u||!u.visible)return false;const e=Math.min(1,dt*10);L.aR.rotation.x+=(-1.0-L.aR.rotation.x)*e;L.aR.rotation.z+=(-.26-L.aR.rotation.z)*e;
  u.rotation.order='ZYX';u.rotation.set(-L.aR.rotation.x,0,-L.aR.rotation.z);u.position.set(0,-.37,.022);return true}
function walkAnim(o,ph,sp,dt){const L=o.userData.limbs;if(!L)return ph;sp=sp||1.2;ph+=dt*sp*7.2;
  const id=o.id||0;if((id+WFR)%3&&o.position.distanceToSquared(WCP)>2200){return ph}/* jauh: 1 dari 3 frame */
  const dd=(id+WFR)%3?dt:dt*3,e=Math.min(1,dd*14),a=Math.min(.62,.36+sp*.17),sn=Math.sin(ph),cs=Math.cos(ph);
  const lt=sn*a,at=-sn*a*.75;L.lL.rotation.x+=(lt-L.lL.rotation.x)*e;L.lR.rotation.x+=(-lt-L.lR.rotation.x)*e;L.aL.rotation.x+=(at-L.aL.rotation.x)*e;
  if(!umbPose(o,L,dd)){L.aR.rotation.x+=(-at-L.aR.rotation.x)*e;L.aR.rotation.z+=(0-L.aR.rotation.z)*e}
  if(L.body){L.body.position.y=Math.abs(cs)*.022;L.body.rotation.z=sn*.025;L.body.rotation.y=sn*.06}return ph}
{const _tick=()=>{WFR=(WFR+1)%3;WCP.copy(camera.position);requestAnimationFrame(_tick)};requestAnimationFrame(_tick)}
const PARKV=new Set();/* batch10: mobil parkir statis yang bisa dicuri (bukan showroom) */const PCARS=[];{const v0=vehicle;vehicle=function(t){const g=v0.apply(this,arguments);if(g&&g.userData)g.userData.vtype=t;return g}}
function OPP(h1,h2){return Math.cos(h1-h2)<-.7}
function moverGap(m){const o=m.o;if(!o.userData.wheels||!VEH)return 1e9;let g=1e9;
  const T2=q=>OPP(o.rotation.y,q.rotation.y)?(obbOv(fpOf(o),fpOf(q),-.04)?0:1e9):Math.min(fpGap(o,q),m.th!==undefined?fpGap(o,q,null,m.th):1e9);
  for(const b of VEH){if(b.dead||!b.o.visible||b.st!=='out'||b.o===o)continue;const v=T2(b.o);if(v<g)g=v}
  for(const q of MOVV){if(q===o||!q.parent)continue;const v=T2(q);if(v<g)g=v}for(const q of PARKV){if(q===o||!q.parent)continue;const v=fpGap(o,q);if(v<g)g=v}return g}
function obbOv(A,B,mg){const dx=B.x-A.x,dz=B.z-A.z,R=A.l+A.w+B.l+B.w+Math.max(0,mg);if(dx*dx+dz*dz>R*R)return false;const sa=Math.sin(A.h),ca=Math.cos(A.h),sb=Math.sin(B.h),cb=Math.cos(B.h),C=Math.abs(sa*sb+ca*cb),S=Math.abs(sa*cb-ca*sb);
  return!(Math.abs(dx*sa+dz*ca)>A.l+C*B.l+S*B.w+mg||Math.abs(dx*ca-dz*sa)>A.w+S*B.l+C*B.w+mg||Math.abs(dx*sb+dz*cb)>B.l+C*A.l+S*A.w+mg||Math.abs(dx*cb-dz*sb)>B.w+S*A.l+C*A.w+mg)}
const fpOf=o=>({x:o.position.x,z:o.position.z,h:o.rotation.y,l:(o.userData.len||2)/2,w:vHW(o)});
function moverPose(m,s){s=Math.min(m.len,s);let lo=0,hi=m.cum.length-1;while(hi-lo>1){const c=(lo+hi)>>1;if(m.cum[c]<=s)lo=c;else hi=c}const p=m.pts[lo],q=m.pts[hi]||p,t=(s-m.cum[lo])/((m.cum[hi]-m.cum[lo])||1),tx=q[0]-p[0],tz=q[1]-p[1],l=Math.hypot(tx,tz)||1,k0=Math.min(1,s/2),k1=Math.min(1,Math.max(0,(m.len-s)/2.5));let f=outLat(p[0],p[1],m.lat,tx);if(m.lj)f*=m.lj(s);if(k0<1){const a=m.c0!=null?m.c0:0;f=a+(f-a)*k0}if(k1<1){const a=m.c1!=null?m.c1:0;f=a+(f-a)*k1}f+=m.ov||0;
  return{x:p[0]+tx*t+tz/l*f,z:p[1]+tz*t-tx/l*f,h:Math.atan2(tx,tz)}}
function moverSweep(m){const o=m.o,U=o.userData,l=(U.len||2)/2,w=vHW(o)+.12,oth=[];for(const b of VEH){if(b.dead||!b.o.visible||b.st!=='out'||b.o===o)continue;if(b.o.position.distanceTo(o.position)<l+9)oth.push(fpOf(b.o))}
  for(const q of MOVV)if(q!==o&&q.parent&&q.position.distanceTo(o.position)<l+9)oth.push(fpOf(q));for(const q of PARKV)if(q!==o&&q.parent&&q.position.distanceTo(o.position)<l+9)oth.push(fpOf(q));if(!oth.length)return 1e9;
  for(const L of[.5,1.1,1.8,2.6]){if(m.s+L>m.len-.8)break;const P=moverPose(m,m.s+L);P.l=l;P.w=w;if(oth.some(B=>OPP(P.h,B.h)?obbOv({...P,w:w-.14},B,-.06):obbOv(P,B,.1)))return L-.55}return 1e9}
function moverBlocked(m){return moverGap(m)<.35}
/* mobil darurat (m.dar, mis. polisi ke blokade demo): menyalip — kalau ada kendaraan di depan jalurnya, geser lateral (m.ov) ke celah kosong
   (cek pose ke depan dengan obbOv), kembali ke jalur setelah lewat; kalau kedua sisi terhalang ia melambat/berhenti, tidak pernah tembus */
function ovSweep(m,off,Ls){const o=m.o,U=o.userData,l=(U.len||2)/2,w=vHW(o)+.1,sv=m.ov,oth=[],near=q=>q.position.distanceTo(o.position)<l+9;
  for(const b of VEH||[]){if(b.dead||!b.o.visible||b.st!=='out'||b.o===o)continue;if(near(b.o))oth.push(fpOf(b.o))}
  for(const q of MOVV)if(q!==o&&q.parent&&near(q))oth.push(fpOf(q));for(const q of PARKV)if(q!==o&&q.parent&&near(q))oth.push(fpOf(q));
  if(!oth.length)return 1e9;m.ov=off;let hit=1e9;for(const L of Ls){if(m.s+L>m.len-.2)break;const P=moverPose(m,Math.max(0,m.s+L));P.l=l;P.w=w;if(oth.some(B=>obbOv(P,B,.08))){hit=L;break}}m.ov=sv;return hit}
function ovStep(m,dt){m.ovC=(m.ovC||0)-dt;const cur=m.ovT||0;
  if(m.ovC<=0){m.ovC=.15;const F=[.4,1,1.7,2.5,3.4,4.4,5.5],sisa=m.len-m.s;
    if(sisa>3&&ovSweep(m,cur,F)<4.5){for(const o of[-1.2,1,-1.5,1.3,0]){if(o===cur)continue;if(ovSweep(m,o,[-.4,...F])>=1e8){m.ovT=o;break}}}
    else if(cur!==0&&ovSweep(m,0,[-2.2,-1.4,-.6,...F])>=1e8)m.ovT=0}
  const d=(m.ovT||0)-(m.ov||0),st=Math.sign(d)*Math.min(Math.abs(d),dt*1.8);m.ov=(m.ov||0)+st;m.ovV=st/Math.max(dt,1e-3)}
function stepMovers(dt){const blink=Math.floor(T*4)%2;for(let j=movers.length-1;j>=0;j--){const m=movers[j];if(m.o.userData.wheels){MOVV.add(m.o);m.bw=(m.bw||0);if(m.dar){ovStep(m,dt);/* sudah terlanjur bertumpuk saat berangkat: boleh lepas sebentar supaya tidak terkunci */if(!(m.gh>0)&&moverGap(m)<-.05)m.gh=.5}const g=!m.rev&&m.s>.08&&m.len-m.s>.4&&!(m.gh>0)?Math.min(moverGap(m),moverSweep(m)):1e9,blk=g<.35,wq=blk&&!m.tlw;/* antre lampu merah bukan macet */if(wq)m.bw+=dt;else m.bw=0;m.bt=wq?(m.bt||0)+dt:Math.max(0,(m.bt||0)-dt*.5);/* saling kunci: mundur sebentar / dilompatkan jauh dari kamera (136), tidak pernah menembus */if((m.mdr>0||m.bt>9)&&!m.dar&&typeof LLA!=='undefined'&&LLA.urai(m,dt))continue;if(m.gh>0)m.gh-=dt;m.o.userData.mblk=m.bw>1.5;if(m.bw>8&&VEH&&(m.bw>25||Math.hypot(m.o.position.x-cam.t.x,m.o.position.z-cam.t.z)>cam.dist*.6)){const U=m.o.userData,l=(U.len||2)/2,w=vHW(m.o)+.15,P=[.5,1.2,2,2.8,3.6].filter(L=>m.s+L<m.len).map(L=>{const q=moverPose(m,m.s+L);q.l=l;q.w=w;return q});VEH.forEach(b=>{if(!b.dead&&b.o.visible&&b.st==='out'&&(fpGap(m.o,b.o)<1.4||P.some(q=>obbOv(q,fpOf(b.o),.15))))unjam(b)});m.bw=5}if(m.cv===undefined)m.cv=m.o.userData.cv||0;const tv=Math.min(m.sp,Math.max(1.2,(m.len-m.s)*1.6),Math.max(0,(g-.3)*2.4));m.cv+=Math.max(-14*dt,Math.min(4*dt,tv-m.cv));m.s=Math.min(m.len,m.s+dt*m.cv);if(m.cv<.01&&blk)continue}else m.s=Math.min(m.len,m.s+dt*m.sp);
  let lo=0,hi=m.cum.length-1;while(hi-lo>1){const c=(lo+hi)>>1;if(m.cum[c]<=m.s)lo=c;else hi=c}
  const p=m.pts[lo],q=m.pts[hi]||p,t=(m.s-m.cum[lo])/((m.cum[hi]-m.cum[lo])||1);let tx=q[0]-p[0],tz=q[1]-p[1];const l=Math.hypot(tx,tz);
  let f=0;if(l>1e-3){f=outLat(p[0],p[1],m.lat,tx);if(m.lj)f*=m.lj(m.s);const k0=Math.min(1,m.s/2),k1=Math.min(1,Math.max(0,(m.len-m.s)/2.5));if(k0<1){const a=m.c0!=null?m.c0:0;f=a+(f-a)*k0}if(k1<1){const a=m.c1!=null?m.c1:0;f=a+(f-a)*k1}}f+=m.ov||0;const nx=l?tz/l:0,nz=l?-tx/l:0;
  m.o.position.x=p[0]+(q[0]-p[0])*t+nx*f;m.o.position.z=p[1]+(q[1]-p[1])*t+nz*f;
  if(l>1e-3){const hh=Math.atan2(tx,tz)+(m.rev?Math.PI:0)+(m.dar&&m.ovV?Math.atan2(m.ovV,Math.max(1.5,m.cv||0))*.8:0);m.th=hh;let d=hh-m.o.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));if(m.o.userData.wheels){const mr=dt*(1.5+(m.cv||m.sp)*1.2);m.o.rotation.y+=Math.max(-mr,Math.min(mr,d*Math.min(1,dt*7)))}else m.o.rotation.y+=d*Math.min(1,dt*10)}
  const U=m.o.userData;if(U.wheels)U.wheels.forEach(w=>w.rotation.x-=dt*(m.cv||0)/.17);if(U.siren){U.siren[0].visible=!!blink;U.siren[1].visible=!blink}
  if(U.limbs){m.ph=walkAnim(m.o,m.ph||0,m.sp,dt)}
  if(m.s>=m.len){movers.splice(j,1);if(U.wheels){MOVV.delete(m.o);U.cv=m.cv}if(U.limbs)rest(m.o);m.onDone&&m.onDone()}}}
function tween(dur,fn,done){tweens.push({t:0,dur,fn,done})}
const wait=(s,f)=>tween(s,null,f);
/* pembersihan benda lama saat mulai: langsung di frame pertama (tidak terlihat lenyap), diulang sekali untuk yang datang belakangan */const sapuAwal=f=>{wait(.05,f);wait(4,f)};
function stepTweens(dt){for(let j=tweens.length-1;j>=0;j--){const w=tweens[j];w.t+=dt;const k=Math.min(1,w.t/w.dur);w.fn&&w.fn(k);if(k>=1){tweens.splice(j,1);w.done&&w.done()}}}
const V3=new THREE.Vector3();
function bubble(obj,text,sec=1.8,cls='',dy=1.7){const el=document.createElement('div');el.className='bub '+cls;el.textContent=text;fxBox.appendChild(el);bubs.push({el,obj,dy,t:0,sec,rise:cls.includes('float')})}
function stepBubs(dt){for(let j=bubs.length-1;j>=0;j--){const b=bubs[j];b.t+=dt;const P=b.obj.isVector3?b.obj:b.obj.position;if(!P){b.el.remove();bubs.splice(j,1);continue}V3.set(P.x,P.y+b.dy+(b.rise?b.t*.9:0),P.z).project(camera);
  b.el.style.left=((V3.x+1)/2*innerWidth)+'px';b.el.style.top=((1-V3.y)/2*innerHeight)+'px';b.el.style.opacity=V3.z>1?0:Math.min(1,(b.sec-b.t)*3);
  if(b.t>=b.sec){b.el.remove();bubs.splice(j,1)}}}
const face=(o,x,z)=>{o.rotation.y=Math.atan2(x-o.position.x,z-o.position.z)};
const limbs=o=>o.userData.limbs;
function point(o,sec){const L=limbs(o);if(!L)return;L.aR.rotation.x=-1.5;wait(sec,()=>{L.aR.rotation.x=0})}
function armsUp(o){const L=limbs(o);if(L){L.aL.rotation.x=L.aR.rotation.x=-2.8}}
function fall(o){o.rotation.order='YXZ';tween(.45,k=>{o.rotation.x=k*1.45;o.position.y=.04+k*.1})}
function backOff(o,from,d=.8){const dx=o.position.x-from.position.x,dz=o.position.z-from.position.z,l=Math.hypot(dx,dz)||1,x0=o.position.x,z0=o.position.z;
  tween(.35,k=>{o.position.x=x0+dx/l*d*k;o.position.z=z0+dz/l*d*k})}
function lunge(o,to){const x0=o.position.x,z0=o.position.z,dx=to.position.x-x0,dz=to.position.z-z0;tween(.4,k=>{const s=Math.sin(k*Math.PI)*.35;o.position.x=x0+dx*s;o.position.z=z0+dz*s})}
function fly(from,to,c='#ffd34f',geo){const m=new THREE.Mesh(geo||CYL(.09,.09,.03,10),glow(c));world.add(m);const a=from.position.clone(),b=to.position.clone();
  tween(.6,k=>{m.position.set(a.x+(b.x-a.x)*k,.9+Math.sin(k*Math.PI)*.8,a.z+(b.z-a.z)*k);m.rotation.x+=.3},()=>world.remove(m))}
function dust(x,z){const m=new THREE.Mesh(SPH(.4,6),new THREE.MeshBasicMaterial({color:0xb9a98c,transparent:true,opacity:.6,depthWrite:false}));m.position.set(x,.3,z);world.add(m);tween(1.4,k=>{m.position.y=.3+k*1.2;m.scale.setScalar(1+k*2);m.material.opacity=.6*(1-k)},()=>world.remove(m))}
function excavator(){const g=new THREE.Group();g.userData.wheels=[];for(const sd of[-1,1]){box(g,.32,.32,1.7,'#2b2420',sd*.48,0,0);for(let i=0;i<5;i++)add(CYL(.12,.12,.34,8),'#4a4540',g,sd*.48,.16,-.64+i*.32,{rz:Math.PI/2,edge:false,cs:false})}
  const up=new THREE.Group();up.position.y=.34;g.add(up);box(up,1.1,.5,1.3,'#e3b23c',0,0,-.1);box(up,.6,.65,.6,'#e3b23c',-.22,.5,.2);box(up,.56,.5,.04,'#9cc9d9',-.22,.62,.51,{edge:false});box(up,1.12,.18,.4,'#3a3532',0,0,-.7);
  const arm=new THREE.Group();arm.position.set(.25,.45,.45);up.add(arm);const boom=new THREE.Group();arm.add(boom);box(boom,.16,.16,1.5,'#e3b23c',0,0,.75);boom.rotation.x=-.6;
  const stick=new THREE.Group();stick.position.set(0,.08,1.45);boom.add(stick);box(stick,.13,.13,1.1,'#e3b23c',0,0,.55);stick.rotation.x=1.3;const bk=new THREE.Group();bk.position.set(0,0,1.1);stick.add(bk);box(bk,.36,.28,.3,'#5d5a55',0,-.14,.08);bk.rotation.x=.4;
  g.userData.ex={up,boom,stick,bk};texify(g,2);return g}
function gusurAnim(L,done){const tg=L[0];if(!tg){done();return}const base=named['Markas Satpol PP']||tg,gal=named['Galian Pasir']||B.find(q=>q.kind==='galian')||base;
  const go=(v,from,sp,cb)=>{const s=nearestOnEdge(from.x,from.z),s0=s.e.pts[s.i],t=nearestOnEdge(tg.x,tg.z),t0=t.e.pts[t.i];let pts=routeV(s0[0],s0[1],t0[0],t0[1]);if(pts.length<2)pts=[s0,t0];v.position.set(pts[0][0],.04,pts[0][1]);world.add(v);mover(v,pts,sp,.6,()=>cb(pts))};
  const car=vehicle('pickup');box(car,.52,.04,.17,'#2b2420',0,.88,-.015,{edge:false});car.userData.siren=[glowBox(car,.22,.09,.15,'#ff8a1a',-.14,.915,-.015),glowBox(car,.22,.09,.15,'#ffd34f',.14,.915,-.015)];
  const ex=excavator();bubble(car,'Satpol PP!',1.6,'bad',1.6);log('Mobil dinas Satpol PP dan ekskavator keluar dari markas menuju '+tg.name+'.','hot');let carPts;
  go(car,base,8,p=>{carPts=p;bubble(car,'Bongkar!',1.6,'bad',1.6)});
  go(ex,gal,4.5,pts=>{const X=ex.userData.ex;let i=0;const next=()=>{const b=L[i++];if(!b){wait(1,()=>{done();mover(ex,pts.slice().reverse(),4.5,.6,()=>world.remove(ex));if(carPts)mover(car,carPts.slice().reverse(),8,.6,()=>world.remove(car));else world.remove(car)});return}
      const p=ex.position,ang=Math.atan2(b.x-p.x,b.z-p.z)-ex.rotation.y;tween(2.4,k=>{X.up.rotation.y=ang*Math.min(1,k*3);const d=Math.sin(Math.min(1,Math.max(0,(k-.3)/.7))*Math.PI*2);if(typeof exkDig==='function')exkDig(X,d);else{X.boom.rotation.x=-.6+Math.max(0,d)*.55;X.stick.rotation.x=1.3-Math.max(0,d)*.6;X.bk.rotation.x=.4+d*.5}
        if(k>.45&&b.g){b.g.rotation.z=Math.sin(T*30)*.05*(1-k);b.g.scale.y=Math.max(.05,1-(k-.45)/.55);if(R()<.25)dust(b.x+(R()-.5)*1.5,b.z+(R()-.5)*1.5)}},()=>{if(b.g){world.remove(b.g);b.gone=1}next()})};next()})}
function damkarTruck0(){const g=new THREE.Group();g.userData.wheels=[];g.userData.len=3.8;box(g,1.1,.9,1.05,'#c8372d',0,.25,1.2);box(g,1.12,.36,.45,'#4a5c68',0,.72,1.45,{edge:false});box(g,1.1,1,2.4,'#c8372d',0,.25,-.55);
  box(g,1.12,.08,3.7,'#f2efe8',0,.72,0,{edge:false,cs:false});box(g,.5,.12,2.7,'#bdb8ae',0,1.28,-.4);for(let i=0;i<6;i++)box(g,.5,.04,.06,'#8d8f86',0,1.4,-1.6+i*.45,{edge:false});
  box(g,1.08,.12,3.7,'#3a3532',0,.2,0,{edge:false});g.userData.siren=[glowBox(g,.22,.1,.2,'#ff3b30',-.3,1.15,1.25),glowBox(g,.22,.1,.2,'#3b7bff',.3,1.15,1.25)];lights(g,1.1,.45,1.73,-1.8);
  for(const[x,z]of[[-.52,1.15],[.52,1.15],[-.52,-.6],[.52,-.6],[-.52,-1.25],[.52,-1.25]])wheel(g,x,z,.22,.16);texify(g,3);return g}
const DROPS=[],DROPG=new THREE.SphereGeometry(.07,5,4),DROPM=new THREE.MeshBasicMaterial({color:0xcfeaf5,transparent:true,opacity:.8,depthWrite:false});
function drop(p,v,life){let d=DROPS.find(q=>!q.on);if(!d){if(DROPS.length>500)return;const m=new THREE.Mesh(DROPG,DROPM);m.raycast=()=>{};world.add(m);d={m};DROPS.push(d)}Object.assign(d,{on:1,p:p.slice(),v:v.slice(),t:0,life});d.m.visible=true}
function stepSpray(dt){for(const d of DROPS){if(!d.on)continue;d.t+=dt;if(d.t>=d.life){d.on=0;d.m.visible=false;continue}d.v[1]-=9.8*dt;for(let i=0;i<3;i++)d.p[i]+=d.v[i]*dt;d.m.position.set(d.p[0],d.p[1],d.p[2]);d.m.scale.setScalar(.7+d.t*1.6)}}
function garage(d0,open,done){const ds=d0.doors||[];tween(.9,k=>{const q=open?k:1-k;ds.forEach(m=>{m.scale.y=1-q*.92;m.position.y=m.userData.y0+2.02*q*.92/2})},done)}
function damkarGo(b,st){const ds=B.filter(q=>q.kind==='damkar'&&q!==b);if(!ds.length)return;ds.sort((p,q)=>Math.hypot(p.x-b.x,p.z-b.z)-Math.hypot(q.x-b.x,q.z-b.z));const d0=ds[0];
  const f=d0.ry||0,L=(lx,lz)=>[d0.x+Math.cos(f)*lx+Math.sin(f)*lz,d0.z-Math.sin(f)*lx+Math.cos(f)*lz],IN=L(.95,-.6),DOOR=L(.95,d0.d/2+.3),F=L(.95,d0.d/2+2.6);
  const v=damkarTruck(),s=nearestOnEdge(F[0],F[1]),s0=s.e.pts[s.i],tg=nearestOnEdge(b.x,b.z),t0=tg.e.pts[tg.i];let pts=routeV(s0[0],s0[1],t0[0],t0[1]);if(pts.length<2)pts=[s0,t0];
  pts=[IN,DOOR,F,...pts];v.position.set(IN[0],.04,IN[1]);v.rotation.y=Math.atan2(DOOR[0]-IN[0],DOOR[1]-IN[1]);v.visible=false;world.add(v);v.userData.wait=1;garage(d0,true,()=>{v.visible=true;v.userData.wait=0});
  const mv0=mover;mover=(o,p,sp,lat,cb)=>{mover=mv0;const go=()=>v.userData.wait?wait(.1,go):mv0(o,p,sp,lat,cb);go()};bubble(v,'Damkar meluncur!',1.8,'',2.1);log('Damkar dari '+d0.name+' meluncur ke '+b.name+'.');
  mover(v,pts,11,.6,()=>{PARKV.add(v);/* truk tetap searah jalan; hanya semprotan (monitor di atap) yang diarahkan ke rumah */const pa=pts[pts.length-2],pb=pts[pts.length-1];if(pa&&pb&&Math.hypot(pb[0]-pa[0],pb[1]-pa[1])>.05)v.rotation.y=Math.atan2(pb[0]-pa[0],pb[1]-pa[1]);const ang=Math.atan2(b.x-v.position.x,b.z-v.position.z);bubble(v,'Semprot!',1.4,'',2.1);const H=(b.top||3)*.7;
    tween(60,()=>{if(st.done||v.userData.goneSpray)return;const n=[v.position.x+Math.sin(ang)*.45,1.75,v.position.z+Math.cos(ang)*.45],tt=.85;
      for(let i=0;i<5;i++){const tx=b.x+(R()-.5)*b.w*.5,tz=b.z+(R()-.5)*b.d*.5,vy=(H+(R()-.5)*.8-n[1])/tt+4.9*tt;drop(n,[(tx-n[0])/tt+(R()-.5)*.4,vy,(tz-n[2])/tt+(R()-.5)*.4],tt+.05)}st.water+=1/60});
    const back=()=>{if(!st.done){wait(.5,back);return}v.userData.goneSpray=1;wait(1.5,()=>{bubble(v,st.burnt?'Terlambat…':'Api padam!',1.6,st.burnt?'bad':'ok',2.1);log(st.burnt?'Damkar terlambat. '+b.name+' sudah jadi arang.':'Api di '+b.name+' berhasil dipadamkan.',st.burnt?'hot':'ok');PARKV.delete(v);/* pulang tanpa putar balik: lurus ke depan, lalu jalur terpendek ke pos damkar */let back2;try{back2=routeFwd(v.position.x,v.position.z,v.rotation.y,s0[0],s0[1]).concat([F,DOOR,IN])}catch(e){console.error(e)}if(!back2||back2.length<3)back2=pts.slice().reverse();mover(v,back2,11,.6,()=>{world.remove(v);garage(d0,false)})})};back()})}
function burnDown(b){const old=b.name;if(b.owner==='Kamu')setMarker(b,false);rebuild(b,'puing','Puing '+old,'Legal');b.owner=b.own0='Pemerintah';b.tag=null;b.shops=null;
  log(old+' hangus terbakar, damkar tidak sempat menolong. Pemerintah berhak menentukan bangunan pengganti.','hot');toast('🔥',old+' hangus',S.role==='pemerintah'?'Damkar terlambat. Pilih mau dibangun apa di lahan ini.':'Damkar terlambat. Lahannya kini diurus Pemerintah.',S.role==='pemerintah'?'Pilih':'Lihat',()=>{cam.t.set(b.x,0,b.z);openPanel(b)})}
function fire(b,sec){const g=new THREE.Group();g.position.set(b.x,.12,b.z);g.rotation.y=b.ry||0;const fl=[],sm=[],em=[],H=b.top||3,FG=CONE(.5,1.4,7);
  for(let i=0;i<16;i++){const roof=i<8,x=(R()-.5)*b.w*.8,z=roof?(R()-.5)*b.d*.7:(R()<.5?1:-1)*(b.d/2+.05),y=roof?H*.78+R()*.3:.6+R()*(H*.6);
    const c=new THREE.Mesh(FG,glow(pick(['#ff7a1a','#ff9a2a','#ffc23a'])));c.position.set(x,y,z);c.userData.b=[x,y,z,.5+R()*.8,R()*6];const k=new THREE.Mesh(FG,glow('#fff1a8'));k.scale.setScalar(.45);k.position.y=-.15;c.add(k);g.add(c);fl.push(c)}
  const SG=new THREE.IcosahedronGeometry(.5,1),pl=new THREE.PointLight(0xff8a3a,2.2,14);pl.position.set(0,H,0);g.add(pl);world.add(g);let acc=0;const st={life:0,water:0,done:false};
  tween(sec+120,k=>{if(st.done)return;const dt=Math.min(.05,T-(st.lt||T));st.lt=T;st.life+=dt;if(!st.burnt&&st.life>60&&st.water<.4&&b.kind!=='puing'){st.burnt=1;st.water=99;burnDown(b)}const fade=Math.min(1,st.life*3)*Math.max(0,1-st.water/5)*(st.life>sec+70?Math.max(0,1-(st.life-sec-70)/4):1);if(fade<.01&&st.life>1){st.done=true;pl.intensity=0;world.remove(g);return}pl.intensity=(1.6+Math.sin(T*23)*.5+Math.sin(T*37)*.3)*fade*1.4;
    fl.forEach(c=>{const[x,y,z,s0,ph]=c.userData.b,f=s0*fade*(.75+Math.abs(Math.sin(T*11+ph))*.45+Math.sin(T*27+ph*2)*.12);c.scale.set(f*.8,f*(1.1+Math.sin(T*15+ph)*.3),f*.8);c.position.set(x+Math.sin(T*6+ph)*.06,y+f*.5,z);c.rotation.y=T*2+ph});
    acc+=1/60;if(acc>.12&&fade>.05){acc=0;const p=new THREE.Mesh(SG,new THREE.MeshBasicMaterial({color:st.water>0?pick([0xd9d6cf,0xbdb8ae,0x9a958d]):pick([0x3a3532,0x55504a,0x6d675f]),transparent:true,opacity:.7,depthWrite:false}));p.position.set((R()-.5)*b.w*.6,H+.5,(R()-.5)*b.d*.6);p.userData.v=[(R()-.5)*.4,1.2+R()*.8,(R()-.5)*.4,0];g.add(p);sm.push(p);
      if(R()<.7){const e=new THREE.Mesh(BX(.06,.06,.06),glow('#ffcf5a'));e.position.set((R()-.5)*b.w*.7,H*.8,(R()-.5)*b.d*.7);e.userData.v=[(R()-.5)*1.4,2+R()*2,(R()-.5)*1.4,0];g.add(e);em.push(e)}}
    for(const arr of[sm,em])for(let i=arr.length-1;i>=0;i--){const p=arr[i],v=p.userData.v;v[3]+=1/60;p.position.x+=v[0]/60+(arr===sm?.25/60:0);p.position.y+=v[1]/60;p.position.z+=v[2]/60;
      if(arr===sm){p.scale.setScalar(.5+v[3]*1.1);p.material.opacity=Math.max(0,.7-v[3]*.22)}else p.visible=Math.sin(T*40+i)>-.6;if(v[3]>(arr===sm?3.2:1.2)){g.remove(p);arr.splice(i,1)}}},()=>{st.done=true;world.remove(g)});
  bubble(b.g,'KEBAKARAN!',2.5,'bad',H+1.2);wait(1.2,()=>damkarGo(b,st));return st}
function crowd(b,sec){const g=[],f=b.ry||0;for(let i=0;i<9;i++){const p=person(),r=b.d/2+1.6+(i%3)*.6,s=(Math.floor(i/3)-1)*1+(R()-.5)*.4;
  p.position.set(b.x+Math.sin(f)*r+Math.cos(f)*s,.04,b.z+Math.cos(f)*r-Math.sin(f)*s);p.rotation.y=f+Math.PI;armsUp(p);world.add(p);g.push(p)}
  bubble(g[1],'Turunkan!',sec*.8,'bad');bubble(g[7],'Lawan!',sec*.6,'bad');tween(sec,k=>{g.forEach((p,i)=>{limbs(p).body.position.y=Math.abs(Math.sin(T*6+i))*.12})},()=>g.forEach(p=>world.remove(p)))}
function callVehicle(type,x,z,fromB,onArrive,onBack){const v=vehicle(type);const st=nearestOnEdge(fromB.x,fromB.z),s0=st.e.pts[st.i];let pts=(type==='polisi'?rutePol:routeV)(s0[0],s0[1],x,z).slice(0,-1);
  if(pts.length<2)pts=[s0,[x,z]];const cum=cumOf(pts),L=cum[cum.length-1];if(L>45){const i=cum.findIndex(c=>c>L-45);pts=pts.slice(Math.max(0,i))}
  v.position.set(pts[0][0],.04,pts[0][1]);if(pts[1])v.rotation.y=Math.atan2(pts[1][0]-pts[0][0],pts[1][1]-pts[0][1]);world.add(v);
  mover(v,pts,13,.6,()=>{PARKV.add(v);bubble(v,type==='ambulans'?'Ambulans!':'Polisi!',1.6,'',1.7);wait(1.6,()=>{onArrive&&onArrive();wait(.8,()=>(PARKV.delete(v),mover(v,pts.slice().reverse(),13,.6,()=>{world.remove(v);onBack&&onBack()})))})});return v}

// ---- karakter pemain ----
const LOOK={preman:{shirt:'#2b2420',pants:'#3d4a3a',type:.65},mafia:{shirt:'#efe9dc',pants:'#efe9dc',type:.65},aparat:{shirt:'#8a6a44',pants:'#4a3b30',type:.55},pemerintah:{shirt:'#b5523b',pants:'#2b2420',type:.35}};
const HOME={preman:'Pasar Sembako Sukamaju',mafia:'Club Neon Biru',aparat:'Polres Tanjung Sari',pemerintah:'Kantor Bupati'};
const me={o:null,busy:0};
function makeMe(fresh,at){const old=me.o;const o=person(LOOK[S.role]||LOOK.preman);o.scale.setScalar(1.2);o.rotation.order='YXZ';
  if(S.role==='mafia'){const t=add(BX(.022,.17,.006),MP('#c2412f','kilap'),limbs(o).body,0,.73,.077,{edge:false,cs:false});t.rotation.x=-.12}
  o.userData.star=add(new THREE.OctahedronGeometry(.15,0),glow('#ffd34f'),o,0,1.5,0,{edge:false,cs:false});
  let p;if(at)p=at;else if(old&&!fresh){p=[old.position.x,old.position.z];o.rotation.y=old.rotation.y}else{const hb=named[HOME[S.role]]||ps,n=nearestOnEdge(hb.x,hb.z),q=n.e.pts[n.i];p=[q[0]+.8,q[1]+.8]}
  if(old)world.remove(old);o.position.set(p[0],.04,p[1]);world.add(o);me.o=o}
const RIVW=RIV.filter(p=>p[0]<57),inRiv=(x,z)=>md(x,z,RIVW)<2.7&&gd(RG,x,z,3)>1.4;
function motorP0(){const g=new THREE.Group();g.userData.wheels=[];g.userData.len=1.15;g.userData.hw=.24;wheel(g,0,.42,.15,.08);wheel(g,0,-.4,.15,.08);box(g,.12,.12,.8,'#2b2420',0,.2,0,{edge:false});box(g,.26,.32,.36,'#c2412f',0,.24,.3);box(g,.24,.1,.5,'#2b2420',0,.44,-.1,{edge:false});
  box(g,.5,.04,.04,'#5d5a55',0,.7,.38,{edge:false});box(g,.16,.12,.08,'#2b2420',0,.5,.5,{edge:false});glowBox(g,.12,.08,.04,'#fff3c4',0,.52,.545);glowBox(g,.12,.05,.03,'#d23b2e',0,.4,-.48);vehStyle(g,3);return g}
function myVeh(){const r=S.role||'preman';if(me.car&&me.car.role===r)return me.car;if(me.car)world.remove(me.car.o);let o;
  if(r==='preman')o=motorP();else if(r==='mafia')o=motorMafia();else if(r==='aparat')o=vehicle('polisi');else{VCOL='#f6f4ef';o=vehicle('sedan');VCOL=null;if(r==='pemerintah')box(o,.02,.12,.02,'#c2412f',.33,.5,.86,{edge:false})}
  const P=me.o.position,n=nearestOnEdge(P.x,P.z),q=n.e.pts[n.i],dx=P.x-q[0],dz=P.z-q[1],l=Math.hypot(dx,dz)||1;o.position.set(q[0]+dx/l*1.6,.04,q[1]+dz/l*1.6);o.rotation.y=Math.atan2(-dz,dx);world.add(o);
  me.car={o,role:r,sp:r==='preman'||r==='mafia'?9:8};return me.car}
function walkTo(x,z,done,force){if(!me.o||(me.busy&&!force))return;const P=me.o.position;if(S.role&&Math.hypot(x-P.x,z-P.z)>12){driveTo(x,z,done);return}walkFoot(x,z,done,force)}
function driveTo(x,z,done){if(window.NYT)return NYT.antar(x,z,done);/* 145 */const c=myVeh(),cp=c.o.position,side=[cp.x+Math.cos(c.o.rotation.y)*.9,cp.z-Math.sin(c.o.rotation.y)*.9];
  const go=()=>{let pts=route(cp.x,cp.z,x,z);pts.pop();if(pts.length<2){walkFoot(x,z,done,true);return}me.busy=1;const bike=c.role==='preman'||c.role==='mafia';if(bike){c.o.add(me.o);me.o.position.set(0,.12,-.12);me.o.rotation.set(0,0,0);me.o.scale.setScalar(1);sitDown(me.o);const L=me.o.userData.limbs;L.lL.rotation.x=L.lR.rotation.x=-1.2;L.aL.rotation.x=L.aR.rotation.x=-1.1}else me.o.visible=false;cam.follow=c.o;
    mover(c.o,pts,c.sp,.6,()=>{const y=c.o.rotation.y;if(bike){world.add(me.o);me.o.scale.setScalar(1.2);rest(me.o)}me.o.rotation.y=y;me.o.position.set(c.o.position.x+Math.cos(y)*.9,.04,c.o.position.z-Math.sin(y)*.9);me.o.visible=true;me.busy=0;cam.follow=me.o;walkFoot(x,z,done,true)})};
  if(Math.hypot(P0(me).x-side[0],P0(me).z-side[1])>1.5)walkFoot(side[0],side[1],go,true);else go()}
const P0=m=>m.o.position;
const landMax=z=>{const cx=z<-8?COAST[0][0]:z>62?COAST[COAST.length-1][0]:coastX(z);return cx+((z>-2&&z<MZ-2)?7:1)},inSea=(x,z)=>x>landMax(z);
function walkFoot(x,z,done,force){if(!me.o||(me.busy&&!force))return;if(inSea(x,z)){x=Math.min(x,landMax(z)-.3);if(!force)log('Nggak bisa jalan di laut. Mau ke laut? Sewa speed boat.')}const pts=route(me.o.position.x,me.o.position.z,x,z);cam.follow=me.o;
  if(pts.length>=2){const a=pts[pts.length-2],b=pts[pts.length-1];let wet=false;for(let k=1;k<=12;k++){const t=k/12;if((window.JLK?JLK.basah:inRiv)(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)){wet=true;break}}if(pts.potong&&!force)log('Nggak bisa nyebur ke sungai. Mau ke air? Sewa speed boat di pantai.');
    if(wet){pts.pop();if(!force)log('Nggak bisa nyebur ke sungai. Mau ke air? Sewa speed boat di pantai.')}}
  for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];for(let k=1;k<=10;k++){const t=k/10,px=a[0]+(b[0]-a[0])*t,pz=a[1]+(b[1]-a[1])*t;if(inSea(px,pz)){pts.length=i;pts.push([a[0]+(b[0]-a[0])*(t-.1),a[1]+(b[1]-a[1])*(t-.1)]);break}}}
  if(pts.length<2){done&&done();return}mover(me.o,pts,5,1.25,done)}
const followers=()=>agents.filter(a=>a.follow&&!a.dead);
const PLANE=new THREE.Plane(new THREE.Vector3(0,1,0),0),GP=new THREE.Vector3();
function groundAt(x,y){ndc.set(x/innerWidth*2-1,-(y/innerHeight)*2+1);ray.setFromCamera(ndc,camera);return ray.ray.intersectPlane(PLANE,GP)}

// ---- aksi ke warga, divisualkan ----
const run=(a,q)=>{const r=q.go(a,a.id);a.id.rel=clamp(a.id.rel,0,100);S.heat=clamp(S.heat,0,100);render();return r};
const FX={
 talk(a,q,end){bubble(me.o,'Gimana kabar?',1.3);wait(1,()=>{bubble(a.o,'…',1.2);wait(.9,()=>{run(a,q);end()})})},
 give(a,q,end){bubble(me.o,'Nih, buat jajan.',1.2);point(me.o,.8);fly(me.o,a.o);wait(.8,()=>{run(a,q);bubble(a.o,'Makasih, Bang!',1.4);end()})},
 deal(a,q,end){point(me.o,1.2);point(a.o,1.2);bubble(me.o,'Kita sepakat?',1.2);wait(1.1,()=>{run(a,q);bubble(a.o,'Siap!',1.3);end()})},
 recruit(a,q,end){bubble(me.o,'Ikut gue!',1.2);wait(1,()=>{run(a,q);if(a.id.fol){bubble(a.o,'Siap, Bos!',1.4);if(followers().length<6){a.follow=1}}else bubble(a.o,'Ogah.',1.3,'bad');end()})},
 rob(a,q,end){bubble(me.o,'Duit lu mana!',1.4,'bad');point(me.o,1.6);wait(1,()=>{const w=S.wallet,r=run(a,q),g=S.wallet-w;
   if(g>0){fly(a.o,me.o);bubble(a.o,'Ampun, Bang…',1.4);wait(.6,()=>bubble(me.o,'+'+jt(g),1.6,'float'))}else{bubble(a.o,'Lu siapa?!',1.4,'bad');lunge(a.o,me.o)}end()})},
 threat(a,q,end){bubble(me.o,'Awas lu ya!',1.5,'bad');point(me.o,1.8);lunge(me.o,a.o);wait(1.1,()=>{const r=run(a,q);
   if(r){armsUp(a.o);backOff(a.o,me.o);bubble(a.o,'Ampun! Saya cerita…',1.8)}else{bubble(a.o,'Kita lihat nanti.',1.8,'bad')}wait(1.2,()=>{rest(a.o);end()})})},
 kill(a,q,end){a.keepBody=1;bubble(a.o,'Mau apa lu?',1.1);wait(.9,()=>{lunge(me.o,a.o);bubble(a.o,'Akh!',1,'bad');wait(.35,()=>{fall(a.o);run(a,q);end();
   wait(1.2,()=>npcDeath(a.o))})})},
 arrest(a,q,end){a.keepBody=1;bubble(me.o,'Angkat tangan!',1.4,'bad');point(me.o,1.4);armsUp(a.o);wait(1.1,()=>{const r=run(a,q);
   if(r){bubble(a.o,'Saya dijebak!',1.4);end();wait(.4,()=>callVehicle('polisi',a.o.position.x,a.o.position.z,named['Polres Tanjung Sari'],()=>world.remove(a.o)))}
   else{a.keepBody=0;rest(a.o);bubble(a.o,'Salah orang, Pak!',1.8,'bad');end()}})},
 gift(a,q,end){bubble(me.o,'Sembako gratis!',1.3);fly(me.o,a.o,'#e3b23c',BX(.25,.2,.2));wait(.8,()=>{run(a,q);bubble(a.o,'Terima kasih, Pak!',1.4);end()})}};
const FXL={'Ajak ngobrol':'talk','Kasih uang':'give','Jadikan informan':'deal','Rekrut jadi anak buah':'recruit','Palak':'rob','Ancam':'threat','Singkirkan':'kill','Periksa & tangkap':'arrest','Bagi sembako':'gift','Jadikan timses':'deal'};
PACT.forEach(x=>x.fx=FXL[x.l]||'talk');
function doPerson(a,q){const p=a.id;pcd[p.nama+q.l]=S.day;if(!me.o||me.busy){run(a,q);return}
  me.busy=1;a.hold=2;closePanel();const P=a.o.position,dx=me.o.position.x-P.x,dz=me.o.position.z-P.z,l=Math.hypot(dx,dz)||1;
  walkTo(P.x+dx/l*.95,P.z+dz/l*.95,()=>{face(me.o,P.x,P.z);face(a.o,me.o.position.x,me.o.position.z);
    FX[q.fx](a,q,()=>{me.busy=0;if(!a.dead&&!a.keepBody)a.hold=0})},true)}
function doBuilding(a,b){if(!a)return;if(!me.o||me.busy){applyB(a,b);return}me.busy=1;closePanel();
  const f=b.ry||0,dd=b.d/2+1.4,tx=b.x+Math.sin(f)*dd,tz=b.z+Math.cos(f)*dd;
  walkTo(tx,tz,()=>{face(me.o,b.x,b.z);bubble(me.o,a.l,1.4);point(me.o,1);const w0=S.wallet,k0=S.kas;
    const finish=()=>{const ok=applyB(a,b),dw=S.wallet-w0,dk=S.kas-k0;
      bubble(b.g,ok===false?'Gagal!':dw>.05?'+'+jt(dw):dk>.05?'Kas +'+mil(dk):'Beres',1.8,'float'+(ok===false?' bad':''),b.top+.6);me.busy=0};
    if(/Bakar/.test(a.l))wait(1,()=>{fire(b,9);finish()});
    else if(/Demo|massa|Provokasi|mogok|sidang/i.test(a.l)){crowd(b,7);wait(1.2,finish)}
    else if(/Gerebek|Geledah|Razia|Rampok/.test(a.l))wait(1,()=>{finish();callVehicle('polisi',tx,tz,named['Polres Tanjung Sari'])});
    else if(b.bankDoor)enterB(b,tx,tz,finish);
    else wait(1.1,finish)},true)}

// ---- adegan kematian ----
function dieScene(cause,after){S.paused=true;syncSpeed();me.busy=1;closePanel();cam.follow=me.o;cam.dist=Math.min(cam.dist,36);followers().forEach(f=>f.follow=0);
  const o=me.o,P=o.position;for(let j=movers.length-1;j>=0;j--)if(movers[j].o===o)movers.splice(j,1);rest(o);
  const t=/rem|kecelakaan|tabrak/.test(cause)?'crash':/racun/.test(cause)?'poison':/tembak/.test(cause)?'shot':/ditangkap/.test(cause)?'arrest':'stab';
  const away=n=>{const q=nearestOnEdge(P.x,P.z),j=clamp(q.i+n,0,q.e.pts.length-1);return q.e.pts[j]};
  const fallen=()=>{fall(o);wait(1,()=>{const amb=callVehicle('ambulans',P.x,P.z,named['RSUD Tanjung Sari'],()=>{o.visible=false;cam.follow=amb;bubble(amb,'Ke RSUD, cepat!',2.4,'bad',1.8)},after)})};
  if(t==='crash'){const s0=away(-30),tr=vehicle('truk');tr.position.set(s0[0],.04,s0[1]);world.add(tr);bubble(o,'Hah?!',1.2);
    mover(tr,[s0,[P.x,P.z]],15,0,()=>{bubble(o,'BRAKK!',1.6,'bad',1.2);const y0=P.y;tween(.5,k=>{o.position.y=y0+Math.sin(k*Math.PI)*1.1});fallen();wait(7,()=>world.remove(tr))})}
  else if(t==='shot'){const s0=away(-28),s1=away(28),mo=motor();mo.position.set(s0[0],.04,s0[1]);world.add(mo);const d=Math.hypot(P.x-s0[0],P.z-s0[1]);
    mover(mo,[s0,[P.x,P.z],s1],9,.9,()=>world.remove(mo));wait(d/9,()=>{bubble(mo,'DOR!',1.2,'bad',1.4);bubble(o,'Akh!',1.2,'bad');fallen()})}
  else if(t==='poison'){bubble(o,'Uhuk… uhuk…',1.8);tween(1.6,k=>{o.rotation.z=Math.sin(k*22)*.18*k},()=>{o.rotation.z=0;fallen()})}
  else if(t==='arrest'){armsUp(o);bubble(o,'Ini salah paham!',1.6);callVehicle('polisi',P.x,P.z,named['Polres Tanjung Sari'],()=>{o.visible=false;wait(1.4,after)})}
  else{const s0=away(-12),at=person({shirt:'#2b2420',pants:'#2b2420',type:.55});at.position.set(s0[0],.04,s0[1]);world.add(at);
    mover(at,[s0,[P.x-.3,P.z-.3]],3.6,0,()=>{lunge(at,o);bubble(o,'Akh!',1.2,'bad');fallen();wait(.5,()=>mover(at,[[at.position.x,at.position.z],s0,away(-30)],6,0,()=>world.remove(at)))})}}
