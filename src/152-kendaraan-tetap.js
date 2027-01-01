/* Mafia: Kota Kecil — kendaraan tidak lagi muncul/hilang tiba-tiba (permintaan pemilik). Satu-satunya tempat datang & pergi: jalan luar kota (X1) atau garasi/gedung.
   - kendaraan tamu (parkir, sekolah, sport center, dst.): XO()/masukKota() di 09, dipakai 30/104/118–132/146;
   - kendaraan warga: tidak "pulang" lalu lenyap di tengah jalan; malam hari sebagian keluar kota lalu kembali paginya;
   - macet: yang tampak di layar tidak dipindahkan; yang di luar layar dimasukkan lagi dari luar kota;
   - penjaga umum: kendaraan yang dibuang dari dunia di tengah kota lebih dulu menyetir sendiri sampai keluar kota. */
{const LK=EDGES.find(e=>e.out),ujung=LK.a==='X1',KTT=window.KTT={pergi:0,keluar:0,macet:0,L:new Set()};
const luarKota=a=>{a.e=LK;a.dir=ujung?1:-1;a.s=4+Math.random()*10;a.q=null;a.qdone=a.next=a.nn=a.prev=a.tgt=null;a.jam=a.stall=a.wt=a.v=0;a.lat=Math.abs(a.lat);a.lk=a.ln=a.mau=null;a.o.visible=false},
 tujuLuar=a=>{const d=ujung?0:LK.len;a.tgt={e:LK,d,out:1,hd:tripHd(LK,d)};a.next=null};
/* warga berkendara: lepas dari aturan pulang */let gilir=0;
const lepas=a=>{if(a.kind==='p'||a.ktt||a.dead)return;a.ktt=1;if(a.home){a.home=0;a.goHome=0;a.malam=1}if(a.st!=='out'){a.st='out';luarKota(a);a.outT=2+(gilir++%14)*4}};
agents.forEach(lepas);
{const s0=spawnOne;spawnOne=function(kind){const a=s0.apply(this,arguments);if(a&&kind!=='p'){lepas(a);if(S.role){luarKota(a);a.outT=2+Math.random()*4}}return a}}
{const g0=goIn;goIn=function(a){if(a.kind!=='p'){lepas(a);return}return g0.apply(this,arguments)}}
{const u0=unjam;unjam=function(a){if(a.kind==='p')return u0.apply(this,arguments);if(a.bj||a.o===cam.follow||selA===a)return false;if(a.o.visible&&diLayar(a.o)){a.jam=a.stall=0;return false}KTT.macet++;luarKota(a);a.outT=2+Math.random()*3;return true}}
/* polisi/ambulans/truk yang dipanggil: berangkat dari dalam gedungnya (truk: luar kota), pulang ke sana juga */
callVehicle=function(type,x,z,fromB,onArrive,onBack){const v=vehicle(type),truk=type==='truk',n=nearestOnEdge(fromB.x,fromB.z),s0=truk?XO():n.e.pts[n.i];let r=(type==='polisi'?rutePol:routeV)(s0[0],s0[1],x,z).slice(0,-1);if(r.length<2)r=[s0,[x,z]];
 const G=truk?[]:[LW(fromB,0,0),LW(fromB,0,(fromB.d||4)/2+.5)],pts=[...G,...r];v.position.set(pts[0][0],.04,pts[0][1]);v.rotation.y=Math.atan2(pts[1][0]-pts[0][0],pts[1][1]-pts[0][1]);world.add(v);
 mover(v,pts,13,.6,()=>{PARKV.add(v);bubble(v,type==='ambulans'?'Ambulans!':truk?'Permisi!':'Polisi!',1.6,'',1.7);wait(1.6,()=>{onArrive&&onArrive();wait(.8,()=>{PARKV.delete(v);const b=(type==='polisi'?rutePol:routeV)(v.position.x,v.position.z,s0[0],s0[1]);mover(v,[...(b.length>1?b:r.slice().reverse()),...G.slice().reverse()],13,.6,()=>{world.remove(v);onBack&&onBack()})})})});return v};
/* penjaga umum */
const dlmGedung=p=>B.some(b=>{if(b.gone||!b.g||!b.w||['park','lapak','sawah','ladang','tpu','kandang'].includes(b.kind))return false;const dx=p.x-b.x,dz=p.z-b.z,s=Math.sin(b.ry||0),c=Math.cos(b.ry||0);return Math.abs(dx*c-dz*s)<b.w/2+.2&&Math.abs(dx*s+dz*c)<b.d/2+.2}),batal=o=>{for(let j=movers.length-1;j>=0;j--)if(movers[j].o===o)movers.splice(j,1);MOVV.delete(o);KTT.L.delete(o)};
{const m0=mover;mover=function(o){if(o&&o.userData&&o.userData.wheels)o.userData.pernahJalan=1;return m0.apply(this,arguments)}}
const r0=world.remove,a0=world.add;
world.remove=function(o){const U=o&&o.userData;if(arguments.length===1&&U&&U.wheels&&!U.limbs&&U.pernahJalan&&o.parent===world&&o.visible&&S.role&&!KTT.L.has(o)&&!agents.some(a=>a.o===o&&!a.dead)){const p=o.position,X=XO();if(p.x>X[0]+12&&p.y>-.2&&p.y<.6&&!dlmGedung(p)&&!U.lewatBuang)try{let r=routeV(p.x,p.z,X[0],X[1]);if(!r||r.length<2)r=route(p.x,p.z,X[0],X[1]);if(r&&r.length>1){KTT.L.add(o);KTT.pergi++;PARKV.delete(o);if(U.kgRider&&!U.kgRider.I)U.kgRider.r.visible=true;
  mover(o,[[p.x,p.z],...r],6,.6,()=>{KTT.L.delete(o);r0.call(world,o)});return world}}catch(e){console.warn('[152]',e)}}return r0.apply(this,arguments)};
world.add=function(o){if(KTT.L.has(o))batal(o);return a0.apply(this,arguments)};
/* motor yang sudah terparkir di kafe sejak awal: pakai motor sungguhan supaya saat dipakai pergi modelnya tidak berganti */
wait(.1,()=>{try{const ka=B.find(b=>b.apSlots),ap=typeof KAP!=='undefined'?KAP.slot:[];for(const s of[...(ka?ka.apSlots:[]),...(ap||[])]){const m=s.m;if(!m||m.userData.kgRider||!m.parent)continue;m.updateWorldMatrix(true,false);const p=m.getWorldPosition(new THREE.Vector3()),q=new THREE.Euler().setFromQuaternion(m.getWorldQuaternion(new THREE.Quaternion()),'YXZ'),v=TRM.motor.baru();v.position.set(p.x,.04,p.z);v.rotation.y=q.y;m.parent.remove(m);PARKV.delete(m);world.add(v);motorParkir(v);s.m=v}}catch(e){console.warn('[152] motor kafe',e)}});
/* malam: yang biasanya pulang ikut keluar kota & baru kembali pagi */
let t0=T,t1=0;tween(1e12,()=>{const dt=T-t0;t0=T;if((t1-=dt)>0)return;t1=.8;for(const a of agents){if(a.kind==='p'||a.dead)continue;lepas(a);if(!a.malam)continue;const m=atHome(a);
 if(a.outT>0){if(m&&a.o.visible===false)a.outT=Math.max(a.outT,2+Math.random()*25)}else if(m&&a.o.visible&&!a.hold&&!a.follow&&!a.pit&&!a.bj&&selA!==a&&!(a.tgt&&a.tgt.out)){tujuLuar(a);KTT.keluar++}}})}
