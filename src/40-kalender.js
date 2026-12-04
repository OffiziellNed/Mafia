/* HUD kiri atas: [ikon kalender] nama hari + jam dalam satu baris (tanggal & bulan hanya di kartu kalender).
   Ikon kalender ditekan → kartu kalender 1 bulan (4 minggu × 7 hari, Senin–Minggu), hari ini dilingkari.
   Kalender game (05-kamera-state.js calOf): 1 bulan = 28 hari, 1 tahun = 4 bulan. Tombol ‹ › melihat bulan lain di tahun yang sama.
   Juga: tombol kembali ke menu pindah ke kiri bawah (sebelumnya ada di #hud-l yang pointer-events:none → tidak bisa ditekan),
   panel Kabar Kota disembunyikan (isinya tetap dibaca tab Kabar di ponsel 19-ponsel.js). */
(function(){
  const st=document.createElement('style');st.textContent=`
#log{display:none!important}
#day{display:none}
#hud-l{display:block;pointer-events:none}
#calRow{display:flex;align-items:center;gap:9px;pointer-events:none}
#calBtn{pointer-events:auto;width:40px;height:40px;padding:0;border-radius:12px;display:grid;place-items:center;background:var(--paper);color:var(--ink);text-shadow:none;flex:none}
#calBtn svg{width:22px;height:22px}
#calBtn.on{background:var(--ink);color:var(--paper)}
#calDay{font-size:24px;line-height:1;white-space:nowrap}
#calClock{font-size:24px;line-height:1;white-space:nowrap}
#kitab{top:66px!important}
#bMenu{position:fixed!important;left:14px;bottom:14px;z-index:7;pointer-events:auto}
#bMenu[hidden]{display:none!important}
#calPop{position:fixed;top:64px;left:14px;z-index:9;width:300px;display:none;font-family:Nunito,sans-serif;color:var(--ink);text-shadow:none;padding:12px 12px 10px}
#calPop.show{display:block}
#calPop header{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:8px}
#calPop header b{font-family:Fredoka,sans-serif;font-size:18px;font-weight:600}
#calPop header small{display:block;font-size:12px;color:var(--soft,#7a6f63);font-weight:700}
#calPop header button{width:32px;height:32px;padding:0;border-radius:50%;display:grid;place-items:center;font-size:18px;line-height:1}
#calPop header button:disabled{opacity:.3}
#calGrid{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;text-align:center}
#calGrid .wd{font-size:11px;font-weight:800;color:var(--soft,#7a6f63);padding-bottom:2px}
#calGrid .d{font-family:Fredoka,sans-serif;font-size:15px;height:34px;display:grid;place-items:center;border-radius:50%;border:2px solid transparent}
#calGrid .d.past{opacity:.38}
#calGrid .d.mg{color:var(--terra)}
#calGrid .d.now{border-color:var(--terra);background:#f8e1d3;font-weight:700;box-shadow:0 0 0 3px rgba(210,105,63,.18)}
#calPop .ft{margin-top:8px;font-size:12.5px;font-weight:700;display:flex;justify-content:space-between;color:var(--soft,#7a6f63)}
@media(max-width:760px){#calDay,#calClock{font-size:20px}#calPop{width:calc(100% - 28px)}}`;document.head.append(st);

  const hud=$('#hud-l'),ICO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/><circle cx="12" cy="15.5" r="1.6" fill="currentColor"/></svg>';
  const row=document.createElement('div');row.id='calRow';row.innerHTML='<button class="ico" id="calBtn" type="button" title="Kalender" aria-label="Buka kalender" aria-expanded="false">'+ICO+'</button><span id="calDay"></span><span id="calClock"></span>';
  hud.append(row);const clockEl=$('#calClock');
  /* tombol kembali (34-menu.js) keluar dari #hud-l ke kiri bawah */
  const bm=$('#bMenu');if(bm)document.body.append(bm);

  const pop=document.createElement('div');pop.id='calPop';pop.className='card';pop.setAttribute('role','dialog');pop.setAttribute('aria-label','Kalender');document.body.append(pop);
  const btn=$('#calBtn'),dayEl=$('#calDay');let view=null;
  const SH=['Sen','Sel','Rab','Kam','Jum','Sab','Min'];
  function render(){const k=calOf(S.cal||1),m=view||k.mon;
    let h='<header><button type="button" id="calPrev" aria-label="Bulan sebelumnya"'+(m<=1?' disabled':'')+'>‹</button><div style="text-align:center"><b>Bulan '+m+'</b><small>Tahun '+k.yr+' · 4 bulan setahun</small></div><button type="button" id="calNext" aria-label="Bulan berikutnya"'+(m>=4?' disabled':'')+'>›</button></header><div id="calGrid">';
    h+=SH.map(s=>'<div class="wd">'+s+'</div>').join('');
    for(let d=1;d<=28;d++){const cur=m===k.mon&&d===k.dm,past=m<k.mon||(m===k.mon&&d<k.dm);
      h+='<div class="d'+(cur?' now':'')+(past?' past':'')+(d%7===0?' mg':'')+'"'+(cur?' aria-current="date"':'')+'>'+d+'</div>'}
    h+='</div><div class="ft"><span>'+(m===k.mon?'Hari ini: '+k.wd+', '+k.dm+' Bulan '+k.mon:m<k.mon?'Bulan yang sudah lewat':'Bulan mendatang')+'</span><span>'+(clockEl.textContent||'')+'</span></div>';
    pop.innerHTML=h;
    $('#calPrev').onclick=e=>{e.stopPropagation();view=Math.max(1,m-1);render()};$('#calNext').onclick=e=>{e.stopPropagation();view=Math.min(4,m+1);render()}}
  const open=v=>{pop.classList.toggle('show',v);btn.classList.toggle('on',v);btn.setAttribute('aria-expanded',v);if(v){view=null;render()}};
  btn.onclick=e=>{e.stopPropagation();open(!pop.classList.contains('show'))};
  document.addEventListener('pointerdown',e=>{if(pop.classList.contains('show')&&!pop.contains(e.target)&&e.target!==btn&&!btn.contains(e.target))open(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&pop.classList.contains('show'))open(false)});

  /* sinkron dengan jam game: #day diperbarui loop utama (11-ui-simulasi.js), dataset.t = "HH:MM" */
  let lt='',ld='';setInterval(()=>{const d=$('#day'),t=d&&d.dataset.t||'',dd=S.role?calOf(S.cal||1).wd:'';
    if(t!==lt){lt=t;clockEl.textContent=t}if(dd!==ld){ld=dd;dayEl.textContent=dd}row.style.visibility=S.role?'visible':'hidden';
    if(pop.classList.contains('show')){const f=pop.querySelector('.ft span:last-child');if(f)f.textContent=t;const kd=tgl(S.cal||1,'h');if(kd!==pop.dataset.d){pop.dataset.d=kd;render()}}},250);
})();
