/* Mafia: Kota Kecil — petani sawah/ladang bergerak (menggantikan gerak menanam diam di 09 stepFarm).
   Siklus: jalan mondar-mandir di tengah sawah (ke titik acak di dalam petak, menjauhi tepi) → berhenti, menghadap ke depan/samping →
     jongkok memeriksa padi (tangan kanan meraba batang, tangan kiri bertumpu di lutut, badan condong) → berdiri lagi → jalan,
     atau kadang hanya berdiri memandangi sawah (tangan di pinggang, kepala menoleh) → jalan lagi. Begitu terus.
   Jongkok: paha naik ke depan, lutut ditekuk penuh, badan (titik asal) diturunkan supaya telapak tetap di tanah;
     model GLB petani (57-npc-glb) menyalin tulang lama + condong badan & siku lewat userData.kgPose.
   Ketinggian tetap tinggi berdiri petani semula (sudah di permukaan petak). */
const PTN=[];
{ for(const f of farmers){if(f.idle||!f.b||!f.o.userData.limbs)continue;const b=f.b,e=.45;
   const F={o:f.o,b,hw:b.w/2-e,hd:b.d/2-e,ph:Math.random()*6,mode:'jalan',t0:0,q:0,y0:f.o.position.y};
   const L=f.o.userData.limbs;L.body.rotation.x=0;L.aL.rotation.x=L.aR.rotation.x=0;
   f.gerak=1;PTN.push(F)}}
function ptnPose(F,q,cek){const o=F.o,L=o.userData.limbs,kn=l=>l.userData.kn;
  /* jongkok q 0..1: paha -1.7 rad, lutut 2.4 rad; pinggul turun ±0,34 × skala, telapak bergeser ±0,11 ke depan → titik asal mundur */
  L.lL.rotation.x=-1.7*q;L.lR.rotation.x=-1.62*q;if(kn(L.lL))kn(L.lL).rotation.x=2.4*q;if(kn(L.lR))kn(L.lR).rotation.x=2.3*q;
  L.lL.rotation.z=.12*q;L.lR.rotation.z=-.12*q;/* lutut sedikit terbuka */
  const sk=o.scale.y||1;o.position.y=F.y0-.34*sk*q;
  const fx=Math.sin(o.rotation.y),fz=Math.cos(o.rotation.y),geser=.11*sk*q-(F.geser||0);o.position.x-=fx*geser;o.position.z-=fz*geser;F.geser=.11*sk*q;
  const raba=cek?Math.sin(F.t0*2.3)*.18:0,cubit=cek?Math.max(0,Math.sin(F.t0*5.1))*.25:0;
  L.aR.rotation.x=-1.05*q+raba;L.aL.rotation.x=-.55*q;L.aR.rotation.z=-.08*q;
  o.userData.kgPose=q>.01?{sp:.42*q,eL:.75*q,eR:(.35+cubit)*q}:null}
function ptnStep(dt){for(const F of PTN){const o=F.o;if(!o.parent)continue;F.t0+=dt;const L=o.userData.limbs;
  if(F.mode==='jalan'){if(!F.tuju)F.tuju=ptnTitik(F);const v=.5,dx=F.tuju[0]-o.position.x,dz=F.tuju[1]-o.position.z,d=Math.hypot(dx,dz),k=Math.min(1,v*dt/Math.max(d,1e-4));
      o.position.x+=dx*k;o.position.z+=dz*k;if(d>.05){let a=Math.atan2(dx,dz)-o.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));o.rotation.y+=a*Math.min(1,dt*5)}
      F.ph=walkAnim(o,F.ph,1,dt);
      if(d<.06){F.tuju=null;F.mode=Math.random()<.72?'turun':'lihat';F.t0=0;F.lama=2+Math.random()*2.5;L.lL.rotation.x=L.lR.rotation.x=0;L.aL.rotation.x=L.aR.rotation.x=0;if(L.body)L.body.position.y=0;
        /* menghadap ke padi di depan / sedikit ke samping */F.hadap=o.rotation.y+(Math.random()-.5)*1.6}
      continue}
  /* berhenti: putar badan menghadap petak */
  let a=F.hadap-o.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));o.rotation.y+=a*Math.min(1,dt*4);
  if(F.mode==='turun'){F.q=Math.min(1,F.q+dt/.8);ptnPose(F,F.q*F.q*(3-2*F.q),false);if(F.q>=1){F.mode='cek';F.t0=0;F.lama=3+Math.random()*4}}
  else if(F.mode==='cek'){ptnPose(F,1,true);if(F.t0>F.lama){F.mode='naik'}}
  else if(F.mode==='naik'){F.q=Math.max(0,F.q-dt/.9);ptnPose(F,F.q*F.q*(3-2*F.q),false);if(F.q<=0){ptnSelesai(F)}}
  else if(F.mode==='lihat'){/* berdiri memandang: tangan di pinggang, sedikit menoleh */const k=Math.min(1,F.t0*3);
    L.aL.rotation.x=L.aR.rotation.x=-.25*k;L.aL.rotation.z=.55*k;L.aR.rotation.z=-.55*k;o.userData.kgPose={sp:-.04*k,eL:1.5*k,eR:1.5*k};
    o.rotation.y+=Math.sin(F.t0*.8)*.004;if(F.t0>F.lama)ptnSelesai(F)}}}
function ptnSelesai(F){const o=F.o,L=o.userData.limbs;ptnPose(F,0,false);o.userData.kgPose=null;L.aL.rotation.z=L.aR.rotation.z=0;L.lL.rotation.z=L.lR.rotation.z=0;o.position.y=F.y0;F.geser=0;
  F.mode='jalan';F.tuju=null}
/* titik tujuan acak di dalam petak (tepi dijauhi), minimal 1,2 dari posisi sekarang supaya benar-benar mondar-mandir */
function ptnTitik(F){const o=F.o,b=F.b,c=Math.cos(b.ry||0),s=Math.sin(b.ry||0);let best=null;
  for(let i=0;i<8;i++){const lx=(Math.random()*2-1)*Math.max(.05,F.hw),lz=(Math.random()*2-1)*Math.max(.05,F.hd),x=b.x+c*lx+s*lz,z=b.z-s*lx+c*lz;
    best=[x,z];if(Math.hypot(x-o.position.x,z-o.position.z)>1.2)break}return best}
{const sf0=stepFarm;stepFarm=function(dt){sf0.apply(this,arguments);try{ptnStep(dt)}catch(e){console.warn('petani gerak',e);PTN.length=0}}}
