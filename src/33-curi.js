/* Mafia: Kota Kecil — batch10: Curi Mobil (Preman & Mafia).
   Mobil parkir statis (PCARS: parkiran gedung, parkiran padel, parkiran sport) bisa diklik → "Curi Mobil".
   Alarm ±35%: lampu kedip, "WIU WIU", warga berkerumun, viral di sosmed, polisi olah TKP → bisa ditahan 3 jam.
   State tersimpan: S.stolenCars [{type,value(juta)}], S.stolenSpots ["x,z"], S.curiNext (clk boleh mencuri lagi). Uang dalam juta (S.wallet). */
const CURI_HRG={sedan:[25,40],pickup:[15,25],suv:[40,60]};
const CNAME={sedan:'Sedan',pickup:'Pickup',suv:'SUV'};
const spotKey=v=>{const p=new THREE.Vector3();v.getWorldPosition(p);return Math.round(p.x*2)/2+','+Math.round(p.z*2)/2};
const curiOK=()=>S.role==='preman'||S.role==='mafia';
const carLive=v=>v&&v.parent&&v.visible&&!v.userData.stolen&&(v.parent!==world||PARKV.has(v));
function carHit(x,y){if(!curiOK())return null;const L=PCARS.filter(carLive);if(!L.length)return null;ndc.set(x/innerWidth*2-1,-(y/innerHeight)*2+1);ray.setFromCamera(ndc,camera);
  const h=ray.intersectObjects(L,true)[0];if(!h)return null;let o=h.object;while(o&&!L.includes(o))o=o.parent;return o||null}
{const c0=clickAt;clickAt=function(x,y){const v=carHit(x,y);if(v){carPanel(v);return}return c0.apply(this,arguments)}}
{const h0=hover;let cT=0,cV=null;hover=function(e){const now=performance.now();if(now-cT>=70){cT=now;cV=carHit(e.clientX,e.clientY)}const v=cV;if(v){tip.textContent=NYT.tip(v);tip.style.display='block';tip.style.left=(e.clientX+14)+'px';tip.style.top=(e.clientY+10)+'px';cv.style.cursor='pointer';return}return h0.apply(this,arguments)}}
const curiWait=()=>S.curiNext&&clk<S.curiNext;
function carPanel(v){const t=v.userData.vtype||'sedan',r=CURI_HRG[t]||CURI_HRG.sedan,cd=curiWait(),busy=me.busy||S.jailed;
  showModal(`<h2>🚗 ${CNAME[t]||'Mobil'} parkir</h2><p>Mobil warga, terparkir tanpa penjaga. Pasaran di penadah (Showroom & Bengkel Jaya): <b>${jt(r[0])} – ${jt(r[1])}</b>.<br>Risiko: sebagian mobil pakai alarm. Kalau bunyi, warga datang dan polisi olah TKP.</p><div class="opts">
    <button class="opt" type="button" id="cm" ${cd||busy?'disabled':''}><b>Curi Mobil</b><small>${cd?'Tunggu dulu, masih panas · bisa lagi sekitar '+Math.ceil((S.curiNext-clk)/45)+' jam lagi':busy?'Kamu sedang sibuk':'Anak buah memecah kaca lalu kabur bawa mobil · heat +3'}</small></button><button type="button" id="cx">Batal</button></div>`,
  ()=>{$('#cx').onclick=hideModal;$('#cm').onclick=()=>{hideModal();curiMobil(v)}})}
/* pecahan kaca */
const SHG=new THREE.BoxGeometry(.06,.01,.05);
function shards(x,y,z){const m=new THREE.MeshBasicMaterial({color:0xcfe9f5,transparent:true}),P=[];for(let i=0;i<14;i++){const s=new THREE.Mesh(SHG,m);s.position.set(x,y,z);s.userData.v=[(Math.random()-.5)*3,1+Math.random()*2,(Math.random()-.5)*3];world.add(s);P.push(s)}
  tween(1.1,k=>{for(const s of P){const u=s.userData.v;s.position.x+=u[0]*.016;s.position.z+=u[2]*.016;u[1]-=.16;s.position.y=Math.max(.03,s.position.y+u[1]*.016);s.rotation.x+=.3;s.rotation.y+=.2}m.opacity=1-k*k},()=>P.forEach(s=>world.remove(s)))}
/* Preman mencuri sendiri; Mafia pakai anak buah (bagi hasil 70:30). Mobil dibawa ngebut langsung ke Showroom & Bengkel Jaya, transaksi di sana. */
/* ---- parkir motor aman saat mencuri mobil ----
   Jalur keluar mobil curian: sport center → jalur parkir + jalan masuk; padel → mundur keluar pintu; lainnya → lurus ke jalan.
   Motor pemain / anak buah diparkir di bahu jalan ±6 satuan dari mulut jalur itu, di arah BERLAWANAN dengan arah mobil curian
   pergi (ke Bengkel Jaya), jadi tidak menghalangi. */
function curiTujuan(){const sh=named['Showroom & Bengkel Jaya']||B.find(b=>b.kind==='show');return sh?frontOf(sh,0,1.6):ND.X1}
function curiJalur(W){const sc=typeof SCA!=='undefined'&&SCA&&SCA.inside(W.x,W.z),pd=typeof PDA!=='undefined'&&PDA&&PDA.inside(W.x,W.z);
  let P=sc?SCA.keluar(W.x,W.z).concat([SCA.mulut]):pd?PDA.mundur(W.x,W.z):null;
  if(!P){const n=nearestOnEdge(W.x,W.z);P=[[W.x,W.z],n.e.pts[n.i]]}return P}
function parkAman(W){const J=curiJalur(W),j=J[J.length-1],n=nearestOnEdge(j[0],j[1]),e=n.e.pts,r0=e[n.i],dst=curiTujuan();
  /* sumbu jalan di mulut jalur: t searah mobil curian pergi, nm menunjuk ke sisi parkiran (sisi TKP) */
  const a=e[Math.max(0,n.i-1)],b=e[Math.min(e.length-1,n.i+1)],tl=Math.hypot(b[0]-a[0],b[1]-a[1])||1;let t=[(b[0]-a[0])/tl,(b[1]-a[1])/tl];
  /* parkiran padel: mobil selalu keluar ke arah PDA.via (timur) */
  const pv=typeof PDA!=='undefined'&&PDA&&PDA.inside(W.x,W.z)?ND[PDA.via]:null,T0=pv||dst;
  const r=route(r0[0],r0[1],T0[0],T0[1]);for(let i=1;i<r.length;i++){const dx=r[i][0]-r0[0],dz=r[i][1]-r0[1];if(Math.hypot(dx,dz)>.3){if(dx*t[0]+dz*t[1]<0)t=[-t[0],-t[1]];break}}
  let nm=[-t[1],t[0]];if(nm[0]*(W.x-r0[0])+nm[1]*(W.z-r0[1])<0)nm=[-nm[0],-nm[1]];
  /* motor diparkir di SEBERANG jalan, di depan gedung yang berhadapan dengan parkiran. Utamakan gedung di arah mobil pergi
     (mobil cuma lewat di tengah jalan); di arah sebaliknya hanya kalau cukup jauh dari ayunan buntut mobil yang mundur. */
  const SKIP=['park','parkir','sawah','ladang','tpu','galian','puing','billboard','kandang','pkl','lapak'];let best=null,bs=1e9;
  for(const g of B){if(!g.g||!g.g.parent||g.gone||SKIP.includes(g.kind))continue;const F=frontOf(g,0,.5),dx=F[0]-r0[0],dz=F[1]-r0[1],al=dx*t[0]+dz*t[1],lt=dx*nm[0]+dz*nm[1];
    if(lt>-1||lt<-5||Math.abs(al)>10)continue;const sc=al>=1.8?al:al<=-5?-al+3:1e9;if(sc<bs){bs=sc;best={g,al}}}
  const al=best?best.al:3,c=[r0[0]+t[0]*al,r0[1]+t[1]*al],P=[c[0]-nm[0]*1.05,c[1]-nm[1]*1.05],q=nearestOnEdge(P[0],P[1]);
  return{r:q.e.pts[q.i],p:P,jalur:J,depan:best&&best.g.name}}
/* apakah titik (x,z) menghalangi jalur keluar (jarak ke segmen < 1,8) */
function halangi(x,z,J){for(let i=1;i<J.length;i++){const a=J[i-1],b=J[i],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l2));
  if(Math.hypot(a[0]+dx*t-x,a[1]+dz*t-z)<1.8)return true}return false}
/* titik node jalan 14–35 satuan dari p (asal / tujuan motor anak buah) */
function nodeJauh(p){const K=Object.keys(ND).filter(k=>Array.isArray(ND[k])&&k!=='X1'&&(()=>{const d=Math.hypot(ND[k][0]-p[0],ND[k][1]-p[1]);return d>14&&d<35})());return K.length?ND[pick(K)]:ND[Object.keys(ND).find(k=>Array.isArray(ND[k]))]}
/* tujuan kabur saat alarm bunyi: node jalan yang jauh (≥40 satuan) dari TKP, bukan luar kota & bukan zona demo */
function nodeKabur(W){const x=W.x!=null?W.x:W[0],z=W.z!=null?W.z:W[1],K=Object.keys(ND).filter(k=>Array.isArray(ND[k])&&k!=='X1'&&!(typeof DEMO!=='undefined'&&DEMO&&DEMO.zona&&DEMO.zona.has(k))).map(k=>[k,Math.hypot(ND[k][0]-x,ND[k][1]-z)]).sort((a,b)=>b[1]-a[1]);
  const F=K.filter(q=>q[1]>=40);return ND[(F.length?pick(F.slice(0,6)):K[0])[0]]}
/* motor berhenti TEPAT di titik P (bahu jalan): jalan raya dulu (lat .6), lalu menepi pelan ke P.
   (driveTo membuang titik terakhir dan berhenti di garis tengah jalan, jadi tidak dipakai di sini) */
function motorKe(o,P,sp,done){let pts=route(o.position.x,o.position.z,P[0],P[1]);pts.pop();
  if(pts.length>=2){const a=pts[pts.length-2],b=pts[pts.length-1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,f=[(b[0]-a[0])/l,(b[1]-a[1])/l];
    while(pts.length>2){const q=pts[pts.length-1];if((q[0]-P[0])*f[0]+(q[1]-P[1])*f[1]>-2)pts.pop();else break}}
  const tepi=()=>mover(o,[[o.position.x,o.position.z],P],Math.min(sp,2.5),0,done);if(pts.length<2)tepi();else mover(o,pts,sp,.6,tepi)}
function pemainMotorKe(P,done){const c=myVeh(),cp=c.o.position,side=[cp.x+Math.cos(c.o.rotation.y)*.9,cp.z-Math.sin(c.o.rotation.y)*.9],bike=c.role==='preman'||c.role==='mafia';
  const go=()=>{me.busy=1;if(bike)naikMotor(c.o,me.o,0);else me.o.visible=false;cam.follow=c.o;
    motorKe(c.o,P,c.sp,()=>{const y=c.o.rotation.y;if(bike){world.add(me.o);me.o.scale.setScalar(1.2);rest(me.o)}me.o.rotation.y=y;me.o.position.set(c.o.position.x+Math.cos(y)*.9,.04,c.o.position.z-Math.sin(y)*.9);me.o.visible=true;me.busy=0;cam.follow=me.o;done&&done()})};
  if(Math.hypot(me.o.position.x-side[0],me.o.position.z-side[1])>1.5)walkFoot(side[0],side[1],go,true);else go()}
function naikMotor(m,p,blk){m.add(p);p.position.set(0,blk?.17:.12,blk?-.44:-.12);p.rotation.set(0,0,0);p.scale.setScalar(1);sitDown(p);const L=p.userData.limbs;if(L){L.lL.rotation.x=L.lR.rotation.x=-1.2;L.aL.rotation.x=L.aR.rotation.x=blk?-.6:-1.1}}
function turunMotor(m,p,at){world.add(p);p.position.set(at[0],.04,at[1]);p.rotation.y=m.rotation.y;rest(p)}
function curiMobil(v){if(!carLive(v)||curiWait()||!me.o)return;if(!v.userData.ambil&&garasiPenuh()){log('Dua garasi Bengkel Jaya masih terisi mobil curian. Tunggu salah satunya dibawa keluar kota dulu.','hot');toast('🔧','Garasi penuh','Bengkel Jaya belum bisa menampung mobil curian lagi.');return}S.curiNext=clkAfter(2);const W=new THREE.Vector3();v.getWorldPosition(W);const ry=v.getWorldQuaternion(new THREE.Quaternion()),yaw=new THREE.Euler().setFromQuaternion(ry,'YXZ').y;
  const sx=Math.cos(yaw),sz=-Math.sin(yaw),door=[W.x+sx*.75,W.z+sz*.75],from=[W.x+sx*4+Math.sin(yaw)*2,W.z+sz*4+Math.cos(yaw)*2],alarm=Math.random()<.35,maf=S.role==='mafia'&&!v.userData.ambil;v.userData.stolen=1;
  /* mobil di kawasan Sport Center: anak buah datang & pelaku kabur lewat jalan masuk (lihat 36-sport-akses.js) */
  /* mobil di garasi Rumah Elit (41-garasi-elit.js): pelaku ke depan pintu garasi, bukan ke pintu mobil */
  const GE=v.userData.elit;if(GE){const q=LW(GE.b,GE.b.garasi.x,GE.b.d/2+.55);door[0]=q[0];door[1]=q[1]}
  if(typeof SCA!=='undefined'&&SCA&&SCA.inside(W.x,W.z)){from[0]=SCA.mulut[0];from[1]=SCA.mulut[1]}
  if(typeof PDA!=='undefined'&&PDA&&PDA.inside(W.x,W.z)){const g=PDA.gOut,a=Math.random()<.5?1:-1;from[0]=g[0]+a*3;from[1]=g[1]+1.4}
  cam.follow=null;cam.t.set(W.x,0,W.z);cam.dist=Math.min(cam.dist,18);
  /* garasi elit: congkel pintu gulung, pintu tergulung naik, pelaku masuk ke mobil, lalu mobil maju keluar */
  const bobol=(actor,flee)=>{const b=GE.b,G=b.garasi;face(actor,LW(b,G.x,b.d/2)[0],LW(b,G.x,b.d/2)[1]);bubble(actor,'Krek… krek…',1.6,'bad',1.5);const L=limbs(actor);if(L){L.aR.rotation.x=L.aL.rotation.x=-1.25}
    wait(1.5,()=>{if(L)rest(actor);pintuGarasi(b,1,1.3);bubble(actor,'Kebuka!',1,'',1.5);
      if(alarm){wait(1.2,()=>{flee();carAlarm(v,W)});return}
      wait(1.4,()=>{const q=LW(b,G.x,b.d/2+.05);mover(actor,[[actor.position.x,actor.position.z],q],1.6,0,()=>{actor.visible=false;driveOff(v,W,maf,actor)})})})};
  const smash=(actor,flee)=>{if(GE&&GE.b.garasi&&!GE.b.garasi.buka)return bobol(actor,flee);actor.rotation.y=Math.atan2(W.x-door[0],W.z-door[1]);bubble(actor,'PRANG!',1.2,'bad',1.5);shards(W.x+sx*.4,.55,W.z+sz*.4);
    {const fl=new THREE.PointLight(0xffffff,3,4);fl.position.set(W.x,1,W.z);world.add(fl);wait(.15,()=>world.remove(fl))}
    if(alarm){wait(.6,()=>{flee();carAlarm(v,W)});return}
    wait(1,()=>{actor.visible=false;driveOff(v,W,maf,actor)})};
  const PA=parkAman(W);console.warn('[curi] mobil',W.x.toFixed(1),W.z.toFixed(1),'motor →',PA.p.map(q=>q.toFixed(1)).join(','),'depan',PA.depan||'-');const pda=typeof PDA!=='undefined'&&PDA&&PDA.inside(W.x,W.z),sca=typeof SCA!=='undefined'&&SCA&&SCA.inside(W.x,W.z);
  /* jalan kaki dari motor ke pintu mobil: padel lewat pintu pagar (37-padel-akses.js), sport center lewat jalan masuk (mover membelokkan di dinding) */
  const kaki=f=>pda?[f,...PDA.dekat(door)]:sca?[f,SCA.mulut,door]:[f,door];
  if(maf){/* anak buah datang berboncengan motor, parkir di titik aman; yang dibonceng mencuri, joki menunggu lalu pergi */
    const crew=person({shirt:'#1d1b1a',pants:'#2b2420'}),joki=person({shirt:'#2b2420',pants:'#1d1b1a'}),m=motorMafia(),st=nodeJauh(PA.r);
    m.position.set(st[0],.04,st[1]);world.add(m);naikMotor(m,joki,0);naikMotor(m,crew,1);
    log('Anak buahmu datang berboncengan motor, mengendap mendekati '+(CNAME[v.userData.vtype]||'mobil')+' yang terparkir… (bagi hasil 70:30)','hot');
    const pergi=(kabur)=>{if(!m.parent)return;const T=kabur?nodeKabur(W):st;let r=route(m.position.x,m.position.z,T[0],T[1]);if(r.length<2)r=[[m.position.x,m.position.z],T];if(kabur)bubble(m,'Cabut!!',1.2,'bad',1.6);mover(m,r,kabur?11:9,.6,()=>world.remove(m))};
    motorKe(m,PA.p,9,()=>{turunMotor(m,crew,PA.p);
      mover(crew,kaki(PA.p),2.2,0,()=>smash(crew,()=>(bubble(crew,'Kabur!!',1.2,'bad',1.6),mover(crew,kaki(PA.p).reverse(),3.8,0,()=>{naikMotor(m,crew,1);wait(.3,()=>pergi(true))}))));
      if(!alarm){const tunggu=()=>{if(crew.parent&&crew.visible)return wait(1,tunggu);wait(2,pergi)};wait(3,tunggu)}})}
  else{log('Kamu mengendap sendiri mendekati '+(CNAME[v.userData.vtype]||'mobil')+' yang terparkir…','hot');
    /* alarm bunyi: lari ke motor (titik parkir aman), langsung naik dan pergi jauh dari TKP */
    const kabur=()=>{const F=nodeKabur(W);bubble(me.o,'Kabur!!',1.2,'bad',1.6);mover(me.o,kaki(PA.p).reverse(),3.8,0,()=>driveTo(F[0],F[1],()=>{me.busy=0;bubble(me.o,'Aman… kayaknya.',1.6,'',1.6)}))};
    const go=()=>{me.busy=1;smash(me.o,kabur)};
    const dekati=()=>{if(pda){const g=PDA.gOut;walkTo(g[0],g[1],()=>{me.busy=1;mover(me.o,PDA.dekat(door),2.2,0,go)},true)}else walkTo(door[0],door[1],go,true)};
    /* motor pemain: kalau datang naik motor (jauh) atau motor yang terparkir menghalangi jalur keluar mobil → parkir dulu di titik aman */
    const c=me.car&&me.car.o&&me.car.o.parent?me.car.o:null,P=me.o.position,jauh=Math.hypot(door[0]-P.x,door[1]-P.z)>12,blok=c&&halangi(c.position.x,c.position.z,PA.jalur);
    if(S.role&&(jauh||blok)){if(blok&&!jauh)log('Motormu menghalangi jalan keluar mobil. Pindahkan dulu ke pinggir jalan…');pemainMotorKe(PA.p,()=>{me.busy=0;dekati()})}else dekati()}}
/* ---- garasi mobil curian di Bengkel Jaya: GRS[kunci] = {v, bay, exp(clk)} ----
   Kanan (bays3[2]) dipakai dulu, lalu kiri (bays3[0]). Bay yang berisi mobil curian dikunci dari mobil servis NPC.
   Setelah 1 jam waktu game, orang showroom membawa mobil keluar kota (ND.X1) lalu mobil hilang & bay dibuka lagi. */
const GRS={};
function garasiCuri(){const sh=named['Showroom & Bengkel Jaya']||B.find(b=>b.kind==='show');if(!sh||!sh.lot||!sh.bays3||!sh.g)return null;
  const fz=-sh.d/2+sh.bd,bz=-sh.d/2+sh.bd/2;
  for(const x of[sh.bays3[2],sh.bays3[0]]){const k=x.toFixed(3);if(!GRS[k])return{sh,x,k,fz,bz,svc:(sh.svcBays||[]).find(q=>Math.abs(q.x-x)<.01)}}return null}
const garasiPenuh=()=>{const sh=named['Showroom & Bengkel Jaya']||B.find(b=>b.kind==='show');return!!(sh&&sh.lot&&sh.bays3&&sh.g)&&!garasiCuri()};
function lepasGarasi(k){const g=GRS[k];if(!g)return;delete GRS[k];if(g.v)PARKV.delete(g.v);const s=g.bay&&g.bay.svc;if(s){s.busy=0;s.lock=0}}
function bawaKeluar(k){const g=GRS[k],v=g&&g.v;if(!v||g.out)return;if(!v.parent){lepasGarasi(k);return}g.out=1;PARKV.delete(v);
  const{sh,x,fz}=g.bay,G=LW(sh,x,sh.d/2+.6),mid=LW(sh,x+(x<0?1.2:-1.2),fz+1.8),n=nearestOnEdge(G[0],G[1]),r=n.e.pts[n.i];
  let pts=route(r[0],r[1],ND.X1[0],ND.X1[1]);if(pts.length<2)pts=[r,ND.X1];
  log('Orang Showroom Jaya membawa '+(CNAME[v.userData.vtype]||'mobil')+' curian keluar kota. Jejaknya hilang.','hot');
  mover(v,[[v.position.x,v.position.z],LW(sh,x,fz+1.1),mid,G,...pts],6,.6,()=>{world.remove(v);lepasGarasi(k)})}
(function garasiTick(){for(const k in GRS){const g=GRS[k];if(g.exp!=null&&!g.out&&clk>=g.exp)bawaKeluar(k)}wait(2,garasiTick)})();
function driveOff(v,W,maf,actor){const t=v.userData.vtype||'sedan',r=CURI_HRG[t]||CURI_HRG.sedan;let val=r[0]+Math.random()*(r[1]-r[0]);if(maf)val*=1.1;val=Math.round(val*10)/10;
  (S.stolenSpots=S.stolenSpots||[]).push(spotKey(v));S.heat=Math.min(100,(S.heat||0)+3);
  if(v.userData.spc){const st=v.userData.spc;if(st.car===v)st.car=null}PARKV.delete(v);world.attach(v);if(v.userData.ambil&&!maf){NYT.ambil(v,t,val);return}/* 145: pemain sendiri yang bawa */
  /* tujuan: garasi bengkel untuk mobil curian (kanan dulu, kalau terisi mobil curian lain → kiri). Bay dikunci dari mobil servis
     NPC (30-tambahan.js); kalau ada mobil servis di dalamnya, mobil itu disuruh keluar dulu. */
  const bay=garasiCuri(),sh=bay?bay.sh:named['Showroom & Bengkel Jaya']||B.find(b=>b.kind==='show'),svc=bay&&bay.svc;
  const dst=bay?LW(sh,bay.x,sh.d/2+.6):sh?frontOf(sh,0,1.6):ND.X1;
  if(bay){GRS[bay.k]={v,bay,exp:null};v.userData.garasi=bay.k;if(svc){svc.lock=1;if(svc.v&&!svc.busy&&sh.svcLeave)sh.svcLeave(svc)}}
  /* mobil di kawasan Sport Center: keluar seperti mobil parkir biasa (mundur, jalur parkiran, jalan masuk) lalu langsung ke jalan raya */
  const sc=typeof SCA!=='undefined'&&SCA&&SCA.inside(W.x,W.z),pre=sc?SCA.keluar(W.x,W.z):[[W.x,W.z]],n=sc?nearestOnEdge(SCA.mulut[0],SCA.mulut[1]):nearestOnEdge(W.x,W.z),p0=n.e.pts[n.i];
  let pts=route(p0[0],p0[1],dst[0],dst[1]);pts=[...pre,...pts,dst];
  /* jalur dipecah: ngebut sampai ±4 satuan sebelum gerbang, sisanya (belok masuk gerbang → depan bay → dalam bay) satu lintasan
     pelan yang dihaluskan, jadi beloknya mulus dan tidak patah di gerbang */
  let ngebut=pts,pelan=null;
  if(bay){const full=[...pts,LW(sh,bay.x,bay.fz+1.1),LW(sh,bay.x,bay.bz+.1)];let k=pts.length-1,d=0;
    while(k>1&&d<4){d+=Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]);k--}ngebut=full.slice(0,k+1);pelan=full.slice(k)}
  if(!maf){me.busy=1;me.o.visible=false}cam.follow=v;bubble(v,'Ngeeeng! 💨',1.5,'',1.8);log((maf?'Anak buahmu':'Kamu')+' tancap gas! '+CNAME[t]+' dibawa ngebut ke Showroom & Bengkel Jaya…','hot');
  /* gaya balap: cepat, sedikit oleng */
  tween(60,()=>{if(!v.parent||v.userData.arrived)return;v.rotation.z=Math.sin(T*9)*.04});
  /* sampai garasi: pelaku muncul di depan bay, baru penadah menawar (jual sekarang / tahan dulu).
     Mobil tetap di garasi 1 jam (waktu game), lalu dibawa keluar kota oleh orang showroom (garasiTick). */
  const tiba=()=>{v.userData.arrived=1;v.rotation.z=0;const P=bay?LW(sh,bay.x,bay.fz+1.5):[dst[0]+.8,dst[1]];
    if(!maf&&actor){world.add(me.o);me.o.visible=true;me.o.position.set(P[0],.04,P[1]);face(me.o,v.position.x,v.position.z);me.busy=0;cam.follow=me.o}else if(actor&&actor.parent)world.remove(actor);
    if(bay){PARKV.add(v);GRS[bay.k].exp=clkAfter(1)}
    wait(.8,()=>penadahModal({type:t,value:val,crew:maf},v))};
  mover(v,ngebut,12,.5,()=>{if(!bay){v.userData.arrived=1;v.rotation.z=0;tiba();return}
    v.rotation.z=0;
    /* masuk garasi pelan; tunggu di jalan sebelum gerbang kalau bay masih terisi mobil servis */
    const masuk=()=>{if(svc){if(svc.v&&!svc.busy&&sh.svcLeave)sh.svcLeave(svc);if(svc.v||svc.busy){wait(.6,masuk);return}svc.busy=1}
      v.userData.arrived=1;mover(v,pelan,3.5,.6,tiba)};masuk()});
  /* pengaman: kalau mobil tidak pernah sampai (macet/terhapus), garasi dilepas lagi */
  wait(90,()=>{if(v.parent&&!v.userData.atShow){world.remove(v);if(bay)lepasGarasi(bay.k)}})}
function penadahModal(c,v){if(v)v.userData.atShow=1;
  /* pesanan Bos Mafia (pemain sebagai preman): mobil diserahkan, bagian sesuai persen */
  if(S.curiPesan&&!c.crew){const O=S.curiPesan,pay=Math.round(c.value*O.pct/100*10)/10;S.curiPesan=null;
    showModal(`<h2>🔧 Showroom & Bengkel Jaya</h2><p>Orang suruhan <b>${O.bs}</b> sudah menunggu. ${CNAME[c.type]||c.type} curian laku <b>${jt(c.value)}</b>.<br>Bagianmu ${O.pct}% = <b>${jt(pay)}</b>.</p><div class="opts"><button class="opt main" type="button" id="ok"><b>Serahkan mobil</b><small>Lapor ke ${O.bs}, ambil ${jt(pay)}</small></button></div>`,
    ()=>{$('#ok').onclick=()=>{hideModal();if(v&&!v.userData.garasi)wait(1.5,()=>{if(v.parent)world.remove(v)});report(pay,'Mobil pesanan sudah di bengkel. Temui '+O.bs+' untuk bagianmu.')}});return}
const cut=c.crew?.7:1,pay=Math.round(c.value*cut*10)/10;
  showModal(`<h2>🔧 Showroom & Bengkel Jaya</h2><p>Penadah memeriksa <b>${CNAME[c.type]||c.type}</b> curian. Tawaran: <b>${jt(c.value)}</b>.${c.crew?`<br>Bagi hasil: kamu 70% = <b>${jt(pay)}</b>, anak buah 30% = ${jt(Math.round(c.value*.3*10)/10)}.`:''}</p>
    <div class="opts"><button class="opt main" type="button" id="ok"><b>Jual sekarang</b><small>Terima ${jt(pay)}, plat langsung diganti</small></button><button class="opt" type="button" id="hold"><b>Tahan dulu</b><small>Simpan di bengkel, jual nanti lewat panel showroom</small></button></div>`,
  ()=>{const gone=()=>{if(v&&!v.userData.garasi)wait(1.5,()=>{if(v.parent)world.remove(v)})};
    $('#ok').onclick=()=>{S.wallet+=pay;S.heat=Math.min(100,(S.heat||0)+1);hideModal();log('Penadah membayar '+jt(pay)+(c.crew?' (setelah bagi 30% ke anak buah)':'')+' untuk '+(CNAME[c.type]||c.type)+'. Plat nomor langsung diganti.','hot');if(me.o)bubble(me.o,'+'+jt(pay),2,'ok',1.8);gone();render()};
    $('#hold').onclick=()=>{(S.stolenCars=S.stolenCars||[]).push(c);hideModal();log((CNAME[c.type]||c.type)+' curian disembunyikan di bengkel belakang.','hot');gone();render()}})}
/* alarm: gagal, warga berkerumun, viral, polisi olah TKP */
function carAlarm(v,W){if(S.curiPesan){const O=S.curiPesan;S.curiPesan=null;wait(4,()=>{if(typeof report==='function')report(0,'Alarm bunyi, mobil pesanan '+O.bs+' gagal dicuri.')})}v.userData.stolen=0;const y0=v.position.y,lt=[];{const m=new THREE.MeshBasicMaterial({color:0xffa020});for(const s of[-1,1])for(const f of[-1,1]){const l=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),m);l.position.set(s*.32,.42,f*.95);v.add(l);lt.push(l)}}
  try{if(window.AudioContext||window.webkitAudioContext){const A=window.__curiAC||(window.__curiAC=new(window.AudioContext||window.webkitAudioContext)()),o=A.createOscillator(),g=A.createGain();o.type='square';g.gain.value=.03;o.connect(g);g.connect(A.destination);const t0=A.currentTime;for(let i=0;i<12;i++){o.frequency.setValueAtTime(i%2?620:880,t0+i*.35)}o.start();o.stop(t0+4.2)}}catch(e){}
  let nb=0;tween(9,()=>{const on=Math.floor(T*6)%2===0;for(const l of lt)l.visible=on;v.position.y=y0+Math.abs(Math.sin(T*14))*.025;if(T>nb){nb=T+1.1;bubble(v,'WIU WIU 🚨',.9,'bad',1.8)}},()=>{lt.forEach(l=>v.remove(l));v.position.y=y0});
  log('🚨 Alarm mobil meraung! Anak buahmu kabur tanpa hasil. Warga keluar rumah melihat.','hot');toast('🚨','Alarm mobil bunyi','Pencurian gagal. Warga berdatangan, polisi bisa datang olah TKP.');
  const ppl=[];for(let i=0;i<3;i++){const a=Math.random()*6.28,f=[W.x+Math.cos(a)*7,W.z+Math.sin(a)*7],t=[W.x+Math.cos(a)*1.6,W.z+Math.sin(a)*1.6],p=person();p.position.set(f[0],.04,f[1]);world.add(p);ppl.push(p);
    wait(.5+i*.6,()=>mover(p,[f,t],2.4,0,()=>{p.rotation.y=Math.atan2(W.x-t[0],W.z-t[1]);bubble(p,['Mobil siapa ini?!','Ada maling!','Kacanya pecah!'][i],1.8)}));wait(22+i,()=>mover(p,[[p.position.x,p.position.z],f],2.2,0,()=>world.remove(p)))}
  const viral=Math.random()<.5;
  buzz([[a=>a.k==='gosip','🚨 Alarm mobil bunyi kencang, ada yang coba maling mobil! '+(viral?'Foto pelaku viral, mukanya kelihatan jelas 📸':'Pelakunya keburu kabur.')+' #MalingMobil'],
    [a=>a.k!=='media','Barusan alarm mobil bunyi depan rumah, kaca pecah. Serem, maling makin berani 😡'],[a=>a.k==='media','Percobaan pencurian mobil di Tanjung Sari, kaca dipecah. Polisi menuju TKP.']]);
  const pol=named['Polres Tanjung Sari'];if(!pol)return;
  wait(4,()=>callVehicle('polisi',W.x,W.z,pol,()=>{const o=person({shirt:'#3a4a6a',pants:'#2b2f3a'});o.position.set(W.x+1.2,.04,W.z+1.2);o.rotation.y=Math.atan2(-1.2,-1.2);world.add(o);bubble(o,'Olah TKP',2.2,'',1.7);
    wait(2.6,()=>{bubble(o,'Cek sidik jari…',1.8,'',1.7);wait(2.4,()=>{world.remove(o);const cc=(S.cctv||[]).some(c=>{const q=c.p&&c.p.position?[c.p.position.x,c.p.position.z]:Array.isArray(c.p)?c.p:ND[c.nk];return q&&Math.hypot(q[0]-W.x,q[1]-W.z)<22});
      const pr=.15+(viral?.35:0)+(cc?.3:0);
      if(Math.random()<pr){const why=viral?'foto pelaku yang viral di sosmed':cc?'rekaman CCTV terdekat':'sidik jari di kaca mobil';log('🔎 Polisi menemukan bukti dari '+why+'. Kamu terseret kasus percobaan curanmor.','hot');
        buzz([[a=>a.k==='media','Polres Tanjung Sari amankan terduga pelaku percobaan curanmor berkat '+why+'.'],[a=>a.k!=='media','Mantap pak polisi, maling mobil cepat ketangkap 👏']]);
        arrest('Bukti percobaan pencurian mobil.',{to:'Polres Tanjung Sari',hours:3})}
      else log('Polisi olah TKP, tapi tidak menemukan bukti. Kasus percobaan curanmor menggantung.','ok')})})},null))}
/* jual di Showroom & Bengkel Jaya */
function jualModal(){const L=S.stolenCars||[];showModal(`<h2>Jual Mobil Curian</h2><p>Penadah di bengkel belakang siap ambil, tanpa surat. ${L.length} mobil di tanganmu.</p><div class="opts">${L.map((c,i)=>`<button class="opt" type="button" data-i="${i}"><b>${CNAME[c.type]||c.type}</b><small>Dibayar ${jt(Math.round(c.value*(c.crew?.7:1)*10)/10)}${c.crew?' (70%, 30% anak buah)':''}</small></button>`).join('')}${L.length>1?`<button class="opt" type="button" id="all"><b>Jual semua</b><small>${jt(L.reduce((a,c)=>a+c.value,0))}</small></button>`:''}<button type="button" id="cx">Batal</button></div>`,
  ()=>{$('#cx').onclick=hideModal;const sell=ix=>{const got=ix.map(i=>L[i]);S.stolenCars=L.filter((c,i)=>!ix.includes(i));const sum=Math.round(got.reduce((a,c)=>a+c.value*(c.crew?.7:1),0)*10)/10;S.wallet+=sum;S.heat=Math.min(100,(S.heat||0)+1);hideModal();log('Penadah di Showroom & Bengkel Jaya membayar '+jt(sum)+' untuk '+got.map(c=>CNAME[c.type]||c.type).join(', ')+'. Plat nomor langsung diganti.','hot');bubble(me.o,'+'+jt(sum),2,'ok',1.8);render()};
    mbox.querySelectorAll('[data-i]').forEach(x=>x.onclick=()=>sell([+x.dataset.i]));const a=$('#all');if(a)a.onclick=()=>sell(L.map((c,i)=>i))})}
BA.show=(BA.show||[]).filter(a=>a.l!=='Jual mobil curian').concat([{r:'PM',l:'Jual Mobil Curian',note:'lewat penadah bengkel',can:()=>(S.stolenCars||[]).length?true:'Belum punya mobil curian',fn(){jualModal()}}]);
/* mobil yang sudah dicuri tidak muncul lagi (juga setelah muat) */
setInterval(()=>{const SP=S.stolenSpots;if(!SP||!SP.length)return;for(const v of PCARS)if(v.parent&&v.visible&&!v.userData.stolen&&SP.includes(spotKey(v))){v.visible=false;v.userData.stolen=1;PARKV.delete(v);if(v.userData.spc&&v.userData.spc.car===v)v.userData.spc.car=null}},3000);
/* daftarkan juga mobil parkir statis di dalam grup gedung (mis. parkiran SMA), kecuali showroom */
function scanPark(){const sh=B.filter(b=>b.kind==='show').map(b=>b.g);world.traverse(o=>{const u=o.userData;if(!u||(u.vtype!=='sedan'&&u.vtype!=='pickup')||o.parent===world||PCARS.includes(o))return;let a=o.parent;while(a&&a!==world){if(sh.includes(a))return;a=a.parent}PCARS.push(o)})}
setTimeout(scanPark,3000);setTimeout(scanPark,15000);
