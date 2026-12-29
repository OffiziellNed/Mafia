/* Mafia: Kota Kecil — Peta organik: jalan, sungai, pantai */
/* ---------- PETA ORGANIK ---------- */
const world=new THREE.Group();scene.add(world);

const M2C={};const M2=c=>M2C[c]||(M2C[c]=Object.assign(new THREE.MeshToonMaterial({color:c,gradientMap:gm,side:THREE.DoubleSide}),{userData:{shared:1}}));
function crSample(P,step){const out=[];
  for(let i=0;i<P.length-1;i++){const p0=P[i-1]||P[i],p1=P[i],p2=P[i+1],p3=P[i+2]||P[i+1];const n=Math.max(2,Math.ceil(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])/step));
    for(let j=0;j<n;j++){const t=j/n,t2=t*t,t3=t2*t;out.push([0,1].map(k=>.5*(2*p1[k]+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3)))}}
  out.push(P[P.length-1].slice());return out}
const OUTG=new Set();let OUTX=-1e9;function onOut(x,z){return x<OUTX&&OUTG.has(Math.round(x)+','+Math.round(z))}
function outLat(x,z,lat,tx=0){if(!lat||!onOut(x,z))return lat;return lat+((tx>0?2:1.4)-lat)*Math.min(1,(OUTX-x)/8)}
const cumOf=p=>{const c=[0];for(let i=1;i<p.length;i++)c.push(c[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return c};
function sides(pts,w){const L=[],Rr=[];for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
  L.push([pts[i][0]+tz*w/2,pts[i][1]-tx*w/2]);Rr.push([pts[i][0]-tz*w/2,pts[i][1]+tx*w/2])}return[L,Rr]}
function flatGeo(pos,idx){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);const n=new Float32Array(pos.length);for(let i=1;i<n.length;i+=3)n[i]=1;g.setAttribute('normal',new THREE.BufferAttribute(n,3));return g}
function strip(L,Rr,y,c){const pos=[],idx=[];for(let i=0;i<L.length;i++){pos.push(L[i][0],y,L[i][1],Rr[i][0],y,Rr[i][1]);if(i){const a=(i-1)*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}}
  const m=new THREE.Mesh(flatGeo(pos,idx),M2(c));m.receiveShadow=true;world.add(m);return m}
const ribbon=(pts,w,y,c)=>{const[L,Rr]=sides(pts,w);return strip(L,Rr,y,c)};
function dashes(pts,cum,w,y,c){const[L,Rr]=sides(pts,w);const pos=[],idx=[];let v=0;
  const LEN=cum[cum.length-1];for(let i=0;i<pts.length-1;i++){if(Math.floor(cum[i]/1.3)%2||cum[i]<3.8||cum[i+1]>LEN-3.8)continue;pos.push(L[i][0],y,L[i][1],Rr[i][0],y,Rr[i][1],L[i+1][0],y,L[i+1][1],Rr[i+1][0],y,Rr[i+1][1]);idx.push(v,v+1,v+2,v+1,v+3,v+2);v+=4}
  if(v){const m=new THREE.Mesh(flatGeo(pos,idx),M2(c));world.add(m);return m}}

// jaringan jalan: simpul + ruas melengkung
const RC=[24,26],RR=5.5,H=Math.PI/2;const arcPt=a=>[RC[0]+RR*Math.cos(a),RC[1]+RR*Math.sin(a)];
const arc=(a0,a1)=>{const o=[];for(let i=1;i<6;i++)o.push(arcPt(a0+(a1-a0)*i/6));return o};
const ND={RN:arcPt(-H),RE:arcPt(0),RS:arcPt(H),RW:arcPt(2*H),
  W0:[-10,-8],N2:[24,-8],W8:[-10,8],P1:[4,8],N1:[24,8],M0:[37,8],C1:[48.5,8],
  W2:[-10,26],W1:[4,26],M1:[37,26],C2:[47.9,26],
  K2:[-10,42],K1:[4,42],S1:[24,42],MK:[37,42],C4:[45.4,42],
  W5:[-10,62],P3:[4,62],S2:[24,62],X1:[-160,25]};
const ED=[['N2','C1',[[33,-8],[42,-7.6],[46.4,-4],[47.9,1.5]],1],['C1','C2',[[48.3,14],[48.1,20]],1],['C2','C4',[[48.3,33],[47,38.5]],1],['C4','S2',[[45.7,50],[45.2,56.5],[40,61.6],[32,62]],1],
  ['RN','RE',arc(-H,0)],['RE','RS',arc(0,H)],['RS','RW',arc(H,2*H)],['RW','RN',arc(2*H,3*H)],
  ['W0','N2',[[7,-8]]],['W8','P1',[[-3,8]]],['P1','N1',[[14,8]],1],['N1','M0',[[30.5,8]],1],['M0','C1',[[43,8]],1],
  ['W2','W1',[[-3,26]],1],['W1','RW',[[11,26]],1],['RE','M1',[[33,26]],1],['M1','C2',[[42.5,26]],1],
  ['K2','K1',[[-3,42]]],['K1','S1',[[14,42]],1],['S1','MK',[[30.5,42]],1],['MK','C4',[[41,42]],1],
  ['W5','P3',[[-3,62]]],['P3','S2',[[14,62]]],
  ['W0','W8',[[-10,0]]],['W8','W2',[[-10,17]]],['W2','K2',[[-10,34]]],['K2','W5',[[-10,52]]],
  ['P1','W1',[[4,17]]],['W1','K1',[[4,34]]],['K1','P3',[[4,52]]],
  ['N2','N1',[[24,0]],1],['N1','RN',[[24,14]],1],['RS','S1',[[24,37]],1],['S1','S2',[[24,52]],1],
  ['M0','M1',[[37,17]]],['M1','MK',[[37,34]]],
  ['W2','X1',[[-20,26],[-45,26],[-80,25.6],[-120,25.3]],1]];
const NZP=new Set(['RN-RE','RE-RS','RS-RW','RW-RN','N1-RN','W1-RW','RE-M1','RS-S1','N2-C1','C1-C2','C2-C4','C4-S2','W2-X1']),NOZ=new Set([]);
const NZE=new Set(['P3-S2@S2',/* simpang Polres (73b): tanpa zebra; juga di samping minimarket */'M0-M1@M1','M1-MK@M1','M1-C2@M1','M1-C2@C2',/* ruas satu arah: tanpa zebra di kedua ujung */'M0-M1@M0','RE-M1@RE','RE-M1@M1','M1-MK@MK',/* jalan tembus ke jalan pantai: tanpa zebra (permintaan pemilik) */'N1-M0@N1','N1-M0@M0','M0-C1@M0','M0-C1@C1','MK-C4@MK','MK-C4@C4','S1-MK@S1','S1-MK@MK',/* semua ruas satu arah lainnya (73b): tanpa zebra */...['S1-S2','N2-N1','W0-N2','P1-N1','P1-W1','W8-P1','W0-W8','W8-W2'].flatMap(e=>e.split('-').map(n=>e+'@'+n))]);/* zebra tambahan di ruas yang biasanya tanpa zebra: jalan lebar ke luar kota di samping Restoran Bu Tini (permintaan pemilik) */const ZTB=new Set(['W2-X1@W2']);const hasZ=(e,n)=>ZTB.has(e.a+'-'+e.b+'@'+n)||!e.nz&&!NOZ.has(n)&&!NZE.has(e.a+'-'+e.b+'@'+n);
/* jalan tambahan dari Editor Peta (01z-jalan-editor.js) */if(typeof jalanEditorTambah==='function')try{jalanEditorTambah(ND,ED,NZP)}catch(e){console.warn('jalan editor',e)}
const EDGES=ED.map(([a,b,mid,main])=>{const pts=crSample([ND[a],...mid,ND[b]],.5);return{a,b,pts,cum:cumOf(pts),len:0,main,out:b==='X1'}});
EDGES.forEach((e,i)=>{e.len=e.cum[e.cum.length-1];e.nz=NZP.has(e.a+'-'+e.b)});
// sungai
let MZ=99;function coastX(z){let m=1e9,b=48;for(const p of COAST){const d=Math.abs(p[1]-z);if(d<m){m=d;b=p[0]}}return b}
const COAST0=0;const COAST=crSample([[46,-8],[47.5,0],[48.5,8],[47,14],[46.5,20],[48.6,26],[48,33],[47,39],[45.5,45],[46,53],[47.5,62]],.5);
MZ=0;const RIV=crSample([[-160,37],[-120,36.8],[-80,36.4],[-50,36],[-30,34],[-6,35],[6,36],[14,40],[20,46],[30,48],[40,50],[56,53],[80,55]],.6);{let bd=1e9;RIV.forEach(p=>{const d=Math.abs(p[0]-coastX(p[1]));if(d<bd){bd=d;MZ=p[1]}})}
{const gm2=new THREE.MeshToonMaterial({color:'#98b465',gradientMap:gm,stencilWrite:true,stencilRef:1,stencilFunc:THREE.NotEqualStencilFunc,stencilFail:THREE.KeepStencilOp,stencilZFail:THREE.KeepStencilOp,stencilZPass:THREE.KeepStencilOp});
  gm2.side=THREE.DoubleSide;const gnd=new THREE.Mesh(new THREE.PlaneGeometry(255,420),gm2);gnd.rotation.x=-Math.PI/2;gnd.position.set(-82.5,-.05,0);gnd.receiveShadow=true;gnd.raycast=()=>{};world.add(gnd);var GROUNDM=gm2;
  const mm=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,stencilWrite:true,stencilRef:1,stencilFunc:THREE.AlwaysStencilFunc,stencilZPass:THREE.ReplaceStencilOp,side:THREE.DoubleSide});
  const[ML,MR]=sides(RIV.filter(p=>p[0]<coastX(p[1])+.6),4.7),mpos=[],midx=[];for(let i=0;i<ML.length;i++){mpos.push(ML[i][0],-.04,ML[i][1],MR[i][0],-.04,MR[i][1]);if(i){const k=(i-1)*2;midx.push(k,k+1,k+2,k+1,k+3,k+2)}}
  const mask=new THREE.Mesh(flatGeo(mpos,midx),mm);mask.renderOrder=-1;mask.raycast=()=>{};world.add(mask);
  const RIVT=RIV.filter(p=>p[0]<coastX(p[1])+.6);const col=o=>o>0?sides(RIVT,2*o)[0]:sides(RIVT,-2*o)[1];const C0=col(-2.8),C1=col(-1.6),C2=col(1.6),C3=col(2.8);
  function wall(A,ya,Bp,yb,c){const pos=[],idx=[];for(let i=0;i<A.length;i++){pos.push(A[i][0],ya,A[i][1],Bp[i][0],yb,Bp[i][1]);if(i){const k=(i-1)*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,M2(c));m.receiveShadow=true;m.raycast=()=>{};world.add(m);return m}
  /* kali bertanggul: dinding batu tegak, dasar lumpur, lis beton di bibir tanggul */
  const W0=col(-2.32),W1=col(2.32),K0=col(-2.6),K1=col(2.6);
  /* tanggul & lis dipotong di tempat jalan menyeberang (jembatan menutupinya) */
  const RDP=[];EDGES.forEach(e=>e.pts.forEach(p=>RDP.push(p)));const offRd=p=>{let m=1e9;for(const q of RDP){const d=(q[0]-p[0])**2+(q[1]-p[1])**2;if(d<m)m=d}return Math.sqrt(m)>2.05};
  /* dari belakang Pegadaian (x<X0) ke barat sampai luar kota: tanpa tanggul, tepi kali tanah miring untuk mencuci */const X0=1.2,keepW=p=>p[0]>=X0;
  const runs=(A,B2,sl)=>{const out=[];let a=[],b=[];for(let i=0;i<A.length;i++){if(offRd(A[i])&&offRd(B2[i])&&(sl?!keepW(A[i]):keepW(A[i]))){a.push(A[i]);b.push(B2[i])}else{if(a.length>1)out.push([a,b]);a=[];b=[]}}if(a.length>1)out.push([a,b]);return out};
  for(const Wl of[W0,W1])for(const[a]of runs(Wl,Wl))wall(a,.03,a,-.95,'#8f8474');
  wall(W0,-.95,W1,-.95,'#6d5d48');for(const[a,b]of runs(W0,K0))wall(a,.035,b,.035,'#d8d0c0');for(const[a,b]of runs(W1,K1))wall(a,.035,b,.035,'#d8d0c0');
  {const jg=new THREE.Group();for(const Wl of[W0,W1])for(let i=0;i<Wl.length-1;i+=2){const a=Wl[i],b=Wl[i+1];if(!offRd(a)||!offRd(b)||!keepW(a))continue;for(const y of[-.14,-.32])add(BX(.012,.012,Math.hypot(b[0]-a[0],b[1]-a[1])+.02),'#6f6558',jg,(a[0]+b[0])/2,y,(a[1]+b[1])/2,{ry:Math.atan2(b[0]-a[0],b[1]-a[1]),edge:false,cs:false})}mergeGroup(jg);world.add(jg)}
  {const S0=col(-2.36),S1=col(2.36),T0=col(-1.85),T1=col(1.85),U0=col(-1.35),U1=col(1.35);for(const[a,b]of runs(S0,T0,1))wall(a,-.02,b,-.3,'#9a8a5c');for(const[a,b]of runs(S1,T1,1))wall(a,-.02,b,-.3,'#9a8a5c');
    for(const[a,b]of runs(T0,U0,1))wall(a,-.3,b,-.75,'#8a6f50');for(const[a,b]of runs(T1,U1,1))wall(a,-.3,b,-.75,'#8a6f50');
    /* batu-batu ceper tempat ibu-ibu mencuci baju, plus ember */const sg=new THREE.Group();for(let i=4;i<RIVT.length-4;i+=7){const p=RIVT[i];if(p[0]>=X0-.5||p[0]<-60||!offRd(p))continue;const sd=(i/7|0)%2?0:1,q=(sd?T0:T1)[i],r=(sd?S0:S1)[i];
      add(new THREE.CylinderGeometry(.34,.4,.12,7),'#9c958a',sg,q[0]*.8+r[0]*.2,-.4,q[1]*.8+r[1]*.2,{edge:false});if(i%3===0){add(CYL(.12,.09,.14,10),pick(['#3f7fb5','#e8692c','#2f8f5b']),sg,q[0]*.5+r[0]*.5,-.2,q[1]*.5+r[1]*.5,{edge:false})}}mergeGroup(sg);world.add(sg)}
  const wtr=ribbon(RIVT,4.66,-.48,'#5f9ea8');wtr.raycast=()=>{};
  for(let i=8;i<RIV.length-8;i+=9){const p=RIV[i];if(p[0]>48)continue;add(ICO(.22),'#8c8c86',world,p[0]+(R()-.5)*2.4,-.55,p[1]+(R()-.5)*2.4,{edge:false})}}
// pantai & laut

  {const C=[[COAST[0][0],-215],...COAST,[COAST[COAST.length-1][0],215]],pos=[],idx=[];C.forEach((p,i)=>{pos.push(45,-.05,p[1],p[0]+(p[1]<-5||p[1]>MZ+2.5?1.1:1.75),-.05,p[1]);if(i){const k=(i-1)*2;idx.push(k,k+2,k+1,k+1,k+2,k+3)}});
   const cg=new THREE.Mesh(flatGeo(pos,idx),GROUNDM);cg.receiveShadow=true;cg.raycast=()=>{};world.add(cg)}
/* ---------- LAUT CEL (shader GPU): gelombang, dangkal→dalam, busa putih tegas, busa pantai, kilau matahari ---------- */
const SEAMAT=(()=>{const sd=new THREE.Vector3(44,80,-21).normalize();
  const WAVE=`float wv(vec2 p){float near=smoothstep(40.,95.,p.x);return(sin(p.x*.42-uT*1.6)*.13+sin(p.y*.37-uT*1.05)*.08+sin((p.x*.6+p.y)*.9+uT*2.2)*.04+sin(p.x*.11-uT*.7)*.09)*(.45+near)*(1.+uB*(.25+.9*smoothstep(52.,90.,p.x)))+sin(p.x*.3+p.y*.08+uT*1.5)*uB*(.04+.26*smoothstep(52.,90.,p.x));}`;/* uB = ombak hujan (135): makin ke tengah makin tinggi; rumus kembar: waveY di 17 */
  return new THREE.ShaderMaterial({transparent:true,fog:true,
    uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{uT:{value:0},uB:{value:0},uMZ:{value:99},uSun:{value:sd},uCoast:{value:null}}]),
    vertexShader:`uniform float uT,uB;varying vec3 vW;varying vec3 vN;varying float vH;
${WAVE}
#include <common>
#include <fog_pars_vertex>
void main(){vec4 w=modelMatrix*vec4(position,1.);float h=wv(w.xz);float hx=wv(w.xz+vec2(.25,0.)),hz=wv(w.xz+vec2(0.,.25));
  w.y+=h;vH=h;vN=normalize(vec3(-(hx-h)/.25,1.,-(hz-h)/.25));vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
    fragmentShader:`uniform float uT,uB;uniform float uMZ;uniform vec3 uSun;uniform sampler2D uCoast;varying vec3 vW;varying vec3 vN;varying float vH;
#include <common>
#include <fog_pars_fragment>
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
float ground(float o,float tp){tp=max(tp,.02);
  float o1=1.7,o2=1.7+2.8*tp,o3=1.7+5.9*tp,o4=1.7+8.8*tp,o5=1.7+12.3*tp;float y1=-.02*tp-.02*(1.-tp),y2=-.03*tp-.02*(1.-tp),y3=-.12*tp-.02*(1.-tp),y4=-.5*tp-.02*(1.-tp),y5=-1.05*tp-.02*(1.-tp);
  if(o<o1)return .2;if(o<o2)return mix(y1,y2,(o-o1)/(o2-o1));if(o<o3)return mix(y2,y3,(o-o2)/(o3-o2));if(o<o4)return mix(y3,y4,(o-o3)/(o4-o3));if(o<o5)return mix(y4,y5,(o-o4)/(o5-o4));return y5-(o-o5)*.25;}
void main(){
  float cx=texture2D(uCoast,vec2((vW.z+140.)/330.,.5)).r,off=vW.x-cx;
  float tp=pow(clamp(min((vW.z+5.)/3.,(uMZ-2.6-vW.z)/4.5),0.,1.),.6);float tpF=smoothstep(0.,1.,clamp(min((vW.z+9.)/16.,(uMZ-1.-vW.z)/16.),0.,1.));/* pesisir tanpa pasir (muara, tepi batu): air dangkal biasa, bukan bibir pantai */float ps=smoothstep(.2,.75,tp);tp=mix(tp,tpF,smoothstep(5.,13.,off));
  float depth=vW.y-mix(-1.05-(off-13.7)*.25,ground(off,tp),smoothstep(30.,14.,off)),far=smoothstep(8.,95.,off);depth=mix(max(depth,.22+.05*max(off,0.)),depth,ps);
  /* warna: pirus dangkal → biru laut → biru tua */
  vec3 col=mix(vec3(.42,.80,.76),vec3(.16,.58,.70),smoothstep(.08,.8,depth));
  col=mix(col,vec3(.07,.33,.52),clamp(smoothstep(.9,3.5,depth)*.55+far*.6,0.,1.));
  vec3 N=normalize(vN);
  /* riak halus (garis-garis tipis seperti foto batu) + normal kecil untuk kilau */
  float r1=sin(dot(vW.xz,vec2(.9,.35))*5.+uT*2.1+vn(vW.xz*.6)*4.),r2=sin(dot(vW.xz,vec2(-.3,1.))*6.3-uT*1.7+vn(vW.xz*.5+7.)*4.);
  vec3 Nd=normalize(N+vec3(r1*.07+r2*.05,0.,r2*.07-r1*.03));
  /* bayangan cel 2 nada di lereng gelombang */
  col=mix(col,vec3(dot(col,vec3(.3,.5,.2)))*vec3(.8,1.,1.08),.3*min(uB,1.4));col*=mix(.94-.12*uB,1.04+.06*uB,smoothstep(.3+.2*min(uB,1.),.9,dot(Nd,uSun)));
  col*=1.+.05*smoothstep(.6,.85,r1*.5+.5)*(1.-far*.5);
  /* busa bibir pantai: pinggiran putih bergerigi + garis ombak yang maju-mundur */
  vec2 rq=mat2(.8,-.6,.6,.8)*vW.xz;float nz=fbm(rq*1.9+vec2(0.,uT*.2))*.9;
  float shore=step(depth,.035+nz*.09)*smoothstep(-.10,-.03,depth);
  /* hujan: buih putih di puncak ombak tengah laut */
  float bk=smoothstep(56.,80.,vW.x)*min(uB,1.);if(bk>.02){float pc=smoothstep(.3,1.,vH/(.35+.55*uB)),br=vn(vec2(vW.x*1.5+vn(vW.zx*.5)*2.+uT*.6,vW.z*.38)),bh=vn(vW.xz*3.1);col=mix(col,vec3(.90,.95,.97),bk*.85*step(.80,pc*.55+br*.38+bh*.16));}
  float wl=fract(uT*.11),band=.12+wl*.5,nb=vn(vW.xz*1.8+vec2(uT*.1,0.));float wave=step(abs(depth-band-nb*.06),.012+nb*.02)*(1.-wl)*step(.3,nb);
  float shoreF=max(shore,wave)*step(off,16.)*ps;
  /* di muara warna menyatu dengan air sungai (18) */col=mix(col,vec3(.20,.53,.56),(1.-ps)*(1.-smoothstep(0.,9.,off+nz*2.))*.85);
  col=mix(col,vec3(.97,.99,1.),shoreF);
  float a=mix(1.,mix(.5,1.,smoothstep(.0,.6,depth)),ps);a=max(a,shoreF);
  gl_FragColor=vec4(col,a);
#include <fog_fragment>
}`});})();
SEAMAT.uniforms.uCoast.value=(()=>{const N=2048,Z0=-140,ZL=330,d=new Float32Array(N*4);for(let i=0;i<N;i++)d[i*4]=coastX(Z0+(i+.5)/N*ZL);const ct=new THREE.DataTexture(d,N,1,THREE.RGBAFormat,THREE.FloatType);ct.minFilter=ct.magFilter=THREE.NearestFilter;ct.generateMipmaps=false;ct.needsUpdate=true;return ct})();
const SEAG=new THREE.PlaneGeometry(250,330,94,120),SEA=new THREE.Mesh(SEAG,SEAMAT);SEA.renderOrder=-1;const SEAMAPX=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=256;const c=cv.getContext('2d');c.fillStyle='#e9f1f0';c.fillRect(0,0,256,256);
  for(let i=0;i<900;i++){const x=R()*256,y=R()*256,w=6+R()*26;c.strokeStyle=R()<.5?'rgba(255,255,255,'+(.35+R()*.5)+')':'rgba(150,185,195,'+(.25+R()*.3)+')';c.lineWidth=1+R()*2.2;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+w/2,y-2-R()*3,x+w,y);c.stroke()}
  const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(22,28);return t})();SEAG.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(SEAG.attributes.position.count*3),3));
SEA.rotation.x=-Math.PI/2;SEA.position.set(169,-.3,25);SEA.receiveShadow=true;SEA.raycast=()=>{};world.add(SEA);
const DUMG=new THREE.Group();{let bi=0,bd=1e9;RIV.forEach((p,i)=>{const d=Math.abs(p[0]-coastX(p[1]));if(d<bd){bd=d;bi=i}});const a=RIV[Math.max(0,bi-3)],b=RIV[Math.min(RIV.length-1,bi+3)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),tx=(b[0]-a[0])/l,tz=(b[1]-a[1])/l,c=RIV[bi];
  for(let t=3.4;t<7.5;t+=.75)for(const sd of[-1,1]){const o=3.3+R()*1.2,x=c[0]+tx*t-tz*sd*o,z=c[1]+tz*t+tx*sd*o,s2=.22+R()*.3;if(EDGES.some(e=>e.pts.some(p=>(p[0]-x)**2+(p[1]-z)**2<7.3)))continue;add(new THREE.DodecahedronGeometry(s2,0),pick(['#8c8c86','#7a776f','#9b978d','#6d6a63']),DUMG,x,-.15-Math.max(0,t-4)*.07,z,{ry:R()*6,rx:R(),edge:false});
    if(R()<.5)add(new THREE.DodecahedronGeometry(s2*.6,0),'#a8a49a',DUMG,x+(R()-.5)*.6,-.05,z+(R()-.5)*.6,{ry:R()*6,edge:false})}}
const ROCKW=new THREE.Group();world.add(ROCKW);const ROCKX=new THREE.Group();for(let z=-60;z<2;z+=.9){const tgt=z<-5.2?ROCKW:ROCKX,cx=z<-8?COAST[0][0]:coastX(z),n=R()<.6?2:1;for(let k=0;k<n;k++){const x=cx+.2+R()*1.6,s2=.18+R()*.38;add(new THREE.DodecahedronGeometry(s2,0),pick(['#8c8c86','#7a776f','#9b978d','#6d6a63','#a8a49a']),tgt,x,-.06+s2*.25,z+(R()-.5)*.8,{ry:R()*6,rx:R(),edge:false})}
  if(R()<.35)add(new THREE.DodecahedronGeometry(.12+R()*.15,0),'#9b978d',tgt,cx-.6-R()*1.4,-.02,z,{ry:R()*6,edge:false})}
{const MRr=Math.random;for(let z=MZ+3.2;z<95;z+=.85){const cx=z>62?COAST[COAST.length-1][0]:coastX(z),n=MRr()<.6?2:1;for(let k=0;k<n;k++){const s2=.18+MRr()*.4,rx=cx+.2+MRr()*1.6;if(EDGES.some(e=>e.pts.some(p=>(p[0]-rx)**2+(p[1]-z)**2<8.4)))continue;add(new THREE.DodecahedronGeometry(s2,0),['#8c8c86','#7a776f','#9b978d','#6d6a63','#a8a49a'][Math.floor(MRr()*5)],ROCKW,rx,-.06+s2*.25,z+(MRr()-.5)*.8,{ry:MRr()*6,rx:MRr(),edge:false})}}}
const SEAP=SEAG.attributes.position,SEAX=Float32Array.from({length:SEAP.count},(_,i)=>SEAP.getX(i)),SEAY=Float32Array.from({length:SEAP.count},(_,i)=>SEAP.getY(i));let TIDE=0;const SEAC=SEAG.attributes.color;const SHOREW=[0,.33,.66].map(ph=>{const pos=[],idx=[];COAST.forEach((p,i)=>{pos.push(p[0],0,p[1]-.0,p[0]+.5,0,p[1]);if(i){const k=(i-1)*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}});const m=new THREE.Mesh(flatGeo(pos,idx),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}));m.raycast=()=>{};world.add(m);return{m,ph}});
/* ombak hujan (135): badaiY = tambahan tinggi ombak saat hujan (0 saat cerah), dipakai semua yang terapung */
const _wss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},_wb=(x,z)=>Math.sin(x*.42-T*1.6)*.13+Math.sin(z*.37-T*1.05)*.08+Math.sin((x*.6+z)*.9+T*2.2)*.04+Math.sin(x*.11-T*.7)*.09;
function badaiY(x,z){const b=SEAMAT.uniforms.uB.value;if(b<.001)return 0;const g=_wss(52,90,x);return _wb(x,z)*(.45+_wss(40,95,x))*b*(.25+.9*g)+Math.sin(x*.3+z*.08+T*1.5)*b*(.04+.26*g)}
function stepSea(){{const tw=Math.sin(HOUR/12.4*Math.PI*2);TIDE=tw>0?tw*.04:tw*.24}SEA.position.y=-.32+TIDE;SEAMAT.uniforms.uT.value=T;SEAMAT.uniforms.uMZ.value=MZ;for(const w of SHOREW)w.m.visible=false}
{const Ls=COAST.map(p=>[p[0]+1.7,p[1]]),pos=[],idx=[];const cols=[[1.7,-.02],[4.5,-.03],[7.6,-.12],[10.5,-.5],[14,-1.05]];
  const inRiv=i=>{const x=COAST[i][0]+4,z=COAST[i][1];return RIV.some(p=>(p[0]-x)**2+(p[1]-z)**2<10.9)};Ls.forEach((p,i)=>{const tp=Math.min(1,Math.max(0,(p[1]+5)/3),Math.max(0,(MZ-2.6-p[1])/4.5))**.6;cols.forEach(([o,y])=>{pos.push(COAST[i][0]+1.7+(o-1.7)*tp,y*tp-.02*(1-tp),p[1])});if(i&&COAST[i-1][1]>=-5&&COAST[i][1]<MZ-.5&&!inRiv(i)&&!inRiv(i-1)){const k=(i-1)*5;for(let c=0;c<4;c++)idx.push(k+c,k+c+1,k+5+c,k+c+1,k+6+c,k+5+c)}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));{const uv=[];for(let i=0;i<pos.length;i+=3)uv.push(pos[i]/3,pos[i+2]/3);g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))}g.setIndex(idx);g.computeVertexNormals();
  const cv=document.createElement('canvas');cv.width=cv.height=128;const c2=cv.getContext('2d');c2.fillStyle='#f1e6c8';c2.fillRect(0,0,128,128);for(let i=0;i<1400;i++){c2.fillStyle=pick(['#e2d1a6','#fff8e6','#d6c290','#efe0b8','#c9b07c']);c2.fillRect(R()*128,R()*128,1+R()*1.5,1+R()*1.5)}
  for(let i=0;i<14;i++){c2.strokeStyle='rgba(200,175,120,.35)';c2.beginPath();const y=R()*128;c2.moveTo(0,y);c2.bezierCurveTo(40,y+4,80,y-4,128,y);c2.stroke()}const st=new THREE.CanvasTexture(cv);st.wrapS=st.wrapT=THREE.RepeatWrapping;
  const m=new THREE.Mesh(g,new THREE.MeshToonMaterial({color:'#ffffff',map:st,gradientMap:gm,side:THREE.DoubleSide}));m.receiveShadow=true;m.raycast=()=>{};world.add(m)}

// jalan, trotoar, marka
{const oe=EDGES.find(q=>q.out);if(oe){OUTX=ND[oe.a][0]-2.5;for(const p of oe.pts)for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)OUTG.add((Math.round(p[0])+dx)+','+(Math.round(p[1])+dz))}}
const ROADP=[],RIVP=RIV.filter((_,i)=>i%2===0);
EDGES.forEach(e=>{if(e.out){e.wide=1;ribbon(e.pts,6.8,.012,'#d9cfbb');ribbon(e.pts,5.5,.03,'#7b766f');const Lm=e.pts,mg=new THREE.Group();let acc=0;for(let i=0;i+3<Lm.length;i+=3){const a=Lm[i],b=Lm[i+3],c0=e.cum[i],c1=e.cum[i+3];if(c0<10||c1>e.len-4)continue;const len=Math.hypot(b[0]-a[0],b[1]-a[1]),ry=Math.atan2(b[0]-a[0],b[1]-a[1]),mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
    /* median jalan masuk: belang hitam-putih + deretan palem tinggi (tajuk di atas kendaraan) */add(BX(.34,.32,len+.02),(i/3|0)%2?'#1f1f1f':'#f6f4ef',mg,mx,.16,mz,{ry,edge:false});add(BX(.36,.04,len+.03),'#8c8c86',mg,mx,.34,mz,{ry,edge:false,cs:false});acc+=len;if(acc>3.6){acc=0;tree(TCH(mx,mz),mx,mz,1.15+(i*37%10)*.025,'palm')}}mergeGroup(mg);world.add(mg)}else{ribbon(e.pts,3.7,.012,'#d9cfbb');ribbon(e.pts,2.5,.03,'#7b766f');if(!(/^R[NESW]$/.test(e.a)&&/^R[NESW]$/.test(e.b)))e.garis=dashes(e.pts,e.cum,.12,.045,'#efe6d2')}e.pts.forEach((p,i)=>{if(i%2===0)ROADP.push(p)})});
add(new THREE.CylinderGeometry(RR+1.85,RR+1.85,.02,48),'#d9cfbb',world,RC[0],0,RC[1],{edge:false,cs:false});
Object.values(ND).forEach(([x,z])=>{add(CYL(1.85,1.85,.02,20),'#d9cfbb',world,x,.003,z,{edge:false,cs:false});add(CYL(1.25,1.25,.02,20),'#7b766f',world,x,.024,z,{edge:false,cs:false})});
/* bundaran alun-alun: aspal polos tanpa garis tengah (permintaan pemilik) */
const md=(x,z,arr)=>{let m=1e9;for(const p of arr){const d=(p[0]-x)**2+(p[1]-z)**2;if(d<m)m=d}return Math.sqrt(m)};
/* batch3: sudut trotoar di setiap simpang dibulatkan (fillet), tidak siku lagi */
const FILLET=(FR,SW,col,yy)=>{const fg=new THREE.Group();
  Object.entries(ND).forEach(([k,nd])=>{const arms=[];EDGES.forEach(e=>{const L=e.pts.length-1;if(L<4)return;let a,b;if(e.a===k){a=e.pts[0];b=e.pts[3]}else if(e.b===k){a=e.pts[L];b=e.pts[L-3]}else return;
      const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;arms.push({u:[dx/l,dz/l],h:SW(e),ang:Math.atan2(dz,dx)})});
    if(arms.length<2)return;arms.sort((p,q)=>p.ang-q.ang);
    for(let i=0;i<arms.length;i++){const A=arms[i],Bq=arms[(i+1)%arms.length];let th=Bq.ang-A.ang;if(th<=0)th+=Math.PI*2;if(th<.45||th>2.75)continue;
      const n1=[-A.u[1],A.u[0]],n2=[Bq.u[1],-Bq.u[0]];/* normal yang menghadap ke sela antara dua lengan */
      const isect=(o1,o2)=>{const p1=[nd[0]+n1[0]*o1,nd[1]+n1[1]*o1],p2=[nd[0]+n2[0]*o2,nd[1]+n2[1]*o2],det=A.u[0]*(-Bq.u[1])-A.u[1]*(-Bq.u[0]);if(Math.abs(det)<1e-4)return null;
        const rx=p2[0]-p1[0],rz=p2[1]-p1[1],t=(rx*(-Bq.u[1])-rz*(-Bq.u[0]))/det;return[p1[0]+A.u[0]*t,p1[1]+A.u[1]*t]};
      const P=isect(A.h,Bq.h),Q=isect(A.h+FR,Bq.h+FR);if(!P||!Q)continue;if(Math.hypot(P[0]-nd[0],P[1]-nd[1])>7)continue;
      if(md(Q[0],Q[1],ROADP)<Math.min(A.h,Bq.h)+FR-.25)continue;
      const T1=[Q[0]-n1[0]*FR,Q[1]-n1[1]*FR],T2=[Q[0]-n2[0]*FR,Q[1]-n2[1]*FR],a1=Math.atan2(T1[1]-Q[1],T1[0]-Q[0]),a2=Math.atan2(T2[1]-Q[1],T2[0]-Q[0]);let da=a2-a1;while(da>Math.PI)da-=Math.PI*2;while(da<-Math.PI)da+=Math.PI*2;
      const sh=new THREE.Shape();sh.moveTo(P[0],-P[1]);sh.lineTo(T1[0],-T1[1]);for(let j=1;j<=8;j++){const an=a1+da*j/8;sh.lineTo(Q[0]+Math.cos(an)*FR,-(Q[1]+Math.sin(an)*FR))}sh.lineTo(P[0],-P[1]);
      const m=new THREE.Mesh(new THREE.ShapeGeometry(sh),M2(col));m.rotation.x=-Math.PI/2;m.position.y=yy;m.receiveShadow=true;m.raycast=()=>{};fg.add(m)}});
  mergeGroup(fg);/* sudut aspal memakai bahan aspal bersama, supaya teksturnya sama dengan jalan */if(col==='#7b766f')fg.traverse(o=>{if(o.isMesh)o.material=M2(col)});world.add(fg)};
/* batch4: sudut aspal/tepi trotoar (pertemuan jalan & trotoar) juga dibulatkan di semua simpang */
FILLET(.95,e=>e.out?3.4:1.85,'#d9cfbb',.014);FILLET(.85,e=>e.out?2.75:1.25,'#7b766f',.032);
// jembatan: pagar di ruas yang melintasi sungai
const BRP=[];
EDGES.forEach(e=>{const[L,Rr]=sides(e.pts,3);e.pts.forEach((p,i)=>{if(i%2||md(p[0],p[1],RIV)>2.4)return;
  BRP.push(box(world,.16,.5,.16,'#ece6da',L[i][0],.03,L[i][1],{edge:false}),box(world,.16,.5,.16,'#ece6da',Rr[i][0],.03,Rr[i][1],{edge:false}))})});
// zebra cross di setiap simpang, sebelum garis tengah dimulai
const ZD=2.7;
function dirFrom(e,dir,start){const p=e.pts,L=p.length-1;let a,b;if(start){a=dir>0?p[0]:p[L];b=dir>0?p[1]:p[L-1]}else{a=dir>0?p[L-1]:p[1];b=dir>0?p[L]:p[0]}
  const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return[dx/l,dz/l]}
{const zg=new THREE.Group();EDGES.filter(e=>!e.nz).forEach(e=>[[e.a,1],[e.b,-1]].forEach(([nk,dir])=>{if(NOZ.has(nk)||NZE.has(e.a+'-'+e.b+'@'+nk))return;const nd=ND[nk],[tx,tz]=dirFrom(e,dir,true),cx=nd[0]+tx*ZD,cz=nd[1]+tz*ZD,ry=Math.atan2(tx,tz);
  for(let k=-3;k<=3;k++)add(BX(.17,.02,.95),'#f4efe4',zg,cx+tz*k*.33,.045,cz-tx*k*.33,{ry,edge:false,cs:false});
  add(BX(2.4,.02,.1),'#f4efe4',zg,cx+tx*.75,.045,cz+tz*.75,{ry,edge:false,cs:false})}));mergeGroup(zg);zg.userData.zebra=1;world.add(zg);
  /* grup sendiri tanpa tanda zebra: 35-aspal membuang cat grup zebra di zona tambal-sulam, yang ini harus tetap ada */const zt=new THREE.Group();EDGES.forEach(e=>[[e.a,1],[e.b,-1]].forEach(([nk,dir])=>{if(!ZTB.has(e.a+'-'+e.b+'@'+nk))return;const nd=ND[nk],[tx,tz]=dirFrom(e,dir,true),cx=nd[0]+tx*ZD,cz=nd[1]+tz*ZD,ry=Math.atan2(tx,tz);/* selebar jalan 5.5; garis berhenti hanya di sisi masuk simpang */
  for(let k=-7;k<=7;k++)add(BX(.17,.02,1.15),'#f4efe4',zt,cx+tz*k*.355,.045,cz-tx*k*.355,{ry,edge:false,cs:false});
  add(BX(2.35,.02,.1),'#f4efe4',zt,cx+tx*.82-tz*1.4,.045,cz+tz*.82+tx*1.4,{ry,edge:false,cs:false})}));mergeGroup(zt);world.add(zt)}
// lampu merah di simpang-simpang utama
const TL={},TLC={r:['#ff3b30','#4a1d1a'],y:['#ff9a1a','#4a2d10'],g:['#3ddc6a','#163d22']};
['N1','S1','W1','M1'].forEach(nk=>{const nd=ND[nk],app=[];EDGES.forEach(e=>{for(const[n2,dir]of[[e.a,1],[e.b,-1]])if(n2===nk){const[tx,tz]=dirFrom(e,dir,true);
  const px=nd[0]+tx*(ZD+1.3)-tz*1.95,pz=nd[1]+tz*(ZD+1.3)+tx*1.95,g=new THREE.Group();g.position.set(px,0,pz);g.rotation.y=Math.atan2(tx,tz);
  add(CYL(.06,.07,2.4,6),'#3a3532',g,0,1.2,0,{edge:false});box(g,.28,.78,.2,'#2b2420',0,2.15,0);const mats={};
  ['r','y','g'].forEach((c,j)=>{const m=new THREE.MeshBasicMaterial({color:TLC[c][1]});mats[c]=m;const s=new THREE.Mesh(SPHL,m);s.position.set(0,2.75-j*.24,.11);g.add(s)});
  world.add(g);app.push({e,mats,p:[px,pz],g})}});/* g: grup lampu lama (disembunyikan bila model GLB 74 siap) */TL[nk]={app,g:Math.floor(R()*app.length),t:R()*6,yellow:false}});
function stepLights(dt){for(const k in TL){const L=TL[k];L.t+=dt*S.speed;if(!L.yellow&&L.t>7){L.yellow=true;L.t=0}else if(L.yellow&&L.t>2){L.yellow=false;L.t=0;L.g=(L.g+1)%L.app.length}
  L.app.forEach((a,i)=>{const on=i===L.g?(L.yellow?'y':'g'):'r';['r','y','g'].forEach(c=>a.mats[c].color.set(TLC[c][c===on?0:1]))})}}
// gelagar jembatan di bawah jalan yang melintasi sungai
const BRL=[];
EDGES.forEach(e=>{let run=[];const flush=()=>{if(run.length>1){const a=e.pts[run[0]],b=e.pts[run[run.length-1]],len=Math.hypot(b[0]-a[0],b[1]-a[1])+.5;
    const ry=Math.atan2(b[0]-a[0],b[1]-a[1]),cx=(a[0]+b[0])/2,cz=(a[1]+b[1])/2,tx=Math.cos(ry),tz=-Math.sin(ry);
    box(world,4.1,.5,len,'#cfc6b6',cx,-.48,cz,{ry});for(const s of[-1,1]){const px=cx+tx*s*1.52,pz=cz+tz*s*1.52;BRL.push({x:px,z:pz,ry,len,ms:[box(world,.16,.14,len,'#e2dbcd',px,.02,pz,{ry}),box(world,.07,.07,len,'#ece6da',px,.4,pz,{ry})]})}}run=[]};
  e.pts.forEach((p,i)=>{if(md(p[0],p[1],RIV)<2.45)run.push(i);else flush()});flush()});

// dermaga & perahu
{const dk=box(world,15,.35,2.2,'#9b6b43',57.5,.05,24);dk.material=MT('#9b6b43',1);for(let i=0;i<37;i++)box(world,.035,.012,2.2,'#6d4a2f',50.3+i*.4,.4,24,{edge:false,cs:false});for(const z of[22.92,25.08])box(world,15,.12,.1,'#7a5236',57.5,.32,z,{edge:false});for(let i=0;i<5;i++)for(const z of[23.05,24.95])add(CYL(.07,.09,.32,8),'#4a3b30',world,51.5+i*3.2,.55,z,{edge:false})}
/* tangga kayu dari daratan naik ke dermaga (lantai dermaga y 0,4, ujung darat x 50) */
{for(let i=0;i<3;i++){const top=.3-i*.1,x=49.89-i*.22;box(world,.22,top,2.0,'#9b6b43',x,0,24);box(world,.22,.02,2.0,'#6d4a2f',x,top,24,{edge:false,cs:false})}
  for(const z of[23.02,24.98]){box(world,.7,.12,.08,'#7a5236',49.67,.05,z,{edge:false});{const r=new THREE.Mesh(new THREE.BoxGeometry(.73,.045,.045),MP('#7a5236'));r.position.set(49.67,.86,z);r.rotation.z=.5;r.castShadow=true;world.add(r)}for(const x of[49.34,50])add(CYL(.035,.035,.7,6),'#6d4a2f',world,x,.35+(x-49.34)*.55,z,{edge:false})}}
for(let i=0;i<6;i++){add(CYL(.12,.12,1,6),'#6d4a2f',world,51+i*2.2,-.2,22.9,{});add(CYL(.12,.12,1,6),'#6d4a2f',world,51+i*2.2,-.2,25.1,{})}
function hullSec(L,W,H){const N=10,S=[];for(let i=0;i<=N;i++){const t=-1+2*i/N,z=t*L/2,w=W/2*(1-Math.pow(Math.abs(t),2.2)),y=H*(1+.4*t*t);S.push([[-w,y,z],[-w*.78,H*.38,z],[0,0,z],[w*.78,H*.38,z],[w,y,z]])}return S}
function hullGeo(L,W,H){const k='hl'+[L,W,H];if(GC[k])return GC[k];const S=hullSec(L,W,H),P=[],q=(a,b,c,d)=>P.push(...a,...b,...c,...a,...c,...d);
  for(let i=0;i<S.length-1;i++)for(let j=0;j<4;j++)q(S[i][j],S[i+1][j],S[i+1][j+1],S[i][j+1]);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();return GC[k]=g}
function deckGeo(L,W,H){const k='dk'+[L,W,H];if(GC[k])return GC[k];const S=hullSec(L,W,H),P=[];
  for(let i=0;i<S.length-1;i++){const a=S[i][0],b=S[i][4],c=S[i+1][4],d=S[i+1][0];P.push(...a,...b,...c,...a,...c,...d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();return GC[k]=g}
const sailGeo=(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.55,0,1.35,.05,0,0,.65],3));g.computeVertexNormals();return g})();
function boat(type){const g=new THREE.Group(),c=pick(['#2f7fb8','#c2412f','#3f8a5e','#e3b23c','#7b5ea7','#2b9fa3']);let H0=.3;
  if(type==='jukung'){add(hullGeo(3.4,.55,.32),M2(c),g,0,0,0);add(deckGeo(3.4,.55,.3),M2('#9b6b43'),g,0,0,0,{edge:false});
    for(const sg of[-1,1])add(CYL(.06,.06,2.8,6),'#d8c08a',g,sg*1.15,.06,0,{rx:H,edge:false});for(const z of[-.7,.7])box(g,2.4,.05,.06,'#d8c08a',0,.42,z,{edge:false});
    add(CYL(.03,.03,1.6,5),'#6d5a48',g,0,1.15,.3,{edge:false});add(sailGeo,M2(pick(['#f6efe1','#e86a2c','#c2412f','#e3b23c'])),g,.02,.45,.3);
    box(g,.2,.32,.15,pick(['#c2412f','#3f7fb5','#2b2420']),0,.3,-.85,{edge:false});add(ICO(.1),'#b98560',g,0,.72,-.85,{edge:false});H0=.12}
  else if(type==='motor'){add(hullGeo(4.8,1.5,.7),M2(c),g,0,0,0);add(deckGeo(4.8,1.5,.66),M2('#a07a52'),g,0,0,0,{edge:false});
    box(g,1.1,.9,1.2,'#f4efe6',0,.68,-.9);box(g,1.3,.08,1.4,c,0,1.58,-.9);for(const sg of[-1,1])box(g,.02,.3,.8,'#3d4f5c',sg*.56,1.05,-.9,{edge:false});box(g,.9,.3,.02,'#3d4f5c',0,1.05,-.29,{edge:false});
    add(CYL(.04,.04,2.6,5),'#6d5a48',g,0,1.95,.6,{edge:false});box(g,1.2,.05,.05,'#6d5a48',0,2.6,.6,{edge:false});box(g,.5,.17,.02,'#d0342c',.28,2.98,.6,{edge:false});box(g,.5,.17,.02,'#ffffff',.28,2.81,.6,{edge:false});
    for(const sg of[-1,1])for(const z of[-.6,.5])add(TOR,'#2b2420',g,sg*.74,.5,z,{ry:H,edge:false});box(g,.7,.25,.6,'#3f6e75',0,.68,1.25);H0=.3}
  else{add(hullGeo(8,2.2,1.1),M2('#7a2f28'),g,0,0,0);add(deckGeo(8,2.2,1.05),M2('#8c8c86'),g,0,0,0,{edge:false});
    box(g,1.9,1.3,1.5,'#f4efe6',0,1.05,-2.6);box(g,1.6,.8,1.2,'#f4efe6',0,2.35,-2.6);box(g,1.62,.25,1.22,'#3d4f5c',0,2.7,-2.55,{edge:false});add(CYL(.2,.25,1,10),'#c2412f',g,0,3.4,-3.1);
    for(let i=0;i<3;i++)box(g,1.6,.85,1.4,pick(['#c2412f','#3f7fb5','#3f8a5e','#e3b23c','#d2693f']),0,1.05,-.7+i*1.5);H0=.55}
  mergeGroup(g);g.userData.y0=-H0;g.userData.btype=type;return g}
const boats=[];
[['kargo',60,21.2,H,0],['motor',63,28.5,H+.3,0],['motor',64.5,15,.4,0],['jukung',61,10,.3,0],['jukung',61.5,45.5,-.2,0],['jukung',62,57,.6,0],
 ['motor',100,25,0,{cx:94,cz:25,r:7,w:.05,a:0}],['jukung',76,62,0,{cx:74,cz:60,r:4,w:-.09,a:2}],['motor',90,0,0,{cx:86,cz:0,r:6,w:.07,a:4}]].forEach(([t,x,z,ry,orb])=>{
  const g=boat(t);g.position.set(x,g.userData.y0,z);g.rotation.y=ry;if(orb)g.userData.orb=orb;if(t==='kargo')g.userData.kargo=1;world.add(g);boats.push(g)});

