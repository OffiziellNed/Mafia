/* Mafia: Kota Kecil — model mobil baru: Camar 1600 (sedan), Badak 4x4 (suv), Kerbau 1.5 (pickup). Menggantikan carBase (04b: sedan, pickup, polisi) & suvCar (04c), jadi berlaku untuk
   SEMUA mobil jenis itu: lalu lintas, parkiran, garasi, showroom, mobil polisi & mobil tangkap (53). Model dibuat di kode, preview: Downloads/Mobil-Baru-3D.
   Per mobil: 1 mesh bodi + 1 kaca + 1 lampu + 1 tinta + 1 plat + 4 roda. Bentuk dihitung sekali per jenis; tiap warna hanya menambah atribut warna. */
/* Model mobil: Camar 1600 (sedan), Badak 4x4 (suv), Kerbau 1.5 (pickup). Depan = +Z, satuan sama dengan game. */
const MBK=(()=>{
const YP=(()=>{const PI=Math.PI,H=PI/2,rgb=c=>{const n=parseInt(c.slice(1),16);return[(n>>16)/255,(n>>8&255)/255,(n&255)/255]};
function kit(){const B={},out={B,teks:[],baling:[],lampu:[]};
 const tri=(j,a,b,c,w)=>{const q=B[j]||(B[j]={pos:[],col:[]}),k=rgb(w);q.pos.push(...a,...b,...c);q.col.push(...k,...k,...k)};
 const quad=(j,a,b,c,d,w)=>{tri(j,a,b,c,w);tri(j,a,c,d,w)};
 /* kulit dari cincin-cincin titik; warna(i,k) */
 const kulit=(R,w,o={})=>{const T0={};for(const q of['cat','kaca','datar','air','lampu'])T0[q]=B[q]?B[q].pos.length:0;kulit0(R,w,o);if(o.tetap)return;const j=o.j||'cat',P=B[j].pos,i0=T0[j];let c=[0,0,0],n=0;for(const r of R)for(const p of r){c=c.map((v,q)=>v+p[q]);n++}c=c.map(v=>v/n);let v=0;for(let i=i0;i<P.length;i+=9){const a=P.slice(i,i+3).map((x,q)=>x-c[q]),b=P.slice(i+3,i+6).map((x,q)=>x-c[q]),d=P.slice(i+6,i+9).map((x,q)=>x-c[q]);v+=a[0]*(b[1]*d[2]-b[2]*d[1])+a[1]*(b[2]*d[0]-b[0]*d[2])+a[2]*(b[0]*d[1]-b[1]*d[0])}if(v<0)for(let i=i0;i<P.length;i+=9)for(let q=0;q<3;q++){const t=P[i+3+q];P[i+3+q]=P[i+6+q];P[i+6+q]=t}};
 const kulit0=(R,w,o={})=>{const j=o.j||'cat',n=R[0].length,W=typeof w==='function'?w:()=>w;for(let i=0;i+1<R.length;i++)for(let k=0;k<(o.buka?n-1:n);k++){const a=R[i][k],b=R[i][(k+1)%n],c=R[i+1][(k+1)%n],d=R[i+1][k];const f=W(i,k);if(f)o.balik?quad(j,a,d,c,b,f):quad(j,a,b,c,d,f)}
  if(!o.buka&&!o.bolong)for(const[r,s]of[[R[0],1],[R[R.length-1],0]]){const m=[0,1,2].map(q=>r.reduce((t,p)=>t+p[q],0)/n);for(let k=0;k<n;k++){const a=r[k],b=r[(k+1)%n];(s?!o.balik:o.balik)?tri(j,m,b,a,o.tutup||W(0,k)||'#ffffff'):tri(j,m,a,b,o.tutup||W(0,k)||'#ffffff')}}};
 const putar=(p,rx,ry,rz)=>{let[x,y,z]=p,c,s;c=Math.cos(rx);s=Math.sin(rx);[y,z]=[y*c-z*s,y*s+z*c];c=Math.cos(ry);s=Math.sin(ry);[x,z]=[x*c+z*s,-x*s+z*c];c=Math.cos(rz);s=Math.sin(rz);[x,y]=[x*c-y*s,x*s+y*c];return[x,y,z]};
 /* balok bersudut tumpul (alas di y) */
 const box=(x,y,z,w,h,d,c,o={})=>{const r=Math.min(o.r===undefined?.02:o.r,w*.3,h*.3,d*.3),X=w/2,Z=d/2,ring=(a,yy)=>[[X-a,-Z+a+r],[X-a,Z-a-r],[X-a-r,Z-a],[-X+a+r,Z-a],[-X+a,Z-a-r],[-X+a,-Z+a+r],[-X+a+r,-Z+a],[X-a-r,-Z+a]].map(([u,v])=>{const p=putar([u,yy-h/2,v],o.rx||0,o.ry||0,o.rz||0);return[p[0]+x,p[1]+y+h/2,p[2]+z]});kulit([ring(r,0),ring(0,r),ring(0,h-r),ring(r,h)],c,{j:o.j,tutup:c,balik:1})};
 /* batang dari a ke b */
 const batang=(a,b,r,c,o={})=>{const n=o.n||6,d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1,u=d.map(v=>v/l),t=Math.abs(u[1])>.9?[1,0,0]:[0,1,0],p=[u[1]*t[2]-u[2]*t[1],u[2]*t[0]-u[0]*t[2],u[0]*t[1]-u[1]*t[0]],pl=Math.hypot(...p),P=p.map(v=>v/pl),Q=[u[1]*P[2]-u[2]*P[1],u[2]*P[0]-u[0]*P[2],u[0]*P[1]-u[1]*P[0]],rg=(m,rr)=>Array.from({length:n},(_,i)=>{const w=i/n*PI*2,s=Math.sin(w)*rr,k=Math.cos(w)*rr;return[0,1,2].map(q=>m[q]+P[q]*k+Q[q]*s)});kulit([rg(a,r),rg(b,o.r2===undefined?r:o.r2)],c,{j:o.j})};
 const bola=(x,y,z,r,c,o={})=>{const R=[];for(let i=0;i<=(o.m||7);i++){const v=-H+PI*Math.max(.02,Math.min(.98,i/(o.m||7)))*(o.st?.5:1)+(o.st?H:0),cr=Math.cos(v)*r;R.push(Array.from({length:o.n||12},(_,k)=>{const w=k/(o.n||12)*PI*2;return[x+Math.cos(w)*cr*(o.sx||1),y+Math.sin(v)*r*(o.sy||1),z+Math.sin(w)*cr*(o.sz||1)]}))}kulit(R,c,{j:o.j,balik:1})};
 return Object.assign(out,{tri,quad,kulit,box,batang,bola,putar})}

function halus(pos,sudut){const n=pos.length/9,F=[],M=new Map(),N=new Float32Array(pos.length),kos=Math.cos(sudut),kc=i=>Math.round(pos[i]*2e3)+','+Math.round(pos[i+1]*2e3)+','+Math.round(pos[i+2]*2e3);
 for(let t=0;t<n;t++){const p=t*9,a=[pos[p+3]-pos[p],pos[p+4]-pos[p+1],pos[p+5]-pos[p+2]],b=[pos[p+6]-pos[p],pos[p+7]-pos[p+1],pos[p+8]-pos[p+2]],c=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],l=Math.hypot(...c)||1e-9;F.push([c[0]/l,c[1]/l,c[2]/l,l]);for(let k=0;k<3;k++){const q=kc(p+k*3);(M.get(q)||M.set(q,[]).get(q)).push(t)}}
 for(let t=0;t<n;t++)for(let k=0;k<3;k++){const p=t*9+k*3,f=F[t],s=[0,0,0];for(const u of M.get(kc(p))){const g=F[u];if(f[0]*g[0]+f[1]*g[1]+f[2]*g[2]<kos)continue;for(let q=0;q<3;q++)s[q]+=g[q]*g[3]}const l=Math.hypot(...s)||1;for(let q=0;q<3;q++)N[p+q]=s[q]/l}return N}
function geo(T,q,sudut){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(q.pos,3));g.setAttribute('color',new T.Float32BufferAttribute(q.col,3));g.setAttribute('normal',new T.BufferAttribute(halus(q.pos,sudut),3));return g}
return{kit,geo,halus}})();
const PI=Math.PI,H=PI/2,HT='#26262b',KR='#d6d8d8',GL='#8fc3d6',GL2='#d8eff6',KT='#17181c',LD='#fff3c4',MR='#d23b2e',OR='#f08a24',AB='#4a4b50';
const lin=(T,z)=>{if(z<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(z<=T[i][0]){const a=T[i-1],b=T[i];return a[1]+(b[1]-a[1])*(z-a[0])/(b[0]-a[0])}return T[T.length-1][1]};
const gelap=(c,f)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(c.slice(i,i+2),16)*f))).toString(16).padStart(2,'0')).join('');
const kecilJ=(K,f,a)=>{const j=K.B[f],n=j?j.pos.length:0;a();if(K.B[f]&&K.B[f].pos.length>n)(K.kecil=K.kecil||[]).push([n,K.B[f].pos.length])};
const balok=K=>(x,y,z,w,h,d,c,o={})=>{const X=w/2,Z=d/2,rg=yy=>[[X,-Z],[X,Z],[-X,Z],[-X,-Z]].map(([u,v])=>{const p=K.putar([u,yy-h/2,v],o.rx||0,o.ry||0,o.rz||0);return[p[0]+x,p[1]+y+h/2,p[2]+z]});K.kulit([rg(0),rg(h)],c,{tutup:c,balik:1})};
function alat(){const K=YP.kit(),{tri}=K,bx=K.box,bk=balok(K),bt=K.batang;K.batang=(a,b,r,c,o={})=>{const f=()=>bt(a,b,r,c,Object.assign({},o,{n:r<.016?4:r<.03?6:o.n}));r<.016?kecilJ(K,o.j||'cat',f):f()};K.box=(x,y,z,w,h,d,c,o={})=>{const q=o.r!==undefined&&o.r<=.012||Math.min(w,h,d)<.03;q&&Math.max(w,h,d)<.3?kecilJ(K,o.j||'cat',()=>bk(x,y,z,w,h,d,c,o)):(q?bk:bx)(x,y,z,w,h,d,c,o)};
 /* poligon datar, dibalik kalau perlu supaya menghadap n */
 const muka=(j,P,w,n)=>{const[a,b,c]=P,u=[0,1,2].map(q=>b[q]-a[q]),v=[0,1,2].map(q=>P[P.length-1][q]-a[q]),m=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],s=m[0]*n[0]+m[1]*n[1]+m[2]*n[2]>=0;for(let i=1;i+1<P.length;i++)s?tri(j,P[0],P[i],P[i+1],w):tri(j,P[0],P[i+1],P[i],w)};
 /* sudut poligon 2D dibulatkan */
 const bulat=(P,r)=>{const o=[];P.forEach((p,i)=>{const a=P[(i+P.length-1)%P.length],b=P[(i+1)%P.length],t=q=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),f=Math.min(.45,r/l);return[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f]},A=t(a),C=t(b);for(const s of[0,.33,.67,1])o.push([0,1].map(q=>(1-s)*(1-s)*A[q]+2*s*(1-s)*p[q]+s*s*C[q]))});return o};
 const cakram=(j,x,y,z,r,w,s=1,n=18)=>muka(j,Array.from({length:n},(_,i)=>[x+Math.cos(i/n*2*PI)*r,y+Math.sin(i/n*2*PI)*r,z]),w,[0,0,s]);
 const lampu=(x,y,z,r,s=1)=>{K.batang([x,y,z-s*.03],[x,y,z+s*.014],r*1.22,KR,{n:18});K.batang([x,y,z],[x,y,z+s*.018],r*1.02,HT,{n:18});cakram('lampu',x,y,z+s*.021,r*.94,LD,s);cakram('lampu',x-r*.25,y+r*.28,z+s*.024,r*.3,'#ffffff',s,10)};
 const kotak=(j,x,y,z,w,h,c,s=1,r=.012)=>muka(j,bulat([[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],r).map(p=>[p[0],p[1],z]),c,[0,0,s]);
 return Object.assign(K,{muka,bulat,cakram,lampu,kotakL:kotak})}
/* bodi: cincin penampang sepanjang z, dengan lengkung roda */
function bodi(K,o,c){const{RD,R,AX}=o,le=(z)=>{let y=lin(o.dasar,z);for(const w of RD){const d=Math.abs(z-w);if(d<R-(o.ns?1e-3:0))y=Math.max(y,AX+Math.sqrt(R*R-d*d))}return y},Z=new Set([o.z0,o.z1]);
 for(const T of[o.lebar,o.dek])for(const[z]of T)if(z>o.z0&&z<o.z1)Z.add(z);const ns=o.ns||10;for(const w of RD)for(let i=0;i<=ns;i++){const z=w-(o.ns&&(i===1||i===ns-1)?(i===1?1:-1)*(R-.0045):Math.cos(i/ns*PI)*R);if(z>o.z0&&z<o.z1)Z.add(+z.toFixed(4))}
 if(o.pintu){Z.add(o.pintu[0]);Z.add(o.pintu[1])}const L=[...Z].sort((a,b)=>a-b).filter((z,i,A)=>!i||z-A[i-1]>.004),P=z=>{const W=lin(o.lebar,z),D=lin(o.dek,z),b=le(z),l=Math.min(b+.0,D-.07),m=Math.max(o.gz?lin(o.gz,z):o.garis,l+.01),s=Math.max(D-.035,m+.01),dl=o.bak||0;return o.prof?o.prof(z,W,D,b,l,m,s):dl?[[0,b+.05],[W*.8,b+.05],[W*.975,l],[W,m],[W*.99,D-.015],[W*.97,D],[W*.97-.045,D],[W*.97-.055,dl],[0,dl]]:[[0,b],[W*.8,b],[W*.965,l],[W,m],[W*.985,s],[W*.93,D],[W*.6,D+.012],[W*.3,D+.017],[0,D+.018]]};
 const n=9,rg=L.map(z=>{const q=P(z);return[...q.map(p=>[p[0],p[1],z]),...q.slice(1,-1).reverse().map(p=>[-p[0],p[1],z])]});
 K.kulit(rg,(i,k)=>{const h=k<n-1?k:2*(n-1)-1-k;const zt=(L[i]+L[i+1])/2;return h===0||h===1?KT:o.pintu&&h<4&&zt>o.pintu[0]&&zt<o.pintu[1]?o.pintu[2]:o.bak&&h>=6?(h===7?(o.lantai||AB):gelap(c,.8)):c},{bolong:!!o.bak,tutup:c});
 /* x permukaan sisi pada (z,y) */const X=(z,y)=>{const q=P(z);for(let i=2;i<4;i++)if(y<=q[i+1][1]||i===3){const a=q[i],b=q[i+1],t=Math.max(0,Math.min(1,(y-a[1])/((b[1]-a[1])||1)));return a[0]+(b[0]-a[0])*t}};
 const garis=(pts,t,w,e=.004)=>{for(const g of[1,-1])for(let i=0;i+1<pts.length;i++){const[a,b]=[pts[i],pts[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l*t/2,ny=(b[0]-a[0])/l*t/2,N=Math.max(1,Math.ceil(l/.09));for(let s=0;s<N;s++){const f=u=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],p=f(s/N),q=f((s+1)/N),T=(z,y)=>[g*(X(z,y)+e),y,z];K.muka('datar',[T(p[0]+nx,p[1]+ny),T(q[0]+nx,q[1]+ny),T(q[0]-nx,q[1]-ny),T(p[0]-nx,p[1]-ny)],w,[g,0,0])}}};
 /* bibir lengkung roda */
 const bibir=(t,tb,w,N=10,e=0)=>{for(const g of[1,-1])for(const zw of RD){const Q=[];for(let i=0;i<=N;i++){const a=-e+(PI+2*e)*i/N,cs=-Math.cos(a),sn=Math.sin(a),p=r=>[zw+cs*r,AX+sn*r],i1=p(R-.004),i2=p(R+t),x1=X(i1[0],i1[1]),x2=X(i2[0],i2[1]);Q.push([[g*(x1-.05),i1[1],i1[0]],[g*(Math.max(x1,x2)+tb),i1[1],i1[0]],[g*(Math.max(x1,x2)+tb*.8),i2[1]-.004*sn,i2[0]],[g*(x2-.004),i2[1]+tb*.35*sn,i2[0]+cs*tb*.35]])}
   for(let i=0;i<N;i++){const am=-e+(PI+2*e)*(i+.5)/N,cs=-Math.cos(am),sn=Math.sin(am),A=Q[i],B=Q[i+1];K.muka('cat',[A[0],B[0],B[1],A[1]],w,[0,-sn,-cs]);K.muka('cat',[A[1],B[1],B[2],A[2]],w,[g,0,0]);K.muka('cat',[A[2],B[2],B[3],A[3]],w,[g*.6,sn,cs])}
   for(const A of[Q[0],Q[N]])K.muka('cat',A,w,[0,-1,0])}};
 /* sekat ruang roda: tidak tembus pandang dari samping */for(const w of RD)K.box(0,AX-.02,w,.54,R+.01-(o.bak?Math.max(0,AX+R-o.bak+.03):0),R*1.5,KT,{r:.004});
 /* tinggi permukaan atas (kap) pada (x,z) */const Y=(x,z)=>{const q=P(z);x=Math.abs(x);for(let i=q.length-1;i>0;i--){const a=q[i],b=q[i-1];if(x<=b[0]||i===1){const t=Math.max(0,Math.min(1,(x-a[0])/((b[0]-a[0])||1)));return a[1]+(b[1]-a[1])*t}}};
 return{X,Y,garis,bibir}}
/* kabin: limas terpancung bersudut tumpul + kaca berbingkai */
function kabin(K,o,c){const r=o.r||.05,cin=(y,w,z0,z1,q)=>[[w-q,y,z0],[w,y,z0+q],[w,y,z1-q],[w-q,y,z1],[-w+q,y,z1],[-w,y,z1-q],[-w,y,z0+q],[-w+q,y,z0]],a=o.atap||c;
 const T=t=>cin(o.y0+(o.y1-o.y0)*t,o.wb+(o.wt-o.wb)*t,o.zb0+(o.zt0-o.zb0)*t,o.zb1+(o.zt1-o.zb1)*t,r);
 K.kulit([T(0),T(1),cin(o.y1+.018,o.wt-.02,o.zt0+.025,o.zt1-.03,r),cin(o.y1+.03,o.wt-.075,o.zt0+.085,o.zt1-.09,r)],(i)=>i?a:c,{tutup:a});
 const h=o.y1-o.y0,sis=(g,e)=>([z,t])=>[g*(o.wb+(o.wt-o.wb)*t+e),o.y0+h*t,z],dpn=(s,e)=>([u,t])=>{const w=o.wb+(o.wt-o.wb)*t-r;return[u*w,o.y0+h*t,(s>0?o.zb1+(o.zt1-o.zb1)*t:o.zb0+(o.zt0-o.zb0)*t)+s*e]};
 const pusat=P=>[0,1].map(q=>P.reduce((s,p)=>s+p[q],0)/P.length),kecil=(P,a,b)=>{const m=pusat(P);return P.map(p=>[p[0]+(m[0]-p[0]>0?1:-1)*a,p[1]+(m[1]-p[1]>0?1:-1)*b])};
 const kaca=(P,F,n,ku,kv,sr)=>{/* o.rata: tebal bingkai kaca sama di semua sisi (dihitung dalam ukuran nyata, bukan koordinat miring) */const sk=o.rata&&(Math.abs(n[0])>.5?[1,Math.hypot(h,o.wb-o.wt)]:[(o.wb+o.wt)/2-r,Math.hypot(h,n[2]>0?o.zb1-o.zt1:o.zb0-o.zt0)]),PM=sk&&P.map(p=>[p[0]*sk[0],p[1]*sk[1]]),un=L=>L.map(p=>[p[0]/sk[0],p[1]/sk[1]]);K.muka(sk?'lampu':'datar',(sk?un(lengkung(PM,.04)):K.bulat(P,o.br||.05)).map(F(.003)),sk?'#17181c':HT,n);const D=sk?un(lengkung(geser(PM,o.rata),.04-o.rata)):kecil(P,ku,kv);K.muka('kaca',(sk?D:K.bulat(D,(o.br||.05)*.7)).map(F(.006)),GL,n);
  const u0=Math.min(...D.map(p=>p[0])),u1=Math.max(...D.map(p=>p[0])),v0=Math.min(...D.map(p=>p[1])),v1=Math.max(...D.map(p=>p[1])),dv=v1-v0,du=u1-u0;for(const[s,l]of sr||[[.4,.13],[.62,.05]]){const a=v0+dv*.1,b=v1-dv*.12;const Q=potong([[u0+du*(s-.12),a],[u0+du*(s-.12+l),a],[u0+du*(s+.1+l),b],[u0+du*(s+.1),b]],sk?un(geser(PM,o.rata+.014)):kecil(D,.012,.03));if(Q.length>2)K.muka('kaca',Q.map(F(.009)),GL2,n)}};
 /* bingkai luar menyatukan beberapa kaca samping */if(o.bingkai)for(const g of[1,-1]){const q=Math.hypot(h,o.wb-o.wt);K.muka('lampu',lengkung(o.bingkai.map(p=>[p[0],p[1]*q]),.04).map(p=>sis(g,.0025)([p[0],p[1]/q])),'#17181c',[g,.2,0])}
 for(const g of[1,-1])for(const P of o.jendela)kaca(P,e=>sis(g,e),[g,.2,0],.014,.045);
 kaca([[-.98,.08],[.98,.08],[.97,.93],[-.97,.93]],e=>dpn(1,e),[0,.4,1],.045,.05,[[.3,.1],[.46,.04]]);kaca(o.blk||[[-.94,.14],[.94,.14],[.92,.9],[-.92,.9]],e=>dpn(-1,e),[0,.4,-1],.05,.06,[[.55,.09],[.7,.04]]);
 /* penyeka kaca */for(const u of[-.55,.25]){const f=dpn(1,.016);K.batang(f([u,.1]),f([u+.42,.42]),.006,HT,{n:4})}
 return{sis,dpn}}
/* panel hitam di pangkal kaca depan (cowl): mengikuti kap, ujung meruncing ke pilar, berkisi udara, plus tepi hitam di bawah kaca
   o = ukuran kabin, D = [[bagian lebar 0..1, panjang ke depan]…] */
function cowl(K,b,o,D,xm,kisi){const HB='#17181c',{muka}=K,h=o.y1-o.y0,r=o.r||.05,
 zk=y=>o.zb1+(o.zt1-o.zb1)*(y-o.y0)/h,wk=y=>o.wb+(o.wt-o.wb)*(y-o.y0)/h-r,
 blk=x=>{let z=o.zb1;for(let i=0;i<8;i++){const y=b.Y(x,z);z=zk(y)-Math.max(0,Math.abs(x)-wk(y))}return z},
 maju=x=>lin(D,Math.abs(x)/xm),ttk=(x,f,e)=>{const z=blk(x)-.006+(maju(x)+.006)*f;return[x,b.Y(x,z)+e,z]},N=28,XS=Array.from({length:N+1},(_,i)=>-xm+2*xm*i/N);
 for(let i=0;i<N;i++){const p=XS[i],q=XS[i+1];for(let k=0;k<3;k++)muka('lampu',[ttk(p,k/3,.009),ttk(q,k/3,.009),ttk(q,(k+1)/3,.009),ttk(p,(k+1)/3,.009)],HB,[0,1,.1]);
  /* bibir depan */const A=ttk(p,1,.009),B=ttk(q,1,.009);muka('lampu',[A,B,[B[0],B[1]-.012,B[2]+.005],[A[0],A[1]-.012,A[2]+.005]],HB,[0,.3,1]);
  /* tepi hitam di kaca */const kc=(x,t)=>{const y=b.Y(x,blk(x))+t;return[x,y,zk(y)+.011]};if(Math.max(Math.abs(p),Math.abs(q))<=wk(b.Y(p,blk(p))))muka('lampu',[kc(p,-.004),kc(q,-.004),kc(q,.026),kc(p,.026)],HB,[0,.4,1])}
 /* kisi udara miring, simetris */for(const g of[1,-1])for(let x=kisi[0];x<=kisi[1];x+=.019){const c=(u,f)=>{const v=ttk(g*u,f,.0115);return v};muka('datar',[c(x,.3),c(x+.008,.3),c(x+.018,.74),c(x+.01,.74)],'#565b66',[0,1,.1])}
 /* dudukan wiper */const y0=b.Y(.15,blk(.15)),t0=(y0-o.y0)/h;for(const u of[-.55,.25]){const x=(u+.42*(t0-.1)/.32)*wk(y0),q=ttk(x,.12,.004);K.batang(q,[q[0],q[1]+.016,q[2]],.0125,HT,{n:8})}}
/* geser tepi poligon cembung ke dalam sejauh d */
const geser=(L,d)=>{const n=L.length,A=L.reduce((t,p,i)=>{const q=L[(i+1)%n];return t+p[0]*q[1]-q[0]*p[1]},0)>0?1:-1,N=L.map((p,i)=>{const q=L[(i+1)%n],x=q[0]-p[0],y=q[1]-p[1],l=Math.hypot(x,y)||1;return[-y/l*A,x/l*A]});return L.map((p,i)=>{const a=N[(i+n-1)%n],b=N[i],k=d/Math.max(.05,1+a[0]*b[0]+a[1]*b[1]);return[p[0]+(a[0]+b[0])*k,p[1]+(a[1]+b[1])*k]})};
/* sudut poligon jadi busur lingkaran jari-jari R */
const lengkung=(P,R)=>{const o=[];P.forEach((p,i)=>{const a=P[(i+P.length-1)%P.length],b=P[(i+1)%P.length],u=q=>{const x=q[0]-p[0],y=q[1]-p[1],l=Math.hypot(x,y);return[x/l,y/l,l]},A=u(a),C=u(b),h=Math.acos(Math.max(-1,Math.min(1,A[0]*C[0]+A[1]*C[1])))/2,r=Math.min(R,.48*Math.min(A[2],C[2])*Math.tan(h)),t=r/Math.tan(h),m=[A[0]+C[0],A[1]+C[1]],ml=Math.hypot(...m),c=[0,1].map(q=>p[q]+m[q]/ml*r/Math.sin(h)),s=[p[0]+A[0]*t-c[0],p[1]+A[1]*t-c[1]],e=[p[0]+C[0]*t-c[0],p[1]+C[1]*t-c[1]];for(let k=0;k<=5;k++){const x=s[0]+(e[0]-s[0])*k/5,y=s[1]+(e[1]-s[1])*k/5,l=Math.hypot(x,y)||1;o.push([c[0]+x/l*r,c[1]+y/l*r])}});return o};
/* irisan poligon P dengan poligon cembung C: pantulan tidak keluar dari kaca */
const potong=(P,C)=>{const L=C.reduce((t,p,i)=>{const q=C[(i+1)%C.length];return t+p[0]*q[1]-q[0]*p[1]},0)>0?1:-1;C.forEach((p,i)=>{const q=C[(i+1)%C.length],d=v=>L*((q[0]-p[0])*(v[1]-p[1])-(q[1]-p[1])*(v[0]-p[0])),o=[];P.forEach((v,k)=>{const w=P[(k+1)%P.length],a=d(v),b=d(w);if(a>=0)o.push(v);if(a*b<0){const t=a/(a-b);o.push([v[0]+(w[0]-v[0])*t,v[1]+(w[1]-v[1])*t])}});P=o});return P};
const spion=(K,x,y,z,c)=>{for(const g of[1,-1]){K.batang([g*(x-.02),y-.03,z],[g*(x+.035),y,z],.01,HT,{n:5});K.box(g*(x+.055),y-.03,z,.07,.075,.045,c,{r:.015});K.kotakL('kaca',g*(x+.055),y+.008,z-.0245,.05,.05,GL2,-1)}};
const plat=(K,y,z)=>{const s=z>0?1:-1;K.box(0,y-.035,z-s*.004,.24,.075,.016,KR,{r:.006});K.kotakL('datar',0,y+.002,z+s*.006,.22,.06,KT,s,.006);K.teks.push({t:'B 1600 TS',x:0,y:y+.002,z:z+s*.0085,ry:s>0?0:PI,w:.19,h:.05,c:'#f7f5ef'})};
/* karet lumpur: ujung atas t masuk ke kolong bak, dijepit pelat besi di tinggi j */
const lapisLumpur=(K,x,z,w,t,j)=>{for(const g of[1,-1]){K.box(g*x,.065,z,w,t-.065,.014,HT,{r:.004});K.box(g*x,j,z-.01,w+.004,.02,.01,'#7d7f83',{r:.003})}};
/* pipa menyusuri titik [x,y,z,r] */
const pipa=(K,T,c,n=12)=>K.kulit(T.map(([x,y,z,r])=>Array.from({length:n},(_,i)=>{const a=i/n*2*PI;return[x+Math.cos(a)*r,y+Math.sin(a)*r,z]})),c,{tutup:c});
/* ================= CAMAR 1600 ================= */
function sedan(c,V={}){const K=alat(),{box,batang,kotakL}=K,A={z0:-.965,z1:.965,RD:[-.6,.6],R:.212,AX:.17,garis:.345,dasar:[[-.965,.215],[-.88,.17],[.86,.17],[.965,.2]],
  lebar:[[-.965,.375],[-.93,.4],[-.8,.42],[-.3,.43],[.4,.43],[.75,.42],[.92,.4],[.965,.375]],dek:[[-.965,.475],[-.935,.505],[-.65,.525],[-.2,.53],[.36,.53],[.6,.515],[.88,.487],[.965,.445]]};
 if(V.pintu)A.pintu=[-.36,.36,V.pintu];const b=bodi(K,A,c);b.bibir(.022,.008,KR);
 kabin(K,{y0:.52,y1:.805,zb0:-.68,zb1:.4,zt0:-.43,zt1:.08,wb:.4,wt:.335,r:.045,br:.045,jendela:[[[-.075,.1],[.31,.1],[.075,.9],[-.075,.9]],[[-.5,.1],[-.115,.1],[-.115,.9],[-.375,.9]]]},V.atap||c);
 /* lis krom, garis pintu, gagang */b.garis([[-.94,.372],[-.815,.372]],.022,KR,.007);b.garis([[-.385,.372],[.385,.372]],.022,KR,.007);b.garis([[.815,.372],[.94,.372]],.022,KR,.007);
 for(const z of[.36,-.095])b.garis([[z,.185],[z,.51]],.009,HT);b.garis([[-.36,.36],[-.42,.51]],.009,HT);b.garis([[-.36,.36],[-.36,.2]],.009,HT);b.garis([[-.37,.188],[.37,.188]],.03,HT,.003);for(const z of[-.02,-.3])b.garis([[z-.045,.455],[z+.045,.455]],.02,KR,.014);
 /* garis kap & bagasi */for(const s of[1,-1])batang([s*.3,.546,.42],[s*.27,.5,.93],.005,gelap(c,.62),{n:4});batang([-.34,.545,-.7],[.34,.545,-.7],.005,gelap(c,.62),{n:4});
 /* muka: panel gril hitam, bingkai krom, lampu bulat ganda */box(0,.275,.955,.72,.155,.035,KR,{r:.012});box(0,.287,.962,.69,.131,.035,HT,{r:.01});for(let i=0;i<4;i++)box(0,.304+i*.026,.978,.3,.007,.01,KR,{r:.002});box(0,.325,.984,.05,.05,.012,'#c8302a',{r:.01});
 for(const s of[1,-1]){K.lampu(s*.285,.352,.975,.052);K.lampu(s*.193,.352,.975,.036);kotakL('lampu',s*.355,.352,.9805,.018,.09,OR,1,.005)}
 for(const s of[1,-1]){/* bumper */const z=s*.99;box(0,.185,z,.84,.075,.06,KR,{r:.022});box(0,.208,z+s*.012,.82,.026,.05,HT,{r:.008});for(const g of[1,-1]){box(g*.415,.19,s*.945,.04,.065,.13,KR,{r:.016});box(g*.2,.172,z+s*.012,.035,.1,.062,KR,{r:.012})}}
 /* belakang */box(0,.33,-.957,.7,.1,.03,HT,{r:.01});for(const s of[1,-1]){kotakL('lampu',s*.27,.38,-.9735,.13,.074,MR,-1);kotakL('lampu',s*.183,.38,-.9735,.032,.074,'#fff6e2',-1,.005);kotakL('lampu',s*.347,.38,-.9735,.012,.074,OR,-1,.004);kotakL('lampu',s*.27,.395,-.976,.1,.014,'#ff8a72',-1,.004)}
 plat(K,.215,1.029);plat(K,.375,-.978);batang([.25,.15,-.85],[.25,.15,-1.03],.022,'#8b8d90',{n:10});K.cakram('datar',.25,.15,-1.0315,.016,KT,-1,10);
 spion(K,.4,.575,.33,KR);batang([-.33,.53,.62],[-.36,.86,.5],.004,HT,{n:4});
 K.roda=[[.38,.6,.17,.14],[-.38,.6,.17,.14],[.38,-.6,.17,.14],[-.38,-.6,.17,.14]];return K}
/* ================= KERBAU 1.5 ================= */
function pickup(c){const K=alat(),{box,batang,kotakL}=K;
 const b=bodi(K,{z0:-.2,z1:.965,RD:[.6],R:.216,AX:.17,garis:.37,dasar:[[-.2,.185],[.88,.185],[.965,.21]],lebar:[[-.2,.425],[.4,.425],[.75,.418],[.92,.4],[.965,.38]],dek:[[-.2,.565],[.36,.565],[.6,.55],[.86,.525],[.94,.5],[.965,.47]]},c);
 const k=bodi(K,{z0:-.955,z1:-.235,RD:[-.6],R:.216,AX:.17,garis:.37,bak:.5,lantai:'#b98650',dasar:[[-.955,.215],[-.235,.215]],lebar:[[-.955,.432],[-.235,.432]],dek:[[-.955,.665],[-.235,.665]]},c);
 b.bibir(.022,.008,gelap(c,.62));k.bibir(.022,.008,gelap(c,.62));
 kabin(K,{y0:.555,y1:.855,zb0:-.195,zb1:.4,zt0:-.15,zt1:.12,wb:.4,wt:.34,r:.04,br:.045,jendela:[[[-.1,.1],[.315,.1],[.105,.9],[-.075,.9]]]},c);
 /* bak: dinding depan, pintu belakang, papan, lis tekan, kait */box(0,.2,-.243,.86,.47,.03,c,{r:.01});box(0,.24,-.952,.862,.43,.034,c,{r:.012});box(0,.3,-.972,.62,.09,.01,gelap(c,.85),{r:.004});
 for(let i=1;i<7;i++)batang([-.38+i*.1086,.502,-.26],[-.38+i*.1086,.502,-.93],.004,'#8a5f34',{n:4});for(const y of[.6,.52])k.garis([[-.93,y],[-.26,y]],.012,gelap(c,.72));for(const g of[1,-1])for(const z of[-.32,-.5,-.7,-.88])box(g*.443,.625,z,.02,.022,.035,KR,{r:.004});
 for(const g of[1,-1]){batang([g*.395,.69,-.25],[g*.395,.69,-.94],.014,HT,{n:6});for(const z of[-.26,-.6,-.93])batang([g*.395,.66,z],[g*.395,.69,z],.011,HT,{n:5})}
 /* rak kepala */for(const g of[1,-1])batang([g*.36,.66,-.245],[g*.34,.93,-.245],.015,HT,{n:6});for(const y of[.93,.79])batang([-.35,y,-.245],[.35,y,-.245],.014,HT,{n:6});for(const x of[-.12,.12])batang([x,.665,-.245],[x,.93,-.245],.01,HT,{n:5});
 /* pintu */b.garis([[.37,.21],[.37,.55]],.009,HT);b.garis([[-.13,.21],[-.13,.55]],.009,HT);b.garis([[-.13,.21],[.37,.21]],.009,HT);b.garis([[-.075,.49],[.015,.49]],.022,HT,.014);b.garis([[-.19,.43],[.385,.43]],.014,'#f7f5ef');b.garis([[-.19,.405],[.385,.405]],.014,'#f7f5ef');k.garis([[-.94,.43],[-.815,.43]],.014,'#f7f5ef');k.garis([[-.385,.43],[-.25,.43]],.014,'#f7f5ef');
 for(const s of[1,-1])batang([s*.27,.58,.42],[s*.25,.528,.92],.005,gelap(c,.62),{n:4});
 /* muka */box(0,.29,.955,.74,.16,.034,'#f1efe8',{r:.02});box(0,.312,.963,.34,.115,.034,HT,{r:.01});for(let i=0;i<3;i++)box(0,.332+i*.033,.98,.32,.011,.008,KR,{r:.002});for(const s of[1,-1]){K.lampu(s*.27,.372,.972,.06);kotakL('lampu',s*.27,.294+.004,.9735,.09,.02,OR,1,.005)}
 box(0,.17,.985,.86,.1,.06,HT,{r:.02});for(const s of[1,-1]){box(s*.42,.18,.94,.035,.08,.12,HT,{r:.012});box(s*.3,.2,1.017,.07,.035,.01,'#f7f5ef',{r:.004})}
 /* belakang */box(0,.155,-.985,.8,.06,.05,HT,{r:.014});for(const s of[1,-1]){box(s*.375,.285,-.968,.075,.14,.02,HT,{r:.006});kotakL('lampu',s*.375,.39,-.9795,.056,.045,OR,-1,.005);kotakL('lampu',s*.375,.338,-.9795,.056,.045,MR,-1,.005);kotakL('lampu',s*.375,.304,-.9795,.056,.016,'#fff6e2',-1,.003)}batang([-.12,.61,-.976],[.12,.61,-.976],.011,HT,{n:5});
 plat(K,.222,1.018);plat(K,.262,-.978);spion(K,.41,.63,.34,HT);lapisLumpur(K,.352,-.826,.125,.29,.19);
 /* knalpot: pipa dari mesin, tabung peredam, pipa belakang, ujung bulat berlubang, gantungan ke sasis */{const PK='#7d7f83',x=-.13,X=-.2;pipa(K,[[x,.17,.62,.015],[x,.15,.5,.015],[x,.135,.4,.015],[x,.135,-.06,.015]],PK,10);
  pipa(K,[[x,.14,-.05,.017],[x,.143,-.075,.042],[x,.143,-.315,.042],[x,.14,-.34,.017]],'#9b9da1',14);pipa(K,[[x,.13,-.33,.015],[x,.122,-.44,.015],[x-.02,.12,-.56,.015],[X+.02,.12,-.7,.015],[X,.12,-.8,.015],[X,.12,-.99,.015]],PK,10);
  pipa(K,[[X,.12,-.965,.0205],[X,.12,-1.035,.0225]],KR,14);K.cakram('datar',X,.12,-1.0365,.0165,'#17181c',-1,14);for(const[a,z,h]of[[x,-.12,.12],[x,-.27,.12],[X,-.93,.17]])box(a,z<-.9?.12:.16,z,.012,h,.018,HT,{r:.003})}
 for(const g of[1,-1])box(g*.24,.17,-.35,.05,.06,1.2,KT,{r:.008});
 K.roda=[[.375,.6,.17,.14],[-.375,.6,.17,.14],[.375,-.6,.17,.14],[-.375,-.6,.17,.14]];return K}
/* ================= BADAK 4x4 ================= */
function suv(c,V={}){const TK=V.tangkap,K=alat(),{box,batang,kotakL}=K,A1=.74,A2=-.66;
 const b=bodi(K,{z0:-.44,z1:1.08,RD:[A1],R:.262,AX:.215,garis:.45,dasar:[[-.44,.27],[1,.27],[1.08,.3]],lebar:[[-.44,.44],[.4,.44],[.8,.435],[1.02,.42],[1.08,.395]],dek:[[-.44,.655],[.45,.655],[.7,.645],[.98,.622],[1.05,.595],[1.08,.56]]},c);
 const k=bodi(K,{z0:-1.09,z1:-.465,RD:[A2],R:.262,AX:.215,garis:.45,bak:.52,lantai:'#3a3b40',dasar:[[-1.09,.31],[-.465,.27]],lebar:[[-1.09,.435],[-.465,.44]],dek:[[-1.09,.685],[-.465,.685]]},c);
 b.bibir(.05,.035,HT);k.bibir(.05,.035,HT);
 kabin(K,{y0:.645,y1:.945,zb0:-.43,zb1:.48,zt0:-.37,zt1:.2,wb:.415,wt:.35,r:.045,br:.045,jendela:[[[.03,.1],[.39,.1],[.18,.9],[.03,.9]],[[-.34,.1],[-.012,.1],[-.012,.9],[-.3,.9]]]},c);
 box(0,.27,-.473,.875,.42,.03,c,{r:.01});box(0,.31,-1.087,.868,TK?.1:.38,.036,c,{r:.012});if(!TK)box(0,.63,-1.107,.2,.035,.014,HT,{r:.006});
 /* pintu, gagang, lis bawah, pijakan */for(const z of[.44,.008,-.4])b.garis([[z,z===.44?.41:.29],[z,.645]],.009,HT);for(const z of[.07,-.33])b.garis([[z-.04,.575],[z+.05,.575]],.024,HT,.015);b.garis([[-.43,.31],[.47,.31]],.06,HT,.006);
 for(const g of[1,-1]){batang([g*.5,.235,.42],[g*.5,.235,-.36],.024,KR,{n:8});for(const z of[.34,-.28])batang([g*.36,.27,z],[g*.5,.235,z],.014,HT,{n:5})}
 /* kap: cerukan udara */box(0,.655,.72,.24,.032,.22,c,{r:.016});K.kotakL('datar',0,.673,.8305,.2,.018,KT,1,.004);for(const s of[1,-1])batang([s*.29,.668,.5],[s*.27,.632,1.0],.005,gelap(c,.62),{n:4});
 /* muka */box(0,.385,1.073,.76,.17,.034,HT,{r:.016});for(let i=0;i<5;i++)box((i-2)*.062,.402,1.09,.034,.135,.012,AB,{r:.004});
 for(const s of[1,-1]){box(s*.285,.41,1.085,.17,.115,.02,KR,{r:.012});kotakL('lampu',s*.285,.468,1.0965,.148,.093,LD);kotakL('lampu',s*.255,.485,1.0985,.045,.04,'#ffffff',1,.008);kotakL('lampu',s*.383,.468,1.0912,.016,.09,OR,1,.004)}
 box(0,.24,1.1,.9,.12,.09,HT,{r:.026});for(const s of[1,-1]){box(s*.445,.25,1.03,.05,.1,.13,HT,{r:.018});K.lampu(s*.33,.3,1.15,.03);batang([s*.13,.25,1.15],[s*.1,.17,1.12],.012,'#c8302a',{n:6})}box(0,.215,1.12,.42,.05,.1,'#b9bcc0',{r:.012,rx:-.3});
 /* bemper tanduk */for(const s of[1,-1]){batang([s*.2,.3,1.15],[s*.2,.55,1.155],.02,HT,{n:8});batang([s*.2,.55,1.155],[s*.12,.585,1.15],.02,HT,{n:8})}batang([-.12,.585,1.15],[.12,.585,1.15],.02,HT,{n:8});batang([-.2,.44,1.155],[.2,.44,1.155],.015,HT,{n:8});
 if(!TK){/* rak atap + lampu sorot */for(const g of[1,-1]){batang([g*.29,1.015,.13],[g*.29,1.015,-.33],.014,HT,{n:6});for(const z of[.1,-.1,-.3])batang([g*.3,.965,z],[g*.29,1.015,z],.011,HT,{n:5})}for(const z of[.13,-.02,-.175,-.33])batang([-.29,1.015,z],[.29,1.015,z],.011,HT,{n:5});
 for(const x of[-.225,-.075,.075,.225]){batang([x,1.035,.1],[x,1.035,.155],.05,HT,{n:14});K.cakram('lampu',x,1.035,.157,.04,'#ffe9a8',1,14);K.cakram('lampu',x-.01,1.045,.159,.014,'#ffffff',1,8)}
 /* snorkel */batang([.435,.62,.6],[.452,.68,.5],.024,HT,{n:8});batang([.452,.68,.5],[.392,.965,.27],.022,HT,{n:8});box(.392,.955,.28,.05,.07,.06,HT,{r:.014});
 /* tiang guling & ban serep di bak */for(const g of[1,-1]){batang([g*.37,.67,-.52],[g*.32,.9,-.55],.022,HT,{n:8});batang([g*.32,.9,-.55],[g*.37,.68,-.95],.018,HT,{n:8})}batang([-.32,.9,-.55],[.32,.9,-.55],.022,HT,{n:8});
 {const y=.6,z=-.79;for(const[r0,h0,w]of[[.175,.1,'#26221f'],[.1,.106,AB]])K.batang([0,y-h0/2,z],[0,y+h0/2,z],r0,w,{n:16});K.batang([0,y,z],[0,y+.075,z],.03,KR,{n:8})}}
 /* belakang */box(0,.225,-1.12,.84,.075,.07,HT,{r:.018});if(!TK)for(const s of[1,-1]){box(s*.385,.4,-1.106,.075,.22,.02,HT,{r:.008});kotakL('lampu',s*.385,.565,-1.1175,.056,.075,MR,-1,.006);kotakL('lampu',s*.385,.494,-1.1175,.056,.045,OR,-1,.005);kotakL('lampu',s*.385,.443,-1.1175,.056,.035,'#fff6e2',-1,.005)}
 plat(K,.3-.06,1.147);plat(K,TK?.345:.4,-1.108);spion(K,.425,.73,.4,HT);lapisLumpur(K,.368,-.955,.13,.36,.262);for(const g of[1,-1])box(g*.22,.22,0,.06,.07,1.9,KT,{r:.01});batang([0,.215,.74],[0,.215,-.66],.022,'#55575c',{n:6});
 /* knalpot: pipa di samping gardan, tabung peredam, menekuk keluar di bawah bumper */{const PK='#7d7f83',x=.11,X=.2;pipa(K,[[x,.24,.7,.017],[x,.2,.55,.017],[x,.19,.45,.017],[x,.19,-.05,.017]],PK,10);
  pipa(K,[[x,.195,-.04,.019],[x,.197,-.07,.048],[x,.197,-.36,.048],[x,.19,-.39,.019]],'#9b9da1',14);pipa(K,[[x,.185,-.38,.017],[x,.172,-.46,.017],[x+.02,.17,-.6,.017],[X-.02,.17,-.8,.017],[X,.172,-.92,.017],[X,.185,-1.05,.017],[X,.185,-1.14,.017]],PK,10);
  pipa(K,[[X,.185,-1.11,.023],[X,.185,-1.185,.026]],KR,14);K.cakram('datar',X,.185,-1.1865,.019,'#17181c',-1,14);for(const[a,z,h]of[[x,-.12,.1],[x,-.31,.1],[X,-1.04,.18]])box(a,z<-.9?.185:.21,z,.014,h,.02,HT,{r:.003})}

 K.roda=[[.39,A1,.215,.17],[-.39,A1,.215,.17],[.39,A2,.215,.17],[-.39,A2,.215,.17]];return K}
/* roda: ban membulat + velg palang lima; poros sepanjang Y (seperti wheelGeo) */
function roda(r,wd,c,kasar){const K=YP.kit(),n=18,cin=(q,y)=>Array.from({length:n},(_,i)=>{const a=i/n*2*PI;return[Math.cos(a)*q,y,Math.sin(a)*q]}),w=wd/2,B='#26221f';
 K.kulit([cin(r*.7,-w*.92),cin(r*.93,-w),cin(r,-w*.7),cin(r,w*.7),cin(r*.93,w),cin(r*.7,w*.92)],B,{balik:1,tutup:'#3b3c41'});
 if(kasar)for(let i=0;i<n;i++){const a=(i+.5)/n*2*PI,s=i%2?1:-1;balok(K)(Math.cos(a)*r*.985,s*w*.55-w*.2,Math.sin(a)*r*.985,r*.07,w*.42,r*.15,'#1b1917',{ry:-a})}
 for(const s of[1,-1]){const y=s*w,f=(q,a,h)=>[Math.cos(a)*q*r,y+s*h,Math.sin(a)*q*r],t=(P,W)=>{const[a,b]=P,d=P[P.length-1],u=[0,1,2].map(q=>b[q]-a[q]),v=[0,1,2].map(q=>d[q]-a[q]),ny=u[2]*v[0]-u[0]*v[2],ok=ny*s>=0;for(let i=1;i+1<P.length;i++)ok?K.tri('cat',P[0],P[i],P[i+1],W):K.tri('cat',P[0],P[i+1],P[i],W)};
  for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI;t([f(.6,a,.002),f(.72,a,.006),f(.72,b,.006),f(.6,b,.002)],c)}
  for(let i=0;i<5;i++){const a=i/5*2*PI+.3;t([f(.14,a-.75,.012),f(.62,a-.19,.005),f(.62,a+.19,.005),f(.14,a+.75,.012)],c)}
  t(Array.from({length:12},(_,i)=>f(.19,i/12*2*PI,.014)),c);t(Array.from({length:10},(_,i)=>f(.09,i/10*2*PI,.017)),'#55575c')}
 return K}
/* ================= MIDNIGHT CRUISER ================= */
function cruiser(c,V={}){const K=alat(),{box,batang,kotakL,muka}=K,KN=V.atap||'#15161a',g1=gelap(c,.6);
 const dk=[[-1.0,.496],[-.9,.514],[-.83,.522],[-.6,.535],[.2,.55],[.7,.55],[.9,.53],[.985,.49]];
 const A={z0:-1.0,z1:.985,RD:[-.6,.66],R:.203,AX:.175,garis:.445,ns:22,dasar:[[-1.0,.15],[-.93,.12],[-.85,.105],[.9,.105],[.985,.135]],
  lebar:[[-1.0,.45],[-.92,.468],[-.7,.485],[-.35,.476],[.1,.47],[.45,.474],[.75,.482],[.92,.475],[.985,.462]],
  dek:[[-1.0,.508],[-.93,.528],[-.83,.543],[-.64,.553],[.3,.556],[.7,.566],[.92,.556],[.985,.54]],
  prof:(z,W,D,b,l,m,s)=>{const h=lin(dk,z),lk=Math.max(0,Math.min(1,(z+1)/.4));/* tepi bagasi lurus, makin ke depan makin cembung */return[[0,b],[W*.8,b],[W*.965,l],[W,m],[W*.985,s-.025],[W*.9,D],[W*.735,Math.min(D-.012,h)],[W*.4,h+.01*lk],[0,h+.017*lk]]}};
 for(const[z]of dk)A.lebar.push([z,lin(A.lebar,z)]);A.lebar.sort((a,b)=>a[0]-b[0]);
 const b=bodi(K,A,c);/* bodi yang tertutup moncong & rumah lampu tidak diberi garis tinta (tintanya menembus permukaan di atasnya) */{const P=K.B.cat.pos;for(let i=0;i<P.length;i+=9){const z=(P[i+2]+P[i+5]+P[i+8])/3,x=Math.abs(P[i]+P[i+3]+P[i+6])/3;if(z>.8&&(z>.86||x>.3)||z<-.82&&x>.3)(K.kecil=K.kecil||[]).push([i,i+9])}}
 b.bibir(.02,.007,c,26,.3);
 /* ujung fender: tumpukan cincin mendatar, depan menjorok jadi paruh di atas lampu */
 const ujung=(g,s,T)=>K.kulit(T.map(([y,z,xi,xo,zb])=>{const q=Math.min(.028,(xo-xi)/3);/* cincin sempit tidak boleh terlipat *//* cincin atas (y>.44): ekor memanjang & turun ke dalam bodi, jadi rumah lampu muncul landai dari fender tanpa undakan */const L=y>.44,zk=L?.58:zb,yk=L?y-.014:y;return[[xi,zk,yk],[xi,z-q,y],[xi+q,z,y],[xo-q*1.6,z,y],[xo-q*.4,z-q*.7,y],[xo,z-q*2.4,y],[xo-(L?.03:.022),zk,yk]].map(([x,u,v])=>[g*x,v,s*u])}),c,{tutup:c});
 const FD=[[.125,.985,.35,.455,.9],[.18,1.035,.345,.468,.9],[.28,1.08,.34,.474,.9],[.4,1.1,.338,.472,.89],[.505,1.104,.338,.47,.82],[.53,1.085,.345,.464,.82],[.548,1.045,.355,.452,.82],[.557,.975,.375,.435,.82]];
 const FB=[[.15,1.0,.35,.45,.86],[.2,1.06,.345,.462,.84],[.29,1.075,.34,.468,.84],[.445,1.03,.338,.466,.84],[.462,1.052,.336,.464,.84],[.485,1.048,.342,.458,.84],[.515,1.0,.355,.448,.84],[.532,.94,.37,.435,.84]];
 for(const g of[1,-1]){ujung(g,1,FD);ujung(g,-1,FB);
  const pn=(T,s,y,e)=>s*(lin(T.map(q=>[q[0],q[1]]),y)+e),pan=(j,x0,x1,y0,y1,w,T,s,e,r=.02)=>muka(j,K.bulat([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],r).map(([x,y])=>[g*x,y,pn(T,s,y,e)]),w,[0,.1,s]);
  /* depan: dua lampu bulat bertumpuk di panel gelap */
  for(const[y,r]of[[.462,.04],[.364,.04]])K.lampu(g*.402,y,pn(FD,1,y,.012),r);pan('lampu',.366,.438,.272,.3,OR,FD,1,.006,.008);
  /* belakang: lampu merah tegak berbingkai krom */pan('datar',.35,.453,.292,.447,KR,FB,-1,.004);pan('datar',.356,.447,.298,.441,HT,FB,-1,.007);
  pan('lampu',.362,.441,.352,.435,MR,FB,-1,.01,.014);pan('lampu',.362,.441,.304,.342,'#fff6e2',FB,-1,.01,.01);for(const y of[.372,.392,.412])pan('datar',.362,.441,y,y+.005,'#8e211a',FB,-1,.013,.002);pan('lampu',.37,.4,.42,.43,'#ff9a84',FB,-1,.0135,.004)}
 /* moncong kap: runcing di tengah */const vz=x=>.05*(1-Math.abs(x)/.345),MC=[[.425,.985],[.442,1.03],[.468,1.034],[.492,1.006],[.51,.95]];/* baris terakhir menyusup ke permukaan kap (tengah kap sedikit cembung) supaya tidak ada celah */MC.push([.529,.9,0]);const XM=[[0,.004,.0165],[.19,.002,.0095],[.345,0,0]];for(const g of[1,-1])for(let i=0;i+1<MC.length;i++)for(let k=0;k<2;k++){const p=(x,q)=>[g*x[0],q[0]+(q[2]===0?x[2]:x[1]),q[1]+(q[2]===0?0:vz(x[0]))];muka('cat',[p(XM[k],MC[i]),p(XM[k+1],MC[i]),p(XM[k+1],MC[i+1]),p(XM[k],MC[i+1])],c,[0,i<1?-.6:i>1?1:.2,i>1?.5:1])}
 /* gril: bilah tegak krom */for(const g of[1,-1])muka('datar',[[0,.268,1.0+.05],[g*.342,.268,1.0],[g*.342,.43,1.0],[0,.43,1.05]],HT,[0,0,1]);
 for(let i=-12;i<=12;i++){const x=i*.0268;box(x,.272,1.008+vz(x),.013,.15,.014,KR,{r:.003})}for(const y of[.27,.424])for(const g of[1,-1])batang([0,y,1.062],[g*.338,y,1.012],.0085,KR,{n:5});
 box(0,.13,.985,.68,.13,.06,c,{r:.02});
 /* bumper depan runcing */for(const g of[1,-1])K.kulit([[0,1.115],[.17,1.092],[.35,1.066]].map(([x,z])=>[[-.03,.024],[.006,.03],[.03,.01],[.03,-.02],[-.03,-.024]].map(([u,v])=>[g*x,.232+v,z+u])),KR,{tutup:KR});
 /* bumper belakang membungkus sisi */{const J=[[.488,-.86],[.492,-.96],[.485,-1.05],[.445,-1.105],[.4,-1.12],[0,-1.12]],JJ=[...J,...J.slice(0,-1).reverse().map(([x,z])=>[-x,z])];const R=JJ.map(([x,z],i)=>{const a=JJ[Math.max(0,i-1)],d=JJ[Math.min(JJ.length-1,i+1)],l=Math.hypot(d[0]-a[0],d[1]-a[1]),nx=-(d[1]-a[1])/l,nz=(d[0]-a[0])/l;return[[-.028,.022],[.004,.028],[.022,.01],[.022,-.018],[-.028,-.022]].map(([u,v])=>[x+nx*u,.25+v,z+nz*u])});K.kulit(R,KR,{tutup:KR})}
 box(0,.135,-.99,.68,.1,.07,c,{r:.02});
 
 /* kabin atap kain */
 const kO={y0:.52,y1:.75,zb0:-.64,zb1:.3,zt0:-.36,zt1:.09,wb:.434,wt:.335,r:.05,br:.04,jendela:[[[-.27,.2],[.19,.2],[.06,.87],[-.18,.87]]],blk:[[-.68,.3],[.68,.3],[.62,.82],[-.62,.82]]},kb=kabin(K,kO,KN);cowl(K,b,kO,[[0,.088],[.35,.084],[.6,.072],[.8,.05],[.92,.028],[1,.004]],.4,[.04,.2]);
 /* pilar & bingkai kaca depan krom */for(const g of[1,-1]){}
 /* pintu, gagang */b.garis([[.3,.13],[.31,.525]],.008,g1);b.garis([[-.285,.13],[-.295,.525]],.008,g1);b.garis([[-.285,.13],[.3,.13]],.008,g1);b.garis([[-.24,.46],[-.14,.46]],.018,KR,.014);b.garis([[-.37,.112],[.43,.112]],.014,KR,.004);
 plat(K,.155,1.1);plat(K,.17,-1.13);for(const s of[1,-1])box(0,.13,s*1.06,.1,.05,.09,HT,{r:.004});spion(K,.42,.6,.24,c);batang([.27,.105,-.85],[.27,.105,-1.0],.02,'#8b8d90',{n:10});batang([-.27,.105,-.85],[-.27,.105,-1.0],.02,'#8b8d90',{n:10});
 K.roda=[[.39,.66,.175,.14],[-.39,.66,.175,.14],[.39,-.6,.175,.14],[-.39,-.6,.175,.14]];return K}
/* velg krom cekung, lima lubang, dop tengah */
function rodaC(r,wd,c,ban='#26221f'){const K=YP.kit(),n=24,w=wd/2,cin=(q,y)=>Array.from({length:n},(_,i)=>{const a=i/n*2*PI;return[Math.cos(a)*q,y,Math.sin(a)*q]});
 K.kulit([cin(r*.72,-w*.92),cin(r*.93,-w),cin(r,-w*.7),cin(r,w*.7),cin(r*.93,w),cin(r*.72,w*.92)],ban==='lis'?i=>i===0||i===4?'#f4f2ec':'#26221f':ban,{balik:1,tutup:'#3b3c41'});
 for(const s of[1,-1]){const f=(q,a,h)=>[Math.cos(a)*q*r,s*(w+h),Math.sin(a)*q*r],t=(P,W)=>{const u=[0,1,2].map(q=>P[1][q]-P[0][q]),v=[0,1,2].map(q=>P[P.length-1][q]-P[0][q]),ok=(u[2]*v[0]-u[0]*v[2])*s>=0;for(let i=1;i+1<P.length;i++)ok?K.tri('cat',P[0],P[i],P[i+1],W):K.tri('cat',P[0],P[i+1],P[i],W)},ci=(q,h,m=16)=>Array.from({length:m},(_,i)=>f(q,i/m*2*PI,h));
  for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI;t([f(.66,a,.001),f(.78,a,.008),f(.78,b,.008),f(.66,b,.001)],c)}
  t(ci(.665,.0015,24),gl(c,.86));for(let i=0;i<5;i++){const a=i/5*2*PI+PI/2;t([f(.36,a,.004),f(.44,a-.24,.004),f(.57,a-.21,.004),f(.57,a+.21,.004),f(.44,a+.24,.004)],'#2b2c31')}
  t(ci(.25,.005),c);t(ci(.13,.012,10),gl(c,.72))}return K}
const gl=gelap;
/* ================= KOMODO X (SUV off-road futuristik) ================= */
function komodo(c,V={}){const K=alat(),{box,batang,muka,bulat}=K,AK=V.atap||'#f08a24',GP='#2b2d33',g1=gelap(c,.62);
 const A={z0:-1.06,z1:1.06,RD:[-.69,.68],R:.25,AX:.21,ns:22,garis:.5,gz:[[-1.06,.42],[-.95,.5],[.93,.5],[1.06,.4]],dasar:[[-1.06,.27],[-1.0,.2],[-.945,.17],[.935,.17],[1.0,.2],[1.06,.27]],
  lebar:[[-1.06,.385],[-.97,.435],[-.7,.462],[-.42,.44],[-.2,.424],[.2,.424],[.42,.44],[.7,.462],[.94,.44],[1.06,.385]],dek:[[-1.06,.545],[-.99,.575],[-.9,.585],[.3,.588],[.52,.58],[.82,.556],[.98,.525],[1.06,.495]]};
 const b=bodi(K,A,c);b.bibir(.045,.03,GP,26,.16);
 /* kabin miring ke belakang */
 const kO={y0:.56,y1:.765,zb0:-.97,zb1:.5,zt0:-.62,zt1:.13,wb:.408,wt:.302,r:.05,rata:.02,bingkai:[[.335,.2],[.09,.88],[-.34,.88],[-.46,.56],[-.36,.2]],jendela:[[[.335,.2],[.09,.88],[-.12,.88],[-.15,.2]],[[-.13,.2],[-.1,.88],[-.34,.88],[-.46,.56],[-.36,.2]]],blk:[[-.74,.16],[.74,.16],[.72,.84],[-.72,.84]]},kb=kabin(K,kO,c);cowl(K,b,kO,[[0,.105],[.5,.105],[.74,.105],[.86,.05],[1,.004]],.385,[.035,.23]);
 /* panel kap */const P=[[.53,.29],[.68,.275],[.82,.25],[.94,.225],[1.03,.2]],dy=(z,x)=>lin(A.dek,z)+(x?.018:.026);
 for(const g of[1,-1])for(let i=0;i+1<P.length;i++){const[z0,x0]=P[i],[z1,x1]=P[i+1];muka('cat',[[0,dy(z0,0),z0],[g*x0,dy(z0,1),z0],[g*x1,dy(z1,1),z1],[0,dy(z1,0),z1]],AK,[0,1,.1])}
 /* atap: panel gelap, panel aksen, kaca atap, sensor, sayap */
 box(0,.784,-.1,.44,.02,.36,GP,{r:.008});box(0,.788,-.34,.34,.022,.42,AK,{r:.01});box(0,.8,-.2,.15,.018,.17,'#4b5058',{r:.008});for(const g of[1,-1]){box(g*.06,.8,.03,.014,.012,.09,GP,{r:.003});box(g*.24,.772,.07,.03,.03,.05,GP,{r:.008})}
 /* sayap segitiga: [x, depan z,y, ujung z,y, bawah z,y]; ujung kiri-kanan mengecil */const sayap=T=>K.kulit([...T.slice().reverse().map(([x,...q])=>[-x,...q]),...T].map(([x,a,b,c1,d,e,f])=>[[x,b,a],[x,d,c1],[x,f,e]]),AK,{tutup:AK});
 sayap([[.2,-.52,.806,-.81,.826,-.6,.748],[.312,-.63,.772,-.735,.784,-.63,.752]]);
 sayap([[.27,-.92,.588,-1.135,.632,-1.045,.54],[.405,-1.02,.562,-1.09,.584,-1.045,.545]]);
 /* gagang pintu */b.garis([[.05,.405],[-.06,.405]],.016,g1,.011);
 /* tutup bensin: hanya sisi kiri mobil */for(const g of[1]){const f=(r,e)=>Array.from({length:14},(_,i)=>{const a=i/14*2*PI;return kb.sis(g,e)([-.6+Math.cos(a)*r,.52+Math.sin(a)*r/.205])});muka('datar',f(.04,.004),GP,[g,.3,0]);muka('datar',f(.028,.007),'#5a5f68',[g,.3,0]);muka('datar',f(.012,.01),AK,[g,.3,0])}
 /* muka: lampu bersudut menyatu dengan celah gril */const zf=1.066,F=(L,e)=>L.map(([x,y])=>[x,y,zf+e]);
 for(const g of[1,-1]){const L=[[.172,.398],[.342,.398],[.364,.434],[.348,.484],[.19,.484]],q=(j,P,e,w)=>muka(j,P.map(([x,y])=>[g*x,y,1.084+e]),w,[0,0,1]);
  /* rumah lampu menonjol, dua lensa bulat bercincin, strip siang di atas, sein di ujung luar */K.kulit([1.05,1.084].map(z=>L.map(([x,y])=>[g*x,y,z])),GP,{tutup:GP});q('datar',[[.183,.406],[.337,.406],[.353,.434],[.34,.476],[.197,.476]],.0015,'#41454e');
  for(const x of[.226,.291]){batang([g*x,.432,1.07],[g*x,.432,1.095],.0235,KR);K.cakram('datar',g*x,.432,1.0965,.0275,KR);K.cakram('datar',g*x,.432,1.0975,.0235,HT);K.cakram('lampu',g*x,.432,1.099,.0205,LD);K.cakram('lampu',g*x-.005,.438,1.1005,.007,'#ffffff',1,10)}
  q('lampu',[[.2,.4655],[.335,.4655],[.333,.4725],[.2,.4725]],.004,'#ffffff');q('lampu',[[.324,.411],[.335,.411],[.348,.434],[.341,.456],[.324,.456]],.004,OR)}
 muka('datar',F([[-.155,.402],[.155,.402],[.17,.462],[-.17,.462]],0),GP,[0,0,1]);muka('datar',F([[-.13,.414],[.13,.414],[.132,.422],[-.132,.422]],.004),AK,[0,0,1]);
 /* bumper: palang tengah, sayap bawah, mulut udara, pelat pelindung */
 K.kulit([[-.41,.98],[-.33,1.07],[-.17,1.1],[.17,1.1],[.33,1.07],[.41,.98]].map(([x,z])=>[[-.07,.0],[-.07,.085],[-.015,.095],[.006,.075],[.006,.02],[-.012,.0]].map(([u,v])=>[x,.292+v,z+u])),c,{tutup:c});
 for(const g of[1,-1])K.kulit([[.375,.3,.98,1.05],[.33,.2,.965,1.035],[.27,.15,.95,1.02]].map(([x,y,z0,z1])=>[[g*(x-.12),y,z0],[g*(x-.12),y,z1],[g*(x-.02),y,z1-.005],[g*x,y,z1-.05],[g*x,y,z0]]),c,{tutup:c});
 box(0,.17,1.02,.42,.13,.08,GP,{r:.01});for(let i=0;i<3;i++)box(0,.2+i*.03,1.062,.24,.01,.01,'#6a6e76',{r:.002});for(const g of[1,-1])batang([g*.2,.285,1.068],[g*.15,.175,1.066],.009,AK,{n:5});batang([-.15,.175,1.066],[.15,.175,1.066],.009,AK,{n:5});box(0,.145,1.03,.34,.03,.1,'#8b8d90',{r:.01});
 /* belakang: lampu bersudut dengan strip merah */const zb=-1.066,G=(L,e)=>L.map(([x,y])=>[x,y,zb-e]);
 for(const g of[1,-1]){const L=[[.178,.388],[.352,.382],[.374,.43],[.364,.528],[.19,.528]],q=(j,P,e,w)=>muka(j,P.map(([x,y])=>[g*x,y,-1.088-e]),w,[0,0,-1]);
  /* rumah lampu menonjol: rem merah lebar bergaris, bawahnya mundur putih & sein oranye */K.kulit([-1.05,-1.088].map(z=>L.map(([x,y])=>[g*x,y,z])),GP,{tutup:GP});
  q('lampu',[[.196,.456],[.359,.456],[.3535,.518],[.2,.518]],.002,MR);for(const y of[.47,.484])q('datar',[[.197,y],[.357,y],[.357,y+.004],[.197,y+.004]],.004,'#8e211a');q('lampu',[[.208,.5],[.347,.5],[.346,.51],[.209,.51]],.004,'#ff9a84');
  q('lampu',[[.189,.399],[.262,.397],[.262,.446],[.193,.446]],.002,'#fff6e2');q('lampu',[[.272,.397],[.346,.394],[.362,.43],[.36,.446],[.272,.446]],.002,OR)}
 K.kulit([[-.41,-.98],[-.33,-1.07],[-.17,-1.095],[.17,-1.095],[.33,-1.07],[.41,-.98]].map(([x,z])=>[[.07,.0],[.07,.085],[.015,.09],[-.004,.07],[-.004,.015],[.012,.0]].map(([u,v])=>[x,.268+v,z+u])),c,{tutup:c});
 for(const g of[1,-1])K.kulit([[.375,.275,-.98,-1.05],[.33,.19,-.965,-1.03],[.27,.15,-.955,-1.01]].map(([x,y,z0,z1])=>[[g*(x-.12),y,z0],[g*(x-.12),y,z1],[g*(x-.02),y,z1+.005],[g*x,y,z1+.05],[g*x,y,z0]]),c,{tutup:c});
 box(0,.15,-1.02,.42,.13,.08,GP,{r:.01});for(const x of[-.12,0,.12])box(x,.15,-1.064,.014,.1,.03,'#4b5058',{r:.003});
 plat(K,.332,1.108);plat(K,.315,-1.102);spion(K,.42,.625,.4,GP);
 for(const w of A.RD)batang([-.36,.21,w],[.36,.21,w],.025,'#55575c',{n:6});
 K.roda=[[.4,.68,.21,.18],[-.4,.68,.21,.18],[.4,-.69,.21,.18],[-.4,-.69,.21,.18]];return K}
/* ban bergerigi, velg delapan jari, dop beraksen */
function rodaK(r,wd,c,ban='#26221f',ak='#f08a24'){const K=YP.kit(),n=24,w=wd/2,lis=ban==='lis',B=lis?'#26221f':ban,cin=(q,y)=>Array.from({length:n},(_,i)=>{const a=i/n*2*PI;return[Math.cos(a)*q,y,Math.sin(a)*q]});
 K.kulit([cin(r*.66,-w*.9),cin(r*.9,-w*.96),cin(r*.97,-w*.7),cin(r*.97,w*.7),cin(r*.9,w*.96),cin(r*.66,w*.9)],i=>lis&&(i===0||i===4)?'#f4f2ec':B,{balik:1,tutup:'#2b2c31'});
 const kb=balok(K),kt=gelap(B,.72);for(let i=0;i<n;i++){const a=(i+.5)/n*2*PI,s=i%2?1:-1;kb(Math.cos(a)*r*.957,s*w*.42-w*.42,Math.sin(a)*r*.957,r*.05,w*.84,r*.15,kt,{ry:-a})}
 for(const s of[1,-1]){const f=(q,a,h)=>[Math.cos(a)*q*r,s*(w*.9+h),Math.sin(a)*q*r],t=(P,W)=>{const u=[0,1,2].map(q=>P[1][q]-P[0][q]),v=[0,1,2].map(q=>P[P.length-1][q]-P[0][q]),ok=(u[2]*v[0]-u[0]*v[2])*s>=0;for(let i=1;i+1<P.length;i++)ok?K.tri('cat',P[0],P[i],P[i+1],W):K.tri('cat',P[0],P[i+1],P[i],W)};
  for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI;t([f(.56,a,.004),f(.67,a,.009),f(.67,b,.009),f(.56,b,.004)],c)}
  for(let i=0;i<8;i++){const a=i/8*2*PI;t([f(.17,a-.42,.01),f(.58,a-.085,.006),f(.58,a+.085,.006),f(.17,a+.42,.01)],c)}
  t(Array.from({length:12},(_,i)=>f(.21,i/12*2*PI,.012)),gelap(c,.8));t(Array.from({length:8},(_,i)=>f(.1,i/8*2*PI,.016)),ak)}return K}
/* ================= RODA PILIHAN SHOWROOM: bentuk velg x jenis ban ================= */
/* bentuk velg dalam lingkaran satuan: [tinggi, warna ('c' velg, 'd' gelap), titik-titik]; dipakai roda 3D & gambar tombol */
const jeruji=(a,q0,q1,o0,o1,w0,w1)=>{const c=Math.cos(a),s=Math.sin(a),/* ujung luar selalu berhenti di lingkaran .94, tertutup bibir velg (.9–1.06) */uj=(x,y,X,Y)=>{const u=X-x,v=Y-y,A=u*u+v*v,B=x*u+y*v,t=(-B+Math.sqrt(B*B-A*(x*x+y*y-.8836)))/A;return[x+u*t,y+v*t]};return[[q0,o0-w0/2],uj(q0,o0-w0/2,q1,o1-w1/2),uj(q0,o0+w0/2,q1,o1+w1/2),[q0,o0+w0/2]].map(([u,v])=>[u*c-v*s,u*s+v*c])},bundar=(q,n=12,x=0,y=0)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*2*PI)*q,y+Math.sin(i/n*2*PI)*q]),ulang=(n,f)=>Array.from({length:n},(_,i)=>f(i/n*2*PI+H,i)).flat();
const VELG=[['Palang 5','palang',()=>ulang(5,a=>[[.007,'c',jeruji(a,.1,.96,0,0,.3,.3)]])],
 ['Palang ganda','ganda',()=>ulang(5,a=>[-1,1].map(g=>[.007,'c',jeruji(a,.1,.97,g*.1,g*.13,.12,.15)]))],
 ['Jari 10','jari',()=>ulang(10,a=>[[.007,'c',jeruji(a,.1,.96,0,0,.1,.13)]])],
 ['Jaring','jaring',()=>ulang(9,a=>[[.0045,'c',jeruji(a,.15,.95,0,.46,.08,.08)],[.007,'c',jeruji(a,.15,.95,0,-.46,.08,.08)]])],
 ['Turbin','turbin',()=>ulang(7,a=>[[.007,'c',jeruji(a,.12,.8,.04,.56,.13,.34)]])],
 ['Klasik','klasik',()=>[[.004,'c',bundar(.97,24)],...ulang(6,a=>[[.0065,'d',bundar(.15,10,Math.cos(a)*.66,Math.sin(a)*.66)]])]]];
/* ring = ukuran velg (inci, 17 = standar): velg membesar, dinding ban menipis, diameter luar tetap. garis = warna lis di dinding ban */
function rodaX(r,wd,c,ban,bentuk,jenis,ak,ring=17,garis=''){const K=YP.kit(),off=jenis==='offroad',n=off?20:26,w=wd/2,lis=ban==='lis',B=lis?'#26221f':ban||'#26221f',v=(off?.6+(ring-17)*.03:.74+(ring-17)*.032)*r,cin=(q,y)=>Array.from({length:n},(_,i)=>{const a=i/n*2*PI;return[Math.cos(a)*q,y,Math.sin(a)*q]});
 if(off){/* ban off-road: dinding tebal, tapak balok besar yang naik ke bahu */K.kulit([cin(v*1.02,-w*.9),cin(r*.88,-w*.97),cin(r*.93,-w*.72),cin(r*.93,w*.72),cin(r*.88,w*.97),cin(v*1.02,w*.9)],i=>lis&&(i===0||i===4)?'#f4f2ec':B,{balik:1,tutup:'#2b2c31'});
  const kb=balok(K),kt=gelap(B,.72);for(let i=0;i<n;i++){const a=(i+.5)/n*2*PI,C=Math.cos(a),S=Math.sin(a),s=i%2?1:-1;for(const g of[-1,1]){const q=g===s?.945:.93;kb(C*r*q,g*w*.73-w*.27,S*r*q,r*.1,w*.54,r*(g===s?.19:.13),kt,{ry:-a})}kb(C*r*.945,s*w*.14-w*.24,S*r*.945,r*.08,w*.48,r*.15,kt,{ry:-a})}}
 else{/* ban aspal: dinding tipis, tapak rata beralur dua */const dl=gelap(B,.6),T=[[v*1.02,-.9],[r*.95,-1],[r,-.8],[r,-.36],[r*.965,-.32],[r*.965,-.2],[r,-.16],[r,.16],[r*.965,.2],[r*.965,.32],[r,.36],[r,.8],[r*.95,1],[v*1.02,.9]];K.kulit(T.map(([q,y])=>cin(q,y*w)),i=>lis&&(i===0||i===12)?'#f4f2ec':i>2&&i<6||i>6&&i<10?dl:B,{balik:1,tutup:'#2b2c31'})}
 const L=(VELG.find(q=>q[1]===bentuk)||VELG[0])[2](),gp='#2b2c31';
 for(const s of[1,-1]){const f=(p,h)=>[p[0]*v,s*(w*.92+h),p[1]*v],t=(P,W)=>{const a=[0,1,2].map(q=>P[1][q]-P[0][q]),b=[0,1,2].map(q=>P[P.length-1][q]-P[0][q]),ok=(a[2]*b[0]-a[0]*b[2])*s>=0;for(let i=1;i+1<P.length;i++)ok?K.tri('cat',P[0],P[i],P[i+1],W):K.tri('cat',P[0],P[i+1],P[i],W)};
  t(bundar(1,24).map(p=>f(p,.0015)),gp);for(const[h,k,P]of L)t(P.map(p=>f(p,h)),k==='c'?c:gp);
  const l0=bundar(.9,n),l1=bundar(1.06,n);for(let i=0;i<n;i++){const j=(i+1)%n;t([f(l0[i],.006),f(l1[i],.0115),f(l1[j],.0115),f(l0[j],.006)],c)}
  if(garis){/* lis: pita melingkar mengikuti kemiringan dinding ban */const a0=v*1.02,b0=off?r*.88:r*.95,hw=q=>s*(w*(.9+(off?.07:.1)*(q-a0)/(b0-a0))+.0025),u0=v*1.075,u1=off?r*.845:r*.94,g=u1-u0,qa=u0+g*.12,qb=Math.min(u1-g*.12,qa+r*.095),m=48;for(let i=0;i<m;i++){const x=i/m*2*PI,y=(i+1)/m*2*PI,z=(q,e)=>[Math.cos(e)*q,hw(q),Math.sin(e)*q];t([z(qa,x),z(qb,x),z(qb,y),z(qa,y)],garis)}}
  t(bundar(.23).map(p=>f(p,.012)),gelap(c,.82));t(bundar(.12,8).map(p=>f(p,.015)),ak||'#55575c')}return K}
/* ================= KALONG: mobil lapis baja, roda depan kecil, roda belakang ganda besar ================= */
function kalong(c,V={}){const K=alat(),{box,batang,muka}=K,AK=V.atap||'#f08a24',GP='#1d1f25',g1=gelap(c,.72),g2=gelap(c,.5),BS='#8b8f98',c2='#'+[1,3,5].map(i=>{const v=parseInt(c.slice(i,i+2),16);return Math.round(Math.min(255,parseInt(c.slice(1,3),16)+parseInt(c.slice(3,5),16)+parseInt(c.slice(5,7),16)>540?v*.9:v*1.22+9)).toString(16).padStart(2,'0')}).join('');
 /* lempeng baja: poligon 3D bertebal t, menonjol ke arah n */
 const lempeng=(P,t,w,n,j='cat')=>{const l=Math.hypot(...n),N=n.map(v=>v/l),A=P.map(p=>p.map((v,i)=>v+N[i]*t)),B=P.map(p=>p.map((v,i)=>v-N[i]*.004)),m=[0,1,2].map(i=>P.reduce((s,p)=>s+p[i],0)/P.length);muka(j,A,w,N);P.forEach((p,i)=>{const k=(i+1)%P.length,h=[0,1,2].map(q=>(p[q]+P[k][q])/2-m[q]),d=h[0]*N[0]+h[1]*N[1]+h[2]*N[2];muka(j,[A[i],A[k],B[k],B[i]],w,h.map((v,q)=>v-N[q]*d))})};
 const dua=f=>{for(const g of[1,-1])f(g,P=>P.map(([x,y,z])=>[g*x,y,z]),([x,y,z])=>[g*x,y,z])};
 /* badan utama: penampang [bawah, rok, sabuk, bahu, tepi atap, tengah] */
 const R=[[.56,.36,.42,.45,.24,.39,.352,.17,.375,.38],[.4,.38,.45,.475,.28,.4,.42,.25,.468,.478],[.22,.38,.455,.482,.3,.385,.462,.235,.606,.618],[-.03,.38,.455,.485,.31,.388,.475,.24,.64,.655],[-.36,.38,.45,.478,.32,.385,.49,.235,.63,.645],[-.5,.34,.4,.43,.32,.34,.485,.2,.585,.6]];
 const Q=([z,a,b,s,sy,h,hy,r,ry,cy])=>[[0,.085],[a,.085],[b,.15],[s,sy],[h,hy],[r,ry],[0,cy]].map(([x,y])=>[x,y,z]);
 const rg=R.map(q=>{const h=Q(q);return[...h,...h.slice(1,-1).reverse().map(([x,y,z])=>[-x,y,z])]}).reverse();K.kulit(rg,(i,k)=>{const h=k<6?k:11-k;return h<1?GP:h===1?g2:c},{tutup:g1});
 const di=(z,i)=>{for(let k=0;k+1<R.length;k++)if(z<=R[k][0]&&z>=R[k+1][0]){const t=(R[k][0]-z)/(R[k][0]-R[k+1][0]),a=Q(R[k])[i],b=Q(R[k+1])[i];return a.map((v,q)=>v+(b[q]-v)*t)}return Q(R[z>0?0:R.length-1])[i]};
 /* titik di bidang antara baris i & i+1: t 0..1, menonjol e */const bd=(i,e,nx,ny)=>(z,t)=>{const a=di(z,i),b=di(z,i+1);return[a[0]+(b[0]-a[0])*t+nx*e,a[1]+(b[1]-a[1])*t+ny*e,z]};
 /* jendela samping: dua bidang bersudut dalam satu bingkai baja */dua((g,m)=>{const f=bd(4,1,0,0),F=(L,e)=>m(L.map(([z,t])=>{const p=f(z,t);return[p[0]-0+(e-1)*0+e*.74,p[1]+e*.62,p[2]]}));const n=[g*.75,.6,0];const f0=bd(4,0,0,0),G=(L,e)=>m(L.map(([z,t])=>{const p=f0(z,t);return[p[0]+e*.75,p[1]+e*.62,p[2]]}));
  /* bodi di sini melengkung: bingkai & kaca dipotong per irisan z supaya ikut lengkungnya dan tidak ditembus bodi */const iris=(L,e,w)=>{const Z=[.3,.16,.08,-.03,-.12,-.2,-.28,-.4],pot=(P,z,s)=>{const O=[];P.forEach((a,i)=>{const b=P[(i+1)%P.length],da=(a[0]-z)*s,db=(b[0]-z)*s;if(da>=0)O.push(a);if(da*db<0){const t=da/(da-db);O.push([z,a[1]+(b[1]-a[1])*t])}});return O};for(let i=0;i+1<Z.length;i++){const P=pot(pot(L,Z[i],-1),Z[i+1],1);if(P.length>2)muka(w===GL||w===GL2?'kaca':'lampu',G(P,e),w,n)}},BK=[[.2,.1],[.13,.92],[-.27,.92],[-.345,.5],[-.25,.1]];
  iris(BK,.0125,'#17181c');BK.forEach((a,i)=>{const b=BK[(i+1)%BK.length],tl=k=>[a[0]+(b[0]-a[0])*k/6,a[1]+(b[1]-a[1])*k/6],mz=-.05,mt=.5;for(let k=0;k<6;k++){const A=tl(k),B=tl(k+1),u=(A[0]+B[0])/2-mz,v=(A[1]+B[1])/2-mt;muka('lampu',[...G([A,B],.0125),...G([B,A],-.006)],'#17181c',Math.abs(v)>.36?[-g*.6*Math.sign(v),.75*Math.sign(v),0]:[0,0,Math.sign(u)])}});
  for(const[L,S]of[[[[.165,.2],[.112,.82],[-.045,.82],[-.012,.2]],[[.09,.2],[.055,.2],[.025,.82],[.06,.82]]],[[[-.045,.2],[-.078,.82],[-.255,.82],[-.312,.5],[-.24,.2]],[[-.12,.2],[-.15,.2],[-.185,.82],[-.155,.82]]]]){iris(L,.0155,GL);iris(S,.018,GL2)}});
 /* kaca depan: dua bidang tajam dipisah tulang tengah */dua((g,m)=>{const a=[0,.478,.4],n=[0,.8,.6],T=(x,t,e)=>{const y0=.478-Math.abs(x)*.04,y1=.618-Math.abs(x)*.05,z0=.4,z1=.22;return[x,y0+(y1-y0)*t+e*.8,z0+(z1-z0)*t+e*.6]};
  muka('lampu',m([T(.028,.03,.005),T(.2,.0,.005),T(.247,.2,.005),T(.224,.95,.005),T(.05,.95,.005)]),'#17181c',n);muka('kaca',m([T(.045,.14,.008),T(.19,.11,.008),T(.226,.27,.008),T(.207,.84,.008),T(.066,.84,.008)]),GL,n);muka('kaca',m([T(g>0?.09:.13,.13,.0105),T(g>0?.12:.16,.13,.0105),T(g>0?.16:.115,.84,.0105),T(g>0?.13:.085,.84,.0105)]),GL2,n);
  /* alis baja di atas kaca */lempeng(m([[0,.63,.262],[.25,.614,.232],[.262,.606,.14],[0,.638,.13]]),.012,g1,[g*.08,1,.1])});
 lempeng([[-.03,.47,.425],[.03,.47,.425],[.045,.62,.235],[-.045,.62,.235]],.016,g1,[0,.8,.6]);
 /* atap: tulang tengah panjang meruncing + dua lempeng */lempeng([[0,.655,.16],[.06,.655,.02],[.05,.66,-.3],[0,.655,-.42],[-.05,.66,-.3],[-.06,.655,.02]],.02,g1,[0,1,0]);
 dua((g,m)=>lempeng(m([[.085,.641,.1],[.2,.632,.09],[.21,.638,-.2],[.15,.638,-.33],[.085,.643,-.3]]),.012,c2,[g*.06,1,0]));
 /* lengan depan mengapit roda + lampu di ujung */dua((g,m,p1)=>{K.kulit([[.52,.35,.463,.09,.375],[.7,.352,.452,.115,.325],[.88,.352,.42,.145,.27]].map(([z,a,b,y0,y1])=>[[a,y0,z],[b-.02,y0,z],[b,y0+(y1-y0)*.55,z],[b-.03,y1,z],[a,y1-.012,z]].map(p1)),c,{tutup:c});
  lempeng(m([[.47,.215,.54],[.459,.225,.7],[.434,.215,.84],[.418,.16,.84],[.44,.13,.7],[.452,.125,.54]]),.012,g1,[g,-.15,.1]);
  K.kulit([.86,.915].map((z,i)=>[[.342,.142],[.418,.142],[.432,.2],[.418,.278],[.342,.278]].map(([x,y])=>p1([x,y,z]))),GP,{tutup:GP});
  for(const y of[.243,.183]){batang([g*.384,y,.9],[g*.384,y,.924],.0305,KR,{n:18});K.cakram('datar',g*.384,y,.9248,.0265,HT);K.cakram('lampu',g*.384,y,.9258,.0238,LD);K.cakram('lampu',g*.384-.006,y+.007,.927,.007,'#ffffff',1,10)}
  muka('lampu',m([[.352,.149,.9165],[.412,.149,.9165],[.414,.16,.9165],[.352,.16,.9165]]),OR,[0,0,1]);
  /* as roda depan & suspensi */batang([g*.1,.185,.74],[g*.4,.185,.74],.03,BS,{n:10});batang([g*.08,.24,.52],[g*.17,.2,.72],.016,AK,{n:8});batang([g*.41,.195,.74],[g*.482,.195,.74],.036,GP,{n:14});batang([g*.44,.195,.74],[g*.49,.195,.74],.022,BS,{n:10})});
 /* hidung tengah bertingkat */K.kulit([[.54,.1,.09,.36],[.66,.082,.1,.315],[.8,.07,.12,.25],[.86,.05,.14,.215]].map(([z,w,a,b])=>[[-w,a,z],[w,a,z],[w,b-.03,z],[w*.6,b,z],[-w*.6,b,z],[-w,b-.03,z]]),g1,{tutup:g1});lempeng([[-.05,.343,.6],[.05,.343,.6],[.04,.265,.78],[-.04,.265,.78]],.012,c,[0,.9,.4]);for(let i=0;i<3;i++)box(0,.15+i*.022,.862,.06,.009,.006,BS,{r:.002});
 /* kap: lempeng miring */dua((g,m)=>{lempeng(m([[.05,.395,.54],[.165,.39,.54],[.235,.462,.42],[.05,.472,.42]]),.01,c2,[g*.05,.85,.5]);lempeng(m([[.2,.376,.545],[.375,.358,.545],[.39,.42,.4],[.265,.462,.41]]),.026,g1,[g*.25,.85,.4])});
 /* samping: bilah diagonal besar, pelat depan, pelat belakang, sirip */dua((g,m)=>{const n=[g,.12,0];
  lempeng(m([[.482,.3,.5],[.488,.31,.28],[.47,.16,.24],[.466,.14,.46]]),.014,g1,[g,-.12,.02]);lempeng(m([[.476,.27,.545],[.405,.4,.4],[.392,.455,.24],[.488,.31,.27]]),.01,c2,[g*.75,.5,.1]);
  lempeng(m([[.405,.487,-.3],[.395,.5,-.49],[.487,.325,-.12],[.487,.312,.08]]),.026,c2,[g*.8,.45,0]);lempeng(m([[.487,.322,-.12],[.487,.308,.085],[.458,.1,.2],[.455,.1,.1]]),.026,c2,[g,-.12,0]);
  lempeng(m([[.486,.315,-.2],[.478,.33,-.46],[.452,.13,-.46],[.46,.13,-.06]]),.016,g1,[g,-.15,0]);for(const y of[.2,.27])lempeng(m([[.478,y,-.24],[.478,y,-.43],[.478,y+.014,-.43],[.478,y+.014,-.24]]),.036,GP,n);
  /* dua lampu kecil di bahu */for(const z of[.1,.05]){const q=(r,e)=>Array.from({length:12},(_,i)=>{const a=i/12*2*PI;return[g*(.432+Math.sin(a)*r*-.5+e*.85),.398+Math.sin(a)*r*.85+e*.5,z+Math.cos(a)*r]});muka('datar',q(.021,.013),GP,[g*.85,.5,0]);muka('lampu',q(.015,.016),AK,[g*.85,.5,0])}});
 /* blok mesin di antara roda belakang */K.kulit([[-.46,.2,.1,.59],[-.62,.155,.11,.56],[-.86,.15,.13,.5],[-.98,.145,.15,.44]].map(([z,w,a,b])=>[[-w,a,z],[w,a,z],[w,b-.05,z],[w*.72,b,z],[-w*.72,b,z],[-w,b-.05,z]]),(i,k)=>k===0?GP:g1,{tutup:GP});
 for(let i=0;i<4;i++){const z=-.6-i*.075,y=.578-(i*.075)*.27;box(0,y-.012,z,.17,.018,.04,GP,{r:.004})}
 /* belakang: kisi panas, semburan turbin, lampu rem */{const z=-.985;muka('datar',[[-.13,.365,z-.002],[.13,.365,z-.002],[.1,.438,z-.002],[-.1,.438,z-.002]],'#0f1013',[0,0,-1]);for(let i=0;i<4;i++){const y=.37+i*.0165,w=.122-i*.008;box(0,y,z-.004,w*2,.008,.014,BS,{r:.002})}
  const cy=.288;K.batang([0,cy,-.95],[0,cy,-1.05],.068,KR,{n:20});K.batang([0,cy,-1.0],[0,cy,-1.056],.059,GP,{n:20});K.cakram('datar',0,cy,-1.0575,.057,'#101114',-1,20);K.cakram('lampu',0,cy,-1.059,.045,'#ff7a1f',-1,20);K.cakram('lampu',0,cy,-1.0605,.029,'#ffc25a',-1,16);K.cakram('lampu',0,cy,-1.062,.013,'#fff3c4',-1,12);for(let i=0;i<6;i++){const a=i/6*2*PI;K.batang([Math.cos(a)*.02,cy+Math.sin(a)*.02,-1.061],[Math.cos(a)*.058,cy+Math.sin(a)*.058,-1.061],.004,GP,{n:4})}
  for(const g of[1,-1])K.kotakL('lampu',g*.108,.318,z-.004,.045,.03,MR,-1,.004)}
 plat(K,.172,-1.0);
 /* sayap segitiga (delta) berpenampang baji: A dalam-depan, B dalam-belakang, C ujung luar; V aksen menempel di permukaan bawahnya */
 const SY=[{A:[.1,.69,-.17],B:[.1,.775,-.44],C:[.47,.705,-.47],k:[.365,.495,-.4],x:.285,tg:[.13,-.33,.625]},{A:[.1,.69,-.43],B:[.1,.785,-.7],C:[.49,.705,-.73],k:[.345,.485,-.49],x:.285,tg:[.12,-.56,.56]},{A:[.1,.655,-.69],B:[.1,.74,-1.0],C:[.51,.65,-1.04],k:[.115,.52,-.8],x:.25,tg:null}];
 for(const w of SY){const{A,B,C}=w,U=[[A[0],A[1]-.01,A[2]],[B[0],B[1]-.034,B[2]],[C[0],C[1]-.012,C[2]]],bw=(x,z)=>{const[a,b,d]=U,D=(b[2]-d[2])*(a[0]-d[0])+(d[0]-b[0])*(a[2]-d[2]),p=((b[2]-d[2])*(x-d[0])+(d[0]-b[0])*(z-d[2]))/D,q=((d[2]-a[2])*(x-d[0])+(a[0]-d[0])*(z-d[2]))/D;return p*a[1]+q*b[1]+(1-p-q)*d[1]},u=(w.x-A[0])/(C[0]-A[0]),zd=A[2]+(C[2]-A[2])*u,zb=B[2]+(C[2]-B[2])*u;
  dua((g,m)=>{muka('cat',m([A,B,C]),c2,[0,1,.2]);muka('cat',m(U),g2,[0,-1,0]);muka('cat',m([A,C,U[2],U[0]]),g1,[g,0,1]);muka('cat',m([B,C,U[2],U[1]]),g1,[0,0,-1]);muka('cat',m([A,B,U[1],U[0]]),g1,[-g,0,0]);
   /* lempeng segitiga kecil di atasnya */const t=[0,1,2].map(i=>(A[i]+B[i]+C[i])/3);lempeng(m([A,B,C].map(p=>p.map((v,i)=>t[i]+(v-t[i])*.58))),.008,g1,[g*.1,1,.3]);
   /* V: dua kaki dari dudukan di bodi ke bawah sayap, berujung bantalan */for(const f of[.16,.78]){const z=zd+(zb-zd)*f,y=bw(w.x,z);batang([g*w.k[0],w.k[1],w.k[2]],[g*w.x,y-.006,z],.0135,AK,{n:6});box(g*w.x,y-.013,z,.05,.014,.036,GP,{r:.003})}
   box(g*w.k[0],w.k[1]-.02,w.k[2],.05,.036,.06,GP,{r:.006});
   if(w.tg){const[x,z,y0]=w.tg;batang([g*x,y0,z],[g*x,bw(x,z)+.004,z],.013,BS,{n:6})}})}
 {const y=.71,z=-.62;batang([-.115,y,z],[.115,y,z],.011,BS,{n:6});for(const x of[-.06,0,.06])batang([x-.008,y,z],[x+.008,y,z],.017,GP,{n:8})}
 dua(g=>{/* as roda belakang */batang([g*.1,.265,-.77],[g*.3,.265,-.77],.045,BS,{n:10});box(g*.27,.28,-.485,.2,.2,.05,GP,{r:.01})});
 /* [x, z, jari-jari, lebar, jarak ganda] — ban belakang ganda: dua ban dalam satu mesh, masing-masing selebar w, bergeser ±jarak */K.roda=[[.235,.74,.185,.2],[-.235,.74,.185,.2],[.3475,-.77,.265,.17,.0925],[-.3475,-.77,.265,.17,.0925]];return K}
return{sedan,pickup,suv,cruiser,komodo,kalong,roda,rodaC,rodaK,rodaX,VELG,gelap,geo:YP.geo,halus:YP.halus}})();
{const BM={},DT={},bahan=()=>{if(BM.cat)return;for(const[k,d]of[['cat','cat'],['kaca','kaca']]){BM[k]=new THREE.MeshToonMaterial({color:'#ffffff',vertexColors:true,gradientMap:gm});BM[k].defines=Object.assign({},CELK[d]);BM[k].userData.shared=1}BM.lampu=new THREE.MeshBasicMaterial({vertexColors:true});BM.lampu.userData.shared=1};
const gab=(K,L)=>{const pos=[],col=[];for(const k of L)if(K.B[k]){for(const v of K.B[k].pos)pos.push(v);for(const v of K.B[k].col)col.push(v)}return{pos,col}};
function data(jn,c,V){const kb=jn+(V.tangkap?'T':''),kw=kb+c+(V.pintu||'')+(V.atap||'');if(DT[kw])return DT[kw];const K=MBK[jn](c,V),D=DT[kw]={K};let F=DT['#'+kb];
 if(!F){F=DT['#'+kb]={};for(const[j,L,s]of[['cat',['cat','datar'],.62],['kaca',['kaca'],.6],['lampu',['lampu'],1]]){const g=F[j]=MBK.geo(THREE,gab(K,L),s);g.userData.shared=1}const tp=K.B.cat.pos,kc=K.kecil||[],tk=[];let ik=0;for(let i=0;i<tp.length;i+=9){while(ik<kc.length&&i>=kc[ik][1])ik++;if(ik<kc.length&&i>=kc[ik][0])continue;for(let q=0;q<9;q++)tk.push(tp[i+q])}F.tinta=inkMesh([MBK.geo(THREE,{pos:tk,col:tk},3.2)]).geometry;F.tinta.userData.shared=1;
  /* dua plat nomor jadi satu geometri */const P=[],U=[];for(const t of K.teks){const s=t.ry?-1:1,X=t.w/2,Y=t.h/2,q=[[-X,-Y,0,0],[X,-Y,1,0],[X,Y,1,1],[-X,Y,0,1]];for(const i of[0,1,2,0,2,3]){P.push(q[i][0]*s,t.y+q[i][1],t.z);U.push(q[i][2],q[i][3])}}F.plat=new THREE.BufferGeometry();F.plat.setAttribute('position',new THREE.Float32BufferAttribute(P,3));F.plat.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));F.plat.userData.shared=1}
 for(const[j,L]of[['cat',['cat','datar']],['kaca',['kaca']],['lampu',['lampu']]]){const g=D[j]=new THREE.BufferGeometry();g.setAttribute('position',F[j].attributes.position);g.setAttribute('normal',F[j].attributes.normal);g.setAttribute('color',j==='cat'?new THREE.Float32BufferAttribute(gab(K,L).col,3):F[j].attributes.color);g.userData.shared=1}
 D.tinta=F.tinta;D.plat=F.plat;D.roda=K.roda;K.B=null;return D}
MBK.rodaGeo=(r,w,v,kasar)=>{const k='mbR'+r+'_'+w+v+(kasar?'k':'');if(GC[k])return GC[k];const K=MBK.roda(r,w,v,kasar);return GC[k]=MBK.geo(THREE,gab(K,['cat']),.62)};
/* roda Midnight Cruiser: velg & ban bisa beda warna ('lis' = ban hitam berlis putih) */
MBK.rodaGeoC=(r,w,v,b)=>{const k='mbC'+r+'_'+w+v+b;if(GC[k])return GC[k];return GC[k]=MBK.geo(THREE,gab(MBK.rodaC(r,w,v,b),['cat']),.62)};
MBK.rodaGeoK=(r,w,v,b,a)=>{const k='mbK'+r+'_'+w+v+b+a;if(GC[k])return GC[k];return GC[k]=MBK.geo(THREE,gab(MBK.rodaK(r,w,v,b,a),['cat']),.5)};
MBK.rodaGeoX=(r,w,v,b,bt,j,a='',ring=17,ls='',gd=0)=>{const k='mbX'+[r,w,v,b,bt,j,a,ring,ls,gd];if(GC[k])return GC[k];const q=gab(MBK.rodaX(r,w,v,b,bt,j,a,ring,ls),['cat']);if(gd){const p=q.pos;q.pos=[];for(const s of[1,-1])for(let i=0;i<p.length;i++)q.pos.push(i%3===1?p[i]+s*gd:p[i]);q.col=q.col.concat(q.col)}return GC[k]=MBK.geo(THREE,q,.5)};
MBK.pasang=(g,jn,c,V={})=>{bahan();if(!/^#[0-9a-f]{6}$/i.test(c))c='#'+new THREE.Color(c).getHexString();const D=data(jn,c,V),isi=new THREE.Group();isi.userData.keep=1;g.add(isi);
 for(const j of['cat','kaca','lampu']){const m=new THREE.Mesh(D[j],BM[j]);m.castShadow=j==='cat';m.receiveShadow=j==='cat';m.userData.keep=1;isi.add(m)}
 const t=new THREE.Mesh(D.tinta,INK);t.raycast=()=>{};t.userData.keep=t.userData.isInk=1;isi.add(t);INKD.push(t);
 const p=new THREE.Mesh(D.plat,new THREE.MeshBasicMaterial({map:signTex('B '+(1000+Math.floor(Math.random()*8999)),'#17181c','#f7f5ef')}));p.raycast=()=>{};p.userData.keep=1;isi.add(p);
 for(const[x,z,r,w,gd]of D.roda){const o=wheel(g,x,z,r,w);o.userData.rd=[r,w,jn==='suv'?1:0,gd||0];o.geometry=MBK.rodaGeo(r,w,'#d9d6cf',jn==='suv')}return g};
carBase=function(g,c,o={}){MBK.pasang(g,o.pick?'pickup':'sedan',c,{atap:o.atap,pintu:o.pintu})};
suvCar=function(c,V){const g=new THREE.Group();g.userData.wheels=[];Object.assign(g.userData,{len:2.36,hw:.5,job:'Pengusaha'});return MBK.pasang(g,'suv',c,V)};
/* polisi: Camar hitam-putih, lightbar merah-biru, garis emas, bemper dorong */
policeCar=function(g){const K='#1b1b1e',W='#f4f2ec';carBase(g,K,{atap:W,pintu:W});for(const s of[-1,1])vtext(g,'POLISI','rgba(0,0,0,0)','#1b1b1e',.46,.09,s*.446,.285,0,s*Math.PI/2);
 box(g,.58,.035,.16,'#2b2420',0,.832,-.18,{edge:false});g.userData.siren=[glowBox(g,.24,.08,.15,'#ff2d2d',-.15,.863,-.18),glowBox(g,.24,.08,.15,'#2f6bff',.15,.863,-.18)];
 for(const s of[-1,1])box(g,.045,.22,.05,K,s*.17,.2,1.055,{edge:false});box(g,.385,.045,.05,K,0,.385,1.055,{edge:false})}}
