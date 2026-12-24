/* Mafia: Kota Kecil — Emas curian, aksi massa, nego properti, kerja untuk mafia, bos mafia */
/* ---------- r35: emas curian, aksi massa, nego properti ---------- */
const GOLD=2.412;/* jt per gram, harga buyback emas 24K Pegadaian */
const KAR={24:1,22:.916,18:.75,16:.666};
function fmtG(g){g=Math.round(g*10)/10;const o=Math.floor(g/100),r=Math.round((g-o*100)*10)/10;return(o?o+' ons':'')+(o&&r?' ':'')+(r||!o?r.toLocaleString('id-ID')+' gram':'')}
const lootVal=x=>Math.round(x.g*KAR[x.k]*GOLD*1000)/1000;
function lootElit(b){const cash=Math.round((1.5+R()*4.5)*10)/10;S.wallet+=cash;
  const L=[['Kalung emas',22,5,15],['Gelang emas',22,8,25],['Cincin emas',18,2,6],['Anting emas',18,1.5,4],['Liontin emas',16,2,7]],got=[],n=1+Math.floor(R()*3);
  for(let i=0;i<n;i++){const[k,c,a,z]=L[Math.floor(R()*L.length)];got.push({n:k,k:c,g:Math.round((a+R()*(z-a))*2)/2})}
  if(R()<.2){const g=[5,10,25,50,100][Math.floor(R()*5)];got.push({n:'Logam mulia',k:24,g})}
  S.loot=(S.loot||[]).concat(got);const tg=got.reduce((t,x)=>t+x.g,0);
  log('Kamu bobol '+b.name+'. Brankas berisi '+jt(cash)+', plus '+got.map(x=>x.n+' '+x.k+'K '+fmtG(x.g)).join(', ')+' (total '+fmtG(tg)+'). Jual emasnya di Pegadaian.','hot')}
function goldModal(b){const L=S.loot||[];if(!L.length){log('Kamu tidak punya emas untuk dijual.');return}const tot=L.reduce((t,x)=>t+lootVal(x),0),tg=L.reduce((t,x)=>t+x.g,0);
  const row=(a,c,bold)=>`<div style="display:flex;justify-content:space-between;gap:12px;padding:4px 0;border-bottom:1px dashed rgba(0,0,0,.15)${bold?';font-weight:700':''}"><span>${a}</span><span>${c}</span></div>`;
  showModal(`<h2>Juru Taksir · ${b.name}</h2><p>Harga buyback emas 24K hari ini <b>${jt(GOLD)}/gram</b>. Perhiasan ditaksir sesuai kadar karatnya.</p><div>${L.map(x=>row(x.n+' '+x.k+'K · '+fmtG(x.g),jt(lootVal(x)))).join('')}${row('Total '+fmtG(tg),jt(tot),1)}</div>
   <div class="opts"><button class="opt" type="button" id="gsell"><b>Jual semua</b><small>Terima ${jt(tot)} · Heat +4 (barang tanpa surat)</small></button><button type="button" id="cx">Batal</button></div>`,
  ()=>{$('#gsell').onclick=()=>{hideModal();S.wallet+=tot;S.heat=clamp(S.heat+4,0,100);S.loot=[];log('Emas '+fmtG(tg)+' laku di '+b.name+': '+jt(tot)+'.','ok');bubble(b.g,'+'+jt(tot),1.8,'float',b.top+.6);render()};$('#cx').onclick=hideModal})}

/* aksi massa: demo + coret-coret, bundaran ditutup, polisi jaga persimpangan */
let DEMO=null;const GRAFD=[];
function ringNodes(){return Object.keys(ND).filter(k=>{const p=ND[k];return Array.isArray(p)&&Math.hypot(p[0]-RC[0],p[1]-RC[1])<RR+1.3})}
function sprayFx(tx,ty,tz,col,sec){const G0=new THREE.SphereGeometry(.07,5,4),P=[];let acc=0,lt=T;
  tween(sec,()=>{const dt=Math.min(.05,T-lt);lt=T;acc+=dt;if(acc>.07){acc=0;const s=new THREE.Mesh(G0,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.65,depthWrite:false}));s.position.set(tx+(R()-.5)*.7,ty+(R()-.5)*.35,tz+(R()-.5)*.7);s.userData.t=0;s.raycast=()=>{};world.add(s);P.push(s)}
    for(let i=P.length-1;i>=0;i--){const s=P[i];s.userData.t+=dt;s.scale.setScalar(1+s.userData.t*5);s.material.opacity=Math.max(0,.65-s.userData.t*1.1);if(s.userData.t>.6){world.remove(s);P.splice(i,1)}}},()=>P.forEach(s=>world.remove(s)))}
function sprayDecal(parent,txt,col,w,h,pos,rot){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:grafTex(txt,col),transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));
  m.position.set(pos[0],pos[1],pos[2]);m.rotation.set(rot[0],rot[1],rot[2]);m.userData.keep=1;m.raycast=()=>{};parent.add(m);GRAFD.push([parent,m]);tween(4,k=>m.material.opacity=k);return m}
function walkP(p,from,to,sp,done){let pts=route(from[0],from[1],to[0],to[1]);if(pts.length<2)pts=[from];pts=[from,...pts,to];p.position.set(from[0],.04,from[1]);if(!p.parent)world.add(p);const m=mover(p,pts,sp,1.3,done);return m.len/sp}
/* ---- lempar batu & tomat ke Kantor Bupati saat demo ----
   Ayunan tangan → proyektil melengkung → tomat pecah jadi cipratan di tembok (maks 30, dibersihkan saat cat ulang),
   batu memantul jatuh ke tanah lalu hilang. Geometri & material dipakai bersama. */
const LMP={batu:{g:new THREE.IcosahedronGeometry(.075,0),c:'#8a857d'},tomat:{g:new THREE.SphereGeometry(.085,8,6),c:'#d8352a'}},SPLAT=[];
let SPLT=null;function splatTex(){if(SPLT)return SPLT;const cv=document.createElement('canvas');cv.width=cv.height=64;const c=cv.getContext('2d');
  c.fillStyle='#c42a20';c.beginPath();c.arc(32,32,13,0,7);c.fill();for(let i=0;i<11;i++){const a=i/11*6.28+Math.random()*.4,r=12+Math.random()*14;c.beginPath();c.arc(32+Math.cos(a)*r,32+Math.sin(a)*r,2+Math.random()*4,0,7);c.fill()}
  c.fillStyle='#e8573f';c.beginPath();c.arc(29,29,6,0,7);c.fill();c.fillStyle='#f2d36b';for(let i=0;i<7;i++){c.beginPath();c.arc(24+Math.random()*16,24+Math.random()*16,1.3,0,7);c.fill()}
  return SPLT=new THREE.CanvasTexture(cv)}
function lempar(D,p,kb){const jenis=R()<.55?'tomat':'batu',J=LMP[jenis],L=limbs(p),f=kb.ry||0;face(p,kb.x,kb.z);
  if(L){L.aR.rotation.x=.7;tween(.22,k=>{L.aR.rotation.x=.7-k*3.4},()=>wait(.35,()=>{if(DEMO===D&&!D.bubar)L.aR.rotation.x=-2.8}))}
  if(R()<.12)bubble(p,pick(['Rasain!','Lempar!!','Keluar, Pak!','Tomat busuk buat Bupati!']),1.6,'bad',1.6);
  wait(.18,()=>{if(DEMO!==D)return;const lx=(R()-.5)*Math.max(1,kb.w-.6),ty=.5+R()*1.7,T0=frontOf(kb,lx,kb.dinding?kb.dinding(lx,ty):.07)/* bidang tembok model GLB: 87-kantor-bupati */,sx=p.position.x+Math.sin(p.rotation.y)*.2,sz=p.position.z+Math.cos(p.rotation.y)*.2,sy=1.45;
    const dist=Math.hypot(T0[0]-sx,T0[1]-sz),dur=.45+dist*.05,peak=.6+dist*.08,o=new THREE.Mesh(J.g,M(J.c));o.castShadow=true;world.add(o);
    tween(dur,k=>{o.position.set(sx+(T0[0]-sx)*k,sy+(ty-sy)*k+peak*4*k*(1-k),sz+(T0[1]-sz)*k);o.rotation.x+=.35;o.rotation.z+=.2},()=>{world.remove(o);
      if(jenis==='tomat'){/* cipratan menempel di tembok */const m=new THREE.Mesh(new THREE.PlaneGeometry(.42,.42),new THREE.MeshBasicMaterial({map:splatTex(),transparent:true,depthWrite:false}));
        m.position.set(T0[0],ty,T0[1]);m.rotation.set(0,f,R()*6.28);m.scale.setScalar(.3);m.raycast=()=>{};world.add(m);GRAFD.push([world,m]);SPLAT.push(m);tween(.12,k=>m.scale.setScalar(.3+k*.8+R()*.05));
        if(SPLAT.length>30){const old=SPLAT.shift();world.remove(old);const i=GRAFD.findIndex(q=>q[1]===old);if(i>=0)GRAFD.splice(i,1)}
        /* serpihan tomat jatuh */for(let i=0;i<4;i++){const q=new THREE.Mesh(LMP.tomat.g,M('#d8352a'));q.scale.setScalar(.35);const vx=(R()-.5)*1.2,vz=(R()-.5)*1.2,ox=Math.sin(f)*.15,oz=Math.cos(f)*.15;world.add(q);
          tween(.55,k=>q.position.set(T0[0]+ox+vx*k*.4,Math.max(.04,ty-k*k*ty),T0[1]+oz+vz*k*.4),()=>world.remove(q))}}
      else{/* batu memantul ke tanah lalu hilang */const G0=frontOf(kb,lx+(R()-.5)*.6,.5+R()*.8),b=new THREE.Mesh(J.g,M(J.c));world.add(b);
        tween(.5,k=>{b.position.set(T0[0]+(G0[0]-T0[0])*k,Math.max(.07,ty*(1-k)+.35*Math.sin(k*Math.PI)),T0[1]+(G0[1]-T0[1])*k);b.rotation.y+=.3},()=>wait(18,()=>world.remove(b)))}})})}
/* pejalan kaki NPC tidak boleh masuk zona demo: di simpang perbatasan mereka berbalik */
{const pn0=pickNext;pickNext=function(a,node,oe,od){const c=pn0(a,node,oe,od);
  if(c&&a.kind==='p'&&DEMO&&DEMO.zona&&!DEMO.zona.has(node)&&DEMO.zona.has(c.dir>0?c.e.b:c.e.a)){const back=G[node].find(q=>q.e===oe);if(back)return back}return c}}
/* garasi Polres: pintu gulung (b.garDoor) digulung naik/turun; dihitung (garN) supaya beberapa mobil bisa lewat bergantian */
function garasi(pr,buka,cb){const D0=pr&&pr.garDoor;if(!D0){cb&&cb();return}pr.garN=Math.max(0,(pr.garN||0)+(buka?1:-1));const tgt=pr.garN>0?1:0,k0=D0.userData.k||0;if(Math.abs(k0-tgt)<.01){cb&&cb();return}
  const id=D0.userData.tw=(D0.userData.tw||0)+1;tween(Math.abs(tgt-k0)*1.1,k=>{if(D0.userData.tw!==id)return;const v=k0+(tgt-k0)*k;D0.userData.k=v;D0.scale.y=1-v*.9},()=>cb&&cb())}
const PGX=pr=>pr.w/4+.05;/* posisi x lokal garasi (lihat case'polres' di 03-bangunan.js) */
/* antrean garasi: satu mobil lewat pintu garasi sekali jalan (keluar/masuk); pintu tetap terbuka selama antrean, tutup setelah mobil terakhir */
const GQ=[];let gqB=0;
function garQ(fn){GQ.push(fn);garPump()}
function garPump(){if(gqB||!GQ.length)return;gqB=1;GQ.shift()(()=>{gqB=0;garPump()})}
function vehNear(x,z,r,self){for(const b of VEH||[])if(!b.dead&&b.o.visible&&b.st==='out'&&b.o!==self&&Math.hypot(b.o.position.x-x,b.o.position.z-z)<r)return true;
  for(const q of[...MOVV,...PARKV])if(q!==self&&q.parent&&Math.hypot(q.position.x-x,q.position.z-z)<r)return true;return false}
function tungguKosong(x,z,r,self,cb,t=0){if(!vehNear(x,z,r,self)||t>25){cb();return}wait(.3,()=>tungguKosong(x,z,r,self,cb,t+.3))}
/* mobil polisi keluar dari garasi Polres (lewat antrean): pintu terbuka → tunggu depan pintu kosong → keluar pelan → tunggu celah di jalan → jalan ke tujuan.
   antrean dilepas setelah mobil > 7 dari pintu. opt.dar: mode darurat (sirene, abaikan lampu merah & satu arah, cepat, menyalip tanpa tembus — ovStep di 08);
   opt.tengah: berhenti tepat di titik tujuan */
function polresKeluar(v,to,sp,cb,opt={}){const pr=named['Polres Tanjung Sari'],U=v.userData;U.lewatDemo=1;
  const jalan=from=>{if(opt.dar)U.noTraffic=1;let r=route(from[0],from[1],to[0],to[1]);if(r.length<2)r=[from,to];const m=mover(v,r,sp,.6,()=>{if(opt.dar)U.noTraffic=0;cb&&cb()});if(opt.dar)m.dar=1;if(opt.tengah)m.c1=0;return m};
  if(!pr||!pr.garDoor){const P0=pr?frontOf(pr,0,1.2):to;v.position.set(P0[0],.04,P0[1]);world.add(v);return jalan(P0)}
  const x=PGX(pr),A=frontOf(pr,x,-1.75),Bp=frontOf(pr,x,.25),C=frontOf(pr,x,1.6),Rd=frontOf(pr,x,2.9);
  garQ(rel=>garasi(pr,1,()=>tungguKosong(C[0],C[1],2.8,v,()=>{v.position.set(A[0],.04,A[1]);v.rotation.y=pr.ry||0;world.add(v);
    mover(v,[A,Bp,C],3,0,()=>{MOVV.add(v);tungguKosong(Rd[0],Rd[1],3.4,v,()=>{MOVV.delete(v);jalan(C);
      const lepas=(t=0)=>{if(t>14||!v.parent||Math.hypot(v.position.x-C[0],v.position.z-C[1])>7){rel();garasi(pr,0);return}wait(.3,()=>lepas(t+.3))};lepas()})})})))}
/* mobil polisi pulang: ke depan garasi, antre, pintu terbuka, masuk pelan, hilang ke dalam, pintu menutup (kalau tidak ada antrean lagi) */
function polresMasuk(v,sp,cb){const pr=named['Polres Tanjung Sari'];v.userData.lewatDemo=1;const done=()=>{world.remove(v);MOVV.delete(v);cb&&cb()};
  if(!pr){done();return}if(!pr.garDoor){const P0=frontOf(pr,0,1.2);let pts=route(v.position.x,v.position.z,P0[0],P0[1]);if(pts.length<2){done();return}mover(v,pts,sp,0,done);return}
  const x=PGX(pr),A=frontOf(pr,x,-1.75),Bp=frontOf(pr,x,.25),C=frontOf(pr,x,1.6);let pts=route(v.position.x,v.position.z,C[0],C[1]);if(pts.length<2)pts=[[v.position.x,v.position.z],C];
  const m=mover(v,pts,sp,.6,()=>{MOVV.add(v);garQ(rel=>garasi(pr,1,()=>{MOVV.delete(v);mover(v,[C,Bp,A],2.2,0,()=>{done();rel();wait(.6,()=>garasi(pr,0))})}))});m.noGh=1}
/* mobil patroli (agen lalu lintas) dipinjam untuk tugas: dibekukan sebagai agen (outT besar, hold=2) lalu dikendalikan sebagai mover;
   kembaliPatroli memasangnya lagi ke ruas terdekat searah hadapnya, lanjut patroli biasa */
function pinjamPatroli(a){const U=a.o.userData;a.outT=1e9;a.hold=2;a.st='dinas';/* bukan 'out': tidak ikut dipindah unjam / dihitung agen biasa */U.dinas=a;U.lewatDemo=1;U.cv=a.v||0}
function kembaliPatroli(a){const v=a.o,U=v.userData;PARKV.delete(v);for(let j=movers.length-1;j>=0;j--)if(movers[j].o===v)movers.splice(j,1);MOVV.delete(v);
  const st=nearestOnEdge(v.position.x,v.position.z),e=st.e;let s=0;for(let k=1;k<=st.i;k++)s+=Math.hypot(e.pts[k][0]-e.pts[k-1][0],e.pts[k][1]-e.pts[k-1][1]);
  const i2=Math.min(e.pts.length-1,st.i+1),i1=Math.max(0,i2-1),tx=e.pts[i2][0]-e.pts[i1][0],tz=e.pts[i2][1]-e.pts[i1][1],h=v.rotation.y,dir=Math.sin(h)*tx+Math.cos(h)*tz>=0?1:-1;
  a.e=e;a.dir=dir;a.s=Math.max(.3,Math.min(e.len-.3,dir>0?s:e.len-s));a.next=null;a.prev=null;a.q=null;a.outT=0;a.hold=0;a.st='out';delete U.dinas;U.lewatDemo=0;U.noTraffic=0;placeNow(a);v.visible=true}
/* kendaraan (mover) yang rutenya menembus zona tertutup dialihkan ke jalan lain (kecuali mobil polisi / tujuan di dalam zona) */
{const mv0=mover;mover=function(o,pts,sp,lat,cb){try{const U=o&&o.userData;if(JTX.size&&JTX.inZ&&U&&U.wheels&&!U.lewatDemo&&pts&&pts.length>1){const a=pts[0],z=pts[pts.length-1];
    if(pts.some(p=>JTX.inZ(p[0],p[1]))&&!JTX.inZ(a[0],a[1])&&!JTX.inZ(z[0],z[1])){JTX.kend=1;let p2;try{p2=route(a[0],a[1],z[0],z[1])}finally{JTX.kend=0}if(p2&&p2.length>1&&!p2.some(p=>JTX.inZ(p[0],p[1])))pts=p2}}}catch(e){}
  return mv0.call(this,o,pts,sp,lat,cb)}}
/* polisi jaga simpang: berdiri menghadap jalan masuk, kadang memberi isyarat stop, sesekali jalan kecil lalu kembali ke posnya */
function copJaga(c,st,ox,oz,D){if(DEMO!==D||D.bubar||!c.parent)return;face(c,st[0]+ox*5,st[1]+oz*5);const L=limbs(c);if(L)L.aR.rotation.x=R()<.45?-1.6:0;
  wait(5+R()*9,()=>{if(DEMO!==D||D.bubar||!c.parent)return;if(L)L.aR.rotation.x=0;const a=R()*6.28,r=.5+R()*.9,q=[st[0]+Math.cos(a)*r,st[1]+Math.sin(a)*r];
    mover(c,[[c.position.x,c.position.z],q],.9,0,()=>{if(DEMO!==D||D.bubar||!c.parent)return;if(R()<.5)face(c,st[0]+ox*5,st[1]+oz*5);
      wait(1.5+R()*3,()=>{if(DEMO!==D||D.bubar||!c.parent)return;mover(c,[[c.position.x,c.position.z],st],.9,0,()=>copJaga(c,st,ox,oz,D))})})})}
/* aksi massa: simpang-simpang menuju alun-alun dijaga polisi + mobil polisi parkir di tengah simpang, alun-alun steril dari NPC
   selain peserta demo (kendaraan cari jalur lain lewat ROADX), massa melempar batu & tomat, berlangsung 2 jam waktu game. */
function aksiMassa(pay,klien,nx,onEnd){if(DEMO)return false;const kb=named['Kantor Bupati'];if(!kb)return false;
  const ps=named['Pasar Sembako Sukamaju']||kb,pol=named['Polres Tanjung Sari']||kb,RN=ringNodes(),ring=new Set(RN),
    GN=[...new Set(RN.flatMap(n=>(G[n]||[]).map(q=>q.dir>0?q.e.b:q.e.a)))].filter(k=>!ring.has(k)&&ND[k]),
    D=DEMO={ppl:[],cops:[],cars:[],ban:null,zona:new Set([...RN,...GN]),hid:new Set(),end:null,bubar:false};
  S.wallet+=pay;S.apprMod-=3;S.heat=clamp(S.heat+10,0,100);
  log('Atas pesanan '+klien+', massamu bergerak dari pasar ke Kantor Bupati. Dibayar '+jt(pay)+'.','hot');
  toast('📢','Aksi massa di Kantor Bupati','Simpang-simpang menuju alun-alun ditutup polisi. Demo berlangsung 2 jam.','Lihat',()=>{cam.follow=null;cam.t.set(RC[0],0,RC[1])});
  D.zona.forEach(n=>ROADX.add(n));ROADX.ring=ring;
  /* zona tertutup: kotak di antara simpang-simpang yang dijaga + lingkar 3,2 di tiap simpang */
  const gp=GN.map(k=>ND[k]),zx0=Math.min(...gp.map(p=>p[0])),zx1=Math.max(...gp.map(p=>p[0])),zz0=Math.min(...gp.map(p=>p[1])),zz1=Math.max(...gp.map(p=>p[1]));
  D.inZ=(x,z)=>(x>zx0+1.6&&x<zx1-1.6&&z>zz0+1.6&&z<zz1-1.6)||gp.some(p=>Math.hypot(x-p[0],z-p[1])<3.2);
  /* tutup semua ruas yang menyentuh bundaran & simpang jaga: lalu lintas, truk pasar, bajaj dll. otomatis memakai jalan lain */
  for(const e of EDGES)if(D.zona.has(e.a)||D.zona.has(e.b))JTX.add(e);JTX.inZ=D.inZ;if(typeof owRefresh==='function')owRefresh();
  /* satpam zona: warga & kendaraan NPC yang ada/muncul di dalam zona disembunyikan sampai demo selesai */
  const satpam=()=>{if(DEMO!==D||D.bubar)return;for(const a of agents){if(a.dead||a.follow||a.hold||!a.o.visible||a.outT>0)continue;const p=a.o.position;if(D.inZ(p.x,p.z)){if(a.kind!=='p'&&(a.bj||cam.follow===a.o||Math.hypot(p.x-cam.t.x,p.z-cam.t.z)<cam.dist*1.4))continue;/* kendaraan di depan kamera: dibiarkan keluar zona */a.outT=1e6;a.o.visible=false;D.hid.add(a)}}wait(1,satpam)};satpam();
  /* polisi: mobil keluar bergantian dari garasi Polres, parkir di pinggir sisi luar tiap simpang jaga; dua polisi turun, berdiri di tengah simpang
     menghadap jalan masuk dan sesekali jalan kecil (copJaga) */
  /* tiap simpang: pakai mobil patroli bebas terdekat (agen lalu lintas 'polisi'); kalau tidak ada, mobil keluar dari garasi Polres (antre) */
  const P0=frontOf(pol,0,1.2);
  const pat=agents.filter(a=>a.kind!=='p'&&!a.dead&&a.st==='out'&&a.init&&a.o.visible&&a.o.parent&&!(a.outT>0)&&!a.follow&&!a.hold&&cam.follow!==a.o&&a.o.userData.vtype==='polisi'&&!a.o.userData.dinas&&!movers.some(m=>m.o===a.o)&&!D.inZ(a.o.position.x,a.o.position.z));
  const sisa=[];GN.forEach((n,i)=>{const c0=ND[n];let ox=c0[0]-RC[0],oz=c0[1]-RC[1];const l=Math.hypot(ox,oz)||1;ox/=l;oz/=l;const px=-oz,pz=ox,park=[c0[0],c0[1]];/* mobil berhenti tepat di tengah simpang: jadi bagian blokade */
    const tiba=v=>{if(DEMO!==D)return;PARKV.add(v);bubble(v,'Polisi!',1.4,'',1.7);
        const U=v.userData;if(U.siren){const kedip=()=>{if(!v.parent||!U.siren||!PARKV.has(v))return;const b=Math.floor(T*4)%2;U.siren[0].visible=!!b;U.siren[1].visible=!b;wait(.25,kedip)};kedip()}
        if(D.bubar)return;
        for(const s of[-1,1]){const c=person({shirt:'#7a6a45',pants:'#2f2a26'});c.userData.cop=1;c.userData.car=v;D.cops.push(c);const st=[c0[0]+ox*1.6+px*s*.9,c0[1]+oz*1.6+pz*s*.9],q0=[v.position.x+px*s*.7,v.position.z+pz*s*.7];/* berdiri di depan mobil, menghadap jalan masuk */
          c.position.set(q0[0],.04,q0[1]);world.add(c);wait(.4+(s>0?.5:0),()=>{if(DEMO!==D||D.bubar||!c.parent)return;mover(c,[q0,st],1.6,0,()=>{if(DEMO!==D||D.bubar)return;bubble(c,'Jalan ditutup!',3,'',1.4);copJaga(c,st,ox,oz,D)})})}};
    let bi=-1,bd=70;pat.forEach((a,k)=>{const d=Math.hypot(a.o.position.x-c0[0],a.o.position.z-c0[1]);if(d<bd){bd=d;bi=k}});
    if(bi>=0){const a=pat.splice(bi,1)[0],v=a.o,U=v.userData;pinjamPatroli(a);U.noTraffic=1;D.cars.push(v);bubble(v,'Meluncur!',1.4,'',1.7);
      const p0=[v.position.x,v.position.z];let r=route(p0[0],p0[1],park[0],park[1]);if(r.length<2)r=[p0,park];else if(Math.hypot(r[0][0]-p0[0],r[0][1]-p0[1])>.3)r=[p0,...r];
      const m=mover(v,r,12,.6,()=>{U.noTraffic=0;tiba(v)});m.dar=1;m.c1=0}
    else sisa.push({park,tiba,L:(()=>{const r=route(P0[0],P0[1],park[0],park[1]);return r.length>1?cumOf(r)[r.length-1]:Math.hypot(park[0]-P0[0],park[1]-P0[1])})()})});
  /* sisa simpang diisi dari garasi: yang keluar duluan ke simpang terjauh (rute), terakhir ke yang terdekat — tidak saling menyusul */
  sisa.sort((p,q)=>q.L-p.L).forEach(t=>{const v=vehicle('polisi');v.userData.lewatDemo=1;D.cars.push(v);polresKeluar(v,t.park,12,()=>t.tiba(v),{dar:1,tengah:1})});
  /* massa dari pasar: lebih ramai, berbaris di depan Kantor Bupati */
  const f=kb.ry||0,N=Math.min(34,(nx||0)+12+Math.round(S.anak*1.2)),S0=frontOf(ps,0,1.5);let tmax=0;
  for(let i=0;i<N;i++){const p=person(),lx=((i%8)-3.5)*.8+(R()-.5)*.2,dz=(kb.dinding?1.6:1)+Math.floor(i/8)*.85+(R()-.5)*.25,tgt=frontOf(kb,lx,dz),dl=i*.25,sp=2.6+R()*.5;D.ppl.push(p);p.userData.home=tgt;
    const t=walkP(p,[S0[0]+(R()-.5)*2,S0[1]+(R()-.5)*2],tgt,sp,()=>{if(DEMO!==D)return;face(p,kb.x,kb.z);armsUp(p)});tmax=Math.max(tmax,dl+t);if(dl)p.visible=false,wait(dl,()=>p.visible=true)}
  if(me.o&&!me.busy&&S.role==='preman'){const q=frontOf(kb,0,3.4+Math.ceil(N/8)*.4);walkTo(q[0],q[1],()=>{face(me.o,kb.x,kb.z);armsUp(me.o)})}
  wait(Math.min(tmax+1,45),()=>{if(DEMO!==D)return;
    /* spanduk & yel-yel */
    const g=D.ban=new THREE.Group(),T2=['TURUNKAN BUPATI!','USUT KORUPSI!','RAKYAT LAPAR!'],bz=4.1+Math.ceil(N/8)*.5;for(let i=0;i<3;i++){const P=frontOf(kb,-2+i*2,bz);for(const s2 of[-.75,.75])add(CYL(.03,.03,1.6,5),'#6d5a48',g,P[0]+Math.cos(f)*s2,.8,P[1]-Math.sin(f)*s2,{edge:false});
      const m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.45),new THREE.MeshBasicMaterial({map:signTex(T2[i],'#f6f4ef','#c2412f'),side:THREE.DoubleSide}));m.position.set(P[0],1.35,P[1]);m.rotation.y=f;g.add(m)}world.add(g);
    /* yel-yel massa: lihat demoChant() di 24-demo-suara.js (berhenti saat D.bubar) */
    if(typeof demoChant==='function')demoChant(D);
    tween(3600,()=>{if(DEMO!==D||D.bubar)return;D.ppl.forEach((p,i)=>{if(i>2){const L=limbs(p);if(L)L.body.position.y=Math.abs(Math.sin(T*6+i))*.12}})});
    /* tiga tukang coret: tembok kantor, rumput alun-alun, jalan */
    const kf=frontOf(kb,0,0),dx=kf[0]-RC[0],dz=kf[1]-RC[1],dl=Math.hypot(dx,dz)||1,ux=dx/dl,uz=dz/dl,ang=Math.atan2(ux,uz);
    const jobs=[
      {st:frontOf(kb,kb.dinding?-2.2:-1.6,.7),aim:frontOf(kb,kb.dinding?-2.2:-1.6,kb.dinding?kb.dinding(-2.2,1):0),y:.95,col:0xe8312f,mk:()=>sprayDecal(kb.g,'TURUNKAN!','#e8312f',kb.dinding?1.6:2,kb.dinding?.62:.75,kb.dinding?[-2.2,.98,kb.d/2+kb.dinding(-2.2,1)+.03]:[-1.6,.95,kb.d/2+.05],[0,0,0])},
      {st:[RC[0]+ux*2.6,RC[1]+uz*2.6],aim:[RC[0]+ux*1.2,RC[1]+uz*1.2],y:.1,col:0xffd34f,mk:()=>{/* alun-alun kini rumput polos: coretan di rumput */sprayDecal(world,'ADILI!','#ffd34f',1.9,.75,[RC[0]+ux*1.5,.08,RC[1]+uz*1.5],[-Math.PI/2,0,ang+Math.PI]);sprayDecal(world,'RAKYAT','#ff4f9a',1.3,.6,[RC[0]+ux*.5,.08,RC[1]+uz*.5],[-Math.PI/2,0,ang+Math.PI])}},
      {st:[RC[0]+ux*(RR+1),RC[1]+uz*(RR+1)],aim:[RC[0]+ux*RR,RC[1]+uz*RR],y:.1,col:0xf6f4ef,mk:()=>sprayDecal(world,'USUT KORUPSI','#f6f4ef',3.2,1,[RC[0]+ux*RR,.075,RC[1]+uz*RR],[-Math.PI/2,0,ang+Math.PI])}];
    jobs.forEach((J,i)=>{const p=D.ppl[i];if(!p)return;const fr=[p.position.x,p.position.z];wait(i*.8,()=>{walkP(p,fr,J.st,2.4,()=>{if(DEMO!==D)return;face(p,J.aim[0],J.aim[1]);const L=limbs(p);if(L){L.aR.rotation.x=-1.5;L.aL.rotation.x=0}bubble(p,'Sssst…',2,'',1.4);sprayFx(J.aim[0],J.y,J.aim[1],J.col,4.5);J.mk()})})});
    /* lempar batu & tomat terus-menerus selama demo */
    const hujan=()=>{if(DEMO!==D||D.bubar)return;const C=D.ppl.slice(3).filter(p=>p.visible&&p.parent&&p.userData.home&&Math.hypot(p.position.x-p.userData.home[0],p.position.z-p.userData.home[1])<.8);
      if(C.length)lempar(D,pick(C),kb);wait(.45+R()*.8,hujan)};wait(2,hujan);
    /* durasi 2 jam waktu game sejak massa berkumpul */
    D.end=clkAfter(2);const cek=()=>{if(DEMO!==D)return;if(clk>=D.end)bubar();else wait(1,cek)};
    const bubar=()=>{D.bubar=true;if(D.ban)world.remove(D.ban);log('Dua jam berlalu. Massa bubar. Tembok Kantor Bupati penuh coretan dan cipratan tomat.','hot');
      const H0=frontOf(ps,0,1.5);D.ppl.forEach((p,i)=>wait(i*.15,()=>{if(limbs(p))rest(p);walkP(p,[p.position.x,p.position.z],[H0[0]+(R()-.5)*2,H0[1]+(R()-.5)*2],2.8,()=>world.remove(p))}));
      /* polisi kembali ke mobil, mobil pulang ke Polres, simpang dibuka, NPC yang disembunyikan muncul lagi bertahap */
      wait(5,()=>{D.cops.forEach(c=>{const v=c.userData.car;if(limbs(c))rest(c);if(!c.parent)return;for(let j=movers.length-1;j>=0;j--)if(movers[j].o===c)movers.splice(j,1);mover(c,[[c.position.x,c.position.z],[v.position.x,v.position.z]],2.2,0,()=>world.remove(c))});
        wait(3,()=>{/* pulang: patroli langsung kembali ke lalu lintas; mobil garasi berangkat dari simpang TERDEKAT ke Polres dulu, yang lebih jauh menyusul 5 dtk kemudian */
          const P1=frontOf(pol,PGX(pol),1.6),jr=v=>{const r=route(v.position.x,v.position.z,P1[0],P1[1]);return r.length>1?cumOf(r)[r.length-1]:Math.hypot(v.position.x-P1[0],v.position.z-P1[1])};
          const urut=D.cars.filter(v=>v.userData.dinas).concat(D.cars.filter(v=>!v.userData.dinas).map(v=>[v,jr(v)]).sort((p,q)=>p[1]-q[1]).map(p=>p[0]));let gi=0;
          urut.forEach(v=>wait(v.userData.dinas?0:(gi++)*5,()=>{PARKV.delete(v);if(!v.parent)return;const U=v.userData;if(U.dinas){if(U.siren)U.siren.forEach(s=>s.visible=false);kembaliPatroli(U.dinas);return}if(U.siren){U.siren.forEach(s=>s.visible=false);U._siren=U.siren;U.siren=null}U.noTraffic=0;polresMasuk(v,6)}));
          ROADX.clear();ROADX.ring=null;JTX.clear();JTX.inZ=null;if(typeof owRefresh==='function')owRefresh();D.hid.forEach(a=>{if(a.outT>1e5)a.outT=1+R()*10});DEMO=null;log('Polisi membuka lagi simpang-simpang menuju alun-alun.');render();onEnd&&onEnd()})});
      S.queue.push({d:S.day+2,f(){GRAFD.forEach(([pa,m])=>pa.remove(m));GRAFD.length=0;SPLAT.length=0;log('Petugas Pemkot membersihkan tembok Kantor Bupati, tugu, dan jalan bundaran.')}})};cek()});
  render();return true}

/* nego properti untuk Mafia */
/* harga pasar (p) dan pemasukan per hari game (inc), dalam juta rupiah. Dibayar sekali tiap 24 jam waktu game (lihat payDay). */
const PROPS=[
  {m:b=>b.kind==='hotel',p:3000,inc:30,l:'hotel',nm:'Koh Liem'},
  {m:b=>b.kind==='elit',p:1500,inc:10.5,l:'rumah elit',nm:'Hj. Nur Aini'},
  {m:b=>b.kind==='spbu',p:1000,inc:10,l:'SPBU',nm:'Robert Simanjuntak'},
  {m:b=>b.kind==='mini',p:1000,inc:11,l:'minimarket',nm:'Bu Wenny'},
  {m:b=>b.kind==='kost',p:1000,inc:9,l:'kost-kostan'},
  {m:b=>b.kind==='club'||b.kind==='karaoke',p:700,inc:12.5,l:'tempat hiburan',nm:'Bos Wiranata'},
  {m:b=>b.kind==='futsal',p:500,inc:6.5,l:'lapangan futsal',nm:'Haji Darmawan'},
  {m:b=>b.kind==='men'||b.kind==='kum',p:350,inc:2.5,l:'rumah',nm:'Pemilik rumah'},
  {m:b=>b.kind==='padel',p:300,inc:4,l:'lapangan padel',nm:'Koh Liong'},
  {m:b=>b.kind==='warnet',p:300,inc:3,l:'markas buzzer',nm:'Bang Rian'},
  {m:b=>b.kind==='pijat',p:250,inc:3.5,l:'tempat pijat'},
  {m:b=>b.kind==='gudang',p:200,inc:1.7,l:'gudang',nm:'Pak Gunawan'},
  {m:b=>['cafe','cafeS','cafeP','kafetaria'].includes(b.kind),p:150,inc:2,l:'kafe',nm:'Pemilik kafe'},
  {m:b=>['pasar','ikan','loak'].includes(b.kind),p:50,inc:1,l:'pasar',nm:'Kepala Dinas Pasar'},
  {m:b=>b.kind==='kuliner',p:35,inc:.6,l:'sentra kuliner',nm:'Ketua Paguyuban PKL'},
  {m:b=>b.kind==='sewaBoat',p:50,inc:.8,l:'usaha speed boat',nm:'Bang Jefri'},
  {m:b=>b.name==='Kandang Domba Pak Slamet',p:25,inc:.3,l:'kandang'},
  {m:b=>b.name==='Sawah Pak Darto'||b.name==='Sawah Bu Ijah',p:25,inc:.275,l:'sawah'}];
const propOf=b=>PROPS.find(P=>P.m(b))||null;
function negoInit(b){const P=propOf(b)||{p:40,inc:1};if(b.nego&&b.nego.p===P.p)return b.nego;const k=R(),who=(b.name.match(/(?:Pak|Bu|Mbok|Koh|Haji|Hj\.) [A-Z]\w+/)||[])[0];
  return b.nego={nm:who||P.nm||'Haji Darmawan',keras:k,p:P.p,inc:P.inc,ask:Math.round(P.p*(1.15+R()*.25)*10)/10,min:P.p*(.85+R()*.2),tries:0,ogah:k>.85}}
function payOut(v){const a=Math.min(S.wallet,v);S.wallet-=a;S.bank-=v-a}
function buyProp(b,v,partner){const N=b.nego;if(S.wallet+S.bank<v){log('Uangmu kurang '+jt(v-S.wallet-S.bank)+' untuk mengambil '+b.name+'.','hot');return}
  payOut(v);b.owner='Kamu';b.bought=1;b.inc=N.inc;b.split=partner?.7:1;b.partner=partner||null;setMarker(b,true);N.ogah=false;
  log(partner?N.nm+' akhirnya menyerah dan melepas '+b.name+' seharga '+jt(v)+'. Hasil usahanya dibagi 70% untukmu, 30% untuk '+partner+'.':N.nm+' setuju. '+b.name+' kini milikmu seharga '+jt(v)+'.',partner?'hot':'ok');
  bubble(b.g,partner?'Diambil alih':'Deal!',2,partner?'bad':'ok',b.top+.6);render();if(selB===b)renderPanel()}
function negoModal(b){const N=negoInit(b),cash=S.wallet+S.bank,kk=Math.round(N.keras*3),stars='★'.repeat(1+kk)+'☆'.repeat(3-kk),feeP=Math.max(6,Math.round(N.p*.04)),feeD=Math.max(5,Math.round(N.p*.03));
  const offers=N.ogah?[]:[[.8,'Tawar rendah'],[.95,'Tawar wajar'],[N.ask/N.p,'Bayar sesuai permintaan']];
  showModal(`<h2>Nego · ${b.name}</h2><p>Pemilik: <b>${N.nm}</b> · Keras kepala ${stars}<br>Harga pasar ${jt(N.p)} · Dia minta <b>${jt(N.ask)}</b><br>Pendapatan usaha ${jt(N.inc)}/hari · Uangmu ${jt(cash)}</p>
   ${N.ogah?`<p><b>${N.nm} ogah melepas propertinya.</b> Mau main lewat orang dalam? Kalau berhasil, kamu dapat properti murah, tapi hasil usahanya dibagi 70% untukmu dan 30% untuk rekananmu.</p>`:''}
   <div class="opts">${offers.map(([k,l])=>{const v=Math.round(N.p*k*10)/10;return`<button class="opt" type="button" data-o="${v}" ${cash>=v?'':'disabled'}><b>${l}: ${jt(v)}</b><small>${cash>=v?'Ajukan ke '+N.nm:'Uang kurang'}</small></button>`}).join('')}
   ${N.ogah?`<button class="opt" type="button" data-p="pol"><b>Kerja sama Polres</b><small>Setor ${jt(feeP)} · razia sampai pemilik menyerah · Heat +10</small></button><button class="opt" type="button" data-p="din"><b>Kerja sama Kepala Dinas</b><small>Setor ${jt(feeD)} · izin usahanya disegel · Heat +6</small></button>`:''}
   <button type="button" id="cx">Batal</button></div>`,
  ()=>{$('#cx').onclick=hideModal;
    mbox.querySelectorAll('[data-o]').forEach(x=>x.onclick=()=>{const v=+x.dataset.o;hideModal();N.tries++;
      if(v>=N.min&&!(N.keras>.7&&v<N.ask)){buyProp(b,v,null);return}
      if(N.keras>.55&&N.tries>=2){N.ogah=true;bubble(b.g,'Nggak dijual!',2,'bad',b.top+.6);log(N.nm+' menolak mentah-mentah: "'+b.name+' bukan barang dagangan!"','hot')}
      else{N.ask=Math.max(Math.round(N.min*10)/10,Math.round((N.ask+v)/2*10)/10);bubble(b.g,'Kurang, Bos…',2,'',b.top+.6);log(N.nm+' menolak tawaran '+jt(v)+'. Dia turunkan harga jadi '+jt(N.ask)+'.')}
      render()});
    mbox.querySelectorAll('[data-p]').forEach(x=>x.onclick=()=>{const pl=x.dataset.p==='pol',fee=pl?feeP:feeD,who=pl?'Polres Tanjung Sari':'Dinas Perizinan';hideModal();
      if(S.wallet+S.bank<fee){log('Uang setoran kurang.');return}payOut(fee);S.heat=clamp(S.heat+(pl?10:6),0,100);
      if(pl){const st=named['Polres Tanjung Sari'];if(st)callVehicle('polisi',b.x,b.z,st,()=>bubble(b.g,'RAZIA!',2.5,'bad',b.top+.6))}else bubble(b.g,'DISEGEL',3,'bad',b.top+.6);
      log(pl?'Polisi "kebetulan" razia di '+b.name+'. '+N.nm+' mulai ketakutan.':'Dinas Perizinan menyegel '+b.name+': izinnya "bermasalah".','hot');
      S.queue.push({d:S.day+1,f(){if(b.owner==='Kamu')return;if(R()<(pl?.8:.85))buyProp(b,Math.round(N.p*.55*10)/10,who);else{S.dendam+=12;log(N.nm+' membawa kasusnya ke koran. '+who+' cuci tangan, rencanamu bocor.','hot')}}});render()})})}
/* tombol beli (nego) di setiap properti yang ada di tabel PROPS, untuk semua peran */
{const a0=actsFor0;actsFor0=function(b){const L=a0(b),P=propOf(b);
  if(P&&b.owner!=='Kamu')L.unshift({r:'all',l:'Beli '+P.l+' (nego)',buy:1,note:'Harga pasar '+jt(P.p)+' · +'+jt(P.inc)+'/hari',cd:-1,
    can:()=>S.wallet+S.bank>=P.p*.55?true:'Uang kurang (dompet + bank)',fn(b){negoModal(b)}});return L}}
BA.gadai.unshift({r:'PM',l:'Jual emas curian',note:'Ditaksir sesuai harga emas hari ini',can:()=>(S.loot&&S.loot.length)?true:'Belum punya emas',cd:-1,fn(b){goldModal(b)}});

/* format Rupiah penuh di semua teks */
function rpFix(t){return t.replace(/([+−-]?)\s?(?:Rp\s?)?(\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?)\s?jt\b/g,(m,sg,n)=>{const v=Math.round(parseFloat(n.replace(/\./g,'').replace(',','.'))*1e6);return(sg||'')+'Rp '+v.toLocaleString('id-ID')})
  .replace(/Kas( kota)? ([+−-])\s?(\d+(?:,\d+)?)(?![\d.,]*\s?(?:miliar|Rp))/g,(m,k,sg,n)=>'Kas'+(k||'')+' '+sg+'Rp '+n+' miliar').replace(/Rp\s?(\d+(?:,\d+)?)\s?miliar/g,(m,n)=>'Rp '+Math.round(parseFloat(n.replace(',','.'))*1e9).toLocaleString('id-ID'))}
function rpWalk(n){if(n.nodeType===3){const v=rpFix(n.data);if(v!==n.data)n.data=v;return}if(n.nodeType!==1||n.tagName==='SCRIPT'||n.tagName==='STYLE')return;for(const c of n.childNodes)rpWalk(c)}
rpWalk(document.body);new MutationObserver(L=>{for(const m of L){if(m.type==='characterData')rpWalk(m.target);else m.addedNodes.forEach(rpWalk)}}).observe(document.body,{childList:true,subtree:true,characterData:true});

/* ---------- r36: preman kerja untuk Mafia (Keluarga Wiranata) ---------- */
let JOB=null,CARGOCB=null,JOBRIDE=null,DETN='Detektif Haris';
function _r36_bossB(){return B.find(b=>b.kind==='elit'&&/Wiranata/.test(b.owner||''))||B.find(b=>b.kind==='elit')}
function hatBlack(p){const L=limbs(p);if(!L)return;add(CYL(.1,.1,.01,14),MP('#151515'),L.body,0,.982,.004,{edge:false,cs:false,ink:true});add(CYL(.056,.06,.065,14),MP('#151515'),L.body,0,1.015,.004,{edge:false,cs:false,ink:true});add(CYL(.061,.061,.012,14),MP('#5a1f1f'),L.body,0,.993,.004,{edge:false,cs:false})}
function goon(){const p=person({shirt:'#151515',pants:'#151515',type:.65});hatBlack(p);return p}
function detektif(){const p=person({shirt:'#b89a6a',pants:'#3a3532',type:.65});const L=limbs(p);if(L){add(CYL(.1,.1,.01,14),MP('#6d5a48'),L.body,0,.982,.004,{edge:false,cs:false,ink:true});add(CYL(.055,.06,.06,14),MP('#6d5a48'),L.body,0,1.012,.004,{edge:false,cs:false,ink:true})}return p}
function meFree(){if(!me.o)return;if(me.o.parent!==world){const wp=new THREE.Vector3();me.o.getWorldPosition(wp);world.add(me.o);me.o.position.set(wp.x,.04,wp.z)}me.o.scale.setScalar(1.2);me.o.rotation.set(0,me.o.rotation.y,0);rest(me.o);me.o.visible=true}
function meGo(x,z,cb){const go=()=>{if(!me.o){cb&&cb();return}if(me.busy){wait(.5,go);return}walkTo(x,z,cb)};go()}
function bossTalk(lines,cb){const b=bossB();if(!b){cb&&cb();return}const P=frontOf(b,0,.4),p=person({shirt:'#f6f4ef',pants:'#1d1b1a',type:.65});p.position.set(P[0],.04,P[1]);p.rotation.y=b.ry||0;world.add(p);
  let i=0;const nx=()=>{if(i>=lines.length){wait(1.2,()=>world.remove(p));cb&&cb();return}bubble(p,lines[i++],2.4,'',1.6);wait(2.4,nx)};nx()}
function meetBoss(lines,cb){const b=bossB();if(!b){cb&&cb();return}const P=frontOf(b,0,2);meGo(P[0],P[1],()=>{if(me.o)face(me.o,b.x,b.z);bossTalk(lines,cb)})}
function _r36_report(pay,txt,cb){toast('📞','Lapor ke Bos',txt,'Lihat',()=>{cam.follow=me.o||null});const b=bossB();
  meetBoss([pay>0?'Kerja bagus.':'Kamu bikin malu keluarga ini.',pay>0?'Ini bagianmu: '+jt(pay):'Pulang. Jangan muncul dulu.'],()=>{if(pay>0){S.wallet+=pay;log('Bos Wiranata membayar bagianmu: '+jt(pay)+'.','ok')}else log('Bos Wiranata kecewa. Tidak ada bayaran kali ini.','hot');S.mafiaRel+=pay>0?6:-8;JOB=null;render();cb&&cb()})}
function curiga(n,why){S.curiga=clamp((S.curiga||0)+n,0,120);if(why)log(why,'hot');render()}

/* 1. jemput barang narkotika di pesawat amfibi / kapal yacht */
function jobCargo(){const via=!amBusy?'amfibi':!yBusy?'yacht':null;if(!via){log('Bos: "Kapal dan pesawatnya belum datang. Tunggu kabar."');JOB=null;return}
  meetBoss(['Ada paket datang lewat laut.','Jemput pakai speedboat, bawa ke Gudang Tua.'],()=>{
    JOBRIDE=o=>{JOBRIDE=null;if(!me.o)return;me.busy=1;meFree();o.add(me.o);seatJet(me.o,true);/* duduk di jok jetski (sama seperti pengemudi NPC), bukan melayang */cam.follow=o;bubble(o,'Kamu di speedboat',2,'',1.5)};
    CARGOCB=()=>{CARGOCB=null;if(me.o){const wp=new THREE.Vector3();me.o.getWorldPosition(wp);world.add(me.o);me.o.scale.setScalar(1.2);rest(me.o);{const L=me.o.userData.limbs;if(L){L.lL.rotation.z=L.lR.rotation.z=L.aL.rotation.z=L.aR.rotation.z=0;L.body.rotation.x=0}}const G=[Math.min(wp.x,landMax(wp.z)-.6),wp.z];me.o.position.set(G[0],.04,G[1]);me.o.rotation.set(0,0,0);me.busy=0;cam.follow=me.o}
      curiga(S.heat>40?14:8);log('Paket narkotika aman sampai darat. Saatnya lapor ke Bos.','hot');report(8,'Paket sudah aman. Bos menunggu di rumahnya.')};
    log('Kamu berangkat menjemput paket di '+(via==='amfibi'?'pesawat amfibi':'kapal yacht')+' di tengah laut.','hot');via==='amfibi'?amphib(2):yacht(2)})}

/* 2. demo pesanan Mafia: modal rekrut 10 orang */
function _r36_jobDemo(){if(DEMO){log('Masih ada aksi yang berjalan.');JOB=null;return}
  meetBoss(['Bupati mulai rewel soal izin kita.','Ini Rp 3 juta, kumpulkan 10 orang. Bikin ramai.'],()=>{log('Bos memberi modal '+jt(3)+'. Kamu rekrut 10 pemuda untuk demo.','hot');
    aksiMassa(2,'Keluarga Wiranata',10,()=>{curiga(5);report(6,'Demo selesai. Ambil bayaran plus bonus di rumah Bos.')})})}

/* 3. pimpin perampokan Pegadaian */
function jobRampok(){const g=B.find(b=>b.kind==='gadai'),pol=named['Polres Tanjung Sari'];if(!g){JOB=null;return}
  meetBoss(['Brankas Pegadaian penuh malam ini.','Ajak tiga orangmu. Jangan ada yang mati.'],()=>{
    const crew=[0,1,2].map(()=>{const p=goon();const L=limbs(p);if(L)add(SPH(.125,10),'#151515',L.body,0,.93,0,{edge:false,cs:false});return p}),ps=named['Pasar Sembako Sukamaju']||g,S0=frontOf(ps,0,1.5),door=frontOf(g,0,.25);let tm=0;
    crew.forEach((p,i)=>{tm=Math.max(tm,walkP(p,[S0[0]+(R()-.5)*2,S0[1]+(R()-.5)*2],frontOf(g,-1+i,1.6),3.2,()=>face(p,g.x,g.z)))});
    let meIn=false;const P=frontOf(g,1.8,2.2);meGo(P[0],P[1],()=>{meIn=true;if(me.o)face(me.o,g.x,g.z)});
    const ready=()=>{if(!meIn||tm>0){tm-=.5;wait(.5,ready);return}log('Kamu dan tiga orang bertopeng menyerbu '+g.name+'!','hot');
      const all=[...crew,me.o].filter(Boolean);all.forEach(p=>{if(p===me.o)me.busy=1;mover(p,[[p.position.x,p.position.z],door],3.5,0,()=>p.visible=false)});
      const al=glowBox(g.g,.3,.18,.18,'#ff3b30',0,(g.top||2.4)+.15,0);tween(8,k=>{al.visible=Math.floor(T*6)%2===0;if(k>.15&&R()<.03)bubble(g.g,pick(['ALARM!','Tiarap semua!','Buka brankasnya!']),1.2,'bad',(g.top||2.4)+.8)},()=>g.g.remove(al));
      const ok=R()<.5+Math.min(.3,S.anak*.03);if(pol)wait(ok?7:3,()=>callVehicle('polisi',g.x,g.z,pol,()=>bubble(g.g,'Polisi datang!',2,'bad',(g.top||2.4)+.8)));
      wait(5.5,()=>{const away=frontOf(ps,0,4);all.forEach((p,i)=>{p.visible=true;p.position.set(door[0]+(i-1.5)*.5,.04,door[1]);const L=limbs(p);if(L&&ok)box(L.body,.3,.3,.22,'#3a3532',.22,.45,-.05,{edge:false,cs:false})});
        if(ok){const cash=Math.round((20+R()*25)*10)/10;S.heat=clamp(S.heat+20,0,100);S.mafiaRel+=4;crew.forEach((p,i)=>walkP(p,[p.position.x,p.position.z],[away[0]+i,away[1]],4.6,()=>world.remove(p)));
          if(me.o){me.o.visible=true;me.busy=0}if(typeof closeRobbed==='function')closeRobbed(g);log('Brankas jebol! Kalian kabur membawa '+jt(cash)+'. 40% jatah Bos.','hot');curiga(30);report(Math.round(cash*.6*10)/10,'Bawa hasil rampokan ke rumah Bos.')}
        else{S.heat=clamp(S.heat+25,0,100);S.anak=Math.max(0,S.anak-2);crew.forEach((p,i)=>{if(i<2){bubble(p,'Ampun Pak!',2,'bad',1.4);wait(3,()=>world.remove(p))}else walkP(p,[p.position.x,p.position.z],away,4.6,()=>world.remove(p))});
          if(me.o){me.o.visible=true;me.busy=0}log('Perampokan gagal! Dua anak buahmu tertangkap di depan '+g.name+'. Kamu lolos lewat gang belakang.','hot');curiga(40);report(0,'Rampokan gagal. Bos memanggilmu.')}
        render()})};ready()})}

/* 4. order: cipta kondisi tabrak lari */
function jobTabrak(){const C=agents.filter(a=>a.kind==='p'&&!a.dead&&a.st==='out'&&a.o.visible&&!a.fol&&a.o.parent===world);if(!C.length){log('Bos: "Targetnya belum keluar rumah."');JOB=null;return}
  const a=C[Math.floor(R()*C.length)],nm=(a.id&&a.id.nama)||'si target';
  meetBoss(['Ada yang tidak mau bayar utang: '+nm+'.','Bikin kayak kecelakaan. Pakai mobil hitam di garasi.'],()=>{const b=bossB();
    const n0=nearestOnEdge(b.x,b.z),s0=n0.e.pts[n0.i];VCOL='#151515';const car=vehicle('sedan');VCOL=null;car.position.set(s0[0],.04,s0[1]);world.add(car);
    if(me.o){me.busy=1;meFree();me.o.visible=false}cam.follow=car;bubble(car,'Kamu menyetir',2,'',1.6);
    a.keepBody=1;removeAgent(a);const o=a.o,n1=nearestOnEdge(o.position.x,o.position.z),e=n1.e,X=e.pts[n1.i];
    /* target menyeberang ke tengah jalan */
    walkP(o,[o.position.x,o.position.z],X,.8,()=>{});
    let pts=route(s0[0],s0[1],X[0],X[1]);const pv=pts.length>1?pts[pts.length-2]:s0,ja=e.pts[Math.min(e.pts.length-1,n1.i+4)],jb=e.pts[Math.max(0,n1.i-4)],E=Math.hypot(ja[0]-pv[0],ja[1]-pv[1])>Math.hypot(jb[0]-pv[0],jb[1]-pv[1])?ja:jb;pts=[...pts,X,E];
    let hit=false;const doHit=()=>{if(hit)return;hit=true;const h=car.rotation.y;bubble(car,'BRAKK!',1.6,'bad',1.6);for(const m of movers)if(m.o===o){movers.splice(movers.indexOf(m),1);break}
      const P0=[o.position.x,o.position.z];fall(o);tween(.5,q=>{o.position.x=P0[0]+Math.sin(h)*q*1.6+Math.cos(h)*q*.8;o.position.z=P0[1]+Math.cos(h)*q*1.6-Math.sin(h)*q*.8});
      log(nm+' tertabrak mobil hitam yang langsung kabur. Warga berteriak minta tolong.','hot');S.heat=clamp(S.heat+15,0,100);S.dendam+=8;
      wait(2,()=>npcDeath(o));wait(6,()=>investigate([o.position.x,o.position.z]))};
    const chk=()=>{if(hit||!car.parent)return;if(Math.hypot(car.position.x-o.position.x,car.position.z-o.position.z)<1.2)doHit();else wait(.05,chk)};chk();
    mover(car,pts,10,.6,()=>{doHit();const Bf=frontOf(b,0,2.2),q=route(car.position.x,car.position.z,Bf[0],Bf[1]);q.pop();
      mover(car,q.length>1?q:[[car.position.x,car.position.z],Bf],10,.6,()=>{PARKV.add(car);if(me.o){const y=car.rotation.y;me.o.position.set(car.position.x+Math.cos(y)*.9,.04,car.position.z-Math.sin(y)*.9);me.o.visible=true;me.busy=0;cam.follow=me.o}
        curiga(35);report(15,nm+' sudah "kecelakaan". Lapor ke Bos.',()=>wait(20,()=>{PARKV.delete(car);world.remove(car)}))})})})}

/* detektif olah TKP */
function investigate(P){const pol=named['Polres Tanjung Sari'];if(!pol)return;const d=detektif(),st=frontOf(pol,0,1.2),T0=[P[0]+1.4,P[1]+1.4],tape=new THREE.Group();
  for(const[sx,sz]of[[-1.6,-1.6],[1.6,-1.6],[1.6,1.6],[-1.6,1.6]])add(CYL(.04,.04,.7,5),'#ffd34f',tape,P[0]+sx,.35,P[1]+sz,{edge:false});
  for(const[x,z,w,dd]of[[0,-1.6,3.2,.03],[0,1.6,3.2,.03],[-1.6,0,.03,3.2],[1.6,0,.03,3.2]])box(tape,w,.06,dd,'#ffd34f',P[0]+x,.6,P[1]+z,{edge:false,cs:false});world.add(tape);
  log(DETN+' dari Polres datang olah TKP. Garis polisi dipasang.','hot');
  walkP(d,st,T0,2.6,()=>{face(d,P[0],P[1]);bubble(d,'Hmm… bekas ban mobil.',2.4,'',1.5);wait(3,()=>bubble(d,'Ada saksi lihat mobil hitam?',2.4,'',1.5));wait(6,()=>{bubble(d,'Catat. Cari pemiliknya.',2.4,'',1.5);curiga(10,'Informan bilang '+DETN+' mulai mengumpulkan saksi.')});
    wait(14,()=>walkP(d,T0,st,2.6,()=>world.remove(d)));wait(30,()=>world.remove(tape))})}

/* informan, perlindungan Bos, buru detektif, penangkapan */
function _r36_jobDay(){if(S.role!=='preman'){return}S.curiga=Math.max(0,(S.curiga||0)-3);
  if(S.curiga>=100&&!S.jailed){arrest('Bukti '+DETN+' sudah lengkap.');return}
  if(S.curiga>=60&&!S.warned){S.warned=1;toast('🕵️','Bisikan informan',DETN+' sudah pegang banyak bukti soal kamu. Temui Bos sebelum terlambat.','Temui Bos',()=>bossHelp())}
  if(S.curiga<40)S.warned=0;
  if(!JOB&&R()<.5)toast('📞','Tawaran dari Keluarga Wiranata','Bos punya kerjaan buatmu. Bayarannya lumayan.','Lihat',()=>jobModal())}
function _r36_bossHelp(){if(JOB==='hunt')return;JOB='hunt';meetBoss(['Detektif itu lagi?','Biar anak-anak yang urus. Bayar '+jt(5)+' buat mereka.'],()=>{S.wallet=Math.max(0,S.wallet-5);huntDetective()})}
function huntDetective(){const b=bossB(),pol=named['Polres Tanjung Sari'];if(!b||!pol){JOB=null;return}
  const st=frontOf(pol,0,1.2),bf=frontOf(b,0,1),M0=route(st[0],st[1],bf[0],bf[1]),M=M0[Math.floor(M0.length*.4)]||st,d=detektif(),G4=[0,1,2,3].map(()=>goon());
  log('Empat orang berbaju hitam keluar dari rumah Bos, memburu '+DETN+'.','hot');toast('🕶️','Perburuan detektif','Anak buah Bos mencegat '+DETN+'.','Lihat',()=>{cam.follow=null;cam.t.set(M[0],0,M[1]);cam.dist=Math.min(cam.dist,26)});
  let n=0;const arrive=()=>{if(++n<5)return;fight()};walkP(d,st,M,2.2,arrive);G4.forEach((p,i)=>walkP(p,[bf[0]+(i-1.5)*.5,bf[1]],[M[0]+Math.cos(i*1.57)*1.1,M[1]+Math.sin(i*1.57)*1.1],3.2,arrive));
  function fight(){G4.forEach(p=>face(p,d.position.x,d.position.z));bubble(d,'Berhenti! Polisi!',2,'bad',1.5);bubble(G4[0],'Serahkan berkasnya!',2,'bad',1.5);
    tween(5,()=>{[d,...G4].forEach((p,i)=>{const L=limbs(p);if(L){L.aR.rotation.x=-1.2+Math.sin(T*14+i)*1.1;L.aL.rotation.x=-.6+Math.cos(T*12+i)*.8}p.position.x+=Math.sin(T*9+i)*.004})},()=>{
      const win=R()<.55;if(win){d.rotation.order='YXZ';fall(d);bubble(G4[1],'Bawa dia!',2,'',1.5);VCOL='#151515';const van=vehicle('pickup');VCOL=null;const n0=nearestOnEdge(bf[0],bf[1]),s0=n0.e.pts[n0.i],q=route(s0[0],s0[1],M[0],M[1]);van.position.set(s0[0],.04,s0[1]);world.add(van);
          mover(van,q.length>1?q:[s0,M],10,.6,()=>{PARKV.add(van);[d,...G4].forEach(p=>wait(.4,()=>world.remove(p)));wait(2,()=>{PARKV.delete(van);mover(van,q.slice().reverse(),10,.6,()=>world.remove(van))})});
          S.curiga=0;S.warned=0;S.heat=Math.max(0,S.heat-10);S.dendam+=6;JOB=null;log(DETN+' diculik orang-orang berbaju hitam. Berkas penyelidikanmu ikut lenyap.','hot');render()}
      else{G4.forEach((p,i)=>{if(i<3){p.rotation.order='YXZ';tween(.4,k=>p.rotation.x=k*.4)}});bubble(d,'Bantuan! Tangkap mereka!',2,'bad',1.5);callVehicle('polisi',M[0],M[1],pol,()=>{G4.forEach(p=>world.remove(p))},()=>world.remove(d));
          const lb=CURB;wait(10,()=>arrestBoss(lb));log('Polisi menang. Anak buah Bos diringkus, dan mereka menyebut namamu.','hot');JOB=null;wait(6,()=>arrest('Anak buah Bos buka mulut.'))}})}}
function arrest(why,o){o=o||{};const pol=named['Polres Tanjung Sari'],ru=(o.to&&named[o.to])||named['Rutan Kelas II']||B.find(b=>b.kind==='rutan')||pol;if(!pol||!me.o||S.jailed)return;S.jailed=1;
  const go=()=>{if(me.busy&&!S.jailHold){wait(.5,go);return}me.busy=1;meFree();const P=[me.o.position.x,me.o.position.z];log(why+' Polisi datang menjemputmu.','hot');toast('🚓','Kamu ditangkap',why+' Mobil polisi menuju lokasimu.','Lihat',()=>{cam.follow=me.o});cam.follow=me.o;
    /* mobil tangkap (53): keluar garasi Polres, 2 polisi berbaju hitam menggiringmu ke pintu belakang, lalu mobil pulang ke garasi */
    jemput({door:P,suspect:me.o,say:'Saya cuma lewat, Pak…',kamera:1},null,()=>{const D=frontOf(ru,0,.4);me.o.position.set(D[0],.04,D[1]);
      if(o.hours){S.heat=Math.min(100,(S.heat||0)+8);log('Kamu ditahan '+o.hours+' jam di '+ru.name+'.','hot')}else{const lost=S.wallet;S.wallet=0;S.heat=30;S.curiga=0;S.warned=0;S.anak=Math.floor(S.anak*.6);JOB=null;log('Kamu dijebloskan ke '+ru.name+'. Uang di dompet '+jt(lost)+' disita. Tabungan di bank aman.','hot')}render();
      cam.t.set(ru.x,0,ru.z);cam.follow=null;const free=()=>{me.o.visible=true;me.busy=0;S.jailed=0;cam.follow=me.o;bubble(me.o,'Bebas…',2,'ok',1.8);log(o.hours?'Masa tahanan '+o.hours+' jam selesai. Kamu keluar dari '+ru.name+'.':'Kamu keluar dari rutan setelah "jaminan". Polisi masih mengawasimu.','ok');render()};if(o.hours){const tg=clkAfter(o.hours),pl=()=>{if(clk>=tg)free();else wait(1,pl)};pl()}else wait(60,free)})};go()}
function _r36_jobModal(){if(S.role!=='preman'){return}const busy=!!JOB,cg=Math.round(S.curiga||0);
  const J=[['cargo','Jemput paket di laut','Naik speedboat ke pesawat amfibi atau kapal yacht · Bayaran '+jt(8)],['demo','Demo pesanan Bos','Modal '+jt(3)+' untuk 10 orang · Bayaran '+jt(2)+' + bonus '+jt(6)],
    ['rampok','Pimpin perampokan Pegadaian','Butuh 3 anak buah · 60% hasil untukmu',S.anak<3?'Anak buah < 3':''],['tabrak','Order: cipta kondisi','Tabrak lari target pakai mobil hitam · Bayaran '+jt(15)]];
  showModal(`<h2>Keluarga Wiranata</h2><p>Bos menunggumu di ${bossB()?bossB().name:'rumah elit'}. Semua hasil kerja dilaporkan ke rumahnya.<br>Dicurigai polisi: <b>${cg}%</b>${cg>=60?' · informan bilang '+DETN+' mengincarmu':''}</p><div class="opts">
    ${J.map(([k,l,s,no])=>`<button class="opt" type="button" data-j="${k}" ${busy||no?'disabled':''}><b>${l}</b><small>${busy?'Selesaikan kerjaan yang sekarang dulu':no||s}</small></button>`).join('')}
    <button class="opt" type="button" id="jh" ${cg<30||busy?'disabled':''}><b>Minta Bos urus detektif</b><small>${cg<30?'Belum ada yang mengincarmu':'Bayar '+jt(5)+' · 4 orang berbaju hitam memburu '+DETN}</small></button><button type="button" id="cx">Tutup</button></div>`,
  ()=>{$('#cx').onclick=hideModal;$('#jh').onclick=()=>{hideModal();bossHelp()};mbox.querySelectorAll('[data-j]').forEach(x=>x.onclick=()=>{hideModal();const k=x.dataset.j;JOB=k;({cargo:jobCargo,demo:jobDemo,rampok:jobRampok,tabrak:jobTabrak})[k]()})})}

/* ---------- r37: banyak bos mafia, tawaran 1–2x sehari, bakar gedung, naik jadi Mafia otomatis ---------- */
const SUCC=['Bang Toni','Mas Bayu','Cik Mei','Pak Darmo','Bang Rizal','Ko Hendra','Om Bram','Teh Euis'];
function bossesInit(){if(BOSSES)return BOSSES;const E=B.filter(b=>b.kind==='elit'),D=[['Pak Wiranata','Keluarga Wiranata'],['Koh Ahong','Kongsi Naga'],['Haji Rusdi','Geng Pantura']];
  BOSSES=D.map((d,i)=>{const b=E[i*2]||E[i]||E[0];if(b)b.owner=d[1];return{nm:d[0],fam:d[1],b,out:false}});return BOSSES}
function bossB(){bossesInit();return(CURB&&CURB.b)||(BOSSES[0]&&BOSSES[0].b)}
const o_pct=o=>(o&&o.pct)||50;
const JOBN={cargo:['Jemput paket di laut',8],demo:['Demo pesanan',8],rampok:['Pimpin perampokan Pegadaian',0],tabrak:['Cipta kondisi: tabrak lari',15],bakar:['Bakar gedung saingan',10],curimobil:['Curi mobil pesanan',0]};
function newOffer(){if(S.role!=='preman'||S.jailed||OFFERS.length>=2)return;const act=bossesInit().filter(x=>!x.out&&x.b);if(!act.length)return;const bs=act[Math.floor(R()*act.length)];
  let ks=Object.keys(JOBN);if(S.anak<3)ks=ks.filter(k=>k!=='rampok');if(!S.cctv||!S.cctv.length)ks=ks.filter(k=>k!=='cctv');const job=ks[Math.floor(R()*ks.length)];OFFERS.push({bs,job,day:S.day,pct:job==='curimobil'?[40,50,60][Math.floor(R()*3)]:0});
  toast('📞','Telepon dari '+bs.nm,bs.fam+' menawarkan: '+JOBN[job][0]+(JOBN[job][1]?' · '+jt(JOBN[job][1]):job==='tagih'?' · bagian 20%':job==='curimobil'?' · '+o_pct(OFFERS[OFFERS.length-1])+'% harga jual':' · 60% hasil'),'Lihat',()=>jobModal());log(bs.nm+' ('+bs.fam+') menelepon dengan tawaran kerja.','hot');render()}
let OFFT=70+Math.random()*60;function offerLoop(){wait(OFFT,()=>{newOffer();OFFT=DAYLEN*(.5+Math.random()*.5);offerLoop()})}offerLoop();
function report(pay,txt,cb){const bs=CURB||bossesInit()[0];toast('📞','Lapor ke '+bs.nm,txt,'Lihat',()=>{cam.follow=me.o||null});
  meetBoss([pay>0?'Kerja bagus.':'Kamu bikin malu keluarga ini.',pay>0?'Ini bagianmu: '+jt(pay):'Pulang. Jangan muncul dulu.'],()=>{if(pay>0){S.wallet+=pay;log(bs.nm+' membayar bagianmu: '+jt(pay)+'.','ok')}else log(bs.nm+' kecewa. Tidak ada bayaran kali ini.','hot');
    S.mafiaRel+=pay>0?6:-8;PATRON=bs;JOB=null;CURB=null;render();cb&&cb()})}
function jobDemo(){if(DEMO){log('Masih ada aksi yang berjalan.');JOB=null;return}const fam=(CURB||bossesInit()[0]).fam;
  meetBoss(['Bupati mulai rewel soal izin kita.','Ini Rp 3 juta, kumpulkan 10 orang. Bikin ramai.'],()=>{log('Bos memberi modal '+jt(3)+'. Kamu rekrut 10 pemuda untuk demo.','hot');
    aksiMassa(2,fam,10,()=>{curiga(5);report(6,'Demo selesai. Ambil bayaran plus bonus di rumah Bos.')})})}
function jobDay(){if(S.role!=='preman')return;S.curiga=Math.max(0,(S.curiga||0)-3);for(let i=OFFERS.length-1;i>=0;i--)if(OFFERS[i].day<S.day-1)OFFERS.splice(i,1);
  if(S.curiga>=100&&!S.jailed){arrest('Bukti '+DETN+' sudah lengkap.');return}
  if(S.curiga>=60&&!S.warned){S.warned=1;toast('🕵️','Bisikan informan',DETN+' sudah pegang banyak bukti soal kamu. Temui Bos sebelum terlambat.','Temui Bos',()=>bossHelp())}
  if(S.curiga<40)S.warned=0;
  const act=bossesInit().filter(x=>!x.out);if(act.length>1&&R()<.06)arrestBoss(act[Math.floor(R()*act.length)])}
function bossHelp(){if(JOB==='hunt')return;const bs=(PATRON&&!PATRON.out)?PATRON:bossesInit().find(x=>!x.out);if(!bs){log('Tidak ada bos yang bisa dimintai tolong sekarang.');return}CURB=bs;JOB='hunt';
  meetBoss(['Detektif itu lagi?','Biar anak-anak yang urus. Bayar '+jt(5)+' buat mereka.'],()=>{S.wallet=Math.max(0,S.wallet-5);huntDetective()})}
function arrestBoss(bs){if(!bs||bs.out)return;bs.out=true;const pol=named['Polres Tanjung Sari'],b=bs.b;for(let i=OFFERS.length-1;i>=0;i--)if(OFFERS[i].bs===bs)OFFERS.splice(i,1);if(PATRON===bs)PATRON=null;
  log('Polisi menggerebek rumah '+bs.nm+' ('+bs.fam+').','hot');toast('🚔','Bos mafia ditangkap',bs.nm+' digiring polisi dari rumahnya.','Lihat',()=>{if(b){cam.follow=null;cam.t.set(b.x,0,b.z)}});
  /* mobil tangkap (53) menjemput bos di pintu rumahnya; setelah masuk garasi: konferensi pers di depan Polres + HOT NEWS, lalu berita Kabar Tanjung (30-tambahan) */
  if(pol&&b){const nm=bs.nm,fam=bs.fam;bs._tangkap=1;jemput({door:frontOf(b,0,.4),say:'Saya bisa jelaskan…'},null,()=>konferensiPers(nm,()=>{hotNews('Polres Tanjung Sari tangkap bos mafia '+nm+' ('+fam+')');bs._tangkap=0;if(bs._konpers){const f=bs._konpers;bs._konpers=null;f()}}))}
  S.queue.push({d:S.day+1,f(){const old=bs.nm;let n;do n=SUCC[Math.floor(R()*SUCC.length)];while(BOSSES.some(x=>x.nm===n));bs.nm=n;bs.out=false;log(n+' naik menggantikan '+old+' sebagai pemimpin '+bs.fam+'.','hot');toast('👑','Bos baru '+bs.fam,n+' kini memegang '+(b?b.name:'rumahnya')+'. Tawaran kerja akan datang lagi.')}});render()}
function jobModal(){if(S.role!=='preman')return;bossesInit();const cg=Math.round(S.curiga||0),busy=!!JOB;
  showModal(`<h2>Tawaran Kerja Mafia</h2><p>${BOSSES.map(x=>x.out?'<s>'+x.nm+'</s> · ditangkap, penggantinya segera naik':'<b>'+x.nm+'</b> · '+x.fam+(x.b?' · '+x.b.name:'')).join('<br>')}<br>Dicurigai polisi: <b>${cg}%</b></p><div class="opts">
    ${OFFERS.length?OFFERS.map((o,i)=>`<button class="opt" type="button" data-o="${i}" ${busy||(o.job==='rampok'&&S.anak<3)?'disabled':''}><b>${o.bs.nm}: ${JOBN[o.job][0]}</b><small>${busy?'Selesaikan kerjaan yang sekarang dulu':o.job==='rampok'?(S.anak<3?'Butuh 3 anak buah':'60% hasil rampokan untukmu'):o.job==='tagih'?'Tagih utang di rumah yang ditunjuk Bos · lapor dulu, bagianmu 20%':o.job==='curimobil'?'Curi mobil parkir mana saja, bawa ke Showroom & Bengkel Jaya · bagianmu '+o_pct(o)+'% harga jual':'Bayaran '+jt(JOBN[o.job][1])}</small></button>`).join(''):'<p class="sub">Belum ada tawaran. Bos-bos biasanya menelepon 1–2 kali sehari.</p>'}
    <button class="opt" type="button" id="jh" ${cg<30||busy?'disabled':''}><b>Minta Bos urus detektif</b><small>${cg<30?'Belum ada yang mengincarmu':'Bayar '+jt(5)+' · 4 orang berbaju hitam memburu '+DETN}</small></button><button type="button" id="cx">Tutup</button></div>`,
  ()=>{$('#cx').onclick=hideModal;$('#jh').onclick=()=>{hideModal();bossHelp()};mbox.querySelectorAll('[data-o]').forEach(x=>x.onclick=()=>{hideModal();const o=OFFERS.splice(+x.dataset.o,1)[0];if(!o||o.bs.out){log('Tawaran itu sudah tidak berlaku.');return}
    CURB=o.bs;JOB=o.job;({cargo:jobCargo,demo:jobDemo,rampok:jobRampok,tabrak:jobTabrak,bakar:jobBakar,cctv:()=>jobCctv(),tagih:()=>jobTagih(),curimobil:()=>{S.curiPesan={bs:o.bs.nm,pct:o_pct(o)};log(o.bs.nm+' memesan mobil curian. Curi mobil yang terparkir, bawa ke Showroom & Bengkel Jaya. Bagianmu '+o_pct(o)+'% harga jual.','hot');toast('🚗','Pesanan '+o.bs.nm,'Curi mobil parkir mana saja · bagianmu '+o_pct(o)+'% harga jual')}})[o.job]()})})}

/* bakar gedung */
const BURNK=['men','kum','umkm','deret','cafe','warnet','karaoke'];
function canPrp(p){const L=limbs(p);return L?box(L.body,.12,.16,.08,'#c2412f',.2,.45,.12,{edge:false,cs:false}):null}
function jobBakar(){const T=B.filter(b=>b.g&&b.g.parent&&b.owner!=='Kamu'&&BURNK.includes(b.kind));if(!T.length){JOB=null;return}const t=T[Math.floor(R()*T.length)];
  meetBoss(['Pemilik '+t.name+' berani melawan kita.','Bakar tempatnya. Jangan sampai ada yang lihat.'],()=>{const P=frontOf(t,.6,1.4);
    meGo(P[0],P[1],()=>{if(!me.o)return;me.busy=1;face(me.o,t.x,t.z);const c=canPrp(me.o),F=frontOf(t,.6,.3);bubble(me.o,'Siram bensin…',2,'bad',1.8);sprayFx(F[0],.4,F[1],0xd9a441,3);
      wait(3.2,()=>{if(c&&c.parent)c.parent.remove(c);fire(t,12);log('Kamu menyiram bensin dan menyulut '+t.name+'. Api cepat membesar.','hot');S.heat=clamp(S.heat+14,0,100);curiga(25);me.busy=0;
        const away=frontOf(t,.6,7);walkTo(away[0],away[1],()=>wait(3,()=>report(10,t.name+' terbakar. Lapor ke Bos.')),true)})})})}
function mafiaBurn(b){const ps=named['Pasar Sembako Sukamaju']||b,S0=frontOf(ps,0,1.5),p=person({shirt:'#2b2420',pants:'#3d4a3a',type:.6}),c=canPrp(p),P=frontOf(b,.6,1.2),F=frontOf(b,.6,.3);
  log('Kamu bayar preman pasar '+jt(10)+' untuk membakar '+b.name+'.','hot');toast('🔥','Order bakar',b.name+' jadi sasaran. Preman suruhanmu sedang menuju lokasi.','Lihat',()=>{cam.follow=p});
  walkP(p,[S0[0],S0[1]],P,3,()=>{face(p,b.x,b.z);bubble(p,'Siram…',1.8,'bad',1.4);sprayFx(F[0],.4,F[1],0xd9a441,3);
    wait(3.2,()=>{if(c&&c.parent)c.parent.remove(c);fire(b,12);S.heat=clamp(S.heat+8,0,100);log(b.name+' terbakar. Preman suruhanmu kabur lewat gang.','hot');walkP(p,[p.position.x,p.position.z],S0,4.4,()=>world.remove(p))})})}
const BURNA={r:'M',l:'Suruh preman bakar',note:'Bayar preman '+jt(10),e:{w:-10,heat:4},cd:3,fn(b){mafiaBurn(b)}};

/* Preman naik jadi Mafia otomatis: punya properti + uang + orang */
function hasProp(){return(S.passive||0)>0||B.some(b=>b.bought&&b.owner==='Kamu')}
function promoCheck(){if(S.role==='preman'&&!S.jailed&&!JOB&&hasProp()&&S.wallet+S.bank>=20&&S.anak>=5){S.role='mafia';S.judi=0;OFFERS.length=0;
    log('Kamu punya properti, punya uang, dan punya orang yang bisa disuruh. Kota kini menyebutmu Mafia.','ok');toast('🎩','Status naik: Mafia','Properti, uang, dan anak buah membuatmu jadi Mafia.');roleModal();render()}wait(5,promoCheck)}promoCheck();
if(MERGEB)setTimeout(()=>{[ROCKW,ROCKX,DUMG].forEach(g=>{if(g){mergeGroup(g);g.traverse(c=>{if(c.isMesh)c.raycast=()=>{}})}})},0);


function demoCheck(){const kb=named['Kantor Bupati'];if(!kb)return;const low=S.role&&S.appr<40,high=S.role&&S.appr>75;
  if(low&&!demoG){demoG=new THREE.Group();const T2=['TURUNKAN BUPATI!','HARGA NAIK, GAJI TIDAK','JALAN RUSAK, DANA KEMANA?','USUT KORUPSI!'];for(let i=0;i<3;i++){const P=frontOf(kb,-2+i*2,2.4);for(const s2 of[-.75,.75])add(CYL(.03,.03,1.6,5),'#6d5a48',demoG,P[0]+Math.cos(kb.ry||0)*s2,.8,P[1]-Math.sin(kb.ry||0)*s2,{edge:false});const m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.45),new THREE.MeshBasicMaterial({map:signTex(T2[i%4],'#f6f4ef','#c2412f'),side:THREE.DoubleSide}));m.position.set(P[0],1.35,P[1]);m.rotation.y=kb.ry||0;demoG.add(m)}world.add(demoG);crowd(kb,40);log('Warga demo di depan Kantor Bupati. Spanduk-spanduk dibentangkan.','hot')}
  if(!low&&demoG){world.remove(demoG);demoG=null}
  if(high&&!flowG){flowG=new THREE.Group();for(let i=0;i<5;i++){const P=frontOf(kb,-3+i*1.5,1.9),c=['#e3b23c','#c2412f','#3f8a5e','#3f7fb5','#d26a8f'][i];box(flowG,1.1,.8,.06,'#f6f4ef',P[0],.35,P[1],{ry:kb.ry||0});for(let k=0;k<8;k++)add(SPH0(.1),pick([c,'#f6f4ef','#ffd34f']),flowG,P[0]+Math.cos(kb.ry||0)*(-.45+(k%4)*.3),.38+(k>3?.7:0),P[1]-Math.sin(kb.ry||0)*(-.45+(k%4)*.3),{edge:false,cs:false});const m=new THREE.Mesh(new THREE.PlaneGeometry(.9,.22),new THREE.MeshBasicMaterial({map:signTex('SELAMAT & SUKSES',c)}));m.position.set(P[0]+Math.sin(kb.ry||0)*.05,.75,P[1]+Math.cos(kb.ry||0)*.05);m.rotation.y=kb.ry||0;flowG.add(m);for(const s2 of[-.5,.5])add(CYL(.02,.02,.4,4),'#6d5a48',flowG,P[0]+Math.cos(kb.ry||0)*s2,.2,P[1]-Math.sin(kb.ry||0)*s2,{edge:false})}world.add(flowG);log('Karangan bunga ucapan selamat berjajar di depan Kantor Bupati.','ok')}
  if(!high&&flowG){world.remove(flowG);flowG=null}}
function cityDay(){S.road=Math.max(0,(S.road??.8)-.03);updPot();if(S.road<.4)S.apprMod-=.4;grafiti();demoCheck()}
let psT=25;function stepPasarTruck(dt){if(!S.role)return;psT-=dt;if(psT>0)return;psT=100+Math.random()*60;const gb=named['Garasi Truk Pasar'],ps=named['Pasar Sembako Sukamaju'];if(!gb||!ps)return;let load=0;
  const crate=v=>{if(load>=9)return;const k=load++,m=box(v,.26,.2,.26,['#c9a46b','#7fb84f','#cfd8dc','#e3b23c'][k%4],-.2+(k%2)*.4,.5+Math.floor(k/6)*.22,-.85+Math.floor((k%6)/2)*.3,{edge:false});m.scale.setScalar(.01);tween(.6,q=>m.scale.setScalar(Math.max(.01,q)))};const st=[];
  /* parkir di lahan tanah: Parkiran Sawah Pak Darto (masuk dari tepi terdekat jalan), Parkiran Sawah Bu Ijah (lewat samping Rumah Warga 4) */
  const lotIn=pk=>{if(pk.drive)return{p:pk.drive[0],inP:pk.drive.slice(1)};const f=pk.ry||0,c=Math.cos(f),s=Math.sin(f),n=nearestOnEdge(pk.x,pk.z),r=n.e.pts[n.i],dx=r[0]-pk.x,dz=r[1]-pk.z;
    let lx=c*dx-s*dz,lz=s*dx+c*dz;const hw=pk.w/2-.9,hd=pk.d/2-.9;lx=Math.max(-hw,Math.min(hw,lx));lz=Math.max(-hd,Math.min(hd,lz));const W=(x,z)=>[pk.x+c*x+s*z,pk.z-s*x+c*z];
    const tx=pk.name==='Parkiran Sawah Pak Darto'?-1.3:0;return{p:r,inP:[W(lx,lz),W(tx,lz*.35)]}};
  for(const[nm,pkn,t]of[['Sawah Pak Darto','Parkiran Sawah Pak Darto','Angkut gabah Pak Darto'],['Sawah Bu Ijah','Parkiran Sawah Bu Ijah','Angkut beras Bu Ijah'],['Pasar Ikan Tanjung',null,'Angkut ikan segar']]){const b=B.find(x=>x.name===nm),pk=pkn&&named[pkn];if(!b)continue;
    const L=pk?lotIn(pk):{p:[b.x,b.z]};st.push({p:L.p,inP:L.inP,w:6,fn(v){bubble(v,t,1.8,'',1.6);for(let k=0;k<3;k++)wait(.8+k*1.4,()=>crate(v))}})}
  log('Pickup Pasar Sukamaju berangkat: parkiran sawah Pak Darto, parkiran sawah Bu Ijah, lalu Pasar Ikan Tanjung.');VCOL='#3f8a5e';garageTrip(gb,'pickup',st,()=>log('Pickup pasar masuk garasi, muatan langsung dibongkar ke gudang '+ps.name+'.'));VCOL=null}
// pemancing di ujung dermaga
const PIER=[{x:64.55,z:23.5,b:0},{x:64.55,z:24.5,b:0}];let pierT=10;
function stepPier(dt){if(!S.role)return;pierT-=dt;if(pierT>0)return;pierT=25+Math.random()*30;const sp=PIER.find(q=>!q.b);if(!sp||(RAIN.on&&RAIN.k>.5))return;sp.b=1;const land=[coastX(24)-2,24],p=person({shirt:pick(['#3f7fb5','#8a6a44','#f6efe1','#3f8a5e'])});add(CONE(.3,.16,10),'#d8c08a',p,0,1.06,0,{edge:false});p.position.set(land[0],.04,land[1]);world.add(p);
  mover(p,[land,[50.4,24]],1.1,0,()=>{p.position.y=.4;mover(p,[[50.4,24],[sp.x-.8,sp.z],[sp.x,sp.z]],1.1,0,()=>{sitDown(p);p.position.y=.02;p.rotation.y=Math.PI/2;const L=p.userData.limbs;L.aL.rotation.x=L.aR.rotation.x=-1.1;
    const rod=add(CYL(.012,.018,1.9,4),'#3a3532',L.body,0,.75,.75,{rx:1.05,edge:false,cs:false});const ln=add(BX(.006,.9,.006),'#f6f4ef',p,0,.3,1.55,{edge:false,cs:false});let t=0,next=8+Math.random()*10;
    tween(60+Math.random()*90,()=>{t+=1/60;rod.rotation.x=1.05+Math.sin(T*1.3)*.05;if(t>next){next=t+12+Math.random()*15;say(p,['Dapet satu!','Sepi ikan hari ini…','Umpannya dimakan!','Lumayan buat lauk'],'pier',4)}},()=>{p.remove(ln);L.body.remove(rod);rest(p);p.position.y=.4;
      mover(p,[[sp.x,sp.z],[50.4,24]],1.1,0,()=>{p.position.y=.04;mover(p,[[50.4,24],land],1.1,0,()=>{world.remove(p);sp.b=0})})})})})}
// parkir sport center: mobil keluar-masuk lewat jalan masuk
const SPC={stalls:[],t:8,mv:0};
function spCar(){VCOL=pick(['#c2412f','#f6f4ef','#2b2420','#3f7fb5','#e3b23c','#7a8c96']);const v=vehicle(carMix());VCOL=null;return v}
function sportCarsInit(){const pk=named['Parkiran Sport Center'];if(!pk||!SPORT||!pk.lane)return;const nc=pk.nc||3,X=i=>-pk.w/2+.2+(i+.5)*(pk.w-.4)/nc;for(let i=0;i<nc;i++){const lx=X(i);if((pk.skipX||[]).some(x=>Math.abs(lx-x)<1.6))continue;SPC.stalls.push({x:pk.x+lx,z:pk.z-pk.d*.25,car:null})}
  SPC.lz=pk.z+pk.d*.25;SPC.stalls.forEach(st=>{if(Math.random()<.5){const v=spCar();v.position.set(st.x,.04,st.z);world.add(v);PARKV.add(v);st.car=v;v.userData.spc=st;PCARS.push(v)}})}
function stepSportCars(dt){if(!S.role||!SPORT||!SPC.stalls.length)return;SPC.t-=dt;if(SPC.t>0||SPC.mv>=2)return;SPC.t=25+Math.random()*20;const full=SPC.stalls.filter(s=>s.car&&!s.res),free=SPC.stalls.filter(s=>!s.car&&!s.res),lz=SPC.lz;let X=null;for(let k=0;k<20&&!X;k++){const e=pick(EDGES);if(e.out||e.wide)continue;const p=e.pts[Math.floor(e.pts.length/2)];if(Math.hypot(p[0]-SPORT.x,p[1]-SPORT.z0)>22&&Math.hypot(p[0]-cam.t.x,p[1]-cam.t.z)>cam.dist*.35)X=p}if(!X)return;
  if(full.length&&(Math.random()<.5||!free.length)){const st=pick(full),v=st.car,sg=Math.sign(SPORT.x-st.x)||1;st.res=1;PARKV.delete(v);SPC.mv++;
    mover(v,[[st.x,st.z],[st.x,lz-.6],[st.x+sg*1.3,lz],[SPORT.x-sg*1.3,lz],[SPORT.x,lz+1.1],[SPORT.x,SPORT.z1],[SPORT.x,SPORT.z0-.3]],3,.45,()=>{st.car=null;st.res=0;const n=nearestOnEdge(SPORT.x,SPORT.z0),r=n.e.pts[n.i];let pts=route(r[0],r[1],X[0],X[1]);if(pts.length<2)pts=[r,X];
      mover(v,[[v.position.x,v.position.z],...pts],7,.6,()=>{world.remove(v);SPC.mv--})})}
  else if(free.length&&clearAt(X[0],X[1],null)){const st=pick(free),n=nearestOnEdge(SPORT.x,SPORT.z0),r=n.e.pts[n.i];let pts=route(X[0],X[1],r[0],r[1]);if(pts.length<2)return;st.res=1;SPC.mv++;const v=spCar(),sg=Math.sign(st.x-SPORT.x)||1,ax=st.x+sg*1.8;v.position.set(X[0],.04,X[1]);world.add(v);
    mover(v,[...pts,[SPORT.x,SPORT.z0-.3],[SPORT.x,SPORT.z1],[SPORT.x+sg*1.2,lz+.2],[ax,lz]],7,.45,()=>{const m=mover(v,[[ax,lz],[st.x+sg*.6,lz-.7],[st.x,st.z]],1.4,0,()=>{v.rotation.y=0;PARKV.add(v);st.car=v;st.res=0;SPC.mv--});m.rev=1})}}
function r29Init(){const ka=B.find(b=>b.name==='Kafe Apung Kali Mati');if(ka&&ka.g){const sd=ka.apSide||1,st=person({shirt:'#2f6b6e'}),P=LW(ka,0,-sd*1.3);st.position.set(P[0],.24,P[1]);st.rotation.y=(ka.ry||0)+(sd>0?0:Math.PI);world.add(st);ka.apSt=st;const L=st.userData.limbs;tween(1e6,()=>{L.aR.rotation.x=-.5+Math.sin(T*2.5)*.35});
    ka.apSlots=[];if(ka.apPark&&ka.apG)for(let k=0;k<3;k++){const sl={x:ka.apPark*4.7-.8+k*.75,z:sd*3.45,m:null,res:0};if(k<2){const m=parkedMotor();m.position.set(sl.x,-.06,sl.z);m.rotation.y=sd>0?0:Math.PI;ka.apG.add(m);sl.m=m}ka.apSlots.push(sl)}
    const stair=[LW(ka,0,sd*3.05),LW(ka,0,sd*1.3)];
    const bike={slots:()=>ka.apSlots,arrive(V,q){const sl=ka.apSlots.find(x=>!x.m&&!x.res);if(!sl)return false;const SW=LW(ka,sl.x,sl.z),S0=q.path[0],b=freeAgentNear(S0[0],S0[1],28,'m');if(!b)return false;sl.res=1;b.keepBody=1;removeAgent(b);const o=b.o;
        mover(o,[[o.position.x,o.position.z],S0,SW],3,0,()=>{world.remove(o);const m=parkedMotor();m.position.set(sl.x,-.06,sl.z);m.rotation.y=sd>0?0:Math.PI;ka.apG.add(m);sl.m=m;sl.res=0;const p=person();q.p=p;q.bike=sl;p.position.set(SW[0],.04,SW[1]);world.add(p);q.path=[SW,...stair,LW(ka,q.sp.x,q.sp.z)];mover(p,q.path,1.2,0,()=>visArrive(V,q))});return true},
      leave(V,q,fast){const sl=q.bike,p=q.p,SW=LW(ka,sl.x,sl.z);sl.res=1;mover(p,[[p.position.x,p.position.z],stair[1],stair[0],SW],fast?2.2:1.2,0,()=>{world.remove(p);if(sl.m)ka.apG.remove(sl.m);sl.m=null;if(V.c.seats)q.sp.v=0;visRm(V,q);
        const o=motor(),S0=LW(ka,0,sd*4.7),n=nearestOnEdge(S0[0],S0[1]),r=n.e.pts[n.i];o.position.set(SW[0],.04,SW[1]);world.add(o);mover(o,[SW,S0,r],3,0,()=>{sl.res=0;if(ADOPTN<30&&agents.filter(x=>x.kind==='m'&&!x.dead).length<14)adoptAgent(o,'m');else{const X=XO();let pts=route(r[0],r[1],X[0],X[1]);if(pts.length<2)pts=[r,X];mover(o,pts,6,.6,()=>world.remove(o))}})})}};
    if(ka.seats)visLoop(ka,{seats:b=>b.seats,every:[6,12],max:4,stay:[30,70],y:0,bike,path:(b,sp)=>[LW(b,0,sd*4.7),...stair,LW(b,sp.x,sp.z)],say:()=>['Kopi susu satu!','Adem ya di sini','Pisang goreng ada?','Nongkrong dulu, Bro']})}
  const ps=named['Pasar Sembako Sukamaju'];if(ps){const sp=[];for(let i=0;i<8;i++)sp.push({x:-ps.w/2+.6+i*(ps.w-1.2)/7,z:ps.d/2+.5,ry:Math.PI});visLoop(ps,{spots:()=>sp,every:[1.2,3],max:9,stay:[6,14],say:()=>['Cabai sekilo berapa?','Beras 5 kilo ya','Minyak naik lagi?','Telur sekilo, Bu','Bawang merah ada?','Gula pasir satu']})}
  B.filter(b=>b.kind==='kuliner').forEach(b=>visLoop(b,{seats:b=>b.seats,every:[2.5,6],max:10,stay:[25,60],rain:1,y:.1,say:()=>['Pecel lele dua!','Sambelnya mantap','Es teh manis satu','Nambah nasi, Bu','Sate sepuluh tusuk','Baksonya urat ya']}));
  B.filter(b=>b.shops).forEach(b=>visLoop(b,{spots:rukoSpots,every:[3,7],max:5,stay:[6,14],say:(b,sp)=>sp.t?['Ada '+pick(RUKOT[sp.t].it)+'?','Yang ini berapa?','Diskon dong, Koh','Bungkus ya']:['Tutup ya?']}));
  roadsideMotors(16);
  {const pg=named['Pegadaian Tanjung Sari'];if(pg)visLoop(pg,{spots:b=>[{x:b.w/2-.55,z:b.d/2+.6,ry:Math.PI},{x:-.3,z:b.d/2+.7,ry:Math.PI},{x:.6,z:b.d/2+1.2,ry:Math.PI}],every:[6,12],max:3,stay:[6,12],say:()=>['Mau gadai emas, Pak','Tebus BPKB motor','Taksir cincin ini dong','Cicilan gadai, Bu','Buat bayar sekolah anak…']})}
  scheduleInit();cityInit();
  sportCarsInit()}
let kfT=4;
/* isi bensin: kendaraan lalu lintas mampir ke SPBU — masuk ke jalur pompa, isi beberapa detik, mundur keluar, lanjut jalan.
   Tiap SPBU punya jalur pompa (lx lokal): Jalan Utama 1 jalur tengah, Gerbang Utara 3 jalur (kiri, tengah antara pulau pompa, kanan) → beberapa NPC bisa antre bersamaan */
const FUEL={a:null,t:3,S:{'SPBU Jalan Utama':{lj:[0],r:5.5,p:.55,t:3,a:[]},'SPBU Gerbang Utara':{lj:[0,-2.2,2.2],r:13,p:.8,t:2,a:[]}}};
function fuelOne(nm,F,dt){const sp=named[nm];if(!sp)return;F.a=F.a.map(a=>{if(!a)return null;if(a.pit===nm&&!a.dead&&((a.q&&a.q.length)||a.qw>0))return a;if(a.pit===nm){a.pit=0;if(FUEL.a===a)FUEL.a=null}return null});/* dipindah pengurai macet / batal: slot dilepas */F.t-=dt;if(F.t>0)return;F.t=1.2;
  const free=F.lj.map((x,i)=>i).filter(i=>!F.a[i]);if(!free.length)return;
  const f=sp.ry||0,Lp=(lx,lz)=>[sp.x+Math.cos(f)*lx+Math.sin(f)*lz,sp.z-Math.sin(f)*lx+Math.cos(f)*lz],E0=Lp(0,sp.d/2+1.5);
  const c=VEH.filter(a=>!a.dead&&a.st==='out'&&a.o.visible&&!(a.q&&a.q.length)&&!a.pit&&!a.follow&&!a.hold&&!a.bj&&selA!==a&&Math.hypot(a.o.position.x-E0[0],a.o.position.z-E0[1])<F.r);if(!c.length||R()>F.p)return;
  const a=pick(c),i=free[0],lx=F.lj[i],E=Lp(lx,sp.d/2+1.5),Pm=Lp(lx,sp.d*.12-.05),P=[a.o.position.x,a.o.position.z];a.pit=nm;F.a[i]=a;
  if(nm==='SPBU Jalan Utama')FUEL.a=a;
  a.q=[E,[Pm[0],Pm[1],4.5+R()*3],[E[0],E[1],0,1],[P[0],P[1],0]];a.qdone=()=>{a.pit=0;F.a[i]=null;if(FUEL.a===a)FUEL.a=null;F.t=F.lj.length>1?1.5+R()*3:4+R()*5};
  wait(2.2,()=>{if(a.pit===nm)bubble(a.o,pick(['Pertalite 50 ribu','Full tank, Bang','Isi bensin dulu','Pertamax 100 ribu','Solar, Mas']),1.8)})}
function stepFuel(dt){if(!VEH||!S.role)return;for(const nm in FUEL.S)fuelOne(nm,FUEL.S[nm],dt)}
/* pintu kaca Bank membuka saat ada orang di depannya */
function stepBankDoor(dt){for(const b of B){const D=b.bankDoor;if(!D||!b.g||!b.g.parent)continue;const P=frontOf(b,0,.4);const nr=o=>o&&o.visible&&o.parent===world&&Math.hypot(o.position.x-P[0],o.position.z-P[1])<1.3;
  let near=nr(me.o)||b.doorHold>0;if(!near)for(const V of VIS){if(V.b!==b)continue;for(const q of V.ppl)if(nr(q.p)){near=true;break}if(near)break}if(b.doorHold>0)b.doorHold-=dt;
  D.k+=((near?1:0)-D.k)*Math.min(1,dt*5);D.L.position.x=-D.x0-D.op*D.k;D.R.position.x=D.x0+D.op*D.k}}
/* pemain masuk ke dalam gedung yang punya pintu, lalu keluar lagi */
function enterB(b,tx,tz,done){const P=frontOf(b,0,.15);b.doorHold=2.5;mover(me.o,[[me.o.position.x,me.o.position.z],P],2.2,0,()=>{me.o.visible=false;
  wait(1.8,()=>{b.doorHold=2.2;me.o.position.set(P[0],.04,P[1]);me.o.visible=true;done();const Q=frontOf(b,.6,2.8);mover(me.o,[P,Q],2.2,0,()=>{})})})}
function stepWater(dt){stepBankDoor(dt);stepSport(dt);stepVis(dt);stepCity(dt);stepPKL(dt);stepYacht(dt);for(const V of VIS)if(V.tick)V.tick(dt);stepVend(dt);stepRiverFish(dt);stepPier(dt);stepPasarTruck(dt);stepSportCars(dt);for(const q of TWINK)q.m.visible=Math.sin(T*2.6+q.ph)>-.45;stepRandomFire(dt);stepShop(dt);stepAmphib(dt);stepTransit(dt);stepFMK(dt);stepFisher(dt);stepGulls(dt);stepCats(dt);FLOW.offset.y-=dt*.22;stepSpray(dt);stepRipples(dt);if(S.role&&!SHIP.busy){SHIP.t-=dt;if(SHIP.t<=0){log('Kapal tanker niaga berangkat dari dermaga.');voyage('npc')}}boats.forEach(b=>{if(b.userData.voy&&b.visible)wakeFor(b,b.userData.wk,dt,.9)});stepNet(dt);boats.forEach((b,i)=>{if(b.userData.orb&&b.visible){b.userData.wk=b.userData.wk||{};wakeFor(b,b.userData.wk,dt,.4)}});
  if(S.role){swimT-=dt;if(swimT<=0){swimT=35+R()*45;if(!NIGHT&&!RAIN.on)swimmer()}}stepFuel(dt)}
function nearMiss(){if(!me.o)return;const P=me.o.position,q=nearestOnEdge(P.x,P.z),s0=q.e.pts[clamp(q.i-28,0,q.e.pts.length-1)],s1=q.e.pts[clamp(q.i+28,0,q.e.pts.length-1)],mo=motor();
  mo.position.set(s0[0],.04,s0[1]);world.add(mo);mover(mo,[s0,[P.x+.6,P.z+.6],s1],10,.9,()=>world.remove(mo));wait(Math.hypot(P.x-s0[0],P.z-s0[1])/10,()=>{bubble(me.o,'Nyaris!',1.6,'bad');backOff(me.o,mo,.6)})}



function clkAfter(h){let c=clk,a=0,p=hourOf(c);while(a<h){c+=1;const q=hourOf(c);a+=((q-p)+24)%24;p=q}return c}
