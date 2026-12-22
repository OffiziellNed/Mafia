/* Mafia: Kota Kecil — pajangan Parkiran Sawah Pak Darto: mobil sedan tua berkarat & berlumut (GLB), menggantikan truk tosca prosedural.
   Sumber: Meshy "Overgrown Relic On Sedan Vintage Car" 3,6 jt segitiga → D:\MAFIA\_kerja-rig\relik: rem.py (remesh voxel .012 → 12 rb,
   UV baru, warna di-bake dari model asli) → cel_tex.py (18 warna polos) → ekspor.py. model/mobil-relik.glb: depan +X, alas y=0, panjang 1.
   Ditaruh di penanda b.relikG (03, bagian belakang parkiran, depan menghadap jalan); toon + garis tinta game (inkMesh). 2 draw call. */
const RELIK={panjang:3.4};
function relikPasang(sc){const b=named['Parkiran Sawah Pak Darto'],t=b&&b.relikG;if(!t)return;let mesh=null;sc.updateMatrixWorld(true);sc.traverse(o=>{if(o.isMesh&&!mesh)mesh=o});if(!mesh)throw 'tanpa mesh';
  const s=RELIK.panjang,geo=mesh.geometry.clone();geo.applyMatrix4(mesh.matrixWorld);geo.applyMatrix4(new THREE.Matrix4().makeScale(s,s,s));geo.computeVertexNormals();
  const map=mesh.material&&mesh.material.map;if(map)map.encoding=THREE.LinearEncoding;
  const mat=new THREE.MeshToonMaterial({color:'#ffffff',map,gradientMap:gm});mat.defines={CEL_RIM:'.5'};
  const m=new THREE.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;m.userData.keep=1;m.position.x=.14;t.add(m);
  if(typeof INKON==='undefined'||INKON){const ik=inkMesh([geo.toNonIndexed()]);if(ik){ik.position.copy(m.position);t.add(ik)}}
  RELIK.m=m}
{const x=new XMLHttpRequest();x.open('GET','model/mobil-relik.glb');x.responseType='arraybuffer';
  x.onload=()=>{if(!x.response||!x.response.byteLength||(x.status&&x.status!==200))return console.warn('[relik] gagal',x.status);
    try{new THREE.GLTFLoader().parse(x.response,'',gl=>{try{relikPasang(gl.scene||gl.scenes[0])}catch(e){console.warn('[relik]',e)}},e=>console.warn('[relik]',e))}catch(e){console.warn('[relik]',e)}};
  x.onerror=()=>console.warn('[relik] gagal');x.send()}
