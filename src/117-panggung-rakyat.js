/* Mafia: Kota Kecil — Panggung Rakyat di alun-alun: panggung joglo berlayar di sisi timur (membelakangi pantai, menghadap kota), lapangan rumput (tengahnya kosong untuk warga),
   bangku melengkung, tiang bendera, umbul-umbul, lampu taman. Satu mesin acara untuk upacara, pelantikan, pidato, konser rakyat,
   Koordinat lokal lapangan: panggung di -z; seluruhnya diputar RO, dunia = dunia([x,z]). Penonton memenuhi lapangan: sebagian orang biasa (person), sisanya
   KERUMUNAN = satu SkinnedMesh bertulang banyak (2 draw call untuk semua, tiap orang tetap punya limbs sendiri sehingga jalan/duduk/joget seperti biasa).
   tabligh akbar & ibadah Natal (menggantikan acara() di 15-acara-dinas). Alun-alun hanya dipakai satu kegiatan: acara, demo (10), atau pasar malam (14). */
{const PI=Math.PI,X0=RC[0],Z0=RC[1],LT=.055,PT=.5,NI={edge:false,cs:false,noink:1},PGR=window.PGR={g:null,bendera:1,tkain:0};
const pk=B.find(b=>b.kind==='park'),RO=-PI/2,cR=Math.cos(RO),sR=Math.sin(RO),dunia=q=>[X0+q[0]*cR+q[1]*sR,Z0-q[0]*sR+q[1]*cR];
/* ---------- bangunan ---------- */
const limas=(w0,d0,w1,d1,h)=>{const r=(w,d,y)=>[[-w/2,y,d/2],[w/2,y,d/2],[w/2,y,-d/2],[-w/2,y,-d/2]],a=r(w0,d0,0),b=r(w1,d1,h),P=[],q=(A,B2,C,D)=>P.push(...A,...B2,...C,...A,...C,...D);
  for(let i=0;i<4;i++){const j=(i+1)%4;q(a[i],a[j],b[j],b[i])}q(b[0],b[1],b[2],b[3]);q(a[3],a[2],a[1],a[0]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();return g};
/* busur bangku: penampang kotak sepanjang sudut a0..a1 */
const busur=(r0,r1,y0,y1,a0,a1,n=10)=>{const P=[],q=(A,B2,C,D)=>P.push(...A,...B2,...C,...A,...C,...D),p=(r,y,a)=>[Math.cos(a)*r,y,Math.sin(a)*r];
  for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n;q(p(r0,y1,b),p(r1,y1,b),p(r1,y1,a),p(r0,y1,a));q(p(r1,y0,b),p(r1,y0,a),p(r1,y1,a),p(r1,y1,b));q(p(r0,y0,a),p(r0,y0,b),p(r0,y1,b),p(r0,y1,a))}
  for(const[a,s]of[[a0,1],[a1,-1]]){const A=[p(r0,y0,a),p(r0,y1,a),p(r1,y1,a),p(r1,y0,a)];s>0?q(...A):q(A[3],A[2],A[1],A[0])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();return g};
const der=PI/180;
const lay=document.createElement('canvas');lay.width=512;lay.height=192;const layT=new THREE.CanvasTexture(lay);
function layar(a,b,bg='#1f4e5f',fg='#ffffff',ak='#ffd34f'){const c=lay.getContext('2d');c.fillStyle=bg;c.fillRect(0,0,512,192);c.fillStyle=ak;c.fillRect(0,0,512,12);c.fillRect(0,180,512,12);c.textAlign='center';c.textBaseline='middle';
  const t=(s,y,h,f)=>{let z=h;do{c.font='bold '+z+'px sans-serif';z-=2}while(z>14&&c.measureText(s).width>470);c.fillStyle=f;c.fillText(s,256,y)};t(a,82,62,fg);t(b,142,30,ak);layT.needsUpdate=true}
const diam=()=>layar('ALUN-ALUN KOTA','Tanjung Sari');
/* cahaya lampu taman: satu lembar bundar yang menutup rumput, badan jalan & trotoar sekaligus, terang tiap titik = jumlah semua lampu → tanpa batas antara rumput dan jalan */
function cahaya(){const R=[],n=72,P=[],K=[],I=[],L=[...LAMPU.map(([x,z])=>[x*.96,z*.96,3.7,1]),[-3.7,-1.9,3.4,.7],[3.7,-1.9,3.4,.7],[0,-1.1,2.6,.55],[0,.8,4.6,.4]];for(let r=0;r<7.9;r+=.22)R.push(r);
  const f=t=>t>=1?0:t<.35?1-t/.35*.45:.55*(1-(t-.35)/.65)**1.35;R.forEach((r,i)=>{for(let j=0;j<=n;j++){const a=j/n*2*PI,x=Math.cos(a)*r,z=Math.sin(a)*r;let v=0;for(const[lx,lz,rr,k]of L)v+=k*f(Math.hypot(x-lx,z-lz)/rr);v=Math.min(1,v*.8)*Math.min(1,(7.7-r)/1.2);if(v<0)v=0;P.push(x,.074,z);K.push(v,v*.83,v*.55);if(i&&j<n){const p=(i-1)*(n+1)+j,q=i*(n+1)+j;I.push(p,p+1,q,q,p+1,q+1)}}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.setIndex(I);
  const m=PGR.cahaya=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));m.renderOrder=2;m.raycast=()=>{};m.userData.keep=1;m.visible=false;return m}
const LAMPU=[[20,3.95],[160,3.95],[78,3.95],[102,3.95]].map(([a,r])=>[Math.cos(a*der)*r,Math.sin(a*der)*r]),TB=[-2.72,-2.35],TT=3.5;
function bangun(){const g=PGR.g=new THREE.Group();g.position.set(X0,0,Z0);g.rotation.y=RO;g.userData.keep=1;const m=new THREE.Group();g.add(m);
  /* panggung: x ±1.7, z −3.75…−2.05, lantai .5 */
  box(m,3.4,PT-.06,1.7,'#a8573c',0,0,-2.9);box(m,3.5,.06,1.8,'#c9975f',0,PT-.06,-2.9);for(let i=-3;i<=3;i++)box(m,.02,.005,1.7,'#a87a48',i*.45,PT,-2.9,NI);
  for(let i=-4;i<=4;i++)box(m,.2,.24,.02,i%2?'#e9b23f':'#f2e6c8',i*.37,.12,-2.04,NI);
  for(let i=0;i<3;i++)box(m,1.1,.125*(3-i),.17,i%2?'#c9b698':'#d8c7aa',0,.05,-1.96+i*.17);
  /* dinding belakang, layar, empat saka */
  box(m,2.9,1.55,.08,'#7a4a2c',0,PT,-3.66);box(m,2.5,1.02,.05,'#2b2420',0,PT+.42,-3.6);for(const x of[-1.36,1.36])box(m,.1,1.55,.1,'#5a3420',x,PT,-3.63);
  for(const x of[-1.55,1.55])for(const z of[-3.6,-2.72]){box(m,.2,.1,.2,'#cbbfa6',x,PT,z);box(m,.11,1.55,.11,'#6b3f26',x,PT+.08,z);box(m,.17,.08,.17,'#e3b23c',x,PT+1.5,z,NI)}
  box(m,3.3,.12,.12,'#5a3420',0,PT+1.6,-2.72);box(m,3.3,.12,.12,'#5a3420',0,PT+1.6,-3.6);for(const x of[-1.55,1.55])box(m,.12,.12,.9,'#5a3420',x,PT+1.6,-3.16);
  for(let i=-7;i<=7;i++)box(m,.12,.1,.02,i%2?'#e3b23c':'#c2412f',i*.215,PT+1.51,-2.65,NI);
  /* atap joglo dua undak + bubungan */
  add(limas(3.8,1.62,2.1,.86,.42),'#a34a34',m,0,PT+1.7,-3.16);add(limas(2.16,.92,1.3,.12,.72),'#b8573d',m,0,PT+2.1,-3.16);box(m,1.5,.09,.16,'#6f2f22',0,PT+2.8,-3.16);for(const x of[-.72,.72])add(CONE(.07,.24,6),'#e3b23c',m,x,PT+2.98,-3.16,NI);
  for(const x of[-1.1,0,1.1])box(m,.16,.05,.16,'#5a3420',x,PT+1.5,-2.95,NI),add(SPH(.065,8),glow('#ffe2a0'),m,x,PT+1.46,-2.95,NI);
  /* mimbar */
  box(m,.42,.5,.26,'#8a5a34',-1.05,PT,-2.4);box(m,.5,.05,.34,'#6b3f26',-1.05,PT+.5,-2.4,NI);box(m,.26,.24,.02,'#e3b23c',-1.05,PT+.14,-2.265,NI);add(CYL(.012,.012,.24,5),'#2b2420',m,-1.05,PT+.64,-2.42,NI);add(SPH(.032,6),'#2b2420',m,-1.05,PT+.77,-2.42,NI);
  /* pot bunga di kaki panggung */
  for(const x of[-1.35,-.95,.95,1.35]){box(m,.28,.16,.2,'#c9805c',x,.05,-1.9);add(SPH(.13,7),'#4f8f3c',m,x,.28,-1.9,NI);for(const[a,b]of[[-.07,.02],[.06,.05],[0,-.05]])add(SPH(.04,5),pick(['#ff6f91','#ffd34f','#ffffff']),m,x+a,.38,-1.9+b,NI)}
  /* bangku melengkung (celah di selatan, timur, barat) */
  for(const[a,b]of[[28,70],[110,152]]){add(busur(3.62,3.86,.05,.22,a*der,b*der),'#cbbfa6',m,0,0,0);add(busur(3.6,3.88,.22,.27,a*der,b*der),'#a8693c',m,0,0,0)}
  /* lampu taman */
  for(const[x,z]of LAMPU){add(CYL(.09,.12,.12,8),'#4a4038',m,x,.1,z);add(CYL(.028,.035,1.35,6),'#4a4038',m,x,.8,z);add(SPH(.115,10),glow('#ffe6b0'),m,x,1.55,z,NI);add(CYL(.05,.13,.07,8),'#4a4038',m,x,1.68,z,NI)}
  /* umbul-umbul */
  [[-24,'#c2412f'],[204,'#c2412f'],[47,'#e3b23c'],[133,'#2f7d8f']].forEach(([a,w])=>{const x=Math.cos(a*der)*4.08,z=Math.sin(a*der)*4.08;add(CYL(.022,.03,2.3,6),'#d9c9a0',m,x,1.2,z);(PGR.umbul=PGR.umbul||[]).push([x+.02,z,w]);/* kainnya: 126-umbul-umbul.js */add(SPH(.045,6),'#e3b23c',m,x,2.38,z,NI)});
  /* tiang bendera */
  add(CYL(.34,.4,.1,12),'#cbbfa6',m,TB[0],.1,TB[1]);add(CYL(.22,.26,.1,12),'#e0d5bd',m,TB[0],.2,TB[1]);add(CYL(.028,.04,TT,8),'#e9e6dc',m,TB[0],.2+TT/2,TB[1]);add(SPH(.06,8),'#e3b23c',m,TB[0],.24+TT,TB[1],NI);
  world.add(g);mergeGroup(m);
  const ly=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.9),new THREE.MeshBasicMaterial({map:layT}));ly.position.set(0,PT+.93,-3.565);ly.userData.keep=1;g.add(ly);diam();
  if(!PKM.kain){PKM.kain=kainBendera();PKM.mk=new THREE.MeshToonMaterial({vertexColors:true,side:THREE.DoubleSide,gradientMap:gm});PKM.mk.userData.shared=1}
  const k=PGR.kain=new THREE.Mesh(PKM.kain.geo,PKM.mk);k.scale.setScalar(1.45);k.position.set(TB[0]+.03,.2+TT,TB[1]);k.castShadow=true;k.userData.keep=1;const tp=new THREE.LineLoop(PKM.kain.tepi,new THREE.LineBasicMaterial({color:'#221a16'}));tp.raycast=()=>{};k.add(tp);g.add(k);
  g.add(cahaya());
  if(pk)g.traverse(o=>{if(o.isMesh)o.userData.bid=pk.id})}
/* rumput bundaran diturunkan setinggi pijakan warga (LT); dijalankan lagi kalau alun-alun dibangun ulang */
const turun=()=>{if(pk&&pk.g)pk.g.children.forEach(o=>{if(o.material===GROUNDM)o.position.y=LT-.005-pk.g.position.y})};
bangun();turun();{const b0=build;build=function(b){const r=b0.apply(this,arguments);if(b===pk)turun();return r}}

/* ---------- gerak di alun-alun (koordinat lokal lapangan, tinggi ikut titik) ---------- */
function jalan(p,pts,sp,selesai){const c=[0];for(let i=1;i<pts.length;i++)c.push(c[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const L=c[c.length-1]||.01,l=p.userData.limbs,ph=Math.random()*6;let i=1;
  tween(L/sp,k=>{if(!p.parent)return;const s=k*L;while(i<c.length-1&&c[i]<s)i++;const a=pts[i-1],b=pts[i],t=Math.min(1,(s-c[i-1])/((c[i]-c[i-1])||1)),y=q=>q[2]===undefined?LT-.01:q[2];const D=dunia([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);p.position.set(D[0],y(a)+(y(b)-y(a))*t,D[1]);
    let d=Math.atan2(b[0]-a[0],b[1]-a[1])+RO-p.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));p.rotation.y+=d*.2;const w=Math.sin(T*9+ph)*.5;l.lL.rotation.x=w;l.lR.rotation.x=-w;l.aL.rotation.x=-w*.6;l.aR.rotation.x=w*.6},()=>{if(!p.parent)return;rest(p);selesai&&selesai()})}
/* lutut menekuk otomatis lewat daftar KNEES (03-bangunan); orang kerumunan didaftarkan sendiri. Bersila mengatur lutut langsung, jadi keluar dari daftar */
const lututOto=p=>{const L=p.userData.limbs;for(const l of[L.lL,L.lR])if(l.userData.kn&&!KNEES.some(k=>k.k===l.userData.kn))KNEES.push({g:p,L:l,k:l.userData.kn})};
const bersila=p=>{const L=p.userData.limbs;p.userData.sila=1;for(let i=KNEES.length-1;i>=0;i--)if(KNEES[i].g===p)KNEES.splice(i,1);[[L.lL,-.95,2.7],[L.lR,.95,-2.4]].forEach(([l,a,b])=>{l.rotation.x=-1.5;l.rotation.z=a;l.userData.kn&&l.userData.kn.rotation.set(0,0,b)})};
const pinggul=p=>{const v=p.userData.limbs.lL.position;return v&&v.y>.1&&v.y<1?v.y:.34};
const netral=p=>{rest(p);const L=p.userData.limbs;if(p.userData.sila){p.userData.sila=0;for(const l of[L.lL,L.lR]){l.rotation.z=0;l.userData.kn&&l.userData.kn.rotation.set(0,0,0)}lututOto(p)}L.aL.rotation.z=L.aR.rotation.z=0;L.body.position.y=0};
/* pintu masuk: selatan, timur, barat → titik dalam lapangan */
const PINTU=[[[0,4.75],[0,3.3]],[[4.7,.15],[3.3,.15]],[[-4.7,.15],[-3.3,.15]]];
let asal=null;const jauh=()=>{if(!asal){asal=[];for(const e of EDGES)for(const q of e.pts){const d=Math.hypot(q[0]-X0,q[1]-Z0);if(d>14&&d<19)asal.push(q)}}return asal.length?pick(asal):[X0,Z0+16]};
const dekat=q=>{const d=g=>{const w=dunia(g[0]);return Math.hypot(w[0]-q[0],w[1]-q[1])};return PINTU.reduce((a,b)=>d(b)<d(a)?b:a)};
/* warga menyusuri lorong tepi (lingkar RL) lalu masuk barisnya dari samping: tidak melangkahi yang sudah duduk */
const RL=3.36,sudut=(x,z)=>{const a=Math.atan2(z,x)/der;return a<-90?a+360:a},tepi=(g,x,z)=>{const a0=sudut(...g[1]),a1=sudut(x,z),n=Math.max(1,Math.ceil(Math.abs(a1-a0)/12)),L=[];for(let i=1;i<=n;i++){const a=(a0+(a1-a0)*i/n)*der;L.push([Math.cos(a)*RL,Math.sin(a)*RL])}return L};
const keBaris=q=>g=>q[2]?[...tepi(g,q[0],q[1]),[q[0],q[1]]]:[...tepi(g,(q[0]<0?-1:1)*Math.sqrt(RL*RL-q[1]*q[1]),q[1]),[q[0],q[1]]];
const buang=p=>{if(p.userData.rom){p.scale.setScalar(0);p.updateMatrixWorld(true);p.userData.rom.hidup--}world.remove(p)};
const datang=(A,p,arah,siap)=>{const a=jauh(),g=dekat(a),ke=arah(g);p.userData.pgr=g;if(p.userData.rom){p.scale.setScalar(1.05);p.userData.rom.hidup++;lututOto(p)}walkP(p,a,dunia(g[0]),2.5+Math.random()*.4,()=>{if(ACARA!==A||A.usai)return pergi(p);jalan(p,[...g,...ke],1.9,()=>{if(ACARA!==A||A.usai)return pergi(p,ke);p.userData.tiba=ke;siap&&siap()})})};
const pergi=(p,dari)=>{if(!p.parent||p.userData.pulang)return;p.userData.pulang=1;const g=p.userData.pgr||PINTU[0],d=p.userData.tiba||dari,luar=()=>walkP(p,dunia(g[0]),jauh(),2.4,()=>buang(p));netral(p);
  if(d)jalan(p,[...d.slice().reverse(),g[1],g[0]],1.9,luar);else luar()};
const naik=(x,z)=>g=>[...tepi(g,(g[1][0]<-1?-1:1)*3.1,-1.3),[0,-1.3],[0,-1.45],[0,-1.56,.17],[0,-1.74,.3],[0,-1.9,.42],[0,-2.12,PT+.005],[x,z,PT+.005]];

/* ---------- acara ---------- */
/* jadwal alun-alun: hujan = tidak ada acara apa pun; malam (18.00–05.00) = hanya konser; konser = hanya Sabtu malam, sekali seminggu */
const basah=()=>RAIN.on&&RAIN.k>.2,mlm=()=>!inH(5,18),sabtu=()=>calOf(S.cal).wd==='Sabtu'&&inH(18,22.5),jadwal=id=>basah()?'Lagi hujan, tidak ada acara di alun-alun':id==='konser'?(!sabtu()?'Konser cuma Sabtu malam, jam 18.00–22.30':S.flags.konserMgg===calOf(S.cal).yr*100+calOf(S.cal).wk?'Konser minggu ini sudah digelar':''):mlm()?'Malam hari alun-alun hanya untuk konser':'';
const sibuk=id=>ACARA?'Masih ada acara di alun-alun':typeof DEMO!=='undefined'&&DEMO?'Alun-alun dipakai demo':jadwal(id);
/* titik penonton memenuhi lapangan: baris demi baris dari depan panggung sampai belakang, tiap baris dari tengah ke tepi; terakhir bangku melengkung (q[2]=1) */
const penuh=(sx,sz,lorong=0,goyang=0)=>{const L=[];L.z=[];for(let z=-.95;z<2.85;z+=sz){const w=Math.sqrt((z>1?2.92:3.1)**2-z*z),R0=[];L.z.push([z,w]);const n=lorong?Math.floor((w-lorong)/sx)+1:Math.floor(w*2/sx)+1;for(let i=0;i<n;i++)if(lorong)R0.push([lorong+i*sx,z],[-lorong-i*sx,z]);else R0.push([(i-(n-1)/2)*sx+(Math.random()-.5)*goyang,z+(Math.random()-.5)*goyang]);R0.sort((a,b)=>Math.abs(a[0])-Math.abs(b[0]));L.push(...R0)}
  for(const a of[45,135,55,125,35,145,65,115])L.push([Math.cos(a*der)*3.72,Math.sin(a*der)*3.72,1]);return L};
/* ---------- kerumunan ---------- */
const CTH={},NC=12;/* contoh tampang per jenis baju, dibuat sekali lalu dipakai ulang */
function contoh(k,spek){const p=person(spek?spek():{}),L=p.userData.limbs,tl=[L.body,L.lL,L.lR,L.aL,L.aR,L.lL.userData.kn,L.lR.userData.kn],o={tl:tl.map(b=>b.position.clone()),dasar:p.scale.x};
  p.traverse(m=>{if(!m.isSkinnedMesh||!m.geometry.attributes.skinIndex||(m.material!==CHARMS&&m.material!==INKS))return;const ink=m.material===INKS,A=m.geometry.attributes,q=ink?[A.position,A.onorm]:[A.position,A.normal,A.color],mp=new Map(),V=q.map(()=>[]),si=[],ix=[];
    for(let i=0;i<A.position.count;i++){let h='';for(const a of q)h+=Math.round(a.getX(i)*2e3)+','+Math.round(a.getY(i)*2e3)+','+Math.round(a.getZ(i)*2e3)+';';h+=A.skinIndex.getX(i);let j=mp.get(h);if(j===undefined){j=mp.size;mp.set(h,j);q.forEach((a,t)=>V[t].push(a.getX(i),a.getY(i),a.getZ(i)));si.push(A.skinIndex.getX(i))}ix.push(j)}
    o[ink?'ink':'badan']={V,si,ix};o.inv=m.skeleton.boneInverses.map(b=>b.clone());m.geometry.dispose()});{const L=[];p.traverse(m=>{if(m.isMesh)L.push(m)});L.forEach(m=>m.parent.remove(m))}return o}
function salin(o){const p=new THREE.Group(),b=o.tl.map(v=>{const t=new THREE.Bone();t.position.copy(v);return t}),[body,lL,lR,aL,aR,k1,k2]=b;p.add(body);body.add(lL,lR,aL,aR);lL.add(k1);lR.add(k2);lL.userData.kn=k1;lR.userData.kn=k2;p.userData.limbs={lL,lR,aL,aR,body};p.scale.setScalar(0);p.updateMatrixWorld(true);return[p,b]}
function kerumunan(L){const rom={hidup:0,p:[]},tl=[],inv=[],g=rom.g=new THREE.Group();g.position.set(X0,0,Z0);g.userData.keep=1;L.forEach(o=>{const[p,b]=salin(o);p.userData.rom=rom;rom.p.push(p);tl.push(...b);inv.push(...o.inv)});const sk=new THREE.Skeleton(tl,inv);
  for(const[k,nm,mat]of[['badan',['position','normal','color'],CHARMS],['ink',['position','onorm'],INKS]]){const D=L.map(o=>o[k]);if(!D.every(Boolean))continue;const nv=D.reduce((a,d)=>a+d.si.length,0),ni=D.reduce((a,d)=>a+d.ix.length,0),geo=new THREE.BufferGeometry(),V=nm.map(()=>new Float32Array(nv*3)),si=new Uint16Array(nv*4),w=new Float32Array(nv*4),ix=new Uint32Array(ni);let v=0,n=0;
    D.forEach((d,t)=>{d.V.forEach((a,j)=>V[j].set(a,v*3));for(let i=0;i<d.si.length;i++){si[(v+i)*4]=d.si[i]+t*7;w[(v+i)*4]=1}for(let i=0;i<d.ix.length;i++)ix[n+i]=d.ix[i]+v;v+=d.si.length;n+=d.ix.length});
    nm.forEach((a,j)=>geo.setAttribute(a,new THREE.BufferAttribute(V[j],3)));geo.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));geo.setAttribute('skinWeight',new THREE.BufferAttribute(w,4));geo.setIndex(new THREE.BufferAttribute(ix,1));
    const m=new THREE.SkinnedMesh(geo,mat);m.frustumCulled=false;m.castShadow=false;m.receiveShadow=k==='badan';m.raycast=()=>{};m.userData.keep=1;g.add(m);m.bind(sk,new THREE.Matrix4());if(k==='ink'){m.userData.isInk=1;INKD.push(m)}}
  world.add(g);rom.lepas=()=>{if(!g.parent)return;world.remove(g);g.children.forEach(m=>m.geometry.dispose());sk.dispose()};return rom}
const BPT={shirt:'#d8c9a0',pants:'#3a3532',type:.75},PNS=()=>({shirt:'#b89a62',pants:'#5a4630'}),BATIK=()=>({shirt:pick(['#8a4a2a','#2f6f86','#7a3b5a','#5d6a2f']),pants:'#2b2420'});
const JN={
 upacara:{n:'Upacara Bendera',e:'🇮🇩',l:['UPACARA BENDERA','Dirgahayu Tanjung Sari','#b3232a'],kas:1,puas:2,dur:52,warga:()=>penuh(.54,.56),jenis:'pns',spek:PNS,ket:'Pasukan berbaris dan bendera dinaikkan',
  cast:[[-1.05,-2.62,BPT],[.75,-2.45,{shirt:'#7a6a45',pants:'#2f2a26',type:.7}]],bicara:['Kepada bendera, hormat, grak!','Tegap, grak!','Merdeka!','Mari kita jaga kota ini'],
  mulai(A){PGR.bendera=.06;[[-2.15,-1.75],[-1.75,-1.45],[-2.55,-1.4]].forEach((q,i)=>{const p=person({shirt:'#f6f4ef',pants:'#f6f4ef',type:.5});A.ppl.push(p);wait(i*.35,()=>datang(A,p,keBaris(q),()=>face(p,...dunia(TB))))})},
  jalan(A){A.naikB=1},tik(A){PGR.bendera=A.naikB?Math.min(1,.06+Math.max(0,A.t-5)/16):.06;const h=A.naikB&&A.t>4&&A.t<22;for(const p of A.ppl){if(!p.userData.duduk&&p.userData.siap){const L=p.userData.limbs;L.aR.rotation.x=h?-2.25:0;L.aR.rotation.z=h?.55:0}}}},
 pelantikan:{n:'Pelantikan Pejabat',e:'🎖️',l:['PELANTIKAN PEJABAT','Pemerintah Tanjung Sari','#22395e'],kas:1.5,puas:1,dur:55,warga:()=>penuh(.56,.64,.62),jenis:'batik',spek:BATIK,duduk:'kursi',ket:'Karpet merah, tamu undangan duduk rapi',
  cast:[[-1.05,-2.62,BPT],[.1,-2.55,{shirt:'#f6f4ef',pants:'#22262e',type:.7}],[.6,-2.55,{shirt:'#f6f4ef',pants:'#22262e',type:.2}],[1.1,-2.55,{shirt:'#f6f4ef',pants:'#22262e',type:.8}]],
  bicara:['Demi Tuhan, saya bersumpah','Akan bekerja sejujur-jujurnya','Selamat bertugas!','Jaga amanah warga'],
  mulai(A){box(A.g,.62,.012,4.6,'#b3232a',0,LT,.85,NI);for(const s of[-.29,.29])box(A.g,.03,.014,4.6,'#e3b23c',s,LT,.85,NI);for(const[x,z,bk]of A.warga){if(bk)continue;box(A.g,.3,.03,.3,'#f2ede0',x,.3,z,{edge:false});box(A.g,.3,.34,.03,'#f2ede0',x,.33,z+.15,{edge:false});for(const a of[-.12,.12])for(const b of[-.12,.12])box(A.g,.03,.25,.03,'#b9a98c',x+a,.05,z+b,NI)}},
  tik(A){const h=A.t>5&&A.t<26;A.cast.slice(1).forEach(p=>{if(p.userData.siap)p.userData.limbs.aR.rotation.x=h?-2.5:0});if(A.t>28)tepuk(A,.6)}},
 pidato:{n:'Pidato Bupati',e:'🎙️',l:['PIDATO BUPATI','Kerja nyata untuk warga','#1f4e5f'],kas:.5,puas:1.5,dur:50,warga:()=>penuh(.54,.56,0,.1),ket:'Warga berkumpul mendengarkan',
  cast:[[-1.05,-2.62,BPT],[.7,-2.75,{shirt:'#7a6a45',pants:'#2f2a26',type:.7}],[1.2,-2.75,{shirt:'#b89a62',pants:'#5a4630',type:.2}]],bicara:['Saudara-saudara sekalian!','Jalan rusak kita benahi','Harga sembako kita jaga','Terima kasih, Tanjung Sari!'],sahut:['Setuju!','Hidup Pak Bupati!','Janji ya, Pak','Jalan depan rumah saya, Pak!'],
  tik(A){const p=A.cast[0];if(p.userData.siap){const L=p.userData.limbs;L.aR.rotation.x=-1.1+Math.sin(T*2.6)*.5;L.aL.rotation.x=-.7+Math.sin(T*1.7+1)*.3}tepuk(A,(A.t%14)>10?1:0)}},
 konser:{n:'Konser Rakyat',e:'🎶',l:['KONSER RAKYAT','Goyang bareng warga','#5a2374','#ffffff','#ff9ad5'],kas:3,puas:3,dur:75,warga:()=>penuh(.54,.56,0,.12),ket:'Band dangdut, lampu sorot, dan penonton joget',
  cast:[[0,-2.3,{shirt:'#ffd34f',pants:'#2b2420',type:.2}],[-.95,-2.85,{shirt:'#2b2420',pants:'#3a3532',type:.7}],[.95,-2.85,{shirt:'#c2412f',pants:'#2b2420',type:.75}],[0,-3.15,{shirt:'#f6f4ef',pants:'#2b2420',type:.8}]],bicara:['Selamat malam Tanjung Sari!','Tangan di ataaas!','Goyang semuanya!','Satu lagi buat kalian!'],sahut:['Seru banget!','Lagi, lagi!','Tarik, Mang!','Wuhuuu!'],
  mulai(A){for(const x of[-1.5,1.5]){box(A.g,.3,.62,.28,'#1d1b1a',x,PT,-2.3);for(const y of[.18,.44])add(CYL(.09,.09,.03,10),'#4a443e',A.g,x,PT+y,-2.15,{rx:PI/2,edge:false,cs:false})}
    add(CYL(.17,.17,.22,12),'#c2412f',A.g,0,PT+.12,-2.8,{edge:false});for(const x of[-.25,.25])add(CYL(.1,.1,.12,10),'#e9e2d0',A.g,x,PT+.3,-2.88,{edge:false,cs:false});
    A.sorot=['#ff4fd8','#4fd2ff','#ffd34f','#7cff6b'].map((c,i)=>{const q=new THREE.Group();q.position.set(-1.2+i*.8,PT+1.55,-2.6);q.userData.keep=1;const m=new THREE.Mesh(CONE(.55,2.6,12),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.18,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.position.y=-1.3;m.raycast=()=>{};m.userData.keep=1;q.add(m);A.g.add(q);return q})},
  siapCast(p,i){const L=p.userData.limbs;if(i===1||i===2){const gu=box(L.body,.13,.36,.05,i===1?'#c2412f':'#3f7fb5',.02,.4,.14,{edge:false,cs:false});gu.rotation.z=.9}},
  tik(A){A.sorot.forEach((q,i)=>{q.rotation.z=Math.sin(T*.9+i*1.3)*.5;q.rotation.x=-.55+Math.sin(T*.6+i)*.2;q.children[0].material.opacity=.1+Math.max(0,Math.sin(T*4+i*1.3))*.14});
    A.cast.forEach((p,i)=>{if(!p.userData.siap)return;const L=p.userData.limbs;if(!i){L.aR.rotation.x=-1.9+Math.sin(T*3)*.15;L.aL.rotation.x=-.4-Math.max(0,Math.sin(T*1.5))*2}else if(i<3){L.aR.rotation.x=-.9+Math.sin(T*14)*.35;L.aL.rotation.x=-1.2}else{L.aL.rotation.x=-1+Math.sin(T*16)*.5;L.aR.rotation.x=-1+Math.cos(T*16)*.5}L.body.position.y=Math.abs(Math.sin(T*4+i))*.03});
    A.pen.forEach((p,i)=>{if(!p.userData.siap)return;const L=p.userData.limbs,s=Math.sin(T*6+i*1.7);if(!p.userData.duduk)L.body.position.y=Math.max(0,s)*.06;if(i%3){L.aL.rotation.x=s>0?-2.6:-.4;L.aR.rotation.x=s>0?-.4:-2.6}else L.aL.rotation.x=L.aR.rotation.x=-2.7+Math.max(0,s)*.4});
    if((inH(18,24)||inH(0,4))&&A.t>(A.kb||8)){A.kb=A.t+5;const q=dunia([-3+Math.random()*6,-5]);burst(q[0],5.5+Math.random()*2,q[1])}}},
 islam:{n:'Tabligh Akbar',e:'🕌',l:['TABLIGH AKBAR','Mempererat silaturahmi','#2f7d4f'],kas:1,puas:3,dur:60,warga:()=>penuh(.54,.64),jenis:'islam',spek:()=>({type:Math.random()<.5?.2:.35}),duduk:'lantai',agama:1,ket:'Jamaah duduk berjajar mendengarkan tausiah',cast:[[-1.05,-2.62,{type:.35,shirt:'#f6f4ef'}]],
  bicara:['Assalamualaikum warahmatullah','Mari jaga kerukunan warga','Sedekah membawa berkah','Jangan lupa sholat berjamaah'],sahut:['Aamiin'],mulai(A){A.warga.z.forEach(([z,w],r)=>box(A.g,w*2,.012,.52,r%2?'#3f9a72':'#2f7d5b',0,LT,z-.05,NI))}},
 kristen:{n:'Ibadah Raya Natal',e:'⛪',l:['IBADAH RAYA NATAL','Damai di bumi','#7a2a2a'],kas:1,puas:3,dur:60,warga:()=>penuh(.54,.64),duduk:'lantai',agama:1,ket:'Paduan suara mengiringi ibadah',cast:[[-1.05,-2.62,{type:.7,shirt:'#2b2420'}],...[0,1,2,3].map(i=>[-.1+i*.32,-2.95,{type:i%2?.2:.7,shirt:'#f6f4ef',pants:'#f6f4ef'}])],
  bicara:['Damai sejahtera bagi kita semua','Kasih itu sabar','Mari saling menolong','Selamat Natal, Tanjung Sari!'],sahut:['Amin'],mulai(A){for(let i=0;i<3;i++)add(CONE(.36-i*.09,.5,8),'#3f8a5e',A.g,1.4,PT+.35+i*.3,-2.5,{edge:false});add(SPH(.06,6),glow('#ffd34f'),A.g,1.4,PT+1.27,-2.5,NI)},
  tik(A){if(A.t>(A.ny||3)){A.ny=A.t+8;A.cast.slice(1).forEach(c=>c.userData.siap&&bubble(c,'♪ ♫',2,'',1.5))}}}};
const tepuk=(A,on)=>A.pen.forEach((p,i)=>{if(!p.userData.siap)return;const L=p.userData.limbs,s=Math.sin(T*11+i);L.aL.rotation.x=L.aR.rotation.x=on?-1.2:(p.userData.duduk?-.5:0);L.aL.rotation.z=on?.35+s*.25:0;L.aR.rotation.z=on?-.35-s*.25:0});
function duduk(p,j){p.userData.duduk=1;sitDown(p);p.position.y=(j==='bangku'?.3:j==='kursi'?.35:LT+.05)-pinggul(p);const L=p.userData.limbs;if(j==='lantai')bersila(p);else if(j==='bangku')L.lL.rotation.x=L.lR.rotation.x=-1.63}

function mulai(id,gratis){const J=JN[id],w=sibuk(id);if(!J)return false;if(w){log(w+'. Acara ditunda.');return false}if(id==='konser'){const c=calOf(S.cal);S.flags.konserMgg=c.yr*100+c.wk}
  const g=new THREE.Group();g.position.set(X0,0,Z0);g.rotation.y=RO;world.add(g);const A=ACARA={id,g,ppl:[],cast:[],pen:[],warga:J.warga(),t:0,usai:false,ok:0};if(!gratis){S.kas-=J.kas;S.apprMod+=J.puas}
  layar(...J.l);J.mulai&&J.mulai(A);{const L=[];g.children.forEach(o=>o.userData.keep||L.push(o));const m=new THREE.Group();g.add(m);L.forEach(o=>m.add(o));if(L.length)mergeGroup(m)}
  J.cast.forEach(([x,z,sp],i)=>{const p=person(sp);A.ppl.push(p);A.cast.push(p);wait(i*.5,()=>datang(A,p,naik(x,z),()=>{p.rotation.y=RO;p.userData.siap=1;if(id==='konser'&&i===3){sitDown(p);p.position.y=PT+.3-pinggul(p)}J.siapCast&&J.siapCast(p,i)}))});
  /* tiap kursi ke-4 orang biasa (boleh memakai model GLB), lainnya dari kerumunan. Contoh tampang dibuat dicicil supaya tidak tersendat */
  {const k=J.jenis||'warga',C=CTH[k]=CTH[k]||[],nr=A.warga.filter((q,i)=>i%4).length,isi=()=>{if(ACARA!==A||A.usai)return;if(C.length<NC){C.push(contoh(k,J.spek));return wait(.06,isi)}
    const rom=A.rom=kerumunan(Array.from({length:nr},(_,i)=>C[(i*5+(i/NC|0))%NC]));let r=0;
    A.warga.forEach((q,i)=>{const p0=i%4?rom.p[r++]:null;wait(i*.2,()=>{if(ACARA!==A||A.usai)return;const p=p0||person(J.spek?J.spek():{});A.ppl.push(p);A.pen.push(p);datang(A,p,keBaris(q),()=>{p.rotation.y=RO+PI+(q[2]?Math.atan2(q[0],q[1]+2.6):Math.atan2(q[0],4)*.35);if(q[2])duduk(p,'bangku');else if(J.duduk)duduk(p,J.duduk);p.userData.siap=1})})})};isi()}
  /* mulai saat pengisi acara & 70% warga sudah di tempat (paling lama 40 dtk) */
  const t0=T,cek=()=>{if(ACARA!==A||A.usai)return;const n=A.pen.filter(p=>p.userData.siap).length;if(T-t0<60&&(n<A.warga.length*.75||!A.cast.every(p=>p.userData.siap)))return wait(.5,cek);
    J.jalan&&J.jalan(A);A.main=1;let k=0;const ngomong=()=>{if(ACARA!==A||A.usai)return;const sp=id==='pelantikan'&&k%4<2?A.cast[1]:A.cast[0];if(sp.userData.siap)bubble(sp,J.bicara[k%J.bicara.length],3,'',1.6);k++;if(J.sahut&&A.pen.length&&Math.random()<.6){const q=pick(A.pen);if(q.userData.siap)wait(1.2,()=>ACARA===A&&!A.usai&&bubble(q,pick(J.sahut),1.7,'',1.4))}wait(4.2,ngomong)};ngomong();
    wait(J.dur,()=>{if(ACARA===A&&!A.usai)selesai(A)})};wait(4,cek);
  if(J.agama){S.flags['acara_'+id]=S.day;if(S.flags.acara_islam&&S.flags.acara_kristen&&Math.abs(S.flags.acara_islam-S.flags.acara_kristen)<20){S.apprMod+=2;log('Warga memuji pemerintah yang memfasilitasi semua umat. Kerukunan kota terjaga.','ok')}}
  log(J.n+' digelar di Panggung Rakyat, alun-alun. '+J.ket+'.','ok');toast(J.e,J.n,J.ket+' di Panggung Rakyat.','Lihat',()=>{cam.follow=null;cam.t.set(X0,0,Z0);cam.dist=Math.min(cam.dist,24)});return true}
function selesai(A,bubar){if(A.usai)return;A.usai=true;PGR.bendera=1;world.remove(A.g);diam();const L=A.pen.slice().reverse().concat(A.cast,A.ppl.filter(p=>!A.pen.includes(p)&&!A.cast.includes(p)));
  L.forEach((p,i)=>wait(i*(bubar?.03:.16),()=>{if(p.userData.tiba){p.position.y=p.userData.tiba[p.userData.tiba.length-1][2]||LT-.01;pergi(p)}/* yang masih di jalan berbalik sendiri saat tiba (datang) */}));
  wait(bubar?3:L.length*.16+5,()=>{if(ACARA===A)ACARA=null});if(A.rom){const cek=()=>A.rom.hidup>0&&cek.n++<60?wait(2,cek):A.rom.lepas();cek.n=0;wait(6,cek)}log(bubar?JN[A.id].n+(bubar===2?' dihentikan karena hujan. Warga pulang.':' dibubarkan karena ada aksi massa.'):JN[A.id].n+' selesai dengan tertib.',bubar?'hot':undefined)}
Object.assign(PGR,{mulai,selesai,JN,sibuk});
acara=function(j){return mulai(j)};
/* demo menang: acara dibubarkan dulu */
{const a0=aksiMassa;aksiMassa=function(){const r=a0.apply(this,arguments);if(r!==false&&ACARA)selesai(ACARA,1);return r}}
/* pasar malam tidak lagi memakai alun-alun (malam hanya untuk konser): enam lapak di sana dicabut, sisanya di Kantor Bupati, DPRD & masjid */
{const p0=pasarMalam;pasarMalam=function(){const r=p0.apply(this,arguments);PM.stalls.splice(0,6).forEach(g=>world.remove(g));return r}}

/* ---------- menu ---------- */
const kebijakan=(k,id,u,r,hari)=>{POL[k]={n:JN[id].n+' di Panggung Rakyat',u,r:['Kas kota −Rp '+String(JN[id].kas).replace('.',',')+' miliar',...r],t:[JN[id].ket+' ±1 menit'],can:()=>sibuk(id)||(S.kas>=JN[id].kas||'Kas kurang'),go(){mulai(id);again(k,hari)}}};
kebijakan('upacara','upacara',['Kepuasan +2'],[],6);kebijakan('pelantikan','pelantikan',['Kepuasan +1'],[],8);kebijakan('pidato','pidato',['Kepuasan +1,5'],[],4);kebijakan('konser','konser',['Kepuasan +3'],[],8);
for(const k of['acaraIslam','acaraKristen']){const p=POL[k];if(!p)continue;const c0=p.can;p.can=()=>sibuk()||(c0?c0():true)}
{const a=(BA.park||[]).find(a=>/acara rakyat/.test(a.l));if(a){const c0=a.can;a.can=()=>sibuk('konser')||(c0?c0():true);a.note='Konser di Panggung Rakyat, khusus Sabtu malam';a.ok='Konser rakyat digelar di alun-alun. Warga senang.';a.fn=()=>mulai('konser',1)}}
/* 17 bulan 3 ditetapkan sebagai hari kemerdekaan kota (setahun hanya 4 bulan): upacara otomatis jam 7–10 */
let t0=T,err=0;tween(1e12,()=>{const dt=Math.min(.2,Math.max(0,T-t0));t0=T;try{const A=ACARA;if(A&&A.g&&!A.usai&&basah())selesai(A,2);if(A&&A.g&&!A.usai){if(A.main)A.t+=dt;const J=JN[A.id];if(J&&J.tik)J.tik(A)}
  {const o=POOLM.opacity;PGR.cahaya.visible=o>.02;PGR.cahaya.material.opacity=o*1.05}const k=PGR.kain,malam=!(inH(6,18)),h=malam&&!(A&&A.id==='upacara')?.06:PGR.bendera;PGR.hb=PGR.hb===undefined?h:PGR.hb+Math.sign(h-PGR.hb)*Math.min(Math.abs(h-PGR.hb),dt*.12);k.position.y=.75+(TT-.55)*(A&&A.id==='upacara'&&!A.usai?(PGR.hb=h):PGR.hb);k.visible=!(malam&&PGR.hb<.08);
  if(T-PKM.tkain>.024||PKM.tkain===undefined){if(Math.hypot(X0-camera.position.x,Z0-camera.position.z)<60){PKM.tkain=T;PKM.kain.gerak(T)}}
  /* konser rutin Sabtu malam */if(S.role&&S.cal&&inH(19,22)&&!sibuk('konser'))mulai('konser',1);
  if(S.role&&S.cal){const c=calOf(S.cal);if(c.mon===3&&c.dm===17&&S.flags.hutKota!==c.yr&&inH(7,10)&&!sibuk()){S.flags.hutKota=c.yr;log('Hari ini hari jadi kemerdekaan. Upacara digelar di alun-alun.','ok');mulai('upacara',1);S.apprMod+=1}}}catch(e){if(!err){err=1;console.warn('[panggung]',e)}}});}
