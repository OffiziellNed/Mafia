/* Mafia: Kota Kecil — jendela bercahaya malam untuk bangunan ber-PKM.kaca (puskesmas 85, Kantor Bupati 87, pos satpam 89, Pasar Sembako 90).
   Tiap jendela dicari otomatis dari geometri kaca (segitiga dikelompokkan menurut arah & letak): kaca menyala hangat + pendar di depan kaca + sorot di tanah.
   Satu mesh pendar per bangunan; siang tidak digambar. Kecerahan ikut lampu jalan (POOLM.opacity, 11 dayNight). */
const CHJ={m:null,t:0};
function chjBuat(k){k.userData.chj=1;const p=k.geometry.attributes.position,a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),n=new THREE.Vector3(),q=new THREE.Vector3(),J=[];
  for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);n.copy(b).sub(a).cross(q.copy(c).sub(a));if(n.lengthSq()<1e-12)continue;n.normalize();if(Math.abs(n.y)>.3)continue;
    q.copy(a).add(b).add(c).divideScalar(3);let w=J.find(w=>w.n.dot(n)>.95&&Math.abs(q.clone().sub(w.o).dot(n))<.12&&w.bb.distanceToPoint(q)<.12);
    if(!w){w={n:n.clone(),o:q.clone(),bb:new THREE.Box3()};J.push(w)}w.bb.expandByPoint(a).expandByPoint(b).expandByPoint(c)}
  k.updateWorldMatrix(true,false);const inv=new THREE.Matrix4().copy(k.matrixWorld).invert(),yt=new THREE.Vector3().setFromMatrixPosition(k.matrixWorld).setY(.07).applyMatrix4(inv).y;
  const P=[],U=[],I=[];const kw=(o,u,v)=>{const i=P.length/3;for(const[s,t]of[[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(o.x+u.x*s+v.x*t,o.y+u.y*s+v.y*t,o.z+u.z*s+v.z*t);U.push((s+1)/2,(t+1)/2)}I.push(i,i+1,i+2,i,i+2,i+3)};
  for(const w of J){const o=w.bb.getCenter(new THREE.Vector3()),s=w.bb.getSize(new THREE.Vector3()),t=new THREE.Vector3(w.n.z,0,-w.n.x),lw=Math.abs(s.x*t.x)+Math.abs(s.z*t.z),lh=s.y;if(lw<.12||lh<.12)continue;
    kw(o.clone().addScaledVector(w.n,.09),t.clone().multiplyScalar(lw*.5+.3),new THREE.Vector3(0,lh*.5+.3,0));
    if(w.bb.min.y-yt<1.5){const g=o.clone().addScaledVector(w.n,.75);g.y=yt;kw(g,t.clone().multiplyScalar(lw*.5+.45),w.n.clone().multiplyScalar(-.85))}}
  if(!P.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
  const h=new THREE.Mesh(g,CHJ.m);h.renderOrder=3;h.raycast=()=>{};h.userData.keep=1;k.add(h)}
/* los Pasar Sembako terbuka: lantai & dinding rak ikut terang oleh lampu gantung */
function chjPasar(){const b=typeof PSB!=='undefined'&&PSB.b;if(!b||!b.g||b.g.userData.chj)return;b.g.userData.chj=1;const y0=PSB.y-b.g.position.y;
  for(const[x,y,z,w,h,rx]of[[0,.14,.1,6.6,4.6,-Math.PI/2],[-1.6,1.15,-1.5,3.2,2.4,0],[1.6,1.15,-1.5,3.2,2.4,0],[0,.05,2.9,6,2.6,-Math.PI/2]]){const p=new THREE.Mesh(POOLG,CHJ.m);p.position.set(x,y+y0,z);p.scale.set(w,h,1);p.rotation.x=rx;p.renderOrder=3;p.raycast=()=>{};p.userData.keep=1;b.g.add(p)}}
{const dn0=dayNight,EM=new THREE.Color('#ffc765'),PT=new THREE.Color('#ffffff'),GL_=new THREE.Color('#5a4a3a');dayNight=function(){const r=dn0.apply(this,arguments);try{
  if(!CHJ.m){CHJ.m=new THREE.MeshBasicMaterial({map:GLOWT,color:'#ffbe62',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});CHJ.m.userData.shared=1}
  const o=Math.min(1,POOLM.opacity*1.6);CHJ.m.opacity=o*.6;CHJ.m.visible=o>.02;
  if(PKM.kaca){PKM.kaca.emissive.copy(EM).multiplyScalar(o*.85);PKM.kaca.color.copy(PT).lerp(GL_,o)}
  if(o>.02&&T-CHJ.t>2){CHJ.t=T;const L=[];world.traverse(k=>{if(k.isMesh&&k.material===PKM.kaca&&!k.userData.chj)L.push(k)});L.forEach(chjBuat);chjPasar()}}catch(e){if(!CHJ.err){CHJ.err=1;console.warn('[cahaya jendela]',e)}}return r}}
