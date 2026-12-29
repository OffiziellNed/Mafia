/* Mafia: Kota Kecil — arus satu arah di simpang Polres (M1), tanpa lampu merah & tanpa zebra (zebra dibuang lewat NZE di 02).
   Alun-alun → simpang → Pos Polisi Pelabuhan; Polres → simpang; simpang → Ruko Pecinan (MK). Keluar ke jalan pantai.
   Aturan memakai S.oneway (Tata Kota 48), dipasang sekali per permainan (S.arusPolres) → pemain Pemerintah tetap bisa mengubahnya.
   Jalan pantai juga satu arah: simpang RSUD (S2) → Kafe Pantai Senja → pelabuhan → SPBU Gerbang Utara (N2); dipasang sekali (S.arusPantai).
   Alun-alun: W1 → bundaran (berputar RW→RS→RE→RN→RW) → N1 → M0 → jalan pantai (S.arusAlun).
   Harus dimuat setelah 48 dan sebelum 74 (74 membuat model GLB untuk tiap lampu yang tersisa di TL). */
const ARUSP={d:[['RE','M1'],['M1','C2'],['M0','M1'],['M1','MK']],pantai:[['S2','C4'],['C4','C2'],['C2','C1'],['C1','N2']],alun:[['W1','RW'],['RW','RS'],['RS','RE'],['RE','RN'],['RN','N1'],['N1','M0'],['M0','C1']],
/* sisi bundaran depan Gedung DPRD (S.arusDprd): menutup putaran, sekaligus memunculkan panahnya */dprd:[['RN','RW']],
/* alun-alun → simpang Damkar (S1) → jembatan → simpang RSUD (S2); S1 → Ruko Pecinan → jalan pantai (S.arusS1) */s1:[['RS','S1'],['S1','S2'],['S1','MK'],['MK','C4'],['M1','MK']],
/* blok karaoke & apartemen: N2 → N1 → P1 → W1, N2 → W0 → W8 → W2, W8 → P1 (S.arusN1) */n1:[['N2','N1'],['N2','W0'],['N1','P1'],['P1','W1'],['W8','P1'],['W0','W8'],['W8','W2']]};
{const L=TL.M1;if(L){for(const a of L.app){world.remove(a.g);const k=RECTS.findIndex(r=>r.tl&&Math.hypot(r.x-a.p[0],r.z-a.p[1])<.1);if(k>=0)RECTS.splice(k,1)}delete TL.M1}}
/* lampu di depan Sentra Pecel Lele (N1 sisi jalan ke M0) dicabut: ruasnya satu arah keluar simpang, tidak ada yang perlu berhenti di sana */
/* begitu juga lampu S1 sisi jalan ke Ruko Pecinan (MK) */
/* dan lampu N1 di samping Rumah Dinas Kapolres (arah dari N2), permintaan pemilik */
/* W1 (SPBU Jalan Utama): lengan W1>K1 hanya jalur KELUAR, jadi lampunya dilepas; lampunya dipakai jalur dari P1 (depan SPBU) yang tadinya tanpa lampu:
   berdiri di pojok kiri, menghadap pengemudi. Belok boleh jalan terus walau merah (a.terus: -1 kiri, 1 kanan; rambu: 139). */
{const L=TL.W1;if(L){L.app.forEach((a,j)=>a.no=a.no||j+1);const rk=a=>RECTS.findIndex(r=>r.tl&&Math.hypot(r.x-a.p[0],r.z-a.p[1])<.1),i=L.app.findIndex(a=>a.e.a==='W1'&&a.e.b==='K1');if(i>=0){const a=L.app[i],k=rk(a);world.remove(a.g);if(k>=0)RECTS.splice(k,1);L.app.splice(i,1);L.g=0}
 const a=L.app.find(a=>a.e.a==='P1'&&a.e.b==='W1');if(a){const k=rk(a),P=[6.12,23.0];if(k>=0){RECTS[k].x=P[0];RECTS[k].z=P[1]}a.no=5;a.terus=-1;a.p=P;a.g.position.set(P[0],0,P[1]);a.g.rotation.y=Math.PI}
 const w=L.app.find(a=>a.e.a==='W2'&&a.e.b==='W1');if(w)w.terus=1/* dari barat: belok kanan ke selatan jalan terus */}}
/* W2 (jembatan Bank Tanjung - jalan keluar kota): lampu untuk 3 jalur masuk (W8, K2, X1); W2>W1 searah keluar, tanpa lampu */
{const nd=ND.W2,app=[];for(const t of['W8','K2','X1']){const e=EDGES.find(e=>e.a===t&&e.b==='W2'||e.a==='W2'&&e.b===t);if(!e)continue;const[tx,tz]=dirFrom(e,e.a==='W2'?1:-1,true),W=e.wide?3.05:2.12,x=nd[0]+tx*3-tz*W,z=nd[1]+tz*3+tx*W,g=new THREE.Group(),mats={};g.position.set(x,0,z);g.rotation.y=Math.atan2(tx,tz);
 add(CYL(.06,.07,2.4,6),'#3a3532',g,0,1.2,0,{edge:false});box(g,.28,.78,.2,'#2b2420',0,2.15,0);['r','y','g'].forEach((c,j)=>{const m=new THREE.MeshBasicMaterial({color:TLC[c][1]});mats[c]=m;const q=new THREE.Mesh(SPHL,m);q.position.set(0,2.75-j*.24,.11);g.add(q)});
 world.add(g);app.push({e,mats,p:[x,z],g,no:app.length+1,terus:t==='X1'?0:-1/* belok kiri jalan terus: dari jembatan (K2) ke luar kota & dari W8 ke arah bank; dari X1 kirinya W8 (searah, tertutup) */});RECTS.push(Object.assign(mkRect(x,z,.3,.3,0),{tl:1}))}
 TL.W2={app,g:0,t:0,yellow:false}}
for(const[n,t]of[['N1','M0'],['S1','MK'],['N1','N2']]){const L=TL[n],i=L?L.app.findIndex(a=>a.e.a===n&&a.e.b===t||a.e.b===n&&a.e.a===t):-1;if(i>=0){L.app.forEach((a,j)=>a.no=a.no||j+1);/* nomor asli dipertahankan: posisi hasil Editor Peta dikunci per nama (74) */const a=L.app[i];world.remove(a.g);const k=RECTS.findIndex(r=>r.tl&&Math.hypot(r.x-a.p[0],r.z-a.p[1])<.1);if(k>=0)RECTS.splice(k,1);L.app.splice(i,1);L.g=0}}
{const kunci=p=>p[0].toFixed(3)+','+p[1].toFixed(3),TI=new Map();EDGES.forEach(e=>e.pts.forEach((p,i)=>{if(i&&i<e.pts.length-1)TI.set(kunci(p),[e,i])}));
/* rute kendaraan bernaskah (mobil warga, patroli, truk…) yang melawan arah dialihkan ke jalan yang sah; mobil darurat & polisi penutup jalan juga ikut arah (hanya boleh melewati ruas yang ditutup) */
const lawan=P=>{let a=null;for(const p of P){const b=TI.get(kunci(p));if(a&&b&&a[0]===b[0]&&a[1]!==b[1]){const w=S.oneway&&S.oneway[a[0].ix];if(w&&Math.sign(b[1]-a[1])!==w)return true}if(b)a=b}return false};ARUSP.lawan=lawan;
const mv0=mover;mover=function(o,pts,...r){try{const U=o&&o.userData;if(U&&U.wheels&&S.oneway&&pts&&pts.length>2&&lawan(pts)){let i=0,j=pts.length-1;while(i<j&&!TI.has(kunci(pts[i])))i++;while(j>i&&!TI.has(kunci(pts[j])))j--;
    const q=(U.noTraffic||U.lewatDemo?rutePol:routeV)(pts[i][0],pts[i][1],pts[j][0],pts[j][1]);if(q.length>1&&!lawan(q))pts=[...pts.slice(0,i),...q,...pts.slice(j+1)]}}catch(e){console.warn('[arus polres]',e)}
  return mv0.call(this,o,pts,...r)};
const pasang=(D,tanda)=>{S.oneway=S.oneway||{};for(const[a,b]of D){const e=EDGES.find(e=>e.a===a&&e.b===b||e.a===b&&e.b===a);if(e)S.oneway[e.ix]=e.a===a?1:-1}
  S[tanda]=1;tkDrawAll();owRefresh();for(const a of agents)if(a.kind!=='p'&&a.e&&!owSah(a.e,a.dir)){owFix(a);if(a.st==='out')placeNow(a)}
  if(!tkConnected())console.warn('[arus polres] ada bagian kota yang tidak terjangkau')};
/* lajur kendaraan bernaskah (bus, truk, mobil & motor warga): sama dengan 04 → di ruas satu arah bebas kiri/kanan, belok kanan ambil sisi kanan, belok kiri ambil sisi kiri.
   m.lj(s) = -1 (kanan) … 1 (kiri), berubah halus sepanjang jalur. */
const profil=m=>{if(!S.oneway||m.len<8||!(m.lat>0))return null;const P=m.pts,C=m.cum,n=P.length,D=[];let kini=null;for(let i=0;i<n;i++){const q=nearestOnEdge(P[i][0],P[i][1]),e=q.e,ow=satuArah(e)&&q.d2<2.3?e:null;if(ow!==kini||!D.length){D.push({e:ow,a:C[i],b:C[i]});kini=ow}D[D.length-1].b=C[i]}
  const arah=x=>{x=Math.max(0,Math.min(m.len,x));let i=1;while(i<n-1&&C[i]<x)i++;const a=P[i-1],b=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l]},K=[];let v=1;
  D.forEach((d,j)=>{if(!d.e||d.b-d.a<4){if(v<0){K.push([d.a,1,3.5]);v=1}return}const akhir=d.b>=m.len-1,t0=arah(d.b-3.2),t1=arah(d.b+3.2),c=t0[0]*t1[1]-t0[1]*t1[0],lj=D[j+1]&&D[j+1].e;let w=akhir?(m.o.userData.sisiKanan?-1:1):c>.5?-1:c<-.5||cincin(d.e)||lj&&cincin(lj)?1:lj?(Math.random()<.5&&d.b-d.a>14?-v:v):1;const x=Math.max(d.a+1,w===v?d.a:akhir&&m.o.userData.sisiKanan?d.a+2.5:Math.max(d.a+2.5,d.b-14+Math.random()*4));if(w!==v){K.push([x,w,5]);v=w}});
  if(!K.length)return null;return s=>{let v=1;for(const[x,w,l]of K){if(s<=x)break;const k=Math.min(1,(s-x)/l);v+=(w-v)*k*k*(3-2*k)}return v}};ARUSP.profil=profil;
{const mv1=mover;mover=function(o,...r){const m=mv1.call(this,o,...r);try{const U=o&&o.userData;if(m&&U&&U.wheels&&!U.noTraffic&&!m.dar&&!['ambulans','damkar'].includes(U.vtype)){m.lj=profil(m);/* tujuan di sisi kanan jalan (Sport Center): tetap di kanan sampai ujung rute */if(U.sisiKanan)m.c1=-.6}}catch(e){if(!ARUSP.err){ARUSP.err=1;console.warn('[lajur]',e)}}return m}}
/* jalan satu arah tanpa garis putus-putus tengah (ikut berubah kalau arahnya diubah lewat Tata Kota) */{let t1=0;tween(1e12,()=>{if(T<t1)return;t1=T+.7;for(const e of EDGES)if(e.garis)e.garis.visible=!(S.oneway&&S.oneway[e.ix])})}
/* lampu merah: giliran hijau dilewati untuk lengan yang tidak lagi dimasuki siapa pun (ruas satu arah keluar simpang) */
{const sl=stepLights;stepLights=function(dt){sl(dt);if(S.oneway)for(const k in TL){const L=TL[k];if(L.yellow)continue;for(let n=0;n<L.app.length&&L.app[L.g]&&!owSah(L.app[L.g].e,L.app[L.g].e.b===k?1:-1);n++)L.g=(L.g+1)%L.app.length}}}
/* dipasang sejak game dibuka (bukan menunggu peran dipilih) supaya jalan versi lama tidak terlihat di menu; simpanan lama yang belum punya tandanya dipasangi lagi setelah dimuat */
{const l0=loadGame;loadGame=function(){const d=saveInfo();if(d)for(const t of['arusPolres','arusPantai','arusAlun','arusDprd','arusS1','arusN1'])if(!d.S[t])S[t]=0;return l0.apply(this,arguments)}}
tween(1e12,()=>{for(const[D,t]of[[ARUSP.d,'arusPolres'],[ARUSP.pantai,'arusPantai'],[ARUSP.alun,'arusAlun'],[ARUSP.dprd,'arusDprd'],[ARUSP.s1,'arusS1'],[ARUSP.n1,'arusN1']])if(!S[t])try{pasang(D,t)}catch(e){S[t]=1;console.warn('[arus polres]',e)}})}
