/* Mafia: Kota Kecil — perahu & kapal kecil nelayan (model/perahu-nelayan, perahu-lomba-1..6, kapal-nelayan, dayung .glb), menggantikan sampan & kapal motor lama (04b).
   Perahu bercadik = sampan (SAMP, 17): mendayung, memancing, menjala. Kapal kecil = kapal motor (boats 'motor' & NET, 09) dengan juru mudi & awak.
   Perahu lomba bernomor = peserta Turnamen Mancing (festBoat, 17). Semua terapung mengikuti ombak laut. Garis air model = y 0, haluan +z. */
const PRH={L:[],lomba:[],bd:{},t0:0};
{const HP=Math.PI/2,halus=/tulisan|tinta|lampu|hitam|jala|ikan|es$|talik/,CAT=['#2f7fb8','#d0402f','#2f9a63','#e9a92c','#7a56a8','#1f9c9c'];
const F=['perahu-nelayan','kapal-nelayan','dayung',...[1,2,3,4,5,6].map(n=>'perahu-lomba-'+n)],SC={};
const mBd=new THREE.MeshToonMaterial({vertexColors:true,side:THREE.DoubleSide,gradientMap:gm});mBd.userData.shared=1;
/* bendera: satu geometri per model, dikibarkan sekali untuk semua kapal */
function bendera(n){if(PRH.bd[n])return PRH.bd[n];const f=SC[n].getObjectByName('Bendera');if(!f)return null;const P=[],C=[];SC[n].updateMatrixWorld(true);
  f.traverse(o=>{if(!o.isMesh)return;const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry,p=q.attributes.position,c=o.material.color;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));C.push(c.r,c.g,c.b)}});f.parent.remove(f);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();
  let z0=-1e9;for(let i=2;i<P.length;i+=3)z0=Math.max(z0,P[i]);return PRH.bd[n]={g,P,z0}}
function badan(n,cat){const m=new THREE.Group(),b=bendera(n),sc=SC[n].clone(true);m.userData.keep=1;
  sc.traverse(o=>{if(o.isMesh&&/busA$/.test(o.material.name)){o.material=o.material.clone();o.material.color.set(cat).convertSRGBToLinear()}});
  glbPasang(sc,m,undefined,halus);if(b){const k=new THREE.Mesh(b.g,mBd);k.userData.keep=1;k.raycast=()=>{};m.add(k)}return m}
/* duduk di bangku setinggi y: paha datar, lutut menekuk otomatis (KNEES 03) */
const kaki=(p,x,z)=>{const L=p.userData.limbs;L.lL.rotation.x=L.lR.rotation.x=x;L.lL.rotation.z=-z;L.lR.rotation.z=z};
const duduk=(p,y)=>{kaki(p,-1.62,.1);p.position.y=y-.425;p.userData.limbs.body.rotation.x=.05};
const berdiri=(p,y)=>{kaki(p,0,.05);p.position.y=y;p.userData.limbs.body.rotation.x=.08};
const lurusTangan=L=>{L.aL.rotation.y=L.aR.rotation.y=0};
const _a=new THREE.Vector3(),_d=new THREE.Vector3(0,-1,0),_y=new THREE.Vector3(0,1,0),_t=new THREE.Vector3();
/* arahkan lengan ke titik (koordinat lokal orang) */
function raih(p,i,x,y,z){const L=p.userData.limbs,A=i?L.aR:L.aL;L.body.updateMatrix();_a.set(x,y,z).applyMatrix4(_m.copy(L.body.matrix).invert()).sub(A.position).normalize();A.quaternion.setFromUnitVectors(_d,_a)}
const _m=new THREE.Matrix4();
function dayung(p,cat){const g=new THREE.Group(),sc=SC.dayung.clone(true);g.userData.keep=1;sc.traverse(o=>{if(o.isMesh&&/busA$/.test(o.material.name)){o.material=o.material.clone();o.material.color.set(cat).convertSRGBToLinear()}});glbPasang(sc,g,undefined,halus);p.add(g);return g}
/* satu kayuhan: dua tangan memegang gagang, bilah masuk air bergantian kiri-kanan */
function kayuh(q,b,p,d,ph,jauh){const cy=Math.floor(ph/6.2832),sd=cy%2?1:-1,a=ph-cy*6.2832,m=Math.cos(a),dalam=Math.max(0,-Math.sin(a)),B=p.userData.limbs.body;d.visible=true;
  B.rotation.x=.07+m*.05;B.rotation.y=-sd*.08*m;const ax=sd*.05,ay=.8,az=.27+m*.05,bx=sd*.29,by=.66+(1-dalam)*.06,bz=.24+m*.14;
  _t.set(ax-bx,ay-by,az-bz).normalize();d.quaternion.setFromUnitVectors(_y,_t);d.position.set(ax-_t.x*.4,ay-_t.y*.4,az-_t.z*.4);const k=sd>0?0:1;raih(p,k,ax,ay,az);raih(p,1-k,bx,by,bz);
  if(dalam>.5&&!q.celup&&!jauh){const f=b.rotation.y,cx=Math.cos(f),cz=-Math.sin(f),fx=Math.sin(f),fz=Math.cos(f),z=p.position.z+.25,x=b.position.x+cx*sd*.62+fx*z,y=b.position.z+cz*sd*.62+fz*z;
    for(let i=0;i<4;i++)foam(x+(Math.random()-.5)*.15,y+(Math.random()-.5)*.15,cx*sd*.3-fx*.4,cz*sd*.3-fz*.4,.14,.7);sampRipple(x,y)}q.celup=dalam>.5}
const jauhK=b=>Math.hypot(b.position.x-cam.t.x,b.position.z-cam.t.z)>45+cam.dist;
/* terapung: tinggi & kemiringan dari gelombang yang sama dengan shader laut */
function apung(b,l,w,y){const P=b.position,s=Math.sin(b.rotation.y),c=Math.cos(b.rotation.y),d=waveY(P.x+s*l,P.z+c*l),e=waveY(P.x-s*l,P.z-c*l),k=waveY(P.x+c*w,P.z-s*w),r=waveY(P.x-c*w,P.z+s*w);
  P.y=(d+e+k+r)/4-.02+y;b.rotation.order='YXZ';b.rotation.x=-Math.atan2(d-e,2*l)*.8;b.rotation.z=Math.atan2(k-r,2*w)*.5}
function ganti(b,n,cat){const man=b.children.filter(c=>c.userData&&c.userData.limbs);while(b.children.length)b.remove(b.children[0]);b.add(badan(n,cat));man.forEach(p=>b.add(p));b.userData.prh=n}
function awak(b,x,y,z,ry){const p=boatman(b,0,0);p.position.set(x,y,z);p.rotation.y=ry;return p}
function pasang(){
  /* sampan → perahu bercadik */
  SAMP.forEach((s,i)=>{ganti(s.b,'perahu-nelayan',CAT[i%6]);if(s.pad)s.man.remove(s.pad);s.pad=dayung(s.man,CAT[(i+3)%6]);s.pad.visible=s.st==='row';PRH.L.push({b:s.b,s,l:1.1,w:.45,y:.02})});
  /* kapal motor → kapal kecil berkabin; yang berlayar diawaki, yang bersandar kosong */
  let j=0;boats.forEach(b=>{if(b.userData.btype!=='motor')return;ganti(b,'kapal-nelayan',CAT[j++%6]);const q={b,l:1.5,w:.6,y:.04},jala=b===NET.fb;
    if(b.userData.orb||b.userData.trip||jala){const kr=add(BX(.26,.17,.2),'#a86f3e',b,0,.185,-1.12,{edge:false});kr.userData.keep=1;q.mudi=awak(b,0,0,-1.1,0);duduk(q.mudi,.27)}
    if(jala){const f=NET.f1;f.userData.nelayan=1;f.userData.kgSembunyi=[add(CONE(.13,.07,10),MP('#d8c08a'),f.userData.limbs.body,0,1,0,{edge:false,cs:false,ink:true})];kgNpc(f,'nelayan');f.scale.setScalar(.95);f.position.set(.2,0,-.27);berdiri(f,.11);NET.f2.visible=false}
    else if(q.mudi){q.lain=awak(b,-.04,0,.6,.35);berdiri(q.lain,.11)}
    PRH.L.push(q)});
  /* perahu lomba dipakai ulang tiap turnamen */
  for(let i=0;i<6;i++){const g=new THREE.Group();g.add(badan('perahu-lomba-'+(i+1),CAT[(i+1)%6]));g.userData.yo=.01;g.userData.prh='lomba';PRH.lomba.push(g)}
  let n=0;const fb0=festBoat;festBoat=function(){for(let i=0;i<6;i++){const g=PRH.lomba[(n+i)%6];if(!g.parent){n=(n+i+1)%6;g.userData.fw=0;g.position.set(0,0,0);g.rotation.set(0,0,0);return g}}return fb0()};
  /* rute perahu lomba memutari ujung dermaga & kapal barang yang bersandar (z 21,5; x < 72) */
  const mv0=mover;mover=function(b,pts){if(b&&b.userData&&b.userData.prh==='lomba'){const r=[pts[0]],X=75+PRH.lomba.indexOf(b)*1.7;for(let i=1;i<pts.length;i++){const p=pts[i-1],q=pts[i],u=p[1]-21.5,v=q[1]-21.5;if(u*v<0&&p[0]+(q[0]-p[0])*u/(u-v)<74){const k=Math.sign(u);r.push([X,21.5+k*Math.min(4,Math.abs(u))],[X,21.5-k*Math.min(4,Math.abs(v))])}r.push(q)}arguments[1]=r}return mv0.apply(this,arguments)};
  sampRow=function(s,b){kayuh(s,b,s.man,s.pad,T*2.6+s.ph+Math.PI,jauhK(b))};
  const ss0=stepSea;stepSea=function(){ss0.apply(this,arguments);const dt=Math.min(.05,T-PRH.t0);PRH.t0=T;if(dt>0)try{tik(dt)}catch(e){if(!PRH.err){PRH.err=1;console.warn('[perahu]',e)}}};
  PRH.t0=T;PRH.siap=1;console.log('[perahu] terpasang',PRH.L.length)}
function tik(dt){
  let dekat=false;for(const q of PRH.L)if(q.b.visible&&!jauhK(q.b))dekat=true;if(FN)dekat=true;
  if(dekat)for(const n in PRH.bd){const{g,P,z0}=PRH.bd[n],p=g.attributes.position;for(let i=0;i<p.count;i++){const d=z0-P[i*3+2];p.setX(i,P[i*3]+Math.sin(d*11-T*7)*d*.16)}p.needsUpdate=true}
  const e=Math.min(1,dt*5);
  for(const q of PRH.L){const b=q.b;if(!b.visible||!b.parent)continue;apung(b,q.l,q.w,q.y);if(jauhK(b))continue;
    if(q.s){const s=q.s,p=s.man,L=p.userData.limbs,net=s.st==='net',f=s.st==='fish';/* mendayung di bangku belakang, memancing menyamping di bangku tengah, menjala berdiri */
      q.ry=q.ry===undefined?0:q.ry;const ry=net||f?HP:0,x=f?-.08:0,z=net?-.34:f?-.02:-.74;q.ry+=(ry-q.ry)*e;p.rotation.y=q.ry;const y=p.position.y;if(net)berdiri(p,-.08);else duduk(p,.145);p.position.y=y+(p.position.y-y)*e;p.position.x+=(x-p.position.x)*e;p.position.z+=(z-p.position.z)*e;
      s.pad.visible=s.st==='row';if(s.st!=='row'){lurusTangan(L);L.body.rotation.y=0}
      if(net&&s.net&&s.net.visible){const g=s.net.position;g.y+=waveY(g.x,g.z)+.02-(-.28+TIDE)}}
    if(q.mudi){const s=Math.sin(T*.8)*.05;raih(q.mudi,0,-.12,.8+s,.32);raih(q.mudi,1,.12,.8-s,.32)}
    if(q.lain){const L=q.lain.userData.limbs,s=Math.sin(T*3.2);L.body.rotation.x=.2+s*.04;L.aL.rotation.x=-.95-s*.3;L.aR.rotation.x=-.95+s*.3;L.aL.rotation.z=L.aR.rotation.z=0}
    if(b===NET.fb){lurusTangan(NET.f1.userData.limbs);if(NET.ng.visible){const g=NET.ng.position;g.y+=waveY(g.x,g.z)+.02-(-.28+TIDE)}}}
  /* peserta turnamen */
  if(FN)for(const p of FN.P){const b=p.bt;if(!b||!b.parent||b.userData.prh!=='lomba')continue;const U=b.userData,m=movers.find(m=>m.o===b);if(!m){U.gs=0;continue}
    /* berpapasan: geser ke samping, kembali ke jalur sebelum sampai tujuan */const fx=Math.sin(b.rotation.y),fz=Math.cos(b.rotation.y);let g=0;/* perahu bernomor urut lebih kecil jalan dulu, yang lain menunggu */for(const r of FN.P){if(r===p)break;const c=r.bt;if(!c.parent||!movers.some(n=>n.o===c))continue;const dx=c.position.x-b.position.x,dz=c.position.z-b.position.z;if(dx*dx+dz*dz<14&&dx*fx+dz*fz>-1.6){m.s=Math.max(0,m.s-m.sp*dt*.9);break}}for(const o of sampObstacles(b)){if(o.tg)continue;const dx=o.x-b.position.x,dz=o.z-b.position.z,d=Math.hypot(dx,dz),mj=dx*fx+dz*fz;if(d>5||mj<-2)continue;const sm=dx*fz-dz*fx;g+=(sm>0||Math.abs(sm)<.05?-1:1)*(1-d/5)*3.2}
    g=Math.max(-2.4,Math.min(2.4,g))*Math.min(1,m.s/3,(m.len-m.s)/4);U.gs=(U.gs||0)+(g-(U.gs||0))*Math.min(1,dt*2.5);b.position.x+=fz*U.gs;b.position.z-=fx*U.gs}
  if(FN)for(const p of FN.P){const b=p.bt,f=p.f;if(!b||b.userData.prh!=='lomba')continue;const U=b.userData;if(b.parent)apung(b,1.2,.3,U.yo);const L=f.userData.limbs;
    if(f.parent===b){if(!p.dy)p.dy=dayung(f,'#ffffff');p.naik=1;const lp=U.lp||[b.position.x,b.position.z],v=Math.hypot(b.position.x-lp[0],b.position.z-lp[1])/dt;U.lp=[b.position.x,b.position.z];const fs=p.st==='fish',ry=fs?HP:0;
      U.ry=U.ry===undefined?0:U.ry;U.ry+=(ry-U.ry)*e;f.rotation.y=U.ry;duduk(f,.145);f.position.x=0;f.position.z=.04;if(!U.wk)U.wk={};
      if(fs){p.dy.visible=false;lurusTangan(L);L.aL.rotation.z=0;L.body.rotation.y=0}else{if(v>.15&&v<9)U.ph=(U.ph||0)+dt*(2.8+v*.6);kayuh(U,b,f,p.dy,U.ph||0,v<.15);if(v>.15)wakeFor(b,U.wk,dt,.3)}}
    else if(p.naik){p.naik=0;if(p.dy)f.remove(p.dy);p.dy=null;lurusTangan(L);L.lL.rotation.z=L.lR.rotation.z=L.aL.rotation.z=0;L.body.rotation.x=L.body.rotation.y=0}}}
PRH.tik=tik;
for(const n of F)glbMuat(n+'.glb',sc=>{SC[n]=sc;if(F.every(k=>SC[k])&&!PRH.siap)pasang()})}
