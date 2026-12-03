/* Mafia: Kota Kecil — Kebijakan kota yang dianimasikan: parkir liar, jam malam hiburan, pasar malam,
   subsidi pasar murah, kerja bakti sosial (vandalisme & sampah), CCTV di lampu merah; plus panel pajak daerah. */
const pers=(shirt,type)=>person({shirt,pants:'#2f2a26',type});
const vest=p=>{box(p.userData.limbs.body,.32,.3,.24,'#ff8a1a',0,.48,0,{edge:false,cs:false});return p};
function staffWalk(list,from,to,sp,done){let n=list.length;list.forEach((p,i)=>walkP(p,[from[0]+(i%3-1)*.6,from[1]+Math.floor(i/3)*.6],[to[0]+(i%3-1)*.7,to[1]+Math.floor(i/3)*.7],sp,()=>{if(--n===0&&done)done()}))}
const again=(k,d)=>S.queue.push({d:S.day+d,f(){done.delete(k)}});

/* ---------- 1. PARKIR LIAR ---------- */
const PLIAR=[];
/* batch6: kluster motor parkir liar (motor berpengendara + jukir rompi oranye) dihapus; kebijakan Tertibkan Parkir tetap jalan tanpa properti */
function parkirInit(){return;['Pasar Sembako Sukamaju','Terminal Bus','Minimarket 24 Jam','Kafetaria Gemerlap'].forEach(nm=>{const b=named[nm];if(!b)return;
  const f=b.ry||0,J=frontOf(b,1.8,2.3),j=vest(pers('#3a3532'));j.position.set(J[0],.04,J[1]);j.rotation.y=f;world.add(j);
  const bikes=[-1.4,-.7,0,.7].map(lx=>{const m=motor(),P=frontOf(b,lx-.3,1.7);m.position.set(P[0],.04,P[1]);m.rotation.y=f+Math.PI/2;world.add(m);return m});
  PLIAR.push({b,j,bikes})})}
function parkirTalk(){if(!S.flags.parkirTertib&&PLIAR.length){const q=PLIAR[Math.floor(Math.random()*PLIAR.length)];if(q.j.parent)bubble(q.j,pick(['Priiit! Parkir dua ribu!','Kiri, kiri, terus!','Aman, Bos, saya jagain','Bayar dulu, Mas!']),2.4,'',1.4)}wait(9+Math.random()*8,parkirTalk)}
function tertibParkir(){S.flags.parkirTertib=1;S.apprMod+=2;S.mafiaRel-=8;const kb=named['Kantor Bupati'],pol=named['Polres Tanjung Sari'],st=kb?frontOf(kb,0,1.5):[0,0],sp=pol?frontOf(pol,0,1.2):st;
  log('Dishub dan polisi menertibkan parkir liar di pasar, terminal, minimarket, dan kafetaria. Parkir resmi dipasang.','ok');
  toast('🅿️','Tertibkan parkir liar','Petugas Dishub dan polisi bergerak ke titik-titik parkir liar.','Lihat',()=>{const q=PLIAR[0];if(q){cam.follow=null;cam.t.set(q.b.x,0,q.b.z)}});
  PLIAR.forEach((q,i)=>{const d=pers('#2f5fa8'),p=pers('#7a6a45'),T=frontOf(q.b,1.2,2.6);
    wait(i*1.2,()=>{walkP(p,sp,[T[0]+.6,T[1]],4,()=>{});walkP(d,st,T,3.6,()=>{face(d,q.j.position.x,q.j.position.z);bubble(d,'Parkir liar ditertibkan!',2,'bad',1.5);
      if(q.j.parent){bubble(q.j,'Waduh, kabur!',1.4,'bad',1.4);walkP(q.j,[q.j.position.x,q.j.position.z],[q.j.position.x+(Math.random()-.5)*24,q.j.position.z+16],4.2,()=>world.remove(q.j))}
      q.bikes.forEach((m,k)=>wait(.6+k*.5,()=>{const s0=[m.position.x,m.position.z];mover(m,[s0,[s0[0]+(Math.random()-.5)*10,s0[1]+12]],3,0,()=>world.remove(m))}));
      wait(2.5,()=>{const g=new THREE.Group(),P=frontOf(q.b,2.6,2.4);g.position.set(P[0],0,P[1]);g.rotation.y=q.b.ry||0;add(CYL(.035,.035,1.5,6),'#8f8b84',g,0,.75,0,{edge:false});
        const m=new THREE.Mesh(new THREE.PlaneGeometry(.7,.45),new THREE.MeshBasicMaterial({map:signTex('P RESMI','#2f5fa8','#ffffff'),side:THREE.DoubleSide}));m.position.y=1.5;g.add(m);world.add(g);
        walkP(d,[d.position.x,d.position.z],st,3.4,()=>world.remove(d));walkP(p,[p.position.x,p.position.z],sp,3.6,()=>world.remove(p))})})})})}

/* ---------- 2. JAM MALAM HIBURAN ---------- */
const HIBK=['club','karaoke','pijat','cafeK'];
function jamMalam(){S.flags.jamMalam=1;S.apprMod+=2;S.mafiaRel-=10;
  VIS.forEach(V=>{if(HIBK.includes(V.b.kind)){const w=V.c.when;V.c.when=()=>(!w||w())&&!(HOUR>=0&&HOUR<4)}});
  log('Jam malam hiburan berlaku: club, karaoke, dan panti pijat wajib tutup jam 00.00–04.00. Polisi akan patroli tiap malam.','ok')}
function jamMalamLoop(){if(S.flags.jamMalam&&HOUR>=0&&HOUR<1&&S.jmNight!==S.cal){S.jmNight=S.cal;const pol=named['Polres Tanjung Sari'];
    B.filter(b=>HIBK.includes(b.kind)&&b.g&&b.g.parent).forEach((b,i)=>wait(i*2,()=>{if(pol)callVehicle('polisi',b.x,b.z,pol,()=>bubble(b.g,'Jam malam! Tutup!',2.5,'bad',b.top+.6))}));
    log('Tengah malam: polisi patroli menutup tempat hiburan sesuai jam malam.','hot')}wait(3,jamMalamLoop)}

/* ---------- 3. PASAR MALAM ---------- */
const PM={until:-1,stalls:[],ppl:[],on:false};
const pmActive=()=>S.cal<=PM.until&&PM.stalls.length>0;
function stall(x,z,ry){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;const col=pick(['#c2412f','#3f7fb5','#e3b23c','#3f8a5e','#8a5cc2']);
  for(const[sx,sz]of[[-.6,-.45],[.6,-.45],[-.6,.45],[.6,.45]])add(CYL(.03,.03,1.4,5),'#6d5a48',g,sx,.7,sz,{edge:false,cs:false});
  box(g,1.4,.08,1.1,col,0,1.4,0,{edge:false});box(g,1.2,.06,.5,'#d9c39a',0,.75,.25,{edge:false,cs:false});box(g,1.2,.7,.06,'#8c5a3c',0,.05,.5,{edge:false,cs:false});
  for(let i=0;i<5;i++){const m=new THREE.Mesh(SPHL,new THREE.MeshBasicMaterial({color:['#ffd34f','#ff6f61','#7fd3ff','#9be37a','#ff9ad5'][i]}));m.position.set(-.6+i*.3,1.35,.56);m.scale.setScalar(.6);g.add(m)}
  const v=person();v.position.set(0,.04,-.15);g.add(v);world.add(g);return g}
function pasarMalam(){const kb=named['Kantor Bupati'],dp=named['Gedung DPRD'],ms=B.find(b=>b.kind==='masjid');PM.until=S.cal+2;S.kas-=2;S.apprMod+=4;
  const pts=[];for(let i=0;i<6;i++){const a=i/6*Math.PI*2+.3,r=3.6;pts.push([RC[0]+Math.cos(a)*r,RC[1]+Math.sin(a)*r,-a+Math.PI/2])}
  for(const b of[kb,dp])if(b)for(const lx of[-2.2,2.2]){const P=frontOf(b,lx,2.4);pts.push([P[0],P[1],(b.ry||0)+Math.PI])}
  if(ms)for(const lx of[-1,1]){const f=ms.ry||0,P=[ms.x+Math.cos(f)*lx*(ms.w/2+1.4),ms.z-Math.sin(f)*lx*(ms.w/2+1.4)];pts.push([P[0],P[1],f])}
  PM.stalls=pts.map(([x,z,ry])=>stall(x,z,ry));
  for(let i=0;i<16;i++){const p=person();const s0=PM.stalls[Math.floor(Math.random()*PM.stalls.length)].position;p.position.set(s0.x+(Math.random()-.5)*2,.04,s0.z+1.2);world.add(p);PM.ppl.push(p)}
  const roam=p=>{if(!pmActive()||!p.parent)return;const t=PM.stalls[Math.floor(Math.random()*PM.stalls.length)],f=t.rotation.y,T=[t.position.x+Math.sin(f)*1.3+(Math.random()-.5)*.6,t.position.z+Math.cos(f)*1.3+(Math.random()-.5)*.6];
    walkP(p,[p.position.x,p.position.z],T,1.4,()=>{face(p,t.position.x,t.position.z);if(Math.random()<.3)bubble(p,pick(['Sate satu porsi!','Wah ramai!','Naik komidi yuk','Harumanis dua']),2,'',1.4);wait(3+Math.random()*6,()=>roam(p))})};
  PM.ppl.forEach((p,i)=>wait(i*.4,()=>roam(p)));
  log('Pasar malam dibuka 2 malam di sekitar alun-alun, depan Kantor Bupati, DPRD, dan samping masjid. Pedagang kecil dapat tempat usaha.','ok');
  toast('🎡','Pasar malam dibuka','Pedagang berjualan di sekitar alun-alun selama 2 malam.','Lihat',()=>{cam.follow=null;cam.t.set(RC[0],0,RC[1]);cam.dist=Math.min(cam.dist,30)})}
function pasarMalamLoop(){if(PM.stalls.length){if(S.cal>PM.until){PM.stalls.forEach(g=>world.remove(g));PM.ppl.forEach(p=>world.remove(p));PM.stalls=[];PM.ppl=[];log('Pasar malam selesai. Alun-alun kembali sepi.')}
  }wait(4,pasarMalamLoop)}

/* ---------- 4. SUBSIDI PASAR MURAH ---------- */
function pasarMurah(){const kb=named['Kantor Bupati'];if(!kb)return;S.kas-=5;S.apprMod+=3;const f=kb.ry||0,TP=frontOf(kb,2.6,3.2),T0=frontOf(kb,0,2.2);
  const tr=vehicle('truk'),gate=named['Pos Gerbang Kota']||named['Terminal Bus']||kb,s=nearestOnEdge(gate.x,gate.z).e.pts[nearestOnEdge(gate.x,gate.z).i],t=nearestOnEdge(TP[0],TP[1]);let P=route(s[0],s[1],t.e.pts[t.i][0],t.e.pts[t.i][1]);if(P.length<2)P=[s,TP];
  tr.position.set(P[0][0],.04,P[0][1]);world.add(tr);bubble(tr,'Sembako murah',2,'',2.2);
  const tbl=new THREE.Group();tbl.position.set(T0[0],0,T0[1]);tbl.rotation.y=f;box(tbl,2,.7,.5,'#e9e4d8',0,0,0);const m=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.35),new THREE.MeshBasicMaterial({map:signTex('PASAR MURAH','#c2412f','#ffffff'),side:THREE.DoubleSide}));m.position.set(0,.45,.26);tbl.add(m);
  for(let i=0;i<6;i++)box(tbl,.22,.18,.18,i%2?'#d9c39a':'#f3e2c7',-.75+i*.3,.7,0,{edge:false,cs:false});world.add(tbl);
  const st=[-.6,.6].map(lx=>{const p=pers('#8a5a2e');const Q=frontOf(kb,lx,1.7);p.position.set(Q[0],.04,Q[1]);p.rotation.y=f;world.add(p);return p});
  log('Subsidi pasar murah: truk sembako tiba di Kantor Bupati. Warga antre beras dan minyak harga murah.','ok');
  toast('🛒','Subsidi pasar murah','Warga antre sembako murah di depan Kantor Bupati.','Lihat',()=>{cam.follow=null;cam.t.set(kb.x,0,kb.z)});
  mover(tr,P,8,.6,()=>{PARKV.add(tr);let k=0;const N=10,Q=i=>frontOf(kb,0,2.9+i*.65),serve=()=>{if(k>=N){wait(3,()=>{PARKV.delete(tr);mover(tr,P.slice().reverse(),8,.6,()=>world.remove(tr));world.remove(tbl);st.forEach(p=>world.remove(p))});return}
      const p=person(),S0=Q(N+2);walkP(p,[S0[0]+(Math.random()-.5)*4,S0[1]+3],Q(0),2.4,()=>{face(p,kb.x,kb.z);bubble(st[k%2],'Beras 5 kilo, 50 ribu',1.4,'',1.5);
        wait(1.4,()=>{box(p.userData.limbs.body,.3,.22,.2,'#d9c39a',0,.55,.2,{edge:false,cs:false});bubble(p,pick(['Murah banget!','Terima kasih!','Lumayan, Bu']),1.4,'ok',1.4);
          const A=frontOf(kb,(Math.random()-.5)*10,12);walkP(p,[p.position.x,p.position.z],A,2.6,()=>world.remove(p));k++;wait(.6,serve)})})};serve()});
  again('pasarMurah',6)}

/* ---------- 5. KERJA BAKTI: vandalisme & sampah oleh NPC ---------- */
const MESS=[];
function trashPile(x,z){const g=new THREE.Group();g.position.set(x,0,z);for(let i=0;i<5;i++){const c=pick(['#2b2420','#3a3532','#5d5a55','#c9c4ba','#d23b2e']);add(SPH(.12+Math.random()*.08,8),c,g,(Math.random()-.5)*.6,.1,(Math.random()-.5)*.5,{edge:false,cs:false})}
  for(let i=0;i<3;i++)box(g,.14,.05,.1,pick(['#f6f4ef','#e3b23c','#3f7fb5']),(Math.random()-.5)*.9,0,(Math.random()-.5)*.8,{ry:Math.random()*3,edge:false,cs:false});world.add(g);return g}
function vandalDay(){if(MESS.length>=8||Math.random()<.4)return;const H=B.filter(b=>['men','kum','umkm','deret','warnet'].includes(b.kind)&&b.g&&b.g.parent);if(!H.length)return;
  const b=H[Math.floor(Math.random()*H.length)],v=pers(pick(['#2b2420','#5d5a55','#6b4a6e'])),F=frontOf(b,(Math.random()-.5)*1.2,1.2),S0=frontOf(b,6,8),trash=Math.random()<.55;
  walkP(v,S0,F,2.6,()=>{face(v,b.x,b.z);if(trash){bubble(v,'Buang aja di sini…',1.6,'',1.4);const t=trashPile(F[0],F[1]);MESS.push({type:'sampah',obj:t,parent:world,at:F})}
    else{const L=v.userData.limbs;L.aR.rotation.x=-1.5;bubble(v,'Sssst…',1.6,'',1.4);const m=sprayDecal(b.g,pick(['SAMPAH!','XXX','BOLOS','GENG GANG']),pick(['#e8312f','#ffd34f','#ff4f9a']),1.6,.6,[(Math.random()-.5)*.8,1,b.d/2+.05],[0,0,0]);MESS.push({type:'coretan',obj:m,parent:b.g,at:F})}
    wait(2,()=>walkP(v,[v.position.x,v.position.z],S0,3,()=>world.remove(v)))})}
/* pikap putih model lama untuk kerja bakti: kap bulat, spatbor melengkung, bak belakang tempat petugas jongkok pegang sapu */
function pickupPutih(){const g=new THREE.Group();g.userData.wheels=[];g.userData.len=2.7;g.userData.hw=.52;const W='#f2f0ea',W2='#e2dfd7',DK='#3a3532',GL='#3e5566',NI={edge:false,cs:false};
  box(g,.9,.16,2.5,DK,0,.2,0,{edge:false});box(g,.98,.06,1.22,'#cfcac0',0,.42,-.62);for(const sx of[-1,1])box(g,.06,.3,1.22,W,sx*.47,.46,-.62);box(g,.98,.3,.06,W,0,.46,-1.23);box(g,.98,.34,.06,W,0,.46,-.02);
  for(const sx of[-1,1])box(g,.99,.03,.03,'#8a8580',0,.76,-1.23,NI);
  box(g,.9,.5,.72,W,0,.44,.37);box(g,.84,.08,.66,W2,0,.94,.37);box(g,.8,.27,.02,GL,0,.6,.735,NI);for(const sx of[-1,1])box(g,.02,.24,.42,GL,sx*.455,.62,.36,NI);box(g,.02,.03,.12,DK,.46,.55,.25,NI);
  box(g,.8,.3,.62,W,0,.38,1.04);add(CYL(.3,.3,.8,12),W,g,0,.48,1.3,{rz:Math.PI/2,edge:false});box(g,.8,.2,.25,W,0,.32,1.3,{edge:false});
  for(const sx of[-1,1])for(const z of[.95,-.75]){add(CYL(.26,.26,.2,12),W2,g,sx*.47,.36,z,{rz:Math.PI/2,edge:false});box(g,.2,.12,.5,W2,sx*.47,.24,z,{edge:false})}
  box(g,.56,.22,.03,'#9a958c',0,.34,1.58,{edge:false});for(let k=0;k<4;k++)box(g,.56,.02,.035,'#d9d6cf',0,.37+k*.05,1.59,NI);for(const sx of[-1,1])glowBox(g,.1,.1,.03,'#fff1b8',sx*.3,.46,1.58);
  box(g,1.0,.07,.08,'#9a958c',0,.24,1.66,{edge:false});box(g,1.0,.07,.08,'#9a958c',0,.24,-1.3,{edge:false});for(const sx of[-1,1])glowBox(g,.06,.06,.02,'#d23b2e',sx*.42,.5,-1.27);
  for(const sx of[-1,1])box(g,.12,.04,.6,DK,sx*.47,.25,.1,{edge:false});
  for(const sx of[-1,1]){wheel(g,sx*.45,.95,.19,.14);wheel(g,sx*.45,-.75,.19,.14)}vehStyle(g,3);return g}
function kerjaBakti(){if(!MESS.length){log('Kota sudah bersih. Kerja bakti ditunda.');done.delete('bakti');return}S.kas-=1;const kb=named['Kantor Bupati']||B[0],st=frontOf(kb,0,1.6);
  const rp0=(x,z)=>{const n=nearestOnEdge(x,z);return n.e.pts[n.i].slice()},home=rp0(st[0],st[1]),tr=pickupPutih();tr.position.set(home[0],.04,home[1]);world.add(tr);
  const SEAT=[[-.24,-.4],[.24,-.4],[-.24,-.88],[.24,-.88]];
  const crew=[0,1,2,3].map(()=>{const p=pers('#3f8a5e');add(CYL(.02,.02,.9,5),'#8c5a3c',p.userData.limbs.aR,0,-.4,.1,{rx:.3,edge:false,cs:false});box(p.userData.limbs.aR,.22,.08,.05,'#c9a46b',0,-.86,.22,{edge:false,cs:false});return p});
  const board=()=>crew.forEach((p,k)=>{if(p.parent)p.parent.remove(p);rest(p);tr.add(p);p.position.set(SEAT[k][0],.36,SEAT[k][1]);p.rotation.set(0,k%2?-1.2:1.2,0);crouch(p);const L=p.userData.limbs;L.aR.rotation.x=-1.1});
  const off=(cb)=>{const f=tr.rotation.y,cx=Math.cos(f),cz=-Math.sin(f);crew.forEach((p,k)=>{tr.remove(p);rest(p);p.rotation.set(0,0,0);const L=p.userData.limbs;L.body.rotation.x=0;L.lL.rotation.z=L.lR.rotation.z=0;
      p.position.set(tr.position.x+cx*.85+(k-1.5)*.15,.04,tr.position.z+cz*.85+(k%2)*.3);world.add(p)});cb()};
  board();
  log('Kerja bakti sosial: petugas dan warga diangkut pikap putih, membersihkan '+MESS.length+' titik sampah dan coretan di kota.','ok');toast('🧹','Kerja bakti sosial','Petugas membersihkan sampah dan coretan di '+MESS.length+' titik.','Lihat',()=>{cam.follow=tr});
  const drive=(to,cb)=>{const a=[tr.position.x,tr.position.z],r=route(a[0],a[1],to[0],to[1]);mover(tr,[a,...r,to],2.6,.55,cb)};
  const todo=MESS.splice(0);let i=0;const next=()=>{const q=todo[i++];if(!q){S.apprMod+=3;log('Kerja bakti selesai. Kota bersih lagi.','ok');drive(home,()=>{crew.forEach(p=>tr.remove(p));world.remove(tr)});return}
    const dst=rp0(q.at[0],q.at[1]);drive(dst,()=>off(()=>{const from=[crew[0].position.x,crew[0].position.z];bubble(crew[0],rpk(['Ayo turun, kerja!','Bawa sapunya!','Gas, bersih-bersih!']),1.6,'',1.5);
      staffWalk(crew,from,q.at,2.2,()=>{crew.forEach((p,k)=>{const L=p.userData.limbs;tween(2.2,()=>{L.aR.rotation.x=-.6+Math.sin(T*10+k)*.5})});bubble(crew[0],q.type==='sampah'?'Angkut sampahnya!':'Cat ulang temboknya!',1.6,'',1.5);
        wait(2.4,()=>{q.parent.remove(q.obj);staffWalk(crew,q.at,[tr.position.x,tr.position.z],2.2,()=>{board();next()})})})}))};next();again('bakti',4)}

/* ---------- 6. CCTV DI LAMPU MERAH ---------- */
if(!S.cctv)S.cctv=[];const CCTVM={};
function tlSpots(){return Object.keys(TL).map(nk=>{const n=ND[nk];if(!n)return null;let bn=null,bd=1e9;for(const b of B){if(!b.g||!b.g.parent||['pkl','lapak','billboard','park'].includes(b.kind))continue;const d=Math.hypot(b.x-n[0],b.z-n[1]);if(d<bd){bd=d;bn=b}}
  const ap=TL[nk].app[0];return{nk,n,pole:ap?ap.p:n,nm:'Simpang '+(bn?bn.name:nk)}}).filter(Boolean)}
const CCTVC=.4;
function cctvModal(){const L=tlSpots(),has=new Set(S.cctv.map(c=>c.nk));
  showModal(`<h2>Pasang CCTV</h2><p>Pilih persimpangan lampu merah. Biaya ${mil(CCTVC)} per titik. Tiap CCTV membuat kecurigaan polisi ke pelaku kejahatan naik lebih cepat.</p>
   <div style="max-height:46vh;overflow:auto;display:flex;flex-direction:column;gap:4px">${L.map(s=>`<label style="display:flex;gap:8px;align-items:center;padding:4px 6px;border:1.5px dashed #cdbfa8;border-radius:8px"><input type="checkbox" value="${s.nk}" ${has.has(s.nk)?'checked disabled':''}> <span>${s.nm}${has.has(s.nk)?' · sudah terpasang':''}</span></label>`).join('')}</div>
   <div class="opts"><button class="main" type="button" id="cc">Pasang CCTV</button><button type="button" id="cx">Batal</button></div>`,
  ()=>{$('#cx').onclick=()=>{hideModal();done.delete('cctv')};$('#cc').onclick=()=>{const sel=[...mbox.querySelectorAll('input:checked:not(:disabled)')].map(x=>x.value);hideModal();done.delete('cctv');
    if(!sel.length)return;const cost=sel.length*CCTVC;if(S.kas<cost){log('Kas kurang untuk '+sel.length+' CCTV.','hot');return}S.kas-=cost;installCCTV(sel.map(nk=>L.find(s=>s.nk===nk)))}})}
function camMesh(x,z){const g=new THREE.Group();g.position.set(x,2.55,z);box(g,.08,.08,.32,'#3a3532',0,0,0,{edge:false,cs:false});box(g,.16,.13,.26,'#f6f4ef',0,-.06,.12,{edge:false,cs:false});
  add(CYL(.045,.045,.04,10),'#1d1b1a',g,0,0,.26,{rx:Math.PI/2,edge:false,cs:false});const led=glowBox(g,.03,.03,.03,'#ff3b30',.05,.05,.2);g.userData.led=led;world.add(g);return g}
function installCCTV(list){const kb=named['Kantor Bupati'],st=kb?frontOf(kb,0,1.6):[0,0];log('Teknisi elektronik memasang '+list.length+' CCTV di lampu merah.','ok');
  toast('📹','Pasang CCTV','Teknisi bergerak ke '+list.length+' persimpangan.','Lihat',()=>{const s=list[0];cam.follow=null;cam.t.set(s.pole[0],0,s.pole[1])});
  list.forEach((s,i)=>{const t=person({type:.45,shirt:'#f6f4ef',pants:'#2f5fa8'});wait(i*1.5,()=>walkP(t,st,[s.pole[0]+.5,s.pole[1]+.3],3.6,()=>{face(t,s.pole[0],s.pole[1]);const lad=new THREE.Group();lad.position.set(s.pole[0]+.25,0,s.pole[1]+.15);
      for(const sx of[-.12,.12])add(CYL(.02,.02,2.4,5),'#c9c4ba',lad,sx,1.2,0,{edge:false,cs:false});for(let k=0;k<6;k++)box(lad,.24,.02,.03,'#c9c4ba',0,.3+k*.38,0,{edge:false,cs:false});world.add(lad);
      tween(1.5,k=>t.position.y=.04+k*1.2,()=>{bubble(t,'Pasang kamera…',1.6,'',1.5);wait(2,()=>{CCTVM[s.nk]=camMesh(s.pole[0],s.pole[1]);S.cctv.push({nk:s.nk,p:s.pole});tween(1,k=>t.position.y=1.24-k*1.2,()=>{world.remove(lad);walkP(t,[t.position.x,t.position.z],st,3.4,()=>world.remove(t))});render()})})}))})}
{const cg=curiga;curiga=function(n,why){if(n>0&&S.cctv&&S.cctv.length)n*=1+.15*S.cctv.length;return cg(n,why)}}
/* preman bisa disuruh bos mafia merusak CCTV */
JOBN.cctv=['Rusak CCTV di lampu merah',5];
function jobCctv(){const c=S.cctv[Math.floor(Math.random()*S.cctv.length)];if(!c){log('Bos: "CCTV-nya sudah tidak ada."');JOB=null;return}
  meetBoss(['Kamera polisi di lampu merah itu mengganggu bisnis.','Rusak. Malam ini.'],()=>meGo(c.p[0]+.6,c.p[1]+.4,()=>{if(!me.o)return;face(me.o,c.p[0],c.p[1]);me.busy=1;const L=me.o.userData.limbs;
    tween(1.6,()=>{if(L)L.aR.rotation.x=-2+Math.sin(T*18)*.8},()=>{bubble(me.o,'PRAK!',1.4,'bad',1.8);if(CCTVM[c.nk])world.remove(CCTVM[c.nk]);delete CCTVM[c.nk];S.cctv.splice(S.cctv.indexOf(c),1);me.busy=0;log('CCTV di lampu merah dirusak. Rekamannya terputus.','hot');curiga(8);report(5,'CCTV beres. Lapor ke Bos.')})}))}

/* ---------- 7. PANEL PAJAK DAERAH ---------- */
const TAXL=[[.75,'Rendah'],[1,'Normal'],[1.3,'Tinggi'],[1.6,'Sangat tinggi']],TAXW={pbbw:.8,pbbe:.15,pasar:.4,pkl:.4,resto:.25,hibur:.15,hotel:.1,usaha:.4,pabrik:.2,parkir:.3,reklame:.05,bbm:.3,galian:.05,pelabuhan:.1,olahraga:.1};
function taxModal(){if(!S.tax)S.tax={};const I=kasIncome();
  const rows=INCOME.map(it=>{const n=it.fix!==undefined?null:B.filter(b=>it.k.includes(b.kind)&&b.g&&b.g.parent&&!b.gone&&b.status!=='Disegel'&&b.status!=='Tutup').length;const v=it.fix!==undefined?it.fix:n*it.v*taxMul(it.id)*flagMul(it.id),m=taxMul(it.id);
    return`<div style="display:grid;grid-template-columns:1fr auto;gap:2px 10px;padding:6px 0;border-bottom:1px dashed #d8ccb8"><span><b>${it.n}</b><br><small style="color:var(--soft)">${n===null?'Tetap dari pusat':n+' objek'}${it.id==='parkir'?(S.flags.parkirTertib?' · parkir tertib':' · bocor ke parkir liar'):''}${it.id==='hibur'&&S.flags.jamMalam?' · jam malam':''}</small></span><b style="white-space:nowrap">+${mil(v)}</b>
      ${it.fix!==undefined?'':`<span style="grid-column:1/3;display:flex;gap:4px;flex-wrap:wrap">${TAXL.map(([k,l])=>`<button type="button" data-t="${it.id}" data-v="${k}" class="${Math.abs(m-k)<.01?'on':''}" style="padding:2px 8px;font-size:11.5px">${l}</button>`).join('')}</span>`}</div>`}).join('');
  showModal(`<h2>Pendapatan & Pajak Daerah</h2><p>Kas sekarang <b>${mil(S.kas)}</b> · total pemasukan <b>${mil(I.tot)}/hari</b>. Tarif tinggi menambah kas, tapi warga dan pelaku usaha protes; tarif rendah sebaliknya.</p>
   <div style="max-height:56vh;overflow:auto">${rows}</div><div class="opts"><button type="button" id="cx">Tutup</button></div>`,
  ()=>{$('#cx').onclick=hideModal;mbox.querySelectorAll('[data-t]').forEach(x=>x.onclick=()=>{S.tax[x.dataset.t]=+x.dataset.v;const it=INCOME.find(q=>q.id===x.dataset.t),l=TAXL.find(q=>q[0]===+x.dataset.v)[1];log('Tarif '+it.n+' diubah jadi '+l+'.','ok');render();taxModal()})})}
function taxDay(){if(!S.tax)return;for(const id in S.tax){const m=S.tax[id],w=TAXW[id]||.1;S.apprMod-=(m-1)*w*.6;
  if(m>=1.6&&Math.random()<.12){const it=INCOME.find(q=>q.id===id),c=it&&it.k?B.filter(b=>it.k.includes(b.kind)&&b.g&&b.g.parent&&b.status!=='Tutup'&&b.owner!=='Kamu'):[];if(c.length){const b=c[Math.floor(Math.random()*c.length)];b.status='Tutup';log(b.name+' tutup karena tidak kuat bayar pajak '+it.n.toLowerCase()+'.','hot');bubble(b.g,'TUTUP',3,'bad',b.top+.6)}}
  else if(m>=1.3&&Math.random()<.15){const it=INCOME.find(q=>q.id===id);if(it)log('Pelaku usaha protes tarif '+it.n.toLowerCase()+' yang dinilai terlalu tinggi.','hot')}}}

/* tombol pajak di bawah kitab (khusus Pemerintah) */
{const b=document.createElement('button');b.id='pajakB';b.className='ico';b.type='button';b.title='Pendapatan & pajak daerah';b.setAttribute('aria-label','Pendapatan & pajak daerah');
  b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="9" cy="6" rx="6" ry="3"/><path d="M3 6v4c0 1.7 2.7 3 6 3s6-1.3 6-3V6"/><path d="M3 10v4c0 1.7 2.7 3 6 3"/><path d="M15 13.5c3.3 0 6 1.3 6 3s-2.7 3-6 3-6-1.3-6-3 2.7-3 6-3z"/><path d="M9 16.5v1c0 1.7 2.7 3 6 3s6-1.3 6-3v-1"/></svg>';
  b.onclick=()=>{if(S.role==='pemerintah')taxModal()};document.body.appendChild(b)}

/* daftarkan kebijakan baru ke kitab */
Object.assign(POL,{
  parkir:{n:'Tertibkan Parkir Liar',u:['Retribusi parkir naik (bocor 40% → bonus 40%)','Kepuasan +2'],r:['Jukir liar & preman jengkel'],t:['Dishub + polisi turun ke 4 titik parkir liar'],go(){tertibParkir()}},
  jamMalam:{n:'Jam Malam Hiburan',u:['Kota lebih aman','Kepuasan +2'],r:['Pajak hiburan −40%','Mafia jengkel'],t:['Club, karaoke, pijat tutup 00.00–04.00, polisi patroli tiap malam'],go(){jamMalam()}},
  pasarMalam:{n:'Pasar Malam di Alun-alun',u:['Kepuasan +4','Pedagang kecil dapat tempat','Retribusi +Rp 0,25 miliar/hari'],r:['Kas kota −Rp 2 miliar'],t:['2 malam: sekitar alun-alun, Kantor Bupati, DPRD, samping masjid'],can:()=>S.kas>=2||'Kas kurang',go(){pasarMalam();again('pasarMalam',10)}},
  pasarMurah:{n:'Subsidi Pasar Murah',u:['Kepuasan +3','Harga sembako terjangkau'],r:['Kas kota −Rp 5 miliar'],t:['Truk sembako di depan Kantor Bupati, warga antre'],can:()=>S.kas>=5||'Kas kurang',go(){pasarMurah()}},
  bakti:{n:'Kerja Bakti Sosial',u:['Sampah & coretan dibersihkan','Kepuasan +3'],r:['Kas kota −Rp 1 miliar'],get t(){return[MESS.length+' titik sampah/coretan di kota saat ini']},go(){kerjaBakti()}},
  cctv:{n:'Pasang CCTV',u:['Kecurigaan polisi ke penjahat naik lebih cepat'],r:['Rp 0,4 miliar per titik','Bisa dirusak preman suruhan mafia'],get t(){return[(S.cctv?S.cctv.length:0)+' CCTV terpasang · pilih titik lampu merah']},go(){cctvModal()}}
});

/* jalankan loop & hook harian */
{const lg=loadGame;loadGame=function(){const r=lg();if(r){Object.values(CCTVM).forEach(m=>world.remove(m));for(const k in CCTVM)delete CCTVM[k];(S.cctv||[]).forEach(c=>CCTVM[c.nk]=camMesh(c.p[0],c.p[1]));if(S.flags.parkirTertib)PLIAR.forEach(q=>{world.remove(q.j);q.bikes.forEach(m=>world.remove(m))});if(S.flags.jamMalam)jamMalam()}return r}}
setTimeout(()=>{parkirInit();parkirTalk();jamMalamLoop();pasarMalamLoop()},0);
{const cd=cityDay;cityDay=function(){cd();vandalDay();if(MESS.length)S.apprMod-=.12*MESS.length;taxDay()}}
