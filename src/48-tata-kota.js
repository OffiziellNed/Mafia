/* Mafia: Kota Kecil — Tata Kota (khusus Pemerintah): atur arah jalan dua arah / satu arah ala Cities Skylines.
   Data: S.oneway[e.ix] = 1 (a→b) | -1 (b→a). Aturan dibaca owOK() di 04-lalu-lintas.js (hanya kendaraan). */
{const st=document.createElement('style');st.textContent=`
#tataB{position:fixed;top:204px;left:20px;width:46px;height:46px;display:none;background:#f3e2b8}
#tataB svg{width:24px;height:24px}
body.pem #tataB{display:grid;place-items:center}
#tataB.on{background:#e3b23c;outline:3px solid #2b2420}
#tataBar{position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:40;display:none;align-items:center;gap:12px;
  background:#2b2420;color:#f6f1e6;padding:8px 10px 8px 16px;border-radius:12px;font-size:14px;box-shadow:0 4px 14px #0005}
#tataBar.show{display:flex}
#tataBar button{background:#e3b23c;color:#2b2420;border:0;border-radius:8px;padding:6px 12px;font-weight:700;cursor:pointer}
@media (max-width:760px){#tataB{top:178px;left:14px;width:42px;height:42px}#tataBar{font-size:12px;top:56px}}`;document.head.append(st)}

const TK={on:false,sel:null,hl:null,arrows:{}};
const TK_COST=.02;/* Rp 20 juta per perubahan (kas dalam miliar) */
const tkMat=new THREE.MeshBasicMaterial({color:'#f4f2ec',transparent:true,opacity:.9,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2});
const tkHlMat=new THREE.MeshBasicMaterial({color:'#ffcc33',transparent:true,opacity:.45,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3});

/* titik & arah di sepanjang ruas pada jarak d dari ujung a */
function tkAt(e,d){const p=posAt(e,1,Math.max(0,Math.min(e.len,d)),0);return p}
/* panah putih di aspal: satu mesh per ruas (hemat draw call) */
function tkArrowMesh(e,w){const V=[],y=.05,step=7,L=e.len;
  for(let d=4;d<=L-4;d+=step){const[x,z,tx0,tz0]=tkAt(e,d),tx=tx0*w,tz=tz0*w,nx=tz,nz=-tx;
    const P=(f,s)=>[x+tx*f+nx*s,y,z+tz*f+nz*s];
    const q=[P(-.75,-.11),P(.15,-.11),P(.15,.11),P(-.75,.11)],h=[P(.15,-.36),P(.8,0),P(.15,.36)];
    V.push(...q[0],...q[1],...q[2],...q[0],...q[2],...q[3],...h[0],...h[1],...h[2])}
  if(!V.length)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));
  const m=new THREE.Mesh(g,tkMat);m.renderOrder=2;return m}
function tkDraw(ix){const old=TK.arrows[ix];if(old){world.remove(old);old.geometry.dispose();delete TK.arrows[ix]}
  const w=S.oneway&&S.oneway[ix];if(!w)return;const m=tkArrowMesh(EDGES[ix],w);if(m){world.add(m);TK.arrows[ix]=m}}
function tkDrawAll(){for(const k in TK.arrows)tkDraw(k);for(const k in(S.oneway||{}))tkDraw(k)}
/* sorotan kuning ruas terpilih */
function tkHighlight(e){if(TK.hl){world.remove(TK.hl);TK.hl.geometry.dispose();TK.hl=null}if(!e)return;
  const V=[],y=.06,hw=1.35;for(let i=0;i<e.pts.length-1;i++){const a=e.pts[i],b=e.pts[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=dz/l*hw,nz=-dx/l*hw;
    V.push(a[0]+nx,y,a[1]+nz,b[0]+nx,y,b[1]+nz,b[0]-nx,y,b[1]-nz,a[0]+nx,y,a[1]+nz,b[0]-nx,y,b[1]-nz,a[0]-nx,y,a[1]-nz)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));TK.hl=new THREE.Mesh(g,tkHlMat);TK.hl.renderOrder=3;world.add(TK.hl)}

/* cek: semua simpang tetap bisa saling dijangkau kendaraan (tidak ada jalan buntu/terkunci) */
/* syarat: setiap ruas yang boleh dilewati u→v, dari v harus ada jalan kembali ke u (tiap bagian kota tetap tersambung penuh) */
function tkConnected(){const reach=(s,t)=>{const seen=new Set([s]),st=[s];while(st.length){const u=st.pop();if(u===t)return true;
    for(const{e,dir}of G[u]||[]){if(!owOK(e,dir))continue;const v=dir>0?e.b:e.a;if(!seen.has(v)){seen.add(v);st.push(v)}}}return false};
  for(const e of EDGES)for(const d of[1,-1]){if(!owOK(e,d))continue;const u=d>0?e.a:e.b,v=d>0?e.b:e.a;if(!reach(v,u))return false}return true}

function tkSet(ix,w){S.oneway=S.oneway||{};const old=S.oneway[ix]||0;if(old===w)return'same';
  if(w)S.oneway[ix]=w;else delete S.oneway[ix];
  if(!tkConnected()){if(old)S.oneway[ix]=old;else delete S.oneway[ix];return'buntu'}
  owRefresh();tkDraw(ix);return'ok'}

const tkBar=document.createElement('div');tkBar.id='tataBar';tkBar.innerHTML='<span>🛣️ <b>Tata Kota</b> — klik ruas jalan untuk mengatur arahnya</span><button type="button" id="tataX">Selesai</button>';document.body.appendChild(tkBar);
function tkMode(on){TK.on=on&&S.role==='pemerintah';tkBar.classList.toggle('show',TK.on);tataB.classList.toggle('on',TK.on);if(!TK.on){TK.sel=null;tkHighlight(null)}}
$('#tataX').onclick=()=>tkMode(false);

function tkModal(e){TK.sel=e;tkHighlight(e);const w=(S.oneway&&S.oneway[e.ix])||0;
  /* nama arah dari posisi ujung: bandingkan dengan sumbu dunia */
  const A=ND[e.a],Bn=ND[e.b],dx=Bn[0]-A[0],dz=Bn[1]-A[1];
  const arah=s=>{const x=dx*s,z=dz*s;return Math.abs(x)>Math.abs(z)?(x>0?'ke timur':'ke barat'):(z>0?'ke selatan':'ke utara')};
  const cur=w===0?'Dua arah':'Satu arah '+arah(w);
  const opt=(id,t,s,on)=>`<button class="opt" type="button" id="${id}"${on?' disabled':''}><b>${t}</b><small>${on?'Aturan sekarang':s}</small></button>`;
  showModal(`<h2>Atur arah jalan</h2><p>Ruas jalan sepanjang <b>${Math.round(e.len)} m</b>. Sekarang: <b>${cur}</b>.<br>Biaya rambu &amp; marka: <b>Rp 20 juta</b> dari kas kota.</p>
    <div class="opts">${opt('tk0','Dua arah','Kendaraan boleh lewat dari dua sisi',w===0)}${opt('tk1','Satu arah '+arah(1),'Hanya boleh lewat '+arah(1),w===1)}${opt('tk2','Satu arah '+arah(-1),'Hanya boleh lewat '+arah(-1),w===-1)}
    <button class="opt" type="button" id="tkB"><b>Batal</b><small>Pilih ruas lain</small></button></div>`,()=>{
    const go=v=>{if(S.kas<TK_COST){toast('🏛️','Kas kurang','Kas kota tidak cukup untuk memasang rambu.');return}
      const r=tkSet(e.ix,v);if(r==='buntu'){toast('⛔','Tidak bisa','Aturan ini membuat ada bagian kota yang tidak bisa dijangkau kendaraan.');return}
      if(r==='ok'){S.kas-=TK_COST;log('Tata Kota: ruas jalan '+Math.round(e.len)+' m kini '+(v?'satu arah '+arah(v):'dua arah')+'.','ok');render()}
      hideModal();tkHighlight(null);TK.sel=null};
    $('#tk0').onclick=()=>go(0);$('#tk1').onclick=()=>go(1);$('#tk2').onclick=()=>go(-1);$('#tkB').onclick=()=>{hideModal();tkHighlight(null);TK.sel=null}})}

/* klik di peta saat mode Tata Kota: pilih ruas jalan terdekat */
{const ck0=clickAt;clickAt=function(x,y){if(!TK.on)return ck0(x,y);const g=groundAt(x,y);if(!g)return;const n=nearestOnEdge(g.x,g.z);
  if(!n.e||n.d2>2.2*2.2)return;if(n.e.out){toast('⛔','Jalan provinsi','Jalan keluar kota tidak bisa diubah arahnya.');return}tkModal(n.e)}}
addEventListener('keydown',e=>{if(e.key==='Escape'&&TK.on)tkMode(false)});

const tataB=document.createElement('button');tataB.id='tataB';tataB.className='ico';tataB.type='button';tataB.title='Tata Kota: atur arah jalan';tataB.setAttribute('aria-label','Tata Kota: atur arah jalan');
tataB.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 21l4-18"/><path d="M20 21L16 3"/><path d="M12 5v2"/><path d="M12 11v2"/><path d="M12 17v2"/><path d="M15 8l3-2-3-2"/></svg>';
tataB.onclick=()=>tkMode(!TK.on);document.body.appendChild(tataB);

/* muat ulang: pasang panah & rute sesuai aturan yang tersimpan */
{const lg=loadGame;loadGame=function(){const r=lg();if(r){try{tkDrawAll();owRefresh()}catch(err){console.error('tata kota',err)}}return r}}
