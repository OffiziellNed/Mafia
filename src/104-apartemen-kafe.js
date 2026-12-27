/* Mafia: Kota Kecil — Apartement Samudera (dulu Hotel Samudra; model/hotel-samudera.glb + halaman-hotel.glb) dan
   Kafe Apung Kali Mati (model/kafe-apung.glb + tepi-kafe.glb). Pemasang 96 (KDP) & halaman 99 (KPR.halaman).
   Apartemen: parkir 3 mobil di dalam lantai dasar (mobil warga keluar-masuk, pengemudi jalan ke lobi), penghuni masuk lobi/lift.
   Kafe: pengunjung lewat gapura & jembatan → duduk minum kopi → pulang; sebagian datang naik Vespa. Koordinat = lokal gedung (+z ke jalan). */
const APT={slot:[],t:14,mv:0},KAP={slot:[]};
{const PI=Math.PI,H=PI/2,baju=(shirt,pants='#2f3440')=>({shirt,pants,type:.45}),NA='Apartement Samudera',NK='Kafe Apung Kali Mati',cari=n=>named[n]||B.find(b=>b.name===n&&!b.gone),
  halus=/tulisan|tinta|bunga|lampu|karpet|kertas|ubin|terakota|air|marka/;
/* rumput (30/29) + rumput kering kerucut (31) di tapak baru; motor pinggir jalan yang parkir menutupi muka */
const lapang=[[{x:14.7,z:1.3,ry:0},-3.7,3.6,2.1,5.6]],bersih=L=>{const f=()=>{L.forEach(clearArea);const m=new THREE.Matrix4(),v=new THREE.Vector3(),Z=new THREE.Matrix4().makeScale(0,0,0);world.traverse(im=>{if(!im.isInstancedMesh||im.geometry.type!=='ConeGeometry')return;im.updateWorldMatrix(true,false);let ch=0;for(let i=0;i<im.count;i++){im.getMatrixAt(i,m);v.setFromMatrixPosition(m).applyMatrix4(im.matrixWorld);if(v.y<1.2&&L.some(r=>dRect(r,v.x,v.z)<.05)){im.setMatrixAt(i,Z);ch=1}}if(ch)im.instanceMatrix.needsUpdate=true})};f();wait(3,f)};
const usirMotor=()=>{const sendiri=new Set(KAP.slot.map(s=>s.m)),jalan=new Set([...movers.map(m=>m.o),...agents.map(a=>a.o)]);for(const o of world.children.slice()){const u=o.userData;if(!u||!u.wheels||!(u.len<1.3)||sendiri.has(o)||jalan.has(o)||u.polisi)continue;for(const[O,x0,x1,z0,z1]of lapang){const c=Math.cos(O.ry),s=Math.sin(O.ry),dx=o.position.x-O.x,dz=o.position.z-O.z,lx=c*dx-s*dz,lz=s*dx+c*dz;if(lx>x0&&lx<x1&&lz>z0&&lz<z1){if(typeof PARKV!=='undefined')PARKV.delete(o);world.remove(o)}}}};wait(4,usirMotor);
/* simpanan lama masih menyebut nama hotel */
{const b=B.find(b=>b.kind==='hotel'&&!b.gone);if(b&&b.name!==NA){b.name=NA;named[NA]=b}}
const CA={f:'hotel-samudera',p:[14.7,1.3,0],w:6.8,d:4.2,R:[7,4.4],top:7.4,eng:[1.65,.6,2.07],lt:.1,lx:3.45,h:[[2.2,.1]],muka:[[1.65,4.7],[1.65,3.2],[1.65,2.2],[1.65,1.35]],kolam:[[1.65,.11,3.1,3,1.8],[-1.7,.07,2.6,3,1.4],[1.65,.11,.2,3,3]],jaga:[0,24],jauh:4,dalam:0,halus,
  tetap:[[1.25,-1.5,.12,0,baju('#2f8073')],[2.05,-1.5,.12,0,baju('#2f8073')]],
  tamu:[{spots:()=>[{x:1.3,z:-.62,ry:PI,lewat:[[1.5,.3]]},{x:2,z:-.62,ry:PI,lewat:[[1.8,.3]]}],max:2,every:[7,16],when:()=>inH(7,22),stay:[10,24],spawn:traveler,say:()=>['Mau lihat unit kosong, Mbak','Bayar sewa bulan ini','Unit yang lihat laut ada?','Kunci kamar 302 dong']},
   {spots:()=>[{x:.36,z:-.5,ry:-H,lewat:[[1.0,.2]]}],inside:1,max:1,every:[8,18],stay:[14,30],say:()=>['Liftnya lama ya','Lantai tiga']},
   {seats:()=>APT.sofa||(APT.sofa=[{x:2.95,z:.35,ry:-H,lewat:[[2,1.3],[2,.4]]},{x:2.95,z:1.05,ry:-H,lewat:[[2,1.35],[2.1,1.1]]}]),y:-.03,max:2,every:[10,22],when:()=>inH(7,23),stay:[25,60],say:()=>['Nunggu jemputan','Kolam renangnya di atap, lho','Adem ya lobinya']}]};
const kursi=[];for(const[x,z]of[[2.05,-.85],[2.05,.85],[-2.55,1],[-4.35,1.08]])for(const s of[-1,1])kursi.push({x:x+s*.48,z,ry:-s*H,lewat:x>0?(z<0?[[.6,.2],s<0?[1.1,-.5]:[1.5,0],...(s>0?[[2.62,0]]:[])]:[[.8,s<0?.95:.2],...(s>0?[[2.62,.2]]:[])]):x>-3?[[s<0?-1.3:-1.2,s<0?.4:1],...(s<0?[[-3.05,.4]]:[])]:[[-1.2,.42],[s<0?-4.9:-3.45,.42]]});
for(const x of[-2.1,-1.35,-.6])kursi.push({x,z:-.2,ry:PI,lewat:[[-.4,.5],[x,.4]]});
const jalanK=(b,sp)=>[[0,3.4],[0,2],[0,1.3],...sp.lewat,[sp.x,sp.z]].map(q=>LW(b,q[0],q[1]));
const MB={slots:()=>KAP.slot,
  arrive(V,q){const b=V.b,sl=KAP.slot.find(s=>!s.m&&!s.res);if(!sl)return false;const S0=visRoad(LW(b,sl.x,4.9)),a=freeAgentNear(S0[0],S0[1],28,'m');if(!a)return false;sl.res=1;a.keepBody=1;removeAgent(a);const o=a.o,D=LW(b,sl.x,4.6),P=LW(b,sl.x,sl.z);
    mover(o,[[o.position.x,o.position.z],S0,D,P],2.6,0,()=>{world.remove(o);sl.m=vespaK(sl,PI);sl.res=0;const p=person(),T0=LW(b,sl.x+.28,4.2);q.p=p;q.bike=sl;p.position.set(T0[0],.04,T0[1]);world.add(p);q.path=[T0,LW(b,sl.x+.28,4.75),LW(b,0,4.7),...jalanK(b,q.sp)];mover(p,q.path,1.2,0,()=>visArrive(V,q))});return true},
  leave(V,q,fast){const b=V.b,sl=q.bike,p=q.p,T0=LW(b,sl.x+.28,4.2),J=jalanK(b,q.sp).reverse();J[0]=[p.position.x,p.position.z];sl.res=1;
    mover(p,[...J,LW(b,0,4.7),LW(b,sl.x+.28,4.75),T0],fast?2.2:1.2,0,()=>{world.remove(p);q.sp.v=0;visRm(V,q);if(sl.m)world.remove(sl.m);sl.m=null;const o=motor(),P=LW(b,sl.x,sl.z),D=LW(b,sl.x,4.6),S0=visRoad(D);o.position.set(P[0],.05,P[1]);o.rotation.y=(b.ry||0);world.add(o);
      mover(o,[P,D,S0],2.4,0,()=>{sl.res=0;if(ADOPTN<30&&agents.filter(x=>x.kind==='m'&&!x.dead).length<14)adoptAgent(o,'m');else{const X=XO();let pts=route(S0[0],S0[1],X[0],X[1]);if(pts.length<2)pts=[S0,X];mover(o,pts,6,.6,()=>world.remove(o))}})})}};
const vespaK=(sl,f=0)=>{const O=CK.p,q=LW({x:O[0],z:O[1],ry:O[2]},sl.x,sl.z),v=new THREE.Group();v.userData.wheels=[];v.userData.len=1.15;v.userData.hw=.24;v.position.set(q[0],.065,q[1]);v.rotation.y=O[2]+f+(Math.random()-.5)*.1;v.scale.setScalar(.92);vespaParkirW(v,VSPW[VSP.iW++%VSPW.length]);world.add(v);return v};
const CK={f:'kafe-apung',p:[30,48,2.94366],w:7.6,d:3.4,R:[6.2,3.4],top:3,lt:.32,lx:5.4,h:[[1.8,.32],[2,.29],[2.2,.25],[2.4,.22],[2.6,.18],[2.8,.15],[3,.11],[3.3,.07]],muka:[[0,4.8],[0,3.4],[0,2],[0,1.3]],kolam:[[-1.35,.34,0,3.4,2.6],[2.05,.34,0,2.2,3],[-3.8,.34,.3,2.6,2.8]],jaga:[6,24],jauh:3,dalam:1,halus,
  tetap:[[-1.9,-1.12,.34,0,baju('#2f6b6e')],[-.85,-1.12,.34,0,baju('#a93a30')]],
  tamu:[{seats:()=>kursi,y:.17,bike:MB,max:()=>inH(16,24)?9:6,every:[3,8],when:()=>inH(6,23.5),stay:[35,80],R:18,path:(b,sp)=>[visRoad(LW(b,0,4.9)),LW(b,0,4.7),...jalanK(b,sp)],say:()=>['Kopi susu satu!','Kopinya mantap','Adem ya di atas kali','Pisang goreng ada?','Nongkrong dulu, Bro','Goyang dikit, seru']}]};
APT.C=CA;KAP.C=CK;KDP.C[NA]=CA;KDP.C[NK]=CK;KMB.nm.add(NA);KMB.nm.add(NK);
glbMuat('hotel-samudera.glb',sc=>{KDP.A[NA]={sc};const b=cari(NA);if(!b){console.warn('[apartemen] bangunan tak ada');return}b.g.scale.set(1,1,1);b.g.position.y=.1;kdpPasang(b);
  /* papan nama atap berpendar malam */if(CHJ.m){}const A=KDP.A[NA],pn=()=>{if(A.papan||!CHJ.m)return;const h=A.papan=new THREE.Mesh(POOLG,CHJ.m);h.position.set(0,6.57,2.3);h.scale.set(8.2,3.4,1);h.renderOrder=3;h.raycast=()=>{};h.userData.keep=1;A.m.add(h)};APT.papan=pn});
glbMuat('halaman-hotel.glb',sc=>{const O={x:14.7,z:1.3,ry:0},m=APT.halaman=KPR.halaman(sc,O.x,O.z,0,(cari(NA)||{}).id,.062);for(const[x,z]of[[-.02,4.05],[3.35,3.95]])kolamCahaya(m,x,.06,z,2.4,2.2);
  for(const[x,z,w,d]of[[2.92,3.35,1.1,1.1],[.28,4,.6,.6],[3.2,4.5,.6,.6],[-3.4,3.3,.3,2.3]])RECTS.push(mkRect(O.x+x,O.z+z,w,d,0));bersih([mkRect(O.x,O.z+1.3,7.2,7.2,0)]);kmbTebang((x,z)=>x>11&&x<18.4&&z>-1&&z<6.4);
  /* tiga petak parkir dalam gedung */
  [-2.72,-1.7,-.68].forEach((x,i)=>{const s={x,car:null,res:0};if(i!==1){VCOL=['#c2412f','','#3f7fb5'][i];const v=vehicle('sedan');VCOL=null;taruh(s,v)}APT.slot.push(s)})});
const W=(x,z)=>[14.7+x,1.3+z],taruh=(s,v)=>{const q=W(s.x,-.85);v.position.set(q[0],.06,q[1]);v.rotation.y=PI;if(!v.parent)world.add(v);PARKV.add(v);s.car=v;s.res=0},
  orang=at=>{const p=person();p.position.set(at[0],.06,at[1]);world.add(p);const A=KDP.A[NA];(A.lain=A.lain||[]).push(p);return p},buang=p=>{world.remove(p);const L=KDP.A[NA].lain,i=L.indexOf(p);if(i>=0)L.splice(i,1)},
  kaki=s=>[W(s.x+.5>-.3?s.x-.5:s.x+.5,.4),W(-1.7,2.7),W(.6,3.1),W(1.65,3.1),W(1.65,2.2),W(1.65,1.2)],D=W(-1.7,5.6);
const jauh=()=>{for(let k=0;k<20;k++){const e=pick(EDGES);if(e.out||e.wide)continue;const p=e.pts[e.pts.length>>1];if(Math.hypot(p[0]-14.7,p[1]-7)>22&&Math.hypot(p[0]-cam.t.x,p[1]-cam.t.z)>cam.dist*.35)return p}return null};
function mobil(){for(const s of APT.slot)if(s.car&&(!s.car.parent||s.car.userData.stolen)){s.car=null}
  if(APT.mv)return;const isi=APT.slot.filter(s=>s.car),ksg=APT.slot.filter(s=>!s.car),X=jauh();if(!X)return;
  if(isi.length&&(Math.random()<.5||!ksg.length)){const s=pick(isi),v=s.car,K=kaki(s).reverse(),p=orang(K[0]);APT.mv=1;
    mover(p,K,1.1,0,()=>{buang(p);if(v.userData.stolen||!v.parent){s.car=null;APT.mv=0;return}PARKV.delete(v);tungguKosong(D[0],D[1],2.6,v,()=>{const m=mover(v,[[v.position.x,v.position.z],W(s.x,.9),W(-1.7,2.6),W(-1.7,4.3),D],1.4,0,()=>{s.car=null;APT.mv=0;let r=routeV(D[0],D[1],X[0],X[1]);if(r.length<2)r=[D,X];mover(v,r,6,.6,()=>world.remove(v))});m.rev=1})})}
  else if(ksg.length){const s=pick(ksg);let r=routeV(X[0],X[1],D[0],D[1]);if(r.length<2)return;APT.mv=1;const v=spCar();v.position.set(X[0],.04,X[1]);world.add(v);
    mover(v,r,6,.6,()=>mover(v,[[v.position.x,v.position.z],W(-1.7,4.3),W(-1.7,2.6),W(s.x,.9),W(s.x,-.85)],1.6,0,()=>{taruh(s,v);APT.mv=0;const K=kaki(s),p=orang(K[0]);mover(p,K,1.1,0,()=>buang(p))}))}}
APT.mobil=mobil;
glbMuat('kafe-apung.glb',sc=>{KDP.A[NK]={sc};const b=cari(NK);if(!b){console.warn('[kafe apung] bangunan tak ada');return}b.g.position.y=.1;b.seats=null;if(b.apSt)world.remove(b.apSt);kdpPasang(b);
  for(const[x,z,w,d]of[[-4.2,0,2.4,3.4]]){const q=LW(b,x,z);RECTS.push(mkRect(q[0],q[1],w,d,b.ry))}});
glbMuat('tepi-kafe.glb',sc=>{const O={x:30,z:48,ry:CK.p[2]},m=KAP.tepi=KPR.halaman(sc,O.x,O.z,O.ry,(cari(NK)||{}).id,.062),Q=(x,z)=>LW(O,x,z);for(const[x,z]of[[-1.3,4.3],[-2.85,4.35]])kolamCahaya(m,x,.06,z,2.4,2.2);
  for(const[x,z,w,d]of[[-.95,3.5,.3,.3],[.95,3.5,.3,.3],[1.25,4.05,.5,.4],[-4.7,3.6,3.5,1.5]]){const q=Q(x,z);RECTS.push(mkRect(q[0],q[1],w,d,O.ry))}
  bersih([[0,3.9,3,2.6],[-4.7,3.8,3.8,2.2],[-2,3.6,2.4,1.8]].map(([x,z,w,d])=>{const q=Q(x,z);return mkRect(q[0],q[1],w,d,O.ry)}));lapang.push([O,-6.6,1.7,2.8,5.6]);
  const c=Math.cos(O.ry),s=Math.sin(O.ry);kmbTebang((x,z)=>{const dx=x-O.x,dz=z-O.z,lx=c*dx-s*dz,lz=s*dx+c*dz;return lz>1.7&&lz<4.9&&lx>-6.9&&lx<1.9||Math.abs(lz)<=2.2&&lx>-7.4&&lx<3.4});
  for(let k=0;k<5;k++){const sl={x:-5.82+k*.56,z:3.5,m:null,res:0};if(k===0||k===1||k===3)sl.m=vespaK(sl);KAP.slot.push(sl)}});
{let t0=T,err=0;tween(1e12,()=>{const dt=Math.min(.05,Math.max(0,T-t0));t0=T;try{if(!S.role||!APT.slot.length)return;APT.t-=dt;if(APT.t<=0){APT.t=22+Math.random()*22;mobil()}if(APT.papan&&CHJ.m){APT.papan();APT.papan=null}}catch(e){if(!err){err=1;console.warn('[apartemen]',e)}}})}}
