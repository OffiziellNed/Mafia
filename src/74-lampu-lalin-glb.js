/* Mafia: Kota Kecil — lampu lalu lintas model GLB (model/lampu-lalin.glb, tiang besi klasik + kepala 3 lensa + kotak penyeberang).
   Model Meshy 314 ribu segitiga → ±7.800 segitiga di Blender (D:\MAFIA\_kerja-rig\lalin\prep.py), alas di (0,0,0), lensa menghadap +Z.
   Bahan: TLX_body (badan), TLX_r / TLX_y / TLX_g (lensa merah, oranye, hijau), TLX_hand (gambar tangan di kotak penyeberang → diganti ikon).
   Semua lampu (02: TL[simpang].app[i], punya .g grup lama & .mats warna) digambar dengan InstancedMesh → 5 draw call sekota.
   - Kanopi (tudung) tiap lensa: setengah silinder menutup atas & sisi sampai lewat ujung lensa, jadi lensa tidak terlihat dari atas.
   - Lampu penyeberang: ikon telapak tangan; HIJAU saat lampu kendaraan merah (boleh menyeberang), MERAH saat hijau/oranye.
   - Warna lensa per lampu disalin tiap langkah dari a.mats (stepLights 02: hijau 7 dtk → oranye 2 dtk → merah, bergantian per arah).
   - Editor Peta, alat "8 Objek": tiap lampu bisa dipilih, diseret, diputar (R / Shift+R, [ ], T). Disimpan di file editor bagian
     "lalin": { "Lampu Lalin N1 1": [x, z, ry], ... } (EDL.lalin, dibaca 03).
     Dihapus (Delete / tombol Hapus) = "lalinHapus": ["Lampu Lalin N1 1", ...]; kendaraan tidak lagi berhenti di lengan itu. Bisa dikembalikan lewat alat yang sama.
   Lensa & ikon memakai MeshBasicMaterial → tetap menyala terang siang & malam. */
const TLX={tinggi:1.903,skala:2.95/1.903,im:{},app:[]};const LALINP=[];
/* daftar lampu + nama tetap per simpang, posisi dari editor diterapkan ke grup lama (dipakai juga bila GLB gagal dimuat) */
{let n=0;for(const k in TL)TL[k].app.forEach((a,i)=>{if(!a.g)return;a.nama='Lampu Lalin '+k+' '+(a.no||i+1);a.idx=n++;a.sim=k;TLX.app.push(a);
  const v=typeof EDL!=='undefined'&&EDL.lalin&&EDL.lalin[a.nama];if(v){a.g.position.x=v[0];a.g.position.z=v[1];a.g.rotation.y=v[2];a.p=[v[0],v[1]]}
  /* penanda untuk Editor (tidak tergambar; hanya bisa diklik saat editor terbuka) */
  const pg=new THREE.Group();pg.position.set(a.g.position.x,0,a.g.position.z);pg.rotation.y=a.g.rotation.y;pg.userData.objek=a.nama;pg.userData.lalin=a;pg.userData.edKat='lalin';pg.userData.edTaruh=g=>lalinTaruh(g);
  const m=new THREE.Mesh(new THREE.BoxGeometry(1.4,3.1,.8),new THREE.MeshBasicMaterial());m.position.set(-.35,1.55,0);m.visible=false;
  const rc=m.raycast;m.raycast=function(){if(window.EDITOR_ON)return rc.apply(this,arguments)};pg.add(m);world.add(pg);a.pg=pg;LALINP.push(pg)})}
/* hapus / kembalikan satu lampu: gambar, penanda editor, giliran hijau di simpangnya. Simpang tanpa lampu tersisa = simpang bebas */
const LALINTL={};
function lalinHapus(a,ya){if(!a||!!a.hapus===!!ya)return;const k=a.sim;a.hapus=ya?1:0;
  if(ya){const L=TL[k];if(L){const i=L.app.indexOf(a);if(i>=0)L.app.splice(i,1);L.g=0;L.yellow=false;L.t=0;if(!L.app.length){LALINTL[k]=L;delete TL[k]}}if(a.pg)world.remove(a.pg);const r=RECTS.findIndex(r=>r.tl&&Math.hypot(r.x-a.p[0],r.z-a.p[1])<.1);if(r>=0)a.rc=RECTS.splice(r,1)[0]}
  else{if(!TL[k])TL[k]=LALINTL[k]||{app:[],g:0,t:0,yellow:false};const L=TL[k];L.app.push(a);L.app.sort((p,q)=>p.idx-q.idx);L.g=0;L.yellow=false;L.t=0;if(a.pg)world.add(a.pg);if(a.rc){RECTS.push(a.rc);a.rc=null}}
  if(!Object.keys(TLX.im).length)a.g.visible=!ya;if(typeof CCG!=='undefined'&&CCG.im&&ya){CCG.im.setMatrixAt(a.idx,CCG.nol);CCG.im.instanceMatrix.needsUpdate=true}lalinMatriks(a.idx)}

/* dipanggil editor (31 markO) setelah penanda digeser/diputar */
function lalinTaruh(pg){const a=pg.userData.lalin;if(!a)return;a.g.position.x=pg.position.x;a.g.position.z=pg.position.z;a.g.rotation.y=pg.rotation.y;a.p=[pg.position.x,pg.position.z];lalinMatriks(a.idx)}
const _lm4=new THREE.Matrix4(),_lq=new THREE.Quaternion(),_lp=new THREE.Vector3(),_ls=new THREE.Vector3(),_lY=new THREE.Vector3(0,1,0);
function lalinMatriks(i){const a=TLX.app[i];if(!a)return;_lp.set(a.g.position.x,0,a.g.position.z);_lq.setFromAxisAngle(_lY,a.g.rotation.y);_ls.setScalar(a.hapus?0:TLX.skala);_lm4.compose(_lp,_lq,_ls);
  for(const nm in TLX.im){const im=TLX.im[nm];im.setMatrixAt(i,_lm4);im.instanceMatrix.needsUpdate=true}}
/* ikon telapak tangan putih di atas transparan (diwarnai warna instance) */
function lalinTanganTex(){const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d');c.fillStyle='#fff';
  const rr=(x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();c.fill()};
  rr(36,56,54,50,16);/* telapak */for(const[x,y,h]of[[37,22,46],[50,14,54],[63,16,52],[76,24,44]])rr(x,y,12,h,6);/* 4 jari */
  c.save();c.translate(40,78);c.rotate(-.75);rr(-28,-7,32,14,7);c.restore();/* jempol */
  rr(44,100,38,16,6);/* pergelangan */
  const t=new THREE.CanvasTexture(cv);return t}
{const x=new XMLHttpRequest();x.open('GET','model/lampu-lalin.glb');x.responseType='arraybuffer';
  x.onload=()=>{if(!x.response||!x.response.byteLength||(x.status&&x.status!==200)){console.warn('[lalin] glb tidak terbaca',x.status);return}
    try{new THREE.GLTFLoader().parse(x.response,'',gl=>{try{lalinGLB(gl.scene||gl.scenes[0])}catch(e){console.warn('[lalin]',e)}},e=>console.warn('[lalin]',e))}catch(e){console.warn('[lalin]',e)}};
  x.onerror=()=>console.warn('[lalin] glb gagal dibaca');x.send()}
function lalinGLB(sc){sc.updateMatrixWorld(true);const parts={};
  sc.traverse(o=>{if(!o.isMesh)return;let g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);if(g.index)g=g.toNonIndexed();if(g.attributes.uv)g.deleteAttribute('uv');
    const nm=(o.material&&o.material.name)||'TLX_body';(parts[nm]=parts[nm]||[]).push(g)});
  const A=TLX.app;if(!A.length)return;
  const bb=nm=>{const b=new THREE.Box3();(parts[nm]||[]).forEach(g=>{g.computeBoundingBox();b.union(g.boundingBox)});return b};
  /* kotak lensa hijau & badan (satuan model) untuk CCTV di bawah lampu hijau (80-cctv-glb) */TLX.bbG=bb('TLX_g');TLX.bbR=bb('TLX_r');TLX.bbB=bb('TLX_body');
  const kotak=(w,h,d,x,y,z)=>{const g=new THREE.BoxGeometry(w,h,d).toNonIndexed();g.deleteAttribute('uv');g.translate(x,y,z);return g};
  /* kanopi (tudung) tiap lensa: setengah silinder ±240° menutup atas & sisi, dari muka rumah lampu sampai lewat ujung kubah lensa.
     Dua kulit (luar + dalam, normal dibalik) supaya tetap padat dilihat dari depan/bawah dengan bahan satu sisi. */
  const tudung=(r,L,x,y,z)=>{const out=[];for(const[rr,balik]of[[r,0],[r-.008,1]]){let g=new THREE.CylinderGeometry(rr,rr,L,14,1,true,Math.PI/2-1.1,Math.PI+2.2).toNonIndexed();g.deleteAttribute('uv');
      if(balik){const P=g.attributes.position.array,N=g.attributes.normal.array;for(let k=0;k<P.length;k+=9)for(let q=0;q<3;q++){const t=P[k+3+q];P[k+3+q]=P[k+6+q];P[k+6+q]=t;const u=N[k+3+q];N[k+3+q]=N[k+6+q];N[k+6+q]=u}for(let k=0;k<N.length;k++)N[k]=-N[k]}
      g.rotateX(Math.PI/2);g.translate(x,y,z);out.push(g)}return out};
  for(const c of['TLX_r','TLX_y','TLX_g']){const b=bb(c);if(b.isEmpty())continue;const cx=(b.min.x+b.max.x)/2,cy=(b.min.y+b.max.y)/2,r=Math.max(b.max.x-b.min.x,b.max.y-b.min.y)/2+.02,
      z0=b.min.z-.015,z1=b.max.z+.01;tudung(r,z1-z0,cx,cy,(z0+z1)/2).forEach(g=>parts.TLX_body.push(g))}
  /* lampu penyeberang: pelat gelap + ikon telapak tangan menghadap depan */
  const hb=bb('TLX_hand');let ikon=null;
  if(!hb.isEmpty()){const hx=(hb.min.x+hb.max.x)/2,hy=(hb.min.y+hb.max.y)/2,hz=hb.max.z,S=Math.max(.1,Math.max(hb.max.x-hb.min.x,hb.max.y-hb.min.y)*1.15);
    parts.TLX_body.push(kotak(S*1.15,S*1.15,.012,hx,hy,hz-.002));ikon=new THREE.PlaneGeometry(S,S);ikon.translate(hx,hy,hz+.006)}
  delete parts.TLX_hand;
  const lensa=new THREE.MeshBasicMaterial({color:'#ffffff'});lensa.userData.shared=1;
  const tangan=new THREE.MeshBasicMaterial({map:lalinTanganTex(),transparent:true,alphaTest:.4,depthWrite:false});tangan.userData.shared=1;
  const mats={TLX_body:M('#2f3033'),TLX_r:lensa,TLX_y:lensa,TLX_g:lensa,TLX_ikon:tangan};if(ikon)parts.TLX_ikon=[ikon];
  for(const nm in parts){const geo=parts[nm].length>1?concatGeo(parts[nm],true):parts[nm][0];geo.userData.shared=1;
    const im=new THREE.InstancedMesh(geo,mats[nm]||mats.TLX_body,A.length);
    A.forEach((a,i)=>{if(/TLX_[ryg]$/.test(nm))im.setColorAt(i,a.mats[nm.slice(-1)].color);else if(nm==='TLX_ikon')im.setColorAt(i,new THREE.Color('#ff3b30'))});
    im.frustumCulled=false;im.castShadow=nm==='TLX_body';im.receiveShadow=nm==='TLX_body';im.raycast=()=>{};im.userData.keep=1;im.name='lalin_'+nm;world.add(im);TLX.im[nm]=im}
  A.forEach((a,i)=>{lalinMatriks(i);a.g.visible=false});lalinWarna()}
/* warna lensa & ikon tangan: lensa = warna a.mats (stepLights); tangan hijau bila lampu kendaraan merah, merah bila hijau/oranye */
const LLN_H=new THREE.Color('#3ddc6a'),LLN_M=new THREE.Color('#ff3b30');
function lalinWarna(){for(const c of['r','y','g']){const im=TLX.im['TLX_'+c];if(!im||!im.instanceColor)continue;TLX.app.forEach((a,i)=>im.setColorAt(i,a.mats[c].color));im.instanceColor.needsUpdate=true}
  const ik=TLX.im.TLX_ikon;if(ik&&ik.instanceColor){TLX.app.forEach((a,i)=>{const merah=a.mats.r.color.getHex()===new THREE.Color(TLC.r[0]).getHex();ik.setColorAt(i,merah?LLN_H:LLN_M)});ik.instanceColor.needsUpdate=true}}
{const sl0=stepLights;stepLights=function(){const r=sl0.apply(this,arguments);try{lalinWarna()}catch(e){}return r}}
/* lampu yang sudah dihapus lewat editor */for(const n of(typeof EDL!=='undefined'&&EDL.lalinHapus)||[])lalinHapus(TLX.app.find(a=>a.nama===n),true);
