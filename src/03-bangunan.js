/* Mafia: Kota Kecil — Penempatan & bentuk bangunan, perabot jalan */
/* ---------- PENEMPATAN BANGUNAN (mengikuti jalan) ---------- */

const placed=[],RECTS=[];
function mkGrid(pts,cs=2){const g=new Map();pts.forEach(p=>{const k=Math.floor(p[0]/cs)+','+Math.floor(p[1]/cs);if(!g.has(k))g.set(k,[]);g.get(k).push(p)});return{g,cs}}
function gd(Gd,x,z,rad=4){const cs=Gd.cs,cx=Math.floor(x/cs),cz=Math.floor(z/cs),n=Math.ceil(rad/cs);let m=1e9;for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const L=Gd.g.get((cx+i)+','+(cz+j));if(L)for(const p of L){const d=(p[0]-x)**2+(p[1]-z)**2;if(d<m)m=d}}return Math.sqrt(m)}
const RG=mkGrid(ROADP),VG=mkGrid(RIVP);
const mkRect=(x,z,w,d,ry)=>({x,z,hw:w/2,hd:d/2,c:Math.cos(ry),s:Math.sin(ry),ry});
const toW=(R,lx,lz)=>[R.x+lx*R.c+lz*R.s,R.z-lx*R.s+lz*R.c];
const corners=R=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([a,b])=>toW(R,a*R.hw,b*R.hd));
function overlap(A,B){if(Math.hypot(A.x-B.x,A.z-B.z)>Math.hypot(A.hw,A.hd)+Math.hypot(B.hw,B.hd))return false;const ca=corners(A),cb=corners(B);
  for(const R of[A,B])for(const ax of[[R.c,-R.s],[R.s,R.c]]){let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const p of ca){const v=p[0]*ax[0]+p[1]*ax[1];a0=Math.min(a0,v);a1=Math.max(a1,v)}
    for(const p of cb){const v=p[0]*ax[0]+p[1]*ax[1];b0=Math.min(b0,v);b1=Math.max(b1,v)}if(a1<b0+.05||b1<a0+.05)return false}return true}
function dRect(R,x,z){const dx=x-R.x,dz=z-R.z,lx=dx*R.c-dz*R.s,lz=dx*R.s+dz*R.c;return Math.hypot(Math.max(Math.abs(lx)-R.hw,0),Math.max(Math.abs(lz)-R.hd,0))}
function okPt(x,z,beach,m=0){if(x<-26||z<-24||z>82)return false;const cx=coastX(z);if(beach){if(x<cx+1.9+m||x>cx+7.5-m||Math.abs(z-24)<1.8)return false}else if(x>cx-1.95-m)return false;
  if(Math.hypot(x-RC[0],z-RC[1])<RR+1.95+m)return false;if(gd(RG,x,z)<1.95+m||gd(VG,x,z)<2.95+m)return false;return true}
function validRect(R,beach){if(!okPt(R.x,R.z,beach,Math.min(R.hw,R.hd)))return false;
  for(const[sx,sz]of[[1,0],[0,1]]){const L=sx?R.hw:R.hd,n=Math.max(2,Math.ceil(L*2/.7));for(let i=0;i<=n;i++){const t=-L+2*L*i/n;for(const sg of[-1,1]){const p=sx?toW(R,t,sg*R.hd):toW(R,sg*R.hw,t);if(!okPt(p[0],p[1],beach))return false}}}
  for(const o of RECTS)if(overlap(R,o))return false;for(const o of placed)if(dRect(R,o[0],o[1])<o[2])return false;return true}
function valid(x,z,r,beach){if(!okPt(x,z,beach,r*.8))return false;for(const o of RECTS)if(dRect(o,x,z)<r+.1)return false;for(const o of placed)if(Math.hypot(o[0]-x,o[1]-z)<r+o[2])return false;return true}
function siteRect(x0,z0,w,d,beach,ryf){for(let rad=0;rad<26;rad+=.5){const n=rad?Math.ceil(rad*3):1,off=rnd()*6.283;
  for(let i=0;i<n;i++){const a=off+i/n*6.283,x=x0+Math.cos(a)*rad,z=z0+Math.sin(a)*rad;if(!okPt(x,z,beach,Math.min(w,d)/2))continue;const R=mkRect(x,z,w+.8,d+.8,ryf?ryf(x,z):faceRoad(x,z));if(validRect(R,beach))return R}}return null}
function faceRoad(x,z){let m=1e9,b=null;const cs=RG.cs,cx=Math.floor(x/cs),cz=Math.floor(z/cs);for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){const L=RG.g.get((cx+i)+','+(cz+j));if(L)for(const p of L){const d=(p[0]-x)**2+(p[1]-z)**2;if(d<m){m=d;b=p}}}
  if(!b)for(const p of ROADP){const d=(p[0]-x)**2+(p[1]-z)**2;if(d<m){m=d;b=p}}
  const dr=Math.hypot(x-RC[0],z-RC[1]);if(dr<RR+9&&(dr-RR)**2<m)return Math.atan2(RC[0]-x,RC[1]-z);return Math.atan2(b[0]-x,b[1]-z)}
function blockCells(sx,sz,cx,cz,maxR,cells=new Set()){const CS=.5,ok=(i,j)=>{const x=i*CS,z=j*CS;return Math.hypot(x-cx,z-cz)<maxR&&gd(RG,x,z,3)>1.6&&gd(VG,x,z,4)>3.2};
  const s0=[Math.round(sx/CS),Math.round(sz/CS)],Q=[s0];if(!ok(...s0))return cells;cells.add(s0.join());while(Q.length&&cells.size<12000){const[i,j]=Q.pop();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=(i+a)+','+(j+b);if(!cells.has(k)&&ok(i+a,j+b)){cells.add(k);Q.push([i+a,j+b])}}}return cells}
const inCells=(cells,x,z)=>cells.has(Math.round(x/.5)+','+Math.round(z/.5));
let GATE=null,SPORT=null;const TWINK=[];const B=[];let BID=0;Object.values(TL).forEach(L=>L.app.forEach(a=>RECTS.push(Object.assign(mkRect(a.p[0],a.p[1],3.2,3.2,0),{tl:1}))));
const OWN={mini:'Pengusaha',gadai:'Pemerintah',parkM:'Warga',kost:'Warga',garasi:'Pemerintah',puing:'Pemerintah',pijat:'Pengusaha',kuliner:'Pedagang kaki lima',futsal:'Karang Taruna',kafetaria:'Pengusaha',padel:'Pengusaha',parkir:'Pemerintah',billboard:'Biro Iklan',syahbandar:'Pemerintah',gerbang:'Pemerintah',umkmP:'Pelaku UMKM',sewaBoat:'Pengusaha',umkm:'Pelaku UMKM',cafeS:'Pengusaha',deret:'Warga',pkl:'Pedagang kaki lima',cafeP:'Pengusaha',sawah:'Petani',ladang:'Petani',kandang:'Peternak',elit:'Warga elit',men:'Warga',kum:'Warga kampung',kantor:'Pemerintah',gov:'Pemerintah',polres:'Aparat',pos:'Aparat',rs:'Pemerintah',rss:'Pengusaha',puskes:'Pemerintah',damkar:'Pemerintah',pasar:'Pemerintah',ikan:'Pemerintah',loak:'Pemerintah',lapak:'PKL',cafe:'Pengusaha',club:'Keluarga Wiranata (mafia)',karaoke:'Keluarga Wiranata (mafia)',hotel:'Pengusaha',ruko:'Pengusaha',bank:'Pengusaha',pabrik:'PT Sinar Jaya',mess:'PT Sinar Jaya',terminal:'Pemerintah',gudang:'Pengusaha',masjid:'Warga',gereja:'Warga',sekolah:'Pemerintah',tpu:'Pemerintah',galian:'Keluarga Wiranata (mafia)',show:'Keluarga Wiranata (mafia)',warnet:'Warga',ormas:'Ormas Garda Kampung',rutan:'Aparat',dinas:'Pemerintah',park:'Pemerintah',constr:'Pemerintah',spbu:'Pengusaha'};
const TAG={umkmP:'umkm',cafeS:'cafe',umkm:'umkm',cafeP:'cafe',pkl:'pkl',pasar:'wilayah',ikan:'wilayah',loak:'wilayah',terminal:'wilayah',club:'hiburan',karaoke:'hiburan',cafe:'cafe',bank:'bank',spbu:'spbu'};
const INFO={umkm:'Usaha kecil warga. Hidupnya dari pelanggan sekitar SPBU.',pkl:'Pedagang kaki lima. Jualan dari pagi sampai malam.',wilayah:'Wilayah setoran. Siapa pegang, dia narik uang keamanan.',hiburan:'Bisnis malam. Pemasukan besar, rawan kebijakan.',cafe:'Tempat orang ketemu diam-diam. Kadang Si Pembisik nongkrong di sini.',bank:'Tabungan aman dari maling, tapi bisa dilacak aparat.',spbu:'Pom bensin. Solar subsidi gampang "bocor" ke tangan yang salah.'};
const PAD={sawah:'#9a7a52',ladang:'#a88a5e',kandang:'#b9a57c',elit:'#8cbd52',dinas:'#8cbd52',kum:'#c4ab84',pasar:'#d4c29c',loak:'#c9b48e',ikan:'#d8c7a0',gov:'#e2d9c2',kantor:'#e2d9c2',polres:'#e2d9c2',pabrik:'#bdb6a8',mess:'#c9c1b1',galian:'#cdb586',tpu:'#a8b07c',spbu:'#d9d6cf',terminal:'#cfc8bc',gudang:'#c9bfae',masjid:'#e6dfcd',sekolah:'#c7cf9c',men:'#d6ccb0'};
const NOPAD=new Set(['terminal','parkM','parkT','puing','pijat','kuliner','futsal','kafetaria','padel','parkir','billboard','gerbang','umkmP','sewaBoat','park','lapak','pkl','cafeP','cafeS','deret']);const PENS=[];
function mk(kind,name,x0,z0,w,d,o={}){const tlr=kind==='spbu'?RECTS.filter(r=>r.tl):[];tlr.forEach(r=>RECTS.splice(RECTS.indexOf(r),1));try{return mk0(kind,name,x0,z0,w,d,o)}finally{RECTS.push(...tlr)}}
function mk0(kind,name,x0,z0,w,d,o={}){let Rc;if(o.at)Rc=mkRect(o.at[0],o.at[1],w+.8,d+.8,o.ry||0);else{Rc=siteRect(x0,z0,w+(o.pad||0),d+(o.pad||0),o.beach,o.faceC?(x,z)=>Math.atan2(RC[0]-x,RC[1]-z):null);if(!Rc){Rc=mkRect(x0,z0,w+.8,d+.8,faceRoad(x0,z0));Rc.bad=1}RECTS.push(Rc)}
  const b=Object.assign({id:BID++,kind,name,x:Rc.x,z:Rc.z,w,d,owner:OWN[kind]||'Warga',own0:OWN[kind]||'Warga',status:'Legal',tag:TAG[kind]||null},o);
  b.ry=o.ry!==undefined?o.ry:Rc.ry;b.R=Rc;B.push(b);return b}
const C=['Kopi Senja','Warkop Bang Jali','Cafe Lontar','Kedai Pojok','Kopi Tepi Laut','(lahan showroom)','Warkop 24 Jam'];
mk('park','Alun-alun Kota',RC[0],RC[1],8.6,8.6,{at:RC,ry:0});placed.push([RC[0],RC[1],RR+1]);
const U=[
 // 1. pusat pemerintahan: cincin alun-alun, semua menghadap alun-alun
 ['kantor','Kantor Bupati',31,17.5,6.4,3.6,{faceC:1}],['gov','Gedung DPRD',16.5,17.5,4.2,4.2,{c:'#f1ece0',rc:'#4c5d6e',faceC:1}],
 ['masjid','Masjid Agung',16.5,34.5,3.6,3.6,{faceC:1}],['gereja','Gereja Bethel',31.5,34.5,2.4,3,{faceC:1}],
 ['gov','Pengadilan Negeri',29,12,2.4,2.8,{c:'#e6e0d2',rc:'#5b5148',faceC:1}],['gov','Kejaksaan Negeri',19.5,12,2.4,2.8,{c:'#efe7d4',rc:'#6e4f3c',faceC:1}],
 ['gov','Kompleks Dinas Kota',8.5,17,2.4,6,{c:'#e8dfca',rc:'#7a5a45'}],['gov','Markas Satpol PP',9,12,2.4,1.8,{c:'#d6d8c2',rc:'#56624a'}],['gov','Kantor Kelurahan',10,22,2.4,1.8,{c:'#efe3c6',rc:'#8c5a43'}],
 ['ruko','Deretan Ruko Pecinan',30.5,39.5,7,2.4,{nearR:4}],['bank','Bank Tanjung',27.5,30.5,3,2.6,{road:1}],['gov','Kantor Koran Kabar Tanjung',-3,35,2,2.6,{c:'#e0d6c4',rc:'#333333',r:'flat'}],['pos','Pos Polisi Alun-alun',28.5,30.5,1.3,1.3],
 // 2. kawasan aparat
 ['polres','Polres Tanjung Sari',42,16.5,4.6,4],['damkar','Damkar Pos 2',42,10.5,4,4.6,{road:1}],['pos','Pos Polisi Pelabuhan',41,23,1.3,1.3],
 // 3. pelabuhan & industri (pesisir utara)
 ['pabrik','PT Tekstil Sinar Jaya',12,-14,6.8,5.6],['mess','Mess Buruh',21,-13.5,2.8,5],['gov','Kantor Serikat Buruh',3,-12,2.6,2,{c:'#e4b96a',rc:'#8c5a43'}],
 ['gudang','Gudang Pelabuhan A',36,-13,3.6,4.2],['gudang','Gedung Tua',42,-12,3.2,3,{c:'#7f7a70'}],['spbu','SPBU Gerbang Utara',28.5,-13.5,6,5],
 ['gudang','Gudang Pelabuhan B',42,37.5,3.6,2.2,{c:'#8d8f86'}],['show','Showroom Mobil Jaya',41.5,30.5,2.8,3,{road:1}],['puskes','Puskesmas Pabrik',-3,-12,2.4,1.7],
 ['ikan','Pasar Ikan Tanjung',51.5,18,5,3.6,{beach:1}],['cafe',C[4],51.5,30,2.2,1.8,{beach:1}],
 // 5. kawasan elit
 ['dinas','Rumah Dinas Bupati',14,-1,5,2.8],['dinas','Rumah Dinas Kapolres',20,3.5,3,3],['hotel','Apartement Samudera',8,-3.5,3.4,3.2,{road:1}],
 ['club','Club Neon Biru',0,3.5,3,2.8,{road:1}],['karaoke','Karaoke Bintang Malam',-5,-3,3,2.4],['cafe','Restoran Bu Tini',8,3.5,2.4,1.8],['cafe',C[0],20,-4,2.6,2],
 // jalan utama & ekonomi
 ['spbu','SPBU Jalan Utama',10,30,6,5,{road:1}],['cafe',C[2],13,37,1.6,1.8],['cafe',C[3],40.5,27.5,1.6,1.6],['cafe',C[5],27,46,1.6,1.4],
 ['sekolah','SMA Negeri 1',-3,17,6.4,2.6],['puskes','Puskesmas Kota',-3,22.5,2.6,2],
 // 4. pasar & kampung
 ['pasar','Pasar Sembako Sukamaju',10,47,5.8,3.8,{road:1}],['loak','Pasar Loak Kali Mati',14,57.5,6.4,3.4],['ormas','Markas Ormas Garda Kampung',8,46,2.6,1.6],
 ['warnet','Warnet Gamer (markas buzzer)',20,57.5,2.4,1.5],['puskes','Puskesmas Selatan',7.5,57.5,2.2,1.6],['damkar','Damkar Pos 1',19,46,4,4.6,{road:1}],
 ['terminal','Terminal Bus',30,57,6.2,4],['ojek','Pangkalan Ojek',27,52.5,2,1.4],['rs','RSUD Tanjung Sari',33,45.5,6,3.6],['rss','RS Swasta Medika',40,56,6,3],
 ['pos','Pos Polisi Selatan',21,52,1.3,1.3],['cafe',C[6],36,52.5,2.4,1.8],['cafe',C[1],43,47,2.8,2],
 // 6. pinggiran
 ['tpu','TPU Kampung Bawah',-18,54,7,6.6]];
U.push(['sewaBoat','Sewa Speed Boat Ombak',coastX(35)+4,35,2.4,1.8,{beach:1}],['syahbandar','Kantor Syahbandar',coastX(21)+3.2,20,2.4,1.8,{beach:1}]);U.push(['cafeP','Kafe Pantai Senja (24 jam)',51.6,40,2.8,2.2,{beach:1}],['cafeP','Warung Pantai Ombak (24 jam)',51.6,6,2.8,2.2,{beach:1}]);
function alongRoad(kind,name,w,d,nx,nz,o={}){const cands=[],off=2.05+d/2+.5;EDGES.forEach(e=>{if(e.out)return;const[L,Rr]=sides(e.pts,2*off);e.pts.forEach((c,i)=>{if(i<4||i>e.pts.length-5||i%2)return;for(const p of[L[i],Rr[i]]){const dd=Math.hypot(p[0]-nx,p[1]-nz);if(dd<16)cands.push([dd,p,c])}})});
  cands.sort((a,b)=>a[0]-b[0]);for(const[,p,c]of cands){const ry=Math.atan2(c[0]-p[0],c[1]-p[1]),Rr=mkRect(p[0],p[1],w+.8,d+.8,ry);if(okPt(p[0],p[1],o.beach,1)&&validRect(Rr,o.beach)){RECTS.push(Rr);return mk(kind,name,p[0],p[1],w,d,Object.assign({},o,{at:[p[0],p[1]],ry}))}}return mk(kind,name,nx,nz,w,d,o)}
function nearMk(kind,name,x0,z0,w,d,mr,o={}){for(let r=0;r<=mr;r+=.5){const n=r?Math.ceil(r*3):1;for(let i=0;i<n;i++){const a=i/n*6.283,x=x0+Math.cos(a)*r,z=z0+Math.sin(a)*r,ry=faceRoad(x,z),Rr=mkRect(x,z,w+.8,d+.8,ry);if(okPt(x,z,false,1)&&validRect(Rr)){RECTS.push(Rr);return mk(kind,name,x,z,w,d,Object.assign({},o,{at:[x,z],ry}))}}}return mk(kind,name,x0,z0,w,d,o)}
function pushBack(b,dist){const i=RECTS.indexOf(b.R);if(i<0)return;RECTS.splice(i,1);for(let t=dist;t>0;t-=.2){const x=b.x-Math.sin(b.ry||0)*t,z=b.z-Math.cos(b.ry||0)*t,Rr=mkRect(x,z,b.w+.8,b.d+.8,b.ry||0);if(validRect(Rr)){RECTS.push(Rr);b.R=Rr;b.x=x;b.z=z;return}}RECTS.push(b.R)}
const named={};U.forEach(([k,n,x,z,w,d,o])=>{named[n]=o&&o.road?alongRoad(k,n,w,d,x,z,o):o&&o.nearR?nearMk(k,n,x,z,w,d,o.nearR,o):mk(k,n,x,z,w,d,o||{});if(o&&o.back)pushBack(named[n],o.back);if(n==='Polres Tanjung Sari')rutanBy()});
function rutanBy(){const pr=named['Polres Tanjung Sari'],f=pr.ry||0;for(const[bx,bz]of[[0,-1],[1,-.6],[-1,-.6],[1,0],[-1,0]])for(const off of[.4,1,1.8]){if(named['Rutan Kelas II'])break;const lx=bx*(pr.w/2+1.7+off),lz=bz*(pr.d/2+1.4+off),x=pr.x+Math.cos(f)*lx+Math.sin(f)*lz,z=pr.z-Math.sin(f)*lx+Math.cos(f)*lz,Rr=mkRect(x,z,4.2,2.8,f);
  if(validRect(Rr)){RECTS.push(Rr);named['Rutan Kelas II']=mk('rutan','Rutan Kelas II',x,z,3.4,2,{at:[x,z],ry:f})}}if(!named['Rutan Kelas II'])named['Rutan Kelas II']=mk('rutan','Rutan Kelas II',pr.x+Math.cos(f)*(pr.w/2+2.4),pr.z-Math.sin(f)*(pr.w/2+2.4),3.4,2)}
const galian=mk('galian','Galian Pasir',-18,12,7,7);
const ps=named['Pasar Sembako Sukamaju'];
for(let i=0;i<3;i++)mk('lapak','Lapak PKL '+(i+1),ps.x-3.5+i*1.5,ps.z+3.5,.9,.6);
{const sp=named['SPBU Jalan Utama'],U2=[['laundry','Laundry Kiloan Bu Ani'],['fotokopi','Fotokopi & ATK Sinar'],['bengkel','Bengkel Motor Jaya'],['pangkas','Pangkas Rambut Madura'],['pulsa','Konter Pulsa Ceria'],['kopi','Warung Kopi Rakyat'],['kelontong','Toko Kelontong Berkah']];
  U2.forEach(([v,n],i)=>{const a=i/U2.length*6.283;mk('umkm',n,sp.x+Math.cos(a)*6,sp.z+Math.sin(a)*6,2.1,1.7,{v})});
  const kp=B.find(b=>b.name==='Konter Pulsa Ceria'),tp=named['TPU Kampung Bawah'];
  [['kopi','Warung Nasi Padang'],['bengkel','Servis HP & Elektronik'],['kelontong','Toko Bangunan Maju'],['pulsa','Apotek Rakyat']].forEach(([v,n],i)=>{if(kp)mk('umkm',n,kp.x+Math.cos(i*1.6)*4,kp.z+Math.sin(i*1.6)*4,2,1.6,{v})});
  [['kelontong','Toko Bunga Ziarah'],['kopi','Warung Soto Pak Min'],['jahit','Ukir Batu Nisan'],['laundry','Isi Ulang Air Galon'],['jahit','Jahit & Permak Bu Tini']].forEach(([v,n],i)=>{const ub=i===4&&B.find(b=>b.name==='Ukir Batu Nisan');if(ub){for(const o of[2.6,-2.6,5.2,-5.2]){const x=ub.x+Math.cos(ub.ry||0)*o,z=ub.z-Math.sin(ub.ry||0)*o;if(okPt(x,z,false,1.2)){mk('umkm',n,x,z,2,1.6,{v,at:[x,z],ry:ub.ry});return}}}mk('umkm',n,tp.x+Math.cos(i*1.6+.5)*7,tp.z+Math.sin(i*1.6+.5)*7,2,1.6,{v})});
  [['kelapa','Es Kelapa Muda Pak Ucok',11.5],['jagung','Jagung Bakar Bu Ratna',3],['ban','Sewa Ban & Tikar',9],['souvenir','Souvenir Kerang',14],['seafood','Seafood Bakar Tanjung',29],['kelapa','Kelapa Muda Pantai',43]]
    .forEach(([v,n,z])=>mk('umkmP',n,coastX(z)+3.8,z,1.8,1.5,{beach:1,v}));
  let best=null,bv=1e9;RIV.forEach((p,i)=>{if(i<4||i>RIV.length-5||p[0]<4||p[0]>40)return;if(gd(RG,p[0],p[1],8)<5.5)return;const d=Math.hypot(p[0]-sp.x,p[1]-sp.z);if(d<bv){bv=d;best=i}});
  if(best!==null){const p=RIV[best],q=RIV[best+1],ry=Math.atan2(q[0]-p[0],q[1]-p[1])+Math.PI/2,R=mkRect(p[0],p[1],6.2,3.4,ry);RECTS.push(R);mk('cafeS','Kafe Apung Kali Mati',p[0],p[1],5.8,3,{at:[p[0],p[1]],ry})}}
const zone=(n,kind,label,x1,x2,z1,z2,w,d)=>{let ok=0;for(let i=0;i<n*5&&ok<n;i++){const R=siteRect(x1+rnd()*(x2-x1),z1+rnd()*(z2-z1),w,d);if(!R)continue;RECTS.push(R);mk(kind,label+' '+(B.filter(b=>b.kind===kind).length+1),R.x,R.z,w,d,{at:[R.x,R.z],ry:R.ry});ok++}};
zone(6,'elit','Rumah Elit',-9,23,-7,7,3,3);
zone(5,'men','Rumah Warga',-9,3,9,41,2.6,2.6);zone(3,'men','Rumah Warga',-9,3,43,61,2.6,2.6);
function rowAlong(v,label,e,i0,side,n,uw,ud){const units=[],step=Math.max(2,Math.round(uw/.5)),[Lf,Rf]=sides(e.pts,2*(2.05+ud/2+.35));
  for(let k=0;k<n;k++){const i=i0+k*step;if(i>=e.pts.length-6)break;const p=side>0?Lf[i]:Rf[i],c=e.pts[i],ry=Math.atan2(c[0]-p[0],c[1]-p[1]),R=mkRect(p[0],p[1],uw+.02,ud+.4,ry);
    if(!validRect(R)||units.some(u=>Math.hypot(u.x-p[0],u.z-p[1])<uw*.8))break;units.push({x:p[0],z:p[1],ry,R})}
  if(units.length<3)return 0;units.forEach(u=>RECTS.push(u.R));const cx=units.reduce((t,u)=>t+u.x,0)/units.length,cz=units.reduce((t,u)=>t+u.z,0)/units.length;
  mk('deret',label,cx,cz,uw*units.length,ud,{at:[cx,cz],ry:0,v,uw,ud,units:units.map(u=>({x:u.x-cx,z:u.z-cz,ry:u.ry}))});return units.length}
{let rows=0;const plan=['rumah','ruko','rumah','rumah','ruko','rumah'];for(const e of EDGES){if(rows>=6)break;if(/R[NESW]/.test(e.a+'-'+e.b)||e.out||e.pts.some(p=>Math.hypot(p[0]-RC[0],p[1]-RC[1])<15))continue;
  for(const sd of[1,-1]){if(rows>=6)break;for(let i0=10;i0<e.pts.length-30&&rows<6;i0+=8){const v=plan[rows],got=rowAlong(v,v==='ruko'?'Deretan Ruko '+(rows+1):'Rumah Deret '+(rows+1),e,i0,sd,v==='ruko'?6:5,v==='ruko'?1.75:1.85,v==='ruko'?2.3:2.5);if(got){rows++;i0+=got*4+10}}}}}
zone(6,'kum','Rumah Kampung',5,23,43,61,1.6,1.6);zone(4,'kum','Rumah Kampung',25,43,51,61,1.6,1.6);zone(3,'kum','Rumah Nelayan',38,44,43,50,1.6,1.6);

function build(b){if(b.gone){b.g=new THREE.Group();b.top=0;return}const g=new THREE.Group(),{w,d}=b;let top=2.5;const c3=['#e9c9a0','#cfe0d0','#ead3dc','#f0dc9c','#c9d8e6','#e3d2b8'];
if(!NOPAD.has(b.kind)&&b.kind!=='galian'&&!(b.kind==='kandang'&&/Domba/.test(b.name))&&!b.lot)box(g,w+.8,.1,d+.8,b.padC||PAD[b.kind]||'#d6ccb0',0,-.12,0,{cs:false});
switch(b.kind){
case'elit':{/* rumah elit lebar 2 lantai, GARASI di lantai bawah sisi kanan (pintu gulung b.garasi.door, dianimasikan 41-garasi-elit.js) */
  const c=pick(['#f6f1e7','#efe4cf','#f3ead9','#e9eef0']),H=3.9,F=1.95,gw=1.5,gh=1.15,gx=w/2-.3-gw/2,IN='#3d3833',x0=gx-gw/2,x1=gx+gw/2;
  box(g,w,H-F,d,c,0,F,0);box(g,x0+w/2,F,d,c,(x0-w/2)/2,0,0);box(g,w/2-x1,F,d,c,(w/2+x1)/2,0,0);box(g,gw,F-gh,d,c,gx,gh,0);box(g,gw,gh,.1,c,gx,0,-d/2+.05);
  /* list bawah keliling, terputus di bukaan garasi */
  box(g,x0+w/2+.02,.3,d+.04,'#cfc6b6',(x0-w/2)/2-.01,0,0,{edge:false,cs:false});box(g,w/2-x1+.02,.3,d+.04,'#cfc6b6',(w/2+x1)/2+.01,0,0,{edge:false,cs:false});box(g,gw,.3,.06,'#cfc6b6',gx,0,-d/2-.01,{edge:false,cs:false});
  /* ruang garasi: dinding dalam gelap, lantai semen, bingkai bukaan */
  box(g,gw-.02,.02,d-.12,IN,gx,gh-.03,.04,{edge:false,cs:false});box(g,gw-.02,gh,.02,IN,gx,0,-d/2+.11,{edge:false,cs:false});
  for(const s of[-1,1])box(g,.02,gh,d-.12,IN,gx+s*(gw/2-.01),0,.04,{edge:false,cs:false});box(g,gw-.02,.012,d-.12,'#8f8a82',gx,0,.04,{edge:false,cs:false});
  box(g,gw+.16,.1,.06,'#e2dacb',gx,gh,d/2+.02,{edge:false,cs:false});for(const s of[-1,1])box(g,.08,gh,.06,'#e2dacb',gx+s*(gw/2+.04),0,d/2+.02,{edge:false,cs:false});
  /* pintu gulung: grup berporos di atas bukaan; scale.y mengecil = tergulung naik */
  {const dg=new THREE.Group();dg.position.set(gx,gh,d/2-.02);g.add(dg);box(dg,gw,gh,.04,'#d6d3cc',0,-gh,0,{edge:false});for(let i=1;i<10;i++)box(dg,gw,.012,.05,'#a9a59d',0,-gh+i*gh/10,0,{edge:false,cs:false});box(dg,.26,.035,.06,'#5f5b55',0,-gh+.1,0,{edge:false,cs:false});
    /* material salinan: texify() hanya mengganti material bersama dari cache M(), jadi pintu tetap polos seperti pintu besi */
    if(!window.GRDM)window.GRDM={};dg.traverse(o=>{o.userData.keep=1;if(o.isMesh&&o.material&&!o.material.isLineBasicMaterial&&o.material.type==='MeshToonMaterial'){const k=o.material.color.getHexString();o.material=GRDM[k]||(GRDM[k]=o.material.clone())}});b.garasi={x:gx,w:gw,h:gh,door:dg}}
  /* jalan masuk aspal dari garasi ke luar pagar */
  box(g,gw+.1,.03,.95,'#7b766f',gx,-.115,d/2+.47,{edge:false,cs:false});
  hip(g,w,d,H,pick(['#b8553a','#5e4636','#4c5d6e']),1.4);{const u=new THREE.Group();u.position.y=F;u.rotation.y=Math.PI;g.add(u);win(u,w,d,F,1,false)}
  /* depan lantai atas: jendela kiri & kanan, pintu balkon di tengah */
  for(const s2 of[-1,1]){const x=s2*(w/2-.72),y=F+F/2-.28;box(g,.6,.7,.04,'#f4efe4',x,y-.07,d/2+.02,{edge:false,cs:false});box(g,.46,.54,.05,'#566e7c',x,y,d/2+.035,{edge:false,cs:false});box(g,.04,.54,.06,'#f4efe4',x,y,d/2+.04,{edge:false,cs:false});box(g,.46,.04,.06,'#f4efe4',x,y+.27,d/2+.04,{edge:false,cs:false});box(g,.7,.05,.14,'#d9d1c2',x,y-.1,d/2+.07,{edge:false,cs:false})}
  {const bd=new THREE.Group();bd.position.y=2.04;g.add(bd);door(bd,d,'#6b4a35',0);box(bd,.5,.4,.07,'#566e7c',0,.42,d/2+.05,{edge:false,cs:false})}
  door(g,d,'#6b4a35',-w/2+.75);
  box(g,w*.72,.12,.7,c,0,1.92,d/2+.35);for(let i=0;i<7;i++)box(g,.04,.42,.04,'#2b2420',-w*.34+i*w*.68/6,2.04,d/2+.66,{edge:false,cs:false});box(g,w*.72,.04,.05,'#2b2420',0,2.46,d/2+.66,{edge:false,cs:false});
  /* pagar depan tinggi: bukaan lebar di depan garasi + pintu kecil di depan pintu rumah */
  {const fh=.9,fz=d/2+.6,L=w+1.2,n=Math.ceil(L/.35),gap=x=>Math.abs(x-gx)<.95||Math.abs(x-(-w/2+.75))<.45;for(let i=0;i<=n;i++){const x=-L/2+i*L/n;if(gap(x))continue;box(g,.05,fh,.05,'#2b2420',x,0,fz,{edge:false,cs:false})}
    const runs=[];let st=null;for(let i=0;i<=200;i++){const x=-L/2+i*L/200,o=!gap(x);if(o&&st===null)st=x;if((!o||i===200)&&st!==null){runs.push([st,x]);st=null}}
    for(const[a2,b2]of runs)if(b2-a2>.1)for(const y of[fh-.08,.12])box(g,b2-a2,.05,.05,'#2b2420',(a2+b2)/2,y,fz,{edge:false,cs:false})}
  {const a=new THREE.Group();a.position.set(-w/2-.12,0,-d*.15);a.rotation.y=-Math.PI/2;g.add(a);ac(a,0,2.7,0)}if(rnd()<.6)glowBox(g,.7,.04,1.5,'#7fd0e0',-(w/2+.25),-.03,0);top=5.3;break}
case'dinas':{box(g,w,2.6,d,'#f6f3ea',0,0,0);for(let i=0;i<4;i++)box(g,.22,2.4,.22,'#ffffff',-w/2+.6+i*(w-1.2)/3,0,d/2+.35);box(g,w,.2,.9,'#f6f3ea',0,2.4,d/2+.35);hip(g,w,d,2.6,'#5e4636',1.5);win(g,w,d,2.6,1);top=4.1;break}
case'men':{const h=2.1,c=pick(c3);box(g,w,h,d,c,0,0,0);box(g,w+.03,.35,d+.03,pick(['#cfc6b6','#b9ad9a']),0,0,0,{edge:false,cs:false});
  gable(g,w,d,h,pick(['#a9503a','#8c5a43','#b8673f','#9a4a36']));const gb0=GANGB;if(b.gang)GANGB=1;win(g,w,d,h,1);door(g,d,pick(['#5a4030','#3f6e75','#8c4a3a']),-w*.3);const gbk=GANGB;GANGB=gb0;if(gbk){const bg=new THREE.Group();bg.rotation.y=Math.PI;g.add(bg);door(bg,d,pick(['#6d5a48','#3f6e75','#8c4a3a','#4a5c68']),.55)}
  box(g,w*.82,.08,.8,pick(['#a9503a','#8c5a43','#6f7a80']),0,h-.12,d/2+.4);box(g,.08,h-.12,.08,'#efe9dc',-w*.38,0,d/2+.72,{edge:false});box(g,.08,h-.12,.08,'#efe9dc',w*.38,0,d/2+.72,{edge:false});
  fence(g,w,d,pick(['#efe9dc','#3f6e75','#2b2420','#c9a46b']));if(rnd()<.55)tandon(g,-w/4,h+.05,-d/4);if(rnd()<.4)dish(g,w/3,h+.2,-d/5);if(rnd()<.6)pot(g,w*.3,d/2+.45);top=3.4;break}
case'kum':{const h=1.15+rnd()*.3;box(g,w,h,d,pick(['#b9a88d','#a8b1a5','#c4a07e','#9fb0b8','#b59b8b']),0,0,0);
  box(g,w*.42,h*.5,.03,pick(['#8a7a66','#9fb0b8','#c9a46b','#7d8a8f']),w*.2,h*.3,d/2+.02,{edge:false,cs:false});
  add(BX(w+.35,.06,d+.35),pick(['#8f9aa0','#a0643c','#7d8a8f','#9b7b5a']),g,0,h+.15,0,{rx:.13});for(let i=0;i<5;i++)add(BX(.04,.05,d+.35),'#6f7a80',g,-w/2+.08+i*(w-.16)/4,h+.2,0,{rx:.13,edge:false,cs:false});
  door(g,d,'#4a3b30',-w*.2);box(g,.35,.3,.04,'#3a3532',w*.22,h*.55,d/2+.03,{edge:false,cs:false});
  if(rnd()<.65){for(const sg of[-1,1])add(CYL(.03,.03,1.1,4),'#6d5a48',g,sg*(w/2+.3),.55,d/2+.4,{edge:false});box(g,w+.6,.015,.015,'#555555',0,1.05,d/2+.4,{edge:false,cs:false});
    for(let i=0;i<4;i++)box(g,.22,.3,.02,pick(['#c2412f','#3f7fb5','#e3b23c','#f6efe1','#8a5cc2']),-w/2+.15+i*w/3.4,.72,d/2+.4,{edge:false})}
  if(rnd()<.5)add(CYL(.15,.15,.4,8),'#3f7fb5',g,w/2+.25,.2,-d/4,{edge:false});if(rnd()<.3)tandon(g,0,h+.25,-d/4);top=h+.7;break}
case'kantor':{plang(g,w,d,'#5e4636');for(const x of[-1.6,1.6])pot(g,x,d/2+1.1);box(g,2.2,.12,.5,'#e2dccd',0,0,d/2+1);box(g,w,3,d,'#f3efe5',0,0,0);for(let i=0;i<6;i++)box(g,.26,2.8,.26,'#ffffff',-w/2+.5+i*(w-1)/5,0,d/2+.45);box(g,w,.25,1.1,'#f3efe5',0,2.8,d/2+.45);hip(g,w,d,3,'#5e4636',1.8);win(g,w,d,3,2);
  add(CYL(.05,.05,5,6),'#ddd',g,0,2.5,d/2+2,{edge:false});box(g,1.1,.34,.04,'#d0342c',.55,4.3,d/2+2,{edge:false});box(g,1.1,.34,.04,'#ffffff',.55,3.96,d/2+2,{edge:false});top=5;break}
case'gov':if(b.satG){/* Markas Satpol PP + garasi mobil dinas (pintu gulung) di sisi kanan; b.garasi dipakai 45-sawah.js */
  const w0=b.w0,ga=b.satG,S1=b.satS||1,cx=S1*(w/2-ga/2),gw=1.6,gh=1.25,H=1.75,c=b.c||'#ebe3d1',rc=b.rc||'#56624a',o=new THREE.Group();o.position.x=-S1*(w/2-w0/2);g.add(o);
  box(o,w0,2.6,d,c,0,0,0);box(o,w0+.04,.3,d+.04,'#cfc6b6',0,0,0,{edge:false,cs:false});hip(o,w0,d,2.6,rc,1.3);win(o,w0,d,2.6,2);door(o,d);plang(o,w0,d,rc);
  const pw=(ga-gw)/2;box(g,.14,H,d,c,S1*(w/2-.07),0,0);box(g,ga,H,.14,c,cx,0,-d/2+.07);box(g,ga+.14,.14,d+.12,rc,cx,H,0);
  box(g,pw,gh,.14,c,S1*(w/2-ga+pw/2),0,d/2-.07);box(g,pw,gh,.14,c,S1*(w/2-pw/2),0,d/2-.07);box(g,ga,H-gh,.14,c,cx,gh,d/2-.07);box(g,ga,.08,.02,'#e8692c',cx,gh+.14,d/2+.005,{edge:false,cs:false});
  box(g,ga-.2,.025,d-.25,'#8f8a82',cx,0,0,{edge:false,cs:false});box(g,ga-.3,H-.06,.02,'#4a4540',cx,0,-d/2+.15,{edge:false,cs:false});box(g,.02,H-.06,d-.3,'#4a4540',S1*(w/2-.15),0,0,{edge:false,cs:false});box(g,.02,H-.06,d-.3,'#4a4540',S1*(w/2-ga+.02),0,0,{edge:false,cs:false});
  box(g,gw+.1,.03,1.2,'#5d5a56',cx,-.115,d/2+.6,{edge:false,cs:false});
  {const dg=new THREE.Group();dg.position.set(cx,gh,d/2-.02);g.add(dg);box(dg,gw,gh,.04,'#d6d3cc',0,-gh,0,{edge:false});for(let i=1;i<10;i++)box(dg,gw,.012,.05,'#a9a59d',0,-gh+i*gh/10,0,{edge:false,cs:false});
    if(!window.GRDM)window.GRDM={};dg.traverse(q=>{q.userData.keep=1;if(q.isMesh&&q.material&&q.material.type==='MeshToonMaterial'){const k=q.material.color.getHexString();q.material=GRDM[k]||(GRDM[k]=q.material.clone())}});b.garasi={x:cx,w:gw,h:gh,door:dg}}
  top=4;break}{box(g,w,2.6,d,b.c||'#ebe3d1',0,0,0);box(g,w+.04,.3,d+.04,'#cfc6b6',0,0,0,{edge:false,cs:false});(b.r==='flat'?flat:hip)(g,w,d,2.6,b.rc||'#7a5a45',1.3);win(g,w,d,2.6,2);door(g,d);plang(g,w,d,b.rc||'#34548a');pot(g,.65,d/2+.45);ac(g,w/2+.12,1.7,0);top=4;break}
case'polres':{/* Polres (desain garasi, ukuran tetap): kiri kantor 2 lantai + pintu utama berkanopi, kanan garasi mobil patroli berpintu gulung
   (b.garDoor: grup terpisah tidak di-merge, digulung naik lewat garasi() di 10-kriminal.js), pita biru polisi, papan POLRES TANJUNG SARI */
  const WH='#f3f1ec',BL='#2b3f6b',GY='#a9a59e',H=2.5,NI={edge:false,cs:false},fz=d/2,gx=w/4+.05,gw=1.5,gh=1.15,ex=-1.0;
  {const L=w+1.2,n=Math.ceil(L/.35),z=fz+.6;for(let i=0;i<=n;i++){const x=-L/2+i*L/n;if(Math.abs(x-ex)<.55||Math.abs(x-gx)<1)continue;box(g,.05,.5,.05,'#8a8379',x,0,z,NI)}}
  box(g,w+.5,.08,d+.5,'#cfcac2',0,0,0,NI);box(g,w,H,d,WH,0,.08,0);box(g,w+.12,.14,d+.12,WH,0,H+.08,0);box(g,w+.14,.08,d+.14,BL,0,1.32,0,{edge:false});
  {const q=new THREE.Group();q.rotation.y=Math.PI;g.add(q);win(q,w,d,H*.9,2,false)}/* jendela belakang */
  for(const x of[-1.75,-.55,.65,1.75]){box(g,.6,.55,.04,'#f4efe4',x,1.62,fz+.02,NI);box(g,.46,.42,.05,'#566e7c',x,1.68,fz+.035,NI)}
  box(g,.5,.6,.04,'#f4efe4',-1.95,.45,fz+.02,NI);box(g,.38,.48,.05,'#566e7c',-1.95,.51,fz+.035,NI);
  /* pintu utama kantor (kiri) */
  box(g,.95,1.22,.35,'#ece9e2',ex,.08,fz+.12);box(g,.56,.95,.04,'#3a3532',ex,.08,fz+.3,NI);box(g,.24,.88,.05,'#4f78a8',ex-.13,.1,fz+.32,NI);box(g,.24,.88,.05,'#4f78a8',ex+.13,.1,fz+.32,NI);
  box(g,1.25,.07,.75,BL,ex,1.33,fz+.42,{edge:false});for(const sx of[-1,1])box(g,.06,1.25,.06,'#3a3532',ex+sx*.55,.08,fz+.74,{edge:false});
  add(CYL(.14,.14,.04,14),'#c9b26a',g,ex,1.52,fz+.03,{rx:Math.PI/2,edge:false});add(CYL(.09,.09,.05,10),'#e9e3cf',g,ex,1.52,fz+.04,{rx:Math.PI/2,edge:false,cs:false});
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(2.1,.3),new THREE.MeshBasicMaterial({map:signTex('POLRES TANJUNG SARI',BL)}));m.position.set(-1.15,2.32,fz+.03);g.add(m)}
  /* garasi (kanan): kusen, ruang dalam gelap, kotak gulungan, pintu gulung bersirip */
  for(const sx of[-1,1])box(g,.08,gh+.1,.06,GY,gx+sx*(gw/2+.04),.08,fz+.03,NI);
  box(g,gw,gh,.02,'#1d1f24',gx,.08,fz+.008,NI);box(g,gw+.16,.17,.14,'#cfd3d8',gx,gh+.1,fz+.07);
  {const dr=new THREE.Group();dr.position.set(gx,.08+gh,fz+.03);g.add(dr);const n=8;for(let i=0;i<n;i++)add(BX(gw-.02,gh/n-.012,.025),i%2?'#c9ced4':'#b7bec6',dr,0,-(i+.5)*gh/n,0,{edge:false});
    add(BX(gw-.02,.05,.035),'#4a4f57',dr,0,-gh+.03,0,{edge:false});dr.userData.keepTree=1;dr.userData.k=0;b.garDoor=dr}
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(.9,.16),new THREE.MeshBasicMaterial({map:signTex('GARASI',BL)}));m.position.set(gx,1.5,fz+.03);g.add(m)}
  box(g,gw+.3,.085,1.25,'#c4bfb7',gx,0,fz+.62,NI);/* jalur masuk garasi */
  for(let k=0;k<3;k++)add(new THREE.IcosahedronGeometry(.17,1),'#5d6b4f',g,-2.05+k*.2,.22,fz+.32,{edge:false});
  box(g,1.1,.45,.9,WH,-1.2,H+.22,-.9);add(CYL(.025,.025,1,5),'#6d6a66',g,1.6,H+.72,-1.2,{edge:false,cs:false});
  top=H+.7;break}
case'pos':{/* pos polisi: kabin putih bergaris biru diagonal, teras terbuka dengan meja jaga, atap biru bertuliskan POS POLISI, alas berlis catur */
  const BL='#2c4f9e',WH='#f4f2ec',NI={edge:false,cs:false};
  const stripe=(()=>{const k='__posStripe';if(GC[k])return GC[k];const cv=document.createElement('canvas');cv.width=128;cv.height=64;const c=cv.getContext('2d');c.fillStyle=WH;c.fillRect(0,0,128,64);c.fillStyle=BL;
    for(let x=-64;x<160;x+=24){c.beginPath();c.moveTo(x,64);c.lineTo(x+12,64);c.lineTo(x+76,0);c.lineTo(x+64,0);c.fill()}const tx=new THREE.CanvasTexture(cv);tx.wrapS=THREE.RepeatWrapping;return GC[k]=tx})();
  const sp=(p,W,H,x,y,z,ry,rep=1)=>{const tx=stripe.clone();tx.needsUpdate=true;tx.repeat.set(rep,1);const m=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshLambertMaterial({map:tx}));m.position.set(x,y,z);m.rotation.y=ry;p.add(m);return m};
  const PW=w+.55,PD=d+.35;box(g,PW,.1,PD,'#8d8a84',0,0,0);box(g,PW-.12,.03,PD-.12,'#cfcac2',0,.1,0,NI);
  for(let i=0,n=Math.round(PW/.12);i<n;i++)for(const s of[-1,1])box(g,PW/n,.06,.025,i%2?'#2b2420':'#ffffff',-PW/2+(i+.5)*PW/n,.02,s*(PD/2+.012),NI);
  for(let i=0,n=Math.round(PD/.12);i<n;i++)for(const s of[-1,1])box(g,.025,.06,PD/n,i%2?'#2b2420':'#ffffff',s*(PW/2+.012),.02,-PD/2+(i+.5)*PD/n,NI);
  /* kabin di sisi kanan */
  const cw=w*.62,cx=PW/2-.08-cw/2,cd=d,H=1.35;box(g,cw,H,cd,WH,cx,.1,0);
  sp(g,cw,.5,cx,.38,cd/2+.006,0,2);sp(g,cd,.5,cx+cw/2+.006,.38,0,Math.PI/2,2);sp(g,cw,.5,cx,.38,-cd/2-.006,Math.PI,2);
  box(g,.6,.55,.03,'#3a3f46',cx,.68,cd/2+.01,{});box(g,.54,.49,.02,'#1d232b',cx,.71,cd/2+.025,NI);box(g,.03,.49,.025,'#3a3f46',cx,.71,cd/2+.03,NI);box(g,.54,.03,.025,'#3a3f46',cx,.94,cd/2+.03,NI);
  box(g,.02,.5,.5,'#3a3f46',cx+cw/2+.01,.7,-.15,{});box(g,.015,.44,.44,'#1d232b',cx+cw/2+.02,.73,-.15,NI);
  box(g,.02,1.0,.36,'#34548a',cx-cw/2-.01,.1,-.2,{});box(g,.025,.06,.04,'#e3b23c',cx-cw/2-.025,.6,-.08,NI);
  {const bd=new THREE.Group();bd.position.set(cx+cw/2+.015,1.05,.33);bd.rotation.y=Math.PI/2;g.add(bd);add(new THREE.CircleGeometry(.11,16),'#e3b23c',bd,0,0,0,{edge:false,cs:false});add(new THREE.CircleGeometry(.085,16),BL,bd,0,0,.002,{edge:false,cs:false});
    const st=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?.03:.07,a=i/10*Math.PI*2;i?st.lineTo(Math.sin(a)*r,Math.cos(a)*r):st.moveTo(0,r)}add(new THREE.ShapeGeometry(st),'#ffd34f',bd,0,0,.004,{edge:false,cs:false})}
  /* teras terbuka: 2 tiang, meja jaga bergaris berbentuk L, kursi */
  const ox=-PW/2+.1,px0=ox+.05;for(const z of[cd/2-.05,-cd/2+.05])box(g,.07,H,.07,WH,px0,.1,z);
  {const lw=cx-cw/2-px0;box(g,lw+.04,.5,.06,WH,px0+lw/2,.1,cd/2-.05);sp(g,lw+.04,.48,px0+lw/2,.36,cd/2-.015,0,1);box(g,.06,.5,cd*.55,WH,px0,.1,cd/2-cd*.275);sp(g,cd*.55,.48,px0-.035,.36,cd/2-cd*.275,-Math.PI/2,1);
    box(g,lw+.04,.03,.18,'#d9d6cf',px0+lw/2,.6,cd/2-.12,NI);/* kursi jaga = objek terpisah yang bisa digeser (79-padel-polisi) */}
  /* atap biru tebal dengan papan nama di depan & samping */
  const RW=PW+.12,RD=PD+.12;box(g,RW,.3,RD,BL,0,1.45,0);box(g,RW-.06,.03,RD-.06,'#3d63b5',0,1.75,0,NI);
  const sgn=(W,x,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(W,.24),new THREE.MeshBasicMaterial({map:signTex('POS POLISI',BL,'#ffffff')}));m.position.set(x,1.6,z);m.rotation.y=ry;g.add(m)};
  sgn(RW*.92,0,RD/2+.006,0);sgn(RD*.92,RW/2+.006,0,Math.PI/2);sgn(RD*.92,-RW/2-.006,0,-Math.PI/2);sgn(RW*.92,0,-RD/2-.006,Math.PI);
  glowBox(g,.25,.04,.25,'#fff6d8',px0+.35,1.42,0);top=2.2;break}
case'rutan':{box(g,w,2.2,d,'#9a958c',0,0,0);flat(g,w,d,2.2,'#7d786f');for(let i=0;i<3;i++)box(g,.6,.4,.06,'#3a3a3a',-1.2+i*1.2,1.4,d/2+.03,{edge:false});top=2.8;break}
case'rs':case'rss':{box(g,2.2,.12,1.2,'#f6f4ef',0,1.35,d/2+.6);box(g,2.22,.06,1.22,'#d23b2e',0,1.44,d/2+.6,{edge:false});for(const sg of[-1,1])box(g,.08,1.35,.08,'#ffffff',sg*.95,0,d/2+1.1,{edge:false});const h=b.kind==='rs'?3.4:4.2;box(g,w,h,d,b.kind==='rs'?'#f6f4ef':'#e7eef2',0,0,0);flat(g,w,d,h,b.kind==='rs'?'#d9d4c8':'#7aa3b8');win(g,w,d,h,b.kind==='rs'?2:3);
  glowBox(g,.9,.28,.06,'#d23b2e',0,h-.9,d/2+.05);glowBox(g,.28,.9,.06,'#d23b2e',0,h-1.2,d/2+.05);door(g,d,'#4d6a78');top=h+.6;break}
case'puskes':{box(g,w,1.8,d,'#e8f0e3',0,0,0);gable(g,w,d,1.8,'#3f8a5e');glowBox(g,.6,.2,.06,'#2f9e5b',0,1.1,d/2+.05);glowBox(g,.2,.6,.06,'#2f9e5b',0,.9,d/2+.05);door(g,d);top=3;break}
case'damkar':{box(g,w,3,d,'#c8463a',0,0,0);flat(g,w,d,3,'#8f2f26');box(g,1.5,2.1,.06,'#2b2420',-.95,0,d/2+.04,{edge:false});box(g,1.5,2.1,.06,'#2b2420',.95,0,d/2+.04,{edge:false});b.doors=[-.95,.95].map(x=>{const m=new THREE.Mesh(BX(1.42,2.02,.05),M('#e0d8c8'));m.position.set(x,1.01,d/2+.09);m.userData.keep=1;m.userData.y0=1.01;g.add(m);for(let k=0;k<7;k++){const l=new THREE.Mesh(BX(1.42,.02,.06),M('#a89f90'));l.position.set(0,-.85+k*.28,.005);m.add(l)}return m});box(g,w-.2,.34,.08,'#f6f4ef',0,2.45,d/2+.05,{edge:false});{const sg=new THREE.Group();sg.rotation.y=Math.PI/2;sg.position.z=.4;g.add(sg);win(sg,d-1.2,w,3,2,true)}box(g,1,5.4,1,'#c8463a',w/2-.5,0,-d/2+.5);top=5.6;break}
case'pasar':{for(let i=0;i<6;i++)box(g,.35,.28,.3,pick(['#c9a46b','#d2693f','#3f8a5e','#e3b23c']),-w/2+.5+i*(w-1)/5,0,d/2+.95+(i%2)*.15);box(g,w,2.3,d,'#d8c6a0',0,0,0);box(g,w+.04,.3,d+.04,'#b9a27c',0,0,0,{edge:false,cs:false});gable(g,w,d,2.3,'#c76b3d',1.5);for(const sx of[-1,1]){const fg=new THREE.Group();fg.position.x=sx*w*.3;g.add(fg);win(fg,w*.34,d,2.3,1,false)}{const bg=new THREE.Group();bg.rotation.y=Math.PI;g.add(bg);win(bg,w,d,2.3,1,false)}{const sg=new THREE.Group();sg.rotation.y=Math.PI/2;g.add(sg);win(sg,d,w,2.3,1,true)}
  box(g,1.3,1.5,.05,'#5a4030',0,0,d/2+.03,{edge:false,cs:false});box(g,.05,1.45,.07,'#2b2420',0,0,d/2+.05,{edge:false,cs:false});box(g,1.5,.1,.08,'#8c5a3c',0,1.5,d/2+.04,{edge:false});{const m=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.36),new THREE.MeshBasicMaterial({map:signTex('PASAR SEMBAKO','#c76b3d')}));m.position.set(0,2.05,d/2+.05);m.userData.keep=1;g.add(m)}
  const cs=['#e0b04a','#3f8a8c','#d2693f','#7b9e4f'];const n=Math.floor(w/1.3);for(let i=0;i<n;i++)if(Math.abs(-w/2+.7+i*1.3)>.8)add(BX(1.15,.08,.8),cs[i%4],g,-w/2+.7+i*1.3,1.75,d/2+.35,{rx:.35});top=4;break}
case'ikan':{for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1],[0,-1],[0,1]])box(g,.22,1.8,.22,'#6d5a48',x*(w/2-.2),0,z*(d/2-.2));gable(g,w,d,1.8,'#5e8ca0',1.3);
  for(let i=0;i<3;i++)box(g,1.1,.7,.6,'#cfd8dc',-1.4+i*1.4,0,0);top=3.5;break}
case'loak':{for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1]])box(g,.2,1.7,.2,'#6d5a48',x*(w/2-.2),0,z*(d/2-.2));add(BX(w+.4,.1,d+.4),'#8a6a4a',g,0,1.8,0,{rx:.08});
  for(let i=0;i<9;i++)box(g,.4+rnd()*.5,.3+rnd()*.5,.4+rnd()*.4,pick(['#8c7b6a','#b0503a','#4f6d7a','#c9a46b','#6f7f5f']),-w/2+.6+rnd()*(w-1.2),0,-d/2+.5+rnd()*(d-1));top=2.6;break}
case'lapak':{box(g,.9,.6,.6,'#c9a46b',0,0,0);add(CYL(.03,.03,1.2,5),'#555',g,0,.6,0,{edge:false});add(new THREE.ConeGeometry(.7,.35,8),pick(['#d2693f','#3f8a8c','#e0b04a']),g,0,1.3,0);top=1.8;break}
case'cafe':case'cafeK':if(b.name===C[4]){box(g,w+.4,.12,d+.4,'#a8865c',0,0,0);for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1]])box(g,.14,2,.14,'#6d4a2f',x*(w/2),0,z*(d/2));add(hipGeo(w+.9,.9,d+.9),'#c9a46b',g,0,2,0);
  box(g,w-.4,.9,.45,'#8c5a3c',0,.1,d/2-.35);box(g,w-.3,.06,.55,'#c9a46b',0,1,d/2-.35);box(g,.5,.5,.4,'#3a3532',-.5,1.06,d/2-.35,{edge:false});box(g,w*.6,.3,.05,'#2f6b6e',0,1.75,d/2+.02,{edge:false});
  for(let i=0;i<3;i++){const x=-1.4+i*1.4,z=-(d/2+1.4+(i%2)*.4);add(CYL(.32,.32,.05,10),'#f6f4ef',g,x,.62,z,{});add(CYL(.04,.04,.6,6),'#5d5a55',g,x,.3,z,{edge:false});
    for(const sz of[-1,1]){box(g,.28,.04,.28,'#8c5a3c',x,.38,z+sz*.48,{edge:false});box(g,.28,.32,.04,'#8c5a3c',x,.4,z+sz*.6,{edge:false});for(const lx of[-.11,.11])box(g,.03,.38,.03,'#6d4a2f',x+lx,0,z+sz*.48,{edge:false,cs:false})}
    add(CYL(.02,.02,1.7,5),'#efe9dc',g,x,.85,z,{edge:false});add(CONE(.75,.35,8),pick(['#e8692c','#2b9fa3','#e3b23c']),g,x,1.85,z,{edge:false})}top=3;break}
  {const k=b.kind==='cafeK';box(g,w,1.8,d,k?'#3b3350':pick(['#f0d7b0','#d9e4d0','#f3c9b6','#e9e0c8']),0,0,0);flat(g,w,d,1.8,k?'#2a2438':'#8c6a50');
  add(BX(w,.07,.9),k?'#8a5cc2':pick(['#d2693f','#3f8a8c','#c2412f','#7b9e4f']),g,0,1.45,d/2+.4,{rx:.4});win(g,w,d,1.8,1,false);
  add(CYL(.25,.25,.5,8),'#f6efe1',g,-.6,.25,d/2+1.05,{});add(CYL(.25,.25,.5,8),'#f6efe1',g,.6,.25,d/2+1.05,{});if(k)glowBox(g,w*.7,.18,.06,'#ff4fb0',0,1.95,d/2+.05);top=2.6;break}
case'club':{box(g,w,2.6,d,'#3b3350',0,0,0);flat(g,w,d,2.6,'#2a2438');glowBox(g,w*.85,.22,.06,'#ff4fb0',0,2.1,d/2+.04);glowBox(g,.7,1,.06,'#7fd3ff',0,0,d/2+.04);top=3.4;break}
case'karaoke':{box(g,w,2.6,d,'#2f6e75',0,0,0);flat(g,w,d,2.6,'#22545a');glowBox(g,w*.7,.4,.06,'#ffd34f',0,1.9,d/2+.04);door(g,d,'#1d3d41');top=3.4;break}
case'hotel':{for(let f=1;f<5;f++){box(g,w*.8,.08,.5,'#e9dfcc',0,f*1.3,d/2+.25);box(g,w*.8,.3,.03,'#2b2420',0,f*1.3+.08,d/2+.49,{edge:false,cs:false})}box(g,1.8,.1,1,'#b58a62',0,1.05,d/2+.5);for(const sg of[-1,1])box(g,.07,1.05,.07,'#2b2420',sg*.8,0,d/2+.95,{edge:false});box(g,w,6.5,d,'#e9dfcc',0,0,0);flat(g,w,d,6.5,'#b58a62');win(g,w,d,6.5,5);glowBox(g,w*.6,.4,.1,'#e85d3b',0,6.75,0);top=7.6;break}
case'ruko':{{const sg=new THREE.Group();sg.rotation.y=Math.PI/2;g.add(sg);win(sg,d,w,2.9,2,true);const bg=new THREE.Group();bg.rotation.y=Math.PI;g.add(bg);win(bg,w,d,2.9,2,false)}const n=4,uw=w/n;for(let i=0;i<n;i++){const x=-w/2+uw/2+i*uw;box(g,uw-.05,2.9,d,pick(c3),x,0,0);box(g,uw,.18,d+.2,'#8c7b6a',x,2.9,0);
  shopFront(g,x,d/2,uw,rukoShop(b,i,n));
  add(BX(uw-.1,.06,.7),pick(['#d2693f','#3f8a8c','#e0b04a','#c2412f']),g,x,1.25,d/2+.32,{rx:.3});
  box(g,uw-.25,.32,.06,pick(['#c2412f','#2f6b6e','#e3b23c','#3f7fb5','#2b2420']),x,1.55,d/2+.05);
  box(g,.5,.55,.05,'#566e7c',x,2.05,d/2+.03,{edge:false,cs:false});for(let k=0;k<5;k++)box(g,.025,.55,.07,'#2b2420',x-.2+k*.1,2.05,d/2+.05,{edge:false,cs:false});
  if(i%2)tandon(g,x,3.08,-d/4);else ac(g,x+uw*.28,2.25,d/2+.12)}top=3.9;break}
case'bank':{/* gedung bank gaya neoklasik: alas batu, tangga, dinding blok batu, 2 tiang ionik, pedimen segitiga, papan emas */
  const S0='#d6cfc0',S1='#c2b9a7',S2='#9d9483',WD='#8a5a35',GL='#8fc3d8',GD='#e3b23c',y0=.2,H=2.45,zf=d/2,NI={edge:false,cs:false};
  box(g,w+.5,.12,d+.75,S1,0,0,.2);box(g,w+.34,.08,d+.6,S0,0,.12,.2);
  box(g,2.3,.13,.2,S0,0,0,zf+.67);box(g,2.5,.065,.2,S1,0,0,zf+.86);
  box(g,w,H,d,S0,0,y0,0);
  /* sambungan blok batu di muka depan & samping */
  for(let k=1;k<7;k++){const y=y0+k*.35;box(g,w+.004,.014,.012,S2,0,y,zf+.003,NI);for(const s of[-1,1])box(g,.012,.014,d+.004,S2,s*(w/2+.003),y,0,NI);
    for(let x=-w/2+(k%2?.35:.7);x<w/2-.1;x+=.7)if(Math.abs(x)>.85)box(g,.014,.35,.012,S2,x,y-.35,zf+.003,NI)}
  /* pilaster sudut bergalur */
  for(const sx of[-1,1])for(const sz of[-1,1]){box(g,.26,H,.26,S1,sx*(w/2-.1),y0,sz*(d/2-.1));for(let k=-1;k<=1;k++)box(g,.02,H-.2,.01,S2,sx*(w/2-.1)+k*.07,y0+.1,sz*(d/2+.035),NI)}
  /* dinding samping: panel kayu + jendela kaca 2x2 berbingkai kayu */
  for(const sx of[-1,1]){box(g,.03,1.95,1.75,'#6d4528',sx*(w/2+.015),y0+.25,-.05);
    for(const zz of[-.47,.37])for(const yy of[y0+.35,y0+1.25]){box(g,.05,.72,.56,WD,sx*(w/2+.035),yy,zz);box(g,.02,.6,.44,GL,sx*(w/2+.062),yy+.06,zz,NI);box(g,.022,.02,.44,WD,sx*(w/2+.064),yy+.35,zz,NI)}}
  /* entablatur + papan nama emas */
  box(g,w+.32,.1,d+.66,S1,0,y0+H,.2);box(g,w+.22,.4,d+.56,S0,0,y0+H+.1,.2);box(g,w+.46,.1,d+.8,S1,0,y0+H+.5,.2);
  {const s=new THREE.Mesh(new THREE.PlaneGeometry(1.75,.3),new THREE.MeshBasicMaterial({map:signTex('BANK TANJUNG',S0,'#c9971f')}));s.position.set(0,y0+H+.3,zf+.485);g.add(s)}
  /* pedimen segitiga + bingkai miring + timpanum */
  add(prismGeo(w+.46,.85,d+.8),S0,g,0,y0+H+.6,.2);add(prismGeo(w-.15,.58,.02),S1,g,0,y0+H+.68,zf+.61,{edge:false});
  {const hw=(w+.46)/2,L=Math.hypot(hw,.85),an=Math.atan2(.85,hw);for(const s of[-1,1])add(BX(L+.08,.09,.1),S1,g,s*hw/2,y0+H+.6+.425+.03,zf+.62,{rz:-s*an})}
  box(g,w+.5,.08,.1,S1,0,y0+H+.58,zf+.62);
  /* pintu kaca ganda berbingkai kayu + jendela lengkung di atasnya */
  box(g,1.2,1.62,.06,WD,0,y0,zf+.02);box(g,1.04,1.52,.03,'#1d2b38',0,y0,zf+.05,NI);
  {const L=box(g,.5,1.48,.04,'#6f9fb8',-.25,y0+.02,zf+.09,NI),Rr=box(g,.5,1.48,.04,'#6f9fb8',.25,y0+.02,zf+.11,NI);
   for(const[m,hx]of[[L,.18],[Rr,-.18]]){m.userData.keep=1;for(const sx of[-1,1])box(m,.06,1.48,.05,WD,sx*.22,-.74,0,NI);box(m,.5,.06,.05,WD,0,-.74,0,NI);box(m,.5,.06,.05,WD,0,.68,0,NI);box(m,.5,.045,.05,WD,0,-.2,0,NI);box(m,.025,.24,.06,GD,hx,-.16,0,NI)}
   b.bankDoor={L,R:Rr,k:0,x0:.25,op:.47}}
  {const ar=new THREE.Mesh(new THREE.CircleGeometry(.34,18,0,Math.PI),MP(GL));ar.position.set(0,y0+1.62,zf+.04);g.add(ar);
   add(new THREE.TorusGeometry(.34,.04,6,18,Math.PI),WD,g,0,y0+1.62,zf+.05,{edge:false});box(g,.03,.34,.03,WD,0,y0+1.62,zf+.055,NI);}
  /* dua tiang ionik: umpak, batang bergalur, kepala bervolut */
  for(const sx of[-1,1]){const x=sx*1.12,z=zf+.36;box(g,.36,.08,.36,S1,x,y0,z);add(CYL(.17,.17,.06,14),S0,g,x,y0+.11,z,{});
    add(CYL(.115,.13,H-.34,14),S0,g,x,y0+.14+(H-.34)/2,z,{});for(let k=0;k<8;k++){const a=k/8*Math.PI*2;box(g,.012,H-.42,.012,S2,x+Math.sin(a)*.123,y0+.18,z+Math.cos(a)*.123,NI)}
    box(g,.34,.06,.3,S1,x,y0+H-.2,z);for(const s of[-1,1])add(CYL(.065,.065,.3,12),S0,g,x+s*.15,y0+H-.13,z,{rx:Math.PI/2});box(g,.38,.07,.34,S1,x,y0+H-.07,z)}
  top=y0+H+1.45;break}
case'pabrik':{for(let i=0;i<1;i++){const cz=d/2+.9;box(g,1.7,.85,.8,pick(['#c2412f','#3f7fb5','#3f8a5e','#e3b23c']),-w/2+1.2+i*1.9,0,cz);for(let k=0;k<6;k++)box(g,.03,.85,.82,'#2b2420',-w/2+.45+i*1.9+k*.3,0,cz,{edge:false,cs:false})}add(CYL(.12,.12,w-.4,8),'#9a958c',g,0,2.2,-d/2-.15,{rz:Math.PI/2,edge:false});box(g,w,3,d,'#b9b3a6',0,0,0);for(let i=0;i<3;i++)add(prismGeo(w/3-.1,1.1,d),'#8d8678',g,-w/3+i*w/3,3,0);{const bg=new THREE.Group();bg.rotation.y=Math.PI;g.add(bg);win(bg,w,d,3,1,false);const sg=new THREE.Group();sg.rotation.y=Math.PI/2;g.add(sg);win(sg,d,w,3,1,true)}const ac0=/Garmen/.test(b.name)?'#3f7fb5':'#2f6b6e';box(g,w+.04,.42,d+.04,ac0,0,2.55,0,{edge:false});{const m=new THREE.Mesh(new THREE.PlaneGeometry(w*.62,.36),new THREE.MeshBasicMaterial({map:signTex(b.name.toUpperCase(),ac0)}));m.position.set(-w*.12,2.76,d/2+.04);m.userData.keep=1;g.add(m)}for(let i=0;i<3;i++){add(CYL(.18,.18,.25,8),'#9a958c',g,-w/3+i*w/3,4.15,-d/4,{});box(g,.5,.08,.5,'#5d5a55',-w/3+i*w/3,4.25,-d/4,{edge:false})}box(g,1.9,2.2,.06,'#2b2420',w/2-1.4,0,d/2+.04,{edge:false});for(const sx of[-1,1])for(let k=0;k<5;k++)box(g,.08,.24,.07,k%2?'#2b2420':'#e3b23c',w/2-1.4+sx*1.02,k*.44,d/2+.06,{edge:false,cs:false});for(let k=0;k<7;k++)box(g,1.9,.03,.07,'#5d5a55',w/2-1.4,.2+k*.28,d/2+.05,{edge:false,cs:false});box(g,2.1,.25,.1,'#e3b23c',w/2-1.4,2.2,d/2+.06,{edge:false});box(g,2.3,.05,1.4,'#8d8678',w/2-1.4,0,d/2+.7,{edge:false,cs:false});door(g,d,'#5a4030',.2);
  for(const x of[-w/2+.8,-w/2+2])add(CYL(.35,.45,6.5,10),'#a35b45',g,x,3.25,-d/2+.8,{}),box(g,.95,.25,.95,'#f6efe1',x,6.1,-d/2+.8);top=7;break}
case'mess':{box(g,w,3,d,'#d7cbb2',0,0,0);gable(g,w,d,3,'#7d6a55');win(g,w,d,3,2);top=4.4;break}
case'terminal':{/* loket = 2 kontainer di BELAKANG pelataran (lokal z −10,6); bagian depan dikosongkan untuk parkir bus menghadap keluar */
  const KT=window.KONTX||(window.KONTX={}),kt=(c,t,k2)=>{const k=c+t;if(KT[k])return KT[k];const cv=document.createElement('canvas');cv.width=512;cv.height=256;const x=cv.getContext('2d');
    x.fillStyle=c;x.fillRect(0,0,512,256);for(let i=0;i<512;i+=16){x.fillStyle='rgba(0,0,0,.18)';x.fillRect(i,0,5,256);x.fillStyle='rgba(255,255,255,.13)';x.fillRect(i+8,0,3,256)}
    x.fillStyle='rgba(0,0,0,.32)';x.fillRect(0,0,512,12);x.fillRect(0,244,512,12);x.fillRect(0,0,10,256);x.fillRect(502,0,10,256);
    x.fillStyle='rgba(120,60,20,.35)';for(let i=0;i<60;i++){const rx=Math.random()*512,ry=Math.random()<.5?Math.random()*30:226+Math.random()*30;x.beginPath();x.arc(rx,ry,1+Math.random()*3,0,6.3);x.fill()}
    x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='bold 54px sans-serif';x.fillText(t,256,78,470);x.font='bold 22px monospace';x.fillStyle='rgba(255,255,255,.85)';x.fillText(k2,400,212);
    const tx=new THREE.CanvasTexture(cv);tx.anisotropy=4;return KT[k]=new THREE.MeshToonMaterial({map:tx,gradientMap:typeof gm!=='undefined'?gm:null})};
  const KZ=-11.6;add(BX(3.2,1.3,1.25),kt('#d9822b','LOKET TIKET','TSRU 220154 1'),g,-1.7,.65,KZ);add(BX(3.2,1.3,1.25),kt('#2f6fa8','PO BUS','MSKU 410877 3'),g,1.7,.65,KZ);
  box(g,1.1,.5,.05,'#2b3a44',-1.7,.5,KZ+.63,{edge:false});box(g,1.3,.06,.28,'#9a9a9a',-1.7,.48,KZ+.75);box(g,.55,1.02,.05,'#24313a',2.6,.02,KZ+.63,{edge:false});box(g,.8,.4,.05,'#2b3a44',1.3,.6,KZ+.63,{edge:false});
  box(g,7.2,.08,1.6,'#2f6b6e',0,1.45,KZ+1.35);for(const sx of[-3.4,3.4])box(g,.1,1.45,.1,'#4d5a5c',sx,0,KZ+2.05);box(g,1.6,.3,.4,'#7a5a45',0,0,KZ+1.6);box(g,1.6,.3,.4,'#7a5a45',-2.4,0,KZ+1.9);
  top=1.8;break}
case'gudang':{box(g,w,2.6,d,b.c||'#9c7b5c',0,0,0);gable(g,w,d,2.6,'#7a5a45',1.1);box(g,1.4,1.8,.06,'#4a3a2e',0,0,d/2+.04,{edge:false});top=4;break}
case'masjid':{/* masjid agung: alas batu hijau tua bertangga, dinding batu pasir, jendela lengkung runcing, gerbang iwan, kubah hijau besar + 4 kubah kecil, 4 menara bermahkota bawang */
  const SA='#e3cf9f',CR='#f4ecd8',BS='#4f6b66',DK='#2c3a38',GD='#e3b23c',GN='#2f9e5e',BR='#5a4030',tr='#2f7d5c',NI={edge:false,cs:false};
  const ARCH=(W,H)=>{const k='mqA'+W+'_'+H;if(GC[k])return GC[k];const s=new THREE.Shape();s.moveTo(-W/2,0);s.lineTo(-W/2,H);s.quadraticCurveTo(-W/2,H+W*.42,0,H+W*.72);s.quadraticCurveTo(W/2,H+W*.42,W/2,H);s.lineTo(W/2,0);s.lineTo(-W/2,0);return GC[k]=new THREE.ShapeGeometry(s)};
  const win=(p,W,H,x,y,z,ry,glass=DK)=>{const q=new THREE.Group();q.position.set(x,y,z);q.rotation.y=ry;p.add(q);add(ARCH(W+.08,H+.04),CR,q,0,-.04,0,{edge:false,cs:false});add(ARCH(W,H),glass,q,0,0,.006,{edge:false,cs:false});return q};
  const H=2.0,y0=.32,SPm=(r,sg)=>{const k='mqS'+r+'_'+sg;return GC[k]||(GC[k]=new THREE.SphereGeometry(r,sg,Math.max(4,sg*.7|0)))};
  /* alas & tangga depan */
  box(g,w+.7,y0,d+.7,BS,0,0,0);box(g,w+.78,.05,d+.78,'#3e5753',0,y0-.05,0,NI);
  for(let i=0;i<3;i++)box(g,1.9+i*.25,y0-i*.105,.22,'#6b8580',0,0,d/2+.46+i*.22);
  /* badan utama batu pasir + lis krem */
  box(g,w,H,d,SA,0,y0,0);box(g,w+.08,.14,d+.08,CR,0,y0,0,NI);box(g,w+.16,.16,d+.16,CR,0,y0+H,0);box(g,w,.06,d,'#d8c49a',0,y0+H+.16,0,NI);
  for(let i=0;i<14;i++)for(const s of[-1,1]){const u=-w/2+.13+i*(w-.26)/13;box(g,.12,.14,.06,CR,u,y0+H+.16,s*(d/2+.05),NI);box(g,.06,.14,.12,CR,s*(w/2+.05),y0+H+.16,u,NI)}
  /* jendela lengkung runcing di 4 sisi */
  for(const s of[-1,1]){for(const x of[-1.4,-.95,.95,1.4])win(g,.3,.8,x,y0+.4,s*(d/2+.006),s>0?0:Math.PI);if(s<0)for(const x of[-.45,0,.45])win(g,.3,.8,x,y0+.4,-d/2-.006,Math.PI);
    for(const z of[-1.3,-.65,0,.65,1.3])win(g,.3,.8,s*(w/2+.006),y0+.4,z,s*Math.PI/2)}
  /* gerbang iwan menonjol di depan */
  {const q=new THREE.Group();q.position.set(0,y0,d/2+.2);g.add(q);box(q,1.3,2.55,.42,CR,0,0,0);box(q,1.1,2.4,.44,SA,0,0,0,NI);add(prismGeo(1.42,.42,.46),CR,q,0,2.55,0,{});
    add(ARCH(.86,1.45),'#c9b68a',q,0,.05,.226,{edge:false,cs:false});add(ARCH(.62,1.15),BR,q,0,.05,.232,{edge:false,cs:false});box(q,.02,1.2,.01,'#3e2c20',0,.05,.24,NI);for(const sx of[-1,1])box(q,.025,.1,.02,GD,sx*.06,.6,.245,NI);
    {const hx=new THREE.Mesh(new THREE.CircleGeometry(.15,6),MP(CR));hx.position.set(0,1.98,.226);q.add(hx);const hi=new THREE.Mesh(new THREE.CircleGeometry(.11,6),MP('#3d6f6a'));hi.position.set(0,1.98,.232);q.add(hi)}
    for(const sx of[-1,1]){add(CYL(.07,.07,2.5,8),CR,q,sx*.6,1.25,.22,{});add(SPm(.08,8),GN,q,sx*.6,2.55,.22,{edge:false})}}
  /* drum & kubah utama */
  const R0=1.0,dy=y0+H+.3;add(CYL(R0+.08,R0+.08,.12,22),CR,g,0,dy,0,{});add(CYL(R0,R0,.6,22),'#b9875a',g,0,dy+.36,0,{});
  for(let i=0;i<14;i++){const an=i/14*Math.PI*2;win(g,.13,.2,Math.sin(an)*(R0+.005),dy+.2,Math.cos(an)*(R0+.005),an)}
  add(CYL(R0+.06,R0+.06,.08,22),CR,g,0,dy+.68,0,{});{const dm=add(new THREE.SphereGeometry(R0*.98,22,12,0,Math.PI*2,0,Math.PI/2),GN,g,0,dy+.72,0,{});dm.scale.y=1.12}
  add(CYL(.04,.05,.38,6),GD,g,0,dy+.72+R0*1.1+.15,0,{edge:false});add(SPm(.06,8),GD,g,0,dy+.72+R0*1.1+.32,0,{edge:false,cs:false});add(new THREE.TorusGeometry(.12,.025,6,14,Math.PI*1.35),GD,g,0,dy+.72+R0*1.1+.52,0,{rz:Math.PI*.82,edge:false});
  /* 4 kubah kecil */
  for(const[x,z]of[[-1,1],[1,1],[-1,-1],[1,-1]]){const px=x*1.12,pz=z*1.12,r=.4;add(CYL(r,r,.38,14),SA,g,px,dy+.13,pz,{});add(CYL(r+.04,r+.04,.06,14),CR,g,px,dy+.33,pz,{});
    for(let i=0;i<8;i++){const an=i/8*Math.PI*2;add(CYL(.035,.035,.02,8),DK,g,px+Math.sin(an)*(r+.005),dy+.15,pz+Math.cos(an)*(r+.005),{rx:Math.PI/2,ry:an,edge:false,cs:false})}
    add(new THREE.SphereGeometry(r*.96,14,8,0,Math.PI*2,0,Math.PI/2),GN,g,px,dy+.36,pz,{});add(CYL(.02,.02,.16,5),GD,g,px,dy+.36+r+.06,pz,{edge:false,cs:false})}
  /* 4 menara di sudut: umpak gelap, batang batu pasir, 2 balkon, mahkota bawang hijau, bulan sabit emas */
  for(const[x,z]of[[-1,1],[1,1],[-1,-1],[1,-1]]){const px=x*(w/2+.18),pz=z*(d/2+.18),Ht=z>0?5.0:4.5;
    add(CYL(.3,.3,.5,8),BS,g,px,y0+.25,pz,{});add(CYL(.2,.23,Ht,12),SA,g,px,y0+.5+Ht/2,pz,{});
    for(const k of[.42,.72]){add(CYL(.28,.25,.12,12),'#4a3a30',g,px,y0+.5+Ht*k,pz,{});add(CYL(.29,.29,.03,12),CR,g,px,y0+.5+Ht*k+.07,pz,NI)}
    for(let k=0;k<6;k++)box(g,.04,.18,.04,CR,px,y0+.5+Ht*(.1+k*.05),pz+.21,NI);
    const ty=y0+.5+Ht;add(CYL(.25,.2,.12,12),CR,g,px,ty+.06,pz,{});add(CYL(.15,.17,.3,10),SA,g,px,ty+.27,pz,{});
    {const on=add(SPm(.19,12),GN,g,px,ty+.55,pz,{});on.scale.set(1,1.25,1);add(new THREE.ConeGeometry(.1,.25,10),GN,g,px,ty+.8,pz,{edge:false})}
    add(CYL(.015,.015,.2,5),GD,g,px,ty+1.0,pz,{edge:false,cs:false});add(new THREE.TorusGeometry(.07,.016,5,12,Math.PI*1.35),GD,g,px,ty+1.17,pz,{rz:Math.PI*.82,edge:false,cs:false})}
  fence(g,w+.4,d+2.0,tr);top=7;break}
case'gereja':{/* gereja kayu-plester gaya klasik: badan putih berbingkai kayu, atap merah curam, sayap samping beratap miring, jendela lengkung kuning, jendela bulat, pintu kayu lengkung, menara lonceng berkubah piramida & salib merah */
  const WL='#efe8dc',TM='#6b4a35',RF='#a8352e',ST='#8a7a66',GW='#f2d58a',NI={edge:false,cs:false};
  const arch=(p,W,H,x,y,z,ry,col=GW,fr=TM)=>{const q=new THREE.Group();q.position.set(x,y,z);q.rotation.y=ry;p.add(q);box(q,W+.08,H+.04,.04,fr,0,-.02,0,{});box(q,W,H,.02,col,0,0,.025,NI);
    add(new THREE.CircleGeometry(W/2+.04,14,0,Math.PI),fr,q,0,H,.021,{edge:false,cs:false});add(new THREE.CircleGeometry(W/2,14,0,Math.PI),col,q,0,H,.036,{edge:false,cs:false});box(q,.02,H+W/2-.02,.02,fr,0,0,.04,NI);return q};
  const H=2.1,y0=.28;box(g,w+.25,y0,d+.2,ST,0,0,0);box(g,w+.32,.05,d+.27,'#6d6052',0,y0,0,NI);
  box(g,w,H,d,WL,0,y0,0);for(const sx of[-1,1])for(const sz of[-1,1])box(g,.1,H,.1,TM,sx*(w/2-.03),y0,sz*(d/2-.03));box(g,w+.04,.08,d+.04,TM,0,y0+H-.08,0);
  gable(g,w,d,y0+H,RF,1.55);for(const s of[-1,1])add(prismGeo(w+.12,1.42,.02),WL,g,0,y0+H,s*(d/2+.16),{edge:false});
  {const hw=(w+.3)/2,L=Math.hypot(hw,1.55),an=Math.atan2(1.55,hw);for(const s of[-1,1])add(BX(L+.1,.1,.08),TM,g,s*hw/2,y0+H+.775,d/2+.2,{rz:-s*an});}
  /* sayap samping beratap miring */
  for(const s of[-1,1]){const ax=s*(w/2+.36);box(g,.72,1.35,d-.4,WL,ax,y0,0);box(g,.08,1.35,.08,TM,s*(w/2+.68),y0,d/2-.24);box(g,.08,1.35,.08,TM,s*(w/2+.68),y0,-d/2+.24);
    const r=add(BX(.95,.07,d-.1),RF,g,s*(w/2+.4),y0+1.55,0,{rz:-s*.42});
    for(let i=0;i<3;i++)arch(g,.22,.42,s*(w/2+.725),y0+.42,-.75+i*.75,s*Math.PI/2)}
  /* muka depan: pintu kayu lengkung, 2 jendela lengkung, jendela bulat */
  {const q=new THREE.Group();q.position.set(0,y0,d/2+.015);g.add(q);box(q,.86,1.08,.05,TM,0,0,0,{});box(q,.74,1.0,.03,'#8a5a35',0,0,.03,NI);add(new THREE.CircleGeometry(.43,16,0,Math.PI),TM,q,0,1.08,.026,{edge:false,cs:false});add(new THREE.CircleGeometry(.37,16,0,Math.PI),'#8a5a35',q,0,1.0,.046,{edge:false,cs:false});
    for(let i=-3;i<=3;i++)box(q,.012,1.0+(.37-Math.abs(i)*.04),.01,'#6b4a35',i*.1,0,.05,NI);box(q,.03,.12,.02,'#e3b23c',.08,.5,.06,NI);box(q,.03,.12,.02,'#e3b23c',-.08,.5,.06,NI);
    for(const sx of[-1,1])arch(q,.24,.62,sx*.78,.45,0,0);
    add(new THREE.CircleGeometry(.3,18),TM,q,0,H+.45,.16,{edge:false,cs:false});add(new THREE.CircleGeometry(.25,18),GW,q,0,H+.45,.17,{edge:false,cs:false});box(q,.03,.5,.02,TM,0,H+.2,.175,NI);box(q,.5,.03,.02,TM,0,H+.45,.175,NI)}
  /* menara lonceng di atas bubungan depan */
  {const tz=d/2-.75,tw=.8,b0=y0+H+.6;box(g,tw,1.2,tw,WL,0,b0,tz);box(g,tw+.2,.12,tw+.2,TM,0,b0+1.2,tz);box(g,tw+.1,.05,tw+.1,ST,0,b0+1.32,tz,NI);
    box(g,tw-.12,.95,tw-.12,WL,0,b0+1.32,tz);for(const sx of[-1,1])for(const sz of[-1,1])box(g,.07,.95,.07,TM,sx*(tw-.12)/2,b0+1.32,tz+sz*(tw-.12)/2);
    for(let k=0;k<4;k++){const a=k*Math.PI/2;arch(g,.2,.42,Math.sin(a)*(tw/2-.05),b0+1.5,tz+Math.cos(a)*(tw/2-.05),a)}
    box(g,tw+.12,.1,tw+.12,TM,0,b0+2.27,tz);add(new THREE.ConeGeometry(.66,1.35,4),RF,g,0,b0+2.37+.675,tz,{ry:Math.PI/4});
    const cy=b0+2.37+1.35;box(g,.06,.62,.06,'#e0372f',0,cy-.05,tz,{});box(g,.34,.06,.06,'#e0372f',0,cy+.33,tz,{});glowBox(g,.02,.5,.02,'#ff6a5a',0,cy,tz+.035);top=cy+.8}
  b.ry=b.ry||0;break}
case'sekolah':{/* batch3: gedung sekolah 2 lantai oranye, blok tengah tinggi berjendela lengkung, kanopi, pintu biru, tangga, aksen bata */
  const OR='#f3b77c',OD='#e39a5a',OT='#d98448',WF='#f7f3ea',GL='#4f97bd',NI={edge:false,cs:false},H=2.7,fh=H/2,cw=Math.min(2.4,w*.3);
  /* kaca cel shading (1 bahan bersama): biru, pita bayangan bawah, 2 garis kilap diagonal, tepi gelap */
  const KC=GC.__sklKaca||(GC.__sklKaca=(()=>{const cv=document.createElement('canvas');cv.width=64;cv.height=96;const c=cv.getContext('2d');
    c.fillStyle='#5aa6cf';c.fillRect(0,0,64,96);c.fillStyle='#3d7fae';c.fillRect(0,58,64,38);c.fillStyle='#8cc8e6';c.fillRect(0,0,64,14);
    c.fillStyle='rgba(255,255,255,.75)';for(const[o,wd]of[[6,9],[24,4]]){c.beginPath();c.moveTo(o,96);c.lineTo(o+wd,96);c.lineTo(o+wd+44,0);c.lineTo(o+44,0);c.fill()}
    c.strokeStyle='#24506e';c.lineWidth=5;c.strokeRect(0,0,64,96);const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;
    return new THREE.MeshToonMaterial({map:t,gradientMap:gm})})()),
    kaca=(p,kw,kh,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(kw,kh),KC);m.position.set(x,y+kh/2,z);p.add(m);return m};
  box(g,w+.3,.06,d+.3,'#a39e94',0,-.02,0,{edge:false,cs:false});
  for(const sx of[-1,1]){const ww=(w-cw)/2,xc=sx*(cw/2+ww/2);box(g,ww,H,d,OR,xc,0,0);box(g,ww+.12,.12,d+.12,OD,xc,H,0,{edge:false});box(g,ww+.04,.07,.08,OD,xc,fh,d/2+.03,{edge:false,cs:false});
    const n=Math.max(2,Math.floor((ww-.3)/.6));for(let f=0;f<2;f++)for(let i=0;i<n;i++){const x=xc-ww/2+.15+(i+.5)*(ww-.3)/n,y=f*fh+.38;box(g,.5,.62,.04,WF,x,y,d/2+.02,NI);kaca(g,.42,.54,x,y+.04,d/2+.046);
      box(g,.02,.54,.06,WF,x,y+.04,d/2+.03,NI);box(g,.42,.02,.06,WF,x,y+.3,d/2+.03,NI);box(g,.54,.04,.08,WF,x,y-.02,d/2+.05,NI)}
    for(let k=0;k<3;k++)box(g,.16,.07,.03,'#c97a45',xc+(k%2?.35:-.3)*ww/2,.3+k*.85,d/2+.02,NI);
    {const sg=new THREE.Group();sg.position.x=xc+sx*ww/2;sg.rotation.y=sx*Math.PI/2;g.add(sg);/* jendela samping kiri-kanan: 2 per lantai, berkaca cel + kusen (bukan bingkai kosong) */
      for(let f=0;f<2;f++)for(const lx of[-d*.24,d*.24]){const y=f*fh+.38;box(sg,.5,.62,.04,WF,lx,y,.02,NI);kaca(sg,.42,.54,lx,y+.04,.045);
        box(sg,.02,.54,.06,WF,lx,y+.04,.03,NI);box(sg,.42,.02,.06,WF,lx,y+.3,.03,NI);box(sg,.54,.04,.08,WF,lx,y-.02,.05,NI)}}}
  box(g,cw,H+.75,d+.3,OD,0,0,.0);box(g,cw+.2,.14,d+.42,OT,0,H+.75,0,{edge:false});for(const sx of[-1,1])box(g,.22,H+.5,d+.42,OT,sx*(cw/2-.06),0,.06);
  {const wn=3,ww2=(cw-.7)/wn;box(g,cw-.5,1.55,.04,OT,0,1.4,d/2+.16,NI);for(let i=0;i<wn;i++){const x=-(cw-.7)/2+(i+.5)*ww2;box(g,ww2-.06,1.3,.04,WF,x,1.5,d/2+.18,NI);kaca(g,ww2-.14,1.22,x,1.54,d/2+.206);
      const a=new THREE.Mesh(new THREE.CylinderGeometry((ww2-.06)/2,(ww2-.06)/2,.05,12,1,false,0,Math.PI),MP(WF));a.rotation.set(Math.PI/2,0,Math.PI/2);a.position.set(x,2.8,d/2+.18);g.add(a);
      for(const k of[-1,1])box(g,.02,1.22,.06,WF,x+k*(ww2-.14)/4,1.54,d/2+.19,NI);box(g,ww2-.14,.02,.06,WF,x,2.2,d/2+.19,NI)}}
  box(g,cw*.82,.12,.55,'#f7e8c6',0,1.22,d/2+.42);{const m=new THREE.Mesh(new THREE.PlaneGeometry(cw*.62,.22),new THREE.MeshBasicMaterial({map:signTex(b.v||'SMA NEGERI 1','#b8692f','#ffffff')}));m.position.set(0,1.17,d/2+.7);m.userData.keep=1;g.add(m)}
  box(g,1.0,1.12,.05,'#1f4a7a',0,0,d/2+.17,NI);box(g,.02,1.05,.06,'#9ab8d8',0,0,d/2+.2,NI);for(const k of[-1,1])box(g,.03,.08,.06,'#e8e2d4',k*.08,.55,d/2+.21,NI);
  for(let k=0;k<3;k++)box(g,cw*.7,.06,.22,'#8f8a82',0,-.02+k*.06,d/2+.62-k*.17,{edge:false});
  if(!b.yard){add(CYL(.035,.035,2.6,6),'#d9d6cf',g,-w/2+.5,1.3,d/2+.9,{edge:false});box(g,.55,.18,.02,'#d23b2e',-w/2+.78,2.4,d/2+.9,{edge:false,cs:false});box(g,.55,.18,.02,'#f6f4ef',-w/2+.78,2.22,d/2+.9,{edge:false,cs:false})}
  top=3.9;if(b.yard){const yd=b.yd||1.9,zf=d/2+yd,yx=b.yx||[0,0];box(g,w+yx[0]+yx[1]+.5,.04,yd+.3,'#d9cfbb',(yx[1]-yx[0])/2,0,d/2+yd/2-.15,{edge:false,cs:false});/* +.25 kiri-kanan & .3 ke belakang menutup celah rumput dengan trotoar; tutup juga celah depan */box(g,w+yx[0]+yx[1]+.4,.02,.45,'#d9cfbb',(yx[1]-yx[0])/2,0,zf+.2,{edge:false,cs:false});
  add(CYL(.035,.035,2.6,6),'#d9d6cf',g,w/2-.5,1.3,d/2+1,{edge:false});box(g,.55,.18,.02,'#d23b2e',w/2-.5+.28,2.4,d/2+1,{edge:false,cs:false});box(g,.55,.18,.02,'#f6f4ef',w/2-.5+.28,2.22,d/2+1,{edge:false,cs:false});
  /* batch4: tanpa gapura; halaman: jalan setapak ke pintu, taman bunga depan gedung, parkir mobil (kiri) & motor (kanan) */
  {const NI2={edge:false,cs:false},x0=-w/2-yx[0]+.25,x1=w/2+yx[1]-.25,zs=d/2+.85,pw=1.1;box(g,pw,.012,zf-zs,'#ece3cf',0,.04,zs+(zf-zs)/2,NI2);for(const sx of[-1,1])box(g,.06,.03,zf-zs,'#bdb4a2',sx*(pw/2+.03),.04,zs+(zf-zs)/2,NI2);
    const fl=['#e86a8a','#f6d36b','#ffffff','#d878c8','#f2a7c3','#e8692c'],bed=(xa,xb,za,zb)=>{const L=xb-xa,D=zb-za;if(L<.3||D<.2)return;box(g,L,.1,D,'#7a5a3c',(xa+xb)/2,.03,(za+zb)/2,{edge:false});box(g,L+.06,.05,D+.06,'#d7cfbf',(xa+xb)/2,.02,(za+zb)/2,NI2);
      const n=Math.max(2,Math.round(L/.28));for(let i=0;i<n;i++){const x=xa+(i+.5)*L/n,z=(za+zb)/2+((i%2)-.5)*D*.35;add(ICO(.11),i%3?'#5f9a52':'#6fa85c',g,x,.2,z,NI2);add(SPH0(.05),fl[i%fl.length],g,x,.3,z,NI2)}};
    bed(-w/2+.1,-cw/2-.15,d/2+.08,d/2+.5);bed(cw/2+.15,w/2-.1,d/2+.08,d/2+.5);for(const sx of[-1,1])bed(sx>0?pw/2+.1:-pw/2-.55,sx>0?pw/2+.55:-pw/2-.1,zs+.2,zf-.35);
    const pz0=d/2+.7,pz1=zf-.12,cL=-pw/2-.7,mx0=pw/2+.7;b.park={car:[],mot:[]};
    {const sl=1.15,n=Math.max(1,Math.floor((cL-x0)/sl));for(let i=0;i<=n;i++)box(g,.04,.01,pz1-pz0,'#f6f4ef',cL-i*sl,.046,(pz0+pz1)/2,NI2);box(g,n*sl,.01,.04,'#f6f4ef',cL-n*sl/2,.046,pz0,NI2);for(let i=0;i<n;i++)b.park.car.push([cL-(i+.5)*sl,(pz0+pz1)/2])}
    /* aspal parkir (bahan jalan raya #7b766f, tekstur 35-aspal) + ramp dari bibir halaman ke badan jalan (permukaan jalan ±.03 dunia) */
    {const f=b.ry||0,c=Math.cos(f),sn=Math.sin(f),W=(lx,lz)=>[b.x+c*lx+sn*lz,b.z-sn*lx+c*lz],YJ=.03-(b.y0||.12),
      aspal=(xa,xb)=>{const L=xb-xa,cx=(xa+xb)/2;box(g,L,.008,zf-pz0+.15,'#7b766f',cx,.039,(pz0-.15+zf)/2,NI2);
        let ext=0;for(let k=.05;k<2.5;k+=.05){const q=W(cx,zf+k);if(gd(RG,q[0],q[1],4)<1.05){ext=k;break}}if(ext<.1)return;
        const dr=.047-YJ,a=Math.atan2(dr,ext),len=Math.hypot(dr,ext);add(BX(L,.03,len),'#7b766f',g,cx,(.047+YJ)/2-.015,zf+ext/2,{rx:a,...NI2})};
      aspal(-w/2-yx[0]+.05,cL+.05);aspal(mx0-.05,Math.min(x1,w/2-.95)+.05)}
    {const xe=Math.min(x1,w/2-.95),sl=.42,n=Math.max(1,Math.floor((xe-mx0)/sl));for(let i=0;i<=n;i++)box(g,.03,.01,1.3,'#f6f4ef',mx0+i*sl,.046,pz1-.7,NI2);for(let i=0;i<n;i++)b.park.mot.push([mx0+(i+.5)*sl,pz1-.7])}}
  /* papan nama di atas gedung (blok tengah) */
  {const sw=Math.min(cw*1.05,2.6),y=H+.9;for(const sx of[-1,1])box(g,.05,.32,.05,'#5a4a3c',sx*sw*.4,y,d/2-.05,{edge:false});box(g,sw+.08,.46,.06,'#8c5a3c',0,y+.28,d/2-.06,{edge:false});
    const m=new THREE.Mesh(new THREE.PlaneGeometry(sw,.38),new THREE.MeshBasicMaterial({map:signTex('SMA NEGERI 1','#b8692f','#ffffff')}));m.position.set(0,y+.51+.12,d/2-.02);m.userData.keep=1;g.add(m);top=y+1.2}}
break}
case'tpu':{for(let i=0;i<4;i++){const v=i<2,s=i%2?1:-1;box(g,v?.15:w,.5,v?d:.15,'#8b8b80',v?s*w/2:0,0,v?0:s*d/2,{cs:false})}
  for(let i=0;i<5;i++)for(let j=0;j<4;j++)box(g,.35,.45,.15,'#d9d6cc',-2.6+i*1.3,0,-2.2+j*1.4,{cs:false});tree(g,2.9,2.9,.8,'b');tree(g,-2.9,-2.9,.7,'b');top=1.2;break}
case'galian':{if(!window.SANDM){const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d');c.fillStyle='#d9b97f';c.fillRect(0,0,128,128);for(let i=0;i<1600;i++){c.fillStyle=['#c9a76a','#e6c98f','#bf9c5e','#efd8a6','#b38f55'][i%5];c.fillRect((i*37.7)%128,(i*91.3)%128,1+(i%3),1+(i%2))}const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,3);window.SANDM=new THREE.MeshToonMaterial({map:t,gradientMap:gm})}
  /* lantai pasir kotak dihapus: alasnya tanah coklat ala TPU (blok 'galian pasir menyatu' di bawah) */for(const[x,z,s]of[[-1.8,-1.5,1.3],[1.2,-1.8,1],[-.5,1.8,1.6]]){const m=new THREE.Mesh(new THREE.ConeGeometry(s*1.15,s*1.05,18,1),SANDM);m.position.set(x,s*.52,z);m.castShadow=m.receiveShadow=true;g.add(m)}/* ekskavator: dipasang & digerakkan oleh 52-ekskavator.js (model/excavator.glb) */top=2.4;break}
case'constr':{for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1]])for(let k=0;k<3;k++)box(g,.18,2.4,.18,'#e3b23c',x*(w/2-.4)*(k?.5:1),0,z*(d/2-.4));box(g,w-.6,.15,d-.6,'#c9bfae',0,2.4,0);
  box(g,.3,7,.3,'#e3b23c',w/2-.3,0,-d/2+.3);box(g,4.5,.25,.25,'#e3b23c',w/2-2,7,-d/2+.3);top=7.5;break}
case'show':{if(!b.lot){box(g,w,2.6,d,'#a9c8d6',0,0,0);flat(g,w,d,2.6,'#e9e5dc');box(g,1,.55,1.6,'#c2412f',-.8,0,1.2);box(g,1,.55,1.6,'#2b2420',.8,0,1.2);top=3.4;break}
  /* batch5: Showroom & Bengkel Jaya: bangunan panjang rendah abu tua + list merah, atap pelana gelap, ujung kiri showroom kaca, 3 bay servis terbuka; halaman aspal di depan (lihat SHOWLOT) */
  const BD=b.bd,fz=-d/2+BD,bz=-d/2+BD/2,GL=b.gl,x0=-w/2,xs=x0+GL,DG='#4b4f55',RD='#c8302a',KR='#2f3237';
  const GM=GC.__glass||(GC.__glass=Object.assign(new THREE.MeshToonMaterial({color:'#a8d4e2',gradientMap:gm,transparent:true,opacity:.42}),{userData:{shared:1}}));
  /* showroom kaca */
  box(g,GL,.12,BD,'#3a3d42',x0+GL/2,0,bz);box(g,GL-.1,.02,BD-.1,'#ece9e2',x0+GL/2,.12,bz,{edge:false,cs:false});box(g,GL,1.75,.1,DG,x0+GL/2,0,-d/2+.05);
  {const m=add(BX(GL-.1,1.5,.03),GM,g,x0+GL/2,.12+.75,fz-.04,{edge:false,cs:false});m.userData.keep=1;const m2=add(BX(.03,1.5,BD-.15),GM,g,x0+.05,.12+.75,bz,{edge:false,cs:false});m2.userData.keep=1}
  for(let i=0;i<=4;i++)box(g,.07,1.55,.07,'#2b2d31',x0+.04+i*(GL-.08)/4,.1,fz-.04,{edge:false});for(let i=1;i<3;i++)box(g,.07,1.55,.07,'#2b2d31',x0+.04,.1,fz-i*BD/3,{edge:false});
  box(g,GL+.12,.3,BD+.1,'#3a3d42',x0+GL/2,1.65,bz);box(g,GL+.14,.11,.04,RD,x0+GL/2,1.75,fz+.04,{edge:false});box(g,.04,.11,BD+.12,RD,x0-.03,1.75,bz,{edge:false});
  {/* papan nama = gambar pemilik (3:1), bingkai hitam */const W=GL*.86,hh=W/3,t=window.BNRSHOW=window.BNRSHOW||new THREE.TextureLoader().load('tex/banner-showroom.jpg',t=>{t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())},undefined,()=>console.warn('[showroom] banner tidak terbaca')),m=new THREE.Mesh(new THREE.PlaneGeometry(W,hh),new THREE.MeshBasicMaterial({map:t}));m.position.set(x0+GL/2,1.97+hh/2,fz-.125);m.userData.keep=1;g.add(m);box(g,W+.08,hh+.08,.06,'#1f2124',x0+GL/2,1.93,fz-.17);for(const q of[-.36,.36])box(g,.05,hh*.8,.05,'#35383e',x0+GL/2+q*W,1.9,fz-.24)}
  /* bengkel 3 bay */
  const LB=w-GL,cx=xs+LB/2,P=.18,bw=(LB-4*P)/3;b.bays3=[];box(g,LB,1.45,.12,DG,cx,0,-d/2+.06);box(g,.14,1.45,BD,DG,w/2-.07,0,bz);box(g,LB-.2,.02,BD-.2,'#8d8a84',cx,0,bz,{edge:false,cs:false});
  for(let i=0;i<4;i++)box(g,P,1.45,BD,DG,xs+P/2+i*(bw+P),0,bz);box(g,LB,.36,BD,DG,cx,1.09,bz);box(g,LB+.02,.1,.04,RD,cx,1.2,fz+.01,{edge:false});box(g,LB+.02,.05,.04,RD,cx,1.34,fz+.01,{edge:false});
  for(let i=0;i<3;i++){const bx=xs+P+bw/2+i*(bw+P);b.bays3.push(bx);box(g,bw,1.09,.05,'#2a2c30',bx,0,-d/2+.15,{edge:false,cs:false});box(g,bw*.5,.55,.22,RD,bx-bw*.18,0,-d/2+.3);box(g,bw*.5,.06,.24,'#d9d6cf',bx-bw*.18,.55,-d/2+.3,{edge:false});
    for(let k=0;k<3;k++)add(CYL(.15,.15,.09,10),'#232323',g,bx+bw*.3,.05+k*.1,-d/2+.35,{edge:false});box(g,bw*.92,.04,.04,'#e7c33a',bx,1.02,fz+.02,{edge:false,cs:false})}
  add(prismGeo(BD+.36,.78,LB+.3),KR,g,cx,1.45,bz,{ry:Math.PI/2});box(g,LB+.36,.08,.12,'#1f2124',cx,1.45+.74,bz,{edge:false});box(g,LB+.32,.1,.06,RD,cx,1.42,fz+.17,{edge:false});
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(LB*.5,LB*.5*48/256),new THREE.MeshBasicMaterial({map:signTex('BENGKEL & SERVIS','#c8302a','#ffffff')}));m.position.set(cx,1.29,fz+.03);m.userData.keep=1;g.add(m)}
  /* marka bay kuning arsir */
  {const k='__hatch';if(!GC[k]){const cv=document.createElement('canvas');cv.width=128;cv.height=128;const c=cv.getContext('2d');c.strokeStyle='#e7c33a';c.lineWidth=12;for(let t=-128;t<256;t+=26){c.beginPath();c.moveTo(t,128);c.lineTo(t+128,0);c.stroke()}c.lineWidth=14;c.strokeRect(7,7,114,114);GC[k]=new THREE.CanvasTexture(cv)}
    const hm=new THREE.MeshBasicMaterial({map:GC[k],transparent:true,depthWrite:false});for(const bx of b.bays3){const m=new THREE.Mesh(new THREE.PlaneGeometry(bw-.04,1.5),hm);m.rotation.x=-Math.PI/2;m.position.set(bx,.05,fz+.8);m.userData.keep=1;m.raycast=()=>{};g.add(m)}}
  /* garis parkir mobil dijual */
  for(const lx of b.saleL)box(g,.05,.012,2.1,'#f2efe6',lx,.04,b.saleZ,{edge:false,cs:false});
  /* pagar rendah */
  const fen=(xa,za,xb,zb)=>{const L=Math.hypot(xb-xa,zb-za),n=Math.max(1,Math.round(L/.7)),ry=Math.atan2(xb-xa,zb-za);for(let i=0;i<=n;i++)box(g,.07,.48,.07,'#3a3d42',xa+(xb-xa)*i/n,0,za+(zb-za)*i/n,{edge:false});
    for(const y of[.2,.4])add(BX(.04,.04,L),'#5b5f66',g,(xa+xb)/2,y,(za+zb)/2,{ry,edge:false,cs:false})};
  const fr=d/2-.08;fen(-w/2+.06,fz+.05,-w/2+.06,fr);fen(w/2-.06,fz+.05,w/2-.06,fr);fen(-w/2+.06,fr,b.gate[0],fr);
  /* pylon */
  {const px=b.pyl[0],pz=b.pyl[1];box(g,.5,.25,.5,'#3a3d42',px,0,pz);/* batch6: panel lebih lebar & tebal, tiang lebih ramping berhenti di bawah panel */box(g,.18,2.32,.18,'#1f2124',px,.25,pz);box(g,.3,.06,.5,'#3a3d42',px,2.53,pz,{edge:false});box(g,.3,1.5,1.32,'#1f2124',px,2.55,pz);box(g,.32,.5,1.34,RD,px,3.5,pz);
    const gt=GC.__gear||(GC.__gear=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d');c.fillStyle='#1f2124';c.fillRect(0,0,128,128);c.fillStyle='#ffffff';c.translate(64,64);for(let i=0;i<8;i++){c.rotate(Math.PI/4);c.fillRect(-9,-50,18,20)}c.beginPath();c.arc(0,0,36,0,7);c.fill();c.fillStyle='#c8302a';c.beginPath();c.arc(0,0,16,0,7);c.fill();return new THREE.CanvasTexture(cv)})());
    for(const s2 of[-1,1]){const ry=s2*Math.PI/2,o=s2*.157;const a=new THREE.Mesh(new THREE.PlaneGeometry(.68,.68),new THREE.MeshBasicMaterial({map:gt}));a.position.set(px+o,3.0,pz);a.rotation.y=ry;a.userData.keep=1;g.add(a);
      for(const[t,y,bg]of[['BENGKEL JAYA',2.47,'#1f2124'],['SHOWROOM &',3.75,RD]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.22,1.22*48/256),new THREE.MeshBasicMaterial({map:signTex(t,bg,'#ffffff')}));m.position.set(px+o*1.1,y,pz);m.rotation.y=ry;m.userData.keep=1;g.add(m)}}}
  /* tiang lampu halaman */
  for(const[lx,lz,dr]of b.lamps){box(g,.22,.12,.22,'#3a3d42',lx,0,lz,{edge:false});add(CYL(.035,.045,2.7,6),'#5b5f66',g,lx,1.35,lz,{edge:false});box(g,.05,.05,.5,'#5b5f66',lx,2.68,lz+dr*.22,{edge:false});box(g,.26,.08,.18,'#2b2d31',lx,2.62,lz+dr*.45,{edge:false});box(g,.2,.02,.12,'#fff3c4',lx,2.6,lz+dr*.45,{edge:false,cs:false})}
  top=2.6;break}
case'warnet':{box(g,w,1.8,d,'#d6e2ea',0,0,0);flat(g,w,d,1.8,'#8aa0ae');glowBox(g,w*.7,.25,.06,'#46b4e6',0,1.35,d/2+.04);door(g,d);top=2.6;break}
case'ormas':{box(g,w,2,d,'#d9c39a',0,0,0);flat(g,w,d,2,'#8c6a50');box(g,w*.9,.5,.06,'#c33a2a',0,1.3,d/2+.04,{edge:false});door(g,d);top=2.8;break}
case'park':{/* alun-alun: lapangan rumput polos (tanpa patung, jalan setapak, semak & bangku) supaya acara/kegiatan tidak terhalang */
  /* permukaan = bahan tanah rumput yang sama persis dengan sekitarnya (GROUNDM), menutup trotoar dalam bundaran; tanpa garis tinta */
  {const m=new THREE.Mesh(new THREE.CircleGeometry(4.3,64),GROUNDM);m.rotation.x=-Math.PI/2;m.position.y=.024;m.receiveShadow=true;m.userData.keep=1;m.userData.noink=1;g.add(m)}top=1.2;break}
case'spbu':{/* SPBU gaya modern: kanopi putih-merah, pulau pompa berbingkai merah, minimarket kaca, papan harga BBM */
  const RD='#d23a30',WH='#f6f4ef',GR='#cfcac2',DK='#2b2420',NI={edge:false,cs:false},cz=d*.12;
  /* alas SPBU aspal seperti jalan, menyambung landai sampai badan jalan */box(g,w,.05,d,'#7b766f',0,0,0,{cs:false,edge:false});for(let i=-2;i<=2;i++)box(g,.04,.004,d-.2,'#8e8981',i*1.15,.05,0,NI);
  {const f=b.ry||0,fx=Math.sin(f),fz=Math.cos(f),F=[b.x+fx*d/2,b.z+fz*d/2];let L=0;for(let t=0;t<7;t+=.1){if(gd(RG,F[0]+fx*t,F[1]+fz*t,3)<1.2){L=t;break}}
    if(L>.05){const dy=.17-.035,ln=Math.hypot(L,dy),m=new THREE.Mesh(BX(w,.03,ln+.05),M('#7b766f'));m.position.set(0,-.12+.035+dy/2,d/2+L/2);m.rotation.x=Math.atan2(dy,L);m.receiveShadow=true;m.userData.keep=1;g.add(m);
      for(const sx of[-1,1]){const k=new THREE.Mesh(BX(.08,.04,ln),M('#d9cfbb'));k.position.set(sx*(w/2+.04),-.12+.035+dy/2,d/2+L/2);k.rotation.x=m.rotation.x;g.add(k)}}}
  /* pulau pompa: alas putih berlis merah, 2 dispenser, tiang kanopi di tengah */
  for(const x of[-1.1,1.1]){box(g,.62,.07,2.5,RD,x,0,cz);box(g,.55,.09,2.42,WH,x,.05,cz);
    box(g,.24,2.85,.24,'#e9e6df',x,.14,cz);box(g,.28,.12,.28,RD,x,.14,cz);
    for(const s of[-1,1]){const z=cz+s*.78;box(g,.42,.2,.32,RD,x,.14,z);box(g,.34,.62,.24,WH,x,.34,z);
      for(const px of[-.17,.17])box(g,.04,.78,.04,'#e9e6df',x+px,.34,z-s*.13,NI);box(g,.44,.1,.36,RD,x,1.1,z,{});
      for(const fz of[-1,1]){const fx=x+(x<0?.18:-.18);glowBox(g,.02,.12,.15,'#9be7a0',fx,.75,z+fz*0);
        box(g,.035,.12,.035,fz<0?'#3f8a5e':'#2f6fb8',fx,.55,z+fz*.08,NI);box(g,.03,.008,.03,DK,fx,.5,z+fz*.08,NI)}}}
  /* kanopi: pelat putih tebal, lis merah bertepi, lampu di bawah */
  {const cw=w-.3,cd=d*.56,cz=d*.12+.25;box(g,cw,.12,cd,'#eceae4',0,2.92,cz);box(g,cw+.14,.3,cd+.14,RD,0,3.04,cz);box(g,cw+.22,.06,cd+.22,WH,0,3.34,cz,{edge:false});box(g,cw,.04,cd,'#e2dfd8',0,3.34,cz,{edge:false});
    for(const x of[-1.9,0,1.9])for(const z of[-.8,.8])glowBox(g,.55,.03,.3,'#fff6d8',x,2.9,cz+z*.8);
    const s=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.24),new THREE.MeshBasicMaterial({map:signTex('SPBU TANJUNG',RD,'#ffffff')}));s.position.set(0,3.19,cz+cd/2+.08);g.add(s)}
  /* minimarket: dinding putih, atap datar berlis merah, jendela kaca besar & rak, pintu kaca */
  {const sw=w*.72,sd=1.25,sx=-w*.1,sz=-d/2+.15+sd/2,fz=sz+sd/2;box(g,sw,1.85,sd,WH,sx,.05,sz);box(g,sw+.22,.26,sd+.22,RD,sx,1.88,sz);box(g,sw+.05,.04,sd+.05,'#d9d6cf',sx,2.14,sz,{edge:false});
    for(const wx of[-1.25,1.0]){box(g,1.15,.95,.04,DK,sx+wx,.55,fz+.01,NI);box(g,1.05,.85,.03,'#a9d4e6',sx+wx,.6,fz+.03,NI);
      for(let k=0;k<3;k++)box(g,.95,.03,.02,'#5d8fb0',sx+wx,.7+k*.25,fz+.045,NI);for(let k=0;k<5;k++)box(g,.12,.16,.015,['#e3b23c','#c2412f','#3f8a5e','#f6f4ef','#2f7fb8'][k],sx+wx-.38+k*.19,.73+(k%2)*.25,fz+.05,NI)}
    box(g,.32,.26,.012,'#ffffff',sx-1.55,1.05,fz+.06,NI);box(g,.26,.08,.013,RD,sx-1.55,1.12,fz+.062,NI);box(g,.26,.18,.013,'#ffd34f',sx+1.3,1.0,fz+.06,NI);
    box(g,.62,1.35,.04,DK,sx-.12,.05,fz+.01,NI);box(g,.26,1.25,.03,'#9fd3e8',sx-.26,.08,fz+.035,NI);box(g,.26,1.25,.03,'#9fd3e8',sx+.02,.08,fz+.035,NI);
    {const m=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.2),new THREE.MeshBasicMaterial({map:signTex('MINI MART',RD,'#ffffff')}));m.position.set(sx,2.01,fz+.115);g.add(m)}
    /* tumpukan kardus di samping */
    for(const[bx,by,bz,s]of[[sx+sw/2+.25,0,fz-.25,.3],[sx+sw/2+.25,.3,fz-.25,.26],[sx+sw/2+.27,0,fz-.6,.28]]){box(g,s,s,s,'#b8864f',bx,.05+by,bz);box(g,s+.005,.03,s+.005,'#e3b23c',bx,.05+by+s*.5,bz,NI)}}
  /* papan harga BBM di pojok depan: bak putih, dua tiang, panel nama + 3 harga digital */
  {const px=w/2-.75,pz=d/2+.55;/* batch4: maju keluar dari bawah kanopi, tetap di darat */box(g,1.15,.1,.5,WH,px,.05,pz);box(g,1.05,.03,.4,'#e6e2da',px,.15,pz,NI);
    for(const s of[-1,1])add(CYL(.035,.035,1.7,8),'#e9e6df',g,px+s*.2,1.0,pz,{});
    const cv=document.createElement('canvas');cv.width=160;cv.height=200;const c=cv.getContext('2d');c.fillStyle='#f6f4ef';c.fillRect(0,0,160,200);c.strokeStyle='#9a958c';c.lineWidth=6;c.strokeRect(3,3,154,194);
    c.fillStyle=RD;c.font='bold 30px sans-serif';c.textAlign='center';c.fillText('SPBU',80,42);c.font='bold 17px sans-serif';c.fillText('TANJUNG SARI',80,64);
    [['PERTALITE','10.000'],['PERTAMAX','12.950'],['SOLAR','6.800']].forEach(([n,v],i)=>{const y=96+i*34;c.fillStyle='#6d6860';c.font='bold 12px sans-serif';c.textAlign='left';c.fillText(n,12,y+5);c.fillStyle='#1d2b38';c.fillRect(84,y-13,66,26);c.fillStyle='#57e07a';c.font='bold 17px monospace';c.textAlign='center';c.fillText(v,117,y+6)});
    const pn=new THREE.Mesh(new THREE.PlaneGeometry(.8,1.0),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}));const pg=new THREE.Group();pg.position.set(px,2.35,pz);g.add(pg);
    box(pg,.88,1.08,.08,'#d9d6cf',0,-.54,0);pn.position.z=.045;pg.add(pn);const pb=pn.clone();pb.position.z=-.045;pb.rotation.y=Math.PI;pg.add(pb)}
  top=3.2;break}
case'sawah':if(/Pak Darto|Bu Ijah/.test(b.name)){/* petak padi rimbun di atas bedeng tanah krem, tepinya daun ujung kuning */const H0=.16;box(g,w,H0,d,'#c9a77c',0,0,0);box(g,w-.06,.02,d-.06,'#8a8a3c',0,H0,0,{edge:false,cs:false});
  const GC=['#5f9a2e','#6fae36','#7fbb3f','#69a532'],YC=['#c8c46a','#d6cf7a','#b9bb58'];
  const blade=(x,z,h,c,lean,dir)=>{add(BX(.035,h,.012),c,g,x,H0+h/2,z,{ry:dir,rx:lean,edge:false,cs:false})};
  for(let x=-w/2+.28;x<w/2-.25;x+=.17)for(let z=-d/2+.28;z<d/2-.25;z+=.17){const jx=x+(R()-.5)*.08,jz=z+(R()-.5)*.08,h=.26+R()*.14;blade(jx,jz,h,pick(GC),(R()-.5)*.5,R()*3.14);blade(jx+.03,jz-.02,h*.85,pick(GC),(R()-.5)*.6,R()*3.14)}
  for(let t=0;t<1;t+=.045)for(const[ex,ez,dx,dz]of[[-w/2+.1,-d/2+.1+t*(d-.2),1,0],[w/2-.1,-d/2+.1+t*(d-.2),1,0],[-w/2+.1+t*(w-.2),-d/2+.1,0,1],[-w/2+.1+t*(w-.2),d/2-.1,0,1]]){
    const h=.34+R()*.14,o=dx?ex:ez,lean=(o<0?-1:1)*.45;add(BX(.045,h,.014),pick(YC),g,ex,H0+h/2,ez,{rz:dx?lean:0,rx:dz?-lean:0,edge:false,cs:false});add(BX(.04,h*.8,.014),pick(GC),g,ex+(dz?.04:0),H0+h*.4,ez+(dx?.04:0),{rz:dx?lean*.6:0,rx:dz?-lean*.6:0,edge:false,cs:false})}
  add(CYL(.03,.03,1,4),'#6d5a48',g,-w/4,H0+.5,d/4,{edge:false});box(g,.5,.05,.05,'#6d5a48',-w/4,H0+.8,d/4,{edge:false});box(g,.2,.3,.12,'#c2412f',-w/4,H0+.6,d/4,{edge:false});add(CONE(.18,.12,8),'#d8c08a',g,-w/4,H0+1.06,d/4,{edge:false});top=1.6;break}
  {box(g,w,.05,d,'#7fb0a8',0,0,0,{edge:false,cs:false});for(const sg of[-1,1]){box(g,w+.2,.14,.22,'#8a6a44',0,0,sg*d/2,{edge:false});box(g,.22,.14,d,'#8a6a44',sg*w/2,0,0,{edge:false})}
  box(g,.18,.12,d,'#8a6a44',0,0,0,{edge:false});const rc=pick(['#7fb84f','#9cc65a','#c9b84a']);for(let x=-w/2+.35;x<w/2-.2;x+=.38)for(let z=-d/2+.35;z<d/2-.2;z+=.38)if(Math.abs(x)>.2)box(g,.07,.28,.07,rc,x,.03,z,{edge:false,cs:false});
  const hx=w/2-.6,hz=-d/2+.6;for(const[a,c]of[[-1,-1],[1,-1],[-1,1],[1,1]])box(g,.06,.9,.06,'#6d5a48',hx+a*.35,0,hz+c*.35,{edge:false});box(g,.8,.06,.8,'#c9a46b',hx,.45,hz,{edge:false});add(prismGeo(1,.4,1),'#b0884a',g,hx,.9,hz);
  add(CYL(.03,.03,1,4),'#6d5a48',g,-w/4,.5,d/4,{edge:false});box(g,.5,.05,.05,'#6d5a48',-w/4,.8,d/4,{edge:false});box(g,.2,.3,.12,'#c2412f',-w/4,.6,d/4,{edge:false});add(CONE(.18,.12,8),'#d8c08a',g,-w/4,1.06,d/4,{edge:false});top=1.6;break}
case'ladang':{box(g,w,.06,d,'#8c6a44',0,0,0,{edge:false,cs:false});const crop=pick(['jagung','sayur','cabai']);
  for(let z=-d/2+.4;z<d/2-.2;z+=.62){box(g,w-.4,.14,.32,'#7a5a3e',0,.02,z,{edge:false,cs:false});for(let x=-w/2+.45;x<w/2-.3;x+=.42){
    if(crop==='jagung'){add(CYL(.03,.04,.75,4),'#7fa65a',g,x,.5,z,{edge:false,cs:false});box(g,.05,.12,.05,'#e3b23c',x,.82,z,{edge:false,cs:false})}
    else if(crop==='sayur')add(ICO(.15),pick(['#8fc46a','#6fa85c']),g,x,.25,z,{edge:false,cs:false});
    else{add(ICO(.13),'#5f8f55',g,x,.3,z,{edge:false,cs:false});box(g,.05,.05,.05,'#d0342c',x+.06,.38,z,{edge:false,cs:false})}}}
  fence(g,w,d-1.2,'#9a7a58');top=1.4;break}
case'kandang':{const L=w+.6,D=d+.6;for(let i=0;i<=16;i++){const t=i/16;for(const[x,z]of[[-L/2+t*L,-D/2],[-L/2+t*L,D/2],[-L/2,-D/2+t*D],[L/2,-D/2+t*D]])box(g,.07,.65,.07,'#8c6a44',x,-.1,z,{edge:false,cs:false})}/* tiang menancap 10 cm ke tanah */
  for(const sg of[-1,1]){box(g,L,.05,.05,'#8c6a44',0,.45,sg*D/2,{edge:false,cs:false});box(g,.05,.05,D,'#8c6a44',sg*L/2,.45,0,{edge:false,cs:false})}
  const bx=-w/2+1.1,bz=-d/2+1;box(g,2,1.5,1.6,'#9c6b45',bx,0,bz);add(prismGeo(1.9,.7,2.3),'#b8553a',g,bx,1.5,bz,{ry:Math.PI/2});box(g,.7,1,.05,'#4a3b30',bx,0,bz+.82,{edge:false});
  for(let i=0;i<3;i++)add(CYL(.25,.25,.45,10),'#e3c26a',g,w/2-.5,.25,-d/2+.6+i*.6,{rz:Math.PI/2});box(g,1.2,.25,.3,'#6d5a48',.6,0,d/2-.4);top=2.4;
  PENS.push({x:b.x,z:b.z,r:Math.min(w,d)/2-.4,kind:b.name.includes('Ayam')?'ayam':b.name.includes('Domba')?'domba':'sapi'});break}
case'pkl':{const v=b.v;if(v==='tenda'){for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1]])add(CYL(.035,.035,1.7,5),'#9a958c',g,x*(w/2-.1),.85,z*(d/2-.1),{edge:false});
    add(BX(w+.2,.06,d+.2),pick(['#e8692c','#3f7fb5','#2f9e5b']),g,0,1.75,0,{rx:-.12});box(g,w+.2,.42,.04,'#f6efe1',0,1.3,d/2+.1,{});box(g,w*.8,.18,.05,'#c2412f',0,1.38,d/2+.13,{edge:false});
    box(g,w-.4,.06,.6,'#c9a46b',0,.7,0);for(const x of[-.5,.5])box(g,.05,.7,.5,'#8c6a44',x*(w-.6),0,0,{edge:false});box(g,w-.4,.05,.3,'#8c6a44',0,.4,.6);glowBox(g,.12,.12,.12,'#fff3c4',0,1.55,0)}
  else{box(g,w,.75,d*.7,v==='bakso'?'#3f7fb5':v==='buah'?'#c9a46b':'#c2412f',0,.25,0);box(g,w+.06,.05,d*.7+.06,'#f6efe1',0,1,0,{edge:false});
    for(const sg of[-1,1])add(CYL(.18,.18,.06,10),'#26221f',g,sg*(w/2+.05),.18,0,{rz:Math.PI/2,edge:false});box(g,.05,.05,.9,'#6d5a48',w/2+.35,.55,0,{edge:false});
    if(v==='bakso'){box(g,w*.8,.38,d*.5,'#cfe3ea',0,1.05,0,{edge:false});add(CYL(.16,.16,.3,10),'#bdb8ae',g,w*.25,1.1,0,{})}
    else if(v==='buah'){for(let i=0;i<10;i++)add(SPH0(.09),pick(['#e3b23c','#d0342c','#7fb84f','#e8692c','#7b5ea7']),g,(i%5-2)*.2,1.1,(Math.floor(i/5)-.5)*.2,{edge:false,cs:false})}
    else{add(CYL(.1,.1,.35,8),'#bdb8ae',g,-.2,1.2,0,{});for(let i=0;i<6;i++)box(g,.08,.14,.02,pick(['#d0342c','#e3b23c','#3f7fb5','#2b2420']),.1+i*.08,1.25,d*.35+.03,{edge:false,cs:false})}
    add(CYL(.03,.03,1.4,5),'#6d5a48',g,-w/2+.1,1.3,0,{edge:false});add(CONE(.7,.35,8),pick(['#d2693f','#3f8a8c','#e0b04a','#c2412f']),g,-w/2+.1,2.05,0,{})}top=2.1;break}
case'cafeP':{for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1]])add(CYL(.07,.07,2,6),'#c9a46b',g,x*(w/2-.15),1,z*(d/2-.15),{edge:false});
  add(hipGeo(w+.8,1.1,d+.8),'#b89a5a',g,0,2,0);box(g,w-.6,.95,.45,'#9c6b45',0,0,-d/2+.5);box(g,w-.4,.07,.55,'#c9a46b',0,.95,-d/2+.5);
  for(let i=0;i<9;i++)glowBox(g,.07,.07,.07,pick(['#ffd34f','#ff8a5a','#7fd3ff','#ffffff']),-w/2-.3+i*(w+.6)/8,1.85-Math.sin(i/8*Math.PI)*.18,d/2+.42);
  glowBox(g,1,.3,.05,'#ffcc33',0,1.55,-d/2+.25);for(const[x,z]of[[-.8,1.4],[.9,1.6]]){add(CYL(.25,.25,.05,10),'#f6efe1',g,x,.62,z,{});add(CYL(.03,.03,.6,4),'#8c6a44',g,x,.3,z,{edge:false});
    add(CYL(.02,.02,1.6,4),'#8c6a44',g,x,.8,z,{edge:false});add(CONE(.75,.3,8),pick(['#e8692c','#2b9fa3','#e3b23c']),g,x,1.65,z,{});for(const s2 of[-1,1])box(g,.3,.35,.3,'#d8c08a',x+s2*.45,0,z,{edge:false})}top=3.2;break}
case'futsal':{box(g,w+.5,.05,d+.5,'#6f6a63',0,0,0,{edge:false,cs:false});box(g,w,.05,d,'#3f9a5a',0,.05,0,{edge:false,cs:false});
  for(let i=0;i<6;i++)box(g,w,.01,d/6,i%2?'#46a663':'#3f9a5a',0,.1,-d/2+d/12+i*d/6,{edge:false,cs:false});const ln=(lw,ld,x,z)=>box(g,lw,.01,ld,'#f6f4ef',x,.115,z,{edge:false,cs:false});
  ln(w,.06,0,d/2-.03);ln(w,.06,0,-d/2+.03);ln(.06,d,w/2-.03,0);ln(.06,d,-w/2+.03,0);ln(w,.06,0,0);add(new THREE.TorusGeometry(.9,.03,4,24),'#f6f4ef',g,0,.12,0,{rx:Math.PI/2,edge:false,cs:false});
  for(const sz of[-1,1]){box(g,1.6,.06,.06,'#f6f4ef',0,1,sz*(d/2-.05),{edge:false});for(const sx of[-.8,.8])box(g,.06,1,.06,'#f6f4ef',sx,0,sz*(d/2-.05),{edge:false});for(const sx of[-.8,.8])box(g,.06,.06,.5,'#f6f4ef',sx,1,sz*(d/2+.2),{edge:false});{if(!window.NETW){const cv=document.createElement('canvas');cv.width=cv.height=32;const c=cv.getContext('2d');c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=2;for(let i=0;i<=32;i+=8){c.beginPath();c.moveTo(i,0);c.lineTo(i,32);c.stroke();c.beginPath();c.moveTo(0,i);c.lineTo(32,i);c.stroke()}const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;window.NETW=t}
   const gn=(W,H,x,y,z,rx,ry)=>{const t=NETW.clone();t.needsUpdate=true;t.repeat.set(W*6,H*6);const m=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.DoubleSide,depthWrite:false}));m.position.set(x,y,z);m.rotation.set(rx,ry,0);m.userData.keep=1;g.add(m)};
   const zb=sz*(d/2+.45);gn(1.6,1,0,.5,zb,0,0);gn(1.6,.5,0,1,sz*(d/2+.2),Math.PI/2,0);for(const sx of[-.8,.8])gn(.5,1,sx,.5,sz*(d/2+.2),0,Math.PI/2);box(g,1.6,.04,.04,'#f6f4ef',0,.02,zb,{edge:false,cs:false})}}
  {if(!window.NETM){const cv=document.createElement('canvas');cv.width=cv.height=64;const c=cv.getContext('2d');c.strokeStyle='rgba(35,32,30,.85)';c.lineWidth=2;for(let i=0;i<=64;i+=8){c.beginPath();c.moveTo(i,0);c.lineTo(i,64);c.stroke();c.beginPath();c.moveTo(0,i);c.lineTo(64,i);c.stroke()}
    const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;window.NETM=t}const H=3.2,net=(len,x,z,ry)=>{const t=NETM.clone();t.needsUpdate=true;t.repeat.set(len*2.5,H*2.5);const m=new THREE.Mesh(new THREE.PlaneGeometry(len,H),new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.DoubleSide,depthWrite:false}));m.position.set(x,H/2+.05,z);m.rotation.y=ry;m.userData.keep=1;g.add(m)};
   const ex=w/2+.25,ez=d/2+.7;net(ex*2,0,ez,0);net(ex*2,0,-ez,0);net(ez*2,ex,0,Math.PI/2);/* sisi parkiran: kalau ada gerbang (b.gz), jaring dipotong selebar 1,4 + dua tiang pintu */if(b.gz!=null){const g0=b.gz-.7,g1=b.gz+.7;net(g0+ez,-ex,(g0-ez)/2,Math.PI/2);net(ez-g1,-ex,(g1+ez)/2,Math.PI/2);for(const z of[g0,g1])box(g,.08,H,.08,'#2b2420',-ex,0,z,{edge:false})}else net(ez*2,-ex,0,Math.PI/2);
   for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1],[-1,0],[1,0]])box(g,.08,H,.08,'#2b2420',x*ex,0,z*ez,{edge:false});for(const sz of[-1,1])box(g,ex*2,.05,.05,'#2b2420',0,H,sz*ez,{edge:false});for(const sx of[-1,1])box(g,.05,.05,ez*2,'#2b2420',sx*ex,H,0,{edge:false})}
  for(const[x,z]of[[-1,-1],[1,1]]){box(g,.12,4,.12,'#5d5a55',x*(w/2+.5),0,z*(d/2-1),{edge:false});box(g,.7,.3,.3,'#fff1b8',x*(w/2+.2),4,z*(d/2-1),{edge:false,cs:false})}top=4.4;break}
case'kafetaria':{box(g,w+.1,.12,d+.1,'#b89a72',0,0,0,{edge:false});for(let i=0;i<Math.floor(w/.9);i++)box(g,.03,.01,d,'#a8865c',-w/2+.45+i*.9,.125,0,{edge:false,cs:false});
  for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1],[-1,0],[1,0],[0,1]])if(!(x===0))box(g,.16,2.3,.16,'#6d4a2f',x*(w/2-.08),.12,z*(d/2-.08));add(hipGeo(w+.9,1,d+.9),'#c76b3d',g,0,2.42,0);box(g,w+.3,.14,d+.3,'#8c5a3c',0,2.32,0,{edge:false});
  box(g,w-.2,1.3,.1,'#e9dcc2',0,.12,-d/2+.06);box(g,.1,1,d*.55,'#e9dcc2',-w/2+.06,.12,-d*.2);box(g,.1,1,d*.55,'#e9dcc2',w/2-.06,.12,-d*.2);
  box(g,w-1.2,.9,.5,'#8c5a3c',0,.12,-d/2+.75);box(g,w-1.1,.06,.62,'#c9a46b',0,1.02,-d/2+.75);for(let i=0;i<4;i++)add(CYL(.13,.13,.24,10),pick(['#bdb8ae','#d0342c','#e3b23c']),g,-1.6+i*1.05,1.2,-d/2+.7,{});
  {const cv=document.createElement('canvas');cv.width=320;cv.height=48;const c=cv.getContext('2d');c.fillStyle='#2f6b6e';c.fillRect(0,0,320,48);c.fillStyle='#ffd34f';c.font='bold 27px sans-serif';c.textAlign='center';c.fillText('KAFETARIA GEMERLAP',160,34);const m=new THREE.Mesh(new THREE.PlaneGeometry(w*.72,.5),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}));m.position.set(0,1.75,-d/2+.13);m.userData.keep=1;g.add(m);
   const m2=m.clone();m2.position.set(0,2.05,d/2+.2);m2.scale.set(.8,.8,1);g.add(m2)}
  b.seats=[];for(const r of[-.95,.6,2.1])for(const x of[-1.9,1.9]){box(g,.85,.05,.62,'#f6f4ef',x,.74,r);box(g,.07,.62,.07,'#5d5a55',x,.12,r,{edge:false});
    for(const sx of[-1,1]){const cx=x+sx*.62;box(g,.34,.05,.34,'#8c5a3c',cx,.52,r,{edge:false});box(g,.05,.42,.34,'#8c5a3c',cx+sx*.17,.57,r,{edge:false});for(const lz of[-.13,.13])for(const lx of[-.13,.13])box(g,.03,.4,.03,'#6d4a2f',cx+lx,.12,r+lz,{edge:false,cs:false});b.seats.push({x:cx-sx*.05,z:r,ry:sx>0?-Math.PI/2:Math.PI/2,tx:x})}
    add(CYL(.07,.05,.1,8),pick(['#f6f4ef','#e3b23c']),g,x,.84,r,{edge:false,cs:false})}
  const strand=(a,b2,n)=>{for(let k=0;k<=n;k++){const t=k/n,x=a[0]+(b2[0]-a[0])*t,z=a[2]+(b2[2]-a[2])*t,y=a[1]+(b2[1]-a[1])*t-Math.sin(t*Math.PI)*.22;const m=new THREE.Mesh(SPHL,new THREE.MeshBasicMaterial({color:['#ffd34f','#ff6f61','#7fd3ff','#9be37a','#ff9ad5'][k%5]}));m.scale.setScalar(.7);m.position.set(x,y,z);m.userData.keep=1;g.add(m);TWINK.push({m,ph:Math.random()*6.28})}};
  const ex=w/2+.45,ez=d/2+.45,ey=2.36;strand([-ex,ey,ez],[ex,ey,ez],22);strand([-ex,ey,-ez],[-ex,ey,ez],18);strand([ex,ey,-ez],[ex,ey,ez],18);strand([-ex,ey,-ez],[ex,ey,-ez],22);strand([-w/2+.2,2.3,-d/2+1.4],[w/2-.2,2.3,d/2-.3],18);strand([w/2-.2,2.3,-d/2+1.4],[-w/2+.2,2.3,d/2-.3],18);top=3.4;break}
case'kost':{/* batch3: lantai bawah = garasi motor terbuka (motor parkir di dalam), lantai atas = kamar kost */const h=1.55,C=b.c||'#e9dcc2';
  box(g,w,h,d,C,0,h,0);flat(g,w,d,h*2,'#8c7b6a');box(g,w,h,.12,C,0,0,-d/2+.06);for(const sx of[-1,1])box(g,.12,h,d,C,sx*(w/2-.06),0,0);
  box(g,w-.24,.03,d-.12,'#7b766f',0,0,0,{edge:false,cs:false});box(g,w-.3,h-.15,.02,'#5d5a55',0,.05,-d/2+.13,{edge:false,cs:false});
  const np=Math.max(1,Math.round(w/2.2));for(let i=1;i<np;i++)box(g,.14,h,.14,C,-w/2+i*w/np,0,d/2-.08);box(g,w,.16,.16,'#9a958c',0,h-.16,d/2-.08,{edge:false});
  box(g,.4,.05,.05,'#fff3c4',0,h-.22,d/2-.2,{edge:false,cs:false});
  const n=Math.max(3,Math.floor(w/1.05)),uw=w/n;for(let i=0;i<n;i++){const x=-w/2+uw/2+i*uw,y=h;box(g,.4,.95,.05,['#6b4a35','#3f6e75','#8c4a3a'][i%3],x-.17,y+.05,d/2+.03,{edge:false,cs:false});box(g,.3,.32,.05,'#566e7c',x+.2,y+.6,d/2+.03,{edge:false,cs:false});box(g,.05,.05,.05,'#fff3c4',x,y+1.2,d/2+.05,{edge:false,cs:false})}
  box(g,w,.08,.55,'#9a958c',0,h,d/2+.27);for(let i=0;i<=n*2;i++)box(g,.03,.5,.03,'#5d5a55',-w/2+i*w/(n*2),h+.08,d/2+.52,{edge:false,cs:false});box(g,w,.04,.04,'#5d5a55',0,h+.56,d/2+.52,{edge:false});
  {const N=7,z0=-d/2+.25,z1=d/2+.1,st=(z1-z0)/N;for(let k=0;k<N;k++)box(g,.55,.07,st+.02,'#9a958c',w/2+.3,(k+1)*h/N-.07,z0+(k+.5)*st,{edge:false});
    {const ln=Math.hypot(z1-z0,h),r=new THREE.Mesh(BX(.04,.04,ln),MP('#5d5a55'));r.position.set(w/2+.56,h/2+.55,(z0+z1)/2);r.rotation.x=-Math.atan2(h,z1-z0);g.add(r);for(let k=0;k<=3;k++)box(g,.03,.55,.03,'#5d5a55',w/2+.56,k*h/3,z0+k*(z1-z0)/3,{edge:false,cs:false})}
    box(g,.6,.08,.6,'#9a958c',w/2+.3,h,d/2+.27);box(g,.05,.95,.45,'#6b4a35',w/2+.03,h+.05,d/2-.35,{edge:false,cs:false});box(g,.06,1.05,.55,'#f4efe4',w/2+.02,h+.02,d/2-.35,{edge:false,cs:false});box(g,.06,.06,.06,'#e3b23c',w/2+.07,h+.5,d/2-.2,{edge:false,cs:false})}
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.36),new THREE.MeshBasicMaterial({map:signTex(b.v||'KOST','#3f6e75')}));m.position.set(0,h*2-.35,d/2+.04);m.userData.keep=1;g.add(m)}
  for(const sx of[-1,1])box(g,.03,1.1,.03,'#5d5a55',sx*.8,h*2+.1,-d/4,{edge:false,cs:false});box(g,1.6,.02,.02,'#5d5a55',0,h*2+1.15,-d/4,{edge:false,cs:false});for(let k=0;k<5;k++)box(g,.22,.3,.02,pick(['#c2412f','#3f7fb5','#e3b23c','#f6f4ef','#3f8a5e']),-.6+k*.3,h*2+.82,-d/4,{edge:false,cs:false});
  {const nm=Math.max(2,Math.floor((w-.4)/.55));b.kostPark=[];for(let i=0;i<nm;i++)b.kostPark.push([-w/2+.35+(i+.5)*(w-.7)/nm,.05])}top=h*2+1.4;break}
case'garasi':{const n=b.bays||1,bw=w/n,H=2.6;box(g,w,H,d,b.c||'#e9e4d8',0,0,0);flat(g,w,d,H,'#8c8c86');b.doors=[];
  for(let i=0;i<n;i++){const x=-w/2+bw/2+i*bw,dw=Math.min(bw-.5,2.3);box(g,dw+.1,2.12,.06,'#2b2420',x,0,d/2+.03,{edge:false});const m=new THREE.Mesh(BX(dw,2.02,.05),M('#d8d2c4'));m.position.set(x,1.01,d/2+.08);m.userData.keep=1;m.userData.y0=1.01;g.add(m);for(let k=0;k<7;k++){const l=new THREE.Mesh(BX(dw,.02,.06),M('#a89f90'));l.position.set(0,-.85+k*.28,.005);m.add(l)}b.doors.push(m)}
  /* batch4: jalur aspal garasi digambar sebagai permukaan jalan (lihat GARAPRON) supaya menyatu dengan jalan */{const m=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w-.4,3.2),.4),new THREE.MeshBasicMaterial({map:signTex(b.sign||'GARASI',b.sc||'#2f6b6e')}));m.position.set(0,2.33,d/2+.04);m.userData.keep=1;g.add(m)}
  if(b.cross){glowBox(g,.5,.14,.05,'#d23b2e',w/2-.6,2.33,d/2+.05);glowBox(g,.14,.5,.05,'#d23b2e',w/2-.6,2.15,d/2+.05)}top=H+.7;break}
case'gadai':{box(g,w,2.5,d,'#f2f0e6',0,0,0);box(g,w+.04,.3,d+.04,'#2f8f5b',0,0,0,{edge:false,cs:false});flat(g,w,d,2.5,'#2f8f5b');win(g,w-1,d,2.5,1,false);door(g,d,'#2f8f5b',w/2-.55);{const sg=new THREE.Group();sg.rotation.y=Math.PI/2;g.add(sg);win(sg,d,w,2.5,1,true)}
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(w-.2,.38),new THREE.MeshBasicMaterial({map:signTex('PEGADAIAN','#2f8f5b','#ffd34f')}));m.position.set(0,2.2,d/2+.05);m.userData.keep=1;g.add(m)}box(g,.7,.45,.05,'#ffd34f',-w/2+.6,1.55,d/2+.05,{edge:false});top=3.2;break}
case'parkT':{if(b.name==='Parkiran Sawah Pak Darto'){/* pajangan di bagian belakang parkiran, hadap ke jalan: dulu truk tosca, kini mobil sedan tua berlumut GLB (83-mobil-relik.js) */
  const t=new THREE.Group();t.position.set(1.15,0,-d/2+2.3);t.rotation.y=-Math.PI/2;t.userData.keep=1;g.add(t);b.relikG=t}

for(let i=0;i<10;i++)add(ICO(.1+Math.random()*.06),'#9c958a',g,(Math.random()-.5)*(w-.4),.05,(Math.random()-.5)*(d-.6),{edge:false});
  for(let i=1;i<3;i++)box(g,.08,.35,.08,'#7a5236',-w/2+i*w/3,0,-d/2+.5,{edge:false});
  add(CYL(.04,.04,1.1,6),'#6d4a2f',g,w/2-.35,.55,d/2-.35,{edge:false});{const m=new THREE.Mesh(new THREE.PlaneGeometry(.9,.36),new THREE.MeshBasicMaterial({map:signTex('PARKIR','#3f8a5e')}));m.position.set(w/2-.35,1.15,d/2-.33);m.userData.keep=1;g.add(m)}top=1;break}
case'parkM':{box(g,w,.05,d,'#8d8678',0,0,0,{edge:false,cs:false});for(let i=0;i<=4;i++)box(g,.04,.01,d*.8,'#f6f4ef',-w/2+.2+i*(w-.4)/4,.06,0,{edge:false,cs:false});fenceSeg(g,-w/2,-d/2,w/2,-d/2);fenceSeg(g,-w/2,-d/2,-w/2,d/2);fenceSeg(g,w/2,-d/2,w/2,d/2);b.motG=g;top=1.2;break}
case'mini':{const H=2.5;box(g,w,H,d,'#f6f4ef',0,0,0);box(g,w+.06,.5,d+.06,'#2f5fa8',0,H-.5,0,{edge:false});box(g,w+.06,.16,d+.06,'#c2412f',0,H-.66,0,{edge:false});flat(g,w,d,H,'#d9d6cf',true);
  box(g,w-.5,1.55,.06,'#a9d6e5',0,.1,d/2+.02,{edge:false,cs:false});const nm=Math.max(3,Math.floor((w-.5)/1.2));for(let i=0;i<=nm;i++)box(g,.07,1.6,.08,'#5d5a55',-(w-.5)/2+i*(w-.5)/nm,.08,d/2+.04,{edge:false,cs:false});box(g,w-.5,.07,.08,'#5d5a55',0,1.68,d/2+.04,{edge:false,cs:false});
  {const L=box(g,.6,1.62,.04,'#cfe7ef',-.3,.09,d/2+.08,{edge:false,cs:false}),Rr=box(g,.6,1.62,.04,'#cfe7ef',.3,.09,d/2+.1,{edge:false,cs:false});for(const m of[L,Rr]){m.userData.keep=1;box(m,.04,1.62,.05,'#5d5a55',.28,-.81,0,{edge:false,cs:false});box(m,.04,1.62,.05,'#5d5a55',-.28,-.81,0,{edge:false,cs:false})}b.bankDoor={L,R:Rr,k:0,x0:.3,op:.56}}for(let i=0;i<nm;i++){const x=-(w-.5)/2+(i+.5)*(w-.5)/nm;if(Math.abs(x)<.9)continue;for(let r=0;r<3;r++)box(g,(w-.5)/nm-.3,.05,.2,'#e3b23c',x,.35+r*.4,d/2-.2,{edge:false,cs:false})}
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w-.6,5.5),.42),new THREE.MeshBasicMaterial({map:signTex('MINIMARKET 24 JAM','#2f5fa8','#ffd34f')}));m.position.set(0,H-.25,d/2+.05);m.userData.keep=1;g.add(m)}
  box(g,.55,1.3,.45,'#2f5fa8',w/2-.6,0,d/2+.35);box(g,.35,.25,.05,'#a9d6e5',w/2-.6,.95,d/2+.58,{edge:false,cs:false});for(let i=0;i<Math.floor(w/2.2);i++)acUnit(g,-w/2+1.1+i*2.2,H+.22,-d/2+.38,Math.PI);
  box(g,w,.06,1.3,'#d9cfbb',0,-.1,d/2+.65,{edge:false,cs:false});top=H+.6;break}
case'puing':{box(g,w+.6,.05,d+.6,'#3a3532',0,0,0,{edge:false,cs:false});for(let i=0;i<16;i++)box(g,.3+Math.random()*.6,.12+Math.random()*.35,.3+Math.random()*.5,pick(['#2b2420','#55504a','#6d675f','#4a3b30']),(Math.random()-.5)*w*.9,.05,(Math.random()-.5)*d*.9,{edge:false});
  box(g,.16,1.4,d*.7,'#4a4540',-w/2+.1,0,0,{edge:false});box(g,.16,.8,d*.5,'#4a4540',w/2-.1,0,-d/5,{edge:false});box(g,w*.55,1.1,.16,'#4a4540',-w/5,0,-d/2+.1,{edge:false});for(let i=0;i<4;i++)box(g,.08,.08,1.2,'#2b2420',(Math.random()-.5)*w*.7,.15,(Math.random()-.5)*d*.6,{edge:false});top=1.8;break}
case'pijat':{box(g,w+.1,.16,d+.1,'#a8865c',0,0,0,{edge:false});for(let i=0;i<Math.floor(d/.5);i++)box(g,w,.01,.03,'#8c6a44',0,.165,-d/2+.25+i*.5,{edge:false,cs:false});
  for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1],[0,1],[0,-1]])box(g,.15,2.2,.15,'#5a3d2a',x*(w/2-.08),.16,z*(d/2-.08));add(hipGeo(w+.9,1.1,d+.9),'#3f8a5e',g,0,2.36,0);box(g,w+.3,.14,d+.3,'#5a3d2a',0,2.26,0,{edge:false});
  box(g,w-.2,1.9,.1,'#efe3c8',0,.16,-d/2+.06);for(const sx of[-1,1])box(g,.1,1.9,d*.6,'#efe3c8',sx*(w/2-.06),.16,-d*.18);
  for(const sx of[-.95,.95])box(g,.05,1.5,1.9,'#c9b28a',sx,.16,-d/2+1.1,{edge:false});
  b.beds=[];for(const x of[-1.85,0,1.85]){box(g,.72,.42,1.75,'#7a5a3e',x,.16,-d/2+1.2);box(g,.66,.08,1.7,'#f6f4ef',x,.58,-d/2+1.2,{edge:false});box(g,.4,.06,.28,'#e9dcc2',x,.66,-d/2+1.85,{edge:false,cs:false});b.beds.push({x,z:-d/2+1.2})}
  for(const x of[-1.6,0,1.6]){box(g,.5,.3,.6,'#8c5a3c',x,.16,d/2-.9);box(g,.5,.5,.1,'#8c5a3c',x,.46,d/2-1.15,{edge:false});box(g,.32,.2,.25,'#5a3d2a',x,.16,d/2-.35,{edge:false})}
  for(const x of[-w/2+.5,w/2-.5]){add(CYL(.12,.12,.7,8),'#3f8a5e',g,x,.5,d/2-.35,{});add(ICO(.32),'#5f9a55',g,x,1.05,d/2-.35,{edge:false})}
  {const cv=document.createElement('canvas');cv.width=320;cv.height=56;const c=cv.getContext('2d');c.fillStyle='#3f2a1e';c.fillRect(0,0,320,56);c.fillStyle='#ffb3d9';c.font='bold 26px sans-serif';c.textAlign='center';c.fillText('PIJAT REFLEKSI',160,26);c.fillStyle='#ffd34f';c.font='bold 17px sans-serif';c.fillText('Mbok Sri • Buka s/d 23.00',160,47);
   const m=new THREE.Mesh(new THREE.PlaneGeometry(w*.7,.62),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}));m.position.set(0,2.0,d/2+.2);m.userData.keep=1;g.add(m)}
  for(let i=0;i<5;i++){const lp=glowBox(g,.16,.22,.16,pick(['#ff9ad5','#ffd34f','#ff6f61']),-w/2+.6+i*(w-1.2)/4,1.92,d/2+.32);lp.userData.keep=1}
  const strand=(a,b2,n)=>{for(let k=0;k<=n;k++){const t=k/n,x=a[0]+(b2[0]-a[0])*t,z=a[2]+(b2[2]-a[2])*t,y=a[1]+(b2[1]-a[1])*t-Math.sin(t*Math.PI)*.2;const m=new THREE.Mesh(SPHL,new THREE.MeshBasicMaterial({color:['#ff9ad5','#ffd34f','#c58cff','#7fd3ff','#ff6f61'][k%5]}));m.scale.setScalar(.7);m.position.set(x,y,z);m.userData.keep=1;g.add(m);TWINK.push({m,ph:Math.random()*6.28})}};
  const ex=w/2+.45,ez=d/2+.45,ey=2.3;strand([-ex,ey,ez],[ex,ey,ez],20);strand([-ex,ey,-ez],[-ex,ey,ez],16);strand([ex,ey,-ez],[ex,ey,ez],16);strand([-ex,ey,-ez],[ex,ey,-ez],20);
  b.pijG=g;top=3.4;break}
case'kuliner':{box(g,w+.1,.08,d+.1,'#cfc3ad',0,0,0,{edge:false});for(let i=1;i<Math.floor(w/.8);i++)box(g,.03,.01,d,'#b9ab92',-w/2+i*.8,.085,0,{edge:false,cs:false});
  const ST=[['PECEL LELE','#e8692c','#c2412f'],['BAKSO','#3f7fb5','#2f5f9a'],['SATE MADURA','#e3b23c','#8c5a3c'],['ES TEH','#2f9e5b','#2f7a4a']];b.stalls=[];
  ST.forEach(([t,c1,c2],i)=>{const x=-w/2+.8+i*(w-1.6)/3,z=-d/2+.75;for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]])add(CYL(.035,.035,1.9,5),'#9a958c',g,x+sx*.62,1.03,z+sz*.5,{edge:false});
    add(BX(1.45,.06,1.25),c1,g,x,1.98,z,{rx:-.12});box(g,1.1,.78,.55,c2,x,.08,z+.15);box(g,1.18,.05,.62,'#f6efe1',x,.86,z+.15,{edge:false});
    const cv=document.createElement('canvas');cv.width=200;cv.height=44;const c=cv.getContext('2d');c.fillStyle='#f6efe1';c.fillRect(0,0,200,44);c.fillStyle=c2;c.font='bold 24px sans-serif';c.textAlign='center';c.fillText(t,100,31);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.3),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}));m.position.set(x,1.62,z+.6);m.userData.keep=1;g.add(m);
    if(i===0){add(CYL(.2,.16,.1,10),'#3a3532',g,x-.3,.98,z+.1,{});for(let k=0;k<3;k++)box(g,.18,.03,.06,'#c9a46b',x+.05+k*.12,.93,z+.3,{edge:false,cs:false})}
    if(i===1){add(CYL(.19,.19,.34,10),'#bdb8ae',g,x-.25,1.06,z+.1,{});box(g,.5,.25,.25,'#cfe3ea',x+.25,.9,z+.15,{edge:false})}
    if(i===2){box(g,.7,.08,.22,'#3a3532',x,.92,z+.3,{edge:false});for(let k=0;k<6;k++){const e=glowBox(g,.05,.03,.05,'#ff7a1a',x-.3+k*.12,.97,z+.3);e.userData.keep=1}}
    if(i===3){for(let k=0;k<3;k++)add(CYL(.1,.1,.3,8),pick(['#c96a2b','#e3b23c','#7fb84f']),g,x-.3+k*.3,1.05,z+.1,{})}
    glowBox(g,.12,.12,.12,'#fff3c4',x,1.82,z);b.stalls.push({x,z:z-.25})});
  b.seats=[];for(const z of[.45,1.6])for(const x of[-1.85,0,1.85]){box(g,1.2,.05,.5,'#c9a46b',x,.62,z);for(const lx of[-.5,.5])box(g,.06,.6,.06,'#6d4a2f',x+lx,.06,z,{edge:false,cs:false});
    for(const sz of[-1,1]){box(g,1.2,.05,.2,'#8c6a44',x,.38,z+sz*.42,{edge:false});for(const lx of[-.5,.5])box(g,.05,.36,.05,'#6d4a2f',x+lx,.06,z+sz*.42,{edge:false,cs:false});for(const lx of[-.3,.3])b.seats.push({x:x+lx,z:z+sz*.44,ry:sz>0?Math.PI:0})}
    add(CYL(.08,.06,.08,8),'#f6f4ef',g,x-.2,.69,z,{edge:false,cs:false})}
  const pst=[[-w/2-.1,d/2+.1],[w/2+.1,d/2+.1]];for(const[x,z]of pst)box(g,.08,2.2,.08,'#5d5a55',x,0,z,{edge:false});
  {const strand=(a,b2,n)=>{for(let k=0;k<=n;k++){const t=k/n,x=a[0]+(b2[0]-a[0])*t,z=a[2]+(b2[2]-a[2])*t,y=a[1]+(b2[1]-a[1])*t-Math.sin(t*Math.PI)*.3;const m=new THREE.Mesh(SPHL,new THREE.MeshBasicMaterial({color:['#ffd34f','#ff6f61','#fff3c4'][k%3]}));m.scale.setScalar(.6);m.position.set(x,y,z);m.userData.keep=1;g.add(m);TWINK.push({m,ph:Math.random()*6.28})}};
   strand([-w/2-.1,2.2,d/2+.1],[w/2+.1,2.2,d/2+.1],18);strand([-w/2-.1,2.2,d/2+.1],[-w/2+.8,1.9,-d/2+1.3],10);strand([w/2+.1,2.2,d/2+.1],[w/2-.8,1.9,-d/2+1.3],10)}
  b.kulG=g;top=2.6;break}
case'padel':{/* lapangan padel: alas merah, lapangan biru bergaris putih, rangka kaca biru, net, 4 tiang lampu hijau, tribun penonton di sisi kiri */
  const cw=w-1.6,cx=(w-cw)/2,FR='#2f4fc4',GN='#9ccc3a';box(g,w+.6,.06,d+.6,'#b8483c',0,0,0,{edge:false,cs:false});box(g,cw,.04,d,'#2f63c0',cx,.06,0,{edge:false,cs:false});
  const ln=(lw,ld,x,z)=>box(g,lw,.01,ld,'#f6f4ef',cx+x,.1,z,{edge:false,cs:false});ln(cw,.05,0,d/2-.02);ln(cw,.05,0,-d/2+.02);ln(.05,d,cw/2-.02,0);ln(.05,d,-cw/2+.02,0);ln(cw,.04,0,d*.3);ln(cw,.04,0,-d*.3);ln(.04,d*.6,0,0);
  box(g,cw,.45,.02,'#1d2a4a',cx,.1,0,{edge:false});box(g,cw,.04,.05,'#f6f4ef',cx,.55,0,{edge:false,cs:false});for(const x of[-cw/2,cw/2])box(g,.06,.62,.06,GN,cx+x,0,0,{edge:false});
  const gl=new THREE.MeshBasicMaterial({color:0x9fc4ff,transparent:true,opacity:.22,depthWrite:false}),pane=(pw,ph,x,y,z,ry)=>{const m=new THREE.Mesh(BX(pw,ph,.03),gl);m.position.set(x,y,z);m.rotation.y=ry||0;m.userData.keep=1;g.add(m)};
  for(const z of[-d/2,d/2]){pane(cw,1.5,cx,.85,z);for(let k=0;k<=4;k++)box(g,.05,1.6,.05,FR,cx-cw/2+k*cw/4,.1,z,{edge:false});box(g,cw,.04,.04,FR,cx,1.7,z,{edge:false});box(g,cw,.03,.03,FR,cx,.9,z,{edge:false})}
  for(const sx of[-1,1]){const x=cx+sx*cw/2;for(const sz of[-1,1])pane(d*.18,1.0,x,.6,sz*(d/2-d*.09),Math.PI/2);for(let k=0;k<=6;k++)box(g,.04,1.6,.04,FR,x,.1,-d/2+k*d/6,{edge:false});box(g,.04,.04,d,FR,x,1.7,0,{edge:false});box(g,.03,.03,d,FR,x,1.1,0,{edge:false});box(g,.03,.03,d,FR,x,.6,0,{edge:false})}
  for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const x=cx+sx*(cw/2+.22),z=sz*d*.22;add(CYL(.04,.05,2.6,6),GN,g,x,1.3,z,{edge:false});box(g,.05,.05,.32,GN,x-sx*.12,2.6,z,{ry:Math.PI/2,edge:false});box(g,.22,.08,.14,'#2b2420',x-sx*.28,2.58,z,{edge:false});glowBox(g,.18,.02,.1,'#fff6d8',x-sx*.28,2.53,z)}
  /* tribun dimundurkan .45 dari lapangan (alas merah diperlebar ke kiri); b.trbP = posisi tribun utk penonton (79-padel-polisi) */
  box(g,.5,.06,d+.6,'#b8483c',-w/2-.5,0,0,{edge:false,cs:false});
  {const tx=-w/2-.33;b.trbP={tx,d};for(let r=0;r<3;r++){const x=tx+r*.45,h=.18+(2-r)*.22;box(g,.45,h,d*.7,'#9a948a',x+.225,.06,0);for(let k=0;k<8;k++)box(g,.38,.06,d*.7/8-.06,['#c2412f','#2f63c0','#e3b23c'][(r+k)%3],x+.225,.06+h,-d*.35+(k+.5)*d*.7/8,{edge:false,cs:false})}
    for(const z of[-d*.35-.05,d*.35+.05])box(g,1.38,.66,.05,'#7d776e',tx+.68,.06,z,{edge:false})}
  b.padelG=g;b.padelCx=cx;top=2.8;break}
case'parkir':{box(g,w,.05,d,'#7b766f',0,0,0,{edge:false,cs:false});/* lantai = bahan aspal jalan raya (#7b766f, tekstur 35-aspal) */const nc=b.nc=Math.max(3,Math.round((w-.4)/1.9));for(let i=0;i<=nc;i++)box(g,.06,.01,d*.42,'#f6f4ef',-w/2+.2+i*(w-.4)/nc,.06,-d*.25,{edge:false,cs:false});for(let i=0;i<=nc;i++)if(!b.lane)box(g,.06,.01,d*.42,'#f6f4ef',-w/2+.2+i*(w-.4)/nc,.06,d*.25,{edge:false,cs:false});
  if(b.lane){/* garis putus-putus jalur: tidak di Parkiran Sport Center & Parkiran Padel (permintaan pemilik) */if(b.name!=='Parkiran Sport Center'&&b.name!=='Parkiran Padel')for(let x=-w/2+.8;x<w/2-.8;x+=1.6)box(g,.8,.01,.1,'#efe6d2',x,.06,d*.25,{edge:false,cs:false});(b.fence||[]).forEach(f=>fenceSeg(g,...f))}
  if(b.ent!=null){const L=.75,a=Math.atan2(.14,L);add(BX(2.4,.04,L+.04),'#7b766f',g,b.ent,-.02,d/2+L/2,{rx:a,edge:false,cs:false})}
  b.parkG=g;box(g,.8,.35,.06,'#3f7fb5',w/2-.4,1.6,d/2,{edge:false});box(g,.05,1.6,.05,'#5d5a55',w/2-.4,0,d/2,{edge:false});top=1.8;break}
case'billboard':{for(const x of[-.9,.9])add(CYL(.07,.09,3.4,6),'#5d5a55',g,x,1.7,-.1,{edge:false});box(g,2.9,.12,.5,'#5d5a55',0,1.75,0,{edge:false});box(g,2.9,1.6,.1,'#2b2420',0,1.9,0);
  const cv=document.createElement('canvas');cv.width=256;cv.height=140;const tx=new THREE.CanvasTexture(cv),pm=new THREE.Mesh(new THREE.PlaneGeometry(2.75,1.45),new THREE.MeshBasicMaterial({map:tx}));pm.position.set(0,2.7,.06);pm.userData.keep=1;g.add(pm);
  b.setAd=(t1,t2,bg,fg)=>{const c=cv.getContext('2d');c.fillStyle=bg;c.fillRect(0,0,256,140);c.fillStyle=fg;c.textAlign='center';c.font='bold 30px sans-serif';c.fillText(t1,128,62);c.font='18px sans-serif';c.fillText(t2,128,98);c.fillStyle='rgba(255,255,255,.25)';c.fillRect(0,118,256,22);tx.needsUpdate=true};
  b.setAd(...[['DISEWAKAN','Hubungi 0812-xxxx','#f6f4ef','#2b2420'],['KOPI SENJA','Ngopi santai tiap sore','#e8692c','#fff'],['PASAR SEMBAKO','Murah, lengkap, dekat','#2f6b6e','#fff']][b.id%3]);for(const x of[-1,1])box(g,.1,.1,.4,'#fff1b8',x*.9,3.5,.25,{edge:false,cs:false});top=4;break}
case'syahbandar':{box(g,w,2.2,d,'#f2efe8',0,0,0);flat(g,w,d,2.2,'#2f5d7a');win(g,w,d,2.2,1);door(g,d);box(g,w+.1,.3,.08,'#2f5d7a',0,1.75,d/2+.05);
  add(CYL(.04,.04,3.2,6),'#d9d1c2',g,w/2+.5,1.6,d/2,{});box(g,.5,.32,.02,'#c2412f',w/2+.76,2.85,d/2,{edge:false});box(g,.5,.16,.02,'#f6f4ef',w/2+.76,2.77,d/2+.005,{edge:false,cs:false});
  add(new THREE.TorusGeometry(.22,.05,6,12,Math.PI),'#3a3532',g,-w/2+.5,1.2,d/2+.06,{rz:Math.PI,edge:false});box(g,.06,.5,.06,'#3a3532',-w/2+.5,1,d/2+.06,{edge:false});top=3.4;break}
case'gerbang':{box(g,w,1.9,d,'#f2efe8',0,0,0);flat(g,w,d,1.9,'#c2412f');box(g,w-.3,.7,.05,'#9cc9d9',0,.9,d/2+.02,{edge:false,cs:false});
  add(CYL(.06,.06,.9,6),'#f6f4ef',g,w/2+.3,.45,d/2+.6,{edge:false});box(g,3.2,.1,.1,'#e8692c',w/2+1.9,.85,d/2+.6,{edge:false});top=2.6;break}
case'umkmP':{const v=b.v;for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1]])add(CYL(.05,.05,1.8,5),'#c9a46b',g,x*(w/2-.08),.9,z*(d/2-.08),{edge:false});
  add(hipGeo(w+.5,.7,d+.5),v==='ban'||v==='souvenir'?pick(['#e8692c','#2b9fa3','#e3b23c']):'#b89a5a',g,0,1.8,0);box(g,w-.2,.8,.5,'#9c6b45',0,0,d/2-.35);box(g,w,.06,.55,'#c9a46b',0,.8,d/2-.35);
  if(v==='kelapa')for(let i=0;i<7;i++)add(SPH0(.13),'#6fa85c',g,-.5+(i%4)*.3,.95+Math.floor(i/4)*.2,d/2-.35,{edge:false});
  if(v==='jagung'){box(g,.6,.5,.4,'#3a3532',-.4,0,-.2,{edge:false});glowBox(g,.5,.05,.3,'#ff7a2a',-.4,.5,-.2);for(let i=0;i<4;i++)add(CYL(.05,.05,.3,6),'#e3b23c',g,-.55+i*.1,.6,-.2,{rz:Math.PI/2,edge:false})}
  if(v==='ban')for(let i=0;i<4;i++)add(TOR,pick(['#e86a8a','#3f7fb5','#e3b23c','#2f9e5b']),g,w/2+.35,.08+i*.1,0,{rx:Math.PI/2,edge:false});
  if(v==='souvenir')for(let i=0;i<6;i++)box(g,.12,.18,.03,pick(['#e86a8a','#3f7fb5','#e3b23c','#f6efe1','#7b5ea7']),-.6+i*.24,1.35,d/2,{edge:false,cs:false});
  if(v==='seafood'){box(g,.7,.5,.45,'#3a3532',0,0,-.3,{edge:false});glowBox(g,.6,.05,.35,'#ff7a2a',0,.5,-.3);add(CYL(.3,.3,.05,10),'#f6efe1',g,1.1,.6,.3,{})}
  top=2.4;break}
case'sewaBoat':{box(g,w+.3,.12,d+.3,'#a8865c',0,0,0);for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1]])box(g,.13,2,.13,'#f2f0ea',x*(w/2),0,z*(d/2));add(hipGeo(w+.7,.7,d+.7),'#2b9fa3',g,0,2,0);box(g,w-.2,.32,.06,'#e8692c',0,1.6,d/2+.08);box(g,w-.6,.13,.07,'#f6efe1',0,1.69,d/2+.09,{edge:false,cs:false});
  box(g,w-.6,.85,.4,'#f2f0ea',0,.1,d/2-.3);box(g,w-.5,.06,.5,'#2b9fa3',0,.95,d/2-.3);for(let i=0;i<4;i++)box(g,.22,.32,.12,'#e8692c',-w/2+.4+i*.25,1.2,-d/2+.2,{edge:false,cs:false});add(new THREE.TorusGeometry(.22,.06,6,12),'#e8692c',g,w/2-.2,1.2,-d/2+.15,{edge:false});box(g,1.3,.12,6,'#9b6b43',0,.1,-(d/2+3));for(let i=0;i<4;i++)for(const sg of[-1,1])add(CYL(.07,.07,1.4,6),'#6d4a2f',g,sg*.6,-.55,-(d/2+.8+i*1.6),{edge:false});
  for(let i=0;i<5;i++)box(g,.9,.6,.04,pick(['#e8692c','#e3b23c']),-w/2+.3+(i%2)*.2,0,d/2+.4+i*.0,{edge:false,cs:false});top=2.6;break}
case'umkm':{const v=b.v,c=pick(['#f0d7b0','#d9e4d0','#f3c9b6','#e9e0c8','#c9d8e6','#efd9a0']);box(g,w,1.9,d,c,0,0,0);box(g,w+.04,.25,d+.04,'#cfc6b6',0,0,0,{edge:false,cs:false});
  add(BX(w+.3,.08,d+.3),pick(['#8f9aa0','#a0643c','#7d8a8f']),g,0,2.02,0,{rx:.08});box(g,w-.5,.95,.05,'#3d4f5c',0,.55,d/2+.03,{edge:false,cs:false});box(g,w-.3,.06,.4,'#cfc6b6',0,.85,d/2+.2);
  const sc={laundry:'#3f7fb5',fotokopi:'#e3b23c',bengkel:'#c2412f',pangkas:'#2f6b6e',pulsa:'#d0342c',kopi:'#5a4030',kelontong:'#2f9e5b',jahit:'#7b5ea7'}[v]||'#3f7fb5';
  box(g,w-.2,.34,.06,sc,0,1.45,d/2+.05);box(g,w-.6,.14,.07,'#f6efe1',0,1.55,d/2+.06,{edge:false,cs:false});add(BX(w,.05,.6),sc,g,0,1.25,d/2+.3,{rx:.35});
  if(v==='bengkel')for(let i=0;i<3;i++)add(TOR,'#2b2420',g,w/2+.3,.08+i*.1,d/2-.2,{rx:Math.PI/2,edge:false});
  if(v==='pangkas'){add(CYL(.07,.07,.6,8),'#ffffff',g,w/2+.15,.9,d/2+.1,{});box(g,.15,.04,.15,'#d0342c',w/2+.15,.95,d/2+.1,{edge:false});box(g,.15,.04,.15,'#3f7fb5',w/2+.15,1.1,d/2+.1,{edge:false})}
  if(v==='laundry')for(let i=0;i<3;i++)box(g,.3,.25,.3,pick(['#3f7fb5','#f6efe1','#e86a8a']),-w/2+.4+i*.35,0,d/2+.45,{edge:false});
  if(v==='kopi'||v==='kelontong')for(const x of[-.5,.5]){add(CYL(.2,.2,.04,10),'#f6efe1',g,x,.5,d/2+.85,{});box(g,.5,.25,.2,'#8c6a44',x,0,d/2+1.2,{edge:false})}
  if(v==='pulsa')glowBox(g,.5,.5,.05,'#ffcc33',w/2-.3,1.2,d/2+.08);top=2.4;break}
case'cafeS':{for(const x of[-1,0,1])for(const z of[-1,1])add(CYL(.09,.09,1.3,6),'#6d4a2f',g,x*(w/2-.2),-.65,z*(d/2-.2),{edge:false});
  box(g,w,.14,d,'#a07a52',0,-.02,0);for(let i=0;i<14;i++)box(g,.02,.15,d,'#8a6644',-w/2+.2+i*(w-.4)/13,-.01,0,{edge:false,cs:false});
  for(const z of[-1,1]){box(g,w,.05,.05,'#6d4a2f',0,.62,z*d/2,{edge:false});for(let i=0;i<9;i++)box(g,.05,.62,.05,'#6d4a2f',-w/2+i*w/8,0,z*d/2,{edge:false,cs:false})}
  for(const[x,z]of[[-.9,-.7],[.9,-.7],[-.9,.7],[.9,.7]])add(CYL(.06,.06,2,6),'#6d4a2f',g,x,1,z,{edge:false});add(hipGeo(2.6,.9,2),'#b89a5a',g,0,2,0);
  const sdz=b.apSide||1;box(g,1.4,.9,.5,'#9c6b45',0,0,-sdz*.9);if(b.name==='Kafe Apung Kali Mati'){b.seats=[];for(const x of[-1.9,1.9])for(const s2 of[-1,1])b.seats.push({x:x+s2*.42,z:0,ry:s2>0?-Math.PI/2:Math.PI/2});
    for(let k=0;k<5;k++)box(g,1.2,.07,.34,'#8a6644',0,.06-k*.06,sdz*(d/2+.17+k*.3),{edge:false});for(const sx of[-.62,.62]){for(let k=0;k<4;k++)box(g,.05,.75,.05,'#6d4a2f',sx,-.1-k*.06,sdz*(d/2+.1+k*.42),{edge:false,cs:false});add(BX(.04,.04,1.7),'#6d4a2f',g,sx,.55,sdz*(d/2+.85),{rx:sdz*.12,edge:false,cs:false})}
    if(b.apPark){const px=b.apPark*4.7,pz=sdz*3.45;box(g,3.3,.05,1.2,'#7b766f',px,-.1,pz,{edge:false,cs:false});const c='#5d5a55';fenceSeg(g,px-1.65,sdz*2.85,px+1.65,sdz*2.85,c);fenceSeg(g,px-1.65,sdz*2.85,px-1.65,sdz*4.05,c);fenceSeg(g,px+1.65,sdz*2.85,px+1.65,sdz*4.05,c);b.apG=g}}
  for(const x of[-2,2]){add(CYL(.28,.28,.05,10),'#f6efe1',g,x*.95,.6,0,{});add(CYL(.04,.04,.6,4),'#6d4a2f',g,x*.95,.3,0,{edge:false});for(const s2 of[-1,1])box(g,.3,.35,.3,'#d8c08a',x*.95+s2*.42,0,0,{edge:false})}
  for(let i=0;i<10;i++)glowBox(g,.07,.07,.07,pick(['#ffd34f','#ff8a5a','#7fd3ff','#ffffff']),-w/2+.2+i*(w-.4)/9,1.75,d/2);top=3;break}
case'deret':{const uw=b.uw,ud=b.ud,roofs=['#a9503a','#8c5a43','#b8673f','#9a4a36','#6f7a80'];for(const u of b.units){const s2=new THREE.Group();s2.position.set(u.x,0,u.z);s2.rotation.y=u.ry;g.add(s2);
  box(s2,uw+.02,.1,ud+.6,'#d6ccb0',0,-.12,.25,{cs:false});
  if(b.v==='ruko'){const c=pick(c3);box(s2,uw-.03,2.9,ud,c,0,0,0);{const bg=new THREE.Group();bg.rotation.y=Math.PI;s2.add(bg);win(bg,uw,ud,2.9,2,false);const ui=b.units.indexOf(u);if(ui===0||ui===b.units.length-1){const sg=new THREE.Group();sg.rotation.y=ui===0?-Math.PI/2:Math.PI/2;s2.add(sg);win(sg,ud,uw,2.9,2,false)}}box(s2,uw+.02,.18,ud+.2,'#8c7b6a',0,2.9,0);shopFront(s2,0,ud/2,uw,rukoShop(b,b.units.indexOf(u),b.units.length));
    add(BX(uw-.1,.06,.7),pick(['#d2693f','#3f8a8c','#e0b04a','#c2412f']),s2,0,1.25,ud/2+.32,{rx:.3});
    box(s2,uw-.25,.3,.06,pick(['#c2412f','#2f6b6e','#e3b23c','#3f7fb5']),0,1.55,ud/2+.05);box(s2,.5,.55,.05,'#566e7c',0,2.05,ud/2+.03,{edge:false,cs:false});for(let k=0;k<5;k++)box(s2,.025,.55,.07,'#2b2420',-.2+k*.1,2.05,ud/2+.05,{edge:false,cs:false})}
  else{const h=2.2,c=pick(c3);box(s2,uw-.03,h,ud,c,0,0,0);box(s2,uw,.3,ud+.02,'#cfc6b6',0,0,0,{edge:false,cs:false});add(prismGeo(ud+.35,.85,uw+.04),pick(roofs),s2,0,h,0,{ry:Math.PI/2});
    door(s2,ud,pick(['#5a4030','#3f6e75','#8c4a3a']),-.45);box(s2,.6,.7,.04,'#f4efe4',.45,1.05,ud/2+.02,{edge:false,cs:false});box(s2,.46,.54,.05,'#566e7c',.45,1.12,ud/2+.035,{edge:false,cs:false});
    box(s2,uw-.1,.07,.6,pick(roofs),0,h-.15,ud/2+.3,{});if(rnd()<.5)pot(s2,.5,ud/2+.45);if(rnd()<.4)tandon(s2,0,h+.3,-ud/4)}}top=3.6;break}
default:box(g,w,2,d,'#ddd',0,0,0)}
texify(g,1);if(b.doors)b.doors.forEach(m=>m.children.forEach(c=>c.userData.keep=1));mergeGroup(g);g.position.set(b.x,b.y0||.12,b.z);if(b.ry)g.rotation.y=b.ry;
if(['umkmP','cafeP','sewaBoat'].includes(b.kind))beachLights(g,w,d,Math.max(1.4,Math.min(top-.25,2.3)));
if(MERGEB){for(const k in b){const v=b[k];if(v&&v.isObject3D&&v!==g&&v!==b.g)v.userData.keep=1}mergeGroup(g);batchTwinks(g)}g.traverse(o=>{if(o.isMesh)o.userData.bid=b.id});b.top=top;b.g=g;world.add(g)}


// lahan pertanian & peternakan berderet mengikuti jalan
{const FN={sawah:['Sawah Pak Darto','Sawah Bu Ijah','Sawah Kelompok Tani Makmur','Sawah Pak Gultom'],ladang:['Ladang Jagung Pak Udin','Kebun Sayur Bu Sri','Ladang Cabai Pak Bonar'],kandang:['Kandang Domba Pak Slamet','Peternakan Sapi Pak Haji','Peternakan Ayam Bu Wati']};
  const ord=['sawah','kandang','sawah','ladang','kandang','ladang','sawah','kandang'],cnt={sawah:0,ladang:0,kandang:0};let made=0;
  const pref=EDGES.filter(e=>/^(W0-W8|W8-W2|W2-K2|K2-W5|W5-P3|W0-N2)$/.test(e.a+'-'+e.b)).concat(EDGES);
  for(const e of pref){if(made>=ord.length)break;for(const sd of[1,-1]){let i=8;while(i<e.pts.length-8&&made<ord.length){const k=ord[made],w=k==='kandang'?5:k==='sawah'?9.5:6,d=k==='kandang'?4.2:k==='sawah'?6.8:4.4;
    const[Lf,Rf]=sides(e.pts,2*(2.05+d/2+.45)),p=sd>0?Lf[i]:Rf[i],c=e.pts[i],ry=Math.atan2(c[0]-p[0],c[1]-p[1]),Rr=mkRect(p[0],p[1],w+.8,d+.8,ry);
    if(validRect(Rr)){RECTS.push(Rr);mk(k,FN[k][cnt[k]++%FN[k].length],p[0],p[1],w,d,{at:[p[0],p[1]],ry});made++;
      if(made===1){const kw=5,kd=4.2,[L2,R2]=sides(e.pts,2*(2.05+kd/2+.45));for(let o=11;o<60;o++){let done=false;for(const j of[i+o,i-o]){if(j<4||j>e.pts.length-5)continue;const q=sd>0?L2[j]:R2[j],c2=e.pts[j],r2=Math.atan2(c2[0]-q[0],c2[1]-q[1]),R3=mkRect(q[0],q[1],kw+.8,kd+.8,r2);
        if(validRect(R3)){RECTS.push(R3);mk('kandang',FN.kandang[cnt.kandang++],q[0],q[1],kw,kd,{at:[q[0],q[1]],ry:r2});made++;done=true;break}}if(done)break}}
      i+=Math.ceil((w+1.2)/.5)}else i+=3}}}}
{const VK=['bakso','buah','kopi','tenda','bakso','buah','tenda','kopi','bakso','tenda','buah','kopi'],VN={bakso:'Gerobak Bakso',buah:'Pedagang Buah',kopi:'Kopi Keliling',tenda:'Tenda Pecel Lele'};let n=0;
  EDGES.forEach((e,ei)=>{for(let i=10;i<e.pts.length-10&&n<12;i+=8){for(const sg of[1,-1]){if(n>=12)break;const[Lf,Rf]=sides(e.pts,6.6),p=sg>0?Lf[i]:Rf[i],v=VK[n];const w=v==='tenda'?2.2:1.3,d=v==='tenda'?1.6:1;
    const ry=Math.atan2(e.pts[i][0]-p[0],e.pts[i][1]-p[1]),R=mkRect(p[0],p[1],w+.3,d+.3,ry);if(!validRect(R))continue;if(n!==5){RECTS.push(R);mk('pkl',VN[v]+' '+(n+1),p[0],p[1],w,d,{at:p,ry,v})}n++;i+=10}}})}
{for(let i=B.length-1;i>=0;i--){const b=B[i];if(['men','kum','deret','umkm','pkl','lapak','elit'].includes(b.kind)&&Math.hypot(b.x-RC[0],b.z-RC[1])<14.5){B.splice(i,1);const k=RECTS.indexOf(b.R);if(k>=0)RECTS.splice(k,1)}}}
{const e=EDGES.find(q=>q.out),i=e.pts.findIndex(p=>p[0]<-44),p=e.pts[i],q=e.pts[i+2],tx=q[0]-p[0],tz=q[1]-p[1],l=Math.hypot(tx,tz),nx=-tz/l,nz=tx/l,x=p[0]+nx*4.4,z=p[1]+nz*4.4,ry=Math.atan2(p[0]-x,p[1]-z);/* Pos Gerbang Kota dihapus (permintaan pemilik); gapura gerbang (GATE) tetap */GATE={p,nx,nz,ry:Math.atan2(tx,tz)}}
['Kejaksaan Negeri','Pengadilan Negeri'].forEach(n=>{const b=named[n];if(!b)return;const i=RECTS.indexOf(b.R);if(i>=0)RECTS.splice(i,1);const off=2.05+b.d/2+.5,C=[];
  EDGES.forEach(e=>{if(e.out||/R[NESW]/.test(e.a+e.b))return;const[L,Rr]=sides(e.pts,2*off);e.pts.forEach((c,k)=>{if(k<4||k>e.pts.length-5)return;for(const p of[L[k],Rr[k]]){const dd=Math.hypot(p[0]-b.x,p[1]-b.z);if(dd<7)C.push([dd,p,c])}})});C.sort((a,b)=>a[0]-b[0]);
  for(const[,p,c]of C){const ry=Math.atan2(c[0]-p[0],c[1]-p[1]),Rr=mkRect(p[0],p[1],b.w+.8,b.d+.8,ry);if(validRect(Rr)){b.x=p[0];b.z=p[1];b.ry=ry;b.R=Rr;RECTS.push(Rr);return}}if(i>=0)RECTS.push(b.R)});
{const picks=[];['N1','S1','W1','M1','P1','K1','MK','M0','W8','K2','P3','N2','W0','W2','W5','S2','C1','C2','C4'].forEach(nk=>{if(picks.length>=3)return;const n=ND[nk];for(const o of[4.6,6,7.5])for(const[sx,sz]of[[1,1],[-1,1],[1,-1],[-1,-1]]){if(picks.length>=3||picks.some(q=>Math.hypot(q[0]-n[0],q[1]-n[1])<10))break;const x=n[0]+sx*o,z=n[1]+sz*o;if(picks.some(q=>Math.hypot(q[0]-x,q[1]-z)<16))continue;const Rr=mkRect(x,z,3.4,1.6,faceRoad(x,z));
    if(okPt(x,z,false,.6)&&validRect(Rr)){RECTS.push(Rr);picks.push([x,z]);mk('billboard','Billboard '+(picks.length),x,z,2.6,.8,{at:[x,z],ry:Math.atan2(n[0]-x,n[1]-z)});break}}})}
function rmR(b){let r=null;for(let k=RECTS.length-1;k>=0;k--){const q=RECTS[k];if(q===b.R||(!q.tl&&Math.abs(q.x-b.x)<.06&&Math.abs(q.z-b.z)<.06)){r=q;RECTS.splice(k,1)}}return r}
function roadside(b,w,d){let bd=1e9,bp=null;for(const e of EDGES){if(e.out)continue;for(const p of e.pts){const q=(p[0]-b.x)**2+(p[1]-b.z)**2;if(q<bd){bd=q;bp=p}}}if(!bp)return;
  const ry=Math.round(Math.atan2(bp[0]-b.x,bp[1]-b.z)/(Math.PI/2))*(Math.PI/2),fx=-Math.sin(ry),fz=-Math.cos(ry),i=rmR(b)?1:-1;
  for(const k of[0,.5,1,1.5,2,3]){const x=bp[0]+fx*(2.05+.7+d/2+k),z=bp[1]+fz*(2.05+.7+d/2+k),Rr=mkRect(x,z,w+.8,d+.8,ry);if(!RECTS.some(q=>overlap(Rr,q))){b.x=x;b.z=z;b.ry=ry;b.w=w;b.d=d;b.R=Rr;RECTS.push(Rr);return}}if(i>=0)RECTS.push(b.R)}
function relocate(b,x0,z0,mr,ryf){if(!b)return;const i=RECTS.indexOf(b.R);if(i>=0)RECTS.splice(i,1);for(let r=0;r<=mr;r+=.4){const n=r?Math.ceil(r*4):1;for(let k=0;k<n;k++){const a=k/n*6.283,x=x0+Math.cos(a)*r,z=z0+Math.sin(a)*r,ry=ryf?ryf(x,z):faceRoad(x,z),Rr=mkRect(x,z,b.w+.8,b.d+.8,ry);
  if(okPt(x,z,false,.6)&&validRect(Rr)){b.x=x;b.z=z;b.ry=ry;b.R=Rr;RECTS.push(Rr);return true}}}if(i>=0)RECTS.push(b.R);return false}
{const B2=named['Billboard 2']||B.find(b=>b.name==='Billboard 2'),B3=B.find(b=>b.name==='Billboard 3'),sw=B.find(b=>b.name==='Sawah Bu Ijah'),dp=named['Gedung DPRD'];
  if(B2&&sw){const n=ND.W0;relocate(B2,(n[0]+sw.x)/2-1.5,(n[1]+sw.z)/2-2.5,6,(x,z)=>Math.atan2(n[0]-x,n[1]-z))}
  if(B3&&dp){const f=dp.ry||0,ox=dp.w/2+1.9,oz=dp.d/2-.5,x=dp.x+Math.cos(f)*ox+Math.sin(f)*oz,z=dp.z-Math.sin(f)*ox+Math.cos(f)*oz;relocate(B3,x,z,4,()=>f)}
  const rs=named['RS Swasta Medika'],pk=B.find(b=>b.name==='Pangkas Rambut Madura');if(rs&&pk)relocate(rs,pk.x-1,pk.z+4.5,10)}
function placeAt(b,x,z,ry){if(!b)return;const i=RECTS.indexOf(b.R);if(i>=0)RECTS.splice(i,1);const Rr=mkRect(x,z,b.w+.8,b.d+.8,ry);
  for(let k=B.length-1;k>=0;k--){const o=B[k];if(o===b||!o.R)continue;if(overlap(Rr,o.R)){if(['men','kum','deret','pkl','lapak','umkm','elit'].includes(o.kind)){B.splice(k,1);const j=RECTS.indexOf(o.R);if(j>=0)RECTS.splice(j,1)}}}
  RECTS.push(Rr);b.x=x;b.z=z;b.ry=ry;b.R=Rr;for(const o of B){if(o!==b&&o.R&&o.kind!=='park'&&overlap(Rr,o.R))relocate(o,o.x+(o.x-x)*.5,o.z+(o.z-z)*.5,14)}}
{const zf=d=>-8-2.05-d/2-.5,pb=named['PT Tekstil Sinar Jaya'],ms=named['Mess Buruh'],sb=named['Kantor Serikat Buruh'];if(pb&&ms&&sb){
  placeAt(pb,12,zf(pb.d),0);placeAt(ms,12+pb.w/2+.4+ms.w/2+.4+.6,zf(ms.d),0);const sx=12-pb.w/2-.4-sb.w/2-.4-.6;placeAt(sb,sx,zf(sb.d),0);
  const pd=mk('padel','Lapangan Padel Sinar Jaya',0,0,7.2,9,{at:[0,0],ry:0});pd.R=mkRect(0,0,1,1,0);const px=sx-sb.w/2-.4-pd.w/2-.4-.6,FZ=-8-1.86;placeAt(pd,px,FZ-.3-pd.d/2,0);/* kawasan padel menempel bibir jalan */
  const pk=mk('parkir','Parkiran Padel',0,0,4.6,9,{at:[0,0],ry:0});pk.R=mkRect(0,0,1,1,0);placeAt(pk,px-pd.w/2-.4-pk.w/2-.4-.4,FZ-pk.d/2,0);
  /* parkiran dirapatkan ke lapangan (satu kawasan) */{const i=RECTS.indexOf(pk.R);if(i>=0)RECTS.splice(i,1);pk.x=pd.x-pd.w/2-.3-.12-pk.w/2;pk.R=mkRect(pk.x,pk.z,pk.w+.1,pk.d+.8,0);RECTS.push(pk.R)}
  /* parkir gaya futsal: satu baris petak di belakang, jalur di depan, pagar keliling dengan pintu masuk + ramp aspal ke jalan */
  {const hw=pk.w/2,hd=pk.d/2,ex=-hw+1.5;pk.lane=1;pk.ent=ex;pk.fence=[[-hw,hd,ex-1.2,hd],[ex+1.2,hd,hw,hd],[-hw,-hd,hw,-hd],[-hw,-hd,-hw,hd],[hw,-hd,hw,hd]]}}}
// kompleks olahraga di belakang SPBU Gerbang Utara: jalan masuk, parkiran, futsal, kafetaria
{const sp=named['SPBU Gerbang Utara'];if(sp){const dx=sp.x-sp.w/2-2.2,zb=sp.z-sp.d/2;
  const fixed=(kind,name,x,z,w,d,ry=0)=>{const Rr=mkRect(x,z,w+.8,d+.8,ry);for(let i=B.length-1;i>=0;i--){const b=B[i];if(['men','kum','deret','pkl','lapak','umkm','elit','billboard'].includes(b.kind)&&b.R&&overlap(Rr,b.R)){B.splice(i,1);const k=RECTS.indexOf(b.R);if(k>=0)RECTS.splice(k,1)}}
    if(RECTS.some(o=>overlap(Rr,o))||corners(Rr).some(p=>gd(RG,p[0],p[1],3)<1.9))return null;RECTS.push(Rr);return mk(kind,name,x,z,w,d,{at:[x,z],ry})};
  const base=RECTS.slice(),pb=named['PT Tekstil Sinar Jaya'],ms=named['Mess Buruh'];const clr=Rr=>{for(let i=B.length-1;i>=0;i--){const b=B[i];if(['men','kum','deret','pkl','lapak','umkm','elit','billboard'].includes(b.kind)&&b.R&&overlap(Rr,b.R)){B.splice(i,1);const k=RECTS.indexOf(b.R);if(k>=0)RECTS.splice(k,1);const j=base.indexOf(b.R);if(j>=0)base.splice(j,1)}}};
  const fx2=(kind,name,x,z,w,d,pad)=>{const Rr=mkRect(x,z,w+pad,d+pad,0);clr(Rr);if(base.some(o=>overlap(Rr,o))||corners(Rr).some(p=>gd(RG,p[0],p[1],3)<1.9))return null;RECTS.push(Rr);return mk(kind,name,x,z,w,d,{at:[x,z],ry:0})};
  const backZ=Math.min(zb,pb?pb.z-pb.d/2:zb,ms?ms.z-ms.d/2:zb),pz0=backZ-1.2,pd=5,px0=pb?pb.x-pb.w/2:dx-10,px1=dx+3.6,kw=7.2,kd=6;
  const DR=mkRect(dx,(-9.9+pz0)/2,2.6,Math.abs(pz0+9.9),0);clr(DR);if(!base.some(o=>overlap(DR,o))){RECTS.push(DR);SPORT={x:dx,z0:-8.7,z1:pz0+.2}}
  const pk=fx2('parkir','Parkiran Sport Center',(px0+px1)/2,pz0-pd/2,px1-px0,pd,.1);named['Parkiran Sport Center']=pk;if(pk)pk.skipX=[dx-pk.x];
  named['Kafetaria Gemerlap']=fx2('kafetaria','Kafetaria Gemerlap',dx,pz0-pd-kd/2-.06,kw,kd,.05);
  named['Pijat Refleksi Mbok Sri']=fx2('pijat','Pijat Refleksi Mbok Sri',dx-kw/2-.5-2.8,pz0-pd-2.5-.06,5.6,5,.05);
  named['Lapangan Futsal']=fixed('futsal','Lapangan Futsal Gerbang',dx+7.4,pz0-pd-.2,6.4,10.5)}}
// ladang di tengah kota jadi sentra kuliner kaki lima (pecel lele dkk)
{const ld=B.find(b=>b.kind==='ladang'&&b.name==='Ladang Jagung Pak Udin')||B.find(b=>b.kind==='ladang');if(ld){let bd=1e9,bp=[ld.x,ld.z+1];for(const e of EDGES)for(const p of e.pts){const q=(p[0]-ld.x)**2+(p[1]-ld.z)**2;if(q<bd){bd=q;bp=p}}
  const ang=Math.atan2(bp[0]-ld.x,bp[1]-ld.z),r0=ld.ry||0;let ry=Math.round(ang/(Math.PI/2))*(Math.PI/2);const i=RECTS.indexOf(ld.R);if(i>=0)RECTS.splice(i,1);let Rr=mkRect(ld.x,ld.z,ld.w+.8,ld.d+.8,ry);
  if(RECTS.some(o=>overlap(Rr,o))){ry=Math.cos(ang)>=0?0:Math.PI;Rr=mkRect(ld.x,ld.z,ld.w+.8,ld.d+.8,ry)}RECTS.push(Rr);ld.R=Rr;ld.ry=ry;
  ld.kind='kuliner';ld.name='Sentra Pecel Lele Kaki Lima';ld.owner=ld.own0=OWN.kuliner;ld.tag='pkl';named[ld.name]=ld}}
// terminal: jalur parkir bus di belakang + jalur putar
{const tb=named['Terminal Bus'];if(tb){{const i=RECTS.indexOf(tb.R);if(i>=0)RECTS.splice(i,1);tb.x-=5;tb.ry=Math.round((tb.ry||0)/(Math.PI/2))*(Math.PI/2);tb.R=mkRect(tb.x,tb.z,tb.w+.8,tb.d+.8,tb.ry);RECTS.push(tb.R)}const f=tb.ry||0,L=(lx,lz)=>[tb.x+Math.cos(f)*lx+Math.sin(f)*lz,tb.z-Math.sin(f)*lx+Math.cos(f)*lz],hw=tb.w/2+2.6,z0=tb.d/2+1.2,z1=-(tb.d/2+11);
  const R0=mkRect(...L(0,(z0+z1)/2),hw*2+1,z0-z1+1,f);for(let i=B.length-1;i>=0;i--){const b=B[i];if(b===tb)continue;if(['men','kum','deret','pkl','lapak','umkm','elit'].includes(b.kind)&&(dRect(R0,b.x,b.z)<Math.max(b.w,b.d)/2+.4)){B.splice(i,1);const k=RECTS.indexOf(b.R);if(k>=0)RECTS.splice(k,1)}}
  for(const b of B){if(b!==tb&&b.kind!=='park'&&dRect(R0,b.x,b.z)<Math.max(b.w,b.d)/2)relocate(b,b.x+(b.x-tb.x)*.6,b.z+(b.z-tb.z)*.6,12)}RECTS.push(R0);tb.bay={L,hw,z0,z1,slots:[-3.6,-.9,1.8].map(x=>({x,busy:0}))};const rd=named['RSUD Tanjung Sari'];if(rd){const p=L(-(hw+5.2),tb.d/2-.6);relocate(rd,p[0],p[1],5)}}}
{const gl=B.find(b=>b.kind==='galian');if(gl){
  for(let k=B.length-1;k>=0;k--){const o=B[k];if(['pkl','lapak'].includes(o.kind)&&Math.hypot(o.x-gl.x,o.z-gl.z)<gl.w/2+4){B.splice(k,1);for(let j=RECTS.length-1;j>=0;j--){const q=RECTS[j];if(q===o.R||(Math.abs(q.x-o.x)<.06&&Math.abs(q.z-o.z)<.06))RECTS.splice(j,1)}roadside(gl,gl.w,gl.d)}}}}
{const oe=EDGES.find(q=>q.out);if(oe){const P=oe.pts.filter((p,i)=>i%2===0),near=(x,z)=>{let m=1e9,bp=null;for(const p of P){const d=Math.hypot(p[0]-x,p[1]-z);if(d<m){m=d;bp=p}}return[m,bp]};
  for(const b of B.slice()){if(!b.R||b.kind==='gerbang'&&false)continue;const cs=corners(b.R);let mn=1e9;for(const c of cs){const[d]=near(c[0],c[1]);if(d<mn)mn=d}if(mn>=3.1||mn<.01)continue;
    const[,bp]=near(b.x,b.z),bi=Math.max(1,Math.min(P.length-2,P.indexOf(bp))),tx0=P[bi+1][0]-P[bi-1][0],tz0=P[bi+1][1]-P[bi-1][1],tl=Math.hypot(tx0,tz0)||1;let ux=tz0/tl,uz=-tx0/tl;if(ux*(b.x-bp[0])+uz*(b.z-bp[1])<0){ux=-ux;uz=-uz}const sh=3.15-mn,old=rmR(b);let done=false;for(const ex of[0,.5,1,1.5,2.5])for(const lt of[0,1,-1,2,-2]){if(done)break;const nx=b.x+ux*(sh+ex)+uz*lt,nz=b.z+uz*(sh+ex)-ux*lt,Rr=mkRect(nx,nz,b.R.hw*2,b.R.hd*2,b.R.ry);
      for(let k=B.length-1;k>=0;k--){const o=B[k];if(o!==b&&o.R&&['men','kum','pkl','lapak'].includes(o.kind)&&overlap(Rr,o.R)){B.splice(k,1);rmR(o)}}
      if(RECTS.some(q=>overlap(Rr,q))||!okPt(nx,nz,false,0))continue;b.x=nx;b.z=nz;b.R=Rr;RECTS.push(Rr);done=true}if(!done&&old)RECTS.push(old)}}}
// ---- r29: polres lurus + kost, garasi pasar & garasi ambulans, RSUD mepet terminal, kafe apung, parkir sport berjalur ----
{const HS=['men','kum','deret','pkl','lapak','umkm','elit','billboard'],LWl=(b,lx,lz)=>{const f=b.ry||0;return[b.x+Math.cos(f)*lx+Math.sin(f)*lz,b.z-Math.sin(f)*lx+Math.cos(f)*lz]};
  const drop=o=>{const i=B.indexOf(o);if(i>=0)B.splice(i,1);for(let k=RECTS.length-1;k>=0;k--){const q=RECTS[k];if(q===o.R||(!q.tl&&Math.abs(q.x-o.x)<.06&&Math.abs(q.z-o.z)<.06))RECTS.splice(k,1)}};
  const clearR=Rr=>{for(let i=B.length-1;i>=0;i--){const o=B[i];if(o.R&&HS.includes(o.kind)&&overlap(Rr,o.R))drop(o)}};
  const put=(kind,name,x,z,w,d,ry,o={})=>{const Rr=mkRect(x,z,w+.8,d+.8,ry);clearR(Rr);const b=mk(kind,name,x,z,w,d,Object.assign({at:[x,z],ry},o));if(!RECTS.some(q=>overlap(Rr,q))){b.R=Rr;RECTS.push(Rr);named[name]=b;return b}
    if(relocate(b,x,z,3,()=>ry)){named[name]=b;return b}drop(b);return null};
  const scan=(b,x0,z0,R,ryf)=>{const i0=RECTS.indexOf(b.R);if(i0>=0)RECTS.splice(i0,1);let best=null,bd=1e9;for(let x=x0-R;x<=x0+R;x+=.4)for(let z=z0-R;z<=z0+R;z+=.4){const d=Math.hypot(x-x0,z-z0);if(d>R||d>=bd)continue;const ry=ryf?ryf(x,z):faceRoad(x,z),Rr=mkRect(x,z,b.w+.8,b.d+.8,ry);if(validRect(Rr)){bd=d;best=[x,z,ry,Rr]}}
    if(!best){if(i0>=0)RECTS.push(b.R);return false}[b.x,b.z,b.ry,b.R]=best;RECTS.push(best[3]);return true};
  const noPole=(b)=>{for(const t of[-1,-.5,0,.5,1]){const p=LWl(b,t*b.w/2,b.d/2+2.3);placed.push([p[0],p[1],3.6])}};
  // Polres lurus & kost-kostan di lahan kosong sekitarnya
  const pr=named['Polres Tanjung Sari'];if(pr){const ry=Math.round((pr.ry||0)/(Math.PI/2))*(Math.PI/2),i=RECTS.indexOf(pr.R);if(i>=0)RECTS.splice(i,1);const Rr=mkRect(pr.x,pr.z,pr.w+.8,pr.d+.8,ry);if(!RECTS.some(q=>overlap(Rr,q))){pr.ry=ry;pr.R=Rr}RECTS.push(pr.R);
    const ru=B.find(b=>b.name==='Rutan Kelas II');if(ru){const rx=ru.x,rz=ru.z,rr=ru.ry||0,R0=ru.R,k=RECTS.indexOf(R0);if(scan(ru,rx,rz-14,16)){const b=mk('kost','Kost Putra-Putri Pak Haji',rx,rz,3.6,2.2,{at:[rx,rz],ry:rr,v:'KOST PUTRA-PUTRI',c:'#e9dcc2'});b.R=mkRect(rx,rz,4.4,3,rr);RECTS.push(b.R);named[b.name]=b}}}
  {const B3=B.find(b=>b.name==='Billboard 3'),dp=named['Gedung DPRD'];if(B3&&dp){const f=dp.ry||0,ox=dp.w/2+1.5,oz=dp.d/2-.5;const i0=RECTS.indexOf(B3.R);if(i0>=0)RECTS.splice(i0,1);let best=null,bd=1e9;for(let a=2.9;a<=5;a+=.2)for(let c=-1.5;c<=2.2;c+=.2){const x=dp.x+Math.cos(f)*a+Math.sin(f)*c,z=dp.z-Math.sin(f)*a+Math.cos(f)*c,Rr=mkRect(x,z,B3.w+.6,B3.d+.6,f),dd=Math.hypot(a-3.6,c-1.2);if(dd>=bd||RECTS.some(q=>overlap(Rr,q))||corners(Rr).some(p=>gd(RG,p[0],p[1],3)<2.1))continue;bd=dd;best=[x,z,Rr]}
    if(best){B3.x=best[0];B3.z=best[1];B3.ry=f;B3.R=best[2];RECTS.push(best[2])}else if(i0>=0)RECTS.push(B3.R)}}
  // Garasi truk pasar menggantikan Rumah Kampung 1
  const ps=named['Pasar Sembako Sukamaju'],rk1=B.find(b=>b.name==='Rumah Kampung 1');if(ps){let pref=1;if(rk1){const dx=rk1.x-ps.x,dz=rk1.z-ps.z,f=ps.ry||0;pref=Math.sign(dx*Math.cos(f)-dz*Math.sin(f))||1;drop(rk1)}
    for(const sg of[pref,-pref]){const p=LWl(ps,sg*(ps.w/2+.9+1.8),ps.d/2-1.5);const gb=put('garasi','Garasi Truk Pasar',p[0],p[1],3.6,3,ps.ry||0,{bays:1,c:'#e3d2b8',sign:'GARASI PASAR',sc:'#c76b3d'});if(gb){noPole(gb);break}}}
  // tukar posisi: Garasi Truk Pasar <-> Markas Ormas Garda Kampung; garasi dibuat sepanjang Pasar Sembako
  {const om=named['Markas Ormas Garda Kampung'],gb=named['Garasi Truk Pasar'];if(ps&&om&&gb){const G=[gb.x,gb.z,gb.ry||0],O=[om.x,om.z,om.ry||0];drop(gb);delete named['Garasi Truk Pasar'];rmR(om);
    {const f=ps.ry||0,sg=Math.sign((G[0]-ps.x)*Math.cos(f)-(G[1]-ps.z)*Math.sin(f))||1,q=LWl(ps,sg*(ps.w/2+.12+om.w/2),ps.d/2-om.d/2);G[0]=q[0];G[1]=q[1];G[2]=f}/* ormas dempet sederet dengan pasar */
    om.x=G[0];om.z=G[1];om.ry=G[2];if(om.at)om.at=[G[0],G[1]];om.R=mkRect(G[0],G[1],om.w+.1,om.d+.8,G[2]);RECTS.push(om.R);om.noRail=1;
    const opt={bays:1,c:'#e3d2b8',sign:'GARASI PASAR',sc:'#c76b3d'};let ng=put('garasi','Garasi Truk Pasar',O[0],O[1],ps.w,3,O[2],opt);
    if(!ng){const b=mk('garasi','Garasi Truk Pasar',O[0],O[1],ps.w,3,Object.assign({at:[O[0],O[1]],ry:O[2]},opt));if(relocate(b,O[0],O[1],7,()=>O[2])){named['Garasi Truk Pasar']=b;ng=b}else drop(b)}
    if(ng)noPole(ng);else console.warn('Garasi Truk Pasar gagal ditempatkan')}}
  // RSUD mepet terminal, garasi ambulans & mobil jenazah menggantikan Rumah Kampung 8
  const tb=named['Terminal Bus'],rd=named['RSUD Tanjung Sari'],rk8=B.find(b=>b.name==='Rumah Kampung 8');if(rk8)drop(rk8);
  if(tb&&tb.bay&&rd){const{L,hw}=tb.bay;const p=L(-(hw+3.7),tb.d/2-.6);relocate(rd,p[0],p[1],2.5,()=>tb.ry||0);const q=LWl(rd,-(rd.w/2+.95+3.6),0);const gb=put('garasi','Garasi Ambulans RSUD',q[0],q[1],7.2,3.4,rd.ry||0,{bays:2,c:'#f6f4ef',sign:'AMBULANS & JENAZAH',sc:'#d23b2e',cross:1});
    if(!gb){const q2=LWl(rd,rd.w/2+.95+3.6,0);put('garasi','Garasi Ambulans RSUD',q2[0],q2[1],7.2,3.4,rd.ry||0,{bays:2,c:'#f6f4ef',sign:'AMBULANS & JENAZAH',sc:'#d23b2e',cross:1})}if(named['Garasi Ambulans RSUD'])noPole(named['Garasi Ambulans RSUD'])}
  // Kafe Apung: sisi tangga ke darat & parkir motor
  const ka=B.find(b=>b.name==='Kafe Apung Kali Mati');if(ka){const a=LWl(ka,0,5),c=LWl(ka,0,-5);ka.apSide=gd(RG,a[0],a[1],8)<=gd(RG,c[0],c[1],8)?1:-1;
    for(const sx of[1,-1]){const p=LWl(ka,sx*4.7,ka.apSide*3.45),Rr=mkRect(p[0],p[1],3.5,1.3,ka.ry||0);if(!RECTS.some(q=>q!==ka.R&&overlap(Rr,q))){RECTS.push(Rr);ka.apPark=sx;break}}}
  // depan pintu PT Tekstil bersih dari lapak
  const pb=named['PT Tekstil Sinar Jaya'];if(pb){const p=LWl(pb,0,pb.d/2+1.6),Rr=mkRect(p[0],p[1],pb.w+.6,3,pb.ry||0);for(let i=B.length-1;i>=0;i--){const o=B[i];if(['pkl','lapak','umkm'].includes(o.kind)&&Math.abs(o.x-p[0])<pb.w/2+.8&&o.R&&overlap(Rr,o.R))drop(o)}}
  // parkir sport: sisi depan jadi jalur keluar-masuk, dipagari
  const pk=named['Parkiran Sport Center'];if(pk&&SPORT){pk.lane=1;const hw=pk.w/2,hd=pk.d/2+.08,dl=SPORT.x-pk.x,F=[[-hw,hd,dl-1.5,hd],[dl+1.5,hd,hw,hd],[-hw,-hd,-hw,hd],[hw,-hd,hw,hd]];
    const occ=[named['Kafetaria Gemerlap'],named['Pijat Refleksi Mbok Sri']].filter(Boolean).map(o=>[o.x-o.w/2-pk.x-.15,o.x+o.w/2-pk.x+.15]).sort((a,b2)=>a[0]-b2[0]);let cx=-hw;for(const[a,b2]of occ){if(a-cx>.8)F.push([cx,-hd,a,-hd]);cx=Math.max(cx,b2)}if(hw-cx>.8)F.push([cx,-hd,hw,-hd]);/* gerbang parkiran↔Lapangan Futsal: celah di pagar sisi futsal, sejajar jalur parkiran (pk.gz lokal); jaring futsal ikut diberi celah (ft.gz) */{const ft=named['Lapangan Futsal'];if(ft&&!(ft.ry)&&Math.abs((ft.x-ft.w/2-.25)-(pk.x+hw))<1.2){const g=pk.d*.25;F.splice(3,1,[hw,-hd,hw,g-.7],[hw,g+.7,hw,hd]);pk.gz=g;ft.gz=pk.z+g-ft.z}}pk.fence=F}}
// ---- r31: bengkel menghadap jalan lain, SMA menghadap jalan, jalur garasi, pegadaian, kost & lapak sekitar Polres ----
{const LWl=(b,lx,lz)=>{const f=b.ry||0;return[b.x+Math.cos(f)*lx+Math.sin(f)*lz,b.z-Math.sin(f)*lx+Math.cos(f)*lz]};
  const setRy=(b,ry)=>{const old=rmR(b),Rr=mkRect(b.x,b.z,b.w+.8,b.d+.8,ry);if(RECTS.some(q=>overlap(Rr,q))||!validRect(Rr)){if(old)RECTS.push(old);return false}b.ry=ry;b.R=Rr;RECTS.push(Rr);return true};
  const sm=B.find(b=>b.name==='SMA Negeri 1');if(sm){const ry=faceRoad(sm.x,sm.z),d=Math.atan2(Math.sin(ry-(sm.ry||0)),Math.cos(ry-(sm.ry||0)));if(Math.abs(d)>.3)setRy(sm,Math.round(ry/(Math.PI/2))*(Math.PI/2))}
  B.filter(b=>b.kind==='garasi').forEach(b=>{const F=LWl(b,0,b.d/2),f=[Math.sin(b.ry||0),Math.cos(b.ry||0)];let bd=1e9,df=2;for(const e of EDGES)for(const p of e.pts){const dx=p[0]-F[0],dz=p[1]-F[1],al=dx*f[0]+dz*f[1],lt=Math.abs(dx*f[1]-dz*f[0]);if(al>0&&lt<1.5&&al<bd){bd=al;df=al}}b.drive=Math.max(1.6,Math.min(9,df-1.25))});
  const rawOK=(x,z,w,d,ry)=>{const R=mkRect(x,z,w+.3,d+.3,ry);for(const o of B){if(o.kind==='park')continue;if(overlap(R,mkRect(o.x,o.z,o.w+.3,o.d+.3,o.ry||0)))return false}for(const q of RECTS)if((q.tl||q.raw)&&overlap(R,q))return false;return corners(mkRect(x,z,w+.6,d+.6,ry)).every(p=>gd(RG,p[0],p[1],3)>=2.05&&okPt(p[0],p[1],false,0))};
  const putRaw=(kind,name,x0,z0,R,w,d,o={})=>{let best=null,bd=1e9;for(let x=x0-R;x<=x0+R;x+=.25)for(let z=z0-R;z<=z0+R;z+=.25){const dd=Math.hypot(x-x0,z-z0);if(dd>R||dd>=bd)continue;const ry=Math.round(faceRoad(x,z)/(Math.PI/2))*(Math.PI/2);if(rawOK(x,z,w,d,ry)){bd=dd;best=[x,z,ry]}}
    if(!best)return null;const b=mk(kind,name,best[0],best[1],w,d,Object.assign({at:[best[0],best[1]],ry:best[2]},o));b.R=Object.assign(mkRect(best[0],best[1],w+.3,d+.3,best[2]),{raw:1});RECTS.push(b.R);named[name]=b;return b};
  const bk=B.find(b=>b.name==='Bengkel Motor Jaya'),n2=ND.W2;if(bk&&n2){const ry=Math.PI/2*Math.sign(n2[0]-bk.x||1),old=rmR(bk);let best=null,bd=1e9;for(let x=bk.x-2;x<=bk.x+2;x+=.2)for(let z=bk.z-2;z<=bk.z+2;z+=.2){const dd=Math.hypot(x-bk.x,z-bk.z);if(dd>=bd)continue;const o0=B.indexOf(bk);B.splice(o0,1);const ok=rawOK(x,z,bk.w,bk.d,ry);B.splice(o0,0,bk);if(ok){bd=dd;best=[x,z]}}
    if(best){bk.x=best[0];bk.z=best[1];bk.ry=ry;bk.R=Object.assign(mkRect(bk.x,bk.z,bk.w+.3,bk.d+.3,ry),{raw:1});RECTS.push(bk.R)}else if(old)RECTS.push(old)}
  const kr=named['Kantor Koran Kabar Tanjung']||B.find(b=>/Koran/.test(b.name));if(kr&&!putRaw('gadai','Pegadaian Tanjung Sari',kr.x,kr.z,9,2.6,2.1)){const h=B.filter(b=>['men','kum','umkm','pkl'].includes(b.kind)&&Math.hypot(b.x-kr.x,b.z-kr.z)<9).sort((a,b)=>Math.hypot(a.x-kr.x,a.z-kr.z)-Math.hypot(b.x-kr.x,b.z-kr.z))[0];if(h){const x=h.x,z=h.z,ry=h.ry||0;B.splice(B.indexOf(h),1);rmR(h);const b=mk('gadai','Pegadaian Tanjung Sari',x,z,Math.max(2.4,Math.min(h.w,3)),Math.max(2,Math.min(h.d,2.4)),{at:[x,z],ry});b.R=mkRect(x,z,b.w+.8,b.d+.8,ry);RECTS.push(b.R);named[b.name]=b}}
  {const pg=named['Pegadaian Tanjung Sari'];if(pg&&kr){const ry=kr.ry||0,f=ry,ox=-(kr.w/2+.7+pg.w/2),oz=(pg.d-kr.d)/2;const x=kr.x+Math.cos(f)*ox+Math.sin(f)*oz,z=kr.z-Math.sin(f)*ox+Math.cos(f)*oz,old=rmR(pg);const Rr=mkRect(x,z,pg.w+.3,pg.d+.3,ry);
      const i0=B.indexOf(pg);B.splice(i0,1);const ok=!B.some(o=>overlap(Rr,mkRect(o.x,o.z,o.w+.2,o.d+.2,o.ry||0)))&&corners(Rr).every(p=>gd(RG,p[0],p[1],3)>=1.9);B.splice(i0,0,pg);if(ok){pg.x=x;pg.z=z;pg.ry=ry;pg.R=Object.assign(Rr,{raw:1});RECTS.push(pg.R)}else if(old)RECTS.push(old)}
    window.VENDP=[];for(let k=0;k<4;k++){let best=null,bd=1e9;const x0=kr.x-4,z0=kr.z-1;for(let x=x0-6;x<=x0+6;x+=.25)for(let z=z0-6;z<=z0+6;z+=.25){const dd=Math.hypot(x-x0,z-z0);if(dd>=bd)continue;const ry=Math.round(faceRoad(x,z)/(Math.PI/2))*(Math.PI/2);if(!rawOK(x,z,1.1,.9,ry)||VENDP.some(v=>Math.hypot(v.x-x,v.z-z)<1.9))continue;bd=dd;best={x,z,ry}}if(best){VENDP.push(best);RECTS.push(Object.assign(mkRect(best.x,best.z,1.4,1.2,best.ry),{raw:1}))}}}
  {const pr=named['Polres Tanjung Sari'];if(pr){for(const nm of['Gerobak Bakso Pak Kumis','Kopi Keliling Polres']){const o=B.find(b=>b.name===nm);if(o){B.splice(B.indexOf(o),1);rmR(o);delete named[nm]}}
    const bx=pr.x+pr.d/2+.25,ex=46.05;let z0=1e9,z1=-1e9;const xm=(bx+ex)/2,dd=Math.max(1.6,ex-bx-.1);for(let z=pr.z-9;z<=pr.z+9;z+=.25){const R=mkRect(xm,z,dd,.25,0);if(!B.some(o=>overlap(R,mkRect(o.x,o.z,o.w+.1,o.d+.1,o.ry||0)))&&gd(RG,xm,z,3)>=1.9-0){if(Math.abs(z-pr.z)<pr.w/2+.1||true){}}}
    let best=[pr.z,pr.z];{let lo=pr.z,hi=pr.z;const free=z=>{const R=mkRect(xm,z,dd,.25,0);return!B.some(o=>overlap(R,mkRect(o.x,o.z,o.w+.1,o.d+.1,o.ry||0)))&&corners(R).every(p=>gd(RG,p[0],p[1],3)>=1.85)};while(lo-.25>pr.z-9&&free(lo-.25))lo-=.25;while(hi+.25<pr.z+9&&free(hi+.25))hi+=.25;best=[lo,hi]}
    const L=best[1]-best[0]-.3;if(L>4){const zc=(best[0]+best[1])/2,b=mk('mini','Minimarket 24 Jam',xm,zc,L,dd,{at:[xm,zc],ry:Math.PI/2});b.R=Object.assign(mkRect(xm,zc,dd+.2,L+.2,0),{raw:1});RECTS.push(b.R);named[b.name]=b}}}
  const pr=named['Polres Tanjung Sari'];if(pr&&!named['Kost Melati Bu Rini']){putRaw('kost','Kost Melati Bu Rini',pr.x,pr.z,8,2.6,2,{v:'KOST MELATI',c:'#ead3dc'});putRaw('pkl','Gerobak Bakso Pak Kumis',pr.x,pr.z,8,1.3,1,{v:'bakso'});putRaw('pkl','Kopi Keliling Polres',pr.x,pr.z,8,1.3,1,{v:'kopi'})}}
/* r42: depan SMA Negeri 1 dikosongkan untuk halaman sekolah; warung & apotek dipindah ke blok sebelah */
{const sm=B.find(b=>b.kind==='sekolah');if(sm){const mv=(nm,cands)=>{const b=B.find(q=>q.name===nm);if(!b)return;const k=RECTS.indexOf(b.R);if(k>=0)RECTS.splice(k,1);
    for(const[x,z,ry]of cands){const Rr=mkRect(x,z,b.w+.5,b.d+.5,ry);if(B.some(o=>o!==b&&o.kind!=='park'&&overlap(Rr,mkRect(o.x,o.z,o.w+.3,o.d+.3,o.ry||0))))continue;
      if(!corners(mkRect(x,z,b.w+.4,b.d+.4,ry)).every(p=>gd(RG,p[0],p[1],3)>=1.95&&okPt(p[0],p[1],false,0)))continue;b.x=x;b.z=z;b.ry=ry;b.R=mkRect(x,z,b.w+.8,b.d+.8,ry);RECTS.push(b.R);return}
    B.splice(B.indexOf(b),1)};
  mv('Warung Kopi Rakyat',[[8.4,14.9,-Math.PI/2],[8.4,14.6,-Math.PI/2]]);mv('Apotek Rakyat',[[7.9,20.4,-Math.PI/2],[8.2,20.6,-Math.PI/2],[11.2,15,Math.PI/2]]);
  const pk=B.find(q=>q.name==='Tenda Pecel Lele 7');if(pk&&Math.hypot(pk.x-sm.x,pk.z-sm.z)<5){const k=RECTS.indexOf(pk.R);if(k>=0)RECTS.splice(k,1);B.splice(B.indexOf(pk),1)}sm.yard=1}}
/* batch3: sekolah dilebarkan sampai menutup lahan hijau di kiri-kanannya, tetap lurus menghadap jalan */
{const sm=B.find(b=>b.kind==='sekolah');if(sm){const f=Math.round((sm.ry||0)/(Math.PI/2))*(Math.PI/2),L=(lx,lz)=>[sm.x+Math.cos(f)*lx+Math.sin(f)*lz,sm.z-Math.sin(f)*lx+Math.cos(f)*lz],dz=sm.yard?1.9:0,DD=sm.d+dz;rmR(sm);
  const free=(c)=>{const p=L(c,dz/2),Rr=mkRect(p[0],p[1],.5,DD,f);return B.every(o=>o===sm||!o.R||o.kind==='park'||!overlap(Rr,mkRect(o.x,o.z,o.w+.2,o.d+.2,o.ry||0)))&&corners(Rr).every(q=>gd(RG,q[0],q[1],3)>=1.95&&okPt(q[0],q[1],false,0))};
  let eL=0,eR=0;while(eL<8&&free(-sm.w/2-eL-.25))eL+=.25;while(eR<8&&free(sm.w/2+eR+.25))eR+=.25;eL=Math.max(0,eL-.1);eR=Math.max(0,eR-.1);
  const sh=(eR-eL)/2,p=L(sh,0);sm.w=+(sm.w+eL+eR).toFixed(2);sm.x=p[0];sm.z=p[1];sm.ry=f;if(sm.at)sm.at=[p[0],p[1]];sm.R=mkRect(sm.x,sm.z,sm.w+.4,sm.d+.6,f);RECTS.push(sm.R)}}
/* batch4: SMA dilebarkan lagi sampai tepi trotoar kiri-kanan; halaman depan sampai trotoar depan (tanpa pagar) */
{const sm=B.find(b=>b.kind==='sekolah');if(sm){/* gedung & halaman SMA rata dengan tanah/trotoar (bukan di pelat .12) */sm.y0=.001;const f=sm.ry||0,L=(lx,lz)=>[sm.x+Math.cos(f)*lx+Math.sin(f)*lz,sm.z-Math.sin(f)*lx+Math.cos(f)*lz],TH=1.86;rmR(sm);
  const hit=(x,z)=>gd(RG,x,z,3)<TH||gd(VG,x,z)<2.95||B.some(o=>o!==sm&&o.R&&o.kind!=='park'&&Math.abs(o.x-x)<o.w/2+o.d/2&&dRect(mkRect(o.x,o.z,o.w+.1,o.d+.1,o.ry||0),x,z)<.01);
  const col=lx=>{for(let lz=-sm.d/2;lz<=sm.d/2+.01;lz+=.2){const p=L(lx,lz);if(hit(p[0],p[1]))return false}return true};
  let eL=0,eR=0;while(eL<3&&col(-sm.w/2-eL-.1))eL+=.1;while(eR<3&&col(sm.w/2+eR+.1))eR+=.1;
  const p=L((eR-eL)/2,0);sm.w=+(sm.w+eL+eR).toFixed(2);sm.x=p[0];sm.z=p[1];if(sm.at)sm.at=[p[0],p[1]];
  let yd=0;const row=lz=>{for(let lx=-sm.w/2;lx<=sm.w/2+.01;lx+=.25){const q=L(lx,lz);if(gd(RG,q[0],q[1],3)<TH)return false}return true};while(yd<5&&row(sm.d/2+yd+.1))yd+=.1;sm.yard=1;sm.yd=Math.max(1.2,+yd.toFixed(2));{const ok=lx=>{for(let lz=sm.d/2+.05;lz<=sm.d/2+sm.yd;lz+=.2){const q=L(lx,lz);if(gd(RG,q[0],q[1],3)<TH)return false}return true};let a=0,c=0;while(a<4&&ok(-sm.w/2-a-.1))a+=.1;while(c<4&&ok(sm.w/2+c+.1))c+=.1;sm.yx=[+a.toFixed(2),+c.toFixed(2)]}
  sm.R=mkRect(sm.x,sm.z,sm.w+.2,sm.d+.6,f);RECTS.push(sm.R)}}
/* r41: blok Rumah Warga 8 ditata ulang: dua deret rumah rapi menghadap jalan kiri & kanan */
{const inBlk=b=>b.x>-9&&b.x<4&&b.z>44&&b.z<58&&['men','kum'].includes(b.kind);
  for(let i=B.length-1;i>=0;i--)if(inBlk(B[i])){const k=RECTS.indexOf(B[i].R);if(k>=0)RECTS.splice(k,1);B.splice(i,1)}
  const nm=['Rumah Warga 1','Rumah Warga 6','Rumah Warga 7','Rumah Warga 8','Rumah Warga 9','Rumah Warga 10','Rumah Warga 11','Rumah Warga 12'];let n=0;
  for(const[x,ry]of[[-6.3,-Math.PI/2],[0,Math.PI/2]])for(const z of[46.3,49.6,52.9,56.2]){const Rr=mkRect(x,z,3,3,ry);
    if(B.some(o=>o.kind!=='park'&&overlap(Rr,mkRect(o.x,o.z,o.w+.3,o.d+.3,o.ry||0))))continue;
    if(!corners(mkRect(x,z,2.9,2.9,ry)).every(p=>gd(RG,p[0],p[1],3)>=1.9))continue;
    GANGB=1;let b;try{b=mk('men',nm[n++]||'Rumah Warga '+(n+4),x,z,2.6,2.6,{at:[x,z],ry})}finally{GANGB=0}b.gang=1;b.R=mkRect(x,z,3,3,ry);RECTS.push(b.R)}}
/* ---- rapikan: bank & masjid menghadap alun-alun, pos polisi pelabuhan diberi lahan lega ---- */
{const toC=(x,z)=>Math.atan2(RC[0]-x,RC[1]-z),others=b=>B.filter(o=>o!==b&&o.kind!=='park');
  const fits=(b,x,z,ry,gap)=>{const Rr=mkRect(x,z,b.w+gap,b.d+gap,ry);if(others(b).some(o=>overlap(Rr,mkRect(o.x,o.z,o.w+.2,o.d+.2,o.ry||0))))return false;
    return corners(mkRect(x,z,b.w+.4,b.d+.4,ry)).every(p=>gd(RG,p[0],p[1],3)>=1.95&&okPt(p[0],p[1],false,0))};
  const setAt=(b,x,z,ry)=>{const k=RECTS.indexOf(b.R);if(k>=0)RECTS.splice(k,1);b.x=x;b.z=z;b.ry=ry;b.R=mkRect(x,z,b.w+.8,b.d+.8,ry);RECTS.push(b.R)};
  const seek=(b,cx,cz,ryf,gap,maxR)=>{for(let r=0;r<=maxR;r+=.4){const n=r?Math.ceil(r*6):1;for(let i=0;i<n;i++){const a=i/n*6.283,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,ry=ryf(x,z);if(fits(b,x,z,ry,gap)){setAt(b,x,z,ry);return true}}}return false};
  for(const n of['Masjid Agung','Bank Tanjung']){const b=named[n]||B.find(q=>q.name===n);if(!b)continue;const ry=toC(b.x,b.z);if(fits(b,b.x,b.z,ry,.3))setAt(b,b.x,b.z,ry);else seek(b,b.x,b.z,toC,.3,4)}
  /* kawasan Masjid Agung ditata: masjid digeser ke tengah plaza, bank sejajar di sampingnya, kafe & fotokopi menyesuaikan */
  {const m=named['Masjid Agung'],bk=named['Bank Tanjung']||B.find(q=>q.name==='Bank Tanjung');if(m&&bk){
    for(let k=1.8;k>0;k-=.2){const x=m.x+.75*k,z=m.z+.66*k,ry=toC(x,z);if(fits(m,x,z,ry,.3)){setAt(m,x,z,ry);break}}
    const f=m.ry,Fx=Math.sin(f),Fz=Math.cos(f),Lx=Math.cos(f),Lz=-Math.sin(f),sg=((bk.x-m.x)*Lx+(bk.z-m.z)*Lz)<0?-1:1,off=m.w/2+2.2+bk.w/2,fw=(m.d-bk.d)/2;
    const nx=m.x+Lx*sg*off+Fx*fw,nz=m.z+Lz*sg*off+Fz*fw,mov=B.filter(o=>['Cafe Lontar','Fotokopi & ATK Sinar'].includes(o.name)&&Math.hypot(o.x-m.x,o.z-m.z)<12);
    const hold=mov.map(o=>[o,B.indexOf(o)]);hold.slice().reverse().forEach(([o,i])=>B.splice(i,1));const ok=fits(bk,nx,nz,f,.3);if(ok){setAt(bk,nx,nz,f);const mx=m.x+Lx*sg*1.05,mz=m.z+Lz*sg*1.05;if(fits(m,mx,mz,f,.2))setAt(m,mx,mz,f);for(let k=1.3;k>0;k-=.1){const dx=-Lx*sg*k,dz=-Lz*sg*k,ox=[m.x,m.z,bk.x,bk.z];if(fits(m,m.x+dx,m.z+dz,f,.2)){setAt(m,m.x+dx,m.z+dz,f);if(fits(bk,bk.x+dx,bk.z+dz,f,.2)){setAt(bk,bk.x+dx,bk.z+dz,f);break}setAt(m,ox[0],ox[1],f)}}}hold.forEach(([o,i])=>B.splice(i,0,o));
    /* kafe & fotokopi: berjejer dempet menghadap jalan utara (z kecil), bagian depan sejajar */
    {const cf=mov.find(o=>o.name==='Cafe Lontar'),fk=mov.find(o=>o.name==='Fotokopi & ATK Sinar');if(cf&&fk){const ry=Math.PI,gp=.12,rows=[fk,cf],idx=rows.map(o=>B.indexOf(o));
      idx.slice().sort((p,q)=>q-p).forEach(i=>B.splice(i,1));const W=rows.reduce((s,o)=>s+o.w,0)+gp,POLE=Object.values(TL).flatMap(L=>L.app.map(q=>q.p));let best=null;
      for(let zf=26.5;zf<33&&!best;zf+=.1)for(let x0=5;x0<15;x0+=.1){let x=x0,okR=true;const P=[];for(const o of rows){const cx=x+o.w/2,cz=zf+o.d/2;if(!fits(o,cx,cz,ry,.1)||POLE.some(p=>dRect(mkRect(cx,cz,o.w+.2,o.d+.4,ry),p[0],p[1])<.6)){okR=false;break}P.push([cx,cz]);x+=o.w+gp}
        if(okR){best=P;break}}
      rows.forEach((o,i)=>B.splice(Math.min(idx[i],B.length),0,o));
      if(best)rows.forEach((o,i)=>{setAt(o,best[i][0],best[i][1],ry);o.R=mkRect(o.x,o.z,o.w+.25,o.d+.6,ry);const k=RECTS.length-1;RECTS[k]=o.R})}}
    [m,bk,...mov].forEach(o=>o.padC='#e3d6b8');window.MASJID_LAYOUT={m:[m.x,m.z,m.ry],bk:[bk.x,bk.z,bk.ry,ok,nx,nz],mov:mov.map(o=>[o.name,o.x,o.z,o.ry])}}}
  const pp=B.find(q=>q.name==='Pos Polisi Pelabuhan');if(pp){const ok=[2,1.6,1.2].some(gp=>seek(pp,pp.x,pp.z,(x,z)=>faceRoad(x,z),gp,9));if(!ok)console.log('INFO pos pelabuhan tidak dipindah')}}
// Polres, Kost Putra-Putri Pak Haji & Kost Melati sederet, sama-sama menghadap jalan panjang, ukuran diselaraskan
{const pr=named['Polres Tanjung Sari'],kh=named['Kost Putra-Putri Pak Haji'],km=named['Kost Melati Bu Rini'];if(pr&&kh&&km){const ry=Math.round((pr.ry||0)/(Math.PI/2))*(Math.PI/2),f=ry,ax=[Math.cos(f),-Math.sin(f)],fw=[Math.sin(f),Math.cos(f)];
  const front=[pr.x+fw[0]*pr.d/2,pr.z+fw[1]*pr.d/2];[pr,kh,km].forEach(o=>rmR(o));pr.w=4.6;pr.d=3.4;kh.w=3.4;kh.d=2.4;km.w=3.0;km.d=2.4;
  const sg=Math.sign((kh.x-pr.x)*ax[0]+(kh.z-pr.z)*ax[1])||-1,pc=[pr.x,pr.z].map((v,i)=>v);
  const put=(o,off)=>{const x=front[0]-fw[0]*o.d/2+ax[0]*off,z=front[1]-fw[1]*o.d/2+ax[1]*off;o.x=x;o.z=z;o.ry=ry;if(o.at)o.at=[x,z];o.R=mkRect(x,z,o.w+.3,o.d+.3,ry);RECTS.push(o.R)};
  const c0=(pc[0]-front[0])*ax[0]+(pc[1]-front[1])*ax[1];put(pr,c0);put(kh,c0+sg*(pr.w/2+.7+kh.w/2));put(km,c0-sg*(pr.w/2+.7+km.w/2));
  /* batch3: deretan dilebarkan sampai menutup lahan hijau di kiri-kanannya (berhenti sebelum jalan / bangunan lain) */
  {const row=[km,pr,kh],GP=.5,dmax=Math.max(...row.map(o=>o.d));row.forEach(o=>rmR(o));const cOf=o=>(o.x-front[0])*ax[0]+(o.z-front[1])*ax[1];
    const L0=Math.min(...row.map(o=>cOf(o)-o.w/2)),R0=Math.max(...row.map(o=>cOf(o)+o.w/2)),lo=Math.min(L0,R0),hi=Math.max(L0,R0);
    const free=(c,wd)=>{const x=front[0]-fw[0]*dmax/2+ax[0]*c,z=front[1]-fw[1]*dmax/2+ax[1]*c,Rr=mkRect(x,z,wd,dmax,ry);return B.every(o=>row.includes(o)||!o.R||o.kind==='park'||!overlap(Rr,mkRect(o.x,o.z,o.w+.2,o.d+.2,o.ry||0)))&&corners(Rr).every(q=>gd(RG,q[0],q[1],3)>=1.95&&okPt(q[0],q[1],false,0))};
    let eL=0,eR=0;while(eL<6&&free(lo-eL-.25,.5))eL+=.25;while(eR<6&&free(hi+eR+.25,.5))eR+=.25;
    const ord=row.slice().sort((a2,b2)=>cOf(a2)-cOf(b2)),sumW=ord.reduce((t,o)=>t+o.w,0),tot=(hi+eR)-(lo-eL)-GP*2,k=Math.max(1,tot/sumW);let c=lo-eL;
    ord.forEach(o=>{o.w=+(o.w*k).toFixed(2);put(o,c+o.w/2);c+=o.w+GP});0}
  for(let k=B.length-1;k>=0;k--){const o=B[k];if([pr,kh,km].includes(o)||!o.R)continue;if(['men','kum','pkl','lapak','umkm','billboard','deret'].includes(o.kind)&&[pr,kh,km].some(q=>overlap(q.R,mkRect(o.x,o.z,o.w,o.d,o.ry||0)))){B.splice(k,1);rmR(o)}}}}
// Pos Polisi Pelabuhan sederet dengan tangga naik ke dermaga (tangga di x≈49.3-50, z 23-25)
/* r-batch3: daratan antara jalan & laut terlalu sempit, jadi pos berdiri di panggung kayu yang menempel di sisi utara dermaga, menghadap jalan (−x, permintaan pemilik; polisi jaga ikut arah pos) */
{const pp=B.find(q=>q.name==='Pos Polisi Pelabuhan');if(pp){rmR(pp);const x=51.25,z=25.1+.12+.95,ry=-Math.PI/2;pp.y0=.4;pp.deck=[x,z,1.9,1.9];for(let k=B.length-1;k>=0;k--){const o=B[k];if(o!==pp&&o.R&&['men','kum','pkl','lapak','umkm','billboard'].includes(o.kind)&&overlap(mkRect(x,z,pp.w+.4,pp.d+.4,ry),o.R)){B.splice(k,1);rmR(o)}}
  pp.x=x;pp.z=z;pp.ry=ry;if(pp.at)pp.at=[x,z];pp.R=mkRect(x,z,pp.w+.3,pp.d+.3,ry);RECTS.push(pp.R)}}
// parkiran tanah di belakang Rumah Warga 4 sampai belakang Sawah Bu Ijah; celah rumah-sawah jadi jalur masuk tanah dari jalan
{const s=B.find(b=>b.name==='Sawah Bu Ijah');if(s&&!named['Parkiran Sawah Bu Ijah']){const f=s.ry||0,L=(lx,lz)=>[s.x+Math.cos(f)*lx+Math.sin(f)*lz,s.z-Math.sin(f)*lx+Math.cos(f)*lz],hz=s.d/2,hw=s.w/2;
  const x0=-hw-7.75,x1=hw-3.1,z1=-hz-.2,z0=-hz-3.6,c=L((x0+x1)/2,(z0+z1)/2),pw=x1-x0,pd=z1-z0,Rr=mkRect(c[0],c[1],pw,pd,f);
  if(!RECTS.some(q=>Math.hypot(q.x-s.x,q.z-s.z)>.3&&overlap(Rr,q))){let zf=hz;for(;zf<hz+6;zf+=.1){const q=L(-hw-1.7,zf);if(gd(RG,q[0],q[1],8)<1.9)break}
    const cc=L(-hw-1.75,(z1+zf)/2),bh=L((x0-hw)/2,(z1+hz*.1)/2);const b=mk('parkT','Parkiran Sawah Bu Ijah',c[0],c[1],pw,pd,{at:[c[0],c[1]],ry:f,ap:0,ax:-hw-1.75-(x0+x1)/2,
      zx:[mkRect(cc[0],cc[1],3.3,zf-z1,f),mkRect(bh[0],bh[1],-hw-x0,hz*.1-z1,f)]});b.owner=b.own0='Warga';b.R=Rr;RECTS.push(Rr);named[b.name]=b;
    /* jalur mobil: masuk dari jalan lewat samping Rumah Warga 4, lalu parkir di tanah belakang sawah */
    {const zm=(z0+z1)/2;b.drive=[L(-hw-1.75,zf-.3),L(-hw-1.75,z1+.4),L(-hw-1.75,zm),L(-hw-4.6,zm)]}
    /* Puskesmas Pabrik dipindah ke ujung kawasan parkir belakang Sawah Bu Ijah, menghadap parkiran */
    const ph=B.find(o=>o.name==='Puskesmas Pabrik');if(ph){rmR(ph);const q=L(hw-1.35,(z0+z1)/2),ry=f-Math.PI/2;ph.x=q[0];ph.z=q[1];ph.ry=ry;if(ph.at)ph.at=[q[0],q[1]];ph.R=mkRect(q[0],q[1],ph.w+.3,ph.d+.3,ry);RECTS.push(ph.R);b.zx.push(mkRect(q[0],q[1],3,3.6,f))}
  }else console.warn('Parkiran Sawah Bu Ijah: lahan bentrok')}}
// deretan ruko dipecah jadi unit ruko sendiri-sendiri (diklik & dibeli per unit); unit #1 menempati indeks lama supaya save lama tetap cocok
{const nm0=n=>n.replace(/^Deretan Ruko (\d+)$/,'Ruko Blok $1').replace(/^Deretan /,'');for(const b of B.filter(b=>b.kind==='ruko'||(b.kind==='deret'&&b.v==='ruko'))){const f=b.ry||0,rk=b.kind==='ruko',uw=rk?b.w/4:b.uw,ud=rk?b.d:b.ud,
    U=rk?[0,1,2,3].map(i=>({x:-b.w/2+uw/2+i*uw,z:0,ry:0})):b.units,idx=B.indexOf(b);rmR(b);delete named[b.name];
  U.forEach((u,i)=>{const x=b.x+Math.cos(f)*u.x+Math.sin(f)*u.z,z=b.z-Math.sin(f)*u.x+Math.cos(f)*u.z,ry=f+u.ry,name=nm0(b.name)+' No. '+(i+1);
    const o=Object.assign({},b,{kind:'deret',v:'ruko',name,x,z,w:uw,d:ud,ry,uw,ud,units:[{x:0,z:0,ry:0}],at:[x,z],shops:null,R:mkRect(x,z,uw+.1,ud+.4,ry)});RECTS.push(o.R);named[name]=o;if(i===0)B[idx]=o;else B.push(o)})}}
/* batch5: Cafe Bintang & Pangkalan Ojek dihapus (slot B tetap, save-safe: ditandai gone), lahannya + Showroom lama jadi Showroom & Bengkel Jaya */
/* gerobak di belakang Kantor Bupati dihapus → parkiran kompleks (93); RECT dibiarkan supaya lahannya tidak diisi benda lain */
for(const n of['Gerobak Bakso Pak Kumis','Kopi Keliling Polres','Kompleks Dinas Kota'/* jadi Plaza Rakyat (96) */]){const b=named[n];if(b){b.gone=1;b.kind='hapus';b.tag=null;delete named[n]}}
{const GONE=['(lahan showroom)','Pangkalan Ojek'];for(const b of B)if(GONE.includes(b.name)){rmR(b);b.gone=1;b.kind='hapus';b.tag=null;b.name='(lahan showroom)';b.owner=b.own0='Pemerintah'}
  GONE.forEach(n=>delete named[n]);
  const sh=B.find(b=>b.kind==='show');if(sh){rmR(sh);const f=-Math.PI/2;
    /* jalan barat (x tetap) & jalan selatan: cari tepi trotoar */
    let xr=sh.x;for(let x=sh.x;x>sh.x-9;x-=.05){if(gd(RG,x,sh.z+1.5)<1.85){xr=x;break}}let zs=sh.z+8;for(let z=sh.z;z<sh.z+10;z+=.05){if(gd(RG,xr+3,z)<1.85){zs=z;break}}
    const z0=51.95,z1=Math.min(zs-.12,z0+8.3),xb=33.25,W=z1-z0,D=xb-xr;sh.w=+W.toFixed(2);sh.d=+D.toFixed(2);sh.x=(xr+xb)/2;sh.z=(z0+z1)/2;sh.ry=f;sh.name='Showroom & Bengkel Jaya';sh.lot=1;sh.y0=.001;sh.bd=2.8;sh.gl=3.1;
    const lzF=sh.d/2;sh.saleL=[];const sx0=-sh.w/2+.08;for(let i=0;i<4;i++)sh.saleL.push(sx0+i*1.05);sh.saleZ=lzF-2.05;sh.sale=[0,1,2].map(i=>[sx0+.525+i*1.05,lzF-2.05]);
    sh.gate=[sx0+3*1.05+.05];sh.pyl=[-sh.w/2+.4,lzF-.38];sh.lamps=[[-sh.w/2+.25,-sh.d/2+sh.bd+.35,1],[sh.gate[0]+.02,lzF-.3,-1],[sh.w/2-.25,-sh.d/2+sh.bd+.35,1]];
    sh.R=mkRect(sh.x,sh.z,sh.w+.1,sh.d+.1,f);RECTS.push(sh.R);named['Showroom & Bengkel Jaya']=sh;named['Showroom Mobil Jaya']=sh;
    const rk=B.find(b=>b.name==='Rumah Kampung 7');if(rk&&overlap(sh.R,rk.R))relocate(rk,rk.x+1,rk.z+2,14)}}
// parkiran tanah di samping Sawah Pak Darto (sisi yang kosong), menyambung ke jalan
{const s=B.find(b=>b.name==='Sawah Pak Darto');if(s&&!named['Parkiran Sawah Pak Darto']){const f=s.ry||0,L=(lx,lz)=>[s.x+Math.cos(f)*lx+Math.sin(f)*lz,s.z-Math.sin(f)*lx+Math.cos(f)*lz],pw=5,zb=-s.d/2;
  for(const sg of[1,-1]){const lx=sg*(s.w/2+.35+pw/2);let zf=s.d/2,ax=0,hit=false;while(zf<s.d/2+3.5&&!hit){for(let t=-pw/2+.3;t<=pw/2-.3;t+=.35){const q=L(lx+t,zf+.1);if(gd(RG,q[0],q[1],8)<1.95){hit=true;ax=t;break}}if(!hit)zf+=.1}if(!hit)continue;
    const pd=zf-zb,c=L(lx,(zf+zb)/2),Rr=mkRect(c[0],c[1],pw+.1,pd,f);if(RECTS.some(q=>Math.hypot(q.x-s.x,q.z-s.z)>.3&&overlap(Rr,q)))continue;
    const ac=Math.max(-pw/2+1.3,Math.min(pw/2-1.3,ax*Math.sign(Math.cos(f))||ax)),fq=L(lx+ax,zf),ap=Math.max(0,gd(RG,fq[0],fq[1],8)-1.2);const b=mk('parkT','Parkiran Sawah Pak Darto',c[0],c[1],pw,pd,{at:[c[0],c[1]],ry:f,ap,ax:Math.max(-pw/2+1.3,Math.min(pw/2-1.3,ax))});b.owner=b.own0='Warga';b.R=Rr;RECTS.push(Rr);named[b.name]=b;break}}}
/* tata letak hasil editor (F9), dibakukan: nama -> [x,z,ry] */
const LAYOUT_FIX={"Isi Ulang Air Galon":[-18.884,44.794,0.662],"Toko Bunga Ziarah":[-21.043,63.277,1.7134],"Parkiran Sawah Pak Darto":[-14.003,70.139,2.618],"TPU Kampung Bawah":[-17.598,53.343,1.5508],"Ukir Batu Nisan":[-24.453,49.973,1.0796],"Jahit & Permak Bu Tini":[-22.065,46.946,0.8178],"Puskesmas Pabrik":[-24.531,-7.815,1.309],"Warkop Bang Jali":[35.956,57.795,-0.1136],"Warkop 24 Jam":[39.625,57.102,0.6301],"Gudang Pelabuhan B":[35.982,53.8,-0.0073],"Bank Tanjung":[14.411,31.996,2.3142]};
{for(const[n,[x,z,ry]]of Object.entries(LAYOUT_FIX)){const b=B.find(o=>o.name===n);if(!b)continue;rmR(b);b.x=x;b.z=z;b.ry=ry;if(b.at)b.at=[x,z];b.R=mkRect(x,z,b.w+.8,b.d+.8,ry);RECTS.push(b.R)}}
/* batch7: hasil Editor Peta (file save "editorlayout", format lihat 31-editor.js). Format lama {nama:{x,z,ry}} tetap dibaca. */
const EDL=(()=>{let o={};try{const D=window.desktop,j=D&&D.load?D.load('editorlayout'):localStorage.getItem('mkk_editorlayout');o=j?JSON.parse(j):{}}catch(e){o={}}if(!o||typeof o!=='object')o={};
  const L={v:2,bld:{},paint:{},trees:{add:[],rm:[],mv:[]},del:[],obj:{},lalin:{},tiang:{}},mrg=o=>{if(!o)return;if(o.lalin)Object.assign(L.lalin,o.lalin);if(Array.isArray(o.lalinHapus))L.lalinHapus=o.lalinHapus.slice();if(o.arah&&typeof o.arah==='object')L.arah=Object.assign(L.arah||{},o.arah);/* lampu merah yang dihapus (74) & arah jalan (134) */if(o.tiang)Object.assign(L.tiang=L.tiang||{},o.tiang);if(o.listrik&&Array.isArray(o.listrik.p))L.listrik=o.listrik;/* tiang listrik + kabel (76) *//* lalin: posisi lampu lalu lintas dari Editor (74-lampu-lalin-glb) */if(o.bld||o.paint||o.trees||o.del||o.obj){(o.del||[]).forEach(n=>{if(!L.del.includes(n))L.del.push(n)});Object.assign(L.obj,o.obj||{});Object.assign(L.bld,o.bld||{});Object.assign(L.paint,o.paint||{});const t=o.trees||{};L.trees.add.push(...(t.add||[]));L.trees.rm.push(...(t.rm||[]));L.trees.mv.push(...(t.mv||[]))}
    else for(const[n,v]of Object.entries(o))if(v&&typeof v.x==='number')L.bld[n]=[v.x,v.z,v.ry||0]};
  mrg(typeof PETA_BAKU!=='undefined'?PETA_BAKU:null);mrg(o);/* buang duplikat (editor bisa menyimpan ulang data yang sudah dibakukan) */
  const uq=(a,n)=>{const S=new Set();return a.filter(r=>{const k=r.slice(0,n).map(v=>(+v).toFixed(2)).join(',');if(S.has(k))return false;S.add(k);return true})};L.trees.add=uq(L.trees.add,2);L.trees.rm=uq(L.trees.rm,2);L.trees.mv=uq(L.trees.mv,2);return L})();window.EDL=EDL;
{for(const[n,[x,z,ry]]of Object.entries(EDL.bld)){const b=B.find(o=>o.name===n);if(!b)continue;rmR(b);b.x=x;b.z=z;b.ry=ry;if(b.at)b.at=[x,z];b.R=mkRect(x,z,b.w+.8,b.d+.8,ry);RECTS.push(b.R)}}
/* bangunan yang dihapus lewat Editor Peta (EDL.del): tidak dibangun, lahannya dibebaskan */
{for(const n of EDL.del||[]){const b=B.find(o=>o.name===n);if(!b)continue;b.gone=true;b.edDel=1;rmR(b)}}
/* Gudang Pelabuhan A dihapus (lahannya untuk Gedung Tua yang diperbesar). Tetap di daftar B supaya urutan/id bangunan di save tidak bergeser */
{const b=B.find(o=>o.name==='Gudang Pelabuhan A');if(b){b.gone=true;rmR(b)}}
/* Rumah Elit dilebarkan untuk garasi lantai bawah: ukuran terbesar yang tidak menabrak bangunan/jalan (posisi tetap) */
B.forEach(b=>{if(b.kind!=='elit'||b.gone)return;b.padC='#e8dcc4';/* alas/pondasi krem */const r0=rmR(b)||b.R;let ok=false;for(const[w,d]of[[4.6,3.3],[4.6,3],[4.2,3.2],[4.2,3],[3.8,3]]){const R=mkRect(b.x,b.z,w+.8,d+.8,b.ry||0);if(validRect(R)){b.w=w;b.d=d;b.R=R;ok=true;break}}if(!ok)b.R=r0;RECTS.push(b.R)});
/* Markas Satpol PP dilebarkan ke kanan untuk garasi mobil dinas (kalau lahannya muat) */
{const b=B.find(x=>x.name==='Markas Satpol PP');if(b&&!b.gone){const r0=rmR(b)||b.R,w0=b.w,d0=b.d,f=b.ry||0,x0=b.x,z0=b.z;let ok=false;
  /* kantor tetap di tempat; garasi menempel di kanan (s=1) atau kiri (s=-1); bangunan boleh lebih dalam ke belakang */
  /* posisi dari Editor Peta (EDL) = pusat bangunan yang SUDAH dilebarkan → jangan digeser lagi, dipakai apa adanya */
  const fix=typeof EDL!=='undefined'&&EDL.bld&&EDL.bld[b.name];
  out:for(const pad of fix?[.15]:[.8,.4,.15])for(const ga of[2.1,1.95])for(const s of fix?[-1,1]:[1,-1])for(const d of[2.6,2.4,2.2])for(const back of fix?[0]:[1,0]){const lx=fix?0:s*ga/2,lz=fix?0:back?-(d-d0)/2:0,cx=x0+Math.cos(f)*lx+Math.sin(f)*lz,cz=z0-Math.sin(f)*lx+Math.cos(f)*lz,w=w0+ga,R=mkRect(cx,cz,w+pad,d+pad,f);
    if(validRect(R)){b.x=cx;b.z=cz;if(b.at)b.at=[cx,cz];b.w=w;b.d=d;b.R=R;b.w0=w0;b.satG=ga;b.satS=s;ok=true;break out}}
  if(!ok&&fix){const ga=1.95,d=2.6;b.w=w0+ga;b.d=d;b.R=mkRect(x0,z0,b.w+.15,d+.15,f);b.w0=w0;b.satG=ga;b.satS=-1;ok=true}
  if(!ok){b.R=r0;console.warn('Markas Satpol PP: lahan garasi tidak muat')}RECTS.push(b.R)}}
B.forEach((b,i)=>b.id=i);BID=B.length;B.forEach(build);
/* batch4: apron aspal garasi = material & warna jalan, menyambung sampai badan jalan */
function GARAPRON(b){if(b.apron)world.remove(b.apron);const f=b.ry||0,W=Math.min(b.w-.2,b.bays>1?b.w-.2:2.8),L=Math.max(1.6,b.drive||2)+.45,c=Math.cos(f),sn=Math.sin(f),P=(lx,lz)=>[b.x+c*lx+sn*lz,b.z-sn*lx+c*lz];
  let q=[P(-W/2,b.d/2),P(W/2,b.d/2),P(W/2+.35,b.d/2+L),P(-W/2-.35,b.d/2+L)];
  /* batch5: sudut luar dibulatkan (b.rcS = sisi lx -1/1, b.rcR = jari-jari) */
  if(b.rcR){const sg=b.rcS||-1,R=Math.min(b.rcR,L-.05,W*.45),cx=sg*(W/2+.35)-sg*R,cz=b.d/2+L-R,arc=[];for(let i=0;i<=10;i++){const a=i/10*Math.PI/2;arc.push(P(cx+sg*Math.sin(a)*R,cz+Math.cos(a)*R))}
    q=sg<0?[q[0],q[1],q[2],...arc]:[q[0],q[1],...arc.reverse(),q[3]]}
  const pos=[],y=.03,idx=[];q.forEach(p=>pos.push(p[0],y,p[1]));for(let i=1;i+1<q.length;i++)idx.push(0,i+1,i);const m=new THREE.Mesh(flatGeo(pos,idx),M2('#7b766f'));m.receiveShadow=true;m.raycast=()=>{};world.add(m);b.apron=m}
{const ga=B.find(b=>b.name==='Garasi Ambulans RSUD'),rs=named['RSUD Tanjung Sari']||B.find(b=>b.kind==='rs');if(ga&&rs){const f=ga.ry||0,sx=s=>Math.hypot(ga.x+Math.cos(f)*s*ga.w/2-rs.x,ga.z-Math.sin(f)*s*ga.w/2-rs.z);ga.rcS=sx(-1)>sx(1)?-1:1;ga.rcR=2.4}}
B.filter(b=>b.kind==='garasi').forEach(GARAPRON);
/* batch5: halaman aspal Showroom & Bengkel Jaya = permukaan jalan, apron masuk menyambung ke badan jalan */
function SHOWLOT(b){if(!b||!b.lot)return;if(b.lotM)world.remove(b.lotM);const f=b.ry||0,c=Math.cos(f),sn=Math.sin(f),P=(lx,lz)=>[b.x+c*lx+sn*lz,b.z-sn*lx+c*lz],fz=-b.d/2+b.bd,F=b.d/2;
  let e=.6;for(let t=0;t<1.6;t+=.02){const q=P(0,F+t);if(gd(RG,q[0],q[1])<1.2){e=t+.06;break}}const g0=b.gate[0]+.12,g1=b.w/2-.3;
  const q=[P(-b.w/2,fz),P(b.w/2,fz),P(b.w/2,F),P(g1,F),P(g1+.35,F+e),P(g0-.35,F+e),P(g0,F),P(-b.w/2,F)],pos=[],y=.03;q.forEach(p=>pos.push(p[0],y,p[1]));
  const m=new THREE.Mesh(flatGeo(pos,[0,2,1,0,7,2,7,6,2,6,3,2,6,5,4,6,4,3]),M2('#7b766f'));m.receiveShadow=true;m.raycast=()=>{};world.add(m);b.lotM=m}
SHOWLOT(B.find(b=>b.kind==='show'));
B.filter(b=>b.kind==='garasi').forEach(b=>{const f=b.ry||0,c=Math.cos(f),sn=Math.sin(f);for(const m of BRP){if(!m.parent)continue;const dx=m.position.x-b.x,dz=m.position.z-b.z,lx=c*dx-sn*dz,lz=sn*dx+c*dz;if(lz>b.d/2-.2&&lz<b.d/2+(b.drive||3)+.8&&Math.abs(lx)<b.w/2+.6)m.parent.remove(m)}});
B.filter(b=>b.noRail).forEach(b=>{const f=b.ry||0,c=Math.cos(f),sn=Math.sin(f),loc=(x,z)=>{const dx=x-b.x,dz=z-b.z;return[c*dx-sn*dz,sn*dx+c*dz]},inF=(lx,lz)=>lz>b.d/2-.2&&lz<b.d/2+4&&Math.abs(lx)<b.w/2+1.4;
  for(const m of BRP){if(m.parent&&inF(...loc(m.position.x,m.position.z)))m.parent.remove(m)}
  for(const r of BRL.slice()){if(!r.ms[0].parent)continue;const ux=Math.sin(r.ry),uz=Math.cos(r.ry),N=60;let a=null,e=null;for(let i=0;i<=N;i++){const t=-r.len/2+r.len*i/N,[lx,lz]=loc(r.x+ux*t,r.z+uz*t);if(inF(lx,lz)){if(a===null)a=t;e=t}}if(a===null)continue;
    r.ms.forEach(m=>m.parent.remove(m));BRL.splice(BRL.indexOf(r),1);for(const[t0,t1]of[[-r.len/2,a-.3],[e+.3,r.len/2]]){const L=t1-t0;if(L<.15)continue;const mx=r.x+ux*(t0+t1)/2,mz=r.z+uz*(t0+t1)/2;BRL.push({x:mx,z:mz,ry:r.ry,len:L,ms:[box(world,.16,.14,L,'#e2dbcd',mx,.02,mz,{ry:r.ry}),box(world,.07,.07,L,'#ece6da',mx,.4,mz,{ry:r.ry})]})}}});
// tiang listrik/lampu di tepi luar trotoar; kabel menyambung antar tiang
const WM=new THREE.LineBasicMaterial({color:0x2b2420}),LAMPS=[],POLES=[],TIANG=[],KABEL=[],LAMPPL=[];let TIANGG=null;/* TIANG: [x,z,ux,uz,tinggi] semua tiang (73-tiang-lampu-glb) */
{const cv=document.createElement('canvas');cv.width=cv.height=128;const c2=cv.getContext('2d'),gr=c2.createRadialGradient(64,64,0,64,64,64);
  gr.addColorStop(0,'rgba(255,225,160,1)');gr.addColorStop(.35,'rgba(255,205,130,.55)');gr.addColorStop(1,'rgba(255,190,110,0)');c2.fillStyle=gr;c2.fillRect(0,0,128,128);
  var GLOWT=new THREE.CanvasTexture(cv)}
const POOLG=new THREE.PlaneGeometry(1,1),POOLM=new THREE.MeshBasicMaterial({map:GLOWT,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
{const pg=new THREE.Group();/* batch4: tiang di tepi luar trotoar (bukan di rumput depan gedung / aspal), menjauhi pintu, kanopi & jalur garasi */
  const FRB=B.filter(b=>b.R&&!['park','sawah','ladang','tpu','kandang','billboard','lapak','pkl'].includes(b.kind)),blockF=(x,z)=>FRB.some(b=>{const f=b.ry||0,dx=x-b.x,dz=z-b.z,lx=Math.cos(f)*dx-Math.sin(f)*dz,lz=Math.sin(f)*dx+Math.cos(f)*dz;
    return(lz>b.d/2-.3&&lz<b.d/2+(b.kind==='garasi'?(b.drive||3)+1:3.2)&&Math.abs(lx)<Math.min(b.w/2,Math.max(1,b.w*.32))+.55)||dRect(b.R,x,z)<.15});
  EDGES.forEach((e,ei)=>{if(!e.main||e.out)return;const[Lf]=sides(e.pts,3.4),others=[];EDGES.forEach((o,oi)=>{if(oi!==ei)for(let i=0;i<o.pts.length;i+=2)others.push(o.pts[i])});
  let prev=null,prevI=-99,prevK=-1;for(let i=6;i<e.pts.length-6;i+=12){for(const dj of[0,2,-2,4,-4,6,-6]){const j=i+dj;if(j<3||j>e.pts.length-4||j-prevI<10)continue;const[x,z]=Lf[j];
    if(md(x,z,RIVP)<3.2||md(x,z,others)<3||Math.abs(Math.hypot(x-RC[0],z-RC[1])-RR)<3.4||Object.values(ND).some(n=>Math.hypot(n[0]-x,n[1]-z)<3.8)||placed.some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]*.85)||blockF(x,z)){continue}
    const nx=e.pts[j][0]-x,nz=e.pts[j][1]-z,nl=Math.hypot(nx,nz)||1,ux=nx/nl,uz=nz/nl,ry=Math.atan2(ux,uz);
    add(CYL(.07,.09,3.6,6),'#5d5a55',pg,x,1.8,z,{edge:false});add(BX(.06,.06,.8),'#5d5a55',pg,x+ux*.4,3.25,z+uz*.4,{ry,edge:false});
    add(BX(.7,.06,.08),'#5d5a55',pg,x,3.55,z,{ry,edge:false});const lx=x+ux*.75,lz=z+uz*.75;box(pg,.3,.1,.36,'#fff1b8',lx,3.08,lz,{ry,edge:false,cs:false});
    LAMPS.push([lx,lz]);POLES.push([x,z,ux,uz]);TIANG.push([x,z,ux,uz,3.6]);placed.push([x,z,.3]);
    const top=new THREE.Vector3(x,3.55,z);if(prev&&j-prevI<40){const mid=prev.clone().add(top).multiplyScalar(.5);mid.y-=.4;pg.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([prev,mid,top]),WM));KABEL.push([prevK,TIANG.length-1])}prev=top;prevI=j;prevK=TIANG.length-1;break}}});
  {const e=EDGES.find(q=>q.out);if(e){const[Lf]=sides(e.pts,7.4);for(let i=30;i<e.pts.length-6;i+=36){const[x,z]=Lf[i];if(md(x,z,RIVP)<3.4)continue;const nx=e.pts[i][0]-x,nz=e.pts[i][1]-z,nl=Math.hypot(nx,nz)||1,ux=nx/nl,uz=nz/nl,ry=Math.atan2(ux,uz);
    add(CYL(.05,.07,2.8,6),'#5d5a55',pg,x,1.4,z,{edge:false});add(BX(.05,.05,.8),'#5d5a55',pg,x+ux*.4,2.75,z+uz*.4,{ry,edge:false});const lx=x+ux*.8,lz=z+uz*.8;box(pg,.28,.1,.34,'#fff1b8',lx,2.6,lz,{ry,edge:false,cs:false});LAMPS.push([lx,lz]);TIANG.push([x,z,ux,uz,2.8])}}}
  mergeGroup(pg);world.add(pg);TIANGG=pg;
  LAMPS.forEach(([x,z])=>{const pl=new THREE.Mesh(POOLG,POOLM);LAMPPL.push(pl);pl.rotation.x=-Math.PI/2;pl.scale.set(5.5,5.5,1);pl.position.set(x,.06,z);pl.renderOrder=2;pl.raycast=()=>{};world.add(pl)})}
let PLZ=new Set();const DIRT=new Set();
if(GATE){const g=new THREE.Group(),{p,nx,nz}=GATE;g.position.set(p[0]-3,0,p[1]);g.rotation.y=Math.atan2(-nz,nx);for(const sd of[-1,1]){box(g,.6,4.2,.6,'#f2efe8',sd*3.5,0,0);box(g,.8,.3,.8,'#c2412f',sd*3.5,4.2,0);box(g,.9,.4,.9,'#d9d1c2',sd*3.5,0,0)}
  box(g,7.8,.8,.5,'#c2412f',0,4.5,0);for(const sd of[-1,1]){add(new THREE.SphereGeometry(.22,10,8),M('#fff1b8'),g,sd*3.5,4.75,0,{edge:false,cs:false});for(const fz of[-1,1])add(BX(.18,.18,.18),M('#fff1b8'),g,sd*3.5,2.6,fz*.36,{edge:false,cs:false});const pl=new THREE.Mesh(POOLG,POOLM);pl.rotation.x=-Math.PI/2;pl.scale.setScalar(7);pl.position.set(sd*3.5,.06,0);g.add(pl)}
  for(let i=0;i<9;i++)add(BX(.12,.12,.06),M('#fff1b8'),g,-2.4+i*.6,4.95,.27,{edge:false,cs:false});box(g,5.6,.5,.06,'#f6f4ef',0,4.65,.27,{edge:false,cs:false});box(g,5.6,.5,.06,'#f6f4ef',0,4.65,-.27,{edge:false,cs:false});
  const cv=document.createElement('canvas');cv.width=512;cv.height=48;const c=cv.getContext('2d');c.fillStyle='#f6f4ef';c.fillRect(0,0,512,48);c.fillStyle='#8f2f26';c.font='bold 30px sans-serif';c.textAlign='center';c.fillText('SELAMAT DATANG DI TANJUNG SARI',256,35);
  const tm=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)});for(const sd of[1,-1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(5.5,.48),tm);m.position.set(0,4.9,sd*.31);if(sd<0)m.rotation.y=Math.PI;g.add(m)}world.add(g)}
// plaza batu krem: sekitar gedung-gedung pemerintahan & rumah dinas
{const cv=document.createElement('canvas');cv.width=cv.height=256;const c2=cv.getContext('2d');c2.fillStyle='#b9aa88';c2.fillRect(0,0,256,256);
  for(let y=0;y<256;y+=32){let x=-((y/32)%2)*26;while(x<256){const w=36+rnd()*44;c2.fillStyle=pick(['#e3d6b8','#d9caa8','#eadfc6','#d2c19c','#e8dcc0','#ddd0b0']);c2.fillRect(x+2,y+2,w-4,28);x+=w}}
  const tx=new THREE.CanvasTexture(cv);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;const CS=.5,cells=new Set();
  ['Kantor Bupati','Gedung DPRD','Masjid Agung','Gereja Bethel','Pengadilan Negeri','Kejaksaan Negeri','Rumah Dinas Bupati','Kompleks Dinas Kota'].forEach(n=>{const b=named[n]||B.find(b=>b.name===n);if(!b)return;const f=b.ry||0,r=n==='Masjid Agung'?30:Math.max(b.w,b.d)/2+4;
    for(const sg of[1,-1])blockCells(b.x+Math.sin(f)*sg*(b.d/2+1.3),b.z+Math.cos(f)*sg*(b.d/2+1.3),b.x,b.z,r,cells)});
  const fp=[],fu=[],fi=[];let fn=0;cells.forEach(k=>{const[i,j]=k.split(',').map(Number),x0=i*CS-CS/2-.03,z0=j*CS-CS/2-.03,x1=x0+CS+.06,z1=z0+CS+.06;
    fp.push(x0,0,z0,x1,0,z0,x1,0,z1,x0,0,z1);fu.push(x0/7,-z0/7,x1/7,-z0/7,x1/7,-z1/7,x0/7,-z1/7);fi.push(fn,fn+2,fn+1,fn,fn+3,fn+2);fn+=4});
  const pm=new THREE.MeshToonMaterial({map:tx,gradientMap:gm,stencilWrite:true,stencilRef:1,stencilFunc:THREE.NotEqualStencilFunc,side:THREE.DoubleSide});
  const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(fp,3));fg.setAttribute('uv',new THREE.Float32BufferAttribute(fu,2));fg.setIndex(fi);fg.computeVertexNormals();
  window.PLZM=pm;const plz=new THREE.Mesh(fg,pm);plz.position.y=-.035;plz.receiveShadow=true;plz.raycast=()=>{};world.add(plz);PLZ=cells;
  const rg=new THREE.Group();['Kantor Bupati','Gedung DPRD','Gereja Bethel'].forEach(n=>{const b=named[n];if(!b)return;const f=b.ry||0;for(const sd of[-1,1]){const x=b.x+Math.sin(f)*(b.d/2+2.2)+Math.cos(f)*sd*(b.w/2+.6),z=b.z+Math.cos(f)*(b.d/2+2.2)-Math.sin(f)*sd*(b.w/2+.6);
    if(!valid(x,z,.35))continue;placed.push([x,z,.4]);if(n==='Gereja Bethel'||n==='Gedung DPRD')continue;/* tiang depan gereja & DPRD dihapus (tempat tetap dipesan supaya tata letak tidak bergeser) */box(rg,.5,.25,.5,'#efe9dc',x,0,z);add(CYL(.15,.18,2.3,10),'#f4efe4',rg,x,1.4,z,{});box(rg,.48,.2,.48,'#efe9dc',x,2.55,z)}});mergeGroup(rg);world.add(rg)}
{const tp=named['TPU Kampung Bawah'];if(tp){const grp=[tp,...B.filter(b=>['Toko Bunga Ziarah','Warung Soto Pak Min','Ukir Batu Nisan','Isi Ulang Air Galon','Jahit & Permak Bu Tini'].includes(b.name)&&Math.hypot(b.x-tp.x,b.z-tp.z)<14)],pts=[];
  grp.forEach(b=>corners(mkRect(b.x,b.z,b.w+(b===tp?3:2.2),b.d+(b===tp?3:2.2),b.ry||0)).forEach(p=>pts.push(p)));
  const P=pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]),cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];for(const p of P){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}for(const p of P.slice().reverse()){while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}
  const H=lo.slice(0,-1).concat(up.slice(0,-1)),inH=(x,z)=>H.every((p,i)=>{const q=H[(i+1)%H.length];return(q[0]-p[0])*(z-p[1])-(q[1]-p[1])*(x-p[0])>=-.01});
  const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d');c.fillStyle='#b08f63';c.fillRect(0,0,128,128);for(let i=0;i<900;i++){c.fillStyle=pick(['#9e7d52','#c4a57a','#8f704a','#bc9a6c','#a8875a']);c.fillRect(R()*128,R()*128,1+R()*2.5,1+R()*2)}
  for(let i=0;i<40;i++){c.fillStyle=pick(['#8c8c86','#a8a49a','#7a776f']);c.beginPath();c.arc(R()*128,R()*128,1+R()*1.6,0,6.3);c.fill()}const tx=new THREE.CanvasTexture(cv);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;
  const xs=H.map(p=>p[0]),zs=H.map(p=>p[1]),fp=[],fu=[],fi=[];let fn=0;const CS=.5;for(let x=Math.min(...xs);x<Math.max(...xs);x+=CS)for(let z=Math.min(...zs);z<Math.max(...zs);z+=CS){const cx=x+CS/2,cz=z+CS/2;if(!inH(cx,cz)||gd(RG,cx,cz,3)<1.7||gd(VG,cx,cz,4)<3.2)continue;
    DIRT.add(Math.round(cx/.5)+','+Math.round(cz/.5));const x0=x-.02,z0=z-.02,x1=x+CS+.02,z1=z+CS+.02;fp.push(x0,0,z0,x1,0,z0,x1,0,z1,x0,0,z1);fu.push(x0/4,z0/4,x1/4,z0/4,x1/4,z1/4,x0/4,z1/4);fi.push(fn,fn+2,fn+1,fn,fn+3,fn+2);fn+=4}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(fp,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(fu,2));g.setIndex(fi);g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshToonMaterial({map:tx,gradientMap:gm,stencilWrite:true,stencilRef:1,stencilFunc:THREE.NotEqualStencilFunc,side:THREE.DoubleSide}));m.position.y=-.038;m.receiveShadow=true;m.raycast=()=>{};world.add(m);
  const rg=new THREE.Group();for(let i=0;i<26;i++){const a=R()*6.28,r=R(),x=tp.x+Math.cos(a)*(tp.w/2+2.2)*r*1.4,z=tp.z+Math.sin(a)*(tp.d/2+2.2)*r*1.4;if(!DIRT.has(Math.round(x/.5)+','+Math.round(z/.5))||RECTS.some(o=>dRect(o,x,z)<.3))continue;add(new THREE.DodecahedronGeometry(.08+R()*.12,0),pick(['#8c8c86','#a8a49a','#7a776f']),rg,x,0,z,{ry:R()*6,edge:false})}mergeGroup(rg);world.add(rg)}}
/* tanahTPU(b, tepi): alas tanah coklat berkerikil sama seperti TPU (warna & tekstur), persegi membulat bertepi acak
   'tepi' di luar tapak (tidak sampai jalan), ditandai DIRT supaya rumput & pohon tidak tumbuh.
   Dipakai: Galian Pasir (lantai pasir kotak tidak dibuat, gunungan tetap) & Kandang Domba (pad krem tidak dibuat, tiang pagar menancap) */
function tanahTPU(gl,tepi){if(!gl||!gl.g||gl.gone)return;{
  const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d');c.fillStyle='#b08f63';c.fillRect(0,0,128,128);for(let i=0;i<900;i++){c.fillStyle=pick(['#9e7d52','#c4a57a','#8f704a','#bc9a6c','#a8875a']);c.fillRect(R()*128,R()*128,1+R()*2.5,1+R()*2)}
  for(let i=0;i<40;i++){c.fillStyle=pick(['#8c8c86','#a8a49a','#7a776f']);c.beginPath();c.arc(R()*128,R()*128,1+R()*1.6,0,6.3);c.fill()}const tx=new THREE.CanvasTexture(cv);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;
  const f=gl.ry||0,co=Math.cos(f),si=Math.sin(f),ax=gl.w/2+tepi,az=gl.d/2+tepi,ph=[R()*6,R()*6,R()*6],CS=.5,fp=[],fu=[],fi=[];let fn=0;
  /* bentuk: superelips (mendekati persegi membulat) dengan tepi bergelombang */
  const inG=(x,z)=>{const dx=x-gl.x,dz=z-gl.z,lx=co*dx-si*dz,lz=si*dx+co*dz,a=Math.atan2(lz,lx),r=Math.pow(Math.pow(Math.abs(lx)/ax,4)+Math.pow(Math.abs(lz)/az,4),.25);
    return r<1+.07*Math.sin(a*3+ph[0])+.05*Math.sin(a*5+ph[1])+.04*Math.sin(a*8+ph[2])};
  const ext=Math.hypot(ax,az)+.6;for(let x=gl.x-ext;x<gl.x+ext;x+=CS)for(let z=gl.z-ext;z<gl.z+ext;z+=CS){const cx=x+CS/2,cz=z+CS/2;if(!inG(cx,cz)||gd(RG,cx,cz,3)<1.7||gd(VG,cx,cz,4)<3.2)continue;
    DIRT.add(Math.round(cx/.5)+','+Math.round(cz/.5));const x0=x-.02,z0=z-.02,x1=x+CS+.02,z1=z+CS+.02;fp.push(x0,0,z0,x1,0,z0,x1,0,z1,x0,0,z1);fu.push(x0/4,z0/4,x1/4,z0/4,x1/4,z1/4,x0/4,z1/4);fi.push(fn,fn+2,fn+1,fn,fn+3,fn+2);fn+=4}
  if(fn){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(fp,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(fu,2));g.setIndex(fi);g.computeVertexNormals();
    const m=new THREE.Mesh(g,new THREE.MeshToonMaterial({map:tx,gradientMap:gm,stencilWrite:true,stencilRef:1,stencilFunc:THREE.NotEqualStencilFunc,side:THREE.DoubleSide}));m.position.y=-.036;m.receiveShadow=true;m.raycast=()=>{};world.add(m);
    /* kerikil tersebar di tepi */const rg=new THREE.Group();for(let i=0;i<22;i++){const a=R()*6.28,r=.75+R()*.3,lx=Math.cos(a)*ax*r,lz=Math.sin(a)*az*r,x=gl.x+co*lx+si*lz,z=gl.z-si*lx+co*lz;
      if(!DIRT.has(Math.round(x/.5)+','+Math.round(z/.5))||RECTS.some(o=>o!==gl.R&&dRect(o,x,z)<.3))continue;add(new THREE.DodecahedronGeometry(.07+R()*.1,0),pick(['#8c8c86','#a8a49a','#7a776f']),rg,x,0,z,{ry:R()*6,edge:false})}mergeGroup(rg);world.add(rg)}}}
tanahTPU(B.find(b=>b.kind==='galian'),1.8);tanahTPU(B.find(b=>b.kind==='kandang'&&/Domba/.test(b.name)),1.2);
{const tb=named['Terminal Bus'];if(tb&&tb.bay){const{L,hw,z0,z1,slots}=tb.bay,g=new THREE.Group(),f=tb.ry||0;const pad=new THREE.Mesh(new THREE.PlaneGeometry(hw*2+.6,z0-z1+.6),M('#6f6a63'));pad.rotation.x=-Math.PI/2;pad.rotation.z=f;const c=L(0,(z0+z1)/2);pad.position.set(c[0],.02,c[1]);pad.receiveShadow=true;pad.raycast=()=>{};g.add(pad);
  const ln=(x0,zA,x1,zB)=>{const a=L(x0,zA),b2=L(x1,zB),len=Math.hypot(b2[0]-a[0],b2[1]-a[1]);add(BX(.1,.02,len),'#f4efe4',g,(a[0]+b2[0])/2,.035,(a[1]+b2[1])/2,{ry:Math.atan2(b2[0]-a[0],b2[1]-a[1]),edge:false,cs:false})};
  /* petak parkir bus di DEPAN (menghadap jalan), loket kontainer di belakang */for(const x of[-4.95,-2.25,.45,3.15])ln(x,-2.9,x,.3);ln(-4.95,.3,3.15,.3);for(const sl of slots){const p=L(sl.x,-2.75);add(BX(.9,.02,.5),'#e3b23c',g,p[0],.036,p[1],{ry:f,edge:false,cs:false})}
  
  {const fence=(x0,zA,x1,zB)=>{const a=L(x0,zA),b2=L(x1,zB),len=Math.hypot(b2[0]-a[0],b2[1]-a[1]),n=Math.max(1,Math.round(len/1.3)),ry=Math.atan2(b2[0]-a[0],b2[1]-a[1]);for(let k=0;k<=n;k++){const t=k/n;box(g,.12,.9,.12,'#d9d1c2',a[0]+(b2[0]-a[0])*t,0,a[1]+(b2[1]-a[1])*t,{edge:false})}
    for(const y of[.35,.75])add(BX(.05,.07,len),'#c9c1b1',g,(a[0]+b2[0])/2,y,(a[1]+b2[1])/2,{ry,edge:false})};const ex=hw+.3,ez=z1-.3;fence(-ex,ez,ex,ez);fence(ex,ez,ex,-(tb.d/2+1));fence(-ex,ez,-ex,-(tb.d/2+1))}
  const sg=L(hw-.1,z0-.4);add(CYL(.05,.05,2,6),'#5d5a55',g,sg[0],1,sg[1],{edge:false});box(g,1,.5,.06,'#2f6b6e',sg[0],1.8,sg[1],{ry:f,edge:false});mergeGroup(g);world.add(g)}}
if(SPORT){const g=new THREE.Group(),{x,z0,z1}=SPORT,L=z0-z1;const r=new THREE.Mesh(new THREE.PlaneGeometry(2.6,L),M('#7b766f'));r.rotation.x=-Math.PI/2;r.position.set(x,.034,(z0+z1)/2);for(const sx of[-1,1]){const k=new THREE.Mesh(new THREE.PlaneGeometry(.9,1.4),M('#7b766f'));k.rotation.x=-Math.PI/2;k.rotation.z=sx*.7;k.position.set(x+sx*1.45,.034,z0-.55);g.add(k)}r.receiveShadow=true;r.raycast=()=>{};g.add(r);
  /* sambungan mulus jalan masuk ↔ parkiran: badan jalan diteruskan & melebar pas celah pagar (±1,5), lantai parkiran
     dilapisi aspal jalan yang sama (tekstur aspal 35-aspal.js dipetakan per posisi dunia → menyambung tanpa garis) */
  {const pk=named['Parkiran Sport Center'];if(pk){const fz=pk.z+pk.d/2,y=.036,pos=[x-1.3,y,fz+1.2,x+1.3,y,fz+1.2,x+1.5,y,fz+.1,x-1.5,y,fz+.1,x+1.5,y,fz-.6,x-1.5,y,fz-.6];
    const m=new THREE.Mesh(flatGeo(pos,[0,1,2,0,2,3,3,2,4,3,4,5]),M2('#7b766f'));m.receiveShadow=true;m.raycast=()=>{};g.add(m);
    const fl=new THREE.Mesh(new THREE.PlaneGeometry(pk.w,pk.d),M2('#7b766f'));fl.rotation.x=-Math.PI/2;fl.rotation.z=pk.ry||0;fl.position.set(pk.x,.057,pk.z);fl.receiveShadow=true;fl.raycast=()=>{};g.add(fl)}}
  for(let k=2;k<L/1.6;k++)box(g,.1,.01,.7,'#efe6d2',x,.045,z0-k*1.6,{edge:false,cs:false});for(const sx of[-1,1]){box(g,.25,2.8,.25,'#2f6b6e',x+sx*1.6,0,z0-2.2);box(g,.35,.3,.35,'#e3b23c',x+sx*1.6,2.8,z0-2.2,{edge:false})}
  box(g,3.5,.55,.18,'#2f6b6e',x,2.5,z0-2.2);const cv=document.createElement('canvas');cv.width=256;cv.height=40;const c=cv.getContext('2d');c.fillStyle='#2f6b6e';c.fillRect(0,0,256,40);c.fillStyle='#ffd34f';c.font='bold 24px sans-serif';c.textAlign='center';c.fillText('SPORT CENTER',128,29);
  const sm=new THREE.Mesh(new THREE.PlaneGeometry(3.3,.5),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}));sm.position.set(x,2.77,z0-2.1);g.add(sm);const sm2=sm.clone();sm2.rotation.y=Math.PI;sm2.position.z=z0-2.3;g.add(sm2);world.add(g)}
// pohon di sela-sela kota & di luar kota
/* batch4: halaman SMA bebas pohon & rumput liar (parkir, taman, jalan setapak) */
{const sm=B.find(b=>b.kind==='sekolah'&&b.yard);if(sm){const f=sm.ry||0,c=Math.cos(f),sn=Math.sin(f),yd=sm.yd||1.9,yx=sm.yx||[0,0];for(let lx=-sm.w/2-yx[0]-.3;lx<=sm.w/2+yx[1]+.3;lx+=.25)for(let lz=-sm.d/2-.3;lz<=sm.d/2+yd+.3;lz+=.25){const x=sm.x+c*lx+sn*lz,z=sm.z-sn*lx+c*lz;DIRT.add(Math.round(x/.5)+','+Math.round(z/.5))}}}
/* batch4: sekitar Gudang Pelabuhan B tanah (bukan rumput) */
{const gb=named['Gudang Pelabuhan B']||B.find(b=>b.name==='Gudang Pelabuhan B');if(gb&&gb.R){const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d');c.fillStyle='#b08f63';c.fillRect(0,0,128,128);
  for(let i=0;i<900;i++){c.fillStyle=pick(['#9e7d52','#c4a57a','#8f704a','#bc9a6c','#a8875a']);c.fillRect(R()*128,R()*128,1+R()*2.5,1+R()*2)}for(let i=0;i<30;i++){c.fillStyle=pick(['#8c8c86','#a8a49a','#7a776f']);c.beginPath();c.arc(R()*128,R()*128,1+R()*1.5,0,6.3);c.fill()}
  const tx=new THREE.CanvasTexture(cv);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;const RAD=5.2,CS=.5,fp=[],fu=[],fi=[];let fn=0,cnt=0;
  for(let x=gb.x-gb.w/2-RAD-1;x<gb.x+gb.w/2+RAD+1;x+=CS)for(let z=gb.z-gb.d/2-RAD-1;z<gb.z+gb.d/2+RAD+1;z+=CS){const cx=x+CS/2,cz=z+CS/2,dr=dRect(gb.R,cx,cz);if(dr>RAD+(Math.sin(cx*1.7)+Math.cos(cz*1.3))*.35||gd(RG,cx,cz,3)<1.7||gd(VG,cx,cz,4)<2.9||!okPt(cx,cz,false,-1.9))continue;
    const k=Math.round(cx/.5)+','+Math.round(cz/.5);if(DIRT.has(k))continue;DIRT.add(k);cnt++;const x0=x-.02,z0=z-.02,x1=x+CS+.02,z1=z+CS+.02;fp.push(x0,0,z0,x1,0,z0,x1,0,z1,x0,0,z1);fu.push(x0/4,z0/4,x1/4,z0/4,x1/4,z1/4,x0/4,z1/4);fi.push(fn,fn+2,fn+1,fn,fn+3,fn+2);fn+=4}
  if(fn){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(fp,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(fu,2));g.setIndex(fi);g.computeVertexNormals();
    const m=new THREE.Mesh(g,new THREE.MeshToonMaterial({map:tx,gradientMap:gm,stencilWrite:true,stencilRef:1,stencilFunc:THREE.NotEqualStencilFunc,side:THREE.DoubleSide}));m.position.y=-.037;m.receiveShadow=true;m.raycast=()=>{};world.add(m)}}}
/* batch7: seed tetap sebelum ladang & pohon acak: timer async di sela file script bisa menggeser urutan rnd, padahal posisi pohon harus sama tiap load (Editor Peta mencocokkan pohon lewat posisi aslinya) */
seed=0x51ED7;
/* kawasan pertanian: tanah menyatu (sawah, kandang, parkiran tanah, TPU), tepi membulat + bergelombang; jalur masuk parkiran menyambung ke jalan */
for(const[PDN,PKN]of[['Sawah Pak Darto','Parkiran Sawah Pak Darto'],['Sawah Bu Ijah','Parkiran Sawah Bu Ijah']]){const pd=named[PDN]||B.find(b=>b.name===PDN),pk=named[PKN];if(pd){const tp=named['TPU Kampung Bawah'],
  Z=B.filter(b=>b.R&&(b===pk||(['sawah','ladang','kandang'].includes(b.kind)&&Math.hypot(b.x-pd.x,b.z-pd.z)<20)||(tp&&Math.hypot(tp.x-pd.x,tp.z-pd.z)<28&&(b===tp||['Toko Bunga Ziarah','Warung Soto Pak Min','Ukir Batu Nisan','Isi Ulang Air Galon','Jahit & Permak Bu Tini'].includes(b.name)&&Math.hypot(b.x-tp.x,b.z-tp.z)<14))));
  const RR=Z.map(b=>mkRect(b.x,b.z,b.w,b.d,b.ry||0)).concat(pk&&pk.zx||[]),PAD=2.7,xs=Z.map(b=>b.x),zs=Z.map(b=>b.z);
  const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d');c.fillStyle='#c08a52';c.fillRect(0,0,128,128);for(let i=0;i<900;i++){c.fillStyle=pick(['#b07a45','#cf9a5e','#a46f3e','#d4a066','#b98250']);c.fillRect(R()*128,R()*128,1+R()*2.5,1+R()*2)}
  for(let i=0;i<30;i++){c.fillStyle=pick(['#8c8c86','#a8a49a','#7a776f']);c.beginPath();c.arc(R()*128,R()*128,1+R()*1.5,0,6.3);c.fill()}const tx=new THREE.CanvasTexture(cv);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;if(!window.FARMTX)window.FARMTX=tx;
  const mat=()=>new THREE.MeshToonMaterial({map:tx,gradientMap:gm,stencilWrite:true,stencilRef:1,stencilFunc:THREE.NotEqualStencilFunc,side:THREE.DoubleSide});
  const quads=(cells,y)=>{const fp=[],fu=[],fi=[];let fn=0;for(const[x,z]of cells){const x0=x-.27,z0=z-.27,x1=x+.27,z1=z+.27;fp.push(x0,0,z0,x1,0,z0,x1,0,z1,x0,0,z1);fu.push(x0/4,z0/4,x1/4,z0/4,x1/4,z1/4,x0/4,z1/4);fi.push(fn,fn+2,fn+1,fn,fn+3,fn+2);fn+=4}
    if(!fn)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(fp,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(fu,2));g.setIndex(fi);g.computeVertexNormals();const m=new THREE.Mesh(g,mat());m.position.y=y;m.receiveShadow=true;m.raycast=()=>{};world.add(m)};
  const A=[],AP=[];for(let x=Math.min(...xs)-14;x<Math.max(...xs)+14;x+=.5)for(let z=Math.min(...zs)-14;z<Math.max(...zs)+14;z+=.5){const cx=Math.round(x/.5)*.5,cz=Math.round(z/.5)*.5;let dm=1e9;for(const r of RR){const d=dRect(r,cx,cz);if(d<dm)dm=d}
    const wob=(Math.sin(cx*1.3+cz*.4)+Math.cos(cz*1.1-cx*.6))*.45;if(dm>PAD+wob)continue;const gdd=gd(RG,cx,cz,4);if(gdd<1.25||gd(VG,cx,cz,4)<2.9||!okPt(cx,cz,false,-1.9))continue;
    const k=Math.round(cx/.5)+','+Math.round(cz/.5);if(gdd<1.85){const inAp=()=>{if(!pk)return false;const f=pk.ry||0,dx=cx-pk.x,dz=cz-pk.z,lx=Math.cos(f)*dx-Math.sin(f)*dz,lz=Math.sin(f)*dx+Math.cos(f)*dz;return!(Math.abs(lx-(pk.ax||0))>1.6+wob*.4||lz<pk.d/2-.3||lz>pk.d/2+(pk.ap||0)+.4)};if(!inAp()){/* di bawah trotoar: tetap tanah (tertutup trotoar), menutup sisa hijau di sudut simpang */DIRT.add(k);A.push([cx,cz]);continue}/* trotoar: hanya di jalur masuk parkiran */const f=pk.ry||0,dx=cx-pk.x,dz=cz-pk.z,lx=Math.cos(f)*dx-Math.sin(f)*dz,lz=Math.sin(f)*dx+Math.cos(f)*dz;if(Math.abs(lx-(pk.ax||0))>1.6+wob*.4||lz<pk.d/2-.3||lz>pk.d/2+(pk.ap||0)+.4)continue;AP.push([cx,cz]);DIRT.add(k);continue}
    DIRT.add(k);A.push([cx,cz])}/* sel lama TPU tidak dilewati: grid TPU bergeser 0,25 sehingga dulu tersisa garis hijau */
  quads(A,-.034);/* jalur tanah di atas trotoar dihapus: trotoar tetap utuh */
  /* tepi memudar: noda tanah bulat makin jarang & makin transparan ke arah luar, supaya tidak bergerigi */
  {const KS=new Set(A.map(([x,z])=>Math.round(x/.5)+','+Math.round(z/.5))),cg=new THREE.CircleGeometry(1,14);cg.rotateX(-Math.PI/2);const LV=[[.9,.0,.45],[.6,.35,.75],[.32,.7,1.05]],buf=LV.map(()=>[]);
    for(const[x,z]of A){const i=Math.round(x/.5),j=Math.round(z/.5);let ox=0,oz=0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(!KS.has((i+a)+','+(j+b))){ox+=a;oz+=b}if(!ox&&!oz)continue;const l=Math.hypot(ox,oz)||1;ox/=l;oz/=l;
      LV.forEach(([op,d0,d1],li)=>{const n=li===0?3:li===1?3:2;for(let k=0;k<n;k++){const d=d0+R()*(d1-d0),px=x+ox*d+(R()-.5)*.6,pz=z+oz*d+(R()-.5)*.6;const rr=.22+R()*.3*(1-li*.25);if(gd(RG,px,pz,4)<1.95+rr*1.7)continue;buf[li].push([px,pz,rr])}})}
    LV.forEach(([op],li)=>{const L=buf[li];if(!L.length)return;const m=new THREE.MeshBasicMaterial({map:tx,color:'#e0b07a',transparent:true,opacity:op,depthWrite:false,stencilWrite:true,stencilRef:1,stencilFunc:THREE.NotEqualStencilFunc}),im=new THREE.InstancedMesh(cg,m,L.length),o=new THREE.Object3D();
      L.forEach(([x,z,r],i)=>{o.position.set(x,-.033+li*.0005,z);o.rotation.set(0,R()*6.3,0);o.scale.set(r*(1+R()*.6),1,r);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.raycast=()=>{};im.renderOrder=1;world.add(im)})}
  /* rumput kering bergerombol + beberapa pohon (gaya tanah lapang kering) */
  {const geo=new THREE.ConeGeometry(.055,.26,4);geo.translate(0,.13,0);const PK=['#7a5a32','#8c6a3c','#6b4e2c','#9a7746','#5e4428'],L=[];
    for(const[cx,cz]of A){const n=Math.sin(cx*.85+Math.cos(cz*.6)*1.6)+Math.cos(cz*.75-cx*.35);if(n<-.15)continue;if(gd(RG,cx,cz,4)<2.1)continue;if(pk&&dRect(mkRect(pk.x,pk.z,pk.w,pk.d,pk.ry||0),cx,cz)<.01){const f=pk.ry||0,lx=Math.cos(f)*(cx-pk.x)-Math.sin(f)*(cz-pk.z);if(Math.abs(Math.abs(lx-(pk.ax||0))-.55)<.3)continue}else if(B.some(b=>b.R&&b!==pk&&Math.abs(b.x-cx)<b.w+3&&Math.abs(b.z-cz)<b.d+3&&dRect(mkRect(b.x,b.z,b.w+.3,b.d+.3,b.ry||0),cx,cz)<.01))continue;
      const k=n>.6?5:3;for(let j=0;j<k;j++)L.push([cx+(R()-.5)*.5,cz+(R()-.5)*.5,.7+R()*.7,R()*.5])}
    const im=new THREE.InstancedMesh(geo,new THREE.MeshToonMaterial({color:'#ffffff',gradientMap:gm}),L.length),o=new THREE.Object3D(),col=new THREE.Color();
    L.forEach(([x,z,sc,tl],i)=>{o.position.set(x,0,z);o.rotation.set(tl*(R()<.5?-1:1),R()*6.3,tl*.6);o.scale.set(1,sc,1);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,col.set(PK[i%PK.length]))});
    im.raycast=()=>{};world.add(im);(window.FARMDRY=window.FARMDRY||[]).push(im);
    let nt=0;for(let t=0;t<60&&nt<6;t++){const[x,z]=A[Math.floor(R()*A.length)];if(gd(RG,x,z,4)<2.6||B.some(b=>b.R&&dRect(mkRect(b.x,b.z,b.w+1,b.d+1,b.ry||0),x,z)<.01)||placed.some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]+.8)||(pk&&pk.zx||[]).some(r=>dRect(r,x,z)<1.2))continue;placed.push([x,z,.6]);tree(TCH(x,z),x,z,.8+R()*.5);nt++}}
  /* tanah terbawa ke aspal: noda-noda lonjong transparan di depan jalur masuk */
  if(pk){const f=pk.ry||0,ax=pk.ax||0,dm=new THREE.MeshBasicMaterial({map:tx,transparent:true,opacity:.55,depthWrite:false,color:'#c9a77a'});for(let i=0;i<9;i++){const lx=ax+(R()-.5)*3.2,lz=pk.d/2+(pk.ap||0)+.2+R()*1.6,x=pk.x+Math.cos(f)*lx+Math.sin(f)*lz,z=pk.z-Math.sin(f)*lx+Math.cos(f)*lz;if(gd(RG,x,z,4)>1.3)continue;
    const m=new THREE.Mesh(new THREE.CircleGeometry(.35+R()*.45,12),dm);m.rotation.x=-Math.PI/2;m.rotation.z=R()*6.3;m.scale.y=.45+R()*.4;m.position.set(x,.036,z);m.raycast=()=>{};m.renderOrder=2;world.add(m)}}}}
/* batch7: cat tanah/rumput dari Editor Peta ikut logika DIRT (pohon acak, rumput & hiasan menghormatinya) */
window.BASED=new Set(DIRT);window.BASEP=new Set(PLZ);
for(const[k,v]of Object.entries(EDL.paint)){if(v==='d'){DIRT.add(k);PLZ.delete(k)}else if(v==='g'){DIRT.delete(k);PLZ.delete(k)}else if(v==='p'){PLZ.add(k);DIRT.delete(k)}}
for(let i=0;i<220;i++){const x=-4+rnd()*50,z=-5+rnd()*65;if(!inCells(PLZ,x,z)&&!inCells(DIRT,x,z)&&gd(RG,x,z,3)>2.4&&valid(x,z,.55)){placed.push([x,z,.55]);tree(TCH(x,z),x,z,.8+rnd()*.6)}}
for(let i=0;i<160;i++){let x,z;const s=rnd();if(s<.35){x=-6-rnd()*30;z=-15+rnd()*85}else if(s<.6){x=-10+rnd()*60;z=-7-rnd()*25}else if(s<.85){x=-10+rnd()*58;z=61+rnd()*25}else{z=-8+rnd()*66;x=coastX(z)+2.6+rnd()*2.6;if(Math.abs(z-24)<3)continue}
  if(gd(RG,x,z,4)>(s>=.85?3.4:2.6)&&gd(VG,x,z,5)>(s>=.85?5:3.2)&&!inCells(PLZ,x,z)&&!inCells(DIRT,x,z)&&!RECTS.some(o=>dRect(o,x,z)<1.4))tree(TCH(x,z),x,z,.9+rnd()*.7,s>=.85?'palm':undefined)}
/* batch7: pohon dari Editor Peta: hapus / pindah pohon bawaan (dicocokkan lewat posisi asli), tambah pohon baru */
{const near=(x,z)=>{let b=null,bd=.36;for(const r of TREES)if(r.src==='gen'&&!r.dead){const d=Math.hypot(r.ox-x,r.oz-z);if(d<bd){bd=d;b=r}}return b};
  for(const[x,z]of EDL.trees.rm){const r=near(x,z);if(r){r.dead=1;r.g.parent&&r.g.parent.remove(r.g)}}
  for(const[x0,z0,x1,z1]of EDL.trees.mv){const r=near(x0,z0);if(!r)continue;r.x=x1;r.z=z1;r.g.parent&&r.g.parent.remove(r.g);const G=TCH(x1,z1);r.k=G.userData.tch;r.g=treeMake(r);G.add(r.g)}
  for(const[x,z,sc,kd]of EDL.trees.add){const G=TCH(x,z);tree(G,x,z,sc,kd||undefined);TREES[TREES.length-1].src='add'}}
if(MERGEB)Object.values(TCHS).forEach(g=>mergeGroup(g));

// ---- perabot jalan: tong sampah, hidran, bangku, pot, spanduk di tiang ----
{const fg=new THREE.Group(),ND0=Object.values(ND),used=[];let k=0;
  EDGES.forEach(e=>{if(e.out)return;const SS=sides(e.pts,3.45);for(const side of SS)for(let i=8;i<e.pts.length-8;i+=14+(k++%7)){const[x,z]=side[i];
    if(ND0.some(n=>Math.hypot(n[0]-x,n[1]-z)<4.2)||md(x,z,RIVP)<3.4||placed.some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]+.6)||used.some(p=>Math.hypot(p[0]-x,p[1]-z)<3)||RECTS.some(q=>dRect(q,x,z)<.15)||gd(RG,x,z,3)<1.55||B.some(b=>b.kind==='spbu'&&dRect(mkRect(b.x,b.z,b.w+4,b.d+4,b.ry||0),x,z)<.01))continue;
    used.push([x,z]);const a=e.pts[i],ry=Math.atan2(a[0]-x,a[1]-z),t=Math.floor(Math.random()*5);{const kb=B.find(b=>b.name==='Kantor Bupati');if(kb){const f=kb.ry||0,dx=x-kb.x,dz=z-kb.z,lx=dx*Math.cos(f)-dz*Math.sin(f),lz=dx*Math.sin(f)+dz*Math.cos(f);if((Math.abs(lx)<2&&lz>1.5&&lz<4.6)||(lx>3.2&&lx<6&&lz>-1.4&&lz<3.4)||(lx>-7&&lx<-3.3&&lz>-3&&lz<2.2))continue}}/* halaman & tangga Kantor Bupati (89) */if((x>41&&x<46.4&&z>-7&&z<.8)/* Taman Mercusuar (107) */||(x>49.5&&x<56&&z>-3&&z<22)/* Kawasan Pantai (108) */||(x>33.5&&x<44&&z>51.5&&z<61)/* Pojok Pelabuhan (110) */||(x>36.5&&x<40&&z>9.5&&z<24.6)||(x>45&&x<48&&z>9.5&&z<24.2)||(x>10.9&&x<18.5&&z>2.5&&z<6.9)||(x>27.5&&x<37.5&&z>41.5&&z<46)||(x>33.5&&x<47.5&&z>61.5&&z<65)||(Math.abs(x+3.15)<2.3&&(Math.abs(z-43.2)<1.6||Math.abs(z-60.8)<1.6)))continue;/* muka Polres & Rutan, RSUD, mulut gang kampung (99), Minimarket (101) */
    if(t===0){add(CYL(.15,.13,.42,10),'#3f8a5e',fg,x,.21,z,{});add(CYL(.16,.16,.05,10),'#2f6b4e',fg,x,.44,z,{edge:false})}
    else if(t===1){add(CYL(.08,.09,.32,8),'#d23b2e',fg,x,.16,z,{});add(SPH0(.08),'#d23b2e',fg,x,.34,z,{edge:false});box(fg,.22,.05,.05,'#f6f4ef',x,.2,z,{ry,edge:false,cs:false})}
    else if(t===2){bangkuTaman(fg,x,z,ry)}/* kursi taman: model 3D (02x-bangku.js) */
    else if(t===3){add(CYL(.2,.15,.3,10),'#b8673f',fg,x,.15,z,{});add(ICO(.22),['#5f9a55','#7fb84f','#d26a8f'][k%3],fg,x,.42,z,{edge:false})}
    else{box(fg,.3,.5,.25,'#e3b23c',x,0,z,{ry});box(fg,.32,.06,.27,'#3a3532',x,.5,z,{ry,edge:false})}}});
  mergeGroup(fg);world.add(fg);
  const TXT=['SEDOT WC 24 JAM','LES PRIVAT MTK','PILIH NO. 3!','JUAL TANAH HUB 0812','SERVIS AC MURAH','PIJAT REFLEKSI','TERIMA KOS PUTRI','LOWONGAN KERJA','SALAM SATU JIWA','BEBAS BANJIR? HOAX','CALEG JUJUR (KATANYA)','GADAI CEPAT CAIR'],BC=['#c2412f','#2f6b6e','#e3b23c','#3f7fb5','#7b5ea7','#3f8a5e'];
  /* papan iklan tempel di tiang lampu (tiap tiang ke-3): dihapus atas permintaan pemilik — TXT/BC dibiarkan untuk dipakai lagi */
  if(0)POLES.forEach(([x,z,ux,uz],i)=>{if(i%3)return;const m=new THREE.Mesh(new THREE.PlaneGeometry(1,.42),new THREE.MeshBasicMaterial({map:signTex(TXT[i%TXT.length],BC[i%BC.length]),side:THREE.DoubleSide}));m.position.set(x+ux*.12,2.2,z+uz*.12);m.rotation.y=Math.atan2(ux,uz)+Math.PI/2;world.add(m)})}
const SKIN=['#c99a74','#b98560','#d8ab84','#a8724f'],SHIRT=['#d2693f','#3f7fb5','#e3b23c','#3f8a5e','#f6efe1','#8a5cc2','#c2412f','#2b2420','#7fb0c9'],PANTS=['#2f3a4a','#4a3b30','#3d4a3a','#2b2420','#6b5f55'];
const SPH=(r,s=10,h=1)=>{const k='s'+r+'_'+s+'_'+h;return GC[k]||(GC[k]=new THREE.SphereGeometry(r,s,Math.max(4,s*.7|0),0,Math.PI*2,0,Math.PI*h))};
const HAIRC=['#1f1814','#2b2018','#3a2618','#4a2f1c','#5a3a22'];
function limb(p,x,y,w,h,c){const pv=new THREE.Group();pv.position.set(x,y,0);add(CYL(w*.56,w*.46,h,8),MP(c),pv,0,-h/2,0,{edge:false,cs:false,ink:true});add(SPH(w*.55,8),MP(c),pv,0,0,0,{edge:false,cs:false,ink:true});p.add(pv);return pv}
/* ---------- TUBUH MANUSIA ANATOMIS (loft mulus, proporsi ±7 kepala) ---------- */
/* rings: [y, rx, rz, cz, cx] — penampang elips disambung jadi satu permukaan halus */
function loftGeo(key,rings,seg=9){if(GC[key])return GC[key];const P=[],I=[];
  rings.forEach(([y,rx,rz,cz=0,cx=0])=>{for(let i=0;i<seg;i++){const a=i/seg*Math.PI*2;P.push(cx+Math.sin(a)*rx,y,cz+Math.cos(a)*rz)}});
  const up=rings[rings.length-1][0]>rings[0][0];
  for(let r=0;r<rings.length-1;r++)for(let i=0;i<seg;i++){const j=(i+1)%seg,A=r*seg+i,B=r*seg+j,C=A+seg,D=B+seg;up?I.push(A,B,C,B,D,C):I.push(A,C,B,B,C,D)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return GC[key]=g}
/* kepala: bola dideformasi — tengkorak belakang, rahang menyempit, dagu */
function headShape(x,y,z,fem,k=1){let X=x*(fem?.047:.05)*k,Y=y*.066*k,Z=z*.058*k;
  if(y<0){const t=-y;X*=1-(fem?.38:.3)*t*t;Z*=z<0?1-.38*t:1-.1*t*t}
  if(y>.05&&z<0)Z*=1.07;if(z>.35&&y>.12&&y<.42)Z+=.0025*k;return[X,Y,Z]}
function headGeo(key,fem,k=1,o={}){if(GC[key])return GC[key];
  const g=new THREE.SphereGeometry(1,14,10,o.ps||0,o.pl||Math.PI*2,0,o.tl||Math.PI),p=g.attributes.position,v=new THREE.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);if(o.tilt)v.applyAxisAngle(new THREE.Vector3(1,0,0),o.tilt);const q=headShape(v.x,v.y,v.z,fem,k);p.setXYZ(i,q[0],q[1],q[2])}
  g.computeVertexNormals();return GC[key]=g}
const toZ=g=>{g=g.clone();g.rotateX(Math.PI/2);return g};
const KNEES=[];
scene.onBeforeRender=()=>{inkLod();for(let i=KNEES.length-1;i>=0;i--){const k=KNEES[i];if(!k.g.parent){KNEES.splice(i,1);continue}if(!k.g.visible)continue;
  const r=k.L.rotation.x,b=r<0?(-r)*Math.min(1,-r/.9):r*.75;if(Math.abs(k.k.rotation.x-b)>.001){k.k.rotation.x=b;k.k.updateMatrixWorld(true)}}};
/* satu SkinnedMesh per orang: semua bagian tubuh 1 draw call, tulang = grup lama (lL,lR,aL,aR,body,lutut) */
const CHARMS=new THREE.MeshToonMaterial({color:'#ffffff',gradientMap:gm,vertexColors:true,skinning:true});CHARMS.defines={CEL_RIM:'.5'};
const INKS=new THREE.ShaderMaterial({uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),{k:INK.uniforms.k,color:INK.uniforms.color}),fog:true,skinning:true,side:THREE.BackSide,
  vertexShader:`uniform float k;attribute vec3 onorm;
#include <common>
#include <skinning_pars_vertex>
#include <fog_pars_vertex>
void main(){vec3 objectNormal=onorm;
#include <skinbase_vertex>
#include <skinnormal_vertex>
vec3 transformed=position;
#include <skinning_vertex>
vec4 mvPosition=modelViewMatrix*vec4(transformed,1.);vec3 n=normalize(normalMatrix*objectNormal);mvPosition.xyz+=n*k*clamp(-mvPosition.z,1.,400.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,fragmentShader:INK.fragmentShader});
const TANPARAY=()=>{};/* di luar skinPerson: closure di dalamnya menahan semua bahan mentah badan NPC di memori */
function skinPerson(g,bones){try{g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),P=[],N=[],C=[],SI=[],IP=[],IN=[],IS=[],kill=[];
  const owner=o=>{for(let p=o.parent;p;p=p.parent){const i=bones.indexOf(p);if(i>=0)return i}return 0};
  g.traverse(o=>{if(!o.isMesh)return;const bi=owner(o);let geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld));
    const pa=geo.attributes.position.array,na=geo.attributes.normal.array,n=pa.length/3,c=o.material.color,b=o.material.type==='MeshBasicMaterial'?1.25:1;
    for(let j=0;j<n;j++){P.push(pa[j*3],pa[j*3+1],pa[j*3+2]);N.push(na[j*3],na[j*3+1],na[j*3+2]);C.push(c.r*b,c.g*b,c.b*b);SI.push(bi,0,0,0)}
    if(INKON&&o.material.type==='MeshToonMaterial'&&!o.userData.noink){for(let j=0;j<n;j++){IP.push(pa[j*3],pa[j*3+1],pa[j*3+2]);IN.push(na[j*3],na[j*3+1],na[j*3+2]);IS.push(bi,0,0,0)}}
    geo.dispose();kill.push(o)});
  kill.forEach(o=>o.parent.remove(o));const sk=new THREE.Skeleton(bones);
  const mk=(pos,nor,si,col,mat,ink)=>{const n=pos.length/3,geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    if(ink){const mp=new Map(),idx=new Int32Array(n);for(let i=0;i<n;i++){const key=Math.round(pos[i*3]*400)+','+Math.round(pos[i*3+1]*400)+','+Math.round(pos[i*3+2]*400);let j=mp.get(key);if(j===undefined){j=mp.size;mp.set(key,j)}idx[i]=j}
      const A=new Float32Array(mp.size*3),O=new Float32Array(n*3);for(let i=0;i<n;i++){const j=idx[i]*3;A[j]+=nor[i*3];A[j+1]+=nor[i*3+1];A[j+2]+=nor[i*3+2]}for(let i=0;i<n;i++){const j=idx[i]*3,l=Math.hypot(A[j],A[j+1],A[j+2])||1;O[i*3]=A[j]/l;O[i*3+1]=A[j+1]/l;O[i*3+2]=A[j+2]/l}geo.setAttribute('onorm',new THREE.BufferAttribute(O,3))}
    else{geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3))}
    geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));const w=new Float32Array(n*4);for(let i=0;i<n;i++)w[i*4]=1;geo.setAttribute('skinWeight',new THREE.BufferAttribute(w,4));
    const m=new THREE.SkinnedMesh(geo,mat);m.castShadow=false;m.receiveShadow=!ink;g.add(m);m.updateMatrixWorld(true);m.bind(sk,m.matrixWorld);if(ink){m.raycast=TANPARAY;m.userData.isInk=1;INKD.push(m)}return m};
  mk(P,N,SI,C,CHARMS,false);if(IP.length)mk(IP,IN,IS,null,INKS,true)}catch(e){console.error(e)}}
function person(spec={}){const g=new THREE.Group(),body=new THREE.Bone();g.add(body);g.userData.inkAll=1;g.userData.vcol=1;
  const skin=spec.skin||rp(SKIN),shirt=spec.shirt||rp(SHIRT),pants=spec.pants||rp(PANTS),type=spec.type!==undefined?spec.type:R();
  const fem=type<.28||(type>=.6&&R()<.45),F=fem?'f':'m',hairC=rp(HAIRC),O={edge:false,cs:false},NI={edge:false,cs:false,noink:true};
  const P=(geo,c,par,x,y,z,k='baju',o=O)=>add(geo,MP(c,k),par,x,y,z,o);
  const dk=c=>'#'+new THREE.Color(c).multiplyScalar(.72).getHexString();
  const longSl=type<.4||R()<.3,shoeC=rp(['#2b2420','#3a2a20','#5a4030','#e9e4d8']);
  /* kaki: paha → lutut (menekuk) → betis → sepatu */
  const leg=x=>{const pv=new THREE.Bone();pv.position.set(x,.5,0);body.add(pv);
    P(loftGeo('thigh'+F,fem?[[.02,.05,.054],[0,.054,.058],[-.06,.054,.056,.004],[-.14,.046,.049],[-.22,.038,.041],[-.25,.035,.038]]:[[.02,.05,.054],[0,.053,.056],[-.06,.054,.056,.004],[-.14,.047,.05],[-.22,.039,.042],[-.25,.036,.039]]),pants,pv,0,0,0);
    const kn=new THREE.Bone();kn.position.y=-.245;pv.add(kn);pv.userData.kn=kn;
    P(loftGeo('shin'+F,[[.01,.036,.039],[-.03,.037,.042,-.005],[-.07,.036,.044,-.009],[-.13,.03,.034,-.004],[-.19,.024,.027],[-.22,.023,.026]]),pants,kn,0,0,0);
    const sh=P(GC.shoeZ||(GC.shoeZ=toZ(loftGeo('shoe',[[-.036,.001,.001,-.016],[-.034,.022,.016,-.017],[-.015,.027,.026,-.026],[.02,.03,.021,-.021],[.055,.029,.016,-.016],[.08,.022,.011,-.011],[.09,.004,.004,-.006]]))),shoeC,kn,0,-.25,0,'kilap');
    KNEES.push({g,L:pv,k:kn});return pv};
  const lL=leg(-.05),lR=leg(.05);
  /* panggul (celana) */
  P(loftGeo('hip'+F,fem?[[.61,.08,.056],[.57,.094,.064],[.52,.108,.07],[.49,.1,.066],[.47,.082,.057],[.455,.045,.035],[.45,.004,.004]]:[[.61,.087,.059],[.56,.095,.064],[.52,.1,.066],[.49,.096,.063],[.47,.08,.055],[.455,.045,.035],[.45,.004,.004]]),pants,body,0,0,0);
  if(type<.28)P(loftGeo('skirt',[[.62,.08,.058],[.55,.11,.08],[.4,.135,.105],[.2,.16,.13],[.19,.155,.125]],10),rp(['#8c4a3a','#3f6e75','#6b4a6e','#4a5a3a']),body,0,0,0); // rok panjang
  {const bl=P(CYL(.09,.09,.02,14),'#2b2420',body,0,.598,0,'kilap');bl.scale.set(fem?.9:1,1,.68);P(BX(.018,.016,.01),'#d9b860',body,0,.598,.062,'kilap',NI)}
  /* badan: pinggang → rusuk → dada → bahu → trapezius → pangkal leher */
  P(loftGeo('torso'+F,fem?[[.6,.079,.055],[.63,.074,.052],[.67,.082,.058,.003],[.72,.096,.064,.008],[.76,.1,.062,.006],[.795,.106,.056],[.82,.09,.046,-.003],[.838,.055,.04,-.004],[.85,.032,.03,-.004]]
    :[[.6,.088,.059],[.63,.088,.058],[.67,.095,.062,.004],[.72,.108,.068,.01],[.76,.113,.066,.008],[.795,.118,.06],[.82,.1,.05,-.003],[.838,.06,.044,-.005],[.85,.035,.033,-.004]],10),shirt,body,0,0,0);
  if(fem)for(const sx of[-1,1]){const bs=P(SPH(.03,8),shirt,body,sx*.04,.728,.038);bs.scale.set(1.1,.85,.62)}
  for(const sx of[-1,1]){const c=P(BX(.05,.03,.01),dk(shirt),body,sx*.024,.835,.04,'baju',NI);c.rotation.z=sx*.6;c.rotation.x=-.5} // kerah
  P(BX(.006,.2,.004),dk(shirt),body,0,.71,.07,'baju',NI); // garis kancing
  /* lengan: bahu (deltoid) → lengan atas → siku → lengan bawah (agak menekuk ke depan) → tangan */
  const arm=x=>{const pv=new THREE.Bone();pv.position.set(x,.782,0);body.add(pv);
    const A=[[.014,.004,.004],[.01,.026,.03],[-.01,.038,.041],[-.04,.037,.04],[-.1,.031,.034],[-.16,.027,.03],[-.19,.025,.028],[-.22,.027,.029,.004],[-.28,.022,.023,.01],[-.335,.017,.016,.016]];
    P(loftGeo('arm'+F,A),longSl?shirt:skin,pv,0,0,0,longSl?'baju':'kulit');
    if(!longSl)P(loftGeo('slv'+F,[[.016,.004,.004],[.012,.03,.034],[-.01,.043,.046],[-.06,.041,.044],[-.12,.037,.04]]),shirt,pv,0,0,0); // lengan baju pendek
    else P(CYL(.019,.019,.012,8),dk(shirt),pv,0,-.33,.016);
    P(loftGeo('hand',[[-.33,.016,.014,.016],[-.355,.012,.023,.018],[-.385,.01,.021,.02],[-.405,.007,.013,.021],[-.412,.002,.003,.021]],8),skin,pv,0,0,0,'kulit');
    const th=P(SPH(.008,6),skin,pv,0,-.36,.04,'kulit');th.scale.set(1,1.8,1);return pv};
  const aL=arm(-.122),aR=arm(.122);
  /* leher & kepala */
  P(loftGeo('neck',[[.835,.032,.034,-.004],[.865,.028,.03,.002],[.89,.027,.029,.004]],10),skin,body,0,0,0,'kulit');
  P(headGeo('head'+F,fem),skin,body,0,.932,.006,'kulit');
  for(const sx of[-1,1]){const e=P(SPH(.012,6),skin,body,sx*.05,.93,-.002,'kulit');e.scale.set(.45,1.25,.8)} // telinga
  {const n=P(CONE(.009,.026,4),dk(skin),body,0,.925,.066,'kulit',NI);n.rotation.x=-.35;n.scale.z=.8} // hidung
  for(const sx of[-1,1]){const w=add(SPH(.0085,6),glow('#f5efe4'),body,sx*.021,.94,.056,NI);w.scale.set(1.25,.7,.5);
    const ir=add(SPH(.0052,6),MP('#2a1d16','kilap'),body,sx*.021,.94,.0605,NI);ir.scale.set(1,1,.4);
    const br=P(BX(.022,fem?.003:.0045,.004),hairC,body,sx*.022,.951,.06,'baju',NI);br.rotation.z=-sx*(fem?.1:.06)}
  P(BX(.019,.0032,.004),fem?'#a8504a':'#7a4038',body,0,.9035,.0565,'baju',NI); // mulut
  /* rambut / penutup kepala */
  const cap=()=>P(headGeo('hair'+F,fem,1.1,{tl:Math.PI*.5,tilt:-.5}),hairC,body,0,.932,.006,'kilap');
  if(type<.28){g.userData.hijab=1;const hj=rp(['#e8d5c4','#3f6e75','#c2412f','#2b2420','#8a5cc2']); // hijab (55-pemain-glb: NPC ini pakai model ibu-hijab.glb saat dekat kamera)
    add(headGeo('hijab',true,1.16,{ps:Math.PI/2+.9,pl:Math.PI*2-1.8,tl:Math.PI*.82}),MP(hj,'baju',{ds:true}),body,0,.932,.004,NI);
    P(loftGeo('drape',[[.89,.045,.046,-.006],[.85,.075,.06,-.004],[.81,.125,.075],[.78,.13,.077]],10),hj,body,0,0,0)}
  else{cap();
    if(type<.4)P(CYL(.051,.054,.04,14),'#1d1b1a',body,0,.99,0,'kilap'); // peci
    else if(type<.5){P(SPH(.068,14,.5),'#e3b23c',body,0,.955,.004,'kilap');P(BX(.15,.008,.05),'#e3b23c',body,0,.957,.068)} // helm buruh
    else if(type<.6){const cc=rp(['#c2412f','#3f7fb5','#2b2420']);const c=P(SPH(.061,14,.5),cc,body,0,.96,.002);c.scale.set(.96,1,1.04);const bi=P(BX(.09,.008,.06),cc,body,0,.963,.072);bi.rotation.x=-.12} // topi
    else if(fem){P(loftGeo('lhair',[[.99,.044,.03,-.03],[.94,.058,.036,-.036],[.88,.06,.034,-.04],[.83,.056,.026,-.042],[.81,.05,.016,-.04]],12),hairC,body,0,0,0,'kilap');
      for(const sx of[-1,1]){const l=P(SPH(.016,6),hairC,body,sx*.046,.905,.018,'kilap');l.scale.set(.6,2.6,.9)}
      for(let i=0;i<3;i++){const f=P(SPH(.02,6),hairC,body,(i-1)*.024,.985,.044,'kilap');f.scale.set(1.3,.6,.7);f.rotation.z=(i-1)*-.4}}
    else for(let i=0;i<4;i++){const f=P(SPH(.018,6),hairC,body,(i-1.5)*.02,.99,.042-Math.abs(i-1.5)*.004,'kilap');f.scale.set(1.2,.55,.9);f.rotation.z=(i-1.5)*-.3}}
  if(!spec.shirt&&R()<.25){P(BX(.15,.18,.06),rp(['#3f7fb5','#2b2420','#d2693f']),body,0,.62,-.09);for(const sx of[-1,1])P(BX(.016,.22,.008),'#2b2420',body,sx*.06,.68,.07,'baju',NI)} // tas punggung
  if(MERGEB)skinPerson(g,[body,lL,lR,aL,aR,lL.userData.kn,lR.userData.kn]);
  g.scale.setScalar(1.05);g.userData.limbs={lL,lR,aL,aR,body};g.userData.female=fem;return g}
