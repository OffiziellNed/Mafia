/* Mafia: Kota Kecil — Puskesmas (Kota, Pabrik, Selatan) dari model/puskesmas.glb.
   - Node "Gedung" digabung jadi satu mesh cel + tinta; kaca dipisah supaya bisa menyala hangat waktu malam.
   - Node "PintuKiri"/"PintuKanan": pintu geser otomatis, membuka kalau ada pengunjung / pemain di dekatnya.
   - Bendera merah putih = kain (grid titik yang digelombangkan tiap frame), satu geometri dipakai bersama ketiga puskesmas.
   - Pengunjung (visLoop 'puskes' di 09 scheduleInit) diarahkan lewat undakan → teras → pintu → masuk ke dalam, keluar lewat pintu yang sama.
   Dipasang lewat build() → ikut terpasang lagi kalau bangunan dibangun ulang, selama jenisnya masih 'puskes'. Kalau glb gagal, bangunan lama tetap dipakai. */
const PKM={sc:null,siap:[],kaca:null,kain:null,tkain:-1,
  /* titik penting dalam satuan model (lihat ukuran di glb): muka dinding, muka teras, tinggi lantai, tiang bendera */
  fz:.55,pz:1.04,lantai:.12,tiang:[-1.185,2.31,1.0],lebarBuka:.25};
/*KAIN*/
/* kain bendera .52×.34: pangkal (x=0) terikat di tiang, makin ke ujung makin besar gelombangnya; merah & putih punya baris tengah sendiri supaya batas warnanya tajam */
function kainBendera(){const W=.52,H=.34,nx=14,ny=3,N=(nx+1)*(ny+1)*2,P=new Float32Array(N*3),Q=new Float32Array(N*3),C=new Float32Array(N*3),I=[],id=(h,i,j)=>h*(nx+1)*(ny+1)+j*(nx+1)+i;
  const merah=new THREE.Color('#d8232a'),putih=new THREE.Color('#ffffff');
  for(let h=0;h<2;h++)for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const c=h?putih:merah,k=id(h,i,j)*3;C[k]=c.r;C[k+1]=c.g;C[k+2]=c.b;if(i<nx&&j<ny){const a=id(h,i,j),b=id(h,i+1,j),d=id(h,i,j+1),e=id(h,i+1,j+1);I.push(a,d,b,b,d,e)}}
  const geo=new THREE.BufferGeometry(),pa=new THREE.BufferAttribute(P,3),na=new THREE.BufferAttribute(Q,3);geo.setAttribute('position',pa);geo.setAttribute('normal',na);geo.setAttribute('color',new THREE.BufferAttribute(C,3));geo.setIndex(I);
  const tepi=new THREE.BufferGeometry(),E=[];tepi.setAttribute('position',pa);for(let i=0;i<=nx;i++)E.push(id(0,i,0));for(let j=1;j<=ny;j++)E.push(id(0,nx,j));for(let j=1;j<=ny;j++)E.push(id(1,nx,j));for(let i=nx-1;i>=0;i--)E.push(id(1,i,ny));for(let j=ny-1;j>=0;j--)E.push(id(1,0,j));for(let j=ny-1;j>=0;j--)E.push(id(0,0,j));tepi.setIndex(E);
  const f=(u,v,t,o)=>{const g=1+.25*Math.sin(t*.7),a=Math.pow(u,.8)*g;o[0]=u*W*(1-.07*u*g);o[1]=-v*H-u*u*.035+Math.sin(u*5-t*4.2)*.012*u;o[2]=(Math.sin(u*7.2-t*6+v*1.1)*.062+Math.sin(u*12.5-t*9.3-v*1.7)*.016)*a};
  const A=[0,0,0],B=[0,0,0],D=[0,0,0];
  const gerak=t=>{for(let h=0;h<2;h++)for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=i/nx,v=(h+j/ny)/2,k=id(h,i,j)*3;f(u,v,t,A);f(u+.01,v,t,B);f(u,v+.01,t,D);P[k]=A[0];P[k+1]=A[1];P[k+2]=A[2];
      const ax=B[0]-A[0],ay=B[1]-A[1],az=B[2]-A[2],bx=D[0]-A[0],by=D[1]-A[1],bz=D[2]-A[2];let x=by*az-bz*ay,y=bz*ax-bx*az,z=bx*ay-by*ax;const l=Math.hypot(x,y,z)||1;Q[k]=x/l;Q[k+1]=y/l;Q[k+2]=z/l}
    pa.needsUpdate=na.needsUpdate=true};
  gerak(0);geo.boundingSphere=tepi.boundingSphere=new THREE.Sphere(new THREE.Vector3(W/2,-H/2,0),.45);return{geo,tepi,gerak}}
/*/KAIN*/
/* skala terbesar yang muat; muka teras tetap di garis muka bangunan lama, melebar ke belakang (boleh geser sedikit ke samping/depan) */
function pkmLetak(b,W,D){if(!b.pk0)b.pk0={x:b.x,z:b.z,w:b.w,d:b.d};const o=b.pk0,f=b.ry||0,c=Math.cos(f),s=Math.sin(f),L=(lx,lz)=>[o.x+c*lx+s*lz,o.z-s*lx+c*lz];
  for(let k=1.2;k>=.8;k-=.05)for(const mj of[0,.2,.4,-.2,-.4,.6,-.6])for(const dx of[0,.2,-.2,.4,-.4,.6,-.6]){const w=W*k,d=D*k,[x,z]=L(dx,o.d/2+mj-d/2),R=mkRect(x,z,w+.3,d+.3,f);
    if(RECTS.some(q=>q!==b.R&&overlap(R,q))||corners(R).some(p=>gd(RG,p[0],p[1],4)<1.5))continue;return{k,x,z,R}}
  const k=Math.min(o.w/W,o.d/D);return{k,x:o.x,z:o.z,R:mkRect(o.x,o.z,W*k+.3,D*k+.3,f),sempit:1}}
function pkmPasang(b){if(!PKM.sc||!b.g||b.gone)return;
  const bb=new THREE.Box3().setFromObject(PKM.sc),sz=bb.getSize(new THREE.Vector3()),ct=bb.getCenter(new THREE.Vector3()),P=pkmLetak(b,sz.x,sz.z),k=P.k;
  if(P.sempit)console.warn('[puskesmas] lahan sempit',b.name,k.toFixed(2));
  const i=RECTS.indexOf(b.R);if(i>=0)RECTS.splice(i,1);b.x=P.x;b.z=P.z;if(b.at)b.at=[b.x,b.z];b.w=+(sz.x*k).toFixed(2);b.d=+(sz.z*k).toFixed(2);b.R=P.R;RECTS.push(b.R);b.g.position.x=b.x;b.g.position.z=b.z;
  for(const o of b.g.children)o.visible=false;
  const g=new THREE.Group();g.userData.pkm=1;g.userData.keep=1;b.g.add(g);
  box(g,b.w+.5,.1,b.d+.5,'#d6ccb0',0,-.12,0,{cs:false});
  const m=new THREE.Group();m.scale.setScalar(k);m.position.set(-ct.x*k,-bb.min.y*k,-ct.z*k);g.add(m);
  const kc=[],daun=[];
  PKM.sc.traverse(o=>{if(!o.isMesh)return;const nm=o.material.name,cl='#'+o.material.color.clone().convertLinearToSRGB().getHexString();let nd=o;while(nd.parent&&nd.parent!==PKM.sc)nd=nd.parent;const pt=/^Pintu/.test(nd.name);
    let par=m;if(pt){par=daun.find(q=>q.name===nd.name);if(!par){par=new THREE.Group();par.name=nd.name;par.userData.keep=1;m.add(par);daun.push(par)}}
    else if(/kaca/.test(nm)){const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone(),n=q.attributes.position.count,C=new Float32Array(n*3),c=new THREE.Color(cl);for(let j=0;j<n;j++){C[j*3]=c.r;C[j*3+1]=c.g;C[j*3+2]=c.b}q.setAttribute('color',new THREE.BufferAttribute(C,3));kc.push(q);return}
    const halus=/kaca|tulisan|bunga|tinta|dalam/.test(nm);add(o.geometry,M(cl),par,0,0,0,halus?{edge:false,noink:1,cs:false}:{})});
  if(!PKM.kaca){PKM.kaca=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:gm});PKM.kaca.userData.shared=1}
  if(kc.length){const q=new THREE.Mesh(concatGeo(kc,true),PKM.kaca);q.userData.keep=1;q.receiveShadow=true;m.add(q)}
  /* bendera kain */
  if(!PKM.kain){PKM.kain=kainBendera();PKM.mk=new THREE.MeshToonMaterial({vertexColors:true,side:THREE.DoubleSide,gradientMap:gm});PKM.mk.userData.shared=1}
  const kn=new THREE.Mesh(PKM.kain.geo,PKM.mk);kn.position.set(...PKM.tiang);kn.castShadow=true;kn.userData.keep=1;const tp=new THREE.LineLoop(PKM.kain.tepi,new THREE.LineBasicMaterial({color:'#221a16'}));tp.raycast=()=>{};kn.add(tp);m.add(kn);
  daun.forEach(d=>mergeGroup(d));mergeGroup(g);g.traverse(o=>{if(o.isMesh)o.userData.bid=b.id});
  /* pohon/semak yang ketiban tapak atau menutupi jalan masuk pintu dicabut (pola sama dengan gym 72) */
  if(typeof TREES!=='undefined'){const f=b.ry||0,q=LW(b,0,b.d/2+1),jalan=mkRect(q[0],q[1],2.6,2.2,f),ks=new Set();for(const r of TREES)if(!r.dead&&(dRect(b.R,r.x,r.z)<.45||dRect(jalan,r.x,r.z)<.35)){r.dead=1;ks.add(r.k)}ks.forEach(c=>treeChunk(c))}
  b.top=sz.y*k+.3;const lok=(x,z)=>[(x-ct.x)*k,(z-ct.z)*k];
  const D={b,k,daun,buka:0,lok,V:null};b.pkm=D;b.door=frontOf(b,lok(0,0)[0],.4);
  const j=PKM.siap.findIndex(q=>q.b===b);if(j>=0)PKM.siap[j]=D;else PKM.siap.push(D);pkmJalur(D)}
/* arahkan pengunjung lewat pintu */
function pkmJalur(D){const V=typeof VIS!=='undefined'&&VIS.find(v=>v.b===D.b&&v.c.inside);if(!V)return;D.V=V;const dl=()=>D.b.pkm,W=(x,z)=>{const q=dl().lok(x,z);return LW(D.b,q[0],q[1])};
  /* tempat di dalam gedung (di balik pintu); setelah sampai orangnya tidak terlihat */
  V.c.spots=()=>{const r=[];for(const z of[.2,-.22,-.64])for(const x of[-.2,.2]){const q=dl().lok(x,z);r.push({x:q[0],z:q[1],ry:Math.PI})}return r};
  V.c.path=(b,sp)=>{const muka=W(0,PKM.pz+.45);return[visRoad(muka),muka,W(0,PKM.pz-.1),W(0,PKM.fz+.12),LW(b,sp.x,sp.z)]};
  V.c.every=[3,7];V.c.max=6}
function pkmTik(dt){
  for(const D of PKM.siap){const b=D.b;if(b.kind!=='puskes'||!b.g||!b.g.parent||b.pkm!==D)continue;if(!D.V)pkmJalur(D);
    const f=b.ry||0,c=Math.cos(f),s=Math.sin(f),[dx,dz]=D.lok(0,PKM.fz),[,tz]=D.lok(0,PKM.pz),lt=.12+PKM.lantai*D.k;let dekat=false;
    const cek=(p,naik)=>{const x=p.position.x-b.x,z=p.position.z-b.z,lx=c*x-s*z-dx,lz=s*x+c*z;if(Math.abs(lx)<.6&&lz>dz-.5&&lz<dz+.95)dekat=true;
      if(naik){const di=Math.abs(lx)<.65*D.k&&lz<tz+.22*D.k&&lz>dz-1.6,y=di?(lz>tz?lt*.7:lt):.04;p.position.y+=(y-p.position.y)*Math.min(1,dt*14)}};
    if(D.V)for(const q of D.V.ppl)if(q.p&&q.p.visible&&q.p.parent)cek(q.p,1);
    if(typeof me!=='undefined'&&me&&me.o&&me.o.visible)cek(me.o,0);
    D.buka+=((dekat?1:0)-D.buka)*Math.min(1,dt*7);for(const d of D.daun)d.position.x=(d.name==='PintuKiri'?-1:1)*PKM.lebarBuka*D.buka}
  /* kain: cukup dihitung kalau ada puskesmas yang dekat kamera, maks ±40×/dtk */
  if(PKM.kain&&T-PKM.tkain>.024&&PKM.siap.some(D=>Math.hypot(D.b.x-camera.position.x,D.b.z-camera.position.z)<70)){PKM.tkain=T;PKM.kain.gerak(T)}}
{const b0=build;build=function(b){const r=b0.apply(this,arguments);if(b.kind==='puskes')try{pkmPasang(b)}catch(e){console.warn('[puskesmas]',e)}return r}}
{const dn0=dayNight,EM=new THREE.Color('#ffcf7a');dayNight=function(){const r=dn0.apply(this,arguments);if(PKM.kaca){const o=typeof POOLM!=='undefined'?Math.min(1,POOLM.opacity*1.4):0;PKM.kaca.emissive.copy(EM).multiplyScalar(o*.6)}return r}}
{const x=new XMLHttpRequest();x.open('GET','model/puskesmas.glb');x.responseType='arraybuffer';
  x.onload=()=>{if(!x.response||!x.response.byteLength||(x.status&&x.status!==200)){console.warn('[puskesmas] glb tidak terbaca',x.status);return}
    try{new THREE.GLTFLoader().parse(x.response,'',gl=>{PKM.sc=gl.scene||gl.scenes[0];PKM.sc.updateMatrixWorld(true);B.forEach(b=>{if(b.kind==='puskes')try{pkmPasang(b)}catch(e){console.warn('[puskesmas]',b.name,e)}})},e=>console.warn('[puskesmas] glb',e))}catch(e){console.warn('[puskesmas] glb',e)}};
  x.onerror=()=>console.warn('[puskesmas] glb gagal dibaca');x.send()}
{let t0=T;tween(1e12,()=>{const dt=Math.min(.05,Math.max(0,T-t0));t0=T;try{pkmTik(dt)}catch(e){if(!PKM.err){PKM.err=1;console.warn('[puskesmas] tik',e)}}})}
