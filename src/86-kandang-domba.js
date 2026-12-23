/* Mafia: Kota Kecil — Kandang Domba Pak Slamet dari model/kandang-domba.glb (kandang panggung atap rumbia, gapura, palung, bak air).
   Titik (0,0) model = tengah pagar, ukuran pagar sama dengan kandang lama (5,6 × 4,8), jadi tapak & tanahnya tidak berubah.
   Domba berkeliaran di halaman depan (KDB.hal), tidak menembus bangunan panggung / palung.
   HUJAN: domba berbaris di halaman → naik titian SATU PER SATU → berdiri berjajar di dalam menghadap palung. Hujan reda: keluar satu per satu, yang terakhir masuk keluar duluan.
   Selama diatur di sini tiap domba diberi pen sendiri (a.pen = salinan yang mengikuti posisinya) + a.wait besar, supaya stepFarm (09) & hwDombaJarak (58) tidak ikut menggerakkannya. */
const KDB={b:null,sc:null,pen:null,L:[],st:'cerah',t:0,
  hal:{x0:-2.05,x1:1.4,z0:.2,z1:1.45},                                   /* halaman (lokal) */
  antre:[[.51,.95],[-.32,1.2],[-1.15,1.2],[-1.95,1.05],[-1.6,.25],[-.78,.4]], /* barisan di depan titian */
  tx:.51,zBawah:.3,zAtas:-.72,lorong:-1.55,lantai:.45,dasar:.07,          /* titian & lantai kandang */
  isi:[-2.02,-1.47,-.92,-.37,.18,.73],zIsi:-1.42,cepat:.95};
function kdbPasang(b){if(!KDB.sc||!b.g||b.gone)return;KDB.b=b;for(const o of b.g.children)o.visible=false;
  const g=new THREE.Group();g.userData.keep=1;g.position.y=-.14;b.g.add(g);
  KDB.sc.traverse(o=>{if(!o.isMesh)return;const nm=o.material.name,cl='#'+o.material.color.clone().convertLinearToSRGB().getHexString(),halus=/tulisan|rumput|jerami|ruang|air|tali|lampu/.test(nm);
    add(o.geometry,/lampu/.test(nm)?glow(cl):M(cl),g,0,0,0,halus?{edge:false,noink:1,cs:/jerami/.test(nm)}:{})});
  mergeGroup(g);g.traverse(o=>{if(o.isMesh)o.userData.bid=b.id});b.top=3.1;
  /* halaman domba: lingkaran pen lama dipindah ke depan, lalu dibatasi persegi KDB.hal di kdbBebas */
  const p=PENS.find(q=>q.kind==='domba');if(p){const c=LW(b,-.32,.82);p.x=c[0];p.z=c[1];p.r=1.8;KDB.pen=p}}
const kdbLok=(x,z)=>{const b=KDB.b,f=b.ry||0,c=Math.cos(f),s=Math.sin(f),dx=x-b.x,dz=z-b.z;return[c*dx-s*dz,s*dx+c*dz]};
/* tinggi pijakan (lokal) di atas tanah: halaman 0, titian miring, lantai kandang */
function kdbTinggi(lx,lz){if(lz>KDB.zBawah||Math.abs(lx-KDB.tx)>.5&&lz>-.72)return 0;if(lz<=KDB.zAtas)return KDB.lantai;return KDB.dasar+(KDB.lantai-KDB.dasar)*(KDB.zBawah-lz)/(KDB.zBawah-KDB.zAtas)}
function kdbPegang(d){const a=d.a;if(d.y0===undefined)d.y0=a.o.position.y;a.pen=Object.assign({},KDB.pen,{x:a.o.position.x,z:a.o.position.z,r:1});a.wait=1e9;a.o.rotation.order='YXZ'}
function kdbLepas(d){const a=d.a;d.st='bebas';d.jl=null;a.pen=KDB.pen;a.o.position.y=d.y0;a.o.rotation.x=0;a.tx=a.o.position.x;a.tz=a.o.position.z;a._tx=undefined;a.wait=.5+Math.random()*2}
/* jalan ke titik lokal; true kalau sudah sampai */
function kdbJalan(d,x,z,dt,v){const o=d.a.o,W=LW(KDB.b,x,z),dx=W[0]-o.position.x,dz=W[1]-o.position.z,dd=Math.hypot(dx,dz);if(dd<.04)return true;
  let t=Math.atan2(dx,dz)-o.rotation.y;t=Math.atan2(Math.sin(t),Math.cos(t));o.rotation.y+=t*Math.min(1,dt*5);
  const st=Math.min(dd,v*dt*Math.max(.25,Math.cos(Math.min(1.4,Math.abs(t)))));o.position.x+=dx/dd*st;o.position.z+=dz/dd*st;return false}
function kdbHadap(d,lx,lz,dt){const f=KDB.b.ry||0,o=d.a.o;let t=Math.atan2(lx,lz)+f-o.rotation.y;t=Math.atan2(Math.sin(t),Math.cos(t));o.rotation.y+=t*Math.min(1,dt*3.5)}
/* kaki menapak: tinggi & kemiringan badan dari pijakan depan-belakang */
function kdbTapak(d,dt){const o=d.a.o,s=Math.sin(o.rotation.y)*.3,c=Math.cos(o.rotation.y)*.3,A=kdbLok(o.position.x+s,o.position.z+c),B2=kdbLok(o.position.x-s,o.position.z-c),h1=kdbTinggi(A[0],A[1]),h2=kdbTinggi(B2[0],B2[1]),e=Math.min(1,dt*10);
  o.position.y+=(d.y0+(h1+h2)/2-o.position.y)*e;o.rotation.x+=(-Math.atan2(h1-h2,.6)-o.rotation.x)*e;d.a.pen.x=o.position.x;d.a.pen.z=o.position.z}
function kdbBebas(d){const a=d.a,o=a.o,H=KDB.hal,j=(x,z)=>{const q=kdbLok(x,z),lx=Math.max(H.x0,Math.min(H.x1,q[0])),lz=Math.max(H.z0,Math.min(H.z1,q[1]));return lx===q[0]&&lz===q[1]?null:LW(KDB.b,lx,lz)};
  const p=j(o.position.x,o.position.z);if(p){o.position.x=p[0];o.position.z=p[1]}if(a.tx!==undefined){const t=j(a.tx,a.tz);if(t){a.tx=a._tx=t[0];a.tz=a._tz=t[1]}}}
function kdbTik(dt){if(!KDB.b||!KDB.pen||!KDB.b.g||!KDB.b.g.parent)return;
  if(!KDB.L.length){for(const a of animals)if(a.pen===KDB.pen)KDB.L.push({a,st:'bebas'});if(!KDB.L.length)return;
    /* taruh tersebar di halaman, bukan di bawah kandang */KDB.L.forEach((d,i)=>{const c=LW(KDB.b,-1.85+(i%3)*1.45+(i>2?.4:0),i>2?1.3:.4);d.a.o.position.x=c[0];d.a.o.position.z=c[1];d.a.wait=1+Math.random()*3})}
  const L=KDB.L,hujan=RAIN.on&&RAIN.k>.25;
  if(hujan&&KDB.st!=='hujan'){KDB.st='hujan';KDB.t=1.2}
  if(!hujan&&KDB.st==='hujan'&&!RAIN.on){KDB.st='reda';KDB.t=3;for(const d of L)if(d.st==='antre')kdbLepas(d)}
  KDB.t-=dt;
  if(KDB.st==='hujan'){
    /* susun barisan: titik terdepan diisi domba terdekat (termasuk yang baru turun dari titian) */
    const bebas=L.filter(d=>d.st==='bebas');if(bebas.length){const n=L.filter(d=>d.st==='antre').length;for(let k=0;bebas.length;k++){const T0=LW(KDB.b,...KDB.antre[Math.min(n+k,5)]);bebas.sort((p,q)=>Math.hypot(p.a.o.position.x-T0[0],p.a.o.position.z-T0[1])-Math.hypot(q.a.o.position.x-T0[0],q.a.o.position.z-T0[1]));const d=bebas.shift();d.st='antre';d.no=n+k;kdbPegang(d)}}
    /* giliran: domba terdepan naik kalau titian & pintu sudah kosong */
    const dpn=L.find(d=>d.st==='antre'&&d.no===0),sibuk=L.some(d=>d.st==='keluar'||d.st==='masuk'&&d.k<3);
    if(dpn&&dpn.siap&&!sibuk&&KDB.t<=0){const s=KDB.isi.findIndex((_,i)=>!L.some(d=>d.slot===i));dpn.slot=s;dpn.st='masuk';dpn.k=0;dpn.jl=[[KDB.tx,KDB.zBawah+.12],[KDB.tx,KDB.zAtas-.1],[KDB.tx,KDB.lorong],[KDB.isi[s],KDB.lorong-.02],[KDB.isi[s],KDB.zIsi]];KDB.t=.4;for(const d of L)if(d.st==='antre')d.no--}
  }else if(KDB.st==='reda'){
    const dlm=L.filter(d=>d.st==='dalam').sort((p,q)=>q.slot-p.slot);
    if(dlm.length&&KDB.t<=0&&!L.some(d=>d.st==='masuk'||d.st==='keluar'&&d.k<4)){const d=dlm[0],H=KDB.hal,i=dlm.length-1;d.st='keluar';d.k=0;d.jl=[[KDB.isi[d.slot],KDB.lorong],[KDB.tx,KDB.lorong],[KDB.tx,KDB.zAtas-.1],[KDB.tx,KDB.zBawah+.12],[[-1.85,-.6,.9,-1.6,-.2,1.2][i],[1.25,1.3,1.35,.4,.55,.75][i]]];KDB.t=.8+Math.random()}
    if(!L.some(d=>d.st!=='bebas'))KDB.st='cerah'}
  for(const d of L){const hw=d.a.o.userData.hw,s=hw&&hw.s;
    if(d.st==='bebas'){kdbBebas(d);continue}d.a.wait=1e9;
    if(d.st==='antre'){const q=KDB.antre[Math.max(0,Math.min(5,d.no))];d.siap=kdbJalan(d,q[0],q[1],dt,KDB.cepat);if(d.siap){const n=d.no?KDB.antre[d.no-1]:[KDB.tx,KDB.zBawah];kdbHadap(d,n[0]-q[0],n[1]-q[1],dt)}
      /* saling memberi jarak saat menyusun barisan */for(const e of L)if(e!==d&&e.st==='antre'){const A=d.a.o.position,C=e.a.o.position,x=A.x-C.x,z=A.z-C.z,l=Math.hypot(x,z);if(l<.72&&l>1e-3){const k=(.72-l)*.5*Math.min(1,dt*8);A.x+=x/l*k;A.z+=z/l*k;C.x-=x/l*k;C.z-=z/l*k}}}
    else if(d.st==='masuk'||d.st==='keluar'){const q=d.jl[d.k];if(kdbJalan(d,q[0],q[1],dt,d.st==='masuk'?KDB.cepat:.7)&&++d.k>=d.jl.length){if(d.st==='masuk')d.st='dalam';else{d.slot=undefined;kdbLepas(d);continue}}}
    else if(d.st==='dalam'){kdbHadap(d,0,1,dt);}
    /* berteduh/antre: kepala tegak menengok, tidak merumput menembus lantai & sekat */if(s&&(d.st==='dalam'||d.st==='antre')){if(s.mode==='makan'){s.mode='lihat';s.tyaw=(Math.random()-.5)*.8}if(d.st==='dalam')s.tyaw=Math.max(-.4,Math.min(.4,s.tyaw||0))}
    kdbTapak(d,dt)}}
{const b0=build;build=function(b){const r=b0.apply(this,arguments);if(b.name==='Kandang Domba Pak Slamet'&&b.kind==='kandang')try{const p=KDB.pen;kdbPasang(b);if(p){/* dibangun ulang: pen lama tetap dipakai domba yang ada */KDB.pen=p;const c=LW(b,-.32,.82);p.x=c[0];p.z=c[1];p.r=1.8}}catch(e){console.warn('[kandang domba]',e)}return r}}
{const x=new XMLHttpRequest();x.open('GET','model/kandang-domba.glb');x.responseType='arraybuffer';
  x.onload=()=>{if(!x.response||!x.response.byteLength||(x.status&&x.status!==200)){console.warn('[kandang domba] glb tidak terbaca',x.status);return}
    try{new THREE.GLTFLoader().parse(x.response,'',gl=>{KDB.sc=gl.scene||gl.scenes[0];const b=B.find(q=>q.name==='Kandang Domba Pak Slamet'&&q.kind==='kandang');if(b)try{kdbPasang(b)}catch(e){console.warn('[kandang domba]',e)}},e=>console.warn('[kandang domba] glb',e))}catch(e){console.warn('[kandang domba] glb',e)}};
  x.onerror=()=>console.warn('[kandang domba] glb gagal dibaca');x.send()}
{let t0=T;tween(1e12,()=>{const dt=Math.min(.05,Math.max(0,T-t0));t0=T;try{kdbTik(dt)}catch(e){if(!KDB.err){KDB.err=1;console.warn('[kandang domba] tik',e)}}})}
