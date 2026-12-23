/* Mafia: Kota Kecil — Pasar Sembako Sukamaju (model/pasar-sembako.glb): los beratap genteng, gapura tengah, tiga lapak dengan penjual.
   Pembeli MASUK ke dalam: trotoar → gapura → lorong tengah → lorong belakang → lapak; tidak ada tempat berdiri di luar (mengganti visLoop lama di 10-kriminal r29Init). */
const PSB={sc:null,b:null,V:null,sx:.97,y:.02,lantai:.15};
function psbPasang(b){if(!PSB.sc||!b.g||b.gone||b.kind!=='pasar')return;PSB.b=b;for(const o of b.g.children)o.visible=false;
  const m=new THREE.Group();m.userData.keep=1;m.position.y=PSB.y-b.g.position.y;m.scale.x=PSB.sx;b.g.add(m);glbPasang(PSB.sc,m,b.id,/tulisan|lampu/);b.top=3.9;
  kolamCahaya(m,0,.135,.1,5.2,3.3);kolamCahaya(m,0,.05,2.9,4.6,2.4);
  if(PSB.V)return;
  /* penjual di belakang meja */
  [-1.75,0,1.75].forEach((x,i)=>{const p=person(),P=LW(b,x*PSB.sx,-1.37);p.position.set(P[0],PSB.lantai,P[1]);p.rotation.y=b.ry||0;world.add(p);const L=p.userData.limbs;tween(1e12,()=>{if(p.parent&&L)L.aR.rotation.x=-.45+Math.sin(T*1.4+i*2)*.35})});
  const SP=[-2.1,-1.5,-.35,.32,1.4,2.0].map(x=>({x:x*PSB.sx,z:-.46,ry:Math.PI}));for(const s of[-1,1])for(const z of[.2,.8])SP.push({x:s*1.62*PSB.sx,z,ry:s*Math.PI/2});
  const c={spots:()=>SP,every:[1.2,3],max:()=>inH(5,18)?9:inH(18,21)?4:0,stay:[7,16],y:PSB.lantai,
    say:()=>['Cabai sekilo berapa?','Beras 5 kilo ya','Minyak naik lagi?','Telur sekilo, Bu','Bawang merah ada?','Gula pasir satu'],
    path:(bb,sp)=>{const j=(Math.random()-.5)*.3,D=LW(bb,j,2.75),r=[visRoad(D),D,LW(bb,j,1.2),LW(bb,j,-.38)];if(sp.z>-.1)r.push(LW(bb,sp.x,-.38));r.push(LW(bb,sp.x,sp.z));return r}};
  const V=VIS.find(v=>v.b===b);if(V){for(const q of V.ppl.slice())try{visLeave(V,q,0)}catch(e){}V.c=c;V.t=1;PSB.V=V}else{visLoop(b,c);PSB.V=VIS[VIS.length-1]}}
/* pijakan: lantai pasar lebih tinggi dari trotoar */
function psbTik(dt){const b=PSB.b;if(!b||!PSB.V||!b.g||!b.g.parent)return;const f=b.ry||0,c=Math.cos(f),s=Math.sin(f);
  for(const q of PSB.V.ppl){const p=q.p;if(!p||!p.parent)continue;const x=p.position.x-b.x,z=p.position.z-b.z,lx=c*x-s*z,lz=s*x+c*z,y=Math.abs(lx)<2.85&&lz>-1.95&&lz<2.36?PSB.lantai:.04;p.position.y+=(y-p.position.y)*Math.min(1,dt*14)}}
{const b0=build;build=function(b){const r=b0.apply(this,arguments);if(b.name==='Pasar Sembako Sukamaju')try{psbPasang(b)}catch(e){console.warn('[pasar sembako]',e)}return r}}
glbMuat('pasar-sembako.glb',sc=>{PSB.sc=sc;const b=named['Pasar Sembako Sukamaju'];if(b)psbPasang(b)});
{let t0=T;tween(1e12,()=>{const dt=Math.min(.05,Math.max(0,T-t0));t0=T;psbTik(dt)})}
