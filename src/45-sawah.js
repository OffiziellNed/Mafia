/* SAWAH (Sawah Bu Ijah, Sawah Pak Darto, sawah lain bertipe 'sawah').
   - Sawah milik pemain: menu "Palak hasil panen" & "Beli hasil panen" hilang; info hasil per hari diberi catatan bagi hasil untuk pengelola.
     Pengelola = pemilik lama (Bu Ijah / Pak Darto) kalau dibeli baik-baik, atau petani baru (S.sawahKelola) kalau diambil lewat segel.
   - Pemilik ogah menjual (nego) → opsi "Lapor Satpol PP": mobil dinas Satpol PP keluar dari garasi Markas Satpol PP (pintu gulung,
     lintasan garasiJalur 41-garasi-elit.js), ke depan sawah; dua petugas memasang papan SEGEL; petani pemilik berhenti bekerja dan
     pulang (hilang dari sawah). Besoknya pemilik menyerah (85%): sawah jadi milikmu (bagi hasil 70:30 dengan Dinas Perizinan) dan
     petani baru dengan nama baru mulai menggarap. Gagal (15%): segel dicabut 2 hari kemudian, pemilik lama kembali bekerja.
   State tersimpan: S.sawahSegel {nama sawah: hari disegel}, S.sawahKelola {nama sawah: nama pengelola baru}. */
(function(){
  const asli=b=>(b.name.match(/(?:Pak|Bu) [A-Z]\w+/)||[])[0]||'petani pengelola';
  const pengelola=b=>(S.sawahKelola&&S.sawahKelola[b.name])||asli(b);window.pengelolaSawah=pengelola;
  const sawahku=b=>b&&b.kind==='sawah'&&b.owner==='Kamu';
  const NAMA=['Pak Sarmin','Bu Tumini','Mas Gito','Pak Wagiman','Bu Painem','Pak Kasno','Mas Narto','Bu Sumirah'];
  const namaBaru=()=>{const dipakai=Object.values(S.sawahKelola||{});const L=NAMA.filter(n=>!dipakai.includes(n));return pick(L.length?L:NAMA)};

  /* ===== menu & info ===== */
  const a0=actsFor0;actsFor0=function(b){const L=a0.apply(this,arguments);return sawahku(b)?L.filter(a=>a.l!=='Palak hasil panen'&&a.l!=='Beli hasil panen'):L};
  const r0=renderPanel;renderPanel=function(){const r=r0.apply(this,arguments);try{const b=selB;if(!selA&&b&&b.kind==='sawah'){const kv=panel.querySelector('.kv');if(kv){
      if(sawahku(b)){const sp=[...kv.children].find(e=>e.tagName==='SPAN'&&e.textContent==='Hasil'),v=sp&&sp.nextElementSibling;
        if(v&&!v.querySelector('.bgh'))v.insertAdjacentHTML('beforeend','<small class="bgh" style="display:block;font-weight:600;opacity:.75">Sudah dipotong bagi hasil untuk '+pengelola(b)+' yang mengelola sawah</small>')}
      else if(S.sawahSegel&&S.sawahSegel[b.name]!=null&&!kv.querySelector('.sgl'))kv.insertAdjacentHTML('beforeend','<span class="sgl">Segel</span><b style="color:#c2412f">Ditutup Satpol PP · '+asli(b)+' berhenti menggarap</b>')}}}catch(e){console.error('sawah info',e)}return r};

  /* ===== petani di sawah (09-kota-hidup.js: farmers, satu per sawah) ===== */
  const petaniOf=b=>{let best=null,bd=1e9;for(const f of farmers){if(f.idle)continue;const d=Math.hypot(f.o.position.x-b.x,f.o.position.z-b.z);if(d<Math.max(b.w,b.d)*.75&&d<bd){bd=d;best=f}}return best};
  const SG={};/* nama sawah → {f (petani yang disimpan), sign} */
  function papan(b){const g=new THREE.Group();box(g,.05,.75,.05,'#5a4a3a',-.32,0,0,{edge:false});box(g,.05,.75,.05,'#5a4a3a',.32,0,0,{edge:false});box(g,.8,.42,.04,'#f4efe4',0,.42,0);box(g,.82,.09,.05,'#c2412f',0,.6,0,{edge:false,cs:false});box(g,.82,.09,.05,'#c2412f',0,.42,0,{edge:false,cs:false});
    const P=frontOf(b,0,.15);g.position.set(P[0],.04,P[1]);g.rotation.y=b.ry||0;world.add(g);return g}
  /* petani berhenti: (anim) jalan keluar sawah lalu pulang (hilang) */
  function petaniBerhenti(b,anim,at){const s=SG[b.name]=SG[b.name]||{};const f=petaniOf(b);if(!f){return}const i=farmers.indexOf(f);if(i>=0)farmers.splice(i,1);s.f=f;s.home=[f.o.position.x,f.o.position.z];
    if(!anim){f.o.visible=false;return}const o=f.o,L=o.userData.limbs;if(L){L.aL.rotation.x=L.aR.rotation.x=0;L.body.rotation.x=0}
    const P=at||frontOf(b,.6,.6);mover(o,[[o.position.x,o.position.z],P],1.2,0,()=>{face(o,P[0]+Math.sin(b.ry||0),P[1]+Math.cos(b.ry||0));bubble(o,'Jangan, Pak… ini sawah saya',2.2,'bad',1.6);
      wait(3,()=>{bubble(o,'Ya sudah…',1.4,'',1.6);const n=nearestOnEdge(o.position.x,o.position.z),r=n.e.pts[n.i],away=nodeJauh([r[0],r[1]]);let pts=route(r[0],r[1],away[0],away[1]);
        mover(o,[[o.position.x,o.position.z],...pts.slice(0,Math.min(pts.length,14))],1.3,1.1,()=>{o.visible=false})})})}
  /* petani kembali / petani baru menggarap */
  function petaniKerja(b,nama){const s=SG[b.name];if(!s||!s.f)return;const f=s.f,o=f.o;s.f=null;for(const m of movers)if(m.o===o){movers.splice(movers.indexOf(m),1);break}
    o.visible=true;if(!o.parent)world.add(o);const h=s.home||[b.x,b.z];o.position.set(h[0],.12,h[1]);if(!farmers.includes(f))farmers.push(f);if(nama)bubble(o,nama+': siap garap, Bos!',2.4,'ok',1.6)}
  function cabutPapan(b){const s=SG[b.name];if(s&&s.sign){if(s.sign.parent)s.sign.parent.remove(s.sign);s.sign=null}}

  /* ===== Satpol PP: mobil dinas dari garasi markas ke sawah ===== */
  const markas=()=>named['Markas Satpol PP']||B.find(x=>x.name==='Markas Satpol PP');
  function mobilSatpol(){const car=vehicle('pickup');box(car,.52,.04,.17,'#2b2420',0,.88,-.015,{edge:false});car.userData.siren=[glowBox(car,.22,.09,.15,'#ff8a1a',-.14,.915,-.015),glowBox(car,.22,.09,.15,'#ffd34f',.14,.915,-.015)];return car}
  const majuDari=(car,X)=>{const cx=car.position.x,cz=car.position.z,fx=Math.sin(car.rotation.y),fz=Math.cos(car.rotation.y);let r=route(cx,cz,X[0],X[1]);
    while(r.length>2&&Math.hypot(r[0][0]-cx,r[0][1]-cz)<3.2&&(r[0][0]-cx)*fx+(r[0][1]-cz)*fz<.8)r.shift();return[[cx,cz],...r]};
  function satpolSegel(b,done){SG[b.name]=Object.assign(SG[b.name]||{},{pending:1});const base=markas(),G=base&&base.garasi,car=mobilSatpol(),len=car.userData.len||2.1,n=nearestOnEdge(...frontOf(b,0,.8)),T=n.e.pts[n.i];
    log('Mobil dinas Satpol PP keluar dari markas menuju '+b.name+'.','hot');toast('🚓','Satpol PP bergerak','Mobil dinas menuju '+b.name+' untuk menyegel.','Lihat',()=>{cam.follow=car});
    const jalan=()=>{car.userData.cv=5;mover(car,majuDari(car,T),8,.6,tiba)};
    if(G){const S0=LW(base,G.x,base.d/2-.22-len/2);car.position.set(S0[0],(base.y0||.12)+.03,S0[1]);car.rotation.y=base.ry||0;world.add(car);pintuGarasi(base,1,1.3);
      wait(1.5,()=>{car.userData.elit={b:base};const gp=garasiJalur(car,T);delete car.userData.elit;bubble(car,'Satpol PP!',1.4,'bad',1.6);
        animJalan(car,gp,false,t=>.35+t/4,k=>k*k*.55+k*.45,()=>{car.position.y=.04;wait(2,()=>pintuGarasi(base,0,1.3));jalan()})})}
    else{const s=nearestOnEdge(base?base.x:b.x,base?base.z:b.z),s0=s.e.pts[s.i];car.position.set(s0[0],.04,s0[1]);world.add(car);jalan()}
    function tiba(){PARKV.add(car);const y=car.rotation.y,sd=[car.position.x+Math.cos(y)*.9,car.position.z-Math.sin(y)*.9],P=[frontOf(b,-.45,.55),frontOf(b,.45,.55)];
      const pet=P.map((q,i)=>{const p=person({shirt:'#6f7550',pants:'#3b3f2e'});p.position.set(sd[0]+i*.35,.04,sd[1]);world.add(p);return p});
      let k=0;pet.forEach((p,i)=>mover(p,[[p.position.x,p.position.z],P[i]],1.6,0,()=>{face(p,b.x,b.z);if(++k<2)return;
        bubble(pet[0],'Usaha ini DITUTUP. Izinnya bermasalah!',2.4,'bad',1.6);
        wait(1.2,()=>{const s=SG[b.name]=SG[b.name]||{};s.pending=0;if(!s.sign)s.sign=papan(b);bubble(s.sign,'DISEGEL',3,'bad',1.1);if(b.g)bubble(b.g,'DISEGEL',3,'bad',b.top+.6);
          petaniBerhenti(b,true,frontOf(b,.9,.7));done&&done();
          wait(6,()=>{let m=0;pet.forEach(p=>mover(p,[[p.position.x,p.position.z],sd],1.8,0,()=>{world.remove(p);if(++m<2)return;pulang()}))})})}))}
    function pulang(){PARKV.delete(car);if(!G){mover(car,majuDari(car,ND.X1||T),8,.6,()=>world.remove(car));return}
      const n2=nearestOnEdge(...LW(base,G.x,base.d/2+1.2)),E=n2.e.pts[n2.i];car.userData.cv=3;
      mover(car,majuDari(car,E),8,.6,()=>{pintuGarasi(base,1,1);const jm=window.jalurMasukGarasi;if(!jm){world.remove(car);return}
        animJalan(car,jm(base,[car.position.x,car.position.z],len),false,t=>.6+t/2.2,k=>k*k*(3-2*k),()=>{wait(.8,()=>pintuGarasi(base,0,1.3));wait(2.4,()=>world.remove(car))})})}}

  /* ===== nego: pemilik sawah ogah → opsi Lapor Satpol PP ===== */
  const ng0=negoModal;negoModal=function(b){const r=ng0.apply(this,arguments);try{if(b.kind!=='sawah')return r;const N=b.nego,bt=mbox.querySelector('[data-p="din"]');if(!N||!N.ogah||!bt)return r;
      const fee=Math.max(5,Math.round(N.p*.03));bt.innerHTML='<b>Lapor Satpol PP: tutup sawahnya</b><small>Setor '+jt(fee)+' · Satpol PP datang menyegel, '+N.nm+' berhenti menggarap · Heat +6</small>';
      bt.onclick=()=>{hideModal();if(S.wallet+S.bank<fee){log('Uang setoran kurang.');return}payOut(fee);S.heat=clamp(S.heat+6,0,100);(S.sawahSegel=S.sawahSegel||{})[b.name]=S.day;
        log('Kamu setor '+jt(fee)+' ke orang Dinas. Satpol PP diperintah menutup '+b.name+'.','hot');satpolSegel(b);render();
        S.queue.push({d:S.day+1,f(){if(b.owner==='Kamu')return;if(R()<.85){const nm=namaBaru();(S.sawahKelola=S.sawahKelola||{})[b.name]=nm;buyProp(b,Math.round(N.p*.55*10)/10,'Dinas Perizinan');
          log(N.nm+' menyerah. '+b.name+' kini milikmu, digarap '+nm+'.','hot')}else{S.dendam+=12;log(N.nm+' membawa kasusnya ke koran. Dinas Perizinan cuci tangan, rencanamu bocor.','hot')}}})}}catch(e){console.error('nego sawah',e)}return r};

  /* ===== penjaga status (juga memulihkan setelah load) ===== */
  setInterval(()=>{if(!S.role||!S.sawahSegel)return;for(const b of B){if(b.kind!=='sawah'||b.gone)continue;const d=S.sawahSegel[b.name],s=SG[b.name];
    if(d==null)continue;
    if(b.owner==='Kamu'){delete S.sawahSegel[b.name];cabutPapan(b);const nm=pengelola(b);petaniKerja(b,nm);log(nm+' mulai menggarap '+b.name+' untukmu (bagi hasil).','ok');continue}
    if(S.day>d+2){delete S.sawahSegel[b.name];cabutPapan(b);petaniKerja(b,null);log('Segel '+b.name+' dicabut. '+asli(b)+' kembali menggarap sawahnya.');continue}
    if(s&&s.pending)continue;if(!s||(!s.sign&&!s.f)){/* setelah load: pasang ulang segel tanpa animasi */const q=SG[b.name]=s||{};if(!q.sign)q.sign=papan(b);if(!q.f)petaniBerhenti(b,false)}}},2000);
})();
