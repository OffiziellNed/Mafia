/* Mafia: Kota Kecil — penyusun versi web (dipanggil Vercel: "node scripts/web.js"; hasil di web/, tidak masuk git, versi PC tidak memakainya).
   - 170-an skrip src/ digabung jadi beberapa berkas; isi & urutannya tetap, masing-masing tetap dijalankan sebagai skrip terpisah (penting: fungsi bernama sama saling menimpa antar berkas).
   - model .glb dipadatkan (titik kembar dibuang, angka dibulatkan di bawah 0,1 mm-an, gzip) lalu dikembalikan jadi .glb di browser oleh scripts/web-muat.js.
   - nama berkas memakai sidik isi, jadi browser boleh menyimpannya selamanya: kunjungan berikutnya hanya mengunduh yang berubah. */
const fs=require('fs'),path=require('path'),z=require('zlib'),cr=require('crypto');
const A=path.join(__dirname,'..'),O=path.join(A,'web'),baca=f=>fs.readFileSync(path.join(A,f)),sidik=b=>cr.createHash('sha256').update(b).digest('hex').slice(0,10);
fs.rmSync(O,{recursive:true,force:true});for(const d of['','a','m'])fs.mkdirSync(path.join(O,d),{recursive:true});
const tulis=(d,n,e,b)=>{const f=d+'/'+n+'.'+sidik(b)+e;fs.writeFileSync(path.join(O,f),b);return f};
/* ---------- model ---------- */
const zz=v=>(v<<1)^(v>>31);
/* aliran: bilangan 32 bit dipisah per byte supaya padat */
const lapis=(a)=>{const n=a.length,b=Buffer.alloc(n*4);for(let i=0;i<n;i++){const v=a[i]>>>0;b[i]=v&255;b[n+i]=v>>>8&255;b[2*n+i]=v>>>16&255;b[3*n+i]=v>>>24}return b};
const jalin=(s,st)=>{const n=s.length/st|0,o=Buffer.from(s);for(let k=0;k<st;k++)for(let i=0;i<n;i++)o[k*n+i]=s[i*st+k];return o};
function padat(b){if(b.readUInt32LE(0)!==0x46546c67)throw new Error('bukan glb');const jl=b.readUInt32LE(12),js=b.slice(20,20+jl),J=JSON.parse(js),bin=b.length>28+jl?b.slice(28+jl):Buffer.alloc(0);
 const V=J.bufferViews||[],AC=J.accessors||[],pk=V.map(()=>[]);AC.forEach((a,i)=>{if(a.bufferView!==undefined)pk[a.bufferView].push(i)});
 const polos=(i,t)=>{if(i===undefined)return false;const a=AC[i],v=V[a.bufferView];return v&&!a.sparse&&pk[a.bufferView].length===1&&!a.byteOffset&&!v.byteStride&&!v.buffer&&a.componentType===5126&&a.type===t&&v.byteLength===a.count*(t==='VEC3'?12:8)&&!((v.byteOffset||0)%4)};
 let mx=0;for(const m of J.meshes||[])for(const p of m.primitives){const a=AC[p.attributes.POSITION];if(a&&a.min)for(const q of[...a.min,...a.max])mx=Math.max(mx,Math.abs(q))}
 const sp=Math.pow(2,Math.ceil(Math.log2(mx||1))-17),sn=1/1024,su=1/16384,S=[],D=[],sudah=new Set();let cap=0;const ambil=i=>{const a=AC[i],o=V[a.bufferView].byteOffset||0,n=a.count*(a.type==='VEC3'?3:2),r=new Float64Array(n);for(let k=0;k<n;k++)r[k]=bin.readFloatLE(o+k*4);return r},masuk=(s,x)=>{S.push(s);D.push(x)};
 for(const m of J.meshes||[])for(const p of m.primitives){const P=p.attributes.POSITION,N=p.attributes.NORMAL;if(!polos(P,'VEC3')||sudah.has(AC[P].bufferView))continue;const n=AC[P].count,ok=N!==undefined&&polos(N,'VEC3')&&AC[N].count===n&&!sudah.has(AC[N].bufferView)&&!p.targets;if(p.targets)continue;
  const X=ambil(P),Y=ok?ambil(N):null;if([...X].some(v=>!isFinite(v))||(Y&&[...Y].some(v=>!isFinite(v))))continue;const M=new Map(),xs=[],ys=[],id=[],q=[0,0,0],r=[0,0,0];let hi=0;
  for(let i=0;i<n;i++){const a=[0,1,2].map(k=>Math.round(X[i*3+k]/sp)),c=Y?[0,1,2].map(k=>Math.round(Y[i*3+k]/sn)):[0,0,0],k=a+'|'+c;const t=M.get(k);/* 0 = titik baru, selain itu mundur sekian titik */id.push(t===undefined?0:hi-t);if(t===undefined){M.set(k,hi++);for(let e=0;e<3;e++){xs.push(zz(a[e]-q[e]));q[e]=a[e];if(Y){ys.push(zz(c[e]-r[e]));r[e]=c[e]}}}}
  sudah.add(AC[P].bufferView);if(ok)sudah.add(AC[N].bufferView);
  /* per sumbu, bukan selang-seling */const su3=L=>{const o=[];for(let e=0;e<3;e++)for(let i=e;i<L.length;i+=3)o.push(L[i]);return o};masuk([1,V[AC[P].bufferView].byteOffset||0,ok?V[AC[N].bufferView].byteOffset||0:-1,n,hi],Buffer.concat([lapis(su3(xs)),lapis(su3(ys)),lapis(id)]))}
 AC.forEach((a,i)=>{if(a.type==='VEC2'&&polos(i,'VEC2')&&!sudah.has(a.bufferView)){const X=ambil(i);if([...X].some(v=>!isFinite(v)||Math.abs(v)>60000))return;const o=[];for(let e=0;e<2;e++){let q=0;for(let k=e;k<X.length;k+=2){const v=Math.round(X[k]/su);o.push(zz(v-q));q=v}}sudah.add(a.bufferView);masuk([2,V[a.bufferView].byteOffset||0,a.count],lapis(o))}});
 /* sisanya disalin utuh (gambar, tulang, animasi, indeks) */let sisa=V.map((v,i)=>({v,i})).filter(({i})=>!sudah.has(i));for(const{v,i}of sisa){const a=AC[(pk[i]||[])[0]],o=v.byteOffset||0,s=bin.slice(o,o+v.byteLength),st=a&&!v.byteStride?{SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[a.type]*{5126:4,5125:4,5123:2,5121:1,5122:2,5120:1}[a.componentType]:1;masuk([0,o,s.length,st>1?st:1],st>1?jalin(s,st):s)}
 const h=Buffer.from(JSON.stringify({b:bin.length,t:b.length,jl,sp,sn,su,s:S})),hl=Buffer.alloc(4);hl.writeUInt32LE(h.length);return z.gzipSync(Buffer.concat([hl,h,js,...D]),{level:9})}
const {buka}=require('./web-muat.js');
/* hasil buka harus sama dengan aslinya kecuali pembulatan; kalau tidak, berkas asli yang dipakai */
function cocok(a,b){if(a.length!==b.length)return'ukuran';const jl=a.readUInt32LE(12);if(a.compare(b,0,28+jl,0,28+jl))return'kepala';const J=JSON.parse(a.slice(20,20+jl));let mx=0;for(const c of J.accessors||[])if(c.min&&c.type==='VEC3')for(const q of[...c.min,...c.max])mx=Math.max(mx,Math.abs(q));const tl=mx/65536+.0011;
 const o0=28+jl,pakai=new Uint8Array(a.length);for(const c of J.accessors||[]){const v=J.bufferViews[c.bufferView];if(!v||c.componentType!==5126||v.byteStride)continue;const n=c.count*{SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[c.type],o=o0+(v.byteOffset||0)+(c.byteOffset||0);for(let k=0;k<n;k++){const x=a.readFloatLE(o+k*4),y=b.readFloatLE(o+k*4);if(!(Math.abs(x-y)<=tl)&&!(x!==x&&y!==y))return'angka '+x+' '+y;pakai.fill(1,o+k*4,o+k*4+4)}}
 for(let i=o0;i<a.length;i++)if(!pakai[i]&&a[i]!==b[i])return'byte '+i;return''}
const PETA={};let m0=0,m1=0,gagal=0;for(const f of fs.readdirSync(path.join(A,'model')).sort()){const b=baca('model/'+f);m0+=b.length;if(!f.endsWith('.glb')){fs.mkdirSync(path.join(O,'model'),{recursive:true});fs.writeFileSync(path.join(O,'model',f),b);continue}
 let p;try{p=padat(b);const e=cocok(b,Buffer.from(buka(z.gunzipSync(p))));if(e)throw new Error(e)}catch(e){gagal++;console.warn('apa adanya:',f,e.message);p=z.gzipSync(b,{level:9})}
 m1+=p.length;PETA[f]=tulis('m',f.replace('.glb',''),'.bin',p)}
console.log('model',(m0/1e6).toFixed(1),'MB ->',(m1/1e6).toFixed(1),'MB, apa adanya',gagal);
/* ---------- skrip ---------- */
(async()=>{
/* three.js & loader: dari lib/ kalau ada, kalau tidak diunduh (lib/ tidak masuk git); isinya harus persis. Gagal = penyusunan gagal, situs lama tetap tayang */
const LIB={'lib/three.min.js':['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','9274bbcec8d96168626c732b5d31c775aa8cfb7eaa0599bec0c175908a2c1ce2'],'lib/GLTFLoader.js':['https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js','5c15967ba830918a9caea6338712c994c354bccd4edc4569bde411c3ec06a3e6'],'lib/OBJLoader.js':['https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/OBJLoader.js','e3c4cf3a6b061b6956e8e8d5cc360cf95da456dcced32961f859c8be6849a579']};
const pustaka=async f=>{const[u,h]=LIB[f],ok=b=>cr.createHash('sha256').update(b).digest('hex')===h;try{const b=baca(f);if(ok(b))return b}catch(e){}for(let i=0;i<4;i++){try{const b=Buffer.from(await(await fetch(u)).arrayBuffer());if(ok(b))return b}catch(e){}await new Promise(r=>setTimeout(r,1500))}throw new Error('tidak bisa mengambil '+f)};
let H=baca('index.html').toString('utf8').replace(/\r\n/g,'\n');const L=[...H.matchAll(/<script src="((?:src|lib)\/[^"]+)"><\/script>/g)].map(m=>m[1]).filter(f=>f!=='lib/three.min.js');if(L.length<100)throw new Error('daftar skrip tidak terbaca');
const semua=[];for(const f of L){if(f.startsWith('lib/')){semua.push([f,(await pustaka(f)).toString('utf8')]);continue}const s=baca(f).toString('utf8').replace(/^\uFEFF/,'').replace(/(['"])(tex\/[\w\-\/.]+\.(?:jpg|png))\1/g,(a,q,t)=>fs.existsSync(path.join(A,t))?q+t+'?v='+sidik(baca(t))+q:a);semua.push([f,s])}
/* model yang namanya tidak disebut skrip mana pun tidak diunduh di awal */const kode=semua.map(x=>x[1]).join('\n'),awal=Object.keys(PETA).filter(f=>kode.includes(f.replace('.glb',''))||/-\d+\.glb$/.test(f));console.log('model diunduh di awal',awal.length,'dari',Object.keys(PETA).length);
const muat=baca('scripts/web-muat.js').toString('utf8').replace('/*PETA*/{}',JSON.stringify(PETA)).replace('/*AWAL*/[]',JSON.stringify(awal)),B=[tulis('a','muat','.js',Buffer.from(muat))];
const total=semua.reduce((a,x)=>a+x[1].length,0),N=8;let g=[],n=0;const simpan=()=>{if(g.length){B.push(tulis('a','kode'+B.length,'.js',Buffer.from('__K('+JSON.stringify(g).replace(/\u2028|\u2029/g,c=>c==='\u2028'?'\\u2028':'\\u2029')+')')));g=[];n=0}};for(const x of semua){g.push(x);n+=x[1].length;if(n>total/N)simpan()}simpan();
/* ---------- halaman ---------- */
 const tiga=tulis('a','three','.js',await pustaka('lib/three.min.js'));
 const css=tulis('a','style','.css',baca('css/style.css'));if(/url\((?!['"]?data:)/.test(baca('css/style.css').toString()))throw new Error('css memakai berkas lain');
 H=H.replace(/<script src="(?:src|lib)\/[^"]+"><\/script>\n?/g,'').replace(/<script>(?:window\.THREE|THREE\.GLTFLoader)\|\|[^\n]*\n/g,'').replace('<link rel="stylesheet" href="css/style.css">','<link rel="stylesheet" href="'+css+'">');
 /* huruf Google tidak menahan halaman */H=H.replace(/<link href="(https:\/\/fonts\.googleapis[^"]+)" rel="stylesheet">/,'<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="$1" rel="stylesheet" media="print" onload="this.media=\'all\'">');
 if(/src="(src|lib)\/|document\.write/.test(H))throw new Error('masih ada skrip lama: ');H=H.replace('</head>',[tiga,...B].map(f=>'<script defer src="'+f+'"></script>').join('\n')+'\n</head>');fs.writeFileSync(path.join(O,'index.html'),H);
 fs.cpSync(path.join(A,'tex'),path.join(O,'tex'),{recursive:true});for(const f of['CREDITS.txt'])fs.copyFileSync(path.join(A,f),path.join(O,f));
 console.log('skrip',semua.length,'->',B.length-1,'berkas')})().catch(e=>{console.error(e);process.exit(1)});
