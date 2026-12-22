/* Mafia: Kota Kecil — bus besar ke terminal (busV, 09-kota-hidup) diganti model GLB coach
   (sumber: Meshy "Coach Bus", 445 rb → ±27 rb segitiga; kerja di D:\MAFIA\_kerja-rig\bus, skrip D:\MAFIA\Blender\skrip\bus_bangun.py).
   model/bus.glb: Bodi (tekstur 1024 cel, cel_tex.py polos 20 warna) + roda0 (as depan) / roda1 (as belakang): roda Meshy dibuang,
     diganti ban bulat 24 sisi + velg bundar perak, titik asal di as → berputar lewat userData.wheels.
   Satuan model: depan +Z, titik asal di tengah kedua as di tanah, panjang 1,9 (z −.99….92), lebar ±.26, tinggi .58 → × BUS.sk.
   Warna macam-macam: model/bus-mask.png (putih = cat bodi putih asli; velg, ban, kaca, hiasan biru = hitam),
     shader mengalikan area mask dengan warna acak per bus (bahan per bus, program shader sama → tidak menambah kompilasi).
   Bus yang sudah jalan sebelum GLB termuat tetap model lama sampai pergi. */
const BUS={sk:2.5,siap:0,tpl:null,mask:null,
  W:['#e3a72f','#2f7fd0','#c2412f','#3f8a5e','#7b5ea7','#e8692c','#f2efe6','#2fa3a0','#1f3f6e','#8a2f45','#f2efe6','#d9c34a']};
function busShader(sh){Object.assign(sh.uniforms,this.userData.u);
  sh.fragmentShader='uniform sampler2D tMask;uniform vec3 tWarna;\n'+sh.fragmentShader.replace('#include <map_fragment>',
    '#include <map_fragment>\n{float mk=texture2D(tMask,vUv).r;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*tWarna,mk);}')}
function busMuat(){let gl0=null,ok=0;const lanjut=()=>{if(++ok===2&&gl0)try{busSiap(gl0)}catch(e){console.warn('bus glb',e)}};
  BUS.mask=new THREE.TextureLoader().load('model/bus-mask.png',t=>{t.flipY=false;t.encoding=THREE.LinearEncoding;t.needsUpdate=true;lanjut()},undefined,()=>console.warn('bus-mask.png tidak terbaca'));
  const x=new XMLHttpRequest();x.open('GET','model/bus.glb');x.responseType='arraybuffer';
  x.onload=()=>{if(!x.response||!x.response.byteLength||(x.status&&x.status!==200)){console.warn('bus.glb tidak terbaca');return}
    try{new THREE.GLTFLoader().parse(x.response,'',gl=>{gl0=gl.scene||gl.scenes[0];lanjut()},e=>console.warn('bus glb',e))}catch(e){console.warn('bus glb',e)}};
  x.onerror=()=>console.warn('bus.glb tidak terbaca');x.send()}
function busSiap(sc){let map=null;
  sc.traverse(o=>{if(!o.isMesh)return;o.userData.keep=1;o.castShadow=true;o.receiveShadow=true;if(!map&&o.material&&o.material.map)map=o.material.map});
  if(map)map.encoding=THREE.LinearEncoding;
  const mat=new THREE.MeshToonMaterial({color:'#ffffff',map,gradientMap:gm,side:THREE.DoubleSide});mat.defines={CEL_RIM:'.5'};
  mat.userData.u={tMask:{value:BUS.mask},tWarna:{value:new THREE.Color('#ffffff')}};mat.onBeforeCompile=busShader;
  sc.traverse(o=>{if(o.isMesh)o.material=mat});
  /* garis tinta (inverted hull INK) untuk bodi: normal dirata-rata per posisi supaya garis tidak pecah di sambungan UV */
  if(typeof INKON==='undefined'||INKON){let bodi=null;sc.traverse(o=>{if(o.isMesh&&!/^roda/.test(o.name)&&!bodi)bodi=o});
    if(bodi){const g=bodi.geometry,pa=g.attributes.position.array,na=g.attributes.normal.array,n=pa.length/3,mp=new Map(),idx=new Int32Array(n);
      for(let i=0;i<n;i++){const k=Math.round(pa[i*3]*500)+','+Math.round(pa[i*3+1]*500)+','+Math.round(pa[i*3+2]*500);let j=mp.get(k);if(j===undefined){j=mp.size;mp.set(k,j)}idx[i]=j}
      const A=new Float32Array(mp.size*3),O=new Float32Array(n*3);for(let i=0;i<n;i++){const j=idx[i]*3;A[j]+=na[i*3];A[j+1]+=na[i*3+1];A[j+2]+=na[i*3+2]}
      for(let i=0;i<n;i++){const j=idx[i]*3,l=Math.hypot(A[j],A[j+1],A[j+2])||1;O[i*3]=A[j]/l;O[i*3+1]=A[j+1]/l;O[i*3+2]=A[j+2]/l}
      const ig=new THREE.BufferGeometry();ig.setAttribute('position',g.attributes.position);ig.setAttribute('onorm',new THREE.BufferAttribute(O,3));ig.setIndex(g.index);
      const ink=new THREE.Mesh(ig,INK);ink.castShadow=ink.receiveShadow=false;ink.raycast=()=>{};ink.userData.keep=1;ink.name='tinta';
      ink.position.copy(bodi.position);ink.quaternion.copy(bodi.quaternion);ink.scale.copy(bodi.scale);bodi.parent.add(ink)}}
  /* lampu: pakai lampu yang sudah ada di model (tekstur), tanpa cakram lampu tambahan */
  BUS.tpl=sc;BUS.mat=mat;BUS.siap=1}
/* satu bus: salinan templat, bahan sendiri (warna cat acak), roda per as */
function busGlb(){const g=new THREE.Group(),m=BUS.tpl.clone(),mt=BUS.mat.clone();
  mt.userData={u:{tMask:{value:BUS.mask},tWarna:{value:new THREE.Color(rp(BUS.W))}}};mt.onBeforeCompile=busShader;
  m.traverse(o=>{if(o.isMesh&&o.material===BUS.mat)o.material=mt});
  m.scale.setScalar(BUS.sk);m.userData.keepTree=1;g.add(m);const W=[];m.traverse(o=>{if(/^roda\d/.test(o.name))W.push(o)});W.sort((a,b)=>a.name<b.name?-1:1);
  g.userData.wheels=W;g.userData.len=1.9*BUS.sk;g.userData.hw=.262*BUS.sk;g.userData.busGlb=1;return g}
{const bv0=busV;busV=function(){if(BUS.siap)try{return busGlb()}catch(e){console.warn('bus glb',e)}return bv0.apply(this,arguments)}}
busMuat();
