/* Mafia: Kota Kecil — jalan tambahan dari Editor Peta (alat "9 Jalan", lihat 56-editor-jalan.js).
   Dimuat SEBELUM 02-peta.js. 02-peta memanggil jalanEditorTambah(ND,ED,NZP) tepat sebelum EDGES dibangun, jadi jalan baru
   ikut semua sistem jalan: aspal bertekstur (35-aspal), trotoar, marka, simpang + sudut bulat, zebra, jembatan, rute mobil/warga/pemain,
   dan bangunan/pohon acak menghindarinya.
   Data (slot save "editorlayout", kunci "roads"): [{p:[[x,z],...], a:ujung, b:ujung}, ...] berurutan.
     ujung = {n:"NAMA_SIMPUL"} simpul lama | {s:1} menempel di tengah ruas (ruas dipecah, simpul baru) | {j:1} menyambung ujung jalan baru lain.
   Simpul baru diberi nama "J<x*10>_<z*10>" dari koordinatnya, jadi ujung-ujung yang berimpit otomatis jadi satu simpang.
   Ruas jalan luar kota (ke X1) dan bundaran tidak boleh dipecah (editor sudah mencegah; di sini dilewati). */
window.JALAN_ED=(()=>{try{const D=window.desktop,j=D&&D.load?D.load('editorlayout'):localStorage.getItem('mkk_editorlayout'),o=j?JSON.parse(j):null;
  return o&&Array.isArray(o.roads)?o.roads.filter(r=>r&&Array.isArray(r.p)&&r.p.length>=2):[]}catch(e){return[]}})();
function jalanNamaSimpul(x,z){return'J'+Math.round(x*10)+'_'+Math.round(z*10)}
/* arah jalan dari alat "11 Arah jalan" (134): ruas yang dijadikan satu arah tidak punya zebra cross, seperti ruas satu arah lain */
window.ARAH_ED=Object.assign({},typeof PETA_BAKU!=='undefined'&&PETA_BAKU.arah||{},(()=>{try{const D=window.desktop,j=D&&D.load?D.load('editorlayout'):localStorage.getItem('mkk_editorlayout'),o=j?JSON.parse(j):null;return o&&o.arah&&typeof o.arah==='object'?o.arah:{}}catch(e){return{}}})());
function jalanEditorTambah(ND,ED,NZP){for(const k in window.ARAH_ED)if(window.ARAH_ED[k])for(const n of k.split('-'))NZE.add(k+'@'+n);
  const R=window.JALAN_ED||[];if(!R.length)return;let n=0;
  const curve=e=>crSample([ND[e[0]],...e[2],ND[e[1]]],.5);
  const bolehPecah=e=>e[1]!=='X1'&&e[0]!=='X1'&&!(/^R[NESW]$/.test(e[0])&&/^R[NESW]$/.test(e[1]));
  const near=(x,z,lim)=>{for(const k in ND){const p=ND[k];if(Array.isArray(p)&&Math.hypot(p[0]-x,p[1]-z)<lim)return k}return null};
  const pecah=(x,z)=>{let best=null;ED.forEach((e,i)=>{if(!bolehPecah(e))return;const c=curve(e);c.forEach((p,k)=>{const d=Math.hypot(p[0]-x,p[1]-z);if(!best||d<best.d)best={d,i,k,c}})});
    if(!best||best.d>3)return null;const{i,k,c}=best,e=ED[i];
    if(k<4)return e[0];if(k>c.length-5)return e[1];/* terlalu dekat simpang lama: pakai simpang itu */
    const P=c[k],J=jalanNamaSimpul(P[0],P[1]);if(ND[J])return J;ND[J]=[P[0],P[1]];
    const pilih=(a,b)=>{const o=[];for(let q=a;q<b;q+=6)o.push(c[q]);return o};/* titik kontrol tiap ±3 satuan menjaga bentuk lengkung */
    const mA=pilih(3,k-2),mB=pilih(k+3,c.length-3);
    ED[i]=[e[0],J,mA,e[3]];ED.push([J,e[1],mB,e[3]]);
    if(NZP&&NZP.has(e[0]+'-'+e[1])){NZP.add(e[0]+'-'+J);NZP.add(J+'-'+e[1])}return J};
  const ujung=(ref,p)=>{ref=ref||{};if(ref.n&&Array.isArray(ND[ref.n]))return ref.n;
    const J=jalanNamaSimpul(p[0],p[1]);if(ND[J])return J;
    const dk=near(p[0],p[1],1.2);if(dk)return dk;
    const s=pecah(p[0],p[1]);if(s)return s;
    return null};/* ujung tidak nyambung ke mana pun (mis. jalan tempelannya sudah dihapus): jalan dilewati, jangan bikin jalan buntu */
  for(const r of R){try{const A=ujung(r.a,r.p[0]),B=ujung(r.b,r.p[r.p.length-1]);if(!A||!B||A===B){console.warn('jalan editor: dilewati, ujung tidak nyambung',r.p[0],r.p[r.p.length-1]);continue}
    if(ED.some(e=>(e[0]===A&&e[1]===B)||(e[0]===B&&e[1]===A)))continue;/* ruas kembar */
    ED.push([A,B,r.p.slice(1,-1).map(q=>[+q[0],+q[1]]),0]);n++}catch(e){console.warn('jalan editor',e)}}
  if(n)console.log('jalan editor: +'+n+' ruas')}
