/* Mafia: Kota Kecil — batch8/9: Balap Liar (preman, SPBU, jam 00.00) & Balap Resmi Pemerintah (mingguan), papan klasemen live,
   perayaan juara, rekor juara (S.records / S.champ), menu Event & menu Rekor.
   Pembalap mengikuti graf jalan (EDGES/posAt + turnPt di tikungan), 2 putaran.
   State tersimpan: S.balap (jadwal liar), S.brWeek (minggu balap resmi), S.records [{nm,ev,g,s,b,last}], S.champ {ev:nama juara terakhir}. */
const RUTE={
  a:{n:'Rute A · Lingkar dalam alun-alun',p:['N1','M0','M1','MK','S1','K1','W1','P1','N1']},
  b:{n:'Rute B · Lingkar besar barat–tengah–tenggara',p:['W8','W2','K2','W5','P3','S2','C4','MK','M1','M0','N1','P1','W8']},
  g:{n:'Sirkuit Kota · Lingkar luar + tengah',p:['RN','RE','M1','M0','N1','P1','W8','W0','N2','C1','C2','C4','S2','P3','W5','K2','W2','W1','RW','RN']}};
/* pool nama tetap: orang yang sama bisa kembali di balapan berikutnya */
const PREMN=['Bram "Knalpot"','Ucok Rem Blong','Joni Kopling','Dedi Gas Pol','Asep Ninja','Rudi Jambret','Tole Drag','Iwan Bebek','Gilang RX','Komar Standar','Bendot','Yoyo Kawat'];
const RESMN=['Raka Pratama','Dewi Lestari','Fajar Nugraha','Bayu Saputra','Rendi Kurniawan','Sinta Maharani','Agus Setiawan','Yoga Firmansyah','Nanda Prakoso','Tegar Wibowo'];
const EVN={liar:'Balap Liar',resmi:'Balap Resmi',futsal:'Turnamen Futsal',mancing:'Turnamen Mancing'};
let RACE=null;

/* ---------- rekor juara ---------- */
const REC=()=>Array.isArray(S.records)?S.records:(S.records=[]);
const CHAMP=()=>S.champ&&typeof S.champ==='object'?S.champ:(S.champ={});
function recAdd(ev,top){top.slice(0,3).forEach((nm,i)=>{if(!nm)return;let r=REC().find(x=>x.nm===nm&&x.ev===ev);if(!r){r={nm,ev,g:0,s:0,b:0,last:0};REC().push(r)}r[['g','s','b'][i]]++;if(!i)r.last=S.cal||1});if(top[0])CHAMP()[ev]=top[0]}
const titles=nm=>REC().filter(r=>r.nm===nm).reduce((a,r)=>a+r.g,0);
function tagOf(nm,ev){if(CHAMP()[ev]===nm)return '👑 Juara bertahan';const n=titles(nm);return n?'🏅 x'+n:''}
const lbl=(nm,ev)=>{const t=tagOf(nm,ev);return t?nm+' ('+t+')':nm};
function pickPool(pool,n,ev){const L=pool.slice().sort(()=>Math.random()-.5).slice(0,n),c=CHAMP()[ev];if(c&&pool.includes(c)&&!L.includes(c)&&Math.random()<.6)L[n-1]=c;return L}
function fireworks(x,z,sec){let fw=0;tween(sec,()=>{if(T>fw){fw=T+.9+Math.random()*.6;burst(x-4+Math.random()*8,5+Math.random()*2.5,z-4+Math.random()*8)}})}
function buzz(posts){try{posts.forEach(([f,t],i)=>wait(1+i*2.5,()=>{const a=sacc(f);if(a)spost(a,t,{topic:'umum',sent:1})}))}catch(e){}}

/* ---------- rute & posisi (tikungan dibulatkan dengan turnPt) ---------- */
function ruteSeg(nodes){const S2=[];let L=0;for(let i=0;i<nodes.length-1;i++){const a=nodes[i],b=nodes[i+1];let e=EDGES.find(x=>x.a===a&&x.b===b),d=1;if(!e){e=EDGES.find(x=>x.a===b&&x.b===a);d=-1}if(!e)throw Error('rute putus '+a+'-'+b);S2.push({e,d,s0:L,nd:nodes[i+1]});L+=e.len}return{S:S2,L}}
function rutePos(R2,s,lat){s=((s%R2.L)+R2.L)%R2.L;const n=R2.S.length;let k=n-1;while(k>0&&R2.S[k].s0>s)k--;const g=R2.S[k],ls=s-g.s0,rem=g.e.len-ls;
  if(rem<TRN){const nx=R2.S[(k+1)%n];return turnPt(g.e,g.d,nx.e,nx.d,g.nd,lat,(TRN-rem)/(2*TRN))}
  if(ls<TRN){const pv=R2.S[(k+n-1)%n];return turnPt(pv.e,pv.d,g.e,g.d,pv.nd,lat,(TRN+ls)/(2*TRN))}
  return posAt(g.e,g.d,ls,lat)}
/* peta mini SVG untuk panel pilihan */
function ruteSVG(key,w){const xs=[-14,52],zs=[-12,66],sx=v=>((v-xs[0])/(xs[1]-xs[0])*100).toFixed(1),sz=v=>((v-zs[0])/(zs[1]-zs[0])*118).toFixed(1);
  const ln=EDGES.filter(e=>!e.out).map(e=>'<polyline points="'+e.pts.map(p=>sx(p[0])+','+sz(p[1])).join(' ')+'" stroke="#bdb5a6" stroke-width="2.4" fill="none"/>').join('');
  const r=ruteSeg(RUTE[key].p),hl=r.S.map(g=>'<polyline points="'+g.e.pts.map(p=>sx(p[0])+','+sz(p[1])).join(' ')+'" stroke="#d2382c" stroke-width="3.2" fill="none" stroke-linecap="round"/>').join('');
  const st=ND[RUTE[key].p[0]];return '<svg viewBox="0 0 100 118" width="'+(w||130)+'" style="background:#efe8d8;border-radius:8px">'+ln+hl+'<circle cx="'+sx(st[0])+'" cy="'+sz(st[1])+'" r="3" fill="#222"/><text x="'+(+sx(st[0])+4)+'" y="'+(+sz(st[1])-3)+'" font-size="7" fill="#222">START</text></svg>'}
const RCOL=['#c8382c','#2f6fd0','#e3b23c','#2b2420','#3aa35a','#a040c0'];
function racerMesh(i,car){if(car)return vehicle('sedan');const g=new THREE.Group();g.userData.wheels=[];g.userData.len=1.15;g.userData.hw=.24;const c=RCOL[i%6];premanBike(g,i%2,c);riderPisah(g,'preman',{jk:['#1d1b1a','#2b2420','#3a3532','#4a3b30'][i%4],hm:c,sy:.52,sz:-.14,hy:.66,hz:.3,lean:.22});vehStyle(g,3);return g}

/* ---------- papan klasemen live ---------- */
let LB=null;
function lbShow(title){if(!LB){LB=document.createElement('div');LB.id='raceLB';LB.style.cssText='position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:30;background:rgba(28,24,22,.88);color:#f6f0e4;border-radius:10px;padding:8px 10px;font:12px/1.35 system-ui,sans-serif;min-width:290px;pointer-events:none;box-shadow:0 4px 14px rgba(0,0,0,.3)';document.body.appendChild(LB)}LB.dataset.t=title;LB.style.display='block'}
function lbHide(){if(LB)LB.style.display='none'}
function lbDraw(rc,R2,ev,order){const goal=R2.L*2,L=rc.slice().sort((a,b)=>{const fa=order.indexOf(a),fb=order.indexOf(b);if(fa>=0||fb>=0)return(fa<0?99:fa)-(fb<0?99:fb);return b.s-a.s}),ld=L[0];
  LB.innerHTML='<div style="font-weight:700;margin-bottom:4px">🏁 '+LB.dataset.t+'</div><table style="border-collapse:collapse;width:100%">'+L.map((r,i)=>{const f=order.indexOf(r),lap=Math.min(2,Math.floor(Math.max(0,r.s)/R2.L)+1),t=tagOf(r.nm,ev);
    const gap=f>=0?'🏁 selesai':i===0?Math.round(Math.max(0,r.s)/goal*100)+'%':'+'+Math.round(ld.s-r.s)+' m';
    return '<tr style="'+(i===0?'background:rgba(227,178,60,.35);font-weight:700':'')+'"><td style="padding:1px 5px">'+(i+1)+'</td><td style="padding:1px 5px;white-space:nowrap">'+r.nm+(t?' <small style="color:#ffd34f">'+t+'</small>':'')+'</td><td style="padding:1px 5px;white-space:nowrap">Lap '+lap+'/2</td><td style="padding:1px 5px;text-align:right;white-space:nowrap">'+gap+'</td></tr>'}).join('')+'</table>'}

/* ---------- mesin balapan ---------- */
function runRace(o){const R2=ruteSeg(RUTE[o.rute].p),goal=R2.L*2;
  const rc=o.names.map((nm,i)=>{const g=racerMesh(i,o.cars&&i%2===1);world.add(g);return{nm,g,i,s:-(i>>1)*1.6-.2,lat:(i%2?.55:-.55),v0:o.v0+Math.random()*o.dv+(tagOf(nm,o.ev)?.4:0),ph:Math.random()*6,fin:0,v:0}});
  const place=(r,dt)=>{const p=rutePos(R2,r.s,r.lat);r.g.position.set(p[0],.04,p[1]);const w=Math.atan2(p[2],p[3]);if(!dt){r.g.rotation.y=w;return}let d=w-r.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));const mr=dt*(2+r.v*.6);r.g.rotation.y+=Math.max(-mr,Math.min(mr,d*Math.min(1,dt*9)))};rc.forEach(r=>place(r,0));
  const order=[];let t=-3,last=performance.now(),cd=3,end=0,lbt=0;RACE={rc,o};lbShow(o.title);lbDraw(rc,R2,o.ev,order);
  bubble(rc[0].g,'3…',1,'',1.6);
  const step=()=>{const now=performance.now(),dt=Math.min(.1,(now-last)/1000)*(S.paused?0:1);last=now;t+=dt;
    if(t<0){const c=Math.ceil(-t);if(c<cd){cd=c;bubble(rc[0].g,c+'…',.9,'',1.6)}}
    else{if(cd>0){cd=0;bubble(rc[0].g,'GAS! 🏁',1.2,'ok',1.6)}
      for(const r of rc){const tgt=r.fin?0:r.v0*(1+.14*Math.sin(t*.8+r.ph)+.06*Math.sin(t*2.3+r.ph*2));r.v+=(tgt-r.v)*Math.min(1,dt*(r.fin?1.5:.9));r.s+=r.v*dt;place(r,dt);
        const wh=r.g.userData.wheels;if(wh)for(const w of wh)w.rotation.x-=r.v*dt*3;
        if(!r.fin&&r.s>=goal){r.fin=1;order.push(r);const t1=tagOf(r.nm,o.ev);bubble(r.g,order.length===1?'JUARA! 🏆'+(t1?' '+t1:''):'#'+order.length,2.2,order.length===1?'ok':'',1.6)}}
      if(order.length===rc.length&&!end)end=t}
    if(LB&&(lbt-=dt)<=0){lbt=.15;lbDraw(rc,R2,o.ev,order)}
    if(end&&t-end>3){const wp=order[0].g.position,W=[wp.x,wp.z];rc.forEach(r=>world.remove(r.g));if(rc.some(r=>cam.follow===r.g))cam.follow=me.o;RACE=null;lbHide();o.done(order.map(r=>r.nm),W,order.map(r=>RCOL[r.i%6]));return}
    requestAnimationFrame(step)};requestAnimationFrame(step);
  toast('🏁',o.title,RUTE[o.rute].n+' · 2 putaran · '+rc.length+' pembalap','Tonton',()=>{const lead=rc.reduce((a,b)=>b.s>a.s?b:a);cam.follow=lead.g});
  return rc}

/* ---------- sesi foto juara bersama Bupati + kerumunan warga ---------- */
function photoOp(x,z,face,winNm,shirt,sec){const grp=[],f=face,cx=Math.sin(f),cz=Math.cos(f),sx=Math.cos(f),sz=-Math.sin(f);
  const W=person({shirt:shirt||'#c8382c',pants:'#2f2a26'});W.position.set(x+sx*.35,.04,z+sz*.35);W.rotation.y=f;world.add(W);grp.push(W);
  const bup=person({shirt:'#b5523b',pants:'#2b2420',type:.35});bup.position.set(x-sx*.35,.04,z-sz*.35);bup.rotation.y=f;world.add(bup);grp.push(bup);
  {const L=W.userData.limbs;if(L){L.aR.rotation.x=-2.6;L.aL.rotation.x=-.3}const Lb=bup.userData.limbs;if(Lb)Lb.aL.rotation.x=-1}
  const reps=[];for(let i=0;i<2;i++){const r=person({shirt:i?'#6b8fc2':'#2b2420',pants:'#3a3532',type:.55});try{withCamera(r)}catch(e){}r.position.set(x+cx*2.2+sx*(i?.8:-.8),.04,z+cz*2.2+sz*(i?.8:-.8));r.rotation.y=f+Math.PI;world.add(r);grp.push(r);reps.push(r)}
  const crowd=[];for(let i=0;i<16;i++){const a=(i/15-.5)*2.4,rr=3.2+(i%3)*.7,px=x+cx*rr*Math.cos(a)+sx*rr*Math.sin(a),pz=z+cz*rr*Math.cos(a)+sz*rr*Math.sin(a),p=person();p.position.set(px,.04,pz);p.rotation.y=Math.atan2(x-px,z-pz);world.add(p);grp.push(p);crowd.push(p)}
  bubble(bup,'Selamat, '+winNm.split(' ')[0]+'!',2.4,'',1.6);wait(2.5,()=>bubble(W,'Terima kasih, Pak Bupati!',2.2,'ok',1.6));
  let n=0;const shoot=()=>{if(n++>=7)return;const r=reps[n%2];if(r.parent){try{flashAt(r)}catch(e){}bubble(r,n%3===1?'Senyum… tahan!':'Cekrek!',.9,'',1.7)}wait(1+Math.random()*.6,shoot)};wait(3.5,shoot);
  const CH=['Hebat!','Juara!','Mantap!','Hidup Tanjung Sari!','Keren!'];
  tween(sec,()=>{for(let i=0;i<crowd.length;i++){const p=crowd[i];p.position.y=.04+Math.max(0,Math.sin(T*7+i*1.7))*.09}if(Math.random()<.02){const p=crowd[Math.floor(Math.random()*crowd.length)];bubble(p,CH[Math.floor(Math.random()*CH.length)],1.5)}},()=>grp.forEach(o=>world.remove(o)));
  fireworks(x,z,Math.min(sec,16));cam.follow=null;cam.t.set(x,0,z);cam.dist=Math.min(cam.dist,20);return grp}

/* ---------- 1. BALAP LIAR (preman) ---------- */
function liarModal(b){const pick4=pickPool(PREMN,4,'liar'),opt=k=>`<button class="opt" type="button" data-r="${k}" style="display:flex;gap:10px;align-items:center">${ruteSVG(k,110)}<span><b>${RUTE[k].n}</b><small>${Math.round(ruteSeg(RUTE[k].p).L*2)} m total · 2 putaran</small></span></button>`;
  showModal(`<h2>Balap Liar · ${b.name}</h2><p>Balapan jalan <b>tepat jam 00.00</b> (${tgl((S.cal||1)+1,'h')}). 4 slot terisi preman: <b>${pick4.map(n=>lbl(n,'liar')).join(', ')}</b>.<br>HTM ${jt(.5)}/orang · juara ${jt(1.5)} · kamu sebagai panitia dapat ${jt(.5)}. Hati-hati CCTV & patroli.</p><div class="opts">${opt('a')}${opt('b')}<button type="button" id="cx">Batal</button></div>`,
    ()=>{$('#cx').onclick=hideModal;mbox.querySelectorAll('[data-r]').forEach(x=>x.onclick=()=>{hideModal();S.balap={rute:x.dataset.r,cal:(S.cal||1)+1,n:pick4,at:b.name};
      bubble(me.o,'Balap liar 00.00! HTM 500rb 🏁',3,'',1.9);if(b.g)bubble(b.g,'🏁 BALAP LIAR · 00.00 · '+RUTE[S.balap.rute].n.split(' · ')[0],4,'bad',(b.top||3)+1);
      log('Kamu sebar info balap liar di '+b.name+': '+RUTE[S.balap.rute].n+', jam 00.00. Peserta: '+pick4.map(n=>lbl(n,'liar')).join(', ')+'.','hot');render()})})}
function liarStart(){const B2=S.balap;if(!B2)return;S.balap=null;
  log('🏁 Balap liar dimulai! '+B2.n.map(n=>lbl(n,'liar')).join(', ')+' adu gas di '+RUTE[B2.rute].n+'.','hot');
  runRace({rute:B2.rute,names:B2.n,ev:'liar',v0:8.5,dv:3,title:'Balap Liar',done(ord,W){const was=CHAMP().liar===ord[0],t0=titles(ord[0]);recAdd('liar',ord);S.wallet+=.5;S.heat=Math.min(100,(S.heat||0)+4);
    log('🏆 Hasil balap liar: '+ord.map((n,i)=>(i+1)+'. '+n).join(' · ')+'. '+ord[0]+(was?' mempertahankan gelar,':t0?' juara lagi (🏅 x'+(t0+1)+'),':'')+' bawa pulang '+jt(1.5)+', kamu kantongi '+jt(.5)+' sebagai panitia.','ok');bubble(me.o,'+'+jt(.5),2,'ok',1.8);
    fireworks(W[0],W[1],9);
    buzz([[a=>a.k==='gosip','Semalam ada balap liar lagi! '+ord[0]+' juaranya'+(was?', juara bertahan nggak ada lawan 🔥':' 🔥')+' #BalapLiar'],[a=>a.k!=='media','Berisik banget tengah malam, motor ngebut. Katanya yang menang '+ord[0]+'. Polisi ke mana? 😤'],[a=>a.k==='influencer','Respect buat '+ord[0]+' 🏍️💨 (tapi jangan ditiru ya guys)']]);
    render();liarPolice()}})}
function liarPolice(){const nc=S.cctv?S.cctv.length:0,p=Math.min(.75,.3+nc*.06);if(Math.random()>=p||S.jailed){log('Polisi tidak mendeteksi balap liar malam ini. Aman.','ok');return}
  const via=nc&&Math.random()<.7?'rekaman CCTV lampu merah':'laporan warga yang terganggu suara knalpot';
  log('🚨 Polisi tahu soal balap liar lewat '+via+'. Kamu didatangi petugas.','hot');
  showModal(`<h2>Ketahuan Polisi</h2><p>Petugas Polres Tanjung Sari tahu balap liar ini dari ${via}. Kamu sebagai panitia mau apa?</p><div class="opts">
    <button class="opt" type="button" id="bs" ${S.wallet<.25?'disabled':''}><b>Suap ${jt(.25)}</b><small>${S.wallet<.25?'Uang di dompet kurang':'Belum tentu mempan, ada petugas yang jujur'}</small></button>
    <button class="opt" type="button" id="bj"><b>Terima ditahan 6 jam</b><small>Dibawa ke Polres Tanjung Sari, dompet aman</small></button></div>`,
    ()=>{const jail=w=>arrest(w,{to:'Polres Tanjung Sari',hours:6});
      $('#bs').onclick=()=>{hideModal();if(Math.random()<.35){log('Petugasnya jujur, suapmu ditolak mentah-mentah. Kamu diangkut ke Polres.','hot');S.heat=Math.min(100,(S.heat||0)+5);jail('Mencoba menyuap polisi soal balap liar.')}
        else{S.wallet-=.25;S.heat=Math.max(0,(S.heat||0)-2);log('Amplop '+jt(.25)+' berpindah tangan. Urusan balap liar "selesai di tempat".','hot');bubble(me.o,'Damai, Pak…',2,'',1.8);render()}};
      $('#bj').onclick=()=>{hideModal();jail('Panitia balap liar.')}})}
BA.spbu=(BA.spbu||[]).concat([{r:'P',l:'Promosi Balap Liar',note:'jam 00.00 · HTM Rp 500rb × 4',can:()=>S.balap?'Sudah dijadwalkan':RACE?'Balapan sedang jalan':true,fn(b){liarModal(b)}}]);

/* ---------- 2. BALAP RESMI PEMERINTAH ---------- */
const brWeek=()=>calOf(S.cal||1).wk;
const resmiCan=()=>S.role!=='pemerintah'?'Khusus Pemerintah':RACE?'Ada balapan jalan':S.brWeek===brWeek()?'Sudah minggu ini · buka lagi '+tgl((brWeek()+1)*7+1,'h'):S.kas<.035?'Kas kurang':true;
function resmiModal(){const nm=pickPool(RESMN,6,'resmi');showModal(`<h2>Balap Resmi Pemkab</h2><p>${RUTE.g.n} · 2 putaran · 6 peserta: ${nm.map(n=>lbl(n,'resmi')).join(', ')}.<br>Lalu lintas kota ditutup selama balapan. Hadiah ${jt(20)} / ${jt(10)} / ${jt(5)} dari kas. Juara foto bersama Bupati di garis finis (alun-alun).</p><div style="text-align:center">${ruteSVG('g',170)}</div><div class="opts"><button class="opt" type="button" id="go"><b>Mulai sekarang</b><small>Jatah minggu ini (${calOf(S.cal||1).wd})</small></button><button type="button" id="cx">Batal</button></div>`,()=>{$('#cx').onclick=hideModal;$('#go').onclick=()=>{hideModal();resmiStart(nm)}})}
function resmiStart(nm){nm=nm||pickPool(RESMN,6,'resmi');S.brWeek=brWeek();const hid=[];for(const a of agents){if(a.kind==='p'||a.dead||!a.o.visible||a.hold||a.follow)continue;a.outT=1e9;a.o.visible=false;hid.push(a)}
  log('📢 Pemkab menggelar Balap Resmi Tanjung Sari. Jalan utama ditutup sementara, lalu lintas dialihkan. Peserta: '+nm.map(n=>lbl(n,'resmi')).join(', ')+'.','ok');
  runRace({rute:'g',names:nm,ev:'resmi',v0:10,dv:3,title:'Balap Resmi Pemkab',done(ord,W,cols){hid.forEach(a=>{a.outT=.3+Math.random()*4});S.kas-=.035;S.apprMod=(S.apprMod||0)+2;
    const was=CHAMP().resmi===ord[0],t0=titles(ord[0]);recAdd('resmi',ord);
    log('🏆 Balap Resmi '+tgl(S.cal)+': 1. '+ord[0]+' ('+jt(20)+') · 2. '+ord[1]+' ('+jt(10)+') · 3. '+ord[2]+' ('+jt(5)+'). Hadiah dibayar dari kas daerah.','ok');
    const fin=ND.RN;photoOp(fin[0],fin[1]+1.9,Math.PI,ord[0],cols[0],24);
    wait(6,()=>{log('📰 Kabar Tanjung: "'+ord[0]+(was?' Pertahankan Gelar':t0?' Kembali Juara':' Juara')+' Balap Resmi Tanjung Sari". Foto bersama Bupati di alun-alun jadi halaman depan.','ok');
      toast('📰','Kabar Tanjung',ord[0]+' juara Balap Resmi'+(was?' (juara bertahan)':'')+', berfoto bersama Bupati. Kepuasan +2 · kas −'+jt(35))});
    buzz([[a=>a.k==='media','Balap Resmi Tanjung Sari sukses! Juara: '+ord[0]+(was?' (juara bertahan)':'')+'. Jalan sudah dibuka kembali. #BalapResmi'],[a=>a.k==='influencer','Seru banget nonton Balap Resmi di alun-alun! Selamat '+ord[0]+' 🏆'],[a=>a.k!=='media','Akhirnya ada balapan resmi, anak muda nggak perlu balap liar lagi 👍']]);
    render()}})}

/* ---------- 3. Turnamen Futsal & Turnamen Mancing: catat juara + perlakuan juara ---------- */
if(typeof arakJuara==='function'){const a0=arakJuara;arakJuara=function(W,ft){try{const was=CHAMP().futsal===W.tim;recAdd('futsal',[W.tim]);/* foto Bupati + kembang api sudah ada di 25-futsal-tribun (juaraFoto) */
  log('📰 Kabar Tanjung: "'+W.tim+(was?' Pertahankan Gelar':' Juara')+' Turnamen Futsal Antar-Kampung". Kapten tim berfoto bersama Bupati.','ok');
  buzz([[a=>a.k==='media',W.tim+' juara Turnamen Futsal Antar-Kampung'+(was?', juara bertahan!':'!')+' ⚽🏆'],[a=>a.k!=='media','Selamat buat '+W.tim+'! Kampung kita bangga 🎉']])}catch(e){console.error(e)}return a0.apply(this,arguments)}}
if(typeof festDone==='function'){const f0=festDone;festDone=function(W){try{const P=FN&&FN.P?FN.P.slice().sort((a,b)=>(b.best||0)-(a.best||0)).map(p=>p.nm):[W.nm],was=CHAMP().mancing===W.nm;recAdd('mancing',P[0]===W.nm?P:[W.nm]);
  if(was)log(W.nm+' mempertahankan gelar juara Turnamen Mancing!','ok');buzz([[a=>a.k==='media',W.nm+' juara Turnamen Mancing'+(was?' lagi':'')+'! Ikan '+W.fish+' '+String(W.best).replace('.',',')+' kg 🎣'],[a=>a.k!=='media','Pak Bupati foto bareng '+W.nm+' di dermaga, mantap 👏']])}catch(e){console.error(e)}return f0.apply(this,arguments)}}

/* ---------- 4. MENU EVENT ---------- */
if(POL.turnamen)POL.turnamen.ev=1;if(POL.festNelayan)POL.festNelayan.ev=1;
function evRow(ic,n,role,info,st,act){const ok=st===true;return `<div class="opt" style="display:flex;gap:10px;align-items:center;cursor:default"><span style="font-size:22px">${ic}</span><span style="flex:1"><b>${n}</b> <small style="opacity:.7">· ${role}</small><small>${info}</small><small style="color:${ok?'#3a8a4a':'#b5523b'}">${ok?'✔ Tersedia':'⏳ '+st}</small></span>${act?`<button type="button" class="main" data-ev="${act}" ${ok?'':'disabled'} style="min-width:76px">Gelar</button>`:''}</div>`}
function polSt(k){const p=POL[k];if(!p)return 'Tidak ada';if(S.role!=='pemerintah')return 'Khusus Pemerintah';if(done.has(k))return 'Masa jeda, belum bisa digelar lagi';return p.can?p.can():true}
function eventMenu(){
  showModal(`<h2>🎪 Event Kota</h2><p>Daftar event, siapa yang bisa menggelar, dan kapan tersedia. ${tgl(S.cal)}.</p><div class="opts">
    ${evRow('🏁','Balap Resmi','Pemerintah','Sirkuit kota 2 putaran · 1×/minggu (Senin–Minggu) · hadiah 20/10/5 jt dari kas · foto juara bersama Bupati',resmiCan(),'resmi')}
    ${evRow('⚽','Turnamen Futsal','Pemerintah','4 kampung · semifinal → final · arak-arakan & foto juara bersama Bupati · kas −Rp 1,5 miliar',polSt('turnamen'),'futsal')}
    ${evRow('🎣','Turnamen Mancing','Pemerintah','6 nelayan melaut 2 menit · ikan terberat menang · foto di dermaga · kas −Rp 1 miliar',polSt('festNelayan'),'mancing')}
    <button type="button" id="rk">🏅 Lihat Rekor Juara</button><button type="button" id="cx">Tutup</button></div>`,
  ()=>{$('#cx').onclick=hideModal;$('#rk').onclick=recMenu;mbox.querySelectorAll('[data-ev]').forEach(x=>x.onclick=()=>{const k=x.dataset.ev;hideModal();if(k==='resmi')resmiModal();else applyPol(k==='futsal'?'turnamen':'festNelayan')})})}

/* ---------- 5. MENU REKOR ---------- */
/* asal kampung juara: tim futsal = kampungnya, nelayan = Kampung Nelayan Pesisir, pembalap = kampung tetap (dari nama) */
function kampOf(r){const K=typeof KAMP!=='undefined'?KAMP:[];if(r.ev==='futsal'){const k=K.find(k=>k.tim===r.nm||k.n===r.nm);return k?k.n:r.nm}if(r.ev==='mancing')return 'Kampung Nelayan Pesisir';
  if(!K.length)return '–';let h=0;for(const c of r.nm)h=(h*31+c.charCodeAt(0))>>>0;return K[h%K.length].n}
function recMenu(){const L=REC().slice().sort((a,b)=>b.g-a.g||b.s-a.s||b.b-a.b||(b.last||0)-(a.last||0));
  const md=r=>[r.g?'🥇'+r.g:'',r.s?'🥈'+r.s:'',r.b?'🥉'+r.b:''].filter(Boolean).join(' ');
  const KS={};L.forEach(r=>{const k=kampOf(r);const o=KS[k]||(KS[k]={g:0,s:0,b:0});o.g+=r.g;o.s+=r.s;o.b+=r.b});const KL=Object.entries(KS).sort((a,b)=>b[1].g-a[1].g||b[1].s-a[1].s||b[1].b-a[1].b);
  showModal(`<h2>🏅 Rekor Juara</h2><p>Semua juara event kota: balap liar, balap resmi, futsal, mancing. 👑 = juara bertahan.</p>
    ${KL.length?`<h3 style="margin:6px 0 4px">🏘️ Prestasi per Kampung</h3><table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:10px"><tr style="text-align:left;border-bottom:1px solid #0002"><th>#</th><th>Kampung</th><th>Gelar</th><th>Medali</th></tr>
    ${KL.map(([k,o],i)=>`<tr style="border-bottom:1px solid #0001${i?'':';background:#f3d36b55'}"><td>${i+1}</td><td>${i?'':'🏆 '}${k}</td><td>${o.g?'🏅 x'+o.g:'–'}</td><td>${md(o)}</td></tr>`).join('')}</table><h3 style="margin:6px 0 4px">👤 Daftar Juara</h3>`:''}
    ${L.length?`<div style="max-height:52vh;overflow:auto"><table style="width:100%;border-collapse:collapse;font-size:13px"><tr style="text-align:left;border-bottom:1px solid #0002"><th>Nama</th><th>Kampung</th><th>Event</th><th>Gelar</th><th>Medali</th><th>Terakhir juara</th></tr>
    ${L.map(r=>`<tr style="border-bottom:1px solid #0001"><td>${CHAMP()[r.ev]===r.nm?'👑 ':''}${r.nm}</td><td>${kampOf(r)}</td><td>${EVN[r.ev]||r.ev}</td><td>${r.g?'🏅 x'+r.g:'–'}</td><td>${md(r)}</td><td>${r.last?tgl(r.last,'h'):'–'}</td></tr>`).join('')}</table></div>`:'<p><i>Belum ada juara tercatat. Gelar event dulu!</i></p>'}
    <div class="opts"><button type="button" id="cx">Tutup</button></div>`,()=>{$('#cx').onclick=hideModal})}

/* tombol HUD + tautan di Kantor Bupati (Balap Resmi pindah ke menu Event) */
{const hr=$('#hud-r'),mk=(id,ic,tt,fn)=>{if(!hr||document.getElementById(id))return;const b=document.createElement('button');b.className='ico';b.id=id;b.type='button';b.title=tt;b.setAttribute('aria-label',tt);b.textContent=ic;b.style.fontSize='17px';b.onclick=fn;hr.insertBefore(b,$('#bMe'))};
  mk('bEvent','🎪','Event kota',()=>{if(S.role)eventMenu()});mk('bRekor','🏅','Rekor juara',()=>{if(S.role)recMenu()})}
BA.kantor=(BA.kantor||[]).filter(a=>a.l!=='Gelar Balap Resmi').concat([{r:'G',l:'Event',note:'Balap Resmi, Turnamen Futsal, Turnamen Mancing',fn(){eventMenu()}}]);

/* jadwal: balap liar mulai saat kalender masuk hari target (00.00) */
setInterval(()=>{try{if(!S.role||S.paused||RACE||S.jailed)return;if(S.balap&&(S.cal||1)>=S.balap.cal)liarStart()}catch(e){console.warn('balap',e)}},1000);
