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
{const h0=hover;let cT=0,cV=null;hover=function(e){const now=performance.now();if(now-cT>=70){cT=now;cV=carHit(e.clientX,e.clientY)}const v=cV;if(v){tip.textContent='🚗 Mobil parkir · klik untuk curi';tip.style.display='block';tip.style.left=(e.clientX+14)+'px';tip.style.top=(e.clientY+10)+'px';cv.style.cursor='pointer';return}return h0.apply(this,arguments)}}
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
function curiMobil(v){if(!carLive(v)||curiWait()||!me.o)return;S.curiNext=clkAfter(2);const W=new THREE.Vector3();v.getWorldPosition(W);const ry=v.getWorldQuaternion(new THREE.Quaternion()),yaw=new THREE.Euler().setFromQuaternion(ry,'YXZ').y;
  const sx=Math.cos(yaw),sz=-Math.sin(yaw),door=[W.x+sx*.75,W.z+sz*.75],from=[W.x+sx*4+Math.sin(yaw)*2,W.z+sz*4+Math.cos(yaw)*2],alarm=Math.random()<.35,maf=S.role==='mafia';v.userData.stolen=1;
  cam.follow=null;cam.t.set(W.x,0,W.z);cam.dist=Math.min(cam.dist,18);
  const smash=(actor,flee)=>{actor.rotation.y=Math.atan2(W.x-door[0],W.z-door[1]);bubble(actor,'PRANG!',1.2,'bad',1.5);shards(W.x+sx*.4,.55,W.z+sz*.4);
    {const fl=new THREE.PointLight(0xffffff,3,4);fl.position.set(W.x,1,W.z);world.add(fl);wait(.15,()=>world.remove(fl))}
    if(alarm){wait(.6,()=>{flee();carAlarm(v,W)});return}
    wait(1,()=>{actor.visible=false;driveOff(v,W,maf,actor)})};
  if(maf){const crew=person({shirt:'#1d1b1a',pants:'#2b2420'});crew.position.set(from[0],.04,from[1]);world.add(crew);
    log('Anak buahmu mengendap mendekati '+(CNAME[v.userData.vtype]||'mobil')+' yang terparkir… (bagi hasil 70:30)','hot');
    mover(crew,[from,door],2.2,0,()=>smash(crew,()=>mover(crew,[door,from],3.4,0,()=>world.remove(crew))))}
  else{log('Kamu mengendap sendiri mendekati '+(CNAME[v.userData.vtype]||'mobil')+' yang terparkir…','hot');
    walkTo(door[0],door[1],()=>{me.busy=1;smash(me.o,()=>{me.busy=0;walkTo(from[0],from[1],null,true)})},true)}}
function driveOff(v,W,maf,actor){const t=v.userData.vtype||'sedan',r=CURI_HRG[t]||CURI_HRG.sedan;let val=r[0]+Math.random()*(r[1]-r[0]);if(maf)val*=1.1;val=Math.round(val*10)/10;
  (S.stolenSpots=S.stolenSpots||[]).push(spotKey(v));S.heat=Math.min(100,(S.heat||0)+3);
  if(v.userData.spc){const st=v.userData.spc;if(st.car===v)st.car=null}PARKV.delete(v);world.attach(v);
  const sh=named['Showroom & Bengkel Jaya']||B.find(b=>b.kind==='show'),dst=sh?frontOf(sh,0,1.6):ND.X1;
  const n=nearestOnEdge(W.x,W.z),p0=n.e.pts[n.i];let pts=route(p0[0],p0[1],dst[0],dst[1]);pts=[[W.x,W.z],...pts,dst];
  if(!maf){me.busy=1;me.o.visible=false}cam.follow=v;bubble(v,'Ngeeeng! 💨',1.5,'',1.8);log((maf?'Anak buahmu':'Kamu')+' tancap gas! '+CNAME[t]+' dibawa ngebut ke Showroom & Bengkel Jaya…','hot');
  /* gaya balap: cepat, sedikit oleng */
  tween(60,()=>{if(!v.parent||v.userData.arrived)return;v.rotation.z=Math.sin(T*9)*.04});
  mover(v,pts,12,.5,()=>{v.userData.arrived=1;v.rotation.z=0;bubble(v,'Ciiit!',1,'',1.8);
    if(!maf&&actor){world.add(me.o);me.o.visible=true;me.o.position.set(dst[0]+.8,.04,dst[1]);me.busy=0;cam.follow=me.o}else if(actor&&actor.parent)world.remove(actor);
    wait(.8,()=>penadahModal({type:t,value:val,crew:maf},v))});
  wait(60,()=>{if(v.parent&&!v.userData.atShow)world.remove(v)})}
function penadahModal(c,v){if(v)v.userData.atShow=1;
  /* pesanan Bos Mafia (pemain sebagai preman): mobil diserahkan, bagian sesuai persen */
  if(S.curiPesan&&!c.crew){const O=S.curiPesan,pay=Math.round(c.value*O.pct/100*10)/10;S.curiPesan=null;
    showModal(`<h2>🔧 Showroom & Bengkel Jaya</h2><p>Orang suruhan <b>${O.bs}</b> sudah menunggu. ${CNAME[c.type]||c.type} curian laku <b>${jt(c.value)}</b>.<br>Bagianmu ${O.pct}% = <b>${jt(pay)}</b>.</p><div class="opts"><button class="opt main" type="button" id="ok"><b>Serahkan mobil</b><small>Lapor ke ${O.bs}, ambil ${jt(pay)}</small></button></div>`,
    ()=>{$('#ok').onclick=()=>{hideModal();if(v)wait(1.5,()=>{if(v.parent)world.remove(v)});report(pay,'Mobil pesanan sudah di bengkel. Temui '+O.bs+' untuk bagianmu.')}});return}
const cut=c.crew?.7:1,pay=Math.round(c.value*cut*10)/10;
  showModal(`<h2>🔧 Showroom & Bengkel Jaya</h2><p>Penadah memeriksa <b>${CNAME[c.type]||c.type}</b> curian. Tawaran: <b>${jt(c.value)}</b>.${c.crew?`<br>Bagi hasil: kamu 70% = <b>${jt(pay)}</b>, anak buah 30% = ${jt(Math.round(c.value*.3*10)/10)}.`:''}</p>
    <div class="opts"><button class="opt main" type="button" id="ok"><b>Jual sekarang</b><small>Terima ${jt(pay)}, plat langsung diganti</small></button><button class="opt" type="button" id="hold"><b>Tahan dulu</b><small>Simpan di bengkel, jual nanti lewat panel showroom</small></button></div>`,
  ()=>{const gone=()=>{if(v)wait(1.5,()=>{if(v.parent)world.remove(v)})};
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
