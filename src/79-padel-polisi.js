/* Mafia: Kota Kecil — penonton tribun padel + polisi jaga di Pos Polisi.
   PADEL: tribun (sudah dimundurkan, b.trbP dari 03-bangunan) diisi beberapa warga: datang jalan kaki, duduk, menonton
     (kepala/badan mengikuti bola padel), sesekali bersorak, lalu pulang. Saat hujan semua bubar (lari pulang), malam tidak ada penonton.
   POS POLISI: tiap pos punya 1 polisi + 1 kursi jaga yang bisa digeser; kadang ia menarik kursi lalu duduk ngopi.
     Tiap pos: 1 polisi (model GLB polisi lewat polisi()) berjaga di teras di belakang meja jaga.
     Sesekali keluar mondar-mandir di sekitar pos (lewat sisi teras yang terbuka), berhenti melihat sekitar, lalu balik ke pos.
     Saat hujan tidak keluar; yang sedang di luar langsung balik ke dalam pos. Tinggi lantai jalur diambil sekali (raycast) supaya kaki pas. */
const PNT={seats:[],amb:[],b:null};
/* titik asal orang = telapak kaki; saat duduk pinggul ±.45 di atas titik asal → posisi y = atas dudukan − DUDUK */
const DUDUK=.45;
const pntHujan=()=>typeof RAIN!=='undefined'&&RAIN.on;
function pntInit(){const b=B.find(q=>q.kind==='padel'&&q.padelG&&q.trbP);if(!b)return false;PNT.b=b;const g=b.padelG;g.updateMatrixWorld(true);
  const{tx,d}=b.trbP,W=(x,y,z)=>new THREE.Vector3(x,y,z).applyMatrix4(g.matrixWorld),o=W(0,0,0),ax=W(1,0,0).sub(o),face=Math.atan2(ax.x,ax.z);
  for(let r=0;r<3;r++){const h=.18+(2-r)*.22,x=tx+r*.45+.225;for(let k=0;k<8;k++){const z=-d*.35+(k+.5)*d*.7/8,p=W(x,.12+h,z),f=W(tx+.6,0,(z<0?-1:1)*(d*.35+.4));
    PNT.seats.push({pos:[p.x,p.z],y:p.y,face,foot:[f.x,f.z],p:null})}}return true}
function pntDuduk(s){const p=person({});s.p=p;const a={p,s,t:40+Math.random()*80,ph:Math.random()*6,on:false};PNT.amb.push(a);
  walkP(p,homePt(),s.foot,2.3+Math.random()*.4,()=>{if(!p.parent||s.p!==p)return;if(pntHujan()){pntPulang(a);return}
    naikTribun(p,s.pos[0],s.pos[1],s.y,()=>{if(s.p!==p)return;p.position.set(s.pos[0],s.y-DUDUK,s.pos[1]);p.rotation.y=s.face;sitDown(p);a.on=true});
    if(Math.random()<.25)bubble(p,rpk(['Reli-nya panjang!','Wih, smash-nya keras','Padel seru juga ya','Ayo, kejar bolanya!']),1.8,'',1.2)});return a}
function pntPulang(a){const s=a.s,p=a.p;PNT.amb=PNT.amb.filter(x=>x!==a);if(s.p===p)s.p=null;if(!p.parent)return;rest(p);
  const hj=pntHujan();if(hj&&a.on&&Math.random()<.4)bubble(p,rpk(['Waduh, hujan!','Bubar, bubar!','Neduh dulu ah']),1.4,'',1);
  naikTribun(p,s.foot[0],s.foot[1],.04,()=>walkP(p,s.foot,homePt(),hj?3.4:2.3,()=>world.remove(p)))}
function pntTick(dt){if(!PNT.b&&!pntInit())return;if(!S.role)return;const hj=pntHujan(),malam=HOUR>=21||HOUR<6;
  PNT.amb.slice().forEach(a=>{if(!a.on)return;a.t-=dt;if(a.t<=0||hj||malam)pntPulang(a)});
  if(hj||malam)return;const pool=PNT.seats.filter(s=>!s.p),want=5;
  if(PNT.amb.length<want&&pool.length&&Math.random()<.3)pntDuduk(rpk(pool))}
{let last=0;tween(1e12,()=>{if(T-last<1)return;const dt=T-last;last=T;try{pntTick(dt)}catch(e){console.error(e)}})}
/* menonton: badan menoleh ke bola (dibatasi), sesekali bersorak */
{const v=new THREE.Vector3();tween(1e12,()=>{if(!PNT.amb.length)return;const pd=typeof OLH!=='undefined'&&OLH.pd,bl=pd&&pd.ball&&pd.ball.visible?pd.ball:null;
  if(bl)bl.getWorldPosition(v);for(const a of PNT.amb){if(!a.on||!a.p.parent)continue;const p=a.p,s=a.s,L=p.userData.limbs;
    let yw=s.face;if(bl){let d=Math.atan2(v.x-p.position.x,v.z-p.position.z)-s.face;d=Math.atan2(Math.sin(d),Math.cos(d));yw=s.face+Math.max(-.7,Math.min(.7,d))}
    p.rotation.y+=(yw-p.rotation.y)*.08;if(!L)continue;
    if(Math.sin(T*.6+a.ph)>.95){L.aL.rotation.x=L.aR.rotation.x=-2.4+Math.sin(T*8+a.ph)*.4;L.body.position.y=Math.abs(Math.sin(T*6+a.ph))*.04}
    else{L.aL.rotation.x=L.aR.rotation.x=-.3;L.body.position.y=0}}})}

/* ================= POLISI JAGA ================= */
const PJG={list:[],ray:new THREE.Raycaster()};
function pjgTinggi(x,z,y0){const R=PJG.ray;R.set(new THREE.Vector3(x,y0+.9,z),new THREE.Vector3(0,-1,0));R.far=2.5;
  const h=R.intersectObjects(scene.children,true).find(i=>i.object.visible&&i.object.isMesh&&!(i.object.material&&i.object.material.transparent)&&i.face);
  /* tanah kota tidak ikut raycast → tinggi jalan kaki warga (.04); kena benda tinggi/miring (semak, bangku, tangga) = rintangan */
  if(!h)return{y:.04,blok:false};return{y:h.point.y,blok:h.point.y>y0+.08||h.face.normal.y<.9}}
function pjgBuat(b){const g=b.g;g.updateMatrixWorld(true);const w=b.w,d=b.d,PW=w+.55,PD=d+.35,cw=w*.62,cx=PW/2-.08-cw/2,px0=-PW/2+.15,lw=cx-cw/2-px0;
  const W=(x,z)=>{const v=new THREE.Vector3(x,0,z).applyMatrix4(g.matrixWorld);return[v.x,v.z]},o=new THREE.Vector3().setFromMatrixPosition(g.matrixWorld),
    ax=new THREE.Vector3(0,0,1).applyMatrix4(g.matrixWorld).sub(o),depan=Math.atan2(ax.x,ax.z),y0=o.y+.13;
  /* calon jalur keluar (dipilih yang paling panjang valid): A lewat sisi kiri teras yang terbuka lalu keliling depan pos,
     B lewat belakang teras lalu memutar ke sisi kanan */
  const gj=[px0+lw/2,d/2-.35],C=[
    [gj,[px0+.12,-d/2+.3],[-PW/2-.35,-d/2+.3],[-PW/2-.4,PD/2+.4],[0,PD/2+.45],[PW/2+.4,PD/2+.4]],
    [gj,[px0+lw/2,-d/2+.2],[px0+lw/2,-PD/2-.35],[PW/2+.4,-PD/2-.35],[PW/2+.4,0],[PW/2+.4,PD/2+.4]],
    [gj,[px0+lw/2,-d/2+.2],[px0+lw/2,-PD/2-.35],[-PW/2-.4,-PD/2-.35]],
    /* C: pos dikelilingi air (Pelabuhan): keluar lewat bibir lantai sisi kiri, lalu mondar-mandir di dermaga depan pos */
    [gj,[px0+.12,-d/2+.3],[-PW/2+.06,-d/2+.3],[-PW/2+.06,PD/2+.3],[-PW/2+.35,PD/2+.5],[PW/2-.2,PD/2+.5]]];
  /* jalur dipotong sebelum ruas yang kena rintangan atau turun terlalu jauh (jangan jatuh dari panggung/melayang) */
  const uji=L=>{const pts=L.map(([x,z])=>W(x,z)),hs=[];let n0=pts.length;
    for(let i=0;i<pts.length-1&&n0===pts.length;i++){const a=pts[i],c=pts[i+1],n=Math.max(1,Math.ceil(Math.hypot(c[0]-a[0],c[1]-a[1])/.15)),ruas=[];let ok=true;
      for(let k=0;k<=n;k++){const x=a[0]+(c[0]-a[0])*k/n,z=a[1]+(c[1]-a[1])*k/n,t=pjgTinggi(x,z,y0);if(t.blok||y0-t.y>.3){ok=false;break}ruas.push([x,z,t.y])}
      if(ok)hs.push(...ruas);else n0=i+1}return{pts:pts.slice(0,n0),hs,len:hs.length}};
  let J=null;for(const L of C){const j=uji(L);if(j.pts.length>=3&&(!J||j.len>J.len))J=j}if(!J)J=uji(C[0]);const pts=J.pts,hs=J.hs;
  const c=polisi();const jg=pts[0];c.position.set(jg[0],y0,jg[1]);c.rotation.y=depan;world.add(c);
  /* kursi jaga (1 mesh, anak grup pos → koordinat lokal pos): disimpan merapat ke belakang teras, ditarik ke depan saat dipakai */
  const ch=new THREE.Group(),KC='#2f4a80',NI={edge:false,cs:false};box(ch,.26,.04,.26,KC,0,.26,0,NI);box(ch,.26,.26,.03,KC,0,.3,-.115,NI);
  for(const sx of[-1,1])for(const sz of[-1,1])box(ch,.03,.26,.03,KC,sx*.11,0,sz*.11,NI);mergeGroup(ch);ch.traverse(m=>{if(m.isMesh){m.userData.keep=1;m.castShadow=true}});
  const kS={x:px0+lw/2,z:-.12,r:0},kT={x:px0+lw/2+.12,z:-d/2+.27,r:.45};ch.position.set(kT.x,.13,kT.z);ch.rotation.y=kT.r;g.add(ch);
  /* cangkir kopi (dunia, mengikuti tangan kanan saat ngopi) */
  const cup=new THREE.Mesh(new THREE.CylinderGeometry(.032,.026,.07,8),M('#f4f2ec'));cup.userData.keep=1;cup.visible=false;world.add(cup);
  const P={b,c,pts,hs,y0,depan,st:'jaga',t:8+Math.random()*20,ph:Math.random()*6,ch,kS,kT,cup,W,gy:o.y};PJG.list.push(P);return P}
function pjgY(P){const p=P.c.position;let m=1e9,y=P.y0;for(const h of P.hs){const d=(h[0]-p.x)**2+(h[1]-p.z)**2;if(d<m){m=d;y=h[2]}}return m<.09?y:P.y0}
function pjgBalik(P,cepat){const p=P.c.position;let k=0,m=1e9;P.pts.forEach((q,i)=>{const d=Math.hypot(q[0]-p.x,q[1]-p.z);if(d<m){m=d;k=i}});
  const jl=[[p.x,p.z],...P.pts.slice(0,k+1).reverse()];P.st='balik';mover(P.c,jl,cepat?1.7:.9,0,()=>{P.st='jaga';P.t=25+Math.random()*35;P.c.rotation.y=P.depan})}
function pjgTick(dt){if(!PJG.init){PJG.init=1;B.filter(b=>b.kind==='pos'&&b.g).forEach(b=>{try{pjgBuat(b)}catch(e){console.warn('polisi jaga',e)}})}
  const hj=pntHujan();for(const P of PJG.list){if(!P.c.parent)continue;P.t-=dt;
    if(P.st==='jaga'){if(P.t<=0){const kopi=hj||P.pts.length<3?Math.random()<.6:Math.random()<.4;
        if(kopi){pjgKeKursi(P);continue}if(hj||P.pts.length<3){P.t=10;continue}P.st='keluar';mover(P.c,P.pts,.9,0,()=>{P.st='lihat';P.t=3+Math.random()*4})}}
      else if(P.st==='ngopi'&&P.t<=0)pjgBangun(P)
    else if(P.st==='keluar'||P.st==='lihat'){if(hj){pjgBalik(P,1);continue}if(P.st==='lihat'&&P.t<=0)pjgBalik(P,0)}}}
{let last=0;tween(1e12,()=>{if(T-last<.5)return;const dt=T-last;last=T;try{pjgTick(dt)}catch(e){console.error(e)}})}
/* NGOPI: jalan ke depan kursi → tarik kursi ke belakang meja jaga (mundur sambil memegang sandaran) → putar badan → duduk, ngopi
   (cangkir di tangan, tanpa angkat tangan) → berdiri → dorong kursi kembali → balik ke titik jaga. Hujan tidak mengganggu (di dalam pos). */
function pjgKeKursi(P){const{kT}=P,a=P.W(kT.x+Math.sin(kT.r)*.3,kT.z+Math.cos(kT.r)*.3);P.st='kekursi';mover(P.c,[[P.c.position.x,P.c.position.z],a],.7,0,()=>{P.st='tarik';P.k=0})}
function pjgBangun(P){const c=P.c;rest(c);P.cup.visible=false;const a=P.W(P.kS.x,P.kS.z+.3);c.position.set(a[0],P.y0,a[1]);c.rotation.y=P.depan;P.st='berdiri';P.k=0}
function pjgSelesai(P){const g=P.pts[0];P.st='kejaga';rest(P.c);mover(P.c,[[P.c.position.x,P.c.position.z],g],.7,0,()=>{P.st='jaga';P.t=25+Math.random()*35})}
{const v=new THREE.Vector3();let last=0;tween(1e12,()=>{const dt=Math.min(.1,Math.max(0,T-last));last=T;
  for(const P of PJG.list){const c=P.c,L=c.userData.limbs;if(!c.parent||!L)continue;const{kS,kT,ch}=P,lerp=(a,b,k)=>a+(b-a)*k,ez=k=>k*k*(3-2*k);
    if(P.st==='tarik'||P.st==='dorong'){P.k=Math.min(1,P.k+dt/1.6);const k=ez(P.k),f=P.st==='tarik'?k:1-k;
      ch.position.x=lerp(kT.x,kS.x,f);ch.position.z=lerp(kT.z,kS.z,f);ch.rotation.y=lerp(kT.r,kS.r,f);
      const q=P.W(ch.position.x-Math.sin(ch.rotation.y)*-.3,ch.position.z+Math.cos(ch.rotation.y)*.3);c.position.set(q[0],P.y0,q[1]);
      c.rotation.y=P.depan+ch.rotation.y+Math.PI;L.aL.rotation.x=L.aR.rotation.x=-1.25;L.lL.rotation.x=Math.sin(P.k*18)*.35*(1-P.k);L.lR.rotation.x=-L.lL.rotation.x;
      if(P.k>=1){if(P.st==='tarik'){P.st='putar';P.k=0;rest(c)}else pjgSelesai(P)}}
    else if(P.st==='putar'){P.k=Math.min(1,P.k+dt/.6);c.rotation.y=P.depan+Math.PI*(1-ez(P.k));
      if(P.k>=1){const q=P.W(kS.x,kS.z);c.position.set(q[0],P.gy+.43-DUDUK,q[1]);c.rotation.y=P.depan;sitDown(c);P.st='ngopi';P.t=18+Math.random()*17;P.cup.visible=true}}
    else if(P.st==='berdiri'){P.k=Math.min(1,P.k+dt/.6);c.rotation.y=P.depan+Math.PI*ez(P.k);if(P.k>=1){P.st='dorong';P.k=0}}
    /* tanpa gerakan angkat tangan (permintaan pemilik): ngopi = tangan di pangkuan memegang cangkir; jaga/lihat = tangan diam di samping */
    else if(P.st==='ngopi'){L.aL.rotation.x=L.aR.rotation.x=-.5;L.aL.rotation.z=L.aR.rotation.z=0}
    else if(P.st==='jaga'||P.st==='lihat'){L.aL.rotation.x=L.aR.rotation.x=0;L.aL.rotation.z=L.aR.rotation.z=0}
    /* cangkir di tangan kanan: tulang tangan model GLB kalau ada, kalau tidak ujung lengan rangka lama */
    if(P.cup.visible){const I=c.userData.kg;if(I&&I.root&&P.hbI!==I){P.hbI=I;P.hb=null;I.root.traverse(b=>{if(b.isBone&&b.name.replace(/[^a-z]/gi,'').toLowerCase()==='handr')P.hb=b})}
      if(I&&P.hb)P.hb.getWorldPosition(v);else L.aR.localToWorld(v.set(0,-.4,.05));P.cup.position.set(v.x,v.y-.01,v.z)}}})}
/* tiap frame: kaki pas lantai jalur; saat berjaga/melihat sekitar menoleh pelan kiri-kanan */
tween(1e12,()=>{for(const P of PJG.list){const c=P.c;if(!c.parent)continue;if(P.st!=='ngopi')c.position.y=pjgY(P);
  let tr=null;if(P.st==='jaga')tr=P.depan+Math.sin(T*.35+P.ph)*.45*Math.max(0,Math.sin(T*.11+P.ph));else if(P.st==='lihat')tr=P.depan+Math.PI*.5+Math.sin(T*.8+P.ph)*.9;
  if(tr!==null){let d=tr-c.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));c.rotation.y+=d*.06}}});
