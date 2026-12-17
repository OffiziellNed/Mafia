/* Mafia: Kota Kecil — Rumput lebat bergaya kartun:
   ribuan rumpun daun rumput yang bergoyang tertiup angin, bunga kecil putih/ungu, pakis, dan batu ungu keabuan.
   Hanya tumbuh di tanah lapang: tidak di jalan/trotoar, plaza, tanah galian, gedung, sungai, pantai. */
const GRASS={t:{value:0}},GRASSC="#8cbd52";
function grassOK(x,z,m=0){/* alun-alun (lapangan rumput di tengah bundaran): rumput & bunga tumbuh, tapi tanpa batu */if(Math.hypot(x-RC[0],z-RC[1])<3.95)return m<.5;if(x>coastX(z)-7)return false;if(gd(RG,x,z,4)<2.75+m)return false;if(inCells(PLZ,x,z)||inCells(DIRT,x,z))return false;
  if(typeof inRiv==='function'&&inRiv(x,z))return false;if(md(x,z,RIV)<3.1+m)return false;for(const r of RECTS)if(Math.abs(r.x-x)<r.hw+r.hd+2&&Math.abs(r.z-z)<r.hw+r.hd+2&&dRect(r,x,z)<.15+m)return false;return true}
function grassMat(){const m=new THREE.MeshToonMaterial({gradientMap:gm,vertexColors:true,side:THREE.DoubleSide});
  m.onBeforeCompile=s=>{s.uniforms.uT=GRASS.t;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',
    `vec3 transformed=vec3(position);float hh=max(position.y,0.);
#ifdef USE_INSTANCING
vec4 ip=instanceMatrix[3];
#else
vec4 ip=vec4(0.);
#endif
float wv=sin(uT*1.6+ip.x*.45+ip.z*.3)*.6+sin(uT*2.7+ip.x*1.3)*.25;transformed.x+=wv*hh*.55;transformed.z+=cos(uT*1.2+ip.z*.4)*hh*.25;`);s.fragmentShader=s.fragmentShader.replace("#include <normal_fragment_begin>","float faceDirection=1.0;vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;")};return m}
function tuftGeo(){const pos=[],col=[],c0=new THREE.Color(GRASSC),c1=new THREE.Color('#a9d062');const N=10;
  for(let i=0;i<N;i++){const a=i/N*Math.PI*2+Math.random()*.6,r=.02+Math.random()*.13,bx=Math.cos(a)*r,bz=Math.sin(a)*r,h=.16+Math.random()*.14,w=.024+Math.random()*.014,lean=.05+Math.random()*.08;
    const px=-Math.sin(a)*w,pz=Math.cos(a)*w,tx=bx+Math.cos(a)*lean,tz=bz+Math.sin(a)*lean;
    pos.push(bx-px,0,bz-pz,bx+px,0,bz+pz,tx,h,tz);col.push(c0.r,c0.g,c0.b,c0.r,c0.g,c0.b,c1.r,c1.g,c1.b)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
  const n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,0);return g}
function fernGeo(){const pos=[],col=[],c0=new THREE.Color('#2f6b2a'),c1=new THREE.Color('#5ea24a');
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2,L=.32+Math.random()*.12,dx=Math.cos(a),dz=Math.sin(a);
    for(let k=0;k<5;k++){const t0=k/5,t1=(k+1)/5,y0=Math.sin(t0*2.2)*.2,y1=Math.sin(t1*2.2)*.2,w=.07*(1-t0*.8);
      const x0=dx*L*t0,z0=dz*L*t0,x1=dx*L*t1,z1=dz*L*t1;pos.push(x0-dz*w,y0,z0+dx*w,x0+dz*w,y0,z0-dx*w,x1,y1,z1);const c=c0.clone().lerp(c1,t1);for(let j=0;j<3;j++)col.push(c.r,c.g,c.b)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
  const n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,0);return g}
function flowerGeo(){const pos=[],col=[],w=new THREE.Color('#ffffff'),s=new THREE.Color('#3f7a2c');
  pos.push(-.006,0,0,.006,0,0,0,.12,0);for(let j=0;j<3;j++)col.push(s.r,s.g,s.b);
  for(let i=0;i<5;i++){const a=i/5*Math.PI*2,b=a+.6;pos.push(0,.12,0,Math.cos(a)*.035,.125,Math.sin(a)*.035,Math.cos(b)*.035,.125,Math.sin(b)*.035);for(let j=0;j<3;j++)col.push(w.r,w.g,w.b)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
  const n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,0);return g}
function grassBuild(){const xs=B.map(b=>b.x),zs=B.map(b=>b.z),X0=Math.min(...xs)-10,X1=Math.max(...xs)+6,Z0=Math.min(...zs)-10,Z1=Math.max(...zs)+10;
  const sp=.38,tufts=[],ferns=[],flowers=[],rocks=[];
  for(let x=X0;x<X1;x+=sp)for(let z=Z0;z<Z1;z+=sp){const px=x+(Math.random()-.5)*sp*.9,pz=z+(Math.random()-.5)*sp*.9;if(!grassOK(px,pz))continue;
    const n=Math.sin(px*.21)*Math.cos(pz*.17)+Math.sin(px*.07+pz*.11)*.6;if(n<-.75&&Math.random()<.6)continue;tufts.push([px,pz,n]);
    const r=Math.random();if(r<.022)flowers.push([px+.1,pz]);else if(r<.026&&grassOK(px,pz,.35))ferns.push([px,pz]);else if(r<.0275&&grassOK(px,pz,.6))rocks.push([px,pz])}
  const M=grassMat(),dm=new THREE.Object3D(),C=new THREE.Color();
  const inst=(geo,list,fn)=>{if(!list.length)return null;const im=new THREE.InstancedMesh(geo,M,list.length);list.forEach((p,i)=>{fn(dm,p,C);dm.position.set(p[0],-.05,p[1]);dm.updateMatrix();im.setMatrixAt(i,dm.matrix);im.setColorAt(i,C)});
    im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.receiveShadow=true;im.castShadow=false;im.raycast=()=>{};im.frustumCulled=false;world.add(im);return im};
  GRASS.tufts=inst(tuftGeo(),tufts,(o,p,c)=>{o.rotation.set(0,Math.random()*6.3,0);const s=.75+Math.random()*.55+Math.max(0,p[2])*.25;o.scale.set(s,s*(.85+Math.random()*.4),s);
    {const v=.93+Math.random()*.09+(p[2]>.6?.04:0);c.setRGB(v,v+Math.random()*.03,v-.04+Math.random()*.06)}});
  GRASS.ferns=inst(fernGeo(),ferns,(o,p,c)=>{o.rotation.set(0,Math.random()*6.3,0);const s=.9+Math.random()*.6;o.scale.set(s,s,s);c.setRGB(1,1,1)});
  GRASS.flowers=inst(flowerGeo(),flowers,(o,p,c)=>{o.rotation.set(0,Math.random()*6.3,0);const s=.8+Math.random()*.5;o.scale.set(s,s,s);if(Math.random()<.35)c.set(rpk(['#b98ae0','#9d7bd8','#f3e27a']));else c.setRGB(1,1,1)});
  {const g=new THREE.Group();for(const[x,z]of rocks){const r=.14+Math.random()*.22,m=add(new THREE.DodecahedronGeometry(r,0),rpk(['#8d84a0','#7a7290','#9a92aa']),g,x,r*.35,z,{});m.rotation.set(Math.random(),Math.random()*6,Math.random());m.scale.y=.75}if(rocks.length){mergeGroup(g);world.add(g)}}
  GRASS.n=tufts.length;if(typeof GROUNDM!=="undefined"&&GROUNDM)GROUNDM.color.set(GRASSC)}
try{grassBuild()}catch(e){console.error(e)}
{let lt=T;tween(1e12,()=>{GRASS.t.value+=Math.min(.1,Math.max(0,T-lt))*(RAIN.on?1.8:1);lt=T})}
