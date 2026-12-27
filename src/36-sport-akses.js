/* Mafia: Kota Kecil — akses kawasan Sport Center (Parkiran, Kafetaria Gemerlap, Pijat Refleksi Mbok Sri, Lapangan Futsal).
   Semua yang masuk/keluar kawasan WAJIB lewat jalan masuk (SPORT) → parkiran → pintu masing-masing; tidak ada yang
   menembus pagar parkiran, jaring futsal, tembok kafetaria/pijat, atau sisi jalan masuk.
   Cara kerja: dinding kawasan dicatat sebagai segmen (WALL). mover() dibungkus: setiap potongan jalur yang memotong
   dinding diganti jalur lewat titik-titik pintu (graf visibilitas kecil + Dijkstra). Potongan yang tidak memotong
   dinding tidak diubah, jadi berlaku otomatis untuk pemain, warga, pengunjung, turnamen, mobil parkir & curi mobil.
   Pintu: mulut jalan masuk, depan kafetaria, depan pijat, gerbang parkiran↔futsal (pk.gz / ft.gz, 03-bangunan.js).
   route() juga dibungkus: tujuan di dalam kawasan dirutekan ke mulut jalan masuk dulu; driveTo() membawa kendaraan
   pemain masuk sampai jalur parkiran. */
const SCA=(()=>{const pk=named['Parkiran Sport Center'];if(!pk||!SPORT)return null;
  const kf=named['Kafetaria Gemerlap'],pj=named['Pijat Refleksi Mbok Sri'],ft=named['Lapangan Futsal'];
  /* lokal bangunan → dunia (sama dengan P() di GARAPRON) */
  const LWp=(b,lx,lz)=>{const f=b.ry||0,c=Math.cos(f),s=Math.sin(f);return[b.x+c*lx+s*lz,b.z-s*lx+c*lz]};
  const WALL=[],wall=(a,b)=>WALL.push([a[0],a[1],b[0],b[1]]);
  const hw=pk.w/2,hd=pk.d/2+.08,lz=pk.z+pk.d*.25,back=pk.z-hd,front=pk.z+hd;
  /* 1. pagar parkiran (pk.fence lokal, sudah berisi celah jalan masuk & gerbang futsal) */
  (pk.fence||[]).forEach(([x0,z0,x1,z1])=>wall(LWp(pk,x0,z0),LWp(pk,x1,z1)));
  /* 2. garis belakang parkiran ditutup penuh kecuali pintu kafetaria/pijat (celah sempit antar-bangunan ikut tertutup) */
  const doors=[];const pintu=(b,lebar)=>{if(!b)return;const a=Math.max(b.x-b.w/2,pk.x-hw)+.6,c=Math.min(b.x+b.w/2,pk.x+hw)-.6;if(c-a<.4)return;
    const x=Math.max(a,Math.min(c,b.x)),h=Math.min(lebar/2,(c-a)/2+.3);doors.push({b,x,x0:x-h,x1:x+h})};
  pintu(kf,kf?kf.w*.7:0);pintu(pj,1.4);doors.sort((a,c)=>a.x0-c.x0);
  {let cx=pk.x-hw;for(const d of doors){if(d.x0>cx)wall([cx,back],[d.x0,back]);cx=Math.max(cx,d.x1)}if(pk.x+hw>cx)wall([cx,back],[pk.x+hw,back])}
  /* 3. tembok kafetaria & pijat (belakang, kiri, kanan; depan = garis belakang parkiran / pintu) */
  [kf,pj].forEach(b=>{if(!b)return;const W2=b.w/2,D2=b.d/2,c=[LWp(b,-W2,-D2),LWp(b,W2,-D2),LWp(b,W2,D2),LWp(b,-W2,D2)];wall(c[0],c[1]);wall(c[1],c[2]);wall(c[3],c[0]);
    /* bagian depan yang menjorok keluar bentang parkiran juga ditutup */
    const d=doors.find(q=>q.b===b),fz=LWp(b,0,D2)[1];if(b.x-W2<pk.x-hw)wall([b.x-W2,fz],[pk.x-hw,fz]);if(b.x+W2>pk.x+hw)wall([pk.x+hw,fz],[b.x+W2,fz]);if(!d&&b.x-W2>=pk.x-hw&&b.x+W2<=pk.x+hw)wall(c[2],c[3])});
  /* 4. jaring futsal (sisi parkiran bercelah di ft.gz) + penutup lorong sempit antara pagar parkiran & jaring */
  let fGate=null;if(ft){const ex=ft.w/2+.25,ez=ft.d/2+.7,P=(x,z)=>LWp(ft,x,z);wall(P(-ex,-ez),P(ex,-ez));wall(P(ex,-ez),P(ex,ez));wall(P(ex,ez),P(-ex,ez));
    if(ft.gz!=null){wall(P(-ex,-ez),P(-ex,ft.gz-.7));wall(P(-ex,ft.gz+.7),P(-ex,ez));fGate=[P(-ex,ft.gz),ex]}else wall(P(-ex,-ez),P(-ex,ez));
    const fx=P(-ex,0)[0];if(fx>pk.x+hw&&fx-(pk.x+hw)<1.5){wall([pk.x+hw,front],[fx,front]);wall([pk.x+hw,back],[fx,back])}}
  /* 5. dua sisi jalan masuk (masuk hanya dari mulutnya di jalan raya) */
  const DX=SPORT.x;wall([DX-1.3,SPORT.z0],[DX-1.3,front]);wall([DX+1.3,SPORT.z0],[DX+1.3,front]);

  /* kotak kawasan (tanpa jalan masuk) untuk inside() & penolakan cepat */
  const bx=[1e9,1e9,-1e9,-1e9];WALL.forEach(([a,b,c,d])=>{bx[0]=Math.min(bx[0],a,c);bx[1]=Math.min(bx[1],b,d);bx[2]=Math.max(bx[2],a,c);bx[3]=Math.max(bx[3],b,d)});
  const ins=[1e9,1e9,-1e9,-1e9];[pk,kf,pj,ft].forEach(b=>{if(!b)return;const r=Math.hypot(b.w,b.d)/2;ins[0]=Math.min(ins[0],b.x-r);ins[1]=Math.min(ins[1],b.z-r);ins[2]=Math.max(ins[2],b.x+r);ins[3]=Math.max(ins[3],b.z+r)});
  const inside=(x,z)=>{for(const b of[pk,kf,pj])if(b&&Math.abs(x-b.x)<b.w/2+.1&&Math.abs(z-b.z)<b.d/2+.1)return true;
    if(ft){const ex=ft.w/2+.25,ez=ft.d/2+.7;if(Math.abs(x-ft.x)<ex&&Math.abs(z-ft.z)<ez)return true}return false};

  /* titik-titik jalan (graf visibilitas) */
  const N=[[DX,SPORT.z0+.5],[DX-3,SPORT.z0+.7],[DX+3,SPORT.z0+.7],[DX,(SPORT.z0+front)/2],[DX,front+.6],[DX,front-.5],
    [DX,lz],[pk.x-hw+.6,lz],[pk.x+hw-.6,lz]];
  doors.forEach(d=>{N.push([d.x,lz],[d.x,back+.5],[d.x,back-.6])});
  if(fGate){N.push([pk.x+hw-.5,fGate[0][1]],[fGate[0][0]+.6,fGate[0][1]])}
  {const m=1.2;N.push([bx[0]-m,bx[1]-m],[bx[2]+m,bx[1]-m],[bx[2]+m,bx[3]+m],[bx[0]-m,bx[3]+m])}

  const crs=(ax,az,bx2,bz,cx,cz)=>(bx2-ax)*(cz-az)-(bz-az)*(cx-ax);
  const hit=(a,b)=>{const lx=Math.min(a[0],b[0]),hx=Math.max(a[0],b[0]),lz2=Math.min(a[1],b[1]),hz=Math.max(a[1],b[1]);
    for(const[x0,z0,x1,z1]of WALL){if(Math.max(x0,x1)<lx||Math.min(x0,x1)>hx||Math.max(z0,z1)<lz2||Math.min(z0,z1)>hz)continue;
      const d1=crs(x0,z0,x1,z1,a[0],a[1]),d2=crs(x0,z0,x1,z1,b[0],b[1]),d3=crs(a[0],a[1],b[0],b[1],x0,z0),d4=crs(a[0],a[1],b[0],b[1],x1,z1);
      if(((d1>1e-6&&d2<-1e-6)||(d1<-1e-6&&d2>1e-6))&&((d3>1e-6&&d4<-1e-6)||(d3<-1e-6&&d4>1e-6)))return true}return false};
  const near=(a,b)=>!(Math.max(a[0],b[0])<bx[0]-.5||Math.min(a[0],b[0])>bx[2]+.5||Math.max(a[1],b[1])<bx[1]-.5||Math.min(a[1],b[1])>bx[3]+.5);
  const legal=(a,b)=>!near(a,b)||!hit(a,b);
  let VIS=N.map((p,i)=>N.map((q,j)=>i!==j&&legal(p,q)));
  /* jalur a→b lewat titik pintu; null kalau tidak ketemu */
  function cari(a,b){const n=N.length,A=n,Z=n+1,P=[...N,a,b],vis=(i,j)=>i<n&&j<n?VIS[i][j]:legal(P[i],P[j]);
    const dist=new Array(n+2).fill(1e9),prev=new Array(n+2).fill(-1),done=new Array(n+2).fill(false);dist[A]=0;
    for(;;){let u=-1;for(let i=0;i<n+2;i++)if(!done[i]&&dist[i]<1e9&&(u<0||dist[i]<dist[u]))u=i;if(u<0||u===Z)break;done[u]=true;if(u===Z)break;
      for(let v=0;v<n+2;v++){if(done[v]||v===A||!vis(u,v))continue;const nd=dist[u]+Math.hypot(P[u][0]-P[v][0],P[u][1]-P[v][1]);if(nd<dist[v]){dist[v]=nd;prev[v]=u}}}
    if(dist[Z]>=1e9)return null;const out=[];for(let v=prev[Z];v!==A&&v>=0;v=prev[v])out.unshift(P[v]);return out}
  function fix(pts){if(!pts||pts.length<2)return pts;let ch=false;const out=[pts[0]];
    for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];if(!legal(a,b)){const m=cari(a,b);if(m){out.push(...m);ch=true}}out.push(b)}return ch?out:pts}
  /* jalur keluar kendaraan dari petak parkir (meniru stepSportCars): mundur ke jalur, menyusuri jalur, keluar jalan masuk */
  const keluar=(x,z)=>{const sg=Math.sign(DX-x)||1,P=[[x,z]];if(Math.abs(x-DX)>1.6)P.push([x,lz-.6],[x+sg*1.3,lz],[DX-sg*1.3,lz]);else P.push([x,lz]);P.push([DX,front-.4],[DX,front+.8],[DX,SPORT.z0+.3]);return P};
  /* jalur di dalam kawasan a→b: lurus kalau tidak menembus dinding, kalau tidak lewat titik pintu terpendek */
  const jalur=(a,b)=>{if(legal(a,b))return[a,b];const m=cari(a,b);return m?[a,...m,b]:[a,b]};
  /* titik berhenti kendaraan pemain: di jalur parkiran, sejajar tujuan (ujung jalur dekat gerbang futsal untuk futsal) */
  const henti=(x,z)=>[Math.max(pk.x-hw+1.2,Math.min(pk.x+hw-1.2,x)),lz];
  /* tujuan "depan Lapangan Futsal" (doBuilding: depan + 1,4) ada di luar jaring → dialihkan ke dalam gerbang futsal */
  const alih=(x,z)=>{if(ft&&fGate&&!ft.ry){const ex=ft.w/2+.25,ez=ft.d/2+.7,dx=x-ft.x,dz=z-ft.z;if(Math.abs(dx)<ex+.5&&dz>ez-.1&&dz<ez+2.5)return[fGate[0][0]+1,fGate[0][1]]}return[x,z]};
  /* 120-sport-center.js mengganti dinding & titik jalan sesuai kawasan baru */
  const atur=(W,T)=>{WALL.length=N.length=0;WALL.push(...W);N.push(...T);bx[0]=bx[1]=1e9;bx[2]=bx[3]=-1e9;W.forEach(([a,b,c,d])=>{bx[0]=Math.min(bx[0],a,c);bx[1]=Math.min(bx[1],b,d);bx[2]=Math.max(bx[2],a,c);bx[3]=Math.max(bx[3],b,d)});VIS=N.map((p,i)=>N.map((q,j)=>i!==j&&legal(p,q)))};
  return{WALL,atur,inside,legal,fix,keluar,jalur,henti,alih,mulut:[DX,SPORT.z0+.8],lz}})();

if(SCA){
  /* semua gerakan lewat mover(): potongan yang menembus dinding kawasan dibelokkan lewat pintu */
  const mover0=mover;mover=function(o,pts,...r){return mover0(o,SCA.fix(pts),...r)};
  /* route(): tujuan/asal di dalam kawasan selalu lewat mulut jalan masuk (jalan raya → jalan masuk → parkiran → pintu),
     bukan lewat "jalan terdekat" yang bisa saja jalan di belakang kawasan (penyebab jalan zig-zag/linglung). */
  const bersih=P=>{const o=[P[0]];for(const p of P){const q=o[o.length-1];if(Math.hypot(p[0]-q[0],p[1]-q[1])>.05)o.push(p)}return o};
  let tahan=null; /* titik berhenti kendaraan pemain yang sedang dituju (lihat driveTo) */
  const route0=route;route=function(x0,z0,x1,z1){const ai=SCA.inside(x0,z0),bi=SCA.inside(x1,z1),M=SCA.mulut;let P;
    if(!ai&&!bi)P=route0(x0,z0,x1,z1);
    else if(ai&&bi)P=SCA.jalur([x0,z0],[x1,z1]);
    else if(bi)P=bersih([...route0(x0,z0,M[0],M[1]),...SCA.jalur(M,[x1,z1]).slice(1)]);
    else{const K=SCA.mulutKeluar||M;P=bersih([...SCA.jalur([x0,z0],K),...route0(K[0],K[1],x1,z1).slice(1)])}
    /* driveTo membuang titik terakhir (tujuan pejalan kaki); untuk kendaraan yang masuk parkiran titik berhenti harus tetap ada */
    if(tahan&&x1===tahan[0]&&z1===tahan[1]){tahan=null;P.push(P[P.length-1].slice())}return P};
  /* pemain berkendara ke tempat di dalam kawasan: kendaraan ikut masuk lewat jalan masuk, berhenti di jalur parkiran
     dekat tujuan, lalu pemain turun dan berjalan pendek ke pintu. */
  const walkTo0=walkTo;walkTo=function(x,z,done,force){[x,z]=SCA.alih(x,z);return walkTo0(x,z,done,force)};
  const driveTo0=driveTo;driveTo=function(x,z,done){[x,z]=SCA.alih(x,z);
    if(SCA.inside(x,z)){const[sx,sz]=SCA.henti(x,z);tahan=[sx,sz];return driveTo0(sx,sz,()=>walkFoot(x,z,done,true))}
    tahan=null;return driveTo0(x,z,done)};
}
