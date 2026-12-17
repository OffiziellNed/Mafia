/* Mafia: Kota Kecil — NPC model GLB tambahan (kerangka PlayerRig sama dengan pemain; sumber .blend di D:\MAFIA\Blender\<nama>_rig.blend).
   Memakai sistem 55-pemain-glb (KG): dekat fokus kamera tubuh lama disembunyikan (layer 31) & model GLB menyalin pose tulang lama,
   jauh tetap model lama. Gaya jalan sama dengan ibu hijab (kgLangkah, tanpa lari).
     pengangguran  warga pekerjaan "Pengangguran" (pria)             — hoodie & topi warna beda tiap orang
     preman        "Preman kampung" (pria) + pengendara motor preman  — kemeja & jeans warna beda; di motor duduk & pegang stang
     gojek         pengendara motor ojol                              — pose naik dari Blender (pinggul di jok, tangan di stang)
     polisi        polisi()/aparat (seragam #7a6a45), "Polisi lepas dinas", "Satpam"
     mafia         goon() Keluarga Wiranata (#151515), "Anak buah Wiranata" — jas+celana warna beda tiap orang
     petani        petani di sawah/ladang (caping lama disembunyikan; caping ada di model)
     pns           "PNS Pemkot" (pria)
     anak          anak-anak berenang di kali (18-sungai) — celana renang warna acak, gaya renang di renangAnak()
     wartawan/wartawati  "Wartawan Kabar Tanjung" pria/wanita
     penjualkue    "Penjual kue"
     kuli          "Kuli pelabuhan" (pria) — ikat kepala, handuk di bahu, sarung di pinggang
   Pose naik motor = aksi "naik" di GLB (T.pose.naik), dipasang sekali pada salinan khusus pengendara (tidak dipakai jalan kaki). */
Object.assign(KG.T,{
  pengangguran:{f:'model/pengangguran.glb',mask:'model/pengangguran-mask.png',tinggi:1.02,lenganTurun:.4,lari:0,amp:.95,beda:1,
    palet:{hijab:['#1d2b4a','#2b2420','#c2412f','#e9e4d8','#3f6e75','#6b5a3a','#4a4f57'],baju:['#8b8f94','#2b2420','#c2412f','#3f7fb5','#3f8a5e','#e3b23c','#7b5ea7','#e9e4d8','#8a6a44','#2f4f6e','#b84a5c','#5a6b3a']}},
  preman:{f:'model/preman.glb',mask:'model/preman-mask.png',tinggi:1.0,lenganTurun:.32,lari:0,amp:1,beda:1,
    palet:{baju:['#6e2a3a','#2b2420','#c2412f','#3f6e75','#5a6b3a','#e3b23c','#7b5ea7','#8a6a44','#e9e4d8','#2f4f6e'],rok:['#34548a','#2b2420','#4a4f57','#2f3a4a','#5a6b7a','#3d4a3a']}},
  gojek:{f:'model/gojek.glb',tinggi:1.05,lenganTurun:.32,lari:0,amp:1},
  polisi:{f:'model/polisi.glb',tinggi:1.04,lenganTurun:.04,lari:0,amp:1},
  mafia:{f:'model/mafia.glb',mask:'model/mafia-mask.png',tinggi:1.0,lenganTurun:.35,lari:0,amp:.95,beda:1,
    palet:{baju:['#1d1b1a','#2f4f6e','#6e2a3a','#4a4f57','#e9e4d8','#3d4a3a','#5a3a2a','#2b2b3a','#8a8f94','#7a1f1f']}},
  petani:{f:'model/petani.glb',tinggi:1.07,lenganTurun:.06,lari:0,amp:.9},
  pns:{f:'model/pns.glb',tinggi:1.0,lenganTurun:.03,lari:0,amp:.95},
  anak:{f:'model/anak.glb',mask:'model/anak-mask.png',tinggi:.97,lenganTurun:-.03,lari:0,amp:1,beda:1,
    palet:{baju:['#3f7fb5','#c2412f','#2b2420','#e3b23c','#3f8a5e','#e8456b','#7b5ea7','#2b9fa3','#e8692c']}},
  wartawan:{f:'model/wartawan.glb',tinggi:1.0,lenganTurun:.24,lari:0,amp:1},
  wartawati:{f:'model/wartawati.glb',tinggi:.95,lenganTurun:.05,lari:0,amp:.9},
  penjualkue:{f:'model/penjualkue.glb',tinggi:1.02,lenganTurun:.33,lari:0,amp:.9},
  kuli:{f:'model/kuli.glb',tinggi:1.02,lenganTurun:.33,lari:0,amp:1}
});
KG.maksMotor=12;
/* ganti/daftarkan jenis model NPC; kalau sedang memakai model lain, lepas dulu */
function kgNpcGanti(o,key){if(!o||!o.userData||!o.userData.limbs||!KG.T[key])return;const U=o.userData;if(U.kgNpc===key)return;
  const I=U.kg;if(I){kgLepas(I);kgTubuh(o,0);I.T.pool=I.T.pool||[];I.T.pool.push(I);const j=KG.aktif.indexOf(I);if(j>=0)KG.aktif.splice(j,1)}
  delete U.kgW;const baru=!U.kgNpc;U.kgNpc=key;if(baru||KG.npc.indexOf(o)<0)KG.npc.push(o)}
/* pekerjaan warga (07-warga identity) → model */
const KGJOB={'Pengangguran':'pengangguran','Preman kampung':'preman','PNS Pemkot':'pns','Polisi lepas dinas':'polisi','Satpam':'polisi','Anak buah Wiranata':'mafia','Nelayan':'nelayan','Penjual kue':'penjualkue','Kuli pelabuhan':'kuli'};
const KGPRIA=/^(pengangguran|preman|pns|polisi|mafia|nelayan|kuli)$/;
function kgDariJob(o,job){if(!o||!o.userData||!o.userData.limbs||!job)return;let k=KGJOB[job];if(job==='Wartawan Kabar Tanjung')k=o.userData.female?'wartawati':'wartawan';
  if(!k||(o.userData.female&&KGPRIA.test(k)))return;kgNpcGanti(o,k)}
{const id0=identity;identity=function(kind,o){const id=id0.apply(this,arguments);try{if(kind==='p')kgDariJob(o,id&&id.job)}catch(e){}return id}}
/* polisi & anak buah mafia dikenali dari warna seragam person() */
{const p0=person;person=function(spec){const g=p0.apply(this,arguments);try{const s=spec||{};
  if(s.shirt==='#7a6a45'&&s.pants==='#2f2a26')kgNpcGanti(g,'polisi');else if(s.shirt==='#151515'&&s.pants==='#151515')kgNpcGanti(g,'mafia')}catch(e){}return g}}
/* topi hitam goon (10-kriminal) disembunyikan saat model GLB dipakai */
if(typeof hatBlack==='function'){const h0=hatBlack;hatBlack=function(p){const L=p&&p.userData.limbs,n0=L?L.body.children.length:0,r=h0.apply(this,arguments);
  try{if(L){const nw=L.body.children.slice(n0).filter(m=>m.isMesh);p.userData.kgSembunyi=(p.userData.kgSembunyi||[]).concat(nw);if(p.userData.kg)nw.forEach(m=>m.traverse(x=>x.layers.set(31)))}}catch(e){}return r}}
/* yang sudah ada sebelum file ini dimuat */
world.traverse(o=>{const U=o.userData;if(!U||!U.limbs)return;if(U.petani)kgNpcGanti(o,'petani');else if(U.anak)kgNpcGanti(o,'anak')});
if(typeof agents!=='undefined')for(const a of agents)if(a&&a.kind==='p'&&a.id)try{kgDariJob(a.o,a.id.job)}catch(e){}

/* ---- pengendara motor (ojol / preman): salinan GLB berpose "naik" menggantikan pengendara lama (04b riderPisah) dekat kamera ---- */
function kgInstansNaik(key,pose){pose=pose||'naik';const T=KG.T[key],pk='poolN_'+pose;T[pk]=T[pk]||[];let I=T[pk].pop();if(I)return I;
  I=kgBuat(key,kgKlon(T.root));I.poseNm=pose;const P=T.pose&&T.pose[pose];
  if(P)I.root.traverse(b=>{if(!b.isBone)return;const v=P[b.name.replace(/[^a-z]/gi,'').toLowerCase()];if(!v)return;if(v.quaternion)b.quaternion.fromArray(v.quaternion);if(v.position)b.position.fromArray(v.position)});
  I.root.updateMatrixWorld(true);return I}
function kgLodMotor(cp,rad){if(typeof agents==='undefined')return;const cand=[],L=[];
  for(const a of agents){const g=a&&a.o,R=g&&g.userData.kgRider;if(!R)continue;L.push(g);
    let up=g,vis=true;while(up){if(!up.visible)vis=false;if(up===scene)break;up=up.parent}
    if(!up){if(R.I)kgTurunMotor(g);continue}
    if(!KG.T[R.key].siap||!KG.T[R.key].pose||!KG.T[R.key].pose[R.pose||'naik'])continue;g.getWorldPosition(_kv);const dd=(_kv.x-cp.x)**2+(_kv.z-cp.z)**2;if(vis&&dd<rad*rad)cand.push([dd,g])}
  cand.sort((a,b)=>a[0]-b[0]);const ok=new Set(cand.slice(0,KG.maksMotor).map(c=>c[1]));
  for(const g of L){const R=g.userData.kgRider;
    if(R.I&&!ok.has(g))kgTurunMotor(g);
    else if(!R.I&&ok.has(g)){const I=kgInstansNaik(R.key,R.pose);kgWarnaO(I,g);g.add(I.root);I.root.visible=true;R.r.visible=false;R.I=I}}}
function kgTurunMotor(g){const R=g.userData.kgRider;if(!R||!R.I)return;if(R.I.root.parent)R.I.root.parent.remove(R.I.root);R.I.T['poolN_'+(R.I.poseNm||'naik')].push(R.I);R.I=null;R.r.visible=true}
{const lod0=kgLod;kgLod=function(paksa){lod0.apply(this,arguments);try{const cp=(typeof cam!=='undefined'&&cam.t)||camera.position,rad=KG.jarak+KG.jarakZoom*((typeof cam!=='undefined'&&cam.dist)||60);kgLodMotor(cp,rad)}catch(e){console.warn('glb motor',e)}}}
for(const k of['pengangguran','preman','gojek','polisi','mafia','petani','pns','anak','wartawan','wartawati','penjualkue','kuli'])kgMuat(k);
