/* Mafia: Kota Kecil — jalan basah & percikan air saat hujan.
   - Roughness map (256², berulang) dipakai aspal bersama M/M2('#7b766f') (35-aspal): genangan licin vs aspal lembap kasar.
   - Pantulan layar (screen space reflection): saat jalan basah, adegan digambar SEKALI ke gambar antara (warna + kedalaman, MSAA 4x), lalu satu persegi
     selayar menelusuri pantulan hanya di piksel aspal (alpha < 1). Tidak ada gambar ulang adegan → draw call tetap +1. Saat kering: jalur gambar biasa.
   - Percikan ban: satu THREE.Points untuk semua kendaraan yang melaju; lebih besar di genangan & saat ngebut.
   Penjaga performa: kalau berat, langkah telusur dikurangi, lalu pantulan dimatikan sampai hujan berikutnya (aspal tetap gelap basah). */
const HJN={wet:0,mut:2,ok:renderer.capabilities.isWebGL2,rt:null};
{const N=256,D=new Uint8Array(N*N*4),H=new Float32Array(N*N);
/* derau bernilai yang menyambung di tepi */
{let sd=41;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;let am=1,tot=0;for(const f of[4,8,16,32,64]){const G=Array.from({length:f*f},r);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N*f,v=y/N*f,i=u|0,j=v|0,a=u-i,b=v-j,s=a*a*(3-2*a),t=b*b*(3-2*b),i1=(i+1)%f,j1=(j+1)%f;
  H[y*N+x]+=am*((G[j*f+i]*(1-s)+G[j*f+i1]*s)*(1-t)+(G[j1*f+i]*(1-s)+G[j1*f+i1]*s)*t)}tot+=am;am*=.48}
 for(let i=0;i<N*N;i++){H[i]=Math.max(0,Math.min(1,(H[i]/tot-.5)*1.5+.5));D[i*4]=D[i*4+1]=D[i*4+2]=H[i]*255;D[i*4+3]=255}}
const ruf=new THREE.DataTexture(D,N,N,THREE.RGBAFormat);ruf.wrapS=ruf.wrapT=THREE.RepeatWrapping;ruf.magFilter=THREE.LinearFilter;ruf.minFilter=THREE.LinearMipmapLinearFilter;ruf.generateMipmaps=true;ruf.needsUpdate=true;
if(window.ASPU)ASPU.rufT.value=ruf;
HJN.genang=(x,z)=>{const w=v=>((Math.floor(v*.055*N)%N)+N)%N,n=H[w(z)*N+w(x)],a=.60-.12*HJN.wet,b=.70-.10*HJN.wet,t=Math.max(0,Math.min(1,(n-a)/(b-a)));return t*HJN.wet};

/* ---------- pantulan layar ---------- */
const mat=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,defines:{LANGKAH:30},
 uniforms:{tC:{value:null},tD:{value:null},ruf:{value:ruf},P:{value:new THREE.Matrix4()},iP:{value:new THREE.Matrix4()},W:{value:new THREE.Matrix4()},V:{value:new THREE.Matrix4()},langit:{value:new THREE.Color()},T:{value:0},hj:{value:0},px:{value:new THREE.Vector2()}},
 vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 u;uniform sampler2D tC,tD,ruf;uniform mat4 P,iP,W,V;uniform vec3 langit;uniform float T,hj;uniform vec2 px;
vec3 pos(vec2 q){vec4 a=iP*vec4(vec3(q,texture2D(tD,q).r)*2.-1.,1.);return a.xyz/a.w;}
float zAt(vec2 q){float d=texture2D(tD,q).r*2.-1.;return -P[3][2]/(d+P[2][2]);}
vec3 pro(vec3 v){vec4 c=P*vec4(v,1.);return vec3(c.xy/c.w*.5+.5,c.w);}
float acak(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
/* riak tetes hujan: cincin kecil acak per petak */
vec2 riak(vec2 w){vec2 r=vec2(0.);for(int k=0;k<2;k++){vec2 q=w*(k==0?1.7:2.3)+float(k)*7.3,c=floor(q),f=fract(q)-.5;float h=acak(c),t=fract(T*(.8+h*.5)+h*9.);vec2 o=(vec2(acak(c+3.1),acak(c+5.7))-.5)*.5;f-=o;float d=length(f),a=t*.42,g=sin((d-a)*42.)*smoothstep(.09,.0,abs(d-a))*(1.-t);r+=f/max(d,.01)*g;}return r;}
void main(){vec4 c=texture2D(tC,u);float k=1.-c.a;if(k<.02){gl_FragColor=vec4(c.rgb,1.);return;}
 vec3 p=pos(u),e=normalize(p);vec2 w=(W*vec4(p,1.)).xz;float kasar=clamp(1.-k*1.05,0.,1.);
 vec2 n1=vec2(texture2D(ruf,w*.31+T*.004).r,texture2D(ruf,w.yx*.29-T*.005).r)-.5;
 vec3 n=normalize((V*vec4(n1.x*(.035+.10*kasar)+riak(w).x*.055*hj*k,1.,n1.y*(.035+.10*kasar)+riak(w).y*.055*hj*k,0.)).xyz);
 vec3 r=reflect(e,n);float fr=.42+.58*pow(1.-max(dot(-e,n),0.),2.5);
 float t=.12*(1.+.5*acak(gl_FragCoord.xy)),t0=0.;bool kena=false;vec3 s=vec3(0.);
 for(int i=0;i<LANGKAH;i++){s=pro(p+r*t);if(s.x<0.||s.x>1.||s.y<0.||s.y>1.||s.z<.5)break;float dz=zAt(s.xy)-(p.z+r.z*t);
  if(dz>.02&&dz<.35+(t-t0)*1.6){kena=true;break;}t0=t;t*=1.+4.9/float(LANGKAH);t+=.02;}
 vec3 h=langit;float a=.30;
 if(kena){float lo=t0,hi=t;for(int i=0;i<5;i++){float m=(lo+hi)*.5;s=pro(p+r*m);if(zAt(s.xy)>p.z+r.z*m)hi=m;else lo=m;}
  vec2 b=px*(1.+kasar*min(hi,8.)*2.6);h=texture2D(tC,s.xy).rgb*.36+(texture2D(tC,s.xy+vec2(b.x,b.y*.6)).rgb+texture2D(tC,s.xy+vec2(-b.x,b.y*.9)).rgb+texture2D(tC,s.xy+vec2(b.x*.5,-b.y*1.4)).rgb+texture2D(tC,s.xy+vec2(-b.x*.6,b.y*1.9)).rgb)*.16;
  vec2 g=min(s.xy,1.-s.xy);a=mix(.30,1.,smoothstep(0.,.06,min(g.x,g.y))*(1.-smoothstep(9.,17.,hi)));h=mix(langit,h,smoothstep(.3,.75,a));}
 gl_FragColor=vec4(mix(c.rgb,h,clamp(k*fr*a*1.15,0.,.9)),1.);}`}),
 layar=new THREE.Scene(),kamera=new THREE.Camera(),bidang=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat);bidang.frustumCulled=false;layar.add(bidang);HJN.mat=mat;
const uk=new THREE.Vector2(),siap=()=>{renderer.getDrawingBufferSize(uk);if(HJN.rt&&HJN.rt.width===uk.x&&HJN.rt.height===uk.y)return;if(HJN.rt){HJN.rt.depthTexture.dispose();HJN.rt.dispose()}
  const d=new THREE.DepthTexture(uk.x,uk.y,THREE.UnsignedInt248Type,undefined,undefined,undefined,undefined,undefined,undefined,THREE.DepthStencilFormat),rt=HJN.rt=new THREE.WebGLMultisampleRenderTarget(uk.x,uk.y,{format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthTexture:d,stencilBuffer:true});rt.depthTexture=d;rt.texture.generateMipmaps=false;mat.uniforms.tC.value=rt.texture;mat.uniforms.tD.value=d;mat.uniforms.px.value.set(1/uk.x,1/uk.y)};
const gambar=renderer.render;renderer.render=function(sc,cm){if(sc!==scene||cm!==camera||!HJN.ok||HJN.mut<1||HJN.wet<.02)return gambar.call(renderer,sc,cm);
  try{siap();renderer.setRenderTarget(HJN.rt);gambar.call(renderer,sc,cm);renderer.setRenderTarget(null);const q=mat.uniforms;q.P.value.copy(cm.projectionMatrix);q.iP.value.copy(cm.projectionMatrixInverse);q.W.value.copy(cm.matrixWorld);q.V.value.copy(cm.matrixWorldInverse);if(scene.background&&scene.background.isColor)q.langit.value.copy(scene.background);q.T.value=T%600;q.hj.value=RAIN.k;gambar.call(renderer,layar,kamera)}
  catch(e){HJN.ok=false;renderer.setRenderTarget(null);console.warn('[pantulan]',e);gambar.call(renderer,sc,cm)}};
const lepas=()=>{if(HJN.rt){HJN.rt.depthTexture.dispose();HJN.rt.dispose();HJN.rt=null;mat.uniforms.tC.value=mat.uniforms.tD.value=null}};

/* ---------- percikan ban ---------- */
const NP=1100,Pp=new Float32Array(NP*3).fill(-50),Pa=new Float32Array(NP*2),Q=Array.from({length:NP},()=>({t:1,h:1,vx:0,vy:0,vz:0,s:0,a:0,k:0})),geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(Pp,3).setUsage(THREE.DynamicDrawUsage));geo.setAttribute('sa',new THREE.BufferAttribute(Pa,2).setUsage(THREE.DynamicDrawUsage));
const pm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{sk:{value:900},w:{value:new THREE.Color('#dcebf5')}},vertexShader:'attribute vec2 sa;varying float a;uniform float sk;void main(){a=sa.y;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=max(sa.x*sk/-m.z,sa.y>0.?1.5:0.);}',
  fragmentShader:'varying float a;uniform vec3 w;void main(){float d=length(gl_PointCoord-.5);if(a<=0.||d>.5)discard;gl_FragColor=vec4(w,a*(a>.5?1.-smoothstep(.40,.5,d):1.-smoothstep(.1,.5,d)));}'});
const titik=new THREE.Points(geo,pm);titik.frustumCulled=false;titik.visible=false;titik.raycast=()=>{};titik.renderOrder=3;scene.add(titik);HJN.titik=titik;let ip=0,hidup=0;
const semprot=(x,z,sx,sz,mx,mz,v,g,besar)=>{/* s = arah samping, m = arah maju */const q=Q[ip],i=ip;ip=(ip+1)%NP;q.k=Math.random()<.3?1:0;/* 1 = kabut halus */const u=.5+Math.random()*.7,t=(.35+v*.13)*(.7+g*.9)*besar;q.vx=sx*t*u-mx*v*(.10+Math.random()*.12);q.vz=sz*t*u-mz*v*(.10+Math.random()*.12);q.vy=(.55+v*.17)*(.6+g*.7)*besar*(.5+Math.random()*.7);if(q.k){q.vx*=.5;q.vz*=.5;q.vy*=.45}
  q.t=0;q.h=q.k?.45+Math.random()*.3:.28+Math.random()*.25;q.s=q.k?.42+Math.random()*.35:.06+Math.random()*.09;q.a=q.k?.30:.9;Pp[i*3]=x;Pp[i*3+1]=.06;Pp[i*3+2]=z};
const jejak=new WeakMap();let L=[],tL=0;
const kumpul=()=>{L=[];const s=new Set();const tambah=o=>{if(o&&o.userData.wheels&&o.parent&&o.visible&&!s.has(o)){s.add(o);L.push(o)}};for(const a of agents)if(a.kind!=='p'&&!a.dead&&a.st==='out'&&!(a.outT>0))tambah(a.o);for(const m of movers)tambah(m.o);if(typeof me!=='undefined'&&me)tambah(me.o)};
function percik(dt){const k=HJN.wet;if(k>.25){tL-=dt;if(tL<=0){tL=.4;kumpul()}const R2=Math.pow(Math.max(26,cam.dist*1.1),2);
   for(const o of L){const p=o.position,j=jejak.get(o);if(!j){jejak.set(o,[p.x,p.z,0]);continue}const dx=p.x-j[0],dz=p.z-j[1],d=Math.hypot(dx,dz);j[0]=p.x;j[1]=p.z;if(d<1e-4||d>2||!o.visible||p.y>.4||(p.x-cam.t.x)**2+(p.z-cam.t.z)**2>R2)continue;const v=Math.min(12,d/Math.max(.001,dt));if(v<1)continue;
    const U=o.userData,kc=(U.hw||.45)<.36,hw=kc?.06:(U.hw||.45)*.86,ln=(U.len||2)*.34,mx=dx/d,mz=dz/d,g=HJN.genang(p.x,p.z);j[2]+=dt*Math.min(v,9)*(kc?6:13)*(.5+g*1.3)*(.35+.65*k);let n=Math.min(10,j[2]|0);j[2]-=j[2]|0;
    while(n-->0){const q=Math.random()<.5?-1:1,b=Math.random()<.7?-ln:ln;semprot(p.x+mx*b+mz*q*hw,p.z+mz*b-mx*q*hw,mz*q,-mx*q,mx,mz,v,g,kc?.7:1)}}}
  if(k<=.25&&!hidup){titik.visible=false;return}hidup=0;
  for(let i=0;i<NP;i++){const q=Q[i];if(q.t>=q.h){Pa[i*2+1]=0;continue}q.t+=dt;hidup++;q.vy-=(q.k?1.2:6.5)*dt;Pp[i*3]+=q.vx*dt;Pp[i*3+1]=Math.max(.045,Pp[i*3+1]+q.vy*dt);Pp[i*3+2]+=q.vz*dt;const u=Math.min(1,q.t/q.h);Pa[i*2]=q.s*(q.k?1+u*1.8:1-u*.3);Pa[i*2+1]=u>=1?0:q.a*(q.k?1-u:u<.75?1:.7)}
  titik.visible=hidup>0;geo.attributes.position.needsUpdate=geo.attributes.sa.needsUpdate=true;
  const c=scene.background;if(c&&c.isColor)pm.uniforms.w.value.set('#e6f1f8').lerp(c,.45);pm.uniforms.sk.value=renderer.domElement.height*.5*camera.projectionMatrix.elements[5]}
HJN.percik=percik;

/* ---------- tiap frame ---------- */
let rata=0,nf=0,kering=0,akhir=0;
const w0=stepWeather;stepWeather=function(dt){w0(dt);const t=RAIN.on?Math.min(1,RAIN.k*1.1):0;HJN.wet+=Math.sign(t-HJN.wet)*Math.min(Math.abs(t-HJN.wet),dt*(RAIN.on?.16:.022));/* mengering ±45 detik setelah hujan reda */
  if(window.ASPU)ASPU.wetK.value=HJN.wet;try{percik(dt)}catch(e){if(!HJN.err){HJN.err=1;console.warn('[percik]',e)}}
  /* penjaga performa: rata-rata waktu frame saat basah dibanding saat kering */
  const kini=performance.now(),f=kini-akhir;akhir=kini;if(f>0&&f<400){if(HJN.wet<.02){kering=kering?kering+(f-kering)*.02:f}else if(HJN.mut>0&&HJN.rt){rata+=f;if(++nf>=150){const m=rata/nf;rata=nf=0;if(m>34&&m>kering*1.3){HJN.mut--;if(HJN.mut===1){mat.defines.LANGKAH=16;mat.needsUpdate=true}}}}}
  if(HJN.wet<=0){if(HJN.rt)lepas();if(HJN.mut<2){HJN.mut=2;mat.defines.LANGKAH=30;mat.needsUpdate=true}rata=nf=0}};
}
