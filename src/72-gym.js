/* Mafia: Kota Kecil — Gym Gerbang Utara (model/gym.glb: papan "GYM" + logo dumbel).
   Letak: samping kanan SPBU Gerbang Utara (kanan = dilihat dari jalan, sumbu +X lokal SPBU), di lahan bekas Gudang Pelabuhan A.
   Dibuat di file terakhir, bukan di daftar 03, supaya nomor urut bangunan lama di save tidak bergeser; B0 (12-simpan) ikut dicatat
   supaya pemilik/status gym ikut tersimpan seperti bangunan bawaan.
   Malam: kaca etalase menyala hangat, ikut kecerahan lampu jalan (POOLM.opacity, 11 dayNight). */
const GYM={nama:'Gym Gerbang Utara',b:null,kaca:null};
{const sp=named['SPBU Gerbang Utara'];
  if(sp&&!named[GYM.nama])try{
    const f=sp.ry||0,c=Math.cos(f),s=Math.sin(f),W=5.5,D=5.5,L=(lx,lz)=>[sp.x+c*lx+s*lz,sp.z-s*lx+c*lz];
    let pos=null;
    /* cari dari yang paling dekat SPBU, muka gym sejajar muka SPBU (mundur sedikit kalau mepet jalan) */
    for(let lx=sp.w/2+.7+W/2;lx<=sp.w/2+3+W/2&&!pos;lx+=.25)for(const dz of[0,-.25,-.5,-.75,-1]){
      const[x,z]=L(lx,sp.d/2-D/2+dz),R=mkRect(x,z,W+.6,D+.6,f);
      if(RECTS.some(o=>overlap(R,o))||corners(R).some(p=>gd(RG,p[0],p[1],4)<1.9))continue;pos=[x,z];break}
    if(!pos)console.warn('[gym] lahan di samping SPBU tidak muat');
    else{
      const b=addBuilding('gym',GYM.nama,pos[0],pos[1],W,D,f,'Pengusaha');GYM.b=b;b.tag='umkm';
      if(typeof B0!=='undefined')B0[B.indexOf(b)]={kind:b.kind,name:b.name,owner:b.owner,status:b.status};
      /* pohon bawaan yang ketiban tapak gym dicabut (pohon ditanam di 03 sebelum gym ada) */
      const ks=new Set();for(const r of TREES)if(!r.dead&&dRect(b.R,r.x,r.z)<1.1){r.dead=1;ks.add(r.k)}ks.forEach(k=>treeChunk(k));
      /* model GLB (pola sama dengan 54-bangunan-glb) */
      const KACA='#a9cbe0',C={f:'model/gym.glb',lebar:W,nyala:/neon|lamp/,warna:{GYM_glass:KACA}};
      const x=new XMLHttpRequest();x.open('GET',C.f);x.responseType='arraybuffer';
      x.onload=()=>{if(!x.response||!x.response.byteLength||(x.status&&x.status!==200)){console.warn('[gym] glb tidak terbaca',x.status);return}
        try{new THREE.GLTFLoader().parse(x.response,'',gl=>{try{glbBangunan(b,gl.scene||gl.scenes[0],C);
          /* kaca: bahan sendiri (bukan M() bersama) supaya bisa menyala malam tanpa ikut mengubah bangunan lain */
          const m0=M(KACA),k=m0.clone();k.userData={};GYM.kaca=k;b.glb.traverse(o=>{if(o.isMesh&&o.material===m0){o.material=k;o.userData.keep=1}});
          if(typeof frontOf==='function')b.door=frontOf(b,0,.4)}catch(e){console.warn('[gym] glb',e)}},e=>console.warn('[gym] glb',e))}catch(e){console.warn('[gym] glb',e)}};
      x.onerror=()=>console.warn('[gym] glb gagal dibaca');x.send();
      /* properti yang bisa dinego Mafia + pengunjung (pagi & sore paling ramai) */
      if(typeof PROPS!=='undefined')PROPS.push({m:q=>q.kind==='gym',p:450,inc:5,l:'gym',nm:'Coach Bima'});
      if(typeof visLoop==='function')visLoop(b,{spots:doorSpots(4),every:[2,6],max:()=>inH(6,9)||inH(16,20)?7:3,when:()=>inH(5.5,22),until:()=>!inH(5.5,22.2),inside:1,R:18,
        say:()=>['Leg day, jangan kabur!','Satu set lagi, Bro','Habis ini minum protein','Spot gue dong','Pagi-pagi udah ngangkat besi']})}
  }catch(e){console.warn('[gym]',e)}}
/* malam: kaca etalase menyala hangat (emisi mengikuti kecerahan lampu jalan) */
{const dn0=dayNight,EM=new THREE.Color('#ffcf7a');dayNight=function(){const r=dn0.apply(this,arguments);
  try{if(GYM.kaca){const o=typeof POOLM!=='undefined'?Math.min(1,POOLM.opacity*1.4):0;GYM.kaca.emissive.copy(EM).multiplyScalar(o*.75)}}catch(e){}return r}}
