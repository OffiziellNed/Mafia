/* Mafia: Kota Kecil — Pasar Loak Kali Mati diganti model GLB (sumber: D:\APPS\SVG\Pasar Loak.glb, Meshy; 5,6 juta segitiga
   → ±30 ribu lewat meshoptimizer (Blender kehabisan memori saat impor file asli); Blender: D:\MAFIA\Blender\loak.blend, skrip loak_bangun.py).
   Gaya cel: tekstur dicerahkan lalu dikuantisasi 20 warna (cel_tex.py polos) + material toon 3 nada & garis tinta. 1 mesh + 1 tinta.
   Garasi dibuka: 2 rolling door depan dijebol, rolling door tergulung di atas bukaan, ruang dalam (dinding kayu digelapkan lewat
   vertex color) dengan tumpukan barang loak di tepi; jalur tengah tiap garasi kosong.
   NPC: penjual di dalam garasi (di depan barang dagangan), pembeli datang dari jalan → masuk lewat bukaan garasi → melihat-lihat
   → keluar lagi ke jalan; ramai siang hari (bolak-balik terus). Menggantikan visLoop lama di 15-acara-dinas.
   Koordinat model (Blender, sebelum skala): x lebar ±0,95, y kedalaman (depan −0,66 dinding, −0,81 teras), z tinggi 0..1,243.
   Di game: lokal (x, z) = (x·sx, −y·sz); depan bangunan = +z lokal (sama dengan frontOf). */
const LKG={siap:0,tpl:null};
function lkgMuat(){const x=new XMLHttpRequest();x.open('GET','model/loak.glb');x.responseType='arraybuffer';
  x.onload=()=>{if(!x.response||!x.response.byteLength||(x.status&&x.status!==200)){console.warn('loak.glb tidak terbaca');return}
    try{new THREE.GLTFLoader().parse(x.response,'',gl=>{try{lkgSiap(gl.scene||gl.scenes[0])}catch(e){console.warn('loak glb',e)}},e=>console.warn('loak glb',e))}catch(e){console.warn('loak glb',e)}};
  x.onerror=()=>console.warn('loak.glb tidak terbaca');x.send()}
function lkgSiap(sc){let mesh=null;sc.traverse(o=>{if(o.isMesh&&!mesh)mesh=o});if(!mesh)return;
  const g=mesh.geometry;if(g.attributes.color_1)g.deleteAttribute('color_1');
  const map=mesh.material&&mesh.material.map;if(map)map.encoding=THREE.LinearEncoding;
  const mat=new THREE.MeshToonMaterial({color:'#ffffff',map:map||null,vertexColors:!!g.attributes.color,gradientMap:gm});mat.defines={CEL_RIM:'.5'};
  mesh.material=mat;mesh.castShadow=mesh.receiveShadow=true;mesh.userData.keep=1;
  const grp=new THREE.Group();mesh.parent.remove(mesh);mesh.position.set(0,0,0);mesh.quaternion.identity();mesh.scale.set(1,1,1);grp.add(mesh);
  if(typeof INKON==='undefined'||INKON){const pa=g.attributes.position.array,na=g.attributes.normal.array,n=pa.length/3,mp=new Map(),idx=new Int32Array(n);
    for(let i=0;i<n;i++){const k=Math.round(pa[i*3]*500)+','+Math.round(pa[i*3+1]*500)+','+Math.round(pa[i*3+2]*500);let j=mp.get(k);if(j===undefined){j=mp.size;mp.set(k,j)}idx[i]=j}
    const A=new Float32Array(mp.size*3),O=new Float32Array(n*3);for(let i=0;i<n;i++){const j=idx[i]*3;A[j]+=na[i*3];A[j+1]+=na[i*3+1];A[j+2]+=na[i*3+2]}
    for(let i=0;i<n;i++){const j=idx[i]*3,l=Math.hypot(A[j],A[j+1],A[j+2])||1;O[i*3]=A[j]/l;O[i*3+1]=A[j+1]/l;O[i*3+2]=A[j+2]/l}
    const ig=new THREE.BufferGeometry();ig.setAttribute('position',g.attributes.position);ig.setAttribute('onorm',new THREE.BufferAttribute(O,3));ig.setIndex(g.index);
    const ink=new THREE.Mesh(ig,INK);ink.castShadow=ink.receiveShadow=false;ink.raycast=()=>{};ink.userData.keep=1;grp.add(ink)}
  LKG.tpl=grp;LKG.siap=1;lkgGanti()}
function lkgGanti(){const b=named['Pasar Loak Kali Mati']||B.find(q=>q.kind==='loak');if(!b||!b.g||b.lkg)return;
  /* skala: kedalaman pas lahan, lebar sedikit diperlebar (maks ×1,3) supaya mengisi lahan, tinggi cukup untuk orang lewat bukaan garasi (±1,2) */
  const sz=b.d/1.673*.98,sx=Math.min(b.w/1.902*.97,sz*1.3),sy=sz*1.33,L=(mx,my)=>[mx*sx,-my*sz];
  for(const c of b.g.children.slice())b.g.remove(c);
  const m=LKG.tpl.clone();m.userData.keepTree=1;m.scale.set(sx,sy,sz);b.g.add(m);m.traverse(o=>{if(o.isMesh)o.userData.bid=b.id});
  b.top=1.243*sy;b.lkg={sx,sy,sz,L};
  /* garasi: bukaan model x −0,50..−0,08 dan 0,20..0,67; ruang dalam y −0,63..0,72 */
  const GAR=[[-.50,-.08],[.20,.67]],mid=g=>(g[0]+g[1])/2;
  /* penjual lama (15-acara-dinas) di bawah los lama → pindah ke dalam garasi, berdiri di depan barang, menghadap ke depan */
  const lama=[-2.2,-.7,.8,2.2].map(lx=>frontOf(b,lx,-b.d/2+.7)),jual=[[-.36,.30],[-.20,.05],[.42,.30],[.58,.0]];
  let k=0;for(const p of world.children)if(p.userData&&p.userData.limbs&&lama.some(q=>Math.hypot(p.position.x-q[0],p.position.z-q[1])<.05)&&k<jual.length){
    const[lx,lz]=L(...jual[k++]),W=LW(b,lx,lz);p.position.set(W[0],.06,W[1]);p.rotation.y=b.ry||0}
  /* pembeli: tempat melihat-lihat di tiap garasi (menghadap barang di belakang) */
  const SP=[];GAR.forEach((g,gi)=>{for(const my of[-.5,-.33,-.16])for(const f of[.3,.7]){const mx=g[0]+(g[1]-g[0])*f;const[x,z]=L(mx,my);SP.push({x,z,ry:Math.PI+(Math.random()-.5)*.8,g:gi})}});
  const LS=['Ada radio jadul?','Sepatu bekas berapa?','Bisa kurang, Bang?','Cari onderdil motor','Jam tangan ini asli?','Lima puluh ribu aja ya','Kipas angin ini nyala?','Ada kunci inggris?','Barang curian bukan nih?'];
  const c={spots:()=>SP,every:[.8,2.2],max:()=>inH(7,18)?12:inH(18,22)?5:1,stay:[6,16],R:18,say:()=>LS,
    /* jalan: dari jalan raya → depan bukaan garasi (luar teras) → tepat di dalam bukaan → tempat melihat */
    path:(bb,sp)=>{const g=GAR[sp.g],[gx]=L(mid(g),0),[,zIn]=L(0,-.55),zOut=bb.d/2+.45,P1=LW(bb,gx,zOut),P2=LW(bb,gx,zIn),W=LW(bb,sp.x,sp.z);return[visRoad(P1),P1,P2,W]}};
  const V=VIS.find(v=>v.b===b);if(V){for(const q of V.ppl.slice())try{visLeave(V,q,0)}catch(e){}V.c=c;V.t=1}else visLoop(b,c)}
lkgMuat();
