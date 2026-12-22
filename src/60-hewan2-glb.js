/* Mafia: Kota Kecil — ayam & bangau model GLB bertulang (pakai sistem HW dari 58-hewan-glb; sumber D:\MAFIA\Blender\ayam_rig.blend, bangau_rig.blend).
   Tekstur sudah dibuat cel di Blender (warna dikuantisasi, skrip cel_tex.py mode polos) + material toon & garis tinta seperti hewan lain.
   Ayam (kdChicken 27/30 ditandai userData.ayam, & ayam kandang 09 animal('ayam')):
     jalan: langkah bergantian, jari dilipat saat kaki diangkat, kepala "dikunci" lalu disentak maju tiap langkah (khas ayam);
     diam: mematuk tanah beruntun, menoleh patah-patah (kepala miring), mengais tanah dengan satu kaki lalu mematuk, sesekali mengibas sayap.
     Ayam tidak saling menimpa (didorong menjauh), ayam kandang tetap di dalam kandang.
   Bangau putih/stork (model prosedural bersih 1.400 segitiga, skrip D:\MAFIA\Blender\skrip\bangau_bangun.py, menggantikan model Meshy stork.glb;
   sayap = panel 3 ruas berbobot kaku, depan putih + bulu terbang hitam + jari bulu primer; burung di sawah, 30-tambahan, ditandai userData.bangau={W,hd,legs}):
     berdiri = aksi "berdiri"; terbang = aksi "terbang" (badan mendatar, leher lurus ke depan khas stork, kaki lurus ke belakang,
     sayap terbentang lebar); berdiri = sayap dilipat ke belakang rapat di sisi badan (ruas dipendekkan lewat skala tulang). Kepakan dihitung sendiri (downstroke lurus, upstroke ditekuk, gelombang bahu→ujung,
     badan terangkat tiap downstroke, selang-seling mengepak/melayang, meluncur saat mendarat). Dicampur halus berdiri↔terbang;
     menunduk mencari makan mengikuti hd.rotation.x lama. Bagian lama disembunyikan lewat layer 31 (sistem lama masih mengubah visible kakinya). */
Object.assign(HW.T,{ayam:{f:'model/ayam.glb',skala:.4,dy:0},bangau:{f:'model/bangau.glb',skala:.72,dy:0}});HW.ayam=[];HW.bangau=[];
function hwSembunyiLayer(o,I){for(const c of o.children)if(c!==I.root)c.traverse(x=>x.layers.set(31))}
function hwAyamPasang(o,pen){if(o.userData.hw||!HW.T.ayam.siap)return;const I=hwBuat('ayam');o.add(I.root);hwSembunyikanLama(o,I);o.userData.hw=I;
  I.s={gp:Math.random(),v:0,px:o.position.x,pz:o.position.z,mode:'diam',mt:Math.random()*2,ph:Math.random()*6,yaw:0,tyaw:0,tilt:0,a:{},pen:pen||null};HW.ayam.push(o)}
function hwBangauPasang(g){if(g.userData.hw||!HW.T.bangau.siap)return;const I=hwBuat('bangau');g.add(I.root);hwSembunyiLayer(g,I);g.userData.hw=I;
  const ambil=nm=>{const L=HW.T.bangau.pose[nm]||{},o={};for(const k in L)if(I.B[k]&&L[k].quaternion)o[k]={q:new THREE.Quaternion().fromArray(L[k].quaternion),s:L[k].scale?new THREE.Vector3().fromArray(L[k].scale):null};return o};
  I.berdiri=ambil('berdiri');I.terbang=ambil('terbang');
  I.s={b:g.userData.bangau.legs[0]&&g.userData.bangau.legs[0].visible?1:0,ph:Math.random()*6,fp:Math.random()*6,A:1,kp:1,kt:2+Math.random()*3};HW.bangau.push(g)}
{const pa0=hwPasangSemua;hwPasangSemua=function(key){
  if(key==='ayam'){for(const a of animals)if(a.pen&&a.pen.kind==='ayam')hwAyamPasang(a.o,a.pen);world.traverse(o=>{if(o.userData&&o.userData.ayam)hwAyamPasang(o)})}
  else if(key==='bangau')world.traverse(o=>{if(o.userData&&o.userData.bangau)hwBangauPasang(o)});
  else pa0.apply(this,arguments)}}
{if(typeof kdChicken==='function'){const k0=kdChicken;kdChicken=function(){const g=k0.apply(this,arguments);try{if(HW.T.ayam.siap)hwAyamPasang(g)}catch(e){}return g}}}

/* ---------------- ayam ---------------- */
function hwAyam(o,dt){const I=o.userData.hw,s=I.s,P=o.position;
  const vNow=Math.hypot(P.x-s.px,P.z-s.pz)/Math.max(dt,1e-3);s.px=P.x;s.pz=P.z;s.v+=(Math.min(vNow,1.2)-s.v)*Math.min(1,dt*8);
  const pk=o.userData.paksa,jalan=s.v>.04&&pk!=='terbang',gk=Math.min(1,s.v/.25);s.gp+=dt*s.v*5;s.ph+=dt;
  if(jalan){s.mode='jalan';s.mt=0}else if(s.mode==='jalan'||(s.mt-=dt)<=0){const r=Math.random();
    s.mode=r<.42?'patuk':r<.7?'lihat':r<.88?'garuk':r<.95?'diam':'kibas';s.mt=s.mode==='kibas'?1:s.mode==='garuk'?1.6:1+Math.random()*2.5;s.t0=0;s.kaki=Math.random()<.5?'l':'r'}
  /* paksa (75-ayam-atap): 'terbang' = sayap mengepak lebar + kaki dilipat, 'lari' = lari sambil mengepak setengah, 'lihat' = celingak-celinguk */
  if(pk==='terbang')s.mode='terbang';else if(pk==='lihat'&&!jalan){if(s.mode!=='lihat'){s.mode='lihat';s.t0=0}s.mt=1}
  s.t0=(s.t0||0)+dt;const A=s.a,to=(k,v,sp)=>A[k]=hwLerp(A[k]||0,v,Math.min(1,dt*(sp||8)));
  /* kaki */
  let gL=0,gR=0;if(s.mode==='garuk'){const t=s.t0;const sk=t<1.1?Math.max(0,Math.sin(t*Math.PI*2*1.8)):0;if(s.kaki==='l')gL=sk;else gR=sk}
  for(const[S,f,gg]of[['l',0,gL],['r',.5,gR]]){const u=(s.gp+f)%1,sw=-Math.cos(u*Math.PI*2),up=u<.5?Math.sin(u*Math.PI*2):0;
    if(pk==='terbang'){hwPutar(I,'paha'+S,[[HX,-.55]]);hwPutar(I,'kaki'+S,[[HX,1.1]]);hwPutar(I,'jari'+S,[[HX,1.1]]);continue}
    hwPutar(I,'paha'+S,[[HX,(-.45*sw-.3*up)*gk+gg*.7]]);hwPutar(I,'kaki'+S,[[HX,.7*up*gk+gg*.4]]);hwPutar(I,'jari'+S,[[HX,.9*up*gk+gg*.5]])}
  /* badan: menunduk saat mematuk/mengais, sedikit bergoyang saat jalan */
  to('bx',s.mode==='patuk'?.45:s.mode==='garuk'?.25:s.mode==='kibas'?-.25:s.mode==='terbang'?-.3:jalan?.08:0,6);hwPutar(I,'badan',[[HZ,jalan?Math.sin(s.gp*Math.PI*2)*.06:0],[HX,A.bx]]);
  /* kepala: saat jalan "dikunci" lalu disentak maju tiap langkah; mematuk = sentakan cepat ke tanah */
  const saw=(s.gp*2)%1,sentak=jalan?(saw<.8?-.18*(saw/.8):-.18+.18*((saw-.8)/.2))*gk:0;
  const patuk=s.mode==='patuk'||(s.mode==='garuk'&&s.t0>1.15)?Math.pow(Math.max(0,Math.sin(s.t0*13)),3)*.55:0;
  if(s.mode==='lihat'&&Math.random()<dt*2.2){s.tyaw=(Math.random()-.5)*1.6;s.ttilt=(Math.random()-.5)*.7}
  if(s.mode!=='lihat'){s.tyaw=0;s.ttilt=0}
  s.yaw=hwLerp(s.yaw,s.tyaw,Math.min(1,dt*18));s.tilt=hwLerp(s.tilt,s.ttilt||0,Math.min(1,dt*14));/* patah-patah: cepat ke target lalu diam */
  to('lx',s.mode==='patuk'?.55:s.mode==='garuk'?.3:s.mode==='lihat'?-.15:0,7);
  hwPutar(I,'leher',[[HY,s.yaw*.5],[HX,A.lx+patuk+sentak]]);hwPutar(I,'kepala',[[HY,s.yaw*.5],[HZ,s.tilt],[HX,patuk*.4-A.bx*.3]]);
  /* sayap: rapat; kibas = dibuka-tutup cepat */
  const kb=pk==='terbang'?.2+.95*Math.abs(Math.sin(s.ph*Math.PI*5.5)):pk==='lari'?.15+.45*Math.abs(Math.sin(s.ph*Math.PI*6.5)):s.mode==='kibas'?Math.abs(Math.sin(s.t0*Math.PI*6))*.9*Math.min(1,(1-s.t0)*4):0;
  hwPutar(I,'sayapl',[[HZ,kb]]);hwPutar(I,'sayapr',[[HZ,-kb]]);
  hwPutar(I,'ekor',[[HX,(jalan?Math.sin(s.gp*Math.PI*4)*.06:0)-kb*.3],[HY,Math.sin(s.ph*1.3)*.04]]);
  I.root.position.y=(jalan?Math.abs(Math.sin(s.gp*Math.PI*2))*.012*gk:0)+kb*.03}
function hwAyamJarak(){const L=HW.ayam,R0=.22;for(let i=0;i<L.length;i++){const A=L[i].position;
    for(let j=i+1;j<L.length;j++){const B=L[j].position,dx=B.x-A.x,dz=B.z-A.z;if(Math.abs(dx)>R0||Math.abs(dz)>R0)continue;const d=Math.hypot(dx,dz);
      if(d<R0&&d>1e-4){const k=(R0-d)/2,nx=dx/d,nz=dz/d;A.x-=nx*k;A.z-=nz*k;B.x+=nx*k;B.z+=nz*k}}
    const pn=L[i].userData.hw.s.pen;if(pn){const dx=A.x-pn.x,dz=A.z-pn.z,d=Math.hypot(dx,dz),r=Math.max(.3,pn.r);if(d>r){A.x=pn.x+dx/d*r;A.z=pn.z+dz/d*r}}}}

/* ---------------- bangau ---------------- */
/* pose dasar disimpan di kuaternion sendiri: hwPutar memakai _hq2 sebagai wadah sementara (dulu pose dasar sayap tertimpa → sayap tidak terbentang/terlipat) */
const _bgQ=new THREE.Quaternion();
function hwBangau(g,dt){const I=g.userData.hw,s=I.s,U=g.userData.bangau,T=HW.T.bangau;
  /* b: 0 = pose terbang, 1 = pose berdiri. Menjelang mendarat (rendah) kaki mulai turun & sayap mulai menutup; setelah mendarat sayap diturunkan pelan */
  const berdiri=U.legs&&U.legs[0]&&U.legs[0].visible,rendah=Math.max(0,Math.min(1,(1.4-g.position.y)/1.4));
  s.b=hwLerp(s.b,berdiri?1:rendah*.35,Math.min(1,dt*(berdiri?1.6:3)));s.ph+=dt;const b=s.b;
  /* kepakan sendiri (bukan kepakan lama): gaya stork = beberapa detik mengepak (±2,3 Hz) lalu melayang dengan sayap terbentang;
     menjelang mendarat (rendah) meluncur, baru lepas landas mengepak kuat. A = besar kepakan (dihaluskan) */
  if(!berdiri){s.kt-=dt;if(s.kt<=0){s.kp=s.kp?0:1;s.kt=s.kp?2.5+Math.random()*3:1.5+Math.random()*2.5}}
  const tA=berdiri?0:rendah>.55?.12:(s.b>.05?1:s.kp?1:.06);s.A=hwLerp(s.A,tA,Math.min(1,dt*2.5));const A=s.A;
  s.fp+=dt*(13.5+A*1.5);const sn=Math.sin(s.fp),cs=Math.cos(s.fp),naik=Math.max(0,cs)*A;/* naik = fase upstroke (sayap bergerak naik) */
  const dip=berdiri&&U.hd?U.hd.rotation.x:0;
  for(const nm in I.B){const t=I.B[nm],P=I.berdiri[nm],F=I.terbang[nm];_bgQ.copy(F?F.q:t.q0);if(P)_bgQ.slerp(P.q,b);
    let rot=null;
    /* sayap: ruas 1 naik-turun penuh (downstroke lurus), ruas 2 & 3 terlambat (gelombang bahu→ujung) dan ditekuk ke belakang saat upstroke;
       HZ: sd·x, x>0 = turun; HY: −sd·θ, θ>0 = menyapu ke belakang. Sedikit dihedral (ke atas) saat melayang */
    const k=1-b;
    if(nm==='sayap1l'||nm==='sayap1r'){const sd=nm==='sayap1l'?-1:1;rot=[[HZ,sd*(-.62*A*sn-.06*(1-A))*k],[HY,-sd*.12*naik*k]]}
    else if(nm==='sayap2l'||nm==='sayap2r'){const sd=nm==='sayap2l'?-1:1;rot=[[HZ,sd*(-.28*A*Math.sin(s.fp-.55))*k],[HY,-sd*.45*naik*k]]}
    else if(nm==='sayap3l'||nm==='sayap3r'){const sd=nm==='sayap3l'?-1:1;rot=[[HZ,sd*(-.3*A*Math.sin(s.fp-1.1)+.03)*k],[HY,-sd*.55*naik*k]]}
    else if(nm==='ekor'&&k>.5)rot=[[HX,.08*A*sn*k]];
    else if(nm==='leher1')rot=[[HX,dip*1.5+Math.sin(s.ph*.7)*.03*b]];else if(nm==='leher2')rot=[[HX,dip*.7]];else if(nm==='leher3')rot=[[HX,dip*.4]];else if(nm==='kepala')rot=[[HX,dip*.5]];
    if(rot)hwPutar(I,nm,rot,_bgQ);else t.b.quaternion.copy(_bgQ);
    const s0=F&&F.s?F.s:t.s0;if(P&&P.s)t.b.scale.set(hwLerp(s0.x,P.s.x,b),hwLerp(s0.y,P.s.y,b),hwLerp(s0.z,P.s.z,b))}
  /* berdiri: alas pose = 0 (kaki di tanah); terbang: badan (±0,38 satuan model) di titik ketinggian lama, naik-turun kecil tiap kepakan */
  /* berdiri: alas pose = 0; terbang: badan (±0,5 satuan model) di titik ketinggian lama, terangkat sedikit tiap downstroke */
  I.root.position.y=(1-b)*(-.5*T.skala-.025*A*cs*T.skala)}
{const sf0=stepFarm;stepFarm=function(dt){sf0.apply(this,arguments);
  try{for(let i=HW.ayam.length-1;i>=0;i--)if(!HW.ayam[i].parent)HW.ayam.splice(i,1);if(HW.ayam.length){hwAyamJarak();for(const o of HW.ayam)if(o.visible)hwAyam(o,dt)}}catch(e){console.warn('ayam glb',e);HW.ayam.length=0}
  try{for(const g of HW.bangau)if(g.visible&&g.parent)hwBangau(g,dt)}catch(e){console.warn('bangau glb',e);HW.bangau.length=0}}}
hwMuat('ayam');hwMuat('bangau');
