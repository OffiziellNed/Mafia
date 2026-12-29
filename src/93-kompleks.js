/* Mafia: Kota Kecil — kompleks pemerintahan: Kantor Bupati + Pengadilan Negeri jadi satu blok.
   - Pengadilan (model/pengadilan.glb): menggantikan kotak lama di tempat yang sama; daun pintu mengayun, tamu masuk lewat pintu depan.
   - Parkiran belakang: aspal bahan jalan raya (M2 #7b766f, butiran dari posisi dunia) dari dasar tembok Kantor Bupati menerus sampai badan jalan, tanpa gerbang. Dulu tempat gerobak bakso & kopi.
   - Satpam: jaga di dalam pos (kelihatan dari loket), keluar-masuk lewat pintu belakang, berjaga di depan, dan keliling ke parkiran.
   Koordinat "lokal kantor" = LW(Kantor Bupati). Pagar, selasar, papan nama, garis petak ada di model/halaman-bupati.glb. */
const KPL={mobil:[],K:null,P:null,sc:null,D:null,V:null,pos:null,sat:null,cx:-3.23,cz:-5.2,lantai:.3,gy:-.1,pz:1.32,zf:.63};
KPL.K=named['Kantor Bupati'];
/* (s,d): s sepanjang jalan belakang, d jarak dari garis tengah jalan → lokal kantor; KPL.hadap = arah tegak lurus ke jalan */
const kplJ=(s,d)=>[1.39+.66*s-.76*d,-7.69+.75*s+.65*d];KPL.hadap=2.278;
/* ---------- aspal ---------- */
function kplAspal(){const b=KPL.K,g=new THREE.Group();g.userData.keep=1;
  const J=kplJ,P=[[3.3,-1.9],[-3.3,-1.9],[-3.3,-3.3],[-1.2,-5.2],J(.42,3.4),J(.42,2.45)];
  const lengkung=(a,c,e)=>{for(let i=1;i<=6;i++){const t=i/6,u=1-t;P.push([u*u*a[0]+2*u*t*c[0]+t*t*e[0],u*u*a[1]+2*u*t*c[1]+t*t*e[1]])}};
  lengkung(J(.42,2.45),J(.42,1.45),J(-.35,1.2));P.push(J(-.35,.85),J(5.55,.85),J(5.55,1.2));lengkung(J(5.55,1.2),J(4.75,1.45),J(4.75,2.1));P.push(J(5.0,2.3),J(5.6,2.35));
  const W=P.map(p=>LW(b,p[0],p[1])),sh=new THREE.Shape(W.map(p=>new THREE.Vector2(p[0],-p[1]))),m=new THREE.Mesh(new THREE.ShapeGeometry(sh),M2('#7b766f'));
  m.rotation.x=-Math.PI/2;m.position.y=.031;m.receiveShadow=true;m.raycast=()=>{};m.userData.keep=1;m.userData.noink=1;g.add(m);world.add(g);KPL.aspal=m}
/* ---------- mobil dinas: berjejer di samping Pengadilan, moncong ke jalan ---------- */
function kplMobil(){const b=KPL.K,lama=VCOL;for(const[s,c]of[[2.45,'#17181b'],[1.15,'#2b3646']]){VCOL=c;let v;try{v=vehicle('sedan')}finally{VCOL=lama}
    const q=kplJ(s,3.7),P=LW(b,q[0],q[1]);v.position.set(P[0],.045,P[1]);v.rotation.y=(b.ry||0)+KPL.hadap;
    for(const s of[-1,1]){const pl=new THREE.Mesh(BX(.3,.085,.012),M('#c8302c'));pl.position.set(0,.217,s*1.044);pl.userData.keep=1;v.add(pl);const t=new THREE.Mesh(BX(.2,.03,.014),M('#ffffff'));t.position.set(0,.217,s*1.044);t.userData.keep=1;v.add(t)}
    world.add(v);KPL.mobil.push(v)}}
/* ---------- satpam + pintu belakang pos ---------- */
const POS={x:3.95,z:-.25,h:.5};
function kplSatpam(){const b=KPL.K,f=b.ry||0,p=person({shirt:'#2c3a55',pants:'#24262c',type:.45});if(typeof kgNpcGanti==='function')kgNpcGanti(p,'polisi');
  const L=(x,z)=>LW(b,x,z),dalam=L(POS.x,POS.z-.08),ambang=L(POS.x,POS.z-POS.h-.05),luar=L(POS.x,-1.32),samping=L(4.78,-1.0),sisi=L(4.78,.42),depan=L(POS.x,.68),pk=[L(3.3,-2.35),...[[4.6,2.05],[3.4,2.1],[1.8,2.1]].map(q=>L(...kplJ(...q)))];
  p.position.set(dalam[0],.12,dalam[1]);p.rotation.y=f;world.add(p);const Q=KPL.sat={p,mode:'dalam',n:0},jalan=(pts,cb)=>{Q.mode='jalan';mover(p,[[p.position.x,p.position.z],...pts],1.05,0,cb)},diam=(mode,ry,t,cb)=>{Q.mode=mode;rest(p);p.rotation.y=ry;Q.ry=ry;wait(t,cb)};
  const masuk=()=>{Q.n++;diam('dalam',f,18+Math.random()*14,keluar)},pulang=()=>jalan([luar,ambang,dalam],masuk);
  const keluar=()=>jalan([ambang,luar,...(Q.n%2?[samping,sisi,depan]:pk)],Q.n%2?()=>diam('hormat',f,14,()=>jalan([sisi,samping,luar,ambang,dalam],masuk)):()=>diam('jaga',f+KPL.hadap,8,()=>jalan([...pk.slice(0,-1).reverse(),luar,ambang,dalam],masuk)));
  diam('dalam',f,8,keluar)}
/* ---------- Pengadilan ---------- */
function kplPengadilan(b){if(!KPL.sc||!b.g||b.gone)return;const k=KPL.K,ry=(k.ry||0)+3.8541278,Q=LW(k,KPL.cx,KPL.cz);
  if(Math.hypot(b.x-Q[0],b.z-Q[1])<1){b.x=Q[0];b.z=Q[1];b.ry=ry;if(b.at)b.at=[b.x,b.z];b.g.position.x=b.x;b.g.position.z=b.z;b.g.rotation.y=ry}
  b.w=3.1;b.d=2.9;const i=RECTS.indexOf(b.R);if(i>=0)RECTS.splice(i,1);b.R=mkRect(b.x,b.z,3.4,3.1,b.ry||0);RECTS.push(b.R);
  for(const o of b.g.children)o.visible=false;const m=new THREE.Group();m.userData.keep=1;m.position.y=KPL.gy;b.g.add(m);
  glbPasang(KPL.sc,m,b.id,/tulisan|bunga|lampu|karpet|dalam/);kolamCahaya(m,0,KPL.lantai+.03,1.0,2.4,1.3);kolamCahaya(m,0,.13,2.2,3.4,1.8);
  const daun=[-1,1].map(s=>glbPintu(KPL.sc,s<0?'PintuKiri':'PintuKanan',m,s*.355,KPL.zf+.06,b.id));
  b.top=4.6;b.door=LW(b,0,2.3);KPL.P=b;KPL.D={daun,buka:0};kplTamu()}
function kplTrotoar(b){const muka=LW(b,.5,2.35),n=nearestOnEdge(muka[0],muka[1]),P=n.e.pts,arah=Math.random()<.5?1:-1,r=[];
  for(let k=12;k>=0;k-=2){const i=n.i+arah*k;if(i<1||i>P.length-2)continue;const a=P[i-1],c=P[i+1],tx=c[0]-a[0],tz=c[1]-a[1],l=Math.hypot(tx,tz)||1;let nx=tz/l,nz=-tx/l;if(nx*(b.x-P[i][0])+nz*(b.z-P[i][1])<0){nx=-nx;nz=-nz}r.push([P[i][0]+nx*1.65,P[i][1]+nz*1.65])}
  return r.length?r:[visRoad(muka)]}
function kplOrang(){const r=Math.random(),j=r<.3?'pengacara':r<.5?'hakim':r<.7?'pns':'warga',
    p=person(j==='pengacara'?{shirt:'#2c3a55',pants:'#24262c',type:.45}:j==='hakim'?{shirt:'#1c1a1f',pants:'#1c1a1f',type:.45}:j==='pns'?{shirt:'#a8905c',pants:'#8a744a',type:.45}:{});
  if(typeof kgNpcGanti==='function'&&j!=='warga')kgNpcGanti(p,j==='pns'?'pns':'mafia');p.userData.tamuPN=j;return p}
function kplTamu(){if(KPL.V||typeof visLoop!=='function')return;const b0=KPL.P;
  visLoop(b0,{spots:()=>{const r=[];for(const z of[.2,-.25,-.7])for(const x of[-.2,.2])r.push({x,z,ry:Math.PI});return r},
    path:(b,sp)=>[...kplTrotoar(b),LW(b,.5,2.35),LW(b,0,KPL.pz+.6),LW(b,0,KPL.pz-.1),LW(b,0,KPL.zf+.2),LW(b,sp.x,sp.z)],
    every:[5,11],max:()=>inH(8,11)?6:4,when:()=>inH(8,16),stay:[22,55],inside:1,spawn:kplOrang,
    say:()=>['Sidangnya jam berapa?','Saksi sudah datang?','Berkas perkara nomor 12…','Hadirin harap berdiri!','Tenang, ada pengacara','Mau urus surat kuasa']});KPL.V=VIS[VIS.length-1]}
function kplTinggi(lx,lz){if(Math.abs(lx)>1.15||lz<-1.4)return .04;const t=lz-KPL.pz;return t>.5?.04:(t>.345?.075:t>.195?.15:t>.045?.225:KPL.lantai)+KPL.gy+.12}
function kplTik(dt){const b=KPL.P,D=KPL.D;
  if(b&&D&&b.g&&b.g.parent){const f=b.ry||0,c=Math.cos(f),s=Math.sin(f);let dekat=false;
    const cek=(p,naik)=>{const x=p.position.x-b.x,z=p.position.z-b.z,lx=c*x-s*z,lz=s*x+c*z;if(Math.abs(lx)<.6&&lz>KPL.zf-.5&&lz<KPL.zf+1)dekat=true;if(naik)p.position.y+=(kplTinggi(lx,lz)-p.position.y)*Math.min(1,dt*12)};
    if(KPL.V)for(const q of KPL.V.ppl)if(q.p&&q.p.visible&&q.p.parent)cek(q.p,1);if(typeof me!=='undefined'&&me&&me.o&&me.o.visible)cek(me.o,0);
    D.buka+=((dekat?1:0)-D.buka)*Math.min(1,dt*5);D.daun[0].rotation.y=-1.65*D.buka;D.daun[1].rotation.y=1.65*D.buka}
  const Q=KPL.sat,k=KPL.K;if(Q&&KPL.pos){const f=k.ry||0,c=Math.cos(f),s=Math.sin(f),x=Q.p.position.x-k.x,z=Q.p.position.z-k.z,lx=c*x-s*z-POS.x,lz=s*x+c*z-POS.z,diPos=Math.abs(lx)<.5&&Math.abs(lz)<.6;
    Q.p.position.y+=((diPos?.12:.045)-Q.p.position.y)*Math.min(1,dt*12);
    const buka=Q.mode==='jalan'&&Math.abs(lx)<.6&&lz<.05&&lz>-1.15;Q.buka=(Q.buka||0)+((buka?1:0)-(Q.buka||0))*Math.min(1,dt*6);KPL.pos.rotation.y=-1.75*Q.buka;
    const L=Q.p.userData.limbs;if(Q.mode!=='jalan'){Q.p.rotation.y=Q.ry+Math.sin(T*.4)*.35;if(L&&Q.mode==='hormat'){const h=(T%7)/7;L.aR.rotation.x=h<.25?-2.3*Math.min(1,Math.sin(h/.25*3.1416)*1.6):0}}}}
{const b0=build;build=function(b){const r=b0.apply(this,arguments);if(b.name==='Pengadilan Negeri'&&b.kind==='gov')try{kplPengadilan(b)}catch(e){console.warn('[pengadilan]',e)}return r}}
if(KPL.K){try{kplAspal();kplMobil();kplSatpam()}catch(e){console.warn('[kompleks]',e)}
  glbMuat('pengadilan.glb',sc=>{KPL.sc=sc;const b=named['Pengadilan Negeri'];if(b)kplPengadilan(b)});
  let t0=T;tween(1e12,()=>{const dt=Math.min(.05,Math.max(0,T-t0));t0=T;try{kplTik(dt)}catch(e){if(!KPL.err){KPL.err=1;console.warn('[kompleks] tik',e)}}})}
