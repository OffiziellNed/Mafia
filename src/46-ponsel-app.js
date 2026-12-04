/* PONSEL bergaya aplikasi: layar beranda berisi ikon 📰 Koran (Kabar Kota), 💬 Sosmed, ✉️ Pesan (43-pesan.js), 🏍️ Ojek.
   Tab lama disembunyikan; tiap aplikasi punya bilah judul dengan tombol kembali ke beranda.
   OJEK ONLINE: pilih tujuan "Kendaraanku" (posisi motor/mobil pemain) atau "Pilih di peta" (ponsel ditutup, klik gedung / titik
   di peta). Harga dihitung dari jarak rute, konfirmasi di ponsel, lalu driver ojol (jaket hijau) datang menjemput, pemain dibonceng
   ke tujuan, bayar saat turun. Bisa dibatalkan selama driver belum datang. */
(function(){if(typeof renderPhone!=='function'||typeof phone==='undefined'){console.warn('46-ponsel-app: ponsel tidak ada');return}
  const st=document.createElement('style');st.textContent=`
#phone .tabs{display:none!important}
#phone .aph{display:flex;align-items:center;gap:8px;padding:4px 12px 8px;border-bottom:1px solid #e4d9c5}
#phone .aph button{width:30px;height:30px;border:2px solid #2b2420;border-radius:50%;background:#fbf3e4;font-weight:800;font-size:16px;line-height:1;cursor:pointer;padding:0}
#phone .aph b{font-family:Fredoka,sans-serif;font-size:17px;font-weight:600}
#phone .home{display:grid;grid-template-columns:repeat(2,88px);gap:22px 28px;justify-content:center;align-content:center;height:100%;box-sizing:border-box;padding:10px 0 40px}
#phone .app i{width:72px!important;height:72px!important;border-radius:20px!important;font-size:34px!important}
#phone .app{font-size:13px}
#phone .app{display:flex;flex-direction:column;align-items:center;gap:6px;background:none;border:0;cursor:pointer;font:800 12px Nunito,sans-serif;color:#2b2420;position:relative;padding:0}
#phone .app i{width:58px;height:58px;border-radius:17px;display:grid;place-items:center;font-size:28px;font-style:normal;box-shadow:0 3px 0 rgba(43,36,32,.25);border:2px solid #2b2420}
#phone .app:active i{transform:translateY(2px);box-shadow:0 1px 0 rgba(43,36,32,.25)}
#phone .app em{position:absolute;top:-5px;right:2px;min-width:18px;height:18px;border-radius:9px;background:#c2412f;color:#fff;font-size:11px;font-style:normal;display:grid;place-items:center;padding:0 4px;border:2px solid #fbf6ec}
#phone .hw{margin:4px 6px 0;padding:10px 12px;border-radius:14px;background:#fff;border:1px solid #e4d9c5;font-size:12.5px;color:#6f6458}
#phone .oj{display:flex;flex-direction:column;gap:9px;padding:4px 2px}
#phone .oj .hero{background:#2f9e44;color:#fff;border-radius:16px;padding:12px 14px}
#phone .oj .hero b{font-family:Fredoka,sans-serif;font-size:20px;font-weight:600;display:block}
#phone .oj button.pil{display:flex;gap:10px;align-items:center;text-align:left;background:#fff;border:2px solid #2b2420;border-radius:14px;padding:10px 12px;cursor:pointer;font:inherit;font-size:13px}
#phone .oj button.pil:disabled{opacity:.45;cursor:default}
#phone .oj button.pil span{font-size:22px}
#phone .oj button.pil small{display:block;color:#8a7f72;font-weight:600}
#phone .oj .kv{background:#fff;border:1px solid #e4d9c5;border-radius:14px;padding:10px 12px;font-size:13px;display:grid;grid-template-columns:auto 1fr;gap:4px 10px}
#phone .oj .kv span{color:#8a7f72;font-weight:700}
#phone .oj .row{display:flex;gap:8px}
#phone .oj .row button{flex:1;border:2px solid #2b2420;border-radius:12px;padding:9px 6px;font:800 13px Nunito,sans-serif;cursor:pointer;background:#fbf3e4}
#phone .oj .row button.go{background:#2f9e44;border-color:#2f9e44;color:#fff}
#ojPick{position:fixed;top:70px;left:50%;transform:translateX(-50%);z-index:30;background:#2f9e44;color:#fff;font:800 14px Nunito,sans-serif;padding:9px 16px;border-radius:14px;box-shadow:0 4px 0 rgba(43,36,32,.25);display:none;pointer-events:none}`;document.head.append(st);

  /* bilah judul aplikasi */
  const head=document.createElement('div');head.className='aph';head.innerHTML='<button type="button" id="phBack" aria-label="Kembali ke beranda">‹</button><b id="phTitle"></b>';
  phone.querySelector('.tabs').after(head);head.querySelector('#phBack').onclick=()=>{SOS.tab='home';renderPhone()};
  const APPS=[['news','📰','Koran','#f0dc9c'],['sos','💬','Sosmed','#c9d8e6'],['pesan','✉️','Pesan','#ead3dc'],['ojek','🏍️','Ojek','#9ed49a']];
  const judul={news:'📰 Koran · Kabar Kota',sos:'💬 Sosmed',pesan:'✉️ Pesan',ojek:'🏍️ OjekKu'};
  const pesanBaru=()=>{const d=document.getElementById('phDot');return d?(parseInt(d.textContent,10)||0):0};

  const rp0=renderPhone;
  renderPhone=function(){if(!SOS.open)return;const t=SOS.tab||'home';head.style.display=t==='home'?'none':'flex';$('#phTitle').textContent=judul[t]||'';
    if(t==='home'){$('#phT').textContent=(document.getElementById('day')||{}).dataset?.t||'';const n=pesanBaru();
      $('#phB').innerHTML='<div class="home">'+APPS.map(([k,ic,nm,c])=>'<button type="button" class="app" data-app="'+k+'"><i style="background:'+c+'">'+ic+'</i>'+nm+(k==='pesan'&&n?'<em>'+(n>99?'99+':n)+'</em>':'')+(k==='ojek'&&OJ.ride?'<em>•</em>':'')+'</button>').join('')+'</div>'+
        (S.role?'':'<div class="hw">Pilih peran dulu untuk memakai ponsel.</div>');return}
    if(t==='ojek'){$('#phT').textContent=(document.getElementById('day')||{}).dataset?.t||'';return ojekUI()}
    return rp0.apply(this,arguments)};
  $('#phB').addEventListener('click',e=>{const a=e.target.closest('[data-app]');if(a){SOS.tab=a.dataset.app;if(SOS.tab==='pesan'&&typeof pesanBos==='function'){}renderPhone();return}
    const o=e.target.closest('[data-oj]');if(o)ojekAksi(o.dataset.oj)});
  const op0=openPhone;openPhone=function(tab){if(!tab&&!SOS.open)SOS.tab='home';return op0.call(this,tab)};
  SOS.tab='home';

  /* ===================== OJEK ONLINE ===================== */
  const OJ={dest:null,ride:null,pick:false};
  const rupiah=v=>jt(v);
  const tepi=(x,z)=>{const n=nearestOnEdge(x,z),c=n.e.pts[n.i],dx=x-c[0],dz=z-c[1],l=Math.hypot(dx,dz)||1,k=Math.min(1,l);return[c[0]+dx/l*k,c[1]+dz/l*k]};
  const panjang=P=>{let s=0;for(let i=1;i<P.length;i++)s+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return s};
  /* tarif: Rp 6.000 buka pintu + Rp 900 per satuan jarak rute, dibulatkan ke Rp 500 (uang game dalam juta) */
  function tujuan(nm,x,z){if(!me.o)return null;const P=tepi(x,z),r=route(me.o.position.x,me.o.position.z,P[0],P[1]),d=panjang(r.length>1?r:[[me.o.position.x,me.o.position.z],P]);
    const rp=Math.max(8000,Math.round((6000+d*900)/500)*500);return{nm,x,z,P,d,harga:rp/1e6}}
  const kendaraan=()=>me.car&&me.car.o&&me.car.o.parent&&me.car.o.visible?me.car.o:null;
  function ojekUI(){const B=$('#phB'),c=kendaraan();let h='<div class="oj">';
    if(OJ.ride){const R=OJ.ride;h+='<div class="hero"><b>'+(R.naik?'Dalam perjalanan':'Driver menuju kamu')+'</b>'+esc(R.drv)+' · Honda Beat hijau<br>Tujuan: '+esc(R.t.nm)+' · '+rupiah(R.t.harga)+'</div>'+(R.naik||R.opt&&R.opt.bos?'':'<div class="row"><button type="button" data-oj="batal">Batalkan pesanan</button></div>')}
    else if(OJ.dest){const T=OJ.dest;h+='<div class="hero"><b>Konfirmasi tujuan</b>Driver terdekat siap menjemput.</div><div class="kv"><span>Tujuan</span><b>'+esc(T.nm)+'</b><span>Jarak</span><b>±'+(T.d/10).toFixed(1).replace('.',',')+' km</b><span>Tarif</span><b>'+rupiah(T.harga)+'</b><span>Dompet</span><b>'+rupiah(S.wallet)+'</b></div>'+
      '<div class="row"><button type="button" data-oj="ulang">Ganti tujuan</button><button type="button" class="go" data-oj="pesan" '+(S.wallet<T.harga?'disabled':'')+'>'+(S.wallet<T.harga?'Uang kurang':'Pesan Ojol')+'</button></div>'}
    else{h+='<div class="hero"><b>Mau ke mana, Bos?</b>Ojol jemput di tempatmu, bayar saat sampai.</div>'+
      '<button type="button" class="pil" data-oj="kend" '+(c?'':'disabled')+'><span>🛵</span><div><b>Ke kendaraanku</b><small>'+(c?'Diantar ke tempat motor/mobilmu terparkir':'Kendaraanmu belum ada di jalan')+'</small></div></button>'+
      '<button type="button" class="pil" data-oj="peta"><span>📍</span><div><b>Pilih lokasi di peta</b><small>Klik gedung atau titik tujuan, lalu lihat harganya</small></div></button>'}
    B.innerHTML=h+'</div>';B.scrollTop=0}
  function ojekAksi(k){if(!S.role||!me.o){toast('🏍️','Ojek','Pilih peran dulu.');return}
    if(k==='kend'){const c=kendaraan();if(!c)return;OJ.dest=tujuan(me.car.role==='preman'||me.car.role==='mafia'?'Motormu':'Kendaraanmu',c.position.x+Math.cos(c.rotation.y)*1.1,c.position.z-Math.sin(c.rotation.y)*1.1);renderPhone()}
    else if(k==='peta'){OJ.pick=true;closePhone();bar.style.display='block'}
    else if(k==='ulang'){OJ.dest=null;renderPhone()}
    else if(k==='pesan'){const T=OJ.dest;if(!T)return;if(S.wallet<T.harga){toast('🏍️','Uang kurang','Tarif '+rupiah(T.harga)+'.');return}if(me.busy||S.jailed){toast('🏍️','Ojek','Kamu sedang sibuk.');return}OJ.dest=null;pesanOjol(T);renderPhone()}
    else if(k==='batal'){const R=OJ.ride;if(R&&!R.naik){R.batal=1;bubble(R.m,'Yah, dibatalin…',1.6,'',1.6);pergi(R);OJ.ride=null;log('Kamu membatalkan pesanan ojol.');renderPhone()}}}

  /* mode pilih lokasi: klik gedung / titik di peta */
  const bar=document.createElement('div');bar.id='ojPick';bar.textContent='📍 Klik gedung atau lokasi tujuan ojol · Esc batal';document.body.append(bar);
  const stopPick=()=>{OJ.pick=false;bar.style.display='none'};
  const c0=clickAt;clickAt=function(x,y){if(!OJ.pick)return c0.apply(this,arguments);
    const r=hit(x,y);let T=null;
    if(r&&r.b&&!r.b.gone){const b=r.b,q=frontOf(b,0,.9);T=tujuan(b.name,q[0],q[1])}
    else{const g=groundAt(x,y);if(!g)return;if(typeof inSea==='function'&&inSea(g.x,g.z)){toast('🏍️','Ojek','Ojol nggak bisa ke laut.');return}T=tujuan('Titik di peta',g.x,g.z)}
    stopPick();if(!T)return;OJ.dest=T;openPhone('ojek')};
  addEventListener('keydown',e=>{if(e.key==='Escape'&&OJ.pick){stopPick();openPhone('ojek')}});

  /* kerjaan mafia diterima lewat pesan: bos memesankan ojol (gratis) ke kendaraan pemain, kerjaan dimulai setelah sampai.
     Dilewati untuk curi mobil (sudah dijemput preman), kalau tidak ada kendaraan, kendaraan sudah dekat, atau ada ojol aktif. */
  window.sebelumKerja=(o,go)=>{const c=kendaraan();if(o.job==='curimobil'||!c||!me.o||me.busy||S.jailed||OJ.ride||me.o.parent!==world||Math.hypot(c.position.x-me.o.position.x,c.position.z-me.o.position.z)<10)return go();
    const T=tujuan(me.car.role==='preman'||me.car.role==='mafia'?'Motormu':'Kendaraanmu',c.position.x+Math.cos(c.rotation.y)*1.1,c.position.z-Math.sin(c.rotation.y)*1.1);if(!T)return go();
    if(typeof pesanBos==='function')pesanBos(o.bs.nm,'b','Ojol sudah aku pesankan ke kendaraanmu, sudah dibayar. Habis itu langsung kerja.',null,true);pesanOjol(T,{bos:o.bs.nm,done:go})};
  /* perjalanan */
  const NAMA=['Mas Dodi','Bang Ucok','Mas Arif','Kang Asep','Mas Yoga','Bang Rendi','Mbak Sari'];
  function pergi(R){const m=R.m;if(!m.parent)return;const T=nodeJauh([m.position.x,m.position.z]);let r=route(m.position.x,m.position.z,T[0],T[1]);if(r.length<2)r=[[m.position.x,m.position.z],T];mover(m,r,9,.6,()=>world.remove(m))}
  function pesanOjol(T,opt){opt=opt||{};const p=me.o.position,Pj=tepi(p.x,p.z),st=nodeJauh(Pj),m=motor(),drv=person({shirt:'#2f9e44',pants:'#2b2420'});
    m.position.set(st[0],.04,st[1]);world.add(m);naikMotor(m,drv,0);const R=OJ.ride={m,drv:pick(NAMA),t:T,naik:false,opt};
    if(opt.bos){log(opt.bos+' memesankan ojol untukmu ke '+T.nm+'. '+R.drv+' menuju lokasimu.');toast('🏍️','Ojol dari '+opt.bos,R.drv+' menjemputmu ke '+T.nm+'. Sudah dibayar.','Lihat',()=>{cam.follow=m})}
    else{log('Kamu memesan ojol ke '+T.nm+' ('+rupiah(T.harga)+'). '+R.drv+' menuju lokasimu.');toast('🏍️','Ojol dipesan',R.drv+' menuju lokasimu.','Lihat',()=>{cam.follow=m})}
    motorKe(m,Pj,9,()=>{if(R.batal)return;bubble(m,'Ojol! Atas nama Bos?',2,'',1.6);
      const naik=()=>{if(R.batal||OJ.ride!==R)return;if(!me.o||me.busy||S.jailed){wait(.8,naik);return}const y=m.rotation.y,sd=[m.position.x+Math.cos(y)*.8,m.position.z-Math.sin(y)*.8];
        walkFoot(sd[0],sd[1],()=>{if(R.batal)return;R.naik=true;me.busy=1;naikMotor(m,me.o,1);cam.follow=m;renderPhone();
          motorKe(m,T.P,9,()=>{const y2=m.rotation.y,at=[m.position.x+Math.cos(y2)*.9,m.position.z-Math.sin(y2)*.9];turunMotor(m,me.o,at);me.o.scale.setScalar(1.2);me.busy=0;cam.follow=me.o;
            if(opt.bos){bubble(m,'Udah dibayar Bos, aman!',2,'ok',1.6);log('Sampai di '+T.nm+'. Ongkos ojol dibayar '+opt.bos+'.')}
            else{const bayar=Math.min(S.wallet,T.harga);S.wallet-=bayar;if(typeof render==='function')render();bubble(me.o,'−'+rupiah(bayar),1.8,'',1.8);bubble(m,'Makasih, Bos! ⭐⭐⭐⭐⭐',2,'ok',1.6);log('Sampai di '+T.nm+'. Bayar ojol '+rupiah(bayar)+' ke '+R.drv+'.','ok')}
            OJ.ride=null;renderPhone();wait(1.2,()=>pergi(R));if(opt.done)wait(.8,opt.done)})},true)};naik()})}
})();
