/* Mafia: Kota Kecil — atap Apartement Samudera: kolam renang berair laut, penghuni berenang/berjemur/nongkrong menghadap kolam,
   di kolam mereka berendam sampai pundak & sesekali berjalan pelan (w.st 'air'); semua keluar-masuk lewat pintu rumah tangga di atap; hujan → bubar masuk pintu. Lampu gantung + cahaya kolam menyala malam.
   Koordinat = lokal gedung (104: pusat 14.7,1.3, ry 0). Model atap ada di hotel-samudera.glb (simpul PintuAtap = daun pintu). */
const ATP={W:[],t:2,g:null,pintu:null,b:0,N:0};
{const PI=Math.PI,YD=5.28,YA=5.432,DL=.78/* dalam berendam: muka air ke telapak kaki */,PX=2.6,AIR={x:-1.025,z:-1.035,w:3.76,d:1.26};/* YD lantai atap, YA muka air (lokal gedung) */
const MAT=new THREE.ShaderMaterial({fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{uT:{value:0},uN:{value:0},uS:{value:new THREE.Vector2(AIR.w,AIR.d)}}]),
  vertexShader:`uniform float uT;varying vec2 vP;
#include <common>
#include <fog_pars_vertex>
void main(){vP=position.xz;vec3 q=position;q.y+=sin(q.x*3.1-uT*1.6)*.009+sin(q.z*4.3+uT*1.9)*.007;vec4 mvPosition=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
  fragmentShader:`uniform float uT;uniform float uN;uniform vec2 uS;varying vec2 vP;
#include <common>
#include <fog_pars_fragment>
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
void main(){vec2 e=uS*.5-abs(vP);float d=min(e.x,e.y),nz=vn(vP*5.+vec2(uT*.35,-uT*.2));
  /* warna laut (SEAMAT): pirus dangkal di tepi → biru laut di tengah */
  vec3 col=mix(vec3(.42,.80,.76),vec3(.16,.58,.70),smoothstep(.04,.34,d+nz*.1));col=mix(col,vec3(.09,.42,.60),smoothstep(.3,.62,d+nz*.08)*.7);
  float r1=sin(dot(vP,vec2(2.6,1.1))*5.+uT*2.1+vn(vP*2.2)*4.),r2=sin(dot(vP,vec2(-.9,2.7))*5.-uT*1.7+vn(vP*1.9+7.)*4.);
  col*=mix(.93,1.06,step(.15,r1*.6+r2*.4));col=mix(col,vec3(.80,.95,.96),step(.88,r1*.5+r2*.5)*.55);
  float busa=step(d,.022+nz*.045);col=mix(col,vec3(.97,.99,1.),busa);
  col*=mix(1.,.72,uN);col+=vec3(.05,.20,.22)*uN*smoothstep(.62,.0,vP.y+uS.y*.5);
  gl_FragColor=vec4(col,1.);
#include <fog_fragment>
}`});
const baju=()=>({shirt:rpk(['#e2574c','#2f80c4','#f2c23c','#2fa36b','#8f62c4','#ee8b34']),pants:rpk(['#25407a','#7b3f55','#1f6f4c','#2f3440'])});
/* titik kegiatan: jalan ke x,z lalu duduk/lihat di s=[x,z,arah] */
const KJ=[];for(const x of[-2.4,-1,.4])for(const s of[-.34,.34])KJ.push({k:'jemur',at:[x+s,.2],s:[x+s,.62,PI],y:-.15});
for(const s of[-.25,.25]){const r=-2.13,c=Math.cos(r),n=Math.sin(r);KJ.push({k:'sofa',at:[2.6+s*c+.62*n+(s>0?-.35:.0),1+-s*n+.62*c],s:[2.6+s*c+.03*n,1-s*n+.03*c,r],y:-.17})}
for(const x of[-1.9,-.3])KJ.push({k:'lihat',at:[x,.06],s:[x,.04,PI],y:0});
const RN=[0,1,2,3].map(i=>({k:'renang',i,at:[1.3,-.75-.0*i],masuk:[.3-i*.7,-1.2+i%2*.4]}));
const UCAP={renang:['Airnya kayak laut!','Seger banget!','Enak berendam begini','Betah di sini…'],jemur:['Santai dulu…','Es jeruknya enak','Jangan lupa sunblock'],sofa:['Pemandangannya juara','Kolamnya sepi, yuk nyebur','Betah tinggal di sini'],lihat:['Ayo nyebur!','Dalam nggak ya?']};
const cepat=(w,P,v,cb)=>{w.P=[[w.x,w.z],...P];w.i=1;w.v=v;w.cb=cb;w.st='jalan'},arah=(p,r,dt)=>{let d=r-p.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));p.rotation.y+=d*Math.min(1,dt*9)};
const netral=p=>{lurus(p,0);const L=p.userData.limbs;rest(p);L.body.rotation.set(0,0,0);L.aL.rotation.z=L.aR.rotation.z=0;for(const k of[L.lL,L.lR])if(k.userData.kn)k.userData.kn.rotation.x=0;delete p.userData.kgPose};
/* KNEES (03) menekuk lutut otomatis saat paha terangkat → betis menembus kursi; selama rebahan orangnya dikeluarkan dari daftar itu */
const lurus=(p,on)=>{if(on){p.userData.kns=KNEES.filter(k=>k.g===p);for(const k of p.userData.kns)KNEES.splice(KNEES.indexOf(k),1)}else if(p.userData.kns){KNEES.push(...p.userData.kns);p.userData.kns=null}};
/* rebahan: punggung ikut sandaran (.61 rad), kaki lurus rata di atas alas kursi, lutut tidak menekuk */
const rebah=(p,L)=>{lurus(p,1);L.body.rotation.x=-.61;L.lL.rotation.x=L.lR.rotation.x=-.96;for(const k of[L.lL,L.lR])if(k.userData.kn)k.userData.kn.rotation.x=.0;L.aL.rotation.x=L.aR.rotation.x=-.3;L.aL.rotation.z=-.12;L.aR.rotation.z=.12};
const taruh=(w,y)=>w.p.position.set(ATP.o.x+w.x,ATP.y0+y,ATP.o.z+w.z);
const cipak=(w,s)=>{const m=new THREE.Mesh(SPLG,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false}));m.rotation.x=-PI/2;m.position.set(ATP.o.x+w.x,ATP.y0+YA+.02,ATP.o.z+w.z);m.raycast=()=>{};world.add(m);tween(.8,k=>{m.scale.setScalar(s*(.6+k*2.4));m.material.opacity=.9*(1-k)},()=>{world.remove(m);m.material.dispose()})};
const pulang=(w,buru)=>{if(w.plg)return;w.plg=1;const keluar=()=>{netral(w.p);const P=[];if(w.z<-.3&&w.x<1.9)P.push([1.35,.05]);else if(w.x<2)P.push([Math.min(w.x,1.9),.1]);P.push([2.3,.1],[PX,-.3],[PX,-.9],[PX,-1.5]);cepat(w,P,buru?2.3:1.05,()=>{w.mati=1;world.remove(w.p)})};
  if(buru)bubble(w.p,rpk(['Hujan! Masuk, masuk!','Bubar, hujan!','Yah, hujan…']),1.8,'',1.2);
  if(w.st==='air'){w.st='naik';w.k=0;w.a=[w.x,w.z];w.n=()=>{netral(w.p);w.x=1.3;w.z=-.75;keluar()}}else if(w.st==='lompat')w.plg=0;else keluar()};
const datang=()=>{const L=ATP.W,bebas=[...KJ,...RN].filter(s=>!L.some(w=>w.s===s));if(!bebas.length)return;const nr=L.filter(w=>w.s.k==='renang').length,pil=nr<3?bebas.filter(s=>s.k==='renang'):bebas.filter(s=>s.k!=='renang'||Math.random()<.3),s=rpk(pil.length?pil:bebas),p=person(baju()),w={p,s,x:PX,z:-1.5,ph:0,lama:35+Math.random()*50};
  ATP.W.push(w);p.userData.keep=1;taruh(w,YD);world.add(p);
  cepat(w,[[PX,-.9],[PX,-.3],[2.3,.1],...(s.at[0]<1.3?[[1.4,.1]]:[]),s.at],1.05,()=>{if(s.k==='renang'){w.st='lompat';w.k=0;w.a=[w.x,w.z]}else{w.st='kesitu';w.k=0;w.a=[w.x,w.z]}})};
const step=(w,dt)=>{if(w.fn&&w.st!=='air')return w.fn(dt);/* pemain berenang (153) */const p=w.p,L=p.userData.limbs;w.u=(w.u||0)+dt;
  if(w.st==='jalan'){let s=w.v*dt;while(w.i<w.P.length&&s>0){const q=w.P[w.i],dx=q[0]-w.x,dz=q[1]-w.z,d=Math.hypot(dx,dz);if(d>1e-3)w.h=Math.atan2(dx,dz);if(d<=s){w.x=q[0];w.z=q[1];w.i++;s-=d}else{w.x+=dx/d*s;w.z+=dz/d*s;s=0}}
    arah(p,w.h||0,dt);w.ph=walkAnim(p,w.ph,w.v,dt);taruh(w,YD-(Math.abs(w.x-PX)<.4&&w.z<-1?(-1-w.z)*.5:0));
    if(Math.abs(w.x-PX)<.45&&Math.abs(w.z+.66)<.75)ATP.dekat=1;if(w.i>=w.P.length){rest(p);const c=w.cb;w.cb=null;c&&c()}return}
  if(w.st==='kesitu'){w.k=Math.min(1,w.k+dt*1.8);const s=w.s.s;w.x=w.a[0]+(s[0]-w.a[0])*w.k;w.z=w.a[1]+(s[1]-w.a[1])*w.k;arah(p,s[2],dt*2);taruh(w,YD+w.s.y*w.k);if(w.k>=1){w.st='diam';w.t=w.lama;p.rotation.y=s[2];if(w.s.k!=='lihat')sitDown(p);
      if(w.s.k==='jemur')rebah(p,L)}return}
  if(w.st==='diam'){w.t-=dt;if(w.s.k==='jemur')taruh(w,YD+w.s.y+(p.userData.kg?.055:-.025));/* model GLB (rok/celana) lebih tebal dari tubuh dasar */if(w.s.k==='sofa')L.aR.rotation.x=-.5-Math.max(0,Math.sin(w.u*.7)-.6)*2.6;else if(w.s.k==='lihat')L.aL.rotation.x=-Math.max(0,Math.sin(w.u*.9)-.5)*3;if(Math.random()<dt*.035)bubble(p,rpk(UCAP[w.s.k]),2,'',1.2);if(w.t<=0){if(w.s.k!=='lihat'){w.x=w.s.at[0];w.z=w.s.at[1]}pulang(w)}return}
  if(w.st==='lompat'){w.k=Math.min(1,w.k+dt*1.5);const m=w.s.masuk;w.x=w.a[0]+(m[0]-w.a[0])*w.k;w.z=w.a[1]+(m[1]-w.a[1])*w.k;arah(p,-PI/2,dt);L.aL.rotation.x=L.aR.rotation.x=-.9*Math.sin(w.k*PI);taruh(w,YD+.17*(1-w.k)+Math.sin(w.k*PI)*.25-w.k*(YD-YA+DL));
    if(w.k>=1){cipak(w,1.1);rest(p);w.st='air';w.t=w.lama;w.dm=2+Math.random()*4;w.tj=null;w.h=-PI/2}return}
  if(w.st==='air'){w.t-=dt;let gr=0;
    if(w.tj){const dx=w.tj[0]-w.x,dz=w.tj[1]-w.z,d=Math.hypot(dx,dz),s=.2*dt;if(d<=s){w.tj=null;w.dm=9+Math.random()*14;w.hh=rpk([0,PI,-PI/2,PI/2])+(Math.random()-.5)*.6}else{w.x+=dx/d*s;w.z+=dz/d*s;w.h=Math.atan2(dx,dz);gr=1}}
    else{w.dm-=dt;if(w.hh!==undefined)w.h=w.hh;if(w.dm<=0)for(let k=0;k<8;k++){const a=Math.random()*6.28,r=.35+Math.random()*.5,q=[Math.max(-2.6,Math.min(.45,w.x+Math.cos(a)*r)),Math.max(-1.42,Math.min(-.62,w.z+Math.sin(a)*r))];if(Math.hypot(q[0]-w.x,q[1]-w.z)>.25&&!ATP.W.some(o=>o!==w&&o.st==='air'&&Math.hypot(o.x-q[0],o.z-q[1])<.5)){w.tj=q;break}}if(w.dm<=0&&!w.tj)w.dm=3}
    arah(p,w.h||0,dt*.3);const ay=Math.sin(w.u*(gr?3.2:1.3));L.body.rotation.z=ay*(gr?.035:.015);L.aL.rotation.x=L.aR.rotation.x=-.25;L.lL.rotation.x=gr?ay*.3:0;L.lR.rotation.x=-L.lL.rotation.x;taruh(w,YA-DL+Math.sin(w.u*1.6)*.012);
    if(Math.random()<dt*(gr?.5:.12))cipak(w,.45);if(Math.random()<dt*.04)bubble(p,rpk(UCAP.renang),1.8,'',1);if(w.t<=0)pulang(w);return}
  if(w.st==='naik'){if(!w.siap){w.siap=1;netral(p)}w.k=Math.min(1,w.k+dt*1.3);w.x=w.a[0]+(1.3-w.a[0])*w.k;w.z=w.a[1]+(-.75-w.a[1])*w.k;arah(p,PI/2,dt);const q=Math.max(0,(w.k-.55)/.45);taruh(w,YD-(YD-YA+DL)*(1-q)+Math.sin(w.k*PI)*.1);if(w.k>=1){const n=w.n;w.n=null;n()}}};
glbMuat('hotel-samudera.glb',sc=>{const pasang=()=>{const A=KDP.A['Apartement Samudera'];if(!A||!A.m||!A.b)return wait(1,pasang);const b=A.b,m=A.m;ATP.o={x:b.x,z:b.z};ATP.y0=b.g.position.y+m.position.y;
  ATP.pintu=glbPintu(sc,'PintuAtap',m,2.31,-.69,b.id);
  const g=new THREE.PlaneGeometry(AIR.w,AIR.d,40,14);g.rotateX(-PI/2);const a=ATP.air=new THREE.Mesh(g,MAT);a.position.set(AIR.x,YA,AIR.z);a.userData.keep=1;a.raycast=()=>{};m.add(a);
  /* genangan cahaya lampu di lantai atap */for(const[x,z,w,d]of[[-2.1,.6,3,2.4],[.2,.7,3,2.4],[2.5,.4,2.4,2.6],[-1,-1.9,4,.9]])kolamCahaya(m,x,YD+.03,z,w,d);
  const sorot=()=>{if(!CHJ.m)return wait(2,sorot);for(const[x,y,z,w,h,rx]of[[-1,YA+.03,-1.03,4.6,2,-PI/2],[-1,YD+.9,1.9,6,2.4,0],[2.6,YD+1.2,-.6,1.3,1.3,0]]){const p=new THREE.Mesh(POOLG,CHJ.m);p.position.set(x,y,z);p.rotation.x=rx;p.scale.set(w,h,1);p.renderOrder=3;p.raycast=()=>{};p.userData.keep=1;m.add(p)}};sorot();ATP.g=m};pasang()});
{let t0=T,err=0;tween(1e12,()=>{const dt=Math.min(.05,Math.max(0,T-t0));t0=T;if(!ATP.g)return;try{MAT.uniforms.uT.value=T;MAT.uniforms.uN.value=Math.min(1,POOLM.opacity*1.6);if(!S.role||dt<=0)return;
  const hujan=RAIN.on&&RAIN.k>.25,buka=!hujan&&RAIN.k<.2&&inH(7,23);ATP.dekat=0;ATP.t-=dt;
  if(buka&&ATP.t<=0){const n=ATP.W.filter(w=>!w.plg).length;ATP.t=n<5?2+Math.random()*3:8+Math.random()*12;if(n<8)datang()}
  if(!buka)ATP.W.forEach((w,i)=>{if(!w.plg){if(hujan&&w.tb===undefined)w.tb=Math.random()*1.6;w.tb=(w.tb||0)-dt;if(w.tb<=0)pulang(w,hujan)}});
  for(const w of ATP.W)step(w,dt);ATP.W=ATP.W.filter(w=>!w.mati);
  ATP.b+=((ATP.dekat?1:0)-ATP.b)*Math.min(1,dt*7);ATP.pintu.rotation.y=-1.7*ATP.b}catch(e){if(!err){err=1;console.warn('[atap apartemen]',e)}}})}}
