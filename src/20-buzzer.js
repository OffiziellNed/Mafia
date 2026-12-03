/* Mafia: Kota Kecil — Markas Buzzer: dibeli lewat nego (lihat PROPS di 10-kriminal.js), +3 jt/hari,
   order acak Rp 15–60 jt (kampanye pilkada, serang lawan, cuci nama, tagar trending di ponsel).
   Terlalu sering menyerang → polisi siber menggerebek (UU ITE). */
const buzB=()=>B.find(b=>b.kind==='warnet');
const buzMine=()=>{const b=buzB();return b&&b.owner==='Kamu'};
const BUZJ={
  pilkada:{n:'Kampanye pilkada',who:['Tim sukses calon bupati nomor 2','Partai Bintang Rakyat','Relawan "Tanjung Baru"'],tag:['PilihNomor2','TanjungBaru','PemimpinMerakyat'],sent:.8,about:'pemerintah',
    txt:['Cuma dia yang beneran turun ke kampung 🙏 #{t}','Udah lihat programnya? Masuk akal semua 💪 #{t}','Emak-emak sepakat, ini pilihan kita 🇮🇩 #{t}']},
  serang:{n:'Serang lawan',who:['Pengusaha ruko saingan','Fraksi oposisi DPRD','Orang suruhan Keluarga Wiranata'],tag:['BongkarBorok','UsutTuntas','JanganPilihDia'],sent:-.8,about:'pemerintah',atk:1,
    txt:['Ternyata selama ini begini kelakuannya 😡 #{t}','Thread: dosa-dosa yang disembunyikan selama ini 🧵 #{t}','Rakyat jangan mau dibodohi lagi! #{t}']},
  cuci:{n:'Cuci nama',who:['Kepala dinas yang kena isu','Kontraktor proyek jalan','Anggota dewan yang dilaporkan'],tag:['FitnahKeji','OrangBaik','StopHoaks'],sent:.6,
    txt:['Kenal beliau dari kecil, orangnya baik banget 🙏 #{t}','Berita kemarin itu hoaks, sudah diklarifikasi #{t}','Jangan mudah percaya akun anonim gaes #{t}']},
  tagar:{n:'Tagar trending',who:['Brand kopi kekinian','Promotor konser dangdut','Bisnis kosmetik online'],tag:['NgopiDiTanjung','DangdutPantai','GlowingTanjung'],sent:.5,
    txt:['Wajib coba sih ini 🔥 #{t}','Siapa yang udah? Spill pendapatnya #{t}','Tanjung Sari lagi rame banget soal ini 😍 #{t}']}};
const rpB=a=>a[Math.floor(Math.random()*a.length)];
/* order baru tiap hari ekonomi (peluang 40%), maks 3 menunggu, kedaluwarsa 3 hari */
function buzDay(){const b=buzB();if(!b)return;
  if(S.buzSeal&&S.day>=S.buzSeal){S.buzSeal=0;if(b.owner==='Kamu'){b.inc=3;log('Segel polisi di '+b.name+' dicopot. Markas buzzer-mu jalan lagi.','ok')}}
  S.buzAtk=Math.max(0,(S.buzAtk||0)*.85);
  S.buzOrd=(S.buzOrd||[]).filter(o=>o.until>=S.day);
  if(b.owner!=='Kamu'||S.buzSeal||S.buzOrd.length>=3||R()>.4)return;
  const k=rpB(Object.keys(BUZJ)),J=BUZJ[k],o={k,who:rpB(J.who),tag:rpB(J.tag),pay:15+Math.round(R()*45),until:S.day+3};S.buzOrd.push(o);
  toast('📱','Order buzzer masuk',J.n+' dari '+o.who+' · '+jt(o.pay),'Lihat',()=>{if(typeof openPanel==='function')openPanel(b)})}
function buzRun(o){const b=buzB(),J=BUZJ[o.k];S.buzOrd=(S.buzOrd||[]).filter(x=>x!==o);S.wallet+=o.pay;
  const acc=SACC.filter(a=>a.k==='buzzer').concat(SACC.filter(a=>a.k==='anak muda'));const n=4+Math.floor(R()*4);
  for(let i=0;i<n;i++)wait(1+i*(2+R()*3),()=>spost(rpB(acc),rpB(J.txt).replace('{t}',o.tag),{topic:o.k==='pilkada'||o.k==='serang'?'kebijakan':'umum',about:J.about||null,sent:J.sent,heat:1.4,boost:1.8,tags:[o.tag]}));
  SOS.tags[o.tag]=(SOS.tags[o.tag]||0)+8;
  log('Markas buzzer menjalankan order "'+J.n+'" dari '+o.who+'. Tagar #'+o.tag+' mulai naik. Bayaran '+jt(o.pay)+' masuk dompet.',J.atk?'hot':'ok');
  if(J.atk){S.buzAtk=(S.buzAtk||0)+1;S.heat=clamp(S.heat+3,0,100);if(R()<clamp((S.buzAtk-1.5)*.18,0,.8))S.queue.push({d:S.day+1,f(){buzRaid()}})}
  if(o.k==='cuci')S.heat=clamp(S.heat-3,0,100);
  render()}
/* penggerebekan polisi siber: denda, Heat naik, markas disegel 5 hari (tanpa pemasukan) */
function buzRaid(){const b=buzB();if(!b||b.owner!=='Kamu'||S.buzSeal)return;const fine=Math.min(S.wallet+S.bank,40);
  payOut(fine);S.heat=clamp(S.heat+20,0,100);S.buzSeal=S.day+5;S.buzOrd=[];S.buzAtk=0;b.inc=0;
  const st=named['Polres Tanjung Sari'];if(st&&typeof callVehicle==='function')callVehicle('polisi',b.x,b.z,st,()=>bubble(b.g,'POLISI SIBER',3,'bad',b.top+.6));
  log('Polisi siber menggerebek '+b.name+'. Akun-akun buzzer ditutup, komputer disita, kamu dijerat UU ITE. Denda '+jt(fine)+', markas disegel 5 hari.','hot');
  toast('🚨','Markas buzzer digerebek','Terlalu sering menyerang orang. Disegel 5 hari.');render()}
{const t0=tick;tick=function(){const r=t0.apply(this,arguments);try{buzDay()}catch(e){console.error(e)}return r}}
/* aksi khusus pemilik markas buzzer */
{const a0=actsFor0;actsFor0=function(b){const L=a0(b);if(b.kind!=='warnet'||b.owner!=='Kamu')return L;
  if(S.buzSeal)return[{r:'all',l:'Markas disegel polisi',note:'Dibuka lagi '+tglT(S.buzSeal),cd:-1,can:()=>'Disegel',fn(){}}].concat(L);
  const risk=Math.round(clamp(((S.buzAtk||0)-.5)*18,0,80));
  const O=(S.buzOrd||[]).map(o=>({r:'all',l:'Kerjakan: '+BUZJ[o.k].n,note:o.who+' · +'+jt(o.pay)+' · #'+o.tag+' · s/d '+tglT(o.until)+(BUZJ[o.k].atk?' · risiko digerebek '+risk+'%':''),cd:-1,fn(){buzRun(o)}}));
  return O.concat([{r:'all',l:'Cuci namamu sendiri',note:'Buzzer membanjiri berita buruk soal kamu · Heat −10',cd:3,fn(){S.heat=clamp(S.heat-10,0,100);const acc=SACC.filter(a=>a.k==='buzzer');for(let i=0;i<3;i++)wait(1+i*3,()=>spost(rpB(acc),rpB(BUZJ.cuci.txt).replace('{t}','StopHoaks'),{sent:.6,heat:1.2,tags:['StopHoaks']}));log('Buzzer-mu membanjiri sosmed dengan kabar baik. Berita miring soal kamu tenggelam.','ok')}},
    ...(O.length?[]:[{r:'all',l:'Belum ada order',note:'Order masuk acak tiap hari · Rp 15–60 jt',cd:-1,can:()=>'Tunggu telepon klien',fn(){}}])],L)}}
