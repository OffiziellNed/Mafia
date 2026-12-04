/* Ikon PROPERTI di HUD kanan atas (di samping ponsel): kartu daftar properti milik pemain + penghasilan per hari.
   Angka sama dengan dailyInc() (11-ui-simulasi.js) yang dibayar tiap lewat tengah malam:
   properti = (b.inc || 0.45) × b.split (bagi hasil), lain-lain = S.passive (sewa/ruko) + judi + beking + gaji, dikurangi gaji anak buah.
   Klik nama properti → kamera ke bangunannya. */
(function(){const ref=$('#logT');if(!ref){console.warn('44-properti: tombol ponsel tidak ada');return}
  const st=document.createElement('style');st.textContent=`
#bProp{position:relative}
#propP{position:fixed;top:62px;right:12px;width:320px;max-height:min(560px,calc(100vh - 90px));z-index:20;display:none;flex-direction:column;font-family:Nunito,sans-serif;color:var(--ink);text-shadow:none;padding:12px}
#propP.show{display:flex}
#propP header{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}
#propP header b{font-family:Fredoka,sans-serif;font-size:18px;font-weight:600}
#propP header button{width:30px;height:30px;padding:0;border-radius:50%;display:grid;place-items:center;font-size:16px}
#propP .sum{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px}
#propP .sum div{background:#fbf3e4;border:2px solid #2b2420;border-radius:12px;padding:6px 8px}
#propP .sum small{display:block;font-size:11px;font-weight:800;color:var(--soft,#7a6f63)}
#propP .sum b{font-family:Fredoka,sans-serif;font-size:17px}
#propP .ls{overflow-y:auto;flex:1;min-height:0}
#propP .it{display:flex;justify-content:space-between;gap:8px;padding:7px 4px;border-bottom:1px solid #eadfcd;font-size:13px;cursor:pointer}
#propP .it:hover{background:#f4ecdc}
#propP .it .n{font-weight:800}#propP .it .k{font-size:11.5px;color:var(--soft,#7a6f63)}
#propP .it .v{font-weight:800;color:#3f8a5e;white-space:nowrap}
#propP .it.lain{cursor:default}#propP .it.lain:hover{background:none}
#propP .neg{color:#c2412f!important}
#propP .ft{margin-top:8px;padding-top:8px;border-top:2px solid #2b2420;display:flex;justify-content:space-between;font-weight:800;font-size:14px}`;document.head.append(st);
  const btn=document.createElement('button');btn.className='ico';btn.id='bProp';btn.type='button';btn.title='Properti';btn.setAttribute('aria-label','Properti & penghasilan');
  btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21h18"/><path d="M5 21V10l7-5 7 5v11"/><path d="M10 21v-5h4v5"/><path d="M9.5 12h.01M14.5 12h.01"/></svg>';
  ref.parentNode.insertBefore(btn,ref.nextSibling);
  const P=document.createElement('div');P.id='propP';P.className='card';P.setAttribute('role','dialog');P.setAttribute('aria-label','Properti');document.body.append(P);
  const rp=v=>jt(Math.round(v*10)/10)+'/hari',esc2=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function render(){const L=owned().map(b=>({b,v:(b.inc||.45)*(b.split||1)})).sort((a,b)=>b.v-a.v),tp=L.reduce((t,x)=>t+x.v,0),tot=typeof dailyInc==='function'?dailyInc():tp;
    const lain=[];if(S.passive)lain.push(['Sewa & usaha lain',S.passive]);if(S.judi)lain.push(['Setoran judi',S.judi*(S.flags&&S.flags.judiBan?.9:1.2)]);if(S.beking)lain.push(['Uang beking',S.beking*.9]);
    if(S.role==='aparat')lain.push(['Gaji aparat',.25+.1*(S.pangkat||0)]);if(S.role==='pemerintah')lain.push(['Gaji pejabat',.6]);if(S.anak)lain.push(['Gaji anak buah ('+S.anak+' orang)',-S.anak*.04]);
    let h='<header><b>🏠 Properti</b><button type="button" id="propX" aria-label="Tutup">✕</button></header><div class="sum"><div><small>Properti dimiliki</small><b>'+L.length+'</b></div><div><small>Penghasilan per hari</small><b'+(tot<0?' class="neg"':'')+'>'+jt(Math.round(tot*10)/10)+'</b></div></div><div class="ls">';
    h+=L.length?L.map((x,i)=>'<div class="it" data-i="'+i+'"><div><div class="n">'+esc2(x.b.name)+'</div><div class="k">'+esc2(x.b.partner?'Bagi hasil 30% ke '+x.b.partner:x.b.kind==='sawah'?'Sudah bagi hasil ke '+(window.pengelolaSawah?pengelolaSawah(x.b):'petani')+' (pengelola)':x.b.status==='Abu'?'Abu-abu':(x.b.status||''))+'</div></div><div class="v">+'+rp(x.v)+'</div></div>').join(''):'<p class="k" style="padding:6px 2px;color:var(--soft,#7a6f63)">Belum punya properti. Beli atau kuasai bangunan lewat menu aksinya.</p>';
    h+=lain.map(([n,v])=>'<div class="it lain"><div class="n" style="font-weight:700">'+esc2(n)+'</div><div class="v'+(v<0?' neg':'')+'">'+(v<0?'−':'+')+rp(Math.abs(v))+'</div></div>').join('');
    h+='</div><div class="ft"><span>Total dibayar tiap tengah malam</span><span'+(tot<0?' class="neg"':'')+'>'+jt(Math.round(tot*10)/10)+'</span></div>';
    P.innerHTML=h;P.querySelector('#propX').onclick=()=>open(false);
    P.querySelectorAll('[data-i]').forEach(e=>e.onclick=()=>{const b=L[+e.dataset.i].b;cam.follow=null;cam.t.set(b.x,0,b.z);cam.dist=Math.min(cam.dist,30)})}
  const open=v=>{P.classList.toggle('show',v);btn.classList.toggle('on',v);if(v){if(typeof closePhone==='function'&&SOS.open)closePhone();render()}};
  btn.onclick=e=>{e.stopPropagation();open(!P.classList.contains('show'))};
  ref.addEventListener('click',()=>open(false));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&P.classList.contains('show'))open(false)});
  setInterval(()=>{btn.style.display=S.role?'':'none';if(P.classList.contains('show'))render()},2000);
})();
