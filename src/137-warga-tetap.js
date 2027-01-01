/* Mafia: Kota Kecil — warga tetap (WTP): orang tidak lagi lenyap di tempat terbuka.
   - Kapasitas kota = jumlah tempat tinggal x penghuninya (dibatasi supaya laptop kuat). Tiap warga punya rumah; rumah yang masih longgar diisi dulu.
   - Orang yang selesai urusannya & dulu dihapus di jalan: kalau kota belum penuh jadi warga (jalan-jalan, pulang malam, keluar pagi);
     kalau sudah penuh, jalan kaki ke rumah terdekat dan baru hilang setelah masuk pintu.
   - Yang masuk gedung / naik kendaraan / keluar batas kota tetap hilang seperti biasa. */
const WTP={ISI:{elit:3,men:4,kum:3,dinas:3,mess:8,kost:8},MAKS:110,jadi:0,pulang:0,wajar:0};
{const rumah=()=>B.filter(b=>HOMEK.has(b.kind)&&!b.gone&&!b.sendiri/* kampung dengan penghuni sendiri (155) */),isi=b=>WTP.ISI[b.kind]||3;
WTP.kapasitas=()=>Math.min(WTP.MAKS,rumah().reduce((n,b)=>n+isi(b),0));
WTP.hidup=()=>{let n=0;for(const a of agents)if(a.kind==='p'&&!a.dead)n++;return n};
const huni=b=>{let n=0;for(const a of agents)if(a.kind==='p'&&!a.dead&&a.rmh===b)n++;return n/isi(b)};
const pintu=b=>{const f=b.ry||0,d=(b.d||4)/2+.9;return[b.x+Math.sin(f)*d,b.z+Math.cos(f)*d]};
/* rumah paling longgar; di antara yang sama longgar, yang terdekat */
const pilih=(x,z)=>{let r=null,n=1e9;for(const b of rumah()){const v=huni(b)*60+Math.hypot(b.x-x,b.z-z)*.35;if(v<n){n=v;r=b}}return r};
const tempati=(a,b)=>{a.home=1;a.rmh=b;a.door=pintu(b);const n=nearestOnEdge(a.door[0],a.door[1]);a.he=n.e;a.hp=n.e.pts[n.i];const D1=dijkstra(n.e.a).dist,D2=dijkstra(n.e.b).dist;a.hd={};for(const k in D1)a.hd[k]=Math.min(D1[k],D2[k])};
/* di tempat terbuka? (bukan di pintu gedung, di samping kendaraan / perahu, di laut, atau di luar batas kota) */
WTP.terbuka=o=>{const p=o.position;if(p.x<-58||p.y>.6||Math.abs(o.rotation.x)>.4||Math.abs(o.rotation.z)>.4)return false;if(typeof coastX==='function'&&p.x>coastX(p.z)-.5)return false;
  for(const b of B){if(b.gone||!b.w||['tpu','sawah','ladang','park','kandang'].includes(b.kind))continue;const dx=p.x-b.x,dz=p.z-b.z;if(dx*dx+dz*dz>150)continue;const s=Math.sin(b.ry||0),c=Math.cos(b.ry||0);if(Math.abs(dx*c-dz*s)<b.w/2+1.2&&Math.abs(dx*s+dz*c)<b.d/2+1.2)return false}
  const dkt=q=>q.parent&&Math.abs(q.position.x-p.x)<2.2&&Math.abs(q.position.z-p.z)<2.2;for(const q of PARKV)if(dkt(q))return false;for(const q of MOVV)if(dkt(q))return false;for(const a of VEH||[])if(!a.dead&&dkt(a.o))return false;return true};
let AKHIR=null;const TITIP=new Map();
const lepas=o=>{const a=TITIP.get(o);TITIP.delete(o);if(a&&a.kind){a.dead=1;const i=agents.indexOf(a);if(i<0)return}for(let j=movers.length-1;j>=0;j--)if(movers[j].o===o&&movers[j].wtp)movers.splice(j,1)};
const tetap=o=>{const p=o.position;p.y=.04;if(WTP.hidup()<WTP.kapasitas()){const b=pilih(p.x,p.z);if(b){const a=adoptAgent(o,'p');tempati(a,b);TITIP.set(o,a);WTP.jadi++;return true}}
  let r=null,n=1e9;for(const b of rumah()){const D=pintu(b),d=Math.hypot(D[0]-p.x,D[1]-p.z);if(d>4&&d<n){n=d;r=D}}if(!r)return false;TITIP.set(o,1);WTP.pulang++;walkP(o,[p.x,p.z],r,1.2,()=>{TITIP.delete(o);AKHIR=null;buang(o)});const m=movers[movers.length-1];if(m&&m.o===o)m.wtp=1;return true};
/* hanya menangkap orang yang dihapus tepat setelah selesai berjalan */
{const m0=mover;mover=function(o,pts,sp,lat,cb,...r){if(!cb||!o||!o.userData||!o.userData.limbs||o.userData.wheels)return m0.apply(this,arguments);return m0.call(this,o,pts,sp,lat,function(){const s=AKHIR;AKHIR=o;try{return cb.apply(this,arguments)}finally{AKHIR=s}},...r)}}
const r0=world.remove,a0=world.add,buang=o=>r0.call(world,o);
world.remove=function(o){if(o&&arguments.length===1&&o.userData&&o.userData.limbs){if(TITIP.has(o)&&o!==AKHIR)lepas(o);else if(o===AKHIR&&o.parent===world&&o.visible&&!o.userData.borgol&&!(me&&me.o===o)){try{if(WTP.terbuka(o)&&tetap(o))return this;WTP.wajar++}catch(e){if(!WTP.err){WTP.err=1;console.warn('[warga tetap]',e)}}}}return r0.apply(this,arguments)};
/* pemilik lama memakai orang ini lagi */
world.add=function(o){if(o&&TITIP.size&&TITIP.has(o)&&o.parent!==world)lepas(o);return a0.apply(this,arguments)};
/* warga awal & pengunjung yang jadi warga: masing-masing dapat rumah sesuai kapasitas */
for(const a of agents)if(a.kind==='p'&&a.home&&!a.ned){const p=a.o.position,b=pilih(p.x,p.z);if(b)tempati(a,b)}
{const d0=adoptAgent;adoptAgent=function(o,kind){const a=d0.apply(this,arguments);if(kind==='p'&&!a.home){const b=pilih(o.position.x,o.position.z);if(b)tempati(a,b)}return a}}}
