/* Mafia: Kota Kecil — lalu lintas aman (LLA). Satu aturan untuk kendaraan biasa (04 agents) DAN kendaraan bernaskah (08 mover: bus, truk, mobil warga, motor, darurat):
   1. Rem untuk orang: jalur di depan dicek; orang di jalur (atau sedang melangkah masuk) = berhenti sebelum mengenainya.
   2. Warga lewat simpang memutari pojok trotoar (planCross), menyeberang tegak lurus selebar jalan, dan menunggu di tepi kalau ada kendaraan yang sudah dekat.
   3. Antrean simpang (semua simpang & tikungan siku): kendaraan memesan jalurnya; yang datang duluan jalan duluan, jalur yang tidak berpotongan boleh bersamaan,
      tidak masuk kalau jalan keluarnya penuh. Lampu merah tetap berlaku; ambulans, damkar & polisi darurat didahulukan.
   4. Kendaraan yang baru berangkat menunggu celah kosong di jalan.
   5. Pengganti mode tembus: saling kunci -> yang satu mundur sebentar; macet sangat lama & jauh dari kamera -> dilompatkan ke tempat kosong di rutenya. */
const LLA={J:{},org:[],kv:[],stat:{tunggu:0,mundur:0,lompat:0,mulai:0}};
{const cam2=o=>Math.hypot(o.position.x-cam.t.x,o.position.z-cam.t.z),jauh=o=>!diLayar(o)/* hanya yang tak tampak di layar boleh dipindah/disembunyikan (152) */,hlOf=o=>(o.userData.len||2)/2,darurat=m=>m&&(m.dar||['ambulans','damkar'].includes(m.o.userData.vtype)||m.o.userData.noTraffic);
const GV=new WeakMap(),HO=new WeakMap(),laju=o=>{const g=GV.get(o);return g?g.v:0};
const mvOf=new Map();
/* ---------- gerak halus: badan mengikuti as roda depan & belakang di jalur yang melengkung ---------- */
const as_=o=>Math.max(.32,Math.min(1.1,(o.userData.len||2)*.3));
/* titik di jalur agen pada jarak s (boleh sedikit < 0 atau > panjang ruas) */
const titik=(a,s)=>{const e=a.e,rem=e.len-s,n=a.next;if(n&&rem<TRN)return rem>-TRN?turnPt(e,a.dir,n.e,n.dir,a.dir>0?e.b:e.a,lajur(a),(TRN-rem)/(2*TRN),lajurNanti(a,e,a.dir,n)):posAt(n.e,n.dir,Math.min(-rem,n.e.len),lajurNanti(a,e,a.dir,n));
  const pv=a.prev||(a.pv2&&a.pv2.e1===e&&a.pv2.d1===a.dir?a.pv2:null);if(pv&&s<TRN){const lp=a.prev?(a.lp===undefined||a.lp===null?a.lat:a.lp):pv.lp;return s>-TRN?turnPt(pv.e,pv.dir,e,a.dir,pv.node,lp,(TRN+s)/(2*TRN),lajur(a)):posAt(pv.e,pv.dir,Math.max(0,pv.e.len+s),lp)}
  if(e.wide){const s0=a.s;a.s=Math.max(0,Math.min(e.len,s));try{return posAt(e,a.dir,a.s,laneLat(a))}finally{a.s=s0}}return posAt(e,a.dir,Math.max(0,Math.min(e.len,s)),lajur(a))};
const badan=(a,s)=>{const b=as_(a.o),A=titik(a,s-b),C=titik(a,s+b),dx=C[0]-A[0],dz=C[1]-A[1];if(dx*dx+dz*dz<b*b*.3){const P=titik(a,s);return[P[0],P[1],P[2],P[3]]}const l=Math.hypot(dx,dz);return[(A[0]+C[0])/2,(A[1]+C[1])/2,dx/l,dz/l]};
/* dipakai 04: pose agen kendaraan [x,z,arah x,arah z] */
LLA.pose=a=>{if(a.prev){if(a.s>=TRN)a.prev=null;else a.pv2={e:a.prev.e,dir:a.prev.dir,node:a.prev.node,lp:a.lp===undefined||a.lp===null?a.lat:a.lp,e1:a.e,d1:a.dir}}else if(a.pv2&&(a.pv2.e1!==a.e||a.s>TRN+2))a.pv2=null;
  const P=badan(a,a.s),k=lajur(a);/* pindah lajur: moncong ikut serong */let g=0;if(a.kS!==undefined&&a.kE===a.e){const ds=a.s-a.kS;if(ds>.002)g=Math.max(-.3,Math.min(.3,(k-a.kL)/ds));else g=a.sg||0}a.kS=a.s;a.kL=k;a.kE=a.e;a.sg=(a.sg||0)+(g-(a.sg||0))*.12;if(Math.abs(a.sg)>.004){const c=Math.cos(a.sg*.8),s=Math.sin(a.sg*.8),x=P[2],z=P[3];P[2]=x*c+z*s;P[3]=z*c-x*s}return P};
/* jalur mover dihaluskan sekali per rute: sudut tajam jadi lengkung, plus batas laju tikungan (mengerem sebelum belok) */
const DS=.25,halus=m=>{const t0=m.tb;if(t0&&t0.lat===m.lat&&t0.lj===m.lj&&t0.pts===m.pts&&t0.c0===m.c0&&t0.c1===m.c1)return t0;const ov=m.ov;m.ov=0;const n=Math.max(2,Math.ceil(m.len/DS)+1),d=m.len/(n-1);let X=new Float64Array(n),Z=new Float64Array(n);for(let i=0;i<n;i++){const P=pose0(m,i*d);X[i]=P.x;Z[i]=P.z}m.ov=ov;
  const E0=pose0(m,m.len);X[n-1]=E0.x;Z[n-1]=E0.z;const RD=m.o.userData.wheels;if(!m.rev)for(const W of RD?[1.9,.8]:[.8,.4]){const x=new Float64Array(n),z=new Float64Array(n),Sx=[0],Sz=[0];for(let i=0;i<n;i++){Sx.push(Sx[i]+X[i]);Sz.push(Sz[i]+Z[i])}const w=Math.round(W/d);for(let i=0;i<n;i++){const r=Math.min(w,i,n-1-i),k=2*r+1;x[i]=(Sx[i+r+1]-Sx[i-r])/k;z[i]=(Sz[i+r+1]-Sz[i-r])/k}X=x;Z=z}
  const b=Math.max(1,Math.round(as_(m.o)/d)),H=new Float64Array(n),V=new Float64Array(n).fill(99);for(let i=0;i<n;i++){const p=Math.max(0,i-b),q=Math.min(n-1,i+b),dx=X[q]-X[p],dz=Z[q]-Z[p];H[i]=dx*dx+dz*dz>1e-6?Math.atan2(dx,dz):i?H[i-1]:0;if(i){while(H[i]-H[i-1]>Math.PI)H[i]-=2*Math.PI;while(H[i]-H[i-1]<-Math.PI)H[i]+=2*Math.PI}}
  const q=Math.max(2,Math.round(.6/d));for(let i=q;i<n-q;i++){const L=Math.hypot(X[i+q]-X[i],Z[i+q]-Z[i])+Math.hypot(X[i]-X[i-q],Z[i]-Z[i-q]),K=Math.abs(H[i+q]-H[i-q])/Math.max(.3,L);if(K>.08)V[i]=Math.max(1.5,Math.sqrt(2.4/K))}for(let i=n-2;i>=0;i--)V[i]=Math.min(V[i],Math.sqrt(V[i+1]**2+2*3.2*d));
  /* perbandingan panjang jalur nyata terhadap garis tengah: di sisi luar tikungan tidak melesat */const R=new Float64Array(n).fill(1),qr=Math.max(1,Math.round(.3/d));for(let i=0;i<n;i++){const p=Math.max(0,i-qr),q=Math.min(n-1,i+qr);R[i]=Math.max(.6,Math.min(3.5,Math.hypot(X[q]-X[p],Z[q]-Z[p])/((q-p)*d||1)))}
  return m.tb={X,Z,H,V,R,n,d,lat:m.lat,lj:m.lj,pts:m.pts,c0:m.c0,c1:m.c1}};
const pose0=moverPose;moverPose=function(m,s){if(!m.o||!(m.o.userData.wheels||m.kaki)||!(m.len>.6))return pose0(m,s);const t=halus(m),u=Math.max(0,Math.min(t.n-1,s/t.d)),i=Math.min(t.n-2,Math.floor(u)),f=u-i,h=t.H[i]+(t.H[i+1]-t.H[i])*f,o=m.ov||0;return{x:t.X[i]+(t.X[i+1]-t.X[i])*f+Math.cos(h)*o,z:t.Z[i]+(t.Z[i+1]-t.Z[i])*f-Math.sin(h)*o,h}};
const lajuTikung=m=>{if(m.rev||!(m.len>.6))return 1e9;const t=halus(m);return t.V[Math.min(t.n-1,Math.round((m.s+(m.cv||0)*.06)/t.d))]*(m.dar?1.45:1)};
const bulat=d=>Math.atan2(Math.sin(d),Math.cos(d));
/* miring saat belok: motor rebah ke dalam, mobil sedikit oleng keluar */
const miring=(o,h0,v,dt)=>{const U=o.userData;if(!(dt>0))return;const w=bulat(o.rotation.y-h0)/dt,mt=U.mtr||(U.len||2)<1.4,tg=mt?-Math.max(-.34,Math.min(.34,v*w*.075)):Math.max(-.035,Math.min(.035,v*w*.008));o.rotation.order='YXZ';o.rotation.z+=(tg-o.rotation.z)*Math.min(1,dt*7)};LLA.miring=miring;
/* pose L meter ke depan */
const poseA=(a,L)=>{if(a.q&&a.q.length){let x=a.o.position.x,z=a.o.position.z,h=null;for(const t of a.q){const dx=t[0]-x,dz=t[1]-z,d=Math.hypot(dx,dz);if(d<.05)continue;h=Math.atan2(dx,dz);if(L<=d)return{x:x+dx/d*L,z:z+dz/d*L,h:t[3]?h+Math.PI:h};L-=d;x=t[0];z=t[1];if(t[2])break}return null}
  /* titik jalur dibulatkan 0,2 m & disimpan selama agen belum bergerak: dipakai bersama oleh rem orang, jarak & antrean */
  let c=a.pc;if(!c||c.s!==a.s||c.e!==a.e||c.n!==a.next||c.l!==a.lk)c=a.pc={s:a.s,e:a.e,n:a.next,l:a.lk,m:new Map()};const i=Math.round(L*5);let r=c.m.get(i);if(r===undefined){const S1=a.s+i*.2;if(S1>a.e.len+(a.next?Math.min(12,a.next.e.len):0))r=null;else{const P=badan(a,S1);r={x:P[0],z:P[1],h:Math.atan2(P[2],P[3])}}c.m.set(i,r)}return r};
const poseM=(m,L)=>m.s+L>m.len?null:moverPose(m,m.s+L);
/* ---------- data per langkah ---------- */
let t0=-1;const data=()=>{const dt=T-t0;if(dt<.02&&dt>=0)return;t0=T;LLA.org.length=0;LLA.kv.length=0;mvOf.clear();
  const org=(o,dm)=>{const p=o.position,q=HO.get(o);let vx=0,vz=0;if(q&&dt>0&&dt<.5){vx=(p.x-q[0])/dt;vz=(p.z-q[1])/dt;if(vx*vx+vz*vz>16)vx=vz=0}HO.set(o,[p.x,p.z]);LLA.org.push({o,x:p.x,z:p.z,vx,vz,j:diJalan(p.x,p.z),dm})};
  const gerak=(o,a,m)=>{const p=o.position,q=GV.get(o)||{x:p.x,z:p.z,v:0,t:-9};const v=dt>0&&dt<.5?Math.hypot(p.x-q.x,p.z-q.z)/dt:0;q.v=v>25?0:v;q.x=p.x;q.z=p.z;if(q.v>.25)q.t=T;GV.set(o,q);LLA.kv.push({o,a,m,v:q.v})};
  for(const a of agents){if(a.dead||!a.o.visible||a.o.parent!==world)continue;if(a.kind==='p'){if(a.st!=='in')org(a.o,a.hold)}else if(a.st==='out')gerak(a.o,a,null)}
  const ada=new Set(LLA.org.map(q=>q.o));for(const m of movers){const U=m.o.userData;if(m.o.parent!==world||!m.o.visible)continue;if(U.wheels){mvOf.set(m.o,m);gerak(m.o,null,m)}else if(U.limbs&&!ada.has(m.o)&&!U.prh){ada.add(m.o);org(m.o)}}
  for(const o of MOVV)if(!mvOf.has(o)&&o.parent===world)gerak(o,null,null);
  if(me&&me.o&&!me.naik&&me.o.parent===world&&me.o.userData.limbs&&!ada.has(me.o))org(me.o)};
/* ---------- 1. rem untuk orang ---------- */
const TB=new WeakMap(),DILIHAT=new WeakMap();
const remOrang=(o,pose,v,dt)=>{const p=o.position,D=1.5+v*.7,hl=hlOf(o),hw=vHW(o)+.1,R=D+hl+1.2,C=[];for(const q of LLA.org){const dx=q.x-p.x,dz=q.z-p.z;if(dx*dx+dz*dz<R*R&&q.o.parent===world&&Math.abs(q.o.position.y-p.y)<1)C.push(q)}
  if(!C.length){TB.delete(o);return 1e9}
  const h=o.rotation.y,fx=Math.sin(h),fz=Math.cos(h);
  for(let i=C.length-1;i>=0;i--){const q=C[i],dx=q.x-p.x,dz=q.z-p.z,mj=dx*fx+dz*fz;if(mj<hl*.55)C.splice(i,1)}/* di samping / belakang: bukan urusan rem */
  if(!C.length){TB.delete(o);return 1e9}
  for(let L=.1;L<=D+.01;L+=.35){const P=pose(L);if(!P)break;const sx=Math.sin(P.h),cz=Math.cos(P.h);for(const q of C){for(const t of q.j?[0,.35,Math.min(1.7,L/Math.max(v,1.2)+.15)]:[0]){const dx=q.x+q.vx*t-P.x,dz=q.z+q.vz*t-P.z,mj=dx*sx+dz*cz;if(mj>-hl*.3&&mj<hl+.22&&Math.abs(dx*cz-dz*sx)<hw){
      let b=TB.get(o);if(!b)TB.set(o,b={t:0});b.t+=dt;b.x=T;if(v<.4)DILIHAT.set(q.o,T);/* kendaraan sudah berhenti untuk orang ini: silakan jalan */
      /* orang yang berdiri diam di tengah jalan: setelah 3,5 dtk minggir ke samping; kendaraan merayap pelan */
      if((b.t>1.5&&q.dm||b.t>10)/* siapa pun yang diam > 10 dtk di jalur: minggir. Di bawah itu: hanya yang memang sedang berhenti (diajak bicara); yang berjalan dibiarkan lewat */&&!(me&&q.o===me.o)&&Math.hypot(q.vx,q.vz)<.3){let sd=(q.x-P.x)*cz-(q.z-P.z)*sx>=0?1:-1;/* ke tepi jalan terdekat, tidak pernah ke tengah */for(let u=.2;u<3;u+=.2){const A=diJalan(q.x+cz*u,q.z-sx*u),B_=diJalan(q.x-cz*u,q.z+sx*u);if(A!==B_){sd=A?-1:1;break}}const g=dt*1.3;/* juga yang berdiri di tepi, asal masih kena jalur kendaraan */q.o.position.x+=cz*sd*g;q.o.position.z-=sx*sd*g;q.x=q.o.position.x;q.z=q.o.position.z}
      if(b.t>14&&me&&q.o===me.o&&!LLA.klakson){LLA.klakson=1;wait(6,()=>LLA.klakson=0);bubble(o,'Tiiin! Minggir!',1.6,'bad',1.6)}
      if(LLA.lacak&&L<1.2)LLA.lacak(o,'orang',q.o);return Math.max(0,L-.7)*2.2}}}}
  const b=TB.get(o);if(b&&T-b.x>.6)TB.delete(o);return 1e9};
/* ---------- 3. antrean simpang ---------- */
const SIM=Object.keys(G).filter(k=>G[k].length>=2),simS=new Set(SIM),HT=ZD+.95;
const lintasan=m=>{if(m.sim)return m.sim;const S0=[];for(const k of SIM){const n=ND[k];let b=null;for(let i=0;i<m.pts.length;i++){const d=Math.hypot(m.pts[i][0]-n[0],m.pts[i][1]-n[1]);if(d<1.5){if(!b||d<b.d)b={d,i}}else if(b){S0.push({k,s:m.cum[b.i]});b=null}}if(b)S0.push({k,s:m.cum[b.i]})}
  return m.sim=S0.filter(q=>q.s>1&&m.len-q.s>1.5).sort((a,b)=>a.s-b.s)};
const kotak=(o,P)=>({x:P.x,z:P.z,h:P.h,l:hlOf(o)+.08,w:vHW(o)+.07});
const jalurA=(a,rem)=>{const L=[];for(let d=-ZD-.2;d<=TRN*.88;d+=.6){const P=poseA(a,rem+d);if(P)L.push(kotak(a.o,P))}if(a.next){const n=a.next,lt=lajurNanti(a,a.e,a.dir,n);for(const s of[TRN+.4,TRN+1.2]){const q=posAt(n.e,n.dir,s,lt);L.push(kotak(a.o,{x:q[0],z:q[1],h:Math.atan2(q[2],q[3])}))}}return L};
const jalurM=(m,s)=>{const L=[];for(let d=-ZD-.2;d<=TRN+1.3;d+=.6)if(s+d>=0&&s+d<=m.len)L.push(kotak(m.o,moverPose(m,s+d)));return L};
const potong=(A,Bq)=>{for(const p of A)for(const q of Bq){const dx=p.x-q.x,dz=p.z-q.z;if(dx*dx+dz*dz<12&&obbOv(p,q,.04))return true}return false};
const selajur=(r,q)=>Math.hypot(r.m0.x-q.m0.x,r.m0.z-q.m0.z)<.75&&Math.cos(r.m0.h-q.m0.h)>.8;
/* sisa jalur: buang bagian yang sudah dilewati ekor kendaraan */
const pangkas=r=>{const p=r.o.position,l=hlOf(r.o)+.25;while(r.P.length){const q=r.P[0];if((p.x-q.x)*Math.sin(q.h)+(p.z-q.z)*Math.cos(q.h)>l+q.l*.6&&Math.hypot(p.x-q.x,p.z-q.z)<9)r.P.shift();else break}};
const merah=(k,a,m,rem)=>{if(m)return!!m.tlw&&!darurat(m);const L=TL[k];if(!L)return false;const i=L.app.findIndex(q=>q.e===a.e);return i>=0&&(i!==L.g||L.yellow&&rem>ZD+1.2)&&!kiriBebas(L.app[i],a)};
/* mover di lampu berambu "belok jalan terus" yang memang akan belok ke arah itu */
LLA.kiriM=m=>{const q=lintasan(m).find(q=>q.s-m.s>0),L=q&&TL[q.k];if(!L||!L.app.some(a=>a.terus))return false;const n=nearestOnEdge(m.o.position.x,m.o.position.z),a=L.app.find(a=>a.e===n.e);return!!(a&&a.terus&&-a.terus*bulat(moverPose(m,Math.min(m.len,q.s+3.4)).h-moverPose(m,Math.max(0,q.s-3.4)).h)>.6)};
/* ada yang sedang diberi giliran melewati titik-titik L di simpang k? (dipakai pintu keluar yang mepet simpang) */
LLA.dilewati=(k,L,o)=>{const J=LLA.J[k];if(J)for(const[q,r]of J)if(q!==o&&r.g&&r.P.some(p=>L.some(t=>obbOv(p,{x:t[0],z:t[1],h:0,l:1,w:.55},.1))))return true;return false};
/* dipanggil tiap langkah per kendaraan yang mendekat; true = boleh masuk */
const pesan=(k,o,a,m,rem)=>{const J=LLA.J[k]||(LLA.J[k]=new Map());let r=J.get(o);const kunci=a?a.e.ix+':'+a.dir+':'+(a.next?a.next.e.ix+':'+lajur(a).toFixed(1):'-'):'m'+m.len.toFixed(1);
  if(!r||!r.g&&(r.kunci!==kunci||T-r.tp>1.2)){const P=a?jalurA(a,rem):jalurM(m,m.s+rem);if(!P.length)return true;r=Object.assign(r||{o,t:T,g:0},{P,m0:P[0],kunci,tp:T,luar:P[P.length-1]});J.set(o,r)}
  r.a=a;r.m=m;r.rem=rem;r.lihat=T;r.dar=m?darurat(m):0;r.mrh=merah(k,a,m,rem);
  const garis=HT+hlOf(o);if(!r.g&&(rem<garis-.45||r.dar)){r.g=T}
  if(r.g&&r.mrh&&rem>garis-.1){r.g=0;r.t=T}
  if(!r.g&&r.mrh)r.t=T;return!!r.g};
/* pemegang giliran yang sudah parkir / masuk halaman / ganti rute tidak lagi memegang simpang */
const lepasGiliran=(r,MV)=>r.m?!MV.has(r.m):!r.a||r.a.dead||r.a.o!==r.o||!!r.a.pit||!!(r.a.q&&r.a.q.length)||r.a.st!=='out';
const atur=()=>{const MV=new Set(movers);for(const k in LLA.J){const J=LLA.J[k],n=ND[k],pg=[],tg=[];for(const[o,r]of J){if(!o.parent||!o.visible||lepasGiliran(r,MV)||T-r.lihat>.4&&!r.g||r.g&&(T-r.g>40||Math.hypot(o.position.x-n[0],o.position.z-n[1])>11)){J.delete(o);continue}
      if(r.g){pangkas(r);if(!r.P.length)J.delete(o);else pg.push(r)}else if(!r.mrh)tg.push(r)}
    if(!tg.length)continue;tg.sort((a,b)=>a.t-b.t);const dulu=[];
    for(const r of tg){if(tg.some(q=>q!==r&&q.rem<r.rem-.3&&selajur(q,r)))continue;/* bukan yang terdepan di lajurnya */
      const lama=T-r.t,L=r.luar;/* jalan keluar harus muat */const isi=pg.filter(q=>Math.hypot(q.luar.x-L.x,q.luar.z-L.z)<.9).length,cx=Math.sin(L.h),cz=Math.cos(L.h);let penuh=false;
      for(const q of LLA.kv){if(q.o===r.o||q.v>.6)continue;const dx=q.o.position.x-L.x,dz=q.o.position.z-L.z,mj=dx*cx+dz*cz;if(Math.abs(dx*cz-dz*cx)<.75&&mj>-hlOf(q.o)-1.6&&mj-hlOf(q.o)<hlOf(r.o)+.35+isi*2.6){penuh=true;break}}
      if(penuh&&lama<14){if(LLA.lacak)LLA.lacak(r.o,'keluar penuh');continue}
      if(pg.some(q=>!selajur(q,r)&&potong(r.P,q.P))||dulu.some(q=>potong(r.P,q.P))){if(LLA.lacak){const z=pg.find(q=>!selajur(q,r)&&potong(r.P,q.P));LLA.lacak(r.o,z?'jalur dipakai':'antre',(z||dulu.find(q=>potong(r.P,q.P))).o)}dulu.push(r);continue}
      r.g=T;pg.push(r)}}};
LLA.atur=atur;
const batasSimpang=(o,a,m)=>{let k,rem;if(a){if(a.q&&a.q.length)return 1e9;k=a.dir>0?a.e.b:a.e.a;rem=a.e.len-a.s;if(!simS.has(k)||rem>HT+hlOf(o)+a.v*.7+1.2)return 1e9;if(!a.next)return Math.max(0,rem-(HT+hlOf(o)))*2.4}
  else{const q=lintasan(m).find(q=>q.s-m.s>0);if(!q)return 1e9;k=q.k;rem=q.s-m.s;if(rem>HT+hlOf(o)+(m.cv||0)*.7+1.2)return 1e9;const n=nearestOnEdge(o.position.x,o.position.z);if(n.d2>3.5)return 1e9}
  if(pesan(k,o,a,m,rem))return 1e9;LLA.stat.tunggu++;return Math.max(0,rem-(HT+hlOf(o)))*2.4};
{const v0=vLimit;vLimit=function(a){let l=v0.apply(this,arguments);if(a.kind==='p')return l;data();const j=batasSimpang(a.o,a,null),r=remOrang(a.o,L=>poseA(a,L),a.v,.05),b=Math.min(j,r);if(b<l){if(b<.3)a.red=1;return b}return l}}
/* jarak bebas sepanjang jalur yang SUNGGUH akan dilewati (bukan lorong lurus): dua kendaraan berpapasan / belok tidak saling mengunci */
const jarak=(o,pose,D,skip)=>{const p=o.position,l=hlOf(o),w=vHW(o),R=D+l+2.2,C=[],tb=q=>{if(q===o||!q.parent||q.visible===false||C.some(c=>c.q===q))return;const dx=q.position.x-p.x,dz=q.position.z-p.z;if(dx*dx+dz*dz<R*R)C.push({q,F:fpOf(q)})};for(const k of LLA.kv)tb(k.o);for(const q of PARKV)tb(q);if(!C.length)return 1e9;
  const A=fpOf(o),fx=Math.sin(A.h),fz=Math.cos(A.h);for(let i=C.length-1;i>=0;i--){const F=C[i].F,mj=(F.x-p.x)*fx+(F.z-p.z)*fz;if(mj<-.1&&Math.hypot(F.x-p.x,F.z-p.z)<l+F.l||mj<-l)C.splice(i,1);else C[i].t=obbOv(A,F,.02)}
  for(const c of C)if(c.t&&!OPP(A.h,c.F.h)&&Math.cos(A.h-c.F.h)>.5&&Math.abs((c.F.x-p.x)*fz-(c.F.z-p.z)*fx)<w+c.F.w-.1){const mj=(c.F.x-p.x)*fx+(c.F.z-p.z)*fz;if(mj>.2||mj>-.2&&o.id>c.q.id){if(LLA.lacak)LLA.lacak(o,'sentuh',c.q);return 0}}/* berimpit: hanya satu yang menunggu */
  for(let L=.25;L<=D;L+=.3){const P=pose(L);if(!P)break;const K={x:P.x,z:P.z,h:P.h,l,w};for(const c of C)if(!c.t&&obbOv(K,c.F,OPP(P.h,c.F.h)?.03:.07)){if(LLA.lacak&&L<1)LLA.lacak(o,'depan',c.q);return Math.max(0,L-.2)}}
  /* sudah bersentuhan: hanya boleh maju kalau menjauh */for(const c of C)if(c.t){const P=pose(.7);if(P&&Math.hypot(P.x-c.F.x,P.z-c.F.z)<Math.hypot(p.x-c.F.x,p.z-c.F.z)-.05&&o.id>c.q.id){if(LLA.lacak)LLA.lacak(o,'kunci',c.q);return 0}}
  return 1e9};
{const s0=moverSweep,g0=moverGap;moverGap=function(m){if(m.dar||!m.o.userData.wheels||!VEH)return g0(m);data();return jarak(m.o,L=>poseM(m,L),1.6+(m.cv||0)*.9)};moverSweep=function(m){return m.dar?s0(m):1e9}}
{const g0=aheadGap;aheadGap=function(a){if(a.kind!=='p'&&!(a.q&&a.q.length)){data();return jarak(a.o,L=>poseA(a,L),1.8+(a.v||0)*.9)}let g=g0.apply(this,arguments);if(a.q&&a.q.length&&a.kind!=='p'){data();const r=remOrang(a.o,L=>poseA(a,L),a.v||2,.05);if(r<1e8)g=Math.min(g,.55+r/2.4)}return g}}
/* ---------- 4. berangkat menunggu celah ---------- */
const bolehMulai=(m,dt)=>{const o=m.o,g=GV.get(o);if(m.jalan||m.s>.1||m.rev||m.dar){m.jalan=1;return true}if(g&&T-g.t<.35&&g.t>0){m.jalan=1;return true}m.tm=(m.tm||0)+dt;if(m.tm>18){m.jalan=1;if(m.smb)o.visible=true;return true}
  /* baru dimunculkan tepat di atas kendaraan lain: tunggu tak terlihat sampai tempatnya kosong */if(m.smb===undefined||m.smb){const A=fpOf(o),tb=q=>q!==o&&q.parent&&Math.abs(q.position.x-A.x)<5&&Math.abs(q.position.z-A.z)<5&&obbOv(A,fpOf(q),.25),isi=LLA.kv.some(q=>tb(q.o))||[...PARKV].some(tb);if(m.smb===undefined)m.smb=isi&&cam.follow!==o&&!PARKV.has(o)&&!(g&&T-g.t<4)&&jauh(o)?1:0;if(m.smb){if(isi){o.visible=false;return false}o.visible=true;m.smb=0}}
  const P=[];for(const L of[.6,1.4,2.2,3.1,4])if(L<m.len)P.push(kotak(o,moverPose(m,L)));const kini=fpOf(o);
  for(const q of LLA.kv){if(q.o===o)continue;const dx=q.o.position.x-o.position.x,dz=q.o.position.z-o.position.z;if(dx*dx+dz*dz>220)continue;const F=fpOf(q.o);if(obbOv(kini,F,-.05))continue;
    if(q.v<.3){if(P.slice(0,3).some(p=>obbOv(p,F,0)))return false;continue}
    const D=1+q.v*1.6;for(let L=0;L<=D;L+=.8){const Z=q.a?poseA(q.a,L):q.m?poseM(q.m,L):null;if(!Z)break;const K=kotak(q.o,Z);if(P.some(p=>obbOv(p,K,0)))return false}}
  m.jalan=1;return true};
/* titik-titik L di jalan kosong untuk v? Yang berhenti menunggu di dekatnya tidak dihitung menghalangi (dulu: saling tunggu masuk-keluar) */
LLA.lega=(L,v)=>{data();const di=(o,Z)=>{const s=Math.sin(Z.h),c=Math.cos(Z.h),l=hlOf(o)+hlOf(v)*.8,w=vHW(o)+vHW(v)+.12;return L.some(p=>{const x=p[0]-Z.x,z=p[1]-Z.z;return Math.abs(x*s+z*c)<l&&Math.abs(x*c-z*s)<w})};
  for(const k of LLA.kv){if(k.o===v)continue;const P=k.o.position;if(Math.hypot(P.x-L[0][0],P.z-L[0][1])>24)continue;if(di(k.o,{x:P.x,z:P.z,h:k.o.rotation.y}))return false;if(k.v<.4)continue;for(let q=.8;q<=1+k.v*1.8;q+=.9){const Z=k.a?poseA(k.a,q):k.m?poseM(k.m,q):null;if(!Z)break;if(di(k.o,Z))return false}}return true};
/* ---------- 5. pengurai macet (dipanggil 08 sebagai pengganti mode tembus) ---------- */
LLA.urai=(m,dt)=>{const o=m.o,A=fpOf(o);if(m.mdr>0){m.mdr-=dt;const s=m.s-dt*.8;if(s>.2){const P=moverPose(m,s),K={x:P.x,z:P.z,h:P.h,l:A.l+.05,w:A.w};let bebas=true;for(const q of[...LLA.kv.map(q=>q.o),...PARKV])if(q!==o&&q.parent&&Math.abs(q.position.x-K.x)<5&&Math.abs(q.position.z-K.z)<5&&obbOv(K,fpOf(q),.05)&&!obbOv(A,fpOf(q),.02)){bebas=false;break}if(bebas){m.s=s;m.cv=0;o.position.x=P.x;o.position.z=P.z;return true}}m.mdr=0}
  if(m.bt>9&&!(T-(m.tmd||-99)<9)){/* saling kunci dengan kendaraan bernaskah lain: hanya satu yang mundur */const lw=LLA.kv.find(q=>q.m&&q.m!==m&&(q.m.bw||0)>2&&Math.hypot(q.o.position.x-A.x,q.o.position.z-A.z)<A.l+4);if(lw&&o.id>lw.o.id||m.bt>22){m.tmd=T;m.mdr=1.6;LLA.stat.mundur++;return true}}
  if(m.bt>40&&jauh(o)){for(let L=2.5;L<16&&m.s+L<m.len-1;L+=.8){const P=moverPose(m,m.s+L),K=kotak(o,P);if(Math.hypot(P.x-cam.t.x,P.z-cam.t.z)<cam.dist*.6)break;if(![...LLA.kv.map(q=>q.o),...PARKV].some(q=>q!==o&&q.parent&&Math.abs(q.position.x-K.x)<7&&Math.abs(q.position.z-K.z)<7&&obbOv(K,fpOf(q),.6))){m.s+=L;m.bt=m.bw=0;m.cv=0;o.position.x=P.x;o.position.z=P.z;o.rotation.y=P.h;LLA.stat.lompat++;return true}}m.bt=25}
  return false};
{const s0=stepMovers;stepMovers=function(dt){data();const L=[];for(const m of movers){if(m.o.userData.limbs&&!m.o.userData.wheels&&m.o.parent===world&&!m.o.userData.prh){m.kaki=!!m.lat&&m.len>2;const P=moverPose(m,m.s);if(m.sp<2.8&&m.s<m.len-.2&&tahanOrang(m.o,Math.sin(P.h),Math.cos(P.h))){L.push([m,m.sp]);m.sp=0;continue}if(m.kaki){const t=halus(m),r=t.R[Math.min(t.n-1,Math.round(m.s/t.d))];if(r>1.05){L.push([m,m.sp]);m.sp/=r}}}if(!m.o.userData.wheels||m.o.parent!==world||m.o.userData.prh)continue;let b=1e9;if(!m.rev){if(!bolehMulai(m,dt)){b=0;LLA.stat.mulai++}else{b=batasSimpang(m.o,null,m);b=Math.min(b,lajuTikung(m),remOrang(m.o,l=>poseM(m,l),m.cv||0,dt))}}if(b<m.sp){L.push([m,m.sp]);m.sp=b}}const A=[];for(const m of movers)if((m.o.userData.wheels||m.kaki)&&m.len>.6)A.push([m,m.o.rotation.y]);
  try{return s0.apply(this,arguments)}finally{for(const[m,v]of L)m.sp=v;const M=new Set(movers);for(const[m,h0]of A){const o=m.o;if(!M.has(m)){if(o.userData.wheels)o.rotation.z=0;continue}if(o.parent!==world||o.userData.prh)continue;const P=moverPose(m,m.s),v=m.cv||0;o.position.x=P.x;o.position.z=P.z;if(m.kaki){o.rotation.y=h0+bulat(P.h-h0)*Math.min(1,dt*9);continue}
    if(!m.awal){m.awal=1;if(Math.abs(bulat(P.h+(m.rev?Math.PI:0)-h0))>1.1){o.rotation.y=P.h+(m.rev?Math.PI:0);continue}}/* baru muncul di jalan: langsung searah jalurnya */const d=bulat(P.h+(m.rev?Math.PI:0)+(m.dar&&m.ovV?Math.atan2(m.ovV,Math.max(1.5,v))*.8:0)-h0),mr=dt*(.15+v*1.5);o.rotation.y=h0+Math.max(-mr,Math.min(mr,d));miring(o,h0,v,dt)}}}}
/* siapa pun yang mau turun ke badan jalan menunggu di tepi sampai aman; yang sudah di jalan berhenti sejenak kalau ada kendaraan tepat di depan langkahnya */
const PJ=new Map(),kunciJ=(x,z)=>Math.round(x/.4)*4096+Math.round(z/.4);let jln=null;const diJalan=(x,z)=>{if(!jln){jln=new Set();for(const e of EDGES)for(let s=0;s<=e.len;s+=.3){const q=posAt(e,1,s,0);if(e.out&&q[0]<-60)continue;const U=e.wide?2.6:1.2;for(let u=-U;u<=U+.01;u+=.2)jln.add(kunciJ(q[0]+q[3]*u,q[1]-q[2]*u))}}return jln.has(kunciJ(x,z))};
const tahanOrang=(o,ux,uz)=>{const p=o.position;let b=PJ.get(o);if(!diJalan(p.x,p.z)){if(!diJalan(p.x+ux*.45,p.z+uz*.45)){if(b)PJ.delete(o);return false}
    if(b&&b.izin>T)return false;if(b&&b.tahan&&T-(DILIHAT.get(o)||-9)<.3){b.izin=T+2.5;b.tn=0;return b.tahan=false}/* dulu saling tunggu */if(b&&T-b.x<.25)return b.tahan;if(!b)PJ.set(o,b={t:T,izin:0,tn:0});b.x=T;let L=.8;while(L<4.2&&diJalan(p.x+ux*L,p.z+uz*L))L+=.3;
    if(T-b.t>14||aman([p.x+ux*.3,p.z+uz*.3],[p.x+ux*(L+.2),p.z+uz*(L+.2)])){b.izin=T+2;b.tn=0;return b.tahan=false}return b.tahan=true}
  if(!b)PJ.set(o,b={t:T,izin:0,tn:0});if(b.tn>8)return false;
  for(const k of LLA.kv){if(k.v<.45)continue;const P=k.o.position;if((P.x-p.x)**2+(P.z-p.z)**2>16)continue;const hl=hlOf(k.o)+.12,hw=vHW(k.o)+.1;for(const L of[0,k.v*.25,k.v*.5]){const Z=L?k.a?poseA(k.a,L):k.m?poseM(k.m,L):null:{x:P.x,z:P.z,h:k.o.rotation.y};if(!Z)break;const s=Math.sin(Z.h),c=Math.cos(Z.h),di=t=>{const x=p.x+ux*t-Z.x,z=p.z+uz*t-Z.z;return Math.abs(x*s+z*c)<hl&&Math.abs(x*c-z*s)<hw};if(!di(0)&&(di(.3)||di(.6)||di(.9))){b.tn+=.05;return true}}}return false};
const awas=()=>{for(const a of agents){if(a.kind!=='p'||a.dead||!a.q||!a.q.length||a.qw>0||!a.o.visible)continue;const p=a.o.position,q=a.q[0],dx=q[0]-p.x,dz=q[1]-p.z,d=Math.hypot(dx,dz);if(d<.12)continue;if(tahanOrang(a.o,dx/d,dz/d)){a.qw=.1;a.thn=1}}};
{const m0=moveAgents;moveAgents=function(dt){data();atur();awas();return m0.apply(this,arguments)}}
/* ---------- 2. warga di simpang ---------- */
/* keluar rumah: turun di ruas (bukan di tengah simpang), di trotoar sisi rumahnya */
const tepi=a=>{const n=a.e.len;if(n>ZD*2+.2)a.s=Math.max(ZD+.05,Math.min(n-ZD-.05,a.s));const P=a.o.position,W=Math.abs(a.lat)||1.5,A=posAt(a.e,a.dir,a.s,W),C=posAt(a.e,a.dir,a.s,-W);a.lat=Math.hypot(A[0]-P.x,A[1]-P.z)<=Math.hypot(C[0]-P.x,C[1]-P.z)?W:-W};
{const c0=comeOut;comeOut=function(a){const r=c0.apply(this,arguments);if(a.kind==='p'&&a.e)tepi(a);return r}}
for(const a of agents)if(a.kind==='p'&&a.e&&a.e.len>ZD*2+.2)a.s=Math.max(ZD+.05,Math.min(a.e.len-ZD-.05,a.s));
const aman=(p,q)=>{const dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l,di=(o,Z)=>{const s=Math.sin(Z.h),c=Math.cos(Z.h),hl=hlOf(o)+.15,hw=vHW(o)+.25;for(let t=0;t<=l;t+=.4){const x=p[0]+ux*t-Z.x,z=p[1]+uz*t-Z.z;if(Math.abs(x*s+z*c)<hl&&Math.abs(x*c-z*s)<hw)return true}return false};
  for(const k of LLA.kv){const P=k.o.position,D=1+k.v*.75;if(Math.hypot(P.x-(p[0]+q[0])/2,P.z-(p[1]+q[1])/2)>D+6)continue;if(di(k.o,{x:P.x,z:P.z,h:k.o.rotation.y}))return false;if(k.v<.3)continue;for(let L=.6;L<=D;L+=.7){const Z=k.a?poseA(k.a,L):k.m?poseM(k.m,L):null;if(!Z)break;if(di(k.o,Z))return false}}return true};
const pojok={};const cabang=k=>pojok[k]||(pojok[k]=G[k].map(q=>{const u=dirFrom(q.e,q.dir,true);return{e:q.e,dir:q.dir,u,a:Math.atan2(u[1],u[0])}}).sort((a,b)=>a.a-b.a));
planCross=function(a,oe,od){const k=od>0?oe.b:oe.a,n=ND[k],C=cabang(k),N=C.length,W=Math.max(1.68,Math.abs(a.lat)||1.5),h0=a.lat>0?1:-1,h1=-h0,i0=C.findIndex(c=>c.e===oe&&c.dir===-od),i1=C.findIndex(c=>c.e===a.e&&c.dir===a.dir);if(i0<0||i1<0)return;
  const ttk=(i,h)=>{const q=posAt(C[i].e,C[i].dir,Math.min(ZD,C[i].e.len/2),-h*(C[i].e.wide?Math.max(3,W):W)/* jalan lebar: tunggu di trotoar, bukan di aspal */);return[q[0],q[1]]};
  const putar=d=>{let i=i0,h=h0,c=0;const P=[ttk(i,h)];for(let g=0;g<20&&!(i===i1&&h===h1);g++){if(h===d){const j=(i+d+N)%N;let s=(C[j].a-C[i].a)*d;while(s<=.01)s+=Math.PI*2;const r=s>3.5?W*1.42:W*1.05,di=f=>{const w=C[i].a+s*d*f;P.push([n[0]+Math.cos(w)*r,n[1]+Math.sin(w)*r])};if(s>5.2){di(.375);di(.625)}else if(s>2.6)di(.5);i=j;h=-d;P.push(ttk(i,h));c+=.1}
      else{P[P.length-1].sb=1;h=d;P.push(ttk(i,h));c+=hasZ(C[i].e,k)?1:1.4}}return{P,c}};
  const A=putar(1),Bq=putar(-1),P=(A.c<=Bq.c?A:Bq).P;
  a.q=P.map(p=>[p[0],p[1]])};
const ad0=advance;advance=function(a,dt,spd){if(a.kind!=='p')return ad0.apply(this,arguments);a.s+=dt*spd;if(a.s<a.e.len-ZD)return;const oe=a.e,od=a.dir,node=od>0?oe.b:oe.a,n=a.next||pickNext(a,node,oe,od);a.next=null;
  if(!n){a.dir=-a.dir;a.lat=-a.lat;a.s=ZD;return}a.e=n.e;a.dir=n.dir;a.s=ZD;planCross(a,oe,od,ND[node])}}
