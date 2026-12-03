/* Mafia: Kota Kecil — Suara demo: berita Kabar Kota, obrolan sosmed (4–7 postingan beragam), dan yel-yel massa
   yang bergiliran tanpa saling menimpa di layar. */
const DEMO_NEWS=[
  'Ratusan warga geruduk Kantor Bupati, tuntut usut dugaan korupsi. Bundaran alun-alun ditutup polisi.',
  'Aksi massa di depan Kantor Bupati memanas. Spanduk "Turunkan Bupati" dibentangkan di depan gerbang.',
  'Warga turun ke jalan memprotes harga naik dan proyek jalan mangkrak. Polisi berjaga di tiap persimpangan.',
  'Demo pecah di pusat kota: massa teriakkan "Usut korupsi!", lalu lintas di sekitar alun-alun dialihkan.',
  'Unjuk rasa di Kantor Bupati. Sampai siang ini Pemkab belum memberi tanggapan resmi.',
  'Massa long march dari arah Pasar Sembako ke Kantor Bupati. Tembok kantor jadi sasaran coretan.',
  'Gelombang protes di Tanjung Sari: warga tuntut Bupati keluar menemui rakyat.'];
const DEMO_MEDIA=[
  '[INFO] Aksi unjuk rasa berlangsung di depan Kantor Bupati. Hindari bundaran alun-alun. #DemoTanjung',
  '[INFO] Polisi menutup jalan di sekitar alun-alun karena aksi massa. Pengendara diminta cari jalur lain. #InfoLaluLintas',
  '👀 Rame banget depan Kantor Bupati, katanya massa bawa spanduk "Usut Korupsi". Siapa yang gerakin nih? #DemoTanjung',
  '[LIVE] Massa mulai berorasi di depan gerbang Kantor Bupati. Situasi masih terkendali. #TanjungBergerak'];
const DEMO_POST={
  neg:['Udah lama ditunggu! Bupati harus jawab soal proyek jalan yang ancur itu 😤 #UsutTuntas',
    'Gaji segitu-gitu aja, harga naik terus. Wajar rakyat turun ke jalan. #RakyatMenggugat',
    'Pak Bupati, keluar dong! Temui rakyatmu, jangan ngumpet di ruangan ber-AC 🙄',
    'Korupsi di depan mata, terus kita disuruh diem? Nggak lah! #TurunkanBupati',
    'Salut sama yang turun ke jalan hari ini. Suara kalian suara kami juga ✊',
    'Jalan bolong, kantong pejabat makin tebal. Lucu banget kota ini 😂💔 #UsutTuntas',
    'Kalau nggak didemo, mana mau mereka dengerin. Gas terus! #TanjungBergerak'],
  pos:['Demo boleh, tapi jangan coret-coret fasilitas umum dong. Itu dibayar pake pajak kita juga 😩',
    'Sabar dulu, Pemkab lagi kerja kok. Jangan gampang kepancing provokator #TanjungSariMaju',
    'Demo dibayar berapa tuh? Spanduknya seragam banget 🤔',
    'Semoga aksinya damai ya. Jangan sampai ada yang ricuh 🙏 #DemoDamai',
    'Yang demo pada kerja nggak sih? Siang bolong gini bisa ngumpul ratusan orang 🙃'],
  neu:['Lewat alun-alun macet total gara-gara demo. Cari jalan lain gaes 🚗',
    'Ada yang live di lokasi? Pengen tahu situasinya sekarang',
    'Ojol nggak bisa lewat bundaran, orderan pada batal 😮‍💨 #MacetParah',
    'Anak sekolah pulang lewat mana ya? Bundaran ditutup polisi',
    'Barusan lewat, rame banget. Polisi jaga di tiap persimpangan']};
const DEMO_CHANT=['Bupati korupsi!','Kagak bener lo jadi pejabat!','Turunkan Bupati!','Usut tuntas korupsi!','Rakyat lapar, pejabat kenyang!',
  'Balikin uang rakyat!','Jalan bolong, kantong tebal!','Mana janji kampanyemu?!','Rakyat bukan sapi perah!','Bupati keluar! Temui rakyat!',
  'Harga naik, gaji segitu-gitu aja!','Lapangan kerja, bukan janji!','Pecat kepala dinas titipan!','Hidup rakyat!'];
const pickN=(a,n)=>a.slice().sort(()=>Math.random()-.5).slice(0,n);
/* berita & sosmed saat demo dimulai */
function demoNews(){SOS.mute=1;try{log(rpB(DEMO_NEWS),'hot')}finally{SOS.mute=0}
  const med=pickN(DEMO_MEDIA,1+Math.floor(Math.random()*2)),acc=SACC.filter(a=>a.k==='media'||a.k==='gosip');
  med.forEach((t,i)=>wait(2+i*6+Math.random()*3,()=>{const a=/^👀/.test(t)?SACC.find(x=>x.k==='gosip'):rpB(acc.filter(x=>x.k==='media'));spost(a,t,{topic:'demo',about:'pemerintah',sent:0,heat:1.7,tags:(t.match(/#(\w+)/g)||[]).map(x=>x.slice(1))})}));
  /* 4–7 postingan warga, tidak ada kalimat yang sama */
  const n=4+Math.floor(Math.random()*4),used=new Set();
  for(let i=0;i<n;i++)wait(6+i*(5+Math.random()*6),()=>{const a=warga(),s=sentimentFor(a,-.3),k=s>.25?'pos':s<-.25?'neg':'neu';
    let L=DEMO_POST[k].filter(t=>!used.has(t));if(!L.length)L=Object.values(DEMO_POST).flat().filter(t=>!used.has(t));if(!L.length)return;const t=rpB(L);used.add(t);
    spost(a,t,{topic:'demo',about:'pemerintah',sent:k==='neu'?s*.3:s,heat:1.7,tags:(t.match(/#(\w+)/g)||[]).map(x=>x.slice(1))})})}
/* yel-yel bergiliran: maks 3 bubble sekaligus, posisi layar tidak bertumpuk, kalimat tidak berulang beruntun */
function bubOverlap(p,dy,text){const P=p.position;V3.set(P.x,P.y+dy,P.z).project(camera);if(V3.z>1)return true;const x=(V3.x+1)/2*innerWidth,y=(1-V3.y)/2*innerHeight,w=text.length*7+30,h=30;
  /* kotak calon bubble vs kotak bubble yang sedang tampil (ukuran asli di layar), plus jarak aman 12 px */
  return bubs.some(b=>{const r=b.el.getBoundingClientRect();if(!r.width)return false;return x-w/2<r.right+12&&x+w/2>r.left-12&&y-h<r.bottom+12&&y+8>r.top-12})}
function demoChant(D){const recent=[];let live=0,left=21;/* massa bubar 26 detik setelah yel-yel mulai: bubble terakhir selesai sebelum orang mulai berjalan pulang */
  const say=()=>{if(DEMO!==D||left<=0)return;left-=.9;wait(.9,say);if(live>=3)return;
    const C=D.ppl.slice(3).filter(p=>p.visible&&p.parent&&p.userData.home&&Math.hypot(p.position.x-p.userData.home[0],p.position.z-p.userData.home[1])<.8).sort(()=>Math.random()-.5);
    const t=rpB(DEMO_CHANT.filter(x=>!recent.includes(x)));for(const p of C){const dy=1.35+Math.random()*.35;if(bubOverlap(p,dy,t))continue;recent.push(t);if(recent.length>5)recent.shift();
      live++;bubble(p,t,2.6,'bad',dy);wait(2.6,()=>live--);const L=limbs(p);if(L){L.aR.rotation.x=-2.9;wait(.6,()=>{if(DEMO===D)L.aR.rotation.x=-2.8})}break}};
  say()}
{const a0=aksiMassa;aksiMassa=function(){SOS.mute=1;let r;try{r=a0.apply(this,arguments)}finally{SOS.mute=0}if(r)try{demoNews()}catch(e){console.error(e)}return r}}
