/* Mafia: Kota Kecil — Kendaraan berjalur khusus (mover: truk/pickup pasar, mobil jenazah, polisi misi, debt collector, dll.)
   ikut aturan lalu lintas seperti kendaraan biasa: berhenti di lampu merah, pelan sebelum belok.
   Rute garageTrip patuh jalan satu arah (routeV di 04). Ambulans & damkar boleh terobos lampu merah.
   m.tlw = sedang antre lampu merah → stepMovers (08) tidak menganggapnya macet (tidak tembus / tidak memindah mobil lain). */
const TRAF_SKIP=new Set(['ambulans','damkar']);
const trafOK=o=>{const U=o.userData;return U&&U.wheels&&!TRAF_SKIP.has(U.vtype)&&!U.noTraffic};

/* lampu merah di depan: kembalikan jarak berhenti (m) atau -1 kalau tidak ada */
function trafRed(o){const p=o.position,hx=Math.sin(o.rotation.y),hz=Math.cos(o.rotation.y);let best=-1;
  for(const k in TL){const nd=ND[k],dx=nd[0]-p.x,dz=nd[1]-p.z,dist=Math.hypot(dx,dz);if(dist>ZD+24||dist<ZD+.4)continue;
    if((dx*hx+dz*hz)/dist<.75)continue;/* tidak sedang menuju simpang ini */
    const L=TL[k],n=nearestOnEdge(p.x,p.z);if(n.d2>4)continue;const ai=L.app.findIndex(q=>q.e===n.e);if(ai<0)continue;
    if(ai!==L.g||(L.yellow&&dist>ZD+3))if(best<0||dist<best)best=dist}return best}
function trafLimit(m){const o=m.o,hl=(o.userData.len||2)/2;let lim=m.sp0;m.tlw=0;
  const red=trafRed(o);if(red>=0&&!(typeof LLA!=='undefined'&&LLA.kiriM(m))){m.tlw=1;if(red<ZD+9)lim=Math.min(lim,Math.max(0,(red-(ZD+.95+hl))*2.4))}
  /* tikungan: lihat arah jalur 3 m di depan */
  if(m.len-m.s>1.5){const a=moverPose(m,m.s+.3),b=moverPose(m,Math.min(m.len,m.s+3.2)),c=Math.cos(b.h-a.h),cap=Math.max(1.2,m.sp0*(.35+.65*((1+c)/2)**2));lim=Math.min(lim,cap)}
  return lim}
/* pengurai tumpukan: dua kendaraan searah yang saling nimpa → yang di belakang mundur pelan sampai lepas.
   Kendaraan di lajur berlawanan tidak dihitung (lajurnya beda). */
function vehSeparate(dt){if(!VEH)return;const L=VEH.filter(a=>!a.dead&&a.o.visible&&a.st==='out'&&!a.hold&&!(a.q&&a.q.length)&&a.init);
  const oth=[...L.map(a=>a.o),...[...MOVV].filter(q=>q.parent&&q.visible!==false)];const push=Math.min(.12,dt*3);
  for(const a of L){const A=fpOf(a.o),hx=Math.sin(A.h),hz=Math.cos(A.h);
    for(const q of oth){if(q===a.o)continue;const dx=q.position.x-A.x,dz=q.position.z-A.z;if(dx*dx+dz*dz>16)continue;if(OPP(A.h,q.rotation.y))continue;
      if(dx*hx+dz*hz<=0)continue;/* q di depan a → a yang mundur */
      if(!obbOv(A,fpOf(q),-.06))continue;a.s=Math.max(0,a.s-push);a.v=0;break}}}
{const ma0=moveAgents;moveAgents=function(dt){ma0(dt);try{vehSeparate(dt)}catch(e){console.error('vehSeparate',e)}}}
/* kecepatan asli disimpan di sp0, dibatasi sementara selama stepMovers, lalu dikembalikan */
{const sm0=stepMovers;stepMovers=function(dt){const lst=[];for(const m of movers){if(!trafOK(m.o)){m.tlw=0;continue}m.sp0=m.sp;lst.push(m);
    try{m.sp=trafLimit(m)}catch(e){m.sp=m.sp0;m.tlw=0}}
  try{sm0(dt)}finally{for(const m of lst)m.sp=m.sp0}}}
