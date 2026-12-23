/* Mafia: Kota Kecil — halaman Pasar Loak Kali Mati (model/lapak-loak.glb): lapak terpal elektronik + gapura papan nama (kiri),
   tikar gelaran (depan), kulkas/mesin cuci/ban/rak baju/sepeda/gerobak rongsok (kanan), tali lampu bohlam (menyala malam lewat glow()).
   Koordinat model = lokal bangunan loak (depan +z). Jalur ke dua bukaan garasi (x −0,75 dan 1,13; lihat 63) sengaja kosong. */
const LPL={sc:null,g:null};
function lplPasang(){const b=named['Pasar Loak Kali Mati'];if(!LPL.sc||!b||LPL.g)return;const f=b.ry||0;
  /* pohon & semak yang menempati lahan lapak dibuang */
  {const kiri=LW(b,-3.4,.7),kanan=LW(b,3.6,.35),A=[mkRect(kiri[0],kiri[1],1.8,3.6,f),mkRect(kanan[0],kanan[1],2.2,4.4,f)],ks=new Set();for(const r of TREES)if(!r.dead&&A.some(a=>dRect(a,r.x,r.z)<.3)){r.dead=1;ks.add(r.k)}ks.forEach(c=>treeChunk(c))}
  const m=LPL.g=new THREE.Group();m.userData.keep=1;m.position.set(b.x,.02,b.z);m.rotation.y=f;
  LPL.sc.traverse(o=>{if(!o.isMesh)return;const nm=o.material.name,cl='#'+o.material.color.clone().convertLinearToSRGB().getHexString();
    add(o.geometry,/lampu/.test(nm)?glow(cl):M(cl),m,0,0,0,/kaca|tulisan|lampu/.test(nm)?{edge:false,noink:1,cs:false}:{})});
  mergeGroup(m);m.traverse(o=>{if(o.isMesh)o.userData.bid=b.id});world.add(m);
  /* penjual di belakang meja lapak */
  const p=person({type:.45}),P=LW(b,-3.36,-.28);p.position.set(P[0],.04,P[1]);p.rotation.y=f;world.add(p);
  const L=p.userData.limbs,ph=Math.random()*6;tween(1e9,()=>{if(p.parent&&L)L.aR.rotation.x=-.45+Math.sin(T*1.4+ph)*.35});
  /* pembeli lapak (lewat bawah gapura) & rak baju */
  const SP=[{x:-3.68,z:1.2,ry:Math.PI,k:0},{x:-3.04,z:1.2,ry:Math.PI,k:0},{x:3.3,z:1.12,ry:Math.PI,k:1}];
  visLoop(b,{spots:()=>SP,every:[3,8],max:()=>inH(7,18)?3:inH(18,22)?1:0,stay:[8,18],R:16,
    say:()=>['TV-nya masih nyala, Bang?','Radionya berapa?','Setrika ini nyetrum nggak?','Kulkasnya dingin nggak?','Kaosnya tiga lima puluh ya','Jam dindingnya jalan?'],
    path:(bb,s)=>{const J=s.k?[LW(bb,1.65,2.5),LW(bb,1.72,1.95),LW(bb,2.75,1.3)]:[LW(bb,-3.36,2.6),LW(bb,-3.36,1.7)];return[visRoad(J[0]),...J,LW(bb,s.x,s.z)]}})}
{const x=new XMLHttpRequest();x.open('GET','model/lapak-loak.glb');x.responseType='arraybuffer';
  x.onload=()=>{if(!x.response||!x.response.byteLength||(x.status&&x.status!==200)){console.warn('[lapak loak] glb tidak terbaca',x.status);return}
    try{new THREE.GLTFLoader().parse(x.response,'',gl=>{LPL.sc=gl.scene||gl.scenes[0];try{lplPasang()}catch(e){console.warn('[lapak loak]',e)}},e=>console.warn('[lapak loak] glb',e))}catch(e){console.warn('[lapak loak] glb',e)}};
  x.onerror=()=>console.warn('[lapak loak] glb gagal dibaca');x.send()}
