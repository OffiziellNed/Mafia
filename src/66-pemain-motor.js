/* Mafia: Kota Kecil — pemain naik motor sendiri (motor preman / chopper / motor mafia / Vespa): tangan benar-benar menggenggam stang.
   Dulu lengan hanya diputar tetap (−1,1 rad) sehingga tangan melayang di depan stang dan badan tegak kaku.
   Sekarang, setelah pose GLB pemain disalin (kgSinkron, 55-pemain-glb), tiap frame:
     1) badan condong ke depan secukupnya (tulang spine diputar di sumbu samping motor) sampai kedua pegangan terjangkau lengan,
        dihaluskan supaya tidak menyentak; ikut condong/miring motor karena pemain menempel di grup motor;
     2) IK dua ruas tiap lengan (lengan atas + lengan bawah): siku ditekuk sesuai jarak bahu→pegangan (hukum kosinus),
        lalu lengan atas diarahkan ke pegangan dan diputar supaya siku menghadap ke bawah-luar (gaya orang naik motor).
   Pegangan stang (koordinat lokal motor, [setengah lebar, tinggi, maju]) ditandai saat motor dibuat: premanBike v0 / chopper v1, mafiaBike,
   skuter, Vespa (64). Hanya untuk pemain yang menempel langsung di grup motor bertanda (bukan dibonceng ojol, bukan bajaj). */
const MGP={lean:0,B:null,_I:null,ov:{sp:0,eL:.3,eR:.3}};
{const pb0=premanBike;premanBike=function(g,v){const r=pb0.apply(this,arguments);try{g.userData.grip=v===0?[.16,.64,.33]:[.24,.8,.24]}catch(e){}return r}}
{const mb0=mafiaBike;mafiaBike=function(g){const r=mb0.apply(this,arguments);try{g.userData.grip=[.27,.79,.25]}catch(e){}return r}}
{const sc0=scooter;scooter=function(g){const r=sc0.apply(this,arguments);try{g.userData.grip=[.2,.8,.24]}catch(e){}return r}}
if(typeof vespaGanti==='function'){const v0=vespaGanti;vespaGanti=function(g){const r=v0.apply(this,arguments);try{if(g.userData.vespa)g.userData.grip=[.19,.66,.2]}catch(e){}return r}}
if(typeof vespaParkir==='function'){const v0=vespaParkir;vespaParkir=function(g){const r=v0.apply(this,arguments);try{if(g.userData.vespa)g.userData.grip=[.19,.66,.2]}catch(e){}return r}}
/* motor yang sudah ada sebelum file ini: tebak dari ukuran (motorP 1,15 / motor mafia 1,35 / Vespa) */
world.traverse(o=>{const u=o.userData;if(!u||u.grip||!u.wheels)return;if(u.vespa)u.grip=[.19,.66,.2];else if(u.len===1.35&&u.hw===.26)u.grip=[.27,.79,.25];else if(u.len===1.15&&u.hw===.24)u.grip=[.16,.64,.33]});
const _mgS=new THREE.Vector3(),_mgE=new THREE.Vector3(),_mgW=new THREE.Vector3(),_mgT=new THREE.Vector3(),_mgA=new THREE.Vector3(),_mgB=new THREE.Vector3(),_mgN=new THREE.Vector3(),
  _mgQ=new THREE.Quaternion(),_mgP=new THREE.Quaternion(),_mgX=new THREE.Vector3(),_mgD=new THREE.Vector3(),_mgPole=new THREE.Vector3(),_mgM=new THREE.Matrix3();
/* putar tulang dengan kuaternion ruang dunia q (di sendinya) */
function mgPutar(b,q){b.parent.getWorldQuaternion(_mgP);const pi=_mgP.clone().invert();b.quaternion.premultiply(pi.multiply(q).multiply(_mgP));b.updateMatrixWorld(true)}
function mgTulang(I){if(MGP._I===I&&MGP.B)return MGP.B;const B={};I.root.traverse(b=>{if(!b.isBone)return;const k=b.name.replace(/[^a-z]/gi,'').toLowerCase();if(!B[k])B[k]=b});MGP._I=I;
  MGP.B={sp:B.spine||B.spine1||B.chest,L:[B.upperarml,B.forearml,B.handl],R:[B.upperarmr,B.forearmr,B.handr]};return MGP.B}
/* IK dua ruas: sh (bahu), el (siku), wr (pergelangan) → target T (dunia); pole = arah siku yang diinginkan */
function mgIK(sh,el,wr,T,pole){sh.getWorldPosition(_mgS);el.getWorldPosition(_mgE);wr.getWorldPosition(_mgW);
  const a=_mgS.distanceTo(_mgE),b=_mgE.distanceTo(_mgW);if(a<1e-4||b<1e-4)return;
  const d=Math.min(a+b-1e-3,Math.max(Math.abs(a-b)+1e-3,_mgS.distanceTo(T)));
  /* 1) tekuk siku: sudut dalam C = acos((a²+b²−d²)/2ab), putar lengan bawah di normal bidang lengan */
  _mgA.subVectors(_mgS,_mgE);_mgB.subVectors(_mgW,_mgE);_mgN.crossVectors(_mgA,_mgB);
  if(_mgN.lengthSq()<1e-10)_mgN.crossVectors(_mgA,pole);if(_mgN.lengthSq()<1e-10)return;_mgN.normalize();
  const C0=_mgA.angleTo(_mgB),C=Math.acos(Math.max(-1,Math.min(1,(a*a+b*b-d*d)/(2*a*b))));
  mgPutar(el,_mgQ.setFromAxisAngle(_mgN,C-C0));
  /* 2) arahkan bahu→pergelangan ke bahu→target */
  wr.getWorldPosition(_mgW);_mgA.subVectors(_mgW,_mgS).normalize();_mgD.subVectors(T,_mgS).normalize();mgPutar(sh,_mgQ.setFromUnitVectors(_mgA,_mgD));
  /* 3) putar di sumbu bahu→target supaya siku menghadap pole */
  el.getWorldPosition(_mgE);_mgA.subVectors(_mgE,_mgS);_mgA.addScaledVector(_mgD,-_mgA.dot(_mgD));_mgB.copy(pole).addScaledVector(_mgD,-pole.dot(_mgD));
  if(_mgA.lengthSq()>1e-8&&_mgB.lengthSq()>1e-8){let ang=_mgA.angleTo(_mgB);_mgX.crossVectors(_mgA,_mgB);if(_mgX.dot(_mgD)<0)ang=-ang;mgPutar(sh,_mgQ.setFromAxisAngle(_mgD,ang))}}
function mgPasang(I){const o=I.o,g=o&&o.parent;
  if(!g||g===world||!g.userData||!g.userData.grip||(window.OJ&&OJ.ride)){MGP.lean=0;if(o&&o.userData.kgPose===MGP.ov)o.userData.kgPose=null;return}
  /* kunci siku & punggung lewat kgPose: tanpa ini kgSinkron tidak menyetel ulang tulang itu saat tidak berlari → putaran IK menumpuk tiap frame */
  if(o.userData.kgPose!==MGP.ov){o.userData.kgPose=MGP.ov;return}
  const B=mgTulang(I);if(!B.L[0]||!B.L[1]||!B.L[2]||!B.R[0]||!B.R[1]||!B.R[2])return;const G=g.userData.grip;
  g.updateMatrixWorld();_mgM.setFromMatrix4(g.matrixWorld);const sx=new THREE.Vector3(1,0,0).applyMatrix3(_mgM).normalize(),up=new THREE.Vector3(0,1,0).applyMatrix3(_mgM).normalize();
  const tgt=s=>g.localToWorld(_mgT.set(s*G[0],G[1],G[2]));B.L[0].getWorldPosition(_mgS);const s0=g.worldToLocal(_mgS.clone()).x>=0?1:-1;
  /* jangkauan lengan & condong badan yang dibutuhkan (dicari bertahap, lalu dihaluskan) */
  const reach=arm=>{arm[0].getWorldPosition(_mgS);arm[1].getWorldPosition(_mgE);arm[2].getWorldPosition(_mgW);return _mgS.distanceTo(_mgE)+_mgE.distanceTo(_mgW)};
  const RL=reach(B.L),RR=reach(B.R);let need=0;
  if(B.sp){const q0=B.sp.quaternion.clone();for(let l=0;l<=.5;l+=.05){B.sp.quaternion.copy(q0);if(l)mgPutar(B.sp,_mgQ.setFromAxisAngle(sx,l));else B.sp.updateMatrixWorld(true);
      B.L[0].getWorldPosition(_mgS);const dl=_mgS.distanceTo(tgt(s0));B.R[0].getWorldPosition(_mgS);const dr=_mgS.distanceTo(tgt(-s0));need=l;if(dl<RL*.93&&dr<RR*.93)break}
    MGP.lean+=(Math.max(.12,need)-MGP.lean)*.2;B.sp.quaternion.copy(q0);mgPutar(B.sp,_mgQ.setFromAxisAngle(sx,MGP.lean))}
  /* lengan dipasangkan ke pegangan di sisi yang sama menurut posisi bahu (bukan nama tulang) → tangan tidak menyilang; siku ke bawah-luar */
  const sL=s0;
  for(const[s,arm]of[[sL,B.L],[-sL,B.R]]){_mgPole.copy(sx).multiplyScalar(s*.8).addScaledVector(up,-1).normalize();mgIK(arm[0],arm[1],arm[2],tgt(s).clone(),_mgPole)}}
{const ks0=kgSinkron;kgSinkron=function(I){ks0.apply(this,arguments);try{if(KG.T.pemain&&I===KG.T.pemain.inst)mgPasang(I)}catch(e){if(!MGP.err){MGP.err=1;console.warn('pemain motor',e)}}}}
