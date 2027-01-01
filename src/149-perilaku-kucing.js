/* Mafia: Kota Kecil — perilaku kucing jalanan (KCL): jalan santai di atas trotoar, sesekali berhenti (menoleh, duduk, menggeliat, jilat perut),
   tidur siang jam 12–16 di tempat teduh dekat bangunan, main ke dermaga, dan malam hari memanjat genteng bangunan pendek.
   Tinggi pijakan: KCL.pijak(x,z) = trotoar / tangga & lantai dermaga / tanah, jadi kaki tidak tenggelam.
   Panjatan: jalur dinding → bibir atap → bubungan diukur dari bentuk bangunannya (sinar, dicicil 1 per frame, disimpan per sisi bangunan).
   q.kw = 4: sedang diatur file ini (147 & petugas melewatinya). q.kl = {s:keadaan, …}. */
(()=>{const PI=Math.PI,KCL=window.KCL={U:new Map(),maks:.6,ukurQ:null},cl=(v,a,b)=>Math.max(a,Math.min(b,v)),rn=(a,b)=>a+Math.random()*(b-a),{lapang,garis}=KCG;
const pijak=KCL.pijak=(x,z)=>{if(z>22.9&&z<25.1&&x>49.34&&x<65)return x>50?.415:x>49.78?.32:x>49.56?.22:.12;const t=TRO.tinggi(x,z);return(t?Math.max(.03,t+.014):.03)+JBT.naik(x,z)};
const siang=()=>HOUR>=12&&HOUR<16,malam=()=>HOUR>=19.5||HOUR<4.3,hujan=()=>RAIN.on&&RAIN.k>.35,punyaAnak=q=>CATS.some(a=>a.kw===3&&a.k&&q.k&&a.k.ibu===q.k.id);
/* ---------- pose: rx tunduk/tegak badan, rz rebah, dy tinggi, L 4 kaki (depan2, belakang2), t ekor, h kepala ---------- */
const PS={
 diri:{rx:0,rz:0,dy:0,L:[0,0,0,0],t:-.6,h:0},
 duduk:{rx:-.5,rz:0,dy:0,L:[.5,.5,-1.05,-1.05],t:-1.25,h:.05},
 jilat:{rx:-.46,rz:.16,dy:.012,L:[.12,.46,-2.05,-1.1],t:-1.25,h:1.4,z:.6,k:1},
 geliat:{rx:.38,rz:0,dy:.015,L:[-1,-1,.35,.35],t:-.2,h:-.25},
 roti:{rx:0,rz:0,dy:-.105,L:[-1.35,-1.35,-1.35,-1.35],t:-1.5,h:.05},
 tidur:{rx:0,rz:1.42,dy:.055,L:[-.35,-.05,.35,.1],t:-1.1,h:.3},
 ancang:{rx:-.12,rz:0,dy:-.03,L:[-.5,-.5,.6,.6],t:-1,h:-.55}};
/* kepala merunduk ke perut (k 0..1) */
const runduk=(C,k,v)=>{const h=C.h;if(!C.h0)C.h0=h.position.clone();h.position.y+=(C.h0.y-.018*k-h.position.y)*v;h.position.z+=(C.h0.z-.006*k-h.position.z)*v};
const pose=KCL.pose=(q,n,dt,v=5)=>{const P=PS[n],o=q.o,C=o.userData.cat,k=Math.min(1,dt*v),m=q.sisi||1;o.rotation.x+=((q.mir||0)+P.rx-o.rotation.x)*k;o.rotation.z+=(P.rz*m-o.rotation.z)*k;q.dy=(q.dy||0)+(P.dy-(q.dy||0))*k;C.L.forEach((l,i)=>{l.rotation.x+=(P.L[i]-l.rotation.x)*k;l.rotation.z+=((i===2&&P.z?-P.z:0)-l.rotation.z)*k});C.tl.rotation.x+=(P.t-C.tl.rotation.x)*k;C.h.rotation.x+=(P.h-C.h.rotation.x)*k;C.h.rotation.z*=1-k;runduk(C,P.k&&!(q.act==='jilat'&&q.at%4.2>3.2)?1:0,k)};
const putar=(o,a,k)=>{const d=Math.atan2(Math.sin(a-o.rotation.y),Math.cos(a-o.rotation.y));o.rotation.y+=d*k};
/* langkah kaki sesuai jarak yang ditempuh, jadi tidak meluncur */
const langkah=(q,d,amp=.42)=>{const C=q.o.userData.cat;q.fs=(q.fs||0)+d*17;runduk(C,0,.2);C.L.forEach((p,i)=>{const t=Math.sin(q.fs+(i%2?PI:0)+(i>1?PI/2:0))*amp;p.rotation.x+=(t-p.rotation.x)*.45;p.rotation.z*=.85})};
/* satu kegiatan diam */
const DUR={toleh:[2,4],duduk:[4,9],jilat:[6,11],geliat:[1.8,2.4],roti:[8,16],tidur:[1e9,1e9]};
const mulaiA=(q,a)=>{q.act=a;q.at=0;q.aT=rn(...DUR[a]);if(a==='jilat')q.sisi=Math.random()<.5?1:-1;else if(a!=='tidur')q.sisi=1};
const aksi=KCL.aksi=(q,dt)=>{const C=q.o.userData.cat,a=q.act||'toleh',f=q.o.id%7;q.at=(q.at||0)+dt;
 if(a==='jilat'){pose(q,'jilat',dt,4);if(q.at>.7){/* jilatan: kepala naik-turun di perut, tiap beberapa jilatan berhenti menoleh */const s=q.at%4.2,j=s<3.2;C.h.rotation.x+=((j?1.4+Math.sin(T*8.5)*.2:.05)-C.h.rotation.x)*Math.min(1,dt*(j?14:6));C.h.rotation.y+=((j?0:Math.sin(q.at)*.6)-C.h.rotation.y)*Math.min(1,dt*6);C.L[2].rotation.x+=Math.sin(T*2.1)*.004}C.tl.rotation.z=Math.sin(T*1.3+f)*.35}
 else if(a==='tidur'){pose(q,'tidur',dt,3);C.h.rotation.y*=1-Math.min(1,dt*3);C.tl.rotation.z=Math.sin(T*.7+f)*.18;C.L[0].rotation.x+=Math.max(0,Math.sin(T*.23+f)-.96)*Math.sin(T*16)*.6;/* napas */const b=q.o.children[0];b.scale.y=(q.o.userData.anak?.98:1)*(1+Math.sin(T*1.7+f)*.025);if(q.at>3&&Math.random()<dt*.03&&diLayar(q.o))bubble(q.o,'zzz…',1.8,'',.5)}
 else if(a==='geliat'){pose(q,'geliat',dt,4);C.tl.rotation.z*=.9;C.h.rotation.y*=.9}
 else if(a==='roti'){pose(q,'roti',dt,4);C.h.rotation.y=Math.sin(T*.4+f)*.55;C.tl.rotation.z=Math.sin(T*.8+f)*.35}
 else{pose(q,a==='duduk'?'duduk':'diri',dt,5);C.h.rotation.y+=(Math.sin(T*(a==='duduk'?.5:1.1)+f)*.6-C.h.rotation.y)*Math.min(1,dt*4);C.tl.rotation.z=Math.sin(T*(a==='duduk'?1.4:2)+f)*.4}
 return q.at>=q.aT};
const acak=()=>{const r=Math.random();return r<.38?'jilat':r<.6?'duduk':r<.8?'toleh':r<.9?'geliat':'roti'};
const bangun=q=>{q.o.children[0].scale.y=q.o.userData.anak?.98:1;q.mir=0};
/* ---------- jalan santai (menggantikan catWalk & stepCats di 09): di trotoar, sesekali berhenti di tengah jalan ---------- */
const mv0=q=>movers.find(m=>m.o===q.o);
catWalk=function(q){const P=q.o.position;let e,i;if(q.on){const n=nearestOnEdge(P.x,P.z);e=n.e;i=n.i}const jauh=!e||e.out||e.pts.length<14;
 /* pindah lingkungan hanya kalau tidak terlihat pemain */if(jauh){if(q.on&&diLayar(q.o)){q.rest=4;return}const E=EDGES.filter(e=>!e.out&&e.pts.length>34);e=pick(E);i=Math.floor(Math.random()*(e.pts.length-20))}
 const fw=i<8?true:i>e.pts.length-9?false:Math.random()<.5,n=8+Math.floor(Math.random()*12),j=fw?Math.min(e.pts.length-1,i+n):Math.max(0,i-n),seg=fw?e.pts.slice(i,j+1):e.pts.slice(j,i+1).reverse();if(seg.length<3){q.rest=2;return}
 const SS=sides(seg,3.2).filter(s=>s.every(p=>!inRiv(p[0],p[1])&&!inSea(p[0],p[1])));if(!SS.length){q.rest=2;if(!diLayar(q.o))q.on=0;return}
 const D=s=>Math.hypot(s[0][0]-P.x,s[0][1]-P.z);let s;if(q.on&&!jauh){s=SS.sort((a,b)=>D(a)-D(b))[0];if(D(s)>2.5){if(diLayar(q.o)){if(D(s)>7||!garis(P,{x:s[0][0],z:s[0][1]})){q.rest=5;return}s=[[P.x,P.z],...s]}else P.set(s[0][0],.03,s[0][1])}else s=[[P.x,P.z],...s]}
 else{s=pick(SS);P.set(s[0][0],.03,s[0][1]);if(diLayar(q.o)){/* jangan muncul di depan mata */P.set(s[0][0],-9,s[0][1]);q.on=0;q.rest=1;return}q.on=1}
 q.sp=rn(.34,.55);q.mv=1;q.jd=0;mover(q.o,s,q.sp,0,()=>{q.mv=0;mulaiA(q,acak())})};
stepCats=function(dt){if(!TRO||!dt)return;for(const q of CATS){if(q.kw)continue;const o=q.o,p=o.position,C=o.userData.cat;
 if(q.mv){const m=mv0(q);if(!m){q.mv=0;continue}if(q.jd){m.sp=0;if(aksi(q,dt)){q.jd=0;q.act=null}continue}
  /* berhenti sebentar, bukan di badan jalan */if(Math.random()<dt*.055&&m.s>.8&&m.len-m.s>1&&TRO.tinggi(p.x,p.z)){q.jd=1;mulaiA(q,acak());continue}
  m.sp=(m.sp||0)+(q.sp*(TRO.tinggi(p.x,p.z)?1:2.1)-(m.sp||0))*Math.min(1,dt*3);const d=q.lx===undefined?0:Math.min(.1,Math.hypot(p.x-q.lx,p.z-q.lz));q.lx=p.x;q.lz=p.z;const k=Math.min(1,dt*6);o.rotation.x-=o.rotation.x*k;o.rotation.z-=o.rotation.z*k;q.dy=(q.dy||0)*(1-k);langkah(q,d);C.tl.rotation.x+=(-.35-C.tl.rotation.x)*k;C.tl.rotation.z=Math.sin(T*2.2+o.id)*.22;C.h.rotation.x+=(Math.sin(q.fs*2)*.04-C.h.rotation.x)*k;C.h.rotation.y+=(Math.sin(T*.6+o.id)*.25-C.h.rotation.y)*k;C.h.rotation.z-=C.h.rotation.z*k;continue}
 if(q.act){if(aksi(q,dt)){q.act=null;q.rest=Math.random()*1.5}continue}
 pose(q,'diri',dt);q.rest-=dt;if(q.rest>0)continue;if(hujan()&&Math.random()<.7){q.rest=4;mulaiA(q,'roti');continue}
 if(q.on&&q.k&&!q.o.userData.anak&&!hujan()){if(siang()&&HOUR<15.3&&cariTidur(q))continue;if(malam()&&Math.random()<.75&&cariAtap(q))continue;if(!siang()&&Math.random()<.4&&keDermaga(q))continue}
 catWalk(q)}};
/* ---------- berjalan sendiri menyusuri titik-titik (dipakai saat keluar dari trotoar) ---------- */
const jalan=(q,dt,sp)=>{const K=q.kl,t=K.J[K.i],o=q.o,p=o.position,C=o.userData.cat;if(!t)return true;const dx=t[0]-p.x,dz=t[1]-p.z,d=Math.hypot(dx,dz),v=Math.min(d,sp*dt),k=Math.min(1,dt*6);if(d>1e-4){p.x+=dx/d*v;p.z+=dz/d*v;if(d>.03)putar(o,Math.atan2(dx,dz),Math.min(1,dt*7))}langkah(q,v);o.rotation.x-=o.rotation.x*k;o.rotation.z-=o.rotation.z*k;q.dy=(q.dy||0)*(1-k);C.tl.rotation.x+=(-.35-C.tl.rotation.x)*k;C.tl.rotation.z=Math.sin(T*2.2)*.2;C.h.rotation.x-=C.h.rotation.x*k;C.h.rotation.y-=C.h.rotation.y*k;C.h.rotation.z-=C.h.rotation.z*k;if(d<.03)K.i++;return K.i>=K.J.length},
 rute=(q,s,J)=>{q.kl.s=s;q.kl.J=J;q.kl.i=0},pegang=(q,s,J)=>{const p=q.o.position;q.kw=4;q.act=null;q.kl={A:[p.x,p.z]};rute(q,s,J)},selesai=q=>{bangun(q);q.kw=0;q.kl=null;q.mv=0;q.rest=rn(.5,3)};
const jauhK=(q,x,z,r)=>CATS.every(c=>c===q||Math.hypot(c.o.position.x-x,c.o.position.z-z)>r&&!(c.kl&&c.kl.J&&c.kl.J.length&&Math.hypot(c.kl.J[c.kl.J.length-1][0]-x,c.kl.J[c.kl.J.length-1][1]-z)<r));
/* ---------- tidur siang: tempat di luar trotoar, diutamakan menempel bangunan ---------- */
function cariTidur(q){const p=q.o.position;let r=null,nl=-1;for(let i=0;i<46;i++){const a=Math.random()*6.283,d=rn(.5,4.2),x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;if(!lapang(x,z,4.6)||TRO.tinggi(x,z)||!jauhK(q,x,z,.55))continue;const dk=Math.min(1.5,...RECTS.map(R=>Math.abs(R.x-x)+Math.abs(R.z-z)<9?dRect(R,x,z):9)),n=2-dk+Math.random()*.4;if(n>nl&&garis(p,{x,z})){nl=n;r=[x,z]}}if(!r)return false;pegang(q,'keTidur',[r]);q.kl.sampai=rn(15.8,16.4);return true}
/* ---------- dermaga ---------- */
function keDermaga(q){const p=q.o.position;if(Math.hypot(p.x-48.9,p.z-24)>9||CATS.some(c=>c.kl&&c.kl.dk))return false;for(let i=0;i<=16;i++){const x=p.x+(48.9-p.x)*i/16,z=p.z+(24-p.z)*i/16;if(inRiv(x,z)||RECTS.some(r=>Math.abs(r.x-x)+Math.abs(r.z-z)<12&&dRect(r,x,z)<.05))return false}const x=rn(51.2,56),z=rn(23.35,24.65);pegang(q,'keDermaga',[[48.9,24],[50.4,24],[x,z]]);q.kl.dk=1;q.kl.n=1+Math.floor(Math.random()*3);return true}
/* ---------- mengukur jalur panjat ---------- */
const JN=new Set(['men','kum','umkm','deret','ormas']),RY=new THREE.Raycaster(),VA=new THREE.Vector3(),VB=new THREE.Vector3();
const sinar=(b,x,y,z,dx,dy,dz,far)=>{RY.set(VA.set(x,y,z),VB.set(dx,dy,dz));RY.far=far;const h=RY.intersectObject(b.g,true);for(const c of h){let ok=!c.object.material||!c.object.material.transparent;for(let o=c.object;ok&&o;o=o.parent)if(!o.visible||o.userData.limbs||o.userData.wheels)ok=false;if(ok)return c.distance}return null};
/* sisi s (0 depan,1 kanan,2 belakang,3 kiri), geser g sepanjang dinding */
function ukur(b,s,g){const f=(b.ry||0)+s*PI/2,nx=Math.sin(f),nz=Math.cos(f),tx=nz,tz=-nx,hf=(s%2?b.w:b.d)/2,lb=(s%2?b.d:b.w)/2,U={b,s,ok:0,f,n:[nx,nz],tg:[tx,tz],W:[],R:[],S:[]},R0=hf+.9,ox=b.x+tx*g*lb+nx*R0,oz=b.z+tz*g*lb+nz*R0;U.o=[ox,oz];
 const at=d=>[ox-nx*d,oz-nz*d];
 /* langkah-langkah kecil; tiap panggilan = 1 sinar */let h=.12,d=.3,fase=0,k=0;const turun=(x,z)=>{const r=sinar(b,x,7,z,0,-1,0,7.2);return r===null?0:7-r};let top=0,side=1;
 U.cicil=()=>{if(fase===0){/* dinding */const r=sinar(b,ox,h,oz,-nx,0,-nz,R0+.2);if(r===null||r>R0-.05){if(h<1){return U.selesai=1}fase=1;d=U.W[U.W.length-1][0]-.02;return}const w=U.W[U.W.length-1];/* permukaan mundur = sudah lereng atap */if(w&&h>1&&r-w[0]>.09){fase=1;d=w[0]-.02;return}if(r<.36||w&&Math.abs(r-w[0])>.45)return U.selesai=1;U.W.push([r,h]);h+=.13;if(h>3)U.selesai=1;return}
  if(fase===1){/* atap: maju dari bibir ke tengah */d+=.1;const[x,z]=at(d),y=turun(x,z),a=U.R[U.R.length-1],ya=a?a[1]:U.W[U.W.length-1][1];if(!a&&y<ya-.3){if(d>U.W[U.W.length-1][0]+.4)U.selesai=1;return}if(y>3.35)return U.selesai=1;if(Math.abs(y-ya)>(a?.2:.34)||d>R0+.05||a&&y<a[1]-.03&&U.R.length>4){if(U.R.length<4)return U.selesai=1;top=U.R[U.R.length-1];fase=2;k=1;return}U.R.push([d,y]);return}
  /* menyusuri bubungan ke kiri-kanan */const e=k*.14*side,x=at(top[0])[0]+tx*e,z=at(top[0])[1]+tz*e,y=turun(x,z),v=U.S.length&&k>1?U.S.find(q=>Math.abs(q[0]-(k-1)*.14*side)<.01):[0,top[1]];if(!v||Math.abs(y-v[1])>.115||k>10){if(side>0){side=-1;k=1;return}U.ok=1;U.selesai=1;U.S.push([0,top[1]]);U.S.sort((a,b)=>a[0]-b[0]);/* sisakan ruang badan di tepi */if(U.S.length>4)U.S=U.S.slice(1,-1);if(!U.S.some(q=>q[0]===0))U.S=[[0,top[1]]];
   /* jalur lengkap [jarak dari titik luar, tinggi] */const w=U.W,g=pijak(...at(w[0][0]-.3));U.C=[[w[0][0]-.42,g],[w[0][0]-.2,g],...w.map(q=>[q[0]-.012,q[1]]),...U.R.map(q=>[q[0],q[1]+.008])];const c=[0];for(let i=1;i<U.C.length;i++)c.push(c[i-1]+Math.hypot(U.C[i][0]-U.C[i-1][0],U.C[i][1]-U.C[i-1][1]));U.c=c;U.len=c[c.length-1];U.P=at(U.C[0][0]);return}U.S.push([e,y]);k++};
 U.at=at;return U}
KCL.ukur=ukur;
const titikC=(U,s)=>{s=cl(s,0,U.len);let i=1;while(i<U.c.length-1&&U.c[i]<s)i++;const t=(s-U.c[i-1])/((U.c[i]-U.c[i-1])||1),a=U.C[i-1],b=U.C[i];return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]};
/* badan mengikuti lekuk dinding & bibir atap */
const tempel=KCL.tempel=(q,U,s)=>{const a=titikC(U,s-.13),b=titikC(U,s+.13),c=titikC(U,s),m=s<U.c[2]+.25?.75:.2,o=q.o,d=c[0]*(1-m)+(a[0]+b[0])/2*m,y=c[1]*(1-m)+(a[1]+b[1])/2*m,P=U.at(d);o.position.set(P[0],y,P[1]);o.rotation.y=U.f+PI;o.rotation.z*=.8;o.rotation.x=-Math.atan2(b[1]-a[1],Math.max(1e-3,b[0]-a[0]));q.mir=o.rotation.x};
/* titik luar harus kosong: bukan jalan, air, atau bangunan sebelah */
const bebas=(x,z,b)=>!inRiv(x,z)&&!inSea(x,z)&&nearestOnEdge(x,z).d2>1.9&&!RECTS.some(r=>r!==b.R&&Math.abs(r.x-x)+Math.abs(r.z-z)<12&&dRect(r,x,z)<.1),lurus=(a,c,b)=>{const n=Math.ceil(Math.hypot(c[0]-a[0],c[1]-a[1])/.25);for(let i=0;i<=n;i++){const x=a[0]+(c[0]-a[0])*i/n,z=a[1]+(c[1]-a[1])*i/n;if(!bebas(x,z,b)||b.R&&dRect(b.R,x,z)<.02)return false}return true};
KCL.semua=()=>B.filter(b=>JN.has(b.kind)&&b.g&&!b.gone&&b.g.parent&&b.g.visible);
function cariAtap(q){if(punyaAnak(q)||CATS.filter(c=>c.kl&&c.kl.U).length>=Math.ceil(CATS.length*KCL.maks))return false;const p=q.o.position,A=[p.x,p.z],L=[];for(const b of KCL.semua()){if(Math.hypot(b.x-p.x,b.z-p.z)>8||CATS.some(c=>c.kl&&c.kl.U&&c.kl.U.b===b))continue;for(let s=0;s<4;s++)for(const g of[-.55,.55,.2]){const K=b.name+'|'+s+'|'+g,U=KCL.U.get(K);if(U&&U.selesai&&!U.ok)continue;const f=(b.ry||0)+s*PI/2,h=(s%2?b.w:b.d)/2+.45,l=(s%2?b.d:b.w)/2*g,c=[b.x+Math.sin(f)*h+Math.cos(f)*l,b.z+Math.cos(f)*h-Math.sin(f)*l];if(lurus(A,c,b))L.push([K,b,s,g])}}
 while(L.length){const[K,b,s,g]=L.splice(Math.floor(Math.random()*L.length),1)[0];let U=KCL.U.get(K);if(!U){U=ukur(b,s,g);KCL.U.set(K,U)}if(U.selesai&&!U.ok)continue;q.kw=4;q.act=null;q.kl={s:'nilai',A,U};return true}return pindahAtap(q)}
/* malam: kucing yang tidak terlihat pindah ke trotoar dekat rumah yang bisa dipanjat (juga di luar pandangan) */
function pindahAtap(q){const o=q.o;if(diLayar(o))return false;const L=KCL.semua().filter(b=>!CATS.some(c=>c.kl&&c.kl.U&&c.kl.U.b===b));for(let i=0;i<14&&L.length;i++){const b=pick(L),st=Math.floor(Math.random()*4),g=pick([-.55,.55,.2]),K=b.name+'|'+st+'|'+g;let U=KCL.U.get(K);if(U&&U.selesai&&!U.ok)continue;const f=(b.ry||0)+st*PI/2,h=(st%2?b.w:b.d)/2+.45,l=(st%2?b.d:b.w)/2*g,c=[b.x+Math.sin(f)*h+Math.cos(f)*l,b.z+Math.cos(f)*h-Math.sin(f)*l],n=nearestOnEdge(c[0],c[1]),e=n.e.pts[n.i],d=Math.hypot(c[0]-e[0],c[1]-e[1]);if(n.e.out||d>9||d<1.7)continue;const A=[e[0]+(c[0]-e[0])/d*1.6,e[1]+(c[1]-e[1])/d*1.6];if(!TRO.tinggi(...A)||!lurus(A,c,b))continue;const x=o.position.x,z=o.position.z;o.position.set(A[0],.03,A[1]);if(diLayar(o)){o.position.set(x,.03,z);continue}if(!U){U=ukur(b,st,g);KCL.U.set(K,U)}q.on=1;q.kw=4;q.act=null;q.kl={s:'nilai',A,U};return true}return false}
/* ---------- pengatur kw=4 ---------- */
function urus(q,dt){const K=q.kl,o=q.o,p=o.position,C=o.userData.cat,U=K.U;
 if(K.s==='nilai'){/* memandangi bangunan sambil jalurnya diukur */pose(q,'duduk',dt);putar(o,Math.atan2(U.b.x-p.x,U.b.z-p.z),Math.min(1,dt*3));C.h.rotation.x+=(-.3-C.h.rotation.x)*Math.min(1,dt*4);if(!U.selesai)return;if(!U.ok){q.kw=0;q.kl=null;q.rest=.3;return}if(!lurus(K.A,U.P,U.b)){U.ok=0;q.kw=0;q.kl=null;q.rest=.5;return}rute(q,'keAtap',[U.P]);return}
 if(K.s==='keTidur'){if(jalan(q,dt,.42)){K.s='tidur';mulaiA(q,'geliat')}return}
 if(K.s==='tidur'){if(q.act!=='tidur'){if(aksi(q,dt)){mulaiA(q,'tidur');q.sisi=Math.random()<.5?1:-1}return}aksi(q,dt);if(HOUR>=K.sampai||HOUR<11.5||hujan()){bangun(q);mulaiA(q,'geliat');K.s='bangun'}return}
 if(K.s==='bangun'){if(aksi(q,dt)){if(hujan()||Math.random()<.4||K.jl){rute(q,'pulang',[K.A])}else{K.jl=1;mulaiA(q,'jilat')}}return}
 if(K.s==='keDermaga'){if(jalan(q,dt,.42)){K.s='diDermaga';mulaiA(q,'duduk')}return}
 if(K.s==='diDermaga'){if(aksi(q,dt)){if(--K.n>0&&!hujan())mulaiA(q,pick(['jilat','jilat','toleh','roti']));else rute(q,'pulang',[[50.4,24],[48.9,24],K.A])}return}
 if(K.s==='pulang'){if(jalan(q,dt,hujan()?.9:.45))selesai(q);return}
 if(K.s==='keAtap'){if(jalan(q,dt,.5)){K.s='ancang';K.t=0}return}
 if(K.s==='ancang'){K.t+=dt;putar(o,U.f+PI,Math.min(1,dt*8));pose(q,'ancang',dt,7);/* goyang pantat sebelum naik */if(K.t>.6)o.rotation.y+=Math.sin(K.t*24)*.03;C.tl.rotation.z=Math.sin(T*7)*.5;if(K.t>1.4){K.s='naik';K.u=0;q.dy=0;if(diLayar(o)&&Math.random()<.5)bubble(o,'Hup!',1,'',.5)}return}
 if(K.s==='naik'||K.s==='turun'){const nk=K.s==='naik',a=nk?Math.min(1,K.u/.25):1,di=K.u>U.c[1]&&K.u<U.c[U.W.length+2]+.1,/* menghentak: tarikan demi tarikan */v=(di?(nk?.72:.5)*(.35+1.1*Math.max(0,Math.sin(K.u*15))):.4)*dt*(.4+.6*a);K.u+=nk?v:-v;tempel(q,U,K.u);
  /* kaki depan meraih bergantian, kaki belakang mendorong */const w=K.u*(di?15:17);C.L.forEach((l,i)=>{const t=di?(i<2?-.55+Math.sin(w+(i%2?PI:0))*.6:.35+Math.sin(w+(i%2?0:PI))*.55):Math.sin(w+(i%2?PI:0)+(i>1?PI/2:0))*.42;l.rotation.x+=(t-l.rotation.x)*Math.min(1,dt*16)});C.tl.rotation.x+=(-1-C.tl.rotation.x)*.1;C.tl.rotation.z=Math.sin(T*5)*.3;C.h.rotation.x+=((di?-.35:0)-C.h.rotation.x)*.1;C.h.rotation.y*=.9;
  if(nk&&K.u>=U.len){K.s='atap';K.e=0;K.n=3+Math.floor(Math.random()*6);K.y0=p.y;q.act=null}else if(!nk&&K.u<=0){q.mir=0;rute(q,'pulang',[K.A])}return}
 if(K.s==='atap'){const T0=U.at(U.C[U.C.length-1][0]),yS=e=>{let a=U.S[0],b=a;for(const s of U.S){if(s[0]<=e)a=s;if(s[0]>=e){b=s;break}b=s}return a[1]+(b[1]-a[1])*(b[0]===a[0]?0:(e-a[0])/(b[0]-a[0]))+.008},taruh=()=>{p.x=T0[0]+U.tg[0]*K.e;p.z=T0[1]+U.tg[1]*K.e;const y=yS(K.e);K.y0+=(y-K.y0)*Math.min(1,dt*8);p.y=K.y0+(q.dy||0)},pergi=!malam()||hujan();
  if(K.ke!==undefined){/* meniti bubungan */const d=K.ke-K.e,v=Math.min(Math.abs(d),.3*dt),g=Math.sign(d)||1,k=Math.min(1,dt*6);q.mir=-Math.atan2(yS(K.e+.12*g)-yS(K.e-.12*g),.24);o.rotation.x+=(q.mir-o.rotation.x)*k;o.rotation.z-=o.rotation.z*k;q.dy=(q.dy||0)*(1-k);putar(o,Math.atan2(U.tg[0]*g,U.tg[1]*g),Math.min(1,dt*6));K.e+=g*v;langkah(q,v);C.h.rotation.x*=1-k;C.h.rotation.y*=1-k;C.tl.rotation.x+=(-.1-C.tl.rotation.x)*k;C.tl.rotation.z=Math.sin(T*3)*.4;taruh();if(Math.abs(d)<.01){K.ke=undefined;if(K.plg)K.s='siapTurun'}return}
  if(!q.act){if(K.n--<=0||pergi){K.ke=0;K.plg=1;return}const r=Math.random();if(r<.45&&U.S.length>2){K.ke=pick(U.S)[0];return}mulaiA(q,r<.65?'jilat':r<.8?'duduk':r<.9?'roti':'tidur');if(q.act==='tidur')q.aT=rn(25,60);q.sisi=1}
  if(aksi(q,dt)||pergi&&q.act!=='geliat'){bangun(q);q.act=null}taruh();if(!K.mg&&diLayar(o)&&Math.random()<dt*.04){K.mg=1;bubble(o,'Meooong~',1.8,'',.6)}return}
 if(K.s==='siapTurun'){/* berbalik menghadap bubungan, turun mundur seperti kucing sungguhan */const k=Math.min(1,dt*5);pose(q,'diri',dt);q.dy=0;putar(o,U.f+PI,k);if(Math.abs(Math.sin((o.rotation.y-U.f-PI)/2))<.03){K.s='turun';K.u=U.len}}}
/* ---------- tik terakhir: ukur, gerakkan, lalu samakan tinggi dengan pijakan ---------- */
const diAtas=new Set(['naik','turun','atap','siapTurun']),tinggi=(q,dt)=>{const o=q.o,p=o.position;if(o.parent!==world)return;if(p.y<-5)return;const h=pijak(p.x,p.z);if(q.gy===undefined||Math.abs(h-q.gy)>.6||Math.hypot(p.x-(q.px||0),p.z-(q.pz||0))>.6)q.gy=h;q.px=p.x;q.pz=p.z;q.gy+=cl(h-q.gy,-dt*.9,dt*.9);
 if(!q.kw||q.kw===4)p.y=q.gy+(q.dy||0);else{/* adegan 147 menulis y = .03 + lompatan */let y=p.y;if(q.yN!==undefined&&Math.abs(y-q.yN)<1e-6)y-=q.yH;q.yH=q.gy-.03+(q.kw===3?q.dy||0:0);p.y=q.yN=y+q.yH;return}q.yN=undefined};
if(typeof orenNext==='function'){const n0=orenNext;orenNext=function(){if(siang()&&!hujan()){if(inKamp([OREN.o.position.x,OREN.o.position.z])){return orenIdle('sleep')}OREN.after='sleep';return orenGo(orenSpots().yard())}return n0.apply(this,arguments)}}
/* pejamkan / buka mata */
const mata=(o,vr,m)=>{const U=o.userData;if(!!U.merem===m||typeof KUCING_MEREM==='undefined'||!vr)return;const h=U.cat.h.children[0];if(!U.kpl)U.kpl=h.geometry;h.geometry=m?KUCING_MEREM(vr):U.kpl;U.merem=m};
const OQ={o:null,kw:9};let t0=T,err=0;tweens.unshift({t:0,dur:1e12,fn:()=>{try{const dt=Math.min(.05,Math.max(0,T-t0));t0=T;if(!dt)return;let U=null;for(const q of CATS){if(!q.o)continue;if(!q.o.userData.urut){q.o.userData.urut=1;q.o.rotation.order='YXZ'}
  if(q.kl&&q.kw!==4){/* dipakai sistem lain (dimuat ulang dsb): kembali ke tanah */const A=q.kl.A;if(diAtas.has(q.kl.s))q.o.position.set(A[0],.03,A[1]);bangun(q);q.kl=null;q.act=null;q.dy=0}
  if(q.kw&&q.kw!==4&&q.kw!==3){if(q.dy)q.dy*=.9;q.act=null;q.jd=0}
  if(q.kl){if(!U&&q.kl.U&&!q.kl.U.selesai)U=q.kl.U;urus(q,dt)}if(!(q.kl&&diAtas.has(q.kl.s)))tinggi(q,dt)}
  if(U)U.cicil();for(const q of CATS)mata(q.o,q.o.userData.varian,q.act==='tidur'&&q.at>1);if(typeof OREN!=='undefined'&&OREN.o){if(OREN.c.userData.varian)mata(OREN.c,OREN.c.userData.varian,OREN.st==='idle'&&OREN.act==='sleep'&&OREN.at>1);OQ.o=OREN.o;tinggi(OQ,dt)}}catch(e){if(!err){err=1;console.error('[149]',e)}}}});
Object.assign(KCL,{pindahAtap,cariTidur,cariAtap,keDermaga,mulaiA})})();
