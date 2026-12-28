/* Mafia: Kota Kecil — 00-pembuka.js : layar pembuka (#pembuka di index.html) yang menutup kota sampai SEMUA model & tekstur baru terpasang,
   supaya bangunan/kendaraan versi lama tidak pernah kelihatan saat game dimulai. Harus dimuat tepat setelah three.min.js.
   Yang ditunggu: skrip selesai, semua berkas model/ & tex/ terbaca dan terpasang, lalu ±3,4 detik waktu game untuk perapian yang memakai wait() (pembersihan tanaman, dst.).
   Selama tertutup kota tidak digambar (lebih cepat). Kalau ada berkas yang macet >25 dtk, layar tetap dibuka. */
const PEMBUKA={tutup:true,gambar:false,total:0,beres:0,sisa:0,t0:Date.now(),tMaju:Date.now(),T0:null,muat:false};
{const P=PEMBUKA,el=document.getElementById('pembuka'),bar=document.getElementById('pembukaBar'),tx=document.getElementById('pembukaTx');
const tambah=()=>{P.total++;P.sisa++;P.T0=null},kurang=()=>{P.beres++;P.sisa--;P.tMaju=Date.now()};
/* berkas model lewat XMLHttpRequest; loadend datang setelah onload, jadi parse() sudah terhitung */
if(typeof XMLHttpRequest!=='undefined'&&XMLHttpRequest.prototype.addEventListener){const X=XMLHttpRequest.prototype,o0=X.open,s0=X.send;
 X.open=function(m,u){this._pb=P.tutup&&/^(model|tex)\//.test(String(u));return o0.apply(this,arguments)};
 X.send=function(){if(this._pb){this._pb=false;tambah();this.addEventListener('loadend',kurang,{once:true})}return s0.apply(this,arguments)}}
/* penguraian GLB (tidak langsung selesai) */
{let G;const bungkus=K=>{const p0=K.prototype.parse;K.prototype.parse=function(d,path,ok,gagal){if(!P.tutup)return p0.apply(this,arguments);tambah();let n=0;const sudah=()=>{if(!n++)kurang()};
  try{return p0.call(this,d,path,function(){try{ok&&ok.apply(this,arguments)}finally{sudah()}},function(){try{gagal&&gagal.apply(this,arguments)}finally{sudah()}})}catch(e){sudah();throw e}};return K};
 if(THREE.GLTFLoader)G=bungkus(THREE.GLTFLoader);
 Object.defineProperty(THREE,'GLTFLoader',{configurable:true,enumerable:true,get:()=>G,set:K=>{G=bungkus(K)}})}
/* tekstur (TextureLoader memakai manajer bawaan) */
{const D=THREE.DefaultLoadingManager,a0=D.itemStart,b0=D.itemEnd,H=new Map();D.itemStart=function(u){if(P.tutup){H.set(u,(H.get(u)||0)+1);tambah()}return a0.apply(this,arguments)};
 D.itemEnd=function(u){const n=H.get(u);if(n){n>1?H.set(u,n-1):H.delete(u);kurang()}return b0.apply(this,arguments)}}
/* tombol keyboard tidak boleh menekan menu yang masih tertutup */
const tahan=e=>{if(P.tutup&&!/^F\d+$/.test(e.key||'')){e.preventDefault();e.stopImmediatePropagation()}};addEventListener('keydown',tahan,true);
addEventListener('load',()=>{P.muat=true;P.tMaju=Date.now()});
let pasangGambar=0,persen=0,sel=0;
const buka=sebab=>{if(!P.tutup)return;P.tutup=false;P.gambar=true;removeEventListener('keydown',tahan,true);clearInterval(sel);if(bar)bar.style.width='100%';
 if(el){el.style.opacity='0';el.style.pointerEvents='none';setTimeout(()=>el.remove(),600)}
 console.warn('[pembuka] '+sebab+': '+P.beres+'/'+P.total+' berkas, sisa '+P.sisa+', '+((Date.now()-P.t0)/1000).toFixed(1)+' dtk')};
const cek=()=>{if(!P.tutup)return;
 if(!pasangGambar&&typeof renderer!=='undefined'&&typeof scene!=='undefined'&&typeof camera!=='undefined'){pasangGambar=1;const r0=renderer.render;renderer.render=function(s,c){if(P.tutup&&!P.gambar&&s===scene)return;return r0.apply(this,arguments)}}
 const skrip=P.muat?1:Math.min(1,document.scripts.length/P.nSkrip),k=P.muat?.3+.65*(P.total?P.beres/P.total:1):.3*skrip;persen=Math.max(persen,k*100);if(bar)bar.style.width=persen.toFixed(0)+'%';
 if(tx)tx.textContent=!P.muat?'Membangun kota…':P.sisa>0?'Memasang model terbaru…':'Merapikan kota…';
 if(!P.muat)return;const macet=Date.now()-P.tMaju>25000;
 if(P.sisa>0&&!macet)return;
 if(P.T0===null){P.T0=T;P.nR=0}
 if(T-P.T0<3.4&&!macet)return;
 /* gambar beberapa kali di balik layar supaya bahan & tekstur sudah siap di kartu grafis */
 P.gambar=true;if(++P.nR>8)buka(macet?'DIBUKA PAKSA':'siap')};
P.nSkrip=150;sel=setInterval(()=>{try{cek()}catch(e){console.warn('[pembuka]',e);buka('galat')}},100)}
