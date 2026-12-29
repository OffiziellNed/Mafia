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
function bodi(K,o,c){const{RD,R,AX}=o,le=(z)=>{let y=lin(o.dasar,z);for(const w of RD){const d=Math.abs(z-w);if(d<R)y=Math.max(y,AX+Math.sqrt(R*R-d*d))}return y},Z=new Set([o.z0,o.z1]);
 for(const T of[o.lebar,o.dek])for(const[z]of T)if(z>o.z0&&z<o.z1)Z.add(z);for(const w of RD)for(let i=0;i<=10;i++){const z=w-Math.cos(i/10*PI)*R;if(z>o.z0&&z<o.z1)Z.add(+z.toFixed(4))}
 if(o.pintu){Z.add(o.pintu[0]);Z.add(o.pintu[1])}const L=[...Z].sort((a,b)=>a-b).filter((z,i,A)=>!i||z-A[i-1]>.004),P=z=>{const W=lin(o.lebar,z),D=lin(o.dek,z),b=le(z),l=Math.min(b+.0,D-.07),m=Math.max(o.garis,l+.01),s=Math.max(D-.035,m+.01),dl=o.bak||0;return dl?[[0,b+.05],[W*.8,b+.05],[W*.975,l],[W,m],[W*.99,D-.015],[W*.97,D],[W*.97-.045,D],[W*.97-.055,dl],[0,dl]]:[[0,b],[W*.8,b],[W*.965,l],[W,m],[W*.985,s],[W*.93,D],[W*.6,D+.012],[W*.3,D+.017],[0,D+.018]]};
 const n=9,rg=L.map(z=>{const q=P(z);return[...q.map(p=>[p[0],p[1],z]),...q.slice(1,-1).reverse().map(p=>[-p[0],p[1],z])]});
 K.kulit(rg,(i,k)=>{const h=k<n-1?k:2*(n-1)-1-k;const zt=(L[i]+L[i+1])/2;return h===0||h===1?KT:o.pintu&&h<4&&zt>o.pintu[0]&&zt<o.pintu[1]?o.pintu[2]:o.bak&&h>=6?(h===7?(o.lantai||AB):gelap(c,.8)):c},{bolong:!!o.bak,tutup:c});
 /* x permukaan sisi pada (z,y) */const X=(z,y)=>{const q=P(z);for(let i=2;i<4;i++)if(y<=q[i+1][1]||i===3){const a=q[i],b=q[i+1],t=Math.max(0,Math.min(1,(y-a[1])/((b[1]-a[1])||1)));return a[0]+(b[0]-a[0])*t}};
 const garis=(pts,t,w,e=.004)=>{for(const g of[1,-1])for(let i=0;i+1<pts.length;i++){const[a,b]=[pts[i],pts[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l*t/2,ny=(b[0]-a[0])/l*t/2,N=Math.max(1,Math.ceil(l/.09));for(let s=0;s<N;s++){const f=u=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],p=f(s/N),q=f((s+1)/N),T=(z,y)=>[g*(X(z,y)+e),y,z];K.muka('datar',[T(p[0]+nx,p[1]+ny),T(q[0]+nx,q[1]+ny),T(q[0]-nx,q[1]-ny),T(p[0]-nx,p[1]-ny)],w,[g,0,0])}}};
 /* bibir lengkung roda */
 const bibir=(t,tb,w)=>{for(const g of[1,-1])for(const zw of RD){const N=10,Q=[];for(let i=0;i<=N;i++){const a=PI*i/N,cs=-Math.cos(a),sn=Math.sin(a),p=r=>[zw+cs*r,AX+sn*r],i1=p(R-.004),i2=p(R+t),x1=X(i1[0],i1[1]),x2=X(i2[0],i2[1]);Q.push([[g*(x1-.05),i1[1],i1[0]],[g*(Math.max(x1,x2)+tb),i1[1],i1[0]],[g*(Math.max(x1,x2)+tb*.8),i2[1]-.004*sn,i2[0]],[g*(x2-.004),i2[1]+tb*.35*sn,i2[0]+cs*tb*.35]])}
   for(let i=0;i<N;i++){const cs=-Math.cos(PI*(i+.5)/N),sn=Math.sin(PI*(i+.5)/N),A=Q[i],B=Q[i+1];K.muka('cat',[A[0],B[0],B[1],A[1]],w,[0,-sn,-cs]);K.muka('cat',[A[1],B[1],B[2],A[2]],w,[g,0,0]);K.muka('cat',[A[2],B[2],B[3],A[3]],w,[g*.6,sn,cs])}
   for(const A of[Q[0],Q[N]])K.muka('cat',A,w,[0,-1,0])}};
 /* sekat ruang roda: tidak tembus pandang dari samping */for(const w of RD)K.box(0,AX-.02,w,.54,R+.01-(o.bak?Math.max(0,AX+R-o.bak+.03):0),R*1.5,KT,{r:.004});
 return{X,garis,bibir}}
/* kabin: limas terpancung bersudut tumpul + kaca berbingkai */
function kabin(K,o,c){const r=o.r||.05,cin=(y,w,z0,z1,q)=>[[w-q,y,z0],[w,y,z0+q],[w,y,z1-q],[w-q,y,z1],[-w+q,y,z1],[-w,y,z1-q],[-w,y,z0+q],[-w+q,y,z0]],a=o.atap||c;
 const T=t=>cin(o.y0+(o.y1-o.y0)*t,o.wb+(o.wt-o.wb)*t,o.zb0+(o.zt0-o.zb0)*t,o.zb1+(o.zt1-o.zb1)*t,r);
 K.kulit([T(0),T(1),cin(o.y1+.018,o.wt-.02,o.zt0+.025,o.zt1-.03,r),cin(o.y1+.03,o.wt-.075,o.zt0+.085,o.zt1-.09,r)],(i)=>i?a:c,{tutup:a});
 const h=o.y1-o.y0,sis=(g,e)=>([z,t])=>[g*(o.wb+(o.wt-o.wb)*t+e),o.y0+h*t,z],dpn=(s,e)=>([u,t])=>{const w=o.wb+(o.wt-o.wb)*t-r;return[u*w,o.y0+h*t,(s>0?o.zb1+(o.zt1-o.zb1)*t:o.zb0+(o.zt0-o.zb0)*t)+s*e]};
 const pusat=P=>[0,1].map(q=>P.reduce((s,p)=>s+p[q],0)/P.length),kecil=(P,a,b)=>{const m=pusat(P);return P.map(p=>[p[0]+(m[0]-p[0]>0?1:-1)*a,p[1]+(m[1]-p[1]>0?1:-1)*b])};
 const kaca=(P,F,n,ku,kv,sr)=>{K.muka('datar',K.bulat(P,o.br||.05).map(F(.003)),HT,n);const D=kecil(P,ku,kv);K.muka('kaca',K.bulat(D,(o.br||.05)*.7).map(F(.006)),GL,n);
  const u0=Math.min(...D.map(p=>p[0])),u1=Math.max(...D.map(p=>p[0])),v0=Math.min(...D.map(p=>p[1])),v1=Math.max(...D.map(p=>p[1])),dv=v1-v0,du=u1-u0;for(const[s,l]of sr||[[.4,.13],[.62,.05]]){const a=v0+dv*.1,b=v1-dv*.12;const Q=potong([[u0+du*(s-.12),a],[u0+du*(s-.12+l),a],[u0+du*(s+.1+l),b],[u0+du*(s+.1),b]],kecil(D,.012,.03));if(Q.length>2)K.muka('kaca',Q.map(F(.009)),GL2,n)}};
 for(const g of[1,-1])for(const P of o.jendela)kaca(P,e=>sis(g,e),[g,.2,0],.014,.045);
 kaca([[-.98,.08],[.98,.08],[.97,.93],[-.97,.93]],e=>dpn(1,e),[0,.4,1],.045,.05,[[.3,.1],[.46,.04]]);kaca([[-.94,.14],[.94,.14],[.92,.9],[-.92,.9]],e=>dpn(-1,e),[0,.4,-1],.05,.06,[[.55,.09],[.7,.04]]);
 /* penyeka kaca */for(const u of[-.55,.25]){const f=dpn(1,.016);K.batang(f([u,.1]),f([u+.42,.42]),.006,HT,{n:4})}
 return{sis,dpn}}
/* irisan poligon P dengan poligon cembung C: pantulan tidak keluar dari kaca */
const potong=(P,C)=>{const L=C.reduce((t,p,i)=>{const q=C[(i+1)%C.length];return t+p[0]*q[1]-q[0]*p[1]},0)>0?1:-1;C.forEach((p,i)=>{const q=C[(i+1)%C.length],d=v=>L*((q[0]-p[0])*(v[1]-p[1])-(q[1]-p[1])*(v[0]-p[0])),o=[];P.forEach((v,k)=>{const w=P[(k+1)%P.length],a=d(v),b=d(w);if(a>=0)o.push(v);if(a*b<0){const t=a/(a-b);o.push([v[0]+(w[0]-v[0])*t,v[1]+(w[1]-v[1])*t])}});P=o});return P};
const spion=(K,x,y,z,c)=>{for(const g of[1,-1]){K.batang([g*(x-.02),y-.03,z],[g*(x+.035),y,z],.01,HT,{n:5});K.box(g*(x+.055),y-.03,z,.07,.075,.045,c,{r:.015});K.kotakL('kaca',g*(x+.055),y+.008,z-.0245,.05,.05,GL2,-1)}};
const plat=(K,y,z)=>{const s=z>0?1:-1;K.box(0,y-.035,z-s*.004,.24,.075,.016,KR,{r:.006});K.kotakL('datar',0,y+.002,z+s*.006,.22,.06,KT,s,.006);K.teks.push({t:'B 1600 TS',x:0,y:y+.002,z:z+s*.0085,ry:s>0?0:PI,w:.19,h:.05,c:'#f7f5ef'})};
const lapisLumpur=(K,x,z,w=.13)=>{for(const g of[1,-1])K.box(g*x,.06,z,w,.13,.014,HT,{r:.004})};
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
 plat(K,.222,1.018);plat(K,.262,-.978);spion(K,.41,.63,.34,HT);lapisLumpur(K,.37,-.83);batang([-.2,.13,.7],[-.2,.13,-.9],.02,'#7d7f83',{n:6});for(const g of[1,-1])box(g*.24,.17,-.35,.05,.06,1.2,KT,{r:.008});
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
 plat(K,.3-.06,1.147);plat(K,TK?.345:.4,-1.108);spion(K,.425,.73,.4,HT);lapisLumpur(K,.4,-.95,.15);for(const g of[1,-1])box(g*.22,.22,0,.06,.07,1.9,KT,{r:.01});batang([0,.215,.74],[0,.215,-.66],.022,'#55575c',{n:6});batang([.36,.2,-.9],[.36,.2,-1.17],.024,'#8b8d90',{n:10});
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
return{sedan,pickup,suv,roda,gelap,geo:YP.geo,halus:YP.halus}})();
{const BM={},DT={},bahan=()=>{if(BM.cat)return;for(const[k,d]of[['cat','cat'],['kaca','kaca']]){BM[k]=new THREE.MeshToonMaterial({color:'#ffffff',vertexColors:true,gradientMap:gm});BM[k].defines=Object.assign({},CELK[d]);BM[k].userData.shared=1}BM.lampu=new THREE.MeshBasicMaterial({vertexColors:true});BM.lampu.userData.shared=1};
const gab=(K,L)=>{const pos=[],col=[];for(const k of L)if(K.B[k]){for(const v of K.B[k].pos)pos.push(v);for(const v of K.B[k].col)col.push(v)}return{pos,col}};
function data(jn,c,V){const kb=jn+(V.tangkap?'T':''),kw=kb+c+(V.pintu||'')+(V.atap||'');if(DT[kw])return DT[kw];const K=MBK[jn](c,V),D=DT[kw]={K};let F=DT['#'+kb];
 if(!F){F=DT['#'+kb]={};for(const[j,L,s]of[['cat',['cat','datar'],.62],['kaca',['kaca'],.6],['lampu',['lampu'],1]]){const g=F[j]=MBK.geo(THREE,gab(K,L),s);g.userData.shared=1}const tp=K.B.cat.pos,kc=K.kecil||[],tk=[];let ik=0;for(let i=0;i<tp.length;i+=9){while(ik<kc.length&&i>=kc[ik][1])ik++;if(ik<kc.length&&i>=kc[ik][0])continue;for(let q=0;q<9;q++)tk.push(tp[i+q])}F.tinta=inkMesh([MBK.geo(THREE,{pos:tk,col:tk},3.2)]).geometry;F.tinta.userData.shared=1;
  /* dua plat nomor jadi satu geometri */const P=[],U=[];for(const t of K.teks){const s=t.ry?-1:1,X=t.w/2,Y=t.h/2,q=[[-X,-Y,0,0],[X,-Y,1,0],[X,Y,1,1],[-X,Y,0,1]];for(const i of[0,1,2,0,2,3]){P.push(q[i][0]*s,t.y+q[i][1],t.z);U.push(q[i][2],q[i][3])}}F.plat=new THREE.BufferGeometry();F.plat.setAttribute('position',new THREE.Float32BufferAttribute(P,3));F.plat.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));F.plat.userData.shared=1}
 for(const[j,L]of[['cat',['cat','datar']],['kaca',['kaca']],['lampu',['lampu']]]){const g=D[j]=new THREE.BufferGeometry();g.setAttribute('position',F[j].attributes.position);g.setAttribute('normal',F[j].attributes.normal);g.setAttribute('color',j==='cat'?new THREE.Float32BufferAttribute(gab(K,L).col,3):F[j].attributes.color);g.userData.shared=1}
 D.tinta=F.tinta;D.plat=F.plat;D.roda=K.roda;K.B=null;return D}
MBK.rodaGeo=(r,w,v,kasar)=>{const k='mbR'+r+'_'+w+v+(kasar?'k':'');if(GC[k])return GC[k];const K=MBK.roda(r,w,v,kasar);return GC[k]=MBK.geo(THREE,gab(K,['cat']),.62)};
MBK.pasang=(g,jn,c,V={})=>{bahan();if(!/^#[0-9a-f]{6}$/i.test(c))c='#'+new THREE.Color(c).getHexString();const D=data(jn,c,V),isi=new THREE.Group();isi.userData.keep=1;g.add(isi);
 for(const j of['cat','kaca','lampu']){const m=new THREE.Mesh(D[j],BM[j]);m.castShadow=j==='cat';m.receiveShadow=j==='cat';m.userData.keep=1;isi.add(m)}
 const t=new THREE.Mesh(D.tinta,INK);t.raycast=()=>{};t.userData.keep=t.userData.isInk=1;isi.add(t);INKD.push(t);
 const p=new THREE.Mesh(D.plat,new THREE.MeshBasicMaterial({map:signTex('B '+(1000+Math.floor(Math.random()*8999)),'#17181c','#f7f5ef')}));p.raycast=()=>{};p.userData.keep=1;isi.add(p);
 for(const[x,z,r,w]of D.roda){const o=wheel(g,x,z,r,w);o.userData.rd=[r,w,jn==='suv'?1:0];o.geometry=MBK.rodaGeo(r,w,'#d9d6cf',jn==='suv')}return g};
carBase=function(g,c,o={}){MBK.pasang(g,o.pick?'pickup':'sedan',c,{atap:o.atap,pintu:o.pintu})};
suvCar=function(c,V){const g=new THREE.Group();g.userData.wheels=[];Object.assign(g.userData,{len:2.36,hw:.5,job:'Pengusaha'});return MBK.pasang(g,'suv',c,V)};
/* polisi: Camar hitam-putih, lightbar merah-biru, garis emas, bemper dorong */
policeCar=function(g){const K='#1b1b1e',W='#f4f2ec';carBase(g,K,{atap:W,pintu:W});for(const s of[-1,1])vtext(g,'POLISI','rgba(0,0,0,0)','#1b1b1e',.46,.09,s*.446,.285,0,s*Math.PI/2);
 box(g,.58,.035,.16,'#2b2420',0,.832,-.18,{edge:false});g.userData.siren=[glowBox(g,.24,.08,.15,'#ff2d2d',-.15,.863,-.18),glowBox(g,.24,.08,.15,'#2f6bff',.15,.863,-.18)];
 for(const s of[-1,1])box(g,.045,.22,.05,K,s*.17,.2,1.055,{edge:false});box(g,.385,.045,.05,K,0,.385,1.055,{edge:false})}}
