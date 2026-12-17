/* Mafia: Kota Kecil — Ekskavator dari file model/excavator.glb (dibaca langsung tiap game dimuat).
   Ganti model: edit di Blender lalu ekspor ulang ke model/excavator.glb (File → Export → glTF Binary). Nama bagian harus tetap sama
   (Excavator_Tracs, Excavator_Arm_Long_01, Excavator_Axle_01, dst.) supaya sendinya bisa bergerak; nama material menentukan warna toon.
   Bagian dikelompokkan per sendi: bawah (rantai) · atas (kabin, berputar) · boom · stick · bucket; titik putar = pin Axle asli model.
   Dipakai: (1) ekskavator di Galian Pasir yang menggali + sesekali maju-mundur, (2) ekskavator Satpol PP saat penggusuran (gusurAnim).
   Kalau file gagal dibaca, otomatis memakai ekskavator kotak lama. */
const EXK={ok:false,T:null};
const EXK_GRP={bawah:['Excavator_Tracs','Excavator_Idlers','Excavator_Base'],
  boom:['Excavator_Arm_Long_01','Excavator_Arm_Long_02','Excavator_Axle_03','Excavator_Axle_04','Excavator_Cylinder_01','Excavator_Cylinder_02'],
  stick:['Excavator_Arm_Short','Excavator_Axle_05','Excavator_Axle_06','Excavator_Cylinder_03','Excavator_Axle_07','Excavator_Arm_Bucket','Excavator_Axle_08'],
  bk:['Excavator_Bucket','Excavator_Axle_09']};
const EXK_PIN={boom:'Excavator_Axle_01',stick:'Excavator_Axle_06',bk:'Excavator_Axle_09',putar:'Excavator_Turn_Base',rantai:'Excavator_Tracs'};
const EXK_COL={Metal_Yellow:'#f2b705',Metal_Black:'#2a2a2e',Metal_Dark_Shiney:'#4a4d53',Metal_Polished:'#b9bec4',Glass:'#4a5c68'};
const EXK_GLOW={Light_Emission_White:'#fff6dc'};
const EXK_PANJANG=1.75;/* panjang rantai di game (ekskavator kotak lama 1,7) */

function exkPrep(sc){sc.updateMatrixWorld(true);const R=new THREE.Matrix4().makeRotationY(-Math.PI/2);/* glTF: depan +X → game: depan +Z */
  const part={},nameOf=o=>{for(let p=o;p;p=p.parent){const n=p.name||'';for(const k in EXK_GRP)if(EXK_GRP[k].includes(n))return[k,n];for(const k in EXK_PIN)if(EXK_PIN[k]===n)return['atas',n];if(/^Excavator_/.test(n))return['atas',n]}return['atas','']};
  const meshes=[],box={},all=new THREE.Box3(),col={};
  sc.traverse(o=>{if(!o.isMesh)return;let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();for(const a of Object.keys(g.attributes))if(a!=='position'&&a!=='normal')g.deleteAttribute(a);
    if(!g.attributes.normal)g.computeVertexNormals();g.applyMatrix4(o.matrixWorld);g.applyMatrix4(R);g.computeBoundingBox();const[k,n]=nameOf(o);
    const mats=Array.isArray(o.material)?o.material:[o.material],mn=(mats[0]&&mats[0].name)||'?';if(mats[0]&&mats[0].color&&!col[mn])col[mn]='#'+mats[0].color.getHexString();
    meshes.push({g,k,mn});all.union(g.boundingBox);if(n){if(!box[n])box[n]=new THREE.Box3();box[n].union(g.boundingBox)}});
  if(!meshes.length)throw new Error('model kosong');
  const ctr=n=>box[n]?box[n].getCenter(new THREE.Vector3()):null,rt=box[EXK_PIN.rantai],sz=all.getSize(new THREE.Vector3());
  const s=rt?EXK_PANJANG/(rt.max.z-rt.min.z):3.2/Math.max(sz.x,sz.z),pc=ctr(EXK_PIN.putar)||all.getCenter(new THREE.Vector3());
  const O=new THREE.Vector3(pc.x,all.min.y,pc.z),G=v=>v?v.clone().sub(O).multiplyScalar(s):null;
  const P={boom:G(ctr(EXK_PIN.boom)),stick:G(ctr(EXK_PIN.stick)),bk:G(ctr(EXK_PIN.bk))};
  const sendi=!!(P.boom&&P.stick&&P.bk);
  for(const m of meshes){let k=m.k;if(!sendi&&k!=='bawah')k='atas';const off=k==='atas'||k==='bawah'?new THREE.Vector3():P[k];
    m.g.translate(-O.x,-O.y,-O.z);m.g.scale(s,s,s);m.g.translate(-off.x,-off.y,-off.z);((part[k]=part[k]||{})[m.mn]=part[k][m.mn]||[]).push(m.g)}
  for(const k in part)for(const mn in part[k]){const g=concatGeo(part[k][mn],true);g.userData.shared=1;part[k][mn]=g}
  const bb=new THREE.Box3();for(const k in part)for(const mn in part[k]){const g=part[k][mn];g.computeBoundingBox();if(k==='atas'||k==='bawah')bb.union(g.boundingBox)}
  EXK.T={part,P,sendi,col,len:Math.max(2,bb.max.z-bb.min.z),hw:Math.max(.4,(bb.max.x-bb.min.x)/2)};EXK.ok=true}
const exkMat=mn=>EXK_GLOW[mn]?glow(EXK_GLOW[mn]):M(EXK_COL[mn]||(EXK.T&&EXK.T.col[mn])||'#8a8f96');
function exkBuild(){const T=EXK.T,g=new THREE.Group();g.userData.wheels=[];g.userData.len=T.len;g.userData.hw=T.hw;
  const put=(k,p)=>{for(const mn in T.part[k]||{})add(T.part[k][mn],exkMat(mn),p,0,0,0,{edge:!EXK_GLOW[mn],cs:!EXK_GLOW[mn]})};
  put('bawah',g);const up=new THREE.Group();up.userData.keepTree=1;g.add(up);put('atas',up);let boom=up,stick=up,bk=up;
  if(T.sendi){boom=new THREE.Group();boom.position.copy(T.P.boom);up.add(boom);put('boom',boom);
    stick=new THREE.Group();stick.position.copy(T.P.stick).sub(T.P.boom);boom.add(stick);put('stick',stick);
    bk=new THREE.Group();bk.position.copy(T.P.bk).sub(T.P.stick);stick.add(bk);put('bk',bk)}
  g.userData.ex={up,boom,stick,bk,glb:1,r0:{boom:0,stick:0,bk:0}};return g}
/* ganti pembuat ekskavator: pakai model .glb kalau sudah termuat, kalau belum/gagal pakai kotak lama */
{const ex0=excavator;excavator=function(){if(EXK.ok)try{return exkBuild()}catch(e){console.warn('ekskavator glb',e)}const g=ex0(),X=g.userData.ex;X.r0={boom:X.boom.rotation.x,stick:X.stick.rotation.x,bk:X.bk.rotation.x};return g}}
/* pose lengan: d>0 menjulur & menancap ke tanah, d<0 mengangkat & menekuk (dipakai galian & penggusuran) */
function exkPose(X,b,t,k){const r=X.r0||{boom:0,stick:0,bk:0},f=X.glb?1:.7;X.boom.rotation.x=r.boom+b*f;X.stick.rotation.x=r.stick+t*f;X.bk.rotation.x=r.bk+k*f}
function exkDig(X,d){if(d>0)exkPose(X,.75*d,-.35*d,-.4*d);else exkPose(X,-.1*d,-.6*d,-1.1*d)}

/* ---------- ekskavator di Galian Pasir: siklus gali (julur → keruk → angkat → putar → buang → kembali), sesekali maju-mundur ---------- */
const GALEX={o:null,t:0,x0:1.6,z0:1.3,dx:0,dxT:0};
const GALK=[[0,0,0,0,0],[1.6,.75,-.35,-.4,0],[2.8,.75,.35,.6,0],[3.9,-.1,.6,1.1,0],[5.2,-.1,.6,1.1,1.2],[6.2,-.1,.2,-.5,1.2],[7.6,-.1,.2,-.5,1.2],[9.2,0,0,0,0]];/* [detik, boom, stick, bucket, putar kabin] */
function galexPasang(){const b=named['Galian Pasir']||B.find(q=>q.kind==='galian');if(!b||!b.g)return;if(GALEX.o&&GALEX.o.parent)GALEX.o.parent.remove(GALEX.o);
  const o=excavator();o.userData.keepTree=1;o.position.set(GALEX.x0,0,GALEX.z0);o.rotation.y=-Math.PI/2;/* menghadap gundukan pasir */b.g.add(o);GALEX.o=o;GALEX.t=0}
function galexStep(dt){const o=GALEX.o;if(!o||!o.parent)return;
  if(!o.visible){if(GALEX.pergi&&!world.children.some(c=>c.userData.ex&&c!==o)){o.visible=true;GALEX.pergi=0}return}/* kembali setelah ekskavator gusur pulang */const X=o.userData.ex;GALEX.t+=dt;const L=GALK[GALK.length-1][0];
  if(GALEX.t>=L){GALEX.t-=L;if(R()<.45)GALEX.dxT=GALEX.dxT?0:(R()<.5?.45:-.35)}/* sesekali pindah posisi gali: maju / mundur */
  const t=GALEX.t;let i=0;while(i<GALK.length-2&&GALK[i+1][0]<=t)i++;const A=GALK[i],B=GALK[i+1],u=Math.min(1,(t-A[0])/(B[0]-A[0])),e=u*u*(3-2*u),q=j=>A[j]+(B[j]-A[j])*e;
  exkPose(X,q(1),q(2),q(3));X.up.rotation.y=q(4);
  const v=Math.max(-dt*.5,Math.min(dt*.5,GALEX.dxT-GALEX.dx));GALEX.dx+=v;o.position.x=GALEX.x0-GALEX.dx;/* lokal −x = arah depan ekskavator */
  if(i===1&&u>.85&&!GALEX.du&&typeof dust==='function'){GALEX.du=1;const p=X.bk.getWorldPosition(new THREE.Vector3());dust(p.x,p.z)}if(i!==1)GALEX.du=0;
  if(i===5&&u>.5&&!GALEX.dd&&typeof dust==='function'){GALEX.dd=1;const p=X.bk.getWorldPosition(new THREE.Vector3());dust(p.x,p.z)}if(i!==5)GALEX.dd=0}
/* saat penggusuran, ekskavator galian yang berangkat (disembunyikan di galian sampai pulang) */
{const gu0=gusurAnim;gusurAnim=function(L,done){if(GALEX.o&&L&&L[0]){GALEX.o.visible=false;GALEX.pergi=1}return gu0.apply(this,arguments)}}
{const ma0=moveAgents;moveAgents=function(dt){ma0(dt);try{galexStep(dt)}catch(e){}}}

/* baca file model, lalu pasang ekskavator galian (kotak lama dipasang dulu supaya galian tidak kosong) */
try{galexPasang()}catch(e){console.warn('galian ekskavator',e)}
(function(){const x=new XMLHttpRequest();x.open('GET','model/excavator.glb');x.responseType='arraybuffer';
  x.onload=()=>{if(!x.response||!x.response.byteLength||(x.status&&x.status!==200)){console.warn('ekskavator glb tidak terbaca',x.status);return}
    try{new THREE.GLTFLoader().parse(x.response,'',gl=>{try{exkPrep(gl.scene||gl.scenes[0]);galexPasang();console.log('ekskavator glb termuat')}catch(e){console.warn('ekskavator glb',e)}},e=>console.warn('ekskavator glb',e))}catch(e){console.warn('ekskavator glb',e)}};
  x.onerror=()=>console.warn('ekskavator glb gagal dibaca');x.send()})();
