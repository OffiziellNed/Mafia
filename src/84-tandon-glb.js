/* Mafia: Kota Kecil — tandon air di atap rumah warga memakai model GLB (drum baja, gagang dibuang), warna biru / putih.
   Sumber: Meshy "Rusty steel oil barrel" 410 rb segitiga → D:\MAFIA\_kerja-rig\tandon: rem.py (remesh voxel .012, gagang di sisi X dipotong,
   2.500 segitiga, UV baru, bake) → tekstur dibersihkan dari karat jadi abu terang 4 nada (diwarnai per tandon) → ekspor.py.
   model/tandon.glb: alas y=0, tinggi 1, diameter ±.8. tandon() (01) kini hanya alas abu + penanda (TANDON[], warna di userData.tandon).
   Semua tandon sekota = 1 InstancedMesh toon (+1 garis tinta ter-instance) → 2 draw call. Sinkron tiap 1 dtk (bangunan dibongkar/dipindah).
   GLB gagal dimuat → silinder lama dipasang di penanda. */
const TDG={tinggi:.55,siap:0,im:null,ink:null,m:new THREE.Matrix4(),s:new THREE.Matrix4(),nol:new THREE.Matrix4().makeScale(0,0,0)};
function tandonLama(){for(const m of TANDON)if(m.parent)add(CYL(.24,.24,.5,10),m.userData.tandon,m.parent,m.position.x,m.position.y+.25,m.position.z,{})}
function tandonSiap(sc){let mesh=null;sc.updateMatrixWorld(true);sc.traverse(o=>{if(o.isMesh&&!mesh)mesh=o});if(!mesh)throw 'tanpa mesh';
  const geo=mesh.geometry.clone();geo.applyMatrix4(mesh.matrixWorld);geo.computeVertexNormals();const map=mesh.material&&mesh.material.map;if(map)map.encoding=THREE.LinearEncoding;
  const mat=new THREE.MeshToonMaterial({color:'#ffffff',map,gradientMap:gm});mat.defines={CEL_RIM:'.5'};
  const N=Math.max(1,TANDON.length),im=new THREE.InstancedMesh(geo,mat,N);im.frustumCulled=false;im.castShadow=im.receiveShadow=true;im.userData.keep=1;
  const c=new THREE.Color();TANDON.forEach((m,i)=>{im.setMatrixAt(i,TDG.nol);im.setColorAt(i,c.set(m.userData.tandon||'#3f7fb5'))});
  im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;world.add(im);TDG.im=im;
  if(typeof INKON==='undefined'||INKON)try{const ik=inkMesh([geo.toNonIndexed()]);if(ik){
    const IM=new THREE.ShaderMaterial({uniforms:INK.uniforms,fog:true,side:THREE.BackSide,fragmentShader:INK.fragmentShader,
      vertexShader:INK.vertexShader.replace('modelViewMatrix*vec4(position,1.)','modelViewMatrix*instanceMatrix*vec4(position,1.)').replace('normalMatrix*onorm','normalMatrix*mat3(instanceMatrix)*onorm')});
    const ii=new THREE.InstancedMesh(ik.geometry,IM,N);ii.frustumCulled=false;ii.userData.keep=1;ii.userData.isInk=1;ii.raycast=()=>{};ii.instanceMatrix=im.instanceMatrix;world.add(ii);TDG.ink=ii}}catch(e){console.warn('[tandon] tinta',e)}
  TDG.s.makeScale(TDG.tinggi,TDG.tinggi,TDG.tinggi);TDG.siap=1;tandonSinkron()}
/* tampil hanya bila penanda masih tersambung ke scene dan semua induknya terlihat */
function tandonSinkron(){if(!TDG.siap)return;const im=TDG.im;
  TANDON.forEach((m,i)=>{let up=m,ok=true;while(up){if(!up.visible){ok=false;break}if(up===scene)break;up=up.parent}
    if(!ok||!up){im.setMatrixAt(i,TDG.nol);return}m.updateWorldMatrix(true,false);TDG.m.multiplyMatrices(m.matrixWorld,TDG.s);im.setMatrixAt(i,TDG.m)});
  im.instanceMatrix.needsUpdate=true}
{const x=new XMLHttpRequest();x.open('GET','model/tandon.glb');x.responseType='arraybuffer';
  const gagal=e=>{console.warn('[tandon] glb gagal',e||'');tandonLama()};
  x.onload=()=>{if(!x.response||!x.response.byteLength||(x.status&&x.status!==200))return gagal(x.status);
    try{new THREE.GLTFLoader().parse(x.response,'',gl=>{try{tandonSiap(gl.scene||gl.scenes[0])}catch(e){gagal(e)}},gagal)}catch(e){gagal(e)}};
  x.onerror=()=>gagal();x.send()}
{let last=-9;tween(1e12,()=>{if(T-last<1)return;last=T;try{tandonSinkron()}catch(e){console.error(e)}})}
