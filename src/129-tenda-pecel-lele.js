/* Mafia: Kota Kecil — Tenda Pecel Lele 4 pindah ke samping Puskesmas Pabrik, menghadap Parkiran Sawah Bu Ijah. Pemasang = 96 (KDP).
   Slot B tetap (save-safe). Tenda ini permanen: tidak ikut bongkar-pasang gerobak PKL (09 stepPKL). Pembeli masuk lewat jalur tanah samping Rumah Warga 4. */
{const PI=Math.PI,H=PI/2,NM='Tenda Pecel Lele 4',TN=.02,LT=TN+.05,DD=LT-.12,baju=(shirt,pants='#2f3440')=>({shirt,pants,type:.45}),cari=()=>B.find(b=>b.name===NM&&!b.gone),halus=/tulisan|tinta|bunga|lampu|kertas|air|marka/;
const PCL=window.PCL={masuk:0},JL=[[-11.7,1.3],[-20.6,1.3],[-21.3,.3],[-21.4,-3.1]],jalur=(b,sp)=>[visRoad(JL[0]),...JL,...sp.lewat.map(q=>LW(b,q[0],q[1])),LW(b,sp.x,sp.z)];
const kursi=[];for(const x of[-.84,.84])for(const s of[-1,1])for(const q of[-1,1])kursi.push({x:x+q*.27,z:.5+s*.46,ry:s<0?0:PI,lewat:[[0,1.7],[0,.5+s*.46]]});
const buka=()=>inH(9,24),C={f:'tenda-pecel-lele',p:[-25.95,-4.26,1.309]/* satu garis depan & searah puskesmas */,w:3.5,d:2.8,R:[3.5,2.7],Rp:[0,0],top:2.7,jauh:40,dalam:1,halus,lt:.05,lx:1.7,h:[],pijak:(x,z)=>Math.abs(x)<1.85&&z<1.6&&z>-1.45?LT:.04,kolam:[[0,.1,.3,3.2,2.4]],muka:[[0,1.9],[0,1.5]],jaga:[9,24],
 tetap:[[-.3,-1,LT,0,{...baju('#ee8b34'),kerja:1},0],[.75,-1,LT,0,{...baju('#3f9a5c'),kerja:1},0]],
 tamu:[{seats:()=>kursi,y:DD,max:()=>inH(17,23)?7:4,every:[4,11],when:()=>inH(9.2,23.4),stay:[28,65],path:jalur,say:()=>['Pecel lele dua, Bang!','Sambelnya mantap','Es teh manis satu','Nambah nasi dong','Lelenya digoreng garing ya','Kol gorengnya banyakin']}]};
PCL.C=C;PCL.kursi=kursi;
const lengkap=b=>{const A=KDP.A[NM];if(!A||!A.m||!b.g||b.gone)return;A.m.position.y=TN-b.g.position.y;const i=RECTS.indexOf(b.R);if(i>=0)RECTS.splice(i,1);b.R=mkRect(b.x,b.z,C.R[0],C.R[1],b.ry||0);RECTS.push(b.R);b.g.visible=true;b.pst='on';
 for(let i=TWINK.length-1;i>=0;i--)for(let p=TWINK[i].m;p;p=p.parent)if(p===b.g){TWINK[i].m.parent.remove(TWINK[i].m);TWINK.splice(i,1);break}
 C.tetap.forEach((t,k)=>{if(A.org[k])A.org[k].userData.kerjaN=k+1})};
KDP.C[NM]=C;KMB.nm.add(NM);
{const kena=(x,z)=>x>-28.3&&x<-22.95&&z>-6.7&&z<-1.7,O=new THREE.Matrix4().makeScale(0,0,0),m=new THREE.Matrix4(),v=new THREE.Vector3(),sapu=()=>{const L=new Set();if(typeof GRASS!=='undefined')for(const k of['tufts','ferns','flowers'])if(GRASS[k])L.add(GRASS[k]);world.traverse(o=>{if(o.isInstancedMesh&&o.geometry.type==='ConeGeometry')L.add(o)});
  for(const im of L){im.updateWorldMatrix(true,false);let ch=0;for(let i=0;i<im.count;i++){im.getMatrixAt(i,m);v.setFromMatrixPosition(m).applyMatrix4(im.matrixWorld);if(v.y<1.2&&kena(v.x,v.z)){im.setMatrixAt(i,O);ch=1}}if(ch)im.instanceMatrix.needsUpdate=true}};kmbTebang(kena);sapu();wait(3,sapu)}
glbMuat(C.f+'.glb',sc=>{KDP.A[NM]={sc};const b=cari();if(!b){console.warn('[129] tenda tak ada');return}kdpPasang(b);lengkap(b)});
{const b0=build;build=function(b){const r=b0.apply(this,arguments);if(b&&b.name===NM)try{lengkap(b)}catch(e){console.warn('[129]',e)}return r}}
{const s0=stepPKL;stepPKL=function(dt){const b=cari();if(!b)return s0.apply(this,arguments);const k=b.kind;b.kind='pkl_tetap';try{return s0.apply(this,arguments)}finally{b.kind=k}}}
let t0=T;tween(1e12,()=>{t0=T;const A=KDP.A[NM];if(!A||!A.org||Math.hypot(camera.position.x+25.9,camera.position.z+4)>45)return;for(const p of A.org){const k=p.userData.kerjaN,L=k&&p.visible&&p.userData.limbs;if(L){const s=Math.sin(T*(k===1?4:6)+k*2);L.aL.rotation.x=-.95-Math.max(0,s)*.35;L.aR.rotation.x=-1.05-Math.max(0,-s)*.4}}})}
