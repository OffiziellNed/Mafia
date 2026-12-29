/* Mafia: Kota Kecil — Komplek Wakil Rakyat: Gedung DPRD, Kejaksaan Negeri, Markas Satpol PP, Kantor Kelurahan, Warung Kopi Rakyat + Plaza Rakyat
   (model/dprd, kejaksaan, satpol, kelurahan, warkop, plaza .glb). Kompleks Dinas Kota dihapus (03-bangunan.js, slot B tetap); aksinya pindah ke DPRD.
   - Semua gedung berongga: tamu masuk lewat pintu yang mengayun, lalu duduk/berdiri di dalam. Warung kopi: duduk di dalam (b.dalam → stepShop 09 tidak mengantre di depan).
   - Satpol PP: pintu gulung garasi dari model; b.garasi {x,w,h,door} dipakai 41/43/45 seperti sebelumnya.
   - Jalan kecil: node "Aspal" di plaza.glb dipasang dengan bahan jalan raya (M2 #7b766f) sampai badan jalan.
   KDP.C: letak dunia p=[x,z,ry]; eng=[pusat pintu, setengah lebar, z]; h=[z batas, tinggi] pijakan; semua koordinat lain = lokal gedung (depan +z). */
const KDP={A:{},gy:-.1,kain:null};
KDP.duduk=(()=>{const r=[];for(const[R1,A]of[[1.3,[.36,.78,1.2]],[1.92,[.3,.6,.9,1.2]],[2.52,[.34,.6,.86]]])for(const a0 of A)for(const s of[-1,1]){const a=a0*s;r.push({x:R1*Math.sin(a),z:-1.5+R1*Math.cos(a),ry:a+Math.PI,lewat:R1>2.2?[[0,.95]]:null})}return r})();
KDP.jas=()=>{const pns=Math.random()<.45,p=person(pns?{shirt:'#a8905c',pants:'#8a744a',type:.45}:{shirt:'#26242b',pants:'#24262c',type:.45});if(typeof kgNpcGanti==='function')kgNpcGanti(p,pns?'pns':'mafia');return p};
KDP.C={
 'Gedung DPRD':{f:'dprd',p:[16.17,17.12,.723],w:5.4,d:4.4,R:[5.7,5],top:5.7,eng:[0,.55,1.47],lt:.36,lx:2.75,h:[[2.4,.36],[2.55,.36],[2.7,.27],[2.85,.18],[3,.09]],muka:[[-.9,3.75],[0,3.3],[0,2.2],[0,1.3]],kolam:[[0,.4,2,4.6,1.8],[0,.13,3.3,4.4,2]],
  tetap:[[-.8,-1.78,.395,1],[0,-1.78,.395,1],[.8,-1.78,.395,1]],jaga:[7,17],
  tamu:[{seats:()=>KDP.duduk,y:.195,max:()=>inH(9,12)||inH(13,16)?14:5,every:[2,6],when:()=>inH(7,16),stay:[45,110],spawn:KDP.jas,say:()=>['Interupsi, Pimpinan!','Setuju!','Anggarannya kurang…','Rapat dibuka untuk umum','Tidur sebentar ah','Kapan reses?']}]},
 'Kejaksaan Negeri':{f:'kejaksaan',p:[13.25,12,Math.PI],w:3,d:2.6,R:[3.25,2.9],top:4.5,eng:[0,.4,.82],lt:.24,lx:1.5,h:[[1.31,.24],[1.44,.24],[1.57,.16],[1.7,.08]],muka:[[.5,2.15],[0,2],[0,1.2],[0,.6]],kolam:[[0,.28,1.1,1.8,.9],[0,.13,2,3,1.4]],
  tetap:[[0,-1,.08,1]],jaga:[8,16],
  tamu:[{spots:()=>[{x:-.25,z:-.18,ry:Math.PI},{x:.3,z:-.18,ry:Math.PI}],max:2,every:[8,18],when:()=>inH(8,16),stay:[18,40],spawn:KDP.jas,say:()=>['Berkas sudah P21?','Mau titip surat','Jaksanya ada?']},
   {seats:()=>KDP.bk||(KDP.bk=[{x:-1.22,z:-.02,ry:Math.PI/2,lewat:[[-.6,.05]]},{x:-1.22,z:.4,ry:Math.PI/2,lewat:[[-.6,.35]]},{x:1.22,z:-.02,ry:-Math.PI/2,lewat:[[.6,.05]]},{x:1.22,z:.4,ry:-Math.PI/2,lewat:[[.6,.35]]}]),y:.105,max:3,every:[10,22],when:()=>inH(8,16),stay:[30,70],say:()=>['Dipanggil jadi saksi','Lama ya antrenya','Semoga cepat selesai']}]},
 'Markas Satpol PP':{f:'satpol',p:[8.4,11.53,Math.PI],w:4.5,d:2.3,R:[4.7,2.6],top:4.2,eng:[.65,.35,1.07],lt:.1,lx:2.3,h:[[1.15,.1],[1.3,.05]],muka:[[1.1,1.75],[.65,1.65],[.65,1.2],[.65,.7]],kolam:[[.65,.13,1.7,2,1.2]],
  tetap:[[1.5,-.72,-.065,1,1]],jaga:[0,24],
  tamu:[{spots:()=>[{x:.55,z:-.6,ry:Math.PI},{x:1.15,z:.2,ry:Math.PI},{x:1.6,z:.15,ry:Math.PI}],max:3,every:[8,18],when:()=>inH(6,21),stay:[20,45],spawn:()=>person({shirt:'#6f7550',pants:'#3b3f2e',type:.45}),say:()=>['Siap, Komandan!','Patroli pasar jam berapa?','Rompi saya di mana?']}]},
 'Kantor Kelurahan':{f:'kelurahan',p:[10,22,0],w:3,d:2.4,R:[3.2,2.7],top:3.9,eng:[0,.42,.27],lt:.18,lx:1.55,h:[[1.21,.18],[1.37,.18],[1.53,.09]],muka:[[-.6,1.95],[0,1.8],[0,.9],[0,.05]],kolam:[[0,.22,.75,2.6,.9],[0,.13,1.9,3,1.4]],
  tetap:[[0,-.85,.015,1,2],[.85,-.85,.015,1,2]],jaga:[8,15.5],
  tamu:[{spots:()=>[{x:0,z:-.18,ry:Math.PI},{x:.8,z:-.18,ry:Math.PI,lewat:[[.4,-.02]]}],max:2,every:[5,12],when:()=>inH(8,15),stay:[14,32],say:()=>['Mau urus KTP, Bu','Surat domisili jadi?','Fotokopinya kurang satu','Pak Lurah ada?']},
   {seats:()=>KDP.kl||(KDP.kl=[{x:-1.24,z:-.18,ry:Math.PI/2,lewat:[[-.6,-.02]]},{x:-1.24,z:.06,ry:Math.PI/2,lewat:[[-.6,.02]]}]),y:.035,max:2,every:[8,18],when:()=>inH(8,15),stay:[22,50],say:()=>['Nomor antrean berapa?','Lama ya…']}]},
 'Warung Kopi Rakyat':{f:'warkop',p:[8.4,14.9,-Math.PI/2],w:2.6,d:2.1,R:[2.8,2.3],top:3.1,lt:.12,lx:1.35,h:[[1.08,.12],[1.28,.06]],muka:[[-.4,1.75],[0,1.5],[0,.9]],kolam:[[0,.16,.3,2.4,1.5],[0,.05,1.7,2.8,1.4]],
  tetap:[[-.3,-.78,.14,0,3]],jaga:[5,24],
  tamu:[{seats:()=>KDP.wk||(KDP.wk=[-1,1].flatMap(s=>[.55,.88].flatMap(x=>[{x:s*x,z:.02,ry:0,lewat:[[0,.02]]},{x:s*x,z:.7,ry:Math.PI,lewat:[[0,.7]]}]))),y:-.03,max:()=>inH(6,10)||inH(16,23)?7:4,every:[3,8],when:()=>inH(5,23.5),stay:[30,75],say:()=>['Kopi hitam satu, Bang!','Dewan naik gaji lagi?','Ngutang dulu ya','Pisang gorengnya masih?','Skor bolanya berapa?','Kopinya mantap']}]}};
function kdpOrang(b,C,A){return C.tetap.map(([x,z,y,dd,j,ry=0])=>{const p=typeof j==='object'?person(j):j===1?person({shirt:'#6f7550',pants:'#3b3f2e',type:.45}):j===2?person({shirt:'#a8905c',pants:'#8a744a',type:.45}):j===3?person({shirt:'#3f7a4f',pants:'#3a3f4a',type:.45}):person({shirt:'#26242b',pants:'#24262c',type:.45});
  if(typeof kgNpcGanti==='function'&&j!==1&&j!==3&&typeof j!=='object')kgNpcGanti(p,j===2?'pns':'mafia');const P=LW(b,x,z);p.position.set(P[0],y,P[1]);p.rotation.y=(b.ry||0)+ry;world.add(p);if(dd){sitDown(p);wait(.1,()=>{sitDown(p);p.position.y=y})}return p})}
function kdpPasang(b){const C=KDP.C[b.name],A=C&&KDP.A[b.name];if(!A||!A.sc||!b.g||b.gone)return;const[X,Z,ry]=C.p;
  /* geser ke letak rancangan; kalau dipindah jauh lewat Editor Peta, dibiarkan */
  if(Math.hypot(b.x-X,b.z-Z)<(C.jauh||1)){b.x=X;b.z=Z;b.ry=ry;if(b.at)b.at=[X,Z];b.g.position.x=X;b.g.position.z=Z;b.g.rotation.y=ry}
  for(const o of b.g.children)o.visible=false;const m=new THREE.Group();m.userData.keep=1;m.position.y=KDP.gy;b.g.add(m);
  A.m=m;A.atas=null;glbPasang(A.sc,m,b.id,C.halus||/tulisan|tinta|bunga|lampu|karpet|kertas|ubin|terakota|air/);for(const[x,y,z,w,d]of C.kolam)kolamCahaya(m,x,y,z,w,d);
  A.daun=C.eng?[-1,1].map(s=>glbPintu(A.sc,s<0?'PintuKiri':'PintuKanan',m,C.eng[0]+s*C.eng[1],C.eng[2],b.id)):null;
  if(C.f==='satpol'){const g=new THREE.Group();g.userData.keep=1;g.position.y=1.48;m.add(g);glbPintu(A.sc,'Gulung',g,0,0,b.id).position.y=-1.48;b.garasi={x:-1.2,w:1.6,h:1.38,door:g}}
  b.w=C.w;b.d=C.d;const i=RECTS.indexOf(b.R);if(i>=0)RECTS.splice(i,1);b.R=mkRect(b.x,b.z,C.R[0],C.R[1],b.ry||0);RECTS.push(b.R);b.top=C.top;const D=C.muka[1];b.door=LW(b,D[0],D[1]);if(C.f==='warkop'||C.dalam)b.dalam=1;
  A.b=b;A.C=C;if(A.V)return;A.buka=0;A.V=[];A.org=kdpOrang(b,C,A);if(typeof visLoop!=='function')return;
  for(const t of C.tamu){visLoop(b,Object.assign({y:C.lt+.02,path:(bb,sp)=>{const M=C.muka.map(q=>LW(bb,q[0],q[1]));return[visRoad(M[0]),...M,...(sp.lewat||[[0+(C.eng?C.eng[0]:0),Math.min(sp.z,C.muka[C.muka.length-1][1])]]).map(q=>LW(bb,q[0],q[1])),LW(bb,sp.x,sp.z)]}},t));A.V.push(VIS[VIS.length-1])}}
/* ---------- plaza, taman, jalan aspal kecil ---------- */
function kdpPlaza(sc){const m=new THREE.Group();m.userData.keep=1;m.position.set(14,.02,17);const bid=(named['Gedung DPRD']||{}).id;
  sc.updateMatrixWorld(true);sc.traverse(o=>{if(!o.isMesh||glbSimpul(o,sc)!=='Aspal')return;const q=o.geometry.clone(),p=q.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,0);const a=new THREE.Mesh(q,M2('#7b766f'));a.position.set(14,.031,17);a.receiveShadow=true;a.raycast=()=>{};a.userData.keep=a.userData.noink=1;world.add(a);KDP.aspal=a});
  glbPasang(sc,m,bid,/tulisan|tinta|bunga|lampu|karpet|kertas|ubin|terakota|air/);world.add(m);KDP.plaza=m;
  for(const[x,z]of[[7.35,17.55],[7.35,19.05],[11.45,19.75],[13.75,20.4],[10.6,13.5],[18.65,12.65],[21.2,12.3]])kolamCahaya(m,x-14,.075,z-17,2.8,2.8);kolamCahaya(m,6.1,.2,-4.65,2,2);
  for(const[x,z,w,d,r]of[[9.4,18.3,1.3,1.3,0],[20.1,12.35,1.8,1.8,0],[12.95,22.75,1.4,1.4,0],[15.9,22.35,3,.6,.78],[7,20,2,.5,-Math.PI/2],[13.85,14.72,1.1,1.8,.42]])RECTS.push(mkRect(x,z,w,d,r));
  if(!PKM.kain){PKM.kain=kainBendera();PKM.mk=new THREE.MeshToonMaterial({vertexColors:true,side:THREE.DoubleSide,gradientMap:gm});PKM.mk.userData.shared=1}
  const k=new THREE.Mesh(PKM.kain.geo,PKM.mk);k.scale.setScalar(1.9);k.position.set(9.4-14+.04,4.8,18.3-17);k.castShadow=true;k.userData.keep=1;const tp=new THREE.LineLoop(PKM.kain.tepi,new THREE.LineBasicMaterial({color:'#221a16'}));tp.raycast=()=>{};k.add(tp);m.add(k);KDP.kain=k}
const kdpPijak=(C,lx,lz,V)=>{const r=C.pijak&&C.pijak(lx,lz,V);if(r!=null&&r!==undefined&&C.pijak)return r;if(Math.abs(lx)<C.lx&&lz>-2.4)for(const[z,y]of C.h)if(lz<z)return y+.02;return .04};
/* tertutup atap / dinding dari keempat arah kamera? (dihitung sekali per orang, paling banyak 3 per langkah) */
const BRT={r:new THREE.Raycaster(),n:0,t:-1};
function beratap(p,b){const U=p.userData;if(U.atap!==undefined&&U.atapG===b.g)return U.atap;if(BRT.t!==T){BRT.t=T;BRT.n=0}if(BRT.n>=3)return U.atap||false;BRT.n++;const v=p.getWorldPosition(new THREE.Vector3());v.y+=.75;let lihat=false;for(let i=0;i<4&&!lihat;i++){const a=i*Math.PI/2-.62;BRT.r.set(v,new THREE.Vector3(Math.sin(a)*.78,.62,Math.cos(a)*.78).normalize());BRT.r.far=9;if(!BRT.r.intersectObject(b.g,true).some(h=>{for(let q=h.object;q;q=q.parent)if(q===p||q.userData.limbs)return false;return h.object.visible&&!(h.object.material&&h.object.material.transparent)}))lihat=true}U.atapG=b.g;return U.atap=!lihat}
function kdpTik(dt){const cx=camera.position.x,cz=camera.position.z;
  for(const n in KDP.A){const A=KDP.A[n],b=A.b,C=A.C;if(!b||!b.g||!b.g.parent||b.gone)continue;const buka=typeof C.jaga==='function'?C.jaga():inH(C.jaga[0],C.jaga[1]);for(const p of A.org)if(p.userData.kelas===undefined)TAMPAK(p,buka,beratap(p,b));
    const f=b.ry||0,c=Math.cos(f),s=Math.sin(f);let dekat=false;const cek=(p,naik,V)=>{const x=p.position.x-b.x,z=p.position.z-b.z,lx=c*x-s*z,lz=s*x+c*z;if(C.eng&&Math.abs(lx-C.eng[0])<.7&&lz>C.eng[2]-.6&&lz<C.eng[2]+.95&&!(V&&(V.c.atas||V.c.luar)))dekat=true;if(naik){const y=kdpPijak(C,lx,lz,V);if(Math.abs(y-p.position.y)>.8)p.position.y=y;else p.position.y+=(y-p.position.y)*Math.min(1,dt*13)}};
    for(const V of A.V)for(const q of V.ppl)if(q.p&&q.p.parent&&q.st!=='stay')cek(q.p,1,V);if(A.lain)for(const p of A.lain)cek(p,1);if(typeof me!=='undefined'&&me&&me.o&&me.o.visible)cek(me.o,0);
    if(A.daun){A.buka+=((dekat?1:0)-A.buka)*Math.min(1,dt*6);A.daun[0].rotation.y=-1.65*A.buka;A.daun[1].rotation.y=1.65*A.buka}
    if(C.f==='warkop'&&A.org[0]){const L=A.org[0].userData.limbs;if(L){L.aL.rotation.x=-.9+Math.sin(T*2)*.2;L.aR.rotation.x=-.9+Math.sin(T*2.6+1)*.35}}}
  if(KDP.kain&&PKM.kain&&T-(PKM.tkain||0)>.024&&Math.hypot(9.4-cx,18.3-cz)<70){PKM.tkain=T;PKM.kain.gerak(T)}}
{const b0=build;build=function(b){const r=b0.apply(this,arguments);if(b&&KDP.C[b.name])try{kdpPasang(b)}catch(e){console.warn('[komplek dprd]',b.name,e)}return r}}
if(BA.dinasK&&BA.dprd)BA.dprd.push(...BA.dinasK);
for(const n in KDP.C)glbMuat(KDP.C[n].f+'.glb',sc=>{KDP.A[n]={sc};const b=named[n]||B.find(b=>b.name===n&&!b.gone);if(b)kdpPasang(b)});
glbMuat('plaza.glb',kdpPlaza);
{let t0=T;tween(1e12,()=>{const dt=Math.min(.05,Math.max(0,T-t0));t0=T;try{kdpTik(dt)}catch(e){if(!KDP.err){KDP.err=1;console.warn('[komplek dprd] tik',e)}}})}
