/* Mafia: Kota Kecil — Taman Mercusuar di belokan Damkar–Rumah Deret (model/taman-mercusuar.glb): mercusuar mini yang menyala malam hari,
   bangku, ayunan, meja payung. Warga duduk & lewat; bubar kalau hujan. */
const TMC={org:[],jln:[],t:0};
/* Gerobak Bakso 1 di belokan ini dihapus (slot B tetap, ditandai gone seperti 03) */
{const b=B.find(b=>b.name==='Gerobak Bakso 1'&&b.kind==='pkl');if(b){rmR(b);b.gone=1;b.kind='hapus';b.tag=null;delete named[b.name];if(b.g)world.remove(b.g);
  for(let i=farmers.length-1;i>=0;i--){const f=farmers[i];if(f.idle&&Math.hypot(b.x-f.o.position.x,b.z-f.o.position.z)<1.8){world.remove(f.o);farmers.splice(i,1)}}}}
{const X=42.95,Z=-2.4,PI=Math.PI,H=PI/2;
const bersih=L=>{const f=()=>{L.forEach(clearArea);const O=new THREE.Matrix4().makeScale(0,0,0),m=new THREE.Matrix4(),v=new THREE.Vector3();world.traverse(im=>{if(!im.isInstancedMesh||im.geometry.type!=='ConeGeometry')return;im.updateWorldMatrix(true,false);let ch=0;for(let i=0;i<im.count;i++){im.getMatrixAt(i,m);v.setFromMatrixPosition(m).applyMatrix4(im.matrixWorld);if(v.y<1.2&&L.some(r=>dRect(r,v.x,v.z)<.05)){im.setMatrixAt(i,O);ch=1}}if(ch)im.instanceMatrix.needsUpdate=true})};f();wait(3,f)};
const duduk=(x,z,y,ry,jam,p=person())=>{p.position.set(X+x,y,Z+z);p.rotation.y=ry;world.add(p);sitDown(p);wait(.1,()=>{sitDown(p);p.position.y=y});TMC.org.push({p,jam})};
glbMuat('taman-mercusuar.glb',sc=>{const m=TMC.m=KPR.halaman(sc,X,Z,0,(B.find(b=>b.name==='Rumah Deret 1')||{}).id,.062);
  kolamCahaya(m,0,.11,0,4.2,4.2);kolamCahaya(m,-2.4,.1,-1.5,2.2,2.6);kolamCahaya(m,1.95,.1,1.8,1.6,1.4);
  /* lampu mercusuar: dua berkas sorot berputar, hanya malam (ikut lampu jalan POOLM) */{const S=TMC.sorot=new THREE.Group();S.position.y=2.68;S.userData.keep=1;const G=new THREE.CylinderGeometry(.62,.09,5.2,18,1,true),q=G.attributes.position,W=[];for(let i=0;i<q.count;i++){const f=q.getY(i)>0?0:1;W.push(f,f*.86,f*.55)}G.setAttribute('color',new THREE.Float32BufferAttribute(W,3));G.translate(0,2.75,0);G.rotateZ(-H-.05);
    TMC.mt=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});for(const s of[0,PI]){const k=new THREE.Mesh(G,TMC.mt);k.rotation.y=s;k.renderOrder=4;k.raycast=()=>{};k.userData.keep=k.userData.noink=1;S.add(k)}S.visible=false;m.add(S)}
  for(const[x,z,w,d]of[[0,0,1.1,1.1],[1.95,1.75,.35,1],[-2.6,1.75,1.5,.8],[-2.35,-2.2,.55,.55],[-2.55,-.75,.55,.55],[0,1.72,.9,.35],[1.72,.35,.35,.9]])RECTS.push(mkRect(X+x,Z+z,w,d,0));
  bersih([mkRect(41.3,-2.8,3.4,5.6,0),mkRect(43.6,-1.7,1.6,3.8,0),mkRect(44.8,-.6,1,2,0)]);kmbTebang((x,z)=>x>39.5&&x<45.5&&z>-5.8&&z<.6);
  const S=()=>inH(6,22);duduk(-.22,1.6,.07,PI,S);duduk(.22,1.6,.07,PI,()=>inH(15,22));duduk(1.6,.35,.07,-H,()=>inH(7,20));duduk(-2.82,-2.2,.08,H,()=>inH(10,22));duduk(-1.88,-2.2,.08,-H,()=>inH(10,22));duduk(-3.02,-.75,.08,H,()=>inH(16,22));TMC.ayun=TMC.org.length;duduk(-2.6,1.75,.13,0,()=>inH(8,19));
  /* warga lewat: trotoar -> keliling mercusuar -> trotoar */const J=[[1.5,-2.35],[1.0,-1.62],[.6,-1.0],[.95,.15],[.45,.95],[-.6,.8],[-1,-.1],[-1.1,-.65],[-1.8,-1.55],[-1.85,-3.6]].map(([x,z])=>[X+x,Z+z]);
  for(let i=0;i<2;i++){const p=person();p.visible=false;p.position.set(...[J[0][0],.1,J[0][1]]);world.add(p);const q={p,bal:i,sibuk:0,jeda:3+i*14};TMC.jln.push(q)}TMC.J=J});
const tik=dt=>{const hujan=RAIN.on&&RAIN.k>.3,cx=camera.position.x,cz=camera.position.z;
  for(const q of TMC.jln){if(q.sibuk)continue;q.jeda-=dt;if(q.jeda>0||hujan||!inH(6,22))continue;q.sibuk=1;const P=q.bal?TMC.J.slice().reverse():TMC.J;q.p.position.set(P[0][0],.1,P[0][1]);q.p.visible=true;mover(q.p,P,.75,0,()=>{q.p.visible=false;q.sibuk=0;q.bal=1-q.bal;q.jeda=8+Math.random()*18})}
  if(TMC.sorot){const o=Math.min(1,POOLM.opacity*1.6);TMC.sorot.visible=o>.03;TMC.mt.opacity=o*.55;TMC.sorot.rotation.y+=dt*.7;
    if(!TMC.halo&&CHJ.m){TMC.halo=[0,PI/3,-PI/3].map(r=>{const h=new THREE.Mesh(POOLG,CHJ.m);h.position.set(0,2.7,0);h.rotation.y=r;h.scale.set(1.9,1.7,1);h.renderOrder=3;h.raycast=()=>{};h.userData.keep=1;TMC.m.add(h);return h})}}
  TMC.t-=dt;if(TMC.t>0)return;TMC.t=1;for(const o of TMC.org)o.p.visible=!hujan&&o.jam()&&Math.hypot(o.p.position.x-cx,o.p.position.z-cz)<60};
{let t0=T,err=0;tween(1e12,()=>{const dt=Math.min(.05,Math.max(0,T-t0));t0=T;try{tik(dt)}catch(e){if(!err){err=1;console.warn('[taman mercusuar] tik',e)}}})}}
