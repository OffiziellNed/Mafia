/* Mafia: Kota Kecil — langkah kaki halus: diperbarui tiap frame (dulu yang > 47 m dari kamera hanya 1 dari 3 frame = patah-patah),
   irama & lebar langkah mengikuti kecepatan sebenarnya (tidak ngepot), berhenti = kaki merapat pelan (tidak tersentak) */
{const LH=new WeakMap(),wa0=walkAnim;let fr=0;
walkAnim=function(o,ph,sp,dt){const U=o&&o.userData,L=U&&U.limbs;if(!L||!L.lL||!(dt>0)||U.borgol||U.kg&&U.kg.o===o&&U.kg.root.parent)return wa0.apply(this,arguments);
  const p=o.position;let s=LH.get(o);if(!s)LH.set(o,s={x:p.x,z:p.z,v:sp||0,n:0,d:0});const d=Math.hypot(p.x-s.x,p.z-s.z);s.x=p.x;s.z=p.z;
  /* sp 0 = sengaja ditahan; posisi tak berubah padahal sp > 0 = jalan di tempat (treadmill dll) */
  let v=sp===0?0:d<1e-5||d/dt>9?(sp||1.2):d/dt;s.v+=(v-s.v)*Math.min(1,dt*9);v=s.v;ph+=dt*Math.min(v,3.2)*5.9;s.d+=dt;
  if((o.id+ ++s.n)%2&&p.distanceToSquared(WCP)>14400)return ph;/* sangat jauh: selang-seling */
  const dd=s.d;s.d=0;const e=Math.min(1,dd*14),g=Math.min(1,v/.55),a=Math.min(.64,.34+v*.17)*g,sn=Math.sin(ph),cs=Math.cos(ph),lt=sn*a,at=-sn*a*.75;
  L.lL.rotation.x+=(lt-L.lL.rotation.x)*e;L.lR.rotation.x+=(-lt-L.lR.rotation.x)*e;L.aL.rotation.x+=(at-L.aL.rotation.x)*e;
  if(!umbPose(o,L,dd)){L.aR.rotation.x+=(-at-L.aR.rotation.x)*e;L.aR.rotation.z+=(0-L.aR.rotation.z)*e}
  if(L.body){L.body.position.y+=(Math.abs(cs)*.022*g-L.body.position.y)*e;L.body.rotation.z=sn*.025*g;L.body.rotation.y=sn*.06*g}return ph};
/* warga yang menunggu di tepi jalan: kaki merapat halus */
const m0=moveAgents;moveAgents=function(dt){const r=m0.apply(this,arguments);for(const a of agents)if(a.thn){if(a.qw>0&&!a.dead)a.ph=walkAnim(a.o,a.ph||0,0,dt);else a.thn=0}return r}}
/* naik ke / turun dari tribun dengan berjalan (dulu loncat seketika) */
const naikTribun=(p,x,z,y,cb)=>{const a=p.position.x,b=p.position.z,c=p.position.y,l=Math.hypot(x-a,z-b),h=Math.atan2(x-a,z-b);if(l<.05){cb();return}let ph=0,k0=0;tween(l/1.5,k=>{if(!p.parent)return;p.position.set(a+(x-a)*k,c+(y-c)*k,b+(z-b)*k);const d=h-p.rotation.y;p.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*.2;ph=walkAnim(p,ph,1.5,Math.max(.001,(k-k0)*l/1.5));k0=k},()=>{if(p.parent){rest(p);cb()}})};
