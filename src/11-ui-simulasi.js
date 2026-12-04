/* Mafia: Kota Kecil — Bank, modal, ancaman, simulasi harian, render UI, loop waktu */
/* ---------- BANK ---------- */
function deposit(v){v=Math.min(v,S.wallet);if(v<=0)return;S.wallet-=v;S.bank+=v;if(v>5&&S.role!=='pemerintah'){S.heat+=Math.round(v*1.2);log('Setoran '+jt(v)+' ke bank tercatat mencurigakan.','hot')}else log('Setor '+jt(v)+' ke bank.');render()}

/* ---------- MODAL ---------- */
const modal=$('#modal'),mbox=$('#mbox');
function showModal(html,bind){mbox.innerHTML=html;modal.classList.add('show');S.paused=true;syncSpeed();bind&&bind();const f=mbox.querySelector('button:not(:disabled)');f&&f.focus()}
function hideModal(){modal.classList.remove('show');S.paused=false;syncSpeed()}
function startModal(){showModal(`<h2>Pilih jalanmu</h2><p>Kota Tanjung Sari tetap hidup apa pun pilihanmu. Kalau mati, kamu bangun lagi sebagai preman. Tabungan di bank tetap aman.</p><div class="opts roles">
 ${[['preman','Preman','Mulai dari bawah. Kuasai pasar, rekrut pengangguran, jual jasa demo. Bisa naik jadi mafia.'],['mafia','Mafia','Judi, setoran, cuci uang. Bisa naik ke kursi Bupati atau Kapolres.'],['aparat','Aparat','Jalur bersih atau amplop. Patroli, gerebek, beking, naik pangkat.'],['pemerintah','Pemerintah','Kebijakan, anggaran, kepala dinas. Kota maju atau kantong penuh?']].map(([k,n,d])=>`<button class="opt" type="button" data-r="${k}"><b>${n}</b><small>${d}</small></button>`).join('')}</div>`,
 ()=>mbox.querySelectorAll('[data-r]').forEach(x=>x.onclick=()=>{setRole(x.dataset.r);hideModal()}))}
function setRole(r){S.role=r;if(location.hash==='#sore')clk=DAYPART-160;HOUR=hourOf(clk);agents.forEach(a=>{if(a.home&&a.hp&&atHome(a)){goIn(a)}});if(r==='mafia'){S.wallet=8;S.anak=6;S.judi=1;S.heat=20}if(r==='aparat'){S.wallet=3;S.pangkat=1}if(r==='pemerintah'){S.wallet=5;S.kas=120}if(r==='preman'){S.wallet=0;S.bank=0}log('Kamu memulai sebagai '+ROLES[r]+'.','ok');makeMe(true);cam.follow=me.o;cam.dist=Math.min(cam.dist,50);render()}
function roleModal(){makeMe();showModal(`<h2>Naik level: ${ROLES[S.role]}</h2><p>Aksi barumu ada di bar bawah. Jejak lama tetap tersimpan di Arsip Hitam, jadi Heat tidak hilang.</p><button class="main" type="button" id="ok">Lanjut</button>`,()=>$('#ok').onclick=hideModal)}
function polModal(){showModal(`<h2>Keluarkan Kebijakan</h2><p>Prediksi dari staf ahli. Bisa meleset.</p><div class="opts">${Object.entries(POL).filter(([k,p])=>!p.ev).map(([k,p])=>{const c=p.can?p.can():true;const dis=done.has(k)||c!==true;
  return`<button class="opt" type="button" data-p="${k}" ${dis?'disabled':''}><b>${p.n}${done.has(k)?' · sudah berlaku':c!==true?' · '+c:''}</b><div class="eff">${p.u.map(x=>`<span class="u">${x}</span>`).join('')}${p.r.map(x=>`<span class="r">${x}</span>`).join('')}${p.t.map(x=>`<span class="t">${x}</span>`).join('')}</div></button>`}).join('')}
  <button type="button" id="cx">Batal</button></div>`,()=>{mbox.querySelectorAll('[data-p]').forEach(x=>x.onclick=()=>{hideModal();applyPol(x.dataset.p)});$('#cx').onclick=hideModal})}
const HIRE=[['birokrat','Birokrat karier','Kerja rapi, lambat.','Kepuasan +2'],['pengusaha','Pengusaha','Modal & jaringan.','Kas +8 · pengangguran −1'],['cendekiawan','Cendekiawan','Kebijakan bagus, susah diajak main.','Kepuasan +5 · Heat −10 · bisa jadi whistleblower'],['mafia','Orang Mafia','Urusan gelap beres.','Dompet +5 · hubungan mafia +25 · Heat +10'],['keluarga','Keluarga sendiri','Paling setia.','Dompet +2 · Kepuasan −4 (isu dinasti)']];
function hireModal(){showModal(`<h2>Kepala Dinas Perizinan</h2><p>Kursi basah. Siapa yang kamu angkat?</p><div class="opts">${HIRE.map(([k,n,d,e])=>`<button class="opt" type="button" data-h="${k}"><b>${n}</b><small>${d} ${e}</small></button>`).join('')}<button type="button" id="cx">Batal</button></div>`,
 ()=>{mbox.querySelectorAll('[data-h]').forEach(x=>x.onclick=()=>{const k=x.dataset.h;hideModal();
  if(k==='birokrat')S.apprMod+=2;if(k==='pengusaha'){S.kas+=8;S.unempMod-=1}if(k==='cendekiawan'){S.apprMod+=5;S.heat=Math.max(0,S.heat-10);S.flags.whistle=1}if(k==='mafia'){S.wallet+=5;S.mafiaRel+=25;S.heat+=10}if(k==='keluarga'){S.wallet+=2;S.apprMod-=4}
  log('Kepala Dinas Perizinan baru: '+HIRE.find(h=>h[0]===k)[1]+'.');render()});$('#cx').onclick=hideModal})}

/* ---------- ANCAMAN & MATI ---------- */
const CAUSE=['ditembak orang tak dikenal di depan warung kopi','mobilnya remnya blong di tikungan pelabuhan','keracunan makanan di sebuah cafe','ditikam saat pulang dari pasar malam'];
function threat(){const sign=rp(['Ada motor yang ngikutin kamu tiga hari berturut-turut.','Ajudanmu tiba-tiba punya banyak uang.','Sopirmu minta izin cuti mendadak.','Makan siangmu diantar orang yang belum pernah kamu lihat.']);
 showModal(`<h2>Tanda bahaya</h2><p>${sign}</p><p class="sub">${S.tip>0?'Si Pembisik sudah memperingatkanmu.':'Firasatmu tidak enak.'}</p><div class="opts">
 <button class="opt" type="button" data-t="bg" ${S.wallet>=2?'':'disabled'}><b>Sewa bodyguard</b><small>−Rp 2 jt · peluang selamat 85%</small></button>
 <button class="opt" type="button" data-t="hide"><b>Ganti rute & sembunyi</b><small>Pemasukan besok hilang · peluang 65%</small></button>
 <button class="opt" type="button" data-t="no"><b>Abaikan</b><small>Peluang selamat 30%</small></button></div>`,
 ()=>mbox.querySelectorAll('[data-t]').forEach(x=>x.onclick=()=>{const t=x.dataset.t;hideModal();let p=t==='bg'?.85:t==='hide'?.65:.3;if(t==='bg')S.wallet-=2;if(t==='hide')S.hide=1;
  if(R()<p){S.dendam=Math.max(0,S.dendam-20);nearMiss();log('Percobaan pembunuhan terhadapmu gagal. Pelakunya kabur.','ok');render()}else die(rp(CAUSE))}))}
function die(cause){const surv=/rem|tabrak|kecelakaan/.test(cause)?.5:/racun/.test(cause)?.45:/tikam/.test(cause)?.35:/tembak/.test(cause)?.25:0;
 log('Kamu '+(surv?'kritis':'tumbang')+': '+cause+'.','hot');dieScene(cause,()=>{if(R()<surv)hospital(cause);else reallyDie(cause)})}
function hospital(cause){const bill=3;let pay=Math.min(S.wallet,bill);S.wallet-=pay;if(pay<bill)S.bank=Math.max(0,S.bank-(bill-pay));S.heat=Math.max(0,S.heat-10);S.dendam=Math.max(0,S.dendam-20);
 log('Nyawamu tertolong di RSUD. Biaya perawatan '+jt(bill)+'.','ok');
 showModal(`<h2>Kamu selamat</h2><p>Ambulans membawamu ke RSUD Tanjung Sari tepat waktu. Dokter berhasil menyelamatkanmu setelah ${cause}.</p><p>Biaya perawatan <b>${jt(bill)}</b>. Semua milik dan jabatanmu tetap aman. Musuhmu mengira kamu sudah tamat.</p><button class="main" type="button" id="ok">Keluar dari rumah sakit</button>`,
  ()=>$('#ok').onclick=()=>{hideModal();const r=named['RSUD Tanjung Sari'],f=r.ry||0;makeMe(true,[r.x+Math.sin(f)*(r.d/2+1.6),r.z+Math.cos(f)*(r.d/2+1.6)]);me.busy=0;cam.follow=me.o;render()})}
function reallyDie(cause){S.dead++;const kept=S.bank;
 B.forEach(b=>{if(b.owner==='Kamu'){b.owner=b.tag==='wilayah'?'Preman Bang Jali':b.own0;setMarker(b,false)}});
 Object.assign(S,{passive:0,role:'preman',wallet:0,anak:0,judi:0,beking:0,pangkat:1,prestasi:0,heat:8,dendam:0,tip:0});
 log('Kamu tewas: '+cause+'. Kursimu langsung direbut orang lain.','hot');
 showModal(`<h2>Kamu tewas</h2><p>${cause[0].toUpperCase()+cause.slice(1)}. ${/rem|tabrak|racun|tikam|tembak/.test(cause)?'Dokter di RSUD sudah berusaha, tapi nyawamu tak tertolong.':''}</p><p>Kota tetap berjalan. Kamu bangun lagi sebagai <b>preman</b> di kampung dekat pasar. Tabungan bank <b>${jt(kept)}</b> masih aman.</p><button class="main" type="button" id="ok">Mulai lagi dari bawah</button>`,()=>$('#ok').onclick=()=>{hideModal();makeMe(true);me.busy=0;cam.follow=me.o;render()})}
function ott(){showModal(`<h2>Komisi Antirasuah datang</h2><p>Tim dari pusat sudah menyadap teleponmu selama dua minggu. Mereka menunggu di lobi.</p><div class="opts">
 <button class="opt" type="button" data-o="tumbal"><b>Korbankan anak buah</b><small>Peluang lolos 55% · Kepuasan −5</small></button>
 <button class="opt" type="button" data-o="pasrah"><b>Pasrah</b><small>Jabatan hilang, setengah tabungan disita</small></button></div>`,
 ()=>mbox.querySelectorAll('[data-o]').forEach(x=>x.onclick=()=>{hideModal();if(x.dataset.o==='tumbal'&&R()<.55){S.heat-=35;S.apprMod-=5;log('Kepala dinas dijadikan tersangka. Kamu "tidak tahu apa-apa".','hot');render()}else{S.bank*=.5;log('Kamu ditangkap Komisi Antirasuah. Setengah tabungan disita.','hot');die('ditangkap dan dipenjara Komisi Antirasuah, lalu "bebas bersyarat"')}}))}

/* ---------- SIMULASI HARIAN ---------- */
const NEWS=[['Harga cabai di Pasar Sembako naik dua kali lipat.',()=>S.apprMod-=1],['Kapal nelayan tidak bisa melaut, ombak tinggi.',()=>S.unempMod+=.5],['Wartawan Kabar Tanjung membongkar proyek jalan yang cepat rusak.',()=>{if(S.role==='pemerintah')S.heat+=8}],
 ['Bentrok sopir angkot vs ojol di depan terminal.',()=>S.apprMod-=1],['Gudang tua di pelabuhan terbakar. Damkar datang terlambat.',()=>{const g=named['Gudang Tua'];if(g)fire(g,14)}],['Investor dari kota sebelah batal masuk, katanya pungli terlalu banyak.',()=>S.unempMod+=.5],
 ['Seorang bos judi kecil ditemukan tewas di gudang tua.',()=>{}],['Akun anonim viral: "Siapa beking karaoke di Tanjung Sari?"',()=>{if(S.role==='aparat'&&S.beking)S.heat+=6}],['Ormas Garda Kampung bagi sembako gratis. Spanduknya besar.',()=>S.apprMod-=.5],['Pemkot menggelar festival pantai. Cafe-cafe penuh.',()=>S.apprMod+=1]];
/* pendapatan pemain (properti, usaha, gaji, setoran) dibayar sekali per hari game = 24 jam waktu game, saat lewat tengah malam */
function dailyInc(){const r=S.role;let inc=owned().reduce((t,b)=>t+(b.inc||.45)*(b.split||1),0)+(S.passive||0)+S.judi*(S.flags.judiBan?.9:1.2)+S.beking*.9;
 if(r==='aparat')inc+=.25+.1*S.pangkat;if(r==='pemerintah')inc+=.6;return inc-S.anak*.04}
function payDay(){const cal=S.cal||1;if(!S.payCal||S.payCal>cal){S.payCal=cal;return}if(cal<=S.payCal)return;
 const n=cal-S.payCal;S.payCal=cal;const inc=dailyInc()*n;S.wallet=Math.max(0,S.wallet+inc);
 if(Math.abs(inc)>=.01)log('Pendapatan harian masuk: '+(inc>=0?'+':'')+jt(inc)+(n>1?' ('+n+' hari)':'')+'.',inc>=0?'ok':'hot')}
function tick(){S.day++;try{jobDay()}catch(e){};try{rukoDay()}catch(e){};try{cityDay()}catch(e){};try{gadaiDay()}catch(e){};const r=S.role;S.used={...S.used};
 S.queue=S.queue.filter(q=>{if(q.d<=S.day){q.f();return false}return true});
 payDay();S.hide=0;
 S.heat+=S.judi*(S.flags.judiBan?1.5:.3)+S.beking*.8+(r==='pemerintah'||r==='aparat'?S.judi*1.2:0)-1.6;
 if(r==='pemerintah'){S.kas+=kasIncome().tot;if(S.mafiaRel<25)S.dendam+=2}
 if(S.flags.whistle&&S.heat>55&&R()<.15){S.heat+=20;S.flags.whistle=0;log('Kepala Dinas cendekiawan membocorkan dokumen ke wartawan!','hot')}
 if(S.bansos){S.bansos--;if(!S.bansos)S.apprMod-=4}
 S.dendam=Math.max(0,S.dendam-1);S.tip=Math.max(0,S.tip-1);
 S.apprMod*=.97;S.unempMod=clamp(S.unempMod,-8,14);
 const ut=14+S.unempMod;S.unemp+=(ut-S.unemp)*.18+(R()-.5)*.4;S.unemp=clamp(S.unemp,3,35);
 const at=62-(S.unemp-12)*1.3+S.apprMod+(S.bansos?8:0);S.appr+=(at-S.appr)*.15;S.appr=clamp(S.appr,3,98);
 S.heat=clamp(S.heat,0,100);S.mafiaRel=clamp(S.mafiaRel+.5,0,100);
 if(S.day%3===0){const n=rp(NEWS);n[1]();log(n[0]);if(agents.some(a=>!a.dead&&a.id.inf))S.tip=Math.max(S.tip,2)}
 if(r!=='pemerintah'&&S.day%9===0){const left=Object.keys(POL).filter(k=>!done.has(k)&&(!POL[k].can||POL[k].can()===true));if(left.length)applyPol(rp(left),true)}
 if((r==='preman'||r==='mafia')&&S.heat>85&&R()<.12){const lost=S.wallet;S.wallet=0;S.anak=Math.floor(S.anak/2);S.heat=35;log('Razia besar! Kamu ditahan tiga hari. '+jt(lost)+' di dompet "hilang" di kantor polisi.','hot')}
 if((r==='pemerintah'||r==='aparat')&&S.heat>72&&R()<.08){render();ott();return}
 const pT=.01+S.heat/1000+S.dendam/600+(r==='mafia'||r==='pemerintah'?.015:0);
 if(R()<pT){if(S.tip>0||R()<.5){render();threat();return}if(R()<.45){nearMiss();log('Kamu nyaris celaka hari ini. Entah keberuntungan, entah peringatan.','hot')}else{render();die(rp(CAUSE));return}}
 render()}

/* ---------- RENDER UI ---------- */
function meter(l,v,c,suf='%'){return`<div class="meter"><div class="lbl"><span>${l}</span><b>${Math.round(v)}${suf}</b></div><div class="trk"><div class="fil" style="width:${clamp(v,0,100)}%;background:${c}"></div></div></div>`}
function render(){
 document.body.classList.toggle('pem',S.role==='pemerintah');$('#roleB').textContent=S.role?ROLES[S.role]+(S.role==='aparat'?' · '+PANGKAT[S.pangkat]:''):'Belum pilih peran';
 $('#vW').textContent=jt(S.wallet);$('#vB').textContent=jt(S.bank);
 $('#meters').innerHTML=meter('Pengangguran',S.unemp,'#c2412f')+meter('Kepuasan rakyat',S.appr,'#3f8a5e')+meter('Heat',S.heat,'#d2693f')+meter('Ancaman ke kamu',Math.min(100,S.dendam+S.heat*.4),'#2b2420');
 const r=S.role,ex=[];
 if(r==='preman'||r==='mafia'){ex.push(['Anak buah',S.anak],['Wilayah',owned('wilayah').length])}
 if(r==='mafia'||((r==='pemerintah'||r==='aparat')&&S.judi))ex.push(['Judi',S.judi+(S.flags.judiBan?' (dilarang)':'')]);
 if(owned('hiburan').length)ex.push(['Bisnis malam',owned('hiburan').length]);
 if(r==='aparat')ex.push(['Prestasi',S.prestasi],['Beking',S.beking]);
 if(r==='preman')ex.push(['Dicurigai polisi',Math.round(S.curiga||0)+'%']);if(r==='pemerintah')ex.push(['Kas kota',mil(S.kas)],['Pemasukan/hari',mil(kasIncome().tot)],['UMK',jt(S.umk||2.45)],['Hub. mafia',Math.round(S.mafiaRel)]);
 if(S.tip)ex.push(['Pembisik',S.tip+' hari']);if(r==='preman'&&typeof hasProp==='function')ex.push(['Jadi Mafia',(hasProp()?'✓':'✗')+' properti · '+(S.wallet+S.bank>=20?'✓':'✗')+' '+jt(20)+' · '+(S.anak>=5?'✓':'✗')+' 5 anak buah']);
 $('#extra').innerHTML=ex.map(([a,b])=>`<span>${a}: <b>${b}</b></span>`).join('');
 if(selB||selA)renderPanel()}

/* ---------- WAKTU ---------- */
function syncSpeed(){S.speed=1}
$('#bMe').onclick=()=>{if(me.o){cam.follow=me.o;cam.dist=Math.min(cam.dist,40)}};
$('#logT').onclick=()=>{const L=$('#log');if(innerWidth<=760)L.classList.toggle('open');else L.classList.toggle('closed');$('#logT').classList.toggle('on',innerWidth<=760?L.classList.contains('open'):!L.classList.contains('closed'))};
$('#bStat').onclick=()=>{const p=$('#statP');p.classList.toggle('show');$('#bStat').classList.toggle('on',p.classList.contains('show'))};
$('#kitab').onclick=()=>{const a=(ACTIONS.pemerintah||[]).find(q=>q.id==='kebijakan');if(a&&S.role==='pemerintah'){a.go();render()}};

let last=performance.now(),acc=0,T=0;/* 1 hari game = 24 menit nyata (1 jam game ≈ 1 menit): siang 05–18 = 18 menit, malam 18–05 = 6 menit */
/* 1 hari = 20 menit nyata: siang (05–18) 10 menit, malam (18–05) 10 menit */
const DAYLEN=1200,DAYPART=600,ECON=30;let clk=DAYPART/13,HOUR=9;S.cal=1;
let NIGHT=false,clockT=0;const CDAY=new THREE.Color(0xEFE6D2),CNIGHT=new THREE.Color(0x2c3854),CDUSK=new THREE.Color(0xf0a070),SKY=new THREE.Color();
const hourOf=c=>{c=((c%DAYLEN)+DAYLEN)%DAYLEN;return c<DAYPART?5+13*c/DAYPART:(18+11*(c-DAYPART)/(DAYLEN-DAYPART))%24};
const sst=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
/* Day berganti tepat jam 00:00 waktu game (siklus clk dimulai jam 05:00, tengah malam jatuh di DAYLEN-MIDOFF) */
const MIDOFF=DAYLEN-(DAYPART+(DAYLEN-DAYPART)*6/11);
function dayNight(dt){const h=S.role?hourOf(clk):9;HOUR=h;S.cal=1+Math.floor((clk+MIDOFF)/DAYLEN);
  const k=h>=5&&h<7?.14+.86*sst(5,7,h):h>=7&&h<16.5?1:h>=16.5&&h<19?1-.86*sst(16.5,19,h):.14;
  const dusk=Math.min(1,Math.max(0,1-Math.abs(h-17.9)/1.3)+Math.max(0,1-Math.abs(h-5.9)/.9)*.8);
  SKY.copy(CNIGHT).lerp(CDAY,k).lerp(CDUSK,dusk*.4);scene.background.copy(SKY);scene.fog.color.copy(SKY);
  sun.intensity=.2+.66*k;sun.color.setRGB(1,.94-.25*dusk,.84-.4*dusk);hemi.intensity=.4+.24*k;hemi.color.setRGB(.55+.45*k,.6+.36*k,.8+.1*k);
  const an=clamp((h-5.5)/13,0,1)*Math.PI;sun.position.set(sun.target.position.x+Math.cos(an)*70*k,Math.max(8+Math.sin(an)*78,(1-k)*75),sun.target.position.z+20);
  const nk=1-k;NIGHT=k<.3;const g=M('#566e7c');g.emissive.setHex(0xffc56a);g.emissiveIntensity=nk*1.15;const l=M('#fff1b8');l.emissive.setHex(0xffe6a0);l.emissiveIntensity=nk*1.4;POOLM.opacity=Math.max(0,nk-.15)*.75;
  clockT-=dt;if(clockT<=0&&S.role){clockT=.5;const hh=Math.floor(h),mm=Math.floor((h-hh)*60/10)*10;/* jam di layar loncat per 10 menit */const ph=h<5?'dini hari':h<10?'pagi':h<15?'siang':h<18.5?'sore':'malam';
    {const el=$('#day'),tm=String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0'),dl=tgl(S.cal);if(el.dataset.t!==tm||el.dataset.d!==dl){el.dataset.t=tm;el.dataset.d=dl;el.innerHTML='<small class="dayn">'+dl+'</small>'+tm}}}}
/* bayangan halus: peta bayangan diperbarui tiap frame (turun ke tiap 2 frame kalau FPS < 35);
   area bayangan mengikuti kamera & menyempit saat zoom-in (lebih tajam), titik pusat di-snap ke grid texel supaya tidak berkedip */
let SHN=1,SHF=60,SHH=55;
function shadowFollow(dt){SHF=SHF*.97+(1/Math.max(dt,.001))*.03;SHN=SHF<35?2:1;
  const h=Math.round(clamp(cam.dist*.62,24,58));const C=sun.shadow.camera;if(h!==SHH){SHH=h;C.left=C.bottom=-h;C.right=C.top=h;C.updateProjectionMatrix()}
  const tx=2*SHH/sun.shadow.mapSize.x,nx=Math.round(cam.t.x/tx)*tx,nz=Math.round(cam.t.z/tx)*tx,o=sun.target.position,dx=nx-o.x,dz=nz-o.z;
  if(dx||dz){o.x=nx;o.z=nz;sun.position.x+=dx;sun.position.z+=dz;sun.target.updateMatrixWorld()}}
function loop(now){requestAnimationFrame(loop);try{const dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;
 dayNight(dt);stepWeather(dt);stepLights(dt);stepBoats(dt);moveAgents(dt);stepFarm(dt);stepMovers(dt);stepTweens(dt);stepBubs(dt);
 if(me.o&&me.o.userData.star)me.o.userData.star.rotation.y+=dt*2;
 if(cam.follow){const q=Math.min(1,dt*3);cam.t.x+=(cam.follow.position.x-cam.t.x)*q;cam.t.z+=(cam.follow.position.z-cam.t.z)*q}
 boats.forEach((b,i)=>{const o=b.userData.orb;if(o){o.a+=dt*o.w;b.position.x=o.cx+Math.cos(o.a)*o.r;b.position.z=o.cz+Math.sin(o.a)*o.r;b.rotation.y=Math.atan2(-Math.sin(o.a)*o.w,Math.cos(o.a)*o.w)}
  b.position.y=b.userData.y0+(b.userData.moor?0:TIDE+.3)+Math.sin(T*1.4+i)*.06;b.rotation.z=Math.sin(T+i)*.04;b.rotation.x=Math.sin(T*.9+i)*.02});
 stepSea();world.children.forEach(o=>{if(o.userData.wave!==undefined){o.position.x+=Math.sin(T*.5+o.userData.wave)*.01;o.position.y=-.2+TIDE+Math.sin(T+o.userData.wave)*.05}});
 for(const [id,m] of markers)m.position.y=B[id].top+1.5+Math.sin(T*3)*.2;
 if(selA&&!selA.dead)ring.position.set(selA.o.position.x,.2,selA.o.position.z);
 if(ring.visible)ring.material.opacity=.6+Math.sin(T*4)*.3;
 if(S.role&&!S.paused){const d=dt*S.speed;clk+=d;acc+=d;if(acc>=ECON){acc=0;tick()}}
 placeCam();shadowFollow(dt);if(++FRM%SHN===0)renderer.shadowMap.needsUpdate=true;renderer.render(scene,camera)}catch(err){console.error(err)}}
render();syncSpeed();log('Selamat datang di Tanjung Sari. Kota kecil, urusan besar.');R=Math.random;fishMarket();sportInit();B.filter(b=>b.parkG&&!b.lane).forEach(b=>{const g=b.parkG,w=b.w,d=b.d,nc=b.nc||3,cols=['#c2412f','#f6f4ef','#2b2420','#3f7fb5','#e3b23c','#7a8c96'],X=i=>-w/2+.2+(i+.5)*(w-.4)/nc;const sl=[];for(let i=0;i<nc;i++)for(const z of[-1,1]){if((b.skipX||[]).some(x=>Math.abs(X(i)-x)<1.6))continue;sl.push([i,z])}sl.sort(()=>Math.random()-.5);const nv=nc<=3?3:Math.round(sl.length*.55);sl.slice(0,nv).forEach(([i,z],k)=>{if(k===nv-1){const m=parkedMotor();m.position.set(X(i),.06,z*d*.25);m.rotation.y=z>0?Math.PI:0;g.add(m);return}VCOL=cols[Math.floor(Math.random()*cols.length)];const v=vehicle(Math.random()<.2?'pickup':'sedan');VCOL=null;v.position.set(X(i),.06,z*d*.25);v.rotation.y=z>0?Math.PI:0;g.add(v);PCARS.push(v)})});B.filter(b=>b.padelG).forEach(b=>{const g=b.padelG,d=b.d;for(const[x,z]of[[-.7,d*.3+.4],[.7,-d*.3-.4]]){const p=person({shirt:pick(['#f6f4ef','#e8692c','#2b9fa3'])});p.position.set(x,.06,z);p.rotation.y=z>0?Math.PI:0;p.scale.setScalar(.95);g.add(p);box(p.userData.limbs.aR,.14,.03,.2,'#2b2420',0,-.42,.06,{edge:false,cs:false});const L=p.userData.limbs;const ox=b.padelCx||0;p.position.x+=ox;tween(1e6,()=>{L.aR.rotation.x=-1+Math.sin(T*4+x)*.9;p.position.x=ox+x+Math.sin(T*1.3+z)*.6})}});BA.sewaBoat.push({r:'M',l:'Jemput barang di kapal yacht',s:'Barang masuk Gudang Tua · +Rp 5 jt',e:{heat:6},cd:6,ok:'Speedboat meluncur ke kapal yacht di tengah laut.',fn(){yacht(1)}},{r:'P',l:'Jemput titipan di kapal yacht',e:{heat:8},cd:6,ok:'Kamu sewa speedboat, jemput titipan bos di kapal yacht.',fn(){yacht(1)}},{r:'M',l:'Transaksi di pesawat amfibi',s:'Narkotika lewat laut',e:{w:6,heat:12},cd:6,ok:'Perahu sewaan meluncur menemui pesawat amfibi di tengah laut.',fn(){amphib(1)}});r29Init();startModal();requestAnimationFrame(loop);if(location.hash.includes('dbg')){{const rg=new THREE.Mesh(new THREE.RingGeometry(3,3.6,32),new THREE.MeshBasicMaterial({color:0xff0000,side:THREE.DoubleSide}));rg.rotation.x=-Math.PI/2;rg.position.set(AML[0],.3,AML[1]);world.add(rg)}
  document.addEventListener('dbgcmd',e=>{const c=String(e.detail);try{if(c==='amphib')amphib(0);else if(c==='fire'){const b=B.find(x=>x.kind==='men'&&x.g&&x.g.parent);fire(b,12);document.body.dataset.fire=b.name+'@'+b.x.toFixed(0)+','+b.z.toFixed(0)}
    else if(c==='death'){const a=agents.find(x=>x.kind==='p'&&!x.dead&&x.st==='out'&&x.o.visible);a.keepBody=1;fall(a.o);removeAgent(a);npcDeath(a.o);document.body.dataset.death=a.o.position.x.toFixed(0)+','+a.o.position.z.toFixed(0)}
    else if(c==='pasar')psT=0;else if(c==='offer'){newOffer();document.body.dataset.off=JSON.stringify(OFFERS.map(o=>[o.bs.nm,o.job]))}else if(c.startsWith('job:')){const k=c.slice(4);CURB=CURB||bossesInit()[0];S.anak=Math.max(S.anak,6);if(k==='hunt'){S.curiga=70;bossHelp()}else if(k==='arrest')arrest('Tes.');else{JOB=k;({cargo:jobCargo,demo:jobDemo,rampok:jobRampok,tabrak:jobTabrak,bakar:jobBakar})[k]()}}else if(c==='st'){document.body.dataset.st=JSON.stringify({job:JOB,cur:S.curiga,w:S.wallet,busy:me.busy,vis:me.o&&me.o.visible,jail:S.jailed,pos:me.o&&[me.o.position.x,me.o.position.z].map(v=>+v.toFixed(1))})}else if(c==='demo'){S.anak=Math.max(S.anak,8);aksiMassa(1,'tes');document.body.dataset.demo=JSON.stringify({rx:[...ROADX],cops:DEMO&&DEMO.cops.length,ppl:DEMO&&DEMO.ppl.length})}else if(c==='loot'){lootElit(B.find(b=>b.kind==='elit'));document.body.dataset.loot=JSON.stringify(S.loot)}else if(c==='gold'){goldModal(B.find(b=>b.kind==='gadai'))}else if(c==='nego'){const b=B.find(b=>b.kind==='futsal');S.bank=200;negoModal(b)}else if(c==='rx'){document.body.dataset.rx=JSON.stringify({rx:[...ROADX],onRing:VEH.filter(b=>!b.dead&&b.st==='out'&&ROADX.has(b.e.a)&&ROADX.has(b.e.b)).length,demo:!!DEMO})}else if(c==='mv'){const D=o=>{const v=VEH&&VEH.find(b=>b.o===o);return(v?'V'+v.kind+(v.e&&v.e.out?'o':''):MOVV.has(o)?'M':PARKV.has(o)?'P':'?')+(o.userData.len||0)+'@'+o.position.x.toFixed(1)+','+o.position.z.toFixed(1)+'h'+o.rotation.y.toFixed(1)};document.body.dataset.mv=JSON.stringify(movers.filter(m=>m.o.userData.wheels&&(m.bw||0)>2).map(m=>{const l=(m.o.userData.len||2)/2,w=vHW(m.o)+.12,all=[...(VEH||[]).filter(b=>!b.dead&&b.o.visible&&b.st==='out'&&b.o!==m.o).map(b=>b.o),...[...MOVV].filter(q=>q!==m.o&&q.parent),...[...PARKV].filter(q=>q!==m.o&&q.parent)];const bl=all.filter(q=>fpGap(m.o,q)<.5||[.5,1.1,1.8,2.6].some(L=>{if(m.s+L>m.len-.8)return false;const P=moverPose(m,m.s+L);P.l=l;P.w=w;return obbOv(P,fpOf(q),.1)}));return{me:D(m.o),s:+m.s.toFixed(1),len:+m.len.toFixed(1),th:m.th,end:m.pts[m.pts.length-1].map(v=>+v.toFixed(1)),bl:bl.map(D)}}))}else if(c==='day')tick();else if(c.startsWith('az:')){cam.az=+c.slice(3)}else if(c.startsWith('hour:')){clk=Math.floor(clk/DAYLEN)*DAYLEN+(+c.slice(5)<18?(+c.slice(5)-5)/13*DAYPART:DAYPART+(+c.slice(5)-18)/11*(DAYLEN-DAYPART));HOUR=hourOf(clk)}else if(c.startsWith('appr:')){S.apprMod+=+c.slice(5);render();demoCheck()}else if(c==='road'){S.road=.1;updPot()}else if(c==='me'){const m=movers.find(x=>me.car&&x.o===me.car.o);document.body.dataset.me=JSON.stringify({par:me.o.parent===world?'world':me.o.parent===(me.car&&me.car.o)?'car':String(me.o.parent&&me.o.parent.type),vis:me.o.visible,pos:[me.o.position.x,me.o.position.y,me.o.position.z].map(v=>+v.toFixed(2)),busy:me.busy,car:me.car?[me.car.o.position.x,me.car.o.position.z].map(v=>+v.toFixed(1)):null,mv:m?{s:+m.s.toFixed(1),len:+m.len.toFixed(1),bw:+(m.bw||0).toFixed(1),cv:+(m.cv||0).toFixed(2),g:+moverGap(m).toFixed(2),sw:+moverSweep(m).toFixed(2)}:null})}else if(c.startsWith('drive:')){const[x,z]=c.slice(6).split(',').map(Number);driveTo(x,z,()=>{})}else if(c.startsWith('look:')){const[x,z,d]=c.slice(5).split(',').map(Number);cam.follow=null;cam.t.set(x,0,z);cam.dist=d||30}
    else if(c==='where'){document.body.dataset.where=JSON.stringify(Object.fromEntries(['Kost Putra-Putri Pak Haji','Garasi Truk Pasar','Garasi Ambulans RSUD','Kafe Apung Kali Mati','Parkiran Sport Center','Sentra Pecel Lele Kaki Lima','Pasar Sembako Sukamaju','Gereja Bethel','Deretan Ruko Pecinan','Polres Tanjung Sari','Billboard 3','Pasar Ikan Tanjung','PT Tekstil Sinar Jaya'].map(n=>{const b=B.find(x=>x.name===n);return[n,b?[+b.x.toFixed(1),+b.z.toFixed(1)]:null]})))}}catch(err){document.body.dataset.err=c+': '+err.message}});
const obb=(o,q)=>{const P=[o,q].map(x=>{const U=x.userData,h=x.rotation.y;return{x:x.position.x,z:x.position.z,l:(U.len||2)/2,w:vHW(x),ax:[[Math.sin(h),Math.cos(h)],[Math.cos(h),-Math.sin(h)]]}});const[A,Bq]=P;const dx=Bq.x-A.x,dz=Bq.z-A.z;for(const ax of[...A.ax,...Bq.ax]){const pr=S=>Math.abs(S.ax[0][0]*ax[0]+S.ax[0][1]*ax[1])*S.l+Math.abs(S.ax[1][0]*ax[0]+S.ax[1][1]*ax[1])*S.w;if(Math.abs(dx*ax[0]+dz*ax[1])>pr(A)+pr(Bq)-.08)return false}return true};
  let ovT=0,ovN=0,smp=0;setInterval(()=>{if(!VEH)return;const L=[...VEH.filter(b=>!b.dead&&b.o.visible&&b.st==='out').map(b=>b.o),...[...MOVV].filter(o=>o.parent)];let n=0;const pr=[];const inf=o=>{const a=VEH.find(b=>b.o===o);return a?(a.kind+(o.userData.len||2)+(a.q&&a.q.length?'Q':'')+(a.pit?'P':'')+(a.hold?'H':'')+(a.qw>0?'W':'')+(a.follow?'F':'')+'g'+(a.gap>1e8?'inf':(a.gap||0).toFixed(1))+'v'+(a.v||0).toFixed(1)+'j'+(a.jam||0).toFixed(0)+'s'+a.s.toFixed(1)+'/'+a.e.len.toFixed(0)):('M'+(o.userData.len||0))};for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)if(obb(L[i],L[j])){n++;pr.push(inf(L[i])+'|'+inf(L[j])+'@'+L[i].position.x.toFixed(0)+','+L[i].position.z.toFixed(0))}ovN+=n;smp++;if(pr.length)window.__ovl=(window.__ovl||[]).concat(pr).slice(-10);
    const mv=VEH.filter(b=>!b.dead&&b.o.visible&&b.st==='out'&&b.v>.3).length;document.body.dataset.dbg=JSON.stringify({t:Math.round(T),veh:L.length,moving:mv,ov:n,ovAvg:(ovN/smp).toFixed(2),at:(window.__ovl||[]),jam:VEH.filter(b=>(b.jam||0)>5).length,stall:VEH.filter(b=>!b.dead&&b.st==='out'&&(b.stall||0)>6).map(b=>b.o.position.x.toFixed(0)+','+b.o.position.z.toFixed(0)+':'+(b.stall|0)),mblk:movers.filter(m=>(m.bw||0)>4).map(m=>m.o.position.x.toFixed(0)+','+m.o.position.z.toFixed(0)+':'+(m.bw|0)),fut:FUT.hold?'hold':'free',goal:FUT.pause>0})},1000)}

