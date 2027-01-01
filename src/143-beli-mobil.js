/* Mafia: Kota Kecil — beli mobil di Showroom & Bengkel Jaya.
   Klik showroom → tombol bulat BELI di atas gedung → pindah ke ruang pajang (adegan THREE terpisah, kota berhenti sementara) → pilih mobil, warna, velg →
   bayar (dompet dulu, sisanya bank) → mobil keluar dari garasi bengkel dengan pemain di dalamnya (MBL.dalam). Mobil jadi kendaraan pemain (me.car).
   Simpanan: S.mobilku=[{id,t,c,v,r,k,j,b,s,n,a,x}] (r = bentuk velg, k = ukuran ring, s = lis ban, j = jenis ban, b = warna ban, n = neon; a = atap Midnight Cruiser, x = aksen Komodo X; mobil lama tanpa r memakai roda bawaannya), S.mobilAktif=id. Kendaraan layanan publik (polisi, ambulans, damkar, bus, angkot, bajaj, truk sampah, jenazah) serta truk boks, truk pasir & mobil lapis baja tidak dijual. */
/* ikon beli bersama (keranjang putih di latar hijau #16a347): dipakai semua tombol beli, mis. 143 & 153 */
window.IKON_BELI='<svg viewBox="586 585 760 760" fill="none" stroke="currentColor" stroke-width="52" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M643 664 743 688 821 1061M763 777H1257a32 32 0 0 1 31 40L1231 1028a37 37 0 0 1-36 33H823a51 51 0 0 0 0 102H1238"/><circle cx="864" cy="1215" r="51"/><circle cx="1146" cy="1215" r="51"/></svg>';
/* GRATIS: 1 = semua mobil 0 rupiah (sementara, buat coba-coba); 0 = kembali ke harga hr */
const MBL={GRATIS:1,dalam:0,sc:{},T:[
 {t:'sedan',nm:'Camar 1600',jn:'Sedan',hr:85,sp:9.5,bw:[0,0],ds:'Irit, lincah, muat sekeluarga.'},
 {t:'suv',nm:'Badak 4x4',jn:'SUV kabin ganda',hr:145,sp:9,bw:[2,1],ds:'Tinggi dan gagah, siap jalan rusak.'},
 {t:'pickup',nm:'Kerbau 1.5',jn:'Pickup',hr:60,sp:8.5,bw:[0,0],ds:'Paling murah, bak belakang lega.'},
 {t:'cruiser',nm:'Midnight Cruiser',jn:'Coupe klasik',hr:275,sp:10.5,bw:[5,0],op:[['Atap','A','a','a']],ds:'Moncong panjang, atap kain, gril krom.'},
 {t:'komodo',nm:'Komodo X',jn:'SUV off-road',hr:420,sp:10,bw:[2,1],op:[['Aksen','X','x','x']],ds:'Ban besar bergerigi, gaya masa depan.'},
 {t:'kalong',nm:'Kalong',jn:'Mobil lapis baja',hr:900,sp:11,bw:[0,1],op:[['Aksen','X','x','x']],ds:'Ban depan kecil, ban belakang ganda besar, bersayap.'},
 {t:'boks',nm:'Banteng Boks',jn:'Truk boks',hr:180,sp:7.5,ds:'Muatan tertutup, aman dari hujan.'},
 {t:'pasir',nm:'Gajah Dump',jn:'Truk pasir',hr:220,sp:7,ds:'Bak besi tebal buat kerja berat.'},
 {t:'baja',nm:'Trenggiling',jn:'Mobil lapis baja',hr:350,sp:7.5,ds:'Bodi baja, dulunya pengangkut uang.'}],
 W:[['Putih','#f4f2ec'],['Hitam','#25262b'],['Silver','#a9b0b7'],['Merah','#c2372c'],['Biru','#2f6db5'],['Hijau','#3f8a5e'],['Kuning','#e3b23c'],['Oranye','#e2702c'],['Ungu','#7b3fc4'],['Pink','#f062a8'],['Hijau stabilo','#a4f72a']],
 /* pilihan semua mobil: bentuk velg, jenis ban, warna ban, neon; tambahan per mobil (op di T: [judul, daftar, kunci SHW, kunci simpanan]): atap, aksen, ban, neon kolong */
 X:[['Oranye','#f08a24'],['Hitam','#25262b'],['Merah','#c2372c'],['Biru','#2f8be0'],['Hijau','#7ac943'],['Putih','#f4f2ec'],['Ungu','#7b3fc4'],['Pink','#f062a8'],['Hijau stabilo','#a4f72a']],
 A:[['Hitam','#15161a'],['Putih','#f1ece0'],['Cokelat','#7a4a2c'],['Merah','#8f1f26'],['Biru','#24406b'],['Krem','#d8c39a'],['Ungu','#7b3fc4'],['Pink','#f062a8'],['Hijau stabilo','#a4f72a']],
 N:[['Hitam','#26221f'],['Putih','#efece5'],['Abu','#7d8085'],['Merah','#a92d26'],['Biru','#2c5a94'],['Ungu','#7b3fc4'],['Pink','#f062a8'],['Hijau stabilo','#a4f72a']],
 L:[['Mati',''],['Biru','#1f8bff'],['Ungu','#8a3dff'],['Pink','#ff3d9e'],['Merah','#ff2a2a'],['Hijau','#1fdc6a'],['Kuning','#ffc21a'],['Putih','#e9f4ff'],['Hijau stabilo','#b6ff1a']],
 /* bentuk velg (04d MBK.VELG), ukuran ring, lis dinding ban & jenis ban; bw di T = bawaan [bentuk, jenis] */
 R:MBK.VELG.map(q=>[q[0],q[1]]),K:[14,15,16,17,18,20].map(n=>['R'+n,n]),G:[['Tanpa',''],['Putih','#f4f2ec'],['Merah','#d8302a'],['Kuning','#ffc21a'],['Biru','#2f8be0'],['Oranye','#f08a24'],['Ungu','#9a55f0'],['Pink','#ff62b4'],['Hijau stabilo','#b6ff1a']],J:[['Aspal','aspal'],['Off-road','offroad']],
 V:[['Silver','#d9d6cf'],['Hitam','#2f3036'],['Putih','#fbfaf6'],['Emas','#d9a441'],['Merah','#c2372c'],['Ungu','#7b3fc4'],['Pink','#f062a8'],['Hijau stabilo','#a4f72a']]};
{const PI=Math.PI,H=PI/2,GL={boks:'truk-boks.glb',pasir:'truk-pasir.glb',baja:'mobil-uang.glb'},jenis=t=>MBL.T.find(q=>q.t===t);
/* truk & lapis baja sudah tidak dijual; modelnya hanya dimuat kalau pemain terlanjur punya */
const JL=MBL.T.filter(q=>!GL[q.t]),muatGL=k=>{if(!GL[k]||k in MBL.sc)return;MBL.sc[k]=null;glbMuat(GL[k],sc=>{sc.updateMatrixWorld(true);MBL.sc[k]=sc})};
/* ---------- velg palang lima (satu geometri per ukuran + warna) ---------- */
const velg=(r,wd,c)=>{const k='vlg'+r.toFixed(3)+'_'+wd.toFixed(3)+c;if(GC[k])return GC[k];const P=[],N=[],C=[],masuk=(g,w,f)=>{g=g.index?g.toNonIndexed():g;if(f)f(g);const p=g.attributes.position.array,n=g.attributes.normal.array,q=new THREE.Color(w);for(let i=0;i<p.length;i++){P.push(p[i]);N.push(n[i])}for(let i=0;i<p.length/3;i++)C.push(q.r,q.g,q.b);g.dispose()};
 masuk(new THREE.CylinderGeometry(r,r,wd,20),'#26221f');masuk(new THREE.CylinderGeometry(r*.68,r*.68,wd+.008,20),'#4a4b50');
 for(const s of[1,-1]){const y=s*(wd/2+.007);masuk(new THREE.RingGeometry(r*.58,r*.72,20),c,g=>{g.rotateX(-s*H);g.translate(0,y,0)});
  for(let i=0;i<5;i++)masuk(new THREE.BoxGeometry(r*.52,.014,r*.17),c,g=>{g.translate(r*.36,0,0);g.rotateY(i*PI*.4+.3);g.translate(0,y-s*.002,0)});
  masuk(new THREE.CylinderGeometry(r*.17,r*.17,.02,10),c,g=>g.translate(0,y,0));masuk(new THREE.CylinderGeometry(r*.07,r*.07,.03,8),'#5d5a55',g=>g.translate(0,y,0))}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return GC[k]=g};
/* ---------- rakit mobil: jenis, warna, velg ---------- */
const dariGlb=(t,c)=>{muatGL(t);const sc=MBL.sc[t];if(!sc)return null;const g=new THREE.Group(),isi=new THREE.Group(),K=sc.clone(true),buang=[],BD=t==='baja'?/navy|nila/:/busA/,TL=t==='boks'?/navy|emas/:t==='pasir'?/tinta/:/tulisan/;isi.userData.keep=1;isi.userData.inkAll=1;g.add(isi);g.userData.wheels=[];
 K.traverse(o=>{if(!o.isMesh)return;const s=glbSimpul(o,K),n=o.material.name;if(TL.test(n)||/^(roda|Rotator|Karung)/.test(s)){buang.push(o);return}
  if(t!=='baja'&&/hitam|logam|kuning$/.test(n)){/* roda bawaan dibuang, diganti roda berputar */const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone(),p=q.attributes.position,I=[];for(let i=0;i<p.count;i+=3){let roda=true;for(let j=0;j<3;j++)if(p.getY(i+j)>.37||Math.abs(p.getX(i+j))<.285)roda=false;if(!roda)I.push(i,i+1,i+2)}if(!I.length){buang.push(o);return}q.setIndex(I);o.geometry=q.toNonIndexed()}
  if(BD.test(n)){o.material=o.material.clone();o.material.color.set(c).convertSRGBToLinear()}});
 buang.forEach(o=>o.parent.remove(o));K.updateMatrixWorld(true);glbPasang(K,isi,undefined,/lampu|kaca/);
 const Z=t==='boks'?[.82,-.75]:t==='pasir'?[.82,-.55,-.92]:[.8,-.72],r=t==='baja'?.19:.18;for(const z of Z)for(const x of[-.385,.385])wheel(g,x,z,r,.155);Object.assign(g.userData,{len:t==='baja'?2.6:2.5,hw:.5,tinggi:1.4});return g};
/* ---------- Midnight Cruiser: atap, ban, neon kolong ---------- */
/* neon: hanya cahaya yang jatuh ke aspal tepat di bawah mobil (1 mesh); sumber lampunya tidak terlihat. Bahan dibagi per warna */
const NEO={},neon=(g,c)=>{if(!NEO.g){const cv=document.createElement('canvas');cv.width=64;cv.height=128;const x=cv.getContext('2d'),I=x.createImageData(64,128);for(let j=0;j<128;j++)for(let i=0;i<64;i++){const u=Math.max(0,Math.abs(i-31.5)/31.5-.12)/.88,v=Math.max(0,Math.abs(j-63.5)/63.5-.42)/.58,d=Math.min(1,Math.hypot(u,v)),k=(j*64+i)*4;I.data[k]=I.data[k+1]=I.data[k+2]=255;I.data[k+3]=Math.round(255*(1-d)*(1-d)*(1+2*d))}x.putImageData(I,0,0);NEO.t=new THREE.CanvasTexture(cv);
  NEO.g=new THREE.PlaneGeometry(1.9,3.1);NEO.g.rotateX(-H);NEO.g.userData.shared=1;}
 const m=NEO[c]||(NEO[c]=new THREE.MeshBasicMaterial({color:c,map:NEO.t,transparent:true,opacity:.74,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.userData.shared=1;
 const k=new THREE.Mesh(NEO.g,m);k.position.y=.006;k.renderOrder=2;k.userData.keep=k.userData.neon=1;g.add(k)};
/* sorot lampu depan di aspal, menyala malam hari (bahan LMP_SOROT, 71) */
const sorot=g=>{if(!GC.crSorot){const P=[],U=[];for(const x of[-.42,.42])for(const[u,v]of[[0,0],[1,1],[1,0],[0,0],[0,1],[1,1]]){P.push(x+(u-.5)*1.3,.03,1.2+v*2.5);U.push(u,v)}const q=GC.crSorot=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(U,2))}
 if(typeof GLOWT!=='undefined'&&!LMP_SOROT.map){LMP_SOROT.map=GLOWT;LMP_SOROT.needsUpdate=true}const s=new THREE.Mesh(GC.crSorot,LMP_SOROT);s.renderOrder=2;s.userData.keep=s.userData.sorot=1;g.add(s)};
const cruiser=(c,X)=>{const g=new THREE.Group();g.userData.wheels=[];Object.assign(g.userData,{len:2.26,hw:.5});MBK.pasang(g,'cruiser',c,{atap:X.a||'#15161a'});sorot(g);return g};
const komodo=(c,X)=>{const g=new THREE.Group();g.userData.wheels=[];Object.assign(g.userData,{len:2.24,hw:.5});MBK.pasang(g,'komodo',c,{atap:X.x||'#f08a24'});sorot(g);return g};
const kalong=(c,X)=>{const g=new THREE.Group();g.userData.wheels=[];Object.assign(g.userData,{len:2.3,hw:.53});MBK.pasang(g,'kalong',c,{atap:X.x||'#f08a24'});sorot(g);return g};
function mobilBeli(t,c,v,no,X={}){const R0=Math.random;let s=(no||1)*7919;Math.random=()=>(s=(s*16807)%2147483647)/2147483647;/* plat & hiasan tetap sama untuk mobil yang sama */let g;const v0=VCOL;
 try{if(GL[t])g=dariGlb(t,c);else if(t==='cruiser')g=cruiser(c,X);else if(t==='komodo')g=komodo(c,X);else if(t==='kalong')g=kalong(c,X);else{VCOL=c;g=vehicle(t)}}finally{VCOL=v0;Math.random=R0}if(!g)return null;if(X.n)neon(g,X.n);
 for(const w of g.userData.wheels){const rd=w.userData.rd;if(rd&&X.r){w.geometry=MBK.rodaGeoX(rd[0],rd[1],v,X.b||'#26221f',X.r,X.j,t==='komodo'||t==='kalong'?X.x||'#f08a24':'',X.k||17,X.s||'',rd[3]);continue}if(rd&&t==='komodo'){w.geometry=MBK.rodaGeoK(rd[0],rd[1],v,X.b||'#26221f',X.x||'#f08a24');continue}if(rd&&t==='cruiser'){w.geometry=MBK.rodaGeoC(rd[0],rd[1],v,X.b||'#26221f');continue}if(rd){w.geometry=MBK.rodaGeo(rd[0],rd[1],v,rd[2]);continue}const b=w.geometry.boundingBox||(w.geometry.computeBoundingBox(),w.geometry.boundingBox),r=w.position.y;w.geometry=velg(r,b.max.y-b.min.y-.03,v)}
 g.userData.vtype=t;g.userData.milik=1;g.traverse(o=>{if(o.isMesh)o.raycast=()=>{}});return g}
const buangMobil=g=>{if(!g)return;if(g.parent)g.parent.remove(g);const tetap=new Set(Object.values(GC));g.traverse(o=>{if(o.isMesh&&!tetap.has(o.geometry)&&!o.geometry.userData.shared)o.geometry.dispose()})};
/* ---------- kendaraan pemain ---------- */
const punya=()=>(S.mobilku||[]).find(q=>q.id===S.mobilAktif);
const pasangCar=(k,o)=>{if(me.car&&me.car.o!==o&&!window.NYT)world.remove(me.car.o);if(window.NYT)NYT.buang(k.id);/* mobil lain tetap di tempat parkirnya (145) */return me.car={o,role:'beli',beli:k.id,sp:jenis(k.t).sp}};
{const m0=myVeh;myVeh=function(){const k=punya();if(!k||!me.o)return m0.apply(this,arguments);if(me.car&&me.car.beli===k.id&&me.car.o.parent)return me.car;const o=mobilBeli(k.t,k.c,k.v,k.id,k);if(!o)return m0.apply(this,arguments);
 const P=me.o.position,n=nearestOnEdge(P.x,P.z),q=n.e.pts[n.i],dx=P.x-q[0],dz=P.z-q[1],l=Math.hypot(dx,dz)||1;o.position.set(q[0]+dx/l*1.6,.04,q[1]+dz/l*1.6);o.rotation.y=Math.atan2(-dz,dx);world.add(o);return pasangCar(k,o)}}
/* pemain masih duduk di mobil barunya: perintah berikutnya langsung menyetir (tidak perlu jalan ke pintu dulu) */
const turun=()=>{if(!MBL.dalam)return;if(window.NYT){NYT.turun();return}MBL.dalam=0;const c=me.car&&me.car.o;if(!me.o)return;if(c&&c.parent){const y=c.rotation.y;me.o.position.set(c.position.x+Math.cos(y)*.9,.04,c.position.z-Math.sin(y)*.9);me.o.rotation.y=y}me.o.visible=true;if(c&&cam.follow===c)cam.follow=me.o};
{const w0=walkTo;walkTo=function(x,z,done,force){if(MBL.dalam&&!me.busy)return driveTo(x,z,done);return w0.apply(this,arguments)}}
{const d0=driveTo;driveTo=function(){turun();return d0.apply(this,arguments)}}
{const f0=walkFoot;walkFoot=function(){if(MBL.dalam)turun();return f0.apply(this,arguments)}}
{const p0=pemainMotorKe;pemainMotorKe=function(){turun();return p0.apply(this,arguments)}}
{const k0=makeMe;makeMe=function(){turun();return k0.apply(this,arguments)}}
/* ---------- keluar dari garasi ---------- */
const gedung=()=>B.find(b=>b.kind==='show'&&b.lot&&b.g&&!b.gone);
function keluarGarasi(k){const sh=gedung(),v=mobilBeli(k.t,k.c,k.v,k.id,k);if(!sh||!v)return false;const L=(sh.svcBays||[]).filter(q=>!q.lock&&!GRS[q.x.toFixed(3)]),q=L.find(q=>!q.busy&&!q.v)||L.find(q=>!q.busy),x=q?q.x:sh.bays3[2],fz=-sh.d/2+sh.bd,bz=-sh.d/2+sh.bd/2;
 if(q){if(q.v){PARKV.delete(q.v);world.remove(q.v);q.v=null}q.lock=1}
 /* truk lebih tinggi dari pintu bay: mulai dari depan garasi */const luar=!q||v.userData.tinggi>1.05,A=LW(sh,x,luar?fz+1.5:bz+.1),D=LW(sh,x,fz+1.1),G=LW(sh,x,sh.d/2+.6),mid=LW(sh,x+(x<0?1.2:-1.2),fz+1.8),n=nearestOnEdge(G[0],G[1]),r=n.e.pts[n.i];
 v.position.set(A[0],.04,A[1]);v.rotation.y=sh.ry||0;world.add(v);pasangCar(k,v);turun();me.busy=1;me.o.visible=false;me.o.position.set(A[0],.04,A[1]);cam.follow=v;cam.t.set(A[0],0,A[1]);cam.dist=Math.min(cam.dist,20);
 /* ikut jalan beberapa meter searah lalu lintas, lalu berhenti menunggu perintah */
 let P=[];for(const t of['S1','S2','C4','N1']){if(!Array.isArray(ND[t])||Math.hypot(ND[t][0]-r[0],ND[t][1]-r[1])<10)continue;const Q=routeV(r[0],r[1],ND[t][0],ND[t][1]);if(Q&&Q.length>2){let s=0;P=[Q[0]];for(let i=1;i<Q.length&&s<8;i++){s+=Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]);P.push(Q[i])}break}}if(!P.length)P=[r];
 wait(.7,()=>{bubble(v,'Brrm… mobil baru!',1.8,'ok',1.7);mover(v,[A,...(luar?[]:[D]),mid,G,...P],4.5,.6,()=>{if(me.car&&me.car.o===v){me.o.position.set(v.position.x,.04,v.position.z);me.busy=0;MBL.dalam=1;cam.follow=v;bubble(v,'Tap peta buat jalan',2.4,'',1.7)}});if(q)wait(4,()=>{q.lock=0})});return true}
/* ---------- ruang pajang ---------- */
const SHW=MBL.SHW={buka:0,i:0,c:0,v:0,a:0,n:0,l:0,x:0,r:0,j:0,k:3,s:0,az:.7,el:.2,z:1,auto:1};let UI=null,TB=null,LY=null;
const harga=J=>MBL.GRATIS?0:J.hr;const DW=()=>[...(S.mobilku||[])],uang=()=>S.wallet+S.bank;
const BNR=new THREE.TextureLoader().load('tex/banner-showroom.jpg',t=>{t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())},undefined,()=>console.warn('[showroom] banner tidak terbaca'));
function ruang(){if(SHW.sc)return;const sc=SHW.sc=new THREE.Scene();sc.background=new THREE.Color('#2a2c31');sc.fog=new THREE.Fog(0x2a2c31,120,230);SHW.cam=new THREE.PerspectiveCamera(32,1,.1,60);
 const hm=new THREE.HemisphereLight(0xfff6e8,0x9a948a,.82),sn=new THREE.DirectionalLight(0xfff3dc,.62);sn.position.set(3.2,7,4.5);sn.castShadow=true;sn.shadow.mapSize.set(1024,1024);Object.assign(sn.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:1,far:16});sn.shadow.bias=-.0008;sn.shadow.normalBias=.02;sc.add(hm,sn,sn.target);
 const g=new THREE.Group(),n={edge:false},nn={edge:false,cs:false},ZB=-4.4,XL=-6.2,XR=6.2,TG=3.5;
 /* dinding belakang: panel abu tua, lis merah, papan nama */
 box(g,12.8,TG,.2,'#43474e',0,0,ZB,nn);for(let i=-3;i<=3;i++)box(g,.05,TG-.5,.04,'#363a40',i*1.75,.25,ZB+.12,nn);box(g,12.6,.25,.06,'#c8302a',0,0,ZB+.13,nn);box(g,12.6,.09,.06,'#c8302a',0,2.95,ZB+.13,nn);
 /* banner Showroom Jaya (gambar pemilik, 3:1) */box(g,6.42,2.16,.1,'#1f2124',0,.54,ZB+.17,nn);{const m=new THREE.Mesh(new THREE.PlaneGeometry(6.3,2.1),new THREE.MeshBasicMaterial({map:BNR}));m.position.set(0,1.62,ZB+.235);m.userData.keep=1;g.add(m)}
 /* kiri: rak velg */
 box(g,.2,TG,9,'#565b63',XL,0,0,nn);for(const y of[.75,1.65,2.55]){box(g,.42,.06,3.4,'#2b2d31',XL+.3,y-.3,-2.2,nn);[-3.4,-2.6,-1.8,-1].forEach((z,i)=>{const m=add(velg(.27,.16,MBL.V[(i+Math.round(y*2))%5][1]),vmat('t|{}|0|0',M('#26221f')),g,XL+.34,y,z,{rz:H,edge:false,cs:false});m.userData.keep=1})}
 /* kanan: kaca besar ke jalan */
 for(const z of[-4.3,-2.2,-.1,2,4.1])box(g,.16,TG,.14,'#2b2d31',XR,0,z,nn);box(g,.18,.3,9,'#2b2d31',XR,0,0,nn);box(g,.18,.35,9,'#2b2d31',XR,TG-.35,0,nn);
 {const lt=new THREE.Mesh(new THREE.PlaneGeometry(15,8),new THREE.MeshBasicMaterial({color:'#bfe3ee'}));lt.position.set(XR+3.6,2.5,0);lt.rotation.y=-H;lt.userData.keep=1;g.add(lt);SHW.langit=lt.material;box(g,3.4,.05,14,'#7b766f',XR+1.8,-.08,0,nn);box(g,.5,.12,14,'#d9cfbb',XR+3.1,-.05,0,nn);
  [[-4.6,1.9,'#e9c39a','#a9523b'],[-2.5,2.6,'#d6e2ea','#6b7f8c'],[-.4,1.7,'#f1e4c6','#c2412f'],[1.7,2.3,'#cfe0c9','#3f8a5e'],[3.9,1.8,'#efd9d0','#8a5a35']].forEach(([z,h,c,a])=>{box(g,.3,h,1.9,c,XR+3.4,0,z,nn);box(g,.4,.2,2,a,XR+3.36,h,z,nn);for(const y of[.6,1.3])for(const d of[-.5,.5])if(y<h-.3)box(g,.04,.36,.4,'#5d8296',XR+3.23,y,z+d,nn)})}
 /* plafon + lampu panjang */
 box(g,12.8,.14,9,'#33363c',0,TG,0,nn);for(const x of[-2.4,0,2.4]){box(g,.3,.09,6,'#1f2124',x,TG-.1,-.6,nn);add(BX(.2,.03,5.8),glow('#fff3d6'),g,x,TG-.12,-.6,nn)}
 /* meja sales, sofa, tanaman */
 box(g,1.9,.78,.6,'#2b2d31',4.1,0,-3.3,n);box(g,2,.07,.72,'#e8e2d6',4.1,.78,-3.3,n);box(g,1.9,.12,.03,'#c8302a',4.1,.5,-2.98,nn);box(g,.5,.34,.04,'#1f2124',3.75,.9,-3.35,n);box(g,.2,.05,.14,'#1f2124',3.75,.85,-3.35,n);box(g,.4,.03,.28,'#fbf7ee',4.5,.85,-3.2,nn);
 box(g,1.9,.3,.72,'#a94f2c',-3.7,.1,-3.6,n);box(g,1.9,.5,.2,'#94431f',-3.7,.35,-3.9,n);for(const s of[-1,1])box(g,.2,.45,.72,'#94431f',-3.7+s*.95,.1,-3.6,n);
 for(const[x,z]of[[-5.4,-3.8],[2.6,-3.9],[5.5,-3.9]]){add(CYL(.24,.18,.42,10),'#e8e2d6',g,x,.21,z,n);for(let i=0;i<7;i++){const a=i*.9;add(CONE(.12,.85,5),i%2?'#3f8a5e':'#56a56b',g,x+Math.cos(a)*.16,.78+(i%3)*.08,z+Math.sin(a)*.16,{rx:Math.sin(a)*.42,rz:-Math.cos(a)*.42,edge:false})}}
 g.userData.inkAll=1;mergeGroup(g);g.traverse(o=>{o.castShadow=false});sc.add(g);/* ruangan tidak menjatuhkan bayangan: plafon menutup lampu utama */
 {const p=person({shirt:'#c8302a',pants:'#23262c'});p.position.set(4.1,0,-3.85);p.scale.setScalar(1.5);sc.add(p)}
 /* lantai mengilap: tembus tipis, pantulan = salinan mobil terbalik di bawahnya */
 {const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d');c.fillStyle='#efece5';c.fillRect(0,0,128,128);c.fillStyle='#e4e0d7';c.fillRect(0,0,64,64);c.fillRect(64,64,64,64);c.strokeStyle='#cbc6bb';c.lineWidth=2;c.strokeRect(0,0,64,64);c.strokeRect(64,64,64,64);const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(7,9);t.anisotropy=8;
  const f=new THREE.Mesh(new THREE.PlaneGeometry(12.6,16.2),new THREE.MeshToonMaterial({map:t,gradientMap:gm,transparent:true,opacity:.8}));f.rotation.x=-H;f.position.z=3.6;f.receiveShadow=true;f.renderOrder=1;sc.add(f)}
 /* gelang cahaya & kolam lampu */
 const cc=new THREE.MeshBasicMaterial({color:'#ffd98f'}),R=new THREE.Mesh(new THREE.RingGeometry(1.86,1.92,64),cc);R.rotation.x=-H;R.position.y=.012;R.renderOrder=2;sc.add(R);
 const cb=document.createElement('canvas');cb.width=4;cb.height=64;{const c=cb.getContext('2d'),G=c.createLinearGradient(0,0,0,64);G.addColorStop(0,'rgba(255,240,205,.55)');G.addColorStop(1,'rgba(255,240,205,0)');c.fillStyle=G;c.fillRect(0,0,4,64)}
 const cm=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cb),transparent:true,opacity:.3,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
 for(const x of[-2.4,0,2.4]){const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute([x-.12,TG-.12,-1.6,x+.12,TG-.12,-1.6,x+1.1,0,-1.6,x-1.1,0,-1.6],3));q.setAttribute('uv',new THREE.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));q.setIndex([0,2,1,0,3,2]);const m=new THREE.Mesh(q,cm);m.renderOrder=3;sc.add(m)}
 SHW.meja=new THREE.Group();sc.add(SHW.meja);SHW.pantul=new THREE.Group();SHW.pantul.scale.y=-1;sc.add(SHW.pantul)}
/* pilihan tambahan yang ikut tersimpan di S.mobilku: r = bentuk velg, k = ring, j = jenis ban, b = warna ban, s = lis ban, n = neon, a = atap, x = aksen */
const OPA=[['Bentuk velg','R','r','r'],['Ukuran ring','K','k','k'],['Jenis ban','J','j','j'],['Warna ban','N','n','b'],['Lis roda','G','s','s']],OPZ=[['Neon kolong','L','l','n']],opsi=J=>[...OPA,...J.op||[],...OPZ],bawaan=()=>{const b=MBL.T[SHW.i].bw;if(b)[SHW.r,SHW.j]=b};
const pilX=()=>{const o={};for(const[,K,k,q]of opsi(MBL.T[SHW.i]))o[q]=MBL[K][SHW[k]][1];return o};
function pajang(){const J=MBL.T[SHW.i],g=mobilBeli(J.t,MBL.W[SHW.c][1],MBL.V[SHW.v][1],SHW.i+3,pilX());if(g)g.traverse(o=>{if(o.userData.sorot)o.visible=false});if(SHW.m){SHW.pantul.clear();buangMobil(SHW.m)}SHW.m=g;if(!g)return;SHW.meja.add(g);const b=g.clone(true);b.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=false});SHW.pantul.add(b);isiUI()}
/* ---------- tampilan ---------- */
{const s=document.createElement('style');s.textContent=`
#shwB{position:fixed;left:0;top:0;width:74px;height:74px;margin:-37px 0 0 -37px;border-radius:50%;padding:0;display:none;place-items:center;align-content:center;background:#16a347;color:#fff;border:3px solid var(--line);box-shadow:0 4px 0 var(--line);line-height:1;z-index:7}
#shwB.on{display:grid}#shwB svg{width:42px;height:42px}
#shwF{position:fixed;inset:0;background:#17120f;opacity:0;pointer-events:none;transition:opacity .35s;z-index:90}#shwF.on{opacity:1;pointer-events:auto}
body.shw>*:not(canvas):not(#shw):not(#shwF),body.shw>*:not(#shw):not(#shwF) *{visibility:hidden!important}
#shw{position:fixed;inset:0;z-index:80;display:none;touch-action:none;cursor:grab}body.shw #shw{display:block}
#shwT{position:absolute;left:22px;bottom:18px;color:var(--ink);pointer-events:none}#shwT h2{font-size:40px;font-weight:600}#shwT p{margin:4px 0 0;font-size:15px;color:var(--soft);max-width:34ch}
#shwX{position:absolute;top:16px;right:16px;z-index:2}
.shwN{position:absolute;top:50%;width:52px;height:52px;border-radius:50%;padding:0;font-size:24px;line-height:1;background:var(--paper)}#shwP{left:16px}#shwNx{right:336px}
#shwK{position:absolute;right:16px;top:76px;width:304px;max-height:calc(100% - 92px);overflow-y:auto;background:var(--paper);border:2px solid var(--line);border-radius:14px;padding:14px 16px;cursor:default}
#shwK h3{font-size:15px;margin:12px 0 7px}#shwK h3:first-child{margin-top:0}#shwK h3 span{font-family:Nunito,sans-serif;font-weight:700;font-size:13px;color:var(--soft);margin-left:6px}
.shwS{display:flex;flex-wrap:wrap;gap:9px}.shwS button{width:34px;height:34px;border-radius:50%;padding:0;box-shadow:none}.shwS button.on{outline:3px solid var(--terra);outline-offset:2px}.shwS svg{display:block;width:100%;height:100%}#shwK .shwJ{display:grid;grid-template-columns:1fr 1fr;gap:6px}#shwK .shwJ.tiga{grid-template-columns:repeat(6,1fr);gap:4px}#shwK .shwJ button{width:auto;height:auto;border-radius:10px;padding:7px 4px;font-size:13px}#shwK .shwJ.tiga button{padding:7px 0}#shwK .shwJ button.on{outline:0;background:var(--ink);color:var(--paper)}
#shwK .byr{position:sticky;bottom:-14px;background:var(--paper);margin:0 -16px;padding:1px 16px 14px;border-top:2px solid var(--line);margin-top:14px}#shwK .byr .hrg{margin-top:8px}
#shwD{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}#shwD button{padding:6px 4px;font-size:12px;box-shadow:none}
#shwK .hrg{font-family:Fredoka,sans-serif;font-size:25px;margin-top:14px}#shwBl{width:100%;padding:11px;font-size:16px;margin-top:8px}#shwK .shwG button{width:100%;margin-top:6px;text-align:left}
@media(max-width:760px){#shw{background:linear-gradient(#1f2124 0,#1f2124 74px,rgba(31,33,36,0) 104px)}#shwT{left:14px;top:12px;bottom:auto;right:110px;color:#fff8ee}#shwT h2{font-size:27px}#shwT p{font-size:13px;color:#e9dcc4;max-width:26ch}#shwK{left:10px;right:10px;width:auto;top:auto;bottom:10px;max-height:46vh;padding:10px 12px}.shwN{top:32%;width:44px;height:44px}#shwNx{right:10px}#shwP{left:10px}#shwK h3{margin:8px 0 5px}#shwK .hrg{font-size:20px;margin-top:8px}#shwK .byr{bottom:-10px;margin:8px -12px 0;padding:1px 12px 10px}}`;document.head.appendChild(s);
 const mk=(t,id,p)=>{const e=document.createElement(t);e.id=id;if(t==='button')e.type='button';(p||document.body).appendChild(e);return e};
 TB=mk('button','shwB');TB.setAttribute('aria-label','Beli mobil');TB.innerHTML=IKON_BELI;TB.onclick=()=>masuk();
 LY=mk('div','shwF');UI=mk('div','shw')}
const WRN=c=>c==='lis'?'radial-gradient(circle,#26221f 0 32%,#f4f2ec 34% 60%,#26221f 62%)':c||'linear-gradient(45deg,#fbfaf6 46%,#c2372c 47% 53%,#fbfaf6 54%)';
const btnS=(L,k,j)=>L.map(([n,c],i)=>`<button type="button" data-${k}="${i}" class="${i===j?'on':''}" style="background:${WRN(c)}" title="${n}" aria-label="${n}" aria-pressed="${i===j}"></button>`).join('');
/* tombol bentuk velg: digambar dari bentuk 3D-nya */
const btnR=j=>MBK.VELG.map(([n,,f],i)=>`<button type="button" data-r="${i}" class="${i===j?'on':''}" title="${n}" aria-label="${n}" aria-pressed="${i===j}"><svg viewBox="-1.3 -1.3 2.6 2.6" aria-hidden="true"><circle r="1.28" fill="#26221f"/><circle r="1" fill="none" stroke="#e8e5de" stroke-width=".13"/>${f().map(([,k,P])=>`<polygon fill="${k==='c'?'#e8e5de':'#26221f'}" points="${P.map(p=>p.map(q=>q.toFixed(2))).join(' ')}"/>`).join('')}<circle r=".23" fill="#bdb9b0"/></svg></button>`).join('');
const btnJ=(L,k,j)=>L.map(([n],i)=>`<button type="button" data-${k}="${i}" class="${i===j?'on':''}" aria-pressed="${i===j}">${n}</button>`).join('');
function isiUI(){const J=MBL.T[SHW.i],cukup=uang()>=harga(J),G=DW(),pos=UI.querySelector('#shwK'),y=pos?pos.scrollTop:0;
 UI.innerHTML=`<div id="shwT"><h2>${J.nm}</h2><p>${J.jn}. ${J.ds}</p></div><button type="button" id="shwX">Keluar</button><button type="button" class="shwN" id="shwP" aria-label="Mobil sebelumnya">‹</button><button type="button" class="shwN" id="shwNx" aria-label="Mobil berikutnya">›</button>
 <div id="shwK"><h3>Mobil</h3><div id="shwD">${JL.map((q,i)=>`<button type="button" data-m="${i}" class="${i===SHW.i?'on':''}">${q.nm}</button>`).join('')}</div>
 <h3>Warna mobil<span>${MBL.W[SHW.c][0]}</span></h3><div class="shwS">${btnS(MBL.W,'c',SHW.c)}</div><h3>Warna velg<span>${MBL.V[SHW.v][0]}</span></h3><div class="shwS">${btnS(MBL.V,'v',SHW.v)}</div>
 ${opsi(J).map(([h,K,k])=>`<h3>${h}<span>${MBL[K][SHW[k]][0]}</span></h3><div class="shwS${K==='J'?' shwJ':K==='K'?' shwJ tiga':''}">${K==='R'?btnR(SHW.r):K==='J'||K==='K'?btnJ(MBL[K],k,SHW[k]):btnS(MBL[K],k,SHW[k])}</div>`).join('')}
 <div class="byr"><div class="hrg">${harga(J)?jt(J.hr):'Rp 0'}</div><div class="sub">Uangmu ${jt(uang())} (dompet + bank)</div><button type="button" class="main" id="shwBl" ${cukup?'':'disabled'}>${cukup?'Beli dan bawa pulang':'Uang kurang '+jt(harga(J)-uang())}</button></div>
 ${G.length?`<h3>Mobilmu</h3><div class="shwG">${G.map(k=>`<button type="button" data-g="${k.id}">${jenis(k.t).nm} ${(MBL.W.find(w=>w[1]===k.c)||['',''])[0].toLowerCase()}${k.id===S.mobilAktif?' (dipakai)':''} · bawa</button>`).join('')}</div>`:''}</div>`;
 UI.querySelector('#shwK').scrollTop=y}
const ganti=d=>{SHW.i=(SHW.i+d+JL.length)%JL.length;bawaan();SHW.auto=1;pajang()};
UI.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||SHW.sibuk||b.disabled)return;const D=b.dataset;if(b.id==='shwX')tutup();else if(b.id==='shwP')ganti(-1);else if(b.id==='shwNx')ganti(1);else if(b.id==='shwBl')beli();else if(D.m!==undefined){SHW.i=+D.m;bawaan();pajang()}else if(D.c!==undefined){SHW.c=+D.c;pajang()}else if(D.v!==undefined){SHW.v=+D.v;pajang()}else if(D.a!==undefined||D.n!==undefined||D.l!==undefined||D.x!==undefined||D.r!==undefined||D.j!==undefined||D.k!==undefined||D.s!==undefined){const k=['a','n','l','x','r','j','k','s'].find(q=>D[q]!==undefined);SHW[k]=+D[k];if(k==='l'&&SHW.l)SHW.el=Math.min(SHW.el,.2);pajang()}else if(D.g!==undefined){const k=DW().find(q=>q.id===+D.g);if(k)bawa(k)}});
{let p=null;UI.addEventListener('pointerdown',e=>{if(e.target!==UI&&!e.target.closest('#shwT'))return;p=[e.clientX,e.clientY];UI.setPointerCapture(e.pointerId);SHW.auto=0});UI.addEventListener('pointermove',e=>{if(!p)return;SHW.az+=(e.clientX-p[0])*.009;SHW.el=Math.max(.06,Math.min(.5,SHW.el+(e.clientY-p[1])*.004));p=[e.clientX,e.clientY]});for(const t of['pointerup','pointercancel'])UI.addEventListener(t,()=>{p=null});
 UI.addEventListener('wheel',e=>{if(e.target.closest('#shwK'))return;SHW.z=Math.max(.7,Math.min(1.15,SHW.z*Math.exp(e.deltaY*.0008)))},{passive:true})}
addEventListener('keydown',e=>{if(!SHW.buka)return;e.stopImmediatePropagation();if(SHW.sibuk)return;if(e.key==='Escape')tutup();else if(e.key==='ArrowRight')ganti(1);else if(e.key==='ArrowLeft')ganti(-1)},true);
const gelap=f=>{SHW.sibuk=1;LY.classList.add('on');setTimeout(()=>{try{f()}catch(e){console.error('[showroom]',e)}setTimeout(()=>{LY.classList.remove('on');SHW.sibuk=0},120)},380)};
function masuk(){if(SHW.sibuk||SHW.buka||!S.role)return;if(!me.o||me.busy||S.jailed){toast('🚗','Showroom Jaya','Kamu masih sibuk. Selesaikan dulu urusanmu.');return}
 const b=gedung();if(b){cam.follow=null;const t0=cam.t.clone(),d0=cam.dist,x=LW(b,-b.w/2+b.gl/2,0);SHW.kam=d0;tween(.45,k=>{cam.t.x=t0.x+(x[0]-t0.x)*k;cam.t.z=t0.z+(x[1]-t0.z)*k;cam.dist=d0+(Math.min(d0,14)-d0)*k},()=>{})}
 setTimeout(()=>gelap(()=>{ruang();closePanel();S.paused=true;SHW.buka=1;document.body.classList.add('shw');SHW.az=.7;SHW.auto=1;SHW.langit.color.set(HOUR>=6&&HOUR<18?'#bfe3ee':'#1c2745');if(MBL.T[SHW.i])pajang()}),250)}
const lepas=()=>{SHW.buka=0;S.paused=false;document.body.classList.remove('shw');SHW.pantul.clear();buangMobil(SHW.m);SHW.m=null;inkK();renderer.shadowMap.needsUpdate=true;cam.dist=SHW.kam||cam.dist};
function tutup(){gelap(()=>{lepas();cam.follow=MBL.dalam&&me.car?me.car.o:me.o})}
function bawa(k){gelap(()=>{lepas();S.mobilAktif=k.id;if(!keluarGarasi(k)){cam.follow=me.o;log('Garasi showroom sedang tidak bisa dipakai.','hot')}render()})}
function beli(){const J=MBL.T[SHW.i];const hr=harga(J);if(uang()<hr)return;const d=Math.min(S.wallet,hr);S.wallet-=d;S.bank-=hr-d;const L=S.mobilku=S.mobilku||[],k={id:L.reduce((a,q)=>Math.max(a,q.id),0)+1,t:J.t,c:MBL.W[SHW.c][1],v:MBL.V[SHW.v][1],...pilX()};L.push(k);
 log('Kamu membeli '+J.nm+' '+MBL.W[SHW.c][0].toLowerCase()+(hr?' seharga '+jt(hr):' gratis')+'.','ok');bawa(k)}
Object.assign(MBL,{JL,mobilBeli,masuk,tutup,beli,bawa,pajang,keluarGarasi,turun,ruang});
/* ---------- gambar ---------- */
const _p=new THREE.Vector3();
function gambarRuang(dt){if(SHW.auto)SHW.az+=dt*.35;const w=innerWidth,h=innerHeight,k=SHW.cam,J=SHW.m?SHW.m.userData.len||2:2,kecil=w<=760,A=w/h;SHW.meja.rotation.y=SHW.az;SHW.pantul.children.forEach(o=>{o.rotation.y=SHW.az});
 k.aspect=A;const d=(3.9+J*.95)*SHW.z*(kecil?1.25:1),y=SHW.m&&SHW.m.userData.tinggi?.62:.42;k.position.set(0,y+Math.sin(SHW.el)*d,Math.cos(SHW.el)*d);k.lookAt(0,y,0);k.setViewOffset(w,h,kecil?0:160,kecil?h*.17:0,w,h);k.updateProjectionMatrix();INK.uniforms.k.value=1.9*2*Math.tan(k.fov*PI/360)/Math.max(400,h);renderer.shadowMap.needsUpdate=true;renderer.render(SHW.sc,k)}
{const l0=loop;loop=function(now){if(!SHW.buka){const r=l0.apply(this,arguments);try{const b=selB,on=!!(S.role&&b&&b.kind==='show'&&b.lot&&!selA&&!SHW.sibuk);if(on){_p.set(b.x,(b.top||2.6)+1.6,b.z).project(camera);const m=48;TB.style.transform='translate('+Math.round(Math.max(m,Math.min(innerWidth-m,(_p.x+1)/2*innerWidth)))+'px,'+Math.round(Math.max(m+60,Math.min(innerHeight-m,(1-_p.y)/2*innerHeight)))+'px)'}if(on!==!!SHW.tb){SHW.tb=on;TB.classList.toggle('on',on)}}catch(e){}return r}
 requestAnimationFrame(loop);try{const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;gambarRuang(dt)}catch(e){console.error(e);lepas();cam.follow=me.o}}}}
