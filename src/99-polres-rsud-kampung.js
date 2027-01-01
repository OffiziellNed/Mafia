/* Mafia: Kota Kecil — Komplek Polres & Rutan, Komplek RSUD & Garasi Ambulans, Kampung Sukamaju (Rumah Warga 1, 6–12).
   Memakai pemasang 96 (KDP) seperti 98. Semua koordinat = lokal gedung (depan +z), kecuali yang disebut dunia.
   - Polres: pintu gulung model menjadi b.garDoor (garasi()/polresKeluar/polresMasuk di 10 tetap jalan, x garasi = PGX = b.w/4+.05 = 1,9).
   - RSUD: b.doors garasi = dua objek bayangan yang digerakkan garage() (08); pintu model mengikuti per petak lewat KPR.garasi.
     Ambulans & mobil jenazah parkir di dalam, disembunyikan selama garageTrip berjalan.
   - Kampung: rumah menghadap gang aspal (KPR.gx). Warga masuk rumah lewat mulut gang (visLoop, pulang malam 04 goIn/comeOut, walkP 10). */
const KPR={gx:-3.15,z0:43.1,z1:60.9,rumah:new Set(),garasi:null,t:0};
{const PI=Math.PI,H=PI/2,baju=(shirt,pants='#2f3440')=>({shirt,pants,type:.45}),sekali=f=>{let r;return()=>r||(r=f())};
const ganti=(p,k)=>{if(typeof kgNpcGanti==='function')kgNpcGanti(p,k);return p},polisi=()=>ganti(person(baju('#7a6a45','#2f2a26')),'polisi');
const C={
 'Polres Tanjung Sari':{f:'polres',p:[41.3,18,-H],w:7.4,d:2.4,R:[7.6,4.2],Rz:-.3,top:4.4,eng:[-1.4,.5,1.17],lt:.16,lx:3.7,h:[[2.12,.16],[2.38,.08]],muka:[[-.6,3.0],[-1.4,2.7],[-1.4,1.7],[-1.4,.75]],kolam:[[-1.4,.2,1.6,2.4,1],[-1.4,.1,2.8,3.4,1.4],[1.9,.1,2,2,1.4]],
  tetap:[[-2.2,-1,.18,0,baju('#7a6a45','#2f2a26')],[-1.2,-1,.18,0,baju('#7a6a45','#2f2a26')],[.12,-1.02,.02,1,baju('#7a6a45','#2f2a26')],[-3,1.62,.18,0,baju('#7a6a45','#2f2a26')]],jaga:[0,24],polisi:[0,1,2,3],
  tamu:[{spots:()=>[{x:-1.75,z:-.08,ry:PI,lewat:[[-1.6,.3]]},{x:-1.05,z:-.08,ry:PI,lewat:[[-1.2,.3]]}],max:2,every:[5,12],stay:[16,34],R:16,say:()=>['Mau lapor kehilangan, Pak','Motor saya dicuri!','Urus SKCK di sini?','Tetangga saya berisik terus']},
   {seats:sekali(()=>[{x:-3.38,z:.3,ry:H,lewat:[[-2.4,.45],[-2.95,.32]]},{x:-3.38,z:-.38,ry:H,lewat:[[-2.4,.45],[-2.95,-.36]]}]),y:.02,max:2,every:[9,20],stay:[25,60],say:()=>['Antre SIM lama ya','Nunggu dipanggil jadi saksi']},
   {spots:()=>[{x:-2.55,z:.35,ry:H,lewat:[[-1.7,.4]]}],max:1,every:[9,22],stay:[15,35],spawn:polisi,say:()=>['Siap, Ndan!','Laporan masuk dari pasar','Ganti jaga dulu']}]},
 'Rutan Kelas II':{f:'rutan',p:[41.5,12.1,-H],w:3.8,d:1.8,R:[4,3],Rz:-.3,top:3.4,eng:[0,.42,.87],lt:.12,lx:1.9,h:[[1,.12],[1.26,.06]],muka:[[-.7,3],[0,2.6],[0,1.3],[0,.6]],kolam:[[0,.1,1.6,2.4,1.2]],
  tetap:[[-1.44,.28,-.02,1,baju('#5d6b4f'),H],[1.2,-.2,-.02,1,baju('#ee8b34','#d9762a')],[-1.05,-.95,.14,0,baju('#ee8b34','#d9762a')],[.15,-1,.14,0,baju('#ee8b34','#d9762a'),.2],[-1.35,-1.2,3.14,0,baju('#5d6b4f'),.5]],jaga:[0,24],
  tamu:[{seats:sekali(()=>[{x:1,z:.56,ry:PI,lewat:[[.45,.45],[.62,.62]]},{x:1.4,z:.56,ry:PI,lewat:[[.45,.45],[.62,.74],[1.3,.74]]}]),y:-.02,max:2,every:[8,18],when:()=>inH(8,17),stay:[25,55],say:()=>['Jam besuk masih buka?','Saya bawakan rantang','Sabar ya, sebentar lagi bebas']}]},
 'RSUD Tanjung Sari':{f:'rsud',p:[36.2,67,PI],w:7,d:4.4,R:[7.3,4.5],Rz:.15,top:4.6,eng:[.7,.6,2.17],lt:.18,lx:3.5,h:[[3.08,.18],[3.24,.12],[3.42,.06]],muka:[[1.5,4.3],[.7,3.9],[.7,2.8],[.7,1.7]],kolam:[[.7,.22,2.7,2.6,1],[.7,.1,3.7,3.6,1.2],[-2.25,.1,2.9,1.8,1.2]],
  tetap:[[-.2,-.95,.2,0,baju('#8fc9a8','#8fc9a8')],[.95,-.95,.2,0,baju('#f3f1e6')],[2.72,-1.42,.04,1,baju('#f3f1e6')],[-2.6,-.55,.2,0,baju('#8fc9a8','#8fc9a8'),PI]],jaga:[0,24],
  tamu:[{spots:()=>[{x:-.25,z:-.1,ry:PI,lewat:[[.3,.6]]},{x:.95,z:-.1,ry:PI,lewat:[[.9,.6]]}],max:2,every:[5,11],stay:[14,30],R:18,say:()=>['Mau daftar poli umum','Tebus obat batuk','BPJS-nya aktif kok','Antre nomor berapa?']},
   {seats:sekali(()=>[{x:2.72,z:-.5,ry:PI,lewat:[[1.3,.7],[2.2,.05]]},...[.1,.5,.9,1.3].map(z=>({x:3.22,z,ry:-H,lewat:[[1.4,1],[2.88,1.1],[2.88,z]]}))]),y:.04,max:()=>inH(7,20)?5:2,every:[5,12],stay:[28,65],R:18,say:()=>['Batuk terus, Dok','Pusing sudah tiga hari','Kontrol tensi','Dokternya sudah datang?']},
   {seats:sekali(()=>[{x:-2,z:.1,ry:PI,lewat:[[-.2,1],[-1.6,.95],[-2.3,.5]]}]),y:.04,max:1,every:[14,30],stay:[30,60],say:()=>['Anak saya jatuh dari motor!','Tolong cepat, Suster']}]},
 'Garasi Ambulans RSUD':{f:'garasi-rsud',p:[43.45,66.68,PI],w:7.2,d:3.2,R:[7.2,3.5],top:2.8,lt:.07,lx:3.5,h:[[1.6,.07]],muka:[[0,3.2],[0,2.2]],kolam:[[-1.8,.09,.2,2.4,2.6]],tetap:[[-3.2,.6,-.07,1,baju('#ee8b34'),H]],jaga:[0,24],tamu:[]}};
const R=[[1,1],[6,-1],[7,1],[8,-1],[9,-1],[10,1],[11,-1],[12,1]],WB=['#2f80c4','#d9734a','#3f7a4f','#8f62c4','#b5533a','#c9a13a','#6b5a3a','#b04a6a'];
KPR.mulut=z=>z<51.25?[KPR.gx,KPR.z0]:[KPR.gx,KPR.z1];
R.forEach(([no,s],i)=>{const L=i<4,z=[46.3,49.6,52.9,56.2][i%4],dx=-s*.12,n='Rumah Warga '+no;KPR.rumah.add(n);
 C[n]={f:'rumah-'+no,s,p:[L?-6.35:.05,z,L?H:-H],w:2.9,d:1.5,R:[3,3.9],Rz:.25,top:2.9,eng:[dx,.31,.72],lt:.14,lx:1.5,h:[[.77,.14],[1.4,.11],[1.62,.05]],muka:[[dx,2.4],[dx,1.2],[dx,.45]],kolam:[[0,.13,1.2,2.4,1]],tetap:[],jaga:[0,24],
  tamu:[{seats:sekali(()=>[{x:-s*1.18,z:-.12,ry:s*H,lewat:[[dx,.2],[-s*.98,.18]]}]),y:0,max:1,every:[22,60],stay:[40,110],R:14,when:()=>inH(5,23),
   path:(b,sp)=>{const m=KPR.mulut(b.z),g=LW(b,dx,3.2);return[visRoad(m),m,g,...KDP.C[b.name].muka.map(q=>LW(b,q[0],q[1])),...sp.lewat.map(q=>LW(b,q[0],q[1])),LW(b,sp.x,sp.z)]},
   say:()=>['Assalamualaikum, aku pulang!','Capek juga hari ini','Bu, masak apa?','Jemuran sudah kering belum?','Air toren penuh, aman']}]}});
KPR.C=C;
const cari=n=>named[n]||B.find(b=>b.name===n&&!b.gone),halus=/tulisan|tinta|bunga|lampu|karpet|kertas|ubin|terakota|air|marka/;
/* pelengkap setelah kdpPasang: tapak sesuai model, pintu garasi */
function lengkap(b){const c=C[b.name],A=KDP.A[b.name];if(!A||!A.m||!b.g||b.gone)return;
  {const i=RECTS.indexOf(b.R),q=LW(b,0,c.Rz||0);if(i>=0)RECTS.splice(i,1);b.R=mkRect(q[0],q[1],c.R[0],c.R[1],b.ry||0);RECTS.push(b.R)}
  if(c.polisi)c.polisi.forEach(i=>A.org[i]&&ganti(A.org[i],'polisi'));
  if(c.f==='polres'){const g=new THREE.Group();g.userData.keep=1;g.position.y=1.34;A.m.add(g);glbPintu(A.sc,'Gulung',g,0,0,b.id).position.y=-1.34;b.garDoor=g}
  if(c.f==='garasi-rsud'){const G=KPR.garasi||(KPR.garasi={n:[0,0],k:[0,0]});G.b=b;b.doors=[0,1].map(()=>{const o=new THREE.Object3D();o.userData.y0=1.01;return o});
    G.pintu=['GulungKiri','GulungKanan'].map(nm=>{const g=new THREE.Group();g.userData.keep=1;g.position.y=1.76;A.m.add(g);glbPintu(A.sc,nm,g,0,0,b.id).position.y=-1.76;return g});
    G.mobil=['ambulans','jenazah'].map((t,i)=>{const v=vehicle(t);v.position.set(i?1.8:-1.8,.08-b.g.position.y,-.05);v.userData.keep=1;b.g.add(v);return v})}}
for(const n in C){C[n].jauh=4;C[n].dalam=0;C[n].halus=halus;KDP.C[n]=C[n];if(typeof KMB!=='undefined')KMB.nm.add(n);
  glbMuat(C[n].f+'.glb',sc=>{KDP.A[n]={sc};const b=cari(n);if(!b){console.warn('[komplek 99] tak ada',n);return}kdpPasang(b);lengkap(b);if(KPR.rumah.has(n))KPR.siap&&KPR.siap()})}
{const b0=build;build=function(b){const r=b0.apply(this,arguments);if(b&&C[b.name])try{lengkap(b)}catch(e){console.warn('[komplek 99]',b.name,e)}return r}}
/* ---------- halaman ---------- */
const halaman=(sc,ox,oz,ry,bid,ya=.031)=>{const m=new THREE.Group();m.userData.keep=1;m.position.set(ox,.02,oz);m.rotation.y=ry;sc.updateMatrixWorld(true);
  sc.traverse(o=>{if(!o.isMesh||glbSimpul(o,sc)!=='Aspal')return;const q=o.geometry.clone(),p=q.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,0);const a=new THREE.Mesh(q,M2('#7b766f'));a.position.set(ox,ya,oz);a.rotation.y=ry;a.receiveShadow=true;a.raycast=()=>{};a.userData.keep=a.userData.noink=1;world.add(a)});
  glbPasang(sc,m,bid,halus);world.add(m);return m},id=n=>(cari(n)||{}).id;KPR.halaman=halaman;
const vespa=(x,z,ry,w)=>{const v=new THREE.Group();v.userData.wheels=[];v.userData.len=1.15;v.userData.hw=.24;v.position.set(x,.05,z);v.rotation.y=ry;v.scale.setScalar(.92);vespaParkirW(v,w);world.add(v);return v};
glbMuat('halaman-polres.glb',sc=>{const O={x:41.2,z:17,ry:-H},m=halaman(sc,O.x,O.z,O.ry,id('Polres Tanjung Sari'),.062),W=(x,z)=>LW(O,x,z);
  for(const[x,z]of[[-6.75,.9],[-2.1,2.12],[4.62,1.7],[6.95,-2.1]])kolamCahaya(m,x,.06,z,2.6,2.6);
  for(const[x,z,w,d]of[[-2.72,1.72,.7,1],[-4,1.98,1.8,.5],[-6.2,1.55,1,.7],[5.55,-1.95,1.3,.6],[5.57,.1,1.1,2.1],[6.45,-.6,.7,1.9]]){const q=W(x,z);RECTS.push(mkRect(q[0],q[1],w,d,O.ry))}
  const v=vehicle('polisi'),q=W(5.57,.12);v.position.set(q[0],.05,q[1]);v.rotation.y=O.ry;world.add(v);
  /* motor dinas: moge polisi (102) */
  if(!PKM.kain){PKM.kain=kainBendera();PKM.mk=new THREE.MeshToonMaterial({vertexColors:true,side:THREE.DoubleSide,gradientMap:gm});PKM.mk.userData.shared=1}
  const k=new THREE.Mesh(PKM.kain.geo,PKM.mk);k.scale.setScalar(1.35);k.position.set(-2.69,3.3,1.72);k.castShadow=true;k.userData.keep=1;const tp=new THREE.LineLoop(PKM.kain.tepi,new THREE.LineBasicMaterial({color:'#221a16'}));tp.raycast=()=>{};k.add(tp);m.add(k);KPR.kain=k;
  clearArea(mkRect(41.3,17,6,14.2,0))});
glbMuat('halaman-rsud.glb',sc=>{const O={x:40,z:66.7,ry:PI};/* Taman Pemulihan di belakang garasi dilepas: tempatnya dipakai Kampung Nelayan (155) */{const v=new THREE.Vector3(),w=new THREE.Vector3();sc.updateMatrixWorld(true);sc.traverse(o=>{if(!o.isMesh)return;const g=o.geometry=o.geometry.clone(),P=g.attributes.position,I=g.index,n=I?I.count:P.count,K=[];for(let i=0;i<n;i+=3){v.set(0,0,0);for(let k=0;k<3;k++)v.add(w.fromBufferAttribute(P,I?I.getX(i+k):i+k).applyMatrix4(o.matrixWorld));if(!(v.z/3<-2.4&&v.x/3<3.1))for(let k=0;k<3;k++)K.push(I?I.getX(i+k):i+k)}g.setIndex(K)})}
  const m=halaman(sc,O.x,O.z,O.ry,id('RSUD Tanjung Sari')),W=(x,z)=>LW(O,x,z);
  for(const[x,z]of[[5.6,3],[.75,2.95]])kolamCahaya(m,x,.11,z,2.8,2.8);
  for(const[x,z,w,d]of[[.12,2.35,.7,.5]]){const q=W(x,z);RECTS.push(mkRect(q[0],q[1],w,d,0))}
  clearArea(mkRect(42,71.8,8.8,5.8,0));clearArea(mkRect(40,66,14.2,6.6,0))});
glbMuat('gang-kampung.glb',sc=>{const m=halaman(sc,KPR.gx,52,0,id('Rumah Warga 12'));
  for(const z of[-5,-1.7,1.6,5])kolamCahaya(m,0,.08,z,3,3.4);kolamCahaya(m,3.2,.45,6.8,2,1.8);
  RECTS.push(mkRect(.05,58.8,1.8,1.4,0));for(const x of[-4.67,-1.63])RECTS.push(mkRect(x,44.25,.28,.28,0));
  /* gang lama (26/27) & parkiran kanopi (30/62) diganti */
  if(GANG.g)world.remove(GANG.g);GANG.clothes.length=0;GANG.hw=.8;const r=cari('Rumah Warga 12');if(r&&r.motorPark)world.remove(r.motorPark);
  clearArea(mkRect(-3.15,52.1,10.6,16.6,0));
  /* motor warga di halaman rumah */[[1,.98,1.45,.15,'#c2412f'],[8,-.98,1.45,-.1,'#3f7fb5'],[9,-.98,1.45,.1,'#2b2420'],[6,0,0,0,0]].forEach(([n,x,z,ry,w])=>{const c=C['Rumah Warga '+n],b={x:c.p[0],z:c.p[1],ry:c.p[2]};if(!w)return;const q=LW(b,x,z);vespa(q[0],q[1],b.ry+ry,w)});
  if(typeof CHK!=='undefined')CHK.forEach(c=>{c.zone=()=>[KPR.gx+(Math.random()-.5)*1.5,46+Math.random()*11];if(!c.o.userData.atap)c.tgt=c.zone()})});
/* ---------- warga yang tinggal di kampung: masuk/keluar rumah lewat gang ---------- */
const dalam=p=>Math.abs(p[0]-KPR.gx)<5.2&&p[1]>44.4&&p[1]<58.2;
KPR.tempat=a=>{if(!a.door||a.kind!=='p'||!dalam(a.door)&&!(Math.abs(a.door[0]-KPR.gx)<6.2&&a.door[1]>44.4&&a.door[1]<58.2))return;let r=null,d=3.4;for(const n of KPR.rumah){const b=cari(n);if(!b)continue;const e=Math.hypot(b.x-a.door[0],b.z-a.door[1]);if(e<d){d=e;r=b}}
  if(!r)return;a.rmh=r;const m=KPR.mulut(r.z);a.door=[m[0]+(Math.random()-.5)*.6,m[1]];const n=nearestOnEdge(m[0],m[1]);a.he=n.e;a.hp=n.e.pts[n.i];const D1=dijkstra(n.e.a).dist,D2=dijkstra(n.e.b).dist;a.hd={};for(const k in D1)a.hd[k]=Math.min(D1[k],D2[k])};
{const s0=setHome;setHome=function(a){const r=s0.apply(this,arguments);KPR.tempat(a);return r}}
let sudah=0;KPR.siap=()=>{if(sudah)return;sudah=1;agents.forEach(KPR.tempat)};
const jalur=b=>{const c=C[b.name],x=c.muka[0][0];return[KPR.mulut(b.z),LW(b,x,3.2),...c.muka.map(q=>LW(b,q[0],q[1])),LW(b,x,-.3)]};
const ada=a=>a.rmh&&!a.rmh.gone&&C[a.rmh.name]&&KDP.A[a.rmh.name]&&KDP.A[a.rmh.name].m,titip=(a,on)=>{const A=KDP.A[a.rmh.name],L=A.lain||(A.lain=[]),i=L.indexOf(a.o);if(on&&i<0)L.push(a.o);if(!on&&i>=0)L.splice(i,1)};
{const g0=goIn;goIn=function(a){if(a.st==='walk'&&ada(a)&&a.o.visible){titip(a,1);mover(a.o,[[a.o.position.x,a.o.position.z],...jalur(a.rmh).slice(1)],a.sp,0,()=>{titip(a,0);g0(a)});return}return g0(a)};
 const c0=comeOut;comeOut=function(a){if(a.kind==='p'&&ada(a)){const P=jalur(a.rmh).reverse();a.st='walk';a.o.position.set(P[0][0],.16,P[0][1]);a.o.visible=true;titip(a,1);mover(a.o,P,a.sp,0,()=>{titip(a,0);c0(a)});return}return c0(a)}}
/* jalan kaki dari/ke halaman rumah kampung: lewat gang, bukan menembus rumah */
{const w0=walkP;walkP=function(p,from,to,sp,done){const a=dalam(from),b=dalam(to);if(!KPR.kampungSiap()||(!a&&!b))return w0(p,from,to,sp,done);
  const L=P=>{let l=0;for(let i=1;i<P.length;i++)l+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return l/sp},g=KPR.gx;p.position.set(from[0],.04,from[1]);if(!p.parent)world.add(p);
  if(a&&b){const P=[from,[g,from[1]],[g,to[1]],to];mover(p,P,sp,0,done);return L(P)}
  const F=a?KPR.mulut(from[1]):from,E=b?KPR.mulut(to[1]):to,A1=a?[from,[g,from[1]],F]:null,B1=b?[E,[g,to[1]],to]:null,r=route(F[0],F[1],E[0],E[1]);
  const akhir=B1?()=>{if(p.parent)mover(p,B1,sp,0,done)}:done,tengah=()=>{if(p.parent)w0(p,F,E,sp,akhir)};if(A1)mover(p,A1,sp,0,tengah);else tengah();return(A1?L(A1):0)+(B1?L(B1):0)+L([F,...r,E])}}
KPR.kampungSiap=()=>sudah;
/* ---------- garasi RSUD ---------- */
{const t0=garageTrip;garageTrip=function(gb,type,stops,done,bx=0){const G=KPR.garasi;if(!G||gb!==G.b||!G.mobil)return t0(gb,type,stops,done,bx);const i=type==='jenazah'?1:0;G.n[i]++;return t0(gb,type,stops,()=>{G.n[i]--;done&&done()},i?1.8:-1.8)}}
/* ---------- ayam: naik ke teras jemuran & bubungan rumah baru ---------- */
const atapAyam=(S,b)=>{const c=C[b.name],s=c.s,mx=-s*.45,ya=/-(7|10)$/.test(c.f)?2.34:2.22,P=(x,z,y)=>{const q=LW(b,x,z);return[q[0],y+.02,q[1]]};
  S.push({t:'terbang',to:P(mx,1.2,1.36),dur:1,h:.45},{t:'diam',dur:1+Math.random()*2,pk:'lihat'},{t:'lompat',to:P(s*.8,.5,1.55),dur:.55,h:.35},{t:'diam',dur:1.5+Math.random()*2,pk:'lihat'},{t:'jalan',to:P(s*.75,-.55,1.55),sp:.3},{t:'diam',dur:1+Math.random(),pk:null},
   {t:'lompat',to:P(mx,-.4,ya+.1),dur:.6,h:.3},{t:'diam',dur:1.5+Math.random()*3,pk:'lihat'},{t:'jalan',to:P(mx,.65,ya+.1),sp:.32},{t:'diam',dur:.8+Math.random()*1.5,pk:'lihat'});
  const g=LW(b,mx,3.2);S.push({t:'terbang',to:[g[0],.05,g[1]],dur:1.2,h:.25,turun:1},{t:'diam',dur:.8,pk:null});return S};
if(typeof ayamRuteKanopi==='function'){const k0=ayamRuteKanopi,r0=ayamRuteKabur,L=()=>[...KPR.rumah].map(cari).filter(b=>b&&b.g&&KDP.A[b.name]&&KDP.A[b.name].m);
  ayamRuteKanopi=function(o){if(!sudah)return k0(o);const l=L();if(!l.length)return null;const b=rpk(l),g=LW(b,0,3.1);return atapAyam([{t:'jalan',to:[g[0],.05,g[1]],sp:.5},{t:'diam',dur:1,pk:'lihat'}],b)};
  ayamRuteKabur=function(o){if(!sudah)return r0(o);const l=L().sort((a,b)=>Math.hypot(a.x-o.position.x,a.z-o.position.z)-Math.hypot(b.x-o.position.x,b.z-o.position.z));return l.length?atapAyam([],l[0]):null}}
/* ---------- tiap frame ---------- */
const tik=dt=>{const G=KPR.garasi;if(G&&G.pintu)G.pintu.forEach((g,i)=>{const buka=(1-G.b.doors[i].scale.y)/.92,mau=G.n[i]?buka:i===0&&inH(6,19)?1:0;G.k[i]+=Math.sign(mau-G.k[i])*Math.min(Math.abs(mau-G.k[i]),dt*1.2);g.scale.y=1-G.k[i]*.93;G.mobil[i].visible=!G.n[i]});
  if(KPR.kain&&PKM.kain&&T-(PKM.tkain||0)>.024&&Math.hypot(41-camera.position.x,17-camera.position.z)<70){PKM.tkain=T;PKM.kain.gerak(T)}
  KPR.t-=dt;if(KPR.t<0){KPR.t=2;/* rumah yang terbakar/diganti: pengunjung berhenti */for(const n in C){const A=KDP.A[n];if(A&&A.b&&A.b.name!==n&&A.V&&!A.bubar){A.bubar=1;for(const p of A.org)world.remove(p);A.org=[];for(const V of A.V)V.c=Object.assign({},V.c,{max:0,when:()=>false})}}}};
{let t0=T,err=0;tween(1e12,()=>{const dt=Math.min(.05,Math.max(0,T-t0));t0=T;try{tik(dt)}catch(e){if(!err){err=1;console.warn('[komplek 99] tik',e)}}})}}
