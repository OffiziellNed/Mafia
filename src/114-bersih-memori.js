/* Mafia: Kota Kecil — 114-bersih-memori.js : melepas memori benda yang sudah dihapus dari kota (NPC pergi, kendaraan bubar, dll).
   three.js tidak membuang geometri & tekstur tulang sendiri; tiap NPC punya badan + tulang sendiri, jadi tanpa ini memori naik terus sampai game mati ("oom").
   Aman bila benda dipasang lagi: three.js mengunggah ulang geometri dan membuat ulang tekstur tulangnya. Geometri yang masih dipakai benda di kota tidak dibuang. */
{const BMM=window.BMM={q:new Map(),geo:0,tulang:0},P=THREE.Object3D.prototype,r0=P.remove;
const diKota=o=>{while(o.parent)o=o.parent;return o===scene};
P.remove=function(o){const r=r0.apply(this,arguments);if(diKota(this))for(let i=0;i<arguments.length;i++){const a=arguments[i];if(a&&a.isObject3D&&!a.parent)BMM.q.set(a,performance.now())}return r};
BMM.sapu=()=>{if(!BMM.q.size)return;const kini=performance.now(),L=[];for(const[o,t]of BMM.q){if(diKota(o)){BMM.q.delete(o);continue}if(kini-t>5000){BMM.q.delete(o);L.push(o)}}
  if(!L.length)return;
  /* garis tepi NPC (01 INKD) ikut dilepas; didaftarkan lagi bila orangnya kembali ke kota */{const S=new Set(L),U=new Map();let n=0;for(const m of INKD){let a=m;while(a.parent)a=a.parent;if(S.has(a)){if(!U.has(a))U.set(a,[]);U.get(a).push(m)}else INKD[n++]=m}INKD.length=n;
    for(const[a,I]of U){const balik=()=>{a.removeEventListener('added',balik);for(const m of I)if(!INKD.includes(m))INKD.push(m)};a.addEventListener('added',balik)}}
  const G=new Set(),K=new Set();for(const o of L)o.traverse(m=>{if(m.geometry&&m.geometry.isBufferGeometry)G.add(m.geometry);if(m.skeleton)K.add(m.skeleton)});if(!G.size&&!K.size)return;
  scene.traverse(m=>{if(m.geometry)G.delete(m.geometry);if(m.skeleton)K.delete(m.skeleton)});
  for(const g of G){g.dispose();BMM.geo++}for(const k of K)if(k.boneTexture){k.dispose();BMM.tulang++}};
setInterval(()=>{try{BMM.sapu()}catch(e){if(!BMM.err){BMM.err=1;console.warn('[bersih memori]',e)}}},4000)}
