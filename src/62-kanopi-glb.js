/* Mafia: Kota Kecil — kanopi parkir motor di samping Rumah Warga 12 diganti model GLB (sumber: Meshy "Nocturnal Shelter";
   Blender: D:\MAFIA\Blender\kanopi.blend, skrip kanopi_bangun.py). Rangka besi (tiang tengah, lengan T miring + penopang, balok bubungan & gording) + umpak beton dibangun ulang bersih mengikuti bentuk model asli,
   atap pelana seng dibangun ulang bersih (permukaan jerami Meshy berderau → belang saat cel) dengan lis talang & bubungan.
   Warna rata per bagian (vertex color) + material toon 3 nada & garis tinta, seperti model GLB lain. 1 mesh + 1 tinta.
   Bertekstur kanvas (seng gelombang + karat, besi, beton; dikali vertex color) tanpa draw call tambahan.
   Tiang & atap lama (30-tambahan) disembunyikan; lantai, marka & motor tetap. Motor yang tertabrak tiang tengah dibuang.
   Atap dipotong: tidak menembus rumah (sisi rumah rata tepi lantai) & tidak menjorok ke gang belakang deretan rumah;
   lahan parkirnya sendiri (30-tambahan) juga tidak lagi melebar melewati garis belakang rumah. */
const KNP={siap:0,tpl:null};
function knpMuat(){const x=new XMLHttpRequest();x.open('GET','model/kanopi.glb');x.responseType='arraybuffer';
  x.onload=()=>{if(!x.response||!x.response.byteLength||(x.status&&x.status!==200)){console.warn('kanopi.glb tidak terbaca');return}
    try{new THREE.GLTFLoader().parse(x.response,'',gl=>{try{knpSiap(gl.scene||gl.scenes[0])}catch(e){console.warn('kanopi glb',e)}},e=>console.warn('kanopi glb',e))}catch(e){console.warn('kanopi glb',e)}};
  x.onerror=()=>console.warn('kanopi.glb tidak terbaca');x.send()}
function knpSiap(sc){let mesh=null;sc.traverse(o=>{if(o.isMesh&&!mesh)mesh=o});if(!mesh)return;
  const g=mesh.geometry;if(g.attributes.color_1)g.deleteAttribute('color_1');
  /* UV planar: u sepanjang model (gelombang seng melintang), v = tinggi (zona umpak/tiang/atap di kanvas) */
  {const pa=g.attributes.position.array,n=pa.length/3,uv=new Float32Array(n*2);for(let i=0;i<n;i++){uv[i*2]=pa[i*3]*3;uv[i*2+1]=Math.min(.999,pa[i*3+1]/1.04)}g.setAttribute('uv',new THREE.BufferAttribute(uv,2))}
  const map=new THREE.CanvasTexture(knpTekstur());map.wrapS=THREE.RepeatWrapping;map.wrapT=THREE.ClampToEdgeWrapping;map.magFilter=THREE.NearestFilter;map.encoding=THREE.LinearEncoding;
  const mat=new THREE.MeshToonMaterial({color:'#ffffff',map,vertexColors:true,gradientMap:gm});mat.defines={CEL_RIM:'.5'};
  mesh.material=mat;mesh.castShadow=mesh.receiveShadow=true;mesh.userData.keep=1;
  const grp=new THREE.Group();mesh.parent.remove(mesh);mesh.position.set(0,0,0);mesh.quaternion.identity();mesh.scale.set(1,1,1);grp.add(mesh);
  /* garis tinta: normal dirata-rata per posisi supaya garis tidak pecah di sudut */
  if(typeof INKON==='undefined'||INKON){const pa=g.attributes.position.array,na=g.attributes.normal.array,n=pa.length/3,mp=new Map(),idx=new Int32Array(n);
    for(let i=0;i<n;i++){const k=Math.round(pa[i*3]*500)+','+Math.round(pa[i*3+1]*500)+','+Math.round(pa[i*3+2]*500);let j=mp.get(k);if(j===undefined){j=mp.size;mp.set(k,j)}idx[i]=j}
    const A=new Float32Array(mp.size*3),O=new Float32Array(n*3);for(let i=0;i<n;i++){const j=idx[i]*3;A[j]+=na[i*3];A[j+1]+=na[i*3+1];A[j+2]+=na[i*3+2]}
    for(let i=0;i<n;i++){const j=idx[i]*3,l=Math.hypot(A[j],A[j+1],A[j+2])||1;O[i*3]=A[j]/l;O[i*3+1]=A[j+1]/l;O[i*3+2]=A[j+2]/l}
    const ig=new THREE.BufferGeometry();ig.setAttribute('position',g.attributes.position);ig.setAttribute('onorm',new THREE.BufferAttribute(O,3));ig.setIndex(g.index);
    const ink=new THREE.Mesh(ig,INK);ink.castShadow=ink.receiveShadow=false;ink.raycast=()=>{};ink.userData.keep=1;grp.add(ink)}
  KNP.tpl=grp;KNP.siap=1;knpPasang()}
/* tekstur pengali (dikali vertex color): baris atas = atap seng (pita gelombang terang/gelap + bercak karat mengalir turun),
   tengah = besi tiang (garis tegak halus), bawah = beton (bintik). Warna rata, tanpa gradasi halus → tetap gaya cel. */
function knpTekstur(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const yAtap=256*(1-.66/1.04),yBeton=256*(1-.075/1.04);
  /* atap: 8 gelombang per petak u (u = x×3) */
  for(let i=0;i<32;i++){x.fillStyle=i%4===0?'#ffffff':i%4===2?'#b4b9bf':'#dadde0';x.fillRect(i*8,0,8,yAtap)}
  for(let k=0;k<7;k++){const px=Math.floor(rn()*30)*8+2,len=20+rn()*60,top=rn()*yAtap*.6;x.fillStyle=rn()<.5?'#c9956d':'#b98059';x.fillRect(px,top,4+Math.floor(rn()*2)*4,len)}
  for(let k=0;k<5;k++){x.fillStyle='#d9a37a';x.fillRect(Math.floor(rn()*31)*8,yAtap-6-rn()*6,10+rn()*14,5)}
  /* tiang besi */
  x.fillStyle='#e6e6e6';x.fillRect(0,yAtap,256,yBeton-yAtap);for(let i=0;i<256;i+=16){x.fillStyle='#ffffff';x.fillRect(i,yAtap,5,yBeton-yAtap);x.fillStyle='#c4c4c4';x.fillRect(i+11,yAtap,3,yBeton-yAtap)}
  for(let k=0;k<6;k++){x.fillStyle='#c79a78';x.fillRect(rn()*250,yBeton-8-rn()*20,4,6+rn()*10)}
  /* umpak beton */
  x.fillStyle='#f2f0ea';x.fillRect(0,yBeton,256,256-yBeton);for(let k=0;k<260;k++){x.fillStyle=rn()<.5?'#cfcac0':'#ffffff';x.fillRect(rn()*256,yBeton+rn()*(256-yBeton),2+rn()*3,2)}
  x.fillStyle='#b7b1a5';x.fillRect(0,yBeton,256,2);return c}
/* model: panjang X 2,668, lebar Z 1,17, tinggi 1,03 (bubungan); tiang tengah di x ±0,72 */
function knpPasang(){const h=B.find(b=>b.name==='Rumah Warga 12'),g=h&&h.motorPark;if(!g||g.userData.knp)return;
  let pw=0,pd=0;for(const c of g.children)if(c.isMesh&&c.position.y<.04){const p=c.geometry.parameters||{};if(p.width&&p.depth){pw=p.width;pd=p.depth;break}}
  if(!pw){const bb=new THREE.Box3();for(const c of g.children)if(c.isMesh)bb.expandByObject(c);const s=bb.getSize(new THREE.Vector3());pw=s.x;pd=s.z}
  /* tiang & atap lama disembunyikan (lantai y≈0,025 & marka tetap) */
  for(const c of g.children)if(c.isMesh&&c.position.y>.3)c.visible=false;
  /* luas atap: sisi rumah rata dengan tepi lantai (celah 0,1 ke dinding, tidak menembus rumah), sisi belakang segaris dinding belakang rumah, atau sampai tepi lantai
     bila lahan parkir melebar ke belakang (maks 1,2 lewat garis rumah, tidak menutup gang), hanya sisi luar & depan diberi emperan 0,15 */
  g.updateMatrixWorld(true);const sx=Math.sign(g.worldToLocal(new THREE.Vector3(h.x,0,h.z)).x)||-1;
  /* garis dinding belakang rumah (sisi gang) di koordinat lokal parkir → tepi belakang atap tepat di situ */
  const bl=LW(h,0,-h.d/2),zb=Math.min(g.worldToLocal(new THREE.Vector3(bl[0],0,bl[1])).z,-pd/2),zf=pd/2+.15,Ex=pw+.15,Ez=zf-zb,cz=(zf+zb)/2,putar=Ez>Ex;
  const m=KNP.tpl.clone();m.userData.keepTree=1;const sL=(putar?Ez:Ex)/2.668,sW=(putar?Ex:Ez)/1.17,sY=1.62/1.03;
  m.scale.set(sL,sY,sW);if(putar)m.rotation.y=Math.PI/2;m.position.set(-sx*.075,.02,cz);g.add(m);g.userData.knp=m;
  /* motor yang berdiri tepat di tiang tengah dibuang */
  const tiang=[-.72,.72].map(x=>putar?[-sx*.075,cz+x*sL]:[-sx*.075+x*sL,cz]);
  for(const c of g.children.slice())if(c!==m&&!c.isMesh&&tiang.some(t=>Math.hypot(c.position.x-t[0],c.position.z-t[1])<.42))g.remove(c)}
knpMuat();
