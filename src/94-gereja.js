/* Mafia: Kota Kecil — Gereja Bethel dari model/gereja.glb: gereja berongga (bangku, altar, mimbar), menara lonceng, kaca patri; halaman: gazebo, ayunan, taman belakang, parkiran motor.
   - Jemaat naik tangga → pintu mengayun → duduk di bangku, keluar lewat pintu yang sama. Sebagian warga mampir ke gazebo.
   - Kaca patri memakai bahan sendiri (GRJ.kaca) supaya warnanya tetap kelihatan waktu malam; pendarnya dari chjBuat (91).
   - Parkiran motor: aspal bahan jalan raya menyambung ke jalan (node "Aspal" di GLB hanya untuk penampil).
   Koordinat = lokal gereja (depan +z). */
const GRJ={sc:null,b:null,D:null,V:null,gy:-.1,lantai:.24,tz:2.02,kaca:null,lon:null,motor:[]};
function grjPasang(b){if(!GRJ.sc||!b.g||b.gone)return;GRJ.b=b;for(const o of b.g.children)o.visible=false;
  const m=new THREE.Group();m.userData.keep=1;m.position.y=GRJ.gy;b.g.add(m);
  if(!GRJ.kaca){GRJ.kaca=new THREE.MeshBasicMaterial({vertexColors:true});GRJ.kaca.userData.shared=1}
  const k0=PKM.kaca;PKM.kaca=GRJ.kaca;try{glbPasang(GRJ.sc,m,b.id,/tulisan|bunga|lampu|marka|karpet|kertas/)}finally{PKM.kaca=k0}
  const daun=[-1,1].map(s=>glbPintu(GRJ.sc,s<0?'PintuKiri':'PintuKanan',m,s*.395,GRJ.tz,b.id));GRJ.lon=glbPintu(GRJ.sc,'Lonceng',m,0,1.4,b.id);
  for(const[x,y,z,w,d]of[[3.35,.2,1.98,2.6,2.6],[0,.13,2.9,2.6,1.8],[-.45,.12,-3.5,2.2,2],[2.9,.12,.6,2.4,2.4]])kolamCahaya(m,x,y,z,w,d);
  b.w=3.2;b.d=3.6;const i=RECTS.indexOf(b.R);if(i>=0)RECTS.splice(i,1);b.R=mkRect(b.x,b.z,3.5,4.6,b.ry||0);RECTS.push(b.R);b.top=7.4;b.door=LW(b,0,3);GRJ.D={daun,buka:0};
  if(!GRJ.lot)grjParkir(b);grjJemaat(b)}
function grjParkir(b){const u=[-.664,.747],n=[-.747,-.664],P=[[-1.95,-1.22],[-1.95,1.05],[-3.5,1.05]],q=(a,c,e)=>{for(let i=1;i<=6;i++){const t=i/6,s=1-t;P.push([s*s*a[0]+2*s*t*c[0]+t*t*e[0],s*s*a[1]+2*s*t*c[1]+t*t*e[1]])}};
  /* apron: dari petak menembus trotoar sampai badan jalan, sudutnya melebar */
  const J=(p,k,s)=>[p[0]+n[0]*k+u[0]*s,p[1]+n[1]*k+u[1]*s],A=[-3.5,.62],C=[-3.3,-.8];
  P.push(A);q(J(A,1.35,0),J(A,1.95,0),J(A,2.2,.55));P.push(J(A,2.5,.55),J(C,1.7,-.55));P.push(J(C,1.35,-.55));q(J(C,1.35,-.55),J(C,1.05,0),J(C,.45,0));P.push([-2.95,-1.22]);
  const W=P.map(p=>LW(b,p[0],p[1])),sh=new THREE.Shape(W.map(p=>new THREE.Vector2(p[0],-p[1]))),m=new THREE.Mesh(new THREE.ShapeGeometry(sh),M2('#7b766f'));m.rotation.x=-Math.PI/2;m.position.y=.031;m.receiveShadow=true;m.raycast=()=>{};m.userData.keep=m.userData.noink=1;world.add(m);GRJ.lot=m;
  for(let i=0;i<4;i++){const v=parkedMotor(),p=LW(b,-2.62,-.84+i*.52);v.position.set(p[0],.04,p[1]);v.rotation.y=(b.ry||0)-Math.PI/2+(Math.random()-.5)*.12;v.scale.multiplyScalar(.92);world.add(v);GRJ.motor.push(v)}}
function grjJemaat(b){if(GRJ.V||typeof visLoop!=='function')return;const S=[];for(let r=0;r<4;r++)for(const s of[-1,1])for(const x of[.52,1.08])S.push({x:s*x,z:-.6+r*.46,ry:Math.PI});
  const ibadah=()=>inH(8,11)||inH(17,20);
  visLoop(b,{seats:()=>S,path:(b,sp)=>{const muka=LW(b,.2,3.35);return[visRoad(muka),muka,LW(b,0,GRJ.tz+.75),LW(b,0,GRJ.tz+.05),LW(b,0,1.3),LW(b,0,sp.z),LW(b,sp.x,sp.z)]},
    every:[3,7],max:()=>ibadah()?12:5,when:()=>inH(7,20),stay:[35,80],y:.09,spawn:()=>person(),
    say:()=>['Selamat pagi, Pak Pendeta','Lagunya nomor berapa?','Geser sedikit ya','Puji Tuhan','Sst, sudah mulai','Damai sejahtera']});GRJ.V=VIS[VIS.length-1];
  /* gazebo: teh & kopi */
  visLoop(b,{spots:()=>[{x:2.98,z:2.3,ry:2.4},{x:3.7,z:2.3,ry:-2.4},{x:3.35,z:2.42,ry:Math.PI}],path:(b,sp)=>{const a=LW(b,2.42,3.05);return[visRoad(LW(b,1.4,3.4)),LW(b,1.75,3.0),LW(b,2.42,2.62),LW(b,sp.x,sp.z)]},
    every:[8,16],max:3,when:()=>inH(8,20),stay:[20,45],y:.1,say:()=>['Kopinya masih hangat','Kuenya buatan siapa ini?','Minggu depan kerja bakti ya','Tehnya manis pas'] })
  /* pendeta di mimbar */
  if(!GRJ.pendeta){const p=person({shirt:'#26242b',pants:'#26242b',type:.45});if(typeof kgNpcGanti==='function')kgNpcGanti(p,'mafia');const P=LW(b,-.95,-1.72);p.position.set(P[0],.34,P[1]);p.rotation.y=b.ry||0;world.add(p);GRJ.pendeta=p}}
function grjTinggi(lx,lz){if(Math.abs(lx)>1.45||lz<-2.2)return .04;const t=lz-GRJ.tz;return t>.56?.04:(t>.385?.06:t>.235?.12:t>.085?.18:GRJ.lantai)+GRJ.gy+.12}
function grjTik(dt){const b=GRJ.b,D=GRJ.D;if(!b||!D||!b.g||!b.g.parent)return;const f=b.ry||0,c=Math.cos(f),s=Math.sin(f);let dekat=false;
  const cek=(p,naik)=>{const x=p.position.x-b.x,z=p.position.z-b.z,lx=c*x-s*z,lz=s*x+c*z;if(Math.abs(lx)<.65&&lz>GRJ.tz-.6&&lz<GRJ.tz+1.15)dekat=true;if(naik)p.position.y+=(grjTinggi(lx,lz)-p.position.y)*Math.min(1,dt*12)};
  if(GRJ.V)for(const q of GRJ.V.ppl)if(q.p&&q.p.parent&&q.st!=='stay')cek(q.p,1);if(typeof me!=='undefined'&&me&&me.o&&me.o.visible)cek(me.o,0);
  D.buka+=((dekat?1:0)-D.buka)*Math.min(1,dt*6);D.daun[0].rotation.y=-1.65*D.buka;D.daun[1].rotation.y=1.65*D.buka;
  /* lonceng berdentang di awal jam ibadah, selebihnya diam */
  if(GRJ.lon){const on=inH(8,8.6)||inH(12,12.3)||inH(17,17.6);GRJ.ay=(GRJ.ay||0)+((on?1:0)-(GRJ.ay||0))*Math.min(1,dt*1.5);const r=Math.sin(T*3.2)*.5*GRJ.ay,h=4.25;GRJ.lon.rotation.z=r;GRJ.lon.position.x=h*Math.sin(r);GRJ.lon.position.y=h-h*Math.cos(r)}
  if(GRJ.pendeta){const L=GRJ.pendeta.userData.limbs;if(L){L.aL.rotation.x=-.9+Math.sin(T*1.3)*.25;L.aR.rotation.x=-.7+Math.sin(T*.9+1)*.35}}}
{const b0=build;build=function(b){const r=b0.apply(this,arguments);if(b.kind==='gereja')try{grjPasang(b)}catch(e){console.warn('[gereja]',e)}return r}}
{const dn0=dayNight;dayNight=function(){const r=dn0.apply(this,arguments);if(GRJ.kaca){const o=Math.min(1,POOLM.opacity*1.6);GRJ.kaca.color.setScalar(.86+.14*o);
  if(o>.02&&CHJ.m&&!GRJ.pendar&&GRJ.b){GRJ.pendar=1;const L=[];GRJ.b.g.traverse(k=>{if(k.isMesh&&k.material===GRJ.kaca&&!k.userData.chj)L.push(k)});L.forEach(chjBuat)}}return r}}
glbMuat('gereja.glb',sc=>{GRJ.sc=sc;const b=B.find(b=>b.kind==='gereja');if(b)grjPasang(b)});
{let t0=T;tween(1e12,()=>{const dt=Math.min(.05,Math.max(0,T-t0));t0=T;try{grjTik(dt)}catch(e){if(!GRJ.err){GRJ.err=1;console.warn('[gereja] tik',e)}}})}
