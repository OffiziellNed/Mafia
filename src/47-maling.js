/* MALING RUMAH + TAS BARANG CURIAN
   - Rumah biasa (Rumah Warga 'men' & rumah kampung 'kum') bisa dibobol TANPA anak buah (preman & mafia).
     Malam lebih aman (80%) daripada siang (60%). Hasil: barang curian masuk S.barang (+ sedikit uang tunai).
   - Animasi bobol (berlaku juga untuk Bobol rumah elit): jalan ke pintu → congkel kunci → masuk (pintu terbuka)
     → bongkar-bongkar di dalam (gelembung "Kresek…", "Brak!") → keluar memanggul karung.
   - Pasar Loak "Jual barang curian" hanya muncul kalau tas berisi barang curian; harga = taksiran tiap barang.
   - Ikon TAS di HUD (samping ikon properti/ponsel): isi barang curian (jual di Pasar Loak) + emas curian (jual di Pegadaian). */
(function(){
  const LOOT={
    men:[['HP Android',.9,.3],['Laptop',2.2,.6],['TV LED 32"',1.4,.4],['Jam tangan',.4,.25],['Kamera digital',1.1,.3],['Rice cooker',.25,.1],['Kipas angin',.15,.08],['Speaker bluetooth',.3,.1],['Konsol game',1.6,.5]],
    kum:[['Tabung gas 3 kg',.18,.04],['Rice cooker',.2,.08],['Radio tua',.1,.05],['Kipas angin',.12,.05],['HP jadul',.3,.1],['Setrika',.08,.03],['Sepatu bola',.15,.05],['Tabung LPG 12 kg',.45,.1]]};
  const isRumah=b=>b&&(b.kind==='men'||b.kind==='kum');
  const ACT={r:'PM',l:'Bobol rumah',note:'Barang curian masuk tas, jual di Pasar Loak',e:{heat:6},get p(){return NIGHT?.8:.6},
    fail:{heat:12},cd:2,no:'Warga teriak "MALING!" dari {n}. Kamu kabur tangan kosong, polisi dipanggil.',
    fn(b){const T=LOOT[b.kind]||LOOT.men,n=1+Math.floor(R()*3),got=[];
      for(let i=0;i<n;i++){const[nm,v,s]=T[Math.floor(R()*T.length)];got.push({n:nm,v:Math.round((v+(R()*2-1)*s)*100)/100,dari:b.name})}
      const cash=Math.round((b.kind==='men'?.1+R()*.6:.02+R()*.25)*100)/100;S.wallet+=cash;S.barang=(S.barang||[]).concat(got);
      log('Kamu bobol '+b.name+': '+got.map(x=>x.n).join(', ')+' + uang tunai '+jt(cash)+'. Barang ada di tas, jual di Pasar Loak.','hot')}};
  BA.men=BA.men.concat([ACT]);BA.kum=BA.kum.concat([ACT]);/* salinan baru: BA.kost/BA.deret tetap memakai daftar lama */

  /* Pasar Loak: jual barang curian sesuai isi tas */
  const JUAL=(BA.loak||[]).find(a=>a.l==='Jual barang curian');
  if(JUAL){JUAL.e={heat:2};delete JUAL.ok;JUAL.note='Harga sesuai taksiran barang di tas';
    JUAL.fn=b=>{const L=S.barang||[];const tot=Math.round(L.reduce((t,x)=>t+x.v,0)*(.85+R()*.3)*100)/100;S.wallet+=tot;S.barang=[];
      log('Penadah di '+b.name+' memborong '+L.length+' barang curianmu seharga '+jt(tot)+'.','hot')}}
  const af0=actsFor0;actsFor0=function(b){const r=af0.apply(this,arguments);return(S.barang&&S.barang.length)?r:r.filter(a=>a!==JUAL)};

  /* animasi bobol */
  const BONGKAR=['Kresek… kresek…','Brak! (lemari dibuka)','Bongkar laci…','Ssst…','Gubrak!','Cari di bawah kasur…','Ketemu!'];
  /* karung goni DIGENGGAM tangan kanan (menempel ke tulang lengan kanan: ikut berayun saat jalan) */
  function karung(){const L=me.o&&me.o.userData.limbs;if(!L)return;const g=new THREE.Group();
    const bd=add(SPH(.13,10),'#b39a68',g,0,-.17,0,{edge:false});bd.scale.set(1,1.15,.85);
    add(CYL(.035,.055,.08,8),'#9c8456',g,0,-.02,0,{edge:false});add(CYL(.045,.045,.025,8),'#5a4630',g,0,.02,0,{edge:false});
    g.position.set(.04,-.35,0);L.aR.add(g);
    const lepas=()=>{if(g.parent)g.parent.remove(g)};wait(25,lepas);const iv=setInterval(()=>{if(!g.parent){clearInterval(iv);return}if(!me.o||me.o.parent!==world||!me.o.visible){lepas();clearInterval(iv)}},500)}
  const db0=doBuilding;doBuilding=function(a,b){
    if(!(a&&a.l==='Bobol rumah'&&(isRumah(b)||b.kind==='elit'))||!me.o||me.busy)return db0.apply(this,arguments);
    if(afford(a.e,a.need)!==true)return db0.apply(this,arguments);
    me.busy=1;closePanel();const D=frontOf(b,0,.15),Q=frontOf(b,0,1.3);
    walkTo(Q[0],Q[1],()=>{face(me.o,D[0],D[1]);bubble(me.o,'Congkel kunci… krek…',1.6,'',1.6);point(me.o,1.4);
      wait(1.6,()=>{b.doorHold=9;mover(me.o,[[me.o.position.x,me.o.position.z],D],2,0,()=>{me.o.visible=false;
        let k=0;const sel=()=>{if(k>=5)return;const t=k===4?'Ketemu!':BONGKAR[Math.floor(R()*(BONGKAR.length-1))];k++;bubble(b.g,t,1.1,'',(b.top||2)*.55);wait(1.2,sel)};sel();
        wait(6.4,()=>{const w0=S.wallet,ok=applyB(a,b);me.o.position.set(D[0],.04,D[1]);me.o.visible=true;b.doorHold=2;
          if(ok===false){bubble(b.g,'MALING!!! 😱',2.2,'float bad',(b.top||2)+.6);bubble(me.o,'Kabur!',1.4,'bad',1.6);
            try{callVehicle('polisi',Q[0],Q[1],named['Polres Tanjung Sari'])}catch(e){}}
          else{karung();const dw=S.wallet-w0;bubble(me.o,'Dapat karung barang'+(dw>.004?' + '+jt(dw):'')+'!',1.8,'',1.6)}
          mover(me.o,[D,Q],2.4,0,()=>{me.busy=0})})})})},true)};

  /* ikon TAS di HUD */
  const ref=$('#bProp')||$('#logT');if(!ref){console.warn('47-maling: HUD tidak ada');return}
  const st=document.createElement('style');st.textContent=`
#tasP{position:fixed;top:62px;right:12px;width:320px;max-height:min(560px,calc(100vh - 90px));z-index:20;display:none;flex-direction:column;font-family:Nunito,sans-serif;color:var(--ink);text-shadow:none;padding:12px}
#tasP.show{display:flex}
#tasP header{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}
#tasP header b{font-family:Fredoka,sans-serif;font-size:18px;font-weight:600}
#tasP header button{width:30px;height:30px;padding:0;border-radius:50%;display:grid;place-items:center;font-size:16px}
#tasP .ls{overflow-y:auto;flex:1;min-height:0}
#tasP h4{margin:8px 0 2px;font-family:Fredoka,sans-serif;font-size:14px;font-weight:600}
#tasP .it{display:flex;justify-content:space-between;gap:8px;padding:6px 4px;border-bottom:1px solid #eadfcd;font-size:13px}
#tasP .n{font-weight:800}#tasP .k{font-size:11.5px;color:var(--soft,#7a6f63)}
#tasP .v{font-weight:800;color:#3f8a5e;white-space:nowrap}
#tasP .ft{display:flex;justify-content:space-between;font-weight:800;font-size:13px;padding:6px 4px 2px}
#tasP .hint{font-size:11.5px;color:var(--soft,#7a6f63);padding:0 4px 4px}`;document.head.append(st);
  const btn=document.createElement('button');btn.className='ico';btn.id='bTas';btn.type='button';btn.title='Tas';btn.setAttribute('aria-label','Tas barang curian');
  btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/><path d="M9 12h6"/></svg>';
  ref.parentNode.insertBefore(btn,ref.nextSibling);
  const P=document.createElement('div');P.id='tasP';P.className='card';P.setAttribute('role','dialog');P.setAttribute('aria-label','Tas');document.body.append(P);
  const e2=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function render(){const L=S.barang||[],G=S.loot||[],tb=L.reduce((t,x)=>t+x.v,0),tg=G.reduce((t,x)=>t+lootVal(x),0);
    let h='<header><b>🎒 Tas</b><button type="button" id="tasX" aria-label="Tutup">✕</button></header><div class="ls">';
    h+='<h4>Barang curian</h4>';
    h+=L.length?L.map(x=>'<div class="it"><div><div class="n">'+e2(x.n)+'</div><div class="k">dari '+e2(x.dari||'?')+'</div></div><div class="v">±'+jt(x.v)+'</div></div>').join('')+'<div class="ft"><span>Taksiran total</span><span>±'+jt(tb)+'</span></div><div class="hint">Jual ke penadah di Pasar Loak.</div>'
      :'<div class="hint">Kosong. Bobol rumah warga untuk dapat barang curian.</div>';
    if(G.length)h+='<h4>Emas curian</h4>'+G.map(x=>'<div class="it"><div><div class="n">'+e2(x.n)+' '+x.k+'K</div><div class="k">'+fmtG(x.g)+'</div></div><div class="v">±'+jt(lootVal(x))+'</div></div>').join('')+'<div class="ft"><span>Taksiran total</span><span>±'+jt(tg)+'</span></div><div class="hint">Jual di Pegadaian.</div>';
    P.innerHTML=h+'</div>';P.querySelector('#tasX').onclick=()=>open(false)}
  const open=v=>{P.classList.toggle('show',v);btn.classList.toggle('on',v);if(v){const pp=$('#propP');if(pp)pp.classList.remove('show');const bp=$('#bProp');if(bp)bp.classList.remove('on');if(typeof closePhone==='function'&&SOS.open)closePhone();render()}};
  btn.onclick=e=>{e.stopPropagation();open(!P.classList.contains('show'))};
  [$('#logT'),$('#bProp')].forEach(x=>x&&x.addEventListener('click',()=>open(false)));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&P.classList.contains('show'))open(false)});
  setInterval(()=>{btn.style.display=S.role?'':'none';const n=(S.barang||[]).length+(S.loot||[]).length;btn.title=n?'Tas ('+n+' barang)':'Tas';if(P.classList.contains('show'))render()},2000);
})();
