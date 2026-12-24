/* Mafia: Kota Kecil — kapal angkut barang di dermaga pelabuhan (model/kapal-barang.glb), menggantikan kapal kontainer lama (04b).
   Selama bersandar: derek memindahkan palet dermaga <-> kapal, buruh memanggul barang lewat tangga dan masuk kabin.
   Berlayar (voyage): tangga & barang dermaga hilang, awak masuk kabin; pulang memutar di laut lalu mundur ke dermaga.
   Koordinat lokal kapal: haluan +z, dermaga di sisi -x, geladak y=1,5. */
const KBR={k:null,g:null,buruh:[],diam:[],u:0,arah:1,kerja:0,sandar:1,buka:0,t:0};
{const H=Math.PI/2,PX=63,PZ=21.3,DK=1.5,DERMAGA=.4,XB=-1.4,XD=-2.2,halus=/tulisan|lampu|karpet|kertas|tali|logam|gelap/;
/* pemancing ujung dermaga digeser sedikit supaya tidak kena derek */
PIER[0].z=24.1;PIER[1].z=24.75;
const ys=()=>KBR.k.position.y,yDm=()=>DERMAGA-ys(),lantai=x=>x<=XD?yDm():x>=XB?DK:yDm()+(DK-yDm())*(x-XD)/(XB-XD);
const lembut=q=>{q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)};
/* pulang-pergi buruh: tumpukan barang -> tangga -> geladak -> pintu kabin -> dalam */
const JALUR=[[-2.36,-.75],[-2.36,-1.8],[-1.4,-1.8],[-.5,-1.9],[.84,-2.1],[.84,-2.9],[.84,-3.5],[.6,-4.5]];
const cum=[0];for(let i=1;i<JALUR.length;i++)cum.push(cum[i-1]+Math.hypot(JALUR[i][0]-JALUR[i-1][0],JALUR[i][1]-JALUR[i-1][1]));const PJ=cum[cum.length-1];
const titik=s=>{let i=1;while(i<cum.length-1&&cum[i]<s)i++;const f=Math.min(1,Math.max(0,(s-cum[i-1])/(cum[i]-cum[i-1]))),a=JALUR[i-1],b=JALUR[i];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,Math.atan2(b[0]-a[0],b[1]-a[1])]};
glbMuat('kapal-barang.glb',sc=>{const k=boats.find(b=>b.userData.kargo);if(!k)return;
  while(k.children.length)k.remove(k.children[0]);KBR.k=k;k.userData.y0=-.95;k.position.set(PX,-.95,PZ);k.rotation.set(0,H,0);
  const g=KBR.g=new THREE.Group();g.userData.keep=1;k.add(g);sc.updateMatrixWorld(true);
  KBR.daun=[-1,1].map(s=>glbPintu(sc,s<0?'PintuKiri':'PintuKanan',g,.84+s*.3,-3.48));
  KBR.radar=glbPintu(sc,'Radar',g,0,-4.23);KBR.derek=glbPintu(sc,'Derek',g,-.2,1.2);
  for(const n of['Kabel','Kait','Muatan']){const q=KBR[n]=glbPintu(sc,n,KBR.derek,-.2,1.2);q.position.set(0,0,0)}
  KBR.tangga=new THREE.Group();KBR.tangga.position.set(XB,DK,0);g.add(KBR.tangga);{const q=glbPintu(sc,'Tangga',KBR.tangga,XB,0);q.position.set(0,-DK,0)}
  KBR.dm=new THREE.Group();KBR.dm.userData.keep=1;KBR.dm.position.set(PX,DERMAGA+.012-1.1,PZ);KBR.dm.rotation.y=H;world.add(KBR.dm);glbPintu(sc,'Dermaga',KBR.dm,0,0).position.set(0,0,0);
  for(const n of['Radar','Derek','Kabel','Kait','Muatan','Tangga','Dermaga','Bendera']){const o=sc.children.find(c=>c.name===n);if(o)sc.remove(o)}
  glbPasang(sc,g,undefined,halus);
  if(typeof kibar==='function')kibar(g,0,2.62,-6.17,H);
  kolamCahaya(g,.6,DK+.03,-2.3,2.2,2.4);kolamCahaya(g,0,DK+.03,4.6,2,2);
  /* awak & buruh */
  for(let i=0;i<3;i++){const p=person({shirt:['#ee8b34','#3f7fb5','#3f8a5e'][i],pants:'#2f2a26',type:.45}),kd=add(BX(.3,.24,.26),['#c99c63','#d8c7a0','#a86d42'][i],p,0,.62,.3);kd.userData.keep=1;g.add(p);KBR.buruh.push({p,kd,s:0,ar:1,jeda:2+i*7,jalan:0,ph:i*2})}
  const diri=(x,z,ry,dm)=>{const p=person({shirt:'#ee8b34',pants:'#2f2a26',type:.45});p.rotation.y=ry;p.position.set(x,DK,z);g.add(p);KBR.diam.push({p,x,z,dm})};
  diri(-2.42,.98,1.1,1);diri(.72,1.2,-H,0);
  for(const s of SAMP)if(s.tgt&&[-4.5,0,4.5].some(d=>Math.hypot(s.tgt[0]-PX-d,s.tgt[1]-PZ)<7))s.tgt=sampPick(s);
  const c0=k.position;console.log('[kapal barang] terpasang',c0.x,c0.z)});
const tik=dt=>{const k=KBR.k;if(!k)return;KBR.g.rotation.z=-.8*k.rotation.z;KBR.g.rotation.x=-.6*k.rotation.x;if(!k.visible)return;
  const jauh=Math.hypot(k.position.x-camera.position.x,k.position.z-camera.position.z);KBR.radar.rotation.y+=dt*1.5;if(jauh>110)return;
  if(PKM.kain&&jauh<70&&T-(PKM.tkain||0)>.024){PKM.tkain=T;PKM.kain.gerak(T)}
  /* sampan yang terlanjur dekat digeser keluar, memutari haluan */
  if(KBR.sandar)for(const s of SAMP){const P=s.b.position;if(P.x>PX-9&&P.x<PX+9.4&&Math.abs(P.z-PZ)<4.6){P.z+=(P.z<PZ?-1:1)*dt*1.1;P.x+=dt*.7}}
  const hujan=RAIN.on&&RAIN.k>.3,kerja=KBR.sandar&&!hujan&&inH(6,21);KBR.kerja=kerja;
  /* derek: satu putaran 18 detik; berhenti hanya di posisi awal */
  {const awal=KBR.u<=.01;if(!awal||kerja){KBR.u+=dt;if(KBR.u>=18)KBR.u=0}const q=Math.min(16,KBR.u),u=KBR.arah>0?q:16-q,dalam=2.41-yDm()-.02;
    const sw=lembut((u-3)/3)-lembut((u-11)/3),tr=u<3?dalam*(1-lembut((u-1)/2)):u<6?0:u<8?.15*lembut((u-6)/2):u<11?.15*(1-lembut((u-9)/2)):u<14?0:dalam*lembut((u-14)/2),L=1+tr;
    if(!KBR.sandar){KBR.derek.rotation.y=-H;KBR.Kabel.scale.y=1;KBR.Kabel.position.y=0;KBR.Kait.position.y=0;KBR.Muatan.visible=false}
    else{KBR.derek.rotation.y=-H*sw;KBR.Kabel.scale.y=L;KBR.Kabel.position.y=4.47*(1-L);KBR.Kait.position.y=KBR.Muatan.position.y=-tr;KBR.Muatan.visible=u<8.5}}
  /* tangga selalu bertumpu di dermaga walau air pasang/surut */
  KBR.tangga.visible=KBR.dm.visible=!!KBR.sandar;KBR.tangga.rotation.z=Math.asin(Math.max(-.6,Math.min(.6,(DK-yDm()-.03)/.88)))-Math.atan2(.38,.8);
  /* buruh */let buka=0;
  for(const q of KBR.buruh){const p=q.p,Lm=p.userData.limbs;if(!q.jalan){p.visible=!!KBR.sandar&&q.s<=0&&!hujan&&inH(6,21);q.jeda-=dt;if(!KBR.sandar){q.s=0;q.ar=1;q.jeda=2+KBR.buruh.indexOf(q)*6}if(q.s<=0&&!kerja)q.jeda=Math.max(q.jeda,1);
      if(q.jeda<=0){q.jalan=1;p.visible=true}else{if(q.s<=0){p.position.x=-2.36;p.position.y=yDm();p.position.z=-.2-KBR.buruh.indexOf(q)*.42;p.rotation.y=H;Lm.lL.rotation.x=Lm.lR.rotation.x=0;Lm.aL.rotation.x=Lm.aR.rotation.x=0;q.kd.visible=false}continue}}
    if(!KBR.sandar){q.jalan=0;q.s=0;p.visible=false;continue}
    q.s+=dt*.8*q.ar;const[x,z,h]=titik(q.s);p.position.set(x,lantai(x),z);let d=(q.ar>0?h:h+Math.PI)-p.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));p.rotation.y+=d*Math.min(1,dt*9);
    const a=Math.sin(T*7+q.ph)*.5,bawa=(q.ar>0)===(KBR.arah>0);Lm.lL.rotation.x=a;Lm.lR.rotation.x=-a;if(bawa)Lm.aL.rotation.x=Lm.aR.rotation.x=-1.15;else{Lm.aL.rotation.x=-a*.7;Lm.aR.rotation.x=a*.7}q.kd.visible=bawa;
    if(Math.abs(z+3.5)<.85&&x>.3)buka=1;
    if(q.s>=PJ){q.jalan=0;q.s=PJ;q.ar=-1;q.jeda=2+Math.random()*3;p.visible=false;if(Math.random()<.3)say(p,['Taruh di pojok, Bang','Masih banyak ini?','Awas, berat!'],'kbr',9)}
    else if(q.s<=0){q.jalan=0;q.s=0;q.ar=1;q.jeda=2+Math.random()*5;if(Math.random()<.4)say(p,['Satu lagi!','Istirahat dulu…','Kapalnya berangkat jam berapa?','Hati-hati, licin'],'kbr',9)}}
  KBR.buka+=(buka-KBR.buka)*Math.min(1,dt*7);KBR.daun[0].rotation.y=-1.5*KBR.buka;KBR.daun[1].rotation.y=1.5*KBR.buka;
  for(const q of KBR.diam){q.p.visible=!!KBR.sandar&&!hujan&&inH(6,21);q.p.position.y=q.dm?yDm():DK;const L=q.p.userData.limbs;if(q.dm&&kerja)L.aR.rotation.x=-.9+Math.sin(T*1.6)*.35;else L.aR.rotation.x=0}};
{let t0=T,err=0;tween(1e12,()=>{const dt=Math.min(.05,Math.max(0,T-t0));t0=T;try{tik(dt)}catch(e){if(!err){err=1;console.warn('[kapal barang] tik',e)}}})}
/* sampan menghindari seluruh badan kapal, bukan cuma titik tengahnya */
const rint0=sampObstacles;sampObstacles=function(diri){const o=rint0(diri),k=KBR.k;if(k&&k.visible)for(const d of[-4.5,4.5])o.push({x:k.position.x+Math.sin(k.rotation.y)*d,z:k.position.z+Math.cos(k.rotation.y)*d});return o};
/* pelayaran */
const lama=voyage;voyage=function(kind){const k=KBR.k;if(!k)return lama(kind);if(SHIP.busy){log('Kapal barang sedang berlayar. Tunggu kembali dulu.');return}
  SHIP.busy=true;KBR.sandar=0;KBR.u=0;const J=P=>crSample(P.map(([x,z])=>[PX+x,PZ+z]),2);bubble(k,kind==='impor'?'Berangkat jemput impor':'Berangkat ekspor!',2,'',5);
  wait(2,()=>{k.userData.voy=1;k.userData.wk={};mover(k,J([[0,0],[9,-.2],[24,-5],[55,-9],[110,-12]]),5,0,()=>{k.visible=false;
    const pulang=()=>{if(FEST){wait(5,pulang);return}k.visible=true;mover(k,J([[110,-12],[55,-9],[30,-4],[17,-1]]),5,0,()=>{
      /* berputar di laut, lalu mundur ke dermaga */const r=k.rotation.y,d=Math.atan2(Math.sin(H-r),Math.cos(H-r)),x0=k.position.x,z0=k.position.z;
      tween(7,f=>{k.rotation.y=r+d*lembut(f)},()=>tween(12,f=>{const e=lembut(f);k.rotation.y=H;k.position.x=x0+(PX-x0)*e;k.position.z=z0+(PZ-z0)*lembut(f*1.6)},()=>{
        k.position.x=PX;k.position.z=PZ;k.rotation.y=H;k.userData.voy=0;SHIP.busy=false;SHIP.t=260+R()*180;KBR.arah=kind==='ekspor'?1:-1;KBR.u=0;KBR.sandar=1;
        const msg={ekspor:'Kapal barang kembali dari ekspor. Devisa masuk, buruh pelabuhan dapat upah.',impor:'Kapal barang bersandar membawa beras & BBM. Harga di pasar turun.',selundup:'Kapal barang bersandar. Kontainer "kosong" diturunkan malam-malam.',npc:'Kapal barang niaga bersandar. Bongkar muat di dermaga ramai.'}[kind];
        log(msg,kind==='selundup'?'hot':'ok');if(kind==='ekspor')S.kas+=2;if(kind==='impor')S.apprMod+=1;bubble(k,'Bongkar muat!',2,'',5)}))})};wait(45+R()*30,pulang)})})};
/* panggung festival berdiri di ujung dermaga: kapal berlayar dulu, baru pulang setelah festival selesai */
const fest0=festival;festival=function(){const r=fest0.apply(this,arguments);if(FEST&&!SHIP.busy)voyage('npc');return r};}
