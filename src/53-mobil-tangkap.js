/* Mafia: Kota Kecil — Mobil tangkap: SUV hitam (suvCar di 04c-suv.js, ukuran sama dengan SUV game) + lightbar sirene merah-biru di atap
   + bak ditutup kanopi hitam berkaca gelap, pintu belakang ganda (ayun) dengan lampu belakang merah; sirene berkedip sepanjang misi.
   Dipakai: penangkapan bos mafia (arrestBoss) & pemain (arrest) — keluar garasi Polres (antrean polresKeluar), mode darurat, jemput di pintu,
   2 polisi berbaju hitam menggiring tersangka (tangan diborgol di belakang) ke belakang mobil, lalu pulang & masuk garasi (polresMasuk).
   Penangkapan bos ditutup konferensi pers di depan Polres + banner HOT NEWS. */
/* ukuran diukur dari geometri suvGeo('body') (sekali): atap kabin, lebar & ujung belakang bak, belakang kabin; box belakang di-clamp
   ke situ (−0,01…0,02) supaya tidak keluar kerangka / z-fighting */
let SUVK=null;
function suvUkur(){if(SUVK)return SUVK;const P=suvGeo('body').attributes.position;let at=0,x0=1e9,x1=-1e9,z0=1e9,zc=1e9;
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);if(Math.abs(z)<.3&&y>at)at=y;if(y>.55&&z<-.42){if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z}if(y>at-.06&&y>.8&&z<zc)zc=z}
  return SUVK={at,x0,x1,z0,zc:Math.min(zc,-.3)}}
function mobilTangkap(){const g=suvCar('#1c1c1e'),U=g.userData,K='#1c1c1e',KC='#27313a',Q=suvUkur(),AT=Q.at;U.vtype='polisi';U.tangkap=1;U.job='Polisi';
  /* lampu belakang bawaan SUV (strip di sisi bak) dibuang: lampu belakang pindah ke pintu belakang */
  for(const c of[...g.children])if(c.isMesh&&c.position.z<-1&&c.material&&c.material.color&&c.material.color.getHexString()==='d23b2e')g.remove(c);
  /* lightbar menempel di atas atap kabin, di tengah */
  box(g,.6,.045,.2,'#151517',0,AT-.005,(Q.zc+.35)/2,{edge:false});U.siren=[glowBox(g,.24,.08,.15,'#ff2d2d',-.15,AT+.04,(Q.zc+.35)/2),glowBox(g,.24,.08,.15,'#2f6bff',.15,AT+.04,(Q.zc+.35)/2)];U.siren.forEach(q=>q.userData.keep=1);
  /* bak ditutup: box bodi hitam selebar bodi (−0,02), setinggi atap (−0,01), dari belakang kabin sampai ujung bak (−0,05 untuk pintu) + kaca gelap samping */
  const W=Math.max(.5,Q.x1-Q.x0-.02),xc=(Q.x0+Q.x1)/2,zb=Q.z0+.05,zf=Q.zc+.01,y0=.6,Hb=AT-.01-y0;U.boxB={W,H:Hb,z0:zb,z1:zf};
  box(g,W,Hb,zf-zb,K,xc,y0,(zb+zf)/2);box(g,W+.006,.15,Math.max(.1,zf-zb-.16),KC,xc,y0+.09,(zb+zf)/2,{edge:false});
  /* pintu belakang ganda (ayun, engsel di pilar kiri & kanan) rapat di belakang box; lampu belakang merah menghadap ke belakang di tiap daun pintu */
  const dw=W/2-.003,dy=.42,dh=AT-.01-dy,dz=zb-.022;U.pintuUk={dw,dh,dz};
  U.pintu=[-1,1].map(s=>{const d=new THREE.Group();d.position.set(xc+s*W/2,dy,dz);d.userData.keep=1;d.userData.buka=s<0?1.7:-1.7;g.add(d);
    box(d,dw,dh,.04,K,-s*dw/2,0,0);box(d,dw*.7,.15,.045,KC,-s*dw*.48,dh*.6,0,{edge:false});box(d,.03,.07,.05,'#8a8f96',-s*(dw-.05),dh*.42,0,{edge:false});/* daun, kaca, gagang */
    const l=glowBox(d,.08,.13,.02,'#d23b2e',-s*.07,.04,-.025);l.userData.keep=1;return d});return g}

/* tersangka diborgol: tangan tetap di belakang walau sedang berjalan */
{const wa0=walkAnim;walkAnim=function(o){const r=wa0.apply(this,arguments);const U=o.userData;if(U.borgol&&U.limbs){U.limbs.aL.rotation.x=U.limbs.aR.rotation.x=.55}return r}}
function borgol(o,on){const U=o.userData;U.borgol=on?1:0;if(U.limbs){U.limbs.aL.rotation.x=U.limbs.aR.rotation.x=on?.55:0}}
function pintuBelakang(v,buka,cb){const P=v.userData.pintu;if(!P){cb&&cb();return}const L=(Array.isArray(P)?P:[P]).map(d=>[d,d.rotation.y,buka?d.userData.buka:0]);/* daun pintu berayun di engselnya */
  tween(.7,k=>{const e=k*k*(3-2*k);for(const[d,a0,a1]of L)d.rotation.y=a0+(a1-a0)*e},()=>cb&&cb())}
const polisiHitam=()=>{const c=person({shirt:'#17171a',pants:'#0f0f11',type:.7});c.userData.cop=1;return c};
const jalanKe=(o,to,sp,cb)=>mover(o,[[o.position.x,o.position.z],to],sp,0,cb);

/* jemput tersangka: o={door:[x,z] titik di depan pintu / posisi pemain, suspect: objek yang sudah ada (pemain) atau null (bos dibuat keluar dari pintu),
   say: kata tersangka, kamera: 1 = kamera ikut mobil setelah tersangka masuk}. onLoaded: tersangka sudah di dalam mobil. onBack: mobil sudah masuk garasi. */
function jemput(o,onLoaded,onBack){const v=mobilTangkap(),U=v.userData,D=o.door,ne=nearestOnEdge(D[0],D[1]),S=ne.e?ne.e.pts[ne.i]:D;
  /* sirene berkedip sendiri sepanjang misi (juga saat parkir), mati setelah mobil masuk garasi (mobil dihapus) */
  const kedip=()=>{if(!v.parent&&U.mulai)return;if(v.parent){U.mulai=1;if(U.siren){const b=Math.floor(T*4)%2;U.siren[0].visible=!!b;U.siren[1].visible=!b}}wait(.1,kedip)};kedip();
  polresKeluar(v,S,12,()=>{PARKV.add(v);const h=v.rotation.y,fx=Math.sin(h),fz=Math.cos(h),rx=fz,rz=-fx,p=v.position,hl=(U.len||2.3)/2,hw=vHW(v);
    const Rr=[p.x-fx*(hl+.5),p.z-fz*(hl+.5)],cops=[1,-1].map(s=>{const c=polisiHitam();c.position.set(p.x+rx*s*(hw+.3)+fx*.3,.04,p.z+rz*s*(hw+.3)+fz*.3);world.add(c);return c});
    bubble(cops[0],o.suspect?'Polisi! Jangan bergerak!':'Polisi! Buka pintunya!',2,'bad',1.6);let n=0;
    const ux=-(D[1]-p.z),uz=D[0]-p.x,ul=Math.hypot(ux,uz)||1;/* berdiri berdampingan di depan pintu */
    cops.forEach((c,i)=>jalanKe(c,[D[0]+ux/ul*(i?.42:-.42)+(p.x-D[0])*.18,D[1]+uz/ul*(i?.42:-.42)+(p.z-D[1])*.18],2.2,()=>{if(++n===2)ambil()}));
    const ambil=()=>{const t=o.suspect||person({shirt:'#f6f4ef',pants:'#1d1b1a',type:.65});if(!o.suspect){t.position.set(D[0],.04,D[1]);world.add(t)}
      cops.forEach(c=>face(c,t.position.x,t.position.z));face(t,p.x,p.z);borgol(t,1);bubble(cops[1],'Anda kami tangkap.',1.8,'',1.6);
      wait(1.2,()=>{bubble(t,o.say||'Saya bisa jelaskan…',2,'bad',1.6);let m2=0;const tiba=()=>{if(++m2<3)return;
        face(t,p.x,p.z);pintuBelakang(v,1,()=>jalanKe(t,[p.x-fx*(hl-.3),p.z-fz*(hl-.3)],1,()=>{borgol(t,0);rest(t);if(o.suspect)t.visible=false;else world.remove(t);
          pintuBelakang(v,0);onLoaded&&onLoaded();if(o.kamera)cam.follow=v;
          /* polisi kembali naik: satu ke kursi sopir, satu ke sebelahnya */
          let k=0;cops.forEach((c,i)=>{const s=i?-1:1;jalanKe(c,[p.x+rx*s*(hw+.25)+fx*.25,p.z+rz*s*(hw+.25)+fz*.25],2,()=>{world.remove(c);if(++k===2)pulang()})})}))};
        jalanKe(t,Rr,1.3,tiba);cops.forEach((c,i)=>jalanKe(c,[Rr[0]-fx*.55+rx*(i?-.5:.5),Rr[1]-fz*.55+rz*(i?-.5:.5)],1.3,tiba))})};
    const pulang=()=>wait(.6,()=>{PARKV.delete(v);U.noTraffic=0;polresMasuk(v,6,()=>onBack&&onBack())})},{dar:1});return v}

/* konferensi pers di depan Polres: podium, 2 pejabat polisi, 4 wartawan dengan kamera (lampu kilat berkedip), ±14 dtk lalu bubar */
function konferensiPers(nama,cb){const pr=named['Polres Tanjung Sari'];if(!pr){cb&&cb();return}const F=(x,z)=>frontOf(pr,x,z),items=[],fl=[];
  const facing=(o,q)=>face(o,q[0],q[1]);const P0=F(-1,1.25),pod=new THREE.Group();pod.position.set(P0[0],0,P0[1]);pod.rotation.y=pr.ry||0;world.add(pod);items.push(pod);
  box(pod,.55,.55,.3,'#4a3324',0,0,0);box(pod,.6,.05,.34,'#2b3f6b',0,.55,0);box(pod,.03,.2,.03,'#222',0,.6,.08);
  const off=[[-1.35,.95],[-.6,.95]].map(([x,z])=>{const c=person({shirt:'#7a6a45',pants:'#2f2a26',type:.7});const q=F(x,z);c.position.set(q[0],.04,q[1]);world.add(c);facing(c,F(x,4));items.push(c);return c});
  const wr=[[-1.9,2.5],[-1.25,2.85],[-.6,2.75],[0,2.45]].map(([x,z],i)=>{const c=person({shirt:['#c2412f','#3f7fb5','#e9e4d8','#6a8f4e'][i]});const q=F(x,z);c.position.set(q[0],.04,q[1]);world.add(c);facing(c,P0);items.push(c);
    const L=limbs(c);if(L)L.aR.rotation.x=-1.3;const cm=new THREE.Group();cm.position.set(.12,.95,.28);c.add(cm);box(cm,.16,.11,.1,'#1b1b1e',0,0,0);const f=glowBox(cm,.07,.05,.02,'#ffffff',0,.03,.06);f.visible=false;fl.push(f);return c});
  let on=1;const kilat=()=>{if(!on)return;const f=fl[Math.floor(R()*fl.length)];f.visible=true;wait(.12,()=>f.visible=false);wait(.25+R()*.9,kilat)};kilat();
  const sesi=[[off[0],'Tersangka '+nama+' telah kami amankan.'],[wr[1],'Pak, berapa barang buktinya?'],[off[0],'Masih kami hitung, yang jelas banyak.'],[wr[3],'Apa ada pejabat yang terlibat?'],[off[1],'Kami usut tuntas, tidak pandang bulu.'],[wr[0],'Kapan dilimpahkan ke kejaksaan?'],[off[0],'Secepatnya. Terima kasih.']];
  sesi.forEach(([c,t],i)=>wait(1+i*1.9,()=>bubble(c,t,1.8,c.userData.cop?'':'float',1.6)));
  wait(15,()=>{on=0;items.forEach(q=>{if(q.parent)q.parent.remove(q)});cb&&cb()})}

/* banner HOT NEWS merah di atas layar */
function hotNews(txt){let el=document.getElementById('hotnews');if(!el){el=document.createElement('div');el.id='hotnews';
    el.style.cssText='position:fixed;left:50%;top:64px;transform:translate(-50%,-220%);transition:transform .45s cubic-bezier(.2,1.3,.4,1);z-index:31;background:#c81e1e;color:#fff;border:2.5px solid #1b1b1e;border-radius:12px;box-shadow:4px 5px 0 #1b1b1e;padding:8px 14px;display:flex;gap:10px;align-items:center;max-width:min(92vw,520px);font:700 14px Nunito';
    document.body.appendChild(el)}
  el.innerHTML='';const b=document.createElement('b');b.textContent='🔴 HOT NEWS';b.style.cssText='background:#fff;color:#c81e1e;border-radius:7px;padding:2px 7px;font:700 13px Fredoka;white-space:nowrap';
  const t=document.createElement('span');t.textContent=txt;el.append(b,t);requestAnimationFrame(()=>el.style.transform='translate(-50%,0)');clearTimeout(hotNews.t);hotNews.t=setTimeout(()=>el.style.transform='translate(-50%,-220%)',10000);log('🔴 HOT NEWS: '+txt,'hot')}
