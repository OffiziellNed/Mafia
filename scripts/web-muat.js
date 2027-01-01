/* Mafia: Kota Kecil — pemuat versi web (hanya dipakai hasil scripts/web.js). Mengunduh model padat sejak awal & menjawab XMLHttpRequest 'model/….glb' dengan isi .glb utuh. */
(function(G){
/* kebalikan dari padat() di scripts/web.js */
function buka(u){const dv=new DataView(u.buffer,u.byteOffset,u.byteLength),hl=dv.getUint32(0,true),K=JSON.parse(new TextDecoder().decode(u.subarray(4,4+hl))),o=new Uint8Array(K.t),od=new DataView(o.buffer);let p=4+hl;
 od.setUint32(0,0x46546c67,true);od.setUint32(4,2,true);od.setUint32(8,K.t,true);od.setUint32(12,K.jl,true);od.setUint32(16,0x4e4f534a,true);o.set(u.subarray(p,p+K.jl),20);p+=K.jl;const o0=28+K.jl;if(K.t>o0-8){od.setUint32(o0-8,K.b,true);od.setUint32(o0-4,0x004e4942,true)}
 const B=new Uint8Array(K.b+4&~3),angka=n=>{const r=new Int32Array(n);for(let i=0;i<n;i++){const v=u[p+i]|u[p+n+i]<<8|u[p+2*n+i]<<16|u[p+3*n+i]<<24;r[i]=(v>>>1)^-(v&1)}p+=n*4;return r};
 for(const s of K.s){if(s[0]===1){const n=s[3],m=s[4],X=angka(m*3),Y=s[2]>=0?angka(m*3):null,P=new Float32Array(B.buffer,s[1],n*3),N=Y?new Float32Array(B.buffer,s[2],n*3):null;for(const A of[X,Y])if(A)for(let e=0;e<3;e++)for(let i=e*m+1;i<(e+1)*m;i++)A[i]+=A[i-1];let hi=0;
   for(let i=0;i<n;i++){const d=u[p+i]|u[p+n+i]<<8|u[p+2*n+i]<<16|u[p+3*n+i]<<24;const t=d?hi-d:hi++;for(let e=0;e<3;e++){P[i*3+e]=X[e*m+t]*K.sp;if(N)N[i*3+e]=Y[e*m+t]*K.sn}}p+=n*4}
  else if(s[0]===2){const n=s[2],X=angka(n*2),P=new Float32Array(B.buffer,s[1],n*2);for(let e=0;e<2;e++){let q=0;for(let i=0;i<n;i++){q+=X[e*n+i];P[i*2+e]=q*K.su}}}
  else{const[,at,n,st]=s;if(st===1)B.set(u.subarray(p,p+n),at);else{const c=n/st|0;for(let k=0;k<st;k++)for(let i=0;i<c;i++)B[at+i*st+k]=u[p+k*c+i];for(let i=c*st;i<n;i++)B[at+i]=u[p+i]}p+=n}}
 o.set(B.subarray(0,K.b),o0);return o.buffer}
if(typeof module!=='undefined'&&module.exports){module.exports={buka};return}
const PETA=/*PETA*/{},AWAL=/*AWAL*/[],J=new Map(),ambil=f=>{let j=J.get(f);if(!j){const coba=n=>fetch(PETA[f],{priority:'low'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).catch(e=>{if(n<2)return new Promise(s=>setTimeout(s,600*(n+1))).then(()=>coba(n+1));throw e});j=coba(0);j.catch(()=>{});J.set(f,j)}return j};
const gunzip=b=>new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
AWAL.forEach(ambil);
const X=XMLHttpRequest.prototype,o0=X.open,s0=X.send;X.open=function(m,u){const f=/^model\/([^?]+\.glb)/.exec(String(u));this._pdt=f&&PETA[f[1]]?f[1]:null;return o0.apply(this,arguments)};
X.send=function(){const f=this._pdt;if(!f)return s0.apply(this,arguments);const x=this,selesai=(t,r)=>{const isi={response:r,status:r?200:0,readyState:4};for(const k in isi)Object.defineProperty(x,k,{configurable:true,get:()=>isi[k]});x.dispatchEvent(new ProgressEvent(t));x.dispatchEvent(new ProgressEvent('loadend'))};
 ambil(f).then(gunzip).then(b=>{const u=new Uint8Array(b);return new DataView(b).getUint32(0,true)===0x46546c67?b:buka(u)}).then(b=>selesai('load',b),e=>{console.warn('[web] '+f,e);selesai('error',null)})};
/* jalankan tiap skrip sebagai skrip sendiri, berurutan */
G.__K=L=>{for(const[n,s]of L){const e=document.createElement('script');e.textContent=s+'\n//# sourceURL='+n;document.head.appendChild(e)}};
})(typeof window!=='undefined'?window:globalThis);
