/* Mafia: Kota Kecil — Gang kecil di antara dua deret Rumah Warga (Kampung Sukamaju):
   jalan gang lurus, lampu kabel zig-zag warna hangat, dan jemuran di belakang tiap rumah. */
const GANG={x:-3.15,z0:43.7,z1:58.9,bulbs:[],clothes:[]};
function gangBuild(){const hs=B.filter(b=>b.gang&&b.kind==='men');if(!hs.length)return;
  const xs=hs.map(b=>b.x),xa=Math.min(...xs)+1.3,xb=Math.max(...xs)-1.3;/* dinding belakang deret kiri & kanan */
  GANG.x=(xa+xb)/2;const g=new THREE.Group();world.add(g);GANG.g=g;const L=GANG.z1-GANG.z0,zc=(GANG.z0+GANG.z1)/2;
  /* jalan gang: cor semen + bingkai bata tipis */
  box(g,1.15,.035,L,'#cfc8bb',GANG.x,0,zc,{edge:false});for(const s of[-1,1])box(g,.08,.05,L,'#a89f90',GANG.x+s*.6,0,zc,{edge:false,cs:false});
  for(let z=GANG.z0+.8;z<GANG.z1;z+=1.6)box(g,1.1,.004,.03,'#b5ad9f',GANG.x,.036,z,{edge:false,cs:false});
  /* lampu kabel zig-zag: bergantian dari dinding belakang kiri ke kanan */
  const zs=[...new Set(hs.map(b=>+b.z.toFixed(2)))].sort((a,b)=>a-b),pts=[];
  zs.forEach((z,i)=>{pts.push([xa+.05,2.0,z-.9]);pts.push([xb-.05,2.0,z+.9])});
  const wireM=MP('#2b2420'),bulbG=new THREE.SphereGeometry(.055,8,6);GANG.bulbM=new THREE.MeshBasicMaterial({color:0xffc46b});
  for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],n=7;
    for(let k=0;k<=n;k++){if(k===n&&i<pts.length-2)continue;const t=k/n,sag=Math.sin(t*Math.PI)*.28,P=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag,a[2]+(b[2]-a[2])*t];
      if(k<n){const t2=(k+1)/n,s2=Math.sin(t2*Math.PI)*.28,Q=[a[0]+(b[0]-a[0])*t2,a[1]+(b[1]-a[1])*t2-s2,a[2]+(b[2]-a[2])*t2],len=Math.hypot(Q[0]-P[0],Q[1]-P[1],Q[2]-P[2]);
        const w=new THREE.Mesh(new THREE.BoxGeometry(.012,.012,len),wireM);w.position.set((P[0]+Q[0])/2,(P[1]+Q[1])/2,(P[2]+Q[2])/2);w.lookAt(Q[0],Q[1],Q[2]);g.add(w)}
      const m=new THREE.Mesh(bulbG,GANG.bulbM);m.position.set(P[0],P[1]-.07,P[2]);g.add(m);GANG.bulbs.push(m)}}
  /* jemuran di belakang tiap rumah */
  const CC=['#c2412f','#3f7fb5','#e3b23c','#3f8a5e','#f6f4ef','#e88aa0','#7b5ea7','#2b9fa3','#d2693f','#2b2420','#f0dc9c'];
  hs.forEach(b=>{const sd=b.x<GANG.x?1:-1,x=b.x+sd*1.3+sd*.62,z0=b.z-.95,z1=b.z+.95;
    for(const z of[z0,z1])add(CYL(.03,.035,1.55,6),'#8d8678',g,x,.78,z,{edge:false});
    {const w=new THREE.Mesh(new THREE.BoxGeometry(.01,.01,z1-z0),wireM);w.position.set(x,1.5,b.z);g.add(w)}
    let z=z0+.18;while(z<z1-.2){const kind=rpk(['kaos','kaos','celana','handuk','sarung','daster','kaos']),c=rpk(CC),it=new THREE.Group();it.position.set(x,1.5,z);let wz=.3;
      if(kind==='kaos'){box(it,.03,.42,.3,c,0,-.44,0,{edge:false});box(it,.03,.12,.5,c,0,-.14,0,{edge:false});wz=.5}
      else if(kind==='celana'){for(const s of[-1,1])box(it,.03,.5,.13,c,0,-.52,s*.08,{edge:false});box(it,.03,.1,.32,c,0,-.12,0,{edge:false});wz=.34}
      else if(kind==='handuk'){box(it,.03,.55,.36,c,0,-.56,0,{edge:false});box(it,.031,.05,.36,'#f6f4ef',0,-.5,0,{edge:false,cs:false});wz=.38}
      else if(kind==='sarung'){box(it,.03,.6,.46,c,0,-.61,0,{edge:false});for(let k=0;k<3;k++)box(it,.031,.03,.46,'#f6f4ef',0,-.3-k*.15,0,{edge:false,cs:false});wz=.48}
      else{box(it,.03,.68,.34,c,0,-.7,0,{edge:false});box(it,.031,.06,.34,'#f6f4ef',0,-.4,0,{edge:false,cs:false});wz=.36}
      box(it,.04,.05,.03,'#e3b23c',0,-.01,-wz*.3,{edge:false,cs:false});box(it,.04,.05,.03,'#e3b23c',0,-.01,wz*.3,{edge:false,cs:false});
      g.add(it);GANG.clothes.push({o:it,ph:Math.random()*6});z+=wz+.08}});}
try{gangBuild()}catch(e){console.error(e)}
/* lampu lebih terang saat gelap, jemuran bergoyang tertiup angin */
tween(1e12,()=>{const dark=HOUR>=17.5||HOUR<6;if(GANG.bulbM)GANG.bulbM.color.setHex(dark?0xffd27a:0xc9a46a);
  for(const c of GANG.clothes)c.o.rotation.z=Math.sin(T*1.6+c.ph)*.12});
