/* Mafia: Kota Kecil — Kantor Bupati dari model/kantor-bupati.glb (dua lantai, atap joglo, serambi empat tiang, pintu kayu ganda).
   - Badan gedung pas di tapak lama (6,4 × 3,6; b.w/b.d tidak diubah supaya titik kumpul demo/crowd tetap). Model digeser KBT.gz ke belakang supaya tangga tidak kena trotoar.
   - Pintu "PintuKiri"/"PintuKanan" mengayun keluar kalau ada orang di dekatnya.
   - Tamu: PNS (model pns.glb) & pejabat berjas datang lewat trotoar → tangga berkarpet → serambi → masuk pintu, keluar lewat pintu yang sama (visLoop 09, sama seperti puskesmas 85).
   - Kaca menyala malam & kain bendera berbagi bahan/geometri dengan puskesmas (PKM di 85).
   - b.dinding(lx,ty): letak bidang tembok (relatif b.d/2) untuk tomat & coretan saat demo (10-kriminal). */
const KBT={sc:null,b:null,D:null,V:null,gz:-.2,gy:-.14,zf:1.4,pz:2.45,lantai:.33,tiang:[-2.598,3.6,3.07]};
function kbtPasang(b){if(!KBT.sc||!b.g||b.gone)return;KBT.b=b;for(const o of b.g.children)o.visible=false;
  const m=new THREE.Group();m.userData.keep=1;m.position.set(0,KBT.gy,KBT.gz);b.g.add(m);const kc=[],daun=[];
  KBT.sc.traverse(o=>{if(!o.isMesh)return;const nm=o.material.name,cl='#'+o.material.color.clone().convertLinearToSRGB().getHexString();let nd=o;while(nd.parent&&nd.parent!==KBT.sc)nd=nd.parent;
    let par=m,geo=o.geometry;if(/^Pintu/.test(nd.name)){const s=nd.name==='PintuKiri'?-1:1;par=daun.find(q=>q.name===nd.name);if(!par){par=new THREE.Group();par.name=nd.name;par.userData.keep=1;par.position.set(s*.375,0,KBT.zf+.06);m.add(par);daun.push(par)}geo=geo.clone();geo.translate(-s*.375,0,-KBT.zf-.06)}
    else if(/kaca/.test(nm)){const q=geo.index?geo.toNonIndexed():geo.clone(),n=q.attributes.position.count,C=new Float32Array(n*3),c=new THREE.Color(cl);for(let j=0;j<n;j++){C[j*3]=c.r;C[j*3+1]=c.g;C[j*3+2]=c.b}q.setAttribute('color',new THREE.BufferAttribute(C,3));kc.push(q);return}
    const halus=/kaca|tulisan|bunga|lampu|karpet|kertas|dalam/.test(nm);add(geo,/lampu/.test(nm)?glow(cl):M(cl),par,0,0,0,halus?{edge:false,noink:1,cs:false}:{})});
  if(!PKM.kaca){PKM.kaca=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:gm});PKM.kaca.userData.shared=1}
  if(kc.length){const q=new THREE.Mesh(concatGeo(kc,true),PKM.kaca);q.userData.keep=1;q.receiveShadow=true;m.add(q)}
  if(!PKM.kain){PKM.kain=kainBendera();PKM.mk=new THREE.MeshToonMaterial({vertexColors:true,side:THREE.DoubleSide,gradientMap:gm});PKM.mk.userData.shared=1}
  {const kn=new THREE.Mesh(PKM.kain.geo,PKM.mk);kn.position.set(...KBT.tiang);kn.scale.setScalar(1.5);kn.castShadow=true;kn.userData.keep=1;const tp=new THREE.LineLoop(PKM.kain.tepi,new THREE.LineBasicMaterial({color:'#221a16'}));tp.raycast=()=>{};kn.add(tp);m.add(kn)}
  daun.forEach(d=>mergeGroup(d));mergeGroup(m);m.traverse(o=>{if(o.isMesh)o.userData.bid=b.id});b.top=5.2;
  b.dinding=(lx,ty)=>(Math.abs(lx)>1.38?KBT.zf+.12:ty>1.55?KBT.zf+.55:KBT.zf+.1)+KBT.gz-b.d/2;
  b.door=LW(b,0,KBT.pz+KBT.gz+1);KBT.D={daun,buka:0};kbtTamu()}
const kbtW=(x,z)=>LW(KBT.b,x,z+KBT.gz);
/* jalur trotoar: mulai ±7 satuan di kiri/kanan kantor mengikuti tepi jalan, supaya tamu tidak muncul/hilang tepat di depan pintu */
function kbtTrotoar(){const muka=LW(KBT.b,.75,KBT.pz+KBT.gz+1),n=nearestOnEdge(muka[0],muka[1]),P=n.e.pts,arah=Math.random()<.5?1:-1,r=[];
  for(let k=16;k>=0;k-=2){const i=n.i+arah*k;if(i<1||i>P.length-2)continue;const a=P[i-1],b=P[i+1],tx=b[0]-a[0],tz=b[1]-a[1],l=Math.hypot(tx,tz)||1;let nx=tz/l,nz=-tx/l;if(nx*(KBT.b.x-P[i][0])+nz*(KBT.b.z-P[i][1])<0){nx=-nx;nz=-nz}r.push([P[i][0]+nx*1.65,P[i][1]+nz*1.65])}
  return r.length?r:[visRoad(muka)]}
function kbtOrang(){const jas=Math.random()<.35,p=person(jas?{shirt:pick(['#2c3a55','#3a3a40','#4b3a30']),pants:'#24262c',type:.45}:{shirt:'#a8905c',pants:'#8a744a',type:.45});
  if(typeof kgNpcGanti==='function')kgNpcGanti(p,jas?'mafia':'pns');p.userData.tamuKB=jas?'pejabat':'pns';return p}/* 'mafia' = nama berkas model pria berjas (57) */
function kbtTamu(){const b=KBT.b;if(KBT.V||typeof visLoop!=='function')return;
  visLoop(b,{spots:()=>{const r=[];for(const z of[.95,.5,.05])for(const x of[-.22,.22])r.push({x,z:z+KBT.gz,ry:Math.PI});return r},
    path:(b,sp)=>[...kbtTrotoar(),LW(b,.75,KBT.pz+KBT.gz+1),kbtW(0,KBT.pz+.62),kbtW(0,KBT.pz-.1),kbtW(0,KBT.zf+.2),LW(b,sp.x,sp.z)],
    every:[4,9],max:()=>DEMO?0:inH(7,9)?6:4,when:()=>!DEMO&&inH(7,16),stay:[20,50],inside:1,spawn:kbtOrang,
    say:()=>['Pagi, Pak!','Rapat jam berapa?','Berkasnya sudah diteken?','Bapak ada di ruangan?','Apel dulu, apel!','Mau antar proposal']});KBT.V=VIS[VIS.length-1]}
/* tinggi pijakan (dunia) menurut z model: trotoar → tiga anak tangga → lantai serambi */
function kbtTinggi(lx,lz){if(Math.abs(lx)>1.4||lz<-1.7)return .04;const t=lz-KBT.pz;return t>.56?.04:(t>.385?.08:t>.215?.16:t>.045?.24:KBT.lantai)+KBT.gy+.12}
function kbtTik(dt){const b=KBT.b,D=KBT.D;if(!b||!D||b.kind!=='kantor'||!b.g||!b.g.parent)return;const f=b.ry||0,c=Math.cos(f),s=Math.sin(f);let dekat=false;
  const cek=(p,naik)=>{const x=p.position.x-b.x,z=p.position.z-b.z,lx=c*x-s*z,lz=s*x+c*z-KBT.gz;if(Math.abs(lx)<.65&&lz>KBT.zf-.55&&lz<KBT.zf+1.15)dekat=true;
    if(naik)p.position.y+=(kbtTinggi(lx,lz)-p.position.y)*Math.min(1,dt*12)};
  if(KBT.V)for(const q of KBT.V.ppl)if(q.p&&q.p.visible&&q.p.parent)cek(q.p,1);
  if(typeof me!=='undefined'&&me&&me.o&&me.o.visible)cek(me.o,0);
  D.buka+=((dekat?1:0)-D.buka)*Math.min(1,dt*5);for(const d of D.daun)d.rotation.y=(d.name==='PintuKiri'?-1:1)*1.65*D.buka;
  if(PKM.kain&&T-PKM.tkain>.024&&Math.hypot(b.x-camera.position.x,b.z-camera.position.z)<70){PKM.tkain=T;PKM.kain.gerak(T)}}
{const b0=build;build=function(b){const r=b0.apply(this,arguments);if(b.name==='Kantor Bupati')try{if(b.kind==='kantor')kbtPasang(b);else delete b.dinding}catch(e){console.warn('[kantor bupati]',e)}return r}}
{const x=new XMLHttpRequest();x.open('GET','model/kantor-bupati.glb');x.responseType='arraybuffer';
  x.onload=()=>{if(!x.response||!x.response.byteLength||(x.status&&x.status!==200)){console.warn('[kantor bupati] glb tidak terbaca',x.status);return}
    try{new THREE.GLTFLoader().parse(x.response,'',gl=>{KBT.sc=gl.scene||gl.scenes[0];const b=named['Kantor Bupati'];if(b&&b.kind==='kantor')try{kbtPasang(b)}catch(e){console.warn('[kantor bupati]',e)}},e=>console.warn('[kantor bupati] glb',e))}catch(e){console.warn('[kantor bupati] glb',e)}};
  x.onerror=()=>console.warn('[kantor bupati] glb gagal dibaca');x.send()}
{let t0=T;tween(1e12,()=>{const dt=Math.min(.05,Math.max(0,T-t0));t0=T;try{kbtTik(dt)}catch(e){if(!KBT.err){KBT.err=1;console.warn('[kantor bupati] tik',e)}}})}
