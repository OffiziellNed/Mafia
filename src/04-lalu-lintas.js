/* Mafia: Kota Kecil — Kendaraan, warga & lalu lintas */
/* rute di jaringan jalan (dipakai kendaraan, warga, dan pemain) */
/* JTX: ruas jalan yang ditutup sementara (mis. demo alun-alun) — dianggap terlarang oleh owOK (lalu lintas, rdj/tripHd, routeV); dijkstra/route ikut menghindar saat JTX.kend=1 (dipakai pembungkus mover kendaraan) */
const JTX=new Set();
function nearestOnEdge(x,z){let best={d2:1e9};for(const e of EDGES)for(let i=0;i<e.pts.length;i++){const p=e.pts[i],d=(p[0]-x)**2+(p[1]-z)**2;if(d<best.d2)best={d2:d,e,i}}return best}
function dijkstra(src){const dist={},prev={},Q=new Set(Object.keys(G));Q.forEach(k=>dist[k]=1e9);dist[src]=0;
  while(Q.size){let u=null;for(const k of Q)if(u===null||dist[k]<dist[u])u=k;Q.delete(u);for(const{e,dir}of G[u]){if(JTX.kend&&JTX.has(e))continue;const v=dir>0?e.b:e.a,nd=dist[u]+e.len;if(nd<dist[v]){dist[v]=nd;prev[v]={u,e,dir}}}}return{dist,prev}}
function slice(e,i0,i1){const o=[];if(i0<=i1)for(let i=i0;i<=i1;i++)o.push(e.pts[i]);else for(let i=i0;i>=i1;i--)o.push(e.pts[i]);return o}
function route(x0,z0,x1,z1){const A=nearestOnEdge(x0,z0),Z=nearestOnEdge(x1,z1);let pts;
  if(A.e===Z.e)pts=slice(A.e,A.i,Z.i);else{let best=null;const LA=A.e.pts.length-1,LZ=Z.e.pts.length-1;
    for(const[sn,sc,sl]of[[A.e.a,A.e.cum[A.i],slice(A.e,A.i,0)],[A.e.b,A.e.len-A.e.cum[A.i],slice(A.e,A.i,LA)]]){const D=dijkstra(sn);
      for(const[tn,tc,tl]of[[Z.e.a,Z.e.cum[Z.i],slice(Z.e,0,Z.i)],[Z.e.b,Z.e.len-Z.e.cum[Z.i],slice(Z.e,LZ,Z.i)]]){const c=sc+D.dist[tn]+tc;if(!best||c<best.c)best={c,sl,tl,D,tn}}}
    const segs=[];let n=best.tn;while(best.D.prev[n]){segs.unshift(best.D.prev[n]);n=best.D.prev[n].u}
    const mid=[];segs.forEach(({e,dir})=>{const L=e.pts.length-1;mid.push(...(dir>0?slice(e,0,L):slice(e,L,0)))});pts=[...best.sl,...mid,...best.tl]}
  const all=[[x0,z0],...pts,[x1,z1]],out=[all[0]];for(const p of all){const q=out[out.length-1];if(Math.hypot(p[0]-q[0],p[1]-q[1])>.05)out.push(p)}return out}
/* rute tanpa putar balik: lanjut lurus searah hadap kendaraan sampai simpang berikutnya, lalu jalur terpendek ke tujuan
   (ruas jalan tempat kendaraan berhenti tidak boleh dilewati balik) */
function routeFwd(x0,z0,ang,x1,z1){const A=nearestOnEdge(x0,z0),e=A.e,hx=Math.sin(ang),hz=Math.cos(ang),L=e.pts.length-1;
  const pA=e.pts[Math.max(0,A.i-1)],pB=e.pts[Math.min(L,A.i+1)],toB=(pB[0]-pA[0])*hx+(pB[1]-pA[1])*hz>=0;
  const sn=toB?e.b:e.a,sl=toB?slice(e,A.i,L):slice(e,A.i,0),Z=nearestOnEdge(x1,z1);
  /* tujuan di ruas yang sama dan ada di depan: langsung */
  if(Z.e===e&&(toB?Z.i>=A.i:Z.i<=A.i))return route(x0,z0,x1,z1);
  const dist={},prev={},Q=new Set(Object.keys(G));Q.forEach(k=>dist[k]=1e9);dist[sn]=0;
  while(Q.size){let u=null;for(const k of Q)if(u===null||dist[k]<dist[u])u=k;Q.delete(u);if(dist[u]>=1e9)break;
    for(const q of G[u]){if(q.e===e||!owOK(q.e,q.dir))continue;const v=q.dir>0?q.e.b:q.e.a,nd=dist[u]+q.e.len;if(nd<dist[v]){dist[v]=nd;prev[v]={u,e:q.e,dir:q.dir}}}}
  const LZ=Z.e.pts.length-1;let best=null;for(const[tn,tc,tl]of[[Z.e.a,Z.e.cum[Z.i],slice(Z.e,0,Z.i)],[Z.e.b,Z.e.len-Z.e.cum[Z.i],slice(Z.e,LZ,Z.i)]]){
    if(Z.e===e&&tn!==sn||!owOK(Z.e,tn===Z.e.a?1:-1))continue;const c=dist[tn]+tc;if(c<1e9&&(!best||c<best.c))best={c,tl,tn}}
  if(!best)return routeV(x0,z0,x1,z1);
  const segs=[];let n=best.tn;while(prev[n]){segs.unshift(prev[n]);n=prev[n].u}
  const mid=[];segs.forEach(({e,dir})=>{const L2=e.pts.length-1;mid.push(...(dir>0?slice(e,0,L2):slice(e,L2,0)))});
  const all=[[x0,z0],...sl,...mid,...best.tl,[x1,z1]],out=[all[0]];for(const p of all){const q=out[out.length-1];if(Math.hypot(p[0]-q[0],p[1]-q[1])>.05)out.push(p)}return out}
/* rute kendaraan yang mematuhi jalan satu arah (Tata Kota); kalau tak ada jalan sah, kembali ke route() biasa */
function routeV(x0,z0,x1,z1){if(typeof owOK!=='function')return route(x0,z0,x1,z1);const A=nearestOnEdge(x0,z0),Z=nearestOnEdge(x1,z1),ea=A.e,ez=Z.e;
  const tidy=all=>{const out=[all[0]];for(const p of all){const q=out[out.length-1];if(Math.hypot(p[0]-q[0],p[1]-q[1])>.05)out.push(p)}return out};
  if(ea===ez){const d=Z.i>=A.i?1:-1;if(owOK(ea,d))return tidy([[x0,z0],...slice(ea,A.i,Z.i),[x1,z1]])}
  let best=null;const LA=ea.pts.length-1,LZ=ez.pts.length-1;
  for(const[sn,sc,sl,sd]of[[ea.b,ea.len-ea.cum[A.i],slice(ea,A.i,LA),1],[ea.a,ea.cum[A.i],slice(ea,A.i,0),-1]]){if(!owOK(ea,sd))continue;
    const dist={},prev={},Q=new Set(Object.keys(G));Q.forEach(k=>dist[k]=1e9);dist[sn]=0;
    while(Q.size){let u=null;for(const k of Q)if(u===null||dist[k]<dist[u])u=k;Q.delete(u);if(dist[u]>=1e9)break;
      for(const q of G[u]){if(!owOK(q.e,q.dir))continue;const v=q.dir>0?q.e.b:q.e.a,nd=dist[u]+q.e.len;if(nd<dist[v]){dist[v]=nd;prev[v]={u,e:q.e,dir:q.dir}}}}
    for(const[tn,tc,tl,td]of[[ez.a,ez.cum[Z.i],slice(ez,0,Z.i),1],[ez.b,ez.len-ez.cum[Z.i],slice(ez,LZ,Z.i),-1]]){if(!owOK(ez,td))continue;const c=sc+dist[tn]+tc;if(c<1e9&&(!best||c<best.c))best={c,sl,tl,prev,tn}}}
  /* tujuan/asal terkurung penutupan jalan: tetap ikut arah, lewat ruas yang ditutup */if(!best&&JTX.size&&!JTX.lewat)return rutePol(x0,z0,x1,z1);
  if(!best)return route(x0,z0,x1,z1);
  const segs=[];let n=best.tn;while(best.prev[n]){segs.unshift(best.prev[n]);n=best.prev[n].u}
  const mid=[];segs.forEach(({e,dir})=>{const L=e.pts.length-1;mid.push(...(dir>0?slice(e,0,L):slice(e,L,0)))});
  return tidy([[x0,z0],...best.sl,...mid,...best.tl,[x1,z1]])}
/* ---------- KENDARAAN ---------- */
function taper(w,h,d1,d2,off){const k='t'+[w,h,d1,d2,off];if(GC[k])return GC[k];const g=new THREE.BoxGeometry(w,h,d1),p=g.attributes.position;
  for(let i=0;i<p.count;i++)if(p.getY(i)>0)p.setZ(i,p.getZ(i)*d2/d1+off);g.computeVertexNormals();return GC[k]=g}
function wheelGeo(r,wd,rim='#d9d6cf'){const k='wh'+r+'_'+wd+rim;if(GC[k])return GC[k];const parts=[[CYL(r,r,wd,12),'#26221f'],[CYL(r*.62,r*.62,wd+.012,10),rim],[CYL(r*.26,r*.26,wd+.03,8),'#5d5a55']],geos=[],cols=[];
  parts.forEach(([q,c])=>{const g2=q.toNonIndexed(),n=g2.attributes.position.count,C=new Float32Array(n*3),cc=new THREE.Color(c);for(let j=0;j<n;j++){C[j*3]=cc.r;C[j*3+1]=cc.g;C[j*3+2]=cc.b}geos.push(g2);cols.push(C)});
  const g=concatGeo(geos,true);let N=0;cols.forEach(C=>N+=C.length);const CC=new Float32Array(N);let o=0;cols.forEach(C=>{CC.set(C,o);o+=C.length});g.setAttribute('color',new THREE.BufferAttribute(CC,3));return GC[k]=g}
function wheel(g,x,z,r=.17,wd=.14,rim){const w=add(wheelGeo(r,wd,rim),vmat('t|{}|0|0',M('#26221f')),g,x,r,z,{rz:Math.PI/2,edge:false});w.userData.keep=1;g.userData.wheels.push(w);return w}
const lights=(g,w,y,zf,zb)=>{for(const s of[-1,1]){glowBox(g,.16,.09,.04,'#fff3c4',s*(w/2-.13),y,zf);glowBox(g,.16,.08,.04,'#d23b2e',s*(w/2-.13),y,zb)}};
/* gaya cel kendaraan: kaca berkilau + garis putih pantulan, cat berkilap, garis tinta, mesh digabung */
const GLASSC=new Set(['#4a5c68','#3d4f5c']);
function vehStyle(g,k){const gl=[];g.traverse(o=>{if(o.isMesh&&o.material&&o.material.color&&GLASSC.has('#'+o.material.color.getHexString())&&o.material.type==='MeshToonMaterial'){o.material=MP('#'+o.material.color.getHexString(),'kaca');gl.push(o)}});
  gl.forEach(o=>{const pa=o.geometry.parameters;if(!pa||!pa.width)return;for(const[f,w]of[[-.18,.07],[.02,.035]]){const s=add(BX(.012,(pa.height||.3)*.8,w),glow('#e9f3f7'),o,0,0,0,{edge:false,cs:false,noink:true});s.rotation.x=.7;
    s.position.set(0,0,f*(pa.depth||1));const s2=add(BX(.012,(pa.height||.3)*.8,w),glow('#e9f3f7'),o,0,0,0,{edge:false,cs:false,noink:true});s2.rotation.x=.7;s.position.x=pa.width/2+.004;s2.position.set(-pa.width/2-.004,0,f*(pa.depth||1))}});
  g.userData.inkAll=1;texify(g,k);mergeGroup(g)}
let VCOL=null;function vehicle0(type){const g=new THREE.Group();g.userData.wheels=[];g.userData.len=type==='truk'||type==='angkot'?3.4:2;g.userData.job={sedan:'Pengusaha',angkot:'Sopir angkot',pickup:'Pedagang sayur',truk:'Sopir truk',polisi:'Polisi patroli'}[type];
  if(type==='sedan'||type==='polisi'){const c=type==='polisi'?'#f4f2ec':VCOL||rp(['#c2412f','#3f7fb5','#e9e4d8','#2b2420','#e3b23c','#7a8c96']);
    box(g,.86,.3,1.86,c,0,.16,0);add(taper(.76,.32,1.02,.62,-.05),'#4a5c68',g,0,.62,-.08);box(g,.74,.05,.6,c,0,.77,-.12);
    box(g,.9,.1,.1,'#3a3532',0,.16,.95,{edge:false});box(g,.9,.1,.1,'#3a3532',0,.16,-.95,{edge:false});lights(g,.86,.36,.94,-.94);
    for(const s of[-1,1])box(g,.08,.06,.1,c,s*.46,.55,.28,{edge:false});
    if(type==='polisi'){box(g,.87,.1,1.5,'#34548a',0,.32,0,{edge:false});g.userData.siren=[glowBox(g,.18,.1,.16,'#ff3b30',-.12,.82,-.12),glowBox(g,.18,.1,.16,'#3b7bff',.12,.82,-.12)]}
    for(const[x,z]of[[-.42,.6],[.42,.6],[-.42,-.6],[.42,-.6]])wheel(g,x,z)}
  else if(type==='angkot'){const c=rp(['#2f7fb8','#e3b23c','#3f8a5e','#c2412f','#7b5ea7']);
    box(g,.96,.9,1.7,c,0,.18,-.12);add(taper(.96,.36,.5,.2,.12),c,g,0,.42,.86);box(g,.98,.3,1.5,'#3d4f5c',0,.62,-.15,{edge:false});
    box(g,.98,.08,1.72,'#f4efe6',0,.45,-.12,{edge:false});box(g,.8,.06,1.2,'#5d5a55',0,1.1,-.2);lights(g,.96,.3,1.12,-.98);
    for(const[x,z]of[[-.44,.62],[.44,.62],[-.44,-.62],[.44,-.62]])wheel(g,x,z,.16)}
  else if(type==='pickup'){const c=rp(['#e9e4d8','#3f7fb5','#8c4a3a']);
    box(g,.9,.32,2,c,0,.18,0);box(g,.88,.42,.7,c,0,.5,.45);box(g,.9,.22,.5,'#4a5c68',0,.62,.5,{edge:false});
    for(const s of[-1,1])box(g,.06,.28,1.05,c,s*.42,.5,-.45);box(g,.86,.28,.06,c,0,.5,-.98);
    box(g,.4,.3,.4,'#c9a46b',-.15,.5,-.4);box(g,.32,.25,.32,'#3f8a5e',.2,.5,-.65);lights(g,.9,.36,1.01,-1.01);
    for(const[x,z]of[[-.43,.62],[.43,.62],[-.43,-.62],[.43,-.62]])wheel(g,x,z)}
  else if(type==='jenazah'){box(g,1,1,2.1,'#1d1b1a',0,.2,-.15);add(taper(1,.4,.55,.25,.14),'#1d1b1a',g,0,.42,1.12);box(g,1.02,.3,1.5,'#3d4f5c',0,.72,-.15,{edge:false});box(g,1.02,.08,2.12,'#d8c08a',0,.5,-.15,{edge:false});
    for(const s of[-1,1]){box(g,.03,.32,.08,'#f6f4ef',s*.52,.75,-.6,{edge:false,cs:false});box(g,.03,.08,.26,'#f6f4ef',s*.52,.82,-.6,{edge:false,cs:false})}box(g,.9,.06,1.4,'#2b2420',0,1.21,-.2,{edge:false});lights(g,1,.32,1.37,-1.22);
    for(const[x,z]of[[-.46,.7],[.46,.7],[-.46,-.75],[.46,-.75]])wheel(g,x,z,.17)}
  else if(type==='ambulans'){box(g,1,1,2,'#f6f4ef',0,.2,-.1);add(taper(1,.4,.55,.25,.14),'#f6f4ef',g,0,.42,1.12);box(g,1.02,.28,1.4,'#3d4f5c',0,.72,-.05,{edge:false});box(g,1.02,.12,2.02,'#e8692c',0,.48,-.1,{edge:false});
    for(const s of[-1,1]){glowBox(g,.04,.3,.1,'#d23b2e',s*.52,.62,-.6);glowBox(g,.04,.1,.3,'#d23b2e',s*.52,.72,-.6)}
    g.userData.siren=[glowBox(g,.22,.1,.18,'#ff3b30',-.18,1.2,.3),glowBox(g,.22,.1,.18,'#f6f4ef',.18,1.2,.3)];lights(g,1,.32,1.37,-1.12);
    for(const[x,z]of[[-.46,.7],[.46,.7],[-.46,-.7],[.46,-.7]])wheel(g,x,z,.17)}
  else{ // truk
    box(g,1.06,.9,.95,'#d2693f',0,.22,1);box(g,1.08,.35,.4,'#4a5c68',0,.72,1.3,{edge:false});box(g,1.1,1.25,2.3,'#4f7a52',0,.3,-.7);box(g,1.12,.06,2.32,'#3c5e3f',0,1.55,-.7);
    box(g,1.08,.12,3.4,'#3a3532',0,.22,0,{edge:false});lights(g,1.06,.45,1.48,-1.86);
    for(const[x,z]of[[-.5,1],[.5,1],[-.5,-.8],[.5,-.8],[-.5,-1.4],[.5,-1.4]])wheel(g,x,z,.2,.18)}
  if(g.userData.siren)g.userData.siren.forEach(m=>m.userData.keep=1);vehStyle(g,3);return g}
function motor(){const g=new THREE.Group();g.userData.wheels=[];wheel(g,0,.42,.15,.08);wheel(g,0,-.4,.15,.08);box(g,.16,.12,.08,'#2b2420',0,.5,.5,{edge:false});glowBox(g,.12,.08,.04,'#fff3c4',0,.52,.545);glowBox(g,.12,.05,.03,'#d23b2e',0,.4,-.48);for(const sd of[-1,1])glowBox(g,.04,.03,.03,'#ffb347',sd*.1,.46,.5);
  box(g,.12,.12,.8,'#2b2420',0,.2,0,{edge:false});box(g,.24,.3,.32,rp(['#c2412f','#2b2420','#3f7fb5','#e9e4d8']),0,.24,.32);
  box(g,.22,.1,.46,'#2b2420',0,.42,-.08,{edge:false});box(g,.46,.04,.04,'#5d5a55',0,.68,.36,{edge:false});
  const ojol=R()<.55,jk=ojol?'#2f9e5b':rp(SHIRT),sk=rp(SKIN),pn=rp(PANTS),O={edge:false},NI={edge:false,noink:true};
  {const t=add(CYL(.13,.1,.32,12),MP(jk),g,0,.67,-.12,O);t.scale.z=.7;t.rotation.x=.18;const sh=add(SPH(.13,12,.5),MP(jk),g,0,.82,-.1,O);sh.scale.set(1,.4,.7);
    for(const s of[-1,1]){const th=add(CYL(.05,.045,.34,8),MP(pn),g,s*.08,.5,.04,O);th.rotation.x=Math.PI/2;const sl=add(CYL(.042,.036,.36,8),MP(jk),g,s*.15,.74,.08,O);sl.rotation.x=1.05;add(SPH(.032,8),MP(sk,'kulit'),g,s*.17,.66,.24,O)}
    add(CYL(.035,.04,.07,8),MP(sk,'kulit'),g,0,.88,-.08,O);const hd=add(SPH(.1,14),MP(sk,'kulit'),g,0,.97,-.08,O);hd.scale.set(.94,1.04,.98);
    for(const s of[-1,1]){const w=add(SPH(.018,8),glow('#fbf7ef'),g,s*.036,.975,.004,NI);w.scale.set(1,1.1,.45);const ir=add(SPH(.012,8),MP('#241a14','kilap'),g,s*.035,.973,.011,NI);ir.scale.set(1,1.15,.4)}
    const hm=add(SPH(.125,14,.6),MP(ojol?'#2f9e5b':rp(['#2b2420','#c2412f','#e9e4d8']),'kilap'),g,0,.99,-.09,O);hm.rotation.x=-.25;
    const vz=add(SPH(.127,14,.22),MP('#3d4f5c','kaca'),g,0,.99,-.085,NI);vz.rotation.x=1.1}
  if(ojol&&R()<.5)box(g,.3,.3,.3,'#2f9e5b',0,.5,-.45);g.userData.ojol=ojol;texify(g,2);vehStyle(g,3);return g}
/* ---------- WARGA & LALU LINTAS DI JALAN ---------- */
const G={};EDGES.forEach(e=>{(G[e.a]=G[e.a]||[]).push({e,dir:1});(G[e.b]=G[e.b]||[]).push({e,dir:-1})});
/* traffic ala Cities Skylines: tiap kendaraan punya tujuan (gedung / keluar kota), rute terpendek yang menghindari ruas padat,
   sampai tujuan lalu parkir (hilang sebentar), kemudian berangkat lagi ke tujuan baru */
/* jalan satu arah (Tata Kota): S.oneway[e.ix] = 1 (hanya a→b) | -1 (hanya b→a); kosong = dua arah. Hanya untuk kendaraan */
EDGES.forEach((e,i)=>e.ix=i);
/* owSah: arah yang sah di ruas itu, terlepas dari penutupan jalan; JTX.lewat=1: petugas boleh melewati ruas yang ditutup (tetap mematuhi arah) */
const owSah=(e,d)=>{const w=typeof S!=='undefined'&&S.oneway?S.oneway[e.ix]:0;return!w||w===d};
const owOK=(e,d)=>!(JTX.size&&!JTX.lewat&&JTX.has(e))&&owSah(e,d);
function rutePol(x0,z0,x1,z1){const l=JTX.lewat;JTX.lewat=1;try{return routeV(x0,z0,x1,z1)}finally{JTX.lewat=l}}
/* jarak terpendek dari tiap simpul MENUJU simpul n, mematuhi arah jalan */
function rdj(n){const dist={},Q=new Set(Object.keys(G));Q.forEach(k=>dist[k]=1e9);dist[n]=0;
  while(Q.size){let u=null;for(const k of Q)if(u===null||dist[k]<dist[u])u=k;Q.delete(u);if(dist[u]>=1e9)break;
    for(const{e,dir}of G[u]){if(!owOK(e,-dir))continue;const v=dir>0?e.b:e.a,nd=dist[u]+e.len;if(nd<dist[v])dist[v]=nd}}return dist}
const DJC={};const djd=n=>DJC[n]||(DJC[n]=rdj(n));
const TRIPX=new Set(['lapak','park','tpu','sawah','ladang','kandang']);
function tripHd(e,d){const A=djd(e.a),Bd=djd(e.b),h={},fa=owOK(e,1),fb=owOK(e,-1);for(const k in A)h[k]=Math.min(fa?A[k]+d:1e9,fb?Bd[k]+e.len-d:1e9);return h}
/* hitung ulang rute kendaraan setelah aturan arah berubah / save dimuat */
function owRefresh(){for(const k in DJC)delete DJC[k];for(const a of agents){if(a.kind==='p')continue;
  if(a.hp){const n=nearestOnEdge(a.hp[0],a.hp[1]);a.hd=tripHd(n.e,n.e.cum[n.i])}if(a.tgt)a.tgt.hd=tripHd(a.tgt.e,a.tgt.d);a.next=null;
  if(!a.o.visible&&!owSah(a.e,a.dir)){a.dir=-a.dir;a.s=Math.max(0,a.e.len-a.s)}}}
const owFix=a=>{if(a.kind!=='p'&&!owSah(a.e,a.dir)){a.dir=-a.dir;a.s=Math.max(0,a.e.len-a.s)}};
function newTrip(a){a.tgt=null;
  if(R()<.1){const oe=EDGES.find(e=>e.out&&(e.a==='X1'||e.b==='X1'));if(oe){const d=oe.a==='X1'?0:oe.len;a.tgt={e:oe,d,out:1,hd:tripHd(oe,d)};return}}
  const pool=B.filter(b=>!TRIPX.has(b.kind));
  for(let k=0;k<8;k++){const b=pool[Math.floor(R()*pool.length)];if(!b)break;const f=b.ry||0,hd2=(b.d||4)/2+.9,dx=b.x+Math.sin(f)*hd2,dz=b.z+Math.cos(f)*hd2;
    if(k<7&&Math.hypot(dx-a.o.position.x,dz-a.o.position.z)<30)continue;const n=nearestOnEdge(dx,dz);if(n.e.out)continue;
    const hd=tripHd(n.e,n.e.cum[n.i]);if(k<7&&n.e!==a.e&&hd[a.dir>0?a.e.b:a.e.a]>=1e8)continue;/* tujuan tak terjangkau (aturan satu arah) */
    a.tgt={e:n.e,d:n.e.cum[n.i],hd,b};return}}
function tripPick(a,o){const T0=a.tgt;let best=null,bv=1e9;
  for(const c of o){let v;if(c.e===T0.e)v=c.dir>0?T0.d:c.e.len-T0.d;else{const far=c.dir>0?c.e.b:c.e.a,h=T0.hd[far];v=c.e.len+(h===undefined?1e6:h)}
    if(VEH)for(const b of VEH)if(b!==a&&!b.dead&&b.o.visible&&b.e===c.e&&b.dir===c.dir)v+=4;/* ruas padat dihindari */
    v+=R()*2;if(v<bv){bv=v;best=c}}return best}
function tripTick(a){if(a.kind==='p'||!a.o.visible||a.st!=='out'||a.hold||a.follow||a.pit||(a.q&&a.q.length)||selA===a||(a.home&&a.goHome))return;
  if(!a.tgt){newTrip(a);return}const t=a.tgt;if(t.out||a.e!==t.e)return;const d=a.dir>0?a.s:a.e.len-a.s;
  if(Math.abs(d-t.d)<1.2)newTrip(a)}/* sampai tujuan: langsung lanjut ke tujuan berikutnya (tidak disembunyikan di tengah jalan) */
const agents=[];const hbM=new THREE.MeshBasicMaterial();
const KINDS={p:[person,[1,1.6],()=>R()<.5?1.5:-1.5],m:[motor,[5,7],()=>.85],c:[()=>vehicle(rp(['sedan','sedan','angkot','angkot','pickup','truk','polisi'])),[4,5.5],()=>.7]};
function spawnOne(kind){const[make,sp,lat]=KINDS[kind];const o=make();let e=EDGES[Math.floor(R()*EDGES.length)],s0=null;const dd=R()<.5?1:-1;
  if(kind!=='p')for(let k=0;k<40;k++){const e2=EDGES[Math.floor(R()*EDGES.length)];if(e2.out||e2.len<9||JTX.has(e2))continue;const d=4+R()*(e2.len-8);
    if(agents.some(b=>b.kind!=='p'&&b.e===e2&&Math.abs((b.dir>0?b.s:b.e.len-b.s)-d)<6))continue;e=e2;s0=d;break}
  const hb=new THREE.Mesh(kind==='c'?CYL(1,1,1.3,8):CYL(.45,.45,1.4,6),hbM);hb.position.y=.7;hb.visible=false;o.add(hb);
  const a={o,kind,home:R()<(kind==='p'?.65:.5),leave:17.3+R()*2.2,back:5.2+R()*2.8,st:'out',v:0,wt:0,e,dir:dd,s:s0!==null?(dd>0?s0:e.len-s0):R()*e.len,sp:sp[0]+R()*(sp[1]-sp[0]),lat:lat()};a.id=identity(kind,o);const aid=agents.length;o.traverse(m=>{m.userData.aid=aid});agents.push(a);world.add(o);if(a.home)setHome(a);return a}
const HOMEK=new Set(['elit','men','kum','dinas','mess','kost']);
function setHome(a){const pool=a.kind==='p'?B.filter(b=>HOMEK.has(b.kind)):B.filter(b=>!['lapak','park','tpu','sawah','ladang','kandang'].includes(b.kind));const b=pool[Math.floor(R()*pool.length)];if(!b)return;
  const f=b.ry||0;a.door=[b.x+Math.sin(f)*(b.d/2+.9),b.z+Math.cos(f)*(b.d/2+.9)];const n=nearestOnEdge(a.door[0],a.door[1]);a.he=n.e;a.hp=n.e.pts[n.i];
  const D1=dijkstra(n.e.a).dist,D2=dijkstra(n.e.b).dist;a.hd={};for(const k in D1)a.hd[k]=Math.min(D1[k],D2[k])}
const OUTC={n:0};const atHome=a=>{const hp=(HOUR-5+24)%24;return hp>=a.leave-5||hp<a.back-5};
function goIn(a){a.st='in';a.o.visible=false;a.q=null}
const clearAt=(x,z,a)=>!VEH||(!VEH.some(b=>b!==a&&!b.dead&&b.o.visible&&b.st==='out'&&Math.hypot(b.o.position.x-x,b.o.position.z-z)<5)&&![...MOVV].some(o=>o.parent&&Math.hypot(o.position.x-x,o.position.z-z)<6));
function comeOut(a){if(a.kind!=='p'){const n=nearestOnEdge(a.hp[0],a.hp[1]),P=n.e.pts[n.i];if(!clearAt(P[0],P[1],a))return}a.init=a.kind==='p'?1:0;const n=nearestOnEdge(a.hp[0],a.hp[1]);a.e=n.e;a.dir=R()<.5?1:-1;if(a.kind!=='p'&&!owSah(a.e,a.dir))a.dir=-a.dir;a.s=a.dir>0?n.e.cum[n.i]:n.e.len-n.e.cum[n.i];a.next=null;a.prev=null;if(a.kind!=='p')placeNow(a);a.o.visible=true;
  if(a.kind==='p'){const f=a.rmh?a.rmh.ry||0:0,dl=a.rmh?[a.door[0]-Math.sin(f)*1.3,a.door[1]-Math.cos(f)*1.3]:null;/* mulai dari balik pintu */a.o.position.set((dl||a.door)[0],.04,(dl||a.door)[1]);a.st='walk';mover(a.o,dl?[dl,a.door,a.hp]:[a.door,a.hp],a.sp,0,()=>{a.st='out'})}else{a.st='out'}}
const ROADX=new Set(),OFFERS=[];let BOSSES=null,CURB=null,PATRON=null;
function pickNext(a,node,oe,od){let o=G[node].filter(q=>q.e!==oe&&!(a.kind==='p'&&q.e.out));if(!o.length)o=G[node].filter(q=>!(a.kind==='p'&&q.e.out&&q.e!==oe));if(!o.length)o=G[node];
  if(a.kind!=='p'){const f=o.filter(q=>owOK(q.e,q.dir));if(f.length)o=f;else{const f2=G[node].filter(q=>owOK(q.e,q.dir)),f3=f2.length?f2:G[node].filter(q=>owSah(q.e,q.dir));if(f3.length)o=f3}}
  if(ROADX.size&&a.kind!=='p'){const tn=q=>q.dir>0?q.e.b:q.e.a;if(ROADX.has(node)){/* sudah di dalam zona tertutup: pilih arah keluar (bundaran → simpang jaga → luar) */const dp=n=>!ROADX.has(n)?2:ROADX.ring&&ROADX.ring.has(n)?0:1,d0=dp(node),f=o.filter(q=>dp(tn(q))>d0),f2=G[node].filter(q=>q.e!==oe&&owSah(q.e,q.dir)&&dp(tn(q))>d0);o=f.length?f:f2.length?f2:o}
    else{const f=o.filter(q=>!ROADX.has(tn(q)));if(f.length)o=f;else{const f2=G[node].filter(q=>owSah(q.e,q.dir)&&!ROADX.has(tn(q)));if(f2.length)o=f2}}}
  /* yang mau pulang boleh menyeberang tanpa zebra supaya tidak berputar-putar di blok yang sama */if(a.kind==='p'&&!a.goHome){o=o.filter(c=>{const r=crossNeed(a,oe,od,c.e,c.dir,ND[node]);return!(r.old&&!hasZ(oe,node))&&!(r.nw&&!hasZ(c.e,node))});if(!o.length)return null}
  if(a.goHome&&a.hd){const h=o.find(c=>c.e===a.he);if(h)return h;let best=null,bv=1e9;o.forEach(c=>{const far=c.dir>0?c.e.b:c.e.a,v=a.hd[far]+c.e.len*.5+R()*3;if(v<bv){bv=v;best=c}});return best}
  if(a.tgt&&a.kind!=='p'){const t=tripPick(a,o);if(t)return t}
  return o[Math.floor(R()*o.length)]}
function advance(a,dt,spd){a.s+=dt*spd;let guard=0;while(a.s>=a.e.len&&guard++<5){a.s-=a.e.len;const oe=a.e,od=a.dir,node=a.dir>0?a.e.b:a.e.a,n=a.next||pilihLanjut(a,node,oe,od);a.next=null;if(a.kind!=='p'&&n){a.prev={e:oe,dir:od,node};const l1=lajurNanti(a,oe,od,n);a.lp=lajur(a);a.lk=l1;a.ln=null;a.mau=null}
  if(!n){a.dir=-a.dir;if(a.kind==='p')a.lat=-a.lat;a.s=0;break}a.e=n.e;a.dir=n.dir;if(a.kind==='p'){a.s=0;planCross(a,oe,od,ND[node]);break}}}
function crossNeed(a,oe,od,ne,nd2,nd){const L=a.lat,[tx,tz]=dirFrom(oe,od,false),[ux,uz]=dirFrom(ne,nd2,true),no=[tz,-tx],nn=[uz,-ux];
  const side=(P,n)=>Math.sign((P[0]-nd[0])*n[0]+(P[1]-nd[1])*n[1])||1;const Po=[nd[0]+no[0]*L,nd[1]+no[1]*L],Pn=[nd[0]+nn[0]*L,nd[1]+nn[1]*L];
  const old=side(Pn,no)!==side(Po,no),cur=old?[nd[0]-tx*ZD-no[0]*L,nd[1]-tz*ZD-no[1]*L]:Po;return{old,nw:side(cur,nn)!==side(Pn,nn)}}
let VEH=null;
/* ---------- LAJUR DI JALAN SATU ARAH ----------
   lat > 0 = sisi kiri arah jalan, < 0 = sisi kanan. Jalan dua arah: selalu kiri (a.lat). Jalan satu arah: bebas kiri/kanan (a.lk, bergeser halus sambil maju),
   tetapi sebelum belok kanan pindah ke sisi kanan, belok kiri ke sisi kiri; lurus masuk jalan dua arah → kembali ke kiri. Pindah hanya kalau sebelahnya kosong. */
const satuArah=e=>!!(typeof S!=='undefined'&&S.oneway&&S.oneway[e.ix])&&!e.wide;
const cincin=e=>/^R[NESW]$/.test(e.a)&&/^R[NESW]$/.test(e.b);/* bundaran: yang lurus di sisi dalam (kiri), sisi luar hanya untuk yang mau keluar ke kanan */
const lajur=a=>a.lk===undefined||a.lk===null?a.lat:a.lk;
const belok=(e0,d0,e1,d1)=>{const[tx,tz]=dirFrom(e0,d0,false),[ux,uz]=dirFrom(e1,d1,true),c=tx*uz-tz*ux;return c>.5?1:c<-.5?-1:0};/* 1 kanan, -1 kiri, 0 lurus */
/* ruas bundaran terlalu pendek untuk pindah sisi: ruas sesudahnya dipilih lebih awal supaya yang mau keluar ke kanan masuk dari sisi kanan */
const lanjut=(a,n)=>{if(!a.nn||a.nn.e!==n.e)a.nn={e:n.e,r:pickNext(a,n.dir>0?n.e.b:n.e.a,n.e,n.dir)};return a.nn.r};
const pilihLanjut=(a,node,e,dir)=>{const q=a.nn;a.nn=null;return q&&q.e===e&&q.r?q.r:pickNext(a,node,e,dir)};
/* lajur saat masuk ruas berikutnya */
function lajurNanti(a,e,dir,n){if(a.ln!==null&&a.ln!==undefined)return a.ln;const b=Math.abs(a.lat);if(!satuArah(n.e))return a.lat;if(cincin(n.e)){const q=lanjut(a,n);return q&&!cincin(q.e)&&belok(n.e,n.dir,q.e,q.dir)>0?-b:b}const t=belok(e,dir,n.e,n.dir);return t>0?-b:t<0?b:(lajur(a)<0?-b:b)}
function lajurKosong(a,lt){const P=posAt(a.e,a.dir,a.s,lt),G={x:P[0],z:P[1],h:Math.atan2(P[2],P[3]),l:(a.o.userData.len||2)/2+1.7,w:vHW(a.o)+.05},A=fpOf(a.o),hit=o=>o!==a.o&&o.parent&&Math.abs(o.position.x-G.x)<6&&Math.abs(o.position.z-G.z)<6&&obbOv(G,fpOf(o),0)&&!obbOv(A,fpOf(o),-.05);
  return!(VEH.some(b=>b!==a&&!b.dead&&b.o.visible&&b.st==='out'&&hit(b.o))||[...MOVV].some(hit)||[...PARKV].some(hit))}
function lajurTik(a,dt,spd){const e=a.e,b=Math.abs(a.lat),rem=e.len-a.s,ow=satuArah(e);let k=lajur(a),mau=a.lat;
  if(ow){if(!a.next&&rem<22)a.next=pilihLanjut(a,a.dir>0?e.b:e.a,e,a.dir);
    if(a.mau===null||a.mau===undefined)a.mau=k<0?-b:b;mau=a.mau;
    const t=a.next?belok(e,a.dir,a.next.e,a.next.dir):0;let wajib=0;if(a.next){if(t)wajib=t>0?-b:b;else if(!satuArah(a.next.e))wajib=b;else if(rem<15){const p=((TL[a.dir>0?e.b:e.a]||{}).app||[]).find(p=>p.e===e&&p.terus);if(p)wajib=p.terus*b/* yang lurus antre di sisi seberang: lajur belok tetap kosong */}}
    if(!wajib&&cincin(e))wajib=b;if(wajib)mau=a.mau=wajib;
    else{a.lj=(a.lj===undefined?R()*6:a.lj)-dt;/* bebas: sesekali ganti sisi, atau menyalip yang lambat di depan */if(a.lj<=0&&rem>8&&a.s>TRN){const lambat=a.gap<2.6&&a.v<a.sp*.6;if(lambat||R()<.3){if(lajurKosong(a,-mau))mau=a.mau=-mau}a.lj=lambat?2.5:4+R()*6}}}
  if(Math.abs(mau-k)>.004){/* di dalam tikungan lajur dikunci */if(rem>TRN&&!(a.prev&&a.s<TRN)&&(Math.sign(mau)===Math.sign(k)&&Math.abs(mau-k)<b*.9||lajurKosong(a,mau))){const d=spd*dt*.34;k+=Math.max(-d,Math.min(d,mau-k))}a.lk=k}else a.lk=mau;
  if(a.next&&rem<TRN+.3){if(a.ln===null||a.ln===undefined)a.ln=lajurNanti(a,e,a.dir,a.next)}else a.ln=null}
function placeNow(a){a.next=null;a.nn=null;a.prev=null;a.ln=a.mau=null;a.lk=a.kind!=='p'&&satuArah(a.e)&&R()<.5?-Math.abs(a.lat):a.lat;a.q=null;a.v=0;const[tx,tz,dx,dz]=posOn(a);a.o.position.set(tx,.04,tz);a.o.rotation.y=Math.atan2(dx,dz);a.init=1;a.lag=0;a.tp=[tx,tz];a.th=a.o.rotation.y}
/* rambu "belok kiri/kanan jalan terus" di lampu itu (TL app.terus: -1 kiri, 1 kanan) */const kiriBebas=(p,a)=>!!(p&&p.terus&&a.next&&belok(a.e,a.dir,a.next.e,a.next.dir)===p.terus);
function tlQ(a){if(!a.e)return false;const tl=TL[a.dir>0?a.e.b:a.e.a];if(!tl||a.e.len-a.s>24)return false;const ai=tl.app.findIndex(p=>p.e===a.e);return ai>=0&&(ai!==tl.g||tl.yellow)&&!kiriBebas(tl.app[ai],a)}
function unjam(a){const c=cam.t;for(let k=0;k<40;k++){const e=EDGES[Math.floor(R()*EDGES.length)];if(e.out||JTX.has(e))continue;/* jangan muncul di ruas tertutup (demo) */const s2=R()*e.len,[x,z]=posAt(e,1,s2,.6);if(k<20&&Math.hypot(x-c.x,z-c.z)<cam.dist*.3)continue;if(VEH.some(b=>b!==a&&Math.hypot(b.o.position.x-x,b.o.position.z-z)<6)||[...MOVV].some(o=>Math.hypot(o.position.x-x,o.position.z-z)<7))continue;
  a.e=e;a.dir=owSah(e,1)?1:-1;a.lat=Math.abs(a.lat);a.s=a.dir>0?s2:e.len-s2;a.q=null;a.qdone=null;a.next=null;a.prev=null;a.jam=0;a.wt=0;a.v=0;a.o.visible=false;a.outT=2+R()*3;return true}a.jam=0;return false}
function inJ(b,node){if(b.dead||b.st!=='out'||!b.o.visible)return false;const bn=b.dir>0?b.e.b:b.e.a;if(bn===node&&b.e.len-b.s<1.9)return true;return!!(b.prev&&b.prev.node===node&&b.s<TRN+.6)}
const vHW=o=>{const U=o.userData,l=U.len||2;return U.hw||(l<1.5?.24:l>2.6?.52:.45)};
function fpGap(o,q,P,h){const U=o.userData,hl=(U.len||2)/2,hw=vHW(o)+.26;if(h===undefined)h=o.rotation.y;const fx=Math.sin(h),fz=Math.cos(h),p=P||o.position,V=q.userData,ql=(V.len||2)/2,qw=vHW(q),cx=q.position.x-p.x,cz=q.position.z-p.z;
  if(cx*cx+cz*cz>(hl+ql+5)**2)return 1e9;const qh=q.rotation.y,qx=Math.sin(qh),qz=Math.cos(qh),n=Math.max(2,Math.ceil(ql/.4));let g=1e9;
  for(let i=-n;i<=n;i++){const s2=i/n*ql;for(const t of[-qw,0,qw]){const dx=cx+qx*s2+qz*t,dz=cz+qz*s2-qx*t,fd=dx*fx+dz*fz;if(fd<=-hl*.35)continue;if(Math.abs(dx*fz-dz*fx)<hw){const v=fd-hl;if(v<g)g=v}}}return g}
function aheadGap(a){const o=a.o;let g=1e9;if(!VEH)return g;const lag=a.lag||0,TP=a.tp&&lag>.03?{x:a.tp[0],z:a.tp[1]}:null;const G=q=>{let v=fpGap(o,q)-lag;if(TP){const v2=fpGap(o,q,TP,a.th);if(v2<v)v=v2}if(v<g)g=v};
  for(const b of VEH){if(b===a||b.dead||!b.o.visible||b.st!=='out')continue;G(b.o)}
  for(const q of MOVV)if(q.parent&&q!==o){if(OPP(o.rotation.y,q.rotation.y)){if(obbOv(fpOf(o),fpOf(q),.02))g=Math.min(g,0)}else G(q)}for(const q of PARKV)if(q.parent)G(q);return g}
const MOVV=new Set();function vLimit(a){const e=a.e,rem=e.len-a.s,node=a.dir>0?e.b:e.a,tl=TL[node],hl=(a.o.userData.len||(a.kind==='c'?2.1:1.15))/2;let lim=a.sp;a.red=0;const stopAt=d=>{lim=Math.min(lim,Math.max(0,d)*2.4)};if(a.kind==='m'&&!a.o.userData.len){a.o.userData.len=1.15;a.o.userData.hw=.24}
  const inside=rem<1.9||(a.prev&&a.s<TRN+.6);
  if(tl&&rem>ZD+.55){const ai=tl.app.findIndex(p=>p.e===e);if(ai>=0&&(ai!==tl.g||(tl.yellow&&rem>ZD+3))&&!kiriBebas(tl.app[ai],a)){stopAt(rem-(ZD+.95+hl));a.red=1}}
  /* pelan sebelum & saat belok: makin tajam beloknya makin pelan, direm bertahap */
  {const tc=(e0,d0,e1,d1)=>{const[t1,t2]=dirFrom(e0,d0,false),[u1,u2]=dirFrom(e1,d1,true),c=t1*u1+t2*u2;return Math.max(1.2,a.sp*(.35+.65*((1+c)/2)**2))};
   if(a.next&&rem<10)lim=Math.min(lim,tc(e,a.dir,a.next.e,a.next.dir)+Math.max(0,rem-TRN)*.9);
   if(a.prev&&a.s<TRN)lim=Math.min(lim,tc(a.prev.e,a.prev.dir,e,a.dir)+a.s*.5)}
  {const g=aheadGap(a);a.gap=g;if(g<1e8)stopAt(g-.55)}
  if(VEH&&typeof LLA==='undefined'/* sudah dicek sepanjang jalur di 136 */&&lim>0&&(rem<TRN+1.4||a.s<TRN+.6))for(const ahd of[.9,1.8]){const s0=a.s,pv=a.prev;let P;a.s=Math.min(e.len+TRN*.9,s0+ahd);try{P=posOn(a)}finally{a.s=s0;a.prev=pv}const Gp={x:P[0],z:P[1],h:Math.atan2(P[2],P[3]),l:hl,w:vHW(a.o)+.1};
    const hit=q=>q!==a.o&&Math.abs(q.position.x-Gp.x)<6&&Math.abs(q.position.z-Gp.z)<6&&obbOv(Gp,fpOf(q),.05)&&!obbOv(fpOf(a.o),fpOf(q),-.05);
    if(VEH.some(b=>b!==a&&!b.dead&&b.o.visible&&b.st==='out'&&hit(b.o))||[...MOVV].some(q=>q.parent&&hit(q))){stopAt(ahd===.9?.2:.9);a.gap=Math.min(a.gap,ahd===.9?.3:1);break}}
  if(inside)return lim;
  for(const b of VEH){if(b===a||b.dead||b.pit||b.st!=='out'||!b.o.visible)continue;if(b.e===e&&b.dir===a.dir&&b.s>a.s&&!(satuArah(e)&&Math.abs(lajur(b)-lajur(a))>vHW(a.o)+vHW(b.o)+.12)){const gap=b.s-a.s-hl-(b.o.userData.len||(b.kind==='c'?2.1:1.15))/2-.5;if(gap<5)stopAt(gap)}}
  /* giliran di simpang: antrean di 136 (LLA) */
  return lim}
function planCross(a,oe,od,nd){const L=a.lat,[tx,tz]=dirFrom(oe,od,false),[ux,uz]=dirFrom(a.e,a.dir,true),no=[tz,-tx],nn=[uz,-ux];
  const side=(P,n)=>Math.sign((P[0]-nd[0])*n[0]+(P[1]-nd[1])*n[1])||1;const Po=[nd[0]+no[0]*L,nd[1]+no[1]*L],Pn=[nd[0]+nn[0]*L,nd[1]+nn[1]*L],q=[];let cur=Po;
  if(side(Pn,no)!==side(Po,no)){const zx=nd[0]-tx*ZD,zz=nd[1]-tz*ZD;q.push([zx+no[0]*L,zz+no[1]*L],[zx-no[0]*L,zz-no[1]*L]);cur=q[q.length-1]}
  if(side(cur,nn)!==side(Pn,nn)){const zx=nd[0]+ux*ZD,zz=nd[1]+uz*ZD;q.push([zx-nn[0]*L,zz-nn[1]*L],[zx+nn[0]*L,zz+nn[1]*L]);a.s=ZD}
  if(q.length)a.q=q}
function posAt(e,dir,s,lat){const d=dir>0?s:e.len-s;let lo=0,hi=e.cum.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(e.cum[m]<=d)lo=m;else hi=m}
  const p=e.pts[lo],q=e.pts[hi],t=(d-e.cum[lo])/((e.cum[hi]-e.cum[lo])||1);let tx=(q[0]-p[0])*dir,tz=(q[1]-p[1])*dir;const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
  return[p[0]+(q[0]-p[0])*t+tz*lat,p[1]+(q[1]-p[1])*t-tx*lat,tx,tz]}
const TRN=3.2;/* batch9: radius belok lebih lebar (edge terpendek 8 > 2·TRN) */
function turnPt(e0,d0,e1,d1,node,l0,u,l1=l0){const A=posAt(e0,d0,e0.len-TRN,l0),Bq=posAt(e1,d1,TRN,l1),nd=ND[node],[tx,tz]=dirFrom(e0,d0,false),[ux,uz]=dirFrom(e1,d1,true);
  const n0=[tz,-tx],n1=[uz,-ux],cs=n0[0]*n1[0]+n0[1]*n1[1],den=Math.max(.3,1+cs),beda=Math.abs(l0-l1)>.01,q0=beda&&Math.abs(cs)<.75?(l0-cs*l1)/(1-cs*cs):l0/den,q1=beda&&Math.abs(cs)<.75?(l1-cs*l0)/(1-cs*cs):l1/den,C=[nd[0]+n0[0]*q0+n1[0]*q1,nd[1]+n0[1]*q0+n1[1]*q1],v=1-u;
  const x=v*v*A[0]+2*v*u*C[0]+u*u*Bq[0],z=v*v*A[1]+2*v*u*C[1]+u*u*Bq[1],dx=2*v*(C[0]-A[0])+2*u*(Bq[0]-C[0]),dz=2*v*(C[1]-A[1])+2*u*(Bq[1]-C[1]),l=Math.hypot(dx,dz)||1;return[x,z,dx/l,dz/l]}
function posOn(a){if(a.kind!=='p'){const rem=a.e.len-a.s;if(a.next&&rem<TRN)return turnPt(a.e,a.dir,a.next.e,a.next.dir,a.dir>0?a.e.b:a.e.a,lajur(a),(TRN-rem)/(2*TRN),lajurNanti(a,a.e,a.dir,a.next));
    if(a.prev&&a.s<TRN)return turnPt(a.prev.e,a.prev.dir,a.e,a.dir,a.prev.node,a.lp===undefined||a.lp===null?a.lat:a.lp,(TRN+a.s)/(2*TRN),lajur(a));a.prev=null}
  return posAt(a.e,a.dir,a.s,laneLat(a))}
function laneLat(a){const e=a.e;if(a.kind==='p')return a.lat;if(!e.wide)return lajur(a);const xe=String(e.b).startsWith('X')?e.b:e.a,inb=(a.dir>0?e.b:e.a)!==xe,base=Math.abs(a.lat);if(!inb)return base+(1.4-base)*Math.min(1,a.s/8);const l=(a.o.userData.len||2)>2.6?2:.8,rem=e.len-a.s;return base+(l-base)*Math.min(1,rem/8)}
function moveAgents(dt){const k=1-Math.exp(-dt*6),kr=Math.min(1,dt*7),blink=Math.floor(T*4)%2;
 if(!VEH)VEH=agents.filter(a=>a.kind!=='p');
 for(const a of agents){if(a.dead)continue;if(a.outT>0){a.outT-=dt;if(a.outT<=0){const P=posAt(a.e,a.dir,Math.min(a.s,a.e.len),a.lat);if(a.kind!=='p'&&!clearAt(P[0],P[1],a)){a.outT=.6;continue}placeNow(a);a.o.visible=true;a.oc=T+12}continue}
  if(a.home&&a.hp&&S.role&&!a.hold&&!a.follow){const want=atHome(a)||(RAIN.storm&&RAIN.k>.6);
   if(a.st==='in'){if(!want)comeOut(a);continue}
   if(a.st==='walk')continue;
   a.goHome=want;if(want&&a.st==='out'&&a.e===a.he&&Math.hypot(a.o.position.x-a.hp[0],a.o.position.z-a.hp[1])<3.4){
     if(a.kind==='p'){a.st='walk';mover(a.o,[[a.o.position.x,a.o.position.z],a.door],a.sp,0,()=>goIn(a))}else goIn(a);continue}}
  if(a.qw>0){a.qw-=dt;if(a.qw<=0&&a.qend){const f=a.qend;a.qend=null;f()}continue}
  if(a.q&&a.q.length){const p=a.o.position,tg=a.q[0],dx=tg[0]-p.x,dz=tg[1]-p.z,dd=Math.hypot(dx,dz);let qs=a.pit?Math.min(a.sp,3):a.sp;if(a.kind!=='p'){a.lag=0;const g=aheadGap(a);a.gap=g;qs=Math.min(qs,Math.max(0,(g-.55)*2.4));/* keluar-masuk halaman: pelan, makin pelan kalau moncong belum searah tujuan; berakselerasi halus */{const w=tg[3]?Math.atan2(-dx,-dz):Math.atan2(dx,dz),e=dd>.3?Math.abs(Math.atan2(Math.sin(w-a.o.rotation.y),Math.cos(w-a.o.rotation.y))):0;qs=Math.min(qs,Math.max(.9,3.2-e*2.2));const v0=a.qv||0;qs=qs<v0?Math.max(qs,v0-12*dt):Math.min(qs,v0+3*dt);a.qv=qs}a.jam=qs<.1?(a.jam||0)+dt:0;if(a.jam>6&&unjam(a))continue}const st=Math.min(dd,qs*dt);if(dd>1e-3){p.x+=dx/dd*st;p.z+=dz/dd*st;if(dd>.08){const w=tg[3]?Math.atan2(-dx,-dz):Math.atan2(dx,dz);let d=w-a.o.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));if(a.kind==='p')a.o.rotation.y+=d*kr;else{const mr=dt*(.4+qs*1.5),h0=a.o.rotation.y;a.o.rotation.y+=Math.max(-mr,Math.min(mr,d*Math.min(1,dt*9)));if(typeof LLA!=='undefined')LLA.miring(a.o,h0,qs,dt)}}}
   if(dd<.06||(a.kind!=='p'&&dd<.9&&a.q.length>1&&!tg[2]&&!tg[3]&&!tg[4]&&!a.q[1][3])){const w=a.q.shift();if(w[2])a.qw=w[2];if(w[4])w[4]();if(!a.q.length&&a.qdone){const f=a.qdone;a.qdone=null;f()}}const L=a.o.userData.limbs;if(L){a.ph=walkAnim(a.o,a.ph||0,a.sp,dt)}continue}
  if(a.follow&&me.o){const fl=followers(),i=fl.indexOf(a),y=me.o.rotation.y,bk=1.1+.8*(i>>1),sd=i%2?.7:-.7,p=a.o.position;
   const tx=me.o.position.x-Math.sin(y)*bk+Math.cos(y)*sd,tz=me.o.position.z-Math.cos(y)*bk-Math.sin(y)*sd,q=Math.min(1,dt*3),mx=(tx-p.x)*q,mz=(tz-p.z)*q;p.x+=mx;p.z+=mz;
   const mv=Math.hypot(mx,mz)/dt;if(mv>.3){let d=Math.atan2(mx,mz)-a.o.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));a.o.rotation.y+=d*kr}
   const L=a.o.userData.limbs;if(L){if(mv>.3){a.ph=walkAnim(a.o,a.ph||0,mv,dt)}else rest(a.o)}continue}
  if(!a.hold){let spd=a.sp;if(a.kind!=='p'){const lim=vLimit(a);a.wt=lim<.15&&a.v<.2?a.wt+dt:0;const tq=tlQ(a),nearC=Math.hypot(a.o.position.x-cam.t.x,a.o.position.z-cam.t.z)<cam.dist*.6;a.jam=(!tq||a.gap<0)&&a.gap<.75&&a.v<.2?(a.jam||0)+dt*(a.gap<0?3:1):0;if(a.jam>(nearC&&a.gap>=0?45:22)&&unjam(a))continue;a.stall=!tq&&a.v<.2&&!a.red&&a.gap>=.75?(a.stall||0)+dt:0;if(a.stall>(nearC?30:12)&&unjam(a)){a.stall=0;continue}a.v=lim<a.v?Math.max(lim,a.v-12*dt):Math.min(lim,a.v+2.5*dt);spd=Math.max(0,a.v);lajurTik(a,dt,spd);if(!a.next&&a.e.len-a.s<9){a.next=pilihLanjut(a,a.dir>0?a.e.b:a.e.a,a.e,a.dir)}}advance(a,dt,spd);a.cs=spd;if(a.kind==='p'&&a.q&&a.q.length)continue/* baru sampai simpang: lanjut lewat titik pojok, jangan ditarik ke ruas berikutnya */}
  const[tx,tz,dx,dz]=a.kind!=='p'&&typeof LLA!=='undefined'?LLA.pose(a):posOn(a),p=a.o.position;
  if(!a.init){p.set(tx,.04,tz);a.o.rotation.y=Math.atan2(dx,dz);a.init=1}
  /* kendaraan: tepat di jalurnya (tanpa selip); hanya diseret pelan kalau baru disambung dari tempat lain */const kk=a.kind!=='p'&&Math.hypot(tx-p.x,tz-p.z)<.35?1:k,h0=a.o.rotation.y,mx=(tx-p.x)*kk,mz=(tz-p.z)*kk;p.x+=mx;p.z+=mz;if(a.kind!=='p'){a.lag=Math.hypot(tx-p.x,tz-p.z);a.tp=[tx,tz];a.th=Math.atan2(dx,dz)}
  const want=a.kind!=='p'?Math.atan2(dx,dz):Math.hypot(mx,mz)>1e-4?Math.atan2(mx,mz):Math.atan2(dx,dz);let d=want-a.o.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));if(a.kind!=='p'){const mr=dt*(.15+(a.cs||0)*1.5);a.o.rotation.y+=Math.max(-mr,Math.min(mr,d));if(typeof LLA!=='undefined')LLA.miring(a.o,h0,a.cs||0,dt)}else a.o.rotation.y+=d*kr;
  if(a.e.out&&a.kind!=='p'&&a.o.visible&&!(a.oc>T)&&Math.hypot(p.x-ND.X1[0],p.z-ND.X1[1])<5){a.outT=15+R()*45;a.o.visible=false;a.tgt=null;OUTC.n++}
  tripTick(a);
  const U=a.o.userData;if(U.wheels)for(const w of U.wheels)w.rotation.x-=dt*(a.cs||0)/.17;
  if(U.siren){U.siren[0].visible=!!blink;U.siren[1].visible=!blink}
  const L=U.limbs;if(L&&!a.hold){a.ph=walkAnim(a.o,a.ph||R()*6,a.sp,dt)}}}

