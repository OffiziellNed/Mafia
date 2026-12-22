/* Mafia: Kota Kecil — tiang listrik PLN (model/tiang-listrik.glb: tiang beton + palang + 3 isolator + trafo) yang dipasang lewat Editor Peta.
   Model Meshy 3.000 segitiga (D:\MAFIA\_kerja-rig\listrik\prep.py): alas di (0,0,0), tinggi 1,903 → diskala jadi 4,6; palang sejajar sumbu X lokal,
   kabel berjalan searah sumbu Z lokal. Bahan: TLS_body (beton), TLS_iso (isolator keramik), TLS_trafo (trafo).
   3 titik kabel (isolator kiri, tengah/puncak, kanan) → tiap sambungan = 3 kabel melendut. Semua tiang 3 draw call (InstancedMesh), semua kabel 1 (LineSegments).
   Data di file editor bagian "listrik": { "p": [[x, z, ry, manual], ...], "k": [[a, b], ...], "lampu": [[x, z, ry] | null, ...], "lepas": [[i, j], ...] }
     p = tiang listrik; k = kabel tambahan, simpul a/b = angka (tiang listrik) atau "L<n>" (tiang lampu, indeks TIANG);
     lampu = tiang lampu tambahan (73 tiangTambah, null = dihapus); lepas = kabel bawaan antartiang lampu (03 KABEL) yang diputus.
     Tiang listrik–tiang listrik = 3 kabel (3 isolator); ke/antar tiang lampu = 1 kabel (isolator tengah ↔ puncak tiang lampu).
   Editor, alat "10 Tiang listrik":
     ⚡ Tiang listrik / 💡 Tiang lampu = jenis tiang yang dipasang (lengan lampu baru otomatis menghadap jalan terdekat).
     🔌 Sambung (nyala): klik tanah = pasang tiang baru tersambung ke tiang terakhir; klik tiang/lampu lain = sambungkan ke situ (klik lagi = putus,
                         termasuk kabel bawaan antartiang lampu); ✂ Putus = putus semua kabel tiang terpilih (tiang lampu bisa tanpa tali);
                         klik tiang saat belum ada jalur = mulai jalur dari tiang itu.
     ⏹ Stop / Esc     : putus rantai; klik tanah berikutnya = tiang baru tanpa kabel (mulai jalur baru).
     seret tiang = pindah · R / Shift+R = putar 15° · [ ] = putar 1° · Delete = hapus tiang terpilih (kabelnya ikut; tiang lampu bawaan tidak bisa) · Ctrl+Z urungkan.
     Arah tiang otomatis tegak lurus kabel (palang melintang), kecuali sudah diputar manual. */
const LSTR={TINGGI:1.903,S:4.6/1.903,KAIT:[[-.248,1.84,0],[.003,1.885,0],[.288,1.84,0]],im:[],cap:0,kabel:null,parts:null,mats:null};
const listrikData=()=>{const L=(window.EDHOOK&&EDHOOK.L)||(typeof EDL!=='undefined'?EDL:null);if(!L)return{p:[],k:[]};if(!L.listrik||!Array.isArray(L.listrik.p))L.listrik={p:[],k:[]};const d=L.listrik;d.k=d.k||[];d.lampu=d.lampu||[];d.lepas=d.lepas||[];return d};
/* titik kait kabel j (0 kiri,1 tengah,2 kanan) tiang p di dunia */
function listrikKait(p,j){const[x,z,ry]=p,c=Math.cos(ry),s=Math.sin(ry),k=LSTR.KAIT[j],lx=k[0]*LSTR.S,lz=k[2]*LSTR.S;return[x+c*lx+s*lz,k[1]*LSTR.S,z-s*lx+c*lz]}
/* simpul kabel: angka = tiang listrik (indeks D.p), "L<n>" = tiang lampu jalan (indeks TIANG 73, mis. "L12") */
const listrikIsL=r=>typeof r==='string'&&r[0]==='L';
function listrikPos(D,r){if(listrikIsL(r)){const t=typeof TIANG!=='undefined'&&TIANG[+r.slice(1)];return t?[t[0],t[1]]:null}const p=D.p[r];return p?[p[0],p[1]]:null}
const listrikPuncakLampu=r=>{const t=TIANG[+r.slice(1)];return[t[0],t[4]*.985,t[1]]};
/* kabel bawaan antartiang lampu (03 KABEL) yang diputus di editor: D.lepas [[i,j],…] (indeks TIANG) */
function listrikBawaan(a,b){if(!listrikIsL(a)||!listrikIsL(b)||typeof KABEL==='undefined')return -1;const i=+a.slice(1),j=+b.slice(1);return KABEL.findIndex(([x,y])=>(x===i&&y===j)||(x===j&&y===i))}
const listrikLepas=(D,i,j)=>(D.lepas||[]).findIndex(([x,y])=>(x===i&&y===j)||(x===j&&y===i));
/* arah otomatis: kabel lewat sumbu Z lokal → ry = rata-rata arah sambungan (arah berlawanan dianggap sama) */
function listrikArah(D,i){const p=D.p[i];if(listrikIsL(i)||!p||p[3])return;let sx=0,sz=0,n=0;
  for(const[a,b]of D.k){if(a!==i&&b!==i)continue;const q=listrikPos(D,a===i?b:a);if(!q)continue;let dx=q[0]-p[0],dz=q[1]-p[1];const d=Math.hypot(dx,dz)||1;dx/=d;dz/=d;
    if(n&&dx*sx+dz*sz<0){dx=-dx;dz=-dz}sx+=dx;sz+=dz;n++}
  if(n)p[2]=Math.round(Math.atan2(sx,sz)*1e4)/1e4}
/* gambar ulang semua tiang & kabel dari data */
function listrikBangun(){const D=listrikData(),n=D.p.length;if(!LSTR.parts)return;
  if(n>LSTR.cap){LSTR.im.forEach(m=>{world.remove(m);m.dispose&&m.dispose()});LSTR.im=[];LSTR.cap=Math.max(32,n*2);
    for(const nm in LSTR.parts){const im=new THREE.InstancedMesh(LSTR.parts[nm],LSTR.mats[nm]||LSTR.mats.TLS_body,LSTR.cap);im.frustumCulled=false;im.castShadow=nm!=='TLS_iso';im.receiveShadow=true;
      im.raycast=()=>{};im.userData.keep=1;im.name='listrik_'+nm;world.add(im);LSTR.im.push(im)}}
  const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),v=new THREE.Vector3(),sv=new THREE.Vector3().setScalar(LSTR.S);
  for(const im of LSTR.im){for(let i=0;i<n;i++){const p=D.p[i];q.setFromAxisAngle(Y,p[2]);v.set(p[0],0,p[1]);m4.compose(v,q,sv);im.setMatrixAt(i,m4)}im.count=n;im.instanceMatrix.needsUpdate=true}
  /* kabel: tiang listrik–tiang listrik = 3 kabel (pasangan kait dipilih supaya tidak bersilang); ke/antar tiang lampu = 1 kabel (isolator tengah ↔ puncak tiang lampu) */
  const P=[],N=8,tarik=(u0,u1,lendut)=>{for(let s=0;s<N;s++)for(const t of[s/N,(s+1)/N])P.push(u0[0]+(u1[0]-u0[0])*t,u0[1]+(u1[1]-u0[1])*t-4*lendut*t*(1-t),u0[2]+(u1[2]-u0[2])*t)};
  for(const[a,b]of D.k){const pa=listrikPos(D,a),pb=listrikPos(D,b);if(!pa||!pb)continue;const L=Math.hypot(pb[0]-pa[0],pb[1]-pa[1]);if(L<.3)continue;const lendut=Math.min(.9,.12+L*.045);
    if(listrikIsL(a)||listrikIsL(b)){const u=r=>listrikIsL(r)?listrikPuncakLampu(r):listrikKait(D.p[r],1);tarik(u(a),u(b),lendut);continue}
    const A=D.p[a],B2=D.p[b],ka=[0,1,2].map(j=>listrikKait(A,j)),kb=[0,1,2].map(j=>listrikKait(B2,j)),d=(u,w)=>Math.hypot(u[0]-w[0],u[2]-w[2]);
    const silang=d(ka[0],kb[0])+d(ka[2],kb[2])>d(ka[0],kb[2])+d(ka[2],kb[0]),pas=silang?[2,1,0]:[0,1,2];
    for(let j=0;j<3;j++)tarik(ka[j],kb[pas[j]],lendut)}
  const g=LSTR.kabel.geometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeBoundingSphere()}
/* muat model */
{const x=new XMLHttpRequest();x.open('GET','model/tiang-listrik.glb');x.responseType='arraybuffer';
  x.onload=()=>{if(!x.response||!x.response.byteLength||(x.status&&x.status!==200)){console.warn('[listrik] glb tidak terbaca',x.status);return}
    try{new THREE.GLTFLoader().parse(x.response,'',gl=>{try{listrikGLB(gl.scene||gl.scenes[0])}catch(e){console.warn('[listrik]',e)}},e=>console.warn('[listrik]',e))}catch(e){console.warn('[listrik]',e)}};
  x.onerror=()=>console.warn('[listrik] glb gagal dibaca');x.send()}
function listrikGLB(sc){sc.updateMatrixWorld(true);const parts={};
  sc.traverse(o=>{if(!o.isMesh)return;let g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);if(g.index)g=g.toNonIndexed();if(g.attributes.uv)g.deleteAttribute('uv');const nm=(o.material&&o.material.name)||'TLS_body';(parts[nm]=parts[nm]||[]).push(g)});
  LSTR.parts={};for(const nm in parts){const geo=parts[nm].length>1?concatGeo(parts[nm],true):parts[nm][0];geo.userData.shared=1;LSTR.parts[nm]=geo}
  LSTR.mats={TLS_body:M('#a39f96'),TLS_iso:M('#ece7dc'),TLS_trafo:M('#6f757b')};
  const kb=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:'#2b2420'}));kb.frustumCulled=false;kb.raycast=()=>{};kb.userData.keep=1;world.add(kb);LSTR.kabel=kb;
  listrikBangun()}

/* ===================== alat Editor "10 Tiang listrik" ===================== */
(function(){try{
  const H=window.EDHOOK;if(!H){console.warn('listrik: EDHOOK tidak ada');return}
  const cvs=(typeof cv!=='undefined'&&cv)||document.querySelector('canvas');
  /* akhir = simpul ujung jalur (angka tiang listrik / "L<n>" tiang lampu / null), pilih = simpul terpilih (untuk seret, putar, hapus) */
  let aktif=false,sambung=true,jenis='listrik',akhir=null,pilih=null,seret=null,kursor=null;
  const r4=v=>Math.round(v*1000)/1000,D=listrikData,isL=listrikIsL,li=r=>+r.slice(1),nmL=r=>'lampu #'+(li(r)+1),nm=r=>isL(r)?nmL(r):'tiang listrik #'+(r+1);
  const ada0=r=>r!==null&&!!listrikPos(D(),r)&&!(isL(r)&&TIANG[li(r)][5]);
  /* penanda: cincin kuning = terpilih, cincin hijau = ujung jalur (tiang terakhir), garis pratinjau ke kursor */
  const cincin=c=>{const m=new THREE.Mesh(new THREE.RingGeometry(.45,.6,32),new THREE.MeshBasicMaterial({color:c,depthTest:false,transparent:true,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.renderOrder=999;m.visible=false;m.raycast=()=>{};world.add(m);return m};
  const cPilih=cincin('#ffd24a'),cAkhir=cincin('#9be36a');
  const garis=new THREE.Line(new THREE.BufferGeometry(),new THREE.LineDashedMaterial({color:'#9be36a',dashSize:.3,gapSize:.2,depthTest:false,transparent:true}));garis.renderOrder=999;garis.frustumCulled=false;garis.raycast=()=>{};garis.visible=false;world.add(garis);
  const tampil=()=>{const d=D(),v=aktif&&H.on;box.style.display=v?'block':'none';
    const a=ada0(akhir)?listrikPos(d,akhir):null,s=ada0(pilih)?listrikPos(d,pilih):null;cAkhir.visible=v&&sambung&&!!a;if(a)cAkhir.position.set(a[0],.1,a[1]);cPilih.visible=v&&!!s;if(s)cPilih.position.set(s[0],.11,s[1]);
    garis.visible=v&&sambung&&!!a&&!!kursor;if(garis.visible){garis.geometry.setFromPoints([new THREE.Vector3(a[0],.15,a[1]),new THREE.Vector3(kursor[0],.15,kursor[1])]);garis.computeLineDistances()}
    bS.classList.toggle('on',sambung);bT.classList.toggle('on',!sambung);bJL.classList.toggle('on',jenis==='listrik');bJP.classList.toggle('on',jenis==='lampu')};
  const info=()=>{const d=D(),apa=jenis==='lampu'?'tiang lampu':'tiang listrik';
    H.sel((sambung?(ada0(akhir)?'🔌 Sambung dari '+nm(akhir)+': klik tanah = '+apa+' baru, klik tiang/lampu = sambung/putus':'🔌 Sambung: klik tanah = '+apa+' pertama, klik tiang/lampu = mulai dari situ'):'⏹ Stop: klik tanah = '+apa+' tanpa kabel')+
    ' · '+d.p.length+' tiang listrik, '+(d.lampu||[]).filter(Boolean).length+' lampu tambahan, '+d.k.length+' kabel tambahan, '+(d.lepas||[]).length+' kabel lampu diputus'+(ada0(pilih)?' · terpilih '+nm(pilih):''));tampil()};
  /* urungkan: simpan salinan data sebelum tiap perubahan (termasuk posisi tiang lampu) */
  const catat=()=>{const snap=JSON.stringify(D()),tg=JSON.stringify(H.L.tiang||{}),tl=JSON.stringify(TIANG.map(t=>[t[0],t[1],t[2],t[3],t[5]||0])),ak=akhir;
    H.pushU({t:'fn',fn:()=>{const d=D(),o=JSON.parse(snap);d.p=o.p;d.k=o.k;d.lampu=o.lampu||[];d.lepas=o.lepas||[];H.L.tiang=JSON.parse(tg);
      JSON.parse(tl).forEach((v,i)=>{const t=TIANG[i];if(!t)return;t[0]=v[0];t[1]=v[1];t[2]=v[2];t[3]=v[3];const pg=TIANGP[i];if(pg){pg.position.set(v[0],0,v[1]);pg.rotation.y=Math.atan2(v[2],v[3])}tiangHapus(i,!!v[4]||(i>=TLG.n0&&!d.lampu[i-TLG.n0]))});
      akhir=ak;pilih=null;TIANG.forEach((t,i)=>tiangMatriks(i));tiangKabel();listrikBangun();info()}})};
  const ubah=()=>{H.dirty();listrikBangun();tiangKabel();info()};
  /* simpul terdekat (tiang listrik atau tiang lampu yang tidak terhapus) */
  const dekat=(x,z)=>{const d=D();let b=null,bd=.7;d.p.forEach((p,i)=>{const e=Math.hypot(p[0]-x,p[1]-z);if(e<bd){bd=e;b=i}});
    TIANG.forEach((t,i)=>{if(t[5])return;const e=Math.hypot(t[0]-x,t[1]-z);if(e<bd){bd=e;b='L'+i}});return b};
  const sama=(u,w)=>u===w;
  const sambungkan=(a,b)=>{const d=D();if(a===null||b===null||sama(a,b))return;d.lepas=d.lepas||[];
    const kb=listrikBawaan(a,b);if(kb>=0){const i=li(a),j=li(b),k=listrikLepas(d,i,j);if(k>=0){d.lepas.splice(k,1);H.msg('Kabel '+nmL(a)+' – '+nmL(b)+' disambung lagi')}else{d.lepas.push([i,j]);H.msg('Kabel '+nmL(a)+' – '+nmL(b)+' diputus')}return}
    const k=d.k.findIndex(([u,w])=>(sama(u,a)&&sama(w,b))||(sama(u,b)&&sama(w,a)));
    if(k>=0){d.k.splice(k,1);H.msg('Kabel '+nm(a)+' – '+nm(b)+' diputus')}else{d.k.push([a,b]);H.msg('Tersambung: '+nm(a)+' – '+nm(b))}listrikArah(d,a);listrikArah(d,b)};
  /* putus semua kabel simpul r (tombol ✂) */
  const putusSemua=r=>{const d=D();d.lepas=d.lepas||[];const n0=d.k.length;d.k=d.k.filter(([u,w])=>!sama(u,r)&&!sama(w,r));let n=n0-d.k.length;
    if(isL(r)&&typeof KABEL!=='undefined')KABEL.forEach(([u,w])=>{if((u===li(r)||w===li(r))&&listrikLepas(d,u,w)<0){d.lepas.push([u,w]);n++}});H.msg(n?n+' kabel '+nm(r)+' diputus':'Tidak ada kabel di '+nm(r))};
  const hapus=r=>{const d=D();if(r===null)return;
    if(isL(r)){const i=li(r);if(i<TLG.n0){H.msg('Tiang lampu bawaan tidak bisa dihapus (kabelnya bisa diputus: ✂)');return}catat();d.lampu[i-TLG.n0]=null;d.k=d.k.filter(([u,w])=>u!==r&&w!==r);tiangHapus(i,1);
      if(akhir===r)akhir=null;pilih=null;ubah();H.msg('Tiang lampu dihapus');return}
    const i=r;if(!d.p[i])return;catat();d.p.splice(i,1);const geser=u=>isL(u)?u:u>i?u-1:u;d.k=d.k.filter(([a,b])=>a!==i&&b!==i).map(([a,b])=>[geser(a),geser(b)]);
    if(akhir===i)akhir=null;else if(akhir!==null&&!isL(akhir)&&akhir>i)akhir--;pilih=null;d.k.forEach(([a,b])=>{listrikArah(d,a);listrikArah(d,b)});ubah();H.msg('Tiang listrik dihapus')};
  /* putar: tiang listrik = data p[2] (manual); tiang lampu = TIANG + simpan ke bagian "tiang" (sama seperti alat 8) */
  const simpanLampu=i=>{const t=TIANG[i];(H.L.tiang=H.L.tiang||{})['Lampu Jalan '+(i+1)]=[r4(t[0]),r4(t[1]),Math.round(Math.atan2(t[2],t[3])*1e4)/1e4];const pg=TIANGP[i];if(pg){pg.position.set(t[0],0,t[1]);pg.rotation.y=Math.atan2(t[2],t[3])}
    if(i>=TLG.n0){const d=D();d.lampu[i-TLG.n0]=H.L.tiang['Lampu Jalan '+(i+1)].slice()}};
  const putar=(r,da)=>{if(r===null)return;catat();if(isL(r)){const i=li(r),t=TIANG[i],a=Math.atan2(t[2],t[3])+da;t[2]=Math.sin(a);t[3]=Math.cos(a);tiangMatriks(i);simpanLampu(i);ubah();return}
    const p=D().p[r];if(!p)return;p[2]=Math.round((p[2]+da)*1e4)/1e4;p[3]=1;ubah()};
  /* arah lengan tiang lampu baru: ke jalan terdekat */
  const keJalan=(x,z)=>{let b=null,bd=1e9;if(typeof EDGES!=='undefined')for(const e of EDGES)for(let k=0;k<e.pts.length;k+=2){const p=e.pts[k],d=(p[0]-x)**2+(p[1]-z)**2;if(d<bd){bd=d;b=p}}return b?Math.atan2(b[0]-x,b[1]-z):0};
  /* panel */
  const P=H.panel(),box=document.createElement('div');box.id='edLs';box.style.display='none';
  box.innerHTML='<div class="act" style="margin-top:4px"><button id="edLsJL">⚡ Tiang listrik</button><button id="edLsJP">💡 Tiang lampu</button></div>'+
    '<div class="act"><button id="edLsS">🔌 Sambung</button><button id="edLsT">⏹ Stop</button></div>'+
    '<div class="act"><button id="edLsR">⟳ 15°</button><button id="edLsA">↺ Otomatis</button><button id="edLsX">✂ Putus</button><button id="edLsD">🗑</button></div>';
  P.insertBefore(box,P.querySelector('#edSel'));const $b=id=>box.querySelector('#'+id),bS=$b('edLsS'),bT=$b('edLsT'),bJL=$b('edLsJL'),bJP=$b('edLsJP');
  bJL.onclick=()=>{jenis='listrik';info()};bJP.onclick=()=>{jenis='lampu';info()};
  bS.onclick=()=>{sambung=true;info()};bT.onclick=()=>{sambung=false;akhir=null;info()};
  const perluPilih=f=>()=>{if(ada0(pilih))f(pilih);else H.msg('Pilih tiang dulu (klik tiangnya)')};
  $b('edLsR').onclick=perluPilih(r=>putar(r,Math.PI/12));
  $b('edLsA').onclick=perluPilih(r=>{if(isL(r)){H.msg('Arah otomatis hanya untuk tiang listrik');return}const d=D();catat();d.p[r][3]=0;listrikArah(d,r);ubah()});
  $b('edLsX').onclick=perluPilih(r=>{catat();putusSemua(r);ubah()});
  $b('edLsD').onclick=perluPilih(hapus);
  window.EDLS={tool:t=>{aktif=t==='listrik';if(!aktif){seret=null;kursor=null}tampil();if(aktif)info()},info,toggle:()=>setTimeout(tampil,0)};
  /* input */
  const gp=e=>{const g=groundAt(e.clientX,e.clientY);return g?[g.x,g.z]:null};
  cvs.addEventListener('pointerdown',e=>{if(!aktif||!H.on||e.button!==0)return;const g=gp(e);if(!g)return;e.stopImmediatePropagation();e.preventDefault();
    const r=dekat(g[0],g[1]);if(r!==null){pilih=r;const p=listrikPos(D(),r);seret={r,ox:p[0]-g[0],oz:p[1]-g[1],sx:e.clientX,sy:e.clientY,geser:false};info();return}
    if(typeof coastX==='function'&&g[0]>coastX(g[1])-1){H.msg('Tidak bisa di laut');return}
    if(B.some(b=>b.R&&!b.gone&&b.g&&b.g.parent&&!['sawah','ladang','park','tpu'].includes(b.kind)&&dRect(b.R,g[0],g[1])<.25)){H.msg('Ketimpa bangunan, taruh di luar tapak bangunan');return}
    if(typeof gd==='function'&&typeof RG!=='undefined'&&gd(RG,g[0],g[1],3)<1.45){H.msg('Jangan di aspal, taruh di pinggir/trotoar');return}
    catat();const d=D();let n;
    if(jenis==='lampu'){d.lampu=d.lampu||[];const ry=keJalan(g[0],g[1]);n='L'+tiangTambah(r4(g[0]),r4(g[1]),ry);const j=li(n)-TLG.n0;for(let q=d.lampu.length;q<j;q++)d.lampu[q]=null;/* slot = indeks TIANG − n0, tanpa lubang */d.lampu[j]=[r4(g[0]),r4(g[1]),Math.round(ry*1e4)/1e4];simpanLampu(li(n))}
    else{const a=ada0(akhir)?listrikPos(d,akhir):null;d.p.push([r4(g[0]),r4(g[1]),a?Math.atan2(g[0]-a[0],g[1]-a[1]):0,0]);n=d.p.length-1}
    if(sambung&&ada0(akhir))sambungkan(akhir,n);if(sambung)akhir=n;pilih=n;ubah()},true);
  cvs.addEventListener('pointermove',e=>{if(!aktif||!H.on)return;const g=gp(e);kursor=g;
    if(seret&&g){if(!seret.geser&&Math.hypot(e.clientX-seret.sx,e.clientY-seret.sy)<5){tampil();return}
      if(!seret.geser){seret.geser=true;catat()}
      const d=D(),r=seret.r,x=r4(g[0]+seret.ox),z=r4(g[1]+seret.oz);
      if(isL(r)){const i=li(r),t=TIANG[i];t[0]=x;t[1]=z;tiangMatriks(i);simpanLampu(i);tiangKabel()}else{const p=d.p[r];p[0]=x;p[1]=z}
      d.k.forEach(([a,b])=>{if(sama(a,r)||sama(b,r)){listrikArah(d,a);listrikArah(d,b)}});H.dirty();listrikBangun()}
    tampil()},true);
  addEventListener('pointerup',e=>{if(!aktif||!seret)return;const s=seret;seret=null;
    if(!s.geser&&sambung){/* klik tiang tanpa seret */if(ada0(akhir)&&!sama(akhir,s.r)){catat();sambungkan(akhir,s.r);akhir=s.r;ubah()}else{akhir=s.r;H.msg('Jalur dimulai dari '+nm(s.r))}}
    info()},true);
  addEventListener('keydown',e=>{if(!aktif||!H.on||e.target.tagName==='INPUT')return;const k=e.key;let ok=true;const p=ada0(pilih)?pilih:null;
    if(k==='Escape'){sambung=false;akhir=null;info()}
    else if((k==='Delete'||k==='Backspace')&&p!==null)hapus(p);
    else if((k==='r'||k==='R')&&p!==null)putar(p,(e.shiftKey?-1:1)*Math.PI/12);
    else if(k==='['&&p!==null)putar(p,-Math.PI/180);else if(k===']'&&p!==null)putar(p,Math.PI/180);
    else ok=false;if(ok){e.preventDefault();e.stopImmediatePropagation()}},true);
}catch(e){console.warn('editor listrik',e)}})();
