/* Mafia: Kota Kecil — Bajaj model GLB (sumber: D:\APPS\SVG\Bajaj 2.glb, 4,8 juta segitiga → ±24 ribu; Blender: D:\MAFIA\Blender\bajaj.blend).
   model/bajaj.glb: Bodi (1 mesh, tekstur 1024 sudah dibuat cel: kotoran dihaluskan & warna dikuantisasi, D:\MAFIA\Blender\skrip\cel_tex.py) + garis tinta + roda0 (depan) / roda1 / roda2 (belakang), origin roda di sumbunya → berputar lewat userData.wheels.
   Ukuran asli 1,9 panjang; di game diperbesar BJX.sk supaya orang duduk pas di bawah atap.
   Sopir: model pengangguran.glb berpose "bajaj" (dibake di Blender: pinggul di jok, tangan di stang, kaki di lantai depan) lewat sistem
     kgRider 57-npc-glb (dekat kamera); jauh tetap sopir prosedural rider() yang disesuaikan ke jok baru.
   Penumpang (warga / pemain): duduk di jok belakang — paha mendatar di jok, lutut ditekuk, tangan di pangkuan.
   Bajaj yang sudah dibuat sebelum GLB selesai dimuat diganti isinya di tempat (objek grup & agen tetap sama). */
const BJX={sk:1.1,siap:0,tpl:null};
function bjMuat(){const x=new XMLHttpRequest();x.open('GET','model/bajaj.glb');x.responseType='arraybuffer';
  x.onload=()=>{if(!x.response||!x.response.byteLength||(x.status&&x.status!==200)){console.warn('bajaj.glb tidak terbaca');return}
    try{new THREE.GLTFLoader().parse(x.response,'',gl=>{try{bjSiap(gl.scene||gl.scenes[0])}catch(e){console.warn('bajaj glb',e)}},e=>console.warn('bajaj glb',e))}catch(e){console.warn('bajaj glb',e)}};
  x.onerror=()=>console.warn('bajaj.glb tidak terbaca');x.send()}
function bjSiap(sc){let mat=null;
  sc.traverse(o=>{if(!o.isMesh)return;o.userData.keep=1;o.castShadow=true;o.receiveShadow=true;
    if(!mat){const map=o.material&&o.material.map;if(map)map.encoding=THREE.LinearEncoding;mat=new THREE.MeshToonMaterial({color:'#ffffff',map:map||null,gradientMap:gm,side:THREE.DoubleSide});mat.defines={CEL_RIM:'.5'}}
    o.material=mat});
  /* garis tinta (inverted hull INK) hanya untuk bodi: normal dirata-rata per posisi supaya garis tidak pecah di sambungan UV */
  if(typeof INKON==='undefined'||INKON){let bodi=null;sc.traverse(o=>{if(o.isMesh&&!/^roda/.test(o.name)&&!bodi)bodi=o});
    if(bodi){const g=bodi.geometry,pa=g.attributes.position.array,na=g.attributes.normal.array,n=pa.length/3,mp=new Map(),idx=new Int32Array(n);
      for(let i=0;i<n;i++){const k=Math.round(pa[i*3]*500)+','+Math.round(pa[i*3+1]*500)+','+Math.round(pa[i*3+2]*500);let j=mp.get(k);if(j===undefined){j=mp.size;mp.set(k,j)}idx[i]=j}
      const A=new Float32Array(mp.size*3),O=new Float32Array(n*3);for(let i=0;i<n;i++){const j=idx[i]*3;A[j]+=na[i*3];A[j+1]+=na[i*3+1];A[j+2]+=na[i*3+2]}
      for(let i=0;i<n;i++){const j=idx[i]*3,l=Math.hypot(A[j],A[j+1],A[j+2])||1;O[i*3]=A[j]/l;O[i*3+1]=A[j+1]/l;O[i*3+2]=A[j+2]/l}
      const ig=new THREE.BufferGeometry();ig.setAttribute('position',g.attributes.position);ig.setAttribute('onorm',new THREE.BufferAttribute(O,3));ig.setIndex(g.index);
      const ink=new THREE.Mesh(ig,INK);ink.castShadow=ink.receiveShadow=false;ink.raycast=()=>{};ink.userData.keep=1;ink.position.copy(bodi.position);ink.quaternion.copy(bodi.quaternion);ink.scale.copy(bodi.scale);bodi.parent.add(ink)}}
  BJX.tpl=sc;BJX.siap=1;if(typeof lampuKendaraan==="function")try{lampuKendaraan(sc,"bajaj")}catch(e){console.warn("lampu bajaj",e)}
  /* jok belakang model baru: permukaan .54×sk, sandaran di z -.88×sk */
  Object.assign(BJ_SEAT,{y:.2,z:-.8,s:.88});
  if(typeof agents!=='undefined')for(const a of agents)if(a&&a.bajaj&&a.o)try{bjGanti(a.o)}catch(e){console.warn('bajaj ganti',e)}}
/* isi grup bajaj diganti model GLB; orang yang sedang duduk di dalamnya (punya limbs) dibiarkan */
function bjGanti(g){if(g.userData.bjGlb)return;
  for(const c of g.children.slice())if(!(c.userData&&c.userData.limbs))g.remove(c);
  if(g.userData.kgRider&&g.userData.kgRider.I&&typeof kgTurunMotor==='function')kgTurunMotor(g);
  const m=BJX.tpl.clone();m.scale.setScalar(BJX.sk);m.userData.keepTree=1;g.add(m);const W=[];
  m.traverse(o=>{if(/^roda\d/.test(o.name))W.push(o)});W.sort((a,b)=>a.name<b.name?-1:1);
  g.userData.wheels=W;delete g.userData.doors;g.userData.len=1.9*BJX.sk;g.userData.hw=.42*BJX.sk;g.userData.bjGlb=1;
  /* sopir: prosedural (jauh) + GLB berpose "bajaj" (dekat) */
  const k=BJX.sk;riderPisah(g,'pengangguran',{jk:rp(SHIRT),sy:.57*k,sz:.12*k,hy:.74*k,hz:.38*k,lean:.08,short:R()<.5});g.userData.kgRider.pose='bajaj'}
{const bc0=bajajCar;bajajCar=function(){const g=bc0.apply(this,arguments);try{if(BJX.siap)bjGanti(g)}catch(e){console.warn('bajaj glb',e)}return g}}
/* duduk penumpang: paha hampir mendatar di jok, betis tegak turun, tangan di pangkuan */
{const bs0=bjSeat;bjSeat=function(a,po){bs0.apply(this,arguments);if(!BJX.siap||!po.userData.limbs)return;const L=po.userData.limbs;
  L.lL.rotation.x=L.lR.rotation.x=-1.2;for(const l of[L.lL,L.lR])if(l.userData.kn)l.userData.kn.rotation.x=1.15;
  L.aL.rotation.x=L.aR.rotation.x=-.55;L.aL.rotation.z=.12;L.aR.rotation.z=-.12;if(L.body)L.body.rotation.x=-.04}}
{const bu0=bjUnseat;bjUnseat=function(a,po,at){const L=po&&po.userData.limbs;if(L){for(const l of[L.lL,L.lR])if(l.userData.kn)l.userData.kn.rotation.x=0;L.aL.rotation.z=L.aR.rotation.z=0;if(L.body)L.body.rotation.x=0}return bu0.apply(this,arguments)}}
bjMuat();
