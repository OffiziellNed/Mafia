/* Mafia: Kota Kecil — Kawasan Terminal Tanjung Sari: gedung terminal (loket), Lapo Babi Panggang, kios oleh-oleh & toilet, Ruko Blok 2 No. 1-6, mini bus antarkota.
   Model: model/{gedung-terminal,restoran-babi-panggang,kios-toilet,ruko-1..6,halaman-terminal,mini-bus}.glb; pemasang gedung = 96 (KDP), halaman = 89 (glbPasang).
   Koordinat LOKASI (lx,lz): jalan di z>0, terminal x<0, ruko x>0 → dunia = (19.6-lx, 63.7-lz), arah π.
   Aspal parkiran = bahan jalan raya M2('#7b766f') (tekstur 35-aspal, UV posisi dunia) setinggi badan jalan → menyambung mulus. Hanya garis petak parkir, tanpa marka lain.
   Bus besar lama (77/busV, 09 stepTransit) tidak dipakai: bay terminal dikosongkan, diganti armada di sini. Petak 1-2 selalu terisi; petak 3-5 datang & pergi.
   Lampu bus (depan, belakang, papan rute, kabin, sorot) MATI selama berhenti di petak, menyala saat jalan. */
{const PI=Math.PI,H=PI/2,TN=.02,LT=TN+.1,DUDUK=TN-.02,TRM=window.TRM={bus:[],t:0,jeda:6,org:[],lewat:[]},W=(x,z)=>[19.6-x,63.7-z],lok=(x,z)=>[19.6-x,63.7-z],baju=(shirt,pants='#2f3440')=>({shirt,pants,type:.45}),cari=n=>named[n]||B.find(b=>b.name===n&&!b.gone),halus=/tulisan|tinta|bunga|lampu|karpet|kertas|ubin|terakota|air|marka/,C={};
/* ---------- tinggi pijakan ---------- */
const tinggi=TRM.tinggi=(x,z)=>{const[a,c]=lok(x,z);if(a<-12.35||a>12.3||c>0||c<-16.25)return .04;if(a>-1.25&&a<-.35&&c>-12.45)return TN+.068;if(a>-11.95&&a<=-1.25&&c<-11.15&&c>-12.45)return TN+.106;if(a>-.05&&c<-5.45&&c>-6.05)return TN+.078;return .044};
const pijak=(n,w,z0,z1,h)=>(x,z)=>{const b=KDP.A[n].b;if(Math.abs(x)<w&&z>z0){if(z<z1)return LT;for(const[q,y]of h||[])if(z<q)return TN+y}const p=LW(b,x,z);return tinggi(p[0],p[1])};
const jalur=(jl,masuk)=>(b,sp)=>{const J=jl.map(q=>W(q[0],q[1]));return[visRoad(J[0]),...J,...(sp.masuk||masuk).map(q=>LW(b,q[0],q[1])),...(sp.lewat||[]).map(q=>LW(b,q[0],q[1])),LW(b,sp.x,sp.z)]};
const pos=(lx,lz)=>[...W(lx,lz),PI];
C['Terminal Bus']={f:'gedung-terminal',p:pos(-7.4,-14),w:7.6,d:3,R:[7.7,3.1],Rz:-.2,top:4.4,muka:[[0,2.4],[0,1.3],[0,.95]],kolam:[[-2.3,.12,-.2,3,2.4],[0,.12,.1,3,2.4],[2.4,.12,-.2,3,2.4]],jaga:[5,23],
  pijak:pijak('Terminal Bus',3.85,-1.7,1.32,[[1.65,.05]]),tetap:[-2.5,-1,.5].map(x=>[x,-1.22,LT,0,baju('#25407a')]),
  tamu:[{y:LT,spots:()=>[{x:.5,z:-.38,ry:PI,masuk:[[2.5,2.38],[2.5,1.2],[2.5,.05],[.5,-.05]]}],max:1,every:[6,14],when:()=>inH(5,22.5),stay:[10,22],path:jalur([[-.8,.22],[-.8,-11.62]],[]),say:()=>['Tiket ke bandara satu','Masih ada kursi depan?','Berangkat jam berapa, Mbak?']},
   {y:LT,spots:()=>[{x:-1,z:-.38,ry:PI,masuk:[[0,2.38],[0,1.3],[0,.95],[1.1,.8],[1.1,-.1],[-1,-.12]]}],max:1,every:[7,16],when:()=>inH(5,22.5),stay:[10,22],path:jalur([[-.8,.22],[-.8,-11.62]],[]),say:()=>['Ke pantai dua orang','Bisa bayar QRIS?','Bus yang merah ya?']},
   {y:LT,spots:()=>[{x:-2.5,z:-.38,ry:PI,masuk:[[-2.4,2.38],[-2.4,1.3],[-2.4,.95],[-3.5,.85],[-3.5,0],[-2.5,-.1]]}],max:1,every:[7,16],when:()=>inH(5,22.5),stay:[10,22],path:jalur([[-.8,.22],[-.8,-11.62]],[]),say:()=>['Antar kota, sekali jalan','Bagasinya gratis?','Medan jam tujuh masih ada?']},
   {y:DUDUK,seats:()=>TRM.k1||(TRM.k1=[-2.98,-2.64,-1.96,-1.62].map(x=>({x,z:.42,ry:PI,masuk:[[-2.4,2.38],[-2.4,1.3],[-2.4,.95],[-3.5,.85],[-3.5,.05],[x,.05]]})).concat([-.68,-.34,0,.34].map(x=>({x,z:.42,ry:PI,masuk:[[0,2.38],[0,1.3],[0,.95],[1.1,.8],[1.1,.05],[x,.05]]})))),max:()=>inH(6,20)?5:2,every:[8,18],when:()=>inH(5,22.5),stay:[40,90],path:jalur([[-.8,.22],[-.8,-11.62]],[]),say:()=>['Busnya telat lagi','Titip koper sebentar ya','Mudik juga akhirnya']}]};
C['Lapo Babi Panggang']={f:'restoran-babi-panggang',u:1,p:pos(-10.2,-3.75),w:3.6,d:2.5,R:[3.7,2.6],Rz:-.15,top:4,eng:[1.12,.33,1.06],muka:[[1.12,2.2],[1.12,1.2],[1.12,.35]],kolam:[[0,.12,-.2,3.3,2.2],[-.4,.05,2,3,1.6]],jaga:[9,23],
  pijak:pijak('Lapo Babi Panggang',1.8,-1.4,1.12,[[1.36,.05]]),tetap:[[-.55,.22,LT,0,baju('#a82f2a')]],
  tamu:[{y:DUDUK,seats:()=>TRM.k2||(TRM.k2=[[-1.1,-1.02,0],[-.6,-1.02,0],[.3,-1.02,0],[.8,-1.02,0]].map(([x,z,ry])=>({x,z,ry,lewat:[[1.4,-.1],[1.4,-1.05]]})).concat([-1.1,-.6].map(x=>({x,z:-.2,ry:PI,lewat:[[x,.0]]})))),max:()=>inH(11,14)||inH(18,22)?5:3,every:[5,13],when:()=>inH(9,22.5),stay:[35,80],path:jalur([[-9.08,.22]],[[1.12,2.2],[1.12,1.2],[1.12,.35]]),say:()=>['Panggangannya satu porsi, Lae!','Sambal andalimannya mantap','Tambah nasi satu','Kulitnya garing kali!']},
   {luar:1,y:TN-.09,seats:()=>TRM.k3||(TRM.k3=[{x:-1.77,z:2.7,ry:H,masuk:[[-1.77,3.3]]},{x:-.93,z:2.7,ry:-H,masuk:[[-.93,3.3]]}]),max:2,every:[10,24],when:()=>inH(10,22),stay:[30,70],path:jalur([[-10.6,.22]],[]),say:()=>['Asapnya bikin lapar','Enak duduk di luar']}]};
C['Kios Oleh-Oleh Terminal']={f:'kios-toilet',u:1,p:pos(-1.95,-14.1),w:2.8,d:2.1,R:[2.9,2.2],Rz:-.15,top:2.9,eng:[.75,.33,.86],muka:[[.75,2.2],[.75,1],[.75,.25]],kolam:[[-.5,.12,-.1,1.5,1.8],[.8,.12,0,1.3,1.8]],jaga:[6,22],
  pijak:pijak('Kios Oleh-Oleh Terminal',1.4,-1.2,.95),tetap:[[-.5,.1,LT,0,baju('#e08aa0')]],
  tamu:[{y:LT,spots:()=>[{x:.75,z:-.2,ry:PI}],max:1,every:[10,24],when:()=>inH(5,22.5),stay:[8,16],path:jalur([[-.8,.22],[-.8,-11.75]],[[.75,2.1],[.75,1],[.75,.25]]),say:()=>['Numpang ke toilet, Bu','Dua ribu ya?']},
   {luar:1,y:TN+.024,spots:()=>[{x:-.5,z:1.45,ry:PI}],max:1,every:[9,22],when:()=>inH(6,21.5),stay:[8,18],path:jalur([[-.8,.22],[-.8,-11.75]],[[-.4,2.1]]),say:()=>['Bika ambonnya dua kotak','Oleh-oleh buat mertua','Boleh dicicip dulu?']}]};
/* pengunjung ruko lewat petak parkir yang memang kosong */
[['apotek',[7,23],'#e4e0d6',['Obat batuk ada, Mbak?','Vitamin C satu','Resep dokternya ini']],['sport',[8,21],'#d23b36',['Sepatu futsal ukuran 41?','Jersey-nya original?','Bolanya sudah dipompa?']],['emas',[9,17],'#5b3423',['Hari ini sepuluh gram berapa?','Mau jual cincin','Cincin kawin yang simpel']],['barber',[9,21],'#e4e0d6',['Rapiin samping aja, Bang','Tipis dua senti','Pomade sekalian']],['buku',[8,20],'#2f8073',['Buku tulis satu lusin','Novel barunya ada?','Pulpen hitam dua']],['elektronik',[8,21],'#3d4378',['Kipas angin yang murah?','TV-nya garansi berapa lama?','Charger-nya cepat nggak?']]].forEach(([,jam,bj,kata],i)=>{
  const n='Ruko Blok 2 No. '+(i+1),x=11-i*2,l=[8.62,8.62,6.06,6.06,2.22,2.22][i],g=x>5?9.8:2.2;
  C[n]={f:'ruko-'+(i+1),p:pos(x,-7.7),w:1.96,d:3.1,R:[1.98,3.15],Rz:-.05,top:4.1,eng:[.5,.33,1.46],muka:[[.5,1.96],[.5,1.4],[.5,.45]],kolam:[[0,.12,0,1.7,2.6]],jaga:jam,pijak:pijak(n,.98,-1.6,1.55),tetap:i===3?[[-.42,-.45,DUDUK,1,baju('#25407a'),PI],[-.02,-.75,LT,0,baju(bj),-.9]]:[[-.4,-.85,LT,0,baju(bj)]],
   tamu:[{y:LT,spots:()=>[i===3?{x:.35,z:-.1,ry:PI}:{x:-.25,z:.08,ry:PI,lewat:[[.45,.3]]}],max:1,every:[8,22],when:()=>inH(jam[0],jam[1]-.5),stay:[14,34],path:jalur([[g,.22],[g,-2.5],[l,-2.5-i*.08],[l,-5.74]],[[.5,1.96],[.5,1.4],[.5,.45]]),say:()=>kata}]}});
TRM.C=C;
/* ---------- lahan lama dibersihkan ---------- */
const dlm=(x,z,m=0)=>x>7.25-m&&x<32+m&&z>63.55-m&&z<80+m;TRM.dalam=dlm;
{const tb=named['Terminal Bus'];if(tb)tb.bay=null;const punya=new Set(B.map(b=>b.g)),bx=new THREE.Box3();world.updateMatrixWorld(true);TRM.buang=[];
 for(const o of world.children.slice()){const u=o.userData;if(o.type!=='Group'||punya.has(o)||u.tch||u.limbs||u.wheels||!o.visible)continue;bx.setFromObject(o);if(!bx.isEmpty()&&bx.min.x>6.8&&bx.max.x<33&&bx.min.z>62.9&&bx.max.z<81){TRM.buang.push(o);world.remove(o)}}
 for(let i=RECTS.length-1;i>=0;i--)if(dlm(RECTS[i].x,RECTS[i].z))RECTS.splice(i,1)}
{const O=new THREE.Matrix4().makeScale(0,0,0),m=new THREE.Matrix4(),v=new THREE.Vector3(),sapu=()=>{const L=new Set();if(typeof GRASS!=='undefined')for(const k of['tufts','ferns','flowers'])if(GRASS[k])L.add(GRASS[k]);world.traverse(o=>{if(o.isInstancedMesh&&o.geometry.type==='ConeGeometry')L.add(o)});
  for(const im of L){im.updateWorldMatrix(true,false);let ch=0;for(let i=0;i<im.count;i++){im.getMatrixAt(i,m);v.setFromMatrixPosition(m).applyMatrix4(im.matrixWorld);if(v.y<1.2&&dlm(v.x,v.z,.1)){im.setMatrixAt(i,O);ch=1}}if(ch)im.instanceMatrix.needsUpdate=true}};kmbTebang((x,z)=>dlm(x,z,.5));sapu();wait(3,sapu)}
/* tiang listrik PLN di kawasan ini dicabut beserta kabelnya */
const cabut=()=>{const D=listrikData(),ba=[];let n=0;D.p.forEach((p,i)=>{ba[i]=dlm(p[0],p[1],1)?-1:n++});if(n===D.p.length)return;D.p=D.p.filter((p,i)=>ba[i]>=0);D.k=D.k.filter(k=>k.every(r=>typeof r==='string'||ba[r]>=0)).map(k=>k.map(r=>typeof r==='string'?r:ba[r]));listrikBangun()};
try{cabut()}catch(e){console.warn('[terminal] tiang',e)}
/* ---------- aspal: satu bahan dengan jalan raya, celah gerbang melengkung sampai badan jalan ---------- */
{const P=[],kotak=(x0,x1,z0,z1)=>{const a=W(x0,z0),b=W(x1,z0),c=W(x1,z1),d=W(x0,z1);P.push(...[a,c,b,a,d,c].flatMap(q=>[q[0],0,q[1]]))};
 kotak(-12.3,-1.25,-12.45,0);kotak(-.05,12.25,-5.6,0);
 for(const[a,b]of[[-7.6,-5.5],[-4,-1.85],[1.1,3.3],[8.7,10.9]]){const n=6,r=.42;for(let i=0;i<n;i++){const t0=i/n*H,t1=(i+1)/n*H,e=t=>r*(1-Math.cos(t)),s=t=>r*Math.sin(t);
   const A=W(a-e(t0),s(t0)),B1=W(b+e(t0),s(t0)),C1=W(b+e(t1),s(t1)),D=W(a-e(t1),s(t1));P.push(...[A,C1,B1,A,D,C1].flatMap(q=>[q[0],0,q[1]]))}kotak(a-r,b+r,r,.62)}
 const g=new THREE.BufferGeometry(),n=P.length/3,N=new Float32Array(n*3);for(let i=0;i<n;i++)N[i*3+1]=1;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));
 const m=new THREE.Mesh(g,M2('#7b766f'));m.position.y=.031;m.receiveShadow=true;m.raycast=()=>{};m.userData.keep=m.userData.noink=1;m.name='aspal_terminal';world.add(m);TRM.aspal=m}
/* ---------- bangunan ---------- */
const lengkap=b=>{const c=C[b.name],A=KDP.A[b.name];if(!A||!A.m||!b.g||b.gone)return;A.m.position.y=TN-b.g.position.y;
  {const i=RECTS.indexOf(b.R),q=LW(b,0,c.Rz||0);if(i>=0)RECTS.splice(i,1);b.R=mkRect(q[0],q[1],c.R[0],c.R[1],b.ry||0);RECTS.push(b.R)}
  for(let i=TWINK.length-1;i>=0;i--){const o=TWINK[i].m;for(let p=o;p;p=p.parent)if(p===b.g){o.parent.remove(o);TWINK.splice(i,1);break}}};
const unit=()=>{const b=cari('Terminal Bus');if(!b||!b.g)return;for(const n in C){const A=KDP.A[n],c=C[n];if(!c.u||!A)continue;if(!A.u){const g=new THREE.Group();g.position.set(c.p[0],b.g.position.y,c.p[1]);g.rotation.y=PI;A.u={name:n,id:b.id,kind:'terminal',x:c.p[0],z:c.p[1],ry:PI,g,w:c.w,d:c.d,y0:b.y0};world.add(g);kdpPasang(A.u);lengkap(A.u)}else if(!A.u.g.parent)world.add(A.u.g)}};
for(const n in C){Object.assign(C[n],{lt:.1,lx:1,h:[],jauh:14,dalam:1,halus});KDP.C[n]=C[n];KMB.nm.add(n);glbMuat(C[n].f+'.glb',sc=>{KDP.A[n]={sc};if(C[n].u){unit();return}const b=cari(n);if(!b){console.warn('[terminal] tak ada',n);return}kdpPasang(b);lengkap(b)})}
{const b0=build;build=function(b){const r=b0.apply(this,arguments);if(b&&C[b.name])try{lengkap(b);if(b.name==='Terminal Bus')unit()}catch(e){console.warn('[terminal]',b.name,e)}return r}}
/* ---------- halaman ---------- */
glbMuat('halaman-terminal.glb',sc=>{const m=TRM.m=new THREE.Group();m.userData.keep=1;m.position.set(19.6,TN,63.7);m.rotation.y=PI;glbPasang(sc,m,(cari('Terminal Bus')||{}).id,halus);world.add(m);
  for(const[x,z,w,d]of[[-10,-11.6,3.4,2.4],[-6.5,-11.6,3.4,2.4],[-3.5,-11.6,3.4,2.4],[-1.4,-4.6,3,3],[2.2,-5.4,3.6,2.6],[6.2,-5.4,3.6,2.6],[10.2,-5.4,3.6,2.6]])kolamCahaya(m,x,z<-11?.11:.05,z,w,d);
  const R=(x,z,w,d,r=0)=>{const p=W(x,z);RECTS.push(mkRect(p[0],p[1],w,d,r))};
  for(const i of[0,2,3,5,7,8])R(.94+i*1.28,-4.2,.84,1.9);R(-2.35,-6.4,1,.7,.35);R(-7.95,-1.45,.45,.45);for(const x of[-7.78,-4.75,-1.58])R(x,-.7,.3,.3);R(-2.25,-8.35,1.3,.85);R(-2.2,-10.1,1.2,.5);for(let i=0;i<5;i++)R(-11.4+i*2.25,-11.3,.14,.14);for(const x of[-10.3,-8,-5.7])R(x,-12.15,1,.24);for(const x of[.2,4.2,8.2,12])R(x,-5.47,.1,.1);R(5.6,-1,1.7,.8);R(-11.2,-1.8,1.4,.6);R(-9.95,-1.75,.7,.5);
  for(const[lx,lz,y,ry,dd,c,a,b]of[[-2.55,-10.15,TN-.05,0,1,'#2f8a4f',5,23],[-1.95,-10.15,TN-.05,0,1,'#2f8a4f',6,21],[-2.6,-6.95,.044,.35,0,'#d9a23a',9,22],[-10.35,-12.12,TN,0,1,'#8f62c4',6,20],[-7.7,-12.12,TN,0,1,'#3f7a4f',7,22],[-7.95,-2.1,.044,0,0,'#25407a',5,23]]){const p=person(baju(c)),q=W(lx,lz);p.position.set(q[0],y,q[1]);p.rotation.y=PI+ry;world.add(p);if(dd){sitDown(p);wait(.1,()=>{sitDown(p);p.position.y=y})}TRM.org.push({p,jam:()=>inH(a,b)})}});
/* ---------- mini bus ---------- */
const CAT=[['#f2c23c','#d23b36','#9c231f'],['#2f80c4','#ffffff','#23486a'],['#3f9a5c','#ffd84a','#1f6f4c'],['#d23b36','#ffffff','#7d3b30'],['#f3f1e6','#ee8b34','#2b2f55'],['#8d63b0','#ffd23f','#3d4378']],PX=i=>-10.9+i*1.7,BZ=-9.2,BY=.034;
const gabung=L=>concatGeo(L.map(([o,c])=>{const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone(),n=q.attributes.position.count,K=new Float32Array(n*3);for(let j=0;j<n;j++){K[j*3]=c.r;K[j*3+1]=c.g;K[j*3+2]=c.b}q.setAttribute('color',new THREE.BufferAttribute(K,3));return q}),true);
const kacaMati=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:gm,color:'#8aa0ac'}),lampuMati=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:gm,color:'#8f8a80'}),lampuHidup=new THREE.MeshBasicMaterial({vertexColors:true});for(const m of[kacaMati,lampuMati,lampuHidup])m.userData.shared=1;
function rakit(sc,cat,G){const g=new THREE.Group(),isi=new THREE.Group(),badan=sc.clone(true),buang=[];isi.userData.keep=1;g.add(isi);g.userData.wheels=[];
  badan.traverse(o=>{if(!o.isMesh)return;const k={PKM_busA:0,PKM_busB:1,PKM_busC:2}[o.material.name];if(k!==undefined){o.material=o.material.clone();o.material.color.set(cat[k]).convertSRGBToLinear()}if(/kaca|lampu/.test(o.material.name)||/^roda/.test(glbSimpul(o,badan)))buang.push(o)});buang.forEach(o=>o.parent.remove(o));glbPasang(badan,isi,undefined,halus);
  for(const[n,z]of[['roda0',.94],['roda1',-.92]]){const r=new THREE.Group();r.userData.keep=1;r.position.set(0,.17,z);sc.traverse(o=>{if(!o.isMesh||glbSimpul(o,sc)!==n)return;const q=o.geometry.clone();q.translate(0,-.17,-z);add(q,M('#'+o.material.color.clone().convertLinearToSRGB().getHexString()),r,0,0,0,{edge:false})});mergeGroup(r);g.add(r);g.userData.wheels.push(r)}
  const kc=new THREE.Mesh(G.kaca,kacaMati),lp=new THREE.Mesh(G.lampu,lampuMati),so=new THREE.Mesh(new THREE.PlaneGeometry(1,1),LMP_SOROT);so.rotation.x=-H;so.scale.set(1.7,2.8,1);so.position.set(0,.02,2.75);so.renderOrder=2;so.visible=false;for(const o of[kc,lp,so]){o.userData.keep=1;o.raycast=()=>{};g.add(o)}
  Object.assign(g.userData,{len:3.1,hw:.5,minibus:1});g.traverse(o=>{if(o.isMesh)o.raycast=()=>{}});
  const b={g,nyala:null,st:'pergi',slot:-1};b.lampu=on=>{if(b.nyala===on)return;b.nyala=on;kc.material=on?PKM.kaca:kacaMati;lp.material=on?lampuHidup:lampuMati;so.visible=on};b.lampu(false);g.visible=false;return b}
const kurva=L=>new THREE.CatmullRomCurve3(L.map(([x,z])=>{const p=W(x,z);return new THREE.Vector3(p[0],0,p[1])}),false,'centripetal');
/* halangan di depan arah gerak: kendaraan, warga, tamu, pemain */
function terhalang(b,dx,dz){const P=b.g.position,cek=(o,r)=>{if(!o||!o.visible||!o.parent||o===b.g)return false;const x=o.position.x-P.x,z=o.position.z-P.z,a=x*dx+z*dz,s=Math.abs(x*dz-z*dx);return a>1.2&&a<1.95+r&&s<.6+r*.6};
  for(const a of agents)if(a.st==='out'&&!a.dead&&cek(a.o,a.kind==='p'?.2:.7))return true;for(const m of movers)if(cek(m.o,m.o.userData.wheels?.8:.2))return true;for(const q of TRM.bus)if(q!==b&&q.st!=='parkir'&&cek(q.g,1.5))return true;return!!(typeof me!=='undefined'&&me&&me.o&&cek(me.o,.25))}
function susuri(b,L,arah,v,done){const k=kurva(L);b.jl={k,len:k.getLength(),s:0,arah,v,done,macet:0,kec:0}}
function maju(b,dt){const j=b.jl;if(!j)return;const t=k=>Math.min(1,Math.max(0,k/j.len)),w=j.k.getTangentAt(t(j.s));if(j.macet<9&&terhalang(b,w.x,w.z)){j.macet+=dt;j.kec=0;return}
  const mau=j.v*Math.min(1,.28+j.s*.9,.28+(j.len-j.s)*.7);j.kec+=(mau-j.kec)*Math.min(1,dt*3);const d=Math.min(j.kec*dt,j.len-j.s);j.s+=d;const p=j.k.getPointAt(t(j.s)),q=j.k.getTangentAt(t(j.s));b.g.position.set(p.x,BY,p.z);b.g.rotation.y=Math.atan2(q.x*j.arah,q.z*j.arah);for(const r of b.g.userData.wheels)r.rotation.x+=j.arah*d/.17;
  if(j.len-j.s<.004){b.jl=null;j.done()}}
/* penumpang: pintu bus ↔ trotoar lewat celah petak & peron */
function penumpang(b,n,turun){for(let i=0;i<n;i++)wait(i*.7,()=>{if(b.st!=='parkir')return;const x=PX(b.slot)-.85,L=[[x,-8.45],[x,-11.55],[-.8,-11.55],[-.8,.22]].map(q=>W(q[0],q[1]));if(!turun)L.reverse();const p=traveler();p.position.set(L[0][0],.04,L[0][1]);world.add(p);TRM.lewat.push(p);mover(p,L,1.3,0,()=>{world.remove(p);const k=TRM.lewat.indexOf(p);if(k>=0)TRM.lewat.splice(k,1)})})}
function parkir(b,i){b.st='parkir';b.slot=i;b.jl=null;const p=W(PX(i),BZ);b.g.position.set(p[0],BY,p[1]);b.g.rotation.y=PI;b.g.visible=true;b.lampu(false);PARKV.add(b.g)}
/* rute jalan: masuk dari barat (K2-W5-P3-S2) di lajur kiri terminal, keluar lewat S2-S1-bundaran, sama seperti bus lama */
const rantai=L=>{let r=[];for(let i=0;i+1<L.length;i++){const q=route(L[i][0],L[i][1],L[i+1][0],L[i+1][1]);if(q.length<2)return null;r=r.length?r.concat(q.slice(1)):q}return r};
const potong=(P,sisa)=>{while(P.length>2&&sisa>0){const a=P[P.length-2],b=P[P.length-1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<=sisa){P.pop();sisa-=l}else{const t=(l-sisa)/l;P[P.length-1]=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];sisa=0}}return P};
const nd=k=>ND[k];
function datang(b,i){const X=XO(),E=W(-6.55,1.7);let P=null;try{if(['W2','K2','W5','P3','S2'].every(nd))P=rantai([X,ND.W2,ND.K2,ND.W5,ND.P3,ND.S2,E])}catch(e){}if(!P)P=route(X[0],X[1],E[0],E[1]);if(!P||P.length<2||!clearAt(X[0],X[1],null))return false;P=potong(P.map(q=>[q[0],q[1]]),4.6);
  b.st='jalan';b.slot=i;b.lampu(true);b.g.visible=true;b.g.position.set(P[0][0],.04,P[0][1]);world.add(b.g);
  mover(b.g,P,8,.6,()=>{const a=lok(b.g.position.x,b.g.position.z),x=PX(i),s=-10.15+(i-2)*.9;
    susuri(b,[a,[-4.6,a[1]],[-5.6,a[1]-.25],[-6.3,-.05],[-6.45,-1.1],[-6.2,-2.8],[-6.1,-4.6],[-6.5,-5.8],[-7.4,-6.25],[s,-6.25]],1,2.2,()=>susuri(b,[[s,-6.25],[x-2.1,-6.25],[x-.95,-6.5],[x-.2,-7.15],[x,-8],[x,BZ]],-1,1.1,()=>{parkir(b,i);bubble(b.g,'Terminal Tanjung Sari!',1.8,'',2);penumpang(b,3,1);b.sampai=T+45+Math.random()*60}))});return true}
function berangkat(b){const i=b.slot,x=PX(i);penumpang(b,3,0);b.st='parkir';b.sampai=1e12;wait(21,()=>{PARKV.delete(b.g);b.st='jalan';b.lampu(true);bubble(b.g,'Berangkat ke luar kota',1.6,'',2);
  const L=[[x,BZ],[x,-7.4]];if(i===2)L.push([-7.1,-6],[-5.6,-4.9],[-3.7,-4.1]);else if(i===3)L.push([-5.6,-6.2],[-4.6,-5],[-3.5,-4]);else L.push([-4.05,-6],[-3.5,-4.6]);L.push([-2.95,-2.7],[-2.92,-1.2],[-2.88,-.1],[-2.6,1],[-1.8,1.95],[-.5,2.28],[1.2,2.3]);
  susuri(b,L,1,2.1,()=>{b.slotLama=i;b.slot=-1;const F=W(1.2,1.7),X=XO();let P=null;try{if(['S2','S1','RS','RW','W1','W2'].every(nd))P=rantai([F,ND.S2,ND.S1,ND.RS,ND.RW,ND.W1,ND.W2,X])}catch(e){}if(!P||P.length<2)P=route(F[0],F[1],X[0],X[1]);mover(b.g,P,8,.6,()=>{b.g.visible=false;b.st='pergi';b.lampu(false);world.remove(b.g)})})})}
TRM.datang=datang;TRM.berangkat=berangkat;
glbMuat('mini-bus.glb',sc=>{if(!PKM.kaca){PKM.kaca=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:gm});PKM.kaca.userData.shared=1}
  const a=[],l=[];sc.traverse(o=>{if(!o.isMesh)return;const c=o.material.color.clone().convertLinearToSRGB(),n=o.material.name;if(/kaca/.test(n))a.push([o,c]);else if(/lampu/.test(n))l.push([o,c])});const G={kaca:gabung(a),lampu:gabung(l)};
  CAT.forEach((c,i)=>{const b=rakit(sc,c,G);TRM.bus.push(b);if(i<4){world.add(b.g);parkir(b,i);b.sampai=i<2?1e12:T+20+i*25}});TRM.siap=1});
/* motor pinggir jalan lama di kawasan */
wait(4,()=>{const jalan=new Set([...movers.map(m=>m.o),...agents.map(a=>a.o),...TRM.bus.map(b=>b.g)]);for(const o of world.children.slice()){const u=o.userData;if(!u||!u.wheels||!(u.len<1.3)||u.polisi||jalan.has(o))continue;if(dlm(o.position.x,o.position.z,.75)){PARKV.delete(o);world.remove(o)}}});
const tik=dt=>{for(const b of TRM.bus)maju(b,dt);for(const p of TRM.lewat){const y=tinggi(p.position.x,p.position.z);p.position.y+=(y-p.position.y)*Math.min(1,dt*13)}
  TRM.t-=dt;if(TRM.t>0)return;TRM.t=.5;const cx=camera.position.x,cz=camera.position.z,hujan=RAIN.on&&RAIN.k>.3;for(const o of TRM.org)o.p.visible=o.jam()&&Math.hypot(o.p.position.x-cx,o.p.position.z-cz)<60;
  if(CHJ.m)for(const n in C){const A=KDP.A[n],c=C[n];if(!A||!A.m||A.m.userData.pendar)continue;A.m.userData.pendar=1;for(const[y,z,w,h,r]of[[.12,0,c.w,c.d,-H],[1,-c.d/2+.12,c.w,1.6,0]]){const k=new THREE.Mesh(POOLG,CHJ.m);k.position.set(0,y,z);k.rotation.x=r;k.scale.set(w,h,1);k.renderOrder=3;k.raycast=()=>{};k.userData.keep=1;A.m.add(k)}}
  if(!S.role||!TRM.siap)return;TRM.jeda-=.5;if(TRM.jeda>0||TRM.bus.some(b=>b.st==='jalan'))return;
  const b=TRM.bus.find(b=>b.st==='parkir'&&b.sampai<T);if(b){berangkat(b);TRM.jeda=24;return}
  const isi=new Set(TRM.bus.map(q=>q.slot)),i=[2,3,4].find(k=>!isi.has(k)),c=TRM.bus.find(q=>q.st==='pergi');if(i!==undefined&&c)TRM.jeda=datang(c,i)?5:8};
{let t0=T,err=0;tween(1e12,()=>{const dt=Math.min(.05,Math.max(0,T-t0));t0=T;try{tik(dt)}catch(e){if(!err){err=1;console.warn('[terminal] tik',e)}}})}}
