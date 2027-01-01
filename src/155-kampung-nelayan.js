/* Mafia: Kota Kecil — Kampung Nelayan Tanjung Sari (belakang RSUD, samping Terminal Bus): Rumah Nelayan 13-22, Usaha Ikan Asin, gapura, gang aspal, dermaga & 2 perahu.
   Model: model/{rumah-nelayan-13..22,usaha-ikan-asin,halaman-kampung-nelayan,perahu-kampung-1,perahu-kampung-2}.glb; pemasang gedung = 96 (KDP), halaman = 89 (glbPasang), tanah = bahan 115 (KBW).
   Mulut gang di jalan depan terminal/RSUD (trotoar dibuka lewat TRO.celah, 133). Batu pantai di dermaga dilewati di 02, Taman Pemulihan RSUD dilepas di 99.
   Gedung ditambahkan ke B sesudah daftar dasar; B0 (12) ikut ditambah supaya pemilik & status tersimpan. */
{const PI=Math.PI,H=PI/2,TN=-.036,KNL=window.KNL={org:[],prh:[],t:0},baju=(shirt,pants='#2f3440')=>({shirt,pants,type:.45}),halus=/tulisan|tinta|bunga|lampu|karpet|kertas|ubin|terakota|air|marka/,C={},DD=y=>TN+y-.12;
const RM=[[13,[35.6,72.66,0],-0.55,2.4,-1.02,0.68,[[1.4,0.12],[1.565,0.06]],0],[14,[38.85,72.66,0],0.62,2.7,-2.3,0.68,[[1.4,0.12],[1.565,0.06]],1],[15,[41.7,70.2,1.5708],0.5,2.1,-1.02,0.68,[[1.4,0.12],[1.565,0.06]],0],[16,[42.02,72.68,0],0.48,2.2,-0.88,0.68,[[1.4,0.12],[1.565,0.06]],0],[17,[46.36,70.25,-1.5708],-0.55,2.3,-1.02,0.68,[[1.4,0.42],[1.565,0.315],[1.73,0.21],[1.895,0.105]],0],[18,[46.36,73.06,-1.5708],0.52,2.1,-1.02,0.68,[[1.4,0.42],[1.565,0.315],[1.73,0.21],[1.895,0.105]],0],[19,[46.36,76.85,-1.5708],0.52,2.35,-1.02,0.68,[[1.4,0.42],[1.565,0.315],[1.73,0.21],[1.895,0.105]],0],[20,[35.75,77.36,3.1416],0.55,2.4,-1.02,0.68,[[1.4,0.42],[1.565,0.315],[1.73,0.21],[1.895,0.105]],0],[21,[38.85,77.36,3.1416],-0.55,2.4,-1.02,0.68,[[1.4,0.42],[1.565,0.315],[1.73,0.21],[1.895,0.105]],0],[22,[41.8,77.36,3.1416],0.5,2.3,-1.02,0.68,[[1.4,0.42],[1.565,0.315],[1.73,0.21],[1.895,0.105]],0]],LP=[[33.28,70.6,-1.5708],[37.15,74.08,0],[40.58,74.08,0],[43.25,76.05,1.5708],[44.56,71.84,-1.5708],[33.28,75.56,3.1416]];
const K=[[31.95,69.1],[47.3,69.1],[47.55,72],[47.4,75],[47.7,78],[47.95,81],[47.9,84.5],[44,85],[40,84.8],[39.4,82.4],[38.9,80.1],[33,79.4],[31.95,77.8]];
const dalam=(x,z)=>{let r=false;for(let i=0,j=K.length-1;i<K.length;j=i++){const a=K[i],b=K[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])r=!r}return r},gang=(x,z)=>x>31.85&&x<33.15&&z>63.2&&z<75.4||z>74.25&&z<75.4&&x>31.85&&x<44.45||x>43.35&&x<44.45&&z>69.2&&z<80.75,wil=(x,z)=>dalam(x,z)||gang(x,z);KNL.dalam=wil;
const luarY=(x,z)=>gang(x,z)?.012:dalam(x,z)?TN+.01:.04;
/* ---------- jalur jalan kaki: mulut gang → gang → rumah ---------- */
const GM=[visRoad([32.3,63.5]),[32.3,63.5],[32.3,65],[32.48,69.2],[32.5,74.3]],bersih=L=>L.filter((p,i)=>!i||Math.hypot(p[0]-L[i-1][0],p[1]-L[i-1][1])>.06);
const keRumah=(x,z,ry)=>{const o=(Math.random()-.5)*.34;return Math.abs(Math.sin(ry))<.5?[...GM,[32.8,74.83+o],[x,74.83+o]]:[...GM,[32.8,74.83+o],[43.9+o,74.83+o],[43.9+o,z]]};
const KT=[['Ikannya baru turun, Mak!','Assalamualaikum!'],['Laut lagi tenang','Jalanya sudah kering?'],['Permisi, Bu','Kopi dulu, Pak'],['Besok melaut jam berapa?','Anginnya kencang'],['Numpang teduh ya','Udangnya masih ada?']],W1=['#c9a13a','#4a6a9a','#b04a6a','#3f7a4f','#8f62c4','#d9734a','#2f8073','#2f80c4','#b5653a','#5f7f3a'];
RM.forEach(([no,p,dx,W,zb,zf,h,l2],i)=>{const n='Rumah Nelayan '+no,s=Math.sign(dx),y0=h[0][1],hw=W/2,M=[[dx,h[h.length-1][0]+.35],[dx,1.25],[dx,zf-.1],[dx*.8,zf-.45]],jx=-s*(hw-.5);
 C[n]={f:'rumah-nelayan-'+no,p,w:W,d:zf-zb,R:[W+.1,zf-zb+.1],Rz:(zf+zb)/2,top:l2?4.6:2.9,eng:[dx,.3,zf-.02],muka:M,kolam:[[0,y0+.03,1,W-.3,.8],[dx,.03,2.1,1.6,1.1]],jaga:[0,24],lt:y0,lx:hw,h:[],
  pijak:(x,z)=>{if(Math.abs(x)<hw&&z>zb-.1)for(const[q,y]of h)if(z<q)return TN+y;const q=LW(KDP.A[n].b,x,z);return luarY(q[0],q[1])},
  tetap:i%2?[]:[[jx-s*.08,zf+.2,DD(y0),1,baju(W1[(i+4)%10])]],
  tamu:[{y:TN+y0,max:1,R:2.5,every:[14,40],stay:[25,75],when:()=>inH(5,22.6),spawn:()=>person(baju(W1[i])),say:()=>KT[i%5],spots:()=>[{x:dx*.8,z:-.25,ry:PI}],path:(b,sp)=>{const q=LW(b,dx,M[0][1]);return bersih([...keRumah(q[0],q[1],p[2]),...M.map(a=>LW(b,a[0],a[1])),LW(b,sp.x,sp.z)])}}]}});
/* usaha ikan asin: penjual di balik meja, pembeli di depan, pembeli lain melihat jemuran */
const UI='Usaha Ikan Asin';C[UI]={f:'usaha-ikan-asin',p:[41.55,82.3,H],w:2.5,d:1.65,R:[2.6,1.75],Rz:0,top:2.4,muka:[[-.45,1.95],[-.45,1.6],[-.45,1.3]],kolam:[[0,.12,0,2.2,1.3],[0,.03,1.5,2.6,1.2]],jaga:[6,18],lt:.1,lx:1.25,h:[],pijak:(x,z)=>{if(Math.abs(x)<1.3&&z<.86&&z>-.95)return TN+.1;const q=LW(KDP.A[UI].b,x,z);return luarY(q[0],q[1])},tetap:[[-.5,.1,TN+.1,0,baju('#d9a53a')]],
 tamu:[[[-.45,1.2],[[43.9,80.9]],['Ikan asin sekilo, Bu','Yang jambal masih?','Wangi bener, jadi lapar']],[[-1.0,2.25],[[43.9,80.9]],['Ini sudah kering?','Jemur berapa hari, Pak?','Bungkus buat oleh-oleh ya']]].map(([q,L,kt])=>({y:TN+.01,max:1,R:2.5,every:[9,22],stay:[14,32],when:()=>inH(6,17.6),say:()=>kt,spots:()=>[{x:q[0],z:q[1],ry:PI}],path:(b,sp)=>bersih([...GM,[32.8,74.83],[43.9,74.83],...L,LW(b,q[0],Math.max(1.75,q[1]+.2)),LW(b,sp.x,sp.z)])}))};
KNL.C=C;
/* ---------- tanah ---------- */
{const P=[];K.forEach((a,i)=>{const b=K[(i+1)%K.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/.35),ls=i===0||i===K.length-1;for(let k=0;k<n;k++){const t=k/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,w=ls?0:Math.sin(x*1.7+z*.9)*.2+Math.sin(z*2.9-x)*.12;P.push(new THREE.Vector2(x+(b[1]-a[1])/L*w,z-(b[0]-a[0])/L*w))}});
 const g=new THREE.ShapeGeometry(new THREE.Shape(P)),p=g.attributes.position,n=p.count,u=new Float32Array(n*2),N=new Float32Array(n*3);for(let i=0;i<n;i++){const x=p.getX(i),z=p.getY(i);p.setXYZ(i,x,0,z);u[i*2]=x/4;u[i*2+1]=z/4;N[i*3+1]=1}
 g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setAttribute('normal',new THREE.BufferAttribute(N,3));const q=g.index.array;for(let i=0;i<q.length;i+=3){const t=q[i];q[i]=q[i+1];q[i+1]=t}
 const m=KNL.tanah=new THREE.Mesh(g,window.KBW&&KBW.tanah?KBW.tanah.material:M('#b08f63'));m.position.y=-.037;m.receiveShadow=true;m.raycast=()=>{};m.userData.keep=m.userData.noink=1;m.name='tanah_kampung_nelayan';world.add(m);for(let x=31.5;x<48.5;x+=.5)for(let z=68.5;z<85.5;z+=.5)if(dalam(x,z))DIRT.add(Math.round(x/.5)+','+Math.round(z/.5))}
/* rumput, bunga, pohon di dalam kampung disapu */
{const O=new THREE.Matrix4().makeScale(0,0,0),m=new THREE.Matrix4(),v=new THREE.Vector3(),kena=(x,z)=>wil(x,z)||x>47.2&&x<53.5&&z>74&&z<75.8,sapu=()=>{const L=new Set();if(typeof GRASS!=='undefined')for(const k of['tufts','ferns','flowers'])if(GRASS[k])L.add(GRASS[k]);world.traverse(o=>{if(o.isInstancedMesh&&o.geometry.type==='ConeGeometry')L.add(o)});
  for(const im of L){im.updateWorldMatrix(true,false);let ch=0;for(let i=0;i<im.count;i++){im.getMatrixAt(i,m);v.setFromMatrixPosition(m).applyMatrix4(im.matrixWorld);if(v.y<1.2&&kena(v.x,v.z)){im.setMatrixAt(i,O);ch=1}}if(ch)im.instanceMatrix.needsUpdate=true}};KNL.sapu=sapu;kmbTebang(kena);sapu();wait(3,sapu)}
/* ---------- bangunan ---------- */
const cari=n=>named[n]||B.find(b=>b.name===n&&!b.gone);
const lengkap=b=>{const c=C[b.name],A=KDP.A[b.name];if(!A||!A.m||!b.g||b.gone)return;A.m.position.y=TN-b.g.position.y;
 {const i=RECTS.indexOf(b.R),q=LW(b,0,c.Rz||0);if(i>=0)RECTS.splice(i,1);b.R=mkRect(q[0],q[1],c.R[0],c.R[1],b.ry||0);RECTS.push(b.R)}
 for(let i=TWINK.length-1;i>=0;i--){const o=TWINK[i].m;for(let p=o;p;p=p.parent)if(p===b.g){o.parent.remove(o);TWINK.splice(i,1);break}}};
const daftar=(kind,n)=>{const c=C[n],b=addBuilding(kind,n,c.p[0],c.p[1],c.w,c.d,c.p[2],'Warga');b.newB=0;b.sendiri=1;const i=B.indexOf(b);B0[i]={kind:b.kind,name:b.name,owner:b.owner,status:b.status};for(let k=VIS.length-1;k>=0;k--)if(VIS[k].b===b){for(const q of VIS[k].ppl)if(q.p)world.remove(q.p);VIS.splice(k,1)}return b};
for(const n in C){Object.assign(C[n],{jauh:14,dalam:1,halus});KMB.nm.add(n);daftar(n===UI?'lapak':'kum',n);KDP.C[n]=C[n];glbMuat(C[n].f+'.glb',sc=>{KDP.A[n]={sc};const b=cari(n);if(!b){console.warn('[kampung nelayan] tak ada',n);return}kdpPasang(b);lengkap(b)})}
{const b0=build;build=function(b){const r=b0.apply(this,arguments);if(b&&C[b.name])try{lengkap(b)}catch(e){console.warn('[kampung nelayan]',b.name,e)}return r}}
/* simpanan lama: bangunan tambahan pemain (pabrik) yang nomor urutnya kini dipakai rumah kampung digeser ke belakang */
{const s0=saveInfo;saveInfo=function(){const d=s0.apply(this,arguments);if(d&&d.B){let k=B.length;for(const o of d.B)if(o.add&&B[o.i]&&B[o.i].name!==o.name)o.i=k++}return d}}
/* warga kota tidak diberi alamat di sini: penghuni kampung berjalan sendiri lewat gang (tamu di atas) */
{const s0=setHome;setHome=function(a){let r;for(let i=0;i<12;i++){r=s0.apply(this,arguments);if(!a.door||!dalam(a.door[0],a.door[1]))break}return r}}
/* ---------- halaman, gang, lampu ---------- */
glbMuat('halaman-kampung-nelayan.glb',sc=>{const X=38,Z=74,m=KNL.m=new THREE.Group();m.userData.keep=1;m.position.set(X,TN,Z);sc.updateMatrixWorld(true);
 sc.traverse(o=>{if(!o.isMesh||glbSimpul(o,sc)!=='Aspal')return;const a=new THREE.Mesh(o.geometry.clone(),M2('#7b766f'));a.position.set(X,0,Z);a.receiveShadow=true;a.raycast=()=>{};a.userData.keep=a.userData.noink=1;world.add(a)});
 glbPasang(sc,m,(cari('Rumah Nelayan 13')||{}).id,halus);world.add(m);for(const[x,z,r]of LP)kolamCahaya(m,x+Math.sin(r)*.3-X,.05,z+Math.cos(r)*.3-Z,2.8,2.8);kolamCahaya(m,32.3-X,.05,64.4-Z,1.6,2);
 for(const[x,z,w,d]of[[45.2,81.3,1.1,5.05],[47,81.3,1.1,5.05],[43.75,84.05,1.6,.4],[41.35,84.2,1.9,.6],[40.25,83.6,.45,.75],[44.1,82.35,.7,1.1],[42.9,80.97,.7,.4],[41.75,79.75,2,.6]])RECTS.push(mkRect(x,z,w,d,0))});
/* pekerja jemuran: berdiri di sisi rak, membalik ikan */
for(const[x,z,ry,c,a,b]of[[45.2,79.61,0,'#2f80c4',6,17.5],[47,80.73,PI,'#d9734a',7,16.5],[45.2,82.97,0,'#8f62c4',6.5,17]]){const p=person(baju(c));p.position.set(x,TN+.01,z);p.rotation.y=ry;world.add(p);KNL.org.push({p,jam:()=>inH(a,b),f:Math.random()*6})}
/* ---------- perahu tertambat ---------- */
for(const[n,x,z,ry]of[['perahu-kampung-1',50.35,73.7,1.5],['perahu-kampung-2',50.6,75.95,1.64]])glbMuat(n+'.glb',sc=>{const g=new THREE.Group(),m=new THREE.Group();g.userData.keep=m.userData.keep=1;g.position.set(x,-.1,z);g.rotation.order='YXZ';g.rotation.y=ry;g.add(m);glbPasang(sc,m,0,halus);world.add(g);KNL.prh.push(g)});
const tik=()=>{const jauh=Math.hypot(cam.t.x-44,cam.t.z-76)>45+cam.dist;
 if(!jauh)for(const b of KNL.prh){const P=b.position,s=Math.sin(b.rotation.y),c=Math.cos(b.rotation.y),d=waveY(P.x+s*.8,P.z+c*.8),e=waveY(P.x-s*.8,P.z-c*.8),k=waveY(P.x+c*.3,P.z-s*.3),r=waveY(P.x-c*.3,P.z+s*.3);P.y=Math.min(.12,(d+e+k+r)/4+KNL.naik);b.rotation.x=-Math.atan2(d-e,1.6)*.45;b.rotation.z=Math.atan2(k-r,.6)*.25}
 if(!jauh)for(const o of KNL.org){const L=o.p.userData.limbs;if(L&&o.p.visible){L.aL.rotation.x=-.95+Math.sin(T*2.1+o.f)*.22;L.aR.rotation.x=-.95+Math.sin(T*2.6+o.f+1)*.28}}
 if(T<KNL.t)return;KNL.t=T+.5;const hujan=RAIN.on&&RAIN.k>.3;for(const o of KNL.org)TAMPAK(o.p,!hujan&&o.jam())};
KNL.naik=-.07;/* lambung terendam .07 */{let err=0;tween(1e12,()=>{try{tik()}catch(e){if(!err){err=1;console.warn('[kampung nelayan] tik',e)}}})}}
if(window.CATULANG)CATULANG();
