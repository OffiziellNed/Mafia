/* Mafia: Kota Kecil — halaman Kantor Bupati (model/halaman-bupati.glb): taman air mancur + prasasti (kiri), taman umbul-umbul + pos satpam (kanan depan),
   pagar, selasar, papan nama kompleks & garis parkir belakang. Aspal, mobil, satpam, dan Pengadilan: 93-kompleks.js.
   Koordinat model = lokal kantor (depan +z). Depan tangga sengaja kosong (demo, pasar murah, jalur tamu 87). Kaca pos memakai PKM.kaca (menyala malam, 91).
   glbPasang(): pemasang GLB warna polos dipakai bersama 90. */
function glbMuat(f,cb){const x=new XMLHttpRequest();x.open('GET','model/'+f);x.responseType='arraybuffer';
  x.onload=()=>{if(!x.response||!x.response.byteLength||(x.status&&x.status!==200)){console.warn('['+f+'] tidak terbaca',x.status);return}
    try{new THREE.GLTFLoader().parse(x.response,'',gl=>{try{cb(gl.scene||gl.scenes[0])}catch(e){console.warn('['+f+']',e)}},e=>console.warn('['+f+']',e))}catch(e){console.warn('['+f+']',e)}};
  x.onerror=()=>console.warn('['+f+'] gagal dibaca');x.send()}
const glbSimpul=(o,sc)=>{while(o.parent&&o.parent!==sc)o=o.parent;return o.name||''};
/* daun pintu bernama → grup berengsel di (ex,ez) */
function glbPintu(sc,nama,m,ex,ez,bid){const g=new THREE.Group();g.userData.keep=1;g.position.set(ex,0,ez);sc.traverse(o=>{if(!o.isMesh||glbSimpul(o,sc)!==nama)return;const q=o.geometry.clone();q.translate(-ex,0,-ez);add(q,M('#'+o.material.color.clone().convertLinearToSRGB().getHexString()),g,0,0,0,/kaca/.test(o.material.name)?{edge:false,noink:1,cs:false}:{})});mergeGroup(g);g.traverse(o=>{if(o.isMesh)o.userData.bid=bid});m.add(g);return g}
function glbPasang(sc,m,bid,halus){const kc=[];sc.traverse(o=>{if(!o.isMesh||/^(Pintu|Lonceng|Aspal|Gulung|Sirene)/.test(glbSimpul(o,sc)))return;const nm=o.material.name,cl='#'+o.material.color.clone().convertLinearToSRGB().getHexString();
    if(/kaca/.test(nm)){const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone(),n=q.attributes.position.count,C=new Float32Array(n*3),c=new THREE.Color(cl);for(let j=0;j<n;j++){C[j*3]=c.r;C[j*3+1]=c.g;C[j*3+2]=c.b}q.setAttribute('color',new THREE.BufferAttribute(C,3));kc.push(q);return}
    add(o.geometry,/lampu/.test(nm)?glow(cl):M(cl),m,0,0,0,halus.test(nm)?{edge:false,noink:1,cs:false}:{})});
  if(!PKM.kaca){PKM.kaca=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:gm});PKM.kaca.userData.shared=1}
  if(kc.length){const q=new THREE.Mesh(concatGeo(kc,true),PKM.kaca);q.userData.keep=1;q.receiveShadow=true;m.add(q)}
  mergeGroup(m);m.traverse(o=>{if(o.isMesh)o.userData.bid=bid})}
/* kolam cahaya di lantai (ikut lampu jalan) */
function kolamCahaya(m,x,y,z,w,d){const p=new THREE.Mesh(POOLG,POOLM);p.rotation.x=-Math.PI/2;p.scale.set(w,d,1);p.position.set(x,y,z);p.renderOrder=2;p.raycast=()=>{};p.userData.keep=1;m.add(p)}
const HBP={g:null,tetes:null};
glbMuat('halaman-bupati.glb',sc=>{const b=named['Kantor Bupati'];if(!b||HBP.g)return;const f=b.ry||0,m=HBP.g=new THREE.Group();m.userData.keep=1;m.position.set(b.x,.02,b.z);m.rotation.y=f;
  glbPasang(sc,m,b.id,/tulisan|bunga|lampu|marka|air/);world.add(m);
  for(const[x,z]of[[-5.55,-2.4],[-5.72,-.18]])kolamCahaya(m,x,.15,z,3,3);kolamCahaya(m,0,.33,1.9,2.6,1.6);kolamCahaya(m,0,.06,3.3,4,2.2);
  /* air mancur: tetes air melengkung dari pucuk ke mangkuk atas, lalu dari bibir mangkuk ke kolam */
  {const n=44,I=new THREE.InstancedMesh(new THREE.SphereGeometry(.026,5,4),glow('#d9f5fd'),n),o=new THREE.Object3D();I.frustumCulled=false;I.raycast=()=>{};I.userData.keep=1;I.position.set(-4.95,0,-.95);m.add(I);HBP.tetes=()=>{
    for(let i=0;i<n;i++){const atas=i<16,k=(T*(atas?.9:1.25)+i*.618)%1,a=(atas?i/16:i%14/14)*6.2832+(atas?.2:0);let r,y;if(atas){r=.02+k*.25;y=1.34+1.0*k-1.36*k*k}else{r=.42+k*.2;y=1.03+.1*k-.78*k*k}
      o.position.set(Math.sin(a)*r,y,Math.cos(a)*r);o.scale.setScalar(1+.5*Math.sin(k*3.14));o.updateMatrix();I.setMatrixAt(i,o.matrix)}I.instanceMatrix.needsUpdate=true}}
  if(typeof KPL!=='undefined')KPL.pos=glbPintu(sc,'PintuPos',m,3.95+.215,-.25-.48,b.id);
  tween(1e12,()=>{if(HBP.tetes&&Math.hypot(b.x-camera.position.x,b.z-camera.position.z)<55)HBP.tetes()})});
