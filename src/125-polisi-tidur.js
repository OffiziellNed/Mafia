/* Mafia: Kota Kecil — polisi tidur di jalan pengeliling blok Rumah Warga 1–12.
   Geometri prosedural: GDK.tinggi(x,z) dipakai untuk membentuk gundukan DAN untuk mengangkat/memiringkan kendaraan per as roda.
   Semua kendaraan (warga, motor, bajaj, bus, truk, polisi, ambulans, damkar, mobil pemain) mengerem sebelum gundukan. Titik baru = tambah baris di GDK.L. */
{const PI=Math.PI,TG=.085,PJ=.62,LB=2.5,GDK=window.GDK={pelan:1.05,lewat:0,
 /* [x, z, arah jalan: 'x' atau 'z'] */L:[[4,47.2,'z'],[4,56.6,'z'],[-10,47.2,'z'],[-10,56.6,'z'],[-.4,42,'x'],[-5.6,42,'x'],[-6.4,62,'x'],[.4,62,'x']]};
const hal=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
/* u = searah jalan, v = melintang jalan */
const bentuk=(u,v)=>{const a=Math.abs(u)*2/PJ;if(a>=1)return 0;return TG*hal((1-a)/.72)*hal((LB/2-Math.abs(v))/.2)};
GDK.tinggi=(x,z)=>{for(const[X,Z,k]of GDK.L){const u=k==='x'?x-X:z-Z,v=k==='x'?z-Z:x-X;if(Math.abs(u)<PJ/2&&Math.abs(v)<LB/2)return bentuk(u,v)}return 0};
/*GEO*/GDK.geo=()=>{const P=[],N=[],K=[],nu=14,W={k:new THREE.Color('#f2c23c'),h:new THREE.Color('#33343a'),a:new THREE.Color('#55565c')},nr=(u,v)=>{const e=.01,a=(bentuk(u+e,v)-bentuk(u-e,v))/(2*e),b=(bentuk(u,v+e)-bentuk(u,v-e))/(2*e),l=Math.hypot(a,1,b);return[-a/l,1/l,-b/l]},V=[];
 const SR=.55,B2=LB/2,sr=(v,q)=>Math.max(-B2,Math.min(B2,v+q*SR));for(let i=0;i<=26;i++)V.push(-B2-.375+i*.125);
 for(const[X,Z,k]of GDK.L)for(let j=0;j<V.length-1;j++)for(let i=0;i<nu;i++){const u0=-PJ/2+PJ*i/nu,u1=u0+PJ/nu,q=[[u0,sr(V[j],u0)],[u1,sr(V[j],u1)],[u1,sr(V[j+1],u1)],[u0,sr(V[j+1],u0)]];
  /* belang serong; pinggirnya warna aspal */const tri=T=>{const c=(j>>1)%2?W.k:W.h;if(Math.abs((T[1][0]-T[0][0])*(T[2][1]-T[0][1])-(T[2][0]-T[0][0])*(T[1][1]-T[0][1]))<1e-7)return;
   const f=T.map(([u,v])=>k==='x'?[X+u,.036+bentuk(u,v),Z+v]:[X+v,.036+bentuk(u,v),Z+u]),n=T.map(([u,v])=>{const m=nr(u,v);return k==='x'?m:[m[2],m[1],m[0]]}),ny=(f[1][2]-f[0][2])*(f[2][0]-f[0][0])-(f[1][0]-f[0][0])*(f[2][2]-f[0][2]);
   for(const o of ny>0?[0,1,2]:[0,2,1]){P.push(...f[o]);N.push(...n[o]);K.push(c.r,c.g,c.b)}};tri([q[0],q[1],q[2]]);tri([q[0],q[2],q[3]])}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));return g};/*AKHIR*/
{const mt=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:gm});mt.userData.shared=1;const m=GDK.m=new THREE.Mesh(GDK.geo(),mt);m.name='polisi_tidur';m.receiveShadow=true;m.raycast=()=>{};m.userData.keep=m.userData.noink=1;world.add(m)}
const KT=GDK.L.reduce((r,[x,z])=>[Math.min(r[0],x-7),Math.max(r[1],x+7),Math.min(r[2],z-7),Math.max(r[3],z+7)],[1e9,-1e9,1e9,-1e9]),dkt=p=>p.x>KT[0]&&p.x<KT[1]&&p.z>KT[2]&&p.z<KT[3],as=o=>Math.max(.28,(o.userData.len||2)*.31);
/* batas laju: makin dekat gundukan makin pelan, normal lagi setelah roda belakang lewat */
const batas=GDK.batas=o=>{const p=o.position;if(!dkt(p))return 1e9;const s=Math.sin(o.rotation.y),c=Math.cos(o.rotation.y),j=as(o)+PJ*.42;let r=1e9;
 for(const[X,Z,k]of GDK.L){const dx=X-p.x,dz=Z-p.z,d=dx*s+dz*c;if(Math.abs(k==='x'?dz:dx)>1.7||Math.abs(k==='x'?s:c)<.5||d<-j||d>j+6)continue;r=Math.min(r,GDK.pelan+Math.max(0,d-j)*.95)}return r};
{const v0=vLimit;vLimit=function(a){const l=v0.apply(this,arguments);return a.kind==='p'?l:Math.min(l,batas(a.o))}}
{const s0=stepMovers;stepMovers=function(dt){const L=[];for(const m of movers)if(m.o.userData.wheels){const b=batas(m.o);if(b<m.sp){L.push([m,m.sp]);m.sp=b}}try{return s0.apply(this,arguments)}finally{for(const[m,v]of L)m.sp=v}}}
/* ikut bentuk jalan: tinggi as depan & belakang → badan naik dan mendongak / menunduk */
const pakai=(o,h,x)=>{const U=o.userData,y=o.position.y;if(U.gdN!==undefined&&Math.abs(y-U.gdN)<1e-6)o.position.y=y-U.gdH;U.gdH=h;o.position.y+=h;U.gdN=o.position.y;if(x===undefined)return;if(o.rotation.order!=='YXZ')o.rotation.order='YXZ';o.rotation.x=x},
 lepas=o=>{const U=o.userData;if(U.gdN===undefined)return;if(Math.abs(o.position.y-U.gdN)<1e-6)o.position.y-=U.gdH;delete U.gdN;delete U.gdH;if(U.wheels)o.rotation.x=0};
const roda=o=>{const p=o.position;if(!o.parent||!dkt(p)||o.visible===false){lepas(o);return}const w=as(o),s=Math.sin(o.rotation.y)*w,c=Math.cos(o.rotation.y)*w,a=GDK.tinggi(p.x+s,p.z+c),b=GDK.tinggi(p.x-s,p.z-c),t=GDK.tinggi(p.x,p.z);if(!a&&!b&&!t){lepas(o);return}pakai(o,Math.max((a+b)/2,t-.07),-Math.atan2(a-b,2*w))},
 kaki=o=>{const p=o.position,h=o.parent&&dkt(p)?GDK.tinggi(p.x,p.z):0;if(h&&(o.userData.gdN!==undefined||p.y<.3))pakai(o,h);else lepas(o)};
let err=0;tween(1e12,()=>{if(!VEH)return;try{const dg=new Set();for(const a of agents){if(a.kind==='p'){if(a.st==='out'&&!a.vis&&!(a.qw>0))kaki(a.o);else lepas(a.o)}else{dg.add(a.o);roda(a.o)}}
 for(const o of MOVV)if(!dg.has(o)){dg.add(o);roda(o)}for(const m of movers)if(!dg.has(m.o)){if(m.o.userData.wheels)roda(m.o);else if(m.o.userData.limbs)kaki(m.o)}}catch(e){if(!err){err=1;console.warn('[polisi tidur]',e)}}})}
