/* Mafia: Kota Kecil — lampu Vespa (Gojek, Kurir, warga, parkir) & Bajaj.
   Dipasang sekali di templat GLB (dipanggil dari vspSiap 64 & bjSiap 59 lewat lampuKendaraan) → semua salinan ikut.
   - lampu depan (putih kekuningan) + lampu belakang (merah): satu mesh ber-warna-verteks, bahan glow bersama (+1 draw call per kendaraan)
   - sorot lampu di jalan (tekstur GLOWT, aditif): hanya tampil saat malam/senja, ikut POOLM (11 dayNight) — siang materialnya tidak digambar.
   Koordinat dalam satuan model (sebelum diskalakan VSP.sk / BJX.sk), depan +Z: Vespa lampu di kepala stang (0,1.05,.43), belakang (0,.52,-1.07);
   Bajaj lampu bulat di moncong (0,.61,.79), lampu belakang sepasang di bawah bak (±.3,.42,-.94). */
const LMPK={
  vespa:{depan:[[0,1.05,.445,.085]],blk:[[0,.52,-1.085,.075,.045]],sorot:[0,.03,1.75,1.3,2.4]},
  bajaj:{depan:[[0,.61,.805,.085]],blk:[[-.3,.42,-.955,.06,.045],[.3,.42,-.955,.06,.045]],sorot:[0,.03,1.95,1.7,2.8]}};
const LMP_MAT=new THREE.MeshBasicMaterial({vertexColors:true});LMP_MAT.userData.shared=1;
const LMP_SOROT=new THREE.MeshBasicMaterial({color:'#ffe9b0',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});LMP_SOROT.visible=false;LMP_SOROT.userData.shared=1;
function lmpGeo(D){const P=[],C=[],cD=new THREE.Color('#fff6cf'),cR=new THREE.Color('#e8362a'),cB=new THREE.Color('#cfcac2');
  const tri=(a,b,c,col)=>{P.push(...a,...b,...c);for(let i=0;i<3;i++)C.push(col.r,col.g,col.b)};
  /* lampu depan: cakram menghadap +Z dengan bingkai krom */
  for(const[x,y,z,r]of D.depan){const n=16;for(let i=0;i<n;i++){const a0=i/n*Math.PI*2,a1=(i+1)/n*Math.PI*2;
    tri([x,y,z+.012],[x+Math.cos(a0)*r,y+Math.sin(a0)*r,z+.012],[x+Math.cos(a1)*r,y+Math.sin(a1)*r,z+.012],cD);
    const R=r*1.25;tri([x+Math.cos(a0)*r,y+Math.sin(a0)*r,z+.008],[x+Math.cos(a0)*R,y+Math.sin(a0)*R,z],[x+Math.cos(a1)*R,y+Math.sin(a1)*R,z],cB);
    tri([x+Math.cos(a0)*r,y+Math.sin(a0)*r,z+.008],[x+Math.cos(a1)*R,y+Math.sin(a1)*R,z],[x+Math.cos(a1)*r,y+Math.sin(a1)*r,z+.008],cB)}}
  /* lampu belakang: kotak tipis menghadap -Z */
  for(const[x,y,z,w,h]of D.blk){const a=[x-w,y-h,z],b=[x+w,y-h,z],c=[x+w,y+h,z],d=[x-w,y+h,z];tri(a,c,b,cR);tri(a,d,c,cR)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();return g}
function lampuKendaraan(sc,jenis){const D=LMPK[jenis];if(!D||sc.userData.lampu)return;sc.userData.lampu=1;
  const m=new THREE.Mesh(lmpGeo(D),LMP_MAT);m.name='lampu';m.userData.lampu=1;m.userData.keep=1;m.castShadow=m.receiveShadow=false;m.raycast=()=>{};sc.add(m);
  /* sorot di aspal: elips cahaya di depan kendaraan (tekstur bulat lembut dari lampu jalan) */
  if(typeof GLOWT!=='undefined'&&!LMP_SOROT.map){LMP_SOROT.map=GLOWT;LMP_SOROT.needsUpdate=true}
  const[x,y,z,w,l]=D.sorot,s=new THREE.Mesh(new THREE.PlaneGeometry(1,1),LMP_SOROT);s.rotation.x=-Math.PI/2;s.scale.set(w,l,1);s.position.set(x,y,z);
  s.name='lampu_sorot';s.userData.lampu=1;s.userData.keep=1;s.renderOrder=2;s.castShadow=s.receiveShadow=false;s.raycast=()=>{};sc.add(s)}
/* GLB yang sudah termuat sebelum file ini (kalau ada) → pasang & perbarui salinan yang sudah ada tidak perlu: salinan dibuat dari templat */
try{if(typeof VSP!=='undefined'&&VSP.tpl)lampuKendaraan(VSP.tpl,'vespa');if(typeof BJX!=='undefined'&&BJX.tpl)lampuKendaraan(BJX.tpl,'bajaj')}catch(e){console.warn('lampu',e)}
/* malam: sorot mengikuti kecerahan kolam lampu jalan (POOLM.opacity, 11 dayNight); siang tidak digambar sama sekali */
{const dn0=dayNight;dayNight=function(){const r=dn0.apply(this,arguments);try{const o=typeof POOLM!=='undefined'?POOLM.opacity:0;LMP_SOROT.opacity=Math.min(.85,o*1.1);LMP_SOROT.visible=o>.02}catch(e){}return r}}
