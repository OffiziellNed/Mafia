/* Mafia: Kota Kecil — Pasar Loak hidup, kas pemerintah di HUD, acara keagamaan di alun-alun,
   dan kepala dinas yang berdampak nyata. */

/* ---------- 1. PASAR LOAK KALI MATI: pedagang & pembeli ---------- */
{const lk=named['Pasar Loak Kali Mati']||B.find(b=>b.kind==='loak');if(lk){
  [-2.2,-.7,.8,2.2].forEach((lx,i)=>{if(i===3&&Math.random()<.3)return;const P=frontOf(lk,lx,-lk.d/2+.7),p=person();p.position.set(P[0],.04,P[1]);p.rotation.y=lk.ry||0;world.add(p);
    const L=p.userData.limbs,ph=Math.random()*6;tween(1e9,()=>{if(p.parent)L.aR.rotation.x=-.4+Math.sin(T*1.5+ph)*.35})});
  const LS=['Ada radio jadul?','Sepatu bekas berapa?','Bisa kurang, Bang?','Cari onderdil motor','Jam tangan ini asli?','Lima puluh ribu aja ya'];
  visLoop(lk,{spots:b=>[-2.2,-1.2,-.2,.8,1.8].map(x=>({x,z:.3,ry:Math.PI})),every:[2.5,6],max:()=>inH(7,18)?6:2,stay:[10,24],R:16,say:()=>LS})}}

/* ---------- 2. JUAL PERHIASAN DI PASAR LOAK (lebih murah dari Pegadaian, tanpa tanya-tanya) ---------- */
BA.loak.unshift({r:'PM',l:'Jual perhiasan curian',note:'Dibeli penadah 70% dari harga emas',can:()=>(S.loot&&S.loot.length)?true:'Belum punya perhiasan',cd:-1,fn(b){loakGold(b)}});
function loakGold(b){const L=S.loot||[];if(!L.length)return;const tot=L.reduce((t,x)=>t+lootVal(x),0)*.7,tg=L.reduce((t,x)=>t+x.g,0);
  showModal(`<h2>Penadah · ${b.name}</h2><p>Penadah di pasar loak beli tanpa tanya surat, tapi cuma mau bayar <b>70%</b> dari harga emas hari ini.</p>
   <div>${L.map(x=>`<div style="display:flex;justify-content:space-between;gap:12px;padding:4px 0;border-bottom:1px dashed rgba(0,0,0,.15)"><span>${x.n} ${x.k}K · ${fmtG(x.g)}</span><span>${jt(lootVal(x)*.7)}</span></div>`).join('')}
   <div style="display:flex;justify-content:space-between;padding:6px 0;font-weight:800"><span>Total ${fmtG(tg)}</span><span>${jt(tot)}</span></div></div>
   <div class="opts"><button class="opt" type="button" id="ls"><b>Jual ke penadah</b><small>Terima ${jt(tot)} · Heat +1 (lebih aman dari Pegadaian)</small></button><button type="button" id="cx">Batal</button></div>`,
  ()=>{$('#cx').onclick=hideModal;$('#ls').onclick=()=>{hideModal();S.wallet+=tot;S.heat=clamp(S.heat+1,0,100);S.loot=[];log('Penadah di '+b.name+' membeli perhiasan '+fmtG(tg)+' seharga '+jt(tot)+'.','hot');bubble(b.g,'+'+jt(tot),1.8,'float',b.top+.6);render()}})}

/* ---------- 3. KAS PEMERINTAH di HUD + intervensi dana ---------- */
{const c=document.createElement('button');c.id='kasChip';c.type='button';c.className='chip';c.title='Kas pemerintah';
  c.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h18L12 3z"/><path d="M5 9v9M9.5 9v9M14.5 9v9M19 9v9"/><path d="M3 21h18M4 18h16"/></svg><b id="vK">Rp 0</b>';
  const r=$('#hud-r');r.insertBefore(c,r.children[2]||null);c.onclick=()=>{if(S.role==='pemerintah')danaModal()}}
function danaModal(){const I=kasIncome();
  showModal(`<h2>Dana Pemerintah</h2><p>Kas kota <b>${mil(S.kas)}</b> · pemasukan ${mil(I.tot)} per hari.<br>Dompet pribadimu ${jt(S.wallet)}.</p><div class="opts">
   <button class="opt" type="button" id="d1"><b>Lihat rincian pemasukan & pajak</b><small>Atur tarif pajak per jenis usaha</small></button>
   <button class="opt" type="button" id="d2" ${S.kas<.05?'disabled':''}><b>Ambil "dana taktis" ${jt(50)}</b><small>Kas −${mil(.05)} · dompet +${jt(50)} · Heat +12 · kepuasan −1</small></button>
   <button class="opt" type="button" id="d3" ${S.kas<.25?'disabled':''}><b>Ambil "dana operasional" ${jt(250)}</b><small>Kas −${mil(.25)} · dompet +${jt(250)} · Heat +30 · bisa diaudit</small></button>
   <button class="opt" type="button" id="d4" ${S.wallet<=0?'disabled':''}><b>Setor dompet ke kas kota</b><small>Semua isi dompet masuk kas · kepuasan +1 · Heat −5</small></button>
   <button type="button" id="cx">Tutup</button></div>`,
  ()=>{$('#cx').onclick=hideModal;$('#d1').onclick=()=>{hideModal();taxModal()};
    const take=(v,h,a)=>{hideModal();S.kas-=v/1000;S.wallet+=v;S.heat=clamp(S.heat+h,0,100);S.apprMod-=a;S.korup=(S.korup||0)+v;log('Kas kota "dipakai" '+jt(v)+'. Tercatat sebagai dana '+(v>100?'operasional':'taktis')+'.','hot');
      if(S.korup>400&&R()<.35){S.heat=clamp(S.heat+20,0,100);log('BPK menemukan kejanggalan anggaran Pemkot. Media mulai mengendus.','hot')}render()};
    $('#d2').onclick=()=>take(50,12,1);$('#d3').onclick=()=>take(250,30,2);
    $('#d4').onclick=()=>{hideModal();const v=S.wallet;S.wallet=0;S.kas+=v/1000;S.apprMod+=1;S.heat=Math.max(0,S.heat-5);log('Kamu menyetor '+jt(v)+' dari dompet ke kas kota.','ok');render()}})}
{const rd=render;render=function(){rd();const v=$('#vK');if(v)v.textContent=mil(S.kas);const c=$('#kasChip');if(c)c.style.display=S.role==='pemerintah'?'flex':'none'}}

/* ---------- 7. ACARA KEAGAMAAN DI ALUN-ALUN ---------- */
let ACARA=null;
function acara(jenis){if(ACARA){log('Masih ada acara di alun-alun.');return}const isl=jenis==='islam',g=new THREE.Group(),ppl=[];ACARA={g,ppl};S.kas-=1;
  const sx=RC[0],sz=RC[1]-3.3;g.position.set(sx,0,sz);
  box(g,3.4,.45,1.4,'#6d5a48',0,0,0);box(g,3.6,.08,1.6,isl?'#2f7d4f':'#7a2a2a',0,.45,0,{edge:false});for(const x of[-1.6,1.6])add(CYL(.05,.05,2.2,6),'#d9d6cf',g,x,1.55,-.6,{edge:false});
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(3.4,.6),new THREE.MeshBasicMaterial({map:signTex(isl?'TABLIGH AKBAR':'IBADAH RAYA NATAL',isl?'#2f7d4f':'#7a2a2a','#ffffff'),side:THREE.DoubleSide}));m.position.set(0,2.4,-.6);g.add(m)}
  if(!isl){add(CONE(.45,1.3,8),'#3f8a5e',g,1.25,1.1,.1,{edge:false});glowBox(g,.14,.14,.14,'#ffd34f',1.25,1.82,.1)}
  for(let i=0;i<8;i++){const m=new THREE.Mesh(SPHL,new THREE.MeshBasicMaterial({color:isl?['#9be37a','#ffffff'][i%2]:['#ffd34f','#ff6f61'][i%2]}));m.position.set(-1.6+i*.46,2.15,-.58);m.scale.setScalar(.6);g.add(m);TWINK.push({m,ph:Math.random()*6.28})}
  world.add(g);
  const sp=person(isl?{type:.35,shirt:'#f6f4ef'}:{type:.7,shirt:'#2b2420'});sp.position.set(-.4,.5,-.1);g.add(sp);
  const ch=[];if(!isl)for(let i=0;i<4;i++){const c=person({type:.7,shirt:'#f6f4ef',pants:'#f6f4ef'});c.position.set(.1+i*.3,.5,-.45);g.add(c);ch.push(c)}
  for(let r=0;r<3;r++)for(let i=0;i<7;i++){const p=person(isl?{type:Math.random()<.5?.2:.35}:{});const x=sx-1.8+i*.6,z=sz+1.4+r*.7;p.position.set(x,.04,z);p.rotation.y=Math.PI;world.add(p);if(typeof sitDown==='function')sitDown(p);ppl.push(p)}
  const L1=isl?['Assalamualaikum warahmatullah','Mari jaga kerukunan warga','Sedekah membawa berkah','Jangan lupa sholat berjamaah']:['Damai sejahtera bagi kita semua','Kasih itu sabar','Mari saling menolong','Selamat Natal, Tanjung Sari!'];
  let k=0;const talk=()=>{if(ACARA&&ACARA.g===g){bubble(sp,L1[k++%L1.length],3,'',1.6);if(!isl&&k%2===0)ch.forEach((c,i)=>bubble(c,'♪ ♫',2,'',1.5));if(Math.random()<.4){const q=ppl[Math.floor(Math.random()*ppl.length)];bubble(q,isl?'Aamiin':'Amin',1.6,'',1.2)}wait(4,talk)}};talk();
  S.apprMod+=3;S.flags['acara_'+jenis]=S.day;if(S.flags.acara_islam&&S.flags.acara_kristen&&Math.abs(S.flags.acara_islam-S.flags.acara_kristen)<20){S.apprMod+=2;log('Warga memuji pemerintah yang memfasilitasi semua umat. Kerukunan kota terjaga.','ok')}
  log(isl?'Tabligh akbar digelar di alun-alun. Warga duduk berjajar mendengarkan tausiah.':'Ibadah raya Natal bersama digelar di alun-alun. Paduan suara mengiringi.','ok');
  toast(isl?'🕌':'⛪',isl?'Tabligh Akbar':'Ibadah Raya Natal Bersama','Acara keagamaan di alun-alun difasilitasi pemerintah.','Lihat',()=>{cam.follow=null;cam.t.set(RC[0],0,RC[1]);cam.dist=Math.min(cam.dist,26)});
  wait(70,()=>{world.remove(g);ppl.forEach((p,i)=>wait(i*.15,()=>{rest(p);const a=Math.random()*6.28;walkP(p,[p.position.x,p.position.z],[RC[0]+Math.cos(a)*16,RC[1]+Math.sin(a)*16],2.4,()=>world.remove(p))}));ACARA=null;log('Acara di alun-alun selesai dengan tertib.')})}
Object.assign(POL,{
  acaraIslam:{n:'Acara Keagamaan Islam (Tabligh Akbar)',u:['Kepuasan +3','Tokoh agama dukung'],r:['Kas kota −Rp 1 miliar'],t:['Panggung & jamaah di alun-alun ±1 menit'],can:()=>S.kas>=1||'Kas kurang',go(){acara('islam');again('acaraIslam',10)}},
  acaraKristen:{n:'Acara Keagamaan Kristen (Ibadah Raya Natal)',u:['Kepuasan +3','Tokoh gereja dukung'],r:['Kas kota −Rp 1 miliar'],t:['Panggung, paduan suara & jemaat di alun-alun ±1 menit'],can:()=>S.kas>=1||'Kas kurang',go(){acara('kristen');again('acaraKristen',10)}}
});

/* ---------- 8. KEPALA DINAS dengan dampak nyata ---------- */
const DINAS={perizinan:{n:'Dinas Perizinan',inc:['usaha','hibur','galian'],pol:['banClub','jamMalam']},perhubungan:{n:'Dinas Perhubungan',inc:['parkir','bbm','pelabuhan'],pol:['parkir','cctv']},
  pu:{n:'Dinas PU',inc:['pbbw','pbbe','reklame'],pol:['bakti']},perdagangan:{n:'Dinas Perdagangan',inc:['pasar','pkl','resto','hotel','olahraga'],pol:['pasarMalam','pasarMurah','gusur']},
  pendapatan:{n:'Badan Pendapatan Daerah',inc:[],pol:[]}};
const KTYPE={birokrat:{n:'Birokrat',m:1,d:'Rapi dan aman. Kepuasan naik pelan.'},pengusaha:{n:'Pengusaha',m:1.15,d:'Pemasukan bidangnya +15%, tapi warga merasa dianaktirikan (kepuasan turun pelan).'},
  cendekiawan:{n:'Cendekiawan',m:1.05,d:'Kebijakan bidangnya lebih manjur (+kepuasan). Bisa bocorkan korupsi ke wartawan kalau Heat tinggi.'},
  aparat:{n:'Aparat',m:1.05,d:'Pungli ditertibkan (+5%). Kebijakan penertiban lebih manjur, sorotan ke kamu turun pelan, tapi mafia gerah.'},
  mafia:{n:'Orang Mafia',m:.85,d:'15% pemasukan bidangnya bocor. Kamu dapat setoran tiap hari, kebijakan bidangnya dilemahkan.'},
  keluarga:{n:'Keluarga sendiri',m:.95,d:'Setia, kamu dapat jatah harian kecil. Isu dinasti bikin kepuasan turun pelan.'}};
const TORD=['birokrat','pengusaha','cendekiawan','aparat','mafia','keluarga'];
if(!S.kadis)S.kadis={};
/* calon diambil dari orang-orang yang memang ada di kota */
function kandidat(){if(S.kand&&S.kand.length)return S.kand;const L=[],seen=new Set(),put=(t,nm,asal,x)=>{if(seen.has(nm))return;seen.add(nm);L.push(Object.assign({t,nm,asal},x||{}))};
  const ag=j=>(typeof agents!=='undefined'?agents:[]).filter(a=>a.id&&a.id.job===j).map(a=>a.id.nama);
  /* mafia: tangan kanan tiap keluarga + anak buah yang berkeliaran di kota */
  const LT={'Keluarga Wiranata':['Bang Jali','Dimas Wiranata'],'Kongsi Naga':['Ko Liong','A Seng'],'Geng Pantura':['Cak Ipul','Bang Sanusi']};
  bossesInit().forEach(bs=>{(LT[bs.fam]||[]).forEach((n,i)=>put('mafia',n,(i?'orang kepercayaan ':'tangan kanan ')+bs.nm+' · '+bs.fam,{fam:bs.fam}))});
  /* aparat */
  put('aparat','AKP Darmawan','Kasat Reskrim Polres Tanjung Sari');put('aparat','Kompol Ratna Sari','Wakapolres Tanjung Sari');
  put('aparat','Suryadi Lubis','Kepala Satpol PP');put('aparat','Hendrik Pane, S.H.','Jaksa di Kejaksaan Negeri');put('aparat','Kol. (Purn) Sugeng','mantan Dandim');
  ag('Polisi lepas dinas').slice(0,2).forEach(n=>put('aparat','Bripka '+n.split(' ')[0],'polisi Polres Tanjung Sari'));
  /* birokrat */
  put('birokrat','Drs. Haryanto','Sekretaris Daerah');put('birokrat','Ir. Siti Rahma','Kabid di Kompleks Dinas Kota');put('birokrat','Agus Wibowo, S.E.','Kabag Keuangan Pemkot');
  ag('PNS Pemkot').slice(0,2).forEach(n=>put('birokrat',n,'PNS Pemkot'));
  /* pengusaha: pemilik usaha yang ada di peta */
  const OW=['Koh Liem','H. Darto','Bu Wenny','Robert Simanjuntak','Hj. Nur Aini','Pak Gunawan'];let oi=0;
  B.filter(b=>/hotel|pabrik|resto|club|karaoke|minimarket|cafeP|pom/.test(b.kind)&&!/Baru/.test(b.name)).slice(0,6).forEach(b=>put('pengusaha',OW[oi++],'pemilik '+b.name));
  /* cendekiawan */
  put('cendekiawan','Drs. Made Wirawan','Kepala SMA Negeri 1');put('cendekiawan','Dr. Lusi Tambunan','dosen & peneliti kebijakan publik');
  ag('Wartawan Kabar Tanjung').slice(0,1).forEach(n=>put('cendekiawan',n,'wartawan Kabar Tanjung'));ag('Guru honorer').slice(0,1).forEach(n=>put('cendekiawan',n,'guru honorer'));
  /* keluarga */
  [['Dewi Kartika','adik iparmu'],['Joko Santoso','sepupumu'],['Rian Pratama','keponakanmu'],['Om Bonar','pamanmu']].forEach(([n,a])=>put('keluarga',n,a));
  S.kand=L;return L}
function dinasMul(id){let m=1;for(const k in S.kadis){const h=S.kadis[k];if(!h||!KTYPE[h.t])continue;const t=KTYPE[h.t];if(k==='pendapatan')m*=1+(t.m-1)*.5;else if(DINAS[k]&&DINAS[k].inc.includes(id))m*=t.m}return m}
function holder(nm){for(const k in S.kadis)if(S.kadis[k]&&S.kadis[k].nama===nm)return k;return null}
function hireModal(){for(const k in S.kadis)if(S.kadis[k]&&!S.kadis[k].asal)S.kadis[k]=null;const rows=Object.entries(DINAS).map(([k,D])=>{const h=S.kadis[k],cd=h&&S.day-h.since<7;
   return`<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px dashed #d8ccb8"><div style="flex:1;min-width:0"><b>${D.n}</b><br><small style="color:var(--soft)">${h?h.nama+' · '+KTYPE[h.t].n+(h.asal?' · '+h.asal:''):'Kosong'}</small></div>
   <button type="button" data-k="${k}" ${cd?'disabled':''} style="padding:4px 10px;font-size:12px;white-space:nowrap">${cd?(7-(S.day-h.since))+' hari lagi':h?'Ganti':'Angkat'}</button></div>`}).join('');
  showModal(`<h2>Kepala Dinas</h2><p>Pejabat yang kamu angkat memengaruhi bidangnya selama menjabat. Satu orang hanya bisa pegang satu jabatan, dan tiap jabatan bisa diganti sekali per 7 hari.</p>
   <div style="max-height:56vh;overflow:auto">${rows}</div><div class="opts"><button type="button" id="cx">Tutup</button></div>`,
  ()=>{$('#cx').onclick=hideModal;mbox.querySelectorAll('[data-k]').forEach(x=>x.onclick=()=>{hideModal();pickKadis(x.dataset.k)})})}
function pickKadis(k){const D=DINAS[k],cur=S.kadis[k],L=kandidat();
  const grp=TORD.map(t=>{const C=L.filter(c=>c.t===t);if(!C.length)return'';return`<div style="margin:8px 0 2px"><b>${KTYPE[t].n}</b> <small style="color:var(--soft)">· ${KTYPE[t].d}</small></div>`+
   C.map(c=>{const hk=holder(c.nm),i=L.indexOf(c),dis=hk?(hk===k?'sedang menjabat di sini':'sudah jadi kepala '+DINAS[hk].n):'';
    return`<button class="opt" type="button" data-i="${i}" ${dis?'disabled':''}><b>${c.nm}</b><small>${c.asal}${dis?' · '+dis:''}</small></button>`}).join('')}).join('');
  showModal(`<h2>Calon Kepala ${D.n.replace(/^(Dinas|Badan) /,'')}</h2><p>${cur?'Saat ini: <b>'+cur.nama+'</b> ('+KTYPE[cur.t].n+').':'Jabatan ini kosong.'} Bidang: ${D.inc.length?D.inc.map(id=>(INCOME.find(r=>r.id===id)||{n:id}).n).join(', '):'semua pajak (efek setengah)'}.</p>
   <div class="opts" style="max-height:56vh;overflow:auto">${grp}</div><div class="opts"><button type="button" id="bk">Kembali</button></div>`,
  ()=>{$('#bk').onclick=()=>{hideModal();hireModal()};mbox.querySelectorAll('[data-i]').forEach(x=>x.onclick=()=>{const c=L[+x.dataset.i],t=c.t,old=S.kadis[k];
    if(old&&old.t==='mafia'&&t!=='mafia'){S.dendam+=10;S.mafiaRel-=15;log(old.nama+' dicopot dari '+D.n+'. '+(old.fam||'Keluarga mafia')+' tersinggung.','hot')}
    S.kadis[k]={t,nama:c.nm,asal:c.asal,fam:c.fam||null,since:S.day};
    if(t==='cendekiawan')S.flags.whistle=1;if(t==='mafia'){S.mafiaRel+=12;S.heat=clamp(S.heat+5,0,100)}if(t==='keluarga')S.apprMod-=1;if(t==='aparat')S.mafiaRel-=8;
    log(c.nm+' ('+c.asal+') dilantik jadi kepala '+D.n+'.','ok');render();hideModal();hireModal()})})}
function dinasDay(){if(S.role!=='pemerintah')return;for(const k in S.kadis){const h=S.kadis[k];if(!h)continue;
  if(h.t==='birokrat')S.apprMod+=.03;if(h.t==='pengusaha')S.apprMod-=.05;if(h.t==='keluarga'){S.apprMod-=.06;S.wallet+=.3}
  if(h.t==='mafia'){S.wallet+=.6;S.heat=clamp(S.heat+.2,0,100)}if(h.t==='aparat')S.heat=Math.max(0,S.heat-.1);
  if((h.t==='mafia'||h.t==='keluarga')&&S.heat>55&&R()<.03){S.kadis[k]=null;S.apprMod-=2;S.heat=Math.max(0,S.heat-8);log('KPK menangkap '+h.nama+', kepala '+DINAS[k].n+', dalam operasi tangkap tangan.','hot');toast('🚨','OTT KPK',h.nama+' ditangkap. Jabatan '+DINAS[k].n+' kosong.')}}}
{const ap=applyPol;applyPol=function(k,npc){ap(k,npc);for(const d in S.kadis){const h=S.kadis[d];if(!h||!DINAS[d].pol.includes(k))continue;
  if(h.t==='cendekiawan'){S.apprMod+=1.5;log(h.nama+' mengawal kebijakan ini dengan baik. Hasilnya lebih terasa.','ok')}
  if(h.t==='mafia'){S.apprMod-=1;S.mafiaRel+=5;log(h.nama+' diam-diam melemahkan pelaksanaan kebijakan ini.','hot')}
  if(h.t==='aparat'&&/parkir|jamMalam|gusur|cctv|banClub/.test(k)){S.apprMod+=1;S.mafiaRel-=3;log(h.nama+' turun langsung mengawal penertiban di lapangan.','ok')}
  if(h.t==='pengusaha')S.kas+=.5}}}
{const tk=tick;tick=function(){tk();try{dinasDay()}catch(e){}}}
