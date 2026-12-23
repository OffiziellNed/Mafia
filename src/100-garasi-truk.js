/* Mafia: Kota Kecil — Garasi Truk Pasar Sukamaju + halaman belakang (model/garasi-truk.glb, halaman-truk.glb).
   Memakai pemasang 96 (KDP) & pembantu halaman 99 (KPR.halaman). Koordinat = lokal garasi (depan +z ke jalan, -x = Pasar Sembako).
   - Petak kiri (x -1,92): pickup pasar parkir di dalam; b.doors = objek bayangan yang digerakkan garage() (08), pintu model mengikuti.
     Selama garageTrip (stepPasarTruck, 10) pickup yang parkir disembunyikan. Petak kanan tertutup; pickup kedua dimuati di halaman.
   - Gudang: pintu ayun, juru catat, dan kuli/pedagang yang masuk. Belakang: pondok sopir, kebun sayur, toren. */
const GTP={n:0,k:0,t:0};
{const PI=Math.PI,H=PI/2,NM='Garasi Truk Pasar',O={x:10.34,z:52.067,ry:-1.5448},BX=-1.92,baju=(shirt,pants='#2f3440')=>({shirt,pants,type:.45}),W=(x,z)=>LW(O,x,z);
const C={f:'garasi-truk',p:[O.x,O.z,O.ry],w:5.8,d:3,R:[5.95,3.4],top:3.3,eng:[1.95,.42,1.47],lt:.09,lx:2.9,h:[[1.6,.09]],muka:[[1.7,4.4],[1.95,3.9],[1.95,2.2],[1.95,1.05]],kolam:[[1.95,.11,.1,1.8,2.8],[1.95,.08,2.2,2,1.8],[BX,.11,.2,2,2.8]],
  tetap:[[2.3,-.04,-.05,1,baju('#2f9e6b')],[-1.03,2.05,.04,0,baju('#ee8b34'),H],[-2.3,-3.62,.05,1,baju('#3f7a4f')],[-1.5,-3.62,.05,1,baju('#33689a')],[.55,-3.25,.05,0,baju('#d9a23a','#4a3b30')]],jaga:[0,24],jauh:4,dalam:0,halus:/tulisan|tinta|bunga|lampu|karpet|kertas|ubin|terakota|air|marka/,
  tamu:[{spots:()=>[{x:2.3,z:.76,ry:PI,lewat:[[1.98,.95]]},{x:1.5,z:-.4,ry:-H,lewat:[[1.8,.6]]},{x:1.65,z:-.98,ry:PI,lewat:[[1.75,.5]]}],max:()=>inH(4,18)?3:1,every:[5,13],stay:[14,32],R:16,say:()=>['Dua karung beras, Bang','Timbangannya pas ya!','Sayur dari Pak Darto sudah datang?','Tomatnya segar-segar','Catat dulu di buku, Mbak']}]};
KDP.C[NM]=C;if(typeof KMB!=='undefined')KMB.nm.add(NM);
const pickupHijau=()=>{const v0=VCOL;VCOL='#3f8a5e';const v=vehicle('pickup');VCOL=v0;v.userData.keep=1;return v};
function lengkap(b){const A=KDP.A[NM];if(!A||!A.m||!b.g||b.gone)return;GTP.b=b;
  const o=new THREE.Object3D();o.userData.y0=1.01;b.doors=[o];
  const g=new THREE.Group();g.userData.keep=1;g.position.y=1.76;A.m.add(g);glbPintu(A.sc,'GulungKiri',g,0,0,b.id).position.y=-1.76;GTP.pintu=g;
  const g2=new THREE.Group();g2.userData.keep=1;A.m.add(g2);glbPintu(A.sc,'GulungKanan',g2,0,0,b.id);
  const v=pickupHijau();v.position.set(BX,.09-b.g.position.y,-.4);b.g.add(v);GTP.mobil=v}
{const b0=build;build=function(b){const r=b0.apply(this,arguments);if(b&&b.name===NM)try{lengkap(b)}catch(e){console.warn('[garasi truk]',e)}return r}}
glbMuat('garasi-truk.glb',sc=>{KDP.A[NM]={sc};const b=named[NM];if(!b){console.warn('[garasi truk] bangunan tak ada');return}kdpPasang(b);lengkap(b)});
glbMuat('halaman-truk.glb',sc=>{const m=KPR.halaman(sc,O.x,O.z,O.ry,(named[NM]||{}).id,.062);
  for(const[x,y,z]of[[-3.45,.06,3.95],[.95,.06,4.1],[-1.9,.42,-3.95]])kolamCahaya(m,x,y,z,2.4,2.2);
  for(const[x,z,w,d]of[[-3.25,2.4,.6,.9],[-3.25,3.3,.4,.8],[3,2.15,.9,.7],[1.15,2.7,.5,.8],[2.95,3.75,.5,1],[-.18,2.65,1.05,2.05],[-1.9,-3.95,2.1,1.6],[.55,-2.6,1.1,.9],[1.85,-2.6,1.1,.9],[-3.2,-5.4,.7,.7]]){const q=W(x,z);RECTS.push(mkRect(q[0],q[1],w,d,O.ry))}
  /* semak liar di belakang & samping depan ditebang; rumput dibersihkan */
  const c=Math.cos(O.ry),s=Math.sin(O.ry);kmbTebang((x,z)=>{const dx=x-O.x,dz=z-O.z,lx=c*dx-s*dz,lz=s*dx+c*dz;return lx>-4.1&&lx<3.4&&lz>-6.1&&lz<5.3&&!(lx>.6&&lz<-3.8)});
  const L=[[-.2,3.2,7,3.8],[-.5,-2.6,6.4,1.7],[-1.6,-4.6,4.2,2.9]].map(([x,z,w,d])=>{const q=W(x,z);return mkRect(q[0],q[1],w,d,O.ry)});L.forEach(clearArea);
  /* rumput kering tanah ladang (FARMDRY 03, kerucut dari Editor Peta 31) */
  const bersih=()=>world.traverse(im=>{if(!im.isInstancedMesh||!(im.geometry&&(im.geometry.type==='ConeGeometry')||(window.FARMDRY||[]).includes(im)))return;const a=im.instanceMatrix.array;let ch=0;im.updateWorldMatrix(true,false);const px=im.matrixWorld.elements[12],pz=im.matrixWorld.elements[14];for(let i=0;i<im.count;i++)if(a[i*16+15]&&L.some(r=>dRect(r,a[i*16+12]+px,a[i*16+14]+pz)<.05)){a.fill(0,i*16,i*16+16);ch=1}if(ch)im.instanceMatrix.needsUpdate=true});
  bersih();wait(3,bersih);
  /* pickup kedua, sedang dimuati di depan petak kanan */const v=pickupHijau(),q=W(-.18,2.65);v.position.set(q[0],.06,q[1]);v.rotation.y=O.ry;
  [[-.2,-.75,'#d8c7a0'],[.2,-.75,'#c99c63'],[-.2,-.35,'#7fb84f'],[.2,-.35,'#d23b36'],[0,-.72,'#d8c7a0',.22]].forEach(([x,z,w,y=0])=>box(v,.3,.2,.3,w,x,.46+y,z,{edge:false}));world.add(v)});
{const t0=garageTrip;garageTrip=function(gb,type,stops,done,bx=0){if(gb!==GTP.b||!GTP.mobil)return t0(gb,type,stops,done,bx);GTP.n++;return GTP.v=t0(gb,type,stops,()=>{GTP.n--;done&&done()},BX)}}
const tik=dt=>{const b=GTP.b;if(!b||!GTP.pintu)return;const buka=(1-b.doors[0].scale.y)/.92,mau=GTP.n?buka:inH(5,19)?1:0;GTP.k+=Math.sign(mau-GTP.k)*Math.min(Math.abs(mau-GTP.k),dt*1.2);GTP.pintu.scale.y=1-GTP.k*.93;GTP.mobil.visible=!GTP.n;
  const A=KDP.A[NM];if(A&&A.org&&A.org[4]&&!inH(6,17))A.org[4].visible=false};
{let t0=T,err=0;tween(1e12,()=>{const dt=Math.min(.05,Math.max(0,T-t0));t0=T;try{tik(dt)}catch(e){if(!err){err=1;console.warn('[garasi truk] tik',e)}}})}}
