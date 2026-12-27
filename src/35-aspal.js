/* Tekstur aspal (tarred gravel) untuk semua permukaan jalan.
   Jalan, simpang, fillet, apron garasi, halaman showroom dll. memakai material bersama
   M('#7b766f') / M2('#7b766f'), jadi tekstur dipasang langsung ke material itu lewat shader:
   tanpa mesh/draw call baru, dan jalan yang dibuat belakangan (editor) ikut bertekstur.
   UV diambil dari posisi dunia (x,z) karena geometri jalan (strip) tidak punya UV.
   tex/aspal.jpg sudah dinormalkan (rata-rata ≈ 128), jadi warna dasar #7b766f tetap patokan.

   Zona "jalan tambal-sulam" di blok barat-selatan:
   ruas x=-10 (W2→K2→W5), z=42 (K2→K1), x=4 (K1→P3), z=62 (W5→P3→S2→ sebagian C4-S2).
   Zona digambar sebagai garis tebal di kanvas kecil (mask) lalu di-blur → peralihan pudar ke aspal biasa.
   Tampilan zona = butiran aspal biasa × tex/jalan-zona.jpg: SATU gambar unik (tanpa pengulangan) berisi
   tata letak tiap tambalan (dibuat dari potongan Road005: aspal baru gelap, abu, abu muda, semen retak),
   32 px per satuan, menutup kotak dunia ZB. 128 = netral. Gambar dibuat sekali (skrip bake), bukan acak saat main. */
(function(){
  const COL='#7b766f',
    SKALA=.5,   /* ulangan tekstur aspal biasa per satuan dunia (0.5 = satu ubin tiap 2 satuan) */
    KUAT=.75,   /* kekuatan detail aspal biasa: 0 = polos, 1 = penuh */
    KUAT2=1,    /* kekuatan tata letak tambalan: 0 = aspal biasa, 1 = penuh */
    PUDAR=1.6;  /* panjang peralihan (blur mask, satuan dunia) */
  /* kotak dunia yang ditutup tex/jalan-zona.jpg: x0, z0, lebar, tinggi (harus sama dengan skrip bake) */
  const ZB=[-16,18,58,50];
  /* ruas zona tambal-sulam: [nodeA, nodeB, filter titik opsional] */
  const ZONA=[['W2','K2'],['K2','W5'],['K2','K1'],['K1','P3'],['W5','P3'],['P3','S2'],['C4','S2',p=>p[1]>60&&p[0]<36]];
  /* placeholder abu netral (128 → ×2 = 1) selama gambar belum termuat, supaya jalan tidak hitam */
  const ph=()=>{const t=new THREE.DataTexture(new Uint8Array([128,128,128,255]),1,1,THREE.RGBAFormat);t.needsUpdate=true;return t};
  const U={aspT:{value:ph()},jalT:{value:ph()},jalB:{value:new THREE.Vector4(...ZB)},zonT:{value:null},zonB:{value:new THREE.Vector4()},
    /* basah (123-hujan-pantul): wetK 0..1, rufT = roughness map (genangan) */wetK:{value:0},rufT:{value:ph()}};window.ASPU=U;
  const muat=(f,k)=>new THREE.TextureLoader().load(f,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());U[k].value=t},
    undefined,e=>console.warn('tekstur '+f+' gagal dimuat',e));
  muat('tex/aspal.jpg','aspT');
  new THREE.TextureLoader().load('tex/jalan-zona.jpg',t=>{t.flipY=false;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());U.jalT.value=t},
    undefined,e=>console.warn('tekstur tex/jalan-zona.jpg gagal dimuat',e));

  /* mask zona: kanvas menutup kotak pembatas ruas + tepi, 4 px per satuan */
  {const ps=[];ZONA.forEach(([a,b,f])=>{const e=EDGES.find(e=>(e.a===a&&e.b===b)||(e.a===b&&e.b===a));if(!e){console.warn('ruas zona tidak ada',a,b);return}
      const p=f?e.pts.filter(f):e.pts;if(p.length>1)ps.push(p)});
    const all=ps.flat(),PAD=8,PPU=4,x0=Math.min(...all.map(p=>p[0]))-PAD,z0=Math.min(...all.map(p=>p[1]))-PAD,
      sx=Math.max(...all.map(p=>p[0]))+PAD-x0,sz=Math.max(...all.map(p=>p[1]))+PAD-z0;
    const cv=document.createElement('canvas');cv.width=Math.ceil(sx*PPU);cv.height=Math.ceil(sz*PPU);const c=cv.getContext('2d');
    c.fillStyle='#000';c.fillRect(0,0,cv.width,cv.height);c.filter='blur('+(PUDAR*PPU)+'px)';
    c.strokeStyle='#fff';c.lineWidth=6*PPU;c.lineCap='round';c.lineJoin='round';
    ps.forEach(p=>{c.beginPath();p.forEach(([x,z],i)=>c[i?'lineTo':'moveTo']((x-x0)*PPU,(z-z0)*PPU));c.stroke()});
    const t=new THREE.CanvasTexture(cv);t.flipY=false;U.zonT.value=t;U.zonB.value.set(x0,z0,cv.width/PPU,cv.height/PPU)}

  const patch=m=>{if(!m||m.userData.aspal)return;m.userData.aspal=1;
    m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
      sh.vertexShader='varying vec2 vAspW;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvAspW=(modelMatrix*vec4(transformed,1.)).xz;');
      sh.fragmentShader='uniform float wetK;uniform sampler2D rufT;float aspRf=0.;uniform sampler2D aspT,jalT,zonT;uniform vec4 zonB,jalB;varying vec2 vAspW;\n'+sh.fragmentShader.replace('#include <map_fragment>',
        '#include <map_fragment>\n{vec2 p=vAspW*'+SKALA.toFixed(3)+';'+
        /* aspal biasa: dua sampel (skala & arah beda) dirata-rata supaya pola ubin tidak kelihatan berulang */
        'vec3 a=texture2D(aspT,p).rgb,b=texture2D(aspT,mat2(.8,-.6,.6,.8)*p*.37+.31).rgb;'+
        'vec3 d=mix(vec3(1.),(a*.65+b*.35)*2.,'+KUAT.toFixed(3)+');'+
        /* zona tambal-sulam: bobot dari mask (0 di luar kotak), dipertajam supaya badan jalan penuh dan ujungnya pudar */
        'vec2 zu=(vAspW-zonB.xy)/zonB.zw;float w=0.;'+
        'if(zu.x>0.&&zu.y>0.&&zu.x<1.&&zu.y<1.)w=smoothstep(.12,.8,texture2D(zonT,zu).r);'+
        'if(w>0.){vec2 ju=clamp((vAspW-jalB.xy)/jalB.zw,0.,1.);d=mix(d,d*mix(vec3(1.),texture2D(jalT,ju).rgb*2.,'+KUAT2.toFixed(3)+'),w);}'+
        'diffuseColor.rgb*=d;'+
        /* hujan: aspal menggelap; kilap = genangan (licin) + aspal lembap (kasar). Dititipkan di alpha gambar untuk pantulan layar (123) */
        'if(wetK>.003){float n=texture2D(rufT,vAspW*.055).r,g=smoothstep(.60-.12*wetK,.70-.10*wetK,n)*wetK,bt=dot(a,vec3(.333));'+
        'aspRf=clamp(wetK*(.30+.5*(bt-.5))+g*.62,0.,.95);diffuseColor.rgb*=mix(1.,.70,wetK)*mix(1.,.80,g);}}')
        .replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor.a=1.-aspRf;')};
    m.customProgramCacheKey=()=>'aspal5';m.needsUpdate=true};
  patch(M(COL));patch(M2(COL));

  /* marka jalan (garis putus-putus tengah + zebra cross) dihilangkan di zona tambal-sulam → jalan polos.
     Pakai mask yang sama: fragmen marka dibuang (discard) di tempat tekstur tambal-sulam dominan. */
  const POTONG=.45,     /* garis tengah: bobot mask di atas ini → dibuang */
    POTONG_ZEBRA=.08;   /* zebra cross: lebih rendah → zebra di simpang yang menempel ke zona ikut hilang */
  const hapusMarka=(m,ambang=POTONG)=>{if(!m||m.userData.markaZona)return;m.userData.markaZona=1;const ob=m.onBeforeCompile;
    m.onBeforeCompile=(sh,r)=>{ob&&ob.call(m,sh,r);sh.uniforms.zonT=U.zonT;sh.uniforms.zonB=U.zonB;
      sh.vertexShader='varying vec2 vMkW;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvMkW=(modelMatrix*vec4(transformed,1.)).xz;');
      sh.fragmentShader='uniform sampler2D zonT;uniform vec4 zonB;varying vec2 vMkW;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>',
        '#include <clipping_planes_fragment>\n{vec2 zu=(vMkW-zonB.xy)/zonB.zw;if(zu.x>0.&&zu.y>0.&&zu.x<1.&&zu.y<1.&&texture2D(zonT,zu).r>'+ambang.toFixed(3)+')discard;}')};
    const k0=m.customProgramCacheKey&&m.customProgramCacheKey.bind(m);m.customProgramCacheKey=()=>(k0?k0():'')+'|marka'+ambang;m.needsUpdate=true};
  /* garis tengah: material M2('#efe6d2') (juga lingkaran bundaran alun-alun, jauh dari zona → aman) */
  hapusMarka(M2('#efe6d2'));
  /* zebra cross: grup bertanda userData.zebra (02-peta.js). Setelah mergeGroup materialnya jadi material
     vertex-color bersama (dipakai banyak objek lain), jadi tiap material di grup ini diganti salinannya sendiri
     (jumlah draw call tetap). */
  {const cp=new Map();let n=0;world.children.forEach(g=>{if(!g.userData.zebra)return;
    g.traverse(o=>{if(!o.isMesh||!o.material||o.material===INK)return;const m0=o.material;
      if(!cp.has(m0)){const c=m0.clone();c.userData={};hapusMarka(c,POTONG_ZEBRA);cp.set(m0,c)}o.material=cp.get(m0);n++})});
    if(!n)console.warn('35-aspal: zebra cross tidak ditemukan')}
})();
