/* Mafia: Kota Kecil — tiang lampu jalan model GLB (model/tiang-lampu.glb, tiang modern hitam berlengan).
   Model asli 79 ribu segitiga + tekstur → dikecilkan di Blender jadi ±1.560 segitiga, warna polos (TL_pole) + kaca lampu (TL_lamp),
   alas di titik (0,0,0), lengan menghadap +Z (= arah jalan). Kerja: D:\MAFIA\_kerja-rig\tiang\prep.py.
   Semua tiang (03: TIANG [x,z,ux,uz,tinggi]) digambar dengan InstancedMesh: 2 draw call untuk seluruh kota.
   Tiang lama (kotak, silinder & kabel di grup TIANGG) disembunyikan setelah model siap; kabel digambar ulang jadi satu LineSegments
   dari pasangan tiang 03 KABEL [[i,j],…] supaya ikut bila tiang dipindah.
   Kolam cahaya di aspal (LAMPPL) digeser ke bawah kepala lampu yang baru. Malam: kaca + panel lampu menyala persis seperti tiang lama (bahan M('#fff1b8'), emisi diatur 11 dayNight).
   Editor Peta, alat "8 Objek": tiap tiang ("Lampu Jalan N") bisa dipilih, diseret, diputar (R / Shift+R, [ ], T; arah putar = arah lengan lampu).
   Disimpan di file editor bagian "tiang": { "Lampu Jalan 3": [x, z, ry], ... } (EDL.tiang, dibaca 03). Tiang bawaan tidak bisa dihapus.
   Tiang tambahan & kabel tambahan/putus: alat "10 Tiang listrik" (76), data di bagian "listrik" (lampu, lepas, k). */
const TLG={tinggi:1.917,raih:.651,kaca:null,im:[],kabel:null,n0:0,cap:0};const TIANGP=[];
/* tiang lampu tambahan dari Editor (alat "10 Tiang listrik", mode 💡): EDL.listrik.lampu [[x,z,ry] | null(dihapus), …], indeks TIANG = n0 + urutan → stabil.
   Tiang terhapus tetap memegang slotnya (t[5]=1: tak tergambar, kolam cahaya & penanda disembunyikan). */
function tiangPenanda(i){const t=TIANG[i],nama='Lampu Jalan '+(i+1),pg=new THREE.Group();pg.position.set(t[0],0,t[1]);pg.rotation.y=Math.atan2(t[2],t[3]);
  Object.assign(pg.userData,{objek:nama,edKat:'tiang',idx:i,edTaruh:g=>tiangTaruh(g)});
  const h=t[4],m=new THREE.Mesh(new THREE.BoxGeometry(.5,h,.5+h*.35),new THREE.MeshBasicMaterial());m.position.set(0,h/2,h*.15);m.visible=false;
  const rc=m.raycast;m.raycast=function(){if(window.EDITOR_ON&&!TIANG[i][5])return rc.apply(this,arguments)};pg.add(m);world.add(pg);TIANGP[i]=pg}
function tiangTambah(x,z,ry){const i=TIANG.length;TIANG.push([x,z,Math.sin(ry),Math.cos(ry),3.6]);
  if(typeof POOLG!=='undefined'){const pl=new THREE.Mesh(POOLG,POOLM);pl.rotation.x=-Math.PI/2;pl.scale.set(5.5,5.5,1);pl.position.set(x,.06,z);pl.renderOrder=2;pl.raycast=()=>{};world.add(pl);LAMPPL[i]=pl}
  tiangPenanda(i);if(TLG.im.length){if(TIANG.length>TLG.cap)tiangInstans();else{TLG.im.forEach(im=>im.count=TIANG.length);tiangMatriks(i)}}return i}
function tiangHapus(i,hapus){const t=TIANG[i];if(!t||i<TLG.n0)return;t[5]=hapus?1:0;if(LAMPPL[i])LAMPPL[i].visible=!hapus;tiangMatriks(i);tiangKabel()}
if(typeof TIANG!=='undefined'){TLG.n0=TIANG.length;TIANG.forEach((t,i)=>tiangPenanda(i));
  const LB=typeof EDL!=='undefined'&&EDL.listrik&&EDL.listrik.lampu||[];LB.forEach(v=>{const i=tiangTambah(v?v[0]:0,v?v[1]:0,v?v[2]:0);if(!v)tiangHapus(i,1)});
  /* posisi/arah dari editor (alat 8 Objek / 10): berlaku untuk tiang bawaan & tambahan */
  TIANG.forEach((t,i)=>{const v=typeof EDL!=='undefined'&&EDL.tiang&&EDL.tiang['Lampu Jalan '+(i+1)];if(!v||t[5])return;t[0]=v[0];t[1]=v[1];t[2]=Math.sin(v[2]);t[3]=Math.cos(v[2]);
    const pg=TIANGP[i];pg.position.set(v[0],0,v[1]);pg.rotation.y=v[2];if(LAMPPL[i]&&!TLG.im.length){LAMPPL[i].position.x=v[0];LAMPPL[i].position.z=v[1]}})}
/* dipanggil editor (31 markO / 76) setelah penanda digeser/diputar */
function tiangTaruh(pg){const i=pg.userData.idx,t=TIANG[i];if(!t)return;t[0]=pg.position.x;t[1]=pg.position.z;t[2]=Math.sin(pg.rotation.y);t[3]=Math.cos(pg.rotation.y);tiangMatriks(i);tiangKabel();if(typeof listrikBangun==='function')listrikBangun()}
const _tm4=new THREE.Matrix4(),_tq=new THREE.Quaternion(),_tp=new THREE.Vector3(),_ts=new THREE.Vector3(),_tY=new THREE.Vector3(0,1,0);
function tiangMatriks(i){const[x,z,ux,uz,h]=TIANG[i],s=TIANG[i][5]?0:h/TLG.tinggi;_tq.setFromAxisAngle(_tY,Math.atan2(ux,uz));_tp.set(x,0,z);_ts.set(s,s,s);_tm4.compose(_tp,_tq,_ts);
  for(const im of TLG.im){im.setMatrixAt(i,_tm4);im.instanceMatrix.needsUpdate=true}
  /* kolam cahaya ke bawah kepala lampu */const pl=LAMPPL[i];if(pl&&TLG.im.length){const r=TLG.raih*h/TLG.tinggi*.92;pl.position.x=x+ux*r;pl.position.z=z+uz*r}}
/* kabel antartiang lampu bawaan (03 KABEL) kecuali yang diputus di editor (EDL.listrik.lepas); kabel tambahan digambar 76 */
function tiangKabel(){if(!TLG.kabel||typeof KABEL==='undefined')return;const P=[],N=6,LP=typeof listrikData==='function'?listrikData().lepas:typeof EDL!=='undefined'&&EDL.listrik&&EDL.listrik.lepas||[];
  for(const[a,b]of KABEL){const A=TIANG[a],C=TIANG[b];if(!A||!C||A[5]||C[5])continue;if(LP.some(([x,y])=>(x===a&&y===b)||(x===b&&y===a)))continue;
    const ya=A[4]*.985,yb=C[4]*.985,L=Math.hypot(C[0]-A[0],C[1]-A[1]);if(L>30)continue;
    for(let k=0;k<N;k++){for(const u of[k/N,(k+1)/N])P.push(A[0]+(C[0]-A[0])*u,ya+(yb-ya)*u-1.6*u*(1-u),A[1]+(C[1]-A[1])*u)}}
  const g=TLG.kabel.geometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeBoundingSphere()}
{if(typeof TIANG!=='undefined'&&TIANG.length){const x=new XMLHttpRequest();x.open('GET','model/tiang-lampu.glb');x.responseType='arraybuffer';
  x.onload=()=>{if(!x.response||!x.response.byteLength||(x.status&&x.status!==200)){console.warn('[tiang] glb tidak terbaca',x.status);return}
    try{new THREE.GLTFLoader().parse(x.response,'',gl=>{try{tiangGLB(gl.scene||gl.scenes[0])}catch(e){console.warn('[tiang]',e)}},e=>console.warn('[tiang]',e))}catch(e){console.warn('[tiang]',e)}};
  x.onerror=()=>console.warn('[tiang] glb gagal dibaca');x.send()}}
function tiangGLB(sc){sc.updateMatrixWorld(true);const parts={};
  sc.traverse(o=>{if(!o.isMesh)return;let g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);if(g.index)g=g.toNonIndexed();if(g.attributes.uv)g.deleteAttribute('uv');const nm=(o.material&&o.material.name)||'TL_pole';(parts[nm]=parts[nm]||[]).push(g)});
  /* kaca lampu = bahan bersama M('#fff1b8') yang sama dengan lampu tiang lama: 11 dayNight menyalakan emisinya tiap malam */
  const mats={TL_pole:M('#383b41'),TL_lamp:M('#fff1b8')};
  /* panel lampu di bawah kepala tiang, seukuran kotak lampu tiang lama (.3×.36 pada tiang 3,6) → cahaya terlihat jelas dari kamera atas */
  {const L=parts.TL_lamp||[];const bb=new THREE.Box3();L.forEach(g=>{g.computeBoundingBox();bb.union(g.boundingBox)});
    if(!bb.isEmpty()){const s0=3.6/TLG.tinggi,c=bb.getCenter(new THREE.Vector3()),pn=new THREE.BoxGeometry(.3/s0,.07/s0,.36/s0).toNonIndexed();pn.deleteAttribute('uv');pn.translate(c.x,bb.min.y-.012,c.z);L.push(pn)}}
  TLG.geo={};for(const nm in parts){const geo=parts[nm].length>1?concatGeo(parts[nm],true):parts[nm][0];geo.userData.shared=1;TLG.geo[nm]=geo}TLG.mats=mats;tiangInstans();
  /* tiang lama: sembunyikan bagian padat & kabel lama, kabel baru satu LineSegments */
  let wm=null;if(TIANGG)TIANGG.traverse(o=>{if(o.isMesh)o.visible=false;if(o.isLine){wm=wm||o.material;o.visible=false}});
  const kb=new THREE.LineSegments(new THREE.BufferGeometry(),wm||(typeof WM!=='undefined'?WM:new THREE.LineBasicMaterial({color:'#2b2420'})));kb.frustumCulled=false;kb.raycast=()=>{};kb.userData.keep=1;world.add(kb);TLG.kabel=kb;
  tiangKabel()}
/* (buat ulang) InstancedMesh dengan cadangan slot untuk tiang tambahan dari editor; count = jumlah tiang */
function tiangInstans(){TLG.im.forEach(im=>{world.remove(im);im.dispose&&im.dispose()});TLG.im=[];TLG.cap=TIANG.length+48;
  for(const nm in TLG.geo){const im=new THREE.InstancedMesh(TLG.geo[nm],TLG.mats[nm]||TLG.mats.TL_pole,TLG.cap);im.count=TIANG.length;
    im.frustumCulled=false;/* instance tersebar sekota; bola batas geometri dasar tidak mewakili */
    im.castShadow=nm!=='TL_lamp';im.receiveShadow=true;im.raycast=()=>{};im.userData.keep=1;im.name='tiang_'+nm;world.add(im);TLG.im.push(im)}
  for(let i=0;i<TIANG.length;i++)tiangMatriks(i)}
