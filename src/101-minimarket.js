/* Mafia: Kota Kecil — Minimarket 24 Jam (model/minimarket.glb) + teras & parkir motor (model/halaman-minimarket.glb).
   Memakai pemasang 96 (KDP) & pembantu halaman 99 (KPR.halaman). Bangunan lama selebar ±13 diganti toko 5,8 di ujung utara lahan;
   sisa lahan = teras payung, parkir Vespa, papan nama. Koordinat toko = lokal toko, koordinat halaman = lokal O (depan +z ke jalan). */
const MNM={motor:[]};
{const PI=Math.PI,H=PI/2,NM='Minimarket 24 Jam',O={x:44.92,z:16.93,ry:H},DX=3.75,W=(x,z)=>LW(O,x,z),baju=(shirt,pants='#2f3440')=>({shirt,pants,type:.45});
/* kursi teras: letak dari halaman, digeser ke koordinat toko */
const kursi=[[-.11,-.1,H],[.81,-.1,-H],[1.29,.12,H],[2.21,.12,-H]].map(([x,z,ry])=>({x:x+DX,z,ry,sx:x}));
const C={f:'minimarket',p:[44.92,20.68,H],w:5.8,d:2,R:[6,2.2],top:3.2,eng:[.9,.48,.91],lt:.1,lx:2.9,h:[[1.05,.1]],muka:[[1.3,1.6],[.9,1.45],[.9,1],[.9,.5]],kolam:[[.9,.11,1.35,2.4,.9],[-1.3,.11,1.35,3,.8]],
  tetap:[[2.42,-.12,.12,0,baju('#c2412f'),-H],[-2.3,-.42,.12,0,baju('#3f86c4'),PI]],jaga:[0,24],jauh:4,dalam:0,halus:/tulisan|tinta|bunga|lampu|karpet|kertas|ubin|terakota|air|marka/,
  tamu:[{spots:()=>[{x:1.5,z:-.1,ry:H,lewat:[[1.15,.2]]},{x:-1,z:-.42,ry:PI,lewat:[[.2,.45],[.2,-.42]]},{x:-1.7,z:-.42,ry:PI,lewat:[[.2,.45],[.2,-.42]]},{x:-.75,z:.42,ry:PI,lewat:[[.3,.45]]},{x:.45,z:-.4,ry:PI,lewat:[[.7,.1]]},{x:.85,z:-.4,ry:PI,lewat:[[.85,.1]]}],max:()=>inH(22,5)?2:5,every:[3,8],stay:[10,24],R:16,say:()=>['Kopi sachet sepuluh','Pulsa dua puluh ribu','Ada promo?','Mi instan lima','Es tehnya masih dingin','Pakai kantong belanja ya']},
   {luar:1,seats:()=>kursi,y:-.07,max:()=>inH(16,24)?4:2,every:[9,20],stay:[30,70],R:16,path:(b,sp)=>{const q=LW(b,sp.x,1.5);return[visRoad(q),q,LW(b,sp.x+(sp.sx===-.11||sp.sx===1.29?-.02:.02),.55),LW(b,sp.x,sp.z)]},say:()=>['Nongkrong dulu, panas','Wifi-nya kencang','Es kopinya enak','Bola main jam berapa?']}]};
MNM.C=C;KDP.C[NM]=C;if(typeof KMB!=='undefined')KMB.nm.add(NM);
glbMuat('minimarket.glb',sc=>{KDP.A[NM]={sc};const b=named[NM];if(!b){console.warn('[minimarket] bangunan tak ada');return}b.bankDoor=null;kdpPasang(b)});
glbMuat('halaman-minimarket.glb',sc=>{const m=MNM.halaman=KPR.halaman(sc,O.x,O.z,O.ry,(named[NM]||{}).id,.062);
  for(const[x,z]of[[2.52,.75],[6,-.7]])kolamCahaya(m,x,.06,z,2.4,2.2);
  for(const[x,z,w,d]of[[.35,-.1,.6,.6],[1.75,.12,.6,.6],[-.45,0,.5,1.7],[3.05,-1,7.3,.3],[6.35,.35,.65,.55],[6.35,-.45,.4,.4],[1.26,1.12,.8,.28]]){const q=W(x,z);RECTS.push(mkRect(q[0],q[1],w,d,O.ry))}
  /* motor parkir = Vespa warna-warni (model terbaru, lampu mati) */
  [['#c2412f',0],['#3f7fb5',1],['#e9e4d8',2],['#e88aa0',4]].forEach(([w,i])=>{const q=W(3.13+i*.56,-.22),v=new THREE.Group();v.userData.wheels=[];v.userData.len=1.15;v.userData.hw=.24;v.position.set(q[0],.065,q[1]);v.rotation.y=O.ry+PI+(i%2?.07:-.05);v.scale.setScalar(.92);vespaParkirW(v,w);world.add(v);MNM.motor.push(v)});
  {const q=W(4.25,-.2);RECTS.push(mkRect(q[0],q[1],2.9,1.1,O.ry))}
  clearArea(mkRect(O.x+.1,O.z,2.4,13.6,0))})}
/* motor parkir model lama (motor besar premanBike dari parkedMotor 04b) → Vespa berwarna, di seluruh kota; motor preman yang dikendarai tidak ikut */
{const ubah=g=>{if(!g.userData.parkirLama||g.userData.vespa)return;g.userData.parkirLama=0;vespaParkirW(g,VSPW[VSP.iW++%VSPW.length])};
const p0=parkedMotor;parkedMotor=function(){const g=p0.apply(this,arguments);try{ubah(g)}catch(e){console.warn('[motor parkir]',e)}return g};
const L=[];world.traverse(o=>{if(o.userData&&o.userData.parkirLama)L.push(o)});L.forEach(g=>{try{ubah(g)}catch(e){console.warn('[motor parkir]',e)}})}
