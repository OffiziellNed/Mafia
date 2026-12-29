/* Mafia: Kota Kecil — orang yang masuk gedung berjalan terus menembus pintu dulu, baru hilang (dulu lenyap ±1 m di depan pintu).
   Menangkap dua cara lama: o.visible=false (warga pulang, pengunjung) dan world.remove(o) (orang sekali jalan). Hanya saat terlihat di layar. */
const MSK={m:new Map(),n:0,g:new THREE.Group()};scene.add(MSK.g);
{const kotak=(b,x,z)=>{const dx=x-b.x,dz=z-b.z,s=Math.sin(b.ry||0),c=Math.cos(b.ry||0);return[Math.abs(dx*c-dz*s)-b.w/2,Math.abs(dx*s+dz*c)-b.d/2]};
const TB=new Set(['tpu','sawah','ladang','park','kandang','lapak','hapus']);
/* arah & jauh langkah sampai di balik dinding; null = tidak sedang di depan gedung */
const tuju=o=>{const p=o.position,U=o.userData;if(o.parent!==world||!U.limbs||U.wheels||U.borgol||U.prh||me&&me.o===o||p.y>.7||Math.abs(o.rotation.x)>.3||Math.abs(o.rotation.z)>.3||!diLayar(o))return null;
 for(const q of MOVV)if(q.parent&&Math.abs(q.position.x-p.x)<1.3&&Math.abs(q.position.z-p.z)<1.3)return null;for(const q of PARKV)if(q.parent&&Math.abs(q.position.x-p.x)<1.3&&Math.abs(q.position.z-p.z)<1.3)return null;
 let D=null,n=1.9;for(const b of B){if(b.gone||!b.w||!b.g||TB.has(b.kind)||Math.abs(b.x-p.x)>12||Math.abs(b.z-p.z)>12)continue;const[u,v]=kotak(b,p.x,p.z),d=Math.hypot(Math.max(0,u),Math.max(0,v));if(u<-.35&&v<-.35)return null;/* sudah di dalam */if(d<n){n=d;D=b}}
 if(!D)return null;const cek=h=>{for(let L=.1;L<2.6;L+=.15){const[u,v]=kotak(D,p.x+Math.sin(h)*L,p.z+Math.cos(h)*L);if(u<-.1&&v<-.1)return L+.35}return 0};
 let h=o.rotation.y,L=cek(h);if(!L){h=Math.atan2(D.x-p.x,D.z-p.z);const f=(D.ry||0)+Math.PI;L=cek(f);if(L)h=f;else L=cek(h)}return L?{h,L}:null};
const mulai=(o,j,akhir)=>{const p=o.position;MSK.m.set(o,{h:j.h,L:j.L,s:0,x:p.x,z:p.z,x0:p.x,z0:p.z,ph:0,akhir});MSK.n++};
const pasang=o=>{const U=o.userData;if(!U||!U.limbs||U.wheels||U.msk)return;U.msk=1;let v=o.visible;
 Object.defineProperty(o,'visible',{configurable:true,enumerable:true,get(){return v},set(n){n=!!n;if(n){MSK.m.delete(o);v=true;return}if(!v||MSK.m.has(o))return;let j=null;if(MSK.siap)try{j=tuju(o)}catch(e){}if(j)mulai(o,j,()=>{v=false;const q=MSK.m.get(o);if(q&&!q.batal){o.position.x=q.x0;o.position.z=q.z0}});else v=false}})};
world.children.forEach(pasang);const a0=world.add,r0=world.remove;
world.add=function(o){if(o&&MSK.m.has(o))MSK.m.delete(o);const r=a0.apply(this,arguments);for(const q of arguments)if(q)pasang(q);return r};
world.remove=function(o){let j=null;if(o&&arguments.length===1&&o.userData&&o.userData.limbs&&o.parent===world&&o.visible&&!MSK.m.has(o)&&MSK.siap)try{j=tuju(o)}catch(e){}
 const r=r0.apply(this,arguments);if(o&&o.parent===null){if(j){MSK.g.add(o);mulai(o,j,()=>{if(o.parent===MSK.g)MSK.g.remove(o)})}else MSK.m.delete(o)}return r};
let t0=T;tween(1e12,()=>{const dt=Math.min(.05,Math.max(0,T-t0));t0=T;MSK.siap=1;for(const[o,q]of MSK.m){const p=o.position,selesai=()=>{q.akhir();MSK.m.delete(o)};
 if(!o.parent){MSK.m.delete(o);continue}
 if(Math.abs(p.x-q.x)+Math.abs(p.z-q.z)>.12){q.batal=1;selesai();continue}/* sudah dipakai / dipindah pemiliknya */
 const l=dt*1.5;q.s+=l;p.x+=Math.sin(q.h)*l;p.z+=Math.cos(q.h)*l;q.x=p.x;q.z=p.z;const d=q.h-o.rotation.y;o.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*10);q.ph=walkAnim(o,q.ph,1.5,dt);if(q.s>=q.L)selesai()}})}
