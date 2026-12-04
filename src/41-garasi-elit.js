/* Garasi Rumah Elit (lantai bawah, pintu gulung — 03-bangunan.js case 'elit', b.garasi={x,w,h,door}).
   - Sebagian besar rumah elit punya sedan di garasinya, moncong menghadap keluar, pintu tertutup. Mobil ini ikut daftar PCARS
     (bisa diklik → "Curi Mobil", termasuk untuk pesanan bos "curi mobil").
   - Saat dicuri (33-curi.js curiMobil): pelaku ke depan pintu garasi, mencongkel ("Krek… krek…"), pintu tergulung naik,
     pelaku masuk ke mobil, lalu mobil MAJU keluar garasi → lewat bukaan pagar → belok ke jalan searah rute ke Showroom.
   - animJalan(): penggerak lintasan presisi (posisi persis di titik, arah dari garis singgung), dipakai juga di sini untuk keluar garasi. */
function animJalan(v,pts,mundur,dur,ease,done){const U=v.userData,cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  const tot=cum[cum.length-1],at=s=>{s=Math.max(0,Math.min(tot,s));let lo=0,hi=cum.length-1;while(hi-lo>1){const q=(lo+hi)>>1;if(cum[q]<=s)lo=q;else hi=q}const a=pts[lo],b=pts[hi],t=(s-cum[lo])/((cum[hi]-cum[lo])||1);return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
  let sp=0;tween(dur(tot),k=>{if(!v.parent)return;const s=ease(k)*tot,p=at(s),a=at(s-.18),b=at(s+.18),tx=b[0]-a[0],tz=b[1]-a[1];
    v.position.set(p[0],p[2],p[1]);if(Math.hypot(tx,tz)>1e-4)v.rotation.y=mundur?Math.atan2(-tx,-tz):Math.atan2(tx,tz);
    if(U.wheels)for(const w of U.wheels)w.rotation.x+=(mundur?1:-1)*(s-sp)/.17;sp=s},done)}
/* pintu gulung: buka (1) / tutup (0) */
function pintuGarasi(b,buka,dur=1.3){const G=b&&b.garasi;if(!G||!G.door)return;const d=G.door,s0=d.scale.y,s1=buka?.06:1;G.buka=!!buka;tween(dur,k=>{d.scale.y=s0+(s1-s0)*k*k*(3-2*k)})}
(function(){
  const EL=B.filter(b=>b.kind==='elit'&&b.garasi&&b.g&&!b.gone);let n=0;
  for(const b of EL){if(Math.random()<.22)continue;VCOL=pick(['#1f1d1c','#2b2420','#c9ccd0','#f6f4ef','#7a1f22','#2f3e52']);const v=vehicle('sedan');VCOL=null;
    const G=b.garasi,len=v.userData.len||2.1,p=LW(b,G.x,b.d/2-.22-len/2);v.position.set(p[0],(b.y0||.12)+.03,p[1]);v.rotation.y=b.ry||0;world.add(v);PCARS.push(v);v.userData.elit={b};n++}
  /* jalur keluar garasi (titik [x,z,y]): maju lurus keluar garasi & pagar (lantai rumah turun ke jalan), lalu belok ke jalan
     searah rute menuju dst, di lajur sisi rumah. */
  window.garasiJalur=(v,dst)=>{const b=v.userData.elit.b,G=b.garasi,L=(lx,lz)=>LW(b,lx,lz),y0=(b.y0||.12)+.03,len=v.userData.len||2.1;
    const st=[v.position.x,v.position.z],o=Math.cos(b.ry||0),si=Math.sin(b.ry||0),lz0=(st[0]-b.x)*si+(st[1]-b.z)*o;
    const Gp=L(G.x,b.d/2+1.2),n=nearestOnEdge(Gp[0],Gp[1]),e=n.e.pts,p0=e[n.i],a=e[Math.max(0,n.i-1)],c2=e[Math.min(e.length-1,n.i+1)],tl=Math.hypot(c2[0]-a[0],c2[1]-a[1])||1;let t=[(c2[0]-a[0])/tl,(c2[1]-a[1])/tl];
    const r=route(p0[0],p0[1],dst[0],dst[1]);for(let i=1;i<r.length;i++){const dx=r[i][0]-p0[0],dz=r[i][1]-p0[1];if(Math.hypot(dx,dz)>.3){if(dx*t[0]+dz*t[1]<0)t=[-t[0],-t[1]];break}}
    const al=(Gp[0]-p0[0])*t[0]+(Gp[1]-p0[1])*t[1],c=[p0[0]+t[0]*al,p0[1]+t[1]*al];let nm=[Gp[0]-c[0],Gp[1]-c[1]];const nl=Math.hypot(nm[0],nm[1])||1;nm=[nm[0]/nl,nm[1]/nl];
    const J=(u,w)=>[c[0]+t[0]*u+nm[0]*w,c[1]+t[1]*u+nm[1]*w],vOf=q=>(q[0]-c[0])*nm[0]+(q[1]-c[1])*nm[1],dgate=vOf(L(G.x,b.d/2+.6)),vL=.42;
    const out=[],put=(q,y)=>{const l=out[out.length-1];if(!l||Math.hypot(q[0]-l[0],q[1]-l[1])>=.05)out.push([q[0],q[1],y])};
    /* y: di dalam rumah y0, turun ke .04 saat moncong melewati tepi lantai (depan rumah) */
    const yOf=q=>{const k=Math.max(0,Math.min(1,(vOf(L(G.x,b.d/2))+.3-vOf(q))/.9));return y0+(.04-y0)*k};
    const v1=Math.max(vL+.9,Math.min(dgate-.4,1.6)),A=L(G.x,lz0),Bq=J(0,v1),la=Math.hypot(Bq[0]-A[0],Bq[1]-A[1]);
    for(let i=0;i<=Math.max(10,Math.round(la/.05));i++){const u=i/Math.max(10,Math.round(la/.05)),q=[A[0]+(Bq[0]-A[0])*u,A[1]+(Bq[1]-A[1])*u];put(q,yOf(q))}
    for(let i=0;i<=70;i++){const u=i/70,P0=J(0,v1),P1=J(0,vL),P2=J(1.9,vL),q=[P0[0]*(1-u)*(1-u)+P1[0]*2*u*(1-u)+P2[0]*u*u,P0[1]*(1-u)*(1-u)+P1[1]*2*u*(1-u)+P2[1]*u*u];put(q,yOf(q))}
    return out};
  /* driveOff untuk mobil garasi elit: keluar garasi dengan animJalan, lalu rute ngebut biasa (33-curi.js) */
  const d0=driveOff;driveOff=function(v,W,maf,actor){if(!v.userData.elit||v.userData.elitOut)return d0.apply(this,arguments);
    const key=spotKey(v),sh=named['Showroom & Bengkel Jaya']||B.find(b=>b.kind==='show'),dst=sh?frontOf(sh,0,1.6):ND.X1,U=v.userData;
    world.attach(v);U.elitOut=1;cam.follow=v;bubble(v,'Brrm…',1.2,'',1.8);const pts=garasiJalur(v,dst);PARKV.add(v);
    animJalan(v,pts,false,t=>.6+t/2.2,k=>k*k*(2-k)*.5+k*.5,()=>{if(!v.parent)return;PARKV.delete(v);v.position.y=.04;U.cv=3;const P=new THREE.Vector3(v.position.x,.04,v.position.z);
      const fx=Math.sin(v.rotation.y),fz=Math.cos(v.rotation.y),r0=route;route=function(){const r=r0.apply(this,arguments);route=r0;while(r.length>2&&Math.hypot(r[0][0]-v.position.x,r[0][1]-v.position.z)<3&&(r[0][0]-v.position.x)*fx+(r[0][1]-v.position.z)*fz<.6)r.shift();return r};
      const n0=(S.stolenSpots||[]).length;try{d0(v,P,maf,actor)}finally{route=r0}const SP=S.stolenSpots;if(SP&&SP.length>n0)SP[SP.length-1]=key;U.elitOut=0})};
  if(!EL.length)console.warn('41-garasi-elit: rumah elit bergarasi tidak ditemukan');
})();
