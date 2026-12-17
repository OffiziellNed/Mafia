/* Mafia: Kota Kecil — bangunan dari file .glb (dibaca langsung tiap game dimuat; ganti model = ekspor ulang file yang sama dari Blender).
   GLB_BANGUNAN: nama bangunan → file. Model diskalakan seragam agar muat di tapak bangunan (w×d), di tengah tapak, alas di tanah;
   depan model = +Z glTF (= −Y Blender) menghadap depan bangunan (sisi jalan). Warna toon dari warna material (garis tinta game);
   material bernama *Outline* dibuang (garis tinta dibuat game). Kalau file gagal dibaca, bangunan lama tetap dipakai. */
/* k = pembesaran tapak lama; s = skala model langsung (mengabaikan k); geser = [kiri, mundur] lokal supaya lahan muat.
   Gudang Tua: Gudang Pelabuhan A dihapus, model 1.6× (tapak 6.4×5.2, tinggi ±4.7), digeser 1.5 ke kiri & 0.5 ke belakang (sisi kanan = garis pantai) — dicek validRect */
/* lebar = lebar model di game (sumbu x model); warna = warna per nama material (model tanpa warna dasar); nyala = regex material yang menyala (neon, tanpa bayangan toon).
   Karaoke Bintang Malam: model/karaoke.glb, lebar 6 (tapak 6×4.3, tinggi ±3.3), posisi di PETA_BAKU menghadap barat ke Sawah Bu Ijah — dicek validRect */
const GLB_BANGUNAN={'Gudang Tua':{f:'model/logcottage.glb',s:1.6,geser:[1.5,.5],turun:.16,batu:1},
  'Karaoke Bintang Malam':{f:'model/karaoke.glb',lebar:6,nyala:/neon|glow|KRK_red|KRK_warm/,
    warna:{KRK_wall:'#4a3a6e',KRK_dark:'#221c33',KRK_roof:'#2c2540',KRK_plinth:'#5a5468',KRK_stone:'#8a8490',KRK_metal:'#8d929c',KRK_steel:'#b8bdc6',
      KRK_floor:'#3d3846',KRK_glass:'#2f5577',KRK_cream:'#efe3c8',KRK_belt:'#2a2533',KRK_cone:'#1c1c20',KRK_speaker:'#232328',KRK_poster:'#e0609a',KRK_textdark:'#15111c'}}};
/* tanah & batu di sekitar alas: tanah gelap sedikit lebih lebar dari tapak + gugusan batu abu-abu di sudut & beberapa di sisi (acak tapi tetap tiap load) */
function batuSekitar(p,w,d,turun){let sd=7;const rnd=()=>{sd=(sd*9301+49297)%233280;return sd/233280};const y0=turun-.12;/* = permukaan tanah (lokal grup) */
  const tn=new THREE.Mesh(new THREE.CircleGeometry(1,28),M('#8a7356'));tn.rotation.x=-Math.PI/2;tn.scale.set(w/2+.55,d/2+.5,1);tn.position.y=y0+.012;tn.receiveShadow=true;p.add(tn);
  const C=['#8d9096','#7b7f86','#a3a6ab','#6d7076'],pos=[];
  for(const sx of[-1,1])for(const sz of[-1,1]){const n=3+Math.floor(rnd()*3);for(let i=0;i<n;i++)pos.push([sx*(w/2+.05+rnd()*.35),sz*(d/2+.05+rnd()*.35),.1+rnd()*.14])}
  for(let i=0;i<7;i++){const side=Math.floor(rnd()*4),t=rnd()-.5;pos.push(side<2?[(t)*w*.9,(side?1:-1)*(d/2+.12+rnd()*.15),.06+rnd()*.08]:[(side===2?1:-1)*(w/2+.12+rnd()*.15),t*d*.9,.06+rnd()*.08])}
  for(const[x,z,r]of pos){const m=add(ICO(+(r.toFixed(2))),C[Math.floor(rnd()*C.length)],p,x,y0+r*.35,z,{});m.scale.set(1+rnd()*.5,.6+rnd()*.35,1+rnd()*.4);m.rotation.set(rnd()*.6,rnd()*6.3,rnd()*.6)}}
function glbBangunan(b,sc,C={}){const k=C.k||1;sc.updateMatrixWorld(true);const byM={},all=new THREE.Box3(),col={};
  sc.traverse(o=>{if(!o.isMesh)return;const mats=Array.isArray(o.material)?o.material:[o.material];let g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);
    const grp=g.groups&&g.groups.length&&mats.length>1?g.groups:[{start:0,count:(g.index?g.index.count:g.attributes.position.count),materialIndex:0}];
    for(const G of grp){const m=mats[G.materialIndex]||mats[0],nm=(m&&m.name)||'?';if(/outline/i.test(nm))continue;
      let part=new THREE.BufferGeometry();const src=g.index?g.toNonIndexed():g,a=src.attributes.position,n=src.attributes.normal;
      part.setAttribute('position',new THREE.BufferAttribute(a.array.slice(G.start*3,(G.start+G.count)*3),3));
      if(n)part.setAttribute('normal',new THREE.BufferAttribute(n.array.slice(G.start*3,(G.start+G.count)*3),3));else part.computeVertexNormals();
      part.computeBoundingBox();all.union(part.boundingBox);(byM[nm]=byM[nm]||[]).push(part);
      if(m&&m.color&&!col[nm]){let c=m.color;if(c.r+c.g+c.b<.01&&m.emissive&&m.emissive.r+m.emissive.g+m.emissive.b>.01)c=m.emissive;/* warna di emisi */col[nm]='#'+c.clone().convertLinearToSRGB().getHexString()}}});
  if(all.isEmpty())throw new Error('model kosong');
  const sz=all.getSize(new THREE.Vector3()),c=all.getCenter(new THREE.Vector3()),s=C.s||(C.lebar&&C.lebar/sz.x)||Math.min(b.w*k/sz.x,b.d*k/sz.z);
  const grp=new THREE.Group();grp.userData.glb=1;
  for(const nm in byM){const g=concatGeo(byM[nm],true);g.translate(-c.x,-all.min.y,-c.z);g.scale(s,s,s);g.userData.shared=1;const cl=(C.warna&&C.warna[nm])||col[nm]||'#8a8f96';add(g,C.nyala&&C.nyala.test(nm)?glow(cl):M(cl),grp,0,0,0,{})}
  /* turunkan ke tanah: grup bangunan berdiri di y0 (.12) → model sedikit tertanam supaya tidak melayang */
  if(C.turun)grp.position.y=-C.turun;
  if(C.batu)batuSekitar(grp,sz.x*s,sz.z*s,C.turun||0);
  for(const o of b.g.children)if(!o.userData.glb)o.visible=false;/* bangunan kotak lama disembunyikan */
  b.g.add(grp);b.top=Math.max(1,sz.y*s+.3);b.glb=grp;
  /* tapak ikut ukuran model (titik pintu frontOf, tabrakan RECTS) */b.w=+(sz.x*s).toFixed(2);b.d=+(sz.z*s).toFixed(2);
  const ed=typeof EDL!=='undefined'&&EDL.bld&&EDL.bld[b.name];/* posisi dari Editor Peta dipakai apa adanya */
  if(C.geser&&!ed){const f=b.ry||0,[dx,dz]=C.geser;b.x+=-Math.cos(f)*dx-Math.sin(f)*dz;b.z+=Math.sin(f)*dx-Math.cos(f)*dz;b.g.position.x=b.x;b.g.position.z=b.z;if(b.at)b.at=[b.x,b.z]}
  const i=RECTS.indexOf(b.R);if(i>=0)RECTS.splice(i,1);b.R=mkRect(b.x,b.z,b.w+.3,b.d+.3,b.ry||0);RECTS.push(b.R)}
for(const nm in GLB_BANGUNAN){const b=named[nm]||B.find(q=>q.name===nm);if(!b||!b.g)continue;
  const x=new XMLHttpRequest();const C=typeof GLB_BANGUNAN[nm]==='string'?{f:GLB_BANGUNAN[nm]}:GLB_BANGUNAN[nm];x.open('GET',C.f);x.responseType='arraybuffer';
  x.onload=()=>{if(!x.response||!x.response.byteLength||(x.status&&x.status!==200)){console.warn('glb bangunan tidak terbaca',nm,x.status);return}
    try{new THREE.GLTFLoader().parse(x.response,'',gl=>{try{glbBangunan(b,gl.scene||gl.scenes[0],C)}catch(e){console.warn('glb bangunan',nm,e)}},e=>console.warn('glb bangunan',nm,e))}catch(e){console.warn('glb bangunan',nm,e)}};
  x.onerror=()=>console.warn('glb bangunan gagal dibaca',nm);x.send()}
