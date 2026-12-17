/* Mafia: Kota Kecil — Editor Peta, alat "9 Jalan": gambar jalan baru dengan aspal, trotoar & marka yang sama dengan jalan kota.
   Cara pakai (F9 di game / tombol Editor Peta di menu → tekan 9):
     klik di jalan/simpang yang ada = titik awal (harus nyambung), klik di tanah = titik belok (jalan melengkung halus lewat titik-titik ini),
     klik di jalan/simpang lain (atau ujung jalan baru) = selesai. Backspace = hapus titik terakhir, Esc = batal.
     Mode "Hapus jalan": klik jalan buatan editor untuk menghapusnya. Ctrl+Z urungkan.
   Jalan langsung terlihat (pratinjau aspal), dan jadi jalan sungguhan (mobil, warga, simpang, zebra, jembatan) setelah Simpan lalu muat ulang:
   data disimpan di L.roads (slot "editorlayout"), dibaca 01z-jalan-editor.js sebelum peta dibangun.
   Aturan: kedua ujung wajib nyambung (tidak ada jalan buntu, mobil bisa terjebak), tidak boleh memotong jalan lain di tengah
   (akhiri di jalan itu supaya jadi simpang), tidak boleh ke laut. Ruas jalan luar kota & bundaran tidak bisa dicabang di tengah (pakai simpangnya). */
(function(){try{
  const H=window.EDHOOK;if(!H){console.warn('editor jalan: EDHOOK tidak ada');return}
  const L=H.L,cvs=(typeof cv!=='undefined'&&cv)||document.querySelector('canvas'),SNAP=2.5,LEBAR=3.0;
  const awal=new Set((window.JALAN_ED||[]).map(r=>r));/* jalan yang sudah jadi jalan sungguhan saat game dimuat */
  let aktif=false,mode='gambar',pts=[],refA=null,cursor=null,konfirm=0;
  const crs=p=>p.length>1?crSample(p,.5):p.slice();
  /* ---- tampilan: garis gambar, penanda sambungan, pratinjau aspal ---- */
  const lineM=new THREE.LineBasicMaterial({color:'#ffd24a',depthTest:false,transparent:true}),line=new THREE.Line(new THREE.BufferGeometry(),lineM);line.renderOrder=999;line.frustumCulled=false;line.raycast=()=>{};line.visible=false;world.add(line);
  const mk=new THREE.Mesh(new THREE.RingGeometry(.55,.75,32),new THREE.MeshBasicMaterial({color:'#9be36a',depthTest:false,transparent:true,side:THREE.DoubleSide}));mk.rotation.x=-Math.PI/2;mk.renderOrder=999;mk.visible=false;mk.raycast=()=>{};world.add(mk);
  const PV=new Map();/* road → [mesh] */
  const pratinjau=(r,hapus)=>{buang(r);const c=crs(r.p),ms=[];
    if(hapus){ms.push(ribbon(c,2.7,.06,'#d23b2e'))}else{ms.push(ribbon(c,3.7,.012,'#d9cfbb'),ribbon(c,2.5,.03,'#7b766f'))}
    ms.forEach(m=>{m.raycast=()=>{};m.userData.keep=1});PV.set(r,ms)};
  const buang=r=>{const ms=PV.get(r);if(ms){ms.forEach(m=>{world.remove(m);m.geometry.dispose()});PV.delete(r)}};
  /* ---- data jalan untuk sambungan & cek tabrakan ---- */
  const bolehPecah=e=>!e.out&&e.a!=='X1'&&e.b!=='X1'&&!(/^R[NESW]$/.test(e.a)&&/^R[NESW]$/.test(e.b));
  const baru=()=>L.roads.filter(r=>!awal.has(r));/* digambar sesi ini (belum jadi EDGES) */
  const dihapus=()=>[...awal].filter(r=>!L.roads.includes(r));
  const semuaRuas=()=>{const o=EDGES.map(e=>({pts:e.pts,pecah:bolehPecah(e),e}));baru().forEach(r=>o.push({pts:crs(r.p),pecah:true,r}));return o};
  const dekatRuas=(x,z)=>{let b=null;for(const s of semuaRuas())for(const p of s.pts){const d=Math.hypot(p[0]-x,p[1]-z);if(!b||d<b.d)b={d,p,s}}return b};
  /* sambungan di titik (x,z): simpul lama > ujung jalan baru > tengah ruas */
  const sambung=(x,z)=>{let best=null;
    for(const k in ND){const p=ND[k];if(!Array.isArray(p)||k==='X1')continue;const d=Math.hypot(p[0]-x,p[1]-z);if(d<SNAP&&(!best||d<best.d))best={d,ref:{n:k},p:[p[0],p[1]]}}
    if(best)return best;
    for(const r of baru())for(const q of[r.p[0],r.p[r.p.length-1]]){const d=Math.hypot(q[0]-x,q[1]-z);if(d<SNAP&&(!best||d<best.d))best={d,ref:{j:1},p:[q[0],q[1]]}}
    if(best)return best;
    const n=dekatRuas(x,z);if(n&&n.d<2.2){if(!n.s.pecah)return{bad:'Jalan luar kota & bundaran tidak bisa dicabang di tengah. Sambungkan ke simpangnya.',p:n.p};return{d:n.d,ref:{s:1},p:[n.p[0],n.p[1]]}}
    return null};
  const diLaut=(x,z)=>x>coastX(z)-2.2;
  /* ---- tampilan teks ---- */
  const info=()=>H.sel(mode==='hapus'?'Mode hapus: klik jalan buatan editor ('+L.roads.length+' jalan).':
    !pts.length?'Klik di jalan / simpang yang ada untuk mulai.':'Titik '+pts.length+': klik tanah = belok, klik jalan lain = selesai · Backspace = hapus titik · Esc = batal');
  const gambarGaris=()=>{const p=pts.slice();if(cursor)p.push(cursor.p);if(p.length<2){line.visible=false;return}
    const c=crs(p);line.geometry.dispose();line.geometry=new THREE.BufferGeometry().setFromPoints(c.map(q=>new THREE.Vector3(q[0],.12,q[1])));line.visible=true};
  /* ---- selesai menggambar ---- */
  const selesai=refB=>{const p=pts.map(q=>[Math.round(q[0]*1000)/1000,Math.round(q[1]*1000)/1000]),c=crSample(p,.5),cum=cumOf(c),len=cum[cum.length-1];
    if(len<4){H.msg('Jalan terlalu pendek');pts.pop();return false}
    if(Math.hypot(p[0][0]-p[p.length-1][0],p[0][1]-p[p.length-1][1])<2){H.msg('Ujung awal & akhir sama');pts.pop();return false}
    const lain=semuaRuas();
    for(let i=0;i<c.length;i++){const[x,z]=c[i];if(diLaut(x,z)){H.msg('Jalan tidak boleh ke laut');pts.pop();return false}
      if(cum[i]<3.5||len-cum[i]<3.5)continue;
      for(const s of lain)for(const q of s.pts)if((q[0]-x)**2+(q[1]-z)**2<LEBAR*LEBAR){H.msg('Jalan baru memotong/terlalu dekat jalan lain. Akhiri di jalan itu supaya jadi simpang.');pts.pop();return false}}
    const r={p,a:refA,b:refB};L.roads.push(r);pratinjau(r);H.dirty();
    H.pushU({t:'fn',fn:()=>{const i=L.roads.indexOf(r);if(i>=0)L.roads.splice(i,1);buang(r);info()}});
    const kena=B.filter(b=>b.R&&!b.gone&&c.some(q=>dRect(b.R,q[0],q[1])<1.9)).map(b=>b.name);
    H.msg((kena.length?'Ketimpa: '+kena.slice(0,4).join(', ')+(kena.length>4?' …':'')+' — pindah/hapus pakai alat 1. ':'')+'Jalan ditambah. Simpan lalu muat ulang supaya jadi jalan sungguhan.');
    pts=[];refA=null;cursor=null;gambarGaris();mk.visible=false;info();return true};
  const batal=()=>{pts=[];refA=null;cursor=null;gambarGaris();mk.visible=false;info()};
  /* ---- hapus ---- */
  const hapusDi=(x,z)=>{let b=null;for(const r of L.roads){for(const q of crs(r.p)){const d=Math.hypot(q[0]-x,q[1]-z);if(d<2&&(!b||d<b.d))b={d,r}}}
    if(!b){H.msg('Bukan jalan buatan editor');return}const r=b.r,i=L.roads.indexOf(r);L.roads.splice(i,1);
    if(awal.has(r))pratinjau(r,true);else buang(r);H.dirty();
    H.pushU({t:'fn',fn:()=>{L.roads.splice(Math.min(i,L.roads.length),0,r);if(awal.has(r))buang(r);else pratinjau(r);info()}});
    H.msg(awal.has(r)?'Jalan ditandai merah: hilang setelah Simpan & muat ulang. Jalan lain yang nyambung ke situ ikut menyesuaikan.':'Jalan dihapus');info()};
  /* ---- panel ---- */
  const P=H.panel(),box=document.createElement('div');box.id='edJl';box.style.display='none';
  box.innerHTML='<div class="act" style="margin-top:4px"><button id="edJg">✏️ Gambar</button><button id="edJh">🗑 Hapus jalan</button></div><div class="act"><button id="edJr" class="pri">💾 Simpan & muat ulang</button></div>';
  P.insertBefore(box,P.querySelector('#edSel'));
  const setMode=m=>{mode=m;batal();box.querySelector('#edJg').classList.toggle('on',m==='gambar');box.querySelector('#edJh').classList.toggle('on',m==='hapus');info()};
  box.querySelector('#edJg').onclick=()=>setMode('gambar');box.querySelector('#edJh').onclick=()=>setMode('hapus');
  box.querySelector('#edJr').onclick=()=>{if(pts.length){H.msg('Selesaikan atau batalkan (Esc) jalan yang sedang digambar dulu');return}
    if(!konfirm){konfirm=1;setTimeout(()=>konfirm=0,4000);H.msg('Game dimuat ulang: progres main yang belum disimpan hilang. Klik lagi untuk lanjut.');return}
    if(H.save())setTimeout(()=>location.reload(),200)};
  const tampil=()=>{const v=aktif&&H.on;box.style.display=v?'block':'none';line.visible=v&&pts.length>0;if(!v)mk.visible=false;
    [...L.roads.filter(r=>!awal.has(r)),...dihapus()].forEach(r=>{const ms=PV.get(r);if(ms)ms.forEach(m=>m.visible=H.on)})};
  window.EDJ={tool:t=>{aktif=t==='jalan';if(!aktif)batal();tampil();if(aktif){setMode(mode)}},info,toggle:v=>{setTimeout(tampil,0)}};
  /* ---- input ---- */
  const gp=e=>{const g=groundAt(e.clientX,e.clientY);return g?[g.x,g.z]:null};
  cvs.addEventListener('pointerdown',e=>{if(!aktif||!H.on||e.button!==0||e.shiftKey)return;const g=gp(e);if(!g)return;e.stopImmediatePropagation();e.preventDefault();
    if(mode==='hapus'){hapusDi(g[0],g[1]);return}
    const s=sambung(g[0],g[1]);if(s&&s.bad){H.msg(s.bad);return}
    if(!pts.length){if(!s){H.msg('Mulai dari jalan atau simpang yang sudah ada');return}pts=[s.p];refA=s.ref;cursor=null;gambarGaris();info();return}
    if(s){pts.push(s.p);if(!selesai(s.ref)){gambarGaris();info()}return}
    if(diLaut(g[0],g[1])){H.msg('Tidak bisa ke laut');return}
    const n=dekatRuas(g[0],g[1]);if(n&&n.d<LEBAR){H.msg('Terlalu dekat jalan lain');return}
    const lp=pts[pts.length-1];if(Math.hypot(lp[0]-g[0],lp[1]-g[1])<1.5){H.msg('Titik terlalu rapat');return}
    pts.push(g);gambarGaris();info()},true);
  cvs.addEventListener('pointermove',e=>{if(!aktif||!H.on)return;const g=gp(e);if(!g){mk.visible=false;return}
    if(mode==='hapus'){mk.visible=false;return}
    const s=sambung(g[0],g[1]);mk.visible=!!s;if(s){mk.position.set(s.p[0],.13,s.p[1]);mk.material.color.set(s.bad?'#ff5a5a':'#9be36a')}
    if(pts.length){cursor={p:s&&!s.bad?s.p:g};gambarGaris()}},true);
  addEventListener('keydown',e=>{if(!aktif||!H.on||e.target.tagName==='INPUT')return;
    if(e.key==='Escape'&&pts.length){e.preventDefault();e.stopImmediatePropagation();batal();return}
    if(e.key==='Backspace'&&pts.length){e.preventDefault();e.stopImmediatePropagation();pts.pop();if(!pts.length)refA=null;gambarGaris();info()}},true);
  /* jalan buatan editor yang sudah ada: tidak perlu pratinjau (sudah jalan sungguhan) */
}catch(e){console.warn('editor jalan',e)}})();
