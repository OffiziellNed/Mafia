/* Mafia: Kota Kecil — dermaga Pasar Ikan Tanjung: anjungan lama (halaman-pantai.glb) disambung sampai ke laut, jadi tempat sandar kapal nelayan.
   Alur: kapal motor yang sedang melaut (boats ber-orb, 09/131) → merapat pelan di sisi dermaga → awak mengangkat keranjang ikan, lompat ke dermaga,
   jalan ke pasar & tawar-menawar dengan pedagang → kembali ke kapal → kapal mundur perlahan, putar haluan, lalu melaut lagi.
   Menggantikan stepFisher (09). DOK.kirim(b) = suruh kapal b berangkat sekarang; DOK.log = riwayat tahap. */
{const PI=Math.PI,H=PI/2,ZD=4.85,X0=57.08,X1=67.6,DK=.12,XB=65.2,LT=.15,n={edge:false};
const DOK=window.DOK={g:new THREE.Group(),sl:[{z:3.42,s:1}]/* sisi kiri saja untuk nelayan; sisi kanan (z 6,46) milik kapal pasar, 161 */,gerak:null,t:10,K:new Map(),log:[]};
/* ---------- dermaga ---------- */
{const g=DOK.g,W=['#bb8450','#a8713f','#94602f'],TU='#5b3423',PU='#ffffff';g.name='dermaga_pasar_ikan';
 for(let i=0,x=X0+.03;x<X1;x+=.235,i++)box(g,.225,.04,1.3,W[(i*7+(i>>2))%3],x+.11,DK-.04,ZD,n);
 for(const s of[-1,1])box(g,X1-X0,.1,.1,TU,(X0+X1)/2,-.02,ZD+s*.5,n);
 /* tiang pancang + balok silang */for(let x=X0+1.1;x<X1;x+=2.25){for(const s of[-1,1])add(CYL(.08,.095,2.1,8),TU,g,x,-.97,ZD+s*.5,n);box(g,.09,.1,1.2,TU,x,-.14,ZD,n)}
 /* pembatas: tiang kayu + tali tambang melengkung, gaya sama dengan tiang di pangkal anjungan */
 const TLI='#d9bd84',pagar=(...P)=>{let a=null;for(const[x0,z0,x1,z1]of P){const k=Math.max(1,Math.round(Math.hypot(x1-x0,z1-z0)/.8));for(let i=a?1:0;i<=k;i++){const x=x0+(x1-x0)*i/k,z=z0+(z1-z0)*i/k;add(CYL(.04,.046,.5,8),TU,g,x,DK+.25,z,n);add(CYL(.052,.052,.05,8),PU,g,x,DK+.52,z,n);for(const y of[.4,.428])add(new THREE.TorusGeometry(.046,.014,5,10),TLI,g,x,DK+y,z,{rx:H,edge:false});
  if(a){const V=[];for(let q=0;q<=8;q++){const t=q/8;V.push(new THREE.Vector3(a[0]+(x-a[0])*t,DK+.414-.13*4*t*(1-t),a[1]+(z-a[1])*t))}add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V),10,.019,6),TLI,g,0,0,0,n)}a=[x,z]}}};
 for(const s of[-1,1])pagar([55.16,ZD+s*1.005,57.03,ZD+s*1.005],[57.03,ZD+s*1.005,57.14,ZD+s*.6],[57.14,ZD+s*.6,61.3,ZD+s*.6]);pagar([X1-.07,ZD-.58,X1-.07,ZD+.58]);
 /* tonggak tambat & ban penahan di tempat sandar */
 for(const s of[-1,1]){for(const x of[63.2,66.7]){add(CYL(.07,.08,.34,10),TU,g,x,DK+.17,ZD+s*.53,n);add(CYL(.095,.095,.045,10),PU,g,x,DK+.36,ZD+s*.53,n);add(new THREE.TorusGeometry(.085,.016,6,14),'#e2cfa0',g,x,DK+.1,ZD+s*.53,{rx:H,edge:false})}
  for(const x of[64,65.1,66.1])add(new THREE.TorusGeometry(.13,.05,7,14),'#3a4046',g,x,-.08,ZD+s*.69,n),box(g,.03,.2,.02,'#e2cfa0',x,-.02,ZD+s*.665,n)}
 /* teropong dipindah ke ujung */box(g,.2,.05,.2,'#3a4046',X1-.34,DK,ZD,n);box(g,.08,.55,.08,'#33689a',X1-.34,DK+.04,ZD,n);box(g,.35,.14,.13,'#d23b36',X1-.34,DK+.59,ZD,n);
 /* lampu dermaga */for(const[x,s]of[[61.75,-1],[X1-.2,1]]){const z=ZD+s*.52;add(CYL(.03,.04,1.05,8),'#3a4046',g,x,DK+.52,z,n);add(CYL(.07,.07,.05,10),'#e0ab3a',g,x,DK+1.05,z,n);const b=add(SPH(.11,12),glow('#ffd98a'),g,x,DK+1.17,z,{edge:false,cs:false});b.scale.y=1.15;kolamCahaya(g,x,DK+.03,ZD,2.4,1.3)}
 g.userData.inkAll=1;mergeGroup(g);g.userData.keep=1;g.traverse(o=>{if(o.isMesh&&!o.userData.isInk&&!o.material.transparent&&o.material.type!=='MeshBasicMaterial'){o.castShadow=o.receiveShadow=true}});world.add(g);RECTS.push(mkRect((X0+X1)/2,ZD,X1-X0,1.3,0))}
/* ---------- keranjang ikan: satu per kapal, isinya terpisah supaya bisa diserahkan ---------- */
function keranjang(){const k=new THREE.Group(),b=new THREE.Group(),f=new THREE.Group();for(const s of[-1,1]){for(const y of[.02,.1])box(b,.36,.055,.018,'#bb8450',0,y,s*.115,n);box(b,.018,.15,.23,'#94602f',s*.172,.01,0,n)}box(b,.34,.016,.22,'#a8713f',0,0,0,n);
 for(let i=0;i<7;i++){const w=['#9fb6c4','#e58a5a','#c9d6dd'][i%3],x=-.125+i*.042,a=(i%2?1:-1)*.12;const m=add(SPH(.045,8),w,f,x,.125+(i%2)*.018,0,n);m.scale.set(.5,.62,1.75);m.rotation.y=a;const e=add(CONE(.035,.06,4),w,f,x+Math.sin(a)*.085*(i%2?1:-1),.13+(i%2)*.018,-.09,n);e.rotation.x=H}
 for(const q of[b,f]){q.userData.inkAll=1;mergeGroup(q);q.userData.keep=1}k.add(b,f);k.userData.keep=1;k.isi=f;return k}
/* ---------- jalur halus ---------- */
const herm=(A,a,B,b,k=.9)=>{const d=Math.hypot(B[0]-A[0],B[1]-A[1])*k,N=Math.max(12,Math.ceil(d/.25)),O=[];for(let i=0;i<=N;i++){const t=i/N,u=t*t,v=u*t,p=2*v-3*u+1,q=v-2*u+t,r=3*u-2*v,s=v-u;O.push([p*A[0]+q*d*a[0]+r*B[0]+s*d*b[0],p*A[1]+q*d*a[1]+r*B[1]+s*d*b[1]])}return O};
const lurus=(A,B)=>{const l=Math.hypot(B[0]-A[0],B[1]-A[1]),N=Math.ceil(l/.25),O=[];for(let i=1;i<=N;i++)O.push([A[0]+(B[0]-A[0])*i/N,A[1]+(B[1]-A[1])*i/N]);return O};
const jalur=P=>{const S=[0],U=[];for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));let h0=null;for(let i=0;i<P.length;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)];let h=Math.atan2(b[0]-a[0],b[1]-a[1]);if(h0!==null)h=h0+Math.atan2(Math.sin(h-h0),Math.cos(h-h0));U.push(h0=h)}return{P,S,U,len:S[S.length-1]}};
const tajam=J=>{let m=0;for(let i=4;i<J.P.length;i++)m=Math.max(m,Math.abs(J.U[i]-J.U[i-4])/Math.max(.05,J.S[i]-J.S[i-4]));return m};
const pada=(J,s)=>{let a=0,b=J.S.length-1;while(b-a>1){const c=(a+b)>>1;if(J.S[c]<=s)a=c;else b=c}const t=Math.min(1,Math.max(0,(s-J.S[a])/((J.S[b]-J.S[a])||1)));return[J.P[a][0]+(J.P[b][0]-J.P[a][0])*t,J.P[a][1]+(J.P[b][1]-J.P[a][1])*t,J.U[a]+(J.U[b]-J.U[a])*t]};
const orbP=(o,a)=>{const s=Math.sign(o.w);return[[o.cx+Math.cos(a)*o.r,o.cz+Math.sin(a)*o.r],[-Math.sin(a)*s,Math.cos(a)*s]]};
/* kapal bergerak di jalurnya: melaju dari v0, makin pelan mendekati ujung sampai berhenti (atau ke kecepatan v1) */
function laju(b,J,o,cb){DOK.gerak={b,J,o,cb,s:0,v:o.v0||0,hold:0}}
function majuKapal(dt,G=DOK.gerak){if(!G)return;const{b,J,o}=G,sisa=J.len-G.s,v1=o.v1||0;let tv=Math.min(o.vm,v1+.045+sisa*o.rem,(o.v0||0)+.06+G.s*o.gas);/* makin tajam tikungannya makin pelan */{const c=Math.abs(pada(J,Math.min(J.len,G.s+1.1))[2]-pada(J,G.s)[2])/1.1;if(c>.02)tv=Math.min(tv,Math.max(.3,(o.mundur?.2:.42)/c))}
 /* beri jalan kalau ada perahu tepat di depan */if(!o.mundur){const f=b.rotation.y,fx=Math.sin(f),fz=Math.cos(f);for(const s of SAMP){const P=s.b.position,dx=P.x-b.position.x,dz=P.z-b.position.z,m=dx*fx+dz*fz,l=dx*fz-dz*fx;if(m>0&&m<6&&Math.abs(l)<2){tv=Math.min(tv,Math.max(0,(m-3.4)*.5));const k=(l>0?1:-1)*dt*.7;P.x+=fz*k;P.z-=fx*k}}for(const q of[window.AMFIBI,window.KPI&&KPI.b,...boats]){if(!q||q===b||!q.parent||!q.visible)continue;const dx=q.position.x-b.position.x,dz=q.position.z-b.position.z,m=dx*fx+dz*fz,l=Math.abs(dx*fz-dz*fx);if(m>0&&m<7.5&&l<2.4)tv=Math.min(tv,Math.max(0,(m-5)*.5))}}
 const d=tv-G.v;G.v+=Math.max(-.7*dt,Math.min(.35*dt,d));if(G.v<0)G.v=0;G.s+=G.v*dt;const q=pada(J,Math.min(J.len,G.s));b.position.x=q[0];b.position.z=q[1];
 const h=q[2]+(o.mundur?PI:0);{const e=Math.atan2(Math.sin(h-b.rotation.y),Math.cos(h-b.rotation.y)),mx=.62*dt;b.rotation.y+=Math.max(-mx,Math.min(mx,e))}const wk=b.userData.wk=b.userData.wk||{};wakeFor(b,wk,dt,o.mundur?.22:.25+.2*Math.min(1,G.v/2));
 if(G.s>=J.len-.004){if(G===DOK.gerak)DOK.gerak=null;G.usai=1;G.cb()}}
/* ---------- kapal yang dipakai berjualan ---------- */
const info=b=>{let k=DOK.K.get(b);if(!k){const q=PRH.L.find(q=>q.b===b);if(!q||!q.lain)return null;k={b,q,f:q.lain,kr:keranjang(),siap:T+rn(0,20),x0:q.lain.position.toArray(),ry:q.lain.rotation.y};k.kr.position.set(0,.565,1.31);b.add(k.kr);DOK.K.set(b,k)}return k};
const rn=(a,b)=>a+Math.random()*(b-a),catat=(k,s)=>{k.tahap=s;DOK.log.push([+T.toFixed(1),boats.indexOf(k.b),s]);if(DOK.log.length>80)DOK.log.shift()};
const cuaca=()=>!(RAIN.on&&RAIN.k>.3),sibuk=()=>!!(typeof FN!=='undefined'&&FN||typeof FEST!=='undefined'&&FEST);
const jauhPesawat=()=>{const a=window.AMFIBI;return!(a&&a.parent&&a.position.y<4&&Math.hypot(a.position.x-80,a.position.z-ZD)<24)};
const SW=7.7,XG=77.5;/* gerbang: mulai lurus ke tempat sandar */
function rencana(b,sl){const P=b.position,f=b.rotation.y,J=jalur([...herm([P.x,P.z],[Math.sin(f),Math.cos(f)],[XG,sl.z],[-1,0]),...lurus([XG,sl.z],[XB,sl.z])]);J.ok=J.P.every((p,i)=>p[0]>72.5||Math.abs(p[1]-sl.z)<.05);J.k=tajam(J);return J}
DOK.kirim=(b,paksa)=>{const k=info(b),sl=DOK.sl.find(s=>!s.k);if(!k||!sl||DOK.gerak||!b.userData.orb)return false;const J=rencana(b,sl);if(!paksa&&(!J.ok||J.k>.45+(k.tunggu||0)*.02))return false;
 const o=b.userData.orb;k.orb=o;k.sl=sl;sl.k=k;k.tunggu=0;b.userData.orb=null;b.userData.trip=1;k.kr.isi.visible=true;catat(k,'datang');laju(b,J,{v0:Math.abs(o.r*o.w),vm:2.3,rem:.3,gas:.35},()=>sandar(k));return true};
const TALI=[];for(let i=0;i<2;i++){const m=new THREE.Mesh(CYL(.014,.014,1,6),MP('#e2cfa0'));m.visible=false;m.raycast=()=>{};m.userData.keep=m.userData.noink=1;world.add(m);TALI.push({m,sl:DOK.sl[i>>1],x:i%2?66.7:63.2,lz:i%2?-1.8:1.72,k:0})}
const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_u=new THREE.Vector3(0,1,0);
function tali(dt){for(const t of TALI){const k=t.sl.k,mau=k&&k.tambat?1:0;t.k+=(mau-t.k)*Math.min(1,dt*3.2);if(Math.abs(mau-t.k)<.01)t.k=mau;if(t.k<.03||!t.sl.kp){t.m.visible=false;continue}_a.set(t.x,DK+.1,ZD-t.sl.s*.53);_b.set(t.sl.s*.42,.5,t.lz);t.sl.kp.updateWorldMatrix(true,false);t.sl.kp.localToWorld(_b);_b.lerp(_a,1-t.k);const l=_a.distanceTo(_b);t.m.visible=l>.05;t.m.position.copy(_a).add(_b).multiplyScalar(.5);t.m.scale.y=l;t.m.quaternion.setFromUnitVectors(_u,_b.sub(_a).normalize())}}
function sandar(k){const{b,sl}=k;sl.kp=b;k.tambat=1;catat(k,'sandar');wait(1.6,()=>angkat(k))}
/* dua tangan merapat ke sisi keranjang */const lengan=(f,a)=>{const L=f.userData.limbs,z=Math.min(.24,Math.max(0,-a-.5)*.32);L.aL.rotation.set(a,0,z);L.aR.rotation.set(a,0,-z)};
const mulus=x=>x*x*(3-2*x);
/* angkat keranjang dari geladak lalu lompat ke dermaga */
function angkat(k){const{b,q,f,kr,sl}=k;q.lain=null;/* 131 berhenti menggerakkan awak ini */catat(k,'angkat');const L=f.userData.limbs,r0=f.rotation.y;L.body.rotation.x=.1;let pindah=0;
 tween(1.5,u=>{const a=Math.min(1,u*2),c=Math.max(0,u*2-1);f.rotation.y=r0*(1-mulus(a));f.position.z=k.x0[2]+.32*mulus(a);lengan(f,-.3-.95*mulus(a));L.body.rotation.x=.1+.5*Math.sin(u*PI);if(u>.5){if(!pindah){pindah=1;f.add(kr);f.userData.bawa=1}kr.position.set(0,.4+.21*mulus(c),.36-.05*mulus(c));kr.rotation.set(0,0,0);kr.scale.setScalar(1/f.scale.x)}},()=>{L.body.rotation.x=0;
  b.updateWorldMatrix(true,false);const w=b.localToWorld(f.position.clone()),y1=b.rotation.y+f.rotation.y,hz=sl.s>0?0:PI;/* hadap dermaga */b.remove(f);world.add(f);f.position.copy(w);f.rotation.set(0,y1,0);loncat(f,[w.x,LT,ZD-sl.s*.3],hz,()=>keDarat(k))})}
function loncat(f,to,h,cb){const P0=f.position.clone(),L=f.userData.limbs,r0=f.rotation.y,dr=Math.atan2(Math.sin(h-r0),Math.cos(h-r0));
 tween(.45,u=>{f.rotation.y=r0+dr*mulus(u);L.lL.rotation.x=L.lR.rotation.x=0;if(f.userData.dudukY)f.userData.dudukY()},()=>tween(.75,u=>{const e=mulus(u);f.position.set(P0.x+(to[0]-P0.x)*e,P0.y+(to[1]-P0.y)*e+Math.sin(u*PI)*.26,P0.z+(to[2]-P0.z)*e);const s=Math.sin(u*PI);L.lL.rotation.x=-.9*s;L.lR.rotation.x=.45*s;if(f.userData.bawa)lengan(f,-1.12)},()=>{L.lL.rotation.x=L.lR.rotation.x=0;cb()}))}
const RUTE=[[63.2,5.08],[57.4,5.05],[55,4.98],[53.9,4.9],[53.92,5.9],[54.03,6.98]];
function pedagang(){const A=KDP.A['Pasar Ikan Tanjung'];if(!A||!A.org)return null;let r=null,d=1.2;for(const p of A.org){p.getWorldPosition(_a);const e=Math.hypot(_a.x-53.5,_a.z-6.55);if(e<d){d=e;r=p}}return r}
const OBR=[['Ikan segar, baru turun dari kapal!','Wah, tongkolnya gede-gede','Sekilo lima puluh, borong ya?','Empat lima deh, langganan nih','Oke, deal. Angkut semua!'],['Kakap merah, Bu. Langka lho!','Insangnya masih merah, bagus','Semalaman nunggu di tengah laut','Ya udah, saya ambil semuanya','Makasih, besok saya bawa lagi'],['Kembung sama cumi, masih es-esan','Kemarin cuminya laku keras','Ombak tinggi, dapatnya segini','Nggak apa, timbang dulu sini','Pas ya uangnya. Balik melaut dulu!'],['Pagi dapat kerapu dua ekor','Serius? Sini buat pesanan restoran','Harganya jangan ditawar dong','Iya, iya. Ini uangnya','Sip, rezeki nelayan!']];
function keDarat(k){const{f}=k;catat(k,'jalan');PTI.jl.add(f);mover(f,[[f.position.x,f.position.z],...RUTE],1.15,0,()=>{const pd=pedagang(),ada=pd&&pd.visible,r0=pd?pd.rotation.y:0;catat(k,'jual');
  let hp=0;if(ada&&pd.parent){pd.getWorldPosition(_a);const pa=pd.parent.getWorldQuaternion(new THREE.Quaternion()),e=new THREE.Euler().setFromQuaternion(pa,'YXZ');hp=Math.atan2(f.position.x-_a.x,f.position.z-_a.z)-e.y}const d=Math.atan2(Math.sin(hp-r0),Math.cos(hp-r0)),h=-2.28,f0=f.rotation.y,df=Math.atan2(Math.sin(h-f0),Math.cos(h-f0));
  tween(.5,u=>{f.rotation.y=f0+df*mulus(u);if(ada)pd.rotation.y=r0+d*mulus(u)});const O=pick(OBR);
  O.forEach((s,i)=>wait(.6+i*2.3,()=>{const o=i%2?(ada?pd:f):f;bubble(o,s,2.1);const L=o.userData.limbs;if(o!==f&&L)tween(1.2,u=>{L.aR.rotation.x=-1.1*Math.sin(u*PI)})}));
  /* ikan berpindah tangan, keranjang kosong dibawa pulang */wait(.6+3*2.3+1,()=>{k.kr.isi.visible=false;if(ada){const L=pd.userData.limbs;tween(1,u=>{const a=-1.3*Math.sin(u*PI);L.aL.rotation.x=L.aR.rotation.x=a})}});
  wait(.6+O.length*2.3+.4,()=>{if(ada)tween(.5,u=>{pd.rotation.y=r0+d*(1-mulus(u))});catat(k,'pulang');const sx=XB-.92;mover(f,[[f.position.x,f.position.z],...RUTE.slice(0,-1).reverse(),[sx,ZD-k.sl.s*.3]],1.25,0,()=>naik(k))})})}
function naik(k){const{b,q,f,kr,sl}=k;PTI.jl.delete(f);catat(k,'naik');const T0=new THREE.Vector3(k.x0[0],k.x0[1],k.x0[2]+.32);b.updateMatrixWorld();const w=b.localToWorld(T0.clone());loncat(f,[w.x,w.y,w.z],sl.s>0?PI:0,()=>{world.remove(f);b.add(f);f.position.copy(T0);f.rotation.set(0,(sl.s>0?PI:0)-b.rotation.y,0);const L=f.userData.limbs,r=Math.atan2(Math.sin(f.rotation.y),Math.cos(f.rotation.y));let lepas=0;
  tween(1.5,u=>{const a=Math.min(1,u*2),c=Math.max(0,u*2-1);f.rotation.y=r*(1-mulus(a))+k.ry*mulus(c);L.body.rotation.x=.5*Math.sin(u*PI);if(u<=.5)lengan(f,-1.12);else{if(!lepas){lepas=1;b.add(kr);kr.scale.setScalar(1);kr.position.set(0,.565,1.31);kr.rotation.set(0,0,0);f.userData.bawa=0}f.position.z=T0.z-.32*mulus(c);lengan(f,-1.12+.3*mulus(c))}},()=>{f.position.fromArray(k.x0);f.rotation.y=k.ry;q.lain=f;k.tambat=0;catat(k,'lepas tali');k.mauMundur=T+1.2})})}
/* mundur lurus keluar dari dermaga, buritan membelok, berhenti, lalu maju ke daerah tangkapan */
function mundur(k){const{b,sl,orb}=k,s=orb.cz>ZD+4?-1:1,A=[75.2,sl.z],E=[78.6,sl.z+s*3.3],P=[[XB,sl.z],...lurus([XB,sl.z],A),...herm(A,[1,0],E,[.18,s*.98]).slice(1)],J=jalur(P);catat(k,'mundur');k.mauMundur=0;
 laju(b,J,{mundur:1,vm:.85,rem:.22,gas:.16},()=>{sl.k=null;sl.kp=null;const f=b.rotation.y,D=[Math.sin(f),Math.cos(f)],p=[b.position.x,b.position.z];let best=null;for(let i=0;i<48;i++){const a=i/48*2*PI,[q,d]=orbP(orb,a);for(const h of[.8,1.1,1.5]){const J=jalur(herm(p,D,q,d,h));if(J.P.some(c=>c[0]<73.5))continue;const t=tajam(J),c=J.len+Math.max(0,t-.38)*160;if(!best||c<best.c)best={c,J,a}}}
  const pergi=()=>{catat(k,'melaut');const v=Math.abs(orb.r*orb.w);laju(b,best.J,{vm:1.9,rem:.3,gas:.3,v1:v},()=>{orb.a=best.a;b.userData.orb=orb;b.userData.trip=0;k.siap=T+rn(70,130);catat(k,'kerja');wait(25,()=>{if(b.userData.orb)k.kr.isi.visible=true})})};
  DOK.gerak={tahan:1};wait(1.1,()=>{DOK.gerak=null;pergi()})})}
/* lengan tetap memegang keranjang saat berjalan */
{const w0=walkAnim;walkAnim=function(o){const r=w0.apply(this,arguments);if(o.userData.bawa)lengan(o,-1.12);return r}}
/* menggantikan kunjungan nelayan lama: kapal dulu berhenti di air dangkal & orangnya muncul-hilang */
stepFisher=function(){};
/* dipakai kapal pasar (161) */DOK.alat={keranjang,jalur,herm,lurus,tajam,maju:majuKapal,loncat,lengan,mulus,pedagang};
function tik(dt){if(!PRH.siap)return;if(DOK.gerak&&!DOK.gerak.tahan)majuKapal(dt);tali(dt);for(const sl of DOK.sl){const k=sl.k;if(!k)continue;if(k.mauMundur&&T>k.mauMundur&&!DOK.gerak&&!DOK.kunci)mundur(k);if(k.f.userData.bawa&&k.f.parent===world)lengan(k.f,-1.12)}
 /* sampan tidak menjala / memancing di alur masuk dermaga */for(const s of SAMP){const P=s.b.position;if(P.x>57&&P.x<81&&Math.abs(P.z-ZD)<4.6)P.z+=(P.z<ZD?-1:1)*dt*.7;/* dan menyingkir dari kapal yang sedang merapat / bersandar / mundur */for(const k of DOK.K.values()){if(!k.b.userData.trip)continue;const q=k.b.position,dx=P.x-q.x,dz=P.z-q.z,d=Math.hypot(dx,dz);if(d<5&&d>.01){const v=Math.min(2.2,(5-d)*1.1)*dt;P.x+=dx/d*v;P.z+=dz/d*v}}}
 if(!S.role||DOK.gerak||DOK.kunci||T<DOK.t)return;DOK.t=T+.5;if(!inH(4.5,18.5)||!cuaca()||sibuk()||!jauhPesawat()||DOK.sl.some(s=>s.k&&s.k.mauMundur)||!DOK.sl.some(s=>!s.k))return;
 for(const b of boats){if(b.userData.btype!=='motor'||!b.userData.orb||b.userData.trip||!b.visible)continue;const k=info(b);if(!k||T<k.siap)continue;k.tunggu=(k.tunggu||0)+1;if(DOK.kirim(b)){DOK.t=T+rn(14,30);break}}}
{let t0=T,err=0;tween(1e12,()=>{const dt=Math.min(.05,Math.max(0,T-t0));t0=T;try{tik(dt)}catch(e){if(!err){err=1;console.warn('[dermaga ikan] tik',e)}}})}
/* perahu lain menghindari dermaga & alurnya */
{const s0=sampObstacles;sampObstacles=function(d){const o=s0(d);for(const x of[59,63,67,71,75,79])o.push({x,z:ZD});return o};wait(4,()=>{for(const s of SAMP)if(s.tgt&&s.tgt[0]<84&&Math.abs(s.tgt[1]-ZD)<7)s.tgt=sampPick(s)})}
{const m0=mover;mover=function(b,P,...r){if(b&&b.userData&&b.userData.prh==='lomba'&&P.length>1){const Q=[P[0]],X=74.5+PRH.lomba.indexOf(b)*1.5;for(let i=1;i<P.length;i++){const p=P[i-1],q=P[i],u=p[1]-ZD,v=q[1]-ZD;if(u*v<0&&p[0]+(q[0]-p[0])*u/(u-v)<74){const s=Math.sign(u);Q.push([X,ZD+s*Math.min(3.5,Math.abs(u))],[X,ZD-s*Math.min(3.5,Math.abs(v))])}Q.push(q)}P=Q}return m0.call(this,b,P,...r)}}
}
