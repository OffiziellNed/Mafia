/* Mafia: Kota Kecil — Tribun permanen Lapangan Futsal + penonton acak, dan selebrasi juara turnamen:
   foto bersama Bupati di lapangan (wartawan, media, suporter) → konvoi motor & mobil berbendera keluar lewat gerbang
   Sport Center → pesta + kembang api di kampung juara (tanpa foto Bupati lagi di kampung). */
const TRB={built:false,seats:[],amb:[]};
/* jalur keluar arena: sisi selatan lapangan → lorong parkiran → gerbang Sport Center → jalan raya */
const TRB_EXIT=[[28.6,-16.6],[24,-16.6],[24,-12],[24,-8.4]];
function trbBuild(){const ft=named['Lapangan Futsal'];if(!ft||TRB.built)return;TRB.built=true;const ry=ft.ry||0,c0=LW(ft,0,0);
  const st=new THREE.Group();st.position.set(c0[0],0,c0[1]);st.rotation.y=ry;
  /* tribun timur (sama seperti tribun turnamen lama, kini permanen) */
  for(let r=0;r<3;r++){const x=ft.w/2+.95+r*.55,y=.45+r*.3;box(st,.5,y-.04,9.4,'#bdb6a8',x,0,-.4);
    box(st,.46,.05,4.4,'#3f7fb5',x,y-.05,-2.85,{edge:false});box(st,.46,.05,4.4,'#c2412f',x,y-.05,2.05,{edge:false})}
  for(const z of[-5.1,4.3])box(st,1.8,1.2,.06,'#8d8678',ft.w/2+1.5,0,z,{edge:false});
  /* tribun baru di belakang gawang utara */
  const zN=-(ft.d/2+1.0),W=ft.w-.6;
  for(let r=0;r<3;r++){const z=zN-r*.55,y=.45+r*.3;box(st,W,y-.04,.5,'#bdb6a8',0,0,z);
    box(st,W/2-.1,.05,.46,'#c2412f',-W/4,y-.05,z,{edge:false});box(st,W/2-.1,.05,.46,'#3f7fb5',W/4,y-.05,z,{edge:false})}
  for(const x of[-W/2-.03,W/2+.03])box(st,.06,1.2,1.8,'#8d8678',x,0,zN-.55,{edge:false});
  mergeGroup(st);world.add(st);TRB.g=st;
  /* kursi: timur 3 baris × 14, utara 3 baris × 8 */
  for(let r=0;r<3;r++){const y=.45+r*.3-.52;
    for(let i=0;i<14;i++){const lx=ft.w/2+.95+r*.55,lz=-4.6+i*.62;TRB.seats.push({side:'E',pos:LW(ft,lx,lz),y,face:ry-Math.PI/2,foot:LW(ft,ft.w/2+.95+r*.55,5.3),p:null})}
    for(let i=0;i<8;i++){const lx=-W/2+.35+i*(W-.7)/7,lz=zN-r*.55;TRB.seats.push({side:'N',pos:LW(ft,lx,lz),y,face:ry,foot:LW(ft,lx<0?-W/2-.45:W/2+.45,lz),p:null})}}}
/* penonton acak: datang, duduk, menonton, lalu pulang */
function trbSit(s,shirt,dur){const from=homePt(),p=person(shirt?{shirt}:{});s.p=p;const a={p,s,t:dur,cheer:Math.random()*6};TRB.amb.push(a);
  walkP(p,from,s.foot,2.4+Math.random()*.4,()=>{if(!p.parent||s.p!==p)return;naikTribun(p,s.pos[0],s.pos[1],s.y+.52,()=>{if(s.p!==p)return;p.position.set(s.pos[0],s.y,s.pos[1]);p.rotation.y=s.face+(Math.random()-.5)*.3;sitDown(p);a.on=true});
    if(Math.random()<.3)bubble(p,rpk(['Ayo, gas terus!','Mainnya bagus juga','Wih, tendangannya!','Sore-sore nonton bola enak','Kiper siaga!']),1.8,'',1.2)});return a}
function trbLeave(a){const s=a.s,p=a.p;TRB.amb=TRB.amb.filter(x=>x!==a);if(s.p===p)s.p=null;if(!p.parent)return;rest(p);naikTribun(p,s.foot[0],s.foot[1],.04,()=>walkP(p,s.foot,homePt(),2.4,()=>world.remove(p)))}
function trbTick(dt){if(!TRB.built)trbBuild();if(!TRB.built||!S.role)return;const tour=!!TURN,night=HOUR>=22||HOUR<6;
  TRB.amb.slice().forEach(a=>{if(!a.on)return;a.t-=dt;if(a.t<=0||(tour&&a.s.side==='E'&&!a.tour)||(!tour&&a.tour))trbLeave(a)});
  /* saat turnamen tribun timur dipakai suporter kedua tim; tribun utara diisi penonton netral */
  const pool=TRB.seats.filter(s=>!s.p&&!(tour&&s.side==='E')),want=tour?16:night?1:6,have=TRB.amb.length;
  if(have<want&&pool.length&&Math.random()<(tour?.8:.35)){const s=rpk(pool),k=tour?rpk(KAMP):null;const a=trbSit(s,k&&Math.random()<.7?k.c:null,tour?999:50+Math.random()*90);a.tour=tour}}
{let last=0;tween(1e12,()=>{if(T-last<1.5)return;const dt=T-last;last=T;try{trbTick(dt)}catch(e){console.error(e)}})}
/* animasi kecil: penonton bersorak bergantian, saat turnamen lebih heboh */
tween(1e12,()=>{const tour=!!TURN;for(const a of TRB.amb){if(!a.on||!a.p.parent)continue;const L=a.p.userData.limbs;if(!L)continue;
  if(tour||Math.sin(T*.7+a.cheer)>.93){L.aL.rotation.x=L.aR.rotation.x=-2.4+Math.sin(T*8+a.cheer)*.4;L.body.position.y=Math.abs(Math.sin(T*6+a.cheer))*(tour?.08:.04)}else{L.aL.rotation.x=L.aR.rotation.x=-.3;L.body.position.y=0}}});
/* tribun turnamen lama tidak dibuat lagi (tribun sudah permanen) */
{const d0=tourDecor;tourDecor=function(){const r=d0.apply(this,arguments);try{if(TURN&&TURN.dec&&TURN.dec.st){world.remove(TURN.dec.st);TURN.dec.st=null}}catch(e){console.error(e)}return r}}

/* ===================== SELEBRASI JUARA ===================== */
let SKIPBV=false;{const bv=bupatiVisit;bupatiVisit=function(){if(SKIPBV)return;return bv.apply(this,arguments)}}
function trbCup(p){const L=p.userData.limbs,cup=new THREE.Group();add(CYL(.09,.05,.18,10),'#e3b23c',cup,0,.12,0,{edge:false});add(CYL(.03,.03,.1,6),'#e3b23c',cup,0,0,0,{edge:false});box(cup,.14,.05,.14,'#3a3532',0,-.08,0,{edge:false});
  cup.position.set(.2,1.32,0);L.body.add(cup);L.aL.rotation.x=L.aR.rotation.x=-2.9;L.aL.rotation.z=-.25;L.aR.rotation.z=.25}
arakJuara=function(W,ft){try{betSettle(W)}catch(e){console.error(e)}try{juaraFoto(W,ft)}catch(e){console.error(e);if(TURN)TURN=null}};
/* 1. foto bersama Bupati di Lapangan Futsal */
function juaraFoto(W,ft){const at=(x,z)=>LW(ft,x,z),ppl=[],D=[];const hide=(FUT.pl||[]).filter(p=>p.visible);hide.forEach(p=>p.visible=false);
  const team=[],sup=[];
  for(let i=0;i<5;i++){const p=person({shirt:W.c,pants:'#f6f4ef',type:.7});if(i===0)trbCup(p);team.push(p)}
  for(let i=0;i<6;i++){const p=person(Math.random()<.8?{shirt:W.c}:{});if(i%2===0)flagOf(p,W.c);sup.push(p)}
  const bup=person({shirt:'#b5523b',pants:'#2b2420',type:.35});
  const rel=[0,1].map(()=>{const p=person({shirt:'#e8692c',pants:'#2f3a4a'});box(p.userData.limbs.body,.16,.06,.012,'#f6f4ef',0,.7,.077,{edge:false,cs:false});return p});
  const reps=['#6b8fc2','#2b2420','#c2412f','#3f8a5e','#7b5ea7'].map(c=>{const p=person({shirt:c,pants:'#3a3532',type:.55});box(p.userData.limbs.body,.16,.05,.012,'#f6f4ef',0,.7,.077,{edge:false,cs:false});return p});
  if(TURN)TURN.cap=team[0];
  log('🏆 '+W.tim+' merayakan juara di Lapangan Futsal. Bupati Haris turun ke lapangan untuk foto bersama.','ok');
  toast('📸','Foto juara bersama Bupati','Bupati Haris, wartawan, dan suporter '+W.tim+' berkumpul di Lapangan Futsal.','Lihat',()=>{const c=at(0,1);cam.follow=null;cam.t.set(c[0],0,c[1]);cam.dist=Math.min(cam.dist,18)});
  const lines=[];/* [orang, dari, ke, arah] */
  const gate=TRB_EXIT[2],entry=TRB_EXIT[0],mid=at(0,2.2);
  team.forEach((p,i)=>{const x=[0,-.7,.7,-1.4,1.4][i];lines.push([p,at(x*.3,-1.5),at(x,1.0),0])});
  sup.forEach((p,i)=>{const x=-2+i*.8;lines.push([p,at(ft.w/2+.6,-2+i*.8),at(x,.25),0])});
  lines.push([bup,gate,at(2.15,1.0),0]);rel.forEach((p,i)=>lines.push([p,gate,at(i?2.85:-2.15,i?.6:1.0),0]));
  reps.forEach((p,i)=>{const x=(i-2)*.8;lines.push([p,gate,at(x,3.6+Math.abs(i-2)*.25),Math.PI])});
  let arrived=0;const total=lines.length;
  lines.forEach(([p,from,to,face],k)=>{const ry=(ft.ry||0)+face;wait(k*.35,()=>{p.position.set(from[0],.04,from[1]);world.add(p);ppl.push(p);
    const via=from===gate?[[gate[0],gate[1]],TRB_EXIT[1],entry,mid]:[from,to];
    const step=i=>{if(i>=via.length-1){walkP(p,via[via.length-1],to,2.2,done);return}walkP(p,via[i],via[i+1],2.4,()=>step(i+1))};
    const done=()=>{p.rotation.y=ry;if(team.includes(p)||sup.includes(p))D.push({p,ph:Math.random()*6,mode:p===team[0]?'trophy':'cheer',amp:.12,on:true});if(++arrived===total)shoot()};
    if(from===gate)step(0);else walkP(p,from,to,2.2,done)})});
  danceLoop(D,80);let chant=0;const ct=tween(80,()=>{if(T>chant&&arrived<total+1){chant=T+2.4;const p=rpk(team.concat(sup));if(p.parent)bubble(p,rpk(['JUARAAA!',W.s+' JUARA!','Ole ole ole!','Juara kampung!']),1.6,'',1.6)}});
  function shoot(){arrived++;reps.forEach(r=>{try{withCamera(r)}catch(e){}});bup.userData.limbs.aR.rotation.x=-.9;bubble(bup,'Selamat '+W.tim+'! Kebanggaan '+W.n+'!',2.6,'',1.7);
    rel.forEach(r=>{const L=r.userData.limbs;L.aL.rotation.x=L.aR.rotation.x=-2.6});
    let n=0;const LN=['Senyum, Pak Bupati!','Pialanya diangkat!','Rapat dikit, satu lagi!','Lihat ke sini semua!'];
    const sh=()=>{if(n++>=10){publish();return}const r=reps[n%reps.length];if(r.parent){try{flashAt(r)}catch(e){}bubble(r,n%3===1?rpk(LN):'Cekrek!',.9,'',1.7)}wait(.8+Math.random()*.5,sh)};wait(1.2,sh)}
  function publish(){S.apprMod+=1;
    log('📰 Kabar Tanjung: "Bupati Haris Foto Bersama Juara '+W.tim+' di Lapangan Futsal". TVRI Tanjung, Radio Pesisir FM & Tanjung.id ikut menayangkan.','ok');
    try{const a=SACC.find(x=>x.k==='media');if(a)spost(a,'📸 Bupati Haris foto bersama '+W.tim+', juara turnamen futsal antar-kampung, di Lapangan Futsal. Selamat! #TanjungSari',{topic:'futsal',about:'pemerintah',sent:.4,tags:['TanjungSari']})}catch(e){}
    try{tourUndecor()}catch(e){console.error(e)}
    /* rombongan Bupati & media pulang lewat gerbang */
    wait(3,()=>{[bup,...rel,...reps].forEach((p,k)=>wait(k*.3,()=>{const L=p.userData.limbs;L.aL.rotation.z=L.aR.rotation.z=0;rest(p);
        walkP(p,[p.position.x,p.position.z],mid,2.2,()=>walkP(p,mid,entry,2.4,()=>walkP(p,entry,TRB_EXIT[1],2.4,()=>walkP(p,TRB_EXIT[1],gate,2.4,()=>world.remove(p)))))}));
      /* tim & suporter naik kendaraan di sisi selatan lapangan */
      let got=0;team.concat(sup).forEach((p,k)=>wait(k*.25,()=>{const d=D.find(x=>x.p===p);if(d)d.on=false;if(p!==team[0])rest(p);
        walkP(p,[p.position.x,p.position.z],mid,2.6,()=>walkP(p,mid,entry,2.6,()=>{world.remove(p);if(++got===team.length+sup.length){hide.forEach(q=>q.visible=true);juaraKonvoi(W,ft)}}))}))})}}
/* 2. konvoi keluar Sport Center menuju kampung juara */
/* konvoi berhenti BERANTRE di jalan (bukan menumpuk di satu titik) di belakang pesta yang digelar di tengah jalan depan kampung juara;
   kendaraan konvoi + penghalang pesta masuk PARKV → lalu lintas NPC ikut tertahan (macet) sampai pesta usai */
function juaraKonvoi(W,ft){const pt0=W.pt(),nP=nearestOnEdge(pt0[0],pt0[1]),pt=nP.e.pts[nP.i].slice(0,2),last=TRB_EXIT[TRB_EXIT.length-1],n0=nearestOnEdge(last[0],last[1]),s0=n0.e.pts[n0.i];let rt=route(s0[0],s0[1],pt[0],pt[1]);if(!rt||rt.length<2)rt=[s0,pt];
  const pts=TRB_EXIT.concat(rt),vs=[],fl=[];
  {VCOL=W.c;const pk=vehicle('pickup');VCOL=null;for(let k=0;k<4;k++){const p=person({shirt:W.c,pants:'#f6f4ef',type:.7});p.scale.setScalar(.9);p.position.set((k%2-.5)*.3,.47,-.6+Math.floor(k/2)*.3);p.rotation.y=Math.PI*(k%2);
      if(k===0)trbCup(p);else flagOf(p,W.c);pk.add(p);if(k){const L=p.userData.limbs;L.aL.rotation.x=-2.7}}fl.push(flagPole(pk,W.c,.38,.6,-.95,1.1));vs.push(pk);if(TURN)TURN.cap=pk}
  for(let k=0;k<4;k++){const m=motor();fl.push(flagPole(m,W.c,0,1.0,-.5));vs.push(m)}
  for(let k=0;k<2;k++){VCOL=k?W.c:rpk(['#f6f4ef','#2b2420','#c2412f']);const sd=vehicle('sedan');VCOL=null;fl.push(flagPole(sd,W.c,0,.86,-.2,.8));vs.push(sd)}
  log('Konvoi juara '+W.tim+' — pickup, motor & mobil berbendera — keluar dari Sport Center menuju '+W.n+'!','ok');
  toast('🏁','Konvoi juara '+W.tim,'Keluar lewat gerbang Sport Center, menuju '+W.n+'.','Ikuti',()=>{cam.follow=vs[0];cam.dist=Math.min(cam.dist,20)});
  /* titik berhenti tiap kendaraan: berbaris ke belakang sepanjang rute, mulai 2,6 satuan sebelum pusat pesta */
  const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const L=cum[cum.length-1];
  const potong=sEnd=>{sEnd=Math.max(1,sEnd);const out=[];for(let i=0;i<pts.length;i++){if(cum[i]<sEnd){out.push(pts[i]);continue}const a=pts[i-1]||pts[0],t=(sEnd-cum[i-1])/((cum[i]-cum[i-1])||1);out.push([a[0]+(pts[i][0]-a[0])*t,a[1]+(pts[i][1]-a[1])*t]);break}return out.length>1?out:[pts[0],pts[1]]};
  let antre=L-2.6;const stopS=vs.map(v=>{const l=v.userData.len||1.2,s=antre-l/2;antre-=l+.45;return s});
  /* penghalang tak terlihat di tengah jalan (pusat pesta): kendaraan NPC dari dua arah berhenti */
  const blk=new THREE.Object3D();{const e=nP.e.pts,a=e[Math.max(0,nP.i-1)],b=e[Math.min(e.length-1,nP.i+1)];blk.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1])}blk.userData.len=3.4;blk.userData.hw=1.4;blk.position.set(pt[0],.04,pt[1]);
  let done=0;vs.forEach((v,k)=>wait(k*1.5,()=>{v.position.set(pts[0][0],.04,pts[0][1]);world.add(v);mover(v,potong(stopS[k]),3.4,.6,()=>{PARKV.add(v);bubble(v,rpk(['Tin tin!','JUARA!','Ole ole!']),1.6,'',1.6);if(++done===1){world.add(blk);PARKV.add(blk);juaraPesta(W,pt,vs)}})}));
  let hk=0;tween(150,()=>{fl.forEach((f,k)=>f.rotation.x=Math.sin(T*6+k)*.25);if(T>hk){hk=T+2.6;const v=rpk(vs);if(v.parent)bubble(v,rpk(['Tin tin tin!','JUARA!',W.s+'!','Ole ole ole!']),1.4,'',1.7)}},()=>{vs.forEach(v=>{PARKV.delete(v);world.remove(v)});PARKV.delete(blk);world.remove(blk)})}
/* 3. pesta + kembang api di kampung (tanpa kunjungan Bupati) */
function juaraPesta(W,pt,vs){const grp=[],D=[];
  for(let i=0;i<9;i++){const pl=i<5,p=person({shirt:W.c,pants:pl?'#f6f4ef':undefined,type:pl?.7:undefined});if(i===0)trbCup(p);else if(i>=5&&i%2)flagOf(p,W.c);
    const a=i/9*6.28,r=i?1+Math.random()*.8:0;p.position.set(pt[0]+Math.cos(a)*r,.04,pt[1]+Math.sin(a)*r);p.rotation.y=Math.atan2(pt[0]-p.position.x,pt[1]-p.position.z)||0;world.add(p);grp.push(p);
    D.push({p,ph:Math.random()*6,mode:i===0?'trophy':'cheer',amp:.14,on:true})}
  /* pickup kosong: pemain sudah turun */
  if(vs[0])vs[0].children.filter(c=>c.userData&&c.userData.limbs).forEach(c=>c.visible=false);
  SKIPBV=true;try{pesta(W,pt,grp,D)}finally{wait(10,()=>SKIPBV=false)}
  /* kembang api tambahan, lebih rapat */
  let fw=0;tween(60,()=>{if(T>fw){fw=T+1.6+Math.random();try{burst(pt[0]+(Math.random()-.5)*6,6+Math.random()*2.5,pt[1]+(Math.random()-.5)*6)}catch(e){}}})}
