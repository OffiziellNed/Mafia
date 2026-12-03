/* Mafia: Kota Kecil — Hadiah dari bos mafia yang baik.
   Setelah 5–7 kerjaan Preman sukses untuk bos yang sama, bos memberi cuma-cuma (pilih satu):
   kuasai 1 pasar, 1 rumah biasa, usaha speed boat, atau usaha pecel lele.
   Hadiah hanya berlaku selama bos pemberinya masih bebas: kalau dia ditangkap polisi (atau tewas), hadiahnya lepas. */
const GIFTK=[
  {k:'pasar',l:'Kuasai 1 pasar',m:b=>['pasar','ikan','loak'].includes(b.kind)},
  {k:'rumah',l:'1 rumah biasa',m:b=>b.kind==='men'||b.kind==='kum'},
  {k:'boat',l:'Usaha speed boat',m:b=>b.kind==='sewaBoat'},
  {k:'lele',l:'Usaha pecel lele',m:b=>b.kind==='kuliner'}];
function giftPool(g){const bossHome=new Set((BOSSES||[]).map(x=>x.b));return B.filter(b=>g.m(b)&&b.owner!=='Kamu'&&!bossHome.has(b)&&!(S.hSeal&&S.hSeal[b.id]))}
function giftCount(bs){S.bossJob=S.bossJob||{};const c=S.bossJob[bs.nm]=S.bossJob[bs.nm]||{n:0,need:5+Math.floor(R()*3),given:0};return c}
function giftModal(bs){const opts=GIFTK.map(g=>({g,b:giftPool(g)[0]})).filter(o=>o.b);if(!opts.length){log(bs.nm+' mau memberimu hadiah, tapi tidak ada properti yang bisa dia serahkan sekarang.');return}
  const c=giftCount(bs);c.given=1;
  showModal(`<h2>Hadiah dari ${bs.nm}</h2><p>"Kamu sudah ${c.n} kali kerja beres untuk ${bs.fam}. Keluarga ini tidak lupa sama orang setia. Pilih satu, gratis."</p>
   <p class="sub">Hadiah ini berlaku selama ${bs.nm} masih bebas. Kalau dia ditangkap polisi atau tewas, properti ini lepas darimu.</p>
   <div class="opts">${opts.map((o,i)=>{const P=propOf(o.b);return`<button class="opt" type="button" data-g="${i}"><b>${o.g.l}: ${o.b.name}</b><small>Senilai ${jt(P.p)} · +${jt(P.inc)}/hari</small></button>`}).join('')}</div>`,
  ()=>mbox.querySelectorAll('[data-g]').forEach(x=>x.onclick=()=>{hideModal();const o=opts[+x.dataset.g],b=o.b,P=propOf(b);
    b.owner='Kamu';b.bought=1;b.inc=P.inc;b.split=1;b.partner=null;setMarker(b,true);S.gifts=(S.gifts||[]).concat([{id:b.id,boss:bs.nm,fam:bs.fam}]);
    log(bs.nm+' menyerahkan '+b.name+' kepadamu. Gratis, atas nama '+bs.fam+'. Pemasukan '+jt(P.inc)+'/hari.','ok');
    bubble(b.g,'Hadiah Bos!',2.5,'ok',b.top+.6);toast('🎁','Hadiah dari '+bs.nm,b.name+' kini milikmu.');render()}))}
/* hitung kerjaan sukses per bos (kerjaan sukses = bos membayar bagianmu) */
{const r0=report;report=function(pay,txt,cb){const bs=CURB||bossesInit()[0];return r0.call(this,pay,txt,function(){
  try{if(pay>0&&bs&&!bs.out&&S.role==='preman'){const c=giftCount(bs);c.n++;if(!c.given&&c.n>=c.need)wait(1.5,()=>{if(!bs.out)giftModal(bs)})}}catch(e){console.error(e)}
  return cb&&cb.apply(this,arguments)})}}
/* bos ditangkap (atau tewas): hadiahnya lepas, hitungan kerjaan untuknya hangus */
function giftRevoke(bs,how){const nm=bs.nm;const mine=(S.gifts||[]).filter(g=>g.boss===nm);S.gifts=(S.gifts||[]).filter(g=>g.boss!==nm);if(S.bossJob)delete S.bossJob[nm];
  mine.forEach(g=>{const b=B.find(x=>x.id===g.id);if(!b||b.owner!=='Kamu')return;b.owner=b.own0;b.bought=0;b.inc=0;setMarker(b,false);
    log(nm+' '+(how||'ditangkap')+'. '+b.name+' pemberiannya diambil kembali oleh orang-orang '+g.fam+'.','hot')});
  if(mine.length){toast('📉','Hadiah bos lepas',nm+' '+(how||'ditangkap')+'. Properti pemberiannya bukan milikmu lagi.');render()}}
{const a0=arrestBoss;arrestBoss=function(bs){const live=bs&&!bs.out;const r=a0.apply(this,arguments);if(live)try{giftRevoke(bs,'ditangkap polisi')}catch(e){console.error(e)}return r}}
/* catatan di panel properti hadiah */
{const a0=actsFor0;actsFor0=function(b){const L=a0(b),g=b.owner==='Kamu'&&(S.gifts||[]).find(q=>q.id===b.id);if(!g)return L;
  return[{r:'all',l:'Hadiah dari '+g.boss,note:'Berlaku selama '+g.boss+' ('+g.fam+') masih bebas',cd:-1,can:()=>'Hadiah bos',fn(){}}].concat(L)}}
