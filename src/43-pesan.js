/* PESAN di ponsel (tab ✉️ Pesan): komunikasi Preman ↔ Bos Mafia lewat chat, tidak perlu datang ke rumah bos.
   - Tawaran kerja (newOffer) masuk sebagai pesan dengan tombol Terima / Tolak.
   - meetBoss() tidak lagi menyuruh pemain jalan ke rumah bos: kalimat bos jadi pesan, kerjaan langsung jalan.
   - report() (lapor & bayaran) lewat pesan; bayaran langsung masuk dompet.
   - Tabrak lari: pemain jalan ke garasi rumah bos, pintu gulung naik, sedan hitam keluar dari garasi, lalu jalannya sama
     seperti dulu; setelah lapor, mobil masuk lagi ke garasi bos.
   - Curi mobil pesanan: preman NPC menjemput pemain naik motor ke Parkiran Padel / Parkiran Futsal (target ditandai cincin),
     joki menunggu di seberang. Mobil dibawa ke Showroom & Bengkel Jaya seperti biasa, tapi khusus pesanan bos: cat ulang &
     ganti plat (15 detik, pemain tetap di dalam mobil), lalu PEMAIN sendiri menyetir mobil ke garasi rumah bos → misi selesai, bayaran lewat pesan.
   Pesan tidak ikut tersimpan di save (riwayat chat mulai kosong setiap load). */
(function(){if(typeof meetBoss!=='function'||typeof renderPhone!=='function'){console.warn('43-pesan: modul mafia/ponsel tidak ada');return}
  const PS={th:{},urut:[],cur:null},ACT={};let aid=0;
  const jam=()=>{const d=$('#day');return d&&d.dataset.t||''};
  const thread=nm=>{if(!PS.th[nm])PS.th[nm]={nm,m:[],un:0};const i=PS.urut.indexOf(nm);if(i>=0)PS.urut.splice(i,1);PS.urut.unshift(nm);return PS.th[nm]};
  const fam=nm=>{const b=(BOSSES||[]).find(x=>x.nm===nm);return b?b.fam:''};
  /* kirim pesan: who 'b' (bos) | 'me' (pemain) | 'sys' (info); act = {terima, tolak, aktif()} */
  function pesan(nm,who,tx,act,diam){const T=thread(nm),m={who,tx,t:jam()};if(act){m.a=++aid;ACT[aid]=act}T.m.push(m);if(T.m.length>80)T.m.shift();
    const lihat=SOS.open&&SOS.tab==='pesan'&&PS.cur===nm;if(who==='b'&&!lihat){T.un++;phoneBadge()
      if(!diam)toast('💬','Pesan dari '+nm,tx,'Buka',()=>{PS.cur=nm;openPhone('pesan')})}
    if(SOS.open&&SOS.tab==='pesan')renderPhone()}
  window.pesanBos=pesan;
  /* angka merah di ikon ponsel = jumlah pesan bos yang belum dibaca saja (Kabar & Sosmed tidak dihitung) */
  const belum=()=>Object.values(PS.th).reduce((t,T)=>t+T.un,0);
  phoneBadge=function(){const d=document.getElementById('phDot');if(!d)return;const n=belum();d.style.display=n>0&&!(SOS.open&&SOS.tab==='pesan'&&PS.cur)?'grid':'none';d.textContent=n>99?'99+':n};phoneBadge();

  /* ===== tampilan ===== */
  {const st=document.createElement('style');st.textContent=`
#phone .tabs button{font-size:12px;padding:6px 2px}
#phone .pth{display:flex;gap:9px;align-items:center;padding:10px 2px;border-bottom:1px solid #eadfcd;cursor:pointer}
#phone .pth:hover{background:#f4ecdc}
#phone .pth .ls{color:#8a7f72;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#phone .pth .un{margin-left:auto;background:#c2412f;color:#fff;border-radius:9px;font-size:11px;font-weight:800;padding:1px 6px}
#phone .chd{display:flex;align-items:center;gap:8px;padding:2px 0 8px;border-bottom:1px solid #eadfcd;margin-bottom:8px}
#phone .chd button{border:2px solid #2b2420;border-radius:10px;background:#fbf3e4;font-weight:800;padding:2px 9px;cursor:pointer}
#phone .chat{display:flex;flex-direction:column;gap:6px}
#phone .bb{max-width:84%;padding:7px 10px;border-radius:14px;font-size:13px;line-height:1.35;word-wrap:break-word}
#phone .bb.b{align-self:flex-start;background:#fff;border:1px solid #e4d9c5;border-bottom-left-radius:4px}
#phone .bb.me{align-self:flex-end;background:#2b2420;color:#fbf3e4;border-bottom-right-radius:4px}
#phone .bb.sys{align-self:center;background:#efe5d3;color:#6f6458;font-size:11.5px;border-radius:9px;text-align:center}
#phone .bb .tm{font-size:10px;opacity:.55;margin-top:2px;text-align:right}
#phone .bb .ac{display:flex;gap:6px;margin-top:7px}
#phone .bb .ac button{flex:1;border:2px solid #2b2420;border-radius:10px;font-weight:800;font-size:12.5px;padding:5px 4px;cursor:pointer;background:#fbf3e4}
#phone .bb .ac button.y{background:#3f8a5e;border-color:#3f8a5e;color:#fff}
#phone .bb .ac button:disabled{opacity:.4;cursor:default}`;document.head.append(st)}
  const tabs=phone.querySelector('.tabs');{const n=tabs.querySelector('[data-t="news"]');if(n)n.textContent='📰 Kabar';
    const b=document.createElement('button');b.dataset.t='pesan';b.textContent='✉️ Pesan';b.onclick=()=>{SOS.tab='pesan';renderPhone()};tabs.append(b)}
  const av=nm=>{const c=['#2b2420','#7a1f22','#2f3e52','#3d4a3a'][[...nm].reduce((a,c)=>a+c.charCodeAt(0),0)%4];return'<div class="av" style="background:'+c+'">'+esc(nm.split(' ').map(w=>w[0]).join('').slice(-2))+'</div>'};
  const rp0=renderPhone;
  renderPhone=function(){if(!SOS.open||SOS.tab!=='pesan')return rp0.apply(this,arguments);
    phone.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t==='pesan'));$('#phT').textContent=jam();
    const B=$('#phB');let h='';
    if(PS.cur&&PS.th[PS.cur]){const T=PS.th[PS.cur];if(T.un){T.un=0;phoneBadge()}
      h='<div class="chd"><button type="button" data-k="back">‹</button>'+av(T.nm)+'<div><div class="nm">'+esc(T.nm)+'</div><div class="hd">'+esc(fam(T.nm))+'</div></div></div><div class="chat">';
      h+=T.m.map(m=>{const A=m.a&&ACT[m.a],on=A&&!A.selesai&&(!A.aktif||A.aktif());
        return'<div class="bb '+m.who+'">'+esc(m.tx)+(A?'<div class="ac"><button type="button" class="y" data-y="'+m.a+'" '+(on?'':'disabled')+'>✅ Terima</button><button type="button" data-n="'+m.a+'" '+(on?'':'disabled')+'>✖ Tolak</button></div>':'')+(m.who!=='sys'?'<div class="tm">'+esc(m.t)+'</div>':'')+'</div>'}).join('');
      h+='</div>';B.innerHTML=h;B.scrollTop=B.scrollHeight}
    else{PS.cur=null;h=PS.urut.length?PS.urut.map(nm=>{const T=PS.th[nm],l=T.m[T.m.length-1];return'<div class="pth" data-th="'+esc(nm)+'">'+av(nm)+'<div style="min-width:0"><div class="nm">'+esc(nm)+' <span class="hd">'+esc(fam(nm))+'</span></div><div class="ls">'+(l?esc((l.who==='me'?'Kamu: ':'')+l.tx):'')+'</div></div>'+(T.un?'<span class="un">'+T.un+'</span>':'')+'</div>'}).join(''):'<p class="hd" style="padding:8px 2px">Belum ada pesan. Bos-bos mafia akan mengirim tawaran kerja lewat sini.</p>';
      B.innerHTML=h;B.scrollTop=0}};
  $('#phB').addEventListener('click',e=>{if(SOS.tab!=='pesan')return;const t=e.target.closest('[data-th],[data-k],[data-y],[data-n]');if(!t)return;
    if(t.dataset.th){PS.cur=t.dataset.th;renderPhone();return}if(t.dataset.k==='back'){PS.cur=null;renderPhone();return}
    const id=+(t.dataset.y||t.dataset.n),A=ACT[id];if(!A||A.selesai||(A.aktif&&!A.aktif()))return;A.selesai=1;(t.dataset.y?A.terima:A.tolak)();renderPhone()});

  /* ===== tawaran kerja lewat pesan ===== */
  const ajak=o=>{const j=o.job,n=JOBN[j][0];return j==='curimobil'?'Ada pesanan mobil. Bagianmu '+o_pct(o)+'% harga jual. Anak buahku yang jemput kamu. Ambil?':
    j==='tagih'?'Ada kerjaan: '+n+'. Bagianmu 20% dari tagihan. Mau?':j==='rampok'?'Ada kerjaan besar: '+n+'. 60% hasil untukmu. Siap?':'Ada kerjaan: '+n+'. Bayaran '+jt(JOBN[j][1])+'. Mau?'};
  function terima(o){const bs=o.bs,nm=bs.nm;
    if(JOB){pesan(nm,'sys','Selesaikan kerjaan yang sekarang dulu.');ACTof(o).selesai=0;return}
    if(o.job==='rampok'&&S.anak<3){pesan(nm,'sys','Butuh minimal 3 anak buah untuk kerjaan ini.');ACTof(o).selesai=0;return}
    const i=OFFERS.indexOf(o);if(i<0||bs.out){pesan(nm,'sys','Tawaran ini sudah tidak berlaku.');return}
    OFFERS.splice(i,1);pesan(nm,'me','Siap, Bos. Gue ambil.');CURB=bs;JOB=o.job;
    const F={cargo:()=>jobCargo(),demo:()=>jobDemo(),rampok:()=>jobRampok(),tabrak:()=>jobTabrak(),bakar:()=>jobBakar(),cctv:()=>jobCctv(),tagih:()=>jobTagih(),curimobil:()=>curiPesanan(o)}[o.job];
    const go=()=>{try{F()}catch(e){console.error('pesan: kerjaan',o.job,e);JOB=null}render()};
    /* 46-ponsel-app.js: ojol gratis dari bos ke kendaraan pemain dulu, baru kerjaan dimulai */
    if(typeof window.sebelumKerja==='function')window.sebelumKerja(o,go);else go()}
  function tolak(o){const i=OFFERS.indexOf(o);if(i>=0)OFFERS.splice(i,1);pesan(o.bs.nm,'me','Maaf Bos, gue lagi nggak bisa.');
    wait(1.2,()=>pesan(o.bs.nm,'b',pick(['Ya sudah. Jangan keseringan nolak.','Oke. Masih banyak yang mau.','Hmm. Aku ingat ini.']),null,true));S.mafiaRel=(S.mafiaRel||0)-1;render()}
  const ACTof=o=>ACT[o._pa]||{};
  const nO0=newOffer;newOffer=function(){const n0=OFFERS.length,t0=toast;toast=()=>{};try{nO0.apply(this,arguments)}finally{toast=t0}
    if(OFFERS.length>n0){const o=OFFERS[OFFERS.length-1];pesan(o.bs.nm,'b',ajak(o),{terima:()=>terima(o),tolak:()=>tolak(o),aktif:()=>OFFERS.includes(o)&&!o.bs.out});o._pa=aid}};

  /* ===== bos bicara lewat pesan, bukan didatangi ===== */
  meetBoss=function(lines,cb){const bs=CURB||bossesInit()[0],nm=bs?bs.nm:'Bos';
    lines.forEach((l,i)=>pesan(nm,'b',String(l).replace(/^Ini bagianmu: (.*)$/,'Bagianmu $1 sudah aku transfer.'),null,i<lines.length-1));
    wait(.4,()=>cb&&cb())};
  const r0=report;report=function(pay,txt,cb){const bs=CURB||bossesInit()[0],t0=toast;
    pesan(bs?bs.nm:'Bos','me',String(txt).replace(/\s*(Lapor ke Bos\.?|Temui .*|Ambil bayaran.*)$/,'')||'Beres, Bos.');
    const cb2=cb;
    toast=()=>{};try{return r0.call(this,pay,txt,cb2)}finally{toast=t0}};

  /* ===== garasi rumah bos ===== */
  const fwd=b=>[Math.sin(b.ry||0),Math.cos(b.ry||0)],y0=b=>(b.y0||.12)+.03,spot=(b,len)=>LW(b,b.garasi.x,b.d/2-.22-len/2);
  const yOf=b=>{const f=fwd(b),F=LW(b,b.garasi.x,b.d/2);return q=>{const v=(q[0]-F[0])*f[0]+(q[1]-F[1])*f[1],k=Math.max(0,Math.min(1,(v+.3)/.9));return y0(b)+(.04-y0(b))*k}};
  /* lintasan jalan ↔ garasi: dari titik jalan R lengkung masuk lurus ke pintu, lalu ke petak garasi (dibalik untuk keluar) */
  function jalurGarasi(b,R,len){const f=fwd(b),Q=LW(b,b.garasi.x,b.d/2+.6),S0=spot(b,len),pr=Math.max(.8,(R[0]-Q[0])*f[0]+(R[1]-Q[1])*f[1]),C=[Q[0]+f[0]*pr,Q[1]+f[1]*pr],Y=yOf(b),out=[];
    const put=q=>{const l=out[out.length-1];if(!l||Math.hypot(q[0]-l[0],q[1]-l[1])>=.05)out.push([q[0],q[1],Y(q)])};
    for(let i=0;i<=50;i++){const u=i/50;put([R[0]*(1-u)*(1-u)+C[0]*2*u*(1-u)+Q[0]*u*u,R[1]*(1-u)*(1-u)+C[1]*2*u*(1-u)+Q[1]*u*u])}
    const n=Math.max(8,Math.round(Math.hypot(S0[0]-Q[0],S0[1]-Q[1])/.05));for(let i=1;i<=n;i++)put([Q[0]+(S0[0]-Q[0])*i/n,Q[1]+(S0[1]-Q[1])*i/n]);return out}
  const lajuT=t=>.6+t/2.2,halus=k=>k*k*(3-2*k);
  /* kosongkan garasi bos (mobil bawaan 41-garasi-elit atau mobil hasil misi sebelumnya) */
  function kosongkan(b,keep){const G=b.garasi;for(let i=PCARS.length-1;i>=0;i--){const v=PCARS[i];if(v!==keep&&v.userData.elit&&v.userData.elit.b===b){if(v.parent&&!v.userData.stolen)v.parent.remove(v);PCARS.splice(i,1)}}
    if(G.mobil&&G.mobil!==keep&&G.mobil.parent)G.mobil.parent.remove(G.mobil);G.mobil=null}
  /* mobil masuk garasi (maju), pintu ditutup, mobil tinggal di sana */
  function parkirGarasi(b,v,cb){if(!v.parent){cb&&cb();return}const G=b.garasi;if(!G){wait(20,()=>v.parent&&v.parent.remove(v));cb&&cb();return}
    kosongkan(b,v);pintuGarasi(b,1,1);PARKV.delete(v);
    animJalan(v,jalurGarasi(b,[v.position.x,v.position.z],v.userData.len||2.1),false,lajuT,halus,()=>{G.mobil=v;PARKV.add(v);wait(1,()=>pintuGarasi(b,0,1.3));cb&&cb()})}
  /* tabrak lari: pemain ke garasi bos → pintu naik → sedan hitam keluar ke jalan → jobTabrak lanjut dengan mobil ini */
  /* tabrak lari (menggantikan jobTabrak 10-kriminal.js): pemain jalan ke garasi bos → pintu naik → sedan hitam keluar garasi dan
     langsung belok di lajur jalan searah rute ke target (lintasan garasiJalur dari 41-garasi-elit.js), tanpa berhenti di tengah jalan,
     lalu tancap gas menabrak target. Setelah lapor lewat pesan, mobil masuk lagi ke garasi bos. */
  jobTabrak=function(){const C=agents.filter(a=>a.kind==='p'&&!a.dead&&a.st==='out'&&a.o.visible&&!a.fol&&a.o.parent===world);if(!C.length){pesan((CURB||bossesInit()[0]).nm,'b','Targetnya belum keluar rumah. Nanti saja.');JOB=null;return}
    const a=C[Math.floor(R()*C.length)],nm=(a.id&&a.id.nama)||'si target',b=bossB();
    meetBoss(['Ada yang tidak mau bayar utang: '+nm+'.','Bikin kayak kecelakaan. Ambil mobil hitam di garasiku.'],()=>{
      const G=b&&b.garasi,mulai=(car,keluar)=>{if(a.dead||!a.o.parent){pesan((CURB||bossesInit()[0]).nm,'b','Targetnya sudah masuk rumah. Batal dulu.');if(me.o){me.busy=0;me.o.visible=true}if(G){G.mobil=car;wait(1,()=>pintuGarasi(b,0,1.3))}else world.remove(car);JOB=null;CURB=null;return}
        if(me.o){me.busy=1;meFree();me.o.visible=false}cam.follow=car;bubble(car,'Kamu menyetir',2,'',1.6);
        a.keepBody=1;removeAgent(a);const o=a.o,n1=nearestOnEdge(o.position.x,o.position.z),e=n1.e,X=e.pts[n1.i];walkP(o,[o.position.x,o.position.z],X,.8,()=>{});
        keluar(X,()=>{const cx=car.position.x,cz=car.position.z,fx=Math.sin(car.rotation.y),fz=Math.cos(car.rotation.y);let r=route(cx,cz,X[0],X[1]);
          while(r.length>2&&Math.hypot(r[0][0]-cx,r[0][1]-cz)<3.2&&(r[0][0]-cx)*fx+(r[0][1]-cz)*fz<.8)r.shift();
          let pts=[[cx,cz],...r];const pv=pts.length>1?pts[pts.length-2]:pts[0],ja=e.pts[Math.min(e.pts.length-1,n1.i+4)],jb=e.pts[Math.max(0,n1.i-4)],E=Math.hypot(ja[0]-pv[0],ja[1]-pv[1])>Math.hypot(jb[0]-pv[0],jb[1]-pv[1])?ja:jb;pts=[...pts,X,E];
          let hit=false;const doHit=()=>{if(hit)return;hit=true;const h=car.rotation.y;bubble(car,'BRAKK!',1.6,'bad',1.6);for(const m of movers)if(m.o===o){movers.splice(movers.indexOf(m),1);break}
            const P0=[o.position.x,o.position.z];fall(o);tween(.5,q=>{o.position.x=P0[0]+Math.sin(h)*q*1.6+Math.cos(h)*q*.8;o.position.z=P0[1]+Math.cos(h)*q*1.6-Math.sin(h)*q*.8});
            log(nm+' tertabrak mobil hitam yang langsung kabur. Warga berteriak minta tolong.','hot');S.heat=clamp(S.heat+15,0,100);S.dendam+=8;wait(2,()=>npcDeath(o));wait(6,()=>investigate([o.position.x,o.position.z]))};
          const chk=()=>{if(hit||!car.parent)return;if(Math.hypot(car.position.x-o.position.x,car.position.z-o.position.z)<1.2)doHit();else wait(.05,chk)};chk();
          car.userData.cv=7;mover(car,pts,10,.6,()=>{doHit();const Bf=G?LW(b,G.x,b.d/2+2.4):frontOf(b,0,2.2),q=route(car.position.x,car.position.z,Bf[0],Bf[1]);q.pop();
            mover(car,q.length>1?q:[[car.position.x,car.position.z],Bf],10,.6,()=>{PARKV.add(car);if(me.o){const y=car.rotation.y;me.o.position.set(car.position.x+Math.cos(y)*.9,.04,car.position.z-Math.sin(y)*.9);me.o.visible=true;me.busy=0;cam.follow=me.o}
              curiga(35);report(15,nm+' sudah "kecelakaan".',()=>{if(G)parkirGarasi(b,car,null);else wait(20,()=>{PARKV.delete(car);world.remove(car)})})})})})};
      /* tanpa garasi: mobil muncul di jalan depan rumah seperti dulu */
      if(!G||!me.o){const n0=nearestOnEdge(b.x,b.z),s0=n0.e.pts[n0.i];VCOL='#151515';const car=vehicle('sedan');VCOL=null;car.position.set(s0[0],.04,s0[1]);world.add(car);mulai(car,(X,go)=>go());return}
      const P=LW(b,G.x+.8,b.d/2+1.1);log('Bos menyuruhmu ambil mobil hitam di garasi rumahnya.','hot');
      meGo(P[0],P[1],()=>{if(!me.o)return;me.busy=1;face(me.o,LW(b,G.x,b.d/2)[0],LW(b,G.x,b.d/2)[1]);pintuGarasi(b,1,1.3);
        kosongkan(b);VCOL='#151515';const car=vehicle('sedan');VCOL=null;const len=car.userData.len||2.1,S0=spot(b,len);car.position.set(S0[0],y0(b),S0[1]);car.rotation.y=b.ry||0;world.add(car);
        wait(1.4,()=>mulai(car,(X,go)=>{car.userData.elit={b};const gp=garasiJalur(car,X);delete car.userData.elit;bubble(car,'Brrmm!',1,'',1.8);
          animJalan(car,gp,false,t=>.35+t/4,k=>k*k*.55+k*.45,()=>{car.position.y=.04;wait(2,()=>pintuGarasi(b,0,1.3));go()})}))})})};
  window.jalurMasukGarasi=jalurGarasi;window.parkirGarasi=parkirGarasi;

  /* ===== curi mobil pesanan: dijemput preman, curi di parkiran, cat ulang & plat baru, antar ke garasi bos ===== */
  const wp=v=>{const p=new THREE.Vector3();v.getWorldPosition(p);return p};
  function pilihLot(){const L=[],ok=v=>carLive(v)&&!v.userData.elit;
    if(typeof PDA!=='undefined'&&PDA){const c=PCARS.filter(v=>{if(!ok(v))return false;const p=wp(v);return PDA.inside(p.x,p.z)});if(c.length)L.push({nm:'Parkiran Padel',c})}
    const fb=named['Lapangan Futsal']||B.find(b=>b.kind==='futsal');if(fb){const c=PCARS.filter(v=>{if(!ok(v))return false;const p=wp(v);return Math.hypot(p.x-fb.x,p.z-fb.z)<13&&!(typeof PDA!=='undefined'&&PDA&&PDA.inside(p.x,p.z))});if(c.length)L.push({nm:'Parkiran Futsal',c})}
    if(L.length)return pick(L);const c=PCARS.filter(ok);return c.length?{nm:'parkiran kota',c}:null}
  let JP=null;/* jemputan aktif: {m, joki, v, PA, ring} */
  function bubarJemput(kabur){const J=JP;JP=null;if(!J)return;if(J.ring&&J.ring.parent)J.ring.parent.remove(J.ring);const m=J.m;if(!m.parent)return;PARKV.delete(m);
    const T=kabur?nodeKabur([m.position.x,m.position.z]):nodeJauh([m.position.x,m.position.z]);let r=route(m.position.x,m.position.z,T[0],T[1]);if(r.length<2)r=[[m.position.x,m.position.z],T];mover(m,r,kabur?11:9,.6,()=>world.remove(m))}
  function curiPesanan(o){const nm=o.bs.nm,lot=pilihLot();
    if(!lot){pesan(nm,'b','Batal dulu, lagi nggak ada mobil yang pas. Nanti aku kabari.');JOB=null;CURB=null;return}
    const v=pick(lot.c);S.curiPesan={bs:nm,pct:o_pct(o),via:'pesan'};S.curiNext=0;
    pesan(nm,'b','Mobilnya di '+lot.nm+'. Anak buahku jemput kamu sekarang, tunggu di tempat.',null,true);
    pesan(nm,'b','Bawa ke Bengkel Jaya. Jangan dijual: minta cat ulang & ganti plat, nanti orang bengkel antar ke garasiku.');
    log(nm+' memesan mobil dari '+lot.nm+'. Preman suruhannya sedang menjemputmu.','hot');jemput(v,lot)}
  function jemput(v,lot){const mulai=()=>{if(!S.curiPesan)return;if(!me.o||me.busy){wait(.8,mulai);return}if(!carLive(v)){const L=pilihLot();if(!L){pesan(S.curiPesan.bs,'sys','Mobil target sudah tidak ada.');return}v=pick(L.c)}
      const p=me.o.position,n=nearestOnEdge(p.x,p.z),c=n.e.pts[n.i],dx=p.x-c[0],dz=p.z-c[1],dl=Math.hypot(dx,dz)||1,Pj=[c[0]+dx/dl*Math.min(1,dl),c[1]+dz/dl*Math.min(1,dl)];
      const m=motorMafia(),joki=person({shirt:'#2b2420',pants:'#1d1b1a'}),st=nodeJauh(Pj);m.position.set(st[0],.04,st[1]);world.add(m);naikMotor(m,joki,0);
      const W=wp(v),PA=parkAman(W);JP={m,joki,v,PA};
      toast('🏍️','Jemputan datang','Preman suruhan bos sedang menuju tempatmu.','Lihat',()=>{cam.follow=m});
      motorKe(m,Pj,9,()=>{bubble(m,'Naik, bro!',1.6,'',1.6);if(!me.o)return;
        const y=m.rotation.y,sd=[m.position.x+Math.cos(y)*.8,m.position.z-Math.sin(y)*.8];
        walkFoot(sd[0],sd[1],()=>{me.busy=1;naikMotor(m,me.o,1);cam.follow=m;
          motorKe(m,PA.p,9,()=>{const y2=m.rotation.y,at=[m.position.x+Math.cos(y2)*.9,m.position.z-Math.sin(y2)*.9];turunMotor(m,me.o,at);me.o.scale.setScalar(1.2);me.busy=0;cam.follow=me.o;PARKV.add(m);
            bubble(m,'Itu mobilnya. Gue tunggu sini.',2.4,'',1.6);tandai(v);
            toast('🎯','Target: '+(CNAME[v.userData.vtype]||'mobil'),'Klik mobil yang ditandai cincin kuning untuk mencurinya.');
            jaga()})},true)})};mulai()}
  function tandai(v){if(!JP)return;const r=new THREE.Mesh(new THREE.RingGeometry(1.15,1.35,40),new THREE.MeshBasicMaterial({color:'#ffd24a',transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide}));
    r.rotation.x=-Math.PI/2;r.raycast=()=>{};const W=wp(v);r.position.set(W.x,.07,W.z);world.add(r);JP.ring=r;const t0=T;
    const pulse=()=>{if(!JP||JP.ring!==r)return;r.material.opacity=.55+.35*Math.sin((T-t0)*5);if(v.userData.stolen&&r.parent)r.parent.remove(r);wait(.1,pulse)};pulse()}
  /* joki menunggu sampai mobil berhasil dibawa (pemain menghilang ke dalam mobil) atau pesanan batal; batas ±3 jam game */
  function jaga(){const J=JP,t0=clk;let lalu=0;const cek=()=>{if(JP!==J)return;if(!S.curiPesan){/* alarm: beri waktu pemain lari balik ke motor (driveTo mengambil alih) */if(++lalu>10)bubarJemput(false);else wait(1,cek);return}
      if(me.o&&!me.o.visible&&me.busy){bubble(J.m,'Mantap! Gue cabut.',1.6,'',1.6);bubarJemput(false);return}
      if(clk>t0+135){pesan(S.curiPesan.bs,'b','Kelamaan. Pesanan batal.');S.curiPesan=null;JOB=null;CURB=null;bubarJemput(false);return}wait(1,cek)};cek()}
  /* selama jemputan: pemain tidak memakai motornya sendiri. Alarm → lari ke motor joki, dibonceng kabur */
  const pm0=pemainMotorKe;pemainMotorKe=function(P,done){if(JP){done&&done();return}return pm0.apply(this,arguments)};
  const dt0=driveTo;driveTo=function(x,z,done){const J=JP;if(J&&J.m.parent&&me.o&&Math.hypot(me.o.position.x-J.m.position.x,me.o.position.z-J.m.position.z)<3.5){
      if(J.ring&&J.ring.parent)J.ring.parent.remove(J.ring);JP=null;const m=J.m;PARKV.delete(m);me.busy=1;naikMotor(m,me.o,1);cam.follow=m;bubble(m,'Pegangan!!',1.2,'bad',1.6);
      motorKe(m,[x,z],11,()=>{const y=m.rotation.y,at=[m.position.x+Math.cos(y)*.9,m.position.z-Math.sin(y)*.9];turunMotor(m,me.o,at);me.o.scale.setScalar(1.2);me.busy=0;cam.follow=me.o;JP={m};bubarJemput(false);done&&done()});return}
    return dt0.apply(this,arguments)};
  /* di bengkel: khusus pesanan lewat pesan → cat ulang & ganti plat, lalu antar ke garasi bos */
  const PLAT=()=>pick(['G','H','K','AD','B'])+' '+(1000+Math.floor(Math.random()*9000))+' '+pick(['TS','KS','RA','JY','MN','SR']);
  /* pesanan bos lewat pesan: pemain TIDAK turun saat mobil masuk bengkel (driveOff tanpa actor → pemain tetap tersembunyi di mobil) */
  const dO0=driveOff;driveOff=function(v,W,maf,actor){const O=S.curiPesan;if(O&&O.via==='pesan'&&!maf&&actor&&actor===me.o)return dO0.call(this,v,W,maf,null);return dO0.apply(this,arguments)};
  const pd0=penadahModal;penadahModal=function(c,v){const O=S.curiPesan;if(!(O&&O.via==='pesan'&&!c.crew))return pd0.apply(this,arguments);
    if(v)v.userData.atShow=1;S.curiPesan=null;const pay=Math.round(c.value*O.pct/100*10)/10,nm=CNAME[c.type]||c.type;
    showModal(`<h2>🔧 Showroom & Bengkel Jaya</h2><p>${esc(O.bs)} sudah menelepon soal ${esc(nm)} ini: <b>tidak dijual</b>. Kamu tetap di dalam mobil selagi montir mengecat ulang dan mengganti platnya, lalu kamu sendiri yang mengantarnya ke garasi rumah ${esc(O.bs)}.<br>Bagianmu ${O.pct}% dari harga pasaran ${jt(c.value)} = <b>${jt(pay)}</b>, dibayar setelah mobil sampai.</p><div class="opts"><button class="opt main" type="button" id="ok"><b>🎨 Cat ulang & ganti plat</b><small>±15 detik, lalu kamu antar ke garasi ${esc(O.bs)}</small></button></div>`,
      ()=>{$('#ok').onclick=()=>{hideModal();catUlang(v,c,O,pay)}})};
  function catUlang(v,c,O,pay){const k=v&&v.userData.garasi,g=k&&GRS[k];if(g)g.out=1;if(!v||!v.parent){report(pay,'Mobil pesanan sudah di bengkel.');return}
    const sh=g?g.bay.sh:named['Showroom & Bengkel Jaya']||B.find(b=>b.kind==='show'),plat=PLAT(),nm=CNAME[c.type]||c.type;
    log('Montir Bengkel Jaya mulai mengecat ulang '+nm+' curian dan mengganti platnya.','hot');bubble(v,'Cat ulang… 🎨',2.4,'',1.8);
    cam.follow=v;let n=0;const semprot=()=>{if(n++>=4||!v.parent)return;const p=v.position;sprayFx(p.x,.6,p.z,0x9aa3ad,2.5);wait(3,semprot)};semprot();
    wait(8,()=>{if(!v.parent)return;const col=pick(['#1f1d1c','#c9ccd0','#f6f4ef','#2f3e52','#3d4a3a','#6b3a2a','#8a7f72'].filter(x=>x!==v.userData.col));VCOL=col;const nv=vehicle(c.type||'sedan');VCOL=null;
      nv.userData.col=col;nv.position.copy(v.position);nv.rotation.copy(v.rotation);if(PARKV.has(v)){PARKV.delete(v);PARKV.add(nv)}world.remove(v);world.add(nv);if(g)g.v=nv;if(cam.follow===v)cam.follow=nv;v=nv;bubble(nv,'Plat baru: '+plat,2.4,'ok',1.8)});
    /* pemain turun di depan garasi bos (atau di tempat mobil kalau tidak ada garasi) */
    const keluar=(P)=>{if(!me.o)return;world.add(me.o);me.o.visible=true;me.o.position.set(P[0],.04,P[1]);me.busy=0;cam.follow=me.o};
    wait(15,()=>{if(!v.parent){if(k)lepasGarasi(k);keluar([v.position.x+1,v.position.z]);report(pay,'Mobil pesanan sudah diurus bengkel.');return}
      const bs=(BOSSES||[]).find(x=>x.nm===O.bs),b=bs&&bs.b;if(!b||!b.garasi){if(k)lepasGarasi(k);keluar([v.position.x+1,v.position.z]);world.remove(v);report(pay,nm+' pesanan sudah dicat ulang, plat '+plat+'.');return}
      const n0=nearestOnEdge(...LW(b,b.garasi.x,b.d/2+1.2)),dst=n0.e.pts[n0.i];let pts=[];
      if(g){const{x,fz}=g.bay,G=LW(sh,x,sh.d/2+.6),mid=LW(sh,x+(x<0?1.2:-1.2),fz+1.8),n=nearestOnEdge(G[0],G[1]),r=n.e.pts[n.i];pts=[[v.position.x,v.position.z],LW(sh,x,fz+1.1),mid,G,...route(r[0],r[1],dst[0],dst[1])]}
      else{const r=route(v.position.x,v.position.z,dst[0],dst[1]);pts=[[v.position.x,v.position.z],...r]}
      if(k)lepasGarasi(k);PARKV.delete(v);log('Beres! '+nm+' cat baru, plat '+plat+'. Kamu menyetir sendiri ke garasi '+O.bs+'.','hot');
      toast('🚗','Antar ke garasi '+O.bs,nm+' cat baru, plat '+plat+'. Kamu yang menyetir.');cam.follow=v;bubble(v,'Gas ke rumah Bos!',1.6,'',1.8);
      mover(v,pts,9,.6,()=>parkirGarasi(b,v,()=>{keluar(LW(b,b.garasi.x+.9,b.d/2+1.1));toast('✅','Misi selesai','Mobil pesanan sudah di garasi '+O.bs+'.');
        report(pay,nm+' pesanan sudah di garasimu, Bos. Cat baru, plat '+plat+'.')}))})}
})();
