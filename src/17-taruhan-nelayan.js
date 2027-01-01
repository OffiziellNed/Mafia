/* Mafia: Kota Kecil — Taruhan juara turnamen futsal antar-mafia, Turnamen Mancing */

/* ===================== 1. TARUHAN JUARA FUTSAL (antar bos mafia) ===================== */
let BET=null;
{const t0=turnamen;turnamen=function(){const was=TURN;t0.apply(this,arguments);if(!was&&TURN)try{betOpen()}catch(e){console.error(e)}}}
{const a0=arakJuara;arakJuara=function(W,ft){try{betSettle(W)}catch(e){console.error(e)}return a0.apply(this,arguments)}}
function betOpen(){const bs=bossesInit().filter(b=>!b.out),st=[10,15,20,25,30,40,50];
  BET={pool:bs.map(b=>({who:b.nm,fam:b.fam,team:rpk(KAMP).id,amt:rpk(st)})),me:null,open:true};
  wait(50,()=>{if(BET&&BET.open){BET.open=false;if((S.role==='mafia'||S.role==='preman')&&!BET.me)log('Taruhan juara futsal ditutup. Kamu tidak ikut pasang.')}});
  if(S.role==='preman')toast('🎲','Taruhan Juara Futsal','Bandar di tribun buka taruhan juara turnamen. Preman boleh ikut, Rp 100 rb sampai Rp 1 jt.','Pasang',betModal);
  if(S.role==='mafia'){toast('🎲','Taruhan Juara Futsal','Para bos mafia buka taruhan: tim mana yang juara turnamen? Taruhan tutup saat semifinal 2.','Pasang',betModal);
    log('Bandar membuka taruhan juara turnamen futsal. '+BET.pool.map(p=>p.who+' pasang '+jt(p.amt)+' untuk '+KAMP.find(k=>k.id===p.team).tim).join(', ')+'.')}
  else log('Para bos mafia ramai bertaruh di tribun soal siapa juara turnamen futsal.')}
const betOdds=id=>{const tot=BET.pool.reduce((s,p)=>s+p.amt,0),t=BET.pool.filter(p=>p.team===id).reduce((s,p)=>s+p.amt,0);return t?tot*.95/t:null};
function betModal(){if(!BET)return;if(!BET.open){showModal(`<h2>Taruhan ditutup</h2><p>Pertandingan sudah jalan. Tunggu turnamen berikutnya.</p><button class="main" type="button" id="ok">Oke</button>`,()=>{$('#ok').onclick=hideModal});return}
  if(BET.me){const k=KAMP.find(k=>k.id===BET.me.team);showModal(`<h2>Taruhanmu</h2><p>Kamu pasang <b>${jt(BET.me.amt)}</b> untuk <b>${k.tim}</b>. Tinggal tunggu peluit final.</p>${betList()}<button class="main" type="button" id="ok">Oke</button>`,()=>{$('#ok').onclick=hideModal});return}
  /* batch3: nominal bisa diatur: preman Rp 100 rb – 1 jt, mafia Rp 1 jt – 15 jt */const RG2=S.role==='preman'?{lo:.1,hi:1,st:.1}:{lo:1,hi:15,st:.5};
  showModal(`<h2>Taruhan Juara Futsal</h2><p>Lawanmu para bos mafia${S.role==='preman'?' (kamu ikut lewat bandar tribun)':''}. Pemenang membagi seluruh uang taruhan (bandar ambil 5%). Pilih tim, lalu jumlah taruhan.</p>
    <div class="opts">${KAMP.map(k=>{const o=betOdds(k.id);return`<button class="opt" type="button" data-t="${k.id}"><b><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${k.c};margin-right:6px"></span>${k.tim}</b><small>${o?'Saat ini bayar ±'+o.toFixed(1)+'× · dijagokan '+BET.pool.filter(p=>p.team===k.id).map(p=>p.who).join(', '):'Belum ada yang jagokan · kalau menang, kamu sapu semua'}</small></button>`}).join('')}</div>
    <p style="margin:12px 0 6px"><b>Jumlah:</b> <span id="bamt">${jt(RG2.lo)}</span><br><input id="brng" type="range" min="${RG2.lo}" max="${RG2.hi}" step="${RG2.st}" value="${RG2.lo}" style="width:100%"><small style="color:var(--soft)">${jt(RG2.lo)} – ${jt(RG2.hi)}${S.wallet<RG2.lo?' · dompet kurang':''}</small></p>
    ${betList()}<button class="main" type="button" id="ok" disabled>Pasang taruhan</button> <button class="opt" type="button" id="no" style="display:inline-block">Nanti saja</button>`,()=>{
    let t=null,a=RG2.lo;const upd=()=>{$('#ok').disabled=!(t&&a&&S.wallet>=a);mbox.querySelectorAll('[data-t]').forEach(b=>b.style.outline=b.dataset.t===t?'3px solid #d2693f':'');};
    mbox.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{t=b.dataset.t;upd()});{const r=$('#brng');r.oninput=()=>{a=Math.round(+r.value*10)/10;$('#bamt').textContent=jt(a);upd()}}
    $('#no').onclick=hideModal;$('#ok').onclick=()=>{if(!BET.open||S.wallet<a)return hideModal();S.wallet-=a;BET.me={team:t,amt:a};BET.pool.push({who:'Kamu',team:t,amt:a,me:1});S.heat=(S.heat||0)+2;
      const k=KAMP.find(k=>k.id===t);log('Kamu pasang '+jt(a)+' untuk '+k.tim+' juara turnamen futsal.');toast('🎲','Taruhan terpasang',jt(a)+' untuk '+k.tim+'. Semoga juara!');hideModal();if(typeof render==='function')render()}})}
const betList=()=>BET?`<p style="font-size:13px;color:var(--soft);margin:8px 0">${BET.pool.map(p=>`${p.who}${p.fam?' ('+p.fam+')':''}: ${jt(p.amt)} → ${KAMP.find(k=>k.id===p.team).s}`).join('<br>')}</p>`:'';
function betSettle(W){if(!BET)return;const b=BET;BET=null;b.open=false;const tot=b.pool.reduce((s,p)=>s+p.amt,0),win=b.pool.filter(p=>p.team===W.id),ws=win.reduce((s,p)=>s+p.amt,0),pay=p=>ws?p.amt/ws*tot*.95:0;
  const rows=b.pool.map(p=>p.who+': '+(p.team===W.id?'MENANG +'+jt(pay(p)-p.amt):'kalah −'+jt(p.amt))).join(' · ');
  log('Taruhan juara futsal: '+W.tim+' juara. '+(ws?rows:'Tidak ada yang menjagokan '+W.tim+', bandar sapu bersih '+jt(tot)+'.'));
  if(b.me){const m=b.pool.find(p=>p.me);if(m.team===W.id){const v=pay(m);S.wallet+=v;toast('💰','Taruhan menang!',W.tim+' juara! Kamu terima '+jt(v)+' (modal '+jt(m.amt)+').');S.mafiaRel=(S.mafiaRel||0)+1}
    else toast('💸','Taruhan kalah',W.tim+' juara. Uang '+jt(m.amt)+' melayang ke bos lain.');if(typeof render==='function')render()}}

/* ===================== 2. TURNAMEN MANCING (dulu Festival Nelayan) ===================== */
let FN=null;
const NMN=['Pak Darto','Pak Salim','Bang Udin','Pak Rahmat','Mang Asep','Pak Komang','Bang Jefri','Pak Wayan','Pak Lukman','Bang Ruslan'];
const FISHT=[['Tongkol',1,8],['Kakap Merah',2,14],['Kerapu',2,18],['Tenggiri',3,21],['Barakuda',3,16],['Cakalang',1.5,9]];
function festBoat(){const g=new THREE.Group();rowBoat(g);mergeGroup(g);g.userData.yo=.18;return g}
function fishProp(w){const g=new THREE.Group(),s=.11+Math.min(.04,w/500);const b=add(SPH(.5,10),MP('#b9c6cc','kilap'),g,0,0,0,{edge:false,cs:false,ink:true});b.scale.set(.32*s*2,.42*s*2,1.2*s*2);
  add(CONE(.18*s*2,.35*s*2,4),MP('#8fa0a8'),g,0,0,-1.25*s,{rx:-Math.PI/2,edge:false,cs:false,ink:true}).scale.x=.3;add(SPH(.02,6),glow('#111'),g,.1*s,.08*s,.9*s,{edge:false,cs:false});return g}
const seaY=()=>SEA.position.y+.03;
/* tinggi gelombang = rumus yang sama dengan shader laut */
const _ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
function waveY(x,z){return badaiY(x,z)+SEA.position.y+(Math.sin(x*.42-T*1.6)*.13+Math.sin(z*.37-T*1.05)*.08+Math.sin((x*.6+z)*.9+T*2.2)*.04+Math.sin(x*.11-T*.7)*.09)*(.45+_ss(40,95,x))+.02}
/* cari 6 slot parkir perahu di pantai yang bebas bangunan, dermaga & kapal lain */
function festSlots(n){const bad=B.filter(b=>b.kind==='sewaBoat'||/Dermaga|dermaga|Pier|Pelabuhan/.test(b.name)),stat=boats.filter(b=>b.visible&&b.position.x<75).map(b=>b.position).concat((typeof SPEED!=='undefined'?SPEED:[]).map(q=>q.o.position));
  const ok=z=>{if(Math.abs(z-24)<3.5)return false;const cx=coastX(z);for(const off of[8.6,9.8,11])for(const dz of[-.9,0,.9]){const x=cx+off,zz=z+dz;if(RECTS.some(R=>dRect(R,x,zz)<.2))return false;if(B.some(b=>b.g&&Math.hypot(b.x-x,b.z-zz)<Math.max(b.w,b.d)/2+1.2))return false;if(bad.some(b=>Math.hypot(b.x-x,b.z-zz)<Math.max(b.w,b.d)/2+3.5))return false;if(stat.some(q=>Math.hypot(q.x-x,q.z-zz)<3.2))return false}return true};
  for(let z0=-1;z0<MZ-3-n*2.3;z0+=.25){let good=true;for(let i=0;i<n&&good;i++)good=ok(z0+i*2.3);if(good)return Array.from({length:n},(_,i)=>z0+i*2.3)}return Array.from({length:n},(_,i)=>34+i*2.3)}
function festNelayan(){if(FN)return;S.kas-=1;const N=6,P=[],grp=[],D=[];FN={P,grp,hid:[],t:0,state:'kumpul'};
  tween(600,()=>{if(!FN)return;for(const p of P){const b=p.bt;if(b&&b.userData.fw)b.position.y=waveY(b.position.x,b.position.z)+(b.userData.yo||0)}});
  /* kapal nelayan lain disandarkan dulu (disembunyikan selama festival) */
  boats.forEach(b=>{if(b.userData.kargo||b.userData.trip||!b.visible)return;b.visible=false;b.userData.trip=1;FN.hid.push(b)});
  const ZS=festSlots(N),z0=ZS[0];
  /* spanduk & papan skor */
  const cx0=coastX(z0+6);const ban=new THREE.Group();ban.position.set(coastX(z0-1.9)+8.2,0,z0-1.9);world.add(ban);grp.push(ban);
  for(const x of[-2.4,2.4])add(CYL(.05,.05,2.6,6),'#b89a6a',ban,x,1.3,0,{edge:false});{const m=new THREE.Mesh(new THREE.PlaneGeometry(4.6,.6),new THREE.MeshBasicMaterial({map:signTex('TURNAMEN MANCING','#1f6f8b','#ffd34f'),side:THREE.DoubleSide}));m.position.y=2.3;ban.add(m)}
  strand(ban,[-2.4,2.6,0],[2.4,2.6,0],10,.2);
  let bd=document.getElementById('fnb');if(!bd){bd=document.createElement('div');bd.id='fnb';bd.className='card';document.body.appendChild(bd)}
  bd.style.cssText='position:fixed;right:12px;bottom:12px;width:300px;max-height:42vh;overflow:auto;z-index:6;display:block;padding:10px 12px';FN.bd=bd;FN.spr={visible:false};
  const draw=(head,sub)=>{const L=P.slice().sort((a,b)=>b.best-a.best);bd.innerHTML='<h3 style="margin:0 0 4px">🎣 '+head+'</h3><div style="font-size:12px;opacity:.75;margin-bottom:6px">'+(sub||'Ikan terberat menang')+'</div>'+
    L.map((p,i)=>'<div style="display:flex;justify-content:space-between;gap:8px;font-size:13px;padding:4px 0 0;border-top:1px solid rgba(0,0,0,.08)"><b>'+(i===0&&p.best?'🏆 ':(i+1)+'. ')+p.nm+'</b><span>'+(p.best?p.best.toFixed(1).replace('.',',')+' kg':'—')+'</span></div><div style="display:flex;justify-content:space-between;font-size:11.5px;opacity:.7;padding-bottom:3px"><span>'+(p.stat||'')+'</span><span>'+(p.best?p.fish:'')+'</span></div>').join('')};
  FN.draw=draw;
  /* peserta: perahu meluncur ke pantai & parkir berjajar (jarak 2,3 m, tidak bertumpuk), nelayan jalan dari kampung */
  const names=shuf(NMN.slice());
  for(let i=0;i<N;i++){const z=ZS[i],cx=coastX(z),park=[cx+9.8,z],c=rpk(['#2f7fb8','#c2412f','#3f8a5e','#e3b23c','#7b5ea7','#2b9fa3']);
    const bt=festBoat();bt.userData.fw=1;bt.position.set(cx+30+i*2,seaY(),z+(i-2.5)*3);bt.rotation.y=-Math.PI/2;world.add(bt);grp.push(bt);
    mover(bt,[[bt.position.x,bt.position.z],[cx+16,z],[park[0],z]],4,0,()=>{bt.rotation.y=Math.PI/2});
    const f=person({shirt:rpk(['#3f7fb5','#8a6a44','#f6efe1','#3f8a5e','#c2412f']),type:.7});f.userData.kgSembunyi=[add(CONE(.13,.07,10),MP('#d8c08a'),f.userData.limbs.body,0,1.0,0,{edge:false,cs:false,ink:true})];f.userData.nelayan=1;if(typeof kgNpc==='function')kgNpc(f,'nelayan');
    const p={nm:names[i],f,bt,park,best:0,fish:'',spot:null,stat:'Menuju pantai'};P.push(p);grp.push(f);
    wait(i*.8,()=>walkP(f,homePt(b=>b.kampung==='Kampung Nelayan Pesisir'),[cx+7.4,z+.15],2.2,()=>{f.rotation.y=Math.PI/2;D.push({p:f,ph:Math.random()*6,mode:'clap',amp:.04,on:true})}))}
  /* penonton */
  for(let i=0;i<10;i++)wait(2+i*.7,()=>{let z=ZS[0]+Math.random()*(ZS[N-1]-ZS[0]),to=[coastX(z)+6.9+Math.random()*.5,z+1.15];const p=person();grp.push(p);walkP(p,homePt(()=>true),to,2.3,()=>{p.rotation.y=Math.PI/2;D.push({p,ph:Math.random()*6,mode:Math.random()<.5?'clap':'cheer',amp:.06,on:true})})});
  danceLoop(D,190);FN.D=D;
  log('Turnamen Mancing: para nelayan Kampung Nelayan Pesisir berkumpul di pantai, perahu dijajarkan di bibir pantai.','ok');
  toast('🎣','Turnamen Mancing','Nelayan berkumpul di pantai. Lomba memancing ikan terberat dimulai sebentar lagi!','Lihat',()=>{cam.follow=null;cam.t.set(cx0+6,0,z0+6);cam.dist=Math.min(cam.dist,26)});
  wait(26,festStart)}
function festStart(){if(!FN)return;const P=FN.P;FN.state='lomba';FN.spr.visible=true;FN.draw('LOMBA 02:00','Ikan terberat');
  const host=P[0];bubble(host.f,'Turnamen Mancing dibuka!',2.5,'',1.6);log('Peluit dibunyikan: lomba memancing dimulai, waktu 2 menit!','ok');toast('📯','Lomba dimulai!','6 nelayan melaut. Waktu 2 menit, ikan terberat menang.');
  P.forEach((p,i)=>{const{f,bt}=p;wait(.5+i*.4,()=>mover(f,[[f.position.x,f.position.z],[bt.position.x-.3,bt.position.z]],1.6,0,()=>{
    world.remove(f);bt.add(f);f.position.set(0,-.22,-.15);f.rotation.set(0,0,0);f.scale.setScalar(.95);crouch(f);const L=f.userData.limbs;p.stat='Mendayung ke lokasi';
    bt.userData.fw=1;const sp=festSpot(p);p.spot=sp;p.tgt=sp;
    mover(bt,[[bt.position.x,bt.position.z],[bt.position.x+5,bt.position.z],sp],2.2,0,()=>{p.rod=add(CYL(.008,.014,1.4,4),MP('#3a3532'),L.body,0,.72,.5,{rx:.9,edge:false,cs:false});p.line=add(BX(.004,.9,.004),glow('#f6f4ef'),f,0,.25,1.42,{edge:false,cs:false,noink:true});p.st='fish';p.ph='cast';p.pt=0;p.q=.25+Math.random()*.9;p.tf=0;p.nb=4+Math.random()*8/p.q;p.dry=0;p.stat='Memancing'})}))});
  let last=-1,_pt=T;
  tween(120,k=>{const dt=Math.min(.05,Math.max(0,T-_pt));_pt=T;const sec=Math.max(0,120-Math.floor(k*120));if(sec!==last){last=sec;FN.draw('Lomba Mancing · '+String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0'),'Ikan terberat menang')}
    P.forEach((p,i)=>{if(!p.st)return;const L=p.f.userData.limbs,bt=p.bt;
      if(p.st==='fish'){p.tf+=dt;p.pt=(p.pt||0)+dt;const ph=p.ph||'cast';
        if(ph==='cast'){const k=p.pt;p.line.visible=k>.85;p.rod.rotation.x=k<.45?.9-k/.45*1.3:k<.8?-.4+(k-.45)/.35*1.65:1.25-(Math.min(1.2,k)-.8)/.4*.35;L.aR.rotation.x=-1.1-(k<.45?k/.45*.9:Math.max(0,.9-(k-.45)*3));L.aL.rotation.x=-1.0;
          if(k>1.2){p.ph='wait';p.pt=0;p.recast=10+Math.random()*8;festSplash(p,.6);if(Math.random()<.35)fsay(p,FS_CAST)}}
        else if(ph==='wait'){p.dry+=dt;p.rod.rotation.x=.9+Math.sin(T*2+i)*.06+(Math.sin(T*.7+i*3)>.92?.15:0);L.aR.rotation.x=-1.1+Math.sin(T*6+i)*.14;L.aR.rotation.z=Math.cos(T*6+i)*.1;L.aL.rotation.x=-1.2;
          if(p.tf>p.nb){p.ph='fight';p.pt=0;festSplash(p,1);fsay(p,FS_FIGHT,1)}else if(p.pt>p.recast){p.ph='cast';p.pt=0;if(Math.random()<.4)fsay(p,FS_RECAST)}else if(p.pt>(p.chat||(p.chat=5+Math.random()*7))){p.chat=p.pt+9+Math.random()*9;fsay(p,p.best>8?FS_PROUD:p.dry>12?FS_SEPI:FS_WAIT)}}
        else if(ph==='fight'){p.rod.rotation.x=1.3+Math.sin(T*22)*.12;L.aR.rotation.x=-1.4+Math.sin(T*18)*.2;L.aL.rotation.x=-1.4;if(Math.random()<.08)festSplash(p,.8);
          if(p.pt>1.4){p.ph='lift';p.pt=0;p.nb=p.tf+(7+Math.random()*9)/p.q;const ft=rpk(FISHT),r=Math.random()*(.4+p.q*.6),w=+(ft[1]+(ft[2]-ft[1])*Math.pow(r,1.5)).toFixed(1);const big=w>p.best;if(big){p.best=w;p.fish=ft[0]}p.dry=0;
            bubble(p.f,(big?'Dapat! ':'')+ft[0]+' '+w.toString().replace('.',',')+' kg',2.4,'',1.2);if(w>15)log(p.nm+' menarik '+ft[0]+' raksasa '+w.toString().replace('.',',')+' kg!');festFishUp(p)}}
        else if(ph==='lift'){const k=Math.min(1,p.pt/.8);p.rod.rotation.x=1.3-k*1.1;L.aR.rotation.x=-1.4-k*.8;L.aL.rotation.x=-1.4-k*.6;if(p.pt>1.6){p.ph='cast';p.pt=0;L.aR.rotation.z=0}}
        if(p.dry>22&&p.tf>18&&sec>12&&p.ph==='wait'){p.st='move';p.rod.visible=p.line.visible=false;p.tgt=festSpot(p);p.moves=(p.moves||0)+1;p.stat='Sepi ikan, pindah lokasi';bubble(p.f,rpk(['Sepi di sini, pindah ah!','Ikannya nggak ada… cari tempat lain','Pindah ke sana saja!']),2.2,'',1.2);log(p.nm+' sepi ikan, mendayung pindah lokasi.')}}
      else if(p.st==='move'){const P0=bt.position,dx=p.tgt[0]-P0.x,dz=p.tgt[1]-P0.z,d=Math.hypot(dx,dz);
        if(d<.7){p.st='fish';p.ph='cast';p.pt=0;p.q=.25+Math.random()*.9;p.tf=0;p.nb=3+Math.random()*6/p.q;p.dry=0;p.rod.visible=p.line.visible=true;p.stat='Memancing (lokasi baru)';return}
        let vx=dx/d,vz=dz/d,close=false;for(const q of sampObstacles(bt)){if(q.tg)continue;const ox=P0.x-q.x,oz=P0.z-q.z,dd=Math.hypot(ox,oz);if(dd<5&&dd>.01){const w=(5-dd)/5*2.6;vx+=ox/dd*w;vz+=oz/dd*w;if(dd<3&&ox*Math.sin(bt.rotation.y)+oz*Math.cos(bt.rotation.y)<0)close=true}}
        const want=Math.atan2(vx,vz);let df=want-bt.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));bt.rotation.y+=Math.max(-1.2*dt,Math.min(1.2*dt,df));
        const st=Math.max(0,Math.sin(T*2.8+i)),v=close?0:(.6+1.1*st)*(Math.abs(df)>1.2?.4:1);P0.x+=Math.sin(bt.rotation.y)*v*dt;P0.z+=Math.cos(bt.rotation.y)*v*dt;L.aL.rotation.x=L.aR.rotation.x=-1.0+Math.sin(T*2.8+i)*.55}})},
  festEnd)}
const SSPG=new THREE.RingGeometry(.08,.14,16);
function lineEnd(p){const v=new THREE.Vector3(0,-.2,1.42);p.f.localToWorld(v);return v}
function festSplash(p,sc){const v=lineEnd(p),m=new THREE.Mesh(SSPG,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(v.x,waveY(v.x,v.z)+.03,v.z);m.raycast=()=>{};world.add(m);
  tween(.9,k=>{m.scale.setScalar(sc*(1+k*5));m.material.opacity=.9*(1-k)},()=>world.remove(m))}
function festFishUp(p){const v=lineEnd(p),y0=waveY(v.x,v.z),f=fishProp(3),B0=p.bt.position;f.position.set(v.x,y0,v.z);world.add(f);
  tween(1.1,k=>{f.position.set(v.x+(B0.x-v.x)*k*.8,y0+Math.sin(k*Math.PI*.9)*1.1+k*.2,v.z+(B0.z-v.z)*k*.8);f.rotation.x=-Math.PI/2+Math.sin(T*25)*.5},()=>world.remove(f))}
const FS_CAST=['Lempar jauh-jauh!','Hup!','Semoga yang ini nyangkut','Umpan udang, pasti mantap'];
const FS_RECAST=['Ganti umpan dulu…','Lempar ulang ah','Kurang jauh tadi'];
const FS_WAIT=['Sabar… sabar…','Angin lagi bagus nih','Ayo dong, makan umpannya','Ombaknya enak buat mancing','Doain ya, Bu di rumah!','Tenggiri, ke sini dong…','Panas juga ya siang ini','Hadiahnya buat beli jaring baru'];
const FS_SEPI=['Kok sepi ya di sini…','Ikannya pada ke mana sih','Dari tadi nggak ada yang nyambar','Hmm, kayaknya salah tempat'];
const FS_PROUD=['Juara nih kayaknya!','Yang lain lewat!','Tinggal nambah satu lagi','Pak Bupati siap-siap foto!'];
const FS_FIGHT=['Wah, berat nih!','Tarik, tarik!','Jangan lepas dulu…','Kuat banget tarikannya!','Strike!'];
function fsay(p,arr,force){if(!force&&Math.random()<.25)return;if(!p.f||!p.f.parent)return;bubble(p.f,rpk(arr),2.2,'',1.2)}
function festSpot(p){const oth=FN?FN.P.filter(q=>q!==p).map(q=>q.tgt||q.spot).filter(Boolean):[];for(let k=0;k<80;k++){const z=-10+Math.random()*72,cz=Math.max(-8,Math.min(62,z)),x=coastX(cz)+15+Math.random()*26;
    if(x<70&&Math.abs(z-24)<6)continue;if(oth.some(o=>Math.hypot(o[0]-x,o[1]-z)<8))continue;if(sampObstacles(p&&p.bt).some(q=>!q.tg&&Math.hypot(q.x-x,q.z-z)<6))continue;return[x,z]}
  return[coastX(30)+20+Math.random()*12,10+Math.random()*40]}
function festEnd(){if(!FN)return;const P=FN.P;FN.state='pulang';P.forEach(p=>{if(p.best===0){const ft=rpk(FISHT);p.best=+(ft[1]*1.2).toFixed(1);p.fish=ft[0]}});
  const L=P.slice().sort((a,b)=>b.best-a.best),W=L[0];FN.draw('SELESAI!','Juara: '+W.nm);
  log('Lomba selesai! Juara Turnamen Mancing: '+W.nm+' dengan '+W.fish+' '+W.best.toString().replace('.',',')+' kg.','ok');
  toast('🏆','Juara: '+W.nm,W.fish+' '+W.best.toString().replace('.',',')+' kg. Foto bersama Bupati di dermaga!','Lihat',()=>{cam.follow=null;cam.t.set(57,0,24);cam.dist=Math.min(cam.dist,16)});
  P.forEach((p,i)=>{p.st=null;p.stat=p===W?'Juara! Ke dermaga':'Pulang ke pantai';if(p.line&&p.line.parent)p.line.parent.remove(p.line);if(p.rod&&p.rod.parent)p.rod.parent.remove(p.rod);p.rod=null;const{bt}=p;crouch(p.f);
    if(p===W){mover(bt,[[bt.position.x,bt.position.z],[62,26.9],[57.6,25.75]],4,0,()=>{bt.rotation.y=-Math.PI/2;festPhoto(W)})}
    else{const z=p.park[1];mover(bt,[[bt.position.x,bt.position.z],[coastX(z)+16,z],[p.park[0],z]],3.6,0,()=>{bt.rotation.y=Math.PI/2;const f=p.f;bt.remove(f);f.scale.setScalar(1);rest(f);f.position.set(p.park[0]-2.4,.04,z+.15);f.rotation.y=Math.PI/2;world.add(f);FN.D.push({p:f,ph:Math.random()*6,mode:'clap',amp:.05,on:true})})}})}
function withCamera(p){const L=p.userData.limbs,c=new THREE.Group();box(c,.11,.075,.06,'#1d1b1a',0,0,0,{edge:false,cs:false});add(CYL(.028,.032,.07,10),MP('#2b2b30','kilap'),c,0,0,.06,{rx:Math.PI/2,edge:false,cs:false});box(c,.03,.02,.02,'#d9d6cf',.03,.045,0,{edge:false,cs:false});
  c.position.set(0,.9,.17);L.body.add(c);L.aL.rotation.x=L.aR.rotation.x=-1.42;L.aL.rotation.z=.42;L.aR.rotation.z=-.42;return c}
function flashAt(p){const v=new THREE.Vector3();p.getWorldPosition(v);const fl=new THREE.Sprite(new THREE.SpriteMaterial({color:0xffffff,transparent:true,opacity:1,depthTest:false}));
  fl.position.set(v.x+Math.sin(p.rotation.y)*.25,v.y+1.0,v.z+Math.cos(p.rotation.y)*.25);fl.scale.setScalar(.15);fl.renderOrder=9;world.add(fl);tween(.3,k=>{fl.scale.setScalar(.15+k*1.2);fl.material.opacity=1-k},()=>world.remove(fl))}
function festPhoto(W){const f=W.f,bt=W.bt,tgt=[57.9,24.15];bt.remove(f);f.scale.setScalar(1);rest(f);f.position.set(57.6,.4,24.3);f.rotation.y=-Math.PI/2+.4;world.add(f);
  const Lf=f.userData.limbs;Lf.lL.rotation.z=Lf.lR.rotation.z=0;Lf.body.rotation.x=0;Lf.aR.rotation.x=-1.0;Lf.aR.rotation.z=0;Lf.aL.rotation.x=-.25;Lf.aL.rotation.z=0;const hold=new THREE.Group();hold.position.set(0,-.4,.03);hold.rotation.x=-.57;Lf.aR.add(hold);const fish=fishProp(W.best);fish.position.z=-.13;hold.add(fish);
  const bup=person({shirt:'#b5523b',pants:'#2b2420',type:.35});bup.position.set(51,.4,24);world.add(bup);FN.grp.push(bup);
  bubble(bup,'Selamat, '+W.nm.split(' ').slice(-1)[0]+'!',2.2,'',1.6);
  mover(bup,[[51,24],[58.3,24.05]],1.4,0,()=>{bup.position.y=.4;bup.rotation.y=-Math.PI/2-.4;const L=bup.userData.limbs;L.aR.rotation.x=-1.0;bubble(f,'Terima kasih, Pak Bupati!',2.2,'',1.6)});
  /* rombongan media: 4 wartawan dari koran, TV, radio, portal berita */
  const MED=[['#6b8fc2','Kabar Tanjung'],['#2b2420','TVRI Tanjung'],['#c2412f','Radio Pesisir FM'],['#3f8a5e','Tanjung.id']],reps=[];
  const SP=[[55.3,23.58],[55.0,24.4],[54.45,23.85],[55.75,24.55]];
  MED.forEach(([sh,nm],i)=>{const r=person({shirt:sh,pants:'#3a3532',type:.55});box(r.userData.limbs.body,.16,.05,.012,'#f6f4ef',0,.7,.077,{edge:false,cs:false});withCamera(r);r.position.set(50.4+i*.3,.4,24);world.add(r);FN.grp.push(r);reps.push(r);
    wait(i*.5,()=>mover(r,[[r.position.x,24],SP[i]],1.5,0,()=>{r.position.y=.4;r.rotation.y=Math.atan2(tgt[0]-SP[i][0],tgt[1]-SP[i][1]);withCamera(r)}))});
  /* warga memeriahkan di pantai kiri-kanan dermaga */
  for(let i=0;i<14;i++)wait(.4+i*.35,()=>{const sd=i%2?1:-1,z=24+sd*(1.6+Math.random()*1.4),x=coastX(z)+3+Math.random()*4.5,p=person();FN.grp.push(p);
    walkP(p,homePt(()=>true),[x,z],2.6,()=>{p.rotation.y=Math.atan2(tgt[0]-x,tgt[1]-z);FN.D.push({p,ph:Math.random()*6,mode:Math.random()<.5?'cheer':'clap',amp:.1,on:true});if(Math.random()<.4)bubble(p,rpk(['Hebat, Pak!','Juara!','Mantap!','Hidup nelayan!']),1.8)})});
  const LINES=['Senyum… tahan!','Lihat sini, Pak!','Satu lagi!','Angkat ikannya sedikit!'];
  let n=0;const shoot=()=>{if(n++>=8){festDone(W);return}const r=reps[n%reps.length];if(r.parent){flashAt(r);bubble(r,n%3===1?rpk(LINES):'Cekrek!',.9,'',1.7)}if(n===4)burst(57,5,24);wait(.9+Math.random()*.5,shoot)};wait(5.5,shoot);
  FN.D.forEach(d=>{d.mode='cheer';d.amp=.12})}
function festDone(W){const prize=.025;S.apprMod+=2;S.flags.nelayan=Math.max(S.flags.nelayan||0,S.day+7);
  log('📰 Kabar Tanjung: "'+W.nm+' Juara Turnamen Mancing, '+W.fish+' '+W.best.toString().replace('.',',')+' Kg Diangkat ke Dermaga". Foto bersama Bupati terpampang di halaman depan.','ok');
  toast('📰','Kabar Tanjung',W.nm+' berfoto bersama Bupati di dermaga. Hadiah '+jt(prize*1000)+' dari kas kota. Pemasukan pelabuhan +15% seminggu.');S.kas-=prize;
  let fw=0;tween(14,()=>{if(T>fw){fw=T+2.2;burst(54+Math.random()*6,5+Math.random()*2,22+Math.random()*4)}},()=>festClean())}
function festClean(){if(!FN)return;const F=FN;FN=null;if(F.bd)F.bd.remove();
  F.P.forEach(p=>{const f=p.f;if(f.parent&&f.parent!==world){f.parent.remove(f)}rest(f);if(!f.parent){f.position.set(p.park[0]-2.4,.04,p.park[1]+.15);world.add(f)}
    walkP(f,[f.position.x,f.position.z],homePt(b=>b.kampung==='Kampung Nelayan Pesisir'),2.2,()=>world.remove(f));
    const bt=p.bt;bt.userData.fw=1;mover(bt,[[bt.position.x,bt.position.z],[coastX(bt.position.z)+22,bt.position.z+6],[95,bt.position.z+12]],4,0,()=>world.remove(bt))});
  F.grp.forEach(o=>{if(o.isSprite||(!o.userData.limbs&&!o.userData.wheels))world.remove(o)});
  F.D.forEach(d=>{d.on=false;const p=d.p;if(!p.parent||F.P.some(q=>q.f===p))return;rest(p);walkP(p,[p.position.x,p.position.z],homePt(()=>true),2.3,()=>world.remove(p))});
  F.grp.forEach(o=>{if(o.userData.limbs&&o.parent&&!F.P.some(q=>q.f===o)&&!F.D.some(d=>d.p===o)){rest(o);walkP(o,[o.position.x,o.position.z],homePt(()=>true),2,()=>world.remove(o))}});
  wait(20,()=>F.hid.forEach(b=>{b.visible=true;b.userData.trip=0}));log('Turnamen Mancing usai. Perahu-perahu kembali melaut.')}
Object.assign(POL,{festNelayan:{n:'Turnamen Mancing',u:['Kepuasan +2','Pemasukan pelabuhan +15% seminggu'],r:['Kas kota −Rp 1 miliar','Hadiah juara Rp 25 juta'],
  t:['Nelayan berkumpul di pantai, perahu dijajarkan rapi','Lomba memancing 2 menit di tengah laut, ikan terberat menang','Juara berfoto dengan Bupati di dermaga, dijepret wartawan Kabar Tanjung'],
  can:()=>FN?'Turnamen mancing sedang berjalan':S.kas>=1||'Kas kurang',go(){festNelayan();again('festNelayan',10)}}});

/* ===================== 3. TURNAMEN: TRIBUN PENONTON & BALIHO BUPATI ===================== */
function balihoTex(){const cv=document.createElement('canvas');cv.width=512;cv.height=256;const c=cv.getContext('2d');
  const gr=c.createLinearGradient(0,0,512,0);gr.addColorStop(0,'#c2272d');gr.addColorStop(.55,'#d7393a');gr.addColorStop(1,'#8e1c22');c.fillStyle=gr;c.fillRect(0,0,512,256);
  c.fillStyle='#f6f4ef';c.fillRect(0,214,512,42);c.fillStyle='#ffd34f';c.fillRect(0,206,512,8);
  /* potret Bupati */
  c.fillStyle='#f6f4ef';c.beginPath();c.arc(118,118,86,0,7);c.fill();c.save();c.beginPath();c.arc(118,118,80,0,7);c.clip();c.fillStyle='#7fb0c9';c.fillRect(30,30,180,180);
  c.fillStyle='#b5523b';c.beginPath();c.ellipse(118,214,78,58,0,0,7);c.fill();c.strokeStyle='#e3b23c';c.lineWidth=3;for(let i=0;i<6;i++){c.beginPath();c.arc(70+i*20,200,7,0,7);c.stroke()}
  c.fillStyle='#c99a74';c.fillRect(104,140,28,26);c.beginPath();c.ellipse(118,112,36,44,0,0,7);c.fill();
  c.fillStyle='#1d1b1a';c.fillRect(84,58,68,26);c.beginPath();c.ellipse(118,60,34,8,0,0,7);c.fill();
  c.fillStyle='#2b2420';c.fillRect(100,106,10,4);c.fillRect(126,106,10,4);c.fillStyle='#1d1b1a';c.beginPath();c.arc(105,114,3.5,0,7);c.arc(131,114,3.5,0,7);c.fill();
  c.strokeStyle='#7a4038';c.lineWidth=3;c.beginPath();c.arc(118,128,13,.2,Math.PI-.2);c.stroke();c.fillStyle='#2b2420';c.fillRect(108,138,20,4);c.restore();
  c.fillStyle='#ffffff';c.font='bold 42px sans-serif';c.textAlign='left';c.fillText('SELAMAT',222,78);c.fillText('BERTANDING!',222,124);
  c.fillStyle='#ffd34f';c.font='bold 20px sans-serif';c.fillText('Turnamen Futsal Antar-Kampung',222,160);c.fillStyle='#ffffff';c.font='italic 18px sans-serif';c.fillText('Bupati Haris, S.H.',222,190);
  c.fillStyle='#8e1c22';c.font='bold 20px sans-serif';c.textAlign='center';c.fillText('Sportif · Kompak · Tanjung Sari Juara',256,242);return new THREE.CanvasTexture(cv)}
function tourDecor(){const ft=named['Lapangan Futsal'];if(!ft||!TURN||TURN.dec)return;const ry=ft.ry||0,c0=LW(ft,0,0),dec={};TURN.dec=dec;
  /* tribun 3 tingkat di sisi kanan lapangan */
  const st=new THREE.Group();st.position.set(c0[0],0,c0[1]);st.rotation.y=ry;for(let r=0;r<3;r++){box(st,.5,.45+r*.3-.04,9.4,'#bdb6a8',ft.w/2+.95+r*.55,0,-.4);
    box(st,.46,.05,4.4,'#3f7fb5',ft.w/2+.95+r*.55,.45+r*.3-.05,-2.85,{edge:false});box(st,.46,.05,4.4,'#c2412f',ft.w/2+.95+r*.55,.45+r*.3-.05,2.05,{edge:false})}
  for(const z of[-5.1,4.3])box(st,1.8,1.2,.06,'#8d8678',ft.w/2+1.5,0,z,{edge:false});mergeGroup(st);world.add(st);dec.st=st;
  /* baliho Bupati di sisi dalam jaring (kiri) */
  const bg=new THREE.Group(),P=LW(ft,-(ft.w/2+.25)+.13,0);bg.position.set(P[0],0,P[1]);bg.rotation.y=ry+Math.PI/2;world.add(bg);dec.bal=bg;
  const pn=new THREE.Group();bg.add(pn);const m=new THREE.Mesh(new THREE.PlaneGeometry(3.2,1.6),new THREE.MeshBasicMaterial({map:balihoTex(),side:THREE.DoubleSide}));m.position.y=.8;pn.add(m);box(pn,3.28,.06,.04,'#3a3532',0,1.6,0,{edge:false});box(pn,3.28,.06,.04,'#3a3532',0,-.02,0,{edge:false});
  for(const x of[-1.55,1.55])for(const y of[.06,1.54])box(pn,.06,.06,.05,'#1d1b1a',x,y,-.01,{edge:false,cs:false});pn.position.y=.05;dec.pn=pn;
  /* dua petugas menaikkan baliho */
  const ws=[-1.9,1.9].map(x=>{const p=person({shirt:'#e8692c',pants:'#2f3a4a',type:.45});const q=new THREE.Vector3(x,0,.4).applyAxisAngle(new THREE.Vector3(0,1,0),bg.rotation.y);p.position.set(P[0]+q.x,.04,P[1]+q.z);p.rotation.y=bg.rotation.y+Math.PI;world.add(p);const L=p.userData.limbs;L.aL.rotation.x=L.aR.rotation.x=-2.6;return p});
  bubble(ws[0],'Angkat… pelan-pelan!',2,'',1.6);log('Petugas memasang baliho Bupati "Selamat Bertanding" di sisi lapangan futsal.');
  tween(5,k=>{pn.position.y=.05+k*1.3;},()=>{bubble(ws[1],'Sip, sudah tegak!',1.8,'',1.6);ws.forEach(p=>{rest(p);walkP(p,[p.position.x,p.position.z],homePt(()=>true),2.2,()=>world.remove(p))})})}
function tourUndecor(){const T0=TURN;const dec=T0&&T0.dec;if(!dec)return;
  const ws=[-1.9,1.9].map(x=>{const bg=dec.bal,P=[bg.position.x,bg.position.z],p=person({shirt:'#e8692c',pants:'#2f3a4a',type:.45});const q=new THREE.Vector3(x,0,.4).applyAxisAngle(new THREE.Vector3(0,1,0),bg.rotation.y);p.position.set(P[0]+q.x,.04,P[1]+q.z);p.rotation.y=bg.rotation.y+Math.PI;world.add(p);const L=p.userData.limbs;L.aL.rotation.x=L.aR.rotation.x=-2.6;return p});
  bubble(ws[0],'Turnamen selesai, baliho dicopot.',2,'',1.6);
  tween(4,k=>{dec.pn.position.y=1.35-k*1.3},()=>{world.remove(dec.bal);ws.forEach(p=>{rest(p);walkP(p,[p.position.x,p.position.z],homePt(()=>true),2.2,()=>world.remove(p))});log('Baliho Bupati di lapangan futsal sudah dicopot.')});
  wait(10,()=>{if(dec.st)world.remove(dec.st)})}
{const t1=turnamen;turnamen=function(){t1.apply(this,arguments);try{tourDecor()}catch(e){console.error(e)}}}
{const a1=arakJuara;arakJuara=function(W,ft){try{const T0=TURN;wait(8,()=>{const keep=TURN;TURN=T0;tourUndecor();TURN=keep})}catch(e){console.error(e)}return a1.apply(this,arguments)}}
/* aksi gedung "Gelar turnamen antar-RT" memakai turnamen lengkap (notifikasi tiap laga + hasil) */
{const it=(BA.futsal||[]).find(q=>/turnamen antar-RT/i.test(q.l));if(it){it.e={};it.ok='Turnamen futsal antar-kampung digelar. Undian semifinal diumumkan!';it.fn=()=>{if(TURN){log('Turnamen masih berjalan.');return}if(S.kas<1.5){log('Kas kota kurang untuk turnamen.');return}turnamen()}}}

/* ===================== 4. SAMPAN: mendayung acak (tanpa tabrakan), menjaring & memancing bergantian ===================== */
const SAMP=[],SAMPNM=['Pak Daeng','Pak Sanusi','Bang Ijal','Pak Amir','Mang Ujang','Pak Teguh'];
const FISHS=['kembung','teri','selar','baronang','kakap kecil','cumi'];
function sampObstacles(self){const o=[];boats.forEach(b=>{if(b!==self&&b.visible)o.push(b.position)});SAMP.forEach(s=>{if(s.b!==self&&s.tgt)o.push({x:s.tgt[0],z:s.tgt[1],tg:1})});
  SPEED.forEach(q=>o.push(q.o.position));if(FN)FN.P.forEach(p=>{if(p.bt&&p.bt.parent)o.push(p.bt.position)});return o}
function sampPick(s){/* wilayah sampan: laut kosong di kiri dermaga Pasar Ikan Tanjung, supaya sekitar dermaga tidak penuh */for(let k=0;k<60;k++){const z=-36+Math.random()*26,x=63+Math.random()*16;
    if(x<70&&Math.abs(z-24)<6)continue;if(sampObstacles(s.b).some(q=>Math.hypot(q.x-x,q.z-z)<(q.tg?5:7)))continue;return[x,z]}
  return[s.b.position.x+(Math.random()-.5)*8,s.b.position.z+(Math.random()-.5)*8]}
function sampInit(){boats.forEach((b,i)=>{if(b.userData.btype!=='jukung')return;const man=b.children.find(c=>c.userData&&c.userData.limbs);if(!man)return;
  b.userData.orb=null;b.userData.moor=0;const s={b,man,nm:SAMPNM[SAMP.length%SAMPNM.length],st:'row',t:0,dur:0,next:Math.random()<.5?'net':'fish',wk:{},ph:Math.random()*6};s.tgt=sampPick(s);b.position.x=s.tgt[0];b.position.z=s.tgt[1];s.tgt=sampPick(s);SAMP.push(s)})}
/* dayung: tangan mendayung bergantian kiri-kanan, tiap kayuhan memercik & membuat riak di air */
function sampPaddle(s){if(s.pad)return s.pad;const g=new THREE.Group();g.position.set(0,.62,.22);add(CYL(.018,.018,1.25,5),MP('#8a6a44'),g,0,-.35,0,{edge:false,cs:false});
  const bl=box(g,.13,.32,.03,'#6d4a2f',0,-1.12,0,{edge:false,cs:false});add(CYL(.03,.03,.1,5),MP('#6d4a2f'),g,0,.27,0,{rz:1.57,edge:false,cs:false});s.man.add(g);s.pad=g;return g}
function sampRipple(x,z){const m=new THREE.Mesh(new THREE.RingGeometry(.12,.17,18),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,-.26+(typeof TIDE!=='undefined'?TIDE:0),z);m.raycast=()=>{};world.add(m);
  tween(1.6,k=>{const r=1+k*5;m.scale.set(r,r,1);m.material.opacity=.8*(1-k)},()=>{world.remove(m);m.geometry.dispose();m.material.dispose()})}
function sampRow(s,b,L){const pd=sampPaddle(s);pd.visible=true;const ph=T*2.6+s.ph,cyc=Math.floor(ph/6.283),side=cyc%2?1:-1,sn=Math.sin(ph);
  pd.rotation.set(sn*.85,0,side*.55);pd.position.x=side*.18;L.aL.rotation.x=L.aR.rotation.x=-1.05+sn*.6;L.aL.rotation.z=side>0?-.35:.15;L.aR.rotation.z=side>0?-.15:.35;L.body.rotation.y=side*.25+sn*side*.12;
  const dip=sn<0?1:0;if(dip&&!s.dip){const f=b.rotation.y,cx=Math.cos(f),cz=-Math.sin(f),fx=Math.sin(f),fz=Math.cos(f),x=b.position.x+cx*side*.75+fx*.35,z=b.position.z+cz*side*.75+fz*.35;
    for(let i=0;i<5;i++)foam(x+(Math.random()-.5)*.2,z+(Math.random()-.5)*.2,cx*side*.4-fx*.5+(Math.random()-.5)*.3,cz*side*.4-fz*.5+(Math.random()-.5)*.3,.18,.7);sampRipple(x,z)}
  if(sn<-.6&&Math.random()<.25){const f=b.rotation.y,x=b.position.x+Math.cos(f)*side*.75-Math.sin(f)*.2,z=b.position.z-Math.sin(f)*side*.75-Math.cos(f)*.2;foam(x,z,-Math.sin(f)*.6,-Math.cos(f)*.6,.14,.6)}s.dip=dip}
function sampEnd(s){if(s.pad)s.pad.visible=false;const L=s.man.userData.limbs;L.body.rotation.y=0;if(s.rod){L.body.remove(s.rod);s.rod=null}if(s.line){s.man.remove(s.line);s.line=null}if(s.net)s.net.visible=false;s.man.rotation.y=0;L.aL.rotation.x=L.aR.rotation.x=-.7;L.aL.rotation.z=L.aR.rotation.z=0}
function sampNet(s){if(s.net)return s.net;const g=new THREE.Group(),m=new THREE.Mesh(new THREE.CircleGeometry(1,16,0),new THREE.MeshBasicMaterial({color:0xf4efe4,wireframe:true,transparent:true,opacity:.85}));m.rotation.x=-Math.PI/2;g.add(m);
  const fish=[];for(let i=0;i<3;i++){const f=add(SPH(.05,6),MP('#b9c6cc','kilap'),g,0,0,0,{edge:false,cs:false});f.scale.set(.5,.5,1.5);f.visible=false;fish.push(f)}g.userData={m,fish};g.visible=false;world.add(g);return s.net=g}
function stepSamp(dt){const sp=dt*(S.speed||1);for(const s of SAMP){const b=s.b,L=s.man.userData.limbs;if(!b.visible||b.userData.trip||!b.parent){if(s.st!=='row'){sampEnd(s);s.st='row';s.tgt=sampPick(s)}continue}
    const P=b.position;s.t+=sp;
    if(s.st==='row'){const dx=s.tgt[0]-P.x,dz=s.tgt[1]-P.z,d=Math.hypot(dx,dz);
      if(d<.6){s.st=s.next;s.next=s.st==='net'?'fish':'net';s.t=0;s.dur=60+Math.random()*90;if(s.st==='fish'){s.rod=add(CYL(.008,.014,1.5,4),MP('#3a3532'),L.body,0,.72,.5,{rx:1.05,edge:false,cs:false});s.line=add(BX(.004,.8,.004),glow('#f6f4ef'),s.man,0,.25,1.45,{edge:false,cs:false,noink:true});s.bite=10+Math.random()*15}
        else{s.man.rotation.y=Math.PI/2;sampNet(s)}continue}
      let vx=dx/d,vz=dz/d,close=false;for(const q of sampObstacles(b)){if(q.tg)continue;const ox=P.x-q.x,oz=P.z-q.z,dd=Math.hypot(ox,oz);if(dd<5.5&&dd>.01){const w=(5.5-dd)/5.5*2.8;vx+=ox/dd*w;vz+=oz/dd*w;if(dd<3.3&&ox*Math.sin(b.rotation.y)+oz*Math.cos(b.rotation.y)<0)close=true}}
      if(P.x<coastX(Math.max(-8,Math.min(62,P.z)))+11)vx+=1.6;const want=Math.atan2(vx,vz);let df=want-b.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));b.rotation.y+=Math.max(-1.1*sp,Math.min(1.1*sp,df));
      const stroke=Math.max(0,Math.sin(T*2.6+s.ph)),v=close?0:(.45+.75*stroke)*(Math.abs(df)>1.2?.4:1);P.x+=Math.sin(b.rotation.y)*v*sp;P.z+=Math.cos(b.rotation.y)*v*sp;
      sampRow(s,b,L);wakeFor(b,s.wk,dt,.3);if(s.t>90){s.tgt=sampPick(s);s.t=0}}
    else if(s.st==='fish'){L.aL.rotation.x=L.aR.rotation.x=-1.1;if(s.rod)s.rod.rotation.x=1.05+Math.sin(T*1.3+s.ph)*.05;
      if(s.t>s.bite){s.bite=s.t+14+Math.random()*18;if(s.rod){s.rod.rotation.x=.55;wait(.6,()=>{if(s.rod)s.rod.rotation.x=1.05})}if(Math.random()<.6)bubble(s.man,rpk(['Dapat '+rpk(FISHS)+'!','Umpannya dimakan!','Lumayan buat lauk','Sepi ikan…']),2.2,'',1.2)}
      if(s.t>s.dur){sampEnd(s);s.st='row';s.t=0;s.tgt=sampPick(s)}}
    else if(s.st==='net'){const g=sampNet(s),m=g.userData.m,f=b.rotation.y,sx=Math.cos(f),sz=-Math.sin(f),B0=[P.x+sx*.5,P.z+sz*.5],B1=[P.x+sx*2.6,P.z+sz*2.6],wy=-.28+TIDE,c=s.t%10;
      let r=.3,p=0,y=wy,show=true,lift=0;
      if(c<1.2){const k=c/1.2;r=.3+k*1.2;p=k;y=wy+Math.sin(k*Math.PI)*1.2+.35*(1-k);L.aL.rotation.x=L.aR.rotation.x=-2.6+k*2.2;s.spl=1}
      else if(c<5){r=1.5;p=1;y=wy-.04;L.aL.rotation.x=L.aR.rotation.x=-.4;if(s.spl){s.spl=0;for(let i=0;i<12;i++){const a=i/12*6.283;foam(B1[0]+Math.cos(a)*1.4,B1[1]+Math.sin(a)*1.4,Math.cos(a)*.5,Math.sin(a)*.5,.35,1.2)}}}
      else if(c<8){const k=(c-5)/3;r=1.5-k*1.2;p=1-k*.85;y=wy-.04+k*.08;const w=Math.sin(T*7)*.6;L.aL.rotation.x=-1.2+w;L.aR.rotation.x=-1.2-w}
      else if(c<9.2){const k=(c-8)/1.2;r=.3;p=.15*(1-k);y=wy+k*.8;lift=1;L.aL.rotation.x=L.aR.rotation.x=-2.3}
      else{show=false;L.aL.rotation.x=L.aR.rotation.x=-.4}
      g.visible=show;g.position.set(B0[0]+(B1[0]-B0[0])*p,y,B0[1]+(B1[1]-B0[1])*p);m.scale.set(r,r,1);
      g.userData.fish.forEach((fi,i)=>{fi.visible=lift>0;if(lift){fi.position.set((i-1)*.07,-.08+Math.abs(Math.sin(T*8+i))*.2,0);fi.rotation.z=Math.sin(T*14+i)*.8}});
      if(c<dt*1.5&&s.t>11&&Math.random()<.35)bubble(s.man,rpk(['Tebar jaring!','Ayo, masuk ikannya…','Lumayan dapat '+rpk(FISHS)]),2,'',1.2);
      if(s.t>s.dur&&c>9.3){sampEnd(s);s.st='row';s.t=0;s.tgt=sampPick(s)}}}}
sampInit();{let _sl=T;tween(1e12,()=>{const dt=Math.min(.05,Math.max(0,T-_sl));_sl=T;if(dt>0)try{stepSamp(dt)}catch(e){console.error(e)}})}

/* ===================== 5. ADU PENALTI (animasi) ===================== */
function penaltyShootout(ft,a,b,cl,orig,D,show,done){const Dz=ft.d/2,gz=Dz-.12,spot=Dz-1.9,ry=ft.ry||0,W=(x,z)=>LW(ft,x,z),put=(o,x,z,face)=>{const P=W(x,z);o.position.set(P[0],.1,P[1]);o.rotation.y=ry+(face||0)};
  const TM=[[],[]],GK=[null,null];cl.forEach((q,i)=>{const U=orig[i].userData;rest(q);if(U.gk)GK[U.tm]=q;else TM[U.tm].push(q)});for(let t=0;t<2;t++)if(!GK[t])GK[t]=TM[t].pop();
  TM.forEach((arr,t)=>arr.forEach((q,i)=>put(q,(t?.5:-.5),-1.2+i*.45,0)));
  const ball=add(SPH(.09,10),MP('#f6f4ef','kilap'),world,0,0,0,{edge:false,cs:false,ink:true});let pa=0,pb=0,i=0;show(0,0);
  const decided=()=>{const n0=Math.ceil(i/2),n1=Math.floor(i/2);if(i<=10){if(pa>pb+(5-n1)||pb>pa+(5-n0))return true;return i===10&&pa!==pb}return i%2===0&&pa!==pb};
  const kick=()=>{if(decided()||i>=20){world.remove(ball);if(pa===pb)pa++;done(pa>pb?0:1,pa,pb);return}
    const t=i%2,ks=TM[t],k=ks[Math.floor(i/2)%ks.length],kp=GK[1-t],other=GK[t],Lk=k.userData.limbs,Lp=kp.userData.limbs;
    put(kp,0,gz,Math.PI);Lp.body.rotation.z=0;Lp.aL.rotation.x=Lp.aR.rotation.x=-.4;Lp.aL.rotation.z=.6;Lp.aR.rotation.z=-.6;put(other,t?-1.4:1.4,-.2,0);
    put(k,0,spot-1.3,0);{const P=W(0,spot);ball.position.set(P[0],.19,P[1])}
    bubble(k,rpk(['Bismillah…','Pasti masuk!','Tenang…']),1.2,'',1.5);
    const side=Math.random()<.5?-1:1,miss=Math.random()<.1,tx=miss?side*(.95+Math.random()*.3):side*(.22+Math.random()*.46),ty=.15+Math.random()*.55,kd=Math.random()<.5?-1:1,save=!miss&&kd===side&&Math.random()<.55;
    tween(.9,q=>{put(k,0,spot-1.3+q*1.0,0);const sw=Math.sin(q*14);Lk.lL.rotation.x=sw*.6;Lk.lR.rotation.x=-sw*.6},()=>{Lk.lR.rotation.x=-1.4;Lk.lL.rotation.x=.3;
      tween(.45,q=>{const e=save?Math.min(1,q*1.1):q;const zz=spot+(gz+(save?-.25:miss?.6:.3)-spot)*e,xx=tx*e,P=W(xx,zz);ball.position.set(P[0],.12+ty*e+Math.sin(e*Math.PI)*.15,P[1]);
        put(kp,kd*.55*q,gz,Math.PI);Lp.body.rotation.z=kd*1.15*q;Lp.aL.rotation.x=Lp.aR.rotation.x=-.4-2.2*q},()=>{
        if(save){const P0=[ball.position.x,ball.position.z];tween(.5,q=>{const P=W(tx*(1-q*.6),gz-.25-q*1.4);ball.position.set(P[0],.12+Math.sin(q*Math.PI)*.4,P[1])});bubble(kp,'Ditepis!',1.4,'',1.5)}
        else if(miss){bubble(k,'Yaah… melenceng!',1.4,'',1.5)}
        else{if(t)pb++;else pa++;bubble(k,'GOL!',1.4,'',1.5);D.forEach(d=>{if(d.ti===t){d.mode='cheer';d.amp=.14}});wait(1.6,()=>D.forEach(d=>{d.mode='clap';d.amp=.06}))}
        i++;show(pa,pb);rest(k);wait(1.7,()=>{Lp.body.rotation.z=0;Lp.aL.rotation.z=Lp.aR.rotation.z=0;put(k,(t?.5:-.5),-1.2+(Math.floor((i-1)/2)%ks.length)*.45,0);kick()})})})};
  wait(1.5,kick)}

/* ===================== 6. ARAK-ARAKAN JUARA: konvoi motor, pickup, mobil berbendera ===================== */
function flagPole(g,c,x,y,z,h=.9){seg(g,[x,y,z],[x,y+h,z],.012,.012,MP('#cfcac2'));const f=new THREE.Mesh(new THREE.PlaneGeometry(.4,.26),MP(c,'baju',{ds:true}));f.position.set(x,y+h-.14,z-.21);f.rotation.y=Math.PI/2;g.add(f);return f}
function arakKonvoi(W,ft){const st=LW(ft,ft.w/2+.9,0),pt=W.pt(),n0=nearestOnEdge(st[0],st[1]),s0=n0.e.pts[n0.i];let pts=route(s0[0],s0[1],pt[0],pt[1]);if(!pts||pts.length<2)return;
  const vs=[],fl=[];
  for(let k=0;k<3;k++){const m=motor();fl.push(flagPole(m,W.c,0,1.0,-.5));vs.push(m)}
  {VCOL=W.c;const pk=vehicle('pickup');VCOL=null;for(let k=0;k<3;k++){const p=person({shirt:W.c,pants:'#f6f4ef',type:.7});p.scale.setScalar(.9);p.position.set((k-1)*.24,.47,-.55+(k%2)*.18);p.rotation.y=Math.PI*(k%2);flagOf(p,W.c);pk.add(p);const L=p.userData.limbs;L.aL.rotation.x=-2.7}fl.push(flagPole(pk,W.c,.38,.6,-.95,1.1));vs.push(pk)}
  {VCOL=rpk(['#f6f4ef','#2b2420','#c2412f']);const sd=vehicle('sedan');VCOL=null;fl.push(flagPole(sd,W.c,0,.86,-.2,.8));vs.push(sd)}
  log('Konvoi juara '+W.tim+' — motor, pickup & mobil berbendera — meluncur ke '+W.n+'!','ok');
  vs.forEach((v,k)=>wait(k*1.7,()=>{v.position.set(s0[0],.04,s0[1]);world.add(v);mover(v,pts,3.2,.6,()=>{bubble(v,rpk(['Tin tin!','JUARA!','Ole ole!']),1.6,'',1.6)})}));
  let hk=0;tween(70,()=>{fl.forEach((f,k)=>f.rotation.x=Math.sin(T*6+k)*.25);if(T>hk){hk=T+3;const v=rpk(vs);if(v.parent)bubble(v,rpk(['Tin tin tin!','JUARA!',W.s+'!','Ole ole ole!']),1.4,'',1.7)}},()=>vs.forEach(v=>world.remove(v)))}
{const a2=arakJuara;arakJuara=function(W,ft){try{arakKonvoi(W,ft)}catch(e){console.error(e)}return a2.apply(this,arguments)}}

/* ===================== 7. BUPATI SAMBANGI KAMPUNG JUARA (relawan + media, foto bersama, terbit di berita) ===================== */
function bupatiVisit(W,pt,grp){const n0=nearestOnEdge(pt[0],pt[1]),s0=n0.e.pts[n0.i];let dx=s0[0]-pt[0],dz=s0[1]-pt[1];const dl=Math.hypot(dx,dz)||1,f=[dx/dl,dz/dl],sd=[f[1],-f[0]],
    at=(a,b)=>[pt[0]+sd[0]*a+f[0]*b,pt[1]+sd[1]*a+f[1]*b],look=Math.atan2(f[0],f[1]),ppl=[];
  const bup=person({shirt:'#b5523b',pants:'#2b2420',type:.35});
  const rel=[0,1,2].map(()=>{const p=person({shirt:'#e8692c',pants:'#2f3a4a'});box(p.userData.limbs.body,.16,.06,.012,'#f6f4ef',0,.7,.077,{edge:false,cs:false});return p});
  const reps=[['#6b8fc2'],['#2b2420'],['#c2412f'],['#3f8a5e'],['#7b5ea7']].map(([c])=>{const p=person({shirt:c,pants:'#3a3532',type:.55});box(p.userData.limbs.body,.16,.05,.012,'#f6f4ef',0,.7,.077,{edge:false,cs:false});return p});
  const line=[[bup,.85,0],[rel[0],-.85,0],[rel[1],1.7,-.2],[rel[2],-1.7,-.2]],cap=grp&&grp[0];
  log('Bupati Haris bersama relawan dan rombongan media menyambangi '+W.n+' merayakan juara '+W.tim+'.','ok');
  toast('🎉','Bupati datang ke '+W.n,'Foto bersama juara '+W.tim+', diliput berbagai media.','Lihat',()=>{cam.follow=null;cam.t.set(pt[0],0,pt[1]);cam.dist=Math.min(cam.dist,16)});
  let arrived=0;const total=line.length+reps.length;
  const go=(p,to,face,k)=>wait(k*.45,()=>walkP(p,s0,to,2,()=>{p.rotation.y=face;ppl.push(p);if(++arrived===total)shoot()}));
  line.forEach(([p,a,b],k)=>go(p,at(a,b),look,k));
  reps.forEach((p,k)=>{const to=at((k-2)*.8,3.3+Math.abs(k-2)*.3);go(p,to,Math.atan2(pt[0]-to[0],pt[1]-to[1]),k+line.length)});
  function shoot(){if(cap&&cap.parent)cap.rotation.y=look;reps.forEach(r=>withCamera(r));bup.userData.limbs.aR.rotation.x=-.9;bubble(bup,'Selamat '+W.tim+'! Bangga sama anak-anak '+W.n+'!',2.6,'',1.7);
    rel.forEach(r=>{const L=r.userData.limbs;L.aL.rotation.x=L.aR.rotation.x=-2.6});
    let n=0;const LN=['Senyum, Pak Bupati!','Pialanya diangkat!','Rapat dikit, satu lagi!','Lihat ke sini semua!'];
    const sh=()=>{if(n++>=10){publish();return}const r=reps[n%reps.length];if(r.parent){flashAt(r);bubble(r,n%3===1?rpk(LN):'Cekrek!',.9,'',1.7)}wait(.8+Math.random()*.5,sh)};wait(1.2,sh)}
  function publish(){S.apprMod+=1;
    log('📰 Kabar Tanjung: "Bupati Haris Sambangi '+W.n+', Foto Bersama Juara '+W.tim+' dan Relawan". TVRI Tanjung, Radio Pesisir FM & Tanjung.id ikut menayangkan.','ok');
    toast('📰','Berita hari ini','Foto Bupati bersama juara '+W.tim+' & relawan terbit di Kabar Tanjung, TVRI Tanjung, Radio Pesisir FM, Tanjung.id.');
    wait(4,()=>ppl.forEach((p,k)=>wait(k*.3,()=>{const L=p.userData.limbs;L.aL.rotation.z=L.aR.rotation.z=0;rest(p);walkP(p,[p.position.x,p.position.z],s0,2.2,()=>world.remove(p))})))}}
{const p0=pesta;pesta=function(W,pt,grp,D){const r=p0.apply(this,arguments);try{wait(6,()=>bupatiVisit(W,pt,grp))}catch(e){console.error(e)}return r}}
