/* Mafia: Kota Kecil — NPC warga acak (model lama prosedural: pedagang, pemain bola, penonton, pejalan, dll.) diganti model GLB.
   Hanya orang yang BELUM punya model GLB (kgNpc kosong): polisi, preman, kurir, ibu hijab, dst. tidak diubah; pekerjaan (identity → kgDariJob)
   tetap boleh menimpa pilihan ini. Pemain, anak-anak (skala kecil / userData.anak) tidak diubah.
   Model (sumber Meshy, D:\MAFIA\_kerja-rig\warga: prep.py 9 rb → fit.py → bind.py → jadi.py (lengan turun 20°) → export.py,
   kerangka PlayerRig 19 tulang sama dengan NPC lain; titik sendi di warga\titik.json):
     warga1  cowok kaos oranye, topi hitam, celana pendek krem
     warga2  cowok kaos hijau zaitun, celana pendek gelap
   MENAMBAH VARIASI: rig model baru dengan alur yang sama → model/warga-<nama>.glb, lalu tambahkan ke WARGA.pria / WARGA.wanita di bawah.
   WARGA.wanita masih kosong → NPC perempuan tetap model lama sampai model cewek ditambahkan. */
const WARGA={pria:['warga1','warga2'],wanita:['ibu']};/* belum ada model cewek lain: memakai ibu hijab warna acak */
Object.assign(KG.T,{
  warga1:{f:'model/warga-cowok1.glb',tinggi:1.03,lenganTurun:.3,lari:0,amp:1},
  warga2:{f:'model/warga-cowok2.glb',tinggi:1.03,lenganTurun:.3,lari:0,amp:1}
});
/* lebih banyak model GLB aktif di dekat kamera (tubuh lama disembunyikan → beban hampir sama) */
KG.maks=Math.max(KG.maks||30,40);
function wargaPilih(o){if(!o||!o.userData||!o.userData.limbs)return;const U=o.userData;
  if(U.kgNpc||U.anak||U.kgPemain||(typeof me!=='undefined'&&me&&me.o===o))return;if(o.scale.x<.9)return;
  const L=U.female?WARGA.wanita:WARGA.pria;if(!L.length)return;kgNpcGanti(o,L[Math.floor(Math.random()*L.length)])}
/* orang baru: diputuskan setelah pembuatnya selesai (skala anak, pemain, seragam sudah terpasang) */
{const p0=person;person=function(){const g=p0.apply(this,arguments);try{Promise.resolve().then(()=>{try{wargaPilih(g)}catch(e){}})}catch(e){}return g}}
/* orang yang sudah ada sebelum file ini dimuat */
world.traverse(o=>{try{wargaPilih(o)}catch(e){}});
for(const k in WARGA)for(const n of WARGA[k])if(n!=='ibu')kgMuat(n);/* ibu sudah dimuat 55 */
