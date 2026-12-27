/* Mafia: Kota Kecil — Damkar Pos 1 & 2 dari model/damkar.glb: garasi berongga dua petak, tiap petak berisi truk damkarTruck() asli (1,21 x 1,61 x 3,6; bukaan 1,4–1,5 x 2,06, dalam 4,4).
   - damkarGo (08) diganti: truk yang parkir di petak itulah yang berangkat; pulang → berhenti lewat sedikit dari garasi → mundur masuk → pintu turun.
   - Petak kiri dibuka siang hari (07–18), petak kanan tertutup kecuali truknya keluar/masuk. Sirene menara berkedip selama tugas.
   - Petugas & warga masuk lewat pintu biru. Koordinat = lokal pos (depan +z). */
const DKR={sc:null,P:[],gy:-.1,lantai:.08,zIn:.05,X:[-.85,.95]};
function dkrPasang(b){if(!DKR.sc||!b.g||b.gone)return;const f=b.ry||0;for(const o of b.g.children)o.visible=false;
  let S=DKR.P.find(s=>b===s.b);const m=new THREE.Group();m.userData.keep=1;m.position.y=DKR.gy;b.g.add(m);
  glbPasang(DKR.sc,m,b.id,/tulisan|lampu|marka/);for(const[x,z,w,d]of[[-.85,.9,1.8,3.4],[.95,.9,1.8,3.4],[-2.08,2.75,1.6,1.3]])kolamCahaya(m,x,z>2?.13:.09,z,w,d);
  const baru=!S;if(baru)DKR.P.push(S={b,aktif:0,buka:0});
  S.pintu=glbPintu(DKR.sc,'PintuKecil',m,-2.36,2.27,b.id);S.srn=glbPintu(DKR.sc,'Sirene',m,0,0,b.id);S.sm=S.srn.children.map(c=>c.material);
  const lama=S.petak;S.petak=DKR.X.map((x,i)=>{const t=damkarTruck();t.position.set(x,DKR.lantai-b.g.position.y,DKR.zIn);t.userData.keep=1;b.g.add(t);const pergi=lama?lama[i].pergi:0;t.visible=!pergi;return{x,t,g:glbPintu(DKR.sc,'Gulung'+(i+1),m,0,0,b.id),k:0,mau:0,pergi}});
  b.doors=[];b.w=5;b.d=4.7;const i=RECTS.indexOf(b.R);if(i>=0)RECTS.splice(i,1);b.R=mkRect(b.x,b.z,5.2,4.9,f);RECTS.push(b.R);b.top=5.6;b.door=LW(b,-2.08,2.9);
  if(baru){dkrLahan(b);dkrOrang(S)}}
/* aspal bahan jalan raya dari garasi menembus trotoar + buang pohon yang menutupi */
function dkrLahan(b){const f=b.ry||0,P=[[-1.72,2.4],[-1.72,3.1]],q=(a,c,e)=>{for(let i=1;i<=6;i++){const t=i/6,s=1-t;P.push([s*s*a[0]+2*s*t*c[0]+t*t*e[0],s*s*a[1]+2*s*t*c[1]+t*t*e[1]])}};
  q([-1.72,3.1],[-1.75,3.62],[-2.35,3.72]);P.push([-2.35,4.1],[2.5,4.1],[2.5,3.72]);q([2.5,3.72],[1.9,3.62],[1.87,3.1]);P.push([1.87,2.4]);
  const sh=new THREE.Shape(P.map(p=>{const w=LW(b,p[0],p[1]);return new THREE.Vector2(w[0],-w[1])})),m=new THREE.Mesh(new THREE.ShapeGeometry(sh),M2('#7b766f'));m.rotation.x=-Math.PI/2;m.position.y=.031;m.receiveShadow=true;m.raycast=()=>{};m.userData.keep=m.userData.noink=1;world.add(m);
  const A=[b.R,mkRect(...LW(b,0,2.9),5.6,1.8,f)],ks=new Set();for(const r of TREES)if(!r.dead&&A.some(a=>dRect(a,r.x,r.z)<.55)){r.dead=1;ks.add(r.k)}ks.forEach(c=>treeChunk(c))}
function dkrPetugas(){const p=person({shirt:'#e08a2c',pants:'#2f2a26',type:.45});p.userData.damkar=1;return p}
function dkrOrang(S){const b=S.b;if(typeof visLoop!=='function')return;
  visLoop(b,{spots:()=>[{x:-2.08,z:-.25,ry:Math.PI},{x:-2.05,z:.8,ry:Math.PI/2},{x:-1.72,z:-1.55,ry:Math.PI}],path:(b,sp)=>{const muka=LW(b,-2.08,3.05),r=[visRoad(LW(b,-3,3.1)),muka,LW(b,-2.08,2.3),LW(b,-2.08,1.2)];if(sp.z<-1)r.push(LW(b,-1.66,-.3));r.push(LW(b,sp.x,sp.z));return r},
    every:[8,18],max:3,when:()=>inH(6,22),stay:[25,60],y:DKR.lantai,spawn:()=>Math.random()<.75?dkrPetugas():person(),say:()=>['Selang sudah digulung','Siap, Komandan!','Mau lapor sarang tawon','Cek tekanan air','Kompor tetangga meledak!','Oli truk sudah diganti']});S.V=VIS[VIS.length-1];
  const p=dkrPetugas(),P=LW(b,2.0,.1);p.position.set(P[0],DKR.lantai,P[1]);p.rotation.y=(b.ry||0)-Math.PI/2;world.add(p);S.jaga=p}
/* gerak truk di garasi: titik dunia P, mundur=1 → moncong berlawanan arah gerak */
function dkrGerak(v,P,sp,mundur,cb){const c=cumOf(P),L=c[c.length-1];tween(L/sp,k=>{const u=k<.5?2*k*k:1-2*(1-k)*(1-k),s=u*L;let i=1;while(i<P.length-1&&c[i]<s)i++;const a=P[i-1],b=P[i],t=(s-c[i-1])/((c[i]-c[i-1])||1),x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
    const h=Math.atan2(b[0]-a[0],b[1]-a[1])+(mundur?Math.PI:0),d=Math.atan2(Math.sin(h-v.rotation.y),Math.cos(h-v.rotation.y));v.rotation.y+=d*(k>.97?1:.6);v.position.set(x,v.position.y,z);const W=v.userData.wheels;if(W)for(const w of W)if(w.rotation)w.rotation.x+=(mundur?-1:1)*sp*.05},cb)}
/* lintasan dari dalam petak x ke pose jalan q {x,z,h}; arah=1 berangkat maju, -1 pose q dimasuki dari depan (untuk mundur) */
function dkrLintas(b,x,q,arah){const P=[];for(let i=0;i<=15;i++)P.push(LW(b,x,DKR.zIn+i*.27));/* lurus sampai buntut lepas dari bukaan (z 4,1), baru berbelok */const A=LW(b,x,DKR.zIn+4.05),K=LW(b,x,DKR.zIn+5.0),h=[Math.sin(q.h)*arah,Math.cos(q.h)*arah],C=[q.x-h[0]*2.6,q.z-h[1]*2.6],Z=[q.x,q.z];
  for(let i=1;i<=28;i++){const t=i/28,s=1-t;P.push([0,1].map(j=>s*s*s*A[j]+3*s*s*t*K[j]+3*s*t*t*C[j]+t*t*t*Z[j]))}return P}
const dkrTanah=(b,v)=>{const f=b.ry||0,x=v.position.x-b.x,z=v.position.z-b.z,lz=Math.sin(f)*x+Math.cos(f)*z;return lz<1.2?DKR.lantai:.04};
const damkarGoLama=damkarGo;damkarGo=function(b,st){const L=DKR.P.filter(s=>s.b!==b&&!s.b.gone&&s.b.kind==='damkar'&&s.b.g&&s.b.g.parent).sort((p,q)=>Math.hypot(p.b.x-b.x,p.b.z-b.z)-Math.hypot(q.b.x-b.x,q.b.z-b.z));
  if(!L.length)return damkarGoLama(b,st);let S,pt;for(const s of L){pt=s.petak[1].pergi?s.petak[0].pergi?null:s.petak[0]:s.petak[1];if(pt){S=s;break}}if(!S){wait(3,()=>{if(!st.done)damkarGo(b,st)});return}
  const no=S.petak.indexOf(pt),d0=S.b,PT=()=>S.petak[no],F=LW(d0,pt.x,d0.d/2+2.6),s=nearestOnEdge(F[0],F[1]),s0=s.e.pts[s.i],tg=nearestOnEdge(b.x,b.z),t0=tg.e.pts[tg.i];
  let pts=routeV(s0[0],s0[1],t0[0],t0[1]);if(pts.length<2)pts=[s0,t0];const penuh=pts.slice();
  /* mulai ikut jalan 4,6 m setelah garasi supaya beloknya wajar */{const c=cumOf(pts);let i=0;while(i<pts.length-2&&c[i]<4.6)i++;pts=pts.slice(i)}
  pt.pergi=1;pt.mau=1;S.aktif++;const v=damkarTruck(),I=LW(d0,pt.x,DKR.zIn);v.position.set(I[0],DKR.lantai,I[1]);v.rotation.y=d0.ry||0;pt.t.visible=false;world.add(v);v.userData.dkr=1;
  bubble(v,'Damkar meluncur!',1.8,'',2.1);log('Damkar dari '+d0.name+' meluncur ke '+b.name+'.');
  const pose=P=>{const p=P[0],q=P[1];const m={pts:P,cum:cumOf(P),lat:.6,c0:curbLat(v,p),c1:null};m.len=m.cum[m.cum.length-1];const r=moverPose(m,0);return Math.hypot(q[0]-p[0],q[1]-p[1])<.01?{...r,h:v.rotation.y}:r};
  const ikut=setInterval(()=>{if(!v.parent){clearInterval(ikut);return}const y=dkrTanah(d0,v);if(Math.hypot(v.position.x-d0.x,v.position.z-d0.z)<7)v.position.y+=(y-v.position.y)*.3},33);
  wait(1.1,()=>{PARKV.add(v);dkrGerak(v,dkrLintas(d0,pt.x,pose(pts),1),4.2,0,()=>{PARKV.delete(v);v.position.y=.04;PT().mau=0;
    mover(v,pts,11,.6,()=>{PARKV.add(v);const pa=pts[pts.length-2],pb=pts[pts.length-1];if(pa&&pb&&Math.hypot(pb[0]-pa[0],pb[1]-pa[1])>.05)v.rotation.y=Math.atan2(pb[0]-pa[0],pb[1]-pa[1]);const ang=Math.atan2(b.x-v.position.x,b.z-v.position.z);bubble(v,'Semprot!',1.4,'',2.1);const H=(b.top||3)*.7;
      tween(60,()=>{if(st.done||v.userData.goneSpray)return;const n=[v.position.x+Math.sin(ang)*.45,1.75,v.position.z+Math.cos(ang)*.45],tt=.85;
        for(let i=0;i<5;i++){const tx=b.x+(R()-.5)*b.w*.5,tz=b.z+(R()-.5)*b.d*.5,vy=(H+(R()-.5)*.8-n[1])/tt+4.9*tt;drop(n,[(tx-n[0])/tt+(R()-.5)*.4,vy,(tz-n[2])/tt+(R()-.5)*.4],tt+.05)}st.water+=1/60});
      const back=()=>{if(!st.done){wait(.5,back);return}v.userData.goneSpray=1;wait(1.5,()=>{bubble(v,st.burnt?'Terlambat…':'Api padam!',1.6,st.burnt?'bad':'ok',2.1);log(st.burnt?'Damkar terlambat. '+b.name+' sudah jadi arang.':'Api di '+b.name+' berhasil dipadamkan.',st.burnt?'hot':'ok');PARKV.delete(v);dkrPulang(S,no,v,s,penuh)})};back()})})})};
/* pulang tanpa putar balik, berhenti 4,8 m melewati garasi, lalu mundur masuk */
function dkrPulang(S,no,v,s,penuh){const d0=S.b,x=S.petak[no].x,s0=s.e.pts[s.i];let R2;try{R2=routeFwd(v.position.x,v.position.z,v.rotation.y,s0[0],s0[1])}catch(e){console.error(e)}if(!R2||R2.length<2)R2=penuh.slice().reverse();
  let a=R2[Math.max(0,R2.length-3)],z=R2[R2.length-1];{let i=R2.length-2;while(i>0&&Math.hypot(z[0]-R2[i][0],z[1]-R2[i][1])<.6)i--;a=R2[i]}
  const l=Math.hypot(z[0]-a[0],z[1]-a[1])||1,u=[(z[0]-a[0])/l,(z[1]-a[1])/l];for(let k=.8;k<=4.81;k+=.8)R2.push([z[0]+u[0]*k,z[1]+u[1]*k]);
  mover(v,R2,11,.6,()=>{PARKV.add(v);S.petak[no].mau=1;bubble(v,'Mundur… kiri dikit!',1.8,'',2.1);wait(1,()=>{const q={x:v.position.x,z:v.position.z,h:v.rotation.y},P=dkrLintas(d0,x,q,1).reverse();
    dkrGerak(v,P,2.6,1,()=>{PARKV.delete(v);world.remove(v);const p=S.petak[no];p.t.visible=true;p.pergi=0;p.mau=0;S.aktif--})})})}
function dkrTik(dt){for(const S of DKR.P){const b=S.b;if(b.kind!=='damkar'||!b.g||!b.g.parent)continue;if(!S.aktif&&Math.hypot(b.x-camera.position.x,b.z-camera.position.z)>70)continue;
  S.petak.forEach((p,i)=>{const mau=p.mau||(i===0&&!p.pergi&&inH(7,18))?1:0;p.k+=Math.sign(mau-p.k)*Math.min(Math.abs(mau-p.k),dt*1.1);const s=1-p.k*.94;p.g.scale.y=s;p.g.position.y=2.12*(1-s)});
  const f=b.ry||0,c=Math.cos(f),s=Math.sin(f);let dekat=false;const cek=p=>{const x=p.position.x-b.x,z=p.position.z-b.z,lx=c*x-s*z,lz=s*x+c*z;if(Math.abs(lx+2.08)<.55&&lz>1.5&&lz<3.1)dekat=true;return lz};
  if(S.V)for(const q of S.V.ppl)if(q.p&&q.p.parent&&q.st!=='stay'){const lz=cek(q.p);q.p.position.y+=((lz<2.45?DKR.lantai:.045)-q.p.position.y)*Math.min(1,dt*12)}if(typeof me!=='undefined'&&me&&me.o&&me.o.visible)cek(me.o);
  S.buka+=((dekat?1:0)-S.buka)*Math.min(1,dt*6);S.pintu.rotation.y=-1.6*S.buka;
  const on=S.aktif>0&&Math.floor(T*5)%2===0;if(on!==S.on){S.on=on;S.srn.children.forEach((k,i)=>{if(S.sm[i]&&k.isMesh&&!k.userData.ink)k.material=on&&i===0?glow('#ff5a3c'):S.sm[i]})}
  if(S.jaga){const L=S.jaga.userData.limbs;if(L){L.aL.rotation.x=-1.1+Math.sin(T*2.2)*.3;L.aR.rotation.x=-1.0+Math.sin(T*2.2+2)*.3}}}}
{const b0=build;build=function(b){const r=b0.apply(this,arguments);if(b.kind==='damkar')try{dkrPasang(b)}catch(e){console.warn('[damkar]',e)}return r}}
glbMuat('damkar.glb',sc=>{DKR.sc=sc;for(const b of B)if(b.kind==='damkar'&&!b.gone)dkrPasang(b)});
{let t0=T;tween(1e12,()=>{const dt=Math.min(.05,Math.max(0,T-t0));t0=T;try{dkrTik(dt)}catch(e){if(!DKR.err){DKR.err=1;console.warn('[damkar] tik',e)}}})}
