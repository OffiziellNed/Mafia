/* Mafia: Kota Kecil — hewan model GLB bertulang (sumber: D:\MAFIA\Blender\domba_rig.blend, angsa_rig.blend).
   Domba (kandang, 09-kota-hidup animal('domba') + stepFarm):
     jalan 4 kaki urutan lateral (belakang kiri → depan kiri → belakang kanan → depan kanan), lutut menekuk saat kaki diayun,
     badan & kepala naik-turun kecil, ekor bergoyang; saat berhenti: merumput (leher turun, mulut mengunyah, sesekali mengangkat kepala)
     atau berdiri menoleh. Domba satu kandang tidak saling menimpa: didorong menjauh & tujuan jalan dipilih yang kosong.
   Angsa (30-tambahan goose(), ditandai userData.angsa):
     jalan megal-megol (badan bergoyang kiri-kanan tiap langkah, leher maju-mundur), sayap terlipat di punggung (aksi "lipat");
     saat berhenti: diam memandang, merapikan bulu (leher melengkung ke sisi punggung), atau membentangkan & mengepakkan sayap.
   Rotasi tulang dalam ruang model (sumbu dunia Blender = three: X samping, Y atas, Z depan) memakai rumus q = A⁻¹·Δ·A·q0. */
const HW={T:{domba:{f:'model/domba.glb',skala:.75,dy:-.05},angsa:{f:'model/angsa.glb',skala:.65,dy:0}},domba:[],angsa:[]};
const _hq=new THREE.Quaternion(),_hq2=new THREE.Quaternion(),_hv=new THREE.Vector3(),HX=new THREE.Vector3(1,0,0),HY=new THREE.Vector3(0,1,0),HZ=new THREE.Vector3(0,0,1);
function hwMuat(key){const T=HW.T[key],x=new XMLHttpRequest();x.open('GET',T.f);x.responseType='arraybuffer';
  x.onload=()=>{if(!x.response||!x.response.byteLength||(x.status&&x.status!==200)){console.warn('glb hewan tidak terbaca',T.f);return}
    try{new THREE.GLTFLoader().parse(x.response,'',gl=>{try{hwSiap(key,gl.scene||gl.scenes[0],gl.animations)}catch(e){console.warn('glb hewan',T.f,e)}},e=>console.warn('glb hewan',T.f,e))}catch(e){console.warn('glb hewan',T.f,e)}};
  x.onerror=()=>console.warn('glb hewan tidak terbaca',T.f);x.send()}
const hwNama=n=>n.replace(/[^a-z0-9]/gi,'').toLowerCase();
function hwSiap(key,sc,anims){const T=HW.T[key];const root=new THREE.Group();root.add(sc);sc.scale.setScalar(T.skala);sc.position.y=T.dy;root.userData.keep=1;let skin=null;
  sc.traverse(o=>{if(!o.isMesh)return;o.userData.keep=1;o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true;o.raycast=()=>{};
    const map=o.material&&o.material.map;if(map)map.encoding=THREE.LinearEncoding;const m=new THREE.MeshToonMaterial({color:'#ffffff',map:map||null,gradientMap:gm,skinning:!!o.isSkinnedMesh});m.defines={CEL_RIM:'.5'};o.material=m;if(o.isSkinnedMesh)skin=o});
  if(!skin){console.warn('glb hewan tanpa tulang',T.f);return}
  if(typeof INKON==='undefined'||INKON){const g=skin.geometry,pa=g.attributes.position.array,na=g.attributes.normal.array,n=pa.length/3,mp=new Map(),idx=new Int32Array(n);
    for(let i=0;i<n;i++){const k=Math.round(pa[i*3]*400)+','+Math.round(pa[i*3+1]*400)+','+Math.round(pa[i*3+2]*400);let j=mp.get(k);if(j===undefined){j=mp.size;mp.set(k,j)}idx[i]=j}
    const A=new Float32Array(mp.size*3),O=new Float32Array(n*3);for(let i=0;i<n;i++){const j=idx[i]*3;A[j]+=na[i*3];A[j+1]+=na[i*3+1];A[j+2]+=na[i*3+2]}
    for(let i=0;i<n;i++){const j=idx[i]*3,l=Math.hypot(A[j],A[j+1],A[j+2])||1;O[i*3]=A[j]/l;O[i*3+1]=A[j+1]/l;O[i*3+2]=A[j+2]/l}
    const ig=new THREE.BufferGeometry();ig.setAttribute('position',g.attributes.position);ig.setAttribute('onorm',new THREE.BufferAttribute(O,3));ig.setAttribute('skinIndex',g.attributes.skinIndex);ig.setAttribute('skinWeight',g.attributes.skinWeight);ig.setIndex(g.index);
    const ink=new THREE.SkinnedMesh(ig,INKS);ink.frustumCulled=false;ink.castShadow=ink.receiveShadow=false;ink.raycast=()=>{};ink.userData.keep=1;skin.parent.add(ink);ink.position.copy(skin.position);ink.quaternion.copy(skin.quaternion);ink.scale.copy(skin.scale);ink.bind(skin.skeleton,skin.bindMatrix)}
  /* pose tambahan (mis. angsa "lipat"): frame pertama tiap track */
  T.pose={};for(const c of anims||[]){const P={};for(const tr of c.tracks){const i=tr.name.lastIndexOf('.'),nm=hwNama(tr.name.slice(0,i)),pr=tr.name.slice(i+1),k=pr==='quaternion'?4:3;(P[nm]=P[nm]||{})[pr]=Array.from(tr.values.slice(0,k))}T.pose[c.name]=P}
  T.root=root;T.siap=1;hwPasangSemua(key)}
/* salinan + data tulang: A (orientasi induk saat rest, relatif akar model), q0 rest */
function hwBuat(key){const T=HW.T[key],root=kgKlon(T.root);root.updateMatrixWorld(true);const qr=new THREE.Quaternion();root.getWorldQuaternion(qr).invert();const B={};
  root.traverse(b=>{if(!b.isBone)return;const A=b.parent.getWorldQuaternion(new THREE.Quaternion()).premultiply(qr);B[hwNama(b.name)]={b,A,Ai:A.clone().invert(),q0:b.quaternion.clone(),s0:b.scale.clone(),p0:b.position.clone()}});
  return{key,root,B}}
/* putar tulang: Δ dari daftar [sumbu,sudut] dalam ruang model, di atas pose dasar q (default rest) */
function hwPutar(I,nm,rot,qDasar){const t=I.B[nm];if(!t)return;_hq.identity();for(const[ax,a]of rot)if(a)_hq.multiply(_hq2.setFromAxisAngle(ax,a));
  t.b.quaternion.copy(t.Ai).multiply(_hq).multiply(t.A).multiply(qDasar||t.q0)}
const hwLerp=(a,b,k)=>a+(b-a)*k;
function hwSembunyikanLama(o,I){for(const c of o.children)if(c!==I.root)c.visible=false}
function hwPasangSemua(key){if(key==='domba'){for(const a of animals)if(a.pen&&a.pen.kind==='domba'&&!a.o.userData.hw){const I=hwBuat('domba');a.o.add(I.root);hwSembunyikanLama(a.o,I);a.o.userData.hw=I;
    I.s={gp:Math.random(),leher:0,kep:0,yaw:0,ekor:0,mode:'makan',mt:0,px:a.o.position.x,pz:a.o.position.z,v:0,kunyah:Math.random()*6};HW.domba.push(a)}}
  else world.traverse(g=>{if(g.userData&&g.userData.angsa&&!g.userData.hw)hwAngsaPasang(g)})}
function hwAngsaPasang(g){if(!HW.T.angsa.siap){return}const I=hwBuat('angsa');g.add(I.root);hwSembunyikanLama(g,I);g.userData.hw=I;
  const L=HW.T.angsa.pose.lipat||{};I.lipat={};for(const nm in L)if(I.B[nm]&&L[nm].quaternion)I.lipat[nm]={q:new THREE.Quaternion().fromArray(L[nm].quaternion),s:L[nm].scale?new THREE.Vector3().fromArray(L[nm].scale):new THREE.Vector3(1,1,1)};
  I.s={gp:Math.random(),lip:1,kepak:0,mode:'diam',mt:1+Math.random()*2,px:g.position.x,pz:g.position.z,v:0,ph:Math.random()*6,jeda:4+Math.random()*6,a:{}};HW.angsa.push(g)}

/* ---------------- domba ---------------- */
const SPD={RH:0,RF:.25,LH:.5,LF:.75};/* urutan lateral (jalan) */
function hwDomba(a,dt){const I=a.o.userData.hw,s=I.s,o=a.o,P=o.position;
  const vNow=Math.hypot(P.x-s.px,P.z-s.pz)/Math.max(dt,1e-3);s.px=P.x;s.pz=P.z;s.v+=(Math.min(vNow,1.2)-s.v)*Math.min(1,dt*6);
  const jalan=s.v>.06,g=Math.min(1,s.v/.35),e=Math.min(1,dt*5);s.gp+=dt*s.v*1.9;/* satu siklus ±0.53 m */
  const kaki=(nmA,nmB,nmC,fase,dpn)=>{const u=(s.gp+fase)%1,ang=-Math.cos(u*Math.PI*2),swing=u<.5?Math.sin(u*2*Math.PI):0;/* u 0→.5 kaki diayun dari belakang ke depan (terangkat), .5→1 menapak & terdorong ke belakang */
    const A=(dpn?.32:.3)*g;hwPutar(I,nmA,[[HX,-A*ang]]);hwPutar(I,nmB,[[HX,(dpn?.55:-.5)*swing*g]]);hwPutar(I,nmC,[[HX,(dpn?-.35:.3)*swing*g]])};
  kaki('bahul','lenganl','kukudl',SPD.LF,1);kaki('bahur','lenganr','kukudr',SPD.RF,1);kaki('pahal','betisl','kukubl',SPD.LH,0);kaki('pahar','betisr','kukubr',SPD.RH,0);
  if(!jalan){s.mt-=dt;if(s.mt<=0){s.mode=Math.random()<.72?'makan':'lihat';s.mt=2+Math.random()*4;s.tyaw=(Math.random()-.5)*1.3}}else{s.mode='jalan';s.mt=0}
  const tl=s.mode==='makan'?1.3:s.mode==='lihat'?-.12:.05+Math.sin(s.gp*Math.PI*4)*.04*g,tk=s.mode==='makan'?.45:0,ty=s.mode==='lihat'?s.tyaw:0;
  s.leher=hwLerp(s.leher,tl,Math.min(1,dt*2.2));s.kep=hwLerp(s.kep,tk,e);s.yaw=hwLerp(s.yaw,ty,Math.min(1,dt*2));
  s.kunyah+=dt*(s.mode==='makan'?7:2);const ky=s.mode==='makan'?Math.sin(s.kunyah)*.06:0;
  hwPutar(I,'leher',[[HY,s.yaw*.6],[HX,s.leher*.8]]);hwPutar(I,'kepala',[[HY,s.yaw*.4],[HX,s.leher*.25+s.kep+ky]]);
  hwPutar(I,'dada',[[HX,Math.sin(s.gp*Math.PI*4)*.025*g]]);
  s.ekor+=dt*(jalan?6:Math.random()<.01?40:1.5);hwPutar(I,'ekor',[[HY,Math.sin(s.ekor)*(jalan?.25:.12)]]);
  I.root.position.y=Math.abs(Math.sin(s.gp*Math.PI*4))*.012*g}
/* domba tidak saling menimpa: tolak menjauh (lingkaran ±0.36) & tujuan baru dicari di tempat kosong */
function hwDombaJarak(){const R0=.8;for(let i=0;i<HW.domba.length;i++){const a=HW.domba[i],A=a.o.position;
    for(let j=i+1;j<HW.domba.length;j++){const b=HW.domba[j];if(b.pen!==a.pen)continue;const Bp=b.o.position,dx=Bp.x-A.x,dz=Bp.z-A.z,d=Math.hypot(dx,dz);
      if(d<R0&&d>1e-4){const k=(R0-d)/2,nx=dx/d,nz=dz/d;A.x-=nx*k;A.z-=nz*k;Bp.x+=nx*k;Bp.z+=nz*k}}
    const pn=a.pen,ddx=A.x-pn.x,ddz=A.z-pn.z,dd=Math.hypot(ddx,ddz),rr=Math.max(.3,pn.r);if(dd>rr){A.x=pn.x+ddx/dd*rr;A.z=pn.z+ddz/dd*rr}
    if(a.wait<=0&&a.tx!==undefined){const bentrok=(x,z)=>HW.domba.some(b=>b!==a&&b.pen===a.pen&&(Math.hypot(b.o.position.x-x,b.o.position.z-z)<.95||(b.wait<=0&&Math.hypot(b.tx-x,b.tz-z)<.95)));
      if(a._tx!==a.tx||a._tz!==a.tz){if(bentrok(a.tx,a.tz))for(let k=0;k<8;k++){const an=Math.random()*6.28,r=Math.random()*pn.r,x=pn.x+Math.cos(an)*r,z=pn.z+Math.sin(an)*r;if(!bentrok(x,z)){a.tx=x;a.tz=z;break}}a._tx=a.tx;a._tz=a.tz}
      /* domba lain menghalangi tepat di depan: berhenti sebentar (seperti domba sungguhan menunggu) */
      const fx=Math.sin(a.o.rotation.y),fz=Math.cos(a.o.rotation.y);for(const b of HW.domba){if(b===a||b.pen!==a.pen)continue;const dx=b.o.position.x-A.x,dz=b.o.position.z-A.z,d=Math.hypot(dx,dz);
        if(d<.95&&(dx*fx+dz*fz)/Math.max(d,1e-3)>.75){a.wait=.6+Math.random()*1.2;break}}}}}

/* ---------------- angsa ---------------- */
function hwSayap(I,lip,kepak){/* lip 1 = terlipat (aksi lipat), 0 = terbentang (rest model); kepak = sudut naik-turun */
  for(const S of['l','r']){const sd=S==='l'?1:-1;for(const k of['1','2','3']){const nm='sayap'+k+S,t=I.B[nm];if(!t)continue;const L=I.lipat[nm];
      _hq2.copy(t.q0);if(L)_hq2.slerp(L.q,lip);const sc=L?L.s:null;
      if(k==='1'){t.b.quaternion.copy(t.Ai).multiply(_hq.setFromAxisAngle(HZ,sd*kepak)).multiply(t.A).multiply(_hq2)}
      else if(k==='2'){t.b.quaternion.copy(t.Ai).multiply(_hq.setFromAxisAngle(HZ,-sd*kepak*.45)).multiply(t.A).multiply(_hq2)}
      else t.b.quaternion.copy(_hq2);
      if(sc)t.b.scale.set(hwLerp(t.s0.x,sc.x,lip),hwLerp(t.s0.y,sc.y,lip),hwLerp(t.s0.z,sc.z,lip))}}}
function hwAngsa(g,dt){const I=g.userData.hw,s=I.s,P=g.position;
  const vNow=Math.hypot(P.x-s.px,P.z-s.pz)/Math.max(dt,1e-3);s.px=P.x;s.pz=P.z;s.v+=(Math.min(vNow,1)-s.v)*Math.min(1,dt*6);
  const jalan=s.v>.05,gk=Math.min(1,s.v/.3),e=Math.min(1,dt*4);s.gp+=dt*s.v*3.2;const st=Math.sin(s.gp*Math.PI*2);
  if(jalan){s.mode='jalan';s.mt=0}else if(s.mode==='jalan'||(s.mt-=dt)<=0){s.jeda-=1;const r=Math.random();
    s.mode=s.jeda<=0&&r<.35?'kepak':r<.55?'rapikan':r<.8?'patuk':'diam';if(s.mode==='kepak'){s.jeda=3+Math.random()*5;s.kt=0}s.mt=s.mode==='kepak'?2.6:1.8+Math.random()*3.2;s.sisi=Math.random()<.5?1:-1}
  const A=s.a,to=(k,v,sp)=>A[k]=hwLerp(A[k]||0,v,Math.min(1,dt*(sp||4)));
  /* kaki: langkah bergantian, kaki menekuk saat diangkat */
  for(const[S,f]of[['l',0],['r',.5]]){const u=(s.gp+f)%1,sw=-Math.cos(u*Math.PI*2),up=u<.5?Math.sin(u*Math.PI*2):0;hwPutar(I,'paha'+S,[[HX,-.4*sw*gk-.25*up*gk]]);hwPutar(I,'kaki'+S,[[HX,.6*up*gk]]);hwPutar(I,'jari'+S,[[HX,.5*up*gk]])/* jari dilipat saat kaki diangkat, mendatar saat menapak */}
  /* badan megal-megol */
  to('roll',jalan?st*.12:0,8);to('angk',s.mode==='kepak'?-.25:s.mode==='patuk'?.18:0,3);hwPutar(I,'badan',[[HZ,A.roll],[HX,A.angk]]);
  /* leher: S tenang, maju-mundur saat jalan, melengkung ke punggung saat merapikan, turun saat mematuk rumput */
  const bob=jalan?Math.sin(s.gp*Math.PI*4)*.07:Math.sin(s.ph+=dt*.9)*.03;
  to('l1x',s.mode==='patuk'?.75:s.mode==='rapikan'?-.1:s.mode==='kepak'?-.25:bob,3);to('l2x',s.mode==='patuk'?.55:s.mode==='rapikan'?-.55:s.mode==='kepak'?-.15:-bob*.6,3);
  to('l3x',s.mode==='patuk'?.6:s.mode==='rapikan'?.9:0,3);to('ly',s.mode==='rapikan'?s.sisi*1.1:0,2.5);
  hwPutar(I,'leher1',[[HY,A.ly*.25],[HX,A.l1x]]);hwPutar(I,'leher2',[[HY,A.ly*.4],[HX,A.l2x]]);
  const patuk=s.mode==='patuk'?Math.max(0,Math.sin(s.mt*11))*.35:0,rap=s.mode==='rapikan'?Math.sin(s.mt*9)*.12:0;
  hwPutar(I,'leher3',[[HY,A.ly*.45],[HX,A.l3x]]);hwPutar(I,'kepala',[[HY,rap],[HX,patuk-A.roll*.5]]);
  hwPutar(I,'ekor',[[HY,jalan?st*.25:Math.sin(s.ph*3)*.05]]);
  /* sayap: terlipat; saat kepak dibentangkan lalu dikepakkan 3x lalu dilipat lagi */
  if(s.mode==='kepak'){s.kt+=dt;const t=s.kt;s.lip=hwLerp(s.lip,t<2.1?0:1,Math.min(1,dt*(t<2.1?5:3)));s.kepak=t>.3&&t<2.1?Math.sin((t-.3)*Math.PI*2*1.7)*.55:hwLerp(s.kepak,0,e)}
  else{s.lip=hwLerp(s.lip,1,Math.min(1,dt*3));s.kepak=hwLerp(s.kepak,0,e)}
  hwSayap(I,s.lip,s.kepak);I.root.position.y=Math.abs(st)*.01*gk}
{if(typeof goose==='function'){const g0=goose;goose=function(){const g=g0.apply(this,arguments);try{if(HW.T.angsa.siap)hwAngsaPasang(g)}catch(e){}return g}}}
/* dijalankan dari loop utama lewat stepFarm (berhenti saat game dijeda, sama dengan hewan lama) */
function hwAngsaJarak(){const L=HW.angsa;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const A=L[i].position,B=L[j].position,dx=B.x-A.x,dz=B.z-A.z,d=Math.hypot(dx,dz);
  if(d<.6&&d>1e-4){const k=(.6-d)/2,nx=dx/d,nz=dz/d;A.x-=nx*k;A.z-=nz*k;B.x+=nx*k;B.z+=nz*k}}}
{const sf0=stepFarm;stepFarm=function(dt){sf0.apply(this,arguments);
  try{if(HW.domba.length){hwDombaJarak();for(const a of HW.domba)hwDomba(a,dt)}}catch(e){console.warn('domba glb',e);HW.domba.length=0}
  try{for(let i=HW.angsa.length-1;i>=0;i--)if(!HW.angsa[i].parent)HW.angsa.splice(i,1);if(HW.angsa.length){hwAngsaJarak();for(const g of HW.angsa)if(g.visible)hwAngsa(g,dt)}}catch(e){console.warn('angsa glb',e);HW.angsa.length=0}}}
hwMuat('domba');hwMuat('angsa');
