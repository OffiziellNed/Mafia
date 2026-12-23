/* Mafia: Kota Kecil — Detail Kampung Sukamaju (gang belakang Rumah Warga):
   gang tersambung ke trotoar, warga sesekali membetulkan jemuran, warung Pecel Lele dimajukan & didetailkan,
   gerobak Es Cendol di sebelahnya, ayam berkeliaran di belakang rumah, kucing sesekali lewat. */

/* ---------- 1. gang tersambung ke trotoar di kedua ujung ---------- */
{const z1=60.35;if(GANG.g&&GANG.z1<z1){const L=z1-GANG.z1,zc=(GANG.z1+z1)/2,x=GANG.x;
  box(GANG.g,1.15,.035,L+.02,'#cfc8bb',x,0,zc,{edge:false});for(const s of[-1,1])box(GANG.g,.08,.05,L,'#a89f90',x+s*.6,0,zc,{edge:false,cs:false});GANG.z1=z1}}

/* ---------- 2. warung Pecel Lele (dimajukan) + Es Cendol ---------- */
function kdTex(lines,bg,fg,w=512,h=128){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');c.fillStyle=bg;c.fillRect(0,0,w,h);
  c.strokeStyle=fg;c.lineWidth=6;c.strokeRect(4,4,w-8,h-8);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';
  lines.forEach(([t,sz,y,col])=>{c.fillStyle=col||fg;c.font='bold '+sz+'px sans-serif';c.fillText(t,w/2,y*h,w-30)});return new THREE.CanvasTexture(cv)}
function kdPlane(g,tex,w,h,x,y,z,ry=0){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));m.position.set(x,y,z);m.rotation.y=ry;g.add(m);return m}
function kdMove(b,x,z){b.x=x;b.z=z;b.g.position.set(x,b.g.position.y,z);if(b.R){const k=RECTS.indexOf(b.R);b.R=mkRect(x,z,b.w+.3,b.d+.3,b.ry||0);if(k>=0)RECTS[k]=b.R;else RECTS.push(b.R)}}
const KD={};
function kdPecel(){const b=B.find(q=>q.name==='Tenda Pecel Lele 10');if(!b)return;kdMove(b,-5.25,59.25);b.ry=0;b.g.rotation.y=0;
  while(b.g.children.length)b.g.remove(b.g.children[0]);const g=b.g;
  /* tenda: 4 tiang, atap terpal belang, spanduk depan bergambar */
  for(const x of[-1.05,1.05])for(const z of[-.75,.75])add(CYL(.03,.03,1.75,6),'#8d8678',g,x,.875,z,{edge:false});
  for(let i=0;i<6;i++){const r=box(g,.36,.04,1.75,i%2?'#f6f4ef':'#2f7fb8',-.9+i*.36,1.75,0,{edge:false});r.rotation.z=0}
  box(g,2.2,.06,.04,'#2f7fb8',0,1.72,.88,{edge:false});
  kdPlane(g,kdTex([['PECEL LELE',62,.36,'#c2412f'],['Ayam · Bebek · Lele · Tahu Tempe',26,.76,'#2b2420']],'#fff4dc','#c2412f'),2.1,.52,0,1.42,.9);
  kdPlane(g,kdTex([['🐟 LELE GORENG',40,.5,'#fff']],'#c2412f','#ffd34f',512,96),2.1,.4,0,1.42,-.9,Math.PI);
  /* gerobak: badan kayu, roda, etalase kaca berisi lele goreng */
  box(g,1.0,.62,.5,'#b5523b',-.45,.18,-.35);box(g,1.02,.05,.52,'#e3b23c',-.45,.8,-.35,{edge:false});
  for(const x of[-.85,-.05])add(new THREE.TorusGeometry(.14,.035,6,12),'#2b2420',g,x,.16,-.62,{edge:false});
  box(g,.9,.3,.4,'#cfe6ee',-.45,.85,-.35,{edge:false}).material=new THREE.MeshLambertMaterial({color:0xcfe6ee,transparent:true,opacity:.45});
  for(let i=0;i<5;i++){const f=add(SPH(.05,6),'#a8692e',g,-.8+i*.17,.92,-.35,{edge:false,cs:false});f.scale.set(1,.5,2.6)}
  box(g,.95,.1,.42,'#2b2420',-.45,1.15,-.35,{edge:false,cs:false});
  /* kompor, wajan berisi minyak, tabung gas melon */
  box(g,.42,.08,.32,'#4a4a4a',.45,.62,-.45,{edge:false});box(g,.5,.62,.4,'#7a5236',.45,0,-.45);
  add(CYL(.2,.12,.08,14),'#3a3532',g,.45,.74,-.45,{edge:false});add(CYL(.17,.17,.01,14),'#c89a3a',g,.45,.78,-.45,{edge:false,cs:false});
  for(let i=0;i<2;i++){const f=add(SPH(.045,6),'#8a5a25',g,.38+i*.13,.8,-.45,{edge:false,cs:false});f.scale.set(1,.45,2.4)}
  add(CYL(.09,.09,.26,10),'#3f8a5e',g,.82,.13,-.55,{edge:false});add(CYL(.03,.03,.05,6),'#cfcac2',g,.82,.29,-.55,{edge:false,cs:false});
  /* meja panjang lesehan + 2 bangku, cobek sambal, kerupuk kaleng, teko & gelas */
  box(g,1.8,.05,.5,'#9b6b43',0,.5,.35);for(const x of[-.8,.8])box(g,.06,.5,.4,'#6d4a2f',x,0,.35,{edge:false});
  for(const z of[-.05,.78]){box(g,1.8,.04,.24,'#9b6b43',0,.3,z,{edge:false});for(const x of[-.8,.8])box(g,.05,.3,.2,'#6d4a2f',x,0,z,{edge:false,cs:false})}
  add(CYL(.09,.07,.05,10),'#5a5550',g,-.55,.57,.35,{edge:false,cs:false});add(CYL(.07,.07,.012,10),'#c2412f',g,-.55,.6,.35,{edge:false,cs:false});
  box(g,.26,.32,.26,'#c9c4ba',.62,.55,.32);box(g,.27,.03,.27,'#cfe6ee',.62,.87,.32,{edge:false,cs:false});for(let i=0;i<4;i++)add(SPH(.05,5),'#f0dc9c',g,.56+(i%2)*.12,.78,.26+(i>>1)*.12,{edge:false,cs:false});
  add(CYL(.06,.08,.14,10),'#3f7fb5',g,.15,.62,.38,{edge:false,cs:false});add(CYL(.015,.015,.08,5),'#3f7fb5',g,.24,.67,.38,{rz:-.9,edge:false,cs:false});
  for(let i=0;i<3;i++){add(CYL(.035,.03,.09,8),'#e9d9a8',g,-.2+i*.1,.6,.48,{edge:false,cs:false});add(CYL(.03,.03,.06,8),'#a8692e',g,-.2+i*.1,.6,.48,{edge:false,cs:false})}
  for(let i=0;i<3;i++)box(g,.18,.012,.18,'#3f8a5e',-.25+i*.25,.555,.22,{edge:false,cs:false});
  /* lampu gantung hangat */
  add(CYL(.004,.004,.25,4),'#2b2420',g,0,1.6,0,{edge:false,cs:false});KD.pl=add(SPH(.07,8),'#ffd27a',g,0,1.45,0,{edge:false,cs:false});KD.pl.material=new THREE.MeshBasicMaterial({color:0xffd27a});
  b.top=2.1;KD.pecel=b}
function kdCendol(){const g=new THREE.Group();g.position.set(-7.6,0,59.35);world.add(g);KD.cg=g;
  /* gerobak dorong biru-putih + payung belang */
  box(g,1.1,.55,.5,'#2f7fb8',0,.22,0);box(g,1.12,.05,.52,'#f6f4ef',0,.77,0,{edge:false});box(g,1.1,.04,.02,'#ffffff',0,.7,.258,{edge:false,cs:false});
  for(const x of[-.4,.4])add(new THREE.TorusGeometry(.15,.035,6,12),'#2b2420',g,x,.17,-.27,{edge:false});
  for(const s of[-1,1])add(CYL(.015,.015,.5,5),'#9a9aa0',g,s*.5,.4,-.4,{rx:.6,edge:false,cs:false});
  kdPlane(g,kdTex([['ES CENDOL',58,.4,'#3f8a5e'],['Dawet Ayu · Rp 5.000',28,.78,'#c2412f']],'#fffbe9','#3f8a5e'),1.0,.28,0,.45,.262);
  add(CYL(.02,.02,1.6,5),'#cfcac2',g,.35,1.1,-.05,{edge:false,cs:false});
  {const um=new THREE.Group();um.position.set(.35,1.9,-.05);g.add(um);const cols=['#c2412f','#f6f4ef','#3f8a5e','#f6f4ef','#e3b23c','#f6f4ef','#2f7fb8','#f6f4ef'];
    cols.forEach((c,i)=>{const m=new THREE.Mesh(new THREE.ConeGeometry(.75,.32,8,1,true,i/8*Math.PI*2,Math.PI*2/8),new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide}));um.add(m)})}
  /* toples kaca: cendol hijau, santan, gula merah; balok es; gelas siap saji */
  const jar=(x,c,fill)=>{const j=add(CYL(.1,.1,.26,12),'#e8f4f8',g,x,.93,-.05,{edge:false,cs:false});j.material=new THREE.MeshLambertMaterial({color:0xe8f4f8,transparent:true,opacity:.45});add(CYL(.09,.09,.26*fill,12),c,g,x,.8+.13*fill,-.05,{edge:false,cs:false});add(CYL(.105,.105,.03,12),'#c2412f',g,x,1.07,-.05,{edge:false,cs:false})};
  jar(-.38,'#5fae4f',.8);jar(-.12,'#f4f1e6',.7);jar(.12,'#6e3b1f',.55);
  box(g,.22,.16,.2,'#d8f0ff',-.38,.8,.15,{edge:false}).material=new THREE.MeshLambertMaterial({color:0xd8f0ff,transparent:true,opacity:.8});
  for(let i=0;i<3;i++){const x=-.1+i*.14;add(CYL(.045,.04,.16,10),'#e8f4f8',g,x,.88,.15,{edge:false,cs:false}).material=new THREE.MeshLambertMaterial({color:0xe8f4f8,transparent:true,opacity:.5});
    add(CYL(.04,.04,.04,10),'#6e3b1f',g,x,.82,.15,{edge:false,cs:false});add(CYL(.04,.04,.05,10),'#5fae4f',g,x,.865,.15,{edge:false,cs:false});add(CYL(.04,.04,.04,10),'#f4f1e6',g,x,.91,.15,{edge:false,cs:false})}
  add(CYL(.015,.015,.3,5),'#d8d4cc',g,.35,.95,.12,{rz:.5,edge:false,cs:false});
  /* dua dingklik plastik */
  for(const[x,c]of[[-.35,'#c2412f'],[.4,'#2f7fb8']]){box(g,.26,.03,.26,c,x,.3,.65,{edge:false});for(const sx of[-1,1])for(const sz of[-1,1])box(g,.03,.3,.03,c,x+sx*.1,0,.65+sz*.1,{edge:false,cs:false})}
  const R=mkRect(-7.6,59.35,1.4,1.0,0);RECTS.push(R)}
/* penjual & pembeli */
function kdSeller(at,face,shirt,hat){const p=person({shirt,pants:'#3a3532',type:.5});p.position.set(at[0],.04,at[1]);p.rotation.y=face;world.add(p);
  if(hat)add(CONE(.13,.07,10),MP('#d8c08a'),p.userData.limbs.body,0,1.0,0,{edge:false,cs:false});return p}
function kdShops(){kdPecel();kdCendol();
  const s1=kdSeller([-4.8,58.3],0,'#f6f4ef'),s2=kdSeller([-7.6,58.85],0,'#3f8a5e',true);KD.s1=s1;KD.s2=s2;
  /* animasi: penjual pecel menggoreng & mengulek, penjual cendol menyendok */
  s1.userData.noIdle=s2.userData.noIdle=1;
  tween(1e12,()=>{if(KD.pl)KD.pl.material.color.setHex(HOUR>=17.5||HOUR<6?0xffd27a:0xd9b679)});
  const T1=['Lele goreng, sambel terasi!','Ayo mampir, masih anget!','Lalapannya seger, Bu!','Pecel lele, pecel ayam!'],T2=['Cendol, cendol! Seger!','Es dawet, gula aren asli!','Panas-panas enaknya ngecendol!'];
  const yell=()=>{if(!s1.visible&&!s2.visible){}else if(s1.visible&&(Math.random()<.5||!s2.visible))bubble(s1,rpk(T1),2,'',1.6);else if(s2.visible)bubble(s2,rpk(T2),2,'',1.6);wait(9+Math.random()*8,yell)};wait(5,yell);
  /* pembeli datang, duduk sebentar, pulang */
  const buyer=()=>{if(!s1.visible&&!s2.visible){wait(20,buyer);return}const pecel=s1.visible&&(!s2.visible||Math.random()<.6),p=person(),from=homePt(b=>b.kampung==='Kampung Sukamaju')||homePt();
    const seat=pecel?[-5.25+(Math.random()-.5)*1.4,59.25+(Math.random()<.5?-.05:.78)]:[rpk([-7.95,-7.2]),60.0];
    const stand=pecel?[seat[0],60.4]:[seat[0],60.3];
    walkP(p,from,stand,2.4,()=>{if(!p.parent)return;face(p,pecel?-5.25:-7.6,pecel?59.25:59.35);bubble(p,pecel?rpk(['Lele dua, sambelnya pedes ya!','Ayam goreng satu, Bang!','Pecel lele bungkus satu!']):rpk(['Cendol satu, Pak!','Dawetnya dua ya, es banyak!']),2,'',1.6);
      wait(2.2,()=>{p.position.set(seat[0],pecel?-.2:-.24,seat[1]);p.rotation.y=pecel?(seat[1]<59.25?0:Math.PI):Math.PI;sitDown(p);
        wait(10+Math.random()*10,()=>{if(!p.parent)return;rest(p);p.position.set(stand[0],.04,stand[1]);bubble(p,rpk(['Mantap!','Enak, makasih!','Seger banget!']),1.6,'',1.6);walkP(p,stand,homePt(),2.4,()=>world.remove(p))})})});
    wait(18+Math.random()*25,buyer)};wait(8,buyer)}

/* ---------- 3. warga sesekali membetulkan jemuran ---------- */
function kdJemuran(){const hs=B.filter(b=>b.gang&&b.kind==='men'&&b.g&&b.g.parent);if(!hs.length||!GANG.clothes.length){wait(30,kdJemuran);return}
  const b=rpk(hs),sd=b.x<GANG.x?1:-1,door=LW(b,-.55,-1.6),lineX=b.x+sd*1.3+sd*.62,its=GANG.clothes.filter(c=>Math.abs(c.o.position.x-lineX)<.05&&Math.abs(c.o.position.z-b.z)<1);
  const it=rpk(its);if(!it){wait(20,kdJemuran);return}
  const p=person({shirt:rpk(['#e88aa0','#7b5ea7','#d2693f','#f0dc9c','#3f7fb5']),type:.5+Math.random()*.2}),spot=[lineX-sd*.35,it.o.position.z];
  p.position.set(door[0],.04,door[1]);world.add(p);
  walkP(p,door,spot,1.6,()=>{if(!p.parent)return;face(p,lineX,spot[1]);const L=p.userData.limbs;bubble(p,rpk(['Geser dikit biar kena matahari…','Wah, jepitannya copot','Belum kering juga ini','Angkat dulu, mendung nih']),2.2,'',1.6);
    let t0=T;const tw=tween(4,()=>{if(L){L.aL.rotation.x=-2.5+Math.sin(T*6)*.2;L.aR.rotation.x=-2.7+Math.cos(T*6)*.2}it.o.rotation.z=Math.sin((T-t0)*9)*.35},()=>{rest(p);
      walkP(p,spot,door,1.6,()=>world.remove(p))})});
  wait(35+Math.random()*45,kdJemuran)}

/* ---------- 4. ayam berkeliaran di belakang rumah, kucing sesekali lewat ---------- */
function kdChicken(c){const g=new THREE.Group(),body=add(SPH(.13,8),c,g,0,.18,0,{edge:false});body.scale.set(1,.9,1.3);
  const head=new THREE.Group();head.position.set(0,.3,.12);g.add(head);add(SPH(.07,8),c,head,0,0,0,{edge:false});box(head,.025,.06,.06,'#d23b2e',0,.06,0,{edge:false,cs:false});
  box(head,.03,.03,.05,'#e3a23c',0,-.01,.07,{edge:false,cs:false});box(head,.02,.04,.02,'#d23b2e',0,-.06,.04,{edge:false,cs:false});
  const tail=box(g,.03,.14,.1,c==='#f6f4ef'?'#e9e4d8':'#5a3a22',0,.2,-.18,{edge:false});tail.rotation.x=-.5;
  for(const s of[-1,1])box(g,.015,.1,.015,'#e3a23c',s*.05,0,0,{edge:false,cs:false});g.userData.head=head;g.userData.ayam=1;/* 60-hewan2-glb: model ayam.glb */world.add(g);return g}
const CHK=[];
function kdChickens(){const n=2+(Math.random()<.5?1:0),cols=['#f6f4ef','#8a5a35','#c26a2e'];
  for(let i=0;i<n;i++){const o=kdChicken(rpk(cols)),side=Math.random()<.5?-1:1;const zone=()=>[GANG.x+side*(.95+Math.random()*.6),46+Math.random()*11];
    const p=zone();o.position.set(p[0],.02,p[1]);CHK.push({o,tgt:zone(),zone,peck:0,wait:0})}
  let lt=T;tween(1e12,k=>{const dt=Math.min(.1,Math.max(0,T-lt));lt=T;for(const c of CHK){const o=c.o,h=o.userData.head;if(o.userData.atap)continue;/* dikendalikan 75-ayam-atap (terbang ke atap / dikejar kucing) */
    if(c.wait>0){c.wait-=dt;h.position.y=.3-(Math.sin(T*14)>.3?.1:0);h.rotation.x=Math.sin(T*14)>.3?.8:0;continue}
    const dx=c.tgt[0]-o.position.x,dz=c.tgt[1]-o.position.z,d=Math.hypot(dx,dz);
    if(d<.08){c.wait=1.5+Math.random()*3;c.tgt=Math.random()<.7?[o.position.x+(Math.random()-.5)*.8,o.position.z+(Math.random()-.5)*1.4]:c.zone();
      c.tgt[0]=Math.max(Math.min(c.tgt[0],GANG.x+(GANG.hw||1.6)),GANG.x-(GANG.hw||1.6));if(!GANG.hw&&Math.abs(c.tgt[0]-GANG.x)<.75)c.tgt[0]=GANG.x+Math.sign(c.tgt[0]-GANG.x||1)*.8;c.tgt[1]=Math.max(45,Math.min(57.6,c.tgt[1]));continue}
    const sp=Math.min(d,.55*dt);o.position.x+=dx/d*sp;o.position.z+=dz/d*sp;o.rotation.y=Math.atan2(dx,dz);o.position.y=.02+Math.abs(Math.sin(T*16))*.02;h.rotation.x=0;h.position.y=.3+Math.sin(T*16)*.015}})}
function kdCat(){const g=new THREE.Group(),c=rpk(['#e39a4a','#2b2420','#f6f4ef','#8a8079']),bd=box(g,.12,.12,.34,c,0,.1,0,{edge:false});
  const hd=new THREE.Group();hd.position.set(0,.24,.2);g.add(hd);box(hd,.12,.1,.1,c,0,0,0,{edge:false});for(const s of[-1,1]){const e=new THREE.Mesh(new THREE.ConeGeometry(.03,.06,4),MP(c));e.position.set(s*.04,.12,0);hd.add(e)}
  const tl=box(g,.03,.03,.26,c,0,.2,-.26,{edge:false});tl.rotation.x=.7;const legs=[];for(const sx of[-1,1])for(const sz of[-1,1])legs.push(box(g,.03,.1,.03,c,sx*.04,0,sz*.12,{edge:false,cs:false}));
  /* lewat: menyeberang gang atau menyusuri gang */
  const along=Math.random()<.5,a=along?[GANG.x+(Math.random()-.5)*.4,GANG.z0+.5]:[GANG.x-2.2,47+Math.random()*9],b=along?[GANG.x+(Math.random()-.5)*.4,GANG.z1-.5]:[GANG.x+2.2,a[1]+(Math.random()-.5)*1.5];
  if(Math.random()<.5){const t=a.slice();a[0]=b[0];a[1]=b[1];b[0]=t[0];b[1]=t[1]}
  g.position.set(a[0],0,a[1]);g.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);world.add(g);const L=Math.hypot(b[0]-a[0],b[1]-a[1]),sp=along?.9:1.3,dur=L/sp;
  if(Math.random()<.4)bubble(g,rpk(['Meong~','Meong…','Mrrr…']),1.6,'',.6);
  tween(dur,k=>{const t=Math.min(1,k);
    g.position.set(a[0]+(b[0]-a[0])*t,0,a[1]+(b[1]-a[1])*t);legs.forEach((l,i)=>l.rotation.x=Math.sin(T*14+i*1.6)*.5);tl.rotation.x=.7+Math.sin(T*3)*.15},()=>world.remove(g));
  wait(55+Math.random()*70,kdCat)}

try{kdShops()}catch(e){console.error(e)}
try{kdChickens()}catch(e){console.error(e)}
wait(12,kdJemuran);
