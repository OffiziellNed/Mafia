/* Mafia: Kota Kecil — kapal milik Pasar Ikan Tanjung (model/kapal-pasar-ikan.glb) & titipan hasil laut di boks dermaga Kampung Nelayan.
   Sehari-hari kapal bersandar di sisi kanan dermaga pasar (159). Sore: dua nelayan jalan ke kapal membawa keranjang kosong, berlayar,
   merapat di Kampung Nelayan (160) sebelum 17.00, lalu tepat 17.00 satu orang turun: periksa boks (158) → ada isi: dioper ke teman di kapal,
   kosong: mengeluh → ambil hasil sehari di Usaha Ikan Asin → pulang → berdua mengangkat keranjang ke pasar.
   STORAN.simpan('ikan',3)   tambah isi boks (jenis: ikan, udang, kepiting; daftar & harga jual pemain menyusul di STORAN.jenis)
   STORAN.ada() / STORAN.ambil()   jumlah isi / kosongkan & kembalikan isinya.   KPI.mulai() = berangkat sekarang (uji). */
const STORAN=window.STORAN={jenis:{ikan:{nama:'Ikan segar',harga:0},udang:{nama:'Udang',harga:0},kepiting:{nama:'Kepiting',harga:0}},bentuk:{},saatDiambil:null};
const KPI=window.KPI={b:null,siap:0,tahap:'',log:[],kr:[],hari:-1,G:null,N:null};
{const PI=Math.PI,H=PI/2,n={edge:false},DY=.22,A=DOK.alat,{mulus,lengan}=A,JT=17,JB=13.5,JL=14.4;/* JB..JL = boleh berangkat */
/* ---------- bentuk hasil laut: satu tumpukan = satu mesh ---------- */
function tumpuk(j,N,lx,lz){const g=new THREE.Group(),r=(i,k)=>{const q=Math.sin(i*12.9898+k*78.233)*43758.5453;return q-Math.floor(q)};for(let i=0;i<N;i++){const x=(r(i,1)-.5)*lx,z=(r(i,2)-.5)*lz,y=.018+(i/N)*.05,a=r(i,3)*6.28,q=new THREE.Group();q.position.set(x,y,z);q.rotation.y=a;g.add(q);
  if(j==='udang'){const c=i%3?'#f08a6c':'#ee9f7e';add(new THREE.TorusGeometry(.032,.012,6,8,3.6),c,q,0,0,0,{rx:H,edge:false});const t=add(CONE(.018,.03,4),'#d6705a',q,.03,0,-.012,n);t.rotation.z=-H}
  else if(j==='kepiting'){const b=add(SPH(.042,8),i%2?'#d23b38':'#c4553b',q,0,.012,0,n);b.scale.set(1.25,.55,.95);for(const s of[-1,1]){for(let k=0;k<3;k++){const l=box(q,.045,.008,.008,'#a84430',s*.06,.004,-.022+k*.02,n);l.rotation.z=-s*.5}const c=add(SPH(.019,6),'#e0553f',q,s*.052,.012,.045,n);c.scale.z=1.5}}
  else if(j==='asin'){const b=box(q,.05,.012,.13,i%3?'#e9dfc4':'#c9a877',0,0,0,n);b.rotation.z=(r(i,5)-.5)*.3;const e=add(CONE(.026,.04,4),'#c9a877',q,0,.006,-.08,n);e.rotation.x=H;e.scale.z=.35}
  else{const b=add(SPH(.04,8),['#9fb6c4','#e58a5a','#c9d6dd'][i%3],q,0,0,0,n);b.scale.set(.5,.6,1.75);const e=add(CONE(.03,.045,4),['#8fa3ad','#cf7022','#9fb6c4'][i%3],q,0,0,-.08,n);e.rotation.x=H;e.scale.z=.4}}
 g.userData.inkAll=1;mergeGroup(g);g.userData.keep=1;g.visible=false;return g}
const JN=['ikan','udang','kepiting'];
/* isi di dalam boks */JN.forEach((j,i)=>{const g=tumpuk(j,11,.19,.27);g.position.set((i-1)*.225,0,0);BOKS.isi.add(g);STORAN.bentuk[j]=g});
const stok=()=>S.boks&&typeof S.boks==='object'?S.boks:(S.boks={});
STORAN.ada=j=>{const s=stok();return j?s[j]||0:JN.reduce((a,k)=>a+(s[k]||0),0)};
STORAN.simpan=(j,q=1)=>{if(!STORAN.jenis[j]||!(q>0))return 0;const s=stok();s[j]=(s[j]||0)+q;STORAN.segar();return s[j]};
STORAN.ambil=()=>{const s=Object.assign({},stok());S.boks={};STORAN.segar();if(STORAN.saatDiambil)try{STORAN.saatDiambil(s)}catch(e){console.warn('[storan]',e)}return s};
STORAN.segar=()=>{for(const j of JN)STORAN.bentuk[j].visible=STORAN.ada(j)>0};
/* ---------- dua keranjang ---------- */
for(let i=0;i<2;i++){const k=A.keranjang();k.jn={ikan:k.isi};for(const j of['udang','kepiting','asin']){const g=tumpuk(j,13,.27,.15);g.position.y=.085;k.add(g);k.jn[j]=g}k.muat=L=>{for(const j in k.jn)k.jn[j].visible=L.includes(j)};k.ada=()=>Object.values(k.jn).some(g=>g.visible);k.muat([]);KPI.kr.push(k)}
/* ---------- tempat ---------- */
const PS={x:65,z:6.46,ry:-H,y:.15,ik:[[63.2,.22,5.38],[66.7,.22,5.38]]},KM={x:DKN.tambat.x,z:DKN.tambat.z,ry:0,y:.344,ik:[DKN.tonggak[2],DKN.tonggak[0]]};
const GZ=.61,turunDi=D=>D===PS?[D.x-GZ,5.18]:[53.02,D.z+GZ];/* tempat berdiri di dermaga depan bukaan lambung */
const DIAM=[[54.06,8.72,2.9],[54.02,9.34,.15]],KRJ=[[53.98,8.16],[54.42,9.02]];
const yK=(x,z)=>x>51.8?.344:x>44.48&&Math.abs(z-74.83)<.55?(x<45?.05:x<47?.05+(x-45)/2*.33:.38)-.036:x>43.35&&x<44.45&&z<80.7?.012:-.026;
const b=KPI.b=new THREE.Group();b.userData.keep=1;b.name='kapal_pasar_ikan';b.rotation.order='YXZ';
const catat=s=>{KPI.tahap=s;KPI.log.push([+T.toFixed(1),+HOUR.toFixed(2),s]);if(KPI.log.length>60)KPI.log.shift()};
/* ---------- orang ---------- */
const orang=()=>{const p=boatman(b,DY,0);b.remove(p);rest(p);return p};
const taruhLokal=(p,x,z,ry)=>{if(p.parent)p.parent.remove(p);PTI.jl.delete(p);b.add(p);p.position.set(x,DY,z);p.rotation.set(0,ry,0);p.userData.kmp=0};
const putar=(p,h,cb,t=.35)=>{const r=p.rotation.y,d=Math.atan2(Math.sin(h-r),Math.cos(h-r));tween(Math.max(.05,t*Math.min(1,Math.abs(d)/1.2)),u=>{p.rotation.y=r+d*mulus(u)},cb)};
const tegak=p=>{const L=p.userData.limbs;L.body.rotation.set(0,0,0);L.lL.rotation.x=L.lR.rotation.x=0;if(!p.userData.bawa){L.aL.rotation.set(0,0,0);L.aR.rotation.set(0,0,0)}};
/* berjalan di geladak (koordinat kapal) */
function geladak(p,P,cb,sp=.95){let i=0;const maju=()=>{if(i>=P.length){tegak(p);cb&&cb();return}const[x,z]=P[i++],x0=p.position.x,z0=p.position.z,d=Math.hypot(x-x0,z-z0);if(d<.03){maju();return}putar(p,Math.atan2(x-x0,z-z0),()=>{let t0=T,ph=0;tween(d/sp,u=>{p.position.x=x0+(x-x0)*u;p.position.z=z0+(z-z0)*u;const dt=T-t0;t0=T;ph=walkAnim(p,ph,sp,Math.min(.05,dt))},maju)},.25)};maju()}
/* berjalan di darat; jalur 3 titik dibelah karena 108 membelokkannya */
function darat(p,P,cb,sp=1.25){const L=[[p.position.x,p.position.z],...P];if(L.length===3)L.splice(1,0,[(L[0][0]+L[1][0])/2,(L[0][1]+L[1][1])/2]);putar(p,Math.atan2(L[1][0]-L[0][0],L[1][1]-L[0][1]),()=>mover(p,L,sp,0,()=>{tegak(p);cb&&cb()}))}
function turun(p,D,cb){b.updateWorldMatrix(true,false);const w=b.localToWorld(p.position.clone()),h=b.rotation.y+p.rotation.y,[x,z]=turunDi(D);b.remove(p);world.add(p);p.position.copy(w);p.rotation.set(0,h,0);p.userData.kmp=0;A.loncat(p,[x,D.y,z],D===PS?PI:-H,()=>{if(D===PS)PTI.jl.add(p);else p.userData.kmp=1;cb&&cb()})}
function naik(p,cb){const D=KPI.di,T0=new THREE.Vector3(-.46,DY,GZ);b.updateWorldMatrix(true,false);const w=b.localToWorld(T0.clone());PTI.jl.delete(p);p.userData.kmp=0;A.loncat(p,[w.x,w.y,w.z],b.rotation.y+H,()=>{b.updateWorldMatrix(true,false);const l=b.worldToLocal(p.position.clone());world.remove(p);b.add(p);p.position.copy(l);p.rotation.set(0,H,0);tween(.3,u=>{p.position.lerpVectors(l,T0,mulus(u))},cb)})}
/* ---------- keranjang: pegang, taruh, oper ---------- */
const DP=[0,.61,.31],_v=new THREE.Vector3(),_w=new THREE.Vector3(),_q=new THREE.Quaternion();
const pindah=(k,ke)=>{/* ganti induk tanpa loncat */k.updateWorldMatrix(true,false);ke.updateWorldMatrix(true,false);ke.attach(k)};
const pegang=(p,k)=>{if(k.parent!==p)pindah(k,p);p.userData.bawa=1;p.userData.krj=k};
const keTitik=(k,sec,f,cb)=>{/* f() = titik & putaran tujuan di koordinat induk */const p0=k.position.clone(),q0=k.quaternion.clone(),s0=k.scale.x,e=f();_q.setFromEuler(new THREE.Euler(0,e[3],0));const q1=_q.clone();tween(sec,u=>{const m=mulus(u);k.position.set(p0.x+(e[0]-p0.x)*m,p0.y+(e[1]-p0.y)*m+Math.sin(u*PI)*.05,p0.z+(e[2]-p0.z)*m);k.quaternion.copy(q0).slerp(q1,m);k.scale.setScalar(s0+(e[4]-s0)*m)},cb)};
const jongkok=(p,sec,f,cb)=>{const L=p.userData.limbs;let d=0;tween(sec,u=>{L.body.rotation.x=.62*Math.sin(u*PI);if(u>.5&&!d){d=1;f()}},()=>{L.body.rotation.x=0;cb&&cb()})};
function angkat(p,k,cb){const L=p.userData.limbs;tween(.5,u=>{L.body.rotation.x=.6*mulus(u);lengan(p,-.9*mulus(u))},()=>{pegang(p,k);keTitik(k,.7,()=>[...DP,0,1/p.scale.x]);tween(.7,u=>{L.body.rotation.x=.6*(1-mulus(u));lengan(p,-.9-.22*mulus(u))},()=>{L.body.rotation.x=0;cb&&cb()})})}
/* T = titik di koordinat induk baru */
function letak(p,k,induk,x,y,z,ry,cb){const L=p.userData.limbs;tween(.55,u=>{L.body.rotation.x=.55*mulus(u);lengan(p,-1.12+.25*mulus(u))},()=>{pindah(k,induk);p.userData.bawa=0;p.userData.krj=null;keTitik(k,.35,()=>[x,y,z,ry,1]);tween(.5,u=>{L.body.rotation.x=.55*(1-mulus(u));const a=-.87*(1-mulus(u));L.aL.rotation.set(a,0,0);L.aR.rotation.set(a,0,0)},()=>{tegak(p);cb&&cb()})})}
/* oper dari tangan ke tangan */
function oper(p,q,k,cb){const Lp=p.userData.limbs;tween(.45,u=>{lengan(q,-1.12*mulus(u));Lp.body.rotation.x=.22*mulus(u);q.userData.limbs.body.rotation.x=.2*mulus(u)},()=>{p.userData.bawa=0;p.userData.krj=null;pegang(q,k);keTitik(k,.75,()=>[...DP,0,1/q.scale.x]);tween(.75,u=>{const m=mulus(u),a=-1.12*(1-m);Lp.aL.rotation.set(a,0,0);Lp.aR.rotation.set(a,0,0);Lp.body.rotation.x=.22*(1-m);q.userData.limbs.body.rotation.x=.2*(1-m)},()=>{tegak(p);q.userData.limbs.body.rotation.x=0;cb&&cb()})})}
const SL=[[.32,DY+.02,.27],[.32,DY+.02,.75]],depanSL=i=>[-.06,SL[i][2]];
const simpanKapal=(p,k,i,cb)=>geladak(p,[depanSL(i)],()=>putar(p,H,()=>letak(p,k,b,...SL[i],H,cb)));
const ambilKapal=(p,k,i,cb)=>geladak(p,[depanSL(i)],()=>putar(p,H,()=>angkat(p,k,cb)));
const keBukaan=(p,h,cb)=>geladak(p,[[-.46,GZ]],()=>putar(p,h,cb));
/* ---------- tali tambat ---------- */
const TL=[0,1].map(i=>{const m=new THREE.Mesh(CYL(.014,.014,1,6),MP('#e2cfa0'));m.visible=false;m.raycast=()=>{};m.userData.keep=m.userData.noink=1;world.add(m);return{m,k:0,lk:i?[-.68,.62,-2.0]:[-.5,.74,1.95]}}),_u=new THREE.Vector3(0,1,0);
function tali(dt){TL.forEach((t,i)=>{const mau=KPI.tambat?1:0;t.k+=(mau-t.k)*Math.min(1,dt*3.2);if(Math.abs(mau-t.k)<.01)t.k=mau;const D=KPI.di;if(t.k<.03||!D){t.m.visible=false;return}_v.set(...D.ik[i]);_w.set(...t.lk);b.localToWorld(_w);_w.lerp(_v,1-t.k);const l=_v.distanceTo(_w);t.m.visible=l>.05;t.m.position.copy(_v).add(_w).multiplyScalar(.5);t.m.scale.y=l;t.m.quaternion.setFromUnitVectors(_u,_w.sub(_v).normalize())})}
/* ---------- berlayar: ikuti rute sambil memperkirakan gerak semua kapal lain, pilih belokan & laju yang paling aman ---------- */
const BTS=[[-60,72],[13,72],[17,75.5],[28,75.5],[33,70],[44,68],[58,66],[62,60],[66,54.6],[120,54]],tepi=z=>{for(let i=1;i<BTS.length;i++)if(z<=BTS[i][0]){const a=BTS[i-1],c=BTS[i];return a[1]+(c[1]-a[1])*(z-a[0])/(c[0]-a[0])}return 54};
const UKR={motor:[1.7,.95],jukung:[1.1,.6],kargo:[4.4,1.9]},BR=[-1.75,0,1.75],RK=1.02,kotak=new THREE.Box3(),_s=new THREE.Vector3();
function ukur(o){const U=o.userData;if(U.kpU)return U.kpU;let r=UKR[U.btype];if(!r&&U.prh==='perahu-nelayan')r=[1.1,1];if(!r&&U.prh==='lomba')r=[1.1,.8];if(!r){const ry=o.rotation.y;o.rotation.y=0;o.updateWorldMatrix(true,true);kotak.setFromObject(o).getSize(_s);o.rotation.y=ry;o.updateWorldMatrix(true,true);if(_s.x>16||_s.z>16||_s.x<.05)r=[0,0];else{const lb=Math.min(_s.x,_s.z)/2,pj=Math.max(_s.x,_s.z)/2;r=[Math.max(0,pj-lb),Math.max(.5,lb)]}}return U.kpU=r}
const LN=new Map();
/* daftar benda di laut + kecepatan & belokannya */
function lihat(dt){const R=[];for(const o of world.children){if(o===b||o.isMesh||o.isLight||o.isLine||o.isPoints||o.isInstancedMesh||!o.visible||!o.children.length||o.userData.limbs)continue;const P=o.position;if(P.x<53.6||P.x>130||P.z<-40||P.z>110||P.y>3.2||P.y<-4||o===DKN.g||o===BOKS.g)continue;const u=ukur(o);if(!u[1])continue;
  let q=LN.get(o);if(!q){q={x:P.x,z:P.z,vx:0,vz:0,w:0,t:T};LN.set(o,q)}const e=T-q.t;if(e>.04){let vx=(P.x-q.x)/e,vz=(P.z-q.z)/e;if(Math.hypot(vx,vz)>14){vx=vz=0}const a0=Math.atan2(q.vx,q.vz),a1=Math.atan2(vx,vz),v=Math.hypot(vx,vz);q.w=v>.15&&Math.hypot(q.vx,q.vz)>.15?q.w*.6+.4*Math.max(-.5,Math.min(.5,Math.atan2(Math.sin(a1-a0),Math.cos(a1-a0))/e)):0;q.vx=vx;q.vz=vz;q.x=P.x;q.z=P.z;q.t=T}
  const d=Math.hypot(P.x-b.position.x,P.z-b.position.z),v=Math.hypot(q.vx,q.vz);if(d<16+v*7)R.push({o,q,u,v,ry:o.rotation.y})}return R}
/* posisi benda t detik lagi (melengkung sesuai belokannya) */
const nanti=(r,t)=>{const{q}=r,a=Math.atan2(q.vx,q.vz),w=q.w;if(Math.abs(w)<.02)return[q.x+q.vx*t,q.z+q.vz*t,r.ry];const R=r.v/w;return[q.x+R*(-Math.cos(a+w*t)+Math.cos(a)),q.z+R*(Math.sin(a+w*t)-Math.sin(a)),r.ry+w*t]};
/* jarak bebas kapal kita (x,z,h) ke benda r di (ox,oz,oh) */
function sela(x,z,h,r,o){const dx=o[0]-x,dz=o[1]-z,d=dx*dx+dz*dz,j=5.8+r.u[0]+r.u[1];if(d>j*j)return 3;let m=9;const s=Math.sin(h),c=Math.cos(h),os=Math.sin(o[2]),oc=Math.cos(o[2]),l=r.u[0];for(const k of BR)for(const e of l>.3?[-l,0,l]:[0]){const X=dx+os*e-s*k,Z=dz+oc*e-c*k,q=Math.sqrt(X*X+Z*Z)-RK-r.u[1];if(q<m)m=q}return m}
function berlayar(P,o,cb){const J=A.jalur(P);KPI.N={J,o,cb,s:0,v:o.v0||0,w:0,wT:0,vT:0,t:0,dekat:99}}
function kemudi(dt){const N=KPI.N;if(!N)return;const{J,o}=N,p=b.position;let h=b.rotation.y;
 /* kemajuan di rute */{let m=1e9,k=N.s;for(let s=N.s;s<Math.min(J.len,N.s+5);s+=.4){const q=ttk(J,s),d=Math.hypot(q[0]-p.x,q[1]-p.z);if(d<m){m=d;k=s}}N.s=k}
 const sisa=J.len-N.s,hent=o.tahan&&o.tahan();let vc=o.laju(sisa);if(o.ujung)vc=Math.min(vc,.5+sisa*.3);
 if(T>=N.t){N.t=T+.25;const L=N.L=lihat(),pj=Math.max(6,vc*6.5),g=ttk(J,Math.min(J.len,N.s+pj)),g1=ttk(J,Math.min(J.len,N.s+pj*.45)),tg=hent&&sisa<2.5;N.mac=N.v<.5&&!tg?Math.min(8,(N.mac||0)+.25):Math.max(0,(N.mac||0)-.5);const lb=2.3-Math.min(1.5,N.mac*.25),hb=.7-Math.min(.35,N.mac*.07);let best=1e9,bw=0,bv=0,bc=9;
  for(const f of tg?[0]:[1,.7,.4,0])for(let i=-6;i<=6;i++){const w=i*.085*(f<.2?0:1);if(f<.2&&i&&!tg)continue;const v=vc*f;let x=p.x,z=p.z,a=h,vv=N.v,ww=N.w,c=9,tc=9,d1=9e9;for(let t=.5;t<=7.01;t+=.5){ww+=Math.max(-.16,Math.min(.16,w-ww));vv+=Math.max(-.4,Math.min(.22,v-vv));a+=ww*.5;x+=Math.sin(a)*vv*.5;z+=Math.cos(a)*vv*.5;let e=(x-tepi(z))-.9;if(e<1.2)e=e*.8;else e=9;for(const r of L){const q=sela(x,z,a,r,nanti(r,t));if(q<e)e=q}if(e<c){c=e;tc=t}const q1=Math.hypot(g1[0]-x,g1[1]-z);if(q1<d1)d1=q1}
    const dg=Math.hypot(g[0]-x,g[1]-z),ag=Math.atan2(g[0]-x,g[1]-z),ea=dg<2?0:Math.abs(Math.atan2(Math.sin(ag-a),Math.cos(ag-a)));let C=dg+d1*.5+ea*1.6+Math.abs(w-N.w)*3+(f?0:1.5+N.mac);if(c<hb)C+=400*(1.1-tc/8)+(hb-c)*60;else if(c<lb)C+=(lb-c)*7;if(C<best){best=C;bw=w;bv=v;bc=c}}
  N.wT=bw;N.vT=tg?0:bv;N.c=bc}
 N.w+=Math.max(-.3*dt,Math.min(.3*dt,N.wT*Math.min(1,.25+N.v)-N.w));N.v+=Math.max(-.8*dt,Math.min(.42*dt,N.vT-N.v));if(N.v<0)N.v=0;h+=N.w*dt;b.rotation.y=h;p.x+=Math.sin(h)*N.v*dt;p.z+=Math.cos(h)*N.v*dt;
 wakeFor(b,KPI.wk,dt,.28+.2*Math.min(1,N.v/2));
 if(!hent&&(sisa<.9||Math.hypot(J.P[J.P.length-1][0]-p.x,J.P[J.P.length-1][1]-p.z)<1.4)){KPI.N=null;N.cb(N.v)}}
const ttk=(J,s)=>{let a=0,c=J.S.length-1;while(c-a>1){const m=(a+c)>>1;if(J.S[m]<=s)a=m;else c=m}const t=Math.min(1,Math.max(0,(s-J.S[a])/((J.S[c]-J.S[a])||1)));return[J.P[a][0]+(J.P[c][0]-J.P[a][0])*t,J.P[a][1]+(J.P[c][1]-J.P[a][1])*t]};
const titikM=(m,s)=>{s=Math.min(m.len,s);let a=0,c=m.cum.length-1;while(c-a>1){const k=(a+c)>>1;if(m.cum[k]<=s)a=k;else c=k}const t=(s-m.cum[a])/((m.cum[c]-m.cum[a])||1),p=m.pts[a],q=m.pts[c]||p;return[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]};
/* kapal lain ikut memberi jalan: yang berputar melambat, sampan menyingkir */
function beriJalan(dt){if(!KPI.N&&!KPI.G)return;npcBoatT=Math.max(npcBoatT,4);const p=b.position,h=b.rotation.y,v=KPI.N?KPI.N.v:0,fx=Math.sin(h)*v,fz=Math.cos(h)*v;for(const q of boats){const o=q.userData.orb;if(!o||!q.visible)continue;let m=9;const sg=o.w*o.r;for(let t=0;t<=4;t+=.5){const a=o.a+o.w*t,d=Math.hypot(o.cx+Math.cos(a)*o.r-p.x-fx*t,o.cz+Math.sin(a)*o.r-p.z-fz*t);if(d<m)m=d}const mau=m<4.6?1:0;q.userData.kpR=(q.userData.kpR||0)+(mau-(q.userData.kpR||0))*Math.min(1,dt*1.6);o.a-=dt*o.w*q.userData.kpR*.95}
 /* perahu/speedboat yang sedang menempuh jalur: mengerem dulu kalau bakal berpapasan terlalu dekat */for(const m of movers){const U=m.o.userData,P=m.o.position;if(U.limbs||U.wheels||P.x<55||P.y>3||m.o.parent!==world)continue;const d0=Math.hypot(P.x-p.x,P.z-p.z);if(d0>m.sp*3.2+9){m.kpR=0;continue}let l=9;for(let t=.3;t<=3;t+=.3){const q=titikM(m,m.s+m.sp*t),d=Math.hypot(q[0]-p.x-fx*t,q[1]-p.z-fz*t);if(d<l)l=d}const mau=l<4.4&&l<d0-.05?1:0;m.kpR=(m.kpR||0)+(mau-(m.kpR||0))*Math.min(1,dt*3.5);m.s=Math.max(0,m.s-dt*m.sp*m.kpR*.97)}
 for(const s of SAMP){const P=s.b.position,dx=P.x-p.x,dz=P.z-p.z,d=Math.hypot(dx,dz);/* jala & pancing diangkat dulu sebelum kapal lewat */if(d<10&&s.st!=='row'&&s.b.visible){sampEnd(s);s.st='row';s.tgt=sampPick(s)}if(d<5.2&&d>.01&&s.b.visible){const k=Math.min(1.5,(5.2-d)*.8)*dt;P.x=Math.max(tepi(P.z)-6,P.x+dx/d*k);P.z+=dz/d*k}}}
/* jalur pasti di dekat dermaga (mesin gerak sama dengan kapal nelayan, 159) */
const lajuP=(P,o,cb)=>{KPI.G={b,J:A.jalur(P),o,cb,s:0,v:o.v0||0}};
/* ---------- rutinitas ---------- */
const sampai=(f,cb)=>{const c=()=>f()?cb():wait(.25,c);c()};
const KERING=()=>{const A_=KDP.A['Usaha Ikan Asin'];return A_&&A_.org&&A_.org[0]};
const obrol=(L,cb,jd=2.1)=>{L.forEach(([p,s],i)=>wait(.2+i*jd,()=>{if(p&&s)bubble(p,s,jd-.15);const l=p&&p.userData.limbs;if(l&&!p.userData.bawa&&i%2)tween(1.1,u=>{l.aR.rotation.x=-.9*Math.sin(u*PI)})}));wait(.3+L.length*jd,cb)};
function mulai(){if(KPI.tahap!=='santai')return false;const[p,q]=KPI.org,[k1,k2]=KPI.kr;KPI.hari=S.day;catat('siap-siap');DOK.kunci=1;p.visible=q.visible=true;bubble(p,pick(['Ayo, jemput setoran kampung','Udah sore, berangkat yuk','Jam lima harus sudah sampai']),2);
 const R=[[54.4,7.7],[54.42,6.5],[53.95,5.6],[54.1,4.92],[57.4,5.0]];let n=0;const sudah=()=>{if(++n===2)lepas()};
 putar(p,Math.atan2(k1.position.x-p.position.x,k1.position.z-p.position.z),()=>angkat(p,k1,()=>darat(p,[...R,[63.6,5.05],turunDi(PS)],()=>putar(p,0,()=>naik(p,()=>simpanKapal(p,k1,0,()=>geladak(p,[[-.35,.5],[-.35,1.28]],()=>{putar(p,0);sudah()})))))));
 wait(1.6,()=>{bubble(q,'Siap. Keranjang jangan lupa',1.8);putar(q,Math.atan2(k2.position.x-q.position.x,k2.position.z-q.position.z),()=>angkat(q,k2,()=>wait(1.2,()=>darat(q,[...R,[62.6,5.0]],()=>sampai(()=>p.parent===b&&p.position.z>1.1,()=>darat(q,[[63.5,5.1],turunDi(PS)],()=>putar(q,0,()=>naik(q,()=>simpanKapal(q,k2,1,()=>keKemudi(q,sudah))))))))))})}
const keKemudi=(q,cb)=>geladak(q,[[-.3,.1],[-.64,-.3],[-.62,-1.2],[-.3,-1.27],[0,-1.44]],()=>putar(q,0,()=>{q.userData.mudi=1;cb&&cb()}));
const dariKemudi=(q,cb)=>{q.userData.mudi=0;tegak(q);geladak(q,[[-.3,-1.27],[-.62,-1.2],[-.64,-.3],[-.3,.1]],cb)};
function lepas(){catat('lepas tali');KPI.tambat=0;sampai(()=>!DOK.gerak,()=>wait(1.1,()=>{catat('mundur');const E=[77.4,PS.z-3.7];lajuP([[PS.x,PS.z],...A.lurus([PS.x,PS.z],[73.6,PS.z]),...A.herm([73.6,PS.z],[1,0],E,[.18,-.98]).slice(1)],{mundur:1,vm:1,rem:.24,gas:.2},()=>{KPI.di=null;catat('berlayar');wait(.7,()=>{
  berlayar([[b.position.x,b.position.z],[77.6,8],[80,20],[80.6,31],[77.6,44],[71.6,54],[64.8,60.4]],{laju:s=>{DOK.kunci=b.position.z<12?1:0;const t=(JT-.08-HOUR)*DAYLEN/24-44;return Math.max(1.15,Math.min(2.9,t>1?(s+1)/t:2.9))}},rapat)})})}))}
function rapat(v){DOK.kunci=0;catat('merapat');const f=b.rotation.y,X=[KM.x,KM.z-4.4];lajuP([...A.herm([b.position.x,b.position.z],[Math.sin(f),Math.cos(f)],X,[0,1],1.05),...A.lurus(X,[KM.x,KM.z])],{v0:v,vm:1.9,rem:.3,gas:.3},tiba)}
function tiba(){KPI.di=KM;KPI.tambat=1;catat('sandar kampung');const[p,q]=KPI.org;dariKemudi(q,()=>putar(q,0));sampai(()=>HOUR>=JT||HOUR<JB,()=>wait(.3,()=>turunCek(p,q)))}
function turunCek(p,q){const[k1,k2]=KPI.kr;catat('turun');geladak(p,[[-.1,.95]],()=>ambilKapal(p,k1,0,()=>keBukaan(p,-H,()=>turun(p,KM,()=>{geladak(q,[[-.3,.45]],()=>putar(q,-H));
 darat(p,[[52.95,72.1],BOKS.titik],()=>putar(p,-H+.0,()=>{catat('cek boks');const kx=52.3,kz=72.52;putar(p,Math.atan2(kx-p.position.x,kz-p.position.z),()=>letak(p,k1,world,kx,.344,kz,0,()=>putar(p,-H,()=>{const L=p.userData.limbs;tween(.5,u=>{L.body.rotation.x=.4*mulus(u);L.aL.rotation.x=L.aR.rotation.x=-1.0*mulus(u)},()=>{if(!BOKS.terbuka)BOKS.buka();tween(.8,u=>{L.body.rotation.x=.4+.12*mulus(u);L.aL.rotation.x=L.aR.rotation.x=-1-.7*mulus(u)},()=>wait(.5,()=>STORAN.ada()>0?isi(p,q):kosong(p,q)))})})))}))}))))}
/* kosong: geleng-geleng, garuk kepala, mengeluh, tutup boks, lanjut */
function kosong(p,q){catat('boks kosong');const[k1]=KPI.kr,L=p.userData.limbs;bubble(p,pick(['Yah… kosong melompong','Lho, kosong? Nggak ada yang nitip','Waduh, boksnya kosong lagi']),2.3);
 tween(1.5,u=>{const e=Math.min(1,u*4);L.body.rotation.x=.52*(1-e);L.body.rotation.y=Math.sin(u*PI*4)*.24*(1-u*.4);L.aL.rotation.x=-1.7*(1-e);L.aR.rotation.x=-1.7*(1-e)-2.5*e*Math.sin(Math.min(1,Math.max(0,u-.25)/.75)*PI)},()=>{tegak(p);wait(.7,()=>{bubble(p,pick(['Jauh-jauh ke sini, hadeh…','Pulang tangan hampa kalau begini','Rugi solar dong kita']),2.2);bubble(q,pick(['Sabar, masih ada ikan asin','Ya udah, coba ke Usaha Ikan Asin','Besok mungkin ada']),2.2);tween(1.2,u=>{L.aL.rotation.x=L.aR.rotation.x=-.5*Math.sin(u*PI);L.aL.rotation.z=-.5*Math.sin(u*PI);L.aR.rotation.z=.5*Math.sin(u*PI)},()=>{tutupB(p,()=>ambilDarat(p,k1,()=>keUsaha(p,q,0)))})})})}
const tutupB=(p,cb)=>{const L=p.userData.limbs;putar(p,-H,()=>tween(.45,u=>{L.aL.rotation.x=L.aR.rotation.x=-1.7*mulus(u);L.body.rotation.x=.35*mulus(u)},()=>{BOKS.tutup();tween(.5,u=>{const a=1-mulus(u);L.aL.rotation.x=L.aR.rotation.x=-1.7*a;L.body.rotation.x=.35*a},()=>{tegak(p);cb()})}))};
const ambilDarat=(p,k,cb)=>putar(p,Math.atan2(k.position.x-p.position.x,k.position.z-p.position.z),()=>angkat(p,k,cb));
/* ada isi: pindahkan ke keranjang, oper ke teman di kapal, terima keranjang kosong kedua */
function isi(p,q){catat('boks berisi');const[k1,k2]=KPI.kr,L=p.userData.limbs;bubble(p,pick(['Wah, ada titipan!','Mantap, banyak isinya','Segar-segar nih']),2);let d=0;const ada=JN.filter(j=>STORAN.ada(j));
 tween(3.2,u=>{const a=Math.sin(u*PI*4);L.body.rotation.x=.55+.1*a;L.aL.rotation.x=-1.5+.35*a;L.aR.rotation.x=-1.5-.35*a;L.body.rotation.y=.3*Math.sin(u*PI*4);if(u>.5&&!d){d=1;k1.muat(ada);STORAN.ambil()}},()=>{tegak(p);tutupB(p,()=>ambilDarat(p,k1,()=>{keBukaan(q,-H);darat(p,[[52.95,72.15],turunDi(KM)],()=>putar(p,H,()=>sampai(()=>Math.abs(q.position.x+.46)<.03&&!tweenJalan(q),()=>{catat('oper segar');bubble(p,'Nih, terima!',1.4);oper(p,q,k1,()=>simpanKapal(q,k1,0,()=>ambilKapal(q,k2,1,()=>keBukaan(q,-H,()=>{bubble(q,'Ini keranjang kosongnya',1.5);oper(q,p,k2,()=>keUsaha(p,q,1))}))))})))}))})}
const tweenJalan=q=>Math.abs(Math.atan2(Math.sin(q.rotation.y+H),Math.cos(q.rotation.y+H)))>.05;
const JU=[[52.9,73.4],[52.2,74.7],[51.2,74.83],[47,74.83],[44.3,74.9],[43.9,75.6],[43.9,80.7],[43.46,81.4],[42.86,82.05]];
function keUsaha(p,q,i){catat('ke ikan asin');const k=KPI.kr[i];bubble(p,'Lanjut ke Usaha Ikan Asin dulu',1.8);geladak(q,[[-.3,.45]],()=>putar(q,-H));
 darat(p,JU,()=>putar(p,-H,()=>{catat('di ikan asin');const s=KERING(),ada=s&&s.visible;let r0=0,d=0;if(ada){s.getWorldPosition(_v);const e=new THREE.Euler().setFromQuaternion(s.parent.getWorldQuaternion(new THREE.Quaternion()),'YXZ');r0=s.rotation.y;const h=Math.atan2(p.position.x-_v.x,p.position.z-_v.z)-e.y;d=Math.atan2(Math.sin(h-r0),Math.cos(h-r0));tween(.5,u=>{s.rotation.y=r0+d*mulus(u)})}
  obrol([[p,'Sore! Ambil setoran hari ini'],[ada?s:p,'Siap, kering semua. Ini satu keranjang'],[p,pick(['Wangi bener, makasih ya!','Jambalnya mantap, makasih!'])]],()=>{if(ada)tween(.5,u=>{s.rotation.y=r0+d*(1-mulus(u))});darat(p,[...JU.slice(0,-1).reverse(),turunDi(KM)],()=>{keBukaan(q,-H);putar(p,H,()=>sampai(()=>Math.abs(q.position.x+.46)<.03&&!tweenJalan(q),()=>{catat('oper asin');bubble(p,'Yang ini ikan asinnya',1.5);oper(p,q,k,()=>simpanKapal(q,k,i,()=>{geladak(q,[[-.3,.1]],()=>keKemudi(q,()=>{KPI.qs=1}));wait(.9,()=>naik(p,()=>geladak(p,[[-.35,.9],[-.35,1.28]],()=>{putar(p,0);sampai(()=>KPI.qs,()=>{KPI.qs=0;pulang()})})))}))}))},1.2)});
  wait(.2+2.1*1.3,()=>{if(ada){const L=s.userData.limbs;tween(1.4,u=>{L.aL.rotation.x=L.aR.rotation.x=-1.35*Math.sin(u*PI)})}wait(.7,()=>k.muat(['asin']))})}))}
function pulang(){catat('lepas tali kampung');KPI.tambat=0;wait(1.1,()=>{catat('pulang');KPI.di=null;const Z=KM.z+2.3;lajuP([[KM.x,KM.z],...A.lurus([KM.x,KM.z],[KM.x,Z]),...A.herm([KM.x,Z],[0,1],[59.6,79.6],[1,.05],1.15).slice(1),...A.herm([59.6,79.6],[1,.05],[65.4,73.6],[.1,-1],1.15).slice(1)],{vm:1.9,rem:.3,gas:.3,v1:1.5},()=>{
  berlayar([[b.position.x,b.position.z],[67.4,64],[72.4,54],[78.6,44],[82,31],[81.6,20],[82.2,12.6]],{v0:1.5,laju:()=>2.8,ujung:1,tahan:()=>{if(b.position.z<30)DOK.kunci=1;return!!DOK.gerak}},v=>{catat('masuk dermaga');const f=b.rotation.y;lajuP([...A.herm([b.position.x,b.position.z],[Math.sin(f),Math.cos(f)],[75,PS.z],[-1,0],1.1),...A.lurus([75,PS.z],[PS.x,PS.z])],{v0:v,vm:1.9,rem:.3,gas:.3},bongkar)})})})}
/* berdua mengangkat keranjang ke pasar & menyetor */
function bongkar(){KPI.di=PS;KPI.tambat=1;DOK.kunci=0;catat('bongkar');const[p,q]=KPI.org,[k1,k2]=KPI.kr,R=[[62.6,5.0],[57.4,5.02],[54.1,4.92],[53.95,5.7]];
 const P1=[54.02,6.96],P2=[54.34,7.5];dariKemudi(q);wait(1.2,()=>geladak(p,[[-.1,.95]],()=>ambilKapal(p,k1,0,()=>keBukaan(p,-H,()=>turun(p,PS,()=>{darat(p,[...R,P1],()=>putar(p,-2.28,()=>{p.userData.smp=1}),1.1);
  ambilKapal(q,k2,1,()=>keBukaan(q,-H,()=>turun(q,PS,()=>darat(q,[...R,[54.4,6.5],P2],()=>putar(q,-2.5,()=>sampai(()=>p.userData.smp,()=>{p.userData.smp=0;setor(p,q)})),1.15))))})))))}
function setor(p,q){catat('setor');const s=A.pedagang(),ada=s&&s.visible,[k1,k2]=KPI.kr,sg=[k1,k2].some(k=>JN.some(j=>k.jn[j].visible));obrol([[p,'Setoran Kampung Nelayan, Bos!'],[ada?s:q,sg?'Wah, segar sama asin komplit':'Cuma ikan asin hari ini?'],[q,sg?'Boksnya lagi penuh rezeki':'Boksnya kosong, belum ada yang nitip'],[ada?s:p,'Oke, taruh situ. Besok jam lima lagi ya']],()=>{let n=0;const ok=()=>{if(++n===2){catat('santai')}};
  const simpan=(o,k,i)=>{const[x,z,ry]=DIAM[i],[a,c]=KRJ[i];darat(o,i?[[54.42,8.3],[x,z]]:[[54.36,7.9],[x,z]],()=>putar(o,Math.atan2(a-o.position.x,c-o.position.z),()=>letak(o,k,world,a,.04,c,i?.3:-.1,()=>{wait(1,()=>k.muat([]));putar(o,ry);ok()})),.9)};simpan(q,k2,1);wait(1.4,()=>simpan(p,k1,0))})}
/* ---------- tempat awal ---------- */
function awal(){const[p,q]=KPI.org,[k1,k2]=KPI.kr;for(const o of[p,q])PTI.jl.delete(o);KPI.hari=-1;if(HOUR>JL&&HOUR<JT){/* game dibuka saat kapal mestinya di jalan: langsung bersandar di kampung */KPI.hari=S.day;b.position.set(KM.x,0,KM.z);b.rotation.y=KM.ry;taruhLokal(p,-.35,1.28,0);taruhLokal(q,0,-1.44,0);[k1,k2].forEach((k,i)=>{b.add(k);k.position.set(...SL[i]);k.rotation.set(0,H,0);k.scale.setScalar(1)});q.userData.mudi=1;tiba();return}
 KPI.di=PS;KPI.tambat=1;b.position.set(PS.x,0,PS.z);b.rotation.y=PS.ry;[p,q].forEach((o,i)=>{if(o.parent)o.parent.remove(o);world.add(o);o.position.set(DIAM[i][0],.04,DIAM[i][1]);o.rotation.set(0,DIAM[i][2],0)});[k1,k2].forEach((k,i)=>{world.add(k);k.position.set(KRJ[i][0],.04,KRJ[i][1]);k.rotation.set(0,i?.3:-.1,0);k.scale.setScalar(1);k.muat([])});catat('santai')}
function apung(){const P=b.position,h=b.rotation.y,s=Math.sin(h),c=Math.cos(h),l=1.9,w=.65,d=waveY(P.x+s*l,P.z+c*l),e=waveY(P.x-s*l,P.z-c*l),k=waveY(P.x+c*w,P.z-s*w),r=waveY(P.x-c*w,P.z+s*w);P.y=(d+e+k+r)/4+.02;b.rotation.x=-Math.atan2(d-e,2*l)*.75;b.rotation.z=Math.atan2(k-r,2*w)*.4+(KPI.N?-KPI.N.w*.12:0)}
let role0=null;
function tik(dt){if(!KPI.siap)return;if(S.role&&!role0){role0=1;STORAN.segar();awal()}if(!role0)return;
 if(KPI.G){const G=KPI.G;A.maju(dt,G);if(G.usai&&KPI.G===G)KPI.G=null}kemudi(dt);beriJalan(dt);apung();b.updateMatrixWorld();tali(dt);
 const[p,q]=KPI.org;for(const o of[p,q]){const U=o.userData;if(U.kmp&&o.parent===world){const y=yK(o.position.x,o.position.z);o.position.y+=(y-o.position.y)*Math.min(1,dt*11)}if(U.bawa&&!movers.some(m=>m.o===o)&&!tweensSibuk(o))lengan(o,-1.12)}
 if(q.userData.mudi){const L=q.userData.limbs,w=KPI.N?KPI.N.w*1.2:0;L.aL.rotation.set(-1.15+w,0,.1);L.aR.rotation.set(-1.15-w,0,-.1)}
 if(KPI.tahap==='santai'){for(const o of[p,q])TAMPAK(o,inH(4.8,21));if(KPI.hari!==S.day&&HOUR>=JB&&HOUR<JL&&S.role)mulai()}}
const tweensSibuk=o=>o.userData.limbs.body.rotation.x>.03;
KPI.mulai=mulai;KPI.sela=sela;KPI.lihat=lihat;KPI.ukur=ukur;KPI.wk={};
/* ---------- pasang ---------- */
glbMuat('kapal-pasar-ikan.glb',sc=>{const m=new THREE.Group();m.userData.keep=1;glbPasang(sc,m,undefined,/lampu|hitam|jala2|logam|pasir2|gelap/);b.add(m);
 {const c=document.createElement('canvas');c.width=512;c.height=88;const k=c.getContext('2d');k.fillStyle='#254079';k.fillRect(0,0,512,88);k.fillStyle='#fff';k.textAlign='center';k.font='bold 42px sans-serif';k.fillText('PASAR IKAN TANJUNG',256,59,490);const t=new THREE.CanvasTexture(c);t.encoding=renderer.outputEncoding;t.anisotropy=4;const L=[-1,1].map(s=>{const g=new THREE.PlaneGeometry(1.1,.18);g.rotateY(s*H);g.translate(s*.583,DY+1.385,-1.475);return g}),g=new THREE.BufferGeometry();for(const nm of['position','normal','uv']){const a=L.map(q=>q.toNonIndexed().attributes[nm]),F=new Float32Array(a[0].array.length*2);F.set(a[0].array);F.set(a[1].array,a[0].array.length);g.setAttribute(nm,new THREE.BufferAttribute(F,a[0].itemSize))}const q=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:t}));q.userData.keep=q.userData.noink=1;q.raycast=()=>{};b.add(q)}
 kolamCahaya(b,.0,DY+.02,.9,1.5,2.4);b.traverse(o=>{if(o.isMesh&&!o.userData.isInk&&!o.material.transparent&&o.material.type==='MeshToonMaterial')o.castShadow=o.receiveShadow=true});
 const mulaiP=()=>{if(!PRH.siap){wait(.5,mulaiP);return}const f=PRH.bd['kapal-nelayan'];if(f){const mt=new THREE.MeshToonMaterial({vertexColors:true,side:THREE.DoubleSide,gradientMap:gm});mt.userData.shared=1;const k=new THREE.Mesh(f.g,mt);k.position.set(0,-.16,-.56);k.userData.keep=1;k.raycast=()=>{};b.add(k)}
  KPI.org=[orang(),orang()];world.add(b);b.position.set(PS.x,0,PS.z);b.rotation.y=PS.ry;KPI.di=PS;KPI.siap=1};mulaiP()});
{let t0=T,err=0;tween(1e12,()=>{const dt=Math.min(.05,Math.max(0,T-t0));t0=T;if(dt>0)try{tik(dt)}catch(e){if(!err){err=1;console.warn('[kapal pasar] tik',e&&e.stack||e)}}})}
/* sampan & perahu lomba menganggapnya rintangan; muat simpanan = mulai dari tempat yang cocok dengan jamnya */
{const s0=sampObstacles;sampObstacles=function(d){const o=s0(d);if(KPI.siap&&b.visible)for(const k of[-1.6,1.6])o.push({x:b.position.x+Math.sin(b.rotation.y)*k,z:b.position.z+Math.cos(b.rotation.y)*k});return o}}
{const l0=loadGame;loadGame=function(){const r=l0.apply(this,arguments);if(r){STORAN.segar();if(KPI.siap&&KPI.tahap===''||KPI.tahap==='santai'&&HOUR>JL&&HOUR<JT)role0=0}return r}}
}
