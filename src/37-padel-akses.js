/* Akses Parkiran Padel (Lapangan Padel Sinar Jaya): satu baris petak di belakang, jalur di depan, pagar keliling
   dengan satu pintu (pk.ent, sisi +z lokal) yang menempel ke jalan raya.
   - Mobil curian: mundur keluar petak sambil membelok ke pintu, mundur keluar pintu sampai bahu jalan dengan moncong
     menghadap arah tujuan, lalu baru jalan maju (driveOff di 33-curi.js). Tidak lagi ditarik lurus menembus pagar/gedung.
   - Pelaku / anak buah datang & kabur lewat pintu (PDA.dekat / PDA.kabur dipakai curiMobil). */
const PDA=(()=>{const pk=B.find(b=>b.name==='Parkiran Padel'&&b.lane);if(!pk)return null;
  const hw=pk.w/2,hd=pk.d/2,ex=pk.ent!=null?pk.ent:-hw+1.5,c=Math.cos(pk.ry||0),s=Math.sin(pk.ry||0),
    L=(lx,lz)=>LW(pk,lx,lz),loc=(x,z)=>{const dx=x-pk.x,dz=z-pk.z;return[c*dx-s*dz,s*dx+c*dz]},
    LANE=1.1,gIn=L(ex,hd-1.2),gOut=L(ex,hd+.7);
  const inside=(x,z)=>{const[lx,lz]=loc(x,z);return Math.abs(lx)<hw+.05&&Math.abs(lz)<hd+.05};
  /* jalur kaki dari luar pintu ke titik t di dalam parkiran (dan sebaliknya) */
  const dekat=t=>[gOut,gIn,L(loc(t[0],t[1])[0],LANE),t],kabur=f=>dekat(f).reverse();
  /* arah keluar dikunci: setelah mundur keluar, mobil belok KANAN (timur, ke simpang N2) menuju Showroom.
     (jarak lewat barat & timur ke showroom hampir sama, jadi tanpa kunci arah rute bisa bolak-balik) */
  const via='N2';
  /* jalur keluar mobil curian (dirapatkan tiap 0,05; titik [x,z,y]):
     MUNDUR hanya di dalam parkiran: keluar petak sambil buang buntut menjauhi pintu sampai mobil melintang di jalur parkir
       (moncong menghadap sisi pintu).
     MAJU: belok ke pintu → lurus keluar pintu (lantai parkiran y .17 turun ke jalan y .04 saat melintas pagar) →
       belok kanan ke timur (PDA.via) di lajur sisi parkiran. Di luar parkiran mobil tidak mundur lagi.
     Hasil: array gabungan (untuk cek halangan) dengan .rev dan .fwd. */
  const mundur=(x,z,len)=>{const[lx,lz]=loc(x,z),G=L(ex,hd+.7),n=nearestOnEdge(G[0],G[1]),e=n.e.pts,p0=e[n.i];
    const a=e[Math.max(0,n.i-1)],b=e[Math.min(e.length-1,n.i+1)],tl=Math.hypot(b[0]-a[0],b[1]-a[1])||1;let t=[(b[0]-a[0])/tl,(b[1]-a[1])/tl];
    const V=ND[via];if((V[0]-p0[0])*t[0]+(V[1]-p0[1])*t[1]<0)t=[-t[0],-t[1]];
    const al=(G[0]-p0[0])*t[0]+(G[1]-p0[1])*t[1],c=[p0[0]+t[0]*al,p0[1]+t[1]*al];let nm=[G[0]-c[0],G[1]-c[1]];const nl=Math.hypot(nm[0],nm[1])||1;nm=[nm[0]/nl,nm[1]/nl];
    const J=(u,v)=>[c[0]+t[0]*u+nm[0]*v,c[1]+t[1]*u+nm[1]*v],vOf=q=>(q[0]-c[0])*nm[0]+(q[1]-c[1])*nm[1];
    const Lc=len||2.2,dg=vOf(L(ex,hd)),Y=.17;
    const mk=()=>{const o=[];o.put=(q,y)=>{const l=o[o.length-1];if(!l||Math.hypot(q[0]-l[0],q[1]-l[1])>=.05)o.push([q[0],q[1],y])};return o};
    const bez=(o,P0,P1,P2,n,yf)=>{for(let i=0;i<=n;i++){const u=i/n,A=(1-u)*(1-u),B=2*u*(1-u),C=u*u,q=[P0[0]*A+P1[0]*B+P2[0]*C,P0[1]*A+P1[1]*B+P2[1]*C];o.put(q,yf(q))}};
    /* mobil parkir menghadap keluar (30-tambahan.js): langsung MAJU — dari petak menyusur jalur sambil bergeser halus ke tengah
       pintu, lurus keluar pintu, lalu belok kanan ke timur di lajur sisi parkiran. Tidak ada gerakan mundur. */
    const rev=mk(),fwd=mk(),yOf=q=>{const k=Math.max(0,Math.min(1,(dg+.5-vOf(q))/1.0));return Y+(.04-Y)*k},vL=.42,z1=lz+.6,z2=hd-1.2;
    for(let i=0;i<=8;i++){const q=L(lx,lz+(z1-lz)*i/8);fwd.put(q,Y)}
    for(let i=0;i<=80;i++){const u=i/80,e=u*u*(3-2*u),q=L(lx+(ex-lx)*e,z1+(z2-z1)*u);fwd.put(q,yOf(q))}
    const F0=L(ex,z2),F1=J(0,dg-.3);for(let i=0;i<=20;i++){const u=i/20,q=[F0[0]+(F1[0]-F0[0])*u,F0[1]+(F1[1]-F0[1])*u];fwd.put(q,yOf(q))}
    bez(fwd,J(0,dg-.3),J(0,vL),J(1.9,vL),70,yOf);
    const all=rev.concat(fwd);all.rev=rev;all.fwd=fwd;return all};
  return{pk,inside,dekat,kabur,mundur,gIn,gOut,via}})();

if(PDA){const d0=driveOff;driveOff=function(v,W,maf,actor){if(!PDA.inside(W.x,W.z)||v.userData.pdaOut)return d0.apply(this,arguments);
    /* titik petak dicatat sekarang (sebelum mobil pindah) supaya mobil pengganti tidak muncul di bahu jalan */
    const key=spotKey(v),sh=named['Showroom & Bengkel Jaya']||B.find(b=>b.kind==='show'),dst=sh?frontOf(sh,0,1.6):ND.X1;
    PARKV.delete(v);world.attach(v);v.userData.pdaOut=1;cam.follow=v;bubble(v,'Brrm…',1.2,'',1.8);
    /* animasi mundur sendiri (bukan mover): posisi persis di lintasan, moncong = kebalikan arah gerak (dari garis singgung),
       percepatan/perlambatan halus, roda berputar mundur. Selama mundur mobil masuk PARKV supaya lalu lintas NPC berhenti. */
    /* animasi sendiri (bukan mover): posisi persis di lintasan, arah moncong dari garis singgung (mundur = kebalikan arah gerak),
       percepatan/perlambatan halus, roda berputar. Selama bergerak mobil masuk PARKV supaya lalu lintas NPC berhenti. */
    const U=v.userData,jm=PDA.mundur(W.x,W.z,U.len);
    const jalan=(pts,mundurKah,dur,ease,done)=>{const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
      const tot=cum[cum.length-1],at=s=>{s=Math.max(0,Math.min(tot,s));let lo=0,hi=cum.length-1;while(hi-lo>1){const q=(lo+hi)>>1;if(cum[q]<=s)lo=q;else hi=q}const a=pts[lo],b=pts[hi],t=(s-cum[lo])/((cum[hi]-cum[lo])||1);return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
      let sp=0;tween(dur(tot),k=>{if(!v.parent)return;const s=ease(k)*tot,p=at(s),a=at(s-.18),b=at(s+.18),tx=b[0]-a[0],tz=b[1]-a[1];
        v.position.set(p[0],p[2],p[1]);if(Math.hypot(tx,tz)>1e-4)v.rotation.y=mundurKah?Math.atan2(-tx,-tz):Math.atan2(tx,tz);
        if(U.wheels)for(const w of U.wheels)w.rotation.x+=(mundurKah?1:-1)*(s-sp)/.17;sp=s},done)};
    console.warn('[curi] padel keluar: mundur',jm.rev.length,'maju',jm.fwd.length,'akhir',jm.fwd[jm.fwd.length-1].map(q=>q.toFixed(2)).join(','));
    PARKV.add(v);
    ((f)=>jm.rev.length>1?jalan(jm.rev,true,t=>.6+t/1.3,k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,()=>wait(.35,f)):wait(.2,f))(()=>
    /* maju: mulai pelan, makin cepat (tanpa melambat di ujung) supaya langsung disambung rute ngebut */
    jalan(jm.fwd,false,t=>.4+t/2.2,k=>k*k*(2-k)*.5+k*.5,()=>{if(!v.parent)return;PARKV.delete(v);v.position.y=.04;U.cv=3;
      console.warn('[curi] padel selesai keluar di',v.position.x.toFixed(1),v.position.z.toFixed(1),'arah',v.rotation.y.toFixed(2));const P=new THREE.Vector3(v.position.x,v.position.y,v.position.z);
      /* rute maju lewat PDA.via (timur); titik rute di belakang moncong (≤3 satuan) dibuang supaya tidak putar balik */
      wait(.05,()=>{const fx=Math.sin(v.rotation.y),fz=Math.cos(v.rotation.y),r0=route;route=function(x0,z0,x1,z1){const V=ND[PDA.via],r=r0(x0,z0,V[0],V[1]).concat(r0(V[0],V[1],x1,z1).slice(1));route=r0;while(r.length>2&&Math.hypot(r[0][0]-v.position.x,r[0][1]-v.position.z)<3&&(r[0][0]-v.position.x)*fx+(r[0][1]-v.position.z)*fz<.6)r.shift();return r};
      const n0=(S.stolenSpots||[]).length;try{d0(v,P,maf,actor)}finally{route=r0}const SP=S.stolenSpots;if(SP&&SP.length>n0)SP[SP.length-1]=key;v.userData.pdaOut=0})}))}}
