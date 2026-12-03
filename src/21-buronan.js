/* Mafia: Kota Kecil — Rumah milik pemain bisa disewa buronan mafia untuk sembunyi.
   Sewa normal: rumah biasa Rp 2,5 jt/hari, rumah elit Rp 10,5 jt/hari (lihat PROPS di 10-kriminal.js).
   Buronan dalam kota: Rp 6 jt / Rp 25 jt per hari. Luar kota: Rp 9 jt / Rp 35 jt per hari. Lama sembunyi 3–7 hari.
   Tiap hari game ada peluang polisi mengendus (naik kalau Heat tinggi, rumah elit setengahnya).
   Ketahuan: digerebek, buronan ditangkap, Heat +25, rumah disegel 10 hari tanpa pemasukan. */
const HIDR={rumah:{dalam:6,luar:9},'rumah elit':{dalam:25,luar:35}};
const HIDN={dalam:['Bang Tigor, anak buah Keluarga Wiranata','Kribo, kurir judi pelabuhan','Mas Anto, tukang tagih bos galian','Codet, penjaga gudang selundupan','Om Rusli, bandar togel Pasar Loak'],
  luar:['Bos judi online dari Surabaya','Bandar sabu dari Medan','Koh Ahong, penyelundup dari Batam','Bang Jago, eksekutor dari Makassar','Pak Haji Somad, buronan korupsi Jakarta']};
const hidB=id=>B.find(b=>b.id===id);
const hidKind=b=>{const P=typeof propOf==='function'&&propOf(b);return P&&HIDR[P.l]?P.l:null};
const hidNormal=b=>(propOf(b)||{inc:0}).inc;
function hidFree(){const busy=new Set((S.hid||[]).map(h=>h.id));const seal=S.hSeal||{};return B.filter(b=>b.owner==='Kamu'&&hidKind(b)&&!busy.has(b.id)&&!seal[b.id])}
/* satu hari game berlalu */
function hidDay(){const day=S.cal||1;S.hid=S.hid||[];S.hSeal=S.hSeal||{};
  for(const id in S.hSeal){const b=hidB(+id);if(day>=S.hSeal[id]){delete S.hSeal[id];if(b&&b.owner==='Kamu'){b.inc=hidNormal(b);log('Segel polisi di '+b.name+' dicopot. Rumahmu bisa disewakan lagi.','ok')}}}
  S.hid=S.hid.filter(h=>{const b=hidB(h.id);if(!b||b.owner!=='Kamu'){if(b)b.inc=hidNormal(b);return false}
    if(h.det&&R()<.5)log('Ada orang asing berjaket kulit mondar-mandir di dekat '+b.name+'. Detektif?','hot');
    const p=(.04+S.heat*.0025+(h.det?.12:0))*(hidKind(b)==='rumah elit'?.5:1);
    if(R()<p){hidRaid(b,h);return false}
    if(day>=h.until){b.inc=hidNormal(b);log(h.nm+' keluar diam-diam dari '+b.name+' subuh tadi. Urusannya beres, sewanya lunas.','ok');return false}
    return true});
  if(S.hOffer&&S.hOffer.exp<day)S.hOffer=null;
  const free=hidFree();if(!S.hOffer&&free.length&&R()<.4){const b=rpB(free),asal=R()<.55?'dalam':'luar',k=hidKind(b);
    S.hOffer={id:b.id,nm:rpB(HIDN[asal]),asal,rate:HIDR[k][asal],days:3+Math.floor(R()*5),exp:day+1};
    toast('🕶️','Buronan cari tempat sembunyi',S.hOffer.nm+' mau numpang di '+b.name+' · '+jt(S.hOffer.rate)+'/hari','Lihat',hidModal)}}
function hidRaid(b,h){S.heat=clamp(S.heat+25,0,100);S.hSeal[b.id]=(S.cal||1)+10;b.inc=0;
  const st=named['Polres Tanjung Sari'];if(st&&typeof callVehicle==='function')callVehicle('polisi',b.x,b.z,st,()=>bubble(b.g,'GEREBEK!',3,'bad',b.top+.6));
  log('Polisi menggerebek '+b.name+'. '+h.nm+' ditangkap di kamar belakang. Rumahmu disegel 10 hari, namamu masuk berkas penyidik.','hot');
  toast('🚨','Rumahmu digerebek',h.nm+' ditangkap. Heat +25, rumah disegel 10 hari.');render()}
function hidAccept(){const o=S.hOffer,b=o&&hidB(o.id);S.hOffer=null;if(!b||b.owner!=='Kamu'||S.hSeal&&S.hSeal[b.id])return;
  const det=o.asal==='luar'&&R()<.35;S.hid=S.hid||[];S.hid.push({id:b.id,nm:o.nm,asal:o.asal,rate:o.rate,until:(S.cal||1)+o.days,det});b.inc=o.rate;
  log(o.nm+' masuk ke '+b.name+' lewat pintu belakang. Sewa '+jt(o.rate)+'/hari selama '+o.days+' hari.','hot');render();if(selB===b)renderPanel()}
function hidReject(){const o=S.hOffer;S.hOffer=null;if(o)log('Kamu menolak '+o.nm+'. Dia cari tempat lain.');if(selB)renderPanel()}
function hidModal(){const o=S.hOffer,b=o&&hidB(o.id);if(!b)return;const k=hidKind(b),p=Math.round((.04+S.heat*.0025)*(k==='rumah elit'?.5:1)*100);
  showModal(`<h2>Buronan minta tempat sembunyi</h2><p><b>${o.nm}</b> (buronan ${o.asal==='luar'?'luar kota':'dalam kota'}) mau sembunyi di <b>${b.name}</b> selama <b>${o.days} hari</b>.</p>
   <p>Sewa <b>${jt(o.rate)}/hari</b>, bukan ${jt(hidNormal(b))} seperti biasa. Peluang polisi mengendus sekitar <b>${p}% per hari</b>${o.asal==='luar'?', bisa lebih kalau dia dibuntuti detektif':''}.<br>Kalau ketahuan: buronan ditangkap, Heat +25, rumah disegel 10 hari tanpa pemasukan.</p>
   <div class="opts"><button class="opt" type="button" id="hA"><b>Terima</b><small>+${jt(o.rate)}/hari · ${o.days} hari</small></button><button type="button" id="hT">Tolak</button></div>`,
  ()=>{$('#hA').onclick=()=>{hideModal();hidAccept()};$('#hT').onclick=()=>{hideModal();hidReject()}})}
/* jalan tiap ganti hari game (bersamaan dengan pembayaran pendapatan harian) */
{const p0=payDay;payDay=function(){const c0=S.payCal;const r=p0.apply(this,arguments);if(c0&&S.payCal>c0){try{for(let i=c0;i<S.payCal;i++)hidDay()}catch(e){console.error(e)}}return r}}
/* status di panel rumah */
{const a0=actsFor0;actsFor0=function(b){const L=a0(b);if(b.owner!=='Kamu'||!hidKind(b))return L;const day=S.cal||1,x=[];
  const sl=S.hSeal&&S.hSeal[b.id],h=(S.hid||[]).find(q=>q.id===b.id),o=S.hOffer&&S.hOffer.id===b.id?S.hOffer:null;
  if(sl)x.push({r:'all',l:'Disegel polisi',note:'Tanpa pemasukan sampai '+tglT(sl),cd:-1,can:()=>'Disegel',fn(){}});
  else if(h)x.push({r:'all',l:'Menampung buronan',note:h.nm+' · '+jt(h.rate)+'/hari · sampai '+tglT(h.until)+(h.det?' · ada yang membuntuti':''),cd:-1,can:()=>'Sedang dipakai',fn(){}});
  else if(o)x.push({r:'all',l:'Tawaran buronan: '+o.nm,note:jt(o.rate)+'/hari · '+o.days+' hari',cd:-1,fn(){hidModal()}});
  else x.push({r:'all',l:'Rumah aman buronan',note:'Tawaran dari buronan masuk acak tiap hari game',cd:-1,can:()=>'Belum ada tawaran',fn(){}});
  return x.concat(L)}}
