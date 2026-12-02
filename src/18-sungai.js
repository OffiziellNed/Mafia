/* Mafia: Kota Kecil — Sungai: air bergaya laut (riak, arus, busa tepi) + kegiatan warga di tepi sungai belakang Pegadaian */

/* ===================== 1. AIR SUNGAI ===================== */
const RIVMAT=(()=>{let fm=null;world.traverse(o=>{if(o.isMesh&&o.material&&o.material.map===FLOW)fm=o});if(!fm)return null;
  const mat=new THREE.ShaderMaterial({fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{uT:{value:0},uSun:{value:new THREE.Vector3(44,80,-21).normalize()}}]),
    vertexShader:`uniform float uT;varying vec2 vUv;varying vec3 vW;
#include <common>
#include <fog_pars_vertex>
void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);w.y+=sin(w.x*.9-uT*1.3)*.012+sin(w.z*1.1+uT*1.1)*.01;vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
    fragmentShader:`uniform float uT;uniform vec3 uSun;varying vec2 vUv;varying vec3 vW;
#include <common>
#include <fog_pars_fragment>
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
void main(){float u=vUv.x,e=abs(u-.5)*2.;vec2 fp=vec2(u*4.1,vUv.y*5.-uT*.9);
  vec3 col=mix(vec3(.12,.44,.49),vec3(.34,.67,.65),smoothstep(.25,1.,e));
  float n=vn(fp*vec2(1.2,.6)),r1=sin(fp.y*5.+n*5.+fp.x*.8),r2=sin(fp.y*3.1-fp.x*1.7+vn(fp*.8+7.)*4.);
  vec3 N=normalize(vec3(r1*.07+r2*.05,1.,r2*.06));col*=mix(.94,1.05,smoothstep(.3,.9,dot(N,uSun)));col*=1.+.06*smoothstep(.6,.85,r1*.5+.5);
  float st=step(.84,vn(fp*vec2(3.,.35)))*step(e,.8);
  float nz=fbm(vec2(fp.y*1.3,u*3.)+vec2(0.,uT*.3))*.9,shore=step(.87-nz*.12,e);
  col=mix(col,vec3(.93,.97,.98),max(shore,st*.5));gl_FragColor=vec4(col,1.);
#include <fog_fragment>
}`});
  fm.material=mat;return mat})();
if(RIVMAT)tween(1e12,()=>{RIVMAT.uniforms.uT.value=T});

/* ===================== 2. TEPI SUNGAI BELAKANG PEGADAIAN ===================== */
const KALI=(()=>{const gb=B.find(b=>b.kind==='gadai');const RV=RIV.filter(p=>p[0]<coastX(p[1])-5);if(!gb||RV.length<5)return null;
  let bi=2,bd=1e9;RV.forEach((p,i)=>{if(i<2||i>RV.length-3)return;const d=Math.hypot(p[0]-gb.x,p[1]-gb.z);if(d<bd){bd=d;bi=i}});
  const c=RV[bi],a=RV[bi-2],b=RV[bi+2],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,t=[(b[0]-a[0])/l,(b[1]-a[1])/l];let n=[t[1],-t[0]];if((gb.x-c[0])*n[0]+(gb.z-c[1])*n[1]<0)n=[-n[0],-n[1]];
  const at=(o,s)=>[c[0]+n[0]*o+t[0]*s,c[1]+n[1]*o+t[1]*s],face=Math.atan2(-n[0],-n[1]);return{c,t,n,at,face,busy:null,T:20+Math.random()*15}})();
const WY=-.46;
const SPLG=new THREE.RingGeometry(.08,.14,16);
function splash(x,z,s=1){const m=new THREE.Mesh(SPLG,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,WY+.02,z);m.raycast=()=>{};world.add(m);
  tween(.9,k=>{m.scale.setScalar(s*(1+k*5));m.material.opacity=.9*(1-k)},()=>world.remove(m))}
function kaliHome(p,cb){rest(p);walkP(p,[p.position.x,p.position.z],homePt(()=>true),2.2,()=>{world.remove(p);cb&&cb()})}
/* --- a. mancing --- */
function kaliMancing(done){const K=KALI,n=Math.random()<.5?1:2,ppl=[],dur=100+Math.random()*60;let left=n;
  for(let i=0;i<n;i++){const s=(i-(n-1)/2)*2.2,sp=K.at(3.1,s),p=person();ppl.push(p);
    wait(i*1.5,()=>walkP(p,homePt(()=>true),sp,2.2,()=>{sitDown(p);p.position.y=-.12;p.rotation.y=K.face;const L=p.userData.limbs;L.aL.rotation.x=L.aR.rotation.x=-1.1;
      const rod=add(CYL(.012,.018,1.9,4),'#3a3532',L.body,0,.75,.75,{rx:1.05,edge:false,cs:false}),ln=add(BX(.006,.9,.006),'#f6f4ef',p,0,-.05,1.55,{edge:false,cs:false});let nx=8+Math.random()*10,el=0;
      tween(dur,()=>{el+=1/60;rod.rotation.x=1.05+Math.sin(T*1.3+i)*.05;if(el>nx){nx=el+12+Math.random()*14;rod.rotation.x=.6;bubble(p,rpk(['Strike!','Dapet lele!','Nila, lumayan!','Sepi, ikannya pada tidur…','Umpannya dimakan!']),2.2,'',1.3)}},
        ()=>{L.body.remove(rod);p.remove(ln);kaliHome(p,()=>{if(--left===0)done()})})}))}
  log('Ada warga mancing di tepi kali belakang Pegadaian.')}
/* --- b. ibu-ibu mencuci baju --- */
function kaliCuci(done){const K=KALI,n=2+(Math.random()<.5?1:0),dur=100+Math.random()*50,props=[];let left=n;
  for(let i=0;i<n;i++){const s=(i-(n-1)/2)*1.5,top=K.at(3.05,s),low=K.at(2.45,s),p=person({type:Math.random()<.6?.1:.7});
    wait(i*1.2,()=>walkP(p,homePt(()=>true),top,2.0,()=>{p.rotation.y=K.face;
      const bs=new THREE.Group();const bp=K.at(3.35,s+.45);bs.position.set(bp[0],.04,bp[1]);add(CYL(.24,.17,.14,12),MP(rpk(['#3f7fb5','#c2412f','#e3b23c','#3f8a5e'])),bs,0,.07,0,{edge:false,ink:true});
      for(let k=0;k<4;k++)box(bs,.14,.05,.12,rpk(['#f6f4ef','#c2412f','#3f7fb5','#e3b23c','#8a5cc2','#3f8a5e']),(k%2-.5)*.12,.12+Math.floor(k/2)*.05,(k%2?.04:-.04),{edge:false,cs:false});world.add(bs);props.push(bs);
      tween(.6,k=>{p.position.set(top[0]+(low[0]-top[0])*k,.04+(-.63-.04)*k,top[1]+(low[1]-top[1])*k)},()=>{crouch(p);p.rotation.y=K.face;const L=p.userData.limbs;let el=0,nx=10+Math.random()*12;
        tween(dur,()=>{el+=1/60;const w=Math.sin(T*7+i*2);L.aL.rotation.x=-1.25+w*.35;L.aR.rotation.x=-1.25-w*.35;L.body.rotation.x=.35+Math.abs(w)*.05;
          if(Math.random()<.012){const q=K.at(2.15,s+(Math.random()-.5)*.4);splash(q[0],q[1],.6)}
          if(el>nx){nx=el+14+Math.random()*16;bubble(p,rpk(['Cucian numpuk, Bu…','Airnya dingin!','Anak saya bajunya kotor terus','Sabunnya habis, pinjem dong','Nanti sore jemur di gang']),2.4,'',1.1)}},
          ()=>{L.body.rotation.x=0;L.lL.rotation.z=L.lR.rotation.z=0;tween(.6,k=>{p.position.set(low[0]+(top[0]-low[0])*k,-.63+(.04+.63)*k,low[1]+(top[1]-low[1])*k)},()=>{world.remove(bs);kaliHome(p,()=>{if(--left===0)done()})})})})}))}
  log('Ibu-ibu mencuci baju di tepi kali belakang Pegadaian.')}
/* --- c. anak-anak berenang (bertelanjang dada) --- */
function kaliRenang(done){const K=KALI,n=3,dur=90+Math.random()*50;let left=n;
  for(let i=0;i<n;i++){const sk=rp(SKIN),p=person({skin:sk,shirt:sk,pants:rpk(['#3f7fb5','#c2412f','#2b2420','#e3b23c']),type:.7});p.scale.setScalar(.62);
    const top=K.at(3.05,(i-1)*1.2);
    wait(i*1.3,()=>walkP(p,homePt(()=>true),top,2.6,()=>{p.rotation.y=K.face;bubble(p,rpk(['Byuurr!','Awas, aku lompat!','Satu, dua, tiga!']),1.4,'',.9);
      const tgt=K.at(.8-Math.random()*1.6,(i-1)*1.6);
      tween(.8,k=>{p.position.set(top[0]+(tgt[0]-top[0])*k,.04+(-.8-.04)*k+Math.sin(k*Math.PI)*.8,top[1]+(tgt[1]-top[1])*k)},()=>{splash(tgt[0],tgt[1],1.3);
        const L=p.userData.limbs,ph=Math.random()*6;let goal=null,el=0,nx=8+Math.random()*10;
        tween(dur,()=>{el+=1/60;const P=p.position;if(!goal||Math.hypot(goal[0]-P.x,goal[1]-P.z)<.3)goal=K.at((Math.random()-.5)*2.4,(Math.random()-.5)*9);
          const dx=goal[0]-P.x,dz=goal[1]-P.z,d=Math.hypot(dx,dz)||1;P.x+=dx/d*.6/60;P.z+=dz/d*.6/60;P.y=-.8+Math.sin(T*3+ph)*.03;p.rotation.y=Math.atan2(dx,dz);
          L.aL.rotation.x=-Math.PI+((T*4.5+ph)%(Math.PI*2));L.aR.rotation.x=-Math.PI+((T*4.5+ph+Math.PI)%(Math.PI*2));L.lL.rotation.x=Math.sin(T*9+ph)*.35;L.lR.rotation.x=-Math.sin(T*9+ph)*.35;
          if(Math.random()<.02)splash(P.x+(Math.random()-.5)*.3,P.z+(Math.random()-.5)*.3,.7);
          if(el>nx){nx=el+10+Math.random()*12;bubble(p,rpk(['Ayo balapan!','Airnya seger!','Hahaha!','Siram, siram!','Awas ada ikan!']),1.6,'',.9)}},
          ()=>{const P=p.position,from=[P.x,P.z];tween(.7,k=>{p.position.set(from[0]+(top[0]-from[0])*k,-.8+(.04+.8)*k,from[1]+(top[1]-from[1])*k)},()=>{splash(from[0],from[1],.8);kaliHome(p,()=>{if(--left===0)done()})})})})}))}
  log('Anak-anak berenang di kali belakang Pegadaian, ramai sekali.')}
/* --- bergiliran --- */
function stepKali(dt){const K=KALI;if(!K||!S.role)return;if(typeof RB!=='undefined'&&RB)RB.forEach(q=>{if(Math.hypot(q.x-K.c[0],q.z-K.c[1])<9)q.b=1});
  if(K.busy||(RAIN.on&&RAIN.k>.4))return;K.T-=dt;if(K.T>0)return;
  const opts=['mancing','cuci','renang'].filter(o=>o!==K.last),pickd=rpk(opts);K.last=pickd;K.busy=pickd;
  const done=()=>{K.busy=null;K.T=15+Math.random()*30};try{({mancing:kaliMancing,cuci:kaliCuci,renang:kaliRenang})[pickd](done)}catch(e){console.error(e);done()}}
{let _kt=T;tween(1e12,()=>{const dt=Math.min(.05,Math.max(0,T-_kt));_kt=T;if(dt>0)try{stepKali(dt*(S.speed||1))}catch(e){console.error(e)}})}
