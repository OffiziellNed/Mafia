/* Mafia: Kota Kecil — arus satu arah di simpang Polres (M1), tanpa lampu merah & tanpa zebra (zebra dibuang lewat NZE di 02).
   Alun-alun → simpang → Pos Polisi Pelabuhan; Polres → simpang; Ruko Pecinan → simpang. Semua keluar ke jalan pelabuhan.
   Aturan memakai S.oneway (Tata Kota 48), dipasang sekali per permainan (S.arusPolres) → pemain Pemerintah tetap bisa mengubahnya.
   Harus dimuat setelah 48 dan sebelum 74 (74 membuat model GLB untuk tiap lampu yang tersisa di TL). */
const ARUSP={d:[['RE','M1'],['M1','C2'],['M0','M1'],['MK','M1']]};
{const L=TL.M1;if(L){for(const a of L.app){world.remove(a.g);const k=RECTS.findIndex(r=>r.tl&&Math.hypot(r.x-a.p[0],r.z-a.p[1])<.1);if(k>=0)RECTS.splice(k,1)}delete TL.M1}}
{const kunci=p=>p[0].toFixed(3)+','+p[1].toFixed(3),TI=new Map();EDGES.forEach(e=>e.pts.forEach((p,i)=>{if(i&&i<e.pts.length-1)TI.set(kunci(p),[e,i])}));
/* rute kendaraan bernaskah (mobil warga, patroli, truk…) yang melawan arah dialihkan ke jalan yang sah; mobil darurat bebas */
const lawan=P=>{let a=null;for(const p of P){const b=TI.get(kunci(p));if(a&&b&&a[0]===b[0]&&a[1]!==b[1]){const w=S.oneway&&S.oneway[a[0].ix];if(w&&Math.sign(b[1]-a[1])!==w)return true}if(b)a=b}return false};ARUSP.lawan=lawan;
const mv0=mover;mover=function(o,pts,...r){try{const U=o&&o.userData;if(U&&U.wheels&&!U.noTraffic&&S.oneway&&pts&&pts.length>3&&lawan(pts)){let i=0,j=pts.length-1;while(i<j&&!TI.has(kunci(pts[i])))i++;while(j>i&&!TI.has(kunci(pts[j])))j--;
    const q=routeV(pts[i][0],pts[i][1],pts[j][0],pts[j][1]);if(q.length>1&&!lawan(q))pts=[...pts.slice(0,i),...q,...pts.slice(j+1)]}}catch(e){console.warn('[arus polres]',e)}
  return mv0.call(this,o,pts,...r)};
const pasang=()=>{S.oneway=S.oneway||{};for(const[a,b]of ARUSP.d){const e=EDGES.find(e=>e.a===a&&e.b===b||e.a===b&&e.b===a);if(e)S.oneway[e.ix]=e.a===a?1:-1}
  S.arusPolres=1;tkDrawAll();owRefresh();for(const a of agents)if(a.kind!=='p'&&a.e&&!owOK(a.e,a.dir)){owFix(a);if(a.st==='out')placeNow(a)}
  if(!tkConnected())console.warn('[arus polres] ada bagian kota yang tidak terjangkau')};
/* jalan satu arah tanpa garis putus-putus tengah (ikut berubah kalau arahnya diubah lewat Tata Kota) */{let t1=0;tween(1e12,()=>{if(T<t1)return;t1=T+.7;for(const e of EDGES)if(e.garis)e.garis.visible=!(S.oneway&&S.oneway[e.ix])})}
tween(1e12,()=>{if(S.role&&!S.arusPolres)try{pasang()}catch(e){S.arusPolres=1;console.warn('[arus polres]',e)}})}
