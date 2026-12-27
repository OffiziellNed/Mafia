/* Mafia: Kota Kecil — SPBU Gerbang Utara + Kantor Serikat Buruh jadi satu kawasan.
   Model: model/{spbu-gerbang-utara,kantor-serikat-buruh,halaman-spbu}.glb; pemasang gedung = 96 (KDP).
   Alur isi bensin mengikuti jalan satu arah (ke barat): MASUK dari timur → jalur depan / belakang pulau pompa → KELUAR ke barat, menunggu jalan kosong, lanjut searah. Tidak ada yang mundur. */
{const PI=Math.PI,H=PI/2,TN=.02,DD=TN+.1-.12,SPB=window.SPB={isi:0,masuk:0,keluar:0,t:3,a:[]},baju=(shirt,pants='#2f3440')=>({shirt,pants,type:.45}),cari=n=>named[n]||B.find(b=>b.name===n&&!b.gone),halus=/tulisan|tinta|bunga|lampu|karpet|kertas|ubin|terakota|air|marka/;
const NS='SPBU Gerbang Utara',NK='Kantor Serikat Buruh';
/* warga: trotoar → jalan setapak halaman kantor → toko / kantor (tidak memotong jalur mobil) */
const HL=[[25.9,-9.5],[25.9,-13]],KT=[...HL,[27.55,-13],[27.55,-13.6],[27.55,-14.1]],TK=[...HL,[29.95,-13.05],[30.55,-13.26],[33,-13.26],[33,-13.75],[33,-13.95]],jalan=J=>(b,sp)=>[visRoad(J[0]),...J,...(sp.lewat||[]).map(q=>LW(b,q[0],q[1])),LW(b,sp.x,sp.z)];
const pijakS=(x,z)=>x>-2.4&&x<4.7&&z<-.55?TN+.1:Math.abs(x)<1.75&&Math.abs(z-1)<.42?TN+.13:.04,pijakK=(x,z)=>Math.abs(x)<2.05&&z<1.14?TN+.1:x<.45&&z<4.45?TN+.06:.04;
const C={[NS]:{f:'spbu-gerbang-utara',p:[33,-12.6,0],w:6,d:5,R:[7.1,2.05],Rp:[1.12,-1.95],top:3.7,muka:[[0,-.66],[0,-1.2]],kolam:[[0,.03,1,4.6,3],[0,.12,-1.9,4.4,1.8],[3.5,.12,-.75,2,.7]],jaga:[0,24],pijak:pijakS,
  tetap:[[1.35,-2.14,TN+.1,0,baju('#d23b36')],[0,.84,TN+.13,0,baju('#d23b36'),PI],[.12,1.18,TN+.13,0,baju('#d23b36')]],
  tamu:[{y:TN+.1,spots:()=>[{x:1.3,z:-1.27,ry:PI,lewat:[[.2,-1.3]]},{x:-.22,z:-2.2,ry:PI},{x:.34,z:-2.2,ry:PI,lewat:[[.3,-1.6]]},{x:-.3,z:-1.75,ry:-H}],max:()=>inH(6,22)?3:1,every:[7,18],when:()=>true,stay:[14,36],path:jalan(TK),say:()=>['Kopi susu satu, Mbak','Ada pulsa, Mas?','Es krimnya habis?','Sekalian rokoknya, Mas','Kembaliannya permen lagi…']},
   {y:TN+.1,spots:()=>[{x:2.78,z:-.95,ry:PI},{x:3.34,z:-.95,ry:PI}],max:1,every:[20,45],when:()=>inH(5,23),stay:[8,18],path:(b,sp)=>{const J=[...TK.slice(0,5),LW(b,sp.x,-.66),LW(b,sp.x,sp.z)];return[visRoad(J[0]),...J]},say:()=>['Antre toilet nih','Kebelet, Bang']}]},
 [NK]:{f:'kantor-serikat-buruh',p:[27.55,-14.3,0],w:4,d:1.9,R:[4.05,2],Rp:[0,-.25],top:3,eng:[0,.4,.65],muka:[[0,1.3],[0,.7],[0,.2]],kolam:[[0,.12,-.2,3.6,1.6],[0,.12,1,3.6,.8],[-1.65,.08,3.4,1.6,1.6]],jaga:[7,21],pijak:pijakK,
  tetap:[[1.12,-.72,TN+.1,0,baju('#c5483a')]],
  tamu:[{y:DD,seats:()=>SPB.kr||(SPB.kr=[{x:-.67,z:-.16,ry:-H,lewat:[[-.2,.12],[-.2,-.16]]},{x:-.67,z:-.68,ry:-H,lewat:[[-.2,.12],[-.2,-.68]]},{x:-1.57,z:-.16,ry:H,lewat:[[-.3,.42],[-1.62,.42]]}]),max:()=>inH(16,20)?3:2,every:[7,18],when:()=>inH(7.5,20.5),stay:[35,85],path:jalan(KT),say:()=>['UMR harus naik!','Lembur kok nggak dibayar','Rapat Kamis jangan bolos','Hidup buruh!','BPJS-nya sudah aktif?']},
   {y:TN+.1,spots:()=>[{x:1.02,z:.02,ry:PI,lewat:[[.2,.1]]}],max:1,every:[14,32],when:()=>inH(7.5,20),stay:[16,34],path:jalan(KT),say:()=>['Mau daftar anggota','Kontrak saya diputus sepihak','Minta tanda tangan, Pak']}]}};
SPB.C=C;
const lengkap=b=>{const c=C[b.name],A=KDP.A[b.name];if(!A||!A.m||!b.g||b.gone)return;A.m.position.y=TN-b.g.position.y;const i=RECTS.indexOf(b.R),q=LW(b,c.Rp[0],c.Rp[1]);if(i>=0)RECTS.splice(i,1);b.R=mkRect(q[0],q[1],c.R[0],c.R[1],0);RECTS.push(b.R);
 for(let i=TWINK.length-1;i>=0;i--)for(let p=TWINK[i].m;p;p=p.parent)if(p===b.g){TWINK[i].m.parent.remove(TWINK[i].m);TWINK.splice(i,1);break}};
for(let i=VIS.length-1;i>=0;i--)if(VIS[i].b&&C[VIS[i].b.name]){for(const q of VIS[i].ppl)if(q.p)world.remove(q.p);VIS.splice(i,1)}
for(const n in C){Object.assign(C[n],{jauh:80,dalam:1,halus,lt:.1,lx:1,h:[]});KDP.C[n]=C[n];KMB.nm.add(n);glbMuat(C[n].f+'.glb',sc=>{KDP.A[n]={sc};const b=cari(n);if(!b){console.warn('[124] tak ada',n);return}kdpPasang(b);lengkap(b)})}
{const b0=build;build=function(b){const r=b0.apply(this,arguments);if(b&&C[b.name])try{lengkap(b)}catch(e){console.warn('[124]',e)}return r}}
/* ---------- lahan ---------- */
{const kena=(x,z)=>x>25.2&&x<38.8&&z>-15.7&&z<-9.8,O=new THREE.Matrix4().makeScale(0,0,0),m=new THREE.Matrix4(),v=new THREE.Vector3(),sapu=()=>{const L=new Set();if(typeof GRASS!=='undefined')for(const k of['tufts','ferns','flowers'])if(GRASS[k])L.add(GRASS[k]);world.traverse(o=>{if(o.isInstancedMesh&&o.geometry.type==='ConeGeometry')L.add(o)});
  for(const im of L){im.updateWorldMatrix(true,false);let ch=0;for(let i=0;i<im.count;i++){im.getMatrixAt(i,m);v.setFromMatrixPosition(m).applyMatrix4(im.matrixWorld);if(v.y<1.2&&kena(v.x,v.z)){im.setMatrixAt(i,O);ch=1}}if(ch)im.instanceMatrix.needsUpdate=true}};kmbTebang(kena);sapu();wait(3,sapu)}
{const P=[],kotak=(x0,x1,z0,z1)=>P.push(x0,0,z0,x0,0,z1,x1,0,z1,x0,0,z0,x1,0,z1,x1,0,z0);kotak(28,38.46,-15.45,-9.9);
 for(const[a,b,ra,rb]of[[28.05,30.45,1,.35],[35.4,38.3,.35,.75]]){const n=7,e=(r,t)=>r*(1-Math.cos(t)),z=t=>-9.9+.5*Math.sin(t);for(let i=0;i<n;i++){const t=i/n*H,u=(i+1)/n*H;P.push(a-e(ra,t),0,z(t),a-e(ra,u),0,z(u),b+e(rb,u),0,z(u),a-e(ra,t),0,z(t),b+e(rb,u),0,z(u),b+e(rb,t),0,z(t))}kotak(a-ra,b+rb,-9.4,-9.15)}
 const g=new THREE.BufferGeometry(),n=P.length/3,N=new Float32Array(n*3);for(let i=0;i<n;i++)N[i*3+1]=1;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));const m=new THREE.Mesh(g,M2('#7b766f'));m.position.y=.031;m.receiveShadow=true;m.raycast=()=>{};m.userData.keep=m.userData.noink=1;m.name='aspal_spbu';world.add(m)}
glbMuat('halaman-spbu.glb',sc=>{const m=SPB.m=new THREE.Group();m.userData.keep=1;m.position.set(31.5,TN,-12);glbPasang(sc,m,(cari(NS)||{}).id,halus);world.add(m);kolamCahaya(m,27.2-31.5,.075,-10.35+12,2.2,2.2);
 for(const[x,z,w,d]of[[33,-11.6,3.5,.8],[32.85,-9.9,3.9,.2],[27.2,-10.35,.62,.9],[27.18,-12.2,.86,.86],[38.55,-13.05,.2,4.6],[38.08,-14.4,.7,2],[30.12,-14.8,.85,1.3]])RECTS.push(mkRect(x,z,w,d,0))});
/* ---------- dilarang parkir di pintu MASUK & KELUAR ---------- */
{const PT=SPB.pintu=[[26.9,31.2],[34.3,40.4]],di=(x,z)=>z>-10.4&&z<-5.9&&PT.some(p=>x>p[0]&&x<p[1]),larang=SPB.larang=o=>di(o.position.x,o.position.z);
/* motor / mobil pajangan pinggir jalan yang kebetulan ditaruh di depan pintu */const sapu=()=>{const jl=new Set(agents.map(a=>a.o));for(const o of movers)jl.add(o.o);for(const o of world.children.slice()){const U=o.userData;if(!U.wheels||jl.has(o)||MOVV.has(o)||U.sport||U.spbu||typeof me!=='undefined'&&me&&(me.veh===o||me.car===o)||cam.follow===o||!larang(o))continue;PARKV.delete(o);const i=PCARS.indexOf(o);if(i>=0)PCARS.splice(i,1);const k=RECTS.findIndex(r=>Math.hypot(r.x-o.position.x,r.z-o.position.z)<.25&&r.hw<1.6&&r.hd<1.6);if(k>=0)RECTS.splice(k,1);world.remove(o)}};sapu();wait(3,sapu);
/* kendaraan bernaskah (polisi, damkar, kurir, mobil pemain…) yang tujuannya persis di depan pintu berhenti sebelum / sesudahnya */
const mv0=mover;mover=function(o,pts,...r){try{const U=o&&o.userData;if(U&&U.wheels&&!U.sisiKanan&&pts&&pts.length>1){const n=pts.length,z=pts[n-1];
  if(U.spbuGeser&&di(pts[0][0],pts[0][1])){let i=0;while(i<n-1&&di(pts[i][0],pts[i][1]))i++;if(i<n-1&&!di(o.position.x,o.position.z))pts=[[o.position.x,o.position.z],...pts.slice(i)]}U.spbuGeser=0;
  if(di(z[0],z[1])&&z[1]>-9.4){const P=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[i+1];P.push(a);if(b){const l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let t=.4;t<l;t+=.4)P.push([a[0]+(b[0]-a[0])*t/l,a[1]+(b[1]-a[1])*t/l])}}while(P.length>2&&di(P[P.length-1][0],P[P.length-1][1]))P.pop();if(!di(P[P.length-1][0],P[P.length-1][1])){pts=P;U.spbuGeser=1}}}}catch(e){console.warn('[124 parkir]',e)}return mv0.call(this,o,pts,...r)}}
/* ---------- pintu harus kosong ----------
   Kendaraan di jalan raya tidak boleh berhenti di mulut MASUK / KELUAR: kalau di seberang pintu belum ada tempat, berhenti sebelum pintu. */
const GL=[],BUKA=SPB.buka=[[27.9,30.6],[35.2,38.6]],LJ=new WeakMap();let tG=0;
const catat=()=>{const dt=T-tG;if(dt<.04)return;tG=T;GL.length=0;const lh=new Set(),tb=o=>{if(!o.parent||!o.visible||lh.has(o))return;const p=o.position;if(p.x<20||p.x>46||p.z>-6.4||p.z<-9.4)return;lh.add(o);const q=LJ.get(o),d=q?Math.hypot(p.x-q[0],p.z-q[1])/dt:9;const v=q&&T-q[3]<.3?q[2]+(d-q[2])*Math.min(1,dt*6):d;LJ.set(o,[p.x,p.z,v,T]);GL.push({o,x:p.x,z:p.z,v,l:(o.userData.len||2)/2})};
 for(const a of VEH)if(!a.dead&&a.st==='out')tb(a.o);MOVV.forEach(tb);PARKV.forEach(tb);TRM.parkir.gerak.forEach(b=>tb(b.g))};
/* batas laju sebelum pintu; 1e9 = bebas */
const jaga=SPB.jaga=o=>{const p=o.position;if(p.x<28||p.x>46||p.z>-6.4||p.z<-9.4||Math.sin(o.rotation.y)>-.6)return 1e9;const l=(o.userData.len||2)/2;let r=1e9;
 for(const[a,b]of BUKA){const s=p.x-l-b;if(s<-.12||s>7)continue;const perlu=a-2*l-.5;/* ekor kendaraan di depan harus sudah lewat titik ini */
  if(GL.some(q=>q.o!==o&&q.v<.9&&q.x<p.x-.2&&Math.abs(q.z-p.z)<.62&&q.x+q.l>perlu&&q.x-q.l<b))r=Math.min(r,Math.max(0,s-.1)*2)}return r};
{const v0=vLimit;vLimit=function(a){const l=v0.apply(this,arguments);if(a.kind==='p')return l;const j=jaga(a.o);if(j<l){if(j<.3)a.red=1;return j}return l}}
{const s0=stepMovers;stepMovers=function(dt){const L=[];for(const m of movers)if(m.o.userData.wheels){const j=jaga(m.o);if(j<m.sp){L.push([m,m.sp]);m.sp=j}}try{return s0.apply(this,arguments)}finally{for(const[m,v]of L)m.sp=v}}}
/* ---------- isi bensin searah ---------- */
delete FUEL.S[NS];
const E=EDGES.find(e=>e.a==='N2'&&e.b==='C1'||e.a==='C1'&&e.b==='N2'),DR=E.b==='N2'?1:-1;
/* petak: 0 depan-muka, 1 depan-belakang, 2 belakang-muka, 3 belakang-belakang; muka hanya diisi kalau yang belakang kosong */
const PETAK=[[32.1,-10.62],[34.4,-10.62],[32.1,-12.53],[34.4,-12.53]],pilih=()=>{const o=[];for(const k of[0,2]){if(SPB.a[k+1])continue;o.push(SPB.a[k]?k+1:k)}return o.length?pick(o):-1};
const kosong=a=>!VEH.some(b=>b!==a&&!b.dead&&b.o.visible&&b.st==='out'&&!b.pit&&b.o.position.x>27.1&&b.o.position.x<33.6&&b.o.position.z<-7.5&&b.o.position.z>-9.3)&&![...MOVV].some(o=>o.parent&&o!==a.o&&o.position.x>27.1&&o.position.x<34.5&&o.position.z<-7.3&&o.position.z>-9.3);
/* ada yang antre masuk Sport Center di lajur kanan: tunggu di area pompa, jangan berhenti di mulut KELUAR */const antre=()=>GL.some(q=>q.v<.6&&q.x>24.3&&q.x<29&&q.z<-7.9);
const sAt=x=>{let s=0,d=1e9;for(let q=0;q<=E.len;q+=.1){const p=posAt(E,DR,q,0),r=Math.abs(p[0]-x);if(r<d){d=r;s=q}}return s};
function isi(a,k){const b=Math.abs(a.lat),dpn=k<2,[X,Z]=PETAK[k],sK=sAt(27.6),K=posAt(E,DR,sK,-b),lama=(k%2?6.5:4)+R()*2.5;SPB.a[k]=a;SPB.masuk++;a.pit=NS;a.next=a.nn=null;let n=0;
 const gate=dpn?[30.9,-10.6]:[30.9,-12.5],giliran=()=>{const p=SPB.k;if(p&&p!==a&&!p.dead&&p.pit===NS&&SPB.a.includes(p))return false;if((!kosong(a)||antre())&&++n<130)return false;SPB.k=a;return true},cek=()=>{if(!giliran())a.q.unshift([gate[0],gate[1],.35,0,cek])};
 a.q=[[39.4,-8.65],...(dpn?[[38,-9.35],[37,-10.25],[35.9,-10.62]]:[[38.05,-9.35],[37.6,-10.4],[37.25,-11.6],[36.8,-12.45],[36.1,-12.68]]),[X,Z,lama,0,()=>{SPB.isi++;bubble(a.o,pick(['Pertalite 50 ribu','Full tank, Bang','Isi bensin dulu','Pertamax 100 ribu','Mulai dari nol ya, Pak']),1.8)}],[gate[0],gate[1],.1,0,cek],...(dpn?[[29.9,-10.35],[28.9,-9.5]]:[[29.9,-12.1],[29.25,-11.2],[28.95,-10.2],[28.6,-9.3]]),[K[0],K[1]]];
 a.qdone=()=>{a.e=E;a.dir=DR;a.s=sK;a.prev=a.next=a.nn=null;a.ln=null;a.lk=a.mau=-b;a.v=1.6;a.lag=0;a.jam=0;a.pit=0;SPB.a[k]=null;if(SPB.k===a)SPB.k=null;SPB.keluar++}}
SPB.pesan=isi;
const cocok=a=>!a.dead&&a.kind!=='p'&&a.e===E&&a.dir===DR&&a.st==='out'&&a.o.visible&&!(a.q&&a.q.length)&&!(a.qw>0)&&!a.pit&&!a.follow&&!a.hold&&!a.bj&&!a.goHome&&selA!==a&&(a.o.userData.len||2)<2.45&&lajur(a)<0&&a.o.position.x>40&&a.o.position.x<42.6;
let err=0,t0=T;tween(1e12,()=>{const dt=Math.min(.05,Math.max(0,T-t0));t0=T;if(!VEH||!S.role)return;try{catat();
 for(let k=0;k<4;k++){const a=SPB.a[k];if(a&&(a.dead||a.pit!==NS||!((a.q&&a.q.length)||a.qw>0))){if(a.pit===NS)a.pit=0;SPB.a[k]=null}}
 for(const a of VEH)if(a.e===E&&a.dir===DR&&a.spL!==1&&a.o.position.x<47&&a.o.position.x>42.8&&a.st==='out'){a.spL=1;/* yang mau mampir ambil sisi kanan dulu */if(R()<.4&&lajurKosong(a,-Math.abs(a.lat)))a.mau=-Math.abs(a.lat)}else if(a.spL&&a.e!==E)a.spL=0;
 SPB.t-=dt;if(SPB.t>0)return;SPB.t=.25;const k=pilih();if(k<0||!(b=>b&&!b.gone)(cari(NS)))return;const a=VEH.find(cocok);if(a&&a.spC!==a.tgt+'|'+Math.floor(T/20)){a.spC=a.tgt+'|'+Math.floor(T/20);if(R()<.75){isi(a,k);SPB.t=2.5}}}catch(e){if(!err){err=1;console.warn('[124 bensin]',e)}}})}
