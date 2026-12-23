/* Mafia: Kota Kecil — Komplek Masjid Agung (masjid, Kantor Koran, Fotokopi, Cafe Lontar + taman tepi kali & parkiran motor),
   Komplek Bank Tanjung & Pegadaian (+ ATM, celengan ayam, mobil uang), Warnet Gamer 2 lantai (lantai 2 = markas buzzer, tanpa papan nama).
   Memakai pemasang 96 (KDP): isi KDP.C/KDP.A ditambah di sini; letak & jalur = lokal gedung (depan +z).
   - Salat: jemaah masuk, berbaris di saf, lalu bergerak bersama (berdiri, rukuk, sujud, duduk) mengikuti imam.
   - Warnet: V.c.atas = tamu lantai 2, naik tangga besi luar lalu lewat PintuAtas (C.pijak memberi ketinggian).
   - Putaran pengunjung lama (09/10) untuk gedung-gedung ini dimatikan: dulu mereka menghilang di depan pintu. */
const KMB={nm:new Set(),motor:[],t:0};
{const baju=(shirt,pants='#2f3440')=>({shirt,pants,type:.45}),PI=Math.PI,H=PI/2,sekali=f=>{let r;return()=>r||(r=f())};
const saf=sekali(()=>{const r=[];for(let k=0;k<4;k++)for(let i=0;i<7;i++){const x=-1.5+i*.5,z=.52-k*.56;r.push({x,z,ry:PI,lewat:[[0,.7],[0,z+.27],[x,z+.27]]})}return r});
const meja=(L,z0=0)=>L.flatMap(([x,z,lw])=>[-1,1].map(s=>({x:x+s*.36,z,ry:-s*H,lewat:lw(s)})));
const C={
 'Masjid Agung':{f:'masjid',p:[16.9,34.8,2.462],w:4.2,d:3.8,R:[5.1,4.2],top:6,eng:[0,.52,1],lt:.3,lx:2.2,h:[[1.98,.3],[2.12,.3],[2.26,.2],[2.4,.1]],muka:[[-.6,3.3],[0,2.9],[0,1.6],[0,.8]],kolam:[[0,.34,1.5,3.6,1.1],[0,.13,3,4.4,2]],
  tetap:[[0,-1.42,.32,0,baju('#f3f1e6','#e9e4d2'),PI]],jaga:()=>sholat(),
  tamu:[{salat:1,spots:saf,y:.32,every:[.5,1.4],max:()=>isJumat()&&inH(11.9,12.8)?26:14,when:()=>sholat(),until:()=>!sholat(),R:22,say:()=>['Assalamualaikum','Ayo salat dulu','Luruskan saf','Jangan telat!']}]},
 'Kantor Koran Kabar Tanjung':{f:'koran',p:[11.2,29.75,PI],w:3.2,d:2.2,R:[3.4,2.5],top:4.8,eng:[0,.42,.97],lt:.16,lx:1.65,h:[[1.06,.16],[1.33,.08]],muka:[[-.8,1.75],[0,1.6],[0,1.2],[0,.72]],kolam:[[0,.13,1.7,3,1.3]],
  tetap:[[0,-.28,.02,1,baju('#b52f31')],[1,-.05,.18,0,baju('#33689a'),PI]],jaga:[6,22],
  tamu:[{seats:sekali(()=>[{x:-1.12,z:-.82,ry:0,lewat:[[-.6,.6],[-.64,-.82]]},{x:-1.12,z:.1,ry:0,lewat:[[-.6,.6],[-.64,.1]]}]),y:.02,max:2,every:[6,14],when:()=>inH(6,21),stay:[50,110],spawn:()=>{const p=person(baju('#a8905c'));if(typeof kgNpcGanti==='function')kgNpcGanti(p,p.userData.female?'wartawati':'wartawan');return p},say:()=>['Deadline jam lima!','Narasumbernya kabur…','Judulnya kurang greget','Kopi mana kopi?']},
   {spots:()=>[{x:.2,z:.42,ry:PI,lewat:[[.1,.6]]}],max:1,every:[9,20],when:()=>inH(7,20),stay:[14,30],say:()=>['Mau pasang iklan','Beli koran hari ini','Mau lapor jalan rusak']}]},
 'Fotokopi & ATK Sinar':{f:'fotokopi',p:[7.3,29.5,PI],w:2.6,d:1.9,R:[2.8,2.2],top:3,dalam:1,eng:[.72,.36,.87],lt:.12,lx:1.35,h:[[.96,.12],[1.2,.06]],muka:[[1.1,1.65],[.72,1.5],[.72,1.1],[.72,.6]],kolam:[[0,.13,1.5,2.6,1.2]],
  tetap:[[-.6,-.36,.14,0,baju('#2f80c4')]],jaga:[7,21],
  tamu:[{spots:()=>[{x:-.1,z:.3,ry:PI,lewat:[[.5,.42]]},{x:-.75,z:.3,ry:PI,lewat:[[.4,.5]]},{x:.62,z:-.3,ry:H,lewat:[[.72,.2]]}],max:3,every:[4,10],when:()=>inH(7,20.5),stay:[14,32],say:()=>['Fotokopi KTP dua lembar','Jilid skripsi, Mas','Pulpen satu','Print warna berapa?']}]},
 'Cafe Lontar':{f:'cafe-lontar',p:[9.75,32.95,2.779],w:3,d:1.9,R:[3.1,2.4],top:3.2,dalam:1,lt:.16,lx:1.5,h:[[1,.16],[1.2,.08]],muka:[[.3,1.5],[0,1.25],[0,.8]],kolam:[[0,.2,0,2.6,1.6],[0,.2,-1.55,3,1.2]],
  tetap:[[-.78,-.94,.18,0,baju('#6b4425')]],jaga:[8,23.5],
  tamu:[{seats:sekali(()=>meja([[.82,.3,s=>s<0?[[.1,.3]]:[[.1,0],[1.18,0]]],[-.78,.3,s=>s>0?[[0,.3]]:[[0,0],[-1.14,0]]],[.85,-.62,s=>s<0?[[.15,-.62]]:[[.15,-.2],[1.21,-.2]]],[0,-1.55,s=>[[.15,-.3],[.15,-1.15],[s*.36,-1.15]]],[-1,-1.55,s=>[[.15,-.3],[.15,-1.15],[-1+s*.36,-1.15]]],[1,-1.55,s=>[[.15,-.3],[.15,-1.15],[1+s*.36,-1.15]]]])),y:.05,max:()=>inH(15,22)?9:5,every:[3,8],when:()=>inH(8,23),stay:[35,85],say:()=>['Es kopi lontar satu','Pemandangannya adem','Wifi-nya apa, Mas?','Nugas dulu','Kalinya bersih ya sekarang']}]},
 'Bank Tanjung':{f:'bank',p:[-2.9,30.75,PI],w:3.4,d:3.2,R:[3.6,3.3],top:3.7,eng:[0,.5,.97],lt:.3,lx:1.7,h:[[1.68,.3],[1.81,.3],[1.94,.2],[2.07,.1]],muka:[[-.7,2.55],[0,2.35],[0,1.5],[0,.75]],kolam:[[0,.34,1.35,3,.9],[0,.13,2.5,3.6,1.4]],
  tetap:[[-1.05,-.8,.32,0,baju('#25407a')],[-.25,-.8,.32,0,baju('#b04a6a')],[.55,-.8,.32,0,baju('#25407a')],[.75,.78,.32,0,baju('#2c3a55')]],jaga:[7.5,15.5],
  tamu:[{spots:()=>[{x:-1.05,z:-.08,ry:PI,lewat:[[-.25,.6],[-.95,.3]]},{x:-.25,z:-.08,ry:PI,lewat:[[-.25,.6]]},{x:.55,z:-.08,ry:PI,lewat:[[.4,.5]]}],max:3,every:[3,7],when:()=>inH(8,15),stay:[14,30],R:18,say:()=>['Antre lama banget','Mau setor tunai','Transfer ke kampung','Ambil gaji bulanan']},
   {seats:sekali(()=>[-1,1].flatMap(s=>[.0,.32,.64].map(z=>({x:s*1.42,z,ry:-s*H,lewat:[[0,.62],[s*1.05,z*.4+.3]]})))),y:.16,max:3,every:[7,15],when:()=>inH(8,14.8),stay:[25,55],say:()=>['Nomor berapa sekarang?','Mau buka rekening']},
   {luar:1,spots:()=>[{x:2.36,z:-.15,ry:PI},{x:2.94,z:-.15,ry:PI}],y:.12,max:2,every:[10,24],stay:[10,20],path:(b,sp)=>{const M=[[3.72,2.6],[3.72,.7],[sp.x,.4],[sp.x,sp.z]].map(q=>LW(b,q[0],q[1]));return[visRoad(M[0]),...M]},say:()=>['Saldo tinggal segini…','PIN-nya apa ya','Tarik seratus ribu']}]},
 'Pegadaian Tanjung Sari':{f:'pegadaian',p:[.75,30.5,PI],w:2.7,d:2,R:[2.9,2.4],top:2.9,eng:[0,.42,.97],lt:.16,lx:1.4,h:[[1.06,.16],[1.32,.08]],muka:[[.6,1.9],[0,1.7],[0,1.15],[0,.65]],kolam:[[0,.13,1.6,2.8,1.2]],
  tetap:[[-.75,-.6,.18,0,baju('#2f9e6b')],[.1,-.6,.18,0,baju('#2f9e6b')]],jaga:[7.5,16.5],
  tamu:[{spots:()=>[{x:-.7,z:.12,ry:PI,lewat:[[-.4,.4]]},{x:.1,z:.12,ry:PI,lewat:[[.05,.4]]}],max:2,every:[5,11],when:()=>inH(8,16),stay:[14,30],say:()=>['Mau gadai emas, Pak','Tebus BPKB motor','Taksir cincin ini dong','Buat bayar sekolah anak']},
   {seats:sekali(()=>[{x:-1.1,z:.1,ry:H,lewat:[[-.5,.5]]},{x:-1.1,z:.46,ry:H,lewat:[[-.5,.55]]},{x:1.1,z:.25,ry:-H,lewat:[[.6,.45]]},{x:1.1,z:.61,ry:-H,lewat:[[.6,.6]]}]),y:.02,max:2,every:[9,20],when:()=>inH(8,15.5),stay:[25,50],say:()=>['Semoga taksirannya tinggi','Antre dulu']}]},
 'Warnet Gamer (markas buzzer)':{f:'warnet',p:[19.9,58.2,1.54],w:3.3,d:2,R:[3.5,2.4],top:4.6,eng:[.3,.4,.97],lt:.14,lx:1.7,h:[[1.05,.14],[1.29,.07]],muka:[[.9,1.55],[.3,1.45],[.3,1.1],[.3,.6]],kolam:[[.3,.13,1.5,2.6,1.2]],
  pijak:(x,z,V)=>{if(!V||!V.c.atas)return null;if(x<-1.0)return z>1.05?.04:z>-.5?.1+(1.05-z)/1.55*1.62:1.72;return z<1.1?1.73:.04},
  tetap:[[.3,-.86,.16,0,baju('#d9a23a')],[.4,.72,1.57,1,baju('#3a3f4a'),PI],[.9,.72,1.57,1,baju('#7b3f55'),PI],[.9,-.3,1.57,1,baju('#2c5f7a')],[.72,-.78,1.73,0,baju('#25262e','#1f2026'),-.3]],jaga:[0,24],
  tamu:[{seats:sekali(()=>[-.68,-.08,.52].flatMap((z,i)=>[{x:-.39,z,ry:-H,lewat:i?[[.1,z]]:[[.1,.1],[-.12,-.35]]},{x:.99,z,ry:H,lewat:i?[[.5,z]]:[[.5,.1],[.72,-.35]]}])),y:0,max:()=>inH(13,24)?6:3,every:[3,8],stay:[50,120],say:()=>['Push rank!','Lag nih, Bang!','Tambah sejam','Mie rebus satu','GG gampang']},
   {atas:1,seats:sekali(()=>[{x:-.1,z:.72,ry:PI,lewat:[[-.7,-.5],[-.72,.72]]},{x:-.1,z:-.3,ry:0,lewat:[[-.5,-.5]]},{x:.4,z:-.3,ry:0,lewat:[[-.5,-.6],[.35,-.62]]}]),y:1.57,max:3,every:[8,18],stay:[60,130],spawn:()=>person({type:.55}),
    path:(b,sp)=>{const M=[[-.9,1.6],[-1.36,1.4],[-1.36,1.0],[-1.36,-.5],[-1.36,-.78],[-.75,-.78],...sp.lewat,[sp.x,sp.z]].map(q=>LW(b,q[0],q[1]));return[visRoad(M[0]),...M]},say:()=>['Naikkan tagarnya','Akun nomor 37 diblokir','Order baru masuk','Jangan berisik']}]}};
const GLB=[];for(const n in C){C[n].jauh=4;C[n].halus=/tulisan|tinta|bunga|lampu|karpet|kertas|ubin|terakota|air|marka/;KDP.C[n]=C[n];KMB.nm.add(n);GLB.push(n)}
for(const n of GLB)glbMuat(C[n].f+'.glb',sc=>{KDP.A[n]={sc};const b=named[n]||B.find(b=>b.name===n&&!b.gone);if(!b){console.warn('[komplek 98] tak ada',n);return}if(b.bankDoor)b.bankDoor=null;kdpPasang(b)})}
{const b0=build;build=function(b){const r=b0.apply(this,arguments);if(b&&KMB.nm.has(b.name)&&b.bankDoor)b.bankDoor=null;return r}}
/* ---------- halaman: taman, jalan aspal, parkiran ---------- */
function kmbHalaman(sc,ox,oz,bid){const m=new THREE.Group();m.userData.keep=1;m.position.set(ox,.02,oz);sc.updateMatrixWorld(true);
  sc.traverse(o=>{if(!o.isMesh||glbSimpul(o,sc)!=='Aspal')return;const q=o.geometry.clone(),p=q.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,0);const a=new THREE.Mesh(q,M2('#7b766f'));a.position.set(ox,.031,oz);a.receiveShadow=true;a.raycast=()=>{};a.userData.keep=a.userData.noink=1;world.add(a)});
  glbPasang(sc,m,bid,/tulisan|tinta|bunga|lampu|karpet|kertas|ubin|terakota|air|marka/);world.add(m);return m}
function kmbTebang(f){const ks=new Set();for(const r of TREES)if(!r.dead&&f(r.x,r.z)){r.dead=1;ks.add(r.k)}ks.forEach(c=>treeChunk(c))}
const kmbId=n=>(named[n]||B.find(b=>b.name===n)||{}).id;
glbMuat('taman-masjid.glb',sc=>{const m=KMB.taman=kmbHalaman(sc,13.5,33,kmbId('Masjid Agung'));
  for(const[x,z]of[[13.9,30.2],[12.1,32.3],[12.15,34.75],[14.6,36.65],[16.6,38.6],[19.3,36.3],[7,31.3]])kolamCahaya(m,x-13.5,.075,z-33,2.8,2.8);
  for(const[x,z,w,d,r]of[[15.05,31,1.7,1.7,.4],[15.08,29.5,2.4,.4,-.36],[13.05,33.55,1.7,.8,.89],[19.75,35.45,1.1,.9,2.462],[18.35,39.2,2.6,1.3,0],[20.95,36.75,2,.9,0],[20.95,38.45,2,.9,0]])RECTS.push(mkRect(x,z,w,d,r));
  /* motor parkir = Vespa warga terbaru (70-npc-baru), warna-warni, lampu mati */
  [['#c2412f',0,0],['#3f7fb5',1,0],['#e9e4d8',2,0],['#3f8a5e',3,0],['#e3b23c',0,1],['#2b2420',1,1],['#e88aa0',3,1]].forEach(([w,i,k])=>{const v=new THREE.Group();v.userData.wheels=[];v.userData.len=1.15;v.userData.hw=.24;v.position.set(20.2+i*.5,.045,k?38.45:36.75);v.rotation.y=(k?Math.PI:0)+(Math.random()-.5)*.1;v.scale.setScalar(.92);vespaParkirW(v,w);world.add(v);KMB.motor.push(v)});
  kmbTebang((x,z)=>x>5.8&&x<21.9&&z>28.2&&z<40&&(z<39||x>13))});
glbMuat('pelataran-bank.glb',sc=>{const m=KMB.bank=kmbHalaman(sc,-3,30.5,kmbId('Bank Tanjung'));
  for(const[x,z]of[[-6.45,28.75],[-4.85,31.9],[-8.25,32.1]])kolamCahaya(m,x+3,.075,z-30.5,2.8,2.8);kolamCahaya(m,-2.55,.13,-.2,1.6,1.4);
  for(const[x,z,w,d]of[[-7.38,30.25,1,2.1],[-5.55,31.35,1.4,1],[-5.6,29.5,1.4,1.4],[-5.6,28.62,1.7,.3]])RECTS.push(mkRect(x,z,w,d,0));
  kmbTebang((x,z)=>x>-9&&x<3&&z>27.2&&z<32.9)});
/* semak di pojok warnet menutupi pintu & tangga */
kmbTebang((x,z)=>x>18.2&&x<22.6&&z>56&&z<60.8);
/* pedagang keliling & kursinya tidak lagi menempati pelataran bank */
if(window.VENDP)for(let i=VENDP.length-1;i>=0;i--){const v=VENDP[i];if(v.x>-8.8&&v.x<2.6&&v.z>27.8&&v.z<33){VENDP.splice(i,1);const k=RECTS.findIndex(r=>r.raw&&Math.hypot(r.x-v.x,r.z-v.z)<.05);if(k>=0)RECTS.splice(k,1)}}
{const m=named['Masjid Agung'];if(m)m.pmTitik=[[-2,3.1],[2,3.1]]}
/* ---------- gerakan salat: [waktu, bungkuk, paha, lutut, turun, lengan, siku] ---------- */
KMB.J=[[0,0,0,0,0,-.55,1.5],[.34,0,0,0,0,-.55,1.5],[.38,1.3,0,0,0,-.95,.15],[.48,1.3,0,0,0,-.95,.15],[.52,0,0,0,0,0,.1],[.57,0,0,0,0,0,.1],[.64,1.45,-.75,2.35,-.25,-1.9,.9],[.73,1.45,-.75,2.35,-.25,-1.9,.9],[.77,.08,-1.4,2.9,-.34,-.5,.35],[.83,.08,-1.4,2.9,-.34,-.5,.35],[.87,1.45,-.75,2.35,-.25,-1.9,.9],[.94,1.45,-.75,2.35,-.25,-1.9,.9],[1,0,0,0,0,-.55,1.5]];
function kmbSalat(o,y,f){const L=o.userData.limbs;if(!L)return;let i=1;while(KMB.J[i][0]<f)i++;const a=KMB.J[i-1],b=KMB.J[i],k=(f-a[0])/(b[0]-a[0]),e=k*k*(3-2*k),q=j=>a[j]+(b[j]-a[j])*e;
  L.lL.rotation.x=L.lR.rotation.x=q(2);for(const l of[L.lL,L.lR])if(l.userData.kn)l.userData.kn.rotation.x=q(3);L.aL.rotation.x=L.aR.rotation.x=q(5);o.position.y=y+q(4);o.userData.kgPose={sp:q(1),eL:q(6),eR:q(6)}}
function kmbTegak(o){const L=o.userData.limbs;o.userData.kgPose=null;o.userData.sl=0;if(!L)return;rest(o);for(const l of[L.lL,L.lR])if(l.userData.kn)l.userData.kn.rotation.x=0}
function kmbTik(dt){KMB.t-=dt;if(KMB.t<=0){KMB.t=1;for(const V of VIS){const A=V.b&&KMB.nm.has(V.b.name)&&KDP.A[V.b.name];if(A&&A.V&&!V.mati&&!A.V.includes(V)){V.mati=1;V.c=Object.assign({},V.c,{max:0,when:()=>false})}}}
  const A=KDP.A['Masjid Agung'];if(A&&A.V&&A.b&&Math.hypot(A.b.x-camera.position.x,A.b.z-camera.position.z)<60){const f=(T%18)/18;for(const V of A.V)for(const q of V.ppl){if(!q.p)continue;if(q.st==='stay'){q.p.userData.sl=1;kmbSalat(q.p,.32,f)}else if(q.p.userData.sl)kmbTegak(q.p)}
    const im=A.org[0];if(im&&im.visible)kmbSalat(im,.32,Math.min(1,f+.008))}
  const W=KDP.A['Warnet Gamer (markas buzzer)'];if(W&&W.V&&W.m&&!W.atas){W.atas=glbPintu(W.sc,'PintuAtas',W.m,-1,-.54,W.b.id);W.ba=0}
  if(W&&W.atas){const b=W.b,c=Math.cos(b.ry),s=Math.sin(b.ry);let d=0;for(const V of W.V)if(V.c.atas)for(const q of V.ppl)if(q.p&&q.st!=='stay'){const x=q.p.position.x-b.x,z=q.p.position.z-b.z,lx=c*x-s*z,lz=s*x+c*z;if(lx<-.45&&lz<-.2&&lz>-1.3)d=1}W.ba+=(d-W.ba)*Math.min(1,dt*6);W.atas.rotation.y=-1.6*W.ba}}
{let t0=T;tween(1e12,()=>{const dt=Math.min(.05,Math.max(0,T-t0));t0=T;try{kmbTik(dt)}catch(e){if(!KMB.err){KMB.err=1;console.warn('[komplek 98] tik',e)}}})}
