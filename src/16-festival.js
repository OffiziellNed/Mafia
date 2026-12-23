/* Mafia: Kota Kecil — Festival Pantai, Turnamen Futsal Antar-Kampung, Workshop warga */
const rpk=a=>a[Math.floor(Math.random()*a.length)];
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const W2L=(g,lx,lz)=>{const f=g.rotation.y;return[g.position.x+Math.cos(f)*lx+Math.sin(f)*lz,g.position.z-Math.sin(f)*lx+Math.cos(f)*lz]};
function bulbs(g,pts,keep){const C=['#ffd34f','#ff6f61','#7fd3ff','#9be37a','#ff9ad5'];pts.forEach((p,i)=>{const m=new THREE.Mesh(SPHL,new THREE.MeshBasicMaterial({color:C[i%5]}));m.scale.setScalar(.7);m.position.set(p[0],p[1],p[2]);g.add(m);TWINK.push({m,ph:Math.random()*6.28})})}
function strand(g,a,b,n,sag){const P=[];for(let i=0;i<=n;i++){const t=i/n;P.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-Math.sin(t*Math.PI)*(sag||.15),a[2]+(b[2]-a[2])*t])}bulbs(g,P)}
function burst(x,y,z){const col=rpk(['#ffd34f','#ff6f61','#7fd3ff','#9be37a','#ff9ad5','#ffffff']),ms=[];
  for(let i=0;i<26;i++){const m=new THREE.Mesh(SPHL,new THREE.MeshBasicMaterial({color:col,transparent:true}));m.scale.setScalar(1.5);m.position.set(x,y,z);world.add(m);const a=Math.random()*6.28,b=Math.acos(2*Math.random()-1),v=1.8+Math.random()*.5;ms.push({m,d:[Math.sin(b)*Math.cos(a)*v,Math.cos(b)*v,Math.sin(b)*Math.sin(a)*v]})}
  const tr=new THREE.Mesh(SPHL,new THREE.MeshBasicMaterial({color:'#fff3c4'}));world.add(tr);ms.forEach(o=>o.m.visible=false);
  tween(.7,k=>tr.position.set(x,y*k,z),()=>{world.remove(tr);ms.forEach(o=>o.m.visible=true);tween(1.7,k=>{ms.forEach(o=>{o.m.position.set(x+o.d[0]*k*1.4,y+o.d[1]*k*1.4-k*k*.9,z+o.d[2]*k*1.4);o.m.material.opacity=1-k*k})},()=>ms.forEach(o=>world.remove(o.m)))})}
function homes(f){return B.filter(b=>b.g&&b.g.parent&&(f?f(b):/men|kum|kost|deret/.test(b.kind)))}
function homePt(f){const H=homes(f);const b=rpk(H.length?H:B);return frontOf(b,(Math.random()-.5)*.8,.9)}
/* penari: badan memantul & tangan bergantian ke atas */
function danceLoop(D,dur){tween(dur,()=>{for(const d of D){if(!d.on||!d.p.parent)continue;const L=d.p.userData.limbs;if(!L)continue;const s=Math.sin(T*(d.sp||6)+d.ph);
  L.body.position.y=Math.max(0,s)*(d.amp||.07);if(d.mode==='trophy'){}else if(d.mode==='cheer'){L.aL.rotation.x=L.aR.rotation.x=-2.7+Math.max(0,s)*.4}else if(d.mode==='clap'){L.aL.rotation.x=L.aR.rotation.x=-1.2;L.aL.rotation.z=.4+s*.3;L.aR.rotation.z=-.4-s*.3}
  else{L.aL.rotation.x=s>0?-2.6:-.3;L.aR.rotation.x=s>0?-.3:-2.6}}},()=>D.forEach(d=>{const L=d.p.userData.limbs;if(L){L.body.position.y=0;L.aL.rotation.z=L.aR.rotation.z=0}}))}
function flagOf(p,col){const L=p.userData.limbs;if(!L)return;add(CYL(.012,.012,.9,5),'#e8e2d6',L.aR,0,-.1,0,{edge:false,cs:false});box(L.aR,.02,.28,.4,col,0,-.55,.2,{edge:false,cs:false});L.aR.rotation.x=-2.8}

/* ===================== NAMA PERKAMPUNGAN ===================== */
const KAMP=[
  {id:'sukamaju',n:'Kampung Sukamaju',tim:'Sukamaju FC',s:'SUKAMAJU',c:'#c2412f',m:b=>/^Rumah Warga \d+$/.test(b.name),pt:()=>{const a=named['Rumah Warga 7']||B.find(b=>b.name==='Rumah Warga 7');return a?[a.x+3.15,a.z-1.6]:[-3.15,51.2]}},
  {id:'mawar',n:'Gang Mawar',tim:'Gang Mawar United',s:'GANG MAWAR',c:'#3f7fb5',m:b=>b.kind==='kost',pt:()=>{const a=B.find(b=>b.name==='Kost Melati Bu Rini');return a?frontOf(a,0,1.3):[39.5,20.3]}},
  {id:'deret',n:'Perumnas Deret Asri',tim:'Deret Asri FC',s:'DERET ASRI',c:'#e3b23c',m:b=>/^Rumah Deret/.test(b.name),pt:()=>{const a=B.find(b=>b.name==='Rumah Deret 1');return a?frontOf(a,0,1.3):[36,-1.8]}},
  {id:'elit',n:'Perumahan Bukit Indah',tim:'Bukit Indah Elite',s:'BUKIT INDAH',c:'#8a5cc2',m:b=>b.kind==='elit',pt:()=>{const a=B.find(b=>b.name==='Rumah Elit 4');return a?frontOf(a,0,1.3):[-.9,-4.1]}}];
B.forEach(b=>{const k=KAMP.find(k=>k.m(b));if(k)b.kampung=k.n;else if(b.kind==='kum')b.kampung=/Nelayan/.test(b.name)||b.x>30?'Kampung Nelayan Pesisir':'Kampung Kali Mati'});
{const rp0=renderPanel;renderPanel=function(){rp0();const b=selB;if(b&&b.kampung&&!selA){const kv=panel.querySelector('.kv');if(kv)kv.insertAdjacentHTML('afterbegin',`<span>Kampung</span><b>${b.kampung}</b>`)}}}

/* ===================== 1. FESTIVAL PANTAI ===================== */
let FEST=null;
function walkLine(p,a,b,y,sp,done){const d=Math.hypot(b[0]-a[0],b[1]-a[1])||.01;p.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);if(!p.parent)world.add(p);const L=p.userData.limbs,ph=Math.random()*6;
  tween(d/sp,k=>{p.position.set(a[0]+(b[0]-a[0])*k,y,a[1]+(b[1]-a[1])*k);if(L){const s=Math.sin(T*9+ph)*.55;L.lL.rotation.x=s;L.lR.rotation.x=-s;L.aL.rotation.x=-s*.6;L.aR.rotation.x=s*.6}},()=>{rest(p);done&&done()})}
function festival(){if(FEST)return;S.kas-=3;S.apprMod+=4;S.flags.festival=S.day+30;
  /* panggung terapung di ujung dermaga (dermaga: x 50–65, z 22,9–25,1, lantai y 0,4) */
  const X=66.5,Z=24,PY=.42,ROOT=[49.4,24],g=new THREE.Group();g.position.set(X,0,Z);g.rotation.y=-Math.PI/2;world.add(g);const dec=new THREE.Group();world.add(dec);const F=FEST={g,dec,extra:[],vis:[],D:[]};
  for(const x of[-1.7,1.7])for(const z of[-.75,.75])add(CYL(.09,.09,1.6,8),'#5a4636',g,x,-.4,z,{edge:false});
  box(g,3.8,.12,1.9,'#8c6a4a',0,.18,0,{edge:false});box(g,3.6,.45,1.7,'#2b2622',0,.3,0);box(g,3.7,.06,1.8,'#1a1716',0,.75,0,{edge:false});box(g,3.6,.05,.05,'#ffd34f',0,.75,.86,{edge:false,cs:false});
  box(g,1.2,.06,1.2,'#8c6a4a',0,.36,1.45,{edge:false});
  for(const x of[-1.75,1.75])for(const z of[-.8,.8])add(CYL(.05,.05,3.2,6),'#9a9a9a',g,x,2.35,z,{edge:false});
  for(const z of[-.8,.8])box(g,3.6,.08,.08,'#9a9a9a',0,3.95,z,{edge:false});for(const x of[-1.75,1.75])box(g,.08,.08,1.6,'#9a9a9a',x,3.95,0,{edge:false});
  box(g,3.5,2.6,.05,'#141218',0,.8,-.82,{edge:false,cs:false});
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(3.4,.6),new THREE.MeshBasicMaterial({map:signTex('FESTIVAL PANTAI TANJUNG SARI','#0f3b57','#ffd34f'),side:THREE.DoubleSide}));m.position.set(0,3.6,.82);g.add(m)}
  strand(g,[-1.75,3.87,.86],[1.75,3.87,.86],14,.18);strand(g,[-1.75,3.87,-.8],[-1.75,3.87,.8],5,.06);strand(g,[1.75,3.87,-.8],[1.75,3.87,.8],5,.06);
  for(const x of[-1.55,1.55]){box(g,.45,.75,.4,'#1d1b1a',x,.78,.55);for(const y of[1,1.3])add(CYL(.12,.12,.03,12),'#3a3532',g,x,y,.76,{rx:Math.PI/2,edge:false,cs:false})}
  const beams=[];[-1.3,-.45,.45,1.3].forEach((x,i)=>{const piv=new THREE.Group();piv.position.set(x,3.85,.7);g.add(piv);const m=new THREE.Mesh(CONE(.8,3.6,14),new THREE.MeshBasicMaterial({color:['#ff4fd8','#4fd2ff','#ffd34f','#7cff6b'][i],transparent:true,opacity:.22,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.position.y=-1.8;piv.add(m);piv.rotation.x=-.55;beams.push({piv,m,ph:i*1.3})});
  const band=[],SY=.78;const mk=(spec,x,z)=>{const p=person(spec);p.position.set(x,SY,z);g.add(p);band.push(p);return p};
  const sing=mk({shirt:'#ffd34f',pants:'#2b2420',type:.65},0,.4),gt=mk({shirt:'#2b2420',pants:'#3a3532',type:.7},-1.05,.15),bs=mk({shirt:'#c2412f',pants:'#2b2420',type:.75},1.05,.15),dr=mk({shirt:'#f6f4ef',pants:'#2b2420',type:.8},0,-.4);
  add(CYL(.012,.012,1.05,5),'#2b2420',g,.12,SY+.53,.62,{edge:false,cs:false});
  for(const[p,c]of[[gt,'#c2412f'],[bs,'#3f7fb5']]){const L=p.userData.limbs;const gu=box(L.body,.16,.42,.05,c,.02,.42,.14,{edge:false,cs:false});gu.rotation.z=.9}
  sitDown(dr);dr.position.y=SY+.12;add(CYL(.22,.22,.28,12),'#c2412f',g,0,SY+.14,-.05,{edge:false,cs:false});for(const x of[-.3,.3])add(CYL(.13,.13,.15,10),'#c2412f',g,x,SY+.4,-.12,{edge:false,cs:false});for(const x of[-.42,.42])add(CYL(.17,.17,.015,12),'#e3b23c',g,x,SY+.75,-.25,{edge:false,cs:false});
  /* lampu kerlap-kerlip sepanjang dermaga */
  for(const z of[22.95,25.05]){for(let x=50.5;x<=65;x+=3.6)add(CYL(.03,.03,1.3,5),'#b89a6a',dec,x,PY+.65,z,{edge:false});for(let x=50.5;x<65;x+=3.6)strand(dec,[x,PY+1.28,z],[Math.min(65,x+3.6),PY+1.28,z],7,.15)}
  /* pedagang dadakan di pangkal dermaga */
  F.extra.push(stall(51.5,22.1,0),stall(51.5,25.9,Math.PI));
  const SP=[];for(let i=0;i<13;i++)for(const z of[23.45,24.55])SP.push({x:53.6+i*.8+(z>24?.4:0),z,p:null});
  const LY=['Selamat malam Tanjung Sari!','Tangan di ataaas!','Ayo goyang semua!','Satu lagi buat kalian!','Mana suaranya?!'];let li=0,fw=0,nt=0;
  danceLoop(F.D,125);
  tween(122,()=>{const t=T;beams.forEach(b=>{b.piv.rotation.z=Math.sin(t*.9+b.ph)*.6;b.piv.rotation.x=-.5+Math.sin(t*.6+b.ph)*.25;b.m.material.opacity=.14+Math.max(0,Math.sin(t*4+b.ph))*.16});
    const Ls=sing.userData.limbs;Ls.aR.rotation.x=-1.6+Math.sin(t*3)*.15;Ls.aL.rotation.x=-.4-Math.max(0,Math.sin(t*1.5))*2;Ls.body.position.y=Math.abs(Math.sin(t*4))*.04;
    for(const p of[gt,bs]){const L=p.userData.limbs;L.aR.rotation.x=-.9+Math.sin(t*14)*.35;L.aL.rotation.x=-1.2;L.body.rotation.y=Math.sin(t*2)*.2}
    const Ld=dr.userData.limbs;Ld.aL.rotation.x=-1+Math.sin(t*16)*.5;Ld.aR.rotation.x=-1+Math.cos(t*16)*.5;
    if(T>nt){nt=T+4.2;bubble(sing,LY[li++%LY.length],2.4,'',1.8);if(Math.random()<.7)bubble(rpk(band),'♪ ♫',1.6,'float',1.6)}
    if(T>fw){fw=T+(inH(18,24)||inH(0,5)?2.5:6);burst(69+Math.random()*3,6+Math.random()*2.5,Z-4+Math.random()*8)}},null);
  let spawned=0;const come=()=>{if(FEST!==F||spawned>=30)return;const free=SP.filter(s=>!s.p);if(!free.length)return;spawned++;const s=free.sort((a,b)=>b.x-a.x)[Math.floor(Math.random()*Math.min(4,free.length))],from=homePt(),p=person();s.p=p;F.vis.push(p);
    const d={p,ph:Math.random()*6,mode:Math.random()<.3?'cheer':Math.random()<.5?'clap':'',on:false};F.D.push(d);
    const onPier=()=>walkLine(p,[ROOT[0]+.6,ROOT[1]],[s.x,s.z],PY,2.4,()=>{if(FEST!==F)return;p.rotation.y=Math.PI/2+(Math.random()-.5)*.4;d.on=true;if(Math.random()<.3)bubble(p,rpk(['Seru banget!','Wuhuuu!','Lagu favorit gue!','Kembang apinya keren!']),1.8)});
    const toRoot=()=>walkP(p,[p.position.x,p.position.z],ROOT,2.6+Math.random()*.5,onPier);
    const beach=rpk(B.filter(b=>/umkmP|cafeP/.test(b.kind)));
    if(beach&&Math.random()<.35){walkP(p,from,frontOf(beach,0,.6),2.6,()=>{bubble(p,rpk(['Es kelapa satu, Pak!','Jagung bakarnya dua!','Seafood-nya masih ada?']),1.8);wait(2.5,toRoot)})}else{p.position.set(from[0],.04,from[1]);toRoot()}
    wait(1.2+Math.random()*2.4,come)};come();
  toast('🎶','Festival Pantai Tanjung Sari','Konser di panggung terapung ujung dermaga! Warga dari semua kampung berdatangan.','Lihat',()=>{cam.follow=null;cam.t.set(60,0,Z);cam.dist=Math.min(cam.dist,26)});
  log('Festival Pantai Tanjung Sari dibuka. Panggung terapung berdiri di ujung dermaga, pedagang berdatangan.','ok');
  wait(124,()=>{world.remove(g);world.remove(dec);F.extra.forEach(o=>world.remove(o));FEST=null;S.kas+=.9;
    F.vis.forEach((p,i)=>wait(i*.25,()=>{if(!p.parent)return;const k=F.D.find(d=>d.p===p);if(k)k.on=false;rest(p);
      const back=()=>walkP(p,ROOT,homePt(),2.6,()=>world.remove(p));if(p.position.y>.3)walkLine(p,[p.position.x,p.position.z],[ROOT[0]+.6,ROOT[1]],PY,2.4,back);else back()}));
    log('Festival Pantai selesai meriah. Pajak & retribusi festival masuk kas '+mil(.9)+'. Usaha pantai panen pembeli.','ok');render()})}

/* ===================== 2. TURNAMEN FUTSAL ANTAR-KAMPUNG ===================== */
let TURN=null;
function turnamen(){const ft=named['Lapangan Futsal'];if(!ft||!FUT.pl.length||TURN){log('Lapangan futsal belum siap.');return}S.kas-=1.5;S.apprMod+=1;
  const tm=shuf(KAMP.slice()),cv=document.createElement('canvas');cv.width=512;cv.height=140;const tex=new THREE.CanvasTexture(cv),spr=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthTest:false,transparent:true}));
  const c0=LW(ft,0,0);spr.position.set(c0[0],4.9,c0[1]);spr.scale.set(5.2,1.42,1);spr.renderOrder=9;world.add(spr);TURN={spr};
  const draw=(lab,a,b,sa,sb)=>{const c=cv.getContext('2d');c.clearRect(0,0,512,140);c.fillStyle='rgba(18,16,20,.88)';c.fillRect(0,0,512,140);c.fillStyle='#ffd34f';c.font='bold 24px sans-serif';c.textAlign='center';c.fillText(lab,256,30);
    c.fillStyle=a.c;c.fillRect(14,48,18,72);c.fillStyle=b.c;c.fillRect(480,48,18,72);c.fillStyle='#fff';c.font='bold 26px sans-serif';c.textAlign='left';c.fillText(a.s,40,94,150);c.textAlign='right';c.fillText(b.s,472,94,150);
    c.textAlign='center';c.font='bold 48px sans-serif';c.fillStyle='#ffd34f';c.fillText(sa+' - '+sb,256,106);tex.needsUpdate=true};
  const match=(a,b,lab,cb)=>{const orig=FUT.pl,cl=orig.map(p=>{const U=p.userData,q=person({shirt:U.gk?(U.tm?'#2b2420':'#1d1b1a'):(U.tm?b.c:a.c),pants:U.gk?'#2b2420':'#f6f4ef',type:.7});world.add(q);p.visible=false;return q});
    const sup=[],D=[];[[a,0],[b,1]].forEach(([k,ti])=>{for(let i=0;i<9;i++){const r=i%3,p=person(Math.random()<.75?{shirt:k.c}:{});const P=LW(ft,ft.w/2+.95+r*.55,(ti?.55:-4.35)+Math.floor(i/3)*1.3+(Math.random()-.5)*.2);p.position.set(P[0],.45+r*.3-.52,P[1]);p.rotation.y=(ft.ry||0)-Math.PI/2;world.add(p);sitDown(p);if(i===1||i===7)flagOf(p,k.c);sup.push(p);D.push({p,ph:Math.random()*6,mode:Math.random()<.4?'cheer':'clap',on:true,ti,amp:.05})}});
    danceLoop(D,40);const sc=[0,0];let prev=FUT.pause,last=0;FUT.pause=.6;FUT.last=Math.random()<.5?0:1;draw(lab+" · 0'",a,b,0,0);toast('⚽',lab+' dimulai',a.tim+' vs '+b.tim+'. Kick-off!','Lihat',()=>{cam.follow=null;cam.t.set(c0[0],0,c0[1]);cam.dist=Math.min(cam.dist,22)});log('⚽ '+lab+': '+a.tim+' vs '+b.tim+' — kick-off!');
    tween(38,k=>{for(let i=0;i<10;i++){const o=orig[i],q=cl[i],Lo=o.userData.limbs,Lq=q.userData.limbs;q.position.copy(o.position);q.rotation.y=o.rotation.y;if(Lo&&Lq){Lq.lL.rotation.x=Lo.lL.rotation.x;Lq.lR.rotation.x=Lo.lR.rotation.x;Lq.aL.rotation.x=Lo.aL.rotation.x;Lq.aR.rotation.x=Lo.aR.rotation.x;Lq.body.position.y=Lo.body.position.y}}
      if(FUT.pause>2&&prev<=0){const s=FUT.last;sc[s]++;const who=s?b:a;bubble(cl[(FUT.lastK&&orig.indexOf(FUT.lastK)>=0)?orig.indexOf(FUT.lastK):6+s],'GOOOL! '+who.s,2,'',1.6);D.forEach(d=>{d.mode=d.ti===s?'cheer':'clap';d.amp=d.ti===s?.14:.03});wait(3,()=>D.forEach(d=>{d.mode='clap';d.amp=.07}))}
      prev=FUT.pause;const mn=Math.floor(k*40);if(mn!==last){last=mn;draw(lab+' · '+mn+"'",a,b,sc[0],sc[1])}},
    ()=>{const fin=(w,ptxt,pa,pb)=>{let txt=w?sc[1]+'-'+sc[0]:sc[0]+'-'+sc[1];if(ptxt)txt+=' (adu penalti '+ptxt+')';
      draw(lab+' · SELESAI'+(ptxt?' (pen '+pa+'-'+pb+')':''),a,b,sc[0],sc[1]);cl.forEach(q=>world.remove(q));orig.forEach(p=>p.visible=true);wait(5,()=>sup.forEach(p=>world.remove(p)));
      const W=w?b:a,L=w?a:b;D.forEach(d=>{d.mode=d.ti===w?'cheer':'';d.amp=d.ti===w?.14:0});cb(W,L,txt)};
    if(sc[0]!==sc[1]){fin(sc[0]>sc[1]?0:1);return}
    toast('⚽',lab+': imbang '+sc[0]+'-'+sc[1],'Lanjut adu penalti! '+a.tim+' vs '+b.tim+'.');log('⚽ '+lab+' imbang '+sc[0]+'-'+sc[1]+'. Adu penalti!');
    try{penaltyShootout(ft,a,b,cl,orig,D,(pa,pb)=>draw(lab+' · ADU PENALTI',a,b,pa,pb),(w,pa,pb)=>fin(w,w?pb+'-'+pa:pa+'-'+pb,pa,pb))}catch(e){console.error(e);fin(Math.random()<.5?0:1,'4-3',4,3)}})};
  toast('⚽','Turnamen Futsal Antar-Kampung','Semifinal: '+tm[0].tim+' vs '+tm[1].tim+', lalu '+tm[2].tim+' vs '+tm[3].tim+'.','Lihat',()=>{cam.follow=null;cam.t.set(c0[0],0,c0[1]);cam.dist=Math.min(cam.dist,22)});
  log('Turnamen futsal antar-kampung dimulai di Lapangan Futsal Gerbang. Undian semifinal: '+tm[0].tim+' vs '+tm[1].tim+' dan '+tm[2].tim+' vs '+tm[3].tim+'.','ok');
  match(tm[0],tm[1],'SEMIFINAL 1',(w1,l1,t1)=>{toast('⚽','Semifinal 1',w1.tim+' menang '+t1+' atas '+l1.tim+'. Lolos ke final!');log('Semifinal 1: '+w1.tim+' mengalahkan '+l1.tim+' '+t1+'.','ok');
    wait(5,()=>match(tm[2],tm[3],'SEMIFINAL 2',(w2,l2,t2)=>{toast('⚽','Semifinal 2',w2.tim+' menang '+t2+' atas '+l2.tim+'. Final: '+w1.tim+' vs '+w2.tim+'!');log('Semifinal 2: '+w2.tim+' mengalahkan '+l2.tim+' '+t2+'.','ok');
      wait(5,()=>match(w1,w2,'FINAL',(W,L,t)=>{log('🏆 '+W.tim+' ('+W.n+') JUARA turnamen futsal antar-kampung! Menang '+t+' atas '+L.tim+'.','ok');S.flags.juara=W.id;S.apprMod+=1;
        toast('🏆','Juara: '+W.tim,W.n+' menang '+t+' atas '+L.tim+'. Arak-arakan menuju '+W.n+'!','Ikuti',()=>{if(TURN&&TURN.cap){cam.follow=TURN.cap;cam.dist=Math.min(cam.dist,20)}});
        wait(4,()=>{world.remove(spr);arakJuara(W,ft)})}))}))})}
function arakJuara(W,ft){const st=LW(ft,ft.w/2+.9,0),pt=W.pt(),grp=[],D=[];
  for(let i=0;i<11;i++){const pl=i<5,p=person({shirt:W.c,pants:pl?'#f6f4ef':undefined,type:pl?.7:undefined});p.position.set(st[0],.04,st[1]);
    if(i===0){const L=p.userData.limbs;const cup=new THREE.Group();add(CYL(.09,.05,.18,10),'#e3b23c',cup,0,.12,0,{edge:false});add(CYL(.03,.03,.1,6),'#e3b23c',cup,0,0,0,{edge:false});box(cup,.14,.05,.14,'#3a3532',0,-.08,0,{edge:false});cup.position.set(.2,1.32,0);L.body.add(cup);L.aL.rotation.x=L.aR.rotation.x=-2.9;L.aL.rotation.z=-.25;L.aR.rotation.z=.25}
    else if(i>=5&&i%2)flagOf(p,W.c);grp.push(p)}
  if(TURN)TURN.cap=grp[0];{const L=grp[0].userData.limbs;tween(140,()=>{if(grp[0].parent){L.aL.rotation.x=L.aR.rotation.x=-2.9}})}
  const CH=['JUARAAA!',W.s+' JUARA!','Ole ole ole!','Pulang bawa piala!','Juara kampung!'];let arrived=0;
  const chant=()=>{if(arrived>=grp.length)return;const p=rpk(grp);if(p.parent)bubble(p,rpk(CH),1.8);wait(2.2,chant)};chant();
  grp.forEach((p,i)=>wait(i*.45,()=>{const a=i/grp.length*6.28,r=i?1+Math.random()*.8:0,to=[pt[0]+Math.cos(a)*r,pt[1]+Math.sin(a)*r];
    walkP(p,[st[0],st[1]],to,2.7,()=>{if(i===0){const L=p.userData.limbs;L.aL.rotation.x=L.aR.rotation.x=-2.9}p.rotation.y=Math.atan2(pt[0]-p.position.x,pt[1]-p.position.z)||0;D.push({p,ph:Math.random()*6,mode:i===0?'trophy':'cheer',amp:.14,on:true});if(++arrived===1)pesta(W,pt,grp,D)})}))}
function pesta(W,pt,grp,D){const g=new THREE.Group();g.position.set(pt[0],0,pt[1]);world.add(g);
  {const cv=document.createElement('canvas');cv.width=640;cv.height=100;const c=cv.getContext('2d');c.fillStyle=W.c;c.fillRect(0,0,640,100);c.strokeStyle='#ffd34f';c.lineWidth=6;c.strokeRect(3,3,634,94);c.fillStyle='#fff';c.font='bold 46px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('🏆 JUARA! '+W.tim.toUpperCase(),320,52,600);
  const m=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),depthTest:false}));m.scale.set(4.6,.72,1);m.position.y=3.6;m.renderOrder=9;g.add(m)}
  const fl=glowBox(g,.12,.12,.12,'#ff3b2f',1.4,1.3,.4);const sm=[];
  strand(g,[-2,2.2,-1.8],[2,2.2,-1.8],10,.2);strand(g,[-2,2.2,1.8],[2,2.2,1.8],10,.2);for(const x of[-2,2])for(const z of[-1.8,1.8])add(CYL(.04,.04,2.2,6),'#b89a6a',g,x,1.1,z,{edge:false});
  log('Arak-arakan '+W.tim+' tiba di '+W.n+'. Warga keluar rumah merayakan juara!','ok');toast('🎉','Pesta di '+W.n,'Warga merayakan kemenangan '+W.tim+' selama semenit.','Lihat',()=>{cam.follow=null;cam.t.set(pt[0],0,pt[1]);cam.dist=Math.min(cam.dist,20)});
  const res=[];for(let i=0;i<8;i++)wait(i*1.2,()=>{const f=homePt(b=>b.kampung===W.n),p=person(Math.random()<.5?{shirt:W.c}:{}),a=Math.random()*6.28,r=2.2+Math.random()*.9;res.push(p);
    walkP(p,f,[pt[0]+Math.cos(a)*r,pt[1]+Math.sin(a)*r],2.4,()=>{p.rotation.y=Math.atan2(pt[0]-p.position.x,pt[1]-p.position.z)||0;D.push({p,ph:Math.random()*6,mode:Math.random()<.5?'cheer':'clap',amp:.1,on:true});if(Math.random()<.5)bubble(p,rpk(['Hebat anak-anak kita!','Kampung kita juara!','Traktir, traktir!']),1.8)})});
  danceLoop(D,64);let fw=0,ch=0;
  tween(62,()=>{fl.position.y=1.3+Math.sin(T*9)*.05;const P=grp[0];if(P&&P.parent){const L=P.userData.limbs;L.body.position.y=Math.abs(Math.sin(T*5))*.12}
    if(T>fw){fw=T+4.5;burst(pt[0]+(Math.random()-.5)*4,5.5+Math.random()*2,pt[1]+(Math.random()-.5)*4)}
    if(T>ch){ch=T+2.6;const p=rpk(grp.concat(res));if(p&&p.parent)bubble(p,rpk(['JUARAAA!','Ole ole ole!',W.s+'!','Juara! Juara!']),1.8)}},
  ()=>{world.remove(g);TURN=null;grp.concat(res).forEach((p,i)=>wait(i*.3,()=>{rest(p);if(!p.parent)return;const h=homePt(b=>b.kampung===W.n);walkP(p,[p.position.x,p.position.z],h,2.4,()=>world.remove(p))}));log('Pesta juara di '+W.n+' usai. Pialanya dipajang di pos ronda.')})}

/* ===================== 3. WORKSHOP WARGA ===================== */
let WSB=0;
function workshop(o){WSB++;const tw=o.at[3]||3,td=o.at[4]||2.4,bz=-(td/2-.12);const g=new THREE.Group();g.position.set(o.at[0],0,o.at[1]);g.rotation.y=o.at[2];world.add(g);
  if(!o.noTent){for(const x of[-tw/2+.08,tw/2-.08])for(const z of[-td/2+.08,td/2-.08])add(CYL(.04,.04,2.1,6),'#d9d6cf',g,x,1.05,z,{edge:false});box(g,tw,.08,td,o.c,0,2.08,0,{edge:false});box(g,tw,.25,.03,o.c,0,1.85,td/2,{edge:false,cs:false});
    {const m=new THREE.Mesh(new THREE.PlaneGeometry(tw-.4,.42),new THREE.MeshBasicMaterial({map:signTex(o.title,o.c,'#ffffff'),side:THREE.DoubleSide}));m.position.set(0,2.35,td/2);g.add(m)}}
  else{for(const x of[-1.15,1.15])add(CYL(.035,.035,2.4,6),'#d9d6cf',g,x,1.2,-.9,{edge:false});const m=new THREE.Mesh(new THREE.PlaneGeometry(2.2,.45),new THREE.MeshBasicMaterial({map:signTex(o.title,o.c,'#ffffff'),side:THREE.DoubleSide}));m.position.set(0,2.15,-.88);g.add(m)}
  /* papan tulis / properti */
  const BZ=o.noTent?-.85:bz;box(g,1.3,.9,.05,'#f6f4ef',o.noTent?.9:.35,.75,BZ,{edge:false});box(g,.05,.75,.05,'#6d5a48',o.noTent?.4:-.2,0,BZ,{edge:false,cs:false});box(g,.05,.75,.05,'#6d5a48',o.noTent?1.4:.9,0,BZ,{edge:false,cs:false});
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.28),new THREE.MeshBasicMaterial({map:signTex(o.board,'#f6f4ef','#2b2420')}));m.position.set(o.noTent?.9:.35,1.3,BZ+.03);g.add(m)}
  o.props&&o.props(g);
  const seats=[];for(let r=0;r<2;r++)for(let i=0;i<o.n/2;i++){const lx=(i-(o.n/2-1)/2)*.72,lz=(o.noTent?.15:.0)+r*.72;seats.push([lx,lz]);if(!o.noChair){box(g,.32,.04,.3,'#6d5a48',lx,.3,lz,{edge:false,cs:false});box(g,.32,.32,.04,'#6d5a48',lx,.3,lz+.15,{edge:false,cs:false})}}
  const tp=W2L(g,-.75,bz+.4),te=person(o.teacher);const tf=o.teacherFrom?o.teacherFrom():homePt();
  walkP(te,tf,tp,2.6,()=>{te.rotation.y=g.rotation.y;go=1});let go=0;
  const ppl=[],D=[];seats.forEach((s,i)=>wait(i*.9+Math.random()*.6,()=>{const p=person(o.att());ppl.push(p);const f=o.from(i),to=W2L(g,s[0],s[1]);
    walkP(p,f,to,2.5,()=>{p.rotation.y=g.rotation.y+Math.PI;sitDown(p);p.position.y=o.noChair?.04:.2;if(o.noChair)p.position.y=-.12;p.userData.sat=1})}));
  toast(o.icon,o.name,o.desc,'Lihat',()=>{cam.follow=null;cam.t.set(g.position.x,0,g.position.z);cam.dist=Math.min(cam.dist,18)});log(o.name+' dimulai. '+o.desc,'ok');
  let li=0,q=0;/* batch4: workshop berlangsung 3-4 jam waktu game (mengikuti jam game, bukan detik) */const wsH=3+Math.random(),wsC=(()=>{const h0=HOUR;let c=clk;for(let i=0;i<4000;i++){c+=1;if(((hourOf(c)-h0+24)%24)>=wsH)break}return c})();let wsTw=null;const wsI=tweens.length;queueMicrotask(()=>{wsTw=tweens[wsI]||null});tween(1e9,()=>{if(wsTw&&clk>=wsC)wsTw.t=wsTw.dur;if(!go)return;const L=te.userData.limbs;L.aR.rotation.x=-1.2+Math.sin(T*2.2)*.5;if(T>q){q=T+3.8;bubble(te,o.lines[li++%o.lines.length],2.6,'',1.7);
      const s=ppl.filter(p=>p.userData.sat);if(s.length&&Math.random()<.55){const p=rpk(s);wait(1.4,()=>{if(p.parent){const Lp=p.userData.limbs;Lp.aR.rotation.x=-2.6;bubble(p,rpk(o.qa),2,'',1.3);wait(1.6,()=>{if(p.parent)Lp.aR.rotation.x=-.5})}})}}
    o.anim&&o.anim(g)},
  ()=>{world.remove(g);WSB--;rest(te);walkP(te,[te.position.x,te.position.z],homePt(),2.6,()=>world.remove(te));
    ppl.forEach((p,i)=>wait(i*.35,()=>{rest(p);p.position.y=.04;if(!p.parent)return;const d=o.after?o.after(p,i):null;walkP(p,[p.position.x,p.position.z],d||homePt(),2.5,()=>{world.remove(p);o.arrive&&o.arrive(p,i)})}));
    o.end&&o.end()})}
function clearSpot(near,w,d){const bx=new THREE.Box3(),BX=[];world.children.forEach(o=>{if(!o.visible||(o.userData&&o.userData.limbs))return;if(Math.abs(o.position.x-near[0])>26||Math.abs(o.position.z-near[1])>26){if(!(o.isMesh||o.isGroup))return}
    bx.setFromObject(o);if(bx.isEmpty()||bx.max.y<.12)return;if(bx.max.x-bx.min.x>24||bx.max.z-bx.min.z>24)return;if(bx.max.x<near[0]-18||bx.min.x>near[0]+18||bx.max.z<near[1]-18||bx.min.z>near[1]+18)return;BX.push([bx.min.x,bx.max.x,bx.min.z,bx.max.z])});
  let best=null,bd=1e9;for(let dx=-13;dx<=13;dx+=.5)for(let dz=-13;dz<=13;dz+=.5){const x=near[0]+dx,z=near[1]+dz,dd=Math.hypot(dx,dz);if(dd>=bd)continue;
    const ry=Math.round(faceRoad(x,z)/(Math.PI/2))*(Math.PI/2),R0=mkRect(x,z,w,d,ry),cs=corners(R0);
    if(!cs.every(p=>p[0]<coastX(p[1])-1.9&&Math.hypot(p[0]-RC[0],p[1]-RC[1])>RR+1.9&&gd(RG,p[0],p[1],4)>=2.1&&gd(VG,p[0],p[1],4)>=1.3))continue;if(gd(RG,x,z,10)>Math.max(w,d)/2+3)continue;
    const xs=cs.map(p=>p[0]),zs=cs.map(p=>p[1]),a=[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)];
    if(BX.some(b=>b[0]<a[1]&&b[1]>a[0]&&b[2]<a[3]&&b[3]>a[2]))continue;if(B.some(o=>o.g&&o.g.parent&&overlap(R0,mkRect(o.x,o.z,o.w+.3,o.d+.3,o.ry||0))))continue;bd=dd;best=[x,z,ry]}
  return best}
function wsAt(near,fallback){let s=clearSpot(near,3.1,2.5);if(s)return s.concat([3,2.4]);s=clearSpot(near,2.9,2.3);if(s)return s.concat([2.8,2.2]);return fallback}
function wsKerja(){const sb=named['Kantor Serikat Buruh'],pb=named['PT Tekstil Sinar Jaya'],at=wsAt([16,-5],[16.4,-4.5,Math.PI,2.8,2.2]);let hired=0;
  workshop({at,c:'#3f7fb5',title:'PELATIHAN KERJA BLK',board:'K3 & MESIN JAHIT',name:'Pelatihan Kerja BLK',icon:'🧰',desc:'6 warga pengangguran ikut pelatihan kerja, lulusannya disalurkan ke pabrik.',n:6,
    teacher:{shirt:'#3f7fb5',pants:'#2b2420',type:.45},att:()=>({shirt:rpk(['#8a8a8a','#6d5a48','#4a5a3a','#c2412f']),type:Math.random()<.2?.1:.75}),from:()=>homePt(b=>/kum|men|kost/.test(b.kind)),
    props:g=>{box(g,.42,.42,.4,'#d9c39a',-1.13,0,.45,{edge:false});box(g,.24,.16,.16,'#2b2420',-1.13,.42,.45,{edge:false,cs:false})},
    lines:['Keselamatan kerja nomor satu!','Helm & sarung tangan wajib dipakai','Benang masuk dari sini, lalu jarum','Lulus pelatihan langsung kerja','Absen tiap hari ya, Bapak Ibu'],qa:['Gajinya berapa, Pak?','Ada lembur?','Siap, Pak!','Saya mau di bagian jahit'],
    after:()=>pb?frontOf(pb,(Math.random()-.5)*2,.6):null,arrive:()=>{hired++},end:()=>{wait(30,()=>{S.unempMod-=.8;S.apprMod+=1.5;log('Lulusan Pelatihan Kerja BLK masuk PT Tekstil Sinar Jaya. Pengangguran kota turun.','ok');render()})}})}
function wsUmkm(){const at=wsAt([-1.5,37],[-1.5,37,0,3,2.4]);/* dulu di samping Kelurahan; lahannya kini Komplek Wakil Rakyat (96) */
  workshop({at,c:'#3f8a5e',title:'WORKSHOP UMKM DIGITAL',board:'JUALAN ONLINE & QRIS',name:'Workshop UMKM Digital',icon:'💻',desc:'Pedagang pasar & PKL belajar jualan online dan QRIS. Pajak usaha kecil naik 10% sementara.',n:6,
    teacher:{shirt:'#f6f4ef',pants:'#3a3532',type:.8},att:()=>({type:Math.random()<.45?.1:.65}),from:()=>{const P=B.filter(b=>/pasar|pkl|lapak|ruko/.test(b.kind));return P.length?frontOf(rpk(P),0,.8):homePt()},
    props:g=>{for(let r=0;r<2;r++)for(let i=0;i<3;i++){const lx=(i-1)*.72,lz=-.32+r*.72;box(g,.5,.04,.25,'#8c5a3c',lx,.42,lz,{edge:false,cs:false});box(g,.2,.13,.01,'#2b2420',lx,.46,lz-.07,{edge:false,cs:false});glowBox(g,.18,.11,.005,'#7fd3ff',lx,.47,lz-.062)}},
    lines:['Foto produk yang terang ya','Pasang QRIS, pembeli makin gampang','Balas chat pelanggan cepat','Tulis harga yang jelas','Promo lewat status WA juga bisa'],qa:['QRIS itu potong berapa?','Kalau HP saya jadul gimana?','Wah, gampang juga','Bisa jual sambal online?'],
    end:()=>{S.flags.umkmDig=S.day+40;S.apprMod+=1;log('Peserta Workshop UMKM Digital mulai jualan online. Pajak usaha kecil naik 10% untuk sementara.','ok')}})}
function wsNelayan(){const nb=B.find(b=>b.name==='Rumah Nelayan 11'),at=wsAt(nb?[nb.x-3,nb.z]:[30,38.5],[30,38.5,0,3,2.4]);
  workshop({at,c:'#0f6e8c',title:'PELATIHAN NELAYAN',board:'GPS & ALAT TANGKAP',name:'Pelatihan Nelayan Modern',icon:'🎣',desc:'Nelayan belajar GPS laut dan alat tangkap ramah lingkungan. Pemasukan pelabuhan naik 15% sementara.',n:6,
    teacher:{shirt:'#0f6e8c',pants:'#2b2420',type:.55},att:()=>({shirt:rpk(['#e3b23c','#c2412f','#4a5a3a','#3f7fb5']),type:.55}),from:()=>homePt(b=>/Nelayan/.test(b.name)||b.kampung==='Kampung Nelayan Pesisir'),
    props:g=>{const h=new THREE.Group();h.position.set(1.18,0,.42);g.add(h);box(h,.4,.18,1,'#8c5a3c',0,.05,0,{edge:false});box(h,.3,.04,.86,'#d9c39a',0,.23,0,{edge:false,cs:false});add(CYL(.015,.015,.6,5),'#e8e2d6',h,0,.53,.1,{edge:false,cs:false});
      for(const z of[.35,.7])box(g,.22,.3,.1,'#ff7a1a',-1.15,.05,z,{edge:false,cs:false})},
    lines:['Ini GPS, titik ikannya kelihatan','Jaring jangan yang terlalu rapat','Pakai pelampung tiap melaut','Cek cuaca sebelum berangkat','Simpan ikan pakai es, harga naik'],qa:['GPS-nya dapat gratis?','Kalau ombak tinggi gimana?','Siap, Bang!','Bisa ekspor ke luar kota?'],
    end:()=>{S.flags.nelayan=S.day+40;S.unempMod-=.2;S.apprMod+=1;log('Nelayan Tanjung Sari melaut dengan cara baru. Hasil tangkapan & pemasukan pelabuhan naik.','ok')}})}
function wsNarkoba(){const sm=named['SMA Negeri 1']||B.find(b=>b.kind==='sekolah');if(!sm){log('Sekolah tidak ditemukan.');return}
  const fp=frontOf(sm,0,1.05),at=[fp[0],fp[1],sm.ry||0];const door=frontOf(sm,-.55,.15);
  workshop({at,noTent:1,noChair:1,c:'#7a2a2a',title:'STOP NARKOBA',board:'SAY NO TO DRUGS',name:'Penyuluhan Narkoba di SMA Negeri 1',icon:'🚫',desc:'Polisi memberi penyuluhan bahaya narkoba ke siswa. Bisnis narkotika mafia terganggu.',n:10,
    teacher:{shirt:'#7a5a3a',pants:'#5a4030',type:.55},teacherFrom:()=>{const pr=named['Polres Tanjung Sari'];if(pr)callVehicle('polisi',fp[0],fp[1],pr);return homePt(b=>b.kind==='gov')},
    att:()=>({shirt:'#f6f4ef',pants:Math.random()<.5?'#5a5f66':'#5a5f66',type:Math.random()<.35?.1:.7}),from:()=>door,
    lines:['Narkoba merusak masa depan kalian','Jangan mau dibujuk teman','Ada yang menawarkan? Lapor guru','Bandar itu cuma cari untung','Olahraga & belajar, itu keren'],qa:['Ciri-cirinya gimana, Pak?','Kalau dipaksa gimana?','Siap, Pak!','Lapornya ke mana?'],
    after:()=>door,end:()=>{S.mafiaRel-=4;S.apprMod+=1.5;S.flags.antiNarko=S.day+40;log('Siswa SMA Negeri 1 dapat penyuluhan narkoba. Kurir mafia mengeluh pasar anak muda menyempit.','ok')}})}

/* efek sementara ke pemasukan */
{const dm=dinasMul;dinasMul=function(id){let m=dm(id);const F=S.flags;if(F.umkmDig>S.day&&/usaha|pkl|pasar/.test(id))m*=1.1;if(F.nelayan>S.day&&id==='pelabuhan')m*=1.15;if(F.festival>S.day&&/resto|hotel|usaha/.test(id))m*=1.1;return m}}

Object.assign(POL,{
  festival:{n:'Festival Pantai Tanjung Sari',u:['Kepuasan +4','Usaha pantai ramai, pajak resto/hotel +10% sementara','Pajak festival +Rp 900 juta'],r:['Kas kota −Rp 3 miliar'],t:['Konser musik di pantai ±2 menit: band, lampu sorot, lampu kerlap-kerlip, kembang api','Warga & pedagang berdatangan'],can:()=>FEST?'Festival sedang berjalan':S.kas>=3||'Kas kurang',go(){festival();again('festival',10)}},
  turnamen:{n:'Turnamen Futsal Antar-Kampung',u:['Kepuasan +2','Pemuda kampung sibuk positif'],r:['Kas kota −Rp 1,5 miliar'],t:['4 kampung: Sukamaju, Gang Mawar, Deret Asri, Bukit Indah','Semifinal diundi acak → final → arak-arakan juara & pesta 1 menit di kampungnya'],can:()=>TURN?'Turnamen sedang berjalan':S.kas>=1.5||'Kas kurang',go(){turnamen();again('turnamen',7)}},
  wsKerja:{n:'Workshop: Pelatihan Kerja BLK',u:['Pengangguran turun','Kepuasan +1,5','Preman kehilangan calon anak buah'],r:['Kas kota −Rp 2 miliar'],t:['8 pengangguran ikut kelas, lalu jalan ke PT Tekstil Sinar Jaya'],can:()=>S.kas>=2||'Kas kurang',go(){S.kas-=2;wsKerja();again('wsKerja',10)}},
  wsUmkm:{n:'Workshop: UMKM Digital & QRIS',u:['Pajak usaha kecil, PKL, pasar +10% sementara','Kepuasan +1'],r:['Kas kota −Rp 1 miliar'],t:['Pedagang belajar jualan online di tenda lapangan seberang kali'],can:()=>S.kas>=1||'Kas kurang',go(){S.kas-=1;wsUmkm();again('wsUmkm',10)}},
  wsNelayan:{n:'Workshop: Pelatihan Nelayan Modern',u:['Pemasukan pelabuhan +15% sementara','Pengangguran sedikit turun'],r:['Kas kota −Rp 1,5 miliar'],t:['Nelayan belajar GPS & alat tangkap di Kampung Nelayan'],can:()=>S.kas>=1.5||'Kas kurang',go(){S.kas-=1.5;wsNelayan();again('wsNelayan',10)}},
  wsNarkoba:{n:'Workshop: Penyuluhan Narkoba di SMA',u:['Kepuasan +1,5','Bisnis narkotika mafia terganggu'],r:['Kas kota −Rp 500 juta','Mafia jengkel'],t:['Polisi datang, siswa keluar kelas duduk di halaman sekolah'],can:()=>S.kas>=.5||'Kas kurang',go(){S.kas-=.5;wsNarkoba();again('wsNarkoba',10)}}
});
