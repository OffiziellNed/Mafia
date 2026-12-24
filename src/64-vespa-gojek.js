/* Mafia: Kota Kecil — motor Gojek (ojol) diganti Vespa GLB (sumber: D:\APPS\SVG\Vespa.glb, 1 juta → 20 ribu segitiga lewat meshoptimizer;
   Blender: D:\MAFIA\Blender\vespa.blend, skrip vespa_bangun.py). Tas duffel di rak belakang dibuang → box makanan hijau bertutup.
   Gaya cel: tekstur dikuantisasi 18 warna (cel_tex.py polos) + material toon 3 nada & garis tinta (bodi). Roda depan/belakang (roda0/roda1) dibangun ulang bersih (ban bulat 24 sisi + pelek perak + tutup as; roda Meshy hasil decimate bergerigi)
   objek sendiri dengan titik asal di as → berputar lewat userData.wheels seperti motor lain.
   Pengendara: model gojek.glb berpose "vespa" (dibake di Blender, naik.py: pinggul di jok Vespa, tangan IK di ujung stang, kaki di dek pijakan,
   badan sedikit condong) lewat sistem kgRider 57-npc-glb (dekat kamera); jauh = pengendara prosedural rider() yang disesuaikan ke jok & stang Vespa.
   Motor Gojek yang diparkir (parkedMotor) juga Vespa yang sama, supaya konsisten saat jalan maupun parkir.
   Ukuran: model (depan +Z, titik asal di tengah kedua as, tanah y=0) × VSP.sk → jok ±0,51, stang ±0,63, panjang ±1,2. */
const VSP={sk:.62,siap:0,tpl:null,parkir:[]};
function vspMuat(){const x=new XMLHttpRequest();x.open('GET','model/vespa.glb');x.responseType='arraybuffer';
  x.onload=()=>{if(!x.response||!x.response.byteLength||(x.status&&x.status!==200)){console.warn('vespa.glb tidak terbaca');return}
    try{new THREE.GLTFLoader().parse(x.response,'',gl=>{try{vspSiap(gl.scene||gl.scenes[0])}catch(e){console.warn('vespa glb',e)}},e=>console.warn('vespa glb',e))}catch(e){console.warn('vespa glb',e)}};
  x.onerror=()=>console.warn('vespa.glb tidak terbaca');x.send()}
function vspSiap(sc){let mat=null;
  sc.traverse(o=>{if(!o.isMesh)return;o.userData.keep=1;o.castShadow=true;o.receiveShadow=true;
    if(!mat){const map=o.material&&o.material.map;if(map)map.encoding=THREE.LinearEncoding;mat=new THREE.MeshToonMaterial({color:'#ffffff',map:map||null,gradientMap:gm,side:THREE.DoubleSide});mat.defines={CEL_RIM:'.5'}}
    o.material=mat});
  /* garis tinta hanya untuk bodi (normal dirata-rata per posisi supaya garis tidak pecah) */
  if(typeof INKON==='undefined'||INKON){let bodi=null;sc.traverse(o=>{if(o.isMesh&&!/^roda/.test(o.name)&&!bodi)bodi=o});
    if(bodi){const g=bodi.geometry,pa=g.attributes.position.array,na=g.attributes.normal.array,n=pa.length/3,mp=new Map(),idx=new Int32Array(n);
      for(let i=0;i<n;i++){const k=Math.round(pa[i*3]*500)+','+Math.round(pa[i*3+1]*500)+','+Math.round(pa[i*3+2]*500);let j=mp.get(k);if(j===undefined){j=mp.size;mp.set(k,j)}idx[i]=j}
      const A=new Float32Array(mp.size*3),O=new Float32Array(n*3);for(let i=0;i<n;i++){const j=idx[i]*3;A[j]+=na[i*3];A[j+1]+=na[i*3+1];A[j+2]+=na[i*3+2]}
      for(let i=0;i<n;i++){const j=idx[i]*3,l=Math.hypot(A[j],A[j+1],A[j+2])||1;O[i*3]=A[j]/l;O[i*3+1]=A[j+1]/l;O[i*3+2]=A[j+2]/l}
      const ig=new THREE.BufferGeometry();ig.setAttribute('position',g.attributes.position);ig.setAttribute('onorm',new THREE.BufferAttribute(O,3));ig.setIndex(g.index);
      const ink=new THREE.Mesh(ig,INK);ink.castShadow=ink.receiveShadow=false;ink.raycast=()=>{};ink.userData.keep=1;ink.position.copy(bodi.position);ink.quaternion.copy(bodi.quaternion);ink.scale.copy(bodi.scale);bodi.parent.add(ink)}}
  VSP.tpl=sc;VSP.siap=1;if(typeof lampuKendaraan==="function")try{lampuKendaraan(sc,"vespa")}catch(e){console.warn("lampu vespa",e)}
  if(typeof agents!=='undefined')for(const a of agents)if(a&&a.o&&a.o.userData.ojol)try{vespaGanti(a.o)}catch(e){console.warn('vespa ganti',e)}
  for(const g of VSP.parkir.splice(0))try{vespaParkir(g)}catch(e){console.warn('vespa parkir',e)}
  /* skuter Gojek parkir yang sudah dibuat sebelum file ini (04b/10/11/23/30, ditandai userData.ojolP) */
  const L=[];world.traverse(o=>{if(o.userData&&o.userData.ojolP&&!o.userData.vespa)L.push(o)});for(const g of L)try{vespaParkir(g)}catch(e){console.warn('vespa parkir',e)}}
/* motor Gojek yang diparkir (parkedMotor, cabang skuter hijau) = Vespa yang sama persis, tanpa pengendara, roda diam */
function vespaParkir(g){if(g.userData.vespa)return;if(!VSP.siap){VSP.parkir.push(g);return}
  for(const c of g.children.slice())g.remove(c);const m=VSP.tpl.clone();m.scale.setScalar(VSP.sk);m.userData.keepTree=1;g.add(m);
  g.userData.wheels=[];g.userData.len=1.94*VSP.sk;g.userData.hw=.26;g.userData.vespa=1;g.userData.ojol=true}
/* isi grup motor ojol diganti Vespa; pengendara prosedural dibuat ulang pas jok & stang Vespa, GLB berpose "vespa" */
function vespaGanti(g){if(!VSP.siap||g.userData.vespa)return;
  const R0=g.userData.kgRider;if(R0&&R0.I&&typeof kgTurunMotor==='function')kgTurunMotor(g);
  for(const c of g.children.slice())if(!(c.userData&&c.userData.limbs))g.remove(c);
  const m=VSP.tpl.clone();m.scale.setScalar(VSP.sk);m.userData.keepTree=1;g.add(m);const W=[];
  m.traverse(o=>{if(/^roda\d/.test(o.name))W.push(o)});W.sort((a,b)=>a.name<b.name?-1:1);
  g.userData.wheels=W;g.userData.len=1.94*VSP.sk;g.userData.hw=.26;g.userData.vespa=1;
  riderPisah(g,'gojek',{jk:'#2f9e5b',hm:'#2f9e5b',sy:.51,sz:-.12,hy:.66,hz:.2});g.userData.kgRider.pose='vespa'}
{const m0=motor;motor=function(){const g=m0.apply(this,arguments);try{if(g.userData.ojol)vespaGanti(g)}catch(e){console.warn('vespa',e)}return g};if(typeof KINDS!=='undefined')KINDS.m[0]=motor}
/* parkedMotor ditulis ulang dengan peluang sama (04b): 35% skuter hijau ojol → Vespa Gojek (dipasang setelah GLB termuat) */
parkedMotor=function(){const g=new THREE.Group();g.userData.wheels=[];g.userData.len=1.15;g.userData.hw=.24;const r=Math.random();
  if(r<.35){scooter(g,'#2f9e5b',true);vehStyle(g,3);vespaParkir(g);return g}
  if(r<.7)scooter(g,rp(['#c2412f','#3f7fb5','#e9e4d8','#e3b23c','#7b5ea7','#2b2420','#e88aa0']),false);else{premanBike(g,Math.random()<.5?0:1);g.userData.parkirLama=1/* parkir → Vespa (101) */}
  vehStyle(g,3);return g};
vspMuat();
