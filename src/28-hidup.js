/* Mafia: Kota Kecil — Kota terasa hidup:
   1) Si Oren, kucing kota yang mondar-mandir permanen (jalan, lari kecil, duduk, jilat bulu, garuk, melar, rebahan, tidur, minta ikan).
   2) Warga yang sedang berdiri/duduk diam tidak kaku: main HP, garuk kepala, menggeliat, celingukan, ngobrol, makan & minum di warung.
   3) Penjual pecel lele & es cendol punya rutinitas kerja sendiri. */

const dtOf=()=>{let lt=T;return()=>{const d=Math.min(.1,Math.max(0,T-lt));lt=T;return d}};
const lerpA=(a,b,k)=>{let d=b-a;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return a+d*k};

/* ================= 1. SI OREN, KUCING KOTA ================= */
const OREN={};
function orenSpots(){const gx=GANG.x;return{
  gang:()=>[gx+(Math.random()-.5)*.5,GANG.z0+1+Math.random()*(GANG.z1-GANG.z0-2)],
  yard:()=>[gx+(Math.random()<.5?-1:1)*(1+Math.random()*.45),46+Math.random()*11],
  beg:[-4.15,58.95],shelter:[-5.95,59.6]}}
const inKamp=p=>p[0]>-8.4&&p[0]<1.6&&p[1]>GANG.z0-.6&&p[1]<GANG.z1+.5;
function orenCityPt(from){for(let k=0;k<40;k++){const E=EDGES.filter(e=>!e.out&&e.pts.length>10),e=E[Math.floor(Math.random()*E.length)],i=1+Math.floor(Math.random()*(e.pts.length-2)),a=e.pts[i-1],b=e.pts[i+1];
    let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1,s=Math.random()<.5?1:-1,P=[e.pts[i][0]+tz/l*1.6*s,e.pts[i][1]-tx/l*1.6*s];
    if(inRiv(P[0],P[1])||inSea(P[0],P[1]))continue;if(from&&Math.hypot(P[0]-from[0],P[1]-from[1])>38)continue;return P}return null}
function orenRoad(a,b){let r=[];try{r=route(a[0],a[1],b[0],b[1])}catch(e){}if(!r||r.length<2)return[a,b];
  const[S1,S2]=sides(r,3.2),side=Math.hypot(S1[0][0]-a[0],S1[0][1]-a[1])<Math.hypot(S2[0][0]-a[0],S2[0][1]-a[1])?S1:S2;
  return[a,...side.filter(p=>!inRiv(p[0],p[1])&&!inSea(p[0],p[1])),b]}
function orenPath(a,b){const gx=GANG.x;
  if(inKamp(a)&&inKamp(b))return[a,[gx,Math.max(GANG.z0,Math.min(GANG.z1,a[1]))],[gx,Math.max(GANG.z0,Math.min(GANG.z1,b[1]))],b];
  const ends=[[gx,GANG.z0-.45],[gx,GANG.z1+.15]];
  if(inKamp(a)){const E=ends.sort((p,q)=>Math.hypot(p[0]-b[0],p[1]-b[1])-Math.hypot(q[0]-b[0],q[1]-b[1]))[0];return[a,[gx,a[1]],...orenRoad(E,b)]}
  if(inKamp(b)){const E=ends.sort((p,q)=>Math.hypot(p[0]-a[0],p[1]-a[1])-Math.hypot(q[0]-a[0],q[1]-a[1]))[0];return[...orenRoad(a,E),[gx,b[1]],b]}
  return orenRoad(a,b)}
function orenMake(){const o=new THREE.Group(),c=cat();o.add(c);c.scale.setScalar(1.18);
  /* tandai belang oranye-putih: dada & ujung kaki putih */
  c.traverse(m=>{if(m.isMesh&&m.material&&m.material.color&&m.geometry.type!=='BoxGeometry')m.material=MP('#e8963f')});
  add(SPH(.07,8),'#f6f4ef',c,0,.17,.12,{edge:false,cs:false}).scale.set(1,1.1,.8);
  for(const P of c.userData.cat.L)add(SPH(.022,6),'#f6f4ef',P,0,-.13,0,{edge:false,cs:false});
  o.position.set(GANG.x,.03,GANG.z1-2);world.add(o);
  Object.assign(OREN,{o,c,C:c.userData.cat,st:'idle',act:'sit',t:3,pts:null,i:0,sp:.8,ph:0,pause:0,dash:0,meowT:8,yaw:0});o.rotation.y=Math.PI}
/* pose: c.rotation.x / tinggi badan / sudut kaki depan & belakang / ekor / kepala */
const OPOSE={
  walk:{rx:0,y:0,f:0,h:0,tl:-.3,hx:0},
  stand:{rx:0,y:0,f:0,h:0,tl:-.6,hx:0},
  sit:{rx:-.5,y:0,f:.5,h:-1.05,tl:-1.25,hx:-.1},
  loaf:{rx:0,y:-.075,f:-1.35,h:-1.35,tl:-1.5,hx:.05},
  sleep:{rx:0,y:-.085,f:-1.4,h:-1.4,tl:-1.55,hx:.45},
  stretch:{rx:.38,y:-.02,f:-1.0,h:.35,tl:-.2,hx:-.1},
  eat:{rx:.12,y:0,f:-.1,h:.1,tl:-.9,hx:.75}};
function orenPose(name,dt){const P=OPOSE[name]||OPOSE.stand,c=OREN.c,C=OREN.C,k=Math.min(1,dt*5);
  c.rotation.x+=(P.rx-c.rotation.x)*k;c.position.y+=(P.y-c.position.y)*k;C.tl.rotation.x+=(P.tl-C.tl.rotation.x)*k;C.h.rotation.x+=(P.hx-C.h.rotation.x)*k;
  C.L.forEach((l,i)=>{const t=i<2?P.f:P.h;l.rotation.x+=(t-l.rotation.x)*k})}
function orenSay(t){if(OREN.o.visible)bubble(OREN.o,t,1.6,'',.65)}
function orenGo(b,run){const a=[OREN.o.position.x,OREN.o.position.z];OREN.pts=orenPath(a,b).filter((p,i,A)=>!i||Math.hypot(p[0]-A[i-1][0],p[1]-A[i-1][1])>.05);OREN.i=1;OREN.st='go';OREN.sp=run?1.5:.55+Math.random()*.5;OREN.goal=b}
function orenNext(){const H=HOUR,night=H>=22||H<5,rain=RAIN.on&&RAIN.k>.4,SP=orenSpots(),p=[OREN.o.position.x,OREN.o.position.z],r=Math.random();
  if(rain){OREN.after='loaf';return orenGo(SP.shelter,true)}
  if(night&&r<.75){OREN.after='sleep';return orenGo(rpk([SP.yard(),SP.shelter,SP.yard()]))}
  if(KD.s1&&KD.s1.visible&&r<.2){OREN.after='beg';return orenGo(SP.beg)}
  if(r<.5){OREN.after=rpk(['sit','groom','loaf','look','scratch','sit']);return orenGo(rpk([SP.gang(),SP.yard(),SP.yard()]))}
  const q=orenCityPt(p);if(!q){OREN.after='sit';return orenGo(SP.gang())}OREN.after=rpk(['sit','groom','look','loaf','scratch','stretch']);orenGo(q)}
function orenIdle(act){const D={sit:[4,9],groom:[6,11],loaf:[10,25],sleep:[40,90],look:[2.5,5],scratch:[2.5,4],stretch:[2.2,2.8],beg:[8,14],eat:[4,6]}[act]||[3,6];
  OREN.st='idle';OREN.act=act;OREN.t=D[0]+Math.random()*(D[1]-D[0]);OREN.at=0;
  if(act==='beg'){OREN.yaw=Math.atan2(-4.8-OREN.o.position.x,58.3-OREN.o.position.z);orenSay(rpk(['Meong~','Meooong…','Mrrr? Meong!']))}
  if(act==='sleep'&&Math.random()<.5)orenSay('zzz…')}
function orenTick(dt){const O=OREN,o=O.o,C=O.C;if(!o)return;
  if(O.st==='go'){
    if(O.pause>0){O.pause-=dt;orenPose('stand',dt);C.h.rotation.y=Math.sin(T*2.2)*.6;C.tl.rotation.z=Math.sin(T*5)*.3;return}
    if(O.dash>0)O.dash-=dt;else if(Math.random()<dt*.05&&O.sp<1.4){O.pause=1+Math.random()*1.8;return}else if(Math.random()<dt*.02)O.dash=.8+Math.random()*.8;
    const tg=O.pts[O.i];if(!tg){O.st='arrive';return}const P=o.position,dx=tg[0]-P.x,dz=tg[1]-P.z,d=Math.hypot(dx,dz),sp=O.dash>0?2.4:O.sp,st=Math.min(d,sp*dt);
    if(d>.001){P.x+=dx/d*st;P.z+=dz/d*st;O.yaw=Math.atan2(dx,dz)}if(d<.05){O.i++;if(O.i>=O.pts.length){O.st='arrive'}}
    o.rotation.y=lerpA(o.rotation.y,O.yaw,Math.min(1,dt*8));orenPose('walk',dt);O.ph+=dt*sp*(sp>1.3?11:13);
    const run=sp>1.3;C.L.forEach((l,i)=>{l.rotation.x=run?Math.sin(O.ph+(i<2?0:Math.PI*.9))*.75:Math.sin(O.ph+(i%2?Math.PI:0)+(i>1?Math.PI/2:0))*.55});
    O.c.position.y=Math.abs(Math.sin(O.ph))*(run?.03:.008);C.h.rotation.y*=.9;C.tl.rotation.z=Math.sin(T*3)*.15;C.h.position.y=.27+Math.sin(O.ph*2)*.005;return}
  if(O.st==='arrive'){orenIdle(O.after||'sit');return}
  /* diam di tempat: aktivitas khas kucing */
  O.t-=dt;O.at+=dt;O.meowT-=dt;const a=O.act;o.rotation.y=lerpA(o.rotation.y,O.yaw,Math.min(1,dt*3));
  if(a==='sit'||a==='beg'){orenPose('sit',dt);C.tl.rotation.z=Math.sin(T*(a==='beg'?4:1.4))*.45;C.h.rotation.y=a==='beg'?Math.sin(T*.7)*.15:Math.sin(T*.5+1)*.5;
    if(a==='beg'&&O.meowT<=0){O.meowT=4+Math.random()*3;if(Math.random()<.35&&KD.s1){bubble(KD.s1,rpk(['Nih, Pus… jangan bilang-bilang','Hus! Nanti aja, Pus','Nih kepala lele buatmu']),2,'',1.6);O.t=0;O.next='eat'}else orenSay(rpk(['Meong!','Meooong~','Mrrrow?']))}}
  else if(a==='groom'){orenPose('sit',dt);const L0=C.L[0];L0.rotation.x=-1.5+Math.sin(T*7)*.25;C.h.rotation.x=.45+Math.sin(T*7)*.12;C.h.rotation.y=Math.sin(T*.9)*.35;C.tl.rotation.z=Math.sin(T*1.2)*.3}
  else if(a==='scratch'){orenPose('sit',dt);C.L[2].rotation.x=-1.9+Math.sin(T*22)*.35;C.h.rotation.z=.45;C.h.rotation.y=-.3}
  else if(a==='loaf'){orenPose('loaf',dt);C.h.rotation.y=Math.sin(T*.4)*.6;C.tl.rotation.z=Math.sin(T*.8)*.35;C.h.rotation.z*=.9}
  else if(a==='sleep'){orenPose('sleep',dt);C.h.rotation.y=.6;C.tl.rotation.z=1.2+Math.sin(T*.3)*.05;o.children[0].scale.y=1.18*(1+Math.sin(T*1.6)*.025)}
  else if(a==='stretch'){orenPose('stretch',dt);C.tl.rotation.z=0;C.h.rotation.y=0}
  else if(a==='eat'){orenPose('eat',dt);C.h.position.y=.27+Math.sin(T*9)*.012;C.tl.rotation.z=Math.sin(T*2)*.4}
  else{orenPose('stand',dt);C.h.rotation.y=Math.sin(T*1.8)*.7;C.tl.rotation.z=Math.sin(T*6)*.35}
  if(O.t<=0){o.children[0].scale.y=1.18;C.h.rotation.z=0;if(O.next){const n=O.next;O.next=null;return orenIdle(n)}
    /* habis rebahan/tidur kadang menggeliat dulu */
    if((a==='loaf'||a==='sleep')&&Math.random()<.7)return orenIdle('stretch');orenNext()}}
try{orenMake();let dO=dtOf();tween(1e12,()=>orenTick(dO()))}catch(e){console.error(e)}

/* ================= 2. WARGA YANG DIAM TIDAK KAKU ================= */
const IDLE=new Map();let idleChatCD=0;
const IDLE_CHAT=['Eh, udah denger belum?','Harga cabe naik lagi…','Panas banget hari ini','Hahaha, iya bener!','Nanti malam nonton futsal?','Anakmu udah kerja?','Katanya mau ada demo lagi','Duh, gajian masih lama'];
const nearStall=o=>KD.pecel&&(Math.hypot(o.position.x+5.25,o.position.z-59.6)<1.6||Math.hypot(o.position.x+7.6,o.position.z-59.9)<1.2);
function idlePick(o,E,sit){const L=o.userData.limbs;
  if(sit){if(Math.hypot(o.position.x-30,o.position.z-48)<5.6)return rpk(['minum','minum','ngobrol','ngobrol','hp']);/* Kafe Apung */if(nearStall(o))return rpk(['makan','makan','makan','minum','ngobrol']);return rpk(['hp','ngobrol','santai','minum'])}
  let pal=null;for(const[q,F]of IDLE)if(q!==o&&F.own&&!F.sit&&q.position.distanceTo(o.position)<1.8){pal=q;break}
  if(pal&&Math.random()<.6)return'ngobrol';return rpk(['hp','hp','garuk','regang','lihat','lihat','goyang','santai','kipas'])}
const IDUR={hp:[5,10],garuk:[1.6,2.6],regang:[2,2.6],lihat:[3,5],goyang:[4,7],santai:[4,8],kipas:[3,5],ngobrol:[4,8],makan:[6,12],minum:[2,3]};
function idlePose(a,ph,sit){const t=T+ph,s=Math.sin;switch(a){
  case'hp':return{aR:-1.3+s(t*9)*.03,aL:-1.1,by:-.05};
  case'garuk':return{aR:-2.75+s(t*16)*.12,aL:-.05,bz:.06};
  case'regang':return{aR:-2.95,aL:-2.95,bz:s(t*2)*.05};
  case'lihat':return{aR:.05,aL:.05,by:s(t*.9)*.45};
  case'goyang':return{aR:s(t*1.3)*.08,aL:-s(t*1.3)*.08,lL:sit?null:s(t*1.3)*.08,lR:sit?null:-s(t*1.3)*.08,bz:s(t*1.3)*.04};
  case'santai':return{aR:sit?-.5:.28,aL:sit?-.5:.28,by:s(t*.4)*.15};
  case'kipas':return{aR:-1.95+s(t*15)*.22,aL:.05};
  case'ngobrol':return{aR:-.75+s(t*3.1)*.35,aL:sit?-.5:-.15+s(t*2.3+1)*.15,by:s(t*.8)*.12};
  case'makan':return{aR:-1.25-(s(t*2.8)*.5+.5)*.6,aL:-.85,by:0};
  case'minum':return{aR:-2.05,aL:-.6};}return{}}
function idleTick(dt){idleChatCD-=dt;
  for(const[o,F]of IDLE){const L=o.userData.limbs;if(!o.parent||!o.visible||!L){if(F.own)idleRelease(o,F,true);IDLE.delete(o);continue}
    const mv=Math.hypot(o.position.x-F.px,o.position.z-F.pz)>.002;F.px=o.position.x;F.pz=o.position.z;
    if(F.own){const W=F.w;
      if(mv){idleRelease(o,F,true);continue}
      if(Math.abs(L.aL.rotation.x-W.aL)>1e-3||Math.abs(L.aR.rotation.x-W.aR)>1e-3||Math.abs(L.lL.rotation.x-W.lL)>1e-3||Math.abs(L.lR.rotation.x-W.lR)>1e-3){idleRelease(o,F,false);F.still=-6;continue}
      F.t-=dt;if(F.t<=0)idleStart(o,F);
      const P=idlePose(F.act,F.ph,F.sit),k=Math.min(1,dt*6);
      for(const n of['aL','aR','lL','lR']){const v=P[n]==null?F.base[n]:P[n];L[n].rotation.x+=(v-L[n].rotation.x)*k;W[n]=L[n].rotation.x}
      const B0=L.body;B0.rotation.y+=((P.by||0)+F.base.by-B0.rotation.y)*k;B0.rotation.z+=((P.bz||0)+F.base.bz-B0.rotation.z)*k;continue}
    if(mv){F.still=0;continue}F.still+=dt;if(F.still<1.6)continue;
    const sit=L.lL.rotation.x<-1.2&&L.lR.rotation.x<-1.2,ok=sit?L.aL.rotation.x>-.95&&L.aL.rotation.x<.2&&L.aR.rotation.x>-.95&&L.aR.rotation.x<.2:Math.abs(L.lL.rotation.x)<.3&&Math.abs(L.lR.rotation.x)<.3&&Math.abs(L.aL.rotation.x)<.5&&Math.abs(L.aR.rotation.x)<.5;
    if(!ok){F.still=-4;continue}
    F.own=1;F.sit=sit;F.base={aL:L.aL.rotation.x,aR:L.aR.rotation.x,lL:L.lL.rotation.x,lR:L.lR.rotation.x,by:L.body.rotation.y,bz:L.body.rotation.z};F.w={...F.base};idleStart(o,F)}}
function idleStart(o,F){F.act=idlePick(o,F,F.sit);const D=IDUR[F.act]||[3,6];F.t=D[0]+Math.random()*(D[1]-D[0]);
  if(F.act==='ngobrol'&&idleChatCD<=0&&Math.random()<.3){idleChatCD=5;bubble(o,rpk(IDLE_CHAT),2.2,'',1.6)}}
function idleRelease(o,F,restore){const L=o.userData.limbs;F.own=0;F.still=0;if(!L)return;
  if(restore)for(const n of['aL','aR','lL','lR'])L[n].rotation.x=F.base[n];L.body.rotation.y=F.base.by;L.body.rotation.z=F.base.bz}
function idleScan(){for(const o of world.children){const U=o.userData;if(!U||!U.limbs||U.noIdle||!o.visible||IDLE.has(o)||(typeof me!=='undefined'&&me.o===o))continue;
  IDLE.set(o,{px:o.position.x,pz:o.position.z,still:0,own:0,ph:Math.random()*20})}}
{let dI=dtOf(),sc=0;tween(1e12,()=>{const dt=dI();sc-=dt;if(sc<=0){sc=.5;idleScan()}idleTick(dt)})}

/* ================= 3. RUTINITAS PENJUAL ================= */
function sellerAI(p,home,look,acts){if(!p)return;const S={cur:null,t:0,busy:0,at:home,via:[]},dI=dtOf();
  const pick=()=>{const A=acts.filter(a=>!a.c||a.c());let r=Math.random()*A.reduce((s,a)=>s+a.w,0);for(const a of A){r-=a.w;if(r<=0)return a}return A[0]};
  const start=()=>{const a=pick(),to=a.at||home;S.cur=null;S.t=0;
    const go=Math.hypot(p.position.x-to[0],p.position.z-to[1])>.12;
    const fin=()=>{face(p,...(a.look||look));S.cur=a;S.at=to;S.via=a.via||[];S.t=a.d[0]+Math.random()*(a.d[1]-a.d[0]);a.on&&a.on(p)};
    if(go){S.busy=1;const back=S.via.slice().reverse(),pts=[[p.position.x,p.position.z],...back,...(a.at?(a.via||[]):[]),to];
      mover(p,pts,1.1,0,()=>{S.busy=0;fin()})}else fin()};
  tween(1e12,()=>{const dt=dI();if(!p.parent||!p.visible||S.busy||p.userData.away)return;if(!S.cur){start();return}S.t-=dt;
    const L=p.userData.limbs,P=S.cur.pose(T),k=Math.min(1,dt*7);for(const n of['aL','aR','lL','lR'])L[n].rotation.x+=((P[n]||0)-L[n].rotation.x)*k;
    L.body.rotation.y+=((P.by||0)-L.body.rotation.y)*k;if(S.t<=0){L.body.rotation.y=0;start()}})}
function kdSeated(x0,x1,z0,z1){for(const[o,F]of IDLE)if(F.own&&F.sit&&o.position.x>x0&&o.position.x<x1&&o.position.z>z0&&o.position.z<z1)return true;return false}
function sellersLife(){const s=Math.sin;
  /* penjual pecel: goreng, tata etalase, antar pesanan, lap meja, kipas tungku, main HP, menggeliat */
  const H1=[-4.8,58.3],TBL=[-4.05,59.6],VIA1=[[-3.95,58.4]];
  sellerAI(KD.s1,H1,[-4.8,60],[
    {w:4,d:[5,9],pose:t=>({aR:-1.25+s(t*6)*.3+(s(t*1.4)>.93?-.6:0),aL:-.85})},
    {w:2,d:[4,6],at:[-5.7,58.35],look:[-5.7,60],pose:t=>({aR:-1.05+s(t*3)*.25,aL:-1.05-s(t*3)*.25})},
    {w:3,d:[3,4],at:TBL,via:VIA1,look:[-5.25,59.6],c:()=>kdSeated(-6.3,-4.2,58.9,60.4),on:p=>bubble(p,rpk(['Silakan, masih panas!','Sambelnya nambah?','Lalapannya, Mas!']),2,'',1.6),pose:t=>({aR:-1.45,aL:-1.45})},
    {w:1.5,d:[3,5],at:TBL,via:VIA1,look:[-5.25,59.6],pose:t=>({aR:-1.15+s(t*7)*.18,aL:-.3,by:s(t*3.5)*.25})},
    {w:1.5,d:[3,5],pose:t=>({aR:-1.5+s(t*14)*.25,aL:-.6})},
    {w:1,d:[4,7],c:()=>!kdSeated(-6.3,-4.2,58.9,60.4),pose:t=>({aR:-1.3+s(t*9)*.03,aL:-1.1})},
    {w:.6,d:[2,2.5],pose:t=>({aR:-2.9,aL:-2.9})}]);
  /* penjual cendol: sendok cendol, serut es, lap gelas, kipas pakai caping, keluar memanggil pembeli */
  const H2=[-7.6,58.85],VIA2=[[-6.8,58.85]];
  sellerAI(KD.s2,H2,[-7.6,60],[
    {w:3,d:[4,7],pose:t=>{const k=(t*.6)%1;return{aR:k<.5?-1.35+s(k*12.6)*.3:-1.0,aL:-.8}}},
    {w:2.5,d:[3,6],pose:t=>({aR:-1.05+s(t*13)*.22,aL:-.95})},
    {w:2,d:[3,5],pose:t=>({aR:-1.0+s(t*5)*.2,aL:-1.0-s(t*5+1)*.15})},
    {w:1.5,d:[3,5],pose:t=>({aL:-2.2+s(t*15)*.25,aR:-.1})},
    {w:1.2,d:[4,6],at:[-6.65,60.4],via:VIA2,look:[-6.65,63],on:p=>bubble(p,rpk(['Cendol, cendol! Seger!','Es dawet, gula aren asli!','Mampir dulu, Bu, haus kan?']),2.2,'',1.6),pose:t=>({aR:-2.6+s(t*7)*.25,aL:-.05,by:s(t*.8)*.35})},
    {w:1,d:[4,7],pose:t=>({aR:-1.3+s(t*9)*.03,aL:-1.1})}])}
try{if(KD.s1&&KD.s2)sellersLife()}catch(e){console.error(e)}
/* warung Pecel Lele & Es Cendol: lapak tetap berdiri; penjualnya beres-beres jam 21:00, pulang jalan kaki, datang lagi jam 09:00 */
{const SL=[];const home=()=>homePt(b=>b.kampung==='Kampung Sukamaju')||homePt();
  const setup=()=>{if(!KD.s1||!KD.s2)return false;[[KD.s1,[-4.8,58.3]],[KD.s2,[-7.6,58.85]]].forEach(([p,at])=>SL.push({p,at,st:'on',h:null}));if(KD.pecel&&KD.pecel.g)KD.pecel.g.visible=true;if(KD.cg)KD.cg.visible=true;return true};
  const pack=V=>{const p=V.p,L=p.userData.limbs;V.st='pack';p.userData.away=1;bubble(p,rpk(['Beres-beres dulu, udah jam sembilan','Tutup ya, besok lagi!','Alhamdulillah, laris hari ini']),2.4,'',1.6);
    tween(6,()=>{if(!L)return;const k=Math.sin(T*5);L.aL.rotation.x=-1.2+k*.6;L.aR.rotation.x=-1.2-k*.6;L.body.rotation.x=.35+Math.sin(T*2.5)*.15;L.body.rotation.y=Math.sin(T*1.3)*.6},()=>{if(L){L.body.rotation.x=0;L.body.rotation.y=0}rest(p);
      V.h=home();walkP(p,[p.position.x,p.position.z],V.h,1.2,()=>{p.visible=false;V.st='off'});V.st='leave'})};
  const come=V=>{const p=V.p;V.st='come';const f=V.h||home();p.visible=true;walkP(p,f,V.at,1.2,()=>{p.position.set(V.at[0],.04,V.at[1]);p.rotation.y=0;p.userData.away=0;V.st='on'})};
  let ok=false;tween(1e12,()=>{if(!ok){ok=setup();if(!ok)return}if(KD.pecel&&KD.pecel.g&&!KD.pecel.g.visible)KD.pecel.g.visible=true;if(KD.cg&&!KD.cg.visible)KD.cg.visible=true;
    const open=inH(9,21);for(const V of SL){if(!open&&V.st==='on')pack(V);else if(open&&V.st==='off')come(V)}});
  /* Gojek sesekali jemput pesanan, antar ke Perumnas Deret Asri atau Perumahan Bukit Indah */
  const ojol=()=>{if(!inH(10,20.5)||!KD.s1||KD.s1.userData.away){wait(60,ojol);return}const pec=Math.random()<.65,sel=pec?KD.s1:KD.s2,stop=pec?[-4.8,60.6]:[-7.6,60.5];
    const g=new THREE.Group();g.userData.wheels=[];g.userData.len=1.15;g.userData.hw=.24;scooter(g,'#2f9e5b',true);rider(g,{jk:'#2f9e5b',hm:'#2f9e5b',sy:.52,sz:-.16,hy:.8,hz:.24});vehStyle(g,3);if(typeof vespaGanti==='function')vespaGanti(g);/* Vespa Gojek (64) */
    const H=B.filter(b=>/^Rumah Deret/.test(b.name)||b.kind==='elit');const dst=H.length?frontOf(rpk(H),0,1):homePt();const src=(homePt(),XO());/* datang dari luar kota (152) */
    g.position.set(src[0],.04,src[1]);world.add(g);const r1=route(src[0],src[1],stop[0],stop[1]);
    mover(g,[src,...r1,stop],6,.6,()=>{bubble(g,rpk(['GoFood atas nama Bu Rina!','Pesanan online, Bang!','Order 2 porsi, udah siap?']),2.4,'',1.4);wait(2.5,()=>{if(sel.visible)bubble(sel,rpk(['Siap, ini pesanannya!','Udah dibungkus, Mas!','Hati-hati di jalan!']),2.2,'',1.6)});
      wait(6,()=>{const r2=route(stop[0],stop[1],dst[0],dst[1]);mover(g,[stop,...r2,dst],5,.6,()=>{bubble(g,'Paket! GoFood!',2,'',1.4);wait(4,()=>world.remove(g))})})});
    wait(240+Math.random()*300,ojol)};wait(90,ojol)}
