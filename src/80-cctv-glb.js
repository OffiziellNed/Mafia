/* Mafia: Kota Kecil — CCTV lampu merah (kebijakan "Pasang CCTV", 14) memakai model GLB kamera keamanan.
   Sumber: Meshy "Security Camera" 1,34 jt segitiga → ±4.000 segitiga (D:\MAFIA\_kerja-rig\cctv: dec.py, bangun.py, ekspor.py),
   tekstur 512 cel (cel_tex.py polos 16). model/cctv.glb: lensa menghadap +Z, titik asal = tengah pelat dudukan atas, panjang 1.
   Penempatan: di SETIAP lampu lalin simpang yang dipasangi CCTV, kamera digantung tepat di bawah lensa HIJAU (TLX.bbG dari 74)
     dan menghadap ke arah yang sama dengan lensa = ke mobil yang berhenti menunggu lampu itu.
   Semua kamera sekota = 1 InstancedMesh (1 draw call); yang belum terpasang/sudah dirusak diskala 0.
   camMesh (14) tetap mengembalikan grup penanda (dipakai world.remove saat CCTV dirusak); kalau GLB gagal dimuat, model kotak lama dipakai. */
const CCG={siap:0,gagal:0,im:null,sk:.42,L:null,m:new THREE.Matrix4(),nol:new THREE.Matrix4().makeScale(0,0,0)};
{const cm0=camMesh;camMesh=function(x,z){if(CCG.gagal)return cm0.apply(this,arguments);const g=new THREE.Group();g.position.set(x,0,z);g.userData.cctvGlb=1;world.add(g);return g}}
{const x=new XMLHttpRequest();x.open('GET','model/cctv.glb');x.responseType='arraybuffer';
  const gagal=e=>{console.warn('[cctv] glb gagal',e||'');CCG.gagal=1;cctvLama()};
  x.onload=()=>{if(!x.response||!x.response.byteLength||(x.status&&x.status!==200))return gagal(x.status);
    try{new THREE.GLTFLoader().parse(x.response,'',gl=>{try{cctvSiap(gl.scene||gl.scenes[0])}catch(e){gagal(e)}},gagal)}catch(e){gagal(e)}};
  x.onerror=()=>gagal();x.send()}
/* GLB gagal: grup penanda kosong yang sudah ada diganti model kotak lama */
function cctvLama(){for(const k in CCTVM){const g=CCTVM[k];if(!g||!g.userData.cctvGlb||!g.parent)continue;world.remove(g);const c=(S.cctv||[]).find(q=>q.nk===k);if(c)CCTVM[k]=camMesh(c.p[0],c.p[1])}}
function cctvSiap(sc){let mesh=null;sc.updateMatrixWorld(true);sc.traverse(o=>{if(o.isMesh&&!mesh)mesh=o});if(!mesh)throw 'tanpa mesh';
  const geo=mesh.geometry.clone();geo.applyMatrix4(mesh.matrixWorld);const map=mesh.material&&mesh.material.map;if(map)map.encoding=THREE.LinearEncoding;
  const mat=new THREE.MeshToonMaterial({color:'#ffffff',map,gradientMap:gm});mat.defines={CEL_RIM:'.5'};
  const N=Math.max(1,TLX.app.length),im=new THREE.InstancedMesh(geo,mat,N);im.frustumCulled=false;im.castShadow=true;im.userData.keep=1;
  for(let i=0;i<N;i++)im.setMatrixAt(i,CCG.nol);im.instanceMatrix.needsUpdate=true;world.add(im);CCG.im=im;CCG.siap=1}
/* matriks lokal (satuan model lampu): di bawah lensa hijau, sedikit ke belakang muka lensa, ukuran dunia CCG.sk */
function cctvLokal(){const G=TLX.bbG,s=CCG.sk/TLX.skala;if(!G||G.isEmpty())return null;
  const m=new THREE.Matrix4().makeScale(s,s,s);m.setPosition((G.min.x+G.max.x)/2,G.min.y-.012,G.min.z-.02);return m}
/* sinkron tiap .5 dtk: tampil di semua lampu simpang yang punya CCTV (dan grupnya belum dirusak); ikut posisi lampu dari editor */
function cctvSinkron(){if(!CCG.siap||!TLX.bbG)return;if(!CCG.L){CCG.L=cctvLokal();if(!CCG.L)return}
  const on=new Set();for(const k in CCTVM){const g=CCTVM[k];if(g&&g.parent)on.add(k)}
  const im=CCG.im,_p=new THREE.Vector3(),_q=new THREE.Quaternion(),_s=new THREE.Vector3(),Y=new THREE.Vector3(0,1,0);
  for(const k in TL)TL[k].app.forEach(a=>{if(a.idx===undefined||a.idx>=im.count)return;
    if(!on.has(k)){im.setMatrixAt(a.idx,CCG.nol);return}
    _p.set(a.g.position.x,0,a.g.position.z);_q.setFromAxisAngle(Y,a.g.rotation.y);_s.setScalar(TLX.skala);CCG.m.compose(_p,_q,_s).multiply(CCG.L);im.setMatrixAt(a.idx,CCG.m)});
  im.instanceMatrix.needsUpdate=true}
{let last=-9;tween(1e12,()=>{if(T-last<.5)return;last=T;try{cctvSinkron()}catch(e){console.error(e)}})}
