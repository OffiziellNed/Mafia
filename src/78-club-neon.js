/* Mafia: Kota Kecil — Club Neon Biru dibangun ulang: "restoran" di depan, tempat dugem di belakang & lantai atas, plus parkiran.
   Acuan: Downloads\club-neon-biru-konsep-1/2.png.
   - Depan (lantai dasar, setengah depan): restoran krem — jendela hangat, pintu kaca, kanopi kayu, papan "NEON BIRU" neon biru, papan menu, pot tanaman.
   - Belakang + lantai atas: blok gelap club — jendela ungu, strip neon cyan/magenta, logo di dinding samping kanan,
     pintu samping "MASUK" (gang kanan) + tanda 18+ + tali antre, AC & cerobong di atap, sinar laser ungu dari atap (malam saja, menyapu pelan).
   - Kaca (jendela restoran, pintu, jendela club): tekstur gaya cel — pita bayangan bawah, dua garis kilap miring, tepi gelap.
   - Parkiran di samping kiri (lahan kosong ke arah simpang): aspal = bahan & tekstur jalan raya (M2 #7b766f, 35-aspal) setinggi apron garasi + apron masuk menyambung ke badan jalan, garis petak,
     pagar besi rendah kiri-belakang-kanan (depan terbuka), rambu P, tiang lampu model lampu jalan (73) di luar pagar belakang (sisi Karaoke) menghadap parkiran, mobil parkir (tanpa motor & pos).
   Dipasang lewat build() (03) → ikut terpasang lagi kalau bangunan dibangun ulang (rebuild / muat simpanan), selama jenisnya masih 'club'.
   Tapak bangunan diperlebar ke belakang (muka tetap di tempat); pos semula dicatat di b.cn0 supaya tidak bergeser dua kali. */
const CNB={W:3.4,D:4,b:null,laser:[],lot:null,LMAT:null,KACA:{}};
/* kaca gaya cel: warna dasar + pita bayangan bawah + dua garis kilap miring + garis tepi gelap (tekstur kanvas, tanpa cahaya → tetap menyala malam) */
function cnbKaca(c){if(CNB.KACA[c])return CNB.KACA[c];const S=128,cv=document.createElement('canvas');cv.width=cv.height=S;const x=cv.getContext('2d'),C=new THREE.Color(c),hx=k=>'#'+C.clone().multiplyScalar(k).getHexString(),lt='#'+C.clone().lerp(new THREE.Color('#ffffff'),.55).getHexString();
  x.fillStyle=c;x.fillRect(0,0,S,S);x.fillStyle=hx(.72);x.fillRect(0,S*.68,S,S*.32);
  x.fillStyle=lt;x.globalAlpha=.85;for(const[a,w]of[[.12,.14],[.36,.06]]){x.beginPath();x.moveTo(S*a,S);x.lineTo(S*(a+w),S);x.lineTo(S*(a+w+.5),0);x.lineTo(S*(a+.5),0);x.closePath();x.fill()}
  x.globalAlpha=1;x.strokeStyle='#1b1828';x.lineWidth=S*.05;x.strokeRect(S*.025,S*.025,S*.95,S*.95);x.lineWidth=S*.018;x.beginPath();x.moveTo(0,S*.68);x.lineTo(S,S*.68);x.stroke();
  const t=new THREE.CanvasTexture(cv);t.encoding=THREE.LinearEncoding;const m=new THREE.MeshBasicMaterial({map:t});m.userData.shared=1;return CNB.KACA[c]=m}
const kacaBox=(p,w,h,d,c,x,y,z)=>{const m=new THREE.Mesh(BX(w,h,d),cnbKaca(c));m.position.set(x,y+h/2,z);m.userData.keep=1;m.userData.noink=1;p.add(m);return m};
/* 'cafeK' = club yang dilarang & berkedok kafe (06 banClub): gedungnya tetap sama, hanya nama & statusnya berganti */
const cnbJenis=b=>b.kind==='club'||b.kind==='cafeK';
function cnbBangun(b){
  if(!b.cn0)b.cn0={x:b.x,z:b.z,w:b.w,d:b.d};const o=b.cn0,f=b.ry||0,c=Math.cos(f),s=Math.sin(f);
  /* muka depan tetap: pusat mundur sejauh (D−d)/2 */
  const back=(CNB.D-o.d)/2;b.x=o.x-s*back;b.z=o.z-c*back;b.w=CNB.W;b.d=CNB.D;b.g.position.x=b.x;b.g.position.z=b.z;if(b.at)b.at=[b.x,b.z];
  for(const ch of b.g.children)if(!ch.userData.cnb)ch.visible=false;
  const old=b.g.children.find(ch=>ch.userData.cnb);if(old)b.g.remove(old);
  const g=new THREE.Group();g.userData.cnb=1;const W=CNB.W,D=CNB.D,zf=D/2;
  const CREAM='#eadfc6',NAVY='#2a2640',DARK='#1d1b2c',WOOD='#9a6a40',WARM='#ffcf7a',CY='#4fd8ff',MG='#ff4fd0',UNG='#a35cff';
  /* lantai dasar: depan restoran (z 0..zf), belakang club (−zf..0) */
  box(g,W+.1,.08,D+.1,'#8d8a86',0,0,0);
  box(g,W,1.25,zf,CREAM,0,.08,zf/2);box(g,W,1.25,zf,NAVY,0,.08,-zf/2);
  /* lantai atas club, sedikit menjorok ke depan di atas restoran */
  box(g,W,1.35,zf+.6,NAVY,0,1.33,-zf/2+.3);box(g,W+.08,.08,zf+.68,DARK,0,2.68,-zf/2+.3);
  /* muka restoran: jendela hangat kiri-kanan, pintu kaca tengah, kusen gelap */
  for(const x of[-1.05,1.05]){kacaBox(g,1.0,.72,.04,WARM,x,.38,zf+.005);box(g,1.06,.05,.06,DARK,x,.36,zf+.01);box(g,1.06,.05,.06,DARK,x,1.1,zf+.01);box(g,.04,.72,.06,DARK,x,.38,zf+.01)}
  kacaBox(g,.58,.92,.04,'#ffe2a6',0,.1,zf+.005);box(g,.66,.05,.07,DARK,0,1.02,zf+.01);box(g,.04,.92,.07,DARK,-.31,.1,zf+.01);box(g,.04,.92,.07,DARK,.31,.1,zf+.01);
  /* kanopi kayu di atas jendela + kasau */
  box(g,W+.3,.06,.62,WOOD,0,1.12,zf+.3);for(const x of[-1.5,-.5,.5,1.5])box(g,.05,.05,.66,'#6e4a2c',x,1.07,zf+.3);
  /* papan nama (navy) di atas kanopi: "NEON BIRU" neon biru */
  box(g,W-.3,.5,.08,DARK,0,1.36,zf+.62);vtext(g,'NEON BIRU','rgba(0,0,0,0)',CY,2.5,.42,0,1.61,zf+.67,0);glowBox(g,2.4,.025,.02,CY,0,1.4,zf+.67);
  /* tulisan kecil "MAKAN · MINUM · SANTAI" di atas pintu */
  vtext(g,'MAKAN · MINUM · SANTAI','#3a2a1e','#ffd9a0',1.1,.12,0,1.0,zf+.05,0);
  /* papan menu, pot tanaman, bangku kayu depan jendela */
  box(g,.32,.5,.04,DARK,.55,.08,zf+.75);vtext(g,'MENU','rgba(0,0,0,0)','#ffe7b8',.28,.1,.55,.48,zf+.78,0);
  for(const x of[-1.6,-.42,.42,1.6]){box(g,.22,.2,.22,'#b8643c',x,.08,zf+.18);box(g,.26,.24,.26,'#3f8a4e',x,.28,zf+.18)}
  for(const x of[-1.05,1.05])box(g,.9,.08,.2,WOOD,x,.3,zf+.2);
  /* club: jendela ungu lantai atas (muka & samping kanan), strip neon */
  for(const x of[-1.1,0,1.1])kacaBox(g,.8,.5,.04,UNG,x,1.75,.6+.005);
  for(const z of[-1.3,-.3])kacaBox(g,.04,.5,.7,UNG,W/2+.005,1.75,z);
  glowBox(g,W+.1,.05,.05,CY,0,2.66,.64);glowBox(g,.05,.05,zf+.7,CY,W/2+.03,2.66,-zf/2+.3);glowBox(g,.05,.05,zf+.7,MG,-W/2-.03,2.66,-zf/2+.3);
  glowBox(g,.05,1.35,.05,MG,W/2+.03,1.33,.63);glowBox(g,.05,1.25,.05,CY,W/2+.03,.08,-.02);
  glowBox(g,.04,.04,zf+.6,MG,W/2+.03,1.3,-zf/2+.3);
  /* logo samping kanan (menghadap gang) */
  {const t=vtext(g,'NEON BIRU','rgba(0,0,0,0)',CY,1.5,.36,W/2+.02,2.1,-.8,Math.PI/2);vtext(g,'CLUB · LOUNGE · AFTER HOURS','rgba(0,0,0,0)',MG,1.5,.14,W/2+.02,1.86,-.8,Math.PI/2)}
  /* pintu samping "MASUK" di gang kanan + 18+ + tali antre */
  box(g,.06,.95,.62,DARK,W/2+.01,.08,-1.25);vtext(g,'MASUK','rgba(0,0,0,0)',CY,.5,.14,W/2+.05,1.12,-1.25,Math.PI/2);
  glowBox(g,.04,.95,.04,MG,W/2+.04,.08,-.9);glowBox(g,.04,.95,.04,MG,W/2+.04,.08,-1.6);
  vtext(g,'18+','#7a1e2a','#ffffff',.18,.18,W/2+.05,.7,-.75,Math.PI/2);
  for(const z of[-.7,-.2,.3]){box(g,.05,.4,.05,'#c9b26a',W/2+.45,.08,z);box(g,.08,.03,.08,'#c9b26a',W/2+.45,.48,z)}
  box(g,.03,.03,1.0,'#b0202e',W/2+.45,.4,-.2);
  /* atap: AC, cerobong, pemancar laser */
  box(g,.45,.32,.35,'#b9bcc0',-1.1,2.76,-1.2);box(g,.45,.32,.35,'#b9bcc0',-.5,2.76,-1.4);box(g,.22,.5,.22,'#8d9196',.9,2.76,-1.5);
  box(g,.3,.12,.3,'#2b2a33',.6,2.76,-.4);
  /* sinar laser (malam): 3 bilah tipis aditif dari pemancar */
  if(!CNB.LMAT){CNB.LMAT=new THREE.MeshBasicMaterial({color:'#b05cff',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});CNB.LMAT.userData.shared=1}
  CNB.laser=[];for(let i=0;i<3;i++){const p=new THREE.Group();p.position.set(.6,2.95,-.4);const m=new THREE.Mesh(new THREE.PlaneGeometry(.05,9),CNB.LMAT);m.position.y=4.5;m.userData.keep=1;m.raycast=()=>{};m.castShadow=false;
    const m2=m.clone();m2.rotation.y=Math.PI/2;p.add(m,m2);p.userData.keep=1;p.userData.ph=i*2.1;p.visible=false;g.add(p);CNB.laser.push(p)}
  b.g.add(g);if(typeof mergeGroup==='function')mergeGroup(g);b.top=3.1;
  const i=RECTS.indexOf(b.R);if(i>=0)RECTS.splice(i,1);b.R=mkRect(b.x,b.z,b.w+.3,b.d+.3,f);RECTS.push(b.R);
  if(typeof frontOf==='function')b.door=frontOf(b,0,.4);CNB.b=b;
  if(!CNB.lot)try{cnbParkir(b)}catch(e){console.warn('[club] parkir',e)}}
/* parkiran di sisi kiri club (−X lokal), muka sejajar muka club; dicari ukuran terbesar yang muat tanpa kena jalan/bangunan */
function cnbParkir(b){const f=b.ry||0,c=Math.cos(f),s=Math.sin(f),L=(lx,lz)=>[b.x+c*lx+s*lz,b.z-s*lx+c*lz],zf=b.d/2;let best=null;
  for(let W=5;W>=3.2&&!best;W-=.2)for(let D=b.d+1.6;D>=3&&!best;D-=.2)for(const gap of[.25,.5,.8]){const lx=-b.w/2-gap-W/2,lz=zf+.9-D/2,[x,z]=L(lx,lz),R=mkRect(x,z,W,D,f);
    if(RECTS.some(q=>q!==b.R&&overlap(R,q))||corners(R).some(p=>gd(RG,p[0],p[1],4)<1.4))continue;best={x,z,W,D,R};break}
  if(!best){console.warn('[club] lahan parkir tidak muat');return}
  RECTS.push(best.R);const g=new THREE.Group();g.position.set(best.x,0,best.z);g.rotation.y=f;const{W,D}=best;
  /* tinggi tanah di tengah lahan (raycast ke bawah) → aspal tipis menempel rata, tanpa sisi yang menonjol */
  let y0=0;try{const rc=new THREE.Raycaster(new THREE.Vector3(best.x,6,best.z),new THREE.Vector3(0,-1,0),0,12);const h=rc.intersectObjects(world.children,true).find(q=>q.object.visible&&q.face&&q.face.normal.y>.5);if(h)y0=h.point.y}catch(e){}
  CNB.y0=y0;const lantai=(w,d,c,x,z,dy)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),M(c));m.rotation.x=-Math.PI/2;m.position.set(x,y0+dy,z);m.receiveShadow=true;m.userData.noink=1;
    m.material=m.material.clone();m.material.polygonOffset=true;m.material.polygonOffsetFactor=-2-dy*200;m.material.polygonOffsetUnits=-2;m.userData.keep=1;g.add(m);return m};
  /* aspal = bahan jalan raya M2('#7b766f') (tekstur 35-aspal, UV dari posisi dunia → butiran menyambung mulus ke jalan), setinggi apron garasi (.03) */
  {const a=new THREE.Mesh(new THREE.PlaneGeometry(W,D),M2('#7b766f'));a.rotation.x=-Math.PI/2;a.position.set(0,.03,0);a.receiveShadow=true;a.raycast=()=>{};a.userData.keep=1;a.userData.noink=1;g.add(a);
    /* apron masuk: dari muka parkiran menembus trotoar sampai masuk badan jalan (seperti apron garasi) */
    const AW=Math.min(W-.4,2.8),ax=W/2-.3-AW/2;let ext=0;for(let k=.2;k<6;k+=.1){const[wx,wz]=[best.x+c*ax+s*(D/2+k),best.z-s*ax+c*(D/2+k)];if(gd(RG,wx,wz,4)<.8){ext=k;break}}
    if(ext>0){const ap=new THREE.Mesh(new THREE.PlaneGeometry(AW,ext+.05),M2('#7b766f'));ap.rotation.x=-Math.PI/2;ap.position.set(ax,.03,D/2+ext/2-.02);ap.receiveShadow=true;ap.raycast=()=>{};ap.userData.keep=1;ap.userData.noink=1;g.add(ap)}
    CNB.apron=ext}
  /* petak parkir: deretan di belakang (mobil menghadap depan/jalan) */
  const n=Math.max(2,Math.floor(W/1.25)),sw=W/n;for(let i=0;i<=n;i++)lantai(.05,1.9,'#e9e9e3',-W/2+i*sw,-D/2+1.05,.036);
  lantai(W-.1,.05,'#e9e9e3',0,-D/2+.1,.036);
  /* pagar besi rendah: kiri, belakang, kanan; depan terbuka untuk keluar-masuk */
  const PG='#2b2a2e',pagar=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),k=Math.max(1,Math.round(L/.55)),ry=Math.atan2(x1-x0,z1-z0);
    for(let i=0;i<=k;i++){const t=i/k;box(g,.05,.6,.05,PG,x0+(x1-x0)*t,y0,z0+(z1-z0)*t)}
    for(const yy of[.18,.52]){const r=box(g,.03,.03,L,PG,(x0+x1)/2,y0+yy,(z0+z1)/2);r.rotation.y=ry}};
  const ex=W/2-.04,ez=D/2-.04;pagar(-ex,ez-.2,-ex,-ez);pagar(-ex,-ez,ex,-ez);pagar(ex,-ez,ex,ez-.2);
  /* rambu P di sudut depan kanan */
  box(g,.05,1.3,.05,'#6a6e74',W/2-.2,y0,D/2-.15);vtext(g,'P','#2f5fae','#ffffff',.3,.3,W/2-.2,y0+1.2,D/2-.12,0);
  /* tiang lampu: model sama dengan lampu jalan (73), di luar pagar belakang (celah antara pagar & Karaoke), lengan menghadap parkiran */
  CNB.lampu={x:0,z:-D/2-.17,y0,ry:0};
  if(typeof mergeGroup==='function')mergeGroup(g);world.add(g);CNB.lot=g;
  /* kendaraan parkir: mobil di petak belakang */
  try{const ps=[];for(let i=0;i<n;i++)ps.push(i);ps.sort(()=>Math.random()-.5);
    ps.slice(0,Math.min(2,n)).forEach(i=>{const v=vehicle(Math.random()<.5?'sedan':'pickup');v.position.set(-W/2+sw*(i+.5),y0,-D/2+1.05);v.rotation.y=0;g.add(v)});
}catch(e){console.warn('[club] kendaraan parkir',e)}}
const WARM2='#ffd98a';
/* tiang lampu parkiran = model tiang lampu jalan (geometri & bahan TLG dari 73, termuat async). Bukan lewat tiangTambah supaya
   indeks "Lampu Jalan N" & slot lampu Editor (TIANG − n0) tidak bergeser. Tinggi 3,6 seperti tiang jalan; kolam cahaya di bawah kepala lampu. */
function cnbTiang(){const P=CNB.lampu,g=CNB.lot;if(!P||!g||CNB.tiang)return;if(typeof TLG==='undefined'||!TLG.geo||!TLG.mats){setTimeout(cnbTiang,800);return}
  const h=3.6,s=h/TLG.tinggi,t=new THREE.Group();t.position.set(P.x,P.y0,P.z);t.rotation.y=P.ry;t.scale.setScalar(s);t.userData.keep=1;
  for(const nm in TLG.geo){const m=new THREE.Mesh(TLG.geo[nm],TLG.mats[nm]||TLG.mats.TL_pole);m.castShadow=nm!=='TL_lamp';m.receiveShadow=true;m.raycast=()=>{};m.userData.keep=1;t.add(m)}
  g.add(t);CNB.tiang=t;
  if(typeof POOLG!=='undefined'&&typeof POOLM!=='undefined'){const r=TLG.raih*s*.92,pl=new THREE.Mesh(POOLG,POOLM);pl.rotation.x=-Math.PI/2;pl.scale.set(4.5,4.5,1);
    pl.position.set(P.x+Math.sin(P.ry)*r,P.y0+.06,P.z+Math.cos(P.ry)*r);pl.renderOrder=2;pl.raycast=()=>{};g.add(pl)}}
{const b0=build;build=function(b){const r=b0.apply(this,arguments);try{if(cnbJenis(b))cnbBangun(b)}catch(e){console.warn('[club]',e)}return r}}
{const b=B.find(cnbJenis);if(b&&b.g)try{cnbBangun(b)}catch(e){console.warn('[club]',e)}}
cnbTiang();
/* malam: laser menyala & menyapu pelan (ikut kecerahan lampu jalan POOLM, 11 dayNight) */
{const dn0=dayNight;dayNight=function(){const r=dn0.apply(this,arguments);
  try{if(CNB.LMAT){const o=typeof POOLM!=='undefined'?POOLM.opacity:0,on=o>.05&&CNB.b&&cnbJenis(CNB.b)&&CNB.b.g.visible!==false;CNB.LMAT.opacity=Math.min(.55,o*.7);
    const t=performance.now()/1000;for(const p of CNB.laser){p.visible=!!on;if(on){p.rotation.z=Math.sin(t*.6+p.userData.ph)*.45;p.rotation.x=Math.cos(t*.45+p.userData.ph)*.35}}}}catch(e){}return r}}
