/* Mafia: Kota Kecil — payung warga & pemain diganti model GLB (sumber: D:\APPS\SVG\Umbrella.glb, Meshy: 3 payung berjejer → hanya yang terbuka,
   539 rb → ±5 rb segitiga lewat meshoptimizer; Blender: D:\MAFIA\Blender\payung.blend, skrip payung_bangun.py).
   Gaya cel: kanopi polos (warna rata, macam-macam per orang lewat vertex color) + gagang kayu bertekstur cel, material toon 3 nada.
   Titik asal model = pangkal batang di atas gagang; geometri digeser naik PYG.GAGANG supaya tangan menggenggam gagang bawah (di atas kait).
   Gagang selalu di genggaman: posisi payung dihitung tepat sebelum digambar (onBeforeRender, setelah tulang frame ini diperbarui)
   dari tulang tangan kanan model GLB (hand.L GLB = tangan kanan orang; telapak = sedikit melewati pergelangan searah lengan bawah),
   atau ujung lengan kanan person() lama bila model GLB tidak aktif. Payung tetap tegak (ikut arah hadap orang, sedikit miring ke belakang),
   baik saat jalan maupun berlari. Animasi buka/tutup lama (skala grup payung, 09-kota-hidup) tetap dipakai. */
const PYG={siap:0,TELAPAK:new THREE.Vector3(0,.085,.012),/* titik genggam di ruang lokal tulang tangan GLB: tengah telapak (y = searah jari, z = sisi telapak) */
  PUTAR:new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),1.4),/* pergelangan diputar: telapak menghadap batang, bukan ke bawah */geo:[],mat:null,S0:.95,GAGANG:.2,/* model digeser naik: genggaman di gagang kayu bawah (y≈−.2, tepat di atas kait), bukan di batang */
  W:['#c2412f','#3f7fb5','#2b2420','#e3b23c','#2f9e5b','#7b5ea7','#e86a8a','#f6f4ef','#e07b39','#2fa3a8','#8a2f45','#556b2f']};
function pygMuat(){const x=new XMLHttpRequest();x.open('GET','model/payung.glb');x.responseType='arraybuffer';
  x.onload=()=>{if(!x.response||!x.response.byteLength||(x.status&&x.status!==200)){console.warn('payung.glb tidak terbaca');return}
    try{new THREE.GLTFLoader().parse(x.response,'',gl=>{try{pygSiap(gl.scene||gl.scenes[0])}catch(e){console.warn('payung glb',e)}},e=>console.warn('payung glb',e))}catch(e){console.warn('payung glb',e)}};
  x.onerror=()=>console.warn('payung.glb tidak terbaca');x.send()}
function pygSiap(sc){let mesh=null;sc.traverse(o=>{if(o.isMesh&&!mesh)mesh=o});if(!mesh)return;
  const g=mesh.geometry,map=mesh.material&&mesh.material.map;if(map)map.encoding=THREE.LinearEncoding;
  const ca=g.attributes.color;if(!ca)return;const n=ca.count,mask=new Float32Array(n);for(let i=0;i<n;i++)mask[i]=ca.getX(i)>.5?1:0;
  /* satu geometri per warna: kanopi = warna, batang & gagang = putih (tekstur asli) */
  const c=new THREE.Color();PYG.geo=PYG.W.map(w=>{c.set(w);const gg=g.clone(),a=new Float32Array(n*3);
    for(let i=0;i<n;i++){const m=mask[i];a[i*3]=m?c.r:1;a[i*3+1]=m?c.g:1;a[i*3+2]=m?c.b:1}
    gg.setAttribute('color',new THREE.BufferAttribute(a,3));if(gg.attributes.color_1)gg.deleteAttribute('color_1');gg.translate(0,PYG.GAGANG,0);gg.computeBoundingSphere();return gg});
  PYG.mat=new THREE.MeshToonMaterial({color:'#ffffff',map:map||null,vertexColors:true,gradientMap:gm,side:THREE.DoubleSide});PYG.mat.defines={CEL_RIM:'.5'};
  PYG.siap=1;
  /* payung lama yang sudah sempat dibuat (hujan sebelum model termuat) diganti, status buka/tutup dipertahankan */
  if(window.UMBH)for(const o of UMBH)try{const u=o.userData.umb;if(!u||u.userData.pyg)continue;const vis=u.visible,s=u.scale.clone();
    if(u.parent)u.parent.remove(u);delete o.userData.umb;const v=umbrella(o);if(v){v.visible=vis;v.scale.copy(s)}}catch(e){console.warn('payung ganti',e)}}
/* titik genggam (dunia) di tangan kanan */
const _pyA=new THREE.Vector3(),_pyB=new THREE.Vector3(),_pyQ=new THREE.Quaternion(),_pyS=new THREE.Vector3(),_pyP=new THREE.Vector3(),_pyM=new THREE.Matrix4(),_pyT=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-.1);
function pygGenggam(o,out){const I=o.userData.kg;
  if(I&&I.o===o&&I.root&&I.root.parent){if(I.pyH===undefined){I.pyH=null;I.pyF=null;I.root.traverse(b=>{if(!b.isBone)return;const k=b.name.replace(/[^a-z]/gi,'').toLowerCase();if(k==='handl')I.pyH=b;else if(k==='forearml')I.pyF=b})}
    if(I.pyH){I.pyH.updateWorldMatrix(true,false);return I.pyH.localToWorld(out.copy(PYG.TELAPAK))}}
  const L=o.userData.limbs;if(L&&L.aR)return L.aR.localToWorld(out.set(0,-.37,.022));return o.getWorldPosition(out)}
function pygTempel(m){const u=m.userData.u,o=m.userData.o;if(!o)return;
  pygGenggam(o,_pyP);o.matrixWorld.decompose(_pyA,_pyQ,_pyS);_pyQ.multiply(_pyT);
  _pyB.set(_pyS.x*u.scale.x,_pyS.y*u.scale.y,_pyS.z*u.scale.z).multiplyScalar(PYG.S0);
  m.matrixWorld.compose(_pyP,_pyQ,_pyB)}
{const um0=umbrella;umbrella=function(o){if(!PYG.siap)return um0.apply(this,arguments);const U=o.userData;if(U.umb)return U.umb;const L=U.limbs;if(!L)return null;
  const u=new THREE.Group();u.userData.pyg=1;const k=Math.floor(Math.random()*PYG.geo.length),m=new THREE.Mesh(PYG.geo[k],PYG.mat);
  m.castShadow=true;m.receiveShadow=false;m.frustumCulled=false;m.matrixAutoUpdate=false;m.userData.u=u;m.userData.o=o;m.raycast=()=>{};
  /* matriks dunia ditulis ulang tepat sebelum digambar (juga untuk peta bayangan) */
  m.onBeforeRender=function(){pygTempel(this)};m.updateMatrixWorld=function(){};u.add(m);
  u.position.set(0,.9,0);u.visible=false;o.add(u);U.umb=u;(window.UMBH||(window.UMBH=new Set())).add(o);return u}}
/* pose lengan berpayung tetap dari 08 (lengan kanan diangkat ke depan); grup payung model baru tidak diputar/digeser oleh lengan lagi */
/* pergelangan GLB diputar selama payung terbuka; dikembalikan sekali saat payung ditutup (tulang tangan juga dipakai 66-pemain-motor) */
function pygTangan(o,buka){const I=o.userData.kg;if(!I||I.o!==o)return;if(I.pyH===undefined)pygGenggam(o,_pyA);const H=I.pyH;if(!H)return;
  if(buka){if(!I.pyRol){I.pyQ0=H.quaternion.clone();I.pyRol=1}H.quaternion.copy(I.pyQ0).multiply(PYG.PUTAR)}else if(I.pyRol){H.quaternion.copy(I.pyQ0);I.pyRol=0}}
{const up0=umbPose;umbPose=function(o,L,dt){const u=o.userData.umb;if(!u||!u.userData.pyg){pygTangan(o,0);return up0.apply(this,arguments)}if(!u.visible){pygTangan(o,0);return false}pygTangan(o,1);
  const e=Math.min(1,dt*10);L.aR.rotation.x+=(-1.0-L.aR.rotation.x)*e;L.aR.rotation.z+=(-.26-L.aR.rotation.z)*e;return true}}
pygMuat();
