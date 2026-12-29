/* Mafia: Kota Kecil — yacht "Ratu Samudra" & pesawat amfibi "Tanjung Air" (menggantikan yachtObj 09 & amphibPlane 04b). Model dibuat di kode, tanpa file GLB.
   Preview: Downloads/Yacht-Pesawat-Amfibi-3D. Geometri dibuat sekali (GC), satu mesh per jenis bahan + satu mesh tinta. */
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

/* ================= YACHT ================= */
function yacht(){const K=kit(),{kulit,quad,tri,box,batang,bola}=K,PU='#f7f5ef',PT='#e3e6e8',NV='#1f3a5f',MR='#c8392f',EM='#d9a441',KY='#c98d55',KY2='#b87a45',GL='#22384a',GL2='#3a6480',ST='#cfd6da',HT='#2a2d33',KR='#f1e4c6',TB='#4fc0d6';
 const N=30,B0=1.18,yd=s=>.8+.42*Math.pow(s,2.2),lbr=(s,e,f)=>s<.42?f*(.9+.1*Math.sin(s/.42*H)):f*Math.max(.012,1-Math.pow((s-.42)/.58,e)),stem=y=>3.35+(y+.35)*.98;
 /* lapis lambung: [tinggi(s), lebar, kelancipan] */
 const LV=[[s=>-.42+.3*Math.pow(s,5),.05,1.5],[s=>-.2,.74,1.5],[s=>.05,.9,1.65],[s=>.13,.92,1.7],[s=>yd(s)*.6,.98,2.05],[s=>yd(s)*.72,.995,2.2],[s=>yd(s)*.78,1,2.3],[s=>yd(s),1.02,2.6]];
 const tt=(s,l,g)=>{const[y,f,e]=LV[l],Y=y(s),z=-4.15+(stem(Y)+4.15)*s;return[g*lbr(s,e,f)*B0,Y,z]};
 const wr=[MR,MR,PU,NV,NV,EM,PU];
 for(const g of[1,-1]){const R=[];for(let i=0;i<=N;i++)R.push(LV.map((_,l)=>tt(i/N,l,g)));kulit(R,(i,k)=>wr[k],{buka:1,balik:g<0,tetap:1});
  /* bibir geladak */const I=[];for(let i=0;i<=N;i++){const p=tt(i/N,7,g);I.push([p,[p[0]*.94,p[1]+.05,p[2]-(i===N?.06:0)],[p[0]*.88,p[1]+.04,p[2]-(i>N-2?.12:0)],[p[0]*.88,p[1]-.1,p[2]-(i>N-2?.12:0)]])}kulit(I,PU,{buka:1,balik:g<0,tetap:1})}
 {const a=LV.map((_,l)=>tt(0,l,1)),b=LV.map((_,l)=>tt(0,l,-1));for(let l=0;l<7;l++)quad('cat',a[l],b[l],b[l+1],a[l+1],wr[l])}
 /* geladak papan jati */for(let i=0;i<N;i++)for(let k=0;k<12;k++){const p=tt(i/N,7,1),q=tt((i+1)/N,7,1),f=k/6-1,h=(k+1)/6-1,y1=p[1]-.07,y2=q[1]-.07;quad('datar',[p[0]*.9*f,y1,p[2]],[q[0]*.9*f,y2,q[2]],[q[0]*.9*h,y2,q[2]],[p[0]*.9*h,y1,p[2]],k%2?KY:KY2)}
 /* jendela lambung */for(const g of[1,-1])for(const s of[.24,.32,.4,.48,.56,.64]){const P=(ds,t)=>{const a=tt(s+ds,3,g),b=tt(s+ds,4,g);return[a[0]+(b[0]-a[0])*t+g*.012,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};const a=P(-.024,.3),b=P(.024,.3),c=P(.028,.85),d=P(-.02,.85);g>0?quad('kaca',a,d,c,b,GL2):quad('kaca',a,b,c,d,GL2)}
 /* bangunan atas: denah lonjong, miring depan-belakang */
 const denah=(z0,z1,w,dp,y)=>{const n=9,P=[];for(let i=0;i<=n;i++){const a=i/n*PI;P.push([Math.cos(a)*w,y,z1-dp+Math.pow(Math.sin(a),.8)*dp])}for(const[u,v]of[[-1,.16],[-.86,0],[.86,0],[1,.16]])P.push([u*w,y,z0+v]);return P};
 const tingkat=(y0,y1,z0,z1,w,o={})=>{const f=o.f||0,b=o.b||0,i=o.i===undefined?.04:o.i,dp=o.dp||w*.9,A=t=>denah(z0+b*t,z1-f*t,w-i*t,dp,y0+(y1-y0)*t);const L=o.kc?[0,o.kc[0],o.kc[1],1]:[0,1];
  if(!o.kc){kulit([A(0),A(1)],o.c||PU,{tutup:o.a||o.c||PU});return}
  const R=L.map(A);kulit([R[0],R[1]],o.c||PU,{bolong:1});kulit([R[1],R[2]],GL,{bolong:1,j:'kaca'});kulit([R[2],R[3]],o.c||PU,{tutup:PU});
  /* tiang jendela */const n=R[1].length;for(let k=0;k<n;k++){if(k>10&&k<12)continue;const a=R[1][k],c=R[2][k];batang([a[0]*1.004,a[1],a[2]+(k<10?.004:0)],[c[0]*1.004,c[1],c[2]+(k<10?.004:0)],.018,PU,{n:4})}
  for(const g of[1,-1])for(let q=1;q<5;q++){const t=q/5,a=[g*(w-i*L[1]),R[1][0][1],z0+.16+b*L[1]+(z1-dp-z0-.16)*t],c=[g*(w-i*L[2]),R[2][0][1],z0+.16+b*L[2]+(z1-dp-z0-.16)*t];batang(a,c,.018,PU,{n:4})}};
 const atap=(y,z0,z1,w,o={})=>{const dp=o.dp||w*.9,h=o.h||.07;kulit([denah(z0+.03,z1-.03,w-.03,dp,y),denah(z0,z1,w,dp,y+h*.35),denah(z0,z1,w,dp,y+h*.75),denah(z0+.04,z1-.04,w-.04,dp,y+h)],(i)=>i===0&&o.g?o.g:o.c||PU,{tutup:o.a||PU})};
 const lantai=(y,z0,z1,w)=>{const n=8;for(let k=0;k<n;k++){const a=-w+2*w*k/n,b=a+2*w/n;quad('datar',[a,y,z0],[a,y,z1],[b,y,z1],[b,y,z0],k%2?KY:KY2)}};
 tingkat(.74,1.42,-2.35,2.05,.9,{f:.42,b:.05,kc:[.34,.8]});atap(1.42,-3.15,1.82,1.02,{g:EM,dp:.95});lantai(1.5,-3.08,-1.62,.92);
 tingkat(1.49,2.06,-1.6,1.15,.76,{f:.42,b:.06,kc:[.3,.82]});atap(2.06,-2.25,.98,.88,{g:EM,dp:.8});lantai(2.14,-2.2,.1,.78);
 /* flybridge: kaca angin, kemudi, sofa, atap keras di atas lengkungan */
 {const R=[0,1].map(t=>Array.from({length:9},(_,i)=>{const a=(.12+i/8*.76)*PI;return[Math.cos(a)*(.74-t*.06),2.13+t*.2,.18+Math.sin(a)*.55-t*.12]}));kulit(R,GL2,{buka:1,j:'kaca',tetap:1});kulit(R,GL2,{buka:1,balik:1,j:'kaca',tetap:1})}
 box(0,2.13,.28,.62,.24,.2,PU,{rx:-.12});batang([.16,2.36,.18],[.16,2.42,.1],.012,HT);K.bola(.16,2.42,.09,.055,HT,{sy:.35});for(const g of[1,-1]){box(g*.2,2.13,-.12,.24,.17,.22,KR);box(g*.2,2.28,-.23,.24,.2,.05,KR)}
 box(0,2.13,-1.78,1.2,.13,.3,KR);box(0,2.24,-1.94,1.2,.17,.07,KR);for(const g of[1,-1]){box(g*.56,2.13,-1.42,.24,.13,.62,KR);box(g*.68,2.24,-1.42,.05,.15,.62,KR)}batang([0,2.13,-1.36],[0,2.33,-1.36],.03,ST);box(0,2.32,-1.36,.42,.035,.42,KY,{r:.03});
 for(const g of[1,-1]){const L=[[-.95,.2,.12],[-.72,.95,.1]];kulit(L.map(([z,h,w])=>[[g*.78,2.1+h,z-w*1.9],[g*.78,2.1+h,z+w*1.9],[g*.7,2.1+h,z+w*1.9],[g*.7,2.1+h,z-w*1.9]]),PU,{balik:g>0});batang([g*.62,2.32,.22],[g*.6,2.98,-.02],.022,ST)}
 atap(3.0,-1.35,.22,.8,{h:.08,dp:.55});for(let i=0;i<3;i++)box(-.36+i*.36,3.075,-.62,.32,.012,.62,'#27466b',{r:.004});
 /* tiang radar, kubah satelit, antena */kulit([[[-.13,3.07,-1.22],[.13,3.07,-1.22],[.13,3.07,-1.02],[-.13,3.07,-1.02]],[[-.06,3.6,-1.34],[.06,3.6,-1.34],[.06,3.6,-1.22],[-.06,3.6,-1.22]]].map(r=>r.reverse()),PU);
 box(0,3.38,-1.18,.62,.03,.09,PU);K.radar={y:3.64,z:-1.28};batang([0,3.58,-1.28],[0,3.64,-1.28],.03,HT);for(const g of[1,-1]){bola(g*.5,3.17,-.98,.12,PU);batang([g*.5,3.06,-.98],[g*.5,3.12,-.98],.05,ST);batang([g*.27,3.4,-1.18],[g*.29,4.0,-1.26],.008,ST,{n:4})}
 bola(0,3.44,-1.12,.035,'#fff2c0',{j:'lampu'});bola(0,3.76,-1.28,.028,'#ff4a3a',{j:'lampu'});
 /* pagar mengikuti geladak */
 const pagar=(P,t,o={})=>{for(let i=0;i<P.length;i++){const a=P[i];if(i%(o.l||1)===0)batang(a,[a[0],a[1]+t,a[2]],.011,ST,{n:4});if(i){const b=P[i-1];batang([b[0],b[1]+t,b[2]],[a[0],a[1]+t,a[2]],.014,ST,{n:5});batang([b[0],b[1]+t*.52,b[2]],[a[0],a[1]+t*.52,a[2]],.008,ST,{n:4})}}};
 for(const g of[1,-1]){const P=[];for(let i=4;i<=N;i++){const p=tt(i/N,7,g);P.push([p[0]*.93,p[1]+.05,p[2]-(i>N-2?.1:0)])}pagar(P,.24,{l:2});pagar([[g*.9,1.5,-1.75],[g*.92,1.5,-2.4],[g*.92,1.5,-3.05],[0,1.5,-3.08]],.24);pagar([[g*.8,2.14,-1.1],[g*.8,2.14,-1.6],[g*.8,2.14,-2.18],[0,2.14,-2.2]],.22)}
 /* haluan: kolam jacuzzi, matras jemur, jangkar, bendera */
 {const c=[0,.95,2.62],r=(R,y)=>Array.from({length:18},(_,i)=>{const a=-i/18*PI*2;return[Math.cos(a)*R,y,c[2]+Math.sin(a)*R]});kulit([r(.36,.88),r(.37,1.13),r(.34,1.16),r(.29,1.15),r(.29,1.1)],PU,{bolong:1,tetap:1});const m=[0,1.11,c[2]],q=r(.292,1.11);for(let i=0;i<18;i++)tri('air',m,q[i],q[(i+1)%18],TB)}
 for(const g of[1,-1]){box(g*.33,.93,2.0,.42,.09,.34,KR,{r:.03});box(g*.33,1.0,1.84,.42,.13,.07,KR,{rx:-.35})}
 box(0,1.03,3.5,.22,.1,.18,ST);batang([0,1.1,3.55],[0,1.12,4.35],.022,ST);for(const g of[1,-1]){const a=[g*.33,.86,3.95];batang(a,[g*.37,.6,3.92],.022,HT);batang([g*.3,.6,3.84],[g*.42,.6,4.0],.022,HT)}
 /* buritan: tangga, landasan renang, kursi santai, jet ski */
 box(0,.06,-4.52,2.0,.09,.82,PU,{r:.03});for(let k=0;k<8;k++){const a=-.92+k*.23;quad('datar',[a,.155,-4.88],[a,.155,-4.16],[a+.23,.155,-4.16],[a+.23,.155,-4.88],k%2?KY:KY2)}
 for(const g of[1,-1])for(let i=0;i<4;i++)box(g*.82,.15+i*.15,-4.2+i*.13-.02,.34,.15,.16,i%2?PT:PU,{r:.015});
 box(0,.76,-3.72,1.05,.14,.34,KR,{r:.03});box(0,.88,-3.88,1.05,.2,.08,KR,{r:.03});batang([0,.74,-3.2],[0,.98,-3.2],.03,ST);box(0,.97,-3.2,.62,.035,.42,KY,{r:.03});for(const g of[1,-1])box(g*.52,.74,-3.2,.22,.2,.24,KR);
 for(const g of[1,-1]){box(g*.46,1.5,-2.45,.36,.08,.78,KR,{r:.03});box(g*.46,1.57,-2.16,.36,.08,.3,KR,{rx:.5,r:.03})}
 {const R=[[-.42,.1,.1],[-.3,.16,.16],[.1,.17,.17],[.36,.1,.2],[.46,.02,.2]].map(([z,w,h])=>[[w,.18,-4.52+z*0],[w,.18+h*.6,0],[w*.4,.18+h*1.2,0],[-w*.4,.18+h*1.2,0],[-w,.18+h*.6,0],[-w,.18,0]].map(p=>[p[0]+.1,p[1],-4.55+0]).map((p,i)=>[p[2]+4.65+z*1.0-.1,p[1],-4.52+(p[0]-.1)]));kulit(R,(i,k)=>k===2?HT:MR,{balik:0});box(-.05,.4,-4.52,.36,.07,.13,HT);batang([.2,.36,-4.52],[.12,.54,-4.52],.018,HT);batang([.12,.54,-4.66],[.12,.54,-4.38],.016,HT)}
 /* lampu */for(const g of[1,-1]){for(const z of[-2.85,-2.0,-1.1,-.2,.7])bola(g*.9,1.41,z,.03,'#ffe2a0',{j:'lampu',m:4,n:6});for(const z of[-1.9,-1.0,0])bola(g*.76,2.05,z,.025,'#ffe2a0',{j:'lampu',m:4,n:6})}
 bola(.95,1.34,1.05,.035,'#38d977',{j:'lampu'});bola(-.95,1.34,1.05,.035,'#ff4a3a',{j:'lampu'});
 K.bendera={x:0,y:.86,z:-4.12};batang([0,.8,-4.06],[0,1.6,-4.3],.013,ST,{n:5});
 for(const g of[1,-1]){K.teks.push({t:'RATU SAMUDRA',w:1.5,h:.16,x:g*1.2,y:.57,z:-2.7,ry:g*H,c:'#f7f5ef'})}K.teks.push({t:'RATU SAMUDRA',w:1.3,h:.15,x:0,y:.47,z:-4.175,ry:PI,c:'#f7f5ef'});
 return K}

/* ================= PESAWAT AMFIBI (perahu terbang dua mesin) ================= */
function pesawat(){const K=kit(),{kulit,quad,tri,box,batang,bola}=K,Y='#f4c02a',Y2='#dd9f1c',PU='#f7f5ef',BR='#2aa6d8',NV='#1f3a5f',GL='#22384a',GL2='#4c83a3',HT='#2a2d33',ST='#cfd6da',MR='#d8432f';
 /* badan: [z, lebar, tengah, atas, bawah] */
 const S=[[-3.05,.05,1.2,.1,.08],[-2.6,.16,1.12,.2,.2],[-1.9,.28,.98,.32,.36],[-1.1,.4,.8,.46,.56],[-.35,.47,.68,.56,.72],[-.34,.47,.68,.56,.84],[.4,.49,.66,.6,.86],[1.1,.48,.64,.6,.84],[1.6,.45,.6,.5,.76],[2.0,.4,.56,.36,.64],[2.35,.31,.54,.24,.5],[2.62,.18,.54,.14,.32],[2.74,.05,.55,.05,.12]];
 const n=24,ti=(s,a,k=1)=>{const c=Math.cos(a),q=Math.sin(a),x=s[1]*Math.sign(c)*Math.pow(Math.abs(c),.75)*k;return[x,q>=0?s[2]+s[3]*Math.pow(q,.8)*k:s[2]-s[4]*(1-Math.pow(Math.abs(c),1.7))*k,s[0]]},at=z=>{let i=0;while(i<S.length-2&&S[i+1][0]<z)i++;const f=Math.max(0,Math.min(1,(z-S[i][0])/(S[i+1][0]-S[i][0]||1)));return S[i].map((v,k)=>v+(S[i+1][k]-v)*f)};
 kulit(S.map(s=>Array.from({length:n},(_,k)=>ti(s,k/n*PI*2+.001))),(i,k)=>k<1||k===n/2-1+0&&0?Y:k<n/2?(k===0||k===n/2-1?BR:Y):(k===n/2||k===n-1?NV:PU),{balik:1});
 /* bilah semprot & lunas */for(const g of[1,-1])for(let i=0;i<5;i++){const a=ti(at(.2+i*.45),g>0?-.35:PI+.35),b=ti(at(.65+i*.45),g>0?-.35:PI+.35);batang([a[0]*1.02,a[1],a[2]],[b[0]*1.02,b[1],b[2]],.022,BR,{n:4})}
 /* tempel mengikuti lengkung badan */
 const tempel=(z0,z1,a0,a1,c,j,k=1.012,m=5)=>{const R=[];for(let i=0;i<=4;i++){const s=at(z0+(z1-z0)*i/4);R.push(Array.from({length:m},(_,q)=>{const t=q/(m-1),p=ti(s,a0+(a1-a0)*t,k);return p}))}kulit(R,c,{buka:1,balik:0,j,tetap:1})};
 /* kaca kokpit melingkar + rangka */
 tempel(1.42,2.08,.42,PI-.42,GL2,'kaca',1.02,9);for(const z of[1.42,1.75,2.08]){let q=null;for(let i=0;i<=10;i++){const p=ti(at(z),.4+(PI-.8)*i/10,1.03);if(q)batang(q,p,.02,PU,{n:4});q=p}}for(const a of[.42,1.05,H,PI-1.05,PI-.42]){let q=null;for(let i=0;i<=3;i++){const p=ti(at(1.42+.22*i),a,1.03);if(q)batang(q,p,.018,PU,{n:4});q=p}}
 /* jendela penumpang, pintu */for(const g of[1,-1]){for(const z of[-.95,-.5,-.05,.4,.85]){if(g<0&&z===-.95)continue;const a=g>0?[.18,.62]:[PI-.62,PI-.18];tempel(z-.15,z+.15,a[0]-.05,a[1]+.05,PU,'cat',1.014);tempel(z-.115,z+.115,a[0],a[1],GL2,'kaca',1.024)}}
 tempel(-1.16,-.72,PI-.75,PI+.25,PU,'cat',1.016);tempel(-1.06,-.82,PI-.62,PI-.25,GL2,'kaca',1.03);
 /* moncong hitam anti silau, cincin tali */tempel(2.1,2.6,.9,PI-.9,HT,'cat',1.012);bola(0,.55,2.75,.05,ST);
 /* sayap: potongan [x, tali busur, tebal, geser z, y] */
 const airf=(x,c,t,z,y)=>{const P=[[.5,0],[.42,.36],[.2,.62],[-.1,.55],[-.5,.06],[-.5,-.04],[-.1,-.3],[.25,-.36],[.44,-.24]];return P.map(([u,v])=>[x,y+v*t,z+u*c])};
 for(const g of[1,-1]){const W=[[0,1.28,.2,.28,1.42],[.6,1.28,.2,.28,1.43],[1.9,1.22,.18,.28,1.47],[3.1,1.0,.13,.24,1.51],[3.55,.8,.1,.2,1.53],[3.68,.5,.05,.16,1.54]].map(q=>airf(g*q[0],...q.slice(1)));
  kulit(W,(i,k)=>k===0||k===8?PU:i===3?BR:i>3?MR:Y,{balik:g<0});
  /* sirip kemudi guling & flap */for(const[a,b,c]of[[.75,1.75,Y2],[2.0,3.0,Y2]]){const zz=x=>-.36+(x>1.9?(x-1.9)*.1:0);const q=[[g*a,1.535,zz(a)],[g*b,1.56,zz(b)],[g*b,1.6,zz(b)+.24],[g*a,1.575,zz(a)+.24]];quad('datar',...q,c);quad('datar',...q.slice().reverse(),c)}
  /* pelampung ujung sayap */const F=[[-.62,.03,.03,.16],[-.4,.1,.09,.12],[.15,.13,.12,.1],[.5,.1,.1,.13],[.68,.02,.03,.18]].map(([z,w,h,y])=>Array.from({length:10},(_,i)=>{const a=i/10*PI*2;return[g*2.85+Math.cos(a)*w,y+Math.sin(a)*h*(Math.sin(a)<0?1.25:1),z+.2]}));kulit(F,(i,k)=>k>4?PU:k===0||k===4?BR:Y,{balik:1});
  batang([g*2.85,.2,.02],[g*2.8,1.42,.1],.032,PU);batang([g*2.85,.2,.42],[g*2.8,1.42,.38],.032,PU);
  /* penyangga sayap */batang([g*.44,.62,.5],[g*1.9,1.4,.42],.035,PU);batang([g*.44,.62,-.05],[g*1.9,1.4,.05],.03,PU);
  /* mesin */const mx=g*1.2,my=1.66,E=[[-.75,.05,.05],[-.45,.15,.13],[.1,.22,.2],[.62,.23,.22],[.86,.2,.2],[.93,.15,.15]].map(([z,w,h])=>Array.from({length:14},(_,i)=>{const a=i/14*PI*2;return[mx+Math.cos(a)*w,my+Math.sin(a)*h,z+.42]}));kulit(E,(i,k)=>i===4?HT:i===3?PU:i===2&&(k===6||k===0||k===13||k===7)?BR:Y,{balik:1,tutup:HT});
  for(const q of[1,-1])batang([mx+q*.2,my-.08,.98],[mx+q*.25,my-.12,.7],.03,HT);K.baling.push({x:mx,y:my,z:1.42});
  /* roda terlipat di sisi badan */{const c=[g*.55,.62,-.12],m=12;const r=(R,x)=>Array.from({length:m},(_,i)=>{const a=i/m*PI*2;return[c[0]+g*x,c[1]+Math.sin(a)*R,c[2]+Math.cos(a)*R]});kulit([r(.17,-.05),r(.19,0),r(.17,.06)],HT,{balik:g<0,tutup:HT});kulit([r(.09,.062),r(.07,.075)],ST,{balik:g<0,tutup:ST});box(g*.5,.56,-.12,.14,.12,.44,PU)}
  bola(g*3.7,1.54,.2,.045,g>0?'#38d977':'#ff4a3a',{j:'lampu'});bola(g*1.75,1.45,.88,.045,'#fff2c0',{j:'lampu'})}
 kulit([[-.28,.34],[.86,.34]].map(([z,w])=>[[w,1.18,z],[w*.8,1.5,z],[-w*.8,1.5,z],[-w,1.18,z]]),Y,{balik:1});
 /* ekor T */const sirip=(y,z0,z1,t)=>[[0,y,z1],[t,y,z1-(z1-z0)*.3],[t*.8,y,z0+(z1-z0)*.3],[0,y,z0],[-t*.8,y,z0+(z1-z0)*.3],[-t,y,z1-(z1-z0)*.3]];
 kulit([sirip(1.1,-3.2,-1.7,.09),sirip(1.4,-3.22,-2.15,.075),sirip(1.9,-3.28,-2.42,.06),sirip(2.35,-3.34,-2.62,.05)],(i)=>i===1?BR:i===2?PU:Y);for(const y of[1.45,1.88])batang([.0,y,-3.0],[.0,y,-3.3],.012,NV,{n:4});
 for(const g of[1,-1]){kulit([[0,.78,.09,-2.95,2.34],[.6,.7,.08,-2.98,2.36],[1.15,.5,.06,-3.04,2.38],[1.24,.28,.03,-3.06,2.38]].map(q=>airf(g*q[0],...q.slice(1))),(i,k)=>k===0||k===8?PU:i>1?MR:Y,{balik:g<0})}
 bola(0,2.46,-2.9,.04,'#ff4a3a',{j:'lampu'});batang([0,1.24,1.2],[0,1.62,1.1],.012,HT,{n:4});batang([0,1.6,1.1],[0,2.36,-2.6],.009,HT,{n:3,j:'datar'});
 for(const g of[1,-1]){K.teks.push({t:'PK-TJS',w:.95,h:.2,x:g*.305,y:1.02,z:-1.75,ry:g*(H+.17)+(g>0?0:0),c:'#1f3a5f'});K.teks.push({t:'TANJUNG AIR',w:1.45,h:.17,x:g*.505,y:.43,z:.45,ry:g*H,c:'#1f3a5f',rx:0})}
 return K}

/* ---------- rakit ke THREE ---------- */
function halus(pos,sudut){const n=pos.length/9,F=[],M=new Map(),N=new Float32Array(pos.length),kos=Math.cos(sudut),kc=i=>Math.round(pos[i]*2e3)+','+Math.round(pos[i+1]*2e3)+','+Math.round(pos[i+2]*2e3);
 for(let t=0;t<n;t++){const p=t*9,a=[pos[p+3]-pos[p],pos[p+4]-pos[p+1],pos[p+5]-pos[p+2]],b=[pos[p+6]-pos[p],pos[p+7]-pos[p+1],pos[p+8]-pos[p+2]],c=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],l=Math.hypot(...c)||1e-9;F.push([c[0]/l,c[1]/l,c[2]/l,l]);for(let k=0;k<3;k++){const q=kc(p+k*3);(M.get(q)||M.set(q,[]).get(q)).push(t)}}
 for(let t=0;t<n;t++)for(let k=0;k<3;k++){const p=t*9+k*3,f=F[t],s=[0,0,0];for(const u of M.get(kc(p))){const g=F[u];if(f[0]*g[0]+f[1]*g[1]+f[2]*g[2]<kos)continue;for(let q=0;q<3;q++)s[q]+=g[q]*g[3]}const l=Math.hypot(...s)||1;for(let q=0;q<3;q++)N[p+q]=s[q]/l}return N}
function geo(T,q,sudut){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(q.pos,3));g.setAttribute('color',new T.Float32BufferAttribute(q.col,3));g.setAttribute('normal',new T.BufferAttribute(halus(q.pos,sudut),3));return g}
return{kit,yacht,pesawat,geo,halus}})();
{const HP=Math.PI/2,W0=-.3,/* permukaan laut rata-rata sebelum pasang */SM={cat:null,kaca:null,teks:{}};
const bahan=()=>{if(SM.cat)return;SM.cat=new THREE.MeshToonMaterial({color:'#ffffff',vertexColors:true,gradientMap:gm});SM.cat.defines={CEL_RIM:'.5'};SM.kaca=new THREE.MeshToonMaterial({color:'#ffffff',vertexColors:true,gradientMap:gm,emissive:'#ffb84d',emissiveIntensity:0});SM.lampu=new THREE.MeshBasicMaterial({vertexColors:true});SM.datar=SM.cat;SM.air=SM.lampu;for(const k of['cat','kaca','lampu'])SM[k].userData.shared=1};
const tulis=t=>{const k=t.t+t.w;if(SM.teks[k])return SM.teks[k];const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*t.h/t.w);const x=c.getContext('2d');x.fillStyle=t.c;x.textAlign='center';x.textBaseline='middle';x.font='800 '+Math.round(c.height*.86)+'px Arial';x.fillText(t.t,256,c.height*.55,500);const tx=new THREE.CanvasTexture(c);tx.anisotropy=4;const m=new THREE.MeshBasicMaterial({map:tx,transparent:true,polygonOffset:true,polygonOffsetFactor:-2});m.userData.shared=1;return SM.teks[k]=m};
const DT={};
function data(n){if(DT[n])return DT[n];const K=YP[n](),D=DT[n]={K,L:[]};/* geladak & air digabung ke bahan yang sama */
 const gab={cat:['cat','datar'],kaca:['kaca'],lampu:['lampu','air']};for(const j in gab){const G=gab[j].filter(k=>K.B[k]).map(k=>YP.geo(THREE,K.B[k],j==='lampu'?1.2:.62));if(!G.length)continue;const P=[],C=[],N=[];for(const g of G){P.push(...g.attributes.position.array);C.push(...g.attributes.color.array);N.push(...g.attributes.normal.array)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));D.L.push([j,g])}
 D.tinta=inkMesh([YP.geo(THREE,K.B.cat,3.2)]).geometry;return D}
function rakit(n,y){bahan();const D=data(n),luar=new THREE.Group(),g=new THREE.Group();g.position.y=y;g.userData.keep=1;luar.add(g);
 for(const[j,q]of D.L){const m=new THREE.Mesh(q,SM[j]);m.castShadow=j==='cat';m.receiveShadow=j!=='lampu';m.userData.keep=1;g.add(m)}
 const t=new THREE.Mesh(D.tinta,INK);t.raycast=()=>{};t.userData.keep=t.userData.isInk=1;g.add(t);
 for(const t of D.K.teks){const m=new THREE.Mesh(GC['ypT'+t.w]||(GC['ypT'+t.w]=new THREE.PlaneGeometry(t.w,t.h)),tulis(t));m.position.set(t.x,t.y,t.z);m.rotation.y=t.ry;m.userData.keep=1;m.raycast=()=>{};g.add(m)}
 return{luar,g,K:D.K}}
/* bendera merah putih: satu kain, dikibarkan pelan */
function bendera(){const G=new THREE.PlaneGeometry(.55,.36,8,2).toNonIndexed(),p=G.attributes.position,C=new Float32Array(p.count*3);for(let i=0;i<p.count;i+=3){const y=p.getY(i)+p.getY(i+1)+p.getY(i+2)>0;for(let k=0;k<3;k++)C.set(y?[.85,.17,.15]:[.97,.96,.94],(i+k)*3)}G.setAttribute('color',new THREE.BufferAttribute(C,3));const m=new THREE.Mesh(G,SM.kain||(SM.kain=new THREE.MeshToonMaterial({vertexColors:true,side:THREE.DoubleSide,gradientMap:gm})));SM.kain.userData.shared=1;m.userData.keep=1;const b=p.array.slice();
 m.onBeforeRender=()=>{if(T-(m.userData.t||0)<.03)return;m.userData.t=T;for(let i=0;i<p.count;i++){const f=(b[i*3]+.275)/.55;p.setZ(i,Math.sin(f*6-T*6)*.05*f);p.setY(i,b[i*3+1]-f*f*.05)}p.needsUpdate=true};return m}
yachtObj=function(){const{luar,g,K}=rakit('yacht',W0+.25);
 const r=new THREE.Mesh(GC.ypRadar||(GC.ypRadar=new THREE.BoxGeometry(.5,.05,.07)),M('#f7f5ef'));r.position.set(0,K.radar.y+.02,K.radar.z);r.userData.keep=1;r.onBeforeRender=()=>{r.rotation.y=T*1.6};g.add(r);
 const b=new THREE.Group(),k=bendera();b.position.set(0,1.38,-4.25);b.rotation.y=HP;k.position.x=.28;b.add(k);g.add(b);
 /* juru mudi di flybridge & awak di geladak belakang */for(const[x,y,z,ry,c]of[[-.2,2.14,-.02,0,'#f7f5ef'],[.62,.75,-3.35,2.6,'#1f3a5f']]){const p=person({shirt:c,pants:'#23262c'});p.position.set(x,y,z);p.rotation.y=ry;g.add(p)}
 return luar};
/* baling-baling: 1 mesh per mesin */
function baling(){if(!GC.ypBaling){const K=YP.kit();for(let i=0;i<3;i++){const a=i*Math.PI*2/3,s=Math.sin(a),c=Math.cos(a),r=(l,w)=>[[s*l+c*w,c*l-s*w,w*.35],[s*l-c*w,c*l+s*w,-w*.35]],f=(u,v,w)=>{const A=r(...u),B=r(...v),q=(e,d)=>[e[0],e[1],e[2]+d];K.quad('cat',q(A[0],.012),q(B[0],.012),q(B[1],.012),q(A[1],.012),w);K.quad('cat',q(A[1],-.012),q(B[1],-.012),q(B[0],-.012),q(A[0],-.012),w);K.quad('cat',q(A[1],.012),q(B[1],.012),q(B[0],.012),q(A[0],.012),w);K.quad('cat',q(A[0],-.012),q(B[0],-.012),q(B[1],-.012),q(A[1],-.012),w)};f([.06,.03],[.25,.055],'#2a2d33');f([.25,.055],[.44,.05],'#2a2d33');f([.44,.05],[.52,.035],'#f4c02a')}
 K.batang([0,0,-.08],[0,0,.08],.085,'#cfd6da',{n:12});K.batang([0,0,.08],[0,0,.24],.085,'#d8432f',{n:12,r2:.012});GC.ypBaling=YP.geo(THREE,K.B.cat,.6)}const m=new THREE.Mesh(GC.ypBaling,SM.cat);m.userData.keep=1;return m}
amphibPlane=function(){const{luar,g,K}=rakit('pesawat',W0-.77),P=K.baling.map(b=>{const m=baling();m.position.set(b.x,b.y,b.z);g.add(m);return m});let z=0;
 luar.userData.prop={rotation:{get z(){return z},set z(v){z=v;P[0].rotation.z=v;P[1].rotation.z=-v}}};return luar};
{const d0=dayNight;dayNight=function(){const r=d0.apply(this,arguments);if(SM.kaca)SM.kaca.emissiveIntensity=Math.min(1,POOLM.opacity*1.6)*.85;return r}}}
