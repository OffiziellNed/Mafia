/* Mafia: Kota Kecil — Ned: satu tokoh khusus yang keliling kota terus (jaket hijau zaitun, topi, kumis-jenggot).
   Model: Meshy "Urban Ranger" → D:\MAFIA\_kerja-rig\warga\ned_*.blend (prep.py 9 rb → fit.py → bind.py → jadi.py → export.py),
   kerangka PlayerRig 19 tulang sama dengan NPC lain → model/ned.glb.
   Ned = pejalan kaki biasa (agents, kind 'p') tanpa rumah, jadi tidak pernah pulang; dicek tiap 5 dtk dan dibuat ulang bila hilang
   (mis. setelah muat simpanan). */
KG.T.ned={f:'model/ned.glb',tinggi:1.04,lenganTurun:.3,lari:0,amp:1};
kgMuat('ned');
function nedAda(){return agents.find(a=>a&&a.ned&&a.o&&a.o.parent)}
function nedBuat(){const a=spawnOne('p');const o=a.o,U=o.userData;U.female=false;U.ned=1;a.ned=1;
  a.home=false;a.st='out';a.id.nama='Ned';a.id.job='Pengembara';a.id.umur=38;a.id.secret=null;
  kgNpcGanti(o,'ned');return a}
{let last=-99;tween(1e12,()=>{if(T-last<5)return;last=T;try{if(!nedAda())nedBuat()}catch(e){console.warn('ned',e)}})}
