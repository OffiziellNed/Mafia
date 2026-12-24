/* Mafia: Kota Kecil — Kompleks Bukit Indah (Rumah Elit 1–4 & 6, Rumah Warga 2, Rumah Dinas Bupati & Kapolres + taman) dan
   Kampung Deret & Kuliner (Rumah Elit 5, Sentra Pecel Lele, dua kost, Rumah Deret 1 = empat rumah + lapangan bulu tangkis).
   Pemasang 96 (KDP) & halaman 99 (KPR.halaman). Koordinat = lokal gedung (muka +z), kecuali yang disebut dunia.
   - Garasi: pintu gulung model = b.garasi.door (41/33/23/43 tetap jalan); tiap rumah punya mobil di dalam.
   - Penghuni: warga ber-rumah di sini (04 goIn/comeOut) berjalan sampai ke dalam lewat pintu; ditambah penghuni/tamu visLoop.
   - Rumah dinas ditempati pejabat terpilih (BKI.pejabat): kalau pemain yang menjabat, pejabat lama pindah & panel menulis "Kamu".
   - Rumah Deret 1 tetap satu entri di B; tiap unit = bangunan bayangan (KDP saja) dengan id yang sama. */
const BKI={rumah:new Set(),org:[],t:0,m:{}};
{const PI=Math.PI,H=PI/2,baju=(shirt,pants='#2f3440')=>({shirt,pants,type:.45}),cari=n=>named[n]||B.find(b=>b.name===n&&!b.gone),halus=/tulisan|tinta|bunga|lampu|karpet|kertas|ubin|terakota|air|marka/,POL=baju('#7a6a45','#2f2a26'),
 ganti=(p,k)=>{if(typeof kgNpcGanti==='function')kgNpcGanti(p,k);return p},C={};
BKI.pejabat=k=>k==='bupati'?(S.role==='pemerintah'?{aku:1,nm:'Kamu, Bupati terpilih'}:{nm:'Bupati Haris, S.H.'}):(S.role==='aparat'&&S.pangkat>=6?{aku:1,nm:'Kamu, Kapolres terpilih'}:{nm:'AKBP Surya Wijaya (Kapolres)'});
/* ---------- rumah bergarasi ---------- */
const E=[['Rumah Elit 1','rumah-elit-1',3.95,2.2,0,4.5,1,3.95,'#c2412f'],['Rumah Elit 6','rumah-elit-6',9,2.2,0,3.8,1,3.95,'#25262e'],['Rumah Elit 3','rumah-elit-3',-.6,-3.2,PI,4.5,1,3,'#25407a'],['Rumah Elit 4','rumah-elit-4',4.3,-3.2,PI,3.8,-1,3,'#3f7a4f'],
 ['Rumah Elit 2','rumah-elit-2',9.1,-3.2,PI,4.3,1,3,'#e3b23c'],['Rumah Warga 2','rumah-warga-2',13.6,-3.2,PI,3.2,-1,3,'#f6f4ef'],['Rumah Dinas Bupati','rumah-dinas-bupati',19,-3.2,PI,5.6,1,3,'#1f1d1c','bupati'],['Rumah Dinas Kapolres','rumah-dinas-kapolres',19.75,1,H,3.8,-1,2.45,'#2b2420','kapolres'],
 ['Rumah Elit 5','rumah-elit-5',28.75,-2.9,-H,5.2,1,2.45,'#7a1f22']];
for(const[n,f,x,z,ry,W,s,zl,warna,dns]of E){const gx=s*(W/2-.86),dv=gx-s*.76,dx=dv-s*.5,a=-s*(W/2-.1),mc=(dv+a)/2,mw=Math.abs(dv-a),k=mw>1.7||n==='Rumah Elit 5'?mc-s*.2:mc,w=Math.min(.95,mw-.35),sofa=[{x:k+w*.24,z:-1.05,ry:0,lewat:[[dx-s*.05,.2],[k+w*.1,-.3]]},{x:k-w*.24,z:-1.05,ry:0,lewat:[[dx-s*.05,.2],[k-w*.05,-.3]]}];
 const c=C[n]={f,p:[x,z,ry],w:W,d:2.6,R:[W+.25,2.95],top:4,eng:[dx,.33,1.26],lt:.1,lx:W/2+.1,h:[[dns==='bupati'?2.25:dns?2:1.45,.1]],muka:[[dx,zl+.2],[dx,2.2],[dx,1.6],[dx,.8]],kolam:[[dx,.12,1.75,1.7,1.4],[gx,.08,2,1.8,1.6]],tetap:dns?[[dx-s*(dns==='bupati'?1:.75),1.95,.12,0,POL]]:[],jaga:[0,24],s,gx,dx,warna,dns,garasi:1,tamu:[]};
 if(dns){c.tamu.push({seats:()=>[sofa[0]],y:.01,max:()=>BKI.pejabat(dns).aku?0:1,every:[2,6],when:()=>!inH(6.5,16.5),until:()=>inH(6.5,16.5)||!!BKI.pejabat(dns).aku,spawn:()=>{const p=dns==='bupati'?ganti(person(baju('#26242b','#24262c')),'mafia'):person(POL);p.userData.pejabat=dns;return p},say:()=>dns==='bupati'?['Pulang juga akhirnya','Rapat terus seharian','Besok sidak pasar lagi']:['Situasi aman terkendali','Laporan malam taruh di meja','Istirahat dulu, Ndan']},
   {seats:()=>[sofa[1]],y:.01,max:1,every:[14,34],when:()=>inH(6,22),stay:[40,100],say:()=>['Bapak sudah pulang?','Tehnya sudah siap','Tamu tolong tunggu di dalam']})}
 else c.tamu.push({seats:()=>sofa,y:.01,max:()=>inH(17,23)||inH(5,8)?2:1,every:[10,28],when:()=>inH(5,23.5),stay:[45,120],say:()=>['Aku pulang!','Mobil sudah masuk garasi','Adem di rumah','Bi, tolong bikin teh','Capek, macet di alun-alun']});
 if(dns==='bupati'){/* bentuk L: sayap kiri pintu masuk (muka z .25), sayap kanan garasi (muka z 2,0 = b.d/2); dua polisi mengapit jalan masuk */const D=-.55;sofa.forEach((q,i)=>Object.assign(q,{x:i?-1.96:-1.48,z:-1.05,lewat:[[D-.1,-.2],[-1.2,-.3]]}));
  Object.assign(c,{d:4,gx:1.9,dx:D,eng:[D,.33,.21],h:[[1.15,.1]],muka:[[D,3.2],[D,2.2],[D,1.2],[D,.05]],kolam:[[D,.12,.7,2,1],[1.9,.08,2.5,1.7,1.1],[D,.07,2,1.9,1]],tetap:[[D-.62,1.9,.06,0,POL],[D+.62,1.9,.06,0,POL]],R:[5.8,1.9],L:1})}
 BKI.rumah.add(n)}
/* ---------- pecel lele, kost, rumah deret ---------- */
const kursi=[];for(const t of[-1,0,1])for(const z of[.2,1.42])for(const s of[-1,1])for(const q of[-1,1]){const L=(t||q)*.72,zz=z+s*.36;kursi.push({x:t*1.78+q*.25,z:zz,ry:s<0?0:PI,lewat:[[L,2.2],[L,zz]]})}
C['Sentra Pecel Lele Kaki Lima']={f:'sentra-pecel-lele',p:[28.85,3.3,0],w:5.6,d:4.2,R:[5.8,4.4],top:2.9,lt:.07,lx:2.85,h:[[2.15,.07]],muka:[[.72,3],[.72,2.2]],kolam:[[-1.78,.1,.8,2.4,2.8],[0,.1,.8,2.4,2.8],[1.78,.1,.8,2.4,2.8]],dalam:1,jaga:[9,24],kuliner:1,
 tetap:[[-1.87,-1.55,.09,0,baju('#2f9e6b')],[0,-1.55,.09,0,baju('#c2412f')],[1.87,-1.55,.09,0,baju('#2f80c4')]],
 tamu:[{seats:()=>kursi,y:.05,every:[2.5,6],max:()=>inH(17,23.5)?14:8,when:()=>inH(9,23.5),stay:[25,60],R:18,say:()=>['Pecel lele dua!','Sambelnya mantap','Es teh manis satu','Nambah nasi, Bu','Sate sepuluh tusuk']}]};
[['Kost Putra-Putri Pak Haji','kost-putra-putri',34.7,'#d9734a'],['Kost Melati Bu Rini','kost-melati',37.85,'#e08aa0']].forEach(([n,f,x,w])=>{BKI.rumah.add(n);C[n]={f,p:[x,3.75,0],w:3,d:2.1,R:[3.1,2.9],top:3.6,eng:[0,.36,.95],lt:.1,lx:1.55,h:[[1.5,.1]],muka:[[0,2.5],[0,1.7],[0,1.2],[0,.5]],kolam:[[0,.12,1.3,2.6,1.4]],tetap:[[-.5,1.36,1.74,0,baju(w)]],jaga:[6,22.5],
 tamu:[{seats:()=>C[n].ks||(C[n].ks=[-1,1].map(q=>({x:q*.98,z:-.62,ry:0,lewat:[[q*.25,.2],[q*.95,.05]]}))),y:.11,max:()=>inH(18,24)?2:1,every:[8,22],stay:[40,110],say:()=>['Bayar kost tanggal berapa ya','Air mandinya nyala?','Akhirnya sampai kamar']},
  {spots:()=>[{x:0,z:-.45,ry:PI,lewat:[[0,.2]]}],max:1,every:[16,36],when:()=>inH(7,22),stay:[14,30],say:()=>['Masih ada kamar kosong?','Permisi, cari teman kost']}]}});
const DR=['a','b','c','d'].map((k,i)=>{const s=i%2?1:-1,n='Rumah Deret 1'+k;C[n]={f:'rumah-deret-1'+k,p:[38.35-i*1.87,-3.35,PI],w:1.85,d:2.4,R:[1.86,2.6],top:3.6,eng:[s*.42,.31,1.2],lt:.1,lx:.95,h:[[1.35,.1],[1.6,.07]],muka:[[s*.42,2.7],[s*.42,1.9],[s*.42,1.4],[s*.42,.7]],kolam:[[s*.42,.1,1.7,1.5,1.3]],tetap:[],jaga:[0,24],deret:1,
 tamu:[{seats:()=>C[n].ks||(C[n].ks=[-.62,-.24].map(q=>({x:s*q,z:-.72,ry:0,lewat:[[s*.2,.2],[s*(q+.18),-.42]]}))),y:.01,max:()=>inH(17,23)?2:1,every:[12,32],when:()=>inH(5,23.5),stay:[45,120],say:()=>['Assalamualaikum!','Main bulu tangkis yuk','Masak apa hari ini?','Tetangga sebelah ramai ya']}]};return n});
BKI.C=C;
/* ---------- pelengkap setelah kdpPasang ---------- */
/* bendera kain berkibar di dua rumah dinas (kain & gerak dipakai bersama puskesmas, polres, DPRD); ry = arah rumahnya */
function kibar(m,x,y,z,ry){if(!PKM.kain){PKM.kain=kainBendera();PKM.mk=new THREE.MeshToonMaterial({vertexColors:true,side:THREE.DoubleSide,gradientMap:gm});PKM.mk.userData.shared=1}
  const k=new THREE.Mesh(PKM.kain.geo,PKM.mk);k.scale.setScalar(1.25);k.position.set(x,y,z);k.rotation.y=ry;k.castShadow=true;k.userData.keep=1;const tp=new THREE.LineLoop(PKM.kain.tepi,new THREE.LineBasicMaterial({color:'#221a16'}));tp.raycast=()=>{};k.add(tp);m.add(k)}
function lengkap(b){const c=C[b.name],A=KDP.A[b.name];if(!A||!A.m||!b.g||b.gone)return;
  /* lampu kedip bangunan lama (beachLights) disalakan lagi tiap frame oleh TWINK walau induknya disembunyikan → buang */
  for(let i=TWINK.length-1;i>=0;i--){const o=TWINK[i].m;for(let p=o;p;p=p.parent)if(p===b.g){o.parent.remove(o);TWINK.splice(i,1);break}}
  if(c.dns)for(const p of A.org)p.userData.noIdle=1;/* penjaga berdiri tegap, tangan di samping */
  if(c.L){for(const r of[b.R,A.R2]){const i=RECTS.indexOf(r);if(i>=0)RECTS.splice(i,1)}const q=LW(b,0,-.6),k=LW(b,1.9,1.15);b.R=mkRect(q[0],q[1],5.8,1.9,b.ry);A.R2=mkRect(k[0],k[1],1.95,1.8,b.ry);RECTS.push(b.R,A.R2)}
  if(c.garasi){const L0=b.garasi,g=new THREE.Group();g.userData.keep=1;g.position.y=1.34;A.m.add(g);glbPintu(A.sc,'Gulung',g,0,0,b.id).position.y=-1.34;b.garasi={x:c.gx,w:1.24,h:1.24,door:g,mobil:L0&&L0.mobil||null};
    if(!A.mobil){A.mobil=1;let v=PCARS.find(v=>v.parent&&!v.userData.stolen&&v.userData.elit&&v.userData.elit.b===b);if(!v&&!b.garasi.mobil){VCOL=c.warna;v=vehicle('sedan');VCOL=null;v.userData.elit={b};world.add(v);PCARS.push(v)}
      if(v&&!v.userData.elitOut){const q=LW(b,c.gx,b.d/2-.22-(v.userData.len||2.1)/2);v.position.set(q[0],(b.y0||.12)+.03,q[1]);v.rotation.y=b.ry||0}}}
  if(c.kuliner)b.seats=kursi}
function deret(){const b=cari('Rumah Deret 1');if(!b||!b.g||b.gone)return;for(const o of b.g.children)o.visible=false;
  b.x=35.545;b.z=-3.35;b.ry=PI;if(b.at)b.at=[b.x,b.z];b.g.position.x=b.x;b.g.position.z=b.z;b.g.rotation.y=PI;b.w=7.48;b.d=2.4;
  for(let i=RECTS.length-1;i>=0;i--){const r=RECTS[i];if(r===b.R||Math.abs(r.z+4.36)<.08&&r.x>32&&r.x<40&&!B.some(o=>o.R===r))RECTS.splice(i,1)}b.R=mkRect(b.x,b.z,7.5,2.6,PI);RECTS.push(b.R);b.door=frontOf(b,0,.4);
  for(const n of DR){const A=KDP.A[n];if(!A)continue;if(!A.u){const c=C[n],g=new THREE.Group();g.position.set(c.p[0],b.g.position.y,c.p[1]);g.rotation.y=PI;A.u={name:n,id:b.id,kind:'deret',x:c.p[0],z:c.p[1],ry:PI,g,w:c.w,d:c.d,y0:b.y0};world.add(g);kdpPasang(A.u)}else if(!A.u.g.parent)world.add(A.u.g)}}
for(const n in C){Object.assign(C[n],{jauh:3,halus});if(!C[n].dalam)C[n].dalam=0;KDP.C[n]=C[n];KMB.nm.add(n);
  glbMuat(C[n].f+'.glb',sc=>{KDP.A[n]={sc};if(C[n].deret){if(DR.every(q=>KDP.A[q]))deret();return}const b=cari(n);if(!b){console.warn('[bukit indah] tak ada',n);return}kdpPasang(b);lengkap(b);if([...BKI.rumah].every(q=>KDP.A[q]))agents.forEach(BKI.tempat)})}
{const b0=build;build=function(b){const r=b0.apply(this,arguments);if(b)try{if(C[b.name])lengkap(b);else if(b.name==='Rumah Deret 1'&&DR.every(q=>KDP.A[q]))deret()}catch(e){console.warn('[bukit indah]',b.name,e)}return r}}
/* ---------- halaman ---------- */
const sapu=[],bersih=L=>{const f=()=>{L.forEach(clearArea);const Z=new THREE.Matrix4().makeScale(0,0,0),m=new THREE.Matrix4(),v=new THREE.Vector3();world.traverse(im=>{if(!im.isInstancedMesh||im.geometry.type!=='ConeGeometry')return;im.updateWorldMatrix(true,false);let ch=0;for(let i=0;i<im.count;i++){im.getMatrixAt(i,m);v.setFromMatrixPosition(m).applyMatrix4(im.matrixWorld);if(v.y<1.2&&L.some(r=>dRect(r,v.x,v.z)<.05)){im.setMatrixAt(i,Z);ch=1}}if(ch)im.instanceMatrix.needsUpdate=true})};f();wait(3,f)};
/* motor pinggir jalan yang diparkir di halaman baru */
wait(4,()=>{const jalan=new Set([...movers.map(m=>m.o),...agents.map(a=>a.o)]);for(const o of world.children.slice()){const u=o.userData;if(!u||!u.wheels||!(u.len<1.3)||u.bki||u.polisi||jalan.has(o))continue;if(sapu.some(r=>dRect(r,o.position.x,o.position.z)<.05)){PARKV.delete(o);world.remove(o)}}});
const orang=(x,z,y,ry,dd,p,jam)=>{p.position.set(x,y,z);p.rotation.y=ry;world.add(p);if(dd){sitDown(p);wait(.1,()=>{sitDown(p);p.position.y=y})}BKI.org.push({p,jam});return p};
glbMuat('halaman-elit.glb',sc=>{const X=9.5,m=BKI.m.elit=KPR.halaman(sc,X,0,0,(cari('Rumah Elit 6')||{}).id,.062);
  kibar(m,11.92,2.58,-5.15,PI);kibar(m,12.3,2.48,-.81,H);
  for(const[x,z]of[[-11.1,.1],[-7.2,.1],[-3.95,.1],[-1.7,.1],[1.2,.1],[12.25,5]])kolamCahaya(m,x,.075,z,2.6,2.4);kolamCahaya(m,10.65,.1,5.5,3.4,1.6);
  for(const[x,z,w,d]of[[-2.9,-.75,1.5,1.5],[-6.3,-.75,1.5,.8],[-8.1,-.7,1.6,.5],[-10.1,-.75,1.4,.8],[10.65,5.05,2.9,.5],[9.75,3.75,.9,.8],[11.6,3.8,1.1,1.1]])RECTS.push(mkRect(X+x,z,w,d,0));
  const L=[mkRect(9.4,0,25,1.6,0),mkRect(3.95,4.8,5,3,0),mkRect(7.4,3.2,8.6,6,0),mkRect(6.4,-4.7,18.8,3.2,0),mkRect(19,-4.7,6,3.2,0),mkRect(20.3,2.2,4.6,7.6,0)];bersih(L);sapu.push(...L);
  kmbTebang((x,z)=>x>-3.1&&x<22.6&&z>-6&&z<1.1||x>1.5&&x<11.1&&z>0&&z<6||x>18&&x<22.4&&z>0&&z<6);
  const S1=()=>inH(6,21);orang(X-3.3,-.75,.075,H,1,person(),S1);orang(X-2.5,-.75,.075,-H,1,person(),S1);orang(X+9.75,4.4,.08,0,0,person(POL),()=>true).userData.noIdle=1;orang(X-8.9,.33,.01,PI,1,person(),()=>inH(7,19));
  for(const[x,z,r]of[[-9.75,-.55,.6],[-7.3,-.55,-2]])orang(X+x,z,.1,r,0,ganti(person(),'anak'),()=>inH(8,18))});
glbMuat('halaman-deret.glb',sc=>{const X=32.8,m=BKI.m.deret=KPR.halaman(sc,X,0,0,(cari('Kost Melati Bu Rini')||{}).id,.062);
  for(const[x,z,w]of[[.6,-1.4,3.4],[4.8,-1.4,3.4],[-1.65,-1.2,2],[.45,5.9,2.4],[-2.3,.75,2.2],[5.2,.6,2.2]])kolamCahaya(m,x,.085,z,w,2.4);
  for(const[x,z,w,d]of[[35.55,-.85,.2,2.2],[31.15,-1.25,1.4,1.2],[31.2,0,.4,.4],[34.65,1.9,2.8,.7],[37.8,1.35,2.8,1]])RECTS.push(mkRect(x,z,w,d,0));
  const L=[mkRect(33,-.2,13.4,5.6,0),mkRect(35.5,-5,7.8,2.4,0),mkRect(32.8,4,13.2,4.4,0),mkRect(27.6,-2.9,3.6,5,0)];bersih(L);sapu.push(...L);kmbTebang((x,z)=>x>25.9&&x<39.6&&z>-6&&z<6.2);
  for(let i=0;i<5;i++){if(i===1)continue;const v=new THREE.Group();Object.assign(v.userData,{wheels:[],len:1.15,hw:.24,bki:1});v.position.set(33.61+i*.52,.075,1.6);v.rotation.y=PI+(Math.random()-.5)*.1;v.scale.setScalar(.92);vespaParkirW(v,VSPW[VSP.iW++%VSPW.length]);world.add(v)}
  const sore=()=>inH(6,10)||inH(15,21.5);BKI.main=[orang(34.35,-.75,.08,H,0,person(baju('#c2412f','#f3f1e6')),sore),orang(36.8,-.95,.08,-H,0,person(baju('#25407a','#f3f1e6')),sore)];
  const k=BKI.kok=new THREE.Mesh(new THREE.ConeGeometry(.05,.1,7),new THREE.MeshBasicMaterial({color:'#ffffff'}));k.raycast=()=>{};world.add(k);
  orang(30.85,-1.25,.13,H,1,person(),()=>inH(7,22));orang(31.45,-1.25,.13,-H,1,person(),()=>inH(7,22))});
/* ---------- warga pulang/berangkat lewat pintu rumahnya ---------- */
BKI.tempat=a=>{if(a.kind!=='p'||!a.door||a.rmh)return;let r=null,d=1.7;for(const n of BKI.rumah){const b=cari(n);if(!b||!KDP.A[n]||!KDP.A[n].m)continue;const q=LW(b,0,b.d/2+.9),e=Math.hypot(q[0]-a.door[0],q[1]-a.door[1]);if(e<d){d=e;r=b}}
  if(!r)return;a.rmB=r;const m=LW(r,...C[r.name].muka[0]);a.door=m;const n=nearestOnEdge(m[0],m[1]);a.he=n.e;a.hp=n.e.pts[n.i];const D1=dijkstra(n.e.a).dist,D2=dijkstra(n.e.b).dist;a.hd={};for(const k in D1)a.hd[k]=Math.min(D1[k],D2[k])};
{const s0=setHome;setHome=function(a){a.rmB=null;const r=s0.apply(this,arguments);BKI.tempat(a);return r}}
const ada=a=>a.rmB&&!a.rmB.gone&&C[a.rmB.name]&&KDP.A[a.rmB.name]&&KDP.A[a.rmB.name].m,titip=(a,on)=>{const A=KDP.A[a.rmB.name];if(!A)return;const L=A.lain||(A.lain=[]),i=L.indexOf(a.o);if(on&&i<0)L.push(a.o);if(!on&&i>=0)L.splice(i,1)},jalur=b=>{const M=C[b.name].muka;return[...M,[M[3][0],-.2]].map(q=>LW(b,q[0],q[1]))};
{const g0=goIn;goIn=function(a){if(a.st==='walk'&&a.o.visible&&ada(a)){titip(a,1);mover(a.o,[[a.o.position.x,a.o.position.z],...jalur(a.rmB).slice(1)],a.sp,0,()=>{titip(a,0);g0(a)});return}return g0(a)};
 const c0=comeOut;comeOut=function(a){if(a.kind==='p'&&ada(a)){const P=jalur(a.rmB).reverse();a.st='walk';a.o.position.set(P[0][0],.14,P[0][1]);a.o.visible=true;titip(a,1);mover(a.o,P,a.sp,0,()=>{titip(a,0);c0(a)});return}return c0(a)}}
/* ---------- rumah dinas: siapa yang menempati ---------- */
{const r0=renderPanel;renderPanel=function(){const r=r0.apply(this,arguments);const c=!selA&&selB&&C[selB.name];if(c&&c.dns){const k=panel.querySelector('.kv');if(k)k.insertAdjacentHTML('beforeend','<span>Ditempati</span><b>'+BKI.pejabat(c.dns).nm+'</b>')}return r}}
HOME.pemerintah='Rumah Dinas Bupati';
/* ---------- tiap frame ---------- */
const tik=dt=>{const cx=camera.position.x,cz=camera.position.z,hujan=RAIN.on&&RAIN.k>.3;
  if(BKI.main){const[p,q]=BKI.main,k=BKI.kok,on=p.visible;k.visible=on;if(on){const u=T/1.15,i=Math.floor(u),f=u-i,s=i%2?-1:1,za=-.85+Math.sin(i*2.3)*.35,zb=-.85+Math.sin((i+1)*2.3)*.35;k.position.set(35.55-s*1.05+s*2.1*f,.95+Math.sin(f*PI)*1.05,za+(zb-za)*f);k.rotation.z=s*(f<.5?-1:1)*1.2;
    for(const[o,sd]of[[p,1],[q,-1]]){const pukul=s===sd?f:f-1,L=o.userData.limbs,tz=s===sd?za:zb;o.position.z+=(tz-o.position.z)*Math.min(1,dt*3.5);if(L){L.aR.rotation.x=-.7-2*Math.exp(-pukul*pukul*30);L.aL.rotation.x=-.35;const g=Math.sin(T*9)*Math.min(.45,Math.abs(tz-o.position.z)*2);L.lL.rotation.x=g;L.lR.rotation.x=-g}}}}
  if(PKM.kain&&T-(PKM.tkain||0)>.024&&Math.hypot(19.4-cx,-1-cz)<70){PKM.tkain=T;PKM.kain.gerak(T)}
  BKI.t-=dt;if(BKI.t>0)return;BKI.t=1;HOME.aparat=S.pangkat>=6?'Rumah Dinas Kapolres':'Polres Tanjung Sari';
  for(const o of BKI.org)o.p.visible=!hujan&&o.jam()&&Math.hypot(o.p.position.x-cx,o.p.position.z-cz)<60;
  /* rumah terbakar/diganti: penghuni & pengunjung berhenti */const rd=B.find(b=>b.name==='Rumah Deret 1'&&!b.gone);for(const n of DR){const A=KDP.A[n];if(A&&A.u&&!rd&&A.u.g.parent)world.remove(A.u.g)}
  for(const n in C){const A=KDP.A[n];if(!A||(C[n].deret?!A.u||rd:!A.b||A.b.name===n))continue;
    for(const V of A.V)for(const q of V.ppl.slice())if(q.st==='stay')visLeave(V,q,1);
    if(A.bubar)continue;A.bubar=1;if(C[n].garasi)A.b.garasi=null;for(const p of A.org)world.remove(p);A.org=[];for(const V of A.V)V.c=Object.assign({},V.c,{max:0,when:()=>false})}};
{let t0=T,err=0;tween(1e12,()=>{const dt=Math.min(.05,Math.max(0,T-t0));t0=T;try{tik(dt)}catch(e){if(!err){err=1;console.warn('[bukit indah] tik',e)}}})}}
