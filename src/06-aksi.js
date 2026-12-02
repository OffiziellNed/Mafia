/* Mafia: Kota Kecil — Kebijakan, aksi per peran, aksi di bangunan */
/* ---------- KEBIJAKAN ---------- */
const POL={
 banClub:{n:'Larang Night Club',u:['Ormas & IRT senang','Kepuasan +4'],r:['Mafia jengkel','Pajak hiburan hilang','Karyawan club nganggur'],t:['Club berubah jadi "cafe" kedok'],
  go(npc){const c=B.find(b=>b.kind==='club');if(c)rebuild(c,'cafeK','Cafe Neon (kedok club)','Abu');S.apprMod+=4;S.unempMod+=1.5;S.mafiaRel-=30;if(S.role==='pemerintah')S.dendam+=18;
   log('Night club dilarang. Club Neon Biru "berubah" jadi cafe, tapi lantai atasnya masih jalan.','hot');if(S.role==='mafia'&&c&&c.owner==='Kamu')log('Bisnis malammu jadi abu-abu. Setoran ke aparat bakal lebih mahal.','hot')}},
 banJudi:{n:'Larang Judi',u:['Kepuasan +3','Tokoh agama dukung'],r:['Mafia jengkel','Setoran ke aparat naik'],t:['Judi pindah ke gudang tertutup'],
  go(){S.flags.judiBan=1;S.apprMod+=3;S.mafiaRel-=25;if(S.role==='pemerintah')S.dendam+=15;log('Judi resmi dilarang. Bisnisnya tidak hilang, cuma pindah ke gudang-gudang gelap.','hot')}},
 gusur:{n:'Gusur PKL Pasar',u:['Pasar rapi','Pengusaha ruko senang'],r:['PKL nganggur','Kepuasan −3','Preman dapat massa'],t:['Pengangguran +2.5'],
  go(){const L=B.filter(b=>b.kind==='lapak'&&b.g.parent);gusurAnim(L,()=>L.forEach(b=>{world.remove(b.g);b.gone=1}));S.unempMod+=2.5;S.apprMod-=3;log('Satpol PP menggusur lapak PKL di depan Pasar Sembako. Pedagangnya pindah ke gang kampung.','hot')}},
 pabrik:{n:'Bangun Pabrik Baru',u:['Lapangan kerja'],r:['Kas kota −30'],t:['5 hari lagi: pengangguran −4, kepuasan +3'],can:()=>S.kas>=30||'Kas kurang',
  go(){S.kas-=30;roadside(galian,6.8,5.6);rebuild(galian,'constr','Proyek Pabrik Baru','Legal');galian.owner='Pemerintah';S.mafiaRel-=8;
   S.queue.push({d:S.day+5,f(){rebuild(galian,'pabrik','PT Garmen Baru Jaya','Legal');galian.owner='Pengusaha';S.unempMod-=4;S.apprMod+=3;log('Pabrik baru resmi beroperasi. Ratusan warga dapat kerja.','ok')}});
   log('Galian pasir milik mafia diambil alih untuk proyek pabrik baru. Keluarga Wiranata tidak senang.','hot')}},
 bansos:{n:'Bansos 10 Hari',u:['Kepuasan naik cepat'],r:['Kas kota −15'],t:['Habis 10 hari, kepuasan turun lagi'],can:()=>S.kas>=15||'Kas kurang',
  go(){S.kas-=15;S.bansos=10;log('Bansos dibagikan di kelurahan. Antrean mengular sampai alun-alun.','ok')}},
 umk:{n:'Naikkan UMK',u:['Buruh senang','Kepuasan +4'],r:['Pengusaha marah'],t:['6 hari lagi: 50% pabrik PHK, pengangguran +3'],
  go(){S.apprMod+=4;log('UMK naik. Serikat buruh merayakan di depan Kantor Bupati.','ok');S.queue.push({d:S.day+6,f(){if(R()<.5){S.unempMod+=3;log('PT Sinar Jaya PHK ratusan buruh, alasannya "biaya naik".','hot')}else log('Pabrik bertahan dengan UMK baru. Untuk sekarang.','ok')}})}}
};
const done=new Set();
function applyPol(k,npc){done.add(k);if(npc)log('Bupati Haris mengeluarkan kebijakan: '+POL[k].n+'.');POL[k].go(npc);render()}

/* ---------- AKSI PER PERAN ---------- */
const need=(c,msg)=>c||msg;
const ACTIONS={
 preman:[
  {id:'palak',l:'Palak Pasar',s:()=>'+'+jt(.6+.3*owned('wilayah').length)+' · Heat +5',go(){S.wallet+=.6+.3*owned('wilayah').length;S.heat+=5;S.apprMod-=.3;log('Kamu narik "uang keamanan" dari pedagang.')}},
  {id:'rekrut',l:'Rekrut Pengangguran',s:()=>'−Rp 0,6 jt · +'+(S.unemp>16?3:2)+' anak buah',can:()=>need(S.wallet>=.6,'Dompet kurang'),go(){S.wallet-=.6;const n=S.unemp>16?3:2;S.anak+=n;S.unempMod-=.15;log(n+' pemuda nganggur gabung jadi anak buahmu.')}},
  {id:'demo',l:'Demo & Coret-coret',s:()=>'Butuh 4 anak buah · massa turun ke Kantor Bupati',can:()=>need(S.anak>=4&&!DEMO,DEMO?'Aksi sedang berjalan':'Anak buah < 4'),go(){aksiMassa(1+S.unemp*.12,rp(['oposisi DPRD','pengusaha ruko','Keluarga Wiranata']))}},
  {id:'bos',l:'Kerja untuk Mafia',s:()=>JOB?'Kerjaan sedang berjalan':(OFFERS.length?OFFERS.length+' tawaran menunggu':'Menunggu telepon bos')+' · dicurigai '+Math.round(S.curiga||0)+'%',go(){jobModal()}},
  {id:'naik',lvl:1,l:'Jadi Mafia (otomatis)',s:()=>'Properti '+(hasProp()?'✓':'✗')+' · Rp 20 jt '+(S.wallet+S.bank>=20?'✓':'✗')+' · 5 anak buah '+(S.anak>=5?'✓':'✗'),can:()=>'Otomatis saat syarat lengkap',go(){}}],
 mafia:[
  {id:'judi',l:'Buka Judi Tertutup',s:()=>'−Rp 3 jt · +1,2 jt/hari'+(S.flags.judiBan?' · DILARANG':''),can:()=>need(S.wallet>=3&&S.judi<4,S.judi>=4?'Maks 4 lokasi':'Dompet kurang'),go(){S.wallet-=3;S.judi++;S.heat+=S.flags.judiBan?10:6;log('Lokasi judi ke-'+S.judi+' dibuka di '+rp(['gudang tua','lantai 2 ruko','belakang pasar ikan','rumah kosong'])+'.')}},
  {id:'setor',l:'Setor ke Aparat',s:()=>'−'+jt(1.5+S.judi*(S.flags.judiBan?1:.5))+' · Heat −25',can:()=>need(S.wallet>=1.5+S.judi*(S.flags.judiBan?1:.5),'Dompet kurang'),go(){S.wallet-=1.5+S.judi*(S.flags.judiBan?1:.5);S.heat-=25;log('Amplop tebal sampai ke meja seseorang di Polres.')}},
  {id:'singkir',l:'Singkirkan Saingan',s:()=>'−Rp 4 jt · 60% berhasil · Dendam +25',can:()=>need(S.wallet>=4,'Dompet kurang'),go(){S.wallet-=4;S.dendam+=25;S.heat+=10;if(R()<.6){S.judi=Math.min(5,S.judi+1);log('Bos judi saingan "kecelakaan" di jalan pelabuhan. Lapaknya kini milikmu.','hot')}else log('Operasi gagal. Saingan selamat dan tahu siapa yang nyuruh.','hot')}},
  {id:'cuci',l:'Cuci Uang',s:()=>'Dompet → bank, potong 10%, tanpa jejak',can:()=>need(S.wallet>=2,'Dompet kurang'),go(){const v=S.wallet;S.bank+=v*.9;S.wallet=0;log('Uangmu "dicuci" lewat showroom mobil: '+jt(v*.9)+' masuk bank bersih.')}},
  {id:'pilkada',lvl:1,l:'Maju Pilkada',s:()=>'Bank 35 jt · Heat < 45',can:()=>need(S.bank>=35&&S.heat<45,'Syarat belum cukup'),go(){S.bank-=25;if(R()<.35+S.appr/200){S.role='pemerintah';S.kas=120;S.mafiaRel=80;log('Kamu menang pilkada. Siang jadi Bupati, malam bisnis lama tetap jalan.','ok');roleModal()}else{S.heat+=10;log('Kalah pilkada. 25 jt melayang ke tim sukses.','hot')}}},
  {id:'kapolres',lvl:1,l:'Beli Kursi Kapolres',s:()=>'Bank 30 jt · Heat < 35',can:()=>need(S.bank>=30&&S.heat<35,'Syarat belum cukup'),go(){S.bank-=28;S.role='aparat';S.pangkat=6;log('Lewat "jalur titipan", kamu jadi Kapolres. Bisnis lama dilindungi seragam.','ok');roleModal()}}],
 aparat:[
  {id:'patroli',l:'Patroli',s:()=>'Prestasi +2 · Kepuasan +1',go(){S.prestasi+=2;S.apprMod+=.6;S.heat=Math.max(0,S.heat-2);log('Patroli rutin di '+rp(['pasar','terminal','alun-alun','pelabuhan'])+'.')}},
  {id:'gerebek',l:'Gerebek Judi',s:()=>'Prestasi +8 · Dendam mafia +20',go(){S.prestasi+=8;S.dendam+=20;S.mafiaRel-=10;log('Kamu gerebek lokasi judi Keluarga Wiranata. Fotomu masuk koran.','hot')}},
  {id:'setoran',l:'Terima Setoran',s:()=>'+Rp 2,5 jt · Heat +12',go(){S.wallet+=2.5;S.heat+=12;log('Amplop diterima. Ada yang mencatat tanggalnya.')}},
  {id:'beking',l:'Bekingi Bisnis',s:()=>'+0,9 jt/hari · Heat +8',can:()=>need(S.beking<3,'Maks 3'),go(){S.beking++;S.heat+=8;log('Kamu jadi "beking" '+rp(['karaoke','tambang pasir','gudang pelabuhan'])+'.')}},
  {id:'pangkat',lvl:1,l:'Naik Pangkat',s:()=>S.pangkat>=6?'Pangkat tertinggi':'Prestasi '+(S.pangkat+1)*12+' atau bayar '+jt((S.pangkat+1)*3),can:()=>need(S.pangkat<6&&(S.prestasi>=(S.pangkat+1)*12||S.wallet>=(S.pangkat+1)*3),'Syarat belum cukup'),
   go(){if(S.prestasi>=(S.pangkat+1)*12){S.prestasi-=(S.pangkat+1)*12;log('Naik pangkat karena prestasi.','ok')}else{S.wallet-=(S.pangkat+1)*3;S.heat+=12;log('Naik pangkat lewat "jalur belakang".')}S.pangkat++}}],
 pemerintah:[
  {id:'kebijakan',l:'Keluarkan Kebijakan',s:()=>'Tiap kebijakan ada yang untung & rugi',go(){polModal()}},
  {id:'hire',l:'Angkat Kepala Dinas',s:()=>'Pilih orangnya, terima akibatnya',go(){hireModal()}},
  {id:'markup',l:'Mark-up Proyek',s:()=>'Kas −10 · Dompet +6 jt · Heat +15',can:()=>need(S.kas>=10,'Kas kurang'),go(){S.kas-=10;S.wallet+=6;S.heat+=15;S.road=Math.max(0,(S.road??.8)-.25);updPot();log('Proyek jalan di-mark up. Aspalnya tipis, kantongmu tebal. Jalan mulai berlubang.')}},
  {id:'aspal',l:'Aspal Ulang Jalan',s:()=>'Kas −8 · Lubang jalan ditambal · Kepuasan +3',can:()=>need(S.kas>=8,'Kas kurang'),go(){S.kas-=8;S.road=Math.min(1,(S.road??.8)+.5);S.apprMod+=3;updPot();log('Dinas PU mengaspal ulang jalan kota. Lubang-lubang ditambal.','ok')}},
  {id:'buzzer',l:'Bayar Buzzer',s:()=>'−Rp 3 jt · Kepuasan +5',can:()=>need(S.wallet>=3,'Dompet kurang'),go(){S.wallet-=3;S.apprMod+=5;S.heat=Math.max(0,S.heat-5);log('Tagar #TanjungSariMaju trending sehari.')}}]
};

/* ---------- AKSI DI BANGUNAN (setiap bangunan bisa diapa-apakan) ---------- */
const RL={preman:'P',mafia:'M',aparat:'A',pemerintah:'G'};
const fmt=v=>(Math.round(Math.abs(v)*10)/10).toLocaleString('id-ID');
const sg=v=>v>0?'+':'−';
function desc(e={},a={}){const o=[];
  if(e.w)o.push(sg(e.w)+'Rp '+fmt(e.w)+' jt');if(e.kas)o.push('Kas '+sg(e.kas)+fmt(e.kas));if(e.heat)o.push('Heat '+sg(e.heat)+fmt(e.heat));
  if(e.appr)o.push('Kepuasan '+sg(e.appr)+fmt(e.appr));if(e.anak)o.push('Anak buah '+sg(e.anak)+fmt(e.anak));if(e.prestasi)o.push('Prestasi +'+fmt(e.prestasi));
  if(e.dendam)o.push('Dendam '+sg(e.dendam)+fmt(e.dendam));if(e.unemp)o.push('Pengangguran '+sg(e.unemp)+fmt(e.unemp));if(e.tip)o.push('Info '+e.tip+' hari');
  if(a.inc)o.push('+'+fmt(a.inc)+' jt/hari');if(a.note)o.push(a.note);if(a.p)o.push(Math.round(a.p*100)+'% berhasil');if(a.need&&a.need.anak)o.push('butuh '+a.need.anak+' anak buah');return o.join(' · ')}
function apply(e={}){S.wallet+=e.w||0;S.kas+=e.kas||0;S.heat+=e.heat||0;S.apprMod+=e.appr||0;S.anak=Math.max(0,S.anak+(e.anak||0));S.prestasi+=e.prestasi||0;
  S.dendam=Math.max(0,S.dendam+(e.dendam||0));S.unempMod+=e.unemp||0;if(e.tip)S.tip=Math.max(S.tip,e.tip);S.heat=clamp(S.heat,0,100)}
function afford(e={},need={}){if(e.w<0&&S.wallet<-e.w)return'Dompet kurang';if(e.kas<0&&S.kas<-e.kas)return'Kas kurang';if(need.anak&&S.anak<need.anak)return'Anak buah kurang';return true}
const own=(b,inc,msg)=>({own:1,inc,fn(b){b.owner='Kamu';b.inc=inc;setMarker(b,true)}});
const BA={
 elit:[{r:'P',l:'Bobol rumah',note:'Brankas uang + perhiasan emas',e:{heat:12},p:.65,fail:{heat:16,anak:-1},need:{anak:2},cd:3,fn(b){lootElit(b)},no:'Ketahuan satpam kompleks. Satu anak buahmu ditangkap.'},
  {r:'M',l:'Peras pemiliknya',e:{w:3.5,heat:6,dendam:6},cd:3,ok:'Pemilik {n} setuju bayar "uang keamanan".'},
  {r:'A',l:'Minta "sumbangan"',e:{w:2,heat:8},cd:3,ok:'Pemilik {n} menyumbang untuk "kegiatan Polres".'},
  {r:'G',l:'Temui donatur',e:{w:2,kas:4,heat:4},cd:4,ok:'Penghuni {n} siap danai kampanye berikutnya. Tentu ada imbalannya.'}],
 men:[{r:'P',l:'Tagih utang',e:{w:.6,heat:3,appr:-.3},ok:'Kamu tagih utang penghuni {n}. Tetangga menonton dari jendela.'},
  {r:'M',l:'Tawarkan pinjaman',e:{w:-1,heat:2},inc:.25,cd:2,ok:'Penghuni {n} pinjam uangmu. Bunganya 20% sebulan.',fn(b){S.rente=(S.rente||0)+1}},
  {r:'A',l:'Sosialisasi kamtibmas',e:{prestasi:2,appr:.5},ok:'Kamu ngobrol soal keamanan dengan warga {n}.'},
  {r:'G',l:'Blusukan',e:{appr:1.5,w:-.3},ok:'Kamu blusukan ke {n}. Fotonya bagus buat akun Pemkot.'}],
 kum:[{r:'P',l:'Rekrut pemuda kampung',e:{anak:2,w:-.4,unemp:-.1},ok:'Dua pemuda dari {n} ikut kamu.'},
  {r:'M',l:'Beli suara',e:{w:-1.5},cd:2,ok:'Satu keluarga di {n} "siap mendukung" pas pilkada.',fn(){S.suara=(S.suara||0)+1}},
  {r:'A',l:'Razia narkoba',e:{prestasi:5,appr:-.5},p:.5,fail:{appr:-1},cd:2,ok:'Razia di {n} menemukan barang bukti.',no:'Razia di {n} nihil. Warga kesal.'},
  {r:'G',l:'Bedah rumah',e:{kas:-3,appr:2.5},cd:3,ok:'Program bedah rumah dimulai di {n}.'}],
 kantor:[{r:'G',l:'Keluarkan kebijakan',fn(){polModal()}},{r:'G',l:'Angkat kepala dinas',fn(){hireModal()}},
  {r:'P',l:'Demo & coret-coret',note:'Bundaran ditutup selama aksi',need:{anak:4},cd:3,fn(){if(!aksiMassa(1.5,rp(['oposisi DPRD','pengusaha ruko'])))log('Masih ada aksi yang berjalan.')}},
  {r:'M',l:'Lobi Bupati',e:{w:-3,heat:-10},cd:3,ok:'Pertemuan tertutup di {n}. Izinmu dipermudah.',fn(){S.mafiaRel+=15}},
  {r:'A',l:'Rapat koordinasi',e:{prestasi:3},cd:2,ok:'Rapat Forkopimda di {n}. Banyak foto, sedikit hasil.'}],
 dprd:[{r:'G',l:'Ketok palu anggaran',e:{kas:12,w:-3,heat:6},cd:5,ok:'DPRD sahkan tambahan anggaran. Ada "uang ketok" yang mengalir.'},
  {r:'M',l:'Beli anggota dewan',e:{w:-4,heat:-6},cd:4,ok:'Dua anggota dewan kini "sahabat" bisnismu.',fn(){S.mafiaRel+=10}},
  {r:'P',l:'Kawal sidang paripurna',e:{w:1.2,heat:4},need:{anak:3},cd:2,ok:'Massamu memenuhi balkon {n}, dibayar fraksi oposisi.'}],
 dinasK:[{r:'G',l:'Atur tender proyek',e:{kas:-5,w:3.5,heat:10},cd:3,ok:'Tender dimenangkan "teman lama". Kamu dapat bagian.'},
  {r:'M',l:'Menangkan tender',e:{w:4,heat:8},cd:4,ok:'Perusahaan bonekamu menang tender jalan.'},{r:'A',l:'Selidiki proyek',e:{prestasi:5,dendam:6},cd:3,ok:'Kamu mulai mengumpulkan berkas proyek bermasalah.'}],
 satpol:[{r:'G',l:'Perintahkan gusur PKL',fn(){if(!done.has('gusur'))applyPol('gusur')}},{r:'P',l:'Bayar Satpol biar lapak aman',e:{w:-.6,heat:-3},ok:'Satpol PP "tidak melihat" lapak-lapak wilayahmu.'}],
 kel:[{r:'G',l:'Bagi bansos',fn(){if(!done.has('bansos')&&S.kas>=15)applyPol('bansos')}},{r:'P',l:'Minta jatah proyek kelurahan',e:{w:1,heat:3},cd:2,ok:'Lurah kasih jatah proyek got. Kerjanya asal-asalan.'},
  {r:'all',l:'Urus KTP pendatang',e:{w:-.2},ok:'Datamu diperbarui. Petugas minta "uang rokok".'}],
 hukum:[{r:'PM',l:'Atur vonis',e:{w:-3,heat:-30},cd:4,ok:'Berkas perkaramu "hilang" di {n}.'},{r:'A',l:'Limpahkan berkas',e:{prestasi:6,dendam:8},cd:2,ok:'Berkas kasus judi kamu limpahkan ke {n}.'},
  {r:'G',l:'Titip perkara',e:{w:-2,heat:-15},cd:4,ok:'Kasus lama soal proyek "diselesaikan secara kekeluargaan".'}],
 koran:[{r:'all',l:'Pasang berita bagus',e:{w:-1.5,appr:2,heat:-5},cd:2,ok:'Kabar Tanjung memuat profilmu: "Sosok Dermawan".'},
  {r:'all',l:'Bungkam berita',e:{w:-3,heat:-15},p:.7,fail:{heat:10},cd:3,ok:'Berita investigasi soal kamu batal terbit.',no:'Wartawan menolak amplop dan menulis soal itu!'}],
 serikat:[{r:'G',l:'Negosiasi UMK',e:{appr:2},cd:3,ok:'Serikat buruh mau menunda mogok.'},{r:'P',l:'Provokasi mogok',e:{w:1.5,unemp:.4,appr:-2,heat:5},cd:3,ok:'Mogok pecah di pabrik. Ada yang bayar kamu untuk itu.'},
  {r:'A',l:'Kawal demo buruh',e:{prestasi:3},ok:'Demo buruh berjalan tertib berkat kawalanmu.'}],
 polres:[{r:'PM',l:'Titip amplop',e:{w:-2,heat:-15},ok:'Amplop dititip di {n}. Untuk sementara kamu "aman".'},{r:'A',l:'Lapor ke atasan',e:{prestasi:4},cd:2,ok:'Laporanmu dipuji Kapolres.'},
  {r:'G',l:'Minta pengamanan',e:{w:-1,dendam:-10},cd:3,ok:'Dua ajudan dari {n} kini mengawalmu.'}],
 pos:[{r:'A',l:'Jaga pos & pungli',e:{w:.8,heat:4},ok:'Shift jaga di {n}. Ada saja yang "titip".'},{r:'PM',l:'Bayar uang damai',e:{w:-.5,heat:-6},ok:'Urusan kecil diselesaikan di {n}.'}],
 rutan:[{r:'A',l:'Jual fasilitas sel',e:{w:2,heat:8},cd:2,ok:'Sel "VIP" laku disewa napi kaya.'},
  {r:'M',l:'Kendalikan bisnis dari sel',e:{w:2,heat:5},cd:2,ok:'Anak buahmu di {n} tetap mengatur peredaran.'}],
 rs:[{r:'all',l:'Sembunyi di kamar VIP',e:{w:-1.5,dendam:-15,heat:-4},cd:3,ok:'Kamu "dirawat" di {n}. Musuh kehilangan jejak.'},{r:'G',l:'Korupsi alkes',e:{kas:-6,w:4,heat:10},cd:4,ok:'Pengadaan alat kesehatan di-mark up.'},
  {r:'M',l:'Suap dokter',e:{w:-3,heat:5,dendam:15},p:.7,cd:4,ok:'Saingan yang dirawat di {n} "tidak tertolong". Bisnisnya jatuh ke tanganmu.',no:'Dokternya menolak dan melapor.',fail:{heat:12},fn(){S.judi=Math.min(5,S.judi+1)}}],
 puskes:[{r:'G',l:'Tambah tenaga kesehatan',e:{kas:-2,appr:1.5},cd:3,ok:'Dua perawat baru ditempatkan di {n}.'},{r:'all',l:'Berobat',e:{w:-.1,dendam:-2},ok:'Antre dua jam untuk obat batuk.'}],
 damkar:[{r:'PM',l:'Bakar lahan sengketa',e:{w:3,heat:15,appr:-2},cd:4,ok:'Kios-kios di lahan sengketa terbakar. Pengusaha yang menyewamu senang.'},
  {r:'G',l:'Tambah armada',e:{kas:-5,appr:2},cd:5,ok:'Truk damkar baru tiba di {n}.'},{r:'A',l:'Selidiki kebakaran',e:{prestasi:4,dendam:5},cd:2,ok:'Ada bau bensin di lokasi. Kamu catat.'}],
 pasar:[{r:'P',l:'Kuasai wilayah',e:{heat:6},need:{anak:3},owns:1,inc:.45,ok:'Kamu kuasai {n}. Setoran harian mulai masuk.',fn(){if(R()<.25){S.anak--;log('Bentrok! Satu anak buahmu masuk rumah sakit.','hot')}}},
  {r:'P',l:'Palak pedagang',e:{w:.6,heat:4,appr:-.3},ok:'Pedagang {n} menyerahkan "uang keamanan".'},
  {r:'M',l:'Monopoli distribusi',e:{w:-3,appr:-1,heat:5},owns:1,inc:.8,ok:'Semua pasokan ke {n} kini lewat gudangmu. Harga naik.'},
  {r:'G',l:'Revitalisasi pasar',e:{kas:-8,appr:3,unemp:-.5},cd:5,ok:'{n} direvitalisasi. Pedagang lama khawatir sewa naik.'},
  {r:'A',l:'Operasi pungli',e:{prestasi:5,dendam:5},cd:2,ok:'Kamu tangkap tukang pungli di {n}.'}],
 lapak:[{r:'P',l:'Tarik setoran lapak',e:{w:.3,appr:-.1},ok:'Pedagang {n} setor goceng.'},{r:'G',l:'Gusur lapak',fn(){if(!done.has('gusur'))applyPol('gusur')}},{r:'all',l:'Beli gorengan',e:{w:-.01},ok:'Gorengannya masih hangat.'}],
 cafe:[{r:'all',l:'Temui Si Pembisik',e:{w:-1,tip:6},ok:'',fn(){log(rp(['Si Pembisik: "Ada orang luar kota nanya-nanya alamatmu."','Si Pembisik: "Hati-hati sama ajudan yang baru beli motor."','Si Pembisik: "Wartawan Kabar Tanjung lagi ngumpulin data soal kamu."','Si Pembisik: "Sopirmu sering ketemu orang Wiranata."']))}},
  {r:'P',l:'Minta jatah keamanan',e:{w:.4,heat:2},ok:'Pemilik {n} kasih "jatah" tiap minggu.'},{r:'M',l:'Jadikan tempat cuci uang',e:{w:-2},owns:1,inc:.4,ok:'{n} kini jadi salah satu "usaha"-mu.'}],
 club:[{r:'M',l:'Ambil alih bisnis',e:{w:-6,dendam:12},owns:1,inc:1,ok:'{n} sekarang milikmu. Pemilik lama menyimpan dendam.'},{r:'A',l:'Gerebek',e:{prestasi:6,dendam:12},cd:3,ok:'Kamu gerebek {n}. Pemiliknya tidak akan lupa.'},
  {r:'A',l:'Jadi beking',e:{heat:8},cd:4,ok:'Kamu jadi "beking" {n}.',fn(){S.beking=Math.min(4,S.beking+1)}},{r:'P',l:'Jadi tukang pukul',e:{w:1,heat:3},ok:'Kamu jaga pintu {n} semalaman.'},
  {r:'G',l:'Cabut izin',fn(b){if(b.kind==='club'&&!done.has('banClub'))applyPol('banClub');else{S.mafiaRel-=15;S.apprMod+=2;log('Izin '+b.name+' dicabut. Keluarga Wiranata geram.','hot')}}}],
 hotel:[{r:'M',l:'Pertemuan rahasia',e:{w:-1,dendam:-10},cd:3,ok:'Gencatan senjata dengan kelompok saingan di kamar 707.',fn(){S.mafiaRel+=5}},{r:'G',l:'Lobi investor',e:{w:1,unemp:-1,appr:1},cd:4,ok:'Investor dari kota sebelah tertarik buka usaha.'},
  {r:'A',l:'Razia kamar',e:{prestasi:3,appr:-.3},cd:2,ok:'Razia di {n}. Ada pejabat yang buru-buru lewat pintu belakang.'},{r:'P',l:'Jadi calo',e:{w:.6},ok:'Kamu jual kamar ke tamu luar kota.'}],
 ruko:[{r:'all',l:'Belanja di toko',e:{w:-.2},fn(b){const o=(b.shops||[]).filter(u=>u.t);if(!o.length){S.wallet+=.2;log('Semua toko di '+b.name+' sedang tutup.');return}const u=pick(o);log('Kamu beli '+pick(RUKOT[u.t].it)+' di '+u.t+' ('+b.name+').')}},
  {r:'all',l:'Cek toko & penyewa',e:{},fn(b){log(b.name+': '+(b.shops||[]).map((u,i)=>'#'+(i+1)+' '+(u.t?u.t+' ('+(u.ten||'warga')+(u.until?', s/d H'+u.until:'')+')':'kosong')).join(' · '))}},
  {r:'all',l:'Sewa unit kosong 7 hari',s:'Buka toko sendiri',e:{w:-1.5},cd:2,fn(b){const u=(b.shops||[]).find(x=>!x.t);if(!u){S.wallet+=1.5;log('Semua unit di '+b.name+' sudah tersewa.');return}u.t=pick(Object.keys(RUKOT));u.ten='Kamu';u.until=S.day+7;u.inc=.25;S.passive=(S.passive||0)+.25;log('Kamu sewa satu unit di '+b.name+' dan buka '+u.t+' sampai H'+u.until+'.','ok');rebuild(b,b.kind)}},
  {r:'PM',l:'Beli 1 unit ruko',s:'Pendapatan pasif +0,5 jt/hari',e:{w:-5},cd:3,fn(b){const u=(b.shops||[]).find(x=>x.own!=='Kamu');if(!u){S.wallet+=5;log('Semua unit di '+b.name+' sudah milikmu.');return}u.own='Kamu';S.passive=(S.passive||0)+.5;if(!u.t){u.t=pick(Object.keys(RUKOT));u.ten='Kamu';u.until=S.day+30}log('Satu unit di '+b.name+' kini atas nama orangmu. Toko '+u.t+' jadi kedok yang rapi.','hot');rebuild(b,b.kind)}},
  {r:'M',l:'Cuci uang lewat kasir toko',s:'Dompet → bank (potong 15%)',e:{heat:3},cd:2,fn(b){const v=Math.min(S.wallet,4);if(v<=0){log('Dompetmu kosong.');return}S.wallet-=v;S.bank+=v*.85;const u=(b.shops||[]).find(x=>x.t);log('Uang '+jt(v)+' "dicuci" lewat kasir '+(u?u.t:'toko')+' di '+b.name+'. Masuk bank '+jt(v*.85)+'.','hot')}},
  {r:'P',l:'Minta uang keamanan',e:{w:.8,heat:4,appr:-.3},ok:'Pemilik toko di {n} membayar.'},{r:'G',l:'Tarik pajak',e:{kas:3,appr:-.5},cd:3,ok:'Pajak reklame {n} ditagih.'},
  {r:'M',l:'Pinjamkan modal',e:{w:-2},inc:.4,cd:3,ok:'Pemilik toko {n} kini berutang padamu.'}],
 bank:[{r:'all',l:'Setor Rp 5 jt',cd:-1,can:()=>S.wallet>0?true:'Dompet kosong',fn(){deposit(Math.min(5,S.wallet))}},{r:'all',l:'Setor semua dompet',cd:-1,can:()=>S.wallet>0?true:'Dompet kosong',fn(){deposit(S.wallet)}},{r:'all',l:'Tarik Rp 5 jt',cd:-1,can:()=>S.bank>0?true:'Saldo kosong',fn(){const v=Math.min(5,S.bank);S.bank-=v;S.wallet+=v;log('Tarik '+jt(v)+' dari bank.');render()}},{r:'P',l:'Rampok bank',e:{w:12,heat:40},p:.4,need:{anak:5},fail:{heat:40,anak:-3},cd:10,ok:'Perampokan sukses! Kota gempar.',no:'Gagal! Polisi mengepung, tiga anak buahmu tertangkap.'},
  {r:'M',l:'Rekening atas nama sopir',fn(){const v=S.wallet;S.bank+=v;S.wallet=0;S.flags.nominee=1;log('Uang '+jt(v)+' masuk rekening sopirmu. Semoga dia setia.')}},{r:'G',l:'Pinjam bank daerah',e:{kas:15,heat:5},cd:8,ok:'Pemkot berutang ke bank. Tagihannya urusan Bupati berikutnya.'}],
 pabrik:[{r:'P',l:'Provokasi buruh',e:{w:1.5,unemp:.3,appr:-1.5,heat:4},cd:3,ok:'Buruh {n} mogok. Kamu dibayar pesaingnya.'},{r:'M',l:'Pasok "keamanan" pabrik',e:{heat:3},inc:.6,owns:1,ok:'{n} kini membayarmu untuk "keamanan".'},
  {r:'G',l:'Izin ekspansi',e:{unemp:-1.5,kas:3,w:2,heat:6},cd:5,ok:'{n} menambah lini produksi. Ada gratifikasi di amplop cokelat.'},{r:'A',l:'Patroli kawasan industri',e:{prestasi:2},ok:'Kawasan {n} aman terkendali.'}],
 mess:[{r:'P',l:'Rekrut buruh di-PHK',e:{anak:2,w:-.4},ok:'Dua buruh yang di-PHK bergabung denganmu.'},{r:'G',l:'Perbaiki mess',e:{kas:-2,appr:1},cd:4,ok:'Atap mess yang bocor akhirnya diperbaiki.'}],
 terminal:[{r:'P',l:'Kuasai wilayah',e:{heat:6},need:{anak:3},owns:1,inc:.45,ok:'Kamu kuasai {n}. Setoran harian mulai masuk.'},{r:'A',l:'Razia angkot',e:{w:.8,heat:4,prestasi:1},ok:'Razia surat-surat angkot. Banyak yang "damai".'},
  {r:'G',l:'Tertibkan terminal',e:{kas:-2,appr:1.5},cd:4,ok:'Calo diusir dari {n}. Untuk seminggu.'},{r:'M',l:'Kirim barang lewat bus',e:{w:2,heat:4},cd:2,ok:'Paket "oleh-oleh" berangkat dari {n}.'}],
 gudang:[{r:'M',l:'Simpan barang selundupan',e:{w:2.5,heat:6},cd:2,ok:'Satu kontainer barang tanpa cukai masuk {n}.'},{r:'A',l:'Geledah gudang',e:{prestasi:6,dendam:10},p:.6,cd:3,ok:'Kamu temukan barang selundupan di {n}!',no:'Gudang kosong. Ada yang membocorkan razia.'},
  {r:'P',l:'Jaga gudang',e:{w:.7},ok:'Kamu jaga {n} semalaman. Tidak bertanya isinya.'}],
 masjid:[{r:'all',l:'Silaturahmi tokoh agama',e:{appr:.8,heat:-3},cd:2,ok:'Kamu sowan ke pengurus {n}.'},{r:'all',l:'Beri sumbangan',e:{w:-1,appr:1.5,heat:-4},cd:3,ok:'Namamu diumumkan sebagai penyumbang di {n}.'}],
 sekolah:[{r:'G',l:'Program beasiswa',e:{kas:-3,appr:2},cd:4,ok:'Beasiswa diumumkan di {n}.'},{r:'all',l:'Sumbang buku',e:{w:-.5,appr:.5},ok:'Perpustakaan {n} dapat buku baru.'}],
 tpu:[{r:'M',l:'Kubur masalah',e:{w:-1,heat:-12},cd:3,ok:'Ada liang lahat baru tanpa nisan di {n}.'},{r:'all',l:'Ziarah',e:{dendam:-3},ok:'Kamu berdoa di makam keluarga.'}],
 galian:[{r:'M',l:'Ambil setoran galian',e:{w:2,heat:4},ok:'Truk pasir setor ke anak buahmu.'},{r:'G',l:'Cabut izin galian',e:{appr:2,dendam:12},cd:6,ok:'Izin {n} dicabut. Keluarga Wiranata murka.',fn(){S.mafiaRel-=20}},
  {r:'A',l:'Beking galian',e:{heat:6},cd:4,ok:'Kamu jadi beking {n}.',fn(){S.beking=Math.min(4,S.beking+1)}}],
 show:[{r:'M',l:'Cuci uang',fn(){if(S.wallet<1)return;const v=S.wallet;S.bank+=v*.9;S.wallet=0;log('Uang '+jt(v*.9)+' "dicuci" lewat penjualan mobil fiktif.')}},{r:'P',l:'Jual mobil curian',e:{w:2,heat:6},p:.7,fail:{heat:12},cd:3,ok:'Mobil "bodong" laku di {n}.',no:'Pembelinya ternyata polisi menyamar!'}],
 warnet:[{r:'all',l:'Sewa buzzer',e:{w:-2,appr:3,heat:-4},cd:2,ok:'Tagar pendukungmu trending sehari.'},{r:'PM',l:'Sebar hoaks soal saingan',e:{w:-.5,dendam:4},cd:2,ok:'Akun anonim menyebar aib sainganmu.',fn(){S.mafiaRel-=3}},
  {r:'G',l:'Serang oposisi',e:{w:-1,appr:2,heat:3},cd:3,ok:'Buzzer menyerang fraksi oposisi DPRD.'}],
 ormas:[{r:'P',l:'Gabung ormas',e:{anak:3,heat:2},cd:6,ok:'Kamu dapat seragam ormas dan tiga "saudara" baru.'},{r:'G',l:'Rangkul ormas',e:{w:-2,appr:2},cd:4,ok:'Ormas Garda Kampung dapat dana hibah.'},
  {r:'M',l:'Bayar ormas jaga lokasi',e:{w:-1.5,heat:-6},cd:3,ok:'Ormas menjaga lokasi bisnismu dari "gangguan".'}],
 spbu:[{r:'M',l:'Main solar subsidi',e:{w:-4,heat:8},owns:1,inc:.8,ok:'Jatah solar subsidi di {n} kini dialihkan lewat jalurmu.'},{r:'G',l:'Naikkan harga BBM daerah',e:{kas:8,appr:-5,unemp:1},cd:8,ok:'Harga BBM naik. Ojol dan nelayan mengeluh.'},
  {r:'P',l:'Jadi pengecer bensin',e:{w:.5},ok:'Botol-botol bensin eceran laku di pinggir jalan.'}],
 dinas:[{r:'PM',l:'Kirim hadiah ke penghuni',e:{w:-2,heat:-10},cd:3,ok:'Parsel mewah sampai di {n}. Diterima.'},{r:'all',l:'Intai penghuni',e:{w:-.5,tip:3},cd:2,ok:'Kamu catat siapa saja tamu {n} minggu ini.'}],
 park:[{r:'G',l:'Gelar acara rakyat',e:{kas:-3,appr:3},cd:4,ok:'Panggung dangdut di alun-alun. Warga senang.'},{r:'P',l:'Kumpulkan massa',e:{w:1.2,appr:-2,heat:6},need:{anak:4},cd:3,ok:'Massa bayaranmu memenuhi alun-alun.'},
  {r:'all',l:'Dengar gosip',e:{tip:1},ok:'Di bangku taman, orang-orang membicarakan proyek jalan yang mangkrak.'}],
 constr:[{r:'G',l:'Mark-up proyek',e:{kas:-6,w:4,heat:10},cd:3,ok:'Anggaran {n} "disesuaikan".'},{r:'P',l:'Jadi mandor siluman',e:{w:1},ok:'Kamu tarik "uang keamanan" dari kontraktor.'}]
};
BA.ikan=BA.pasar.concat([{r:'M',l:'Selundupkan lewat perahu',e:{w:2.5,heat:6},cd:2,ok:'Perahu nelayan membawa "ikan" yang tidak bisa dimakan.'}]);
BA.loak=BA.pasar.concat([{r:'PM',l:'Jual barang curian',e:{w:1.5,heat:3},ok:'Penadah di {n} beli barangmu.'}]);
BA.ojek=[BA.terminal[0],{r:'A',l:'Tertibkan ojek',e:{prestasi:2,appr:-.5},ok:'Kamu tengahi bentrok ojol dan ojek pangkalan.'}];
BA.sawah=[{r:'P',l:'Palak hasil panen',e:{w:.7,heat:3,appr:-.4},ok:'Petani di {n} menyerahkan sebagian panennya.'},{r:'M',l:'Rampas lahan',e:{w:-4,heat:8,appr:-2},owns:1,inc:.6,ok:'{n} kini atas nama perusahaanmu. Petaninya jadi buruh tani.'},
  {r:'G',l:'Subsidi pupuk',e:{kas:-3,appr:2.5,unemp:-.3},cd:4,ok:'Pupuk bersubsidi dibagikan ke {n}.'},{r:'A',l:'Kawal panen',e:{prestasi:2},ok:'Panen di {n} aman dari maling.'},{r:'all',l:'Beli hasil panen',e:{w:-.2,appr:.2},ok:'Kamu borong beras langsung dari petani.'}];
BA.ladang=BA.sawah;
BA.umkm=[{r:'P',l:'Minta uang keamanan',e:{w:.5,heat:3,appr:-.3},ok:'Pemilik {n} membayar "uang keamanan".'},{r:'all',l:'Belanja',e:{w:-.1,appr:.1},ok:'Kamu belanja di {n}.'},
  {r:'G',l:'Beri modal KUR',e:{kas:-2,appr:1.5,unemp:-.3},cd:4,ok:'{n} dapat pinjaman KUR. Usahanya makin ramai.'},{r:'M',l:'Tawarkan pinjaman',e:{w:-1.5},inc:.25,cd:3,ok:'Pemilik {n} kini berutang padamu.'},
  {r:'A',l:'Razia izin usaha',e:{w:.4,heat:3,prestasi:1},ok:'{n} "diselesaikan di tempat".'}];
BA.cafeS=BA.cafe;BA.kuliner=BA.pkl;BA.kost=BA.men;BA.mini=[{r:'all',l:'Belanja di minimarket',e:{w:-.1},ok:'Kamu belanja kopi sachet, rokok, dan pulsa di {n}.'},{r:'P',l:'Rampok minimarket',s:'Malam lebih sepi',e:{w:3,heat:15},p:.6,fail:{heat:20,anak:-1},need:{anak:1},cd:4,ok:'Kasir {n} menyerahkan isi laci. CCTV-nya ternyata rusak.',no:'Gagal! Kasir menekan tombol darurat, polisi dari Polres datang dalam semenit.'},{r:'P',l:'Minta uang keamanan',e:{w:.6,heat:3},cd:2,ok:'Manajer {n} bayar "uang keamanan" bulanan.'},{r:'A',l:'Patroli malam',e:{prestasi:1,appr:.2},cd:2,ok:'Kamu patroli di depan {n}. Preman yang nongkrong bubar.'},{r:'M',l:'Titip setoran lewat mesin ATM',e:{w:-2,heat:2},inc:.3,cd:4,ok:'ATM di {n} kini jadi jalur setoran rutin.'},{r:'G',l:'Tarik pajak & izin',e:{kas:2,appr:-.2},cd:3,ok:'Izin usaha {n} diperpanjang. Pajak masuk kas.'}];BA.parkM=BA.parkir;
BA.gadai=[{r:'all',l:'Gadaikan perhiasan',s:'+Rp 2 jt · tebus Rp 2,4 jt dalam 7 hari',e:{w:2},cd:3,fn(b){if(S.myGadai){S.wallet-=2;log('Gadaianmu yang lama belum ditebus.');return}S.myGadai={due:S.day+7,v:2.4};log('Perhiasanmu digadai di '+b.name+'. Tebus sebelum H'+S.myGadai.due+'.')}},
  {r:'all',l:'Tebus gadai',fn(b){const g=S.myGadai;if(!g){log('Kamu tidak punya gadaian.');return}if(S.wallet<g.v){log('Dompet kurang untuk menebus.');return}S.wallet-=g.v;S.myGadai=null;log('Perhiasanmu ditebus kembali.','ok')}},
  {r:'all',l:'Cek barang gadaian warga',fn(b){log(GADAI.length?'Gadaian berjalan: '+GADAI.map(g=>g.b.name+' ('+jt(g.v)+', H'+g.due+')').join(' · '):'Belum ada gadaian warga yang berjalan.');const sg=B.filter(q=>q.status==='Disegel');if(sg.length)log('Aset disegel: '+sg.map(q=>q.name).join(', '))}},
  {r:'G',l:'Lelang aset sitaan',s:'Kas +2 · segel dicopot',e:{kas:2,appr:-.3},cd:2,fn(b){const x=B.find(q=>q.status==='Disegel');if(!x){S.kas-=2;log('Belum ada aset yang disegel.');return}x.status='Legal';x.owner='Pengusaha';unseal(x);log(x.name+' dilelang Pegadaian. Pemilik barunya pengusaha kota.')}},
  {r:'M',l:'Borong barang lelang',e:{w:-2},inc:.2,cd:3,ok:'Orangmu memborong barang lelang di {n}. Dijual lagi di Pasar Loak.'},
  {r:'P',l:'Minta uang keamanan',e:{w:.5,heat:3},cd:2,ok:'Satpam {n} pura-pura tidak lihat. Amplop berpindah tangan.'},
  {r:'A',l:'Beking juru taksir',e:{w:.8,heat:4},cd:3,ok:'Juru taksir {n} kini rutin setor ke kamu.'}];
BA.garasi=[{r:'P',l:'Minta uang jaga malam',e:{w:.3,heat:2},ok:'Penjaga {n} membayar "uang jaga".'},{r:'G',l:'Servis armada',e:{kas:-2,appr:.3},cd:3,ok:'Armada di {n} diservis. Mesin halus lagi.'}];
const PUINGB=(kind,name,e,msg)=>({r:'G',l:name,e,cd:1,fn(b){const nm=name.replace(/^Bangun /,'');rebuild(b,kind,nm+' '+(b.name.replace(/^Puing /,'')));b.owner=b.own0=OWN[kind]||'Pemerintah';b.shops=null;if(kind==='ruko')rebuild(b,'ruko');log(msg.replace('{n}',b.name),'ok')}});
BA.puing=[{r:'all',l:'Lihat puing',e:{},ok:'Bau asap masih tercium di {n}.'},PUINGB('park','Bangun Taman Kota',{kas:-8,appr:1.5},'Lahan bekas kebakaran jadi {n}. Warga senang ada ruang hijau.'),PUINGB('men','Bangun Rumah Warga',{kas:-10,appr:1,unemp:-.2},'Rumah baru berdiri: {n}.'),
  PUINGB('ruko','Bangun Ruko Baru',{kas:-12,appr:.5,unemp:-.4},'{n} dibuka. Unit-unitnya siap disewa.'),PUINGB('gov','Bangun Kantor Dinas',{kas:-10,appr:.5},'Kantor baru diresmikan: {n}.'),PUINGB('parkir','Jadikan Lahan Parkir',{kas:-3,appr:.2},'{n} resmi dibuka. Tukang parkir langsung berjaga.')];BA.kafetaria=BA.cafe;BA.pijat=[{r:'all',l:'Pijat refleksi',e:{w:-.1,dendam:-2},ok:'Badan enteng lagi. Mbok Sri tahu titik pegal semua orang di kota.'},{r:'P',l:'Tarik setoran',e:{w:.4,heat:2},cd:2,ok:'Tempat pijat setor "uang keamanan". Lampunya tetap kerlap-kerlip.'},{r:'A',l:'Razia izin usaha',e:{w:.4,heat:3,appr:-.3},cd:3,ok:'Razia izin. Pemiliknya menyelipkan amplop di bawah handuk.'},{r:'M',l:'Jadikan tempat transaksi',e:{w:1.5,heat:4},cd:4,ok:'Bilik paling ujung jadi tempat serah terima. Pijatnya tetap jalan.'}];BA.futsal=[{r:'all',l:'Main futsal',e:{w:-.2},ok:'Main futsal sore-sore. Skor tipis, gengsi tebal.'},{r:'G',l:'Gelar turnamen antar-RT',e:{kas:-2,appr:2.5,unemp:-.2},cd:4,ok:'Turnamen futsal antar-RT ramai. Spanduk wajah Bupati di pinggir lapangan.'},{r:'M',l:'Atur taruhan pertandingan',e:{w:2.5,heat:5},cd:3,ok:'Bandar taruhan beroperasi di tribun. Uang mengalir diam-diam.'},{r:'P',l:'Rekrut pemuda nongkrong',e:{w:-.3,heat:1},cd:3,ok:'Pemuda yang nongkrong di lapangan jadi kenalan baru. Siapa tahu berguna.'}];BA.deret=BA.men;BA.umkmP=BA.umkm;
BA.padel=[{r:'all',l:'Main padel',e:{w:-.3},ok:'Satu set padel. Keringetan, tapi kenal orang baru.'},{r:'G',l:'Padel bareng pengusaha',e:{appr:-.5,dendam:-2},cd:3,ok:'Main padel dengan bos PT Sinar Jaya. Obrolan proyek di sela-sela set.'},
  {r:'M',l:'Lobi pejabat di lapangan',e:{w:-1,heat:-3},cd:3,ok:'Kalah tipis dengan sengaja. Pejabatnya senang, urusanmu dimudahkan.'},{r:'A',l:'Main sambil cari info',e:{prestasi:1},ok:'Di bangku cadangan, kamu dengar gosip soal gudang pelabuhan.'}];
BA.parkir=[{r:'P',l:'Jaga parkir liar',e:{w:.3,heat:1},ok:'Peluit siap. Dua ribu per motor, lima ribu per mobil.'},{r:'G',l:'Resmikan retribusi parkir',e:{kas:1,appr:-.3},cd:3,ok:'Karcis parkir resmi dicetak. Tukang parkir liar menggerutu.'}];
BA.billboard=[{r:'G',l:'Pasang baliho pencitraan',s:'Kepuasan naik',e:{kas:-2,appr:2.5},cd:3,ok:'Baliho wajah Bupati terpasang: "Kerja Nyata untuk Rakyat".',fn(b){b.setAd('KERJA NYATA','untuk Rakyat Tanjung Sari','#c2412f','#fff')}},
  {r:'M',l:'Iklan bisnis kedok',s:'Cuci citra bisnis keluarga',e:{w:-1,heat:-4},cd:3,ok:'Baliho "Wiranata Group" naik. Warga mengira itu perusahaan bersih.',fn(b){b.setAd('WIRANATA GROUP','Membangun Tanjung Sari','#1d1b1a','#e3b23c')}},
  {r:'P',l:'Coret-coret baliho',e:{heat:2,dendam:2},ok:'Baliho di {n} dicoret. Pesannya jelas: wilayah ini ada yang pegang.',fn(b){b.setAd('#@!%','WILAYAH KAMI','#5d5a55','#ff4f4f')}},
  {r:'A',l:'Turunkan baliho liar',e:{prestasi:2},ok:'Baliho tanpa izin diturunkan.',fn(b){b.setAd('DISEWAKAN','Hubungi 0812-xxxx','#f6f4ef','#2b2420')}}];
BA.syahbandar=[{r:'G',l:'Ekspor hasil bumi (kapal tanker berangkat)',s:'Kas +8, lapangan kerja',e:{kas:8,appr:1,unemp:-.4},cd:4,ok:'Kapal tanker berangkat membawa hasil bumi Tanjung Sari.',fn(){voyage('ekspor')}},
  {r:'G',l:'Impor beras & BBM',s:'Harga turun, rakyat senang',e:{kas:-5,appr:2.5},cd:4,ok:'Kapal tanker berangkat menjemput beras & BBM impor.',fn(){voyage('impor')}},
  {r:'M',l:'Titip barang selundupan di tanker',e:{w:5,heat:10},cd:5,ok:'Kontainer "kosong" ikut naik ke kapal. Syahbandar pura-pura tidak lihat.',fn(){voyage('selundup')}},
  {r:'A',l:'Periksa muatan kapal',e:{prestasi:4,dendam:4},cd:3,ok:'Kamu periksa manifes kapal. Ada beberapa kontainer tanpa dokumen.'},{r:'P',l:'Palak buruh pelabuhan',e:{w:1,heat:4},cd:2,ok:'Buruh bongkar muat setor "uang rokok".'}];
BA.gerbang=[{r:'G',l:'Tarik retribusi truk masuk',e:{kas:3,appr:-.5},cd:3,ok:'Retribusi gerbang kota masuk kas daerah.'},{r:'G',l:'Undang investor dari luar kota',e:{kas:-3,unemp:-.6,appr:1},cd:5,ok:'Rombongan investor masuk lewat gerbang kota.'},
  {r:'P',l:'Pungli truk dari luar kota',e:{w:1.5,heat:5},cd:2,ok:'Sopir truk "nyumbang" di gerbang. Tidak ada kuitansi.'},{r:'M',l:'Loloskan truk barang gelap',e:{w:4,heat:9},cd:4,ok:'Truk tanpa muatan resmi masuk kota lewat jalur belakang gerbang.'},
  {r:'A',l:'Razia kendaraan masuk',e:{prestasi:3,dendam:3},cd:3,ok:'Razia di gerbang kota. Beberapa truk ditahan.'}];
BA.sewaBoat=[{r:'all',l:'Sewa speed boat keliling',e:{w:-.5},ok:'Kamu menyewa speed boat untuk keliling laut.',fn(b){rideBoat(b)}},{r:'P',l:'Palak penyewaan',e:{w:.6,heat:3},ok:'Pemilik {n} menyetor "uang keamanan".'},
  {r:'M',l:'Pakai boat untuk selundupan',e:{w:3,heat:8},cd:4,ok:'Speed boat sewaan membawa "barang" dari kapal di tengah laut.'},{r:'G',l:'Promosi wisata bahari',e:{kas:-2,appr:1.5,unemp:-.3},cd:4,ok:'Wisata speed boat Tanjung Sari viral di medsos.'}];
BA.pkl=[{r:'P',l:'Tarik setoran',e:{w:.3,heat:2,appr:-.2},ok:'Pedagang di {n} setor "uang keamanan".'},{r:'all',l:'Jajan',e:{w:-.05,dendam:-1},ok:'Enak juga jajanan di {n}.'},
  {r:'G',l:'Tertibkan PKL',e:{appr:-1,unemp:.2},cd:3,ok:'Satpol PP menertibkan {n}. Pedagangnya pindah sebentar.'},{r:'A',l:'Minta "uang rokok"',e:{w:.3,heat:3},ok:'Pedagang {n} memberi "uang rokok".'},{r:'M',l:'Tawarkan pinjaman modal',e:{w:-1},inc:.15,cd:3,ok:'Pedagang {n} kini berutang padamu.'}];
BA.cafeP=BA.cafe.concat([{r:'all',l:'Nongkrong sampai pagi',e:{w:-.2,tip:2,dendam:-2},ok:'Ngopi di {n} sambil dengar obrolan nelayan dan pelaut.'}]);
BA.kandang=[{r:'P',l:'Curi ternak',e:{w:1.5,heat:7},p:.7,fail:{heat:10},cd:3,ok:'Seekor ternak dari {n} hilang malam itu.',no:'Ketahuan warga! Kamu dikejar sampai jalan raya.'},{r:'M',l:'Kuasai bisnis ternak',e:{w:-5,heat:5},owns:1,inc:.7,ok:'Distribusi daging dari {n} kini lewat jalurmu.'},
  {r:'G',l:'Vaksin ternak gratis',e:{kas:-2,appr:1.5},cd:4,ok:'Dinas Peternakan memvaksin hewan di {n}.'},{r:'A',l:'Tangkap maling ternak',e:{prestasi:4,dendam:3},cd:2,ok:'Komplotan maling ternak di sekitar {n} kamu ringkus.'},{r:'all',l:'Beli telur & susu',e:{w:-.15},ok:'Segar dari {n}.'}];
BA.karaoke=BA.club;BA.cafeK=BA.club;BA.rss=BA.rs.filter(a=>a.l!=='Korupsi alkes');BA.gereja=BA.masjid;
const SUB=b=>b.kind==='deret'&&b.v==='ruko'?'ruko':b.kind!=='gov'?b.kind:/DPRD/.test(b.name)?'dprd':/Dinas/.test(b.name)?'dinasK':/Satpol/.test(b.name)?'satpol':/Kelurahan/.test(b.name)?'kel':/Kejaksaan|Pengadilan/.test(b.name)?'hukum':/Koran/.test(b.name)?'koran':/Serikat/.test(b.name)?'serikat':'kel';
const bcd={};
/* aksi utama tiap peran sekarang muncul di gedung yang cocok (bar bawah dihapus) */
const MAINAT={palak:['pasar','ikan','terminal'],rekrut:['ormas','warnet','kum'],bos:['elit'],judi:['gudang','loak','karaoke'],setor:['polres','pos'],singkir:['gudang','ormas'],cuci:['bank'],pilkada:['kantor'],kapolres:['polres'],
  patroli:['polres','pos'],gerebek:['polres'],setoran:['polres','pos'],beking:['polres'],pangkat:['polres'],hire:['kantor','dinas'],markup:['dinas','kantor'],aspal:['dinas'],buzzer:['warnet']};
function mainActs(b){const r=S.role;if(!r||!ACTIONS[r])return[];const k=SUB(b);return ACTIONS[r].filter(A=>{const at=MAINAT[A.id];if(!at||!(at.includes(k)||at.includes(b.kind)))return false;
    if(A.id==='bos')return typeof bossesInit==='function'&&bossesInit().some(x=>x.b===b);return true}).map(A=>({r:RL[r],l:A.l,main:1,note:typeof A.s==='function'?A.s():A.s,cd:-1,
    can:()=>A.id!=='hire'&&usedToday(A.id)?'Besok lagi':(A.can?A.can():true),fn(){if(A.id!=='hire')S.used[A.id]=S.day;A.go();S.heat=clamp(S.heat,0,100);render()}}))}
function actsFor(b){return mainActs(b).concat(actsFor0(b))}
function actsFor0(b){const r=RL[S.role];return(BA[SUB(b)]||[]).filter(a=>a.r==='all'||a.r.includes(r)).filter(a=>!(a.owns&&b.owner==='Kamu')&&!(a.buy&&b.owner==='Kamu')).concat(S.role==='mafia'&&BURNK.includes(b.kind)&&b.owner!=='Kamu'?[BURNA]:[])}

/* ---------- PANEL (bangunan & orang) ---------- */
const panel=$('#panel');let selB=null,selA=null;
function openPanel(b){if(selA&&selA.hold===1)selA.hold=0;selA=null;selB=b;ring.position.set(b.x,.2,b.z);const s=Math.max(b.w,b.d)*.72;ring.scale.set(s,s,1);ring.visible=true;renderPanel()}
function openPerson(a){if(selA&&selA.hold===1)selA.hold=0;selB=null;selA=a;if(a.kind!=='p'){cam.follow=a.o;cam.dist=Math.min(cam.dist,38);camVeh=a.o}else if(!a.hold&&!a.follow)a.hold=1;ring.scale.set(.6,.6,1);ring.visible=true;renderPanel()}
let camVeh=null;function closePanel(){if(camVeh&&cam.follow===camVeh)cam.follow=me.o||null;camVeh=null;if(selA&&selA.hold===1)selA.hold=0;selA=null;selB=null;ring.visible=false;panel.classList.remove('show')}
const btn=(i,l,s,ok,why)=>`<button type="button" data-i="${i}" ${ok?'':'disabled'} class="opt"><b>${l}</b><small>${ok?s:why+(s?' · '+s:'')}</small></button>`;
function renderPanel(){
 if(selA)return renderPerson();const b=selB;if(!b)return;const st=b.status==='Abu'?'Abu-abu':b.status;let html='';
 if(!S.role)html='<span class="sub">Pilih peran dulu untuk bertindak.</span>';
 else{const L=actsFor(b);html=L.map((a,i)=>{const k=b.id+':'+a.l,cd=bcd[k]!==undefined&&S.day-bcd[k]<(a.cd||1),c0=a.can?a.can():true,c=c0===true?afford(a.e,a.need):c0;
   return btn(i,a.l,desc(a.e,a),c===true&&!cd,cd?'Besok lagi':c)}).join('')||'<span class="sub">Belum ada aksi untuk peranmu di sini.</span>'}
 panel.innerHTML=`<button class="x" type="button" id="px" aria-label="Tutup">✕</button><h2>${b.name}</h2>
  <div class="kv"><span>Pemilik</span><b>${b.owner==='Kamu'?'Kamu ★':b.owner}</b><span>Status</span><span><i class="pill st-${b.status}">${st}</i></span>${b.inc&&b.owner==='Kamu'?`<span>Hasil</span><b>+${fmt(b.inc*(b.split||1))} jt/hari${b.partner?' (30% ke '+b.partner+')':''}</b>`:''}${b.tag&&INFO[b.tag]?`<span>Catatan</span><span>${INFO[b.tag]}</span>`:''}</div>
  <div class="acts">${html}</div>`;
 panel.classList.add('show');$('#px').onclick=closePanel;
 panel.querySelectorAll('[data-i]').forEach(x=>x.onclick=()=>doBuilding(actsFor(b)[+x.dataset.i],b))}
function applyB(a,b){if(!a)return;let ok=true;bcd[b.id+':'+a.l]=S.day;const n=s=>(s||'').replace('{n}',b.name);
 if(a.p&&R()>a.p){apply(a.fail||{});if(a.e&&a.e.w<0)S.wallet+=a.e.w;log(n(a.no||'Gagal.'),'hot');ok=false}
 else{apply(a.e);if(a.owns){b.owner='Kamu';b.inc=a.inc;setMarker(b,true)}else if(a.inc)S.passive=(S.passive||0)+a.inc;if(a.fn)a.fn(b);if(a.ok)log(n(a.ok),a.e&&(a.e.heat>=8||a.e.dendam>=8)?'hot':'')}
 render();renderPanel();try{grafiti();demoCheck()}catch(e){}return ok}

