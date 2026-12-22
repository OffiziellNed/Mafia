/* Mafia: Kota Kecil — NPC GLB baru: Kurir, Tukang Parkir, Bu Ijah + Vespa warna-warni.
   Sumber model: Downloads\Kurir.glb, Tukang Parkir.glb, Bu Ijah.glb (±1 juta segitiga) → Blender (D:\MAFIA\_kerja-rig\baru):
   prep.py (decimate 9 rb) → fit.py (kerangka PlayerRig 19 tulang, titik.json) → bind (bobot otomatis, maks 4) → jadi.py (kepala kaku,
   tas kurir ikut pinggul, kain/selendang Bu Ijah, lengan diturunkan 20°) → export.py. Rig: D:\MAFIA\Blender\{kurir,parkir,buijah}_rig.blend.
     kurir   pengendara motor ber-pekerjaan "Kurir" — Vespa ORANYE (box paket), pose "vespa" disalin dari gojek_rig.blend
     parkir  warga ber-pekerjaan "Tukang parkir" (rompi hijau stabilo, peluit)
     buijah  petani di Sawah Bu Ijah (caping, sarung kotak di pinggang, sepatu bot)
   Vespa: semua skuter warga lama (jalan & parkir, ditandai userData.skuter di 04b scooter()) diganti Vespa GLB yang sama dengan
   Gojek; cat hijau di tekstur diganti warna lain (bergantian dari palet skuter lama). Warga biasa: Vespa tanpa box makanan;
   pengendaranya model pengangguran dengan pose "vespa" (dipinjam dari kurir.glb). Material per warna di-cache → draw call tetap. */
Object.assign(KG.T,{
  kurir:{f:'model/kurir.glb',tinggi:1.05,lenganTurun:.3,lari:0,amp:1},
  parkir:{f:'model/parkir.glb',tinggi:1.02,lenganTurun:.3,lari:0,amp:1},
  buijah:{f:'model/buijah.glb',tinggi:.96,lenganTurun:.3,lari:0,amp:.9}
});
KGJOB['Tukang parkir']='parkir';
/* Tukang parkir yang sudah ada sebelum file ini dimuat */
if(typeof agents!=='undefined')for(const a of agents)if(a&&a.kind==='p'&&a.id&&a.id.job==='Tukang parkir')try{kgDariJob(a.o,a.id.job)}catch(e){}

/* ---- Bu Ijah: petani di Sawah Bu Ijah ---- */
function buIjahPasang(){if(typeof farmers==='undefined')return;
  const kelola=typeof S!=='undefined'&&S.sawahKelola&&S.sawahKelola['Sawah Bu Ijah'];
  for(const f of farmers)if(f&&f.b&&f.b.name==='Sawah Bu Ijah'&&f.o&&f.o.userData.limbs){f.o.userData.buIjah=1;kgNpcGanti(f.o,kelola?'petani':'buijah')}}
try{buIjahPasang()}catch(e){console.warn('bu ijah',e)}

/* ---- Vespa berwarna ---- */
const VSPW=['#c2412f','#3f7fb5','#e9e4d8','#e3b23c','#7b5ea7','#2b2420','#e88aa0'],VSP_KURIR='#e8692c';
VSP.var={};VSP.antre=[];VSP.iW=0;
function vspHsl(r,g,b){const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let h=0,s=0;
  if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60}return[h,s,l]}
function vspRgb(h,s,l){const f=n=>{const k=(n+h/30)%12,a=s*Math.min(l,1-l);return l-a*Math.max(-1,Math.min(k-3,9-k,1))};return[f(0),f(8),f(4)]}
/* tekstur cel Vespa: piksel cat hijau → warna baru, terang-gelap (nada cel) dipertahankan */
function vspTekstur(map,warna){const im=map.image,w=im.width,h=im.height,cv=document.createElement('canvas');cv.width=w;cv.height=h;
  const cx=cv.getContext('2d');cx.drawImage(im,0,0);const D=cx.getImageData(0,0,w,h),d=D.data,c=new THREE.Color(warna),[th,ts,tl]=vspHsl(c.r,c.g,c.b),LR=.4;
  for(let i=0;i<d.length;i+=4){const[hh,ss,ll]=vspHsl(d[i]/255,d[i+1]/255,d[i+2]/255);
    if(hh<95||hh>175||ss<.22||ll<.06)continue;const L=Math.min(.97,ll*tl/LR),[r,g,b]=vspRgb(th,Math.min(1,ts*Math.min(1.2,ss/.5)),L);
    d[i]=r*255;d[i+1]=g*255;d[i+2]=b*255}
  cx.putImageData(D,0,0);const t=map.clone();t.image=cv;t.needsUpdate=true;return t}
/* templat per warna (dan dengan/tanpa box), dibuat sekali lalu di-clone per kendaraan */
function vspVarian(warna,box){const k=warna+(box?'b':'');if(VSP.var[k])return VSP.var[k];
  const sc=VSP.tpl.clone();let base=null;sc.traverse(o=>{if(o.isMesh&&o.material!==INK&&!o.userData.lampu&&!base)base=o.material});
  const mat=new THREE.MeshToonMaterial({color:'#ffffff',map:base&&base.map?vspTekstur(base.map,warna):null,gradientMap:gm,side:THREE.DoubleSide});mat.defines={CEL_RIM:'.5'};
  sc.traverse(o=>{if(o.isMesh&&o.material!==INK&&!o.userData.lampu)o.material=mat});
  if(!box){/* buang box makanan + rak samping (segitiga di atas jok belakang: y>.66, z<-.66, |x|<.27) dari bodi & garis tintanya */
    let bodi=null;sc.traverse(o=>{if(o.isMesh&&o.material!==INK&&!o.userData.lampu&&!/^roda/.test(o.name)&&!bodi)bodi=o});
    if(bodi&&bodi.geometry.index){const g=bodi.geometry,p=g.attributes.position.array,ix=g.index.array,keep=[];
      const di=i=>p[i*3+1]>.66&&p[i*3+2]<-.66&&Math.abs(p[i*3])<.27;
      for(let t=0;t<ix.length;t+=3)if(!(di(ix[t])&&di(ix[t+1])&&di(ix[t+2])))keep.push(ix[t],ix[t+1],ix[t+2]);
      const I=new THREE.BufferAttribute(new Uint32Array(keep),1);
      sc.traverse(o=>{if(o.isMesh&&o.geometry.attributes.position===g.attributes.position){o.geometry=o.geometry.clone();o.geometry.setIndex(I)}})}}
  return VSP.var[k]=sc}
/* Vespa parkir berwarna (tanpa pengendara) */
function vespaParkirW(g,warna){if(g.userData.vespa)return;if(!VSP.siap){VSP.antre.push(['p',g,warna]);return}
  for(const c of g.children.slice())g.remove(c);const m=vspVarian(warna,false).clone();m.scale.setScalar(VSP.sk);m.userData.keepTree=1;g.add(m);
  g.userData.wheels=[];g.userData.len=1.94*VSP.sk;g.userData.hw=.26;g.userData.vespa=1}
/* Vespa warga di jalan: kurir = oranye + box + model kurir; lainnya = warna bergantian tanpa box + model pengangguran */
function vespaWarga(g){if(g.userData.vespa)return;if(!VSP.siap){VSP.antre.push(['w',g]);return}
  const kur=!!g.userData.kurir,warna=kur?VSP_KURIR:(g.userData.vspW||VSPW[VSP.iW++%VSPW.length]);g.userData.vspW=warna;
  const R0=g.userData.kgRider;if(R0&&R0.I&&typeof kgTurunMotor==='function')kgTurunMotor(g);
  for(const c of g.children.slice())if(!(c.userData&&c.userData.limbs))g.remove(c);
  const m=vspVarian(warna,kur).clone();m.scale.setScalar(VSP.sk);m.userData.keepTree=1;g.add(m);const W=[];
  m.traverse(o=>{if(/^roda\d/.test(o.name))W.push(o)});W.sort((a,b)=>a.name<b.name?-1:1);
  g.userData.wheels=W;g.userData.len=1.94*VSP.sk;g.userData.hw=.26;g.userData.vespa=1;
  riderPisah(g,kur?'kurir':'pengangguran',kur?{jk:'#1d2b4a',hm:'#1d2b4a',sy:.51,sz:-.12,hy:.66,hz:.2}:{jk:rp(['#8b8f94','#2b2420','#c2412f','#3f7fb5','#3f8a5e','#e9e4d8']),hm:rp(['#2b2420','#c2412f','#e9e4d8','#3f7fb5']),sy:.51,sz:-.12,hy:.66,hz:.2,short:R()<.5});
  g.userData.kgRider.pose='vespa'}
function vspProses(){for(const[t,g,w]of VSP.antre.splice(0))try{t==='p'?vespaParkirW(g,w):vespaWarga(g)}catch(e){console.warn('vespa warna',e)}}
/* motor warga baru: skuter lama → Vespa; 40% jadi kurir */
{const m0=motor;motor=function(){const g=m0.apply(this,arguments);try{const U=g.userData;if(!U.ojol&&!U.preman&&U.skuter){U.wargaVsp=1;U.kurir=R()<.4;vespaWarga(g)}}catch(e){console.warn('vespa warga',e)}return g};if(typeof KINDS!=='undefined')KINDS.m[0]=motor}
/* pekerjaan pengendara mengikuti motornya: Vespa oranye = Kurir, warna lain bukan Kurir */
{const id0=identity;identity=function(kind,o){const id=id0.apply(this,arguments);try{if(kind==='m'&&o&&o.userData.wargaVsp&&id){
  if(o.userData.kurir)id.job='Kurir';else if(id.job==='Kurir')id.job=rp(['Pedagang keliling','Pengangguran'])}}catch(e){}return id}}
/* motor parkir: skuter warga berwarna → Vespa berwarna */
{const pm0=parkedMotor;parkedMotor=function(){const g=pm0.apply(this,arguments);try{const c=g.userData.skuter;if(c&&c!=='#2f9e5b'&&!g.userData.vespa)vespaParkirW(g,VSPW[VSP.iW++%VSPW.length])}catch(e){console.warn('vespa parkir',e)}return g}}
/* yang sudah ada sebelum file ini: motor warga di jalan (pakai pekerjaan yang sudah ada) & skuter parkir */
{const jalan=new Set();if(typeof agents!=='undefined')for(const a of agents){const g=a&&a.o,U=g&&g.userData;if(!U||!U.skuter||U.ojol||U.preman||U.vespa)continue;
  jalan.add(g);U.wargaVsp=1;U.kurir=!!(a.id&&a.id.job==='Kurir');try{vespaWarga(g)}catch(e){console.warn('vespa warga',e)}}
  const L=[];world.traverse(o=>{const U=o.userData;if(U&&U.skuter&&U.skuter!=='#2f9e5b'&&!U.vespa&&!U.ojolP&&!jalan.has(o))L.push(o)});
  for(const g of L)try{vespaParkirW(g,VSPW[VSP.iW++%VSPW.length])}catch(e){console.warn('vespa parkir',e)}}
/* GLB Vespa termuat belakangan → proses antrean; pose "vespa" kurir dipinjamkan ke pengangguran */
{const s0=vspSiap;vspSiap=function(){const r=s0.apply(this,arguments);try{vspProses()}catch(e){console.warn('vespa warna',e)}return r}}
if(VSP.siap)vspProses();
{const ks0=kgSiap;kgSiap=function(key){const r=ks0.apply(this,arguments);try{const K=KG.T.kurir,P=KG.T.pengangguran;
  if(K&&K.pose&&K.pose.vespa&&P&&P.siap){P.pose=P.pose||{};if(!P.pose.vespa)P.pose.vespa=K.pose.vespa}}catch(e){}return r}}
for(const k of['kurir','parkir','buijah'])kgMuat(k);
