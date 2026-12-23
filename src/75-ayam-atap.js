/* Mafia: Kota Kecil — ayam gang naik ke atap & kejar-kejaran dengan Si Oren (ayam gang = CHK dari 27, model ayam.glb bertulang dari 60).
   Sesekali (siang, tidak hujan) seekor ayam:
     jalan keluar gang lewat ujung gang → ke depan salah satu Rumah Warga (deret gang 1, 6–12) → terbang mengepak naik ke kanopi parkir motor
     → celingak-celinguk → lompat ke atap → jalan naik ke bubungan → menyusuri bubungan, melompati celah antar-rumah (1–3 rumah)
     → kadang berhenti celingukan / mematuk → turun ke sisi gang lalu terbang mengepak turun ke tanah gang → hidup biasa lagi.
   Kejar-kejaran: bila Si Oren (28-hidup) ada di gang dekat ayam, kadang ia mengejar; ayam lari sambil mengepak (sesekali lompat-terbang
   pendek bila kucing terlalu dekat), lalu kabur terbang ke atap rumah terdekat, atau kucing menyerah lalu duduk memandangi ayam.
   Animasi tubuh lewat o.userData.paksa ('terbang' | 'lari' | 'lihat'), dibaca hwAyam (60). o.userData.atap = ayam sedang dikendalikan modul ini
   (27 kdChickens melewatinya). Tanpa mesh baru → tidak menambah draw call. */
const AYAMA={kejar:null,nextKejar:0,rows:null};
function ayamRumah(){/* deret rumah gang per sisi, urut z */const L=B.filter(b=>b.kind==='men'&&b.gang&&!b.gone&&b.g&&b.g.parent),R={};
  L.forEach(b=>{const k=b.x<GANG.x?'w':'e';(R[k]=R[k]||[]).push(b)});for(const k in R)R[k].sort((a,b)=>a.z-b.z);return R}
const ayamL=(b,lx,lz)=>{const f=b.ry||0,c=Math.cos(f),s=Math.sin(f);return[b.x+c*lx+s*lz,b.z-s*lx+c*lz]};
/* tinggi atap pelana (03 case 'men': dinding 2,1, gable tinggi min(w,d)*.42, tepi atap (d+.3)/2, bubungan +.05, kanopi parkir atas ±2,1; diukur dengan raycast) */
const ayamH=b=>{const gy=b.g?b.g.position.y:0;/* grup rumah terangkat setinggi alas (±.12) */return{H:2.1+gy,RH:Math.min(b.w,b.d)*.42,E:(Math.min(b.w,b.d)+.3)/2,KN:2.1+gy}};
function ayamYAtap(b,lz){const h=ayamH(b),u=Math.min(1,Math.abs(lz)/h.E);return h.H+h.RH*(1-u)+.012}
function ayamYBubung(b){const h=ayamH(b);return h.H+h.RH+.05}
const ayamP=(b,lx,lz,y)=>{const p=ayamL(b,lx,lz);return[p[0],y,p[1]]};
/* rumah tetangga searah (dir ±1) yang bubungannya nyambung (celah kecil) */
function ayamTetangga(row,i,dir){const a=row[i],b=row[i+dir];if(!b)return null;return Math.abs(b.z-a.z)<3.9&&Math.abs(b.x-a.x)<.35&&Math.abs((b.ry||0)-(a.ry||0))<.1?b:null}
function ayamUjung(b,ke){/* ujung bubungan b yang paling dekat titik ke */const w=b.w/2-.05,A=ayamL(b,-w,0),C=ayamL(b,w,0);return Math.hypot(A[0]-ke[0],A[1]-ke[1])<Math.hypot(C[0]-ke[0],C[1]-ke[1])?-w:w}
const ayamAcak=(a,b)=>a+Math.random()*(b-a);
/* bagian atap: dari titik di atap rumah row[i] (lx0,lz0) → bubungan → menyusuri n rumah → turun sisi gang → terbang turun ke tanah gang */
function ayamRuteAtap(S,row,i,lx0,lz0,n){const b0=row[i];
  S.push({t:'diam',dur:ayamAcak(.6,1.6),pk:'lihat'});
  let lx=lx0*.6;S.push({t:'jalan',to:ayamP(b0,lx,0,ayamYBubung(b0)),sp:.32});
  let dir=Math.random()<.5?1:-1;if(!ayamTetangga(row,i,dir))dir=-dir;let j=i;
  for(let k=0;k<n;k++){const nb=ayamTetangga(row,j,dir);if(!nb)break;const b=row[j];
    if(Math.random()<.5)S.push({t:'diam',dur:ayamAcak(1,2.6),pk:Math.random()<.7?'lihat':null});
    const e=ayamUjung(b,[nb.x,nb.z]);S.push({t:'jalan',to:ayamP(b,e,0,ayamYBubung(b)),sp:ayamAcak(.3,.42)});
    S.push({t:'diam',dur:ayamAcak(.3,.9),pk:'lihat'});
    const s2=ayamUjung(nb,[b.x,b.z]);S.push({t:'lompat',to:ayamP(nb,s2,0,ayamYBubung(nb)),dur:.5,h:.28});j+=dir}
  const b=row[j];lx=ayamAcak(-.6,.6);S.push({t:'jalan',to:ayamP(b,lx,0,ayamYBubung(b)),sp:.35});
  S.push({t:'diam',dur:ayamAcak(1.2,3),pk:'lihat'});
  /* turun di sisi gang (lokal -z menghadap gang) */
  S.push({t:'jalan',to:ayamP(b,lx,-ayamH(b).E+.25,ayamYAtap(b,-ayamH(b).E+.25)),sp:.3});
  S.push({t:'diam',dur:ayamAcak(.5,1.2),pk:'lihat'});
  const g=ayamL(b,lx,-(b.d/2+1));g[0]=Math.max(GANG.x-1.3,Math.min(GANG.x+1.3,g[0]));
  S.push({t:'terbang',to:[g[0],.02,g[1]],dur:1.15,h:.25,turun:1});
  S.push({t:'diam',dur:ayamAcak(.6,1.2),pk:null})}
/* rute A: lewat ujung gang ke depan rumah → kanopi parkir motor → atap */
function ayamRuteKanopi(o){const R=AYAMA.rows=ayamRumah(),sisi=Object.keys(R).filter(k=>R[k].length);if(!sisi.length)return null;
  const row=R[rpk(sisi)],i=Math.floor(Math.random()*row.length),b=row[i],h=ayamH(b),P=o.position;
  const zE=Math.abs(b.z-GANG.z0)<Math.abs(b.z-GANG.z1)?GANG.z0-.9:GANG.z1+.9,F=ayamL(b,ayamAcak(-.4,.4),b.d/2+1.05),S=[];
  S.push({t:'jalan',to:[GANG.x+ayamAcak(-.3,.3),.02,zE],sp:.55});
  S.push({t:'jalan',to:[F[0],.02,zE],sp:.55});
  S.push({t:'jalan',to:[F[0],.02,F[1]],sp:.5});
  S.push({t:'diam',dur:ayamAcak(.8,1.8),pk:'lihat'});
  const lx=ayamAcak(-.55,.55);S.push({t:'terbang',to:ayamP(b,lx,b.d/2+.4,h.KN),dur:1.05,h:.45});/* naik ke kanopi parkir motor */
  S.push({t:'diam',dur:ayamAcak(1.4,3.2),pk:'lihat'});
  S.push({t:'lompat',to:ayamP(b,lx*.85,h.E-.5,ayamYAtap(b,h.E-.5)),dur:.55,h:.32});/* lompat ke atap */
  ayamRuteAtap(S,row,i,lx,h.E-.5,1+Math.floor(Math.random()*3));return S}
/* rute B: kabur dari kucing → terbang langsung ke atap sisi gang rumah terdekat */
function ayamRuteKabur(o){const R=AYAMA.rows=ayamRumah(),P=o.position;let best=null,bd=1e9;
  for(const k in R)R[k].forEach((b,i)=>{const lz=-(ayamH(b).E-.45),p=ayamL(b,0,lz),d=Math.hypot(p[0]-P.x,p[1]-P.z);if(d<bd){bd=d;best={row:R[k],i,b}}});
  if(!best||bd>4.5)return null;const{row,i,b}=best,f=b.ry||0,dx=P.x-b.x,dz=P.z-b.z,lx=Math.max(-.9,Math.min(.9,Math.cos(f)*dx-Math.sin(f)*dz)),lz=-(ayamH(b).E-.45),S=[];
  S.push({t:'terbang',to:ayamP(b,lx,lz,ayamYAtap(b,lz)),dur:.95,h:.35});
  S.push({t:'diam',dur:ayamAcak(2,4),pk:'lihat'});
  ayamRuteAtap(S,row,i,lx,lz,Math.floor(Math.random()*3));return S}
/* jalankan rute: tiap langkah satu segmen */
function ayamMulai(c,S){if(!S||!S.length)return false;c.o.userData.atap=1;c.rute=S;c.seg=null;return true}
function ayamSelesai(c){const o=c.o;o.userData.atap=0;o.userData.paksa=null;c.rute=null;o.position.y=.02;c.tgt=c.zone();c.wait=.4+Math.random();c.nextAtap=T+ayamAcak(70,160)}
function ayamLangkah(c,dt){const o=c.o,P=o.position;let g=c.seg;
  if(!g){g=c.seg=c.rute.shift();if(!g)return ayamSelesai(c);g.k=0;g.a=[P.x,P.y,P.z];
    if(g.t==='jalan'){const d=Math.hypot(g.to[0]-P.x,g.to[2]-P.z,g.to[1]-P.y);g.dur=Math.max(.05,d/g.sp)}
    if(g.t!=='diam'&&Math.hypot(g.to[0]-P.x,g.to[2]-P.z)>.02)g.yaw=Math.atan2(g.to[0]-P.x,g.to[2]-P.z)}
  g.k+=dt/g.dur;const k=Math.min(1,g.k),a=g.a,b=g.to;
  if(g.yaw!=null)o.rotation.y=lerpA(o.rotation.y,g.yaw,Math.min(1,dt*(g.t==='jalan'?9:14)));
  if(g.t==='jalan'){o.userData.paksa=null;P.set(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k)}
  else if(g.t==='lompat'||g.t==='terbang'){o.userData.paksa=k<.93?'terbang':null;
    /* terbang naik: tanjakan cepat di awal lalu mendarat pelan; turun: meluncur menurun mulus */
    const e=k*k*(3-2*k),ey=g.t==='terbang'&&!g.turun?1-Math.pow(1-k,2.2):g.turun?k*k*(3-2*k):e;
    P.set(a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*ey+g.h*Math.sin(Math.PI*k),a[2]+(b[2]-a[2])*e)}
  else{o.userData.paksa=g.pk;if(g.pk==='lihat'&&Math.random()<dt*.8)g.yaw=o.rotation.y+ayamAcak(-1.2,1.2)}
  if(g.k>=1){if(g.t!=='diam')P.set(b[0],b[1],b[2]);c.seg=null;if(g.t==='terbang'&&g.turun&&Math.random()<.5&&typeof bubble==='function')bubble(o,rpk(['Petok!','Petok petok…','Kukuruyuk!']),1.4,'',.5)}}
/* ---------- kejar-kejaran dengan Si Oren ---------- */
const ayamDiGang=(x,z)=>Math.abs(x-GANG.x)<1.7&&z>GANG.z0+.2&&z<GANG.z1-.2;
function ayamKejarMulai(c){const O=OREN;AYAMA.kejar={c,t:0,dur:ayamAcak(3.5,6),kabur:Math.random()<.6,lompat:0};c.o.userData.atap=1;c.o.userData.paksa='lari';
  if(typeof bubble==='function'){bubble(c.o,rpk(['Petok! Petok!!','Kotek kotek!!']),1.4,'',.5);if(O.o.visible)bubble(O.o,rpk(['Meong!!','Mrrraow!']),1.3,'',.65)}}
function ayamKejarLangkah(dt){const K=AYAMA.kejar,c=K.c,o=c.o,P=o.position,O=OREN,Q=O.o.position;K.t+=dt;
  let fx=P.x-Q.x,fz=P.z-Q.z;const d=Math.hypot(fx,fz)||1;fx/=d;fz/=d;
  /* lari menjauh, tetap di koridor gang; terpojok → belok menyusuri gang */
  let tx=P.x+fx*1.5,tz=P.z+fz*1.5;const x0=GANG.x-(GANG.hw||1.3),x1=GANG.x+(GANG.hw||1.3),z0=GANG.z0+.7,z1=GANG.z1-.7;
  if(tz<z0||tz>z1){tz=Math.max(z0,Math.min(z1,tz));tx=P.x+(Math.random()<.5?1:-1)*.8}tx=Math.max(x0,Math.min(x1,tx));
  const mx=tx-P.x,mz=tz-P.z,md=Math.hypot(mx,mz)||1;if(d<.55&&K.lompat<=0)K.lompat=.45;/* terlalu dekat → lompat-terbang pendek */
  const sp=K.lompat>0?2.3:1.35;if(K.lompat>0)K.lompat-=dt;
  P.x+=mx/md*sp*dt;P.z+=mz/md*sp*dt;P.x=Math.max(x0,Math.min(x1,P.x));P.z=Math.max(z0,Math.min(z1,P.z));
  P.y=.02+(K.lompat>0?Math.sin(Math.PI*(1-K.lompat/.45))*.35:0);o.userData.paksa=K.lompat>0?'terbang':'lari';
  o.rotation.y=lerpA(o.rotation.y,Math.atan2(mx,mz),Math.min(1,dt*12));
  /* kucing mengejar (pakai jalan 'go' Si Oren, tujuan diperbarui tiap langkah) */
  const end=K.t>=K.dur||(K.t>1.5&&(P.z<=z0+.05||P.z>=z1-.05)&&K.kabur);
  if(!end){O.st='go';O.pause=0;O.pts=[[Q.x,Q.z],[P.x-fx*.25,P.z-fz*.25]];O.i=1;O.sp=1.6;O.after='look';return}
  AYAMA.kejar=null;P.y=.02;O.pts=[[Q.x,Q.z],[Q.x+fx*.2,Q.z+fz*.2]];O.i=1;O.sp=.6;O.dash=0;O.after=K.kabur?'look':'sit';O.yaw=Math.atan2(fx,fz);
  if(K.kabur&&ayamMulai(c,ayamRuteKabur(o))){if(Math.random()<.6)wait(1.2,()=>{try{if(O.o.visible)bubble(O.o,rpk(['Meong…','Mrrr…']),1.6,'',.65)}catch(e){}});return}
  o.userData.paksa=null;ayamSelesai(c);c.nextAtap=Math.max(c.nextAtap||0,T+30)}
/* ---------- penggerak ---------- */
{const siang=()=>typeof HOUR==='undefined'||(HOUR>=6.3&&HOUR<17.3),hujan=()=>typeof RAIN!=='undefined'&&RAIN.on&&RAIN.k>.4;
  AYAMA.nextKejar=T+ayamAcak(35,70);let lt=T;
  if(typeof CHK!=='undefined')CHK.forEach((c,i)=>c.nextAtap=T+ayamAcak(25,55)+i*40);
  tween(1e12,()=>{const dt=Math.min(.1,Math.max(0,T-lt));lt=T;if(!dt||typeof CHK==='undefined')return;
    try{if(AYAMA.kejar)ayamKejarLangkah(dt);
      for(const c of CHK){if(c.rute){ayamLangkah(c,dt);continue}if(c.o.userData.atap)continue;
        if(T>(c.nextAtap||0)&&siang()&&!hujan()&&c.wait>0){c.nextAtap=T+ayamAcak(70,160);ayamMulai(c,ayamRuteKanopi(c.o))}}
      /* mulai kejar-kejaran: Oren di gang, tidak tidur/makan, ada ayam di tanah dekatnya */
      const O=typeof OREN!=='undefined'?OREN:null;
      if(!AYAMA.kejar&&O&&O.o&&O.o.visible&&T>AYAMA.nextKejar&&siang()&&!hujan()){AYAMA.nextKejar=T+ayamAcak(8,14);const Q=O.o.position;
        if(ayamDiGang(Q.x,Q.z)&&!(O.st==='idle'&&['sleep','eat','beg'].includes(O.act))){
          const c=CHK.find(c=>!c.o.userData.atap&&Math.hypot(c.o.position.x-Q.x,c.o.position.z-Q.z)<7);
          if(c&&Math.random()<.5){ayamKejarMulai(c);AYAMA.nextKejar=T+ayamAcak(90,200)}}}}catch(e){console.warn('[ayam-atap]',e);AYAMA.kejar=null}})}
