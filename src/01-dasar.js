let GANGB=0;
/* Mafia: Kota Kecil — Dasar: helper, renderer, material, geometri */
const $=s=>document.querySelector(s);
let seed=7;const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pick=a=>a[Math.floor(rnd()*a.length)];
let R=rnd;const rp=a=>a[Math.floor(R()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- RENDERER ---------- */
const cv=$('#c');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;let FRM=0;renderer.shadowMap.type=THREE.PCFShadowMap;
const scene=new THREE.Scene();const BG=0xEFE6D2;
scene.background=new THREE.Color(BG);scene.fog=new THREE.Fog(BG,120,230);
const camera=new THREE.PerspectiveCamera(34,1,.5,600);
const hemi=new THREE.HemisphereLight(0xfff4e2,0x8d8270,.8);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff0d4,.72);sun.position.set(70,80,5);sun.target.position.set(26,0,26);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-55,right:55,top:55,bottom:-55,near:1,far:260});sun.shadow.bias=-.0008;
scene.add(sun,sun.target);
const gm=new THREE.DataTexture(new Uint8Array([125,200,255]),3,1,THREE.LuminanceFormat);
gm.minFilter=gm.magFilter=THREE.NearestFilter;gm.generateMipmaps=false;gm.needsUpdate=true;
const MC={},GL={},GC={},EC=new Map();
const M=c=>MC[c]||(MC[c]=Object.assign(new THREE.MeshToonMaterial({color:c,gradientMap:gm}),{userData:{shared:1}}));
/* ---------- GAYA CEL: bayangan 2 nada, rim light, kilau spekular, garis tinta ---------- */
(()=>{const C=THREE.ShaderChunk,L=THREE.ShaderLib.toon;
  C.lights_toon_pars_fragment=C.lights_toon_pars_fragment.replace(/void RE_Direct_Toon[\s\S]*?\n}\n/,`void RE_Direct_Toon( const in IncidentLight directLight, const in GeometricContext geometry, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	float nl=dot(geometry.normal,directLight.direction);
	vec3 irradiance=directLight.color*smoothstep(-0.015,0.045,nl);
	#ifndef PHYSICALLY_CORRECT_LIGHTS
		irradiance*=PI;
	#endif
	reflectedLight.directDiffuse+=irradiance*BRDF_Diffuse_Lambert(material.diffuseColor);
}
`).replace('reflectedLight.indirectDiffuse += irradiance','reflectedLight.indirectDiffuse += irradiance*vec3(.86,.89,1.05)');
  const OL='vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;';
  L.fragmentShader=L.fragmentShader.replace(OL,OL+`
#if defined(CEL_RIM)||defined(CEL_SPEC)
{vec3 Vd=normalize(vViewPosition);float ndv=clamp(dot(normal,Vd),0.,1.);
#if NUM_DIR_LIGHTS>0
vec3 Ld=directionalLights[0].direction;vec3 Lc=directionalLights[0].color;
#else
vec3 Ld=vec3(0.,1.,0.);vec3 Lc=vec3(1.);
#endif
#ifdef CEL_RIM
float rim=smoothstep(.56,.68,1.-ndv)*clamp(dot(normal,Ld)*.7+.5,0.,1.);
outgoingLight+=(diffuseColor.rgb*.55+.3)*Lc*rim*CEL_RIM;
#endif
#ifdef CEL_SPEC
float sp=smoothstep(.93,.95,dot(normal,normalize(Ld+Vd)));
outgoingLight+=Lc*sp*CEL_SPEC;
#endif
}
#endif`)})();
/* material karakter/kendaraan: k='kulit'|'baju'|'kilap'|'kaca'|'cat' */
const CELK={baju:{CEL_RIM:'.55'},kulit:{CEL_RIM:'.6',CEL_SPEC:'.12'},kilap:{CEL_RIM:'.55',CEL_SPEC:'.55'},kaca:{CEL_RIM:'.35'},cat:{CEL_RIM:'.45',CEL_SPEC:'.5'}},MPC={};
function MP(c,k='baju',o){const key=c+'|'+k+(o&&o.ds?'|d':'');if(MPC[key])return MPC[key];const m=new THREE.MeshToonMaterial({color:c,gradientMap:gm});m.defines=Object.assign({},CELK[k]);if(o&&o.ds)m.side=THREE.DoubleSide;m.userData.shared=1;return MPC[key]=m}
/* garis tinta: lambung terbalik (back-face) yang digelembungkan sepanjang normal halus, tebal tetap ~1.6 px */
const INK=new THREE.ShaderMaterial({uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{k:{value:.001},color:{value:new THREE.Color(0x221a16)}}]),fog:true,side:THREE.BackSide,
  vertexShader:`uniform float k;attribute vec3 onorm;
#include <common>
#include <fog_pars_vertex>
void main(){vec4 mvPosition=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*onorm);mvPosition.xyz+=n*k*clamp(-mvPosition.z,1.,400.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,fragmentShader:`uniform vec3 color;
#include <common>
#include <fog_pars_fragment>
void main(){gl_FragColor=vec4(color,1.);
#include <fog_fragment>
}`});
const inkK=()=>{INK.uniforms.k.value=1.6*2*Math.tan(camera.fov*Math.PI/360)/Math.max(400,innerHeight)};inkK();addEventListener('resize',inkK);
function inkMesh(geos){let n=0;geos.forEach(q=>n+=q.attributes.position.count);if(!n)return null;const P=new Float32Array(n*3),N=new Float32Array(n*3);let o=0;
  geos.forEach(q=>{P.set(q.attributes.position.array,o*3);N.set(q.attributes.normal.array,o*3);o+=q.attributes.position.count;q.dispose()});
  const mp=new Map(),idx=new Int32Array(n);for(let i=0;i<n;i++){const key=Math.round(P[i*3]*400)+','+Math.round(P[i*3+1]*400)+','+Math.round(P[i*3+2]*400);let j=mp.get(key);if(j===undefined){j=mp.size;mp.set(key,j)}idx[i]=j}
  const A=new Float32Array(mp.size*3),O=new Float32Array(n*3);for(let i=0;i<n;i++){const j=idx[i]*3;A[j]+=N[i*3];A[j+1]+=N[i*3+1];A[j+2]+=N[i*3+2]}
  for(let i=0;i<n;i++){const j=idx[i]*3,l=Math.hypot(A[j],A[j+1],A[j+2])||1;O[i*3]=A[j]/l;O[i*3+1]=A[j+1]/l;O[i*3+2]=A[j+2]/l}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('onorm',new THREE.BufferAttribute(O,3));
  const m=new THREE.Mesh(g,INK);m.castShadow=m.receiveShadow=false;m.raycast=()=>{};m.userData.keep=1;m.userData.isInk=1;return m}
const CHARM=new THREE.MeshToonMaterial({color:'#ffffff',gradientMap:gm,vertexColors:true});CHARM.defines={CEL_RIM:'.5'};
/* gabung semua warna jadi satu mesh ber-vertex-color per jenis material (hemat draw call) */
const VCM={};
function vkey(m){if(!m.userData.shared||m.transparent||m.map||m.vertexColors||m===INK)return null;if(m.type==='MeshToonMaterial'){if(TXSKIP.has('#'+m.color.getHexString()))return null;return 't|'+JSON.stringify(m.defines||{})+'|'+m.side+'|'+(m.flatShading?1:0)}if(m.type==='MeshBasicMaterial')return 'b|'+m.side;return null}
function vmat(k,src){if(VCM[k])return VCM[k];let m;if(src.type==='MeshBasicMaterial')m=new THREE.MeshBasicMaterial({color:'#ffffff',vertexColors:true,side:src.side});
  else{m=new THREE.MeshToonMaterial({color:'#ffffff',gradientMap:gm,vertexColors:true,side:src.side});if(src.defines)m.defines=Object.assign({},src.defines);if(src.onBeforeCompile&&src.defines&&src.defines.TEXK!==undefined){m.onBeforeCompile=src.onBeforeCompile;m.customProgramCacheKey=src.customProgramCacheKey}}
  return VCM[k]=m}
/* outline orang/kendaraan hanya saat kamera dekat */
const INKD=[],_iv=new THREE.Vector3();let INKF=0;
function inkLod(){if(++INKF%8)return;const cp=camera.position;for(let i=INKD.length-1;i>=0;i--){const m=INKD[i];if(!m.parent){INKD.splice(i,1);continue}m.getWorldPosition(_iv);m.visible=_iv.distanceToSquared(cp)<52*52}}
const inkAll=o=>{for(let p=o;p;p=p.parent){if(p.userData.noink)return false;if(p.userData.inkAll)return true}return false};

const TXSKIP=new Set(['#566e7c','#566e7d','#fff1b8']),MTX={};
const TXV=`varying vec3 vWP;varying vec3 vWN;varying vec3 vLP;`,TXF=`varying vec3 vWP;varying vec3 vWN;varying vec3 vLP;float th(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float tn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(th(i),th(i+vec2(1.,0.)),f.x),mix(th(i+vec2(0.,1.)),th(i+vec2(1.,1.)),f.x),f.y);}`;
const TXC=`{vec3 N=normalize(vWN);float ay=abs(N.y);vec2 t=normalize(vec2(-N.z,N.x)+vec2(1e-4,0.));vec2 uv=ay<.95?vec2(dot(vWP.xz,t),vWP.y):vWP.xz;
float g=.93+.09*tn(uv*5.)+.05*tn(uv*19.);float pat=1.;
#if TEXK==1
if(ay<.3){float r=floor(uv.y/.17);float bx=fract((uv.x+mod(r,2.)*.19)/.38),by=fract(uv.y/.17);pat=1.-.075*max(step(bx,.05),step(by,.1));}
else if(ay<.95){float r=floor(vWP.y/.12);float bx=fract((uv.x+mod(r,2.)*.13)/.26),by=fract(vWP.y/.12);pat=.85+.15*smoothstep(0.,.8,by)-.07*step(bx,.06);}
else{float a=max(step(fract(uv.x/.5),.04),step(fract(uv.y/.5),.04));pat=1.-.05*a;}
#elif TEXK==3
float sd=step(ay,.5);g=.95+.07*tn(vLP.xz*20.+vLP.y*9.)+.03*tn(vLP.xz*70.);float seam=step(fract((vLP.z+3.)/.55),.04)*sd*step(.3,vWP.y)*step(vWP.y,.95);float belt=(1.-step(.025,abs(vWP.y-.52)))*sd;
pat=1.-.22*smoothstep(.45,.12,vWP.y)-.16*seam-.12*belt+.12*smoothstep(.6,1.3,vWP.y)*step(.6,ay)+.06*sd*sin(vLP.z*5.+vWP.y*9.);
#else
g=.95+.07*tn(uv*14.)+.03*tn(uv*40.);pat=1.-.13*smoothstep(.5,.05,vWP.y)+.06*smoothstep(.55,.95,vWP.y)*step(.6,ay);
#endif
diffuseColor.rgb*=g*pat;}`;
function MT(c,k){const key=c+'|'+k;if(MTX[key])return MTX[key];const m=new THREE.MeshToonMaterial({color:c,gradientMap:gm});m.defines={TEXK:k};
  m.onBeforeCompile=sh=>{sh.vertexShader=TXV+'\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvLP=transformed;vWP=(modelMatrix*vec4(transformed,1.)).xyz;vWN=normalize(mat3(modelMatrix)*objectNormal);');
    sh.fragmentShader=TXF+'\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+TXC)};m.customProgramCacheKey=()=>'tex'+k;m.userData.shared=1;return MTX[key]=m}
function texify(g,k){g.traverse(o=>{if(!o.isMesh||!o.material||o.material.type!=='MeshToonMaterial')return;const hx='#'+o.material.color.getHexString();if(TXSKIP.has(hx)||MC[hx]!==o.material)return;o.material=MT(hx,k)})}
const glow=c=>GL[c]||(GL[c]=Object.assign(new THREE.MeshBasicMaterial({color:c}),{userData:{shared:1}}));
const LM=new THREE.LineBasicMaterial({color:0x2b2420});
const edgesOf=g=>{if(!EC.has(g))EC.set(g,new THREE.EdgesGeometry(g,25));return EC.get(g)};
function add(geo,mat,p,x,y,z,o={}){
  const m=new THREE.Mesh(geo,typeof mat==='string'?M(mat):mat);m.position.set(x,y,z);
  m.castShadow=o.cs!==false;m.receiveShadow=true;
  if(o.ry)m.rotation.y=o.ry;if(o.rx)m.rotation.x=o.rx;if(o.rz)m.rotation.z=o.rz;
  if(o.edge!==false)m.add(new THREE.LineSegments(edgesOf(geo),LM));if(o.edge!==false||o.ink)m.userData.ink=1;if(o.noink)m.userData.noink=1;p.add(m);return m}
const BX=(w,h,d)=>{const k='b'+w+'_'+h+'_'+d;return GC[k]||(GC[k]=new THREE.BoxGeometry(w,h,d))};
const box=(p,w,h,d,c,x,y,z,o)=>add(BX(w,h,d),c,p,x,y+h/2,z,o);
function prismGeo(w,h,d){const k='p'+w+'_'+h+'_'+d;if(GC[k])return GC[k];
  const a=-w/2,b=w/2,f=d/2,r=-d/2,A=[a,0,f],B=[b,0,f],C=[0,h,f],A2=[a,0,r],B2=[b,0,r],C2=[0,h,r];
  const t=[A,B,C,A2,C2,B2,B,B2,C2,B,C2,C,A,C,C2,A,C2,A2,A,A2,B2,A,B2,B];
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(t.flat(),3));g.computeVertexNormals();return GC[k]=g}
function hipGeo(w,h,d){const k='h'+w+'_'+h+'_'+d;if(GC[k])return GC[k];
  let g=new THREE.ConeGeometry(Math.SQRT1_2,h,4,1);g.rotateY(Math.PI/4);g.scale(w,1,d);g.translate(0,h/2,0);g=g.toNonIndexed();g.computeVertexNormals();return GC[k]=g}
const CYL=(r1,r2,h,s=10)=>{const k='c'+r1+'_'+r2+'_'+h+'_'+s;return GC[k]||(GC[k]=new THREE.CylinderGeometry(r1,r2,h,s))};
const ICO=r=>{const k='i'+r;return GC[k]||(GC[k]=new THREE.IcosahedronGeometry(r,0))};
function gable(p,w,d,y,c,h){ // ridge along longer side
  h=h||Math.min(w,d)*.42;if(w>=d){box(p,w+.4,.09,.14,'#5d4a3a',0,y+h-.04,0,{edge:false});return add(prismGeo(d+.3,h,w+.3),c,p,0,y,0,{ry:Math.PI/2})}
  box(p,.14,.09,d+.4,'#5d4a3a',0,y+h-.04,0,{edge:false});return add(prismGeo(w+.3,h,d+.3),c,p,0,y,0)}
const hip=(p,w,d,y,c,h)=>add(hipGeo(w+.4,h||Math.min(w,d)*.4,d+.4),c,p,0,y,0);
/* AC outdoor: badan, kipas berjeruji di depan, kisi samping, kaki, pipa */
function acUnit(p,x,y,z,ry){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry||0;p.add(g);
  box(g,.04,.05,.3,'#5d5a55',-.24,0,0,{edge:false,cs:false});box(g,.04,.05,.3,'#5d5a55',.24,0,0,{edge:false,cs:false});
  box(g,.64,.44,.28,'#ebe8e1',0,.05,0);
  add(CYL(.165,.165,.02,16),'#3d3a36',g,-.1,.27,.145,{rx:Math.PI/2,edge:false,cs:false});
  add(CYL(.13,.13,.025,16),'#8f8b84',g,-.1,.27,.15,{rx:Math.PI/2,edge:false,cs:false});
  add(CYL(.035,.035,.03,8),'#3d3a36',g,-.1,.27,.16,{rx:Math.PI/2,edge:false,cs:false});
  for(const k of[-1,0,1])box(g,.012,.3,.012,'#3d3a36',-.1+k*.07,.12,.162,{edge:false,cs:false});
  for(let i=0;i<4;i++)box(g,.16,.018,.01,'#a8a49c',.2,.14+i*.07,.145,{edge:false,cs:false});
  add(CYL(.022,.022,.32,6),'#c9c4ba',g,.27,.1,-.15,{edge:false,cs:false});return g}
const flat=(p,w,d,y,c,noAC)=>{box(p,w+.15,.22,d+.15,c,0,y,0);
  if(noAC||w*d<3)return;const n=1+(Math.random()<.5?1:0)+(w*d>14?1:0),used=[];
  for(let i=0;i<n;i++){for(let t=0;t<8;t++){const x=(Math.random()-.5)*(w-1.1),z=(Math.random()-.5)*(d-1.1);if(used.some(u=>Math.hypot(u[0]-x,u[1]-z)<.9))continue;used.push([x,z]);
    const ry=Math.abs(x)/w>Math.abs(z)/d?(x>0?Math.PI/2:-Math.PI/2):(z>0?0:Math.PI);acUnit(p,x,y+.22,z,ry);break}}};
function win(p,w,d,h,fl,both=true){const n=Math.max(1,Math.floor((w-.5)/1.15));
  for(let f=0;f<fl;f++)for(let i=0;i<n;i++){const x0=-(n-1)*1.15/2+i*1.15,y=h*(f+.5)/fl-.28;
    for(const sd of both?[1,-1]:[1]){const z=sd*d/2,x=x0+(sd<0&&typeof GANGB!=='undefined'&&GANGB?.55:0);/* rumah tepi gang: jendela belakang digeser, ada pintu belakang */box(p,.6,.7,.04,'#f4efe4',x,y-.07,z+sd*.02,{edge:false,cs:false});box(p,.46,.54,.05,rnd()<.68?'#566e7c':'#566e7d',x,y,z+sd*.035,{edge:false,cs:false});
      box(p,.04,.54,.06,'#f4efe4',x,y,z+sd*.04,{edge:false,cs:false});box(p,.46,.04,.06,'#f4efe4',x,y+.27,z+sd*.04,{edge:false,cs:false});box(p,.7,.05,.14,'#d9d1c2',x,y-.1,z+sd*.07,{edge:false,cs:false})}}}
const door=(p,d,c='#5a4030',x=0)=>{box(p,.78,1.08,.04,'#f4efe4',x,0,d/2+.02,{edge:false,cs:false});box(p,.62,.95,.06,c,x,0,d/2+.04,{edge:false,cs:false});
  box(p,.05,.05,.04,'#e3b23c',x+.2,.45,d/2+.08,{edge:false,cs:false});box(p,.95,.1,.35,'#cfc6b6',x,0,d/2+.17,{cs:false})};
const CONE=(r,h,n=7)=>{const k='k'+r+'_'+h+'_'+n;return GC[k]||(GC[k]=new THREE.ConeGeometry(r,h,n))};
const q2=v=>Math.round(v*20)/20;
const TCHS={};function TCH(x,z){const k=Math.floor(x/20)+','+Math.floor(z/20);if(!TCHS[k]){const g=new THREE.Group();g.userData.tch=k;world.add(g);TCHS[k]=g}return TCHS[k]}
/* batch7: registri pohon (pohon di chunk TCHS) supaya bisa dipilih/dipindah/dihapus editor. Bentuk tiap pohon ditentukan seed dari posisi aslinya
   (tidak memakai urutan rnd global), jadi sama tiap load walau pohon lain ditambah/dihapus. */
const TREES=[];const treeSeed=(x,z)=>(Math.imul(Math.round(x*100)|0,73856093)^Math.imul(Math.round(z*100)|0,19349663))|0;
function treeMake(r){const g=new THREE.Group(),sv=seed,rv=R;seed=r.sd;R=rnd;treeBody(g,Math.round(r.s*10)/10,r.kind);mergeGroup(g);g.position.set(r.x,0,r.z);g.rotation.y=rnd()*6.28;seed=sv;R=rv;return g}
function tree(p,x,z,s=1,kind){if(p&&p.userData.tch){const r={x,z,ox:x,oz:z,s,kind,sd:treeSeed(x,z),k:p.userData.tch,src:'gen'};r.g=treeMake(r);TREES.push(r);p.add(r.g);return r.g}
  const g=new THREE.Group();treeBody(g,Math.round(s*10)/10,kind);mergeGroup(g);g.position.set(x,0,z);g.rotation.y=rnd()*6.28;p.add(g);return g}
function treeChunk(k){const G=TCHS[k];if(!G)return;while(G.children.length){const c=G.children[0];G.remove(c);c.traverse(o=>{if(o.geometry&&!o.geometry.userData.shared)o.geometry.dispose()})}
  for(const r of TREES)if(r.k===k&&!r.dead&&!r.hold){r.g=treeMake(r);G.add(r.g)}if(MERGEB)mergeGroup(G)}
const ICO1=r=>{const k='j'+r;return GC[k]||(GC[k]=new THREE.IcosahedronGeometry(r,1))};
function frondGeo(L,W,D){const k='fr'+[L,W,D];if(GC[k])return GC[k];const N=12,c=[],l=[],r=[];
  for(let i=0;i<=N;i++){const t=i/N,x=t*L,y=L*(.22*t-.6*t*t)*D,w=W*.5*Math.sin(Math.PI*Math.min(1,t*1.1))*(1-t*.35)*(i%2?.62:1);c.push([x,y+.03,0]);l.push([x,y-.03,w]);r.push([x,y-.03,-w])}
  const P=[];for(let i=0;i<N;i++)P.push(...c[i],...l[i],...c[i+1],...l[i],...l[i+1],...c[i+1],...c[i],...c[i+1],...r[i],...r[i],...c[i+1],...r[i+1]);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();return GC[k]=g}
function treeBody(g,s,kind){const k=kind==='palm'?'palm':kind==='a'?'round':kind==='b'?(rnd()<.5?'flower':'tall'):['round','tall','flower','bush'].includes(kind)?kind:pick(['round','round','round','tall','flower','bush','round','tall']);
  const PAL=pick([['#4f7f48','#6a9a55','#8bb468'],['#557f45','#71a04f','#98c06a'],['#4a7350','#62915e','#86b47a'],['#5d7f3f','#7a9e4a','#a3c060']]),BR=pick(['#7a5a3e','#6d4f37','#856445']);
  const blob=(r,ci,x,y,z,sy=.85,edge=true)=>{const m=add(ICO1(q2(r*s)),PAL[ci],g,x*s,y*s,z*s,{edge});m.scale.y=sy;m.rotation.y=rnd()*6.28;return m};
  const trunk=(h,r0,r1,lean=0)=>{add(CYL(q2(r1*s),q2(r0*s),q2(h*s),7),BR,g,lean*s*.5,h*s/2,0,{rz:-lean*.35,edge:false});for(let i=0;i<3;i++){const a=i*2.1+rnd();add(CONE(q2(.1*s),q2(.25*s),4),BR,g,Math.cos(a)*r0*s*.9,.08*s,Math.sin(a)*r0*s*.9,{rz:Math.cos(a)*.9,rx:-Math.sin(a)*.9,edge:false})}};
  if(k==='round'){const lean=(rnd()-.5)*.3;trunk(1.25,.16,.09,lean);for(let i=0;i<3;i++){const a=i*2.1+rnd(),L=.55;add(CYL(q2(.035*s),q2(.055*s),q2(L*s),5),BR,g,(lean*.6+Math.cos(a)*.18)*s,1.15*s,Math.sin(a)*.18*s,{rz:-Math.cos(a)*.8,rx:Math.sin(a)*.8,edge:false})}
    blob(.62,1,lean*.6,1.65,0,.8);for(let i=0;i<6;i++){const a=i/6*6.283+rnd()*.4,r=.5+rnd()*.12;blob(.4+rnd()*.12,i%2?0:1,lean*.6+Math.cos(a)*r,1.42+rnd()*.25,Math.sin(a)*r,.8,i<3)}
    for(let i=0;i<3;i++){const a=i*2.1+rnd();blob(.3+rnd()*.08,2,lean*.6+Math.cos(a)*.25,2.05+rnd()*.12,Math.sin(a)*.25,.75,false)}}
  else if(k==='tall'){trunk(1,.12,.07);const n=6;for(let i=0;i<n;i++){const t=i/(n-1),r=(.95-.7*t)*s,h=(.85-.25*t)*s;add(CONE(q2(r),q2(h),8),PAL[i%2?0:1],g,0,(.75+i*.42)*s,0,{ry:i*.4})}
    add(CONE(q2(.12*s),q2(.4*s),6),PAL[2],g,0,(.75+n*.42+.05)*s,0,{edge:false})}
  else if(k==='flower'){trunk(.95,.12,.08);blob(.5,1,0,1.3,0,.8);for(let i=0;i<4;i++){const a=i*1.57+rnd()*.4;blob(.36,i%2?0:2,Math.cos(a)*.38,1.18+rnd()*.15,Math.sin(a)*.38,.8,false)}
    const fc=pick(['#f2a7c3','#ffffff','#f6d36b','#e86a8a','#d878c8','#ff8a5a']);for(let i=0;i<18;i++){const a=i*2.4,u=(i%6)/6,r=(.35+.3*Math.sin(u*3))*s;add(SPH0(q2(.07*s)),fc,g,Math.cos(a)*r,(1.05+u*.65)*s,Math.sin(a)*r,{edge:false,cs:false})}}
  else if(k==='bush'){blob(.38,1,0,.3,0,.75);blob(.3,0,.33,.24,.12,.75,false);blob(.3,2,-.3,.26,-.1,.75,false);blob(.26,1,.05,.5,-.2,.75,false);
    if(rnd()<.5){const fc=pick(['#e86a8a','#f6d36b','#ffffff','#ff8a5a']);for(let i=0;i<8;i++)add(SPH0(q2(.05*s)),fc,g,Math.cos(i*.8)*.38*s,(.35+(i%3)*.1)*s,Math.sin(i*.8)*.38*s,{edge:false,cs:false})}}
  else{let tx=0,ty=0;const bend=.04+rnd()*.05;for(let i=0;i<7;i++){const h=.46*s;add(CYL(q2(.09*s),q2(.115*s),q2(h),7),'#9a7a58',g,tx,ty+h/2,0,{rz:-bend*i*1.2,edge:false});
      add(CYL(q2(.12*s),q2(.12*s),q2(.04*s),7),'#7d6145',g,tx,ty+h*.05,0,{rz:-bend*i*1.2,edge:false,cs:false});tx+=Math.sin(bend*i*1.2)*h;ty+=Math.cos(bend*i*1.2)*h}
    const fs=['#4f8a45','#5f9a52','#6fa85c','#78b064'];for(let j=0;j<11;j++){const f=new THREE.Group();f.position.set(tx,ty,0);f.rotation.y=j*.571+rnd()*.2;f.rotation.z=(j%3?.15:-.25)+rnd()*.15;g.add(f);
      add(frondGeo(q2((1.35+rnd()*.35)*s),q2(.5*s),1+rnd()*.5),M2(fs[j%4]),f,0,0,0,{edge:false})}
    for(let j=0;j<4;j++){const f=new THREE.Group();f.position.set(tx,ty,0);f.rotation.y=j*1.57;f.rotation.z=.9;g.add(f);add(frondGeo(q2(.7*s),q2(.3*s),.4),M2('#8bc070'),f,0,0,0,{edge:false})}
    for(let i=0;i<4;i++)add(SPH0(q2(.11*s)),'#6d5a2e',g,tx+Math.cos(i*1.6)*.14*s,ty-.14*s,Math.sin(i*1.6)*.14*s,{edge:false})}}
const SPH0=r=>{const k='o'+r;return GC[k]||(GC[k]=new THREE.SphereGeometry(r,7,5))};

function concatGeo(geos,norm){let n=0;geos.forEach(q=>n+=q.attributes.position.count);const P=new Float32Array(n*3),N=norm?new Float32Array(n*3):null,hasUV=norm&&geos.every(q=>q.attributes.uv),U=hasUV?new Float32Array(n*2):null,hasC=geos.every(q=>q.attributes.color&&q.attributes.color.itemSize===3),Cc=hasC?new Float32Array(n*3):null;let o=0;
  geos.forEach(q=>{P.set(q.attributes.position.array,o*3);if(norm)N.set(q.attributes.normal.array,o*3);if(hasUV)U.set(q.attributes.uv.array,o*2);if(hasC)Cc.set(q.attributes.color.array,o*3);o+=q.attributes.position.count;q.dispose()});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));if(norm)g.setAttribute('normal',new THREE.BufferAttribute(N,3));if(hasUV)g.setAttribute('uv',new THREE.BufferAttribute(U,2));if(hasC)g.setAttribute('color',new THREE.BufferAttribute(Cc,3));return g}
const MERGEB=!/nomerge/.test(location.search),INKON=!/noink/.test(location.search);
function mergeGroup(g){try{g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),byMat=new Map(),lines=[],kill=[],inks=[];
  const skip=o=>{for(let p=o;p&&p!==g;p=p.parent)if(p.userData.limbs||p.userData.wheels||p.userData.keepTree||(p!==o&&p.userData.keep))return true;return false};
  g.traverse(o=>{if(o===g||o.userData.keep||skip(o))return;const m=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld);
    if(o.isMesh){const geo=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone());geo.applyMatrix4(m);const k=o.material.uuid;if(o.material!==INK&&!o.material.transparent&&o.material.type==='MeshToonMaterial'&&o.geometry.attributes.normal&&(o.userData.ink||inkAll(o))&&!o.userData.noink)inks.push(geo.clone());
      if(!byMat.has(k))byMat.set(k,{mat:o.material,geos:[],cs:false});const e=byMat.get(k);e.geos.push(geo);e.cs=e.cs||o.castShadow;kill.push(o)}
    else if(o.isLineSegments){const geo=o.geometry.clone();geo.applyMatrix4(m);lines.push(geo);kill.push(o)}});
  kill.forEach(o=>o.parent&&o.parent.remove(o));g.children.slice().forEach(c=>{if(!c.isMesh&&!c.isLine&&!c.userData.keep&&!c.children.length)g.remove(c)});
  let vc=false;for(let p=g;p;p=p.parent)if(p.userData.vcol){vc=true;break}
  if(vc){const geos=[],cols=[];byMat.forEach(({mat,geos:gs})=>{if(mat.transparent){const m=new THREE.Mesh(concatGeo(gs,true),mat);g.add(m);return}const c=mat.color,b=mat.type==='MeshBasicMaterial'?1.25:1;gs.forEach(q=>{const n=q.attributes.position.count,C=new Float32Array(n*3);for(let j=0;j<n;j++){C[j*3]=c.r*b;C[j*3+1]=c.g*b;C[j*3+2]=c.b*b}cols.push(C);geos.push(q)})});
    if(geos.length){const mg=concatGeo(geos,true);let N=0;cols.forEach(C=>N+=C.length);const CC=new Float32Array(N);let o=0;cols.forEach(C=>{CC.set(C,o);o+=C.length});mg.setAttribute('color',new THREE.BufferAttribute(CC,3));const m=new THREE.Mesh(mg,CHARM);m.castShadow=false;m.receiveShadow=true;g.add(m)}}
  else{const VB=new Map();byMat.forEach(({mat,geos,cs})=>{const k=vkey(mat);if(!k){const m=new THREE.Mesh(concatGeo(geos,true),mat);m.castShadow=cs;m.receiveShadow=true;g.add(m);return}
      if(!VB.has(k))VB.set(k,{mat,geos:[],cols:[],cs:false});const e=VB.get(k),c=mat.color;e.cs=e.cs||cs;geos.forEach(q=>{const n=q.attributes.position.count,C=new Float32Array(n*3);for(let j=0;j<n;j++){C[j*3]=c.r;C[j*3+1]=c.g;C[j*3+2]=c.b}e.geos.push(q);e.cols.push(C)})});
    VB.forEach((e,k)=>{const mg=concatGeo(e.geos,true);let N=0;e.cols.forEach(C=>N+=C.length);const CC=new Float32Array(N);let o=0;e.cols.forEach(C=>{CC.set(C,o);o+=C.length});mg.setAttribute('color',new THREE.BufferAttribute(CC,3));
      const m=new THREE.Mesh(mg,vmat(k,e.mat));m.castShadow=e.cs;m.receiveShadow=true;g.add(m)})}
  if(lines.length)g.add(new THREE.LineSegments(concatGeo(lines,false),LM));if(INKON&&inks.length){const im=inkMesh(inks);if(im){g.add(im);let lod=false;for(let p=g;p;p=p.parent)if(p.userData.inkAll){lod=true;break}if(lod)INKD.push(im)}}}catch(e){console.error(e)}}
const SPHL=new THREE.SphereGeometry(.08,8,6);
/* lampu kerlap-kerlip di tepi atap usaha pantai */
function beachLights(g,w,d,y){const C=['#ffd34f','#ff6f61','#7fd3ff','#9be37a','#ff9ad5'];let k=0;const add1=(x,yy,z)=>{const m=new THREE.Mesh(SPHL,new THREE.MeshBasicMaterial({color:C[k%5]}));m.scale.setScalar(.6);m.position.set(x,yy,z);m.userData.keep=1;g.add(m);TWINK.push({m,ph:Math.random()*6.28});k++};
  for(let i=0;i<=8;i++){const t=i/8;add1(-w/2-.05+t*(w+.1),y-Math.sin(t*Math.PI)*.15,d/2+.12)}
  for(const sx of[-1,1])for(let i=1;i<=4;i++){const t=i/5;add1(sx*(w/2+.12),y-Math.sin(t*Math.PI)*.12,d/2-t*d)}}
function batchTwinks(g){try{const own=TWINK.filter(q=>{for(let p=q.m;p;p=p.parent)if(p===g)return true;return false});if(own.length<6)return;g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),bk=[[],[],[],[]];
  own.forEach(q=>bk[Math.floor((((q.ph%6.2832)+6.2832)%6.2832)/6.2832*4)%4].push(q));
  bk.forEach((L,i)=>{if(!L.length)return;const geos=[],cols=[];L.forEach(q=>{const geo=q.m.geometry.index?q.m.geometry.toNonIndexed():q.m.geometry.clone();geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,q.m.matrixWorld));
      const c=q.m.material.color,n=geo.attributes.position.count,C=new Float32Array(n*3);for(let j=0;j<n;j++){C[j*3]=c.r;C[j*3+1]=c.g;C[j*3+2]=c.b}geos.push(geo);cols.push(C);q.m.parent.remove(q.m)});
    const mg=concatGeo(geos,true);let N=0;cols.forEach(C=>N+=C.length);const CC=new Float32Array(N);let o=0;cols.forEach(C=>{CC.set(C,o);o+=C.length});mg.setAttribute('color',new THREE.BufferAttribute(CC,3));
    const m=new THREE.Mesh(mg,new THREE.MeshBasicMaterial({vertexColors:true}));m.userData.keep=1;g.add(m);TWINK.push({m,ph:i*1.57+.3})});
  own.forEach(q=>{const k=TWINK.indexOf(q);if(k>=0)TWINK.splice(k,1)})}catch(e){console.error(e)}}const DISHG=new THREE.SphereGeometry(.22,8,4,0,Math.PI*2,0,Math.PI/2),TOR=new THREE.TorusGeometry(.16,.06,6,10);
/* tandon air atap: alas abu + penanda; tabungnya model GLB (84-tandon-glb.js, 1 InstancedMesh sekota), warna biru/putih */
const TANDON=[];function tandon(p,x,y,z){box(p,.42,.25,.42,'#8c8c86',x,y,z,{edge:false});const c=rnd()<.7?'#3f7fb5':'#e9e4d8',m=new THREE.Object3D();m.position.set(x,y+.25,z);m.userData.keep=1;m.userData.tandon=c;p.add(m);TANDON.push(m)}
function ac(p,x,y,z){box(p,.4,.28,.22,'#ecebe6',x,y,z,{});add(CYL(.09,.09,.02,8),'#9a958c',p,x+.06,y+.14,z+.12,{rx:Math.PI/2,edge:false,cs:false})}
function dish(p,x,y,z){add(CYL(.02,.02,.3,4),'#999999',p,x,y,z,{edge:false});add(DISHG,'#efebe3',p,x,y+.25,z+.05,{rx:-1,edge:false})}
function pot(p,x,z){add(CYL(.12,.09,.22,8),'#b0563a',p,x,.11,z,{edge:false});add(ICO(.18),'#5f8f55',p,x,.36,z,{edge:false})}
const RUKOT={'ELEKTRONIK':{c:'#2f6b6e',g:['#2b2420','#7a8c96','#3f7fb5'],it:['kipas angin','rice cooker','TV bekas','setrika']},'TOKO BUKU':{c:'#8c4a3a',g:['#e3b23c','#c2412f','#3f8a5e','#f6f4ef'],it:['novel','buku tulis','komik','kamus']},
  'ALAT PANCING':{c:'#2f5d7a',g:['#3f8a5e','#e8692c','#c9a46b'],it:['joran','senar','umpan','kail']},'TOKO SPORT':{c:'#c2412f',g:['#f6f4ef','#3f7fb5','#e3b23c'],it:['bola futsal','sepatu lari','raket padel','jersey']},
  'PONSEL & PULSA':{c:'#e3b23c',g:['#2b2420','#7a8c96','#c2412f'],it:['kuota','casing HP','charger','HP bekas']},'APOTEK':{c:'#3f8a5e',g:['#f6f4ef','#c2412f','#7fd3ff'],it:['obat batuk','vitamin','plester','minyak angin']},
  'TOKO EMAS':{c:'#b8860b',g:['#ffd34f','#e3b23c'],it:['cincin','kalung','anting']},'FOTOKOPI':{c:'#3f7fb5',g:['#f6f4ef','#9a958c'],it:['fotokopi KTP','print tugas','map plastik']}};
const SIGNC={};function signTex(t,bg,fg='#f6f4ef'){const k=t+bg;if(SIGNC[k])return SIGNC[k];const cv=document.createElement('canvas');cv.width=256;cv.height=48;const c=cv.getContext('2d');c.fillStyle=bg;c.fillRect(0,0,256,48);c.fillStyle=fg;c.font='bold '+(t.length>12?21:26)+'px sans-serif';c.textAlign='center';c.fillText(t,128,33);return SIGNC[k]=new THREE.CanvasTexture(cv)}
function rukoShop(b,i,n){if(!b.shops)b.shops=Array.from({length:n},()=>Math.random()<.72?{t:pick(Object.keys(RUKOT)),ten:null,until:null}:{t:null});return b.shops[i]||{t:null}}
function shopFront(p,x,zf,uw,sh){if(sh&&sh.t){const T0=RUKOT[sh.t];box(p,uw-.3,1.2,.06,'#3a3532',x,0,zf-.01,{edge:false,cs:false});for(let r=0;r<3;r++)box(p,uw-.5,.04,.22,'#8c6a44',x,.22+r*.34,zf-.02,{edge:false,cs:false});
    for(let k=0;k<9;k++)box(p,.13,.15,.1,T0.g[k%T0.g.length],x-(uw-.7)/2+(k%3)*(uw-.7)/2,.26+Math.floor(k/3)*.34,zf+.03,{edge:false,cs:false});const gl=glowBox(p,uw-.5,.03,.03,'#fff3c4',x,1.12,zf+.03);gl.userData.keep=1}
  else{box(p,uw-.3,1.15,.05,'#9a958c',x,0,zf+.03,{edge:false,cs:false});for(let k=0;k<6;k++)box(p,uw-.3,.02,.06,'#77726a',x,.12+k*.18,zf+.04,{edge:false,cs:false})}
  const m=new THREE.Mesh(new THREE.PlaneGeometry(uw-.3,.28),new THREE.MeshBasicMaterial({map:signTex(sh&&sh.t?sh.t:'DISEWAKAN',sh&&sh.t?RUKOT[sh.t].c:'#c2412f')}));m.position.set(x,1.71,zf+.09);m.userData.keep=1;p.add(m)}
function rukoSpots(b){const r=[];if(!b.shops)return r;if(b.kind==='ruko'){const n=b.shops.length,uw=b.w/n;b.shops.forEach((u,i)=>{if(u.t)r.push({x:-b.w/2+uw/2+i*uw,z:b.d/2+.6,ry:Math.PI,t:u.t})})}
  else(b.units||[]).forEach((u,i)=>{const s2=b.shops[i];if(s2&&s2.t)r.push({x:u.x+Math.sin(u.ry)*(b.ud/2+.6),z:u.z+Math.cos(u.ry)*(b.ud/2+.6),ry:u.ry+Math.PI,t:s2.t})});return r}
const NMR=['Koh Ahong','Bu Siti','Pak Darmo','Cik Mei','Bang Ucok','Mas Joko','Bu Lestari','Pak Bonar','Teh Euis','Ko Hendra'];
function rukoDay(){B.filter(b=>b.shops&&b.g).forEach(b=>{let ch=0;b.shops.forEach(u=>{if(u.t&&u.until==null){u.until=S.day+2+Math.floor(Math.random()*8);u.ten=u.ten||pick(NMR)}
    if(u.t&&u.own!=='Kamu'&&S.day>=u.until){log('Sewa '+u.t+' milik '+(u.ten==='Kamu'?'kamu':u.ten)+' di '+b.name+' habis. Unitnya ditutup, papan "DISEWAKAN" dipasang.');if(u.ten==='Kamu'){S.passive=Math.max(0,(S.passive||0)-(u.inc||0))}u.t=null;u.ten=null;u.until=null;ch=1}
    else if(!u.t&&Math.random()<.3){u.t=pick(Object.keys(RUKOT));u.ten=pick(NMR);u.until=S.day+4+Math.floor(Math.random()*10);log(u.ten+' menyewa unit di '+b.name+' untuk buka '+u.t+' sampai '+tglT(u.until)+'.');ch=1}});if(ch)rebuild(b,b.kind)})}
function fenceSeg(p,x0,z0,x1,z1,c='#5d5a55'){const L=Math.hypot(x1-x0,z1-z0);if(L<.3)return;const n=Math.max(1,Math.round(L/.6)),ry=Math.atan2(x1-x0,z1-z0);for(let i=0;i<=n;i++)box(p,.06,.9,.06,c,x0+(x1-x0)*i/n,0,z0+(z1-z0)*i/n,{edge:false,cs:false});for(const y of[.45,.85])add(BX(.04,.05,L),c,p,(x0+x1)/2,y,(z0+z1)/2,{ry,edge:false,cs:false})}
function fence(p,w,d,c,tall){const h=tall?.9:.5,fz=d/2+.6,L=w+1.2,n=Math.ceil(L/.35);for(let i=0;i<=n;i++){const x=-L/2+i*L/n;if(Math.abs(x)<.55)continue;box(p,.05,h,.05,c,x,0,fz,{edge:false,cs:false})}
  for(const sg of[-1,1]){box(p,L/2-.55,.05,.05,c,sg*(L/4+.27),h-.08,fz,{edge:false,cs:false});box(p,L/2-.55,.05,.05,c,sg*(L/4+.27),.12,fz,{edge:false,cs:false})}}
function plang(p,w,d,c='#34548a'){const x=-w/2+.5,z=d/2+.55;box(p,.05,1,.05,'#777777',x-.32,0,z,{edge:false});box(p,.05,1,.05,'#777777',x+.32,0,z,{edge:false});box(p,.8,.42,.05,'#f6f4ef',x,.72,z);box(p,.8,.09,.06,c,x,1.05,z,{edge:false})}
const glowBox=(p,w,h,d,c,x,y,z)=>{const m=new THREE.Mesh(BX(w,h,d),glow(c));m.position.set(x,y+h/2,z);p.add(m);return m};

