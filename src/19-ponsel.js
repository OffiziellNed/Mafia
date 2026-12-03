/* Mafia: Kota Kecil — Ponsel: Kabar Kota (media) + Sosmed warga (reaksi, sentimen, viralitas, trending) */

/* ===================== AKUN ===================== */
const SOS={posts:[],tags:{},unread:0,open:false,tab:'news',nid:1,amb:20+Math.random()*20,day:0};
const SFN=['Rina','Dedi','Sari','Agus','Wulan','Bayu','Tika','Fajar','Lestari','Joko','Nur','Rudi','Indah','Eko','Dewi','Hendra','Putri','Bima','Ayu','Yusuf','Maya','Iwan','Siti','Rizky','Fitri','Andre','Mega','Tono','Lina','Gilang'];
const SLN=['Pratama','Wijaya','Saputra','Lestari','Hidayat','Nasution','Siregar','Kusuma','Rahman','Putri','Gunawan','Setiawan','Halim','Purba','Nugroho'];
const SKIND=[['emak',.15,'#d2693f'],['mahasiswa',-.3,'#3f7fb5'],['ojol',-.1,'#2f9e5b'],['pedagang',0,'#e3b23c'],['nelayan',.05,'#2b9fa3'],['karyawan',0,'#7a8c96'],['pengangguran',-.45,'#8a6a44'],['pensiunan',.25,'#8a5cc2'],['buzzer',.9,'#c2412f'],['oposisi',-.85,'#2b2420'],['anak muda',-.1,'#e88aa0']];
const SBIO={emak:'Ibu 2 anak · suka masak',mahasiswa:'Mahasiswa · kritis tapi santun',ojol:'Driver ojol · narik dari subuh',pedagang:'Jualan di Pasar Sembako',nelayan:'Nelayan Kampung Pesisir',karyawan:'Karyawan PT Sinar Jaya',pengangguran:'Lagi cari kerja',pensiunan:'Pensiunan guru',buzzer:'Pendukung Bupati Haris 🇮🇩',oposisi:'Kritik itu tanda sayang',['anak muda']:'nongkrong · ngopi · futsal'};
const SACC=[{n:'Kabar Tanjung',h:'KabarTanjung',v:1,f:48000,k:'media',st:0,c:'#6b8fc2'},{n:'TVRI Tanjung',h:'tvritanjung',v:1,f:31000,k:'media',st:.1,c:'#2b2420'},{n:'Info Tanjung Sari',h:'infotanjungsari',v:1,f:39000,k:'media',st:0,c:'#3f8a5e'},
  {n:'Lambe Tanjung',h:'lambe_tanjung',v:0,f:62000,k:'gosip',st:-.25,c:'#e8692c'},{n:'Tanjung Vibes',h:'tanjung.vibes',v:0,f:22000,k:'influencer',st:.2,c:'#e88aa0'}];
for(let i=0;i<46;i++){const kd=SKIND[i%SKIND.length],fn=SFN[Math.floor(Math.random()*SFN.length)],ln=SLN[Math.floor(Math.random()*SLN.length)];
  SACC.push({n:fn+' '+ln,h:(fn+(Math.random()<.5?'_':'')+(Math.random()<.5?ln.slice(0,3):Math.floor(Math.random()*99))).toLowerCase(),v:0,f:Math.round(Math.exp(4+Math.random()*4.2)),k:kd[0],st:Math.max(-1,Math.min(1,kd[1]+(Math.random()-.5)*.5)),c:kd[2]})}
const sacc=f=>{const L=SACC.filter(f||(()=>true));return L[Math.floor(Math.random()*L.length)]};
const warga=()=>sacc(a=>a.k!=='media'&&a.k!=='gosip');

/* ===================== TEMPLAT REAKSI ===================== */
const TOP={
  api:{re:/kebakar|terbakar|\bapi\b|damkar|pemadam/i,tag:['KebakaranTanjung','DoakanKorban'],tpos:['DamkarSigap','GotongRoyong'],heat:1.6,
    pos:['Salut sama damkar, cepet banget nyampenya 🙏','Warga gotong royong bantu padamin api, ini baru Tanjung Sari 💪','Alhamdulillah apinya udah padam. Makasih pak damkar!'],
    neg:['Ya Allah asapnya kelihatan dari rumah 😭 semoga nggak ada korban','Damkar kok lama banget datangnya, keburu habis tuh bangunan','Kebakaran LAGI?? Kabel listrik di sini emang semrawut, Pemkab ke mana aja','Ada yang bilang ini disengaja... ngeri 😶'],
    neu:['Barusan lewat, jalan ditutup karena kebakaran. Cari jalan lain gaes','Yang punya keluarga di sekitar sana, kabarin ya']},
  kriminal:{re:/rampok|copet|tabrak|begal|ditangkap|digerebek|ditahan|kabur|detektif|dipukuli|preman/i,tag:['TanjungRawan','AwasBegal'],tpos:['PolisiBergerak'],heat:1.5,about:'aparat',
    pos:['Mantap polisi gerak cepat 👮 tangkap semua!','Akhirnya ketangkep juga. Respect buat aparat'],
    neg:['Makin nggak aman aja kota ini 😤 malam-malam jangan keluar sendiri','Polisinya ke mana pas kejadian? Nunggu viral dulu baru gerak?','Udah ketiga kalinya bulan ini. Capek.'],
    neu:['Ada yang lihat kejadiannya? Barusan rame banget','Hati-hati gaes kalau lewat situ, simpan HP di tas']},
  mafia:{re:/mafia|setoran|\bjudi\b|taruhan|narkoba|narkotika|\bbos\b|kongsi|wiranata/i,tag:['TanjungDarurat','BerantasMafia','UsutTuntas'],heat:1.8,about:'aparat',
    pos:['Semoga aparat berani bersih-bersih sampai ke akar 🙏'],
    neg:['Udah rahasia umum siapa yang "pegang" kota ini 🤫','Mafia makin berani, aparatnya kok diem aja?','Anak muda pada kena judi online sama narkoba. Hancur generasi'],
    neu:['Ada yang tahu cerita lengkapnya? Thread dong','Spill dong min @lambe_tanjung 👀']},
  kebijakan:{re:/kebijakan|mengeluarkan|pajak|retribusi|bansos|anggaran|perda/i,tag:['KebijakanBupati','TanjungSariMaju'],heat:1.3,about:'pemerintah',
    pos:['Kebijakan bagus, semoga konsisten ya Pak Bupati 👏','Akhirnya ada juga yang mikirin rakyat kecil'],
    neg:['Pencitraan doang 🙄 #BupatiPencitraan','Kas kota dipakai buat itu? Mending benerin jalan bolong dulu'],
    neu:['Ada yang udah ngerasain efeknya belum?','Info lengkapnya cek akun resmi Pemkab ya']},
  harga:{re:/harga|mahal|murah|sembako|cabai|cabe|bbm|bensin|beras|minyak goreng/i,tag:['HargaNaik','EmakEmakMenjerit'],tpos:['PasarMurah','HargaTurun'],heat:1.4,about:'pemerintah',
    pos:['Alhamdulillah harga mulai turun di pasar 🥹','Pasar murah kemarin ngebantu banget, makasih Pemkab'],
    neg:['Uang belanja segini cuma dapet seplastik 😭 #EmakEmakMenjerit','Gaji nggak naik, harga naik terus. Lucu negeri ini','Pemerintah ke mana pas harga naik gini?'],
    neu:['Cek harga di Pasar Sembako hari ini gaes, siapa tahu beda','Mending belanja pagi, siang udah mahal']},
  acara:{re:/festival|turnamen|juara|konser|pesta|lomba|workshop|arak-arakan|kick-off|adu penalti/i,tag:['TanjungSariBahagia','JuaraKampung','FestivalNelayan'],heat:1.2,about:'pemerintah',
    pos:['Seru banget acaranya!! 🔥 kapan lagi ya','Merinding liat warga kompak gini 🥹','Bangga jadi warga Tanjung Sari 🇮🇩'],
    neg:['Acaranya bagus sih, tapi macetnya parah 😩','Duit kas buat pesta, rakyat masih susah'],
    neu:['Ada yang punya videonya? Bagi dong','Nonton dari mana yang paling enak gaes?']},
  cuaca:{re:/hujan|badai|petir|banjir|mendung/i,tag:['SiagaBanjir','TanjungHujan'],tpos:['TanjungHujan'],heat:.8,
    pos:['Hujan gini enaknya ngopi + gorengan ☕','Akhirnya adem juga'],
    neg:['Banjir lagi depan rumah 😩 drainase kapan dibenerin','Ojol hari ini pada basah kuyup, kasih bintang 5 ya gaes'],
    neu:['Jangan lupa bawa jas hujan','Petirnya kenceng banget barusan ⚡']},
  kerja:{re:/lowongan|pengangguran|phk|pabrik|pelatihan|blk|kerja/i,tag:['CariKerja','NganggurLagi'],tpos:['LowonganTanjung','AkhirnyaKerja'],heat:1.1,about:'pemerintah',
    pos:['Alhamdulillah keterima kerja di pabrik 🥹 makasih info lowongannya','Pelatihan BLK-nya bermanfaat banget'],
    neg:['Lulusan banyak, lowongan dikit. Ujung-ujungnya jadi preman 😮‍💨','Udah 6 bulan nganggur, ada info kerja nggak sih'],
    neu:['Ada info loker terbaru? Share dong','Yang cari kerja, coba cek PT Sinar Jaya']},
  demo:{re:/demo|unjuk rasa|aksi massa|massa/i,tag:['TanjungBergerak','DemoDamai'],heat:1.7,about:'pemerintah',
    pos:['Demonya tertib, salut 👏'],neg:['Demo dibayar ya? kok bawa spanduk seragam 🤔','Aspirasi rakyat nggak didengar, ya wajar turun ke jalan'],neu:['Jalan depan kantor Bupati ditutup ya, hindari dulu']},
  gusur:{re:/gusur|segel|disegel|dibongkar|digusur/i,tag:['StopGusur','KeadilanUntukWarga'],heat:1.6,about:'pemerintah',
    pos:['Penataan kota emang perlu sih'],neg:['Rakyat kecil lagi yang jadi korban 💔 #StopGusur','Nggak ada sosialisasi, tiba-tiba dibongkar'],neu:['Yang kena gusur dapat ganti rugi nggak ya?']}};
const AMB=['Pagi Tanjung Sari ☀️ jangan lupa sarapan','Seafood Bakar Tanjung malam ini rame banget 🦐','Ojolku nyasar ke Gang Mawar 3x 😂','Siapa yang tadi joget di lampu merah alun-alun? viral wkwk','Kopi Tepi Laut emang the best buat nugas ☕','Sunset di pantai hari ini cakep parah 🌅','Mau nanya, tukang servis AC yang jujur di mana ya?','Macet di bundaran alun-alun, ada apa nih?','Kangen jajan es kelapa muda Pak Ucok','Ada yang kehilangan kucing oren? nangkring di Pasar Ikan dari pagi 🐈'];
const VIRAL=[['Video kucing oren "jaga" lapak ikan di Pasar Ikan Tanjung, dikasih ikan malah nolak 😹','KucingPasarIkan'],['Ojol joget di lampu merah alun-alun, penumpangnya ikut joget 🕺','OjolJoget'],['Nenek 70 tahun di Kampung Pesisir menang lomba makan kerupuk 🏆','NenekJuara'],['Bocah Kampung Kali Mati nyanyi lagu daerah, suaranya merdu banget 🎤','SuaraEmasKaliMati']];
const PRICE=[['Cabai rawit',45,95,'kg'],['Beras',12,17,'kg'],['Minyak goreng',16,24,'liter'],['Telur',26,34,'kg'],['Bawang merah',30,60,'kg'],['Ikan tongkol',28,45,'kg'],['Pertalite',10,13,'liter']];

/* ===================== MESIN POSTING ===================== */
const snip=m=>{m=String(m).replace(/^[^\w"]+/,'');const c=m.split(/[.!?]/)[0];return c.length>70?c.slice(0,68)+'…':c};
function sTag(t){const k=t.replace(/[^A-Za-z0-9]/g,'');if(!k)return;SOS.tags[k]=(SOS.tags[k]||0)+1}
function sentimentFor(acc,base){/* base -1..1: kecenderungan topik; sikap akun & kepuasan kota ikut menentukan */
  const ap=((S.appr||50)-50)/60;return Math.max(-1,Math.min(1,base*.5+acc.st*.55+ap*.35+(Math.random()-.5)*.9))}
function spost(acc,txt,o={}){const heat=o.heat||1,sent=o.sent||0,ext=Math.abs(sent);
  /* potensi engagement: follower × laju × panas topik × kerasnya opini × keberuntungan (log-normal) */
  const luck=Math.exp((Math.random()+Math.random()+Math.random()-1.5)*1.1),pot=acc.f*(.012+.03*ext)*heat*luck*(acc.k==='gosip'?1.6:acc.k==='media'?1.2:1)*(o.boost||1);
  const p={id:SOS.nid++,a:acc,txt,tags:o.tags||[],topic:o.topic||'umum',about:o.about||null,sent,t0:T,day:S.cal||S.day||1,L:Math.max(3,pot),R:Math.max(0,pot*(.08+.12*ext)),C:Math.max(1,pot*(.04+.1*ext)),viral:false,reply:o.reply||null};
  p.tags.forEach(sTag);SOS.posts.unshift(p);if(SOS.posts.length>160)SOS.posts.length=160;if(!(SOS.open&&SOS.tab==='sos'))SOS.unread++;phoneBadge();return p}
const eng=(p,k)=>{const f=1-Math.exp(-(T-p.t0)/38);return Math.round(p[k]*f)};
function react(topic,msg,o={}){const D=TOP[topic];if(!D)return;const n=1+Math.floor(Math.random()*(o.many?4:3)),ev=snip(msg),tg=D.tag[Math.floor(Math.random()*D.tag.length)];
  if(Math.random()<.6){const m=sacc(a=>a.k==='media');wait(1+Math.random()*4,()=>spost(m,(m.h==='lambe_tanjung'?'👀 ':'[INFO] ')+ev+'. #'+tg,{topic,about:D.about,sent:0,heat:D.heat,tags:[tg]}))}
  for(let i=0;i<n;i++)wait(3+Math.random()*25,()=>{const a=Math.random()<.12?SACC.find(x=>x.k==='gosip'):warga(),base=o.base!==undefined?o.base:(topic==='acara'?.4:topic==='api'||topic==='kriminal'||topic==='mafia'?-.35:0),s=sentimentFor(a,base);
    const L=s>.25?D.pos:s<-.25?D.neg:D.neu,TG=s>.25&&D.tpos?D.tpos:D.tag,tg2=TG[Math.floor(Math.random()*TG.length)];let t=L[Math.floor(Math.random()*L.length)];if(!/#\w/.test(t)&&Math.random()<.5)t+=' #'+tg2;spost(a,t,{topic,about:D.about,sent:s,heat:D.heat,tags:(t.match(/#(\w+)/g)||[]).map(x=>x.slice(1))})})}
/* kebijakan: sentimen dari manfaat vs risiko, sikap akun, kepuasan */
function reactPolicy(k){const P=POL[k];if(!P)return;const u=(P.u||[]).length,r=(P.r||[]).length,cost=(P.r||[]).some(x=>/Kas|pajak|Rp/i.test(x)),base=(u-r)/Math.max(1,u+r)-(cost?.15:0),tg=P.n.replace(/[^A-Za-z0-9 ]/g,' ').split(/\s+/).filter(w=>w&&!/^(dan|di|ke|untuk|antar)$/i.test(w)).slice(0,2).map(w=>w[0].toUpperCase()+w.slice(1)).join('');
  spost(SACC[0],'[INFO] Pemkab Tanjung Sari resmi memberlakukan "'+P.n+'". '+(P.u&&P.u[0]?'Dampak yang dijanjikan: '+P.u[0].toLowerCase()+'.':'')+' #'+tg,{topic:'kebijakan',about:'pemerintah',sent:0,heat:1.4,tags:[tg]});
  const n=3+Math.floor(Math.random()*4);for(let i=0;i<n;i++)wait(4+Math.random()*30,()=>{const a=warga(),s=sentimentFor(a,base);let t;
    if(s>.3)t=rpk2(['"'+P.n+'" mantap! Gini dong Pak Bupati 👏','Akhirnya '+P.n+'. Semoga bukan cuma janji ya','Dukung penuh '+P.n+' 💪','Ini baru pemimpin yang kerja, '+P.n+' 🔥']);
    else if(s<-.3)t=rpk2([P.n+'?? Kas kota habis buat itu? Jalan bolong dibiarin','Pencitraan lagi 🙄 '+P.n,(P.r&&P.r[0]?P.r[0]+'. Rakyat yang nanggung 😤':'Rakyat lagi yang nanggung 😤'),'Nggak ngerti lagi sama prioritas Pemkab. '+P.n+'?']);
    else t=rpk2(['Ada yang udah ngerasain efek '+P.n+'?','Penasaran '+P.n+' bakal ngaruh nggak ke warga kecil 🤔','Kita lihat aja hasil '+P.n+' sebulan lagi']);
    spost(a,t+(Math.random()<.6?' #'+tg:''),{topic:'kebijakan',about:'pemerintah',sent:s,heat:1.5,tags:[tg]})})}
const rpk2=a=>a[Math.floor(Math.random()*a.length)];
/* laporan harga harian */
function pricePosts(){const n=1+Math.floor(Math.random()*2),mood=((S.unemp||14)-12)/20-((S.appr||50)-50)/80;
  for(let i=0;i<n;i++)wait(5+Math.random()*40,()=>{const it=rpk2(PRICE),up=Math.random()<.5+mood*.6,v=Math.round(it[1]+(it[2]-it[1])*(up?.6+Math.random()*.4:Math.random()*.5)),a=sacc(x=>['emak','pedagang','ojol','pensiunan'].includes(x.k))||warga();
    const t=up?rpk2([it[0]+' sekarang Rp '+v+' ribu/'+it[3]+' 😭 makin nggak kejangkau','Belanja '+it[0].toLowerCase()+' tadi Rp '+v+'rb/'+it[3]+'. Naik lagi?!','Gimana mau hemat kalau '+it[0].toLowerCase()+' Rp '+v+'rb 🙃']):rpk2([it[0]+' turun jadi Rp '+v+' ribu/'+it[3]+', alhamdulillah 🥹','Lumayan, '+it[0].toLowerCase()+' cuma Rp '+v+'rb/'+it[3]+' hari ini']);
    const s=sentimentFor(a,up?-.6:.5);spost(a,t+' #'+(up?'HargaNaik':'PasarMurah'),{topic:'harga',about:'pemerintah',sent:Math.min(s,up?-.2:1),heat:1.3,tags:[up?'HargaNaik':'PasarMurah']})})}
/* cek viral: kalau engagement melewati ambang → viral, repost/quote, trending, dampak kecil ke kota */
function viralCheck(){for(const p of SOS.posts){if(p.viral||p.reply||p.a.k==='media')continue;const l=eng(p,'L');if(l<1500)continue;p.viral=true;p.tags.forEach(t=>{SOS.tags[t]=(SOS.tags[t]||0)+6});
  toast('🔥','Viral di Tanjung Sari','@'+p.a.h+': '+(p.txt.length>80?p.txt.slice(0,78)+'…':p.txt),'Buka',()=>openPhone('sos'));
  const q=2+Math.floor(Math.random()*3);for(let i=0;i<q;i++)wait(3+Math.random()*15,()=>{const a=warga(),s=sentimentFor(a,p.sent);spost(a,(s*p.sent>=0?rpk2(['Setuju banget sama ini 👆','Ini nih yang harus didengar!','RT biar makin banyak yang tahu']):rpk2(['Nggak sepenuhnya bener sih ini 🤔','Jangan asal percaya, cek dulu faktanya','Lebay ah'])),{reply:p.id,topic:p.topic,about:p.about,sent:s,heat:1,tags:[]})});
  if(p.about==='pemerintah'){S.apprMod+=p.sent<-.25?-.4:p.sent>.25?.3:0}else if((p.topic==='mafia'||p.topic==='kriminal')&&(S.role==='mafia'||S.role==='preman'))S.heat=(S.heat||0)+1;
  if(p.about==='pemerintah'&&p.sent<-.25)log('Postingan warga soal Pemerintah viral di sosmed: "'+snip(p.txt)+'"','hot')}}
/* tempel ke kabar kota */
{const l0=log;log=function(msg,cls){l0.apply(this,arguments);try{if(!SOS.open||SOS.tab!=='news'){SOS.unread++;phoneBadge()}else renderPhone();if(SOS.mute||!S.role||/^(Kamu|Taruhan|Para bos|Bupati Haris mengeluarkan|Postingan warga)/.test(msg))return;
  for(const k in TOP){if(TOP[k].re.test(msg)){if(Math.random()<.75)react(k,msg,{many:cls==='hot'});break}}}catch(e){console.error(e)}}}
{const a0=applyPol;applyPol=function(k,npc){const r=a0.apply(this,arguments);try{reactPolicy(k)}catch(e){console.error(e)}return r}}
/* detak sosmed */
{let _st=T;tween(1e12,()=>{const dt=Math.min(.05,Math.max(0,T-_st));_st=T;if(!S.role)return;SOS.amb-=dt*(S.speed||1);
  if(SOS.amb<=0){SOS.amb=25+Math.random()*35;if(Math.random()<.06){const v=rpk2(VIRAL),a=sacc(x=>x.k==='influencer'||x.k==='gosip');spost(a,v[0]+' #'+v[1],{topic:'viral',sent:.7,heat:3,boost:2.5,tags:[v[1]]})}
    else{const a=warga();spost(a,rpk2(AMB),{topic:'umum',sent:sentimentFor(a,.2)*.3,heat:.7})}}
  if((S.cal||S.day)!==SOS.day){SOS.day=S.cal||S.day;if(SOS.day>1)pricePosts()}
  for(const k in SOS.tags)SOS.tags[k]*=Math.pow(.5,dt/240);
  if(Math.floor(T)%2===0&&Math.floor(T)!==SOS.vc){SOS.vc=Math.floor(T);viralCheck()}})}

/* ===================== TAMPILAN PONSEL ===================== */
{const st=document.createElement('style');st.textContent=`
#phone{position:fixed;top:62px;right:12px;width:340px;height:min(620px,calc(100vh - 80px));background:#1d1b1a;border-radius:30px;padding:10px;box-shadow:4px 6px 0 rgba(43,36,32,.25);z-index:20;display:none;flex-direction:column}
#phone.show{display:flex}
#phone .scr{flex:1;background:#fbf6ec;border-radius:22px;overflow:hidden;display:flex;flex-direction:column;font-family:Nunito,sans-serif}
#phone .bar{display:flex;justify-content:space-between;align-items:center;padding:6px 16px 2px;font-size:12px;font-weight:800;color:#2b2420}
#phone .notch{width:90px;height:18px;background:#1d1b1a;border-radius:0 0 12px 12px;margin:-6px auto 0}
#phone .tabs{display:flex;gap:6px;padding:6px 12px 8px;border-bottom:1px solid #e4d9c5}
#phone .tabs button{flex:1;border:2px solid #2b2420;border-radius:12px;background:#fbf3e4;font-weight:800;font-size:13px;padding:6px 4px;cursor:pointer}
#phone .tabs button.on{background:#2b2420;color:#fbf3e4}
#phone .body{flex:1;overflow-y:auto;padding:8px 12px 12px}
#phone .nw{background:#fff;border:1px solid #e4d9c5;border-radius:12px;padding:8px 10px;margin-bottom:8px;font-size:13px;line-height:1.35}
#phone .nw .src{font-size:11px;font-weight:800;color:#6b8fc2;margin-bottom:2px}#phone .nw.hot .src{color:#c2412f}#phone .nw.ok .src{color:#3f8a5e}
#phone .tw{display:flex;gap:8px;padding:9px 0;border-bottom:1px solid #eadfcd;font-size:13px;line-height:1.35}
#phone .tw.rp{padding-left:22px}
#phone .av{width:34px;height:34px;border-radius:50%;flex:none;display:grid;place-items:center;color:#fff;font-weight:800;font-size:13px}
#phone .nm{font-weight:800}#phone .hd{color:#8a7f72;font-size:12px}#phone .vf{color:#3f7fb5}
#phone .tx{margin:2px 0 4px;word-wrap:break-word}#phone .tx b{color:#3f7fb5;font-weight:700}
#phone .st{display:flex;gap:14px;color:#8a7f72;font-size:12px}#phone .vir{background:#e8692c;color:#fff;border-radius:8px;padding:0 6px;font-size:11px;font-weight:800;margin-left:4px}
#phone .trend{display:flex;flex-wrap:wrap;gap:6px;margin:2px 0 8px}#phone .trend span{background:#fff;border:1px solid #e4d9c5;border-radius:10px;padding:3px 8px;font-size:12px;font-weight:700}
#phone .meter{background:#fff;border:1px solid #e4d9c5;border-radius:12px;padding:8px 10px;margin-bottom:8px;font-size:12px}
#phone .mbar{display:flex;height:10px;border-radius:6px;overflow:hidden;margin-top:5px}#phone .mbar i{display:block}
#logT{position:relative}#logT .dot{position:absolute;top:2px;right:2px;min-width:16px;height:16px;border-radius:8px;background:#c2412f;color:#fff;font-size:10px;font-weight:800;display:none;place-items:center;padding:0 3px;font-style:normal}
@media (max-width:760px){#phone{left:10px;right:10px;width:auto;top:56px}}`;document.head.append(st)}
const phone=document.createElement('div');phone.id='phone';phone.innerHTML='<div class="scr"><div class="notch"></div><div class="bar"><span id="phT">06:00</span><span>📶 4G  🔋</span></div><div class="tabs"><button data-t="news" class="on">📰 Kabar Kota</button><button data-t="sos">💬 Sosmed</button></div><div class="body" id="phB"></div></div>';document.body.append(phone);
phone.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{SOS.tab=b.dataset.t;renderPhone()});
{const t=$('#logT');t.title='Ponsel';t.setAttribute('aria-label','Ponsel: kabar kota & sosmed');
  t.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10 5.5h4"/><circle cx="12" cy="18" r=".6" fill="currentColor"/></svg><i class="dot" id="phDot"></i>';
  t.onclick=()=>SOS.open?closePhone():openPhone()}
function phoneBadge(){const d=document.getElementById('phDot');if(!d)return;d.style.display=SOS.unread>0&&!SOS.open?'grid':'none';d.textContent=SOS.unread>99?'99+':SOS.unread}
function openPhone(tab){if(tab)SOS.tab=tab;SOS.open=true;SOS.unread=0;phone.classList.add('show');$('#logT').classList.add('on');phoneBadge();renderPhone()}
function closePhone(){SOS.open=false;phone.classList.remove('show');$('#logT').classList.remove('on');phoneBadge()}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmtN=n=>n>=1000?(n/1000).toFixed(n>=10000?0:1).replace('.',',')+'rb':String(n);
function renderPhone(){if(!SOS.open)return;phone.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===SOS.tab));const tm=$('#day');$('#phT').textContent=tm?(tm.dataset.t||tm.textContent):'';
  const B=$('#phB'),keep=B.scrollTop;
  if(SOS.tab==='news'){const L=[...document.querySelectorAll('#logL li')].slice(0,40);
    B.innerHTML=L.length?L.map(li=>{const i=li.querySelector('i'),d=i?i.textContent:'',tx=li.textContent.slice(d.length);const src=li.classList.contains('hot')?'⚠️ Kabar Tanjung · Darurat':li.classList.contains('ok')?'✅ Kabar Tanjung':'📰 Kabar Tanjung';
      return'<div class="nw '+li.className+'"><div class="src">'+src+' · '+esc(d)+'</div>'+esc(tx)+'</div>'}).join(''):'<p>Belum ada kabar.</p>'}
  else{const tg=Object.entries(SOS.tags).filter(e=>e[1]>.6).sort((a,b)=>b[1]-a[1]).slice(0,5);
    const gov=SOS.posts.filter(p=>p.about==='pemerintah'&&!p.a.v).slice(0,40),pos=gov.filter(p=>p.sent>.25).length,neg=gov.filter(p=>p.sent<-.25).length,neu=Math.max(0,gov.length-pos-neg),tot=Math.max(1,gov.length);
    let h='<div class="meter"><b>Sentimen warga ke Pemerintah</b> <span class="hd">('+gov.length+' postingan terakhir)</span><div class="mbar"><i style="width:'+pos/tot*100+'%;background:#3f8a5e"></i><i style="width:'+neu/tot*100+'%;background:#c9c1b1"></i><i style="width:'+neg/tot*100+'%;background:#c2412f"></i></div><div class="hd" style="margin-top:3px">👍 '+Math.round(pos/tot*100)+'% · 😐 '+Math.round(neu/tot*100)+'% · 👎 '+Math.round(neg/tot*100)+'% · Kepuasan kota '+Math.round(S.appr||0)+'%</div></div>';
    h+=tg.length?'<div class="hd" style="font-weight:800">Trending di Tanjung Sari</div><div class="trend">'+tg.map((e,i)=>'<span>'+(i+1)+'. #'+esc(e[0])+'</span>').join('')+'</div>':'';
    const byId={};SOS.posts.forEach(p=>byId[p.id]=p);
    h+=SOS.posts.slice(0,60).map(p=>{const a=p.a,init=a.n.split(' ').map(w=>w[0]).join('').slice(0,2),age=Math.max(0,(S.cal||1)-p.day);const rp=p.reply&&byId[p.reply];
      const tx=esc(p.txt).replace(/#(\w+)/g,'<b>#$1</b>').replace(/@([\w.]+)/g,'<b>@$1</b>');
      return'<div class="tw'+(p.reply?' rp':'')+'"><div class="av" style="background:'+a.c+'">'+esc(init)+'</div><div style="min-width:0"><div><span class="nm">'+esc(a.n)+'</span>'+(a.v?' <span class="vf">✔</span>':'')+' <span class="hd">@'+esc(a.h)+' · '+(age?age+'h':'baru')+'</span>'+(p.viral?'<span class="vir">🔥 Viral</span>':'')+'</div>'+
        (rp?'<div class="hd">Membalas @'+esc(rp.a.h)+'</div>':'')+'<div class="tx">'+tx+'</div><div class="st"><span>💬 '+fmtN(eng(p,'C'))+'</span><span>🔁 '+fmtN(eng(p,'R'))+'</span><span>❤️ '+fmtN(eng(p,'L'))+'</span></div>'+(S.role==='pemerintah'&&p.about==='pemerintah'&&!a.v&&a.k!=='gov'?(p.gr?'<div class="hd">✔ Sudah ditanggapi Pemkot: '+esc(p.gr)+'</div>':'<button type="button" data-rp="'+p.id+'" style="margin-top:4px;font:inherit;font-size:12px;padding:3px 8px;border-radius:8px;border:1px solid #3f6e75;background:#eef5f4;color:#2c5a60;cursor:pointer">↩️ Tanggapi sebagai Pemkot</button>'):'')+'</div></div>'}).join('')||'<p>Belum ada postingan.</p>';
    B.innerHTML=h}
  B.scrollTop=keep}
setInterval(()=>{if(SOS.open&&SOS.tab==='sos')renderPhone()},1500);
/* postingan pembuka */
spost(SACC[2],'Selamat pagi warga Tanjung Sari! Pantau kabar kota & info terkini di sini ya 🙌 #TanjungSari',{sent:.3,heat:.8,tags:['TanjungSari']});SOS.unread=0;phoneBadge();
