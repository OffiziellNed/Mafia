/* Mafia: Kota Kecil — karakter dari file .glb (model Meshy, di-rig di Blender dengan kerangka yang SAMA):
     pemain     model/pemain.glb     (D:\MAFIA\Blender\pemain_rig.blend)       — selalu dipakai pemain
     ibu hijab  model/ibu-hijab.glb  (D:\MAFIA\Blender\ibu_hijab_rig.blend)    — NPC ibu-ibu berhijab (person() type<.28), warna acak
     nelayan    model/nelayan.glb    (D:\MAFIA\Blender
elayan_rig.blend)      — NPC nelayan bercaping (boatman di jukung, nelayan pasar ikan,
                peserta Festival Nelayan; ditandai userData.nelayan), warna kaos bergiliran dari palet acak supaya tiap nelayan beda
   Cara kerja: tubuh person() lama tetap dibuat sebagai "kerangka penggerak" (limbs lL,lR,aL,aR,body + lutut) tapi meshnya disembunyikan;
   model GLB ditempel di tulang body, lalu tiap frame rotasi paha/lutut/lengan lama disalin ke tulang GLB (rumus: A⁻¹·Δ·C·A·q0).
   Jadi semua animasi lama (jalan, duduk, tunjuk, jatuh, payung…) tetap jalan tanpa diubah. Kalau file gagal dibaca, model lama tetap dipakai.
   Tulang GLB: hips, spine, chest, neck, head, shoulder/upperarm/forearm/hand .L/.R, thigh/shin/foot .L/.R (sisi kiri lama = x negatif = .R).
   NPC: hanya yang dekat titik fokus kamera di tanah (cam.t; radius KG.jarak + KG.jarakZoom × jarak zoom, jadi zoom out tidak membuat model
     berganti ke model lama) yang memakai GLB, maks KG.maks terdekat sekaligus (hemat laptop); yang di luar radius tetap model lama.
     Tubuh lama NPC disembunyikan lewat layer 31 (raycaster klik ikut layer 31, jadi NPC tetap bisa diklik).
   Warna acak ibu hijab: model/ibu-hijab-mask.png = peta area (0 kulit/lain, .25 hijab, .5 baju, .75 rok+kaus kaki, 1 aksen sepatu);
     di tekstur, area itu sudah dibuat abu-abu ±0.85, shader mengalikannya dengan warna acak per orang (palet KG.T.ibu.palet). */
const KG={jarak:18,jarakZoom:.4,maks:30,npc:[],aktif:[],T:{
  pemain:{f:'model/pemain.glb',tinggi:1.0,lenganTurun:.2,tunggal:1,bayangan:1,lari:1,amp:1},
  ibu:{f:'model/ibu-hijab.glb',mask:'model/ibu-hijab-mask.png',tinggi:.96,lenganTurun:.16,lari:0,amp:.85,
    palet:{hijab:['#e8d5c4','#3f6e75','#c2412f','#2b2420','#8a5cc2','#6b4a6e','#2f4f6e','#b5523b','#d9a0b0','#4a5a3a','#f1ece2','#7a2f3f'],
      baju:['#a88bc0','#e0c9a6','#6f8fb0','#c97b63','#7fa07a','#e9e4d8','#b84a5c','#5a6e8c','#d8b45a','#8a6a44','#4f7f7a','#d98ca0'],
      rok:['#1f1f22','#2f3a55','#4a3b30','#3d4a3a','#5a2f3a','#6b5a48','#2b2420','#44506a','#7a6a58','#1f3a3a'],
      sepatu:['#8a5cc2','#c2412f','#3f6e75','#2b2420','#e3b23c','#4a7a4a','#e9e4d8','#2f4f6e']}},
  /* nelayan: caping ada di model (caping kerucut lama disembunyikan lewat userData.kgSembunyi); mask .5 = kaos saja; beda:1 = warna kaos bergiliran */
  nelayan:{f:'model/nelayan.glb',mask:'model/nelayan-mask.png',tinggi:1.07,lenganTurun:.42,lari:0,amp:.9,beda:1,
    palet:{baju:['#3f7fb5','#c2412f','#3f8a5e','#e3b23c','#f6efe1','#7b5ea7','#2f4f6e','#e8692c','#8a6a44','#2b9fa3','#b84a5c','#6b8e23']}}}};
function kgMuat(key){const T=KG.T[key],x=new XMLHttpRequest();x.open('GET',T.f);x.responseType='arraybuffer';
  x.onload=()=>{if(!x.response||!x.response.byteLength||(x.status&&x.status!==200)){console.warn('glb karakter tidak terbaca',T.f,x.status);return}
    try{new THREE.GLTFLoader().parse(x.response,'',gl=>{try{kgSiap(key,gl.scene||gl.scenes[0],gl.animations)}catch(e){console.warn('glb karakter',T.f,e)}},e=>console.warn('glb karakter',T.f,e))}catch(e){console.warn('glb karakter',T.f,e)}};
  x.onerror=()=>console.warn('glb karakter tidak terbaca',T.f);x.send()}
/* shader warna acak: area dari tekstur mask (nearest) dikali warna per orang */
function kgShader(sh){Object.assign(sh.uniforms,this.userData.u);
  sh.fragmentShader='uniform sampler2D tMask;uniform vec3 tH,tB,tR,tS;\n'+sh.fragmentShader.replace('#include <map_fragment>',
    '#include <map_fragment>\n{float rg=texture2D(tMask,vUv).r;diffuseColor.rgb*=rg<.125?vec3(1.):rg<.375?tH:rg<.625?tB:rg<.875?tR:tS;}')}
function kgSiap(key,sc,anims){const T=KG.T[key];
  /* pose diam dari aksi Blender (mis. "naik" = duduk di motor, tangan di stang): frame pertama tiap track tulang */
  if(anims&&anims.length){T.pose={};for(const c of anims){const P={};for(const tr of c.tracks){const i=tr.name.lastIndexOf('.'),nm=tr.name.slice(0,i).replace(/[^a-z]/gi,'').toLowerCase(),pr=tr.name.slice(i+1),n=pr==='quaternion'?4:3;
    (P[nm]=P[nm]||{})[pr]=Array.from(tr.values.slice(0,n))}T.pose[c.name]=P}}
  /* alas kaki di y=0, tinggi = T.tinggi (sebelum skala orang), depan +Z (sama dengan person()) */
  sc.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(sc),s=T.tinggi/(bb.max.y-bb.min.y);
  const root=new THREE.Group();root.add(sc);sc.scale.setScalar(s);sc.position.y=-bb.min.y*s;root.userData.keep=1;
  let skin=null;
  sc.traverse(o=>{if(!o.isMesh)return;o.userData.keep=1;o.frustumCulled=false;o.castShadow=!!T.bayangan;o.receiveShadow=true;
    const m0=o.material,map=m0&&m0.map;if(map)map.encoding=THREE.LinearEncoding;/* warna lain di game tanpa konversi sRGB */
    const m=new THREE.MeshToonMaterial({color:'#ffffff',map:map||null,gradientMap:gm,skinning:!!o.isSkinnedMesh});m.defines={CEL_RIM:'.5'};o.material=m;
    if(o.isSkinnedMesh)skin=o});
  if(!skin){console.warn('glb karakter tanpa tulang',T.f);return}
  /* garis tinta: salinan sisi-belakang, digelembungkan sepanjang normal halus (shader INKS sama dengan orang lain) */
  if(typeof INKON==='undefined'||INKON){const g=skin.geometry,pa=g.attributes.position.array,na=g.attributes.normal.array,n=pa.length/3;
    const mp=new Map(),idx=new Int32Array(n);for(let i=0;i<n;i++){const k=Math.round(pa[i*3]*400)+','+Math.round(pa[i*3+1]*400)+','+Math.round(pa[i*3+2]*400);let j=mp.get(k);if(j===undefined){j=mp.size;mp.set(k,j)}idx[i]=j}
    const A=new Float32Array(mp.size*3),O=new Float32Array(n*3);for(let i=0;i<n;i++){const j=idx[i]*3;A[j]+=na[i*3];A[j+1]+=na[i*3+1];A[j+2]+=na[i*3+2]}
    for(let i=0;i<n;i++){const j=idx[i]*3,l=Math.hypot(A[j],A[j+1],A[j+2])||1;O[i*3]=A[j]/l;O[i*3+1]=A[j+1]/l;O[i*3+2]=A[j+2]/l}
    const ig=new THREE.BufferGeometry();ig.setAttribute('position',g.attributes.position);ig.setAttribute('onorm',new THREE.BufferAttribute(O,3));
    ig.setAttribute('skinIndex',g.attributes.skinIndex);ig.setAttribute('skinWeight',g.attributes.skinWeight);ig.setIndex(g.index);
    const ink=new THREE.SkinnedMesh(ig,INKS);ink.frustumCulled=false;ink.castShadow=ink.receiveShadow=false;ink.raycast=()=>{};ink.userData.keep=1;ink.userData.isInk=1;
    skin.parent.add(ink);ink.position.copy(skin.position);ink.quaternion.copy(skin.quaternion);ink.scale.copy(skin.scale);ink.bind(skin.skeleton,skin.bindMatrix)}
  if(T.mask){const tx=new THREE.TextureLoader().load(T.mask);tx.flipY=false;tx.magFilter=tx.minFilter=THREE.NearestFilter;tx.generateMipmaps=false;T.tMask=tx}
  /* pemetaan tulang lama → tulang GLB (nama Blender "thigh.L" jadi "thighL" di three.js) */
  const bone=(r,n)=>{let b=null;r.traverse(o=>{if(!b&&o.isBone&&o.name.replace(/[^a-z]/gi,'').toLowerCase()===n)b=o});return b};
  root.updateMatrixWorld(true);const qr=new THREE.Quaternion();root.getWorldQuaternion(qr).invert();
  const pair=[['lL','thighr',0],['lR','thighl',0],['kL','shinr',0],['kR','shinl',0],['aL','upperarmr',1],['aR','upperarml',-1],['eL','forearmr',0],['eR','forearml',0],['sp','spine',0]],spec=[];
  for(const[src,nm,arm]of pair){const t=bone(root,nm);if(!t||!t.parent){console.warn('glb karakter: tulang hilang',T.f,nm);continue}
    const A=t.parent.getWorldQuaternion(new THREE.Quaternion()).premultiply(qr);
    spec.push({src,nm,A,Ai:A.clone().invert(),q0:t.quaternion.clone(),C:new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),arm*T.lenganTurun)})}
  T.root=root;T.spec=spec;T.bone=bone;T.siap=1;
  if(key==='pemain'){if(me&&me.o)kgPemain(me.o)}else kgLod(true)}
/* salinan model (tulang & SkinnedMesh disambung ulang ke tulang salinan; geometri & tekstur dipakai bersama) */
function kgKlon(src){const c=src.clone(true),sl=[],cl=[];src.traverse(o=>sl.push(o));c.traverse(o=>cl.push(o));const mp=new Map(sl.map((o,i)=>[o,cl[i]]));
  cl.forEach((o,i)=>{const s=sl[i];if(s.isSkinnedMesh){const sk=new THREE.Skeleton(s.skeleton.bones.map(b=>mp.get(b)),s.skeleton.boneInverses);o.bind(sk,s.bindMatrix)}});return c}
function kgInstans(key){const T=KG.T[key];if(T.tunggal){if(!T.inst)T.inst=kgBuat(key,T.root);return T.inst}
  T.pool=T.pool||[];return T.pool.pop()||kgBuat(key,kgKlon(T.root))}
function kgBuat(key,root){const T=KG.T[key],I={key,T,root,run:{w:0,t:0,kL:0,kR:0,el:0,lean:0,v:0,px:null,pz:null},o:null,src:null};
  I.map=T.spec.map(s=>Object.assign({t:T.bone(root,s.nm)},s)).filter(m=>m.t);
  root.traverse(o=>{if(o.isMesh)o.raycast=()=>{}});/* klik tetap ke tubuh lama (punya aid) */
  if(T.tMask){I.mat=null;root.traverse(o=>{if(!o.isMesh||o.material===INKS)return;const m=o.material.clone();m.defines={CEL_RIM:'.5'};m.skinning=!!o.isSkinnedMesh;
    m.userData.u={tMask:{value:T.tMask},tH:{value:new THREE.Color()},tB:{value:new THREE.Color()},tR:{value:new THREE.Color()},tS:{value:new THREE.Color()}};
    m.onBeforeCompile=kgShader;o.material=m;I.mat=m})}
  return I}
function kgWarna(I){const u=I.mat&&I.mat.userData.u,P=I.T.palet,T=I.T;if(!u||!P)return;const k=1/.85;
  /* beda:1 → ambil berurutan dari palet yang diacak sekali, jadi nelayan yang muncul bersamaan selalu beda warna (sampai palet habis) */
  const pilih=(a,nm)=>{if(!T.beda)return a[Math.floor(Math.random()*a.length)];T.urut=T.urut||{};let q=T.urut[nm];if(!q||!q.length){q=T.urut[nm]=a.slice().sort(()=>Math.random()-.5)}return q.shift()};
  const set=(c,a,nm)=>{if(a&&a.length)c.value.set(pilih(a,nm)).multiplyScalar(k);else c.value.setRGB(1,1,1)};
  set(u.tH,P.hijab,'h');set(u.tB,P.baju,'b');set(u.tR,P.rok,'r');set(u.tS,P.sepatu,'s')}
function kgPasang(I,o){const L=o.userData.limbs;if(I.root.parent)I.root.parent.remove(I.root);L.body.add(I.root);I.root.visible=true;
  const kn=p=>p&&p.userData.kn;I.src={lL:L.lL,lR:L.lR,kL:kn(L.lL),kR:kn(L.lR),aL:L.aL,aR:L.aR};I.o=o;I.run.px=null;I.run.w=0;o.userData.kg=I;kgSinkron(I)}
function kgLepas(I){if(I.root.parent)I.root.parent.remove(I.root);if(I.o&&I.o.userData.kg===I)delete I.o.userData.kg;I.o=null;I.src=null}
/* pemain: sembunyikan tubuh lama (termasuk dasi mafia) kecuali penanda bintang; tinta lama dikeluarkan dari daftar inkLod */
function kgPemain(o){const T=KG.T.pemain,L=o&&o.userData.limbs;if(!T.siap||!L||!L.body)return;const I=kgInstans('pemain');
  o.traverse(m=>{if(!m.isMesh||m===o.userData.star)return;m.visible=false;const i=INKD.indexOf(m);if(i>=0)INKD.splice(i,1)});kgPasang(I,o)}
/* NPC: tubuh lama = SkinnedMesh anak langsung grup orang (skinPerson); disembunyikan lewat layer 31 */
const kgTubuh=(o,lyr)=>{for(const m of o.children)if(m.isSkinnedMesh)m.layers.set(lyr);(o.userData.kgSembunyi||[]).forEach(m=>m&&m.traverse(x=>x.layers.set(lyr)))};
function kgNpc(o,key){if(!o||!o.userData||!o.userData.limbs||o.userData.kgNpc)return;o.userData.kgNpc=key||'ibu';KG.npc.push(o)}
const _kv=new THREE.Vector3();
function kgLod(paksa){if(!KG.npc.length)return;const cp=(typeof cam!=='undefined'&&cam.t)||camera.position,rad=KG.jarak+KG.jarakZoom*((typeof cam!=='undefined'&&cam.dist)||60),cand=[];
  for(let i=KG.npc.length-1;i>=0;i--){const o=KG.npc[i];let up=o,vis=true;while(up){if(!up.visible){vis=false;break}if(up===scene)break;up=up.parent}
    if(!up){const I=o.userData.kg;if(I){kgLepas(I);kgTubuh(o,0);I.T.pool.push(I);const j=KG.aktif.indexOf(I);if(j>=0)KG.aktif.splice(j,1)}KG.npc.splice(i,1);continue}/* sudah dibuang dari dunia */
    if(!KG.T[o.userData.kgNpc].siap)continue;o.getWorldPosition(_kv);const d=_kv.distanceToSquared(cp);_kv.y=0;const dd=(_kv.x-cp.x)**2+(_kv.z-cp.z)**2;if(vis&&dd<rad*rad)cand.push([dd,o])}
  cand.sort((a,b)=>a[0]-b[0]);const ok=new Set(cand.slice(0,KG.maks).map(c=>c[1]));
  for(const o of KG.npc){const I=o.userData.kg;
    if(I&&!ok.has(o)){kgLepas(I);kgTubuh(o,0);I.T.pool.push(I);KG.aktif.splice(KG.aktif.indexOf(I),1)}
    else if(!I&&ok.has(o)){const J=kgInstans(o.userData.kgNpc);kgWarnaO(J,o);kgPasang(J,o);kgTubuh(o,31);KG.aktif.push(J)}}}
/* warna tetap per orang (disimpan di grup orang), jadi tidak berganti saat keluar-masuk jarak kamera */
function kgWarnaO(I,o){if(!I.mat)return;const u=I.mat.userData.u;if(o.userData.kgW){['tH','tB','tR','tS'].forEach((k,i)=>u[k].value.copy(o.userData.kgW[i]));return}
  kgWarna(I);o.userData.kgW=['tH','tB','tR','tS'].map(k=>u[k].value.clone())}
const _pq=new THREE.Quaternion(),_px=new THREE.Vector3(1,0,0);
function kgSinkron(I){const o=I.o;if(!o||!I.root.parent)return;
  const R=I.run,now=performance.now(),dt=Math.min(.1,(now-(R.ts||now))/1000);R.ts=now;
  if(now-R.t>120){R.w+=(0-R.w)*Math.min(1,dt*8);R.v*=Math.max(0,1-dt*8);if(R.w<.01){R.w=0;R.px=null}}const w=R.w;
  const ov=o.userData.kgPose;/* pose khusus (mis. berenang): siku & condong badan diatur langsung */
  for(const m of I.map){const s=I.src[m.src];
    if(ov&&(m.src==='eL'||m.src==='eR'||m.src==='sp')){_pq.setFromAxisAngle(_px,m.src==='sp'?(ov.sp||0):-(ov[m.src]||0));m.t.userData.z=0}
    else if(m.src==='kL'||m.src==='kR'){if(!s)continue;if(s.rotation.z)_pq.copy(s.quaternion);/* bersila */else{const a=s.rotation.x*(1-w)+R[m.src]*w;_pq.setFromAxisAngle(_px,a)}}
    else if(m.src==='eL'||m.src==='eR'){if(!w&&m.t.userData.z)continue;_pq.setFromAxisAngle(_px,-R.el*w);m.t.userData.z=!w}
    else if(m.src==='sp'){if(!w&&m.t.userData.z)continue;_pq.setFromAxisAngle(_px,R.lean*w);m.t.userData.z=!w}
    else{if(!s)continue;_pq.copy(s.quaternion).multiply(m.C)}
    m.t.quaternion.copy(m.Ai).multiply(_pq).multiply(m.A).multiply(m.q0)}
  I.root.updateMatrixWorld(true)}
{const mk0=makeMe;makeMe=function(){const r=mk0.apply(this,arguments);try{kgPemain(me.o)}catch(e){console.warn('glb pemain',e)}return r}}
/* NPC berhijab: person() menandai userData.hijab (03-bangunan). Yang sudah dibuat sebelum file ini dimuat dicari di dunia. */
{const p0=person;person=function(){const g=p0.apply(this,arguments);try{if(g&&g.userData.hijab)kgNpc(g)}catch(e){}return g}}
world.traverse(o=>{if(o.userData&&o.userData.limbs){if(o.userData.nelayan)kgNpc(o,'nelayan');else if(o.userData.hijab)kgNpc(o,'ibu')}});
if(typeof ray!=='undefined'&&ray.layers)ray.layers.enable(31);/* klik tetap kena tubuh lama yang disembunyikan */
/* setelah lutut diatur (KNEES di scene.onBeforeRender), salin pose ke tulang GLB; LOD NPC tiap 15 frame */
{let f=0;const ob0=scene.onBeforeRender;scene.onBeforeRender=function(){if(ob0)ob0.apply(this,arguments);
  try{if(KG.tiapFrame||++f%15===0)kgLod();const P=KG.T.pemain.inst;if(P&&P.o&&P.o.parent&&P.o.visible)kgSinkron(P);for(const I of KG.aktif)if(I.o&&I.o.visible&&!I.lewat)kgSinkron(I)}catch(e){}}}
kgMuat('pemain');kgMuat('ibu');kgMuat('nelayan');

/* ---- jalan ke titik yang di-tap: dari posisi sekarang, lurus kalau tidak terhalang bangunan/air, berakhir tepat di titik tap ----
   Dulu: pemain langsung loncat ke tengah jalan terdekat, menyusuri jalan, lalu berhenti di jalan dekat tujuan.
   Sekarang: rute jalan tetap dipakai kalau terhalang, tapi awal & akhirnya dipotong lurus (string pulling) ke posisi pemain & titik tap. */
let _wfMe=0,_wfLat=null;
function pemainBebas(a,b){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<1e-3)return true;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
  const R=RECTS.filter(r=>Math.hypot(r.x-mx,r.z-mz)<l/2+Math.hypot(r.hw,r.hd)+.6),n=Math.ceil(l/.3);
  for(let i=1;i<n;i++){const t=i/n,x=a[0]+dx*t,z=a[1]+dz*t;if(inSea(x,z)||inRiv(x,z))return false;
    if(t*l<.5||(1-t)*l<.5)continue;/* dekat pintu/titik awal-akhir boleh mepet bangunan */
    for(const r of R)if(dRect(r,x,z)<.28)return false}return true}
function pemainRute(r0,x0,z0,x1,z1){const A=[x0,z0],Z=[x1,z1];
  if(RECTS.some(r=>dRect(r,x1,z1)<.02))return r0(x0,z0,x1,z1);/* titik di dalam bangunan: perilaku lama */
  if(pemainBebas(A,Z)){_wfLat=0;return[A,Z]}
  const mid=r0(x0,z0,x1,z1);if(mid.length<2)return mid;
  let i=mid.length-1;while(i>0&&!pemainBebas(A,mid[i]))i--;/* titik jalan terjauh yang bisa dicapai lurus dari pemain */
  let j=0;while(j<mid.length-1&&!pemainBebas(mid[j],Z))j++;/* titik jalan paling awal yang lurus ke tujuan */
  if(j<=i){const k=pemainBebas(mid[i],Z)?i:pemainBebas(A,mid[j])?j:-1;if(k>=0){_wfLat=0;return[A,mid[k],Z]}}
  if(j<i)j=i;
  return[A,...mid.slice(i,j+1),Z]}
{const r0=route;route=function(x0,z0,x1,z1){if(!_wfMe)return r0.apply(this,arguments);_wfMe=0;try{return pemainRute(r0,x0,z0,x1,z1)}catch(e){console.warn('rute pemain',e);return r0(x0,z0,x1,z1)}}}
{const mv0=mover;mover=function(o,pts,sp,lat,cb){if(o===(me&&me.o)&&_wfLat!==null){lat=_wfLat}_wfLat=null;return mv0.call(this,o,pts,sp,lat,cb)}}
{const wf0=walkFoot;walkFoot=function(){_wfMe=1;_wfLat=null;try{return wf0.apply(this,arguments)}finally{_wfMe=0}}}

/* ---- gaya jalan karakter GLB: ritme langkah mengikuti kecepatan nyata (kaki tidak "ngepot"), lutut & siku menekuk, badan condong ----
   pemain: lambat = jalan, ≥4 = lari (T.lari). NPC ibu hijab: selalu jalan biasa (langkah sedikit lebih pendek, T.amp).
   Karakter tanpa GLB (atau NPC jauh) tetap memakai walkAnim lama. */
function kgLangkah(I,o,ph,dt){const L=o.userData.limbs,R=I.run,T=I.T,p=o.position;
  if(R.px!==null&&dt>0){const v=Math.hypot(p.x-R.px,p.z-R.pz)/dt;R.v+=(Math.min(v,8)-R.v)*Math.min(1,dt*8)}R.px=p.x;R.pz=p.z;R.t=performance.now();
  const v=R.v,r=T.lari?Math.min(1,Math.max(0,(v-1)/3)):0,lp=(a,b)=>a+(b-a)*r,cyc=lp(1.35,2.7);/* panjang satu siklus (2 langkah) */
  const g=Math.min(1,v/.6),vv=T.lari?v:Math.min(v,1.8);/* NPC: ritme dibatasi supaya tetap jalan, bukan lari kecil */
  ph+=dt*vv/cyc*Math.PI*2;const e=Math.min(1,dt*14),amp=lp(.42,.58)*g*T.amp,off=lp(-.05,-.25)*g;
  const sw=x=>Math.pow(Math.max(0,Math.cos(x+.5)),1.5);
  const tL=off-amp*Math.sin(ph),tR=off-amp*Math.sin(ph+Math.PI);
  L.lL.rotation.x+=(tL-L.lL.rotation.x)*e;L.lR.rotation.x+=(tR-L.lR.rotation.x)*e;
  R.kL=lp(.08,.3)+lp(.65,1.25)*sw(ph)*T.amp;R.kR=lp(.08,.3)+lp(.65,1.25)*sw(ph+Math.PI)*T.amp;
  const aa=lp(.32,.62)*g*T.amp;
  L.aL.rotation.x+=(aa*Math.sin(ph)-L.aL.rotation.x)*e;
  if(!umbPose(o,L,dt)){L.aR.rotation.x+=(aa*Math.sin(ph+Math.PI)-L.aR.rotation.x)*e;L.aR.rotation.z+=(0-L.aR.rotation.z)*e}
  R.el=lp(.25,1.35);R.lean=lp(.04,.16);
  if(L.body){L.body.position.y=Math.abs(Math.cos(ph))*lp(.012,.035);L.body.rotation.z=Math.sin(ph)*.02;L.body.rotation.y=Math.sin(ph)*lp(.05,.1)}
  R.w+=(1-R.w)*Math.min(1,dt*10);return ph}
{const wa0=walkAnim;walkAnim=function(o,ph,sp,dt){const I=o&&o.userData.kg;if(I&&I.o===o&&I.root.parent){try{return kgLangkah(I,o,ph,dt)}catch(e){}}return wa0.apply(this,arguments)}}
