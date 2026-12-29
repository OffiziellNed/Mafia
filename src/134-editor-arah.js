/* Mafia: Kota Kecil — Editor Peta, alat "11 Arah jalan": tentukan tiap ruas jalan dua arah atau satu arah.
   Klik ruas = pilih; klik lagi ruas yang sama (atau tombol) = ganti: dua arah → satu arah → arah sebaliknya. Ctrl+Z urungkan.
   Data: L.arah["simpulA-simpulB"] = 0 dua arah | 1 a→b | -1 b→a (slot "editorlayout"), diterapkan ke S.oneway (48, 04 owOK) → semua kendaraan ikut.
   Diterapkan sekali per permainan tersimpan (S.arusEd = isi terakhir), sesudah arus bawaan 73b; Tata Kota milik Pemerintah tetap bisa mengubahnya di dalam game.
   Susunan yang membuat ada bagian kota tak terjangkau boleh dibuat sementara (mis. membalik satu putaran), tapi baru ikut tersimpan setelah semuanya tersambung lagi.
   Zebra di ruas satu arah baru hilang setelah Simpan & muat ulang (01z menambah NZE). */
{const kunci=e=>e.a+'-'+e.b,cariE=k=>EDGES.find(e=>kunci(e)===k),nilai=e=>(S.oneway&&S.oneway[e.ix])||0,cap=A=>JSON.stringify(Object.keys(A).sort().map(k=>[k,A[k]]));
const taruh=(e,w)=>{S.oneway=S.oneway||{};if(w)S.oneway[e.ix]=w;else delete S.oneway[e.ix];tkDraw(e.ix);if(e.garis)e.garis.visible=!w};
const segar=()=>{owRefresh();for(const a of agents)if(a.kind!=='p'&&a.e&&!owSah(a.e,a.dir)){owFix(a);if(a.st==='out')placeNow(a)}};
/* ---------- penerapan ---------- */
const terap=A=>{const lama=Object.assign({},S.oneway||{});for(const k in A){const e=cariE(k);if(e&&!e.out)taruh(e,A[k])}
  if(!tkConnected()){S.oneway=lama;tkDrawAll();for(const e of EDGES)if(e.garis)e.garis.visible=!nilai(e);console.warn('[arah editor] dilewati: ada bagian kota yang tidak terjangkau')}segar()};
const isiL=()=>(window.EDHOOK&&EDHOOK.L.arah)||(typeof EDL!=='undefined'&&EDL.arah)||{};
{const l0=loadGame;loadGame=function(){const d=saveInfo();if(d&&d.S&&!d.S.arusEd)S.arusEd='';return l0.apply(this,arguments)}}
{let err=0;tween(1e12,()=>{if(err||window.EDITOR_ON)return;try{for(const t of['arusPolres','arusPantai','arusAlun','arusDprd','arusS1','arusN1'])if(!S[t])return;const A=isiL(),c=cap(A);if((S.arusEd||'[]')===c)return;S.arusEd=c;terap(A)}catch(e){err=1;console.warn('[arah editor]',e)}})}
/* ---------- alat editor ---------- */
const H=window.EDHOOK;if(!H)console.warn('[arah editor] EDHOOK tidak ada');else{const L=H.L,cvs=(typeof cv!=='undefined'&&cv)||document.querySelector('canvas'),ubah=new Set();let aktif=false,pil=null,sah=null,konfirm=0;
const mata=(e,w)=>{const A=ND[e.a],Bn=ND[e.b],x=(Bn[0]-A[0])*w,z=(Bn[1]-A[1])*w;return Math.abs(x)>Math.abs(z)?(x>0?'timur':'barat'):(z>0?'selatan':'utara')},teks=e=>{const w=nilai(e);return w?'satu arah ke '+mata(e,w):'dua arah'};
const P=H.panel(),box=document.createElement('div');box.id='edAr';box.style.display='none';
box.innerHTML='<div class="act" style="margin-top:4px"><button id="edA0">⇅ Dua arah</button><button id="edA1">↑ Satu arah</button><button id="edA2">⇄ Balik</button></div><div class="act"><button id="edAs" class="pri">💾 Simpan & muat ulang</button></div>';P.insertBefore(box,P.querySelector('#edSel'));
const tombol=()=>{const w=pil?nilai(pil):null;box.querySelector('#edA0').classList.toggle('on',w===0);box.querySelector('#edA1').classList.toggle('on',!!w)};
const info=()=>{tombol();H.sel((pil?'Jalan '+Math.round(pil.len)+' m: '+teks(pil)+'. Klik lagi untuk ganti.':'Klik jalan untuk memilih. Panah putih = satu arah, tanpa panah = dua arah.')+(ubah.size?' ⚠ Ada bagian kota yang terkunci: ubah juga jalan lain, atau Ctrl+Z.':''))};
/* simpan ke L.arah hanya bila seluruh kota tetap tersambung */
const periksa=()=>{if(!tkConnected())return false;for(const k of ubah){const e=cariE(k);if(e)L.arah[k]=nilai(e)}ubah.clear();sah=Object.assign({},S.oneway);S.arusEd=cap(L.arah);H.dirty();segar();return true};
const atur=(e,w,urung)=>{const w0=nilai(e);if(w===w0)return;if(!sah)sah=Object.assign({},S.oneway||{});taruh(e,w);ubah.add(kunci(e));if(!urung)H.pushU({t:'fn',fn:()=>atur(e,w0,1)});
  const ok=periksa();pil=e;tkHighlight(e);info();H.msg(ok?'Jalan ini sekarang '+teks(e)+'.':'⚠ Belum disimpan: dengan arah ini ada bagian kota yang tidak bisa dijangkau atau ditinggalkan kendaraan.')};
const daur=e=>{const w=nilai(e);atur(e,w===0?1:w===1?-1:0)};
const pilih=e=>{pil=e;tkHighlight(e);info()};
box.querySelector('#edA0').onclick=()=>pil?atur(pil,0):H.msg('Klik jalannya dulu');box.querySelector('#edA1').onclick=()=>pil?nilai(pil)||atur(pil,1):H.msg('Klik jalannya dulu');box.querySelector('#edA2').onclick=()=>pil?atur(pil,-(nilai(pil)||-1)):H.msg('Klik jalannya dulu');
box.querySelector('#edAs').onclick=()=>{if(ubah.size){H.msg('Masih ada bagian kota yang terkunci. Betulkan dulu atau Ctrl+Z.');return}if(!konfirm){konfirm=1;setTimeout(()=>konfirm=0,4000);H.msg('Game dimuat ulang: progres main yang belum disimpan hilang. Klik lagi untuk lanjut.');return}if(H.save())setTimeout(()=>location.reload(),200)};
/* menutup editor saat masih ada yang terkunci: kembali ke susunan sah terakhir */
const batal=()=>{if(!ubah.size||!sah)return;for(const k of ubah){const e=cariE(k);if(e)taruh(e,sah[e.ix]||0)}ubah.clear();segar()};
window.EDA={info,tunda:()=>ubah.size,tool:t=>{aktif=t==='arah';box.style.display=aktif?'block':'none';if(!aktif){pil=null;tkHighlight(null)}else info()},toggle:v=>{if(!v){batal();pil=null;aktif=false;tkHighlight(null)}}};
cvs.addEventListener('pointerdown',ev=>{if(!aktif||!H.on||ev.button!==0||ev.shiftKey)return;const g=groundAt(ev.clientX,ev.clientY);if(!g)return;const n=nearestOnEdge(g.x,g.z);ev.stopImmediatePropagation();ev.preventDefault();
  if(!n.e||n.d2>(n.e.out?9:4.8)){H.msg('Klik tepat di badan jalan. Jalan yang baru digambar harus Simpan & muat ulang dulu.');return}if(n.e.out){H.msg('Jalan luar kota tidak bisa diubah arahnya');return}
  if(pil===n.e)daur(n.e);else pilih(n.e)},true)}}
