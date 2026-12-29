/* Mafia: Kota Kecil — jenis kendaraan 'suv': vehicle('suv'), warna acak (VCOLS) atau VCOL. Modelnya (suvCar) ada di 04d-mobil-baru.js.
   Muncul di lalu lintas (acak), parkiran Padel, Sport Center dan Showroom. Di sistem curi: kelas harga 'suv'. */
var suvCar;
/* daftar ke pembuat kendaraan: vehicle('suv') */
{const vf0=vehicle;vehicle=function(type){if(type==='suv')return suvCar(VCOL||rp(VCOLS));return vf0.apply(this,arguments)}}
/* lalu lintas: ±20% mobil yang lahir berupa SUV */
{const mk0=KINDS.c[0];KINDS.c[0]=()=>R()<.2?vehicle('suv'):mk0()}
/* pilihan acak untuk parkiran: sedan / pickup / suv */
const carMix=(pPick=.2,pSuv=.3)=>{const r=Math.random();return r<pSuv?'suv':r<pSuv+pPick?'pickup':'sedan'};
