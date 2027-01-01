/* Mafia: Kota Kecil — laut bergelombang saat hujan, lebih tinggi lagi saat badai petir.
   Kekuatan ombak = SEAMAT.uniforms.uB (0 cerah, 1 hujan, 1.45 badai): naik ±10 dtk, reda pelan ±25 dtk. Bentuk ombak: shader di 02, kembarannya waveY/badaiY di 17.
   Dekat pantai & dermaga ombaknya kecil supaya air tidak naik ke pasir / papan dermaga. Perahu & kapal nelayan ikut lewat waveY (131);
   yang lain (speedboat, kapal barang, kapal besar) ditambah di sini. */
{let t0=T;const uB=SEAMAT.uniforms.uB,miring=(o,l,k)=>{const P=o.position,s=Math.sin(o.rotation.y),c=Math.cos(o.rotation.y),d=badaiY(P.x+s*l,P.z+c*l)-badaiY(P.x-s*l,P.z-c*l),r=badaiY(P.x+c*l*.4,P.z-s*l*.4)-badaiY(P.x-c*l*.4,P.z+s*l*.4);P.y+=badaiY(P.x,P.z)*k;o.rotation.x-=Math.atan2(d,2*l)*k;o.rotation.z+=Math.atan2(r,.8*l)*.5*k};
const ss=stepSea;stepSea=function(){ss.apply(this,arguments);const dt=Math.min(.05,Math.max(0,T-t0));t0=T;const m=RAIN.k<.02?0:RAIN.k*(RAIN.storm?1.45:1),b=uB.value;
  uB.value=Math.abs(m-b)<.002?m:b+(m-b)*Math.min(1,dt*(m>b?.3:.12));if(uB.value<.001)return;
  for(const q of SPEED)if(q.o.visible){q.o.rotation.x=q.o.userData.naik||0;q.o.rotation.z=q.o.userData.lean||0;miring(q.o,1.1,1)}
  /* pesawat amfibi yang mengapung: y dasarnya hanya ditulis saat bergerak, jadi tambahan ombak terakhir dilepas dulu */
  const a=window.AMFIBI;if(a&&a.parent){const P=a.position,U=a.userData;if(P.y!==U.yT)U.yD=P.y;P.y=U.yD+badaiY(P.x,P.z)*Math.max(0,Math.min(1,2.2-U.yD));U.yT=P.y}
  for(const o of boats)if(o.visible&&!o.userData.prh)miring(o,o.userData.kargo?6:1.5,o.userData.moor?.35:o.userData.kargo?.6:1)}}
