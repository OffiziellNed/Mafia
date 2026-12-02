/* Mafia: Kota Kecil — Identitas warga */
/* ---------- IDENTITAS WARGA ---------- */
const NL=['Budi','Agus','Joko','Rudi','Dedi','Slamet','Hendra','Bayu','Rizky','Andi','Udin','Teguh','Fajar','Yanto','Komar','Ucok','Bonar','Asep'],NP=['Siti','Sri','Dewi','Rina','Yuni','Nur','Wati','Lestari','Ani','Ratna','Maya','Tini','Butet','Euis'];
const LN=['Saputra','Hidayat','Santoso','Siregar','Nainggolan','Wijaya','Pratama','Kurniawan','Lubis','Simanjuntak','Gultom','Sitorus','Harahap','Setiawan'];
const JL=['Buruh pabrik','Pedagang pasar','Pengangguran','Preman kampung','Nelayan','PNS Pemkot','Mahasiswa','Tukang parkir','Kuli pelabuhan','Satpam'],JP=['Ibu rumah tangga','Pedagang pasar','Buruh pabrik','Pengangguran','Guru honorer','Penjual kue','Mahasiswi','Perawat'];
const TR=['Mata duitan','Setia kawan','Penakut','Nekat','Religius','Suka gosip','Pendendam'];
const SEC=['Punya utang ke rentenir Wiranata.','Sepupunya ajudan Bupati.','Pernah lihat truk selundupan masuk gudang tua jam 2 pagi.','Tahu siapa yang jadi beking karaoke.','Dulu anak buah Bang Jali.','Menyimpan foto Kepala Dinas di club malam.','Diam-diam jadi informan polisi.','Tahu siapa yang membakar Pasar Loak tahun lalu.'];
const GOS=['"Harga cabai naik lagi, Bang."','"Katanya proyek jalan itu cuma diaspal tipis."','"Anak saya belum dapat kerja sejak pabrik PHK."','"Orang-orang Wiranata makin sering nongkrong di pelabuhan."','"Bupati jarang kelihatan, sibuk ke Jakarta katanya."','"Polisi di pos itu bisa diajak damai."'];
const SPECIAL=['Wartawan Kabar Tanjung','Wartawan Kabar Tanjung','Polisi lepas dinas','Polisi lepas dinas','Anak buah Wiranata','Anak buah Wiranata','Anak buah Wiranata','Ajudan Bupati','Penjual koran'];
let spc=0;
function identity(kind,o){const f=o.userData.female;const jobs=kind==='m'?(o.userData.ojol?['Ojol']:o.userData.preman?['Preman kampung']:['Kurir','Pedagang keliling','Pengangguran']):kind==='c'?[o.userData.job]:f?JP:JL;
 let job=spc<SPECIAL.length&&kind==='p'&&R()<.2?SPECIAL[spc++]:R()<S.unemp/100*1.2&&kind==='p'?'Pengangguran':rp(jobs);
 const id={nama:(f?rp(NP):rp(NL))+' '+rp(LN),umur:17+Math.floor(R()*45),job,trait:rp(TR),rel:45+Math.floor(R()*15),duit:Math.round((.1+R()*.8)*10)/10,
  secret:job==='Penjual koran'?'Dialah Si Pembisik. Semua rahasia kota lewat telinganya.':R()<.45?rp(SEC):null,known:0,inf:0,fol:0};
 if(job==='Ajudan Bupati')id.secret='Pegang jadwal harian Bupati, termasuk rute pulangnya.';return id}
const PACT=[
 {r:'all',l:'Ajak ngobrol',s:'Hubungan +3',go(a,p){p.rel+=3;if(p.secret&&p.rel>=60&&!p.known){p.known=1;S.tip=Math.max(S.tip,3);log(p.nama+' berbisik: '+p.secret,'ok')}else log(p.nama+': '+rp(GOS))}},
 {r:'all',l:'Kasih uang',s:'−Rp 0,3 jt · hubungan naik',c:()=>S.wallet>=.3||'Dompet kurang',go(a,p){S.wallet-=.3;p.rel+=p.trait==='Mata duitan'?22:12;log(p.nama+' menerima uangmu sambil tersenyum.')}},
 {r:'all',l:'Jadikan informan',s:'−Rp 0,5 jt · info rutin',c:(a,p)=>p.inf?'Sudah informanmu':p.rel<55?'Belum cukup dekat (55)':S.wallet<.5?'Dompet kurang':true,go(a,p){S.wallet-=.5;p.inf=1;S.tip=Math.max(S.tip,4);log(p.nama+' sekarang jadi mata-telingamu.','ok')}},
 {r:'PM',l:'Rekrut jadi anak buah',s:'Anak buah +1',c:(a,p)=>p.fol?'Sudah anak buahmu':!/Pengangguran|Preman|parkir|Kuli|Ojol|Kurir|Wiranata/.test(p.job)?'Tidak tertarik':p.rel<(p.job.includes('Wiranata')?70:40)?'Belum percaya padamu':true,
  go(a,p){p.fol=1;S.anak++;if(p.job.includes('Wiranata')){S.dendam+=10;log(p.nama+' membelot dari Keluarga Wiranata ke kamu!','hot')}else{if(p.job==='Pengangguran')S.unempMod-=.05;log(p.nama+' bergabung jadi anak buahmu.','ok')}p.job='Anak buahmu'}},
 {r:'P',l:'Palak',s:'Uang receh · Heat +3',go(a,p){if(p.trait==='Nekat'&&R()<.5){S.dendam+=8;p.rel-=30;log(p.nama+' melawan dan mengancam balik!','hot');return false}const v=Math.min(p.duit,.5);S.wallet+=v;p.duit-=v;p.rel-=20;S.heat+=3;log('Kamu palak '+p.nama+'. Dapat '+jt(v)+'.');return v}},
 {r:'PMA',l:'Ancam',s:'Bisa dapat info, bisa berbalik',go(a,p){p.rel-=25;if(p.trait==='Penakut'||R()<.4){S.tip=Math.max(S.tip,3);log(p.nama+' ketakutan dan membocorkan sesuatu.'+(p.secret?' "'+p.secret+'"':''),'ok');p.known=1;return true}S.dendam+=p.trait==='Pendendam'?14:6;log(p.nama+' diam saja, tapi matanya menyimpan dendam.','hot');return false}},
 {r:'M',l:'Singkirkan',s:'Heat +12 · Dendam +10',go(a,p){const big=/Wartawan|Ajudan|Polisi/.test(p.job);S.heat+=big?25:12;S.dendam+=10;if(big){S.apprMod-=3;log(p.nama+' ('+p.job+') ditemukan tewas. Kota gempar, aparat pusat mulai turun.','hot')}else log(p.nama+' tidak pernah pulang malam itu.','hot');removeAgent(a)}},
 {r:'A',l:'Periksa & tangkap',s:'Kalau benar penjahat: Prestasi +6',go(a,p){if(/Preman|Wiranata|Anak buah/.test(p.job)){S.prestasi+=6;S.dendam+=8;log('Kamu tangkap '+p.nama+' ('+p.job+'). Dibawa ke Rutan.','ok');removeAgent(a);return true}else{S.apprMod-=1;S.heat+=3;p.rel-=30;log('Salah tangkap! '+p.nama+' cuma '+p.job.toLowerCase()+'. Warga merekam videonya.','hot')}}},
 {r:'G',l:'Bagi sembako',s:'−Rp 0,3 jt · Kepuasan naik',c:()=>S.wallet>=.3||'Dompet kurang',go(a,p){S.wallet-=.3;p.rel+=15;S.apprMod+=.4;log(p.nama+' menerima sembako bergambar wajahmu.')}},
 {r:'GM',l:'Jadikan timses',s:'Peluang pilkada naik',c:(a,p)=>p.rel>=60||'Belum cukup dekat (60)',go(a,p){S.suara=(S.suara||0)+2;p.job='Timses';log(p.nama+' siap menggalang suara di kampungnya.','ok')}}];
const pcd={};
function pActs(){const r=RL[S.role];return PACT.filter(x=>x.r==='all'||x.r.includes(r))}
function renderPerson(){const a=selA,p=a.id;const rel=clamp(p.rel,0,100);
 const L=S.role?pActs():[];
 panel.innerHTML=`<button class="x" type="button" id="px" aria-label="Tutup">✕</button><h2>${p.nama}</h2>
 <div class="kv"><span>Umur</span><b>${p.umur} tahun</b><span>Pekerjaan</span><b>${p.job}${p.inf?' · informanmu':''}</b><span>Sifat</span><span>${p.trait}</span>
 <span>Hubungan</span><span><span class="trk" style="display:block;height:9px;border:2px solid var(--line);border-radius:6px;background:#efe6d6;overflow:hidden"><span style="display:block;height:100%;width:${rel}%;background:${rel>=55?'#3f8a5e':rel<35?'#c2412f':'#e3b23c'}"></span></span></span>
 <span>Rahasia</span><span>${p.known&&p.secret?p.secret:p.secret?'Sepertinya dia tahu sesuatu…':'Tidak ada'}</span></div>
 <div class="acts">${S.role?L.map((x,i)=>{const c=x.c?x.c(a,p):true,cd=pcd[p.nama+x.l]===S.day;return btn(i,x.l,x.s,c===true&&!cd,cd?'Besok lagi':c)}).join(''):'<span class="sub">Pilih peran dulu.</span>'}</div>`;
 panel.classList.add('show');$('#px').onclick=closePanel;
 panel.querySelectorAll('[data-i]').forEach(x=>x.onclick=()=>doPerson(a,L[+x.dataset.i]))}
function removeAgent(a){a.dead=1;a.follow=0;if(!a.keepBody)world.remove(a.o);if(selA===a)closePanel();S.queue.push({d:S.day+2,f(){spawnOne(a.kind);log('Seorang pendatang baru tiba di Tanjung Sari.')}})}
for(let i=0;i<60;i++)spawnOne('p');for(let i=0;i<12;i++)spawnOne('m');for(let i=0;i<9;i++)spawnOne('c');
{const V=agents.filter(a=>a.kind!=='p');for(const a of V){for(let k=0;k<40;k++){const[x,z]=posAt(a.e,a.dir,a.s,a.lat);if(!a.e.out&&!V.some(b=>b!==a&&b._p&&Math.hypot(b._p[0]-x,b._p[1]-z)<5)){a._p=[x,z];break}a.e=EDGES[Math.floor(Math.random()*EDGES.length)];a.s=Math.random()*a.e.len}}}
