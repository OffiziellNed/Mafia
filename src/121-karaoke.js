/* Mafia: Kota Kecil — Kawasan Karaoke Bintang Malam + parkiran bersama Club Neon Biru (menggantikan parkiran club dari 78).
   Model: model/{karaoke-bintang-malam,halaman-karaoke}.glb. Titik jl/kaki = koordinat dunia; titik lain = lokal gedung (depan +z = barat, +x = selatan).
   Alur: MASUK barat z=1.37 (palang + pos karcis berkaca, loket terbuka di sisi kiri) → petak → KELUAR selatan x=-6.3 (palang). Aspal = bahan jalan raya, tanpa garis putus-putus.
   Semua kendaraan hidup: mobil terdaftar di PCARS (bisa dicuri), motor dari TRM.motor (118). Pemilik masuk karaoke atau club, lalu pulang membawa kendaraannya.
   Jam ramai 18.00–03.00 (KRO.ramai); di luar itu paling banyak 2 kendaraan. Satu kendaraan bergerak di lahan dalam satu waktu (giliran). */
{const PI=Math.PI,H=PI/2,TN=.02,DD=TN+.1-.12,NK='Karaoke Bintang Malam',KRO=window.KRO={t:0,pakai:0,jalan:0,mobil:[],motor:[],gudang:[],nyanyi:new Set(),pal:{},masukN:{}},baju=(shirt,pants='#2f3440')=>({shirt,pants,type:.45}),cari=n=>named[n]||B.find(b=>b.name===n&&!b.gone),halus=/tulisan|tinta|bunga|lampu|karpet|kertas|ubin|terakota|air|marka/;
KRO.ramai=()=>inH(18,3);const tutupMalam=()=>S.flags&&S.flags.jamMalam&&HOUR>=0&&HOUR<4,buka=()=>inH(11,3)&&!tutupMalam(),klub=()=>B.find(b=>cnbJenis(b)&&!b.gone);
const buang=v=>{PARKV.delete(v);const i=PCARS.indexOf(v);if(i>=0)PCARS.splice(i,1);if(v.parent)v.parent.remove(v)};
/* ---------- parkiran lama club dilepas (CNB.lot tetap terisi supaya 78 tidak membangunnya lagi) ---------- */
if(CNB.lot){const p=CNB.lot.position;for(let i=RECTS.length-1;i>=0;i--){const r=RECTS[i];if(Math.hypot(r.x-p.x,r.z-p.z)<.3&&r.hw>1.5)RECTS.splice(i,1)}world.remove(CNB.lot);CNB.lot.visible=false}
const hijau=(x,z)=>x>-8.35&&x<-2.85&&z>-6.2&&z<6.35||x>=-2.85&&x<-.4&&z>4&&z<6.3;
{const O=new THREE.Matrix4().makeScale(0,0,0),m=new THREE.Matrix4(),v=new THREE.Vector3(),sapu=()=>{const L=new Set();if(typeof GRASS!=='undefined')for(const k of['tufts','ferns','flowers'])if(GRASS[k])L.add(GRASS[k]);world.traverse(o=>{if(o.isInstancedMesh&&o.geometry.type==='ConeGeometry')L.add(o)});
  for(const im of L){im.updateWorldMatrix(true,false);let ch=0;for(let i=0;i<im.count;i++){im.getMatrixAt(i,m);v.setFromMatrixPosition(m).applyMatrix4(im.matrixWorld);if(v.y<1.2&&hijau(v.x,v.z)){im.setMatrixAt(i,O);ch=1}}if(ch)im.instanceMatrix.needsUpdate=true}};kmbTebang(hijau);sapu();wait(3,sapu)}
/* ---------- gedung ---------- */
const sofa=[{x:-1.45,z:1.42,ry:PI,lewat:[[-1.45,1.0]]},{x:-2.05,z:1.42,ry:PI,lewat:[[-2.05,1.0]]}],room2=[{x:.48,z:-.72,ry:-2.6,nyanyi:1,lewat:[[.35,.5],[.35,-.05]]}],
 jalur=(b,sp)=>{const J=[[-8.62,-5.6],[-8.62,-3.36],[-8.4,-3.1]];return[visRoad(J[0]),...J,LW(b,0,2.35),LW(b,0,1.25),...(sp.lewat||[]).map(q=>LW(b,q[0],q[1])),LW(b,sp.x,sp.z)]};
const C={f:'karaoke-bintang-malam',p:[-5.5,-3.1,-H],w:5.6,d:3.8,R:[5.8,4],top:4.4,eng:[0,.33,1.86],muka:[[0,2.9],[0,2.4],[0,1.25]],kolam:[[0,.12,0,5,3.2],[0,.05,2.4,4.6,1.6]],jaga:buka,lt:.1,lx:1,h:[],jauh:32,dalam:1,halus,
 pijak:(x,z)=>Math.abs(x)<2.8&&z>-1.9&&z<1.96?TN+.1:LW(KDP.A[NK].b,x,z)[0]>-8.27?TN+.03:.04,
 tetap:[[2.3,1.05,TN+.1,0,baju('#8d63b0'),-H],[.55,-1.32,TN+.1,0,baju('#f2689a'),-2.5],[-2.4,-.62,DD,1,baju('#ee8b34'),H],[-2.4,-1.12,DD,1,baju('#2f8073'),H],[-.55,-.62,DD,1,baju('#c9a13a'),H],[-.55,-1.12,DD,1,baju('#d23b36'),H],[1.3,-.85,DD,1,baju('#4a6a9a'),H]],
 tamu:[{y:TN+.1,spots:()=>room2,max:1,R:2.5,every:[8,20],when:()=>buka()&&KRO.ramai(),stay:[35,80],path:jalur,say:()=>['Satu lagu lagi!','Nadanya ketinggian','Dangdut dulu, Bro']},
  {y:DD,seats:()=>sofa,max:()=>KRO.ramai()?2:1,R:2.5,every:[8,22],when:buka,stay:[25,60],path:jalur,say:()=>['Room-nya masih penuh?','Nunggu teman dulu','Paket dua jam berapa?']}]};
KRO.C=C;
for(let i=VIS.length-1;i>=0;i--)if(VIS[i].b&&VIS[i].b.name===NK){for(const q of VIS[i].ppl)if(q.p)world.remove(q.p);VIS.splice(i,1)}
const beningM=new THREE.MeshBasicMaterial({color:'#9fc4ff',transparent:true,opacity:.24,depthWrite:false,side:THREE.DoubleSide});beningM.userData.shared=1;
const lengkap=b=>{const A=KDP.A[NK];if(!A||!A.m||!b.g||b.gone)return;A.m.position.y=TN-b.g.position.y;for(let i=TWINK.length-1;i>=0;i--){const o=TWINK[i].m;for(let p=o;p;p=p.parent)if(p===b.g){o.parent.remove(o);TWINK.splice(i,1);break}}};
KDP.C[NK]=C;KMB.nm.add(NK);glbMuat(C.f+'.glb',sc=>{KDP.A[NK]={sc};const b=cari(NK);if(!b){console.warn('[karaoke] tak ada');return}kdpPasang(b);lengkap(b)});
{const b0=build;build=function(b){const r=b0.apply(this,arguments);if(b&&b.name===NK)try{lengkap(b)}catch(e){console.warn('[karaoke]',e)}return r}}
/* ---------- halaman, aspal, palang ---------- */
{const P=[],kotak=(x0,x1,z0,z1)=>P.push(x0,0,z0,x0,0,z1,x1,0,z1,x0,0,z0,x1,0,z1,x1,0,z0);kotak(-8.2,-2.95,.42,6.2);kotak(-8.35,-8.2,.5,2.24);kotak(-7.25,-5.35,6.2,6.35);
 /* mulut melebar ke badan jalan */{const n=6,r=.4,e=t=>r*(1-Math.cos(t)),q=t=>r*Math.sin(t);for(let i=0;i<n;i++){const t=i/n*H,k=(i+1)/n*H;P.push(-8.35-q(t),0,.5-e(t),-8.35-q(t),0,2.24+e(t),-8.35-q(k),0,2.24+e(k), -8.35-q(t),0,.5-e(t),-8.35-q(k),0,2.24+e(k),-8.35-q(k),0,.5-e(k));P.push(-7.25-e(t),0,6.35+q(t),-7.25-e(k),0,6.35+q(k),-5.35+e(k),0,6.35+q(k), -7.25-e(t),0,6.35+q(t),-5.35+e(k),0,6.35+q(k),-5.35+e(t),0,6.35+q(t))}kotak(-8.82,-8.74,.1,2.64);kotak(-7.65,-4.95,6.74,6.82)}
 for(let i=0;i<P.length;i+=9){const a=(P[i+3]-P[i])*(P[i+8]-P[i+2])-(P[i+5]-P[i+2])*(P[i+6]-P[i]);if(a>0)for(let k=0;k<3;k++){const t=P[i+3+k];P[i+3+k]=P[i+6+k];P[i+6+k]=t}}
 const g=new THREE.BufferGeometry(),n=P.length/3,N=new Float32Array(n*3);for(let i=0;i<n;i++)N[i*3+1]=1;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));const m=new THREE.Mesh(g,M2('#7b766f'));m.position.y=.031;m.receiveShadow=true;m.raycast=()=>{};m.userData.keep=m.userData.noink=1;m.name='aspal_karaoke';world.add(m);KRO.aspal=m}
glbMuat('halaman-karaoke.glb',sc=>{const m=KRO.m=new THREE.Group(),bn=[];m.userData.keep=1;m.position.set(-5.6,TN,0);sc.updateMatrixWorld(true);sc.traverse(o=>{if(o.isMesh&&/bening/.test(o.material.name))bn.push(o)});for(const o of bn){const k=new THREE.Mesh(o.geometry.clone().applyMatrix4(o.matrixWorld),beningM);k.userData.keep=k.userData.noink=1;k.raycast=()=>{};m.add(k);o.parent.remove(o)}
 glbPasang(sc,m,(cari(NK)||{}).id,halus);world.add(m);for(const[x,z,w]of[[-8.1,-.3,2.6],[-8,-5.6,2.6],[-8.1,-4.3,2.4],[-2.45,5.4,2.6],[-4.2,3.4,4.4],[-7.7,1.6,2.6]])kolamCahaya(m,x+5.6,.035,z,w,w);
 for(const[x,z,w,d]of[[-7.72,2.66,.7,.7],[-8.22,4.2,.1,4],[-2.93,2.95,.1,5],[-4.1,6.24,2.3,.1],[-3.95,1.02,1.9,.9],[-7.72,5.62,.9,.8],[-7.62,-5.3,.6,1.1],[-7.55,-1.35,.4,.9]])RECTS.push(mkRect(x,z,w,d,0));
 for(const[x,z,ry,bj,j]of[[-7.72,2.74,PI,baju('#ee8b34'),()=>true],[-7.22-.02,-5.3,-H,baju('#d23b36'),()=>inH(10,3)]]){const p=person(bj);p.position.set(x,TN+.05,z);p.rotation.y=ry;world.add(p);(KRO.org=KRO.org||[]).push({p,jam:j})}
 /* lengan palang: merah-putih, berputar di porosnya */const palang=(nm,x,z,L,ry)=>{const g=new THREE.Group(),n=Math.round(L/.24);for(let i=0;i<n;i++)box(g,L/n,.06,.05,i%2?'#f6f4ef':'#d23b36',(i+.5)*L/n,0,0,{edge:false});box(g,.22,.09,.08,'#2b2e33',-.1,-.015,0,{edge:false});mergeGroup(g);const o=new THREE.Group();o.add(g);o.position.set(x,.56,z);o.rotation.y=ry;o.userData.keep=1;world.add(o);KRO.pal[nm]={g,b:0,buka:0}};
 palang('masuk',-7.2,2.18,1.62,H);palang('keluar',-7.3,6.17,1.9,0)});
/* ---------- kendaraan ---------- */
const MT=TRM.motor,PK=TRM.parkir,setir=(v,L,arah,kec,done,macet=0)=>{const k=new THREE.CatmullRomCurve3(L.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal'),b=v.userData.mtr?{g:v,l:.6,sd:.55,y:.045}:{g:v,l:1,y:.045};PK.gerak.push(b);b.jl={k,len:k.getLength(),s:0,arah,v:kec,macet,kec:0,done:()=>{const i=PK.gerak.indexOf(b);if(i>=0)PK.gerak.splice(i,1);done()}}};
const giliran=f=>{if(KRO.pakai){wait(.5,()=>giliran(f));return}KRO.pakai=1;f()},pal=(n,v)=>{if(KRO.pal[n])KRO.pal[n].buka=v},jauh=()=>{for(let k=0;k<20;k++){const e=pick(EDGES);if(e.out||e.wide)continue;const p=e.pts[e.pts.length>>1];if(Math.hypot(p[0]+6,p[1]-2)>26&&Math.hypot(p[0]-cam.t.x,p[1]-cam.t.z)>cam.dist*.35&&clearAt(p[0],p[1],null))return p}return null};
/* jalan raya → berhenti di palang (ambil karcis) → jalur L → petak */
function masuk(v,X,L,kec,done){const E=[-10,1.37];let r=MT.rute(X[0],X[1],E[0],E[1]);if(r.length<2)return false;r=r.map(q=>[q[0],q[1]]);const utara=r[r.length-2][1]<E[1]-.05;r=MT.potong(r,2.5);if(r.length<2)return false;KRO.jalan++;v.position.set(X[0],.04,X[1]);world.add(v);const st=v.userData.mtr?-7.95:-8.42;
 mover(v,r,6,.6,()=>giliran(()=>setir(v,[[v.position.x,v.position.z],...(utara?[[-9.3,.25],[-8.95,1.12]]:[[-10.45,2.5],[-9.75,1.55]]),[st,1.37]],1,2,()=>{pal('masuk',1);wait(.9,()=>setir(v,[[st,1.37],[-7.2,1.38],...L],1,kec,()=>{pal('masuk',0);KRO.pakai=0;KRO.jalan--;done()}))})));return true}
/* P = dari petak, moncong ke selatan → palang keluar → jalan raya */
function keluar(v,P,done,kec=2){const X=jauh()||ND.W0,F=[-6.3,8],r=MT.rute(F[0],F[1],X[0],X[1]),tm=r.length>1&&r[Math.min(4,r.length-1)][0]>=F[0],E=tm?[[-6.2,6.85],[-5.4,7.32],[-4.2,7.4]]:[[-6.32,7.3],[-6.9,8.3],[-7.9,8.6]],zs=v.userData.mtr?5.45:5.0;
 setir(v,[...P,[-6.3,zs]],1,kec,()=>{pal('keluar',1);wait(.8,()=>setir(v,[[-6.3,zs],[-6.3,6.2],...E],1,2.2,()=>{pal('keluar',0);KRO.pakai=0;const G=[E[E.length-1][0],8],R=r.slice();while(R.length>2&&(tm?R[0][0]<G[0]+.6:R[0][0]>G[0]-.6)&&Math.abs(R[0][1]-8)<.8)R.shift();R.unshift(G);mover(v,R,6,.6,()=>done())}))})}
/* tujuan pemilik: titik di karaoke (dalam) atau pintu Club Neon Biru */
const SP=[{q:[-1.38,-.72,-2.7],nyanyi:1,l:[[0,1.95],[0,1.25],[-1.5,.6],[-1.5,-.05]]},{q:[2.32,-.72,-2.7],nyanyi:1,l:[[0,1.95],[0,1.25],[.6,.35],[2.2,.3],[2.2,-.05]]},{q:[1.25,1.1,H],l:[[0,1.95],[0,1.25]]},{q:[1.25,.62,H],l:[[0,1.95],[0,1.25],[.6,.6]]}];
const tujuan=()=>{const L=[],b=cari(NK),A=KDP.A[NK];if(!buka())return null;if(b&&A&&A.m)for(const s of SP)if(!s.p)L.push(s);const k=klub();if(k&&k.g&&k.g.parent)for(let i=0,n=Math.max(1,L.length);i<n;i++)L.push({klub:1});return L.length?pick(L):null};
const kaki=(s,t)=>{const M=!!s.mtr,b=cari(NK),z=s.z-.625;if(t.klub)return M?[[-6.98,s.z],[-6.98,5.87],[-5.2,5.86],[-2.93,5.86],[-.95,5.86],[-.95,4.3]]:[[-4.4,z],[-5.68,z],[-5.68,5.75],[-5.4,5.86],[-2.93,5.86],[-.95,5.86],[-.95,4.3]];
 return[...(M?[[-6.98,s.z],[-6.98,.1]]:[[-4.4,z],[-5.68,z],[-5.68,.4],[-5.95,.1]]),[-7.6,.1],[-7.96,-.2],[-7.96,-2.72],[-7.8,-3.05],...t.l.map(q=>LW(b,q[0],q[1])),LW(b,t.q[0],t.q[1])]};
const orangB=(s,at)=>{const A=KDP.A[NK];if(s.mtr)return MT.pengendara(s.v,NK,at);const p=person();p.position.set(at[0],.04,at[1]);world.add(p);(A.lain=A.lain||[]).push(p);return p},lepas=p=>MT.hapusOrang(NK,p);
/* turun dari kendaraan → masuk → menikmati → pulang */
function berkunjung(s){const t=tujuan();if(!t)return;const K=kaki(s,t),v=s.v,p=orangB(s,K[0]);t.p=p;v.userData.dalam=1;const n=t.klub?'klub':'karaoke';mover(p,K,1.1,0,()=>{KRO.masukN[n]=(KRO.masukN[n]||0)+1;if(t.klub)p.visible=false;else{p.rotation.y=(cari(NK).ry||0)+t.q[2];if(t.nyanyi){KRO.nyanyi.add(p);if(Math.random()<.6)bubble(p,pick(['Cek, cek… satu dua','Lagu lawas dong!','🎤 Laaa~']),2,'',1.6)}}
  const tunggu=()=>{if(buka()&&(s.sisa-=2)>0&&!s.usir){wait(2,tunggu);return}v.userData.dalam=0;s.usir=0;KRO.nyanyi.delete(p);p.visible=true;t.p=null;rest(p);pulang(s,t,p)};s.sisa=45+Math.random()*90;wait(2,tunggu)})}
function pulang(s,t,p){const v=s.v,K=kaki(s,t).reverse();s.pul=1;if(!p)p=orangB(s,K[0]);mover(p,K,1.1,0,()=>{s.pul=0;
 if(!v||v.userData.stolen||s.v!==v){bubble(p,pick(['Lho, mobil saya mana?!','Mobilku hilang!!']),2.6,'bad',1.6);wait(3,()=>mover(p,[K[K.length-1],...kaki(s,{l:[[0,1.95],[0,1.25]],q:[0,1.2]}).slice(1,-2),[-8.55,-3.1],[-8.55,-5.6]],1.7,0,()=>lepas(p)));return}
 if(s.mtr){if(p.userData.kgW)v.userData.kgW=p.userData.kgW;lepas(p);MT.naik(v)}else lepas(p);s.res=1;PARKV.delete(v);giliran(()=>setir(v,s.r,-1,s.mtr?.9:1.1,()=>wait(.25,()=>{s.v=null;s.res=0;keluar(v,s.f,()=>simpan(v))})))})}
/* pemilik yang sedang tidak terlihat (kendaraan parkir sejak awal) keluar dari salah satu pintu */
const pulangSaja=s=>{const k=klub();pulang(s,k&&Math.random()<.5?{klub:1}:SP[2])};
const PW=['#c2412f','#f6f4ef','#2b2420','#3f7fb5','#e3b23c','#7a8c96','#5e9a92','#8a9a6a'];
for(const z of[2.275,3.525,4.775])KRO.mobil.push({z,v:null,res:0,m:z<3?[[-6.4,1.55],[-5.5,2.1],[-4.8,z],[-4,z]]:[[-6.6,1.7],[-6.3,z-1.35],[-5.75,z-.3],[-4.9,z],[-4,z]],r:[[-4,z],[-5,z],[-5.8,z-.3],[-6.22,z-.75],[-6.3,Math.max(1.32,z-1.7)]],f:[[-6.3,Math.max(1.32,z-1.7)],[-6.3,Math.max(2.4,z-.6)]]});
for(let i=0;i<4;i++){const z=3.295+i*.55;KRO.motor.push({z,mtr:1,v:null,res:0,m:[[-6.6,1.55],[-6.15,z-1],[-6.45,z-.15],[-7.0,z],[-7.62,z]],r:[[-7.62,z],[-6.95,z],[-6.45,z-.25],[-6.25,z-.95]],f:[[-6.25,z-.95],[-6.3,z-.1]]})}
const semua=[...KRO.mobil,...KRO.motor];
const baru=s=>{if(s.mtr)return MT.baru();let v=KRO.gudang.pop();if(!v){VCOL=pick(PW);v=vehicle(Math.random()<.15?'pickup':'sedan');VCOL=null}v.userData.stolen=0;v.visible=true;v.rotation.set(0,0,0);return v},simpan=v=>{if(v.userData.mtr){MT.turun(v);PARKV.delete(v);world.remove(v);MT.gudang.push(v);return}buang(v);v.userData.krk=null;if(KRO.gudang.length<3)KRO.gudang.push(v)},
 taruh=(s,v)=>{v.position.set(s.mtr?-7.62:-4,s.mtr?.045:.05,s.z);v.rotation.set(0,s.mtr?-H:H,0);if(v.parent!==world)world.add(v);s.v=v;s.res=0;PARKV.add(v);if(s.mtr)MT.turun(v);else{v.userData.krk=s;if(!PCARS.includes(v))PCARS.push(v)}};
function datang(s){const X=jauh();if(!X)return;const v=baru(s);s.res=1;if(!masuk(v,X,s.m,s.mtr?2.2:2,()=>{taruh(s,v);berkunjung(s)})){s.res=0;simpan(v);return}if(s.mtr)MT.naik(v)}
/* pencurian mobil: keluar lewat palang dulu, baru kabur seperti mobil parkir lain (33) */
const diLahan=(x,z)=>x>-8.2&&x<-2.9&&z>.4&&z<6.3;
{const c0=curiJalur;curiJalur=function(P){return diLahan(P.x,P.z)?[[P.x,P.z],[-5.5,P.z-.4],[-6.3,4.9],[-6.3,7.2]]:c0.apply(this,arguments)}}
{const d0=driveOff;driveOff=function(v,W0,maf,actor){const s=v.userData.krk;if(!s)return d0.apply(this,arguments);const U=v.userData,th=this;U.stolen=1;PARKV.delete(v);if(s.v===v)s.v=null;s.res=1;if(!maf){me.busy=1;if(me.o)me.o.visible=false}cam.follow=v;bubble(v,'Brrm…',1.2,'',1.8);
 giliran(()=>setir(v,s.r,-1,2,()=>{pal('keluar',1);setir(v,[...s.f,[-6.3,5],[-6.3,6.2],[-6.3,7.1]],1,3.4,()=>{pal('keluar',0);s.res=0;U.krk=null;KRO.pakai=0;const n0=(S.stolenSpots||[]).length;d0.call(th,v,new THREE.Vector3(v.position.x,v.position.y,v.position.z),maf,actor);const Q=S.stolenSpots;if(Q&&Q.length>n0)Q.pop()},6)},6))}}
Object.assign(KRO,{semua,kaki,SP,datang,pulang});taruh(KRO.mobil[1],baru(KRO.mobil[1]));taruh(KRO.motor[1],baru(KRO.motor[1]));
/* ramai (18–03): lahan terisi & silih berganti, 1 mobil + 1 motor petak disisakan; sepi: paling banyak 2 kendaraan */
let tD=3;const atur=dt=>{for(const s of semua){if(s.v&&!s.v.parent)s.v=null;if(s.mtr&&s.v&&!s.res&&s.v.userData.kgRider&&(s.v.userData.kgRider.r.visible||s.v.userData.kgRider.I))MT.turun(s.v)}if(S.curiPesan)return;tD-=dt;if(tD>0)return;
 const R=KRO.ramai()&&!tutupMalam(),isi=semua.filter(s=>s.v||s.res),n=isi.length,bebas=isi.filter(s=>s.v&&!s.res&&!s.pul&&!s.v.userData.dalam&&!s.v.userData.stolen),hujan=RAIN.on&&RAIN.k>.5;
 if(!R){tD=6+Math.random()*6;if(n>2){if(bebas.length)pulangSaja(pick(bebas));else{const q=isi.find(s=>s.v&&s.v.userData.dalam&&!s.usir);if(q)q.usir=1}return}
  if(n<1||n<2&&Math.random()<.25&&buka()){const k=semua.filter(s=>!s.v&&!s.res);if(!KRO.jalan&&k.length)datang(pick(k))}else if(bebas.length&&n>1&&buka()&&Math.random()<.12)pulangSaja(pick(bebas));return}
 tD=3+Math.random()*5;const k=semua.filter(s=>!s.v&&!s.res&&(s.mtr?KRO.motor:KRO.mobil).filter(q=>!q.v&&!q.res).length>1);if(bebas.length&&Math.random()<.5)pulangSaja(pick(bebas));else if(k.length&&KRO.jalan<3&&!(hujan&&Math.random()<.6))datang(pick(k))};
/* ---------- tik ---------- */
const nyanyi=(p,f)=>{const L=p&&p.visible&&p.userData.limbs;if(!L)return;const s=Math.sin(T*4.2+f);L.aR.rotation.x=-2.25+s*.06;L.aL.rotation.x=-.5-Math.max(0,Math.sin(T*2.1+f))*1.5;L.lL.rotation.x=Math.max(0,s)*-.16;L.lR.rotation.x=Math.max(0,-s)*-.16};
let segar=0;const tik=dt=>{for(const k in KRO.pal){const q=KRO.pal[k];q.b+=(q.buka-q.b)*Math.min(1,dt*5);q.g.rotation.z=q.b*1.42}
 const A=KDP.A[NK],cx=camera.position.x,cz=camera.position.z;if(A&&A.b&&A.V&&Math.hypot(A.b.x-cx,A.b.z-cz)<45){if(A.org[1])nyanyi(A.org[1],0);let i=1;for(const p of KRO.nyanyi)nyanyi(p,i+=1.7);if(A.V[0])for(const q of A.V[0].ppl)if(q.st==='stay')nyanyi(q.p,2.6)}
 KRO.t-=dt;if(KRO.t>0)return;KRO.t=.5;for(const o of KRO.org||[])o.p.visible=o.jam()&&Math.hypot(o.p.position.x-cx,o.p.position.z-cz)<60;
 if(segar<60&&A&&A.b&&A.m){segar++;for(const o of A.b.g.children)if(o!==A.m)o.visible=false}
 if(CHJ.m&&A&&A.m&&!A.m.userData.pendar){A.m.userData.pendar=1;const k=new THREE.Mesh(POOLG,CHJ.m);k.position.set(0,.13,0);k.rotation.x=-H;k.scale.set(5.6,3.8,1);k.renderOrder=3;k.raycast=()=>{};k.userData.keep=1;A.m.add(k)}
 if(S.role)atur(.5)};
{let t0=T,err=0;tween(1e12,()=>{const dt=Math.min(.05,Math.max(0,T-t0));t0=T;try{tik(dt)}catch(e){if(!err){err=1;console.warn('[karaoke] tik',e)}}})}}
