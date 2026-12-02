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
const OWN={mini:'Pengusaha',gadai:'Pemerintah',parkM:'Warga',kost:'Warga',garasi:'Pemerintah',puing:'Pemerintah',pijat:'Pengusaha',kuliner:'Pedagang kaki lima',futsal:'Karang Taruna',kafetaria:'Pengusaha',padel:'Pengusaha',parkir:'Pemerintah',billboard:'Biro Iklan',syahbandar:'Pemerintah',gerbang:'Pemerintah',umkmP:'Pelaku UMKM',sewaBoat:'Pengusaha',umkm:'Pelaku UMKM',cafeS:'Pengusaha',deret:'Warga',pkl:'Pedagang kaki lima',cafeP:'Pengusaha',sawah:'Petani',ladang:'Petani',kandang:'Peternak',elit:'Warga elit',men:'Warga',kum:'Warga kampung',kantor:'Pemerintah',gov:'Pemerintah',polres:'Aparat',pos:'Aparat',rs:'Pemerintah',rss:'Pengusaha',puskes:'Pemerintah',damkar:'Pemerintah',pasar:'Pemerintah',ikan:'Pemerintah',loak:'Pemerintah',lapak:'PKL',cafe:'Pengusaha',club:'Keluarga Wiranata (mafia)',karaoke:'Keluarga Wiranata (mafia)',hotel:'Pengusaha',ruko:'Pengusaha',bank:'Pengusaha',pabrik:'PT Sinar Jaya',mess:'PT Sinar Jaya',terminal:'Pemerintah',ojek:'Ojek pangkalan',gudang:'Pengusaha',masjid:'Warga',gereja:'Warga',sekolah:'Pemerintah',tpu:'Pemerintah',galian:'Keluarga Wiranata (mafia)',show:'Keluarga Wiranata (mafia)',warnet:'Warga',ormas:'Ormas Garda Kampung',rutan:'Aparat',dinas:'Pemerintah',park:'Pemerintah',constr:'Pemerintah',spbu:'Pengusaha'};
const TAG={umkmP:'umkm',cafeS:'cafe',umkm:'umkm',cafeP:'cafe',pkl:'pkl',pasar:'wilayah',ikan:'wilayah',loak:'wilayah',terminal:'wilayah',ojek:'wilayah',club:'hiburan',karaoke:'hiburan',cafe:'cafe',bank:'bank',spbu:'spbu'};
const INFO={umkm:'Usaha kecil warga. Hidupnya dari pelanggan sekitar SPBU.',pkl:'Pedagang kaki lima. Jualan dari pagi sampai malam.',wilayah:'Wilayah setoran. Siapa pegang, dia narik uang keamanan.',hiburan:'Bisnis malam. Pemasukan besar, rawan kebijakan.',cafe:'Tempat orang ketemu diam-diam. Kadang Si Pembisik nongkrong di sini.',bank:'Tabungan aman dari maling, tapi bisa dilacak aparat.',spbu:'Pom bensin. Solar subsidi gampang "bocor" ke tangan yang salah.'};
const PAD={sawah:'#9a7a52',ladang:'#a88a5e',kandang:'#b9a57c',elit:'#b6c78c',dinas:'#b6c78c',kum:'#c4ab84',pasar:'#d4c29c',loak:'#c9b48e',ikan:'#d8c7a0',gov:'#e2d9c2',kantor:'#e2d9c2',polres:'#e2d9c2',pabrik:'#bdb6a8',mess:'#c9c1b1',galian:'#cdb586',tpu:'#a8b07c',spbu:'#d9d6cf',terminal:'#cfc8bc',gudang:'#c9bfae',masjid:'#e6dfcd',sekolah:'#c7cf9c',men:'#d6ccb0'};
const NOPAD=new Set(['parkM','puing','pijat','kuliner','futsal','kafetaria','padel','parkir','billboard','gerbang','umkmP','sewaBoat','park','lapak','pkl','cafeP','cafeS','deret']);const PENS=[];
function mk(kind,name,x0,z0,w,d,o={}){const tlr=kind==='spbu'?RECTS.filter(r=>r.tl):[];tlr.forEach(r=>RECTS.splice(RECTS.indexOf(r),1));try{return mk0(kind,name,x0,z0,w,d,o)}finally{RECTS.push(...tlr)}}
function mk0(kind,name,x0,z0,w,d,o={}){let Rc;if(o.at)Rc=mkRect(o.at[0],o.at[1],w+.8,d+.8,o.ry||0);else{Rc=siteRect(x0,z0,w+(o.pad||0),d+(o.pad||0),o.beach,o.faceC?(x,z)=>Math.atan2(RC[0]-x,RC[1]-z):null);if(!Rc){Rc=mkRect(x0,z0,w+.8,d+.8,faceRoad(x0,z0));Rc.bad=1}RECTS.push(Rc)}
  const b=Object.assign({id:BID++,kind,name,x:Rc.x,z:Rc.z,w,d,owner:OWN[kind]||'Warga',own0:OWN[kind]||'Warga',status:'Legal',tag:TAG[kind]||null},o);
  b.ry=o.ry!==undefined?o.ry:Rc.ry;b.R=Rc;B.push(b);return b}
const C=['Kopi Senja','Warkop Bang Jali','Cafe Lontar','Kedai Pojok','Kopi Tepi Laut','Cafe Bintang','Warkop 24 Jam'];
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
 ['gudang','Gudang Pelabuhan A',36,-13,3.6,4.2],['gudang','Gudang Tua',42,-12,3.2,3,{c:'#7f7a70'}],['spbu','SPBU Gerbang Utara',28.5,-13.5,6,5],
 ['gudang','Gudang Pelabuhan B',42,37.5,3.6,2.2,{c:'#8d8f86'}],['show','Showroom Mobil Jaya',41.5,30.5,2.8,3,{road:1}],['puskes','Puskesmas Pabrik',-3,-12,2.4,1.7],
 ['ikan','Pasar Ikan Tanjung',51.5,18,5,3.6,{beach:1}],['cafe',C[4],51.5,30,2.2,1.8,{beach:1}],
 // 5. kawasan elit
 ['dinas','Rumah Dinas Bupati',14,-1,5,2.8],['dinas','Rumah Dinas Kapolres',20,3.5,3,3],['hotel','Hotel Samudra',8,-3.5,3.4,3.2,{road:1}],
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

function build(b){const g=new THREE.Group(),{w,d}=b;let top=2.5;const c3=['#e9c9a0','#cfe0d0','#ead3dc','#f0dc9c','#c9d8e6','#e3d2b8'];
if(!NOPAD.has(b.kind)&&b.kind!=='galian')box(g,w+.8,.1,d+.8,PAD[b.kind]||'#d6ccb0',0,-.12,0,{cs:false});
switch(b.kind){
case'elit':{const c=pick(['#f6f1e7','#efe4cf','#f3ead9','#e9eef0']);box(g,w,3.9,d,c,0,0,0);box(g,w+.04,.3,d+.04,'#cfc6b6',0,0,0,{edge:false,cs:false});
  hip(g,w,d,3.9,pick(['#b8553a','#5e4636','#4c5d6e']),1.4);win(g,w,d,3.9,2);door(g,d,'#6b4a35');
  box(g,w*.72,.12,.7,c,0,1.92,d/2+.35);for(let i=0;i<7;i++)box(g,.04,.42,.04,'#2b2420',-w*.34+i*w*.68/6,2.04,d/2+.66,{edge:false,cs:false});box(g,w*.72,.04,.05,'#2b2420',0,2.46,d/2+.66,{edge:false,cs:false});
  fence(g,w,d,'#2b2420',true);ac(g,w/2+.12,2.7,0);if(rnd()<.6)glowBox(g,.7,.04,1.5,'#7fd0e0',-(w/2+.25),-.03,0);tree(g,w/2+.4,d/2+.25,.6,'b');top=5.3;break}
case'dinas':{box(g,w,2.6,d,'#f6f3ea',0,0,0);for(let i=0;i<4;i++)box(g,.22,2.4,.22,'#ffffff',-w/2+.6+i*(w-1.2)/3,0,d/2+.35);box(g,w,.2,.9,'#f6f3ea',0,2.4,d/2+.35);hip(g,w,d,2.6,'#5e4636',1.5);win(g,w,d,2.6,1);top=4.1;break}
case'men':{const h=2.1,c=pick(c3);box(g,w,h,d,c,0,0,0);box(g,w+.03,.35,d+.03,pick(['#cfc6b6','#b9ad9a']),0,0,0,{edge:false,cs:false});
  gable(g,w,d,h,pick(['#a9503a','#8c5a43','#b8673f','#9a4a36']));win(g,w,d,h,1);door(g,d,pick(['#5a4030','#3f6e75','#8c4a3a']),-w*.3);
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
case'gov':{box(g,w,2.6,d,b.c||'#ebe3d1',0,0,0);box(g,w+.04,.3,d+.04,'#cfc6b6',0,0,0,{edge:false,cs:false});(b.r==='flat'?flat:hip)(g,w,d,2.6,b.rc||'#7a5a45',1.3);win(g,w,d,2.6,2);door(g,d);plang(g,w,d,b.rc||'#34548a');pot(g,.65,d/2+.45);ac(g,w/2+.12,1.7,0);top=4;break}
case'polres':{plang(g,w,d,'#34548a');fence(g,w,d,'#34548a');box(g,w,3,d,'#ebe5d6',0,0,0);box(g,w+.05,.45,d+.05,'#34548a',0,2.3,0,{edge:false});flat(g,w,d,3,'#d9d1bf');win(g,w,d,2.2,2);door(g,d,'#34548a');top=3.6;break}
case'pos':{box(g,w,1.6,d,'#f2f0ea',0,0,0);box(g,w+.3,.25,d+.3,'#34548a',0,1.6,0);door(g,d,'#34548a');top=2.2;break}
case'rutan':{box(g,w,2.2,d,'#9a958c',0,0,0);flat(g,w,d,2.2,'#7d786f');for(let i=0;i<3;i++)box(g,.6,.4,.06,'#3a3a3a',-1.2+i*1.2,1.4,d/2+.03,{edge:false});top=2.8;break}
case'rs':case'rss':{box(g,2.2,.12,1.2,'#f6f4ef',0,1.35,d/2+.6);box(g,2.22,.06,1.22,'#d23b2e',0,1.44,d/2+.6,{edge:false});for(const sg of[-1,1])box(g,.08,1.35,.08,'#ffffff',sg*.95,0,d/2+1.1,{edge:false});const h=b.kind==='rs'?3.4:4.2;box(g,w,h,d,b.kind==='rs'?'#f6f4ef':'#e7eef2',0,0,0);flat(g,w,d,h,b.kind==='rs'?'#d9d4c8':'#7aa3b8');win(g,w,d,h,b.kind==='rs'?2:3);
  glowBox(g,.9,.28,.06,'#d23b2e',0,h-.9,d/2+.05);glowBox(g,.28,.9,.06,'#d23b2e',0,h-1.2,d/2+.05);door(g,d,'#4d6a78');top=h+.6;break}
case'puskes':{box(g,w,1.8,d,'#e8f0e3',0,0,0);gable(g,w,d,1.8,'#3f8a5e');glowBox(g,.6,.2,.06,'#2f9e5b',0,1.1,d/2+.05);glowBox(g,.2,.6,.06,'#2f9e5b',0,.9,d/2+.05);door(g,d);top=3;break}
case'damkar':{box(g,w,3,d,'#c8463a',0,0,0);flat(g,w,d,3,'#8f2f26');box(g,1.5,2.1,.06,'#2b2420',-.95,0,d/2+.04,{edge:false});box(g,1.5,2.1,.06,'#2b2420',.95,0,d/2+.04,{edge:false});b.doors=[-.95,.95].map(x=>{const m=new THREE.Mesh(BX(1.42,2.02,.05),M('#e0d8c8'));m.position.set(x,1.01,d/2+.09);m.userData.keep=1;m.userData.y0=1.01;g.add(m);for(let k=0;k<7;k++){const l=new THREE.Mesh(BX(1.42,.02,.06),M('#a89f90'));l.position.set(0,-.85+k*.28,.005);m.add(l)}return m});box(g,w-.2,.34,.08,'#f6f4ef',0,2.45,d/2+.05,{edge:false});{const sg=new THREE.Group();sg.rotation.y=Math.PI/2;sg.position.z=.4;g.add(sg);win(sg,d-1.2,w,3,2,true)}box(g,1,5.4,1,'#c8463a',w/2-.5,0,-d/2+.5);top=5.6;break}
case'pasar':{for(let i=0;i<6;i++)box(g,.35,.28,.3,pick(['#c9a46b','#d2693f','#3f8a5e','#e3b23c']),-w/2+.5+i*(w-1)/5,0,d/2+.95+(i%2)*.15);box(g,w,2.3,d,'#d8c6a0',0,0,0);box(g,w+.04,.3,d+.04,'#b9a27c',0,0,0,{edge:false,cs:false});gable(g,w,d,2.3,'#c76b3d',1.5);for(const sx of[-1,1]){const fg=new THREE.Group();fg.position.x=sx*w*.3;g.add(fg);win(fg,w*.34,d,2.3,1,false)}{const bg=new THREE.Group();bg.rotation.y=Math.PI;g.add(bg);win(bg,w,d,2.3,1,false)}{const sg=new THREE.Group();sg.rotation.y=Math.PI/2;g.add(sg);win(sg,d,w,2.3,1,true)}
  box(g,1.3,1.5,.05,'#5a4030',0,0,d/2+.03,{edge:false,cs:false});box(g,.05,1.45,.07,'#2b2420',0,0,d/2+.05,{edge:false,cs:false});box(g,1.5,.1,.08,'#8c5a3c',0,1.5,d/2+.04,{edge:false});{const m=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.36),new THREE.MeshBasicMaterial({map:signTex('PASAR SEMBAKO','#c76b3d')}));m.position.set(0,2.05,d/2+.05);m.userData.keep=1;g.add(m)}
  const cs=['#e0b04a','#3f8a8c','#d2693f','#7b9e4f'];const n=Math.floor(w/1.3);for(let i=0;i<n;i++)if(Math.abs(-w/2+.7+i*1.3)>.8)add(BX(1.15,.08,.8),cs[i%4],g,-w/2+.7+i*1.3,1.75,d/2+.35,{rx:.35});top=4;break}
case'ikan':{for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1],[0,-1],[0,1]])box(g,.22,1.8,.22,'#6d5a48',x*(w/2-.2),0,z*(d/2-.2));gable(g,w,d,1.8,'#5e8ca0',1.3);
  for(let i=0;i<3;i++)box(g,1.1,.7,.6,'#cfd8dc',-1.4+i*1.4,0,0);top=3.2;break}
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
case'bank':{box(g,w,3,d,'#e9eef2',0,0,0);for(let i=0;i<4;i++)box(g,.26,2.8,.26,'#ffffff',-w/2+.5+i*(w-1)/3,0,d/2+.35);box(g,w,.5,d+.8,'#2e4f73',0,2.8,.2);glowBox(g,1.4,.3,.06,'#ffcc33',0,2.88,d/2+.65);
  /* pintu masuk kaca geser + anak tangga + papan nama */
  box(g,2.4,.1,.7,'#cfd6dc',0,0,d/2+.35,{edge:false});box(g,1.9,.1,.4,'#dfe5ea',0,.1,d/2+.2,{edge:false});
  box(g,1.6,2.15,.08,'#2e4f73',0,.2,d/2+.02);box(g,1.4,1.95,.03,'#1d2b38',0,.2,d/2+.05,{edge:false,cs:false});
  {const L=box(g,.66,1.9,.04,'#9fd3e8',-.33,.22,d/2+.09,{edge:false,cs:false}),Rr=box(g,.66,1.9,.04,'#9fd3e8',.33,.22,d/2+.11,{edge:false,cs:false});
   for(const m of[L,Rr]){m.userData.keep=1;box(m,.04,1.9,.05,'#2e4f73',.31,-.95,0,{edge:false,cs:false});box(m,.04,1.9,.05,'#2e4f73',-.31,-.95,0,{edge:false,cs:false})}b.bankDoor={L,R:Rr,k:0,x0:.33,op:.62}}
  {const s=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.36),new THREE.MeshBasicMaterial({map:signTex('BANK TANJUNG','#2e4f73','#ffcc33')}));s.position.set(0,2.52,d/2+.07);g.add(s)}
  top=3.8;break}
case'pabrik':{for(let i=0;i<1;i++){const cz=d/2+.9;box(g,1.7,.85,.8,pick(['#c2412f','#3f7fb5','#3f8a5e','#e3b23c']),-w/2+1.2+i*1.9,0,cz);for(let k=0;k<6;k++)box(g,.03,.85,.82,'#2b2420',-w/2+.45+i*1.9+k*.3,0,cz,{edge:false,cs:false})}add(CYL(.12,.12,w-.4,8),'#9a958c',g,0,2.2,-d/2-.15,{rz:Math.PI/2,edge:false});box(g,w,3,d,'#b9b3a6',0,0,0);for(let i=0;i<3;i++)add(prismGeo(w/3-.1,1.1,d),'#8d8678',g,-w/3+i*w/3,3,0);{const bg=new THREE.Group();bg.rotation.y=Math.PI;g.add(bg);win(bg,w,d,3,1,false);const sg=new THREE.Group();sg.rotation.y=Math.PI/2;g.add(sg);win(sg,d,w,3,1,true)}const ac0=/Garmen/.test(b.name)?'#3f7fb5':'#2f6b6e';box(g,w+.04,.42,d+.04,ac0,0,2.55,0,{edge:false});{const m=new THREE.Mesh(new THREE.PlaneGeometry(w*.62,.36),new THREE.MeshBasicMaterial({map:signTex(b.name.toUpperCase(),ac0)}));m.position.set(-w*.12,2.76,d/2+.04);m.userData.keep=1;g.add(m)}for(let i=0;i<3;i++){add(CYL(.18,.18,.25,8),'#9a958c',g,-w/3+i*w/3,4.15,-d/4,{});box(g,.5,.08,.5,'#5d5a55',-w/3+i*w/3,4.25,-d/4,{edge:false})}box(g,1.9,2.2,.06,'#2b2420',w/2-1.4,0,d/2+.04,{edge:false});for(const sx of[-1,1])for(let k=0;k<5;k++)box(g,.08,.24,.07,k%2?'#2b2420':'#e3b23c',w/2-1.4+sx*1.02,k*.44,d/2+.06,{edge:false,cs:false});for(let k=0;k<7;k++)box(g,1.9,.03,.07,'#5d5a55',w/2-1.4,.2+k*.28,d/2+.05,{edge:false,cs:false});box(g,2.1,.25,.1,'#e3b23c',w/2-1.4,2.2,d/2+.06,{edge:false});box(g,2.3,.05,1.4,'#8d8678',w/2-1.4,0,d/2+.7,{edge:false,cs:false});door(g,d,'#5a4030',.2);
  for(const x of[-w/2+.8,-w/2+2])add(CYL(.35,.45,6.5,10),'#a35b45',g,x,3.25,-d/2+.8,{}),box(g,.95,.25,.95,'#f6efe1',x,6.1,-d/2+.8);top=7;break}
case'mess':{box(g,w,3,d,'#d7cbb2',0,0,0);gable(g,w,d,3,'#7d6a55');win(g,w,d,3,2);top=4.4;break}
case'terminal':{for(let i=0;i<4;i++)for(const s of[-1,1])box(g,.22,2.2,.22,'#4d5a5c',-w/2+.4+i*(w-.8)/3,0,s*(d/2-.3));box(g,w+.4,.2,d+.2,'#2f6b6e',0,2.2,0);
  for(const[x,c]of[[-1.4,'#e2a43a'],[1.4,'#3f7fb5']]){box(g,1.1,1.2,3,c,x,0,.2);box(g,1.12,.35,2.4,'#3c4a52',x,.65,.25,{edge:false})}top=3;break}
case'ojek':{box(g,w,1.4,d,'#c9a46b',0,0,0);add(BX(w+.3,.08,d+.3),'#7a5a45',g,0,1.5,0,{rx:.12});{const og=new THREE.Group();og.userData.keep=1;g.add(og);b.ojekG=og;if(typeof ojekBase==='function')setTimeout(()=>ojekBase(b),0)}top=2.2;break}
case'gudang':{box(g,w,2.6,d,b.c||'#9c7b5c',0,0,0);gable(g,w,d,2.6,'#7a5a45',1.1);box(g,1.4,1.8,.06,'#4a3a2e',0,0,d/2+.04,{edge:false});top=4;break}
case'masjid':{const c='#f4f1e8',tr='#2f7d5c';box(g,w,2.7,d,c,0,0,0);box(g,w+.06,.3,d+.06,'#d9d1c2',0,0,0,{edge:false,cs:false});box(g,w+.25,.22,d+.25,tr,0,2.7,0);
  const ARC=new THREE.CircleGeometry(.2,12,0,Math.PI);for(const[sd,ax]of[[1,'z'],[-1,'z'],[1,'x'],[-1,'x']]){const ry=ax==='z'?(sd>0?0:Math.PI):(sd>0?Math.PI/2:-Math.PI/2);for(let i=0;i<3;i++){const o=(i-1)*(w/3.2);
    const px=ax==='z'?o:sd*(w/2+.03),pz=ax==='z'?sd*(d/2+.03):o;add(BX(.52,1.15,.05),'#f4efe4',g,px,1.32,pz,{ry,edge:false,cs:false});add(BX(.4,1,.06),'#3d6f6a',g,px,1.3,pz,{ry,edge:false,cs:false});
    const ox=ax==='z'?0:sd*.035,oz=ax==='z'?sd*.035:0;add(ARC,'#3d6f6a',g,px+ox,1.8,pz+oz,{ry,edge:false,cs:false});add(BX(.03,1,.07),'#f4efe4',g,px,1.3,pz,{ry,edge:false,cs:false})}}
  box(g,w*.9,.15,1.3,c,0,2.15,d/2+.65);box(g,w*.9+.1,.08,1.35,tr,0,2.3,d/2+.65,{edge:false});for(let i=0;i<4;i++)add(CYL(.09,.11,2.15,8),'#ffffff',g,-w*.38+i*w*.76/3,1.08,d/2+1.2,{});
  box(g,w*.7,.12,.5,'#e2dccd',0,0,d/2+1.55);box(g,w*.5,.12,.4,'#e2dccd',0,0,d/2+1.95);
  const R0=Math.min(w,d)*.36;add(CYL(R0*1.04,R0*1.04,.35,20),c,g,0,3.1,0,{});add(new THREE.SphereGeometry(R0,18,10,0,Math.PI*2,0,Math.PI/2),tr,g,0,3.27,0,{});
  add(CYL(.03,.03,.5,5),'#e3b23c',g,0,3.27+R0+.2,0,{edge:false});add(new THREE.TorusGeometry(.13,.03,6,14,Math.PI*1.35),'#e3b23c',g,0,3.27+R0+.55,0,{rz:Math.PI*.82,edge:false});
  for(const[x,z]of[[1,1],[-1,1],[1,-1],[-1,-1]]){add(CYL(.2,.2,.3,10),c,g,x*(w/2-.15),3.05,z*(d/2-.15),{});add(new THREE.SphereGeometry(.2,10,6,0,Math.PI*2,0,Math.PI/2),tr,g,x*(w/2-.15),3.2,z*(d/2-.15),{})}
  const mx=w/2+.55,mz=-d/2+.4;add(CYL(.3,.36,4.4,10),c,g,mx,2.2,mz,{});add(CYL(.48,.48,.12,14),tr,g,mx,4.45,mz,{});for(let i=0;i<10;i++){const a=i/10*6.283;add(BX(.04,.3,.04),'#f4efe4',g,mx+Math.cos(a)*.45,4.66,mz+Math.sin(a)*.45,{edge:false,cs:false})}
  add(CYL(.22,.26,1.4,10),c,g,mx,5.2,mz,{});for(let i=0;i<3;i++)add(BX(.12,.4,.05),'#3d6f6a',g,mx+Math.cos(i*2.1)*.24,5.2,mz+Math.sin(i*2.1)*.24,{ry:-i*2.1+Math.PI/2,edge:false,cs:false});
  add(new THREE.SphereGeometry(.26,10,6,0,Math.PI*2,0,Math.PI/2),tr,g,mx,5.9,mz,{});add(new THREE.TorusGeometry(.09,.022,6,12,Math.PI*1.35),'#e3b23c',g,mx,6.35,mz,{rz:Math.PI*.82,edge:false});
  fence(g,w,d+1.4,tr);top=7;break}
case'gereja':{box(g,w,3,d,'#efe5d4',0,0,0);gable(g,w,d,3,'#8c4a3a',1.6);box(g,1.3,4.6,1.3,'#efe5d4',0,0,d/2-.4);add(new THREE.ConeGeometry(.95,2.2,4),'#8c4a3a',g,0,5.7,d/2-.4,{ry:Math.PI/4});door(g,d+.6,'#6b3a2e');{const sg=new THREE.Group();sg.rotation.y=Math.PI/2;sg.position.z=-.5;g.add(sg);win(sg,d-1,w,3,1,true)}top=7;break}
case'sekolah':{box(g,w,2.3,d,'#f0e6cf',0,0,0);gable(g,w,d,2.3,'#b0563a');win(g,w,d,2.3,1);box(g,1.1,1.5,.06,'#6b4a35',-.55,0,d/2+.04,{edge:false,cs:false});box(g,.05,1.45,.08,'#2b2420',-.55,0,d/2+.07,{edge:false,cs:false});box(g,1.4,.18,.1,'#b0563a',-.55,1.5,d/2+.05,{edge:false});add(CYL(.05,.05,4.5,6),'#ddd',g,w/2+.6,2.25,d/2+.4,{edge:false});box(g,.9,.3,.04,'#d0342c',w/2+1.05,4,d/2+.4,{edge:false});box(g,.9,.3,.04,'#fff',w/2+1.05,3.7,d/2+.4,{edge:false});top=3.6;if(b.yard){const yd=1.9,zf=d/2+yd;box(g,w+.4,.04,yd,'#d9cfbb',0,0,d/2+yd/2,{edge:false,cs:false});
  for(let x=-w/2-.2;x<=w/2+.2;x+=.45){if(Math.abs(x+.55)<.7)continue;box(g,.05,.55,.05,'#3f6e75',x,0,zf,{edge:false,cs:false})}box(g,(w+.4)/2-.15,.04,.04,'#3f6e75',-(w+.4)/4-.55+.2,.48,zf,{edge:false,cs:false});box(g,(w+.4)/2-.85,.04,.04,'#3f6e75',(w+.4)/4+.25,.48,zf,{edge:false,cs:false});
  add(CYL(.035,.035,2.6,6),'#d9d6cf',g,w/2-.5,1.3,d/2+1,{edge:false});box(g,.55,.18,.02,'#d23b2e',w/2-.5+.28,2.4,d/2+1,{edge:false,cs:false});box(g,.55,.18,.02,'#f6f4ef',w/2-.5+.28,2.22,d/2+1,{edge:false,cs:false});
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.36),new THREE.MeshBasicMaterial({map:signTex('SMA NEGERI 1','#3f6e75','#ffffff'),side:THREE.DoubleSide}));m.position.set(-.55,1,zf+.03);g.add(m)}}
break}
case'tpu':{for(let i=0;i<4;i++){const v=i<2,s=i%2?1:-1;box(g,v?.15:w,.5,v?d:.15,'#8b8b80',v?s*w/2:0,0,v?0:s*d/2,{cs:false})}
  for(let i=0;i<5;i++)for(let j=0;j<4;j++)box(g,.35,.45,.15,'#d9d6cc',-2.6+i*1.3,0,-2.2+j*1.4,{cs:false});tree(g,2.9,2.9,.8,'b');tree(g,-2.9,-2.9,.7,'b');top=1.2;break}
case'galian':{if(!window.SANDM){const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d');c.fillStyle='#d9b97f';c.fillRect(0,0,128,128);for(let i=0;i<1600;i++){c.fillStyle=['#c9a76a','#e6c98f','#bf9c5e','#efd8a6','#b38f55'][i%5];c.fillRect((i*37.7)%128,(i*91.3)%128,1+(i%3),1+(i%2))}const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,3);window.SANDM=new THREE.MeshToonMaterial({map:t,gradientMap:gm})}
  {const f=new THREE.Mesh(BX(w,.05,d),SANDM);f.position.y=-.03;f.receiveShadow=true;g.add(f)}for(const[x,z,s]of[[-1.8,-1.5,1.3],[1.2,-1.8,1],[-.5,1.8,1.6]]){const m=new THREE.Mesh(new THREE.ConeGeometry(s*1.15,s*1.05,18,1),SANDM);m.position.set(x,s*.52,z);m.castShadow=m.receiveShadow=true;g.add(m)}box(g,1.2,.9,1.6,'#e3b23c',2.2,0,1.6);add(BX(.25,.25,1.8),'#e3b23c',g,2.2,1.4,.6,{rx:.6});top=2.4;break}
case'constr':{for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1]])for(let k=0;k<3;k++)box(g,.18,2.4,.18,'#e3b23c',x*(w/2-.4)*(k?.5:1),0,z*(d/2-.4));box(g,w-.6,.15,d-.6,'#c9bfae',0,2.4,0);
  box(g,.3,7,.3,'#e3b23c',w/2-.3,0,-d/2+.3);box(g,4.5,.25,.25,'#e3b23c',w/2-2,7,-d/2+.3);top=7.5;break}
case'show':{box(g,w,2.6,d,'#a9c8d6',0,0,0);flat(g,w,d,2.6,'#e9e5dc');box(g,1,.55,1.6,'#c2412f',-.8,0,1.2);box(g,1,.55,1.6,'#2b2420',.8,0,1.2);top=3.4;break}
case'warnet':{box(g,w,1.8,d,'#d6e2ea',0,0,0);flat(g,w,d,1.8,'#8aa0ae');glowBox(g,w*.7,.25,.06,'#46b4e6',0,1.35,d/2+.04);door(g,d);top=2.6;break}
case'ormas':{box(g,w,2,d,'#d9c39a',0,0,0);flat(g,w,d,2,'#8c6a50');box(g,w*.9,.5,.06,'#c33a2a',0,1.3,d/2+.04,{edge:false});door(g,d);top=2.8;break}
case'park':{add(new THREE.CylinderGeometry(4.3,4.3,.1,40),'#9cc06a',g,0,0,0,{cs:false});
  box(g,8.4,.04,1,'#e3d7bd',0,.08,0,{edge:false,cs:false});box(g,1,.04,8.4,'#e3d7bd',0,.08,0,{edge:false,cs:false});
  add(CYL(1.1,1.3,.5,12),'#e9e4d8',g,0,.3,0,{});add(new THREE.ConeGeometry(.45,5,4),'#efe9dc',g,0,3,0,{ry:Math.PI/4});
  const fl=['#e86a8a','#f6d36b','#ffffff','#d878c8','#f2a7c3'];for(let q=0;q<4;q++){const a0=q*Math.PI/2+Math.PI/4;for(let i=0;i<14;i++){const an=a0+(i/14-.5)*1.1,r=2+(i%3)*.55;
    add(ICO(.16),i%2?'#6fa85c':'#5f9a52',g,Math.cos(an)*r,.18,Math.sin(an)*r,{edge:false,cs:false});add(SPH0(.06),fl[(i+q)%5],g,Math.cos(an)*r,.33,Math.sin(an)*r,{edge:false,cs:false})}}
  for(const[x,z,r]of[[1.7,1.2,.6],[-1.2,-1.7,2.2],[1.4,-1.6,-.8],[-1.6,1.4,2.6]])box(g,.9,.25,.3,'#8c6a50',x,.05,z,{ry:r});top=5.6;break}
case'spbu':{box(g,w,.05,d,'#d9d6cf',0,0,0,{cs:false,edge:false});
  for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1]])box(g,.26,2.6,.26,'#f2efe8',x*(w/2-.9),0,z*d*.2+d*.12);
  box(g,w-.6,.4,d*.66,'#f6f4ef',0,2.6,d*.12);box(g,w-.55,.18,d*.67,'#c8372d',0,2.72,d*.12,{edge:false});
  for(const x of[-1.1,1.1]){box(g,.55,.18,1.7,'#bdb6a8',x,0,d*.12);box(g,.38,.95,.32,'#c8372d',x,.18,d*.12-.45);box(g,.38,.95,.32,'#f2efe8',x,.18,d*.12+.45);
    glowBox(g,.26,.16,.04,'#9be7ff',x,.88,d*.12-.28);glowBox(g,.26,.16,.04,'#9be7ff',x,.88,d*.12+.62)}
  box(g,w*.55,1.9,d*.24,'#e9e4d8',-w*.15,0,-d/2+.65);box(g,w*.55+.15,.2,d*.24+.15,'#c8372d',-w*.15,1.9,-d/2+.65);box(g,w*.4,.55,.04,'#9cc9d9',-w*.15,.8,-d/2+.65+d*.12+.02,{edge:false});
  box(g,.22,3.6,.22,'#d9d6cf',w/2-.35,0,d/2-.35);box(g,1.1,1.4,.25,'#c8372d',w/2-.35,3.1,d/2-.35);box(g,.85,.7,.27,'#f6f4ef',w/2-.35,3.25,d/2-.35,{edge:false});top=4.6;break}
case'sawah':{box(g,w,.05,d,'#7fb0a8',0,0,0,{edge:false,cs:false});for(const sg of[-1,1]){box(g,w+.2,.14,.22,'#8a6a44',0,0,sg*d/2,{edge:false});box(g,.22,.14,d,'#8a6a44',sg*w/2,0,0,{edge:false})}
  box(g,.18,.12,d,'#8a6a44',0,0,0,{edge:false});const rc=pick(['#7fb84f','#9cc65a','#c9b84a']);for(let x=-w/2+.35;x<w/2-.2;x+=.38)for(let z=-d/2+.35;z<d/2-.2;z+=.38)if(Math.abs(x)>.2)box(g,.07,.28,.07,rc,x,.03,z,{edge:false,cs:false});
  const hx=w/2-.6,hz=-d/2+.6;for(const[a,c]of[[-1,-1],[1,-1],[-1,1],[1,1]])box(g,.06,.9,.06,'#6d5a48',hx+a*.35,0,hz+c*.35,{edge:false});box(g,.8,.06,.8,'#c9a46b',hx,.45,hz,{edge:false});add(prismGeo(1,.4,1),'#b0884a',g,hx,.9,hz);
  add(CYL(.03,.03,1,4),'#6d5a48',g,-w/4,.5,d/4,{edge:false});box(g,.5,.05,.05,'#6d5a48',-w/4,.8,d/4,{edge:false});box(g,.2,.3,.12,'#c2412f',-w/4,.6,d/4,{edge:false});add(CONE(.18,.12,8),'#d8c08a',g,-w/4,1.06,d/4,{edge:false});top=1.6;break}
case'ladang':{box(g,w,.06,d,'#8c6a44',0,0,0,{edge:false,cs:false});const crop=pick(['jagung','sayur','cabai']);
  for(let z=-d/2+.4;z<d/2-.2;z+=.62){box(g,w-.4,.14,.32,'#7a5a3e',0,.02,z,{edge:false,cs:false});for(let x=-w/2+.45;x<w/2-.3;x+=.42){
    if(crop==='jagung'){add(CYL(.03,.04,.75,4),'#7fa65a',g,x,.5,z,{edge:false,cs:false});box(g,.05,.12,.05,'#e3b23c',x,.82,z,{edge:false,cs:false})}
    else if(crop==='sayur')add(ICO(.15),pick(['#8fc46a','#6fa85c']),g,x,.25,z,{edge:false,cs:false});
    else{add(ICO(.13),'#5f8f55',g,x,.3,z,{edge:false,cs:false});box(g,.05,.05,.05,'#d0342c',x+.06,.38,z,{edge:false,cs:false})}}}
  fence(g,w,d-1.2,'#9a7a58');top=1.4;break}
case'kandang':{const L=w+.6,D=d+.6;for(let i=0;i<=16;i++){const t=i/16;for(const[x,z]of[[-L/2+t*L,-D/2],[-L/2+t*L,D/2],[-L/2,-D/2+t*D],[L/2,-D/2+t*D]])box(g,.07,.55,.07,'#8c6a44',x,0,z,{edge:false,cs:false})}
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
   const ex=w/2+.25,ez=d/2+.7;net(ex*2,0,ez,0);net(ex*2,0,-ez,0);net(ez*2,ex,0,Math.PI/2);net(ez*2,-ex,0,Math.PI/2);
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
case'kost':{const h=1.55;box(g,w,h*2,d,b.c||'#e9dcc2',0,0,0);flat(g,w,d,h*2,'#8c7b6a');const n=Math.max(3,Math.floor(w/1.05)),uw=w/n;
  for(let f=0;f<2;f++)for(let i=0;i<n;i++){const x=-w/2+uw/2+i*uw,y=f*h;box(g,.4,.95,.05,['#6b4a35','#3f6e75','#8c4a3a'][(i+f)%3],x-.17,y+.05,d/2+.03,{edge:false,cs:false});box(g,.3,.32,.05,'#566e7c',x+.2,y+.6,d/2+.03,{edge:false,cs:false});box(g,.05,.05,.05,'#fff3c4',x,y+1.2,d/2+.05,{edge:false,cs:false})}
  box(g,w,.08,.7,'#9a958c',0,h,d/2+.35);for(let i=0;i<=n*2;i++)box(g,.03,.5,.03,'#5d5a55',-w/2+i*w/(n*2),h+.08,d/2+.68,{edge:false,cs:false});box(g,w,.04,.04,'#5d5a55',0,h+.56,d/2+.68,{edge:false});for(const s2 of[-1,1])box(g,.08,h,.08,'#9a958c',s2*(w/2-.05),0,d/2+.65,{edge:false});
  for(let k=0;k<6;k++)box(g,.5,.08,.3,'#9a958c',w/2+.28,k*h/6,d/2-.15-k*.3,{edge:false});
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.36),new THREE.MeshBasicMaterial({map:signTex(b.v||'KOST','#3f6e75')}));m.position.set(0,h*2-.35,d/2+.04);m.userData.keep=1;g.add(m)}
  for(const sx of[-1,1])box(g,.03,1.1,.03,'#5d5a55',sx*.8,h*2+.1,-d/4,{edge:false,cs:false});box(g,1.6,.02,.02,'#5d5a55',0,h*2+1.15,-d/4,{edge:false,cs:false});for(let k=0;k<5;k++)box(g,.22,.3,.02,pick(['#c2412f','#3f7fb5','#e3b23c','#f6f4ef','#3f8a5e']),-.6+k*.3,h*2+.82,-d/4,{edge:false,cs:false});
  box(g,1.9,.04,1,'#8d8678',-w/2+1.1,-.08,d/2+1.05,{edge:false,cs:false});fenceSeg(g,-w/2+.12,d/2+.55,-w/2+.12,d/2+1.55);fenceSeg(g,-w/2+2.08,d/2+.55,-w/2+2.08,d/2+1.55);for(let k=0;k<3;k++){box(g,.12,.12,.75,'#2b2420',-w/2+.6+k*.55,0,d/2+1.05,{edge:false,cs:false});box(g,.24,.3,.32,pick(['#c2412f','#2b2420','#3f7fb5']),-w/2+.6+k*.55,.12,d/2+1.2,{edge:false})}top=h*2+1.4;break}
case'garasi':{const n=b.bays||1,bw=w/n,H=2.6;box(g,w,H,d,b.c||'#e9e4d8',0,0,0);flat(g,w,d,H,'#8c8c86');b.doors=[];
  for(let i=0;i<n;i++){const x=-w/2+bw/2+i*bw,dw=Math.min(bw-.5,2.3);box(g,dw+.1,2.12,.06,'#2b2420',x,0,d/2+.03,{edge:false});const m=new THREE.Mesh(BX(dw,2.02,.05),M('#d8d2c4'));m.position.set(x,1.01,d/2+.08);m.userData.keep=1;m.userData.y0=1.01;g.add(m);for(let k=0;k<7;k++){const l=new THREE.Mesh(BX(dw,.02,.06),M('#a89f90'));l.position.set(0,-.85+k*.28,.005);m.add(l)}b.doors.push(m)}
  {const L=Math.max(1.6,b.drive||2);box(g,Math.min(w-.2,b.bays>1?w-.2:2.8),.04,L,'#7b766f',0,-.1,d/2+L/2,{edge:false,cs:false});for(const sx of[-1,1])box(g,.08,.06,L,'#d9cfbb',sx*Math.min(w-.2,b.bays>1?w-.2:2.8)/2,-.09,d/2+L/2,{edge:false,cs:false})}{const m=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w-.4,3.2),.4),new THREE.MeshBasicMaterial({map:signTex(b.sign||'GARASI',b.sc||'#2f6b6e')}));m.position.set(0,2.33,d/2+.04);m.userData.keep=1;g.add(m)}
  if(b.cross){glowBox(g,.5,.14,.05,'#d23b2e',w/2-.6,2.33,d/2+.05);glowBox(g,.14,.5,.05,'#d23b2e',w/2-.6,2.15,d/2+.05)}top=H+.7;break}
case'gadai':{box(g,w,2.5,d,'#f2f0e6',0,0,0);box(g,w+.04,.3,d+.04,'#2f8f5b',0,0,0,{edge:false,cs:false});flat(g,w,d,2.5,'#2f8f5b');win(g,w-1,d,2.5,1,false);door(g,d,'#2f8f5b',w/2-.55);{const sg=new THREE.Group();sg.rotation.y=Math.PI/2;g.add(sg);win(sg,d,w,2.5,1,true)}
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(w-.2,.38),new THREE.MeshBasicMaterial({map:signTex('PEGADAIAN','#2f8f5b','#ffd34f')}));m.position.set(0,2.2,d/2+.05);m.userData.keep=1;g.add(m)}box(g,.7,.45,.05,'#ffd34f',-w/2+.6,1.55,d/2+.05,{edge:false});top=3.2;break}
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
case'padel':{box(g,w+.6,.06,d+.6,'#6f6a63',0,0,0,{edge:false,cs:false});box(g,w,.04,d,'#2f7fb8',0,.06,0,{edge:false,cs:false});
  const ln=(lw,ld,x,z)=>box(g,lw,.01,ld,'#f6f4ef',x,.1,z,{edge:false,cs:false});ln(w,.05,0,d/2-.02);ln(w,.05,0,-d/2+.02);ln(.05,d,w/2-.02,0);ln(.05,d,-w/2+.02,0);ln(w,.04,0,d*.3);ln(w,.04,0,-d*.3);ln(.04,d*.6,0,0);
  box(g,w,.5,.03,'#2b2420',0,.1,0,{edge:false});box(g,w,.04,.05,'#f6f4ef',0,.6,0,{edge:false,cs:false});for(const x of[-w/2,w/2])box(g,.06,.65,.06,'#5d5a55',x,0,0,{edge:false});
  const gl=new THREE.MeshBasicMaterial({color:0xbfe3ee,transparent:true,opacity:.28,depthWrite:false});for(const z of[-d/2,d/2]){const m=new THREE.Mesh(BX(w,1.6,.04),gl);m.position.set(0,.88,z);m.userData.keep=1;g.add(m);for(const x of[-w/2,-w/4,0,w/4,w/2])box(g,.05,1.7,.05,'#2b2420',x,0,z,{edge:false})}
  for(const sx of[-1,1]){for(let k=0;k<5;k++)box(g,.04,1.7,.04,'#2b2420',sx*w/2,0,-d/2+k*d/4,{edge:false});box(g,.03,.03,d,'#2b2420',sx*w/2,1.7,0,{edge:false});box(g,.03,.03,d,'#2b2420',sx*w/2,.9,0,{edge:false})}
  b.padelG=g;top=2.2;break}
case'parkir':{box(g,w,.05,d,'#5d5a55',0,0,0,{edge:false,cs:false});const nc=b.nc=Math.max(3,Math.round((w-.4)/1.9));for(let i=0;i<=nc;i++)box(g,.06,.01,d*.42,'#f6f4ef',-w/2+.2+i*(w-.4)/nc,.06,-d*.25,{edge:false,cs:false});for(let i=0;i<=nc;i++)if(!b.lane)box(g,.06,.01,d*.42,'#f6f4ef',-w/2+.2+i*(w-.4)/nc,.06,d*.25,{edge:false,cs:false});
  if(b.lane){for(let x=-w/2+.8;x<w/2-.8;x+=1.6)box(g,.8,.01,.1,'#efe6d2',x,.06,d*.25,{edge:false,cs:false});(b.fence||[]).forEach(f=>fenceSeg(g,...f))}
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
texify(g,1);if(b.doors)b.doors.forEach(m=>m.children.forEach(c=>c.userData.keep=1));mergeGroup(g);g.position.set(b.x,.12,b.z);if(b.ry)g.rotation.y=b.ry;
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
    const ry=Math.atan2(e.pts[i][0]-p[0],e.pts[i][1]-p[1]),R=mkRect(p[0],p[1],w+.3,d+.3,ry);if(!validRect(R))continue;RECTS.push(R);mk('pkl',VN[v]+' '+(n+1),p[0],p[1],w,d,{at:p,ry,v});n++;i+=10}}})}
{for(let i=B.length-1;i>=0;i--){const b=B[i];if(['men','kum','deret','umkm','pkl','lapak','elit'].includes(b.kind)&&Math.hypot(b.x-RC[0],b.z-RC[1])<14.5){B.splice(i,1);const k=RECTS.indexOf(b.R);if(k>=0)RECTS.splice(k,1)}}}
{const e=EDGES.find(q=>q.out),i=e.pts.findIndex(p=>p[0]<-44),p=e.pts[i],q=e.pts[i+2],tx=q[0]-p[0],tz=q[1]-p[1],l=Math.hypot(tx,tz),nx=-tz/l,nz=tx/l,x=p[0]+nx*4.4,z=p[1]+nz*4.4,ry=Math.atan2(p[0]-x,p[1]-z);RECTS.push(mkRect(x,z,3.2,2.8,ry));named['Gerbang Kota']=mk('gerbang','Pos Gerbang Kota',x,z,2.2,1.6,{at:[x,z],ry});GATE={p,nx,nz,ry:Math.atan2(tx,tz)}}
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
  const pd=mk('padel','Lapangan Padel Sinar Jaya',0,0,3.6,6.6,{at:[0,0],ry:0});pd.R=mkRect(0,0,1,1,0);const px=sx-sb.w/2-.4-pd.w/2-.4-.6;placeAt(pd,px,zf(pd.d),0);
  const pk=mk('parkir','Parkiran Padel',0,0,4.6,5.4,{at:[0,0],ry:0});pk.R=mkRect(0,0,1,1,0);placeAt(pk,px-pd.w/2-.4-pk.w/2-.4-.4,zf(pk.d),0)}}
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
  for(const b of B){if(b!==tb&&b.kind!=='park'&&dRect(R0,b.x,b.z)<Math.max(b.w,b.d)/2)relocate(b,b.x+(b.x-tb.x)*.6,b.z+(b.z-tb.z)*.6,12)}RECTS.push(R0);tb.bay={L,hw,z0,z1,slots:[-3.3,0,3.3].map(x=>({x,busy:0}))};const rd=named['RSUD Tanjung Sari'];if(rd){const p=L(-(hw+5.2),tb.d/2-.6);relocate(rd,p[0],p[1],5)}}}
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
    const occ=[named['Kafetaria Gemerlap'],named['Pijat Refleksi Mbok Sri']].filter(Boolean).map(o=>[o.x-o.w/2-pk.x-.15,o.x+o.w/2-pk.x+.15]).sort((a,b2)=>a[0]-b2[0]);let cx=-hw;for(const[a,b2]of occ){if(a-cx>.8)F.push([cx,-hd,a,-hd]);cx=Math.max(cx,b2)}if(hw-cx>.8)F.push([cx,-hd,hw,-hd]);pk.fence=F}}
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
/* r41: blok Rumah Warga 8 ditata ulang: dua deret rumah rapi menghadap jalan kiri & kanan */
{const inBlk=b=>b.x>-9&&b.x<4&&b.z>44&&b.z<58&&['men','kum'].includes(b.kind);
  for(let i=B.length-1;i>=0;i--)if(inBlk(B[i])){const k=RECTS.indexOf(B[i].R);if(k>=0)RECTS.splice(k,1);B.splice(i,1)}
  const nm=['Rumah Warga 1','Rumah Warga 6','Rumah Warga 7','Rumah Warga 8','Rumah Warga 9','Rumah Warga 10','Rumah Warga 11','Rumah Warga 12'];let n=0;
  for(const[x,ry]of[[-6.3,-Math.PI/2],[0,Math.PI/2]])for(const z of[46.3,49.6,52.9,56.2]){const Rr=mkRect(x,z,3,3,ry);
    if(B.some(o=>o.kind!=='park'&&overlap(Rr,mkRect(o.x,o.z,o.w+.3,o.d+.3,o.ry||0))))continue;
    if(!corners(mkRect(x,z,2.9,2.9,ry)).every(p=>gd(RG,p[0],p[1],3)>=1.9))continue;
    const b=mk('men',nm[n++]||'Rumah Warga '+(n+4),x,z,2.6,2.6,{at:[x,z],ry});b.R=mkRect(x,z,3,3,ry);RECTS.push(b.R)}}
/* ---- rapikan: bank & masjid menghadap alun-alun, pos polisi pelabuhan diberi lahan lega ---- */
{const toC=(x,z)=>Math.atan2(RC[0]-x,RC[1]-z),others=b=>B.filter(o=>o!==b&&o.kind!=='park');
  const fits=(b,x,z,ry,gap)=>{const Rr=mkRect(x,z,b.w+gap,b.d+gap,ry);if(others(b).some(o=>overlap(Rr,mkRect(o.x,o.z,o.w+.2,o.d+.2,o.ry||0))))return false;
    return corners(mkRect(x,z,b.w+.4,b.d+.4,ry)).every(p=>gd(RG,p[0],p[1],3)>=1.95&&okPt(p[0],p[1],false,0))};
  const setAt=(b,x,z,ry)=>{const k=RECTS.indexOf(b.R);if(k>=0)RECTS.splice(k,1);b.x=x;b.z=z;b.ry=ry;b.R=mkRect(x,z,b.w+.8,b.d+.8,ry);RECTS.push(b.R)};
  const seek=(b,cx,cz,ryf,gap,maxR)=>{for(let r=0;r<=maxR;r+=.4){const n=r?Math.ceil(r*6):1;for(let i=0;i<n;i++){const a=i/n*6.283,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,ry=ryf(x,z);if(fits(b,x,z,ry,gap)){setAt(b,x,z,ry);return true}}}return false};
  for(const n of['Masjid Agung','Bank Tanjung']){const b=named[n]||B.find(q=>q.name===n);if(!b)continue;const ry=toC(b.x,b.z);if(fits(b,b.x,b.z,ry,.3))setAt(b,b.x,b.z,ry);else seek(b,b.x,b.z,toC,.3,4)}
  const pp=B.find(q=>q.name==='Pos Polisi Pelabuhan');if(pp){const ok=[2,1.6,1.2].some(gp=>seek(pp,pp.x,pp.z,(x,z)=>faceRoad(x,z),gp,9));if(!ok)console.log('INFO pos pelabuhan tidak dipindah')}}
B.forEach((b,i)=>b.id=i);BID=B.length;B.forEach(build);
B.filter(b=>b.kind==='garasi').forEach(b=>{const f=b.ry||0,c=Math.cos(f),sn=Math.sin(f);for(const m of BRP){if(!m.parent)continue;const dx=m.position.x-b.x,dz=m.position.z-b.z,lx=c*dx-sn*dz,lz=sn*dx+c*dz;if(lz>b.d/2-.2&&lz<b.d/2+(b.drive||3)+.8&&Math.abs(lx)<b.w/2+.6)m.parent.remove(m)}});
// tiang listrik/lampu di tepi luar trotoar; kabel menyambung antar tiang
const WM=new THREE.LineBasicMaterial({color:0x2b2420}),LAMPS=[],POLES=[];
{const cv=document.createElement('canvas');cv.width=cv.height=128;const c2=cv.getContext('2d'),gr=c2.createRadialGradient(64,64,0,64,64,64);
  gr.addColorStop(0,'rgba(255,225,160,1)');gr.addColorStop(.35,'rgba(255,205,130,.55)');gr.addColorStop(1,'rgba(255,190,110,0)');c2.fillStyle=gr;c2.fillRect(0,0,128,128);
  var GLOWT=new THREE.CanvasTexture(cv)}
const POOLG=new THREE.PlaneGeometry(1,1),POOLM=new THREE.MeshBasicMaterial({map:GLOWT,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
{const pg=new THREE.Group();EDGES.forEach((e,ei)=>{if(!e.main||e.out)return;const[Lf]=sides(e.pts,4.4),others=[];EDGES.forEach((o,oi)=>{if(oi!==ei)for(let i=0;i<o.pts.length;i+=2)others.push(o.pts[i])});
  let prev=null,prevI=-99;for(let i=6;i<e.pts.length-6;i+=12){const[x,z]=Lf[i];
    if(md(x,z,RIVP)<3.2||md(x,z,others)<3||Math.abs(Math.hypot(x-RC[0],z-RC[1])-RR)<3.4||Object.values(ND).some(n=>Math.hypot(n[0]-x,n[1]-z)<3.8)||placed.some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]*.85)){continue}
    const nx=e.pts[i][0]-x,nz=e.pts[i][1]-z,nl=Math.hypot(nx,nz)||1,ux=nx/nl,uz=nz/nl,ry=Math.atan2(ux,uz);
    add(CYL(.07,.09,3.6,6),'#5d5a55',pg,x,1.8,z,{edge:false});add(BX(.06,.06,1.1),'#5d5a55',pg,x+ux*.55,3.25,z+uz*.55,{ry,edge:false});
    add(BX(.7,.06,.08),'#5d5a55',pg,x,3.55,z,{ry,edge:false});const lx=x+ux*1.05,lz=z+uz*1.05;box(pg,.3,.1,.36,'#fff1b8',lx,3.08,lz,{ry,edge:false,cs:false});
    LAMPS.push([lx,lz]);POLES.push([x,z,ux,uz]);placed.push([x,z,.3]);
    const top=new THREE.Vector3(x,3.55,z);if(prev&&i-prevI<40){const mid=prev.clone().add(top).multiplyScalar(.5);mid.y-=.4;pg.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([prev,mid,top]),WM))}prev=top;prevI=i}});
  {const e=EDGES.find(q=>q.out);if(e){const[Lf]=sides(e.pts,7.4);for(let i=30;i<e.pts.length-6;i+=36){const[x,z]=Lf[i];if(md(x,z,RIVP)<3.4)continue;const nx=e.pts[i][0]-x,nz=e.pts[i][1]-z,nl=Math.hypot(nx,nz)||1,ux=nx/nl,uz=nz/nl,ry=Math.atan2(ux,uz);
    add(CYL(.05,.07,2.8,6),'#5d5a55',pg,x,1.4,z,{edge:false});add(BX(.05,.05,.8),'#5d5a55',pg,x+ux*.4,2.75,z+uz*.4,{ry,edge:false});const lx=x+ux*.8,lz=z+uz*.8;box(pg,.28,.1,.34,'#fff1b8',lx,2.6,lz,{ry,edge:false,cs:false});LAMPS.push([lx,lz])}}}
  mergeGroup(pg);world.add(pg);
  LAMPS.forEach(([x,z])=>{const pl=new THREE.Mesh(POOLG,POOLM);pl.rotation.x=-Math.PI/2;pl.scale.set(5.5,5.5,1);pl.position.set(x,.06,z);pl.renderOrder=2;pl.raycast=()=>{};world.add(pl)})}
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
  ['Kantor Bupati','Gedung DPRD','Masjid Agung','Gereja Bethel','Pengadilan Negeri','Kejaksaan Negeri','Rumah Dinas Bupati','Kompleks Dinas Kota'].forEach(n=>{const b=named[n];if(!b)return;const f=b.ry||0,r=Math.max(b.w,b.d)/2+4;
    for(const sg of[1,-1])blockCells(b.x+Math.sin(f)*sg*(b.d/2+1.3),b.z+Math.cos(f)*sg*(b.d/2+1.3),b.x,b.z,r,cells)});
  const fp=[],fu=[],fi=[];let fn=0;cells.forEach(k=>{const[i,j]=k.split(',').map(Number),x0=i*CS-CS/2-.03,z0=j*CS-CS/2-.03,x1=x0+CS+.06,z1=z0+CS+.06;
    fp.push(x0,0,z0,x1,0,z0,x1,0,z1,x0,0,z1);fu.push(x0/7,-z0/7,x1/7,-z0/7,x1/7,-z1/7,x0/7,-z1/7);fi.push(fn,fn+2,fn+1,fn,fn+3,fn+2);fn+=4});
  const pm=new THREE.MeshToonMaterial({map:tx,gradientMap:gm,stencilWrite:true,stencilRef:1,stencilFunc:THREE.NotEqualStencilFunc,side:THREE.DoubleSide});
  const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(fp,3));fg.setAttribute('uv',new THREE.Float32BufferAttribute(fu,2));fg.setIndex(fi);fg.computeVertexNormals();
  const plz=new THREE.Mesh(fg,pm);plz.position.y=-.035;plz.receiveShadow=true;plz.raycast=()=>{};world.add(plz);PLZ=cells;
  const rg=new THREE.Group();['Kantor Bupati','Gedung DPRD','Masjid Agung','Gereja Bethel'].forEach(n=>{const b=named[n];if(!b)return;const f=b.ry||0;for(const sd of[-1,1]){const x=b.x+Math.sin(f)*(b.d/2+2.2)+Math.cos(f)*sd*(b.w/2+.6),z=b.z+Math.cos(f)*(b.d/2+2.2)-Math.sin(f)*sd*(b.w/2+.6);
    if(!valid(x,z,.35))continue;placed.push([x,z,.4]);box(rg,.5,.25,.5,'#efe9dc',x,0,z);add(CYL(.15,.18,2.3,10),'#f4efe4',rg,x,1.4,z,{});box(rg,.48,.2,.48,'#efe9dc',x,2.55,z)}});mergeGroup(rg);world.add(rg)}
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
{const tb=named['Terminal Bus'];if(tb&&tb.bay){const{L,hw,z0,z1,slots}=tb.bay,g=new THREE.Group(),f=tb.ry||0;const pad=new THREE.Mesh(new THREE.PlaneGeometry(hw*2+.6,z0-z1+.6),M('#6f6a63'));pad.rotation.x=-Math.PI/2;pad.rotation.z=f;const c=L(0,(z0+z1)/2);pad.position.set(c[0],.02,c[1]);pad.receiveShadow=true;pad.raycast=()=>{};g.add(pad);
  const ln=(x0,zA,x1,zB)=>{const a=L(x0,zA),b2=L(x1,zB),len=Math.hypot(b2[0]-a[0],b2[1]-a[1]);add(BX(.1,.02,len),'#f4efe4',g,(a[0]+b2[0])/2,.035,(a[1]+b2[1])/2,{ry:Math.atan2(b2[0]-a[0],b2[1]-a[1]),edge:false,cs:false})};
  for(const x of[-4.95,-1.65,1.65,4.95])ln(x,-(tb.d/2+3.2),x,z1+2.6);ln(-4.95,z1+2.6,4.95,z1+2.6);for(const sl of slots){const p=L(sl.x,-(tb.d/2+3.6));add(BX(.9,.02,.5),'#e3b23c',g,p[0],.036,p[1],{ry:f,edge:false,cs:false})}
  for(const sd of[-1,1])for(let k=0;k<3;k++){const a=L(sd*(hw-.9),z0-2-k*4.5);add(new THREE.ConeGeometry(.08,.4,4),'#f4efe4',g,a[0],.05,a[1],{rx:Math.PI/2,ry:f+(sd>0?Math.PI:0),edge:false,cs:false})}
  {const fence=(x0,zA,x1,zB)=>{const a=L(x0,zA),b2=L(x1,zB),len=Math.hypot(b2[0]-a[0],b2[1]-a[1]),n=Math.max(1,Math.round(len/1.3)),ry=Math.atan2(b2[0]-a[0],b2[1]-a[1]);for(let k=0;k<=n;k++){const t=k/n;box(g,.12,.9,.12,'#d9d1c2',a[0]+(b2[0]-a[0])*t,0,a[1]+(b2[1]-a[1])*t,{edge:false})}
    for(const y of[.35,.75])add(BX(.05,.07,len),'#c9c1b1',g,(a[0]+b2[0])/2,y,(a[1]+b2[1])/2,{ry,edge:false})};const ex=hw+.3,ez=z1-.3;fence(-ex,ez,ex,ez);fence(ex,ez,ex,-(tb.d/2+1));fence(-ex,ez,-ex,-(tb.d/2+1))}
  const sg=L(hw,z1+1.2);add(CYL(.05,.05,2,6),'#5d5a55',g,sg[0],1,sg[1],{edge:false});box(g,1,.5,.06,'#2f6b6e',sg[0],1.8,sg[1],{ry:f,edge:false});mergeGroup(g);world.add(g)}}
if(SPORT){const g=new THREE.Group(),{x,z0,z1}=SPORT,L=z0-z1;const r=new THREE.Mesh(new THREE.PlaneGeometry(2.6,L),M('#7b766f'));r.rotation.x=-Math.PI/2;r.position.set(x,.034,(z0+z1)/2);for(const sx of[-1,1]){const k=new THREE.Mesh(new THREE.PlaneGeometry(.9,1.4),M('#7b766f'));k.rotation.x=-Math.PI/2;k.rotation.z=sx*.7;k.position.set(x+sx*1.45,.034,z0-.55);g.add(k)}r.receiveShadow=true;r.raycast=()=>{};g.add(r);
  for(let k=2;k<L/1.6;k++)box(g,.1,.01,.7,'#efe6d2',x,.045,z0-k*1.6,{edge:false,cs:false});for(const sx of[-1,1]){box(g,.25,2.8,.25,'#2f6b6e',x+sx*1.6,0,z0-2.2);box(g,.35,.3,.35,'#e3b23c',x+sx*1.6,2.8,z0-2.2,{edge:false})}
  box(g,3.5,.55,.18,'#2f6b6e',x,2.5,z0-2.2);const cv=document.createElement('canvas');cv.width=256;cv.height=40;const c=cv.getContext('2d');c.fillStyle='#2f6b6e';c.fillRect(0,0,256,40);c.fillStyle='#ffd34f';c.font='bold 24px sans-serif';c.textAlign='center';c.fillText('SPORT CENTER',128,29);
  const sm=new THREE.Mesh(new THREE.PlaneGeometry(3.3,.5),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}));sm.position.set(x,2.77,z0-2.1);g.add(sm);const sm2=sm.clone();sm2.rotation.y=Math.PI;sm2.position.z=z0-2.3;g.add(sm2);world.add(g)}
// pohon di sela-sela kota & di luar kota
for(let i=0;i<220;i++){const x=-4+rnd()*50,z=-5+rnd()*65;if(!inCells(PLZ,x,z)&&!inCells(DIRT,x,z)&&gd(RG,x,z,3)>2.4&&valid(x,z,.55)){placed.push([x,z,.55]);tree(TCH(x,z),x,z,.8+rnd()*.6)}}
for(let i=0;i<160;i++){let x,z;const s=rnd();if(s<.35){x=-6-rnd()*30;z=-15+rnd()*85}else if(s<.6){x=-10+rnd()*60;z=-7-rnd()*25}else if(s<.85){x=-10+rnd()*58;z=61+rnd()*25}else{z=-8+rnd()*66;x=coastX(z)+2.6+rnd()*2.6;if(Math.abs(z-24)<3)continue}
  if(gd(RG,x,z,4)>(s>=.85?3.4:2.6)&&gd(VG,x,z,5)>(s>=.85?5:3.2)&&!inCells(PLZ,x,z)&&!inCells(DIRT,x,z)&&!RECTS.some(o=>dRect(o,x,z)<1.4))tree(TCH(x,z),x,z,.9+rnd()*.7,s>=.85?'palm':undefined)}
if(MERGEB)Object.values(TCHS).forEach(g=>mergeGroup(g));

// ---- perabot jalan: tong sampah, hidran, bangku, pot, spanduk di tiang ----
{const fg=new THREE.Group(),ND0=Object.values(ND),used=[];let k=0;
  EDGES.forEach(e=>{if(e.out)return;const SS=sides(e.pts,3.45);for(const side of SS)for(let i=8;i<e.pts.length-8;i+=14+(k++%7)){const[x,z]=side[i];
    if(ND0.some(n=>Math.hypot(n[0]-x,n[1]-z)<4.2)||md(x,z,RIVP)<3.4||placed.some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]+.6)||used.some(p=>Math.hypot(p[0]-x,p[1]-z)<3)||RECTS.some(q=>dRect(q,x,z)<.15)||gd(RG,x,z,3)<1.55)continue;
    used.push([x,z]);const a=e.pts[i],ry=Math.atan2(a[0]-x,a[1]-z),t=Math.floor(Math.random()*5);
    if(t===0){add(CYL(.15,.13,.42,10),'#3f8a5e',fg,x,.21,z,{});add(CYL(.16,.16,.05,10),'#2f6b4e',fg,x,.44,z,{edge:false})}
    else if(t===1){add(CYL(.08,.09,.32,8),'#d23b2e',fg,x,.16,z,{});add(SPH0(.08),'#d23b2e',fg,x,.34,z,{edge:false});box(fg,.22,.05,.05,'#f6f4ef',x,.2,z,{ry,edge:false,cs:false})}
    else if(t===2){box(fg,.9,.06,.3,'#8c5a3c',x,.32,z,{ry});box(fg,.9,.28,.05,'#8c5a3c',x-Math.sin(ry)*.15,.38,z-Math.cos(ry)*.15,{ry,edge:false});for(const s2 of[-1,1])box(fg,.05,.32,.25,'#3a3532',x+Math.cos(ry)*s2*.38,0,z-Math.sin(ry)*s2*.38,{ry,edge:false,cs:false})}
    else if(t===3){add(CYL(.2,.15,.3,10),'#b8673f',fg,x,.15,z,{});add(ICO(.22),['#5f9a55','#7fb84f','#d26a8f'][k%3],fg,x,.42,z,{edge:false})}
    else{box(fg,.3,.5,.25,'#e3b23c',x,0,z,{ry});box(fg,.32,.06,.27,'#3a3532',x,.5,z,{ry,edge:false})}}});
  mergeGroup(fg);world.add(fg);
  const TXT=['SEDOT WC 24 JAM','LES PRIVAT MTK','PILIH NO. 3!','JUAL TANAH HUB 0812','SERVIS AC MURAH','PIJAT REFLEKSI','TERIMA KOS PUTRI','LOWONGAN KERJA','SALAM SATU JIWA','BEBAS BANJIR? HOAX','CALEG JUJUR (KATANYA)','GADAI CEPAT CAIR'],BC=['#c2412f','#2f6b6e','#e3b23c','#3f7fb5','#7b5ea7','#3f8a5e'];
  POLES.forEach(([x,z,ux,uz],i)=>{if(i%3)return;const m=new THREE.Mesh(new THREE.PlaneGeometry(1,.42),new THREE.MeshBasicMaterial({map:signTex(TXT[i%TXT.length],BC[i%BC.length]),side:THREE.DoubleSide}));m.position.set(x+ux*.12,2.2,z+uz*.12);m.rotation.y=Math.atan2(ux,uz)+Math.PI/2;world.add(m)})}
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
    const m=new THREE.SkinnedMesh(geo,mat);m.castShadow=false;m.receiveShadow=!ink;g.add(m);m.updateMatrixWorld(true);m.bind(sk,m.matrixWorld);if(ink){m.raycast=()=>{};m.userData.isInk=1;INKD.push(m)}return m};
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
  if(type<.28){const hj=rp(['#e8d5c4','#3f6e75','#c2412f','#2b2420','#8a5cc2']); // hijab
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
