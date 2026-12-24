/* Mafia: Kota Kecil — Taman Mercusuar di belokan Damkar–Rumah Deret (model/taman-mercusuar.glb): mercusuar mini yang menyala malam hari,
   bangku, ayunan, meja payung di samping Gerobak Bakso. Warga duduk & lewat; bubar kalau hujan. */
const TMC={org:[],jln:[],t:0};
{const X=42.95,Z=-2.4,PI=Math.PI,H=PI/2;
const bersih=L=>{const f=()=>{L.forEach(clearArea);const O=new THREE.Matrix4().makeScale(0,0,0),m=new THREE.Matrix4(),v=new THREE.Vector3();world.traverse(im=>{if(!im.isInstancedMesh||im.geometry.type!=='ConeGeometry')return;im.updateWorldMatrix(true,false);let ch=0;for(let i=0;i<im.count;i++){im.getMatrixAt(i,m);v.setFromMatrixPosition(m).applyMatrix4(im.matrixWorld);if(v.y<1.2&&L.some(r=>dRect(r,v.x,v.z)<.05)){im.setMatrixAt(i,O);ch=1}}if(ch)im.instanceMatrix.needsUpdate=true})};f();wait(3,f)};
const duduk=(x,z,y,ry,jam,p=person())=>{p.position.set(X+x,y,Z+z);p.rotation.y=ry;world.add(p);sitDown(p);wait(.1,()=>{sitDown(p);p.position.y=y});TMC.org.push({p,jam})};
glbMuat('taman-mercusuar.glb',sc=>{const m=TMC.m=KPR.halaman(sc,X,Z,0,(B.find(b=>b.name==='Gerobak Bakso 1')||{}).id,.062);
  kolamCahaya(m,0,.11,0,4.2,4.2);kolamCahaya(m,-2.4,.1,-1.5,2.2,2.6);kolamCahaya(m,1.6,.1,1.9,2,1.6);
  for(const[x,z,w,d]of[[0,0,1.1,1.1],[1.62,1.55,.5,1.9],[-2.6,1.75,1.5,.8],[-2.35,-2.2,.55,.55],[-2.55,-.75,.55,.55],[0,1.72,.9,.35],[1.72,.35,.35,.9]])RECTS.push(mkRect(X+x,Z+z,w,d,0));
  bersih([mkRect(41.3,-2.8,3.4,5.6,0),mkRect(43.6,-1.7,1.6,3.8,0),mkRect(44.8,-.6,1,2,0)]);kmbTebang((x,z)=>x>39.5&&x<45.5&&z>-5.8&&z<.6);
  const S=()=>inH(6,22);duduk(-.22,1.6,.07,PI,S);duduk(.22,1.6,.07,PI,()=>inH(15,22));duduk(1.6,.35,.07,-H,()=>inH(7,20));duduk(-2.82,-2.2,.08,H,()=>inH(10,22));duduk(-1.88,-2.2,.08,-H,()=>inH(10,22));duduk(-3.02,-.75,.08,H,()=>inH(16,22));TMC.ayun=TMC.org.length;duduk(-2.6,1.75,.13,0,()=>inH(8,19));
  /* warga lewat: trotoar -> keliling mercusuar -> trotoar */const J=[[1.5,-2.35],[1.0,-1.62],[.6,-1.0],[.95,.15],[.45,.95],[-.6,.8],[-1,-.1],[-1.1,-.65],[-1.8,-1.55],[-1.85,-3.6]].map(([x,z])=>[X+x,Z+z]);
  for(let i=0;i<2;i++){const p=person();p.visible=false;p.position.set(...[J[0][0],.1,J[0][1]]);world.add(p);const q={p,bal:i,sibuk:0,jeda:3+i*14};TMC.jln.push(q)}TMC.J=J});
const tik=dt=>{const hujan=RAIN.on&&RAIN.k>.3,cx=camera.position.x,cz=camera.position.z;
  for(const q of TMC.jln){if(q.sibuk)continue;q.jeda-=dt;if(q.jeda>0||hujan||!inH(6,22))continue;q.sibuk=1;const P=q.bal?TMC.J.slice().reverse():TMC.J;q.p.position.set(P[0][0],.1,P[0][1]);q.p.visible=true;mover(q.p,P,.75,0,()=>{q.p.visible=false;q.sibuk=0;q.bal=1-q.bal;q.jeda=8+Math.random()*18})}
  TMC.t-=dt;if(TMC.t>0)return;TMC.t=1;for(const o of TMC.org)o.p.visible=!hujan&&o.jam()&&Math.hypot(o.p.position.x-cx,o.p.position.z-cz)<60};
{let t0=T,err=0;tween(1e12,()=>{const dt=Math.min(.05,Math.max(0,T-t0));t0=T;try{tik(dt)}catch(e){if(!err){err=1;console.warn('[taman mercusuar] tik',e)}}})}}
