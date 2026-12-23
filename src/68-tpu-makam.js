/* Mafia: Kota Kecil — TPU Kampung Bawah dibangun ulang (dulu: pagar abu-abu + 20 kotak abu-abu).
   Ukuran diperbesar otomatis (×1,05–1,3, tanpa menabrak bangunan lain/jalan).
   Tanah: satu bidang bertekstur kanvas (dasar tanah cokelat kampung sama dengan tanah sekitar, rumput jarang, tanah gembur di sekitar makam, jalan setapak berkerikil) yang tepinya
     memudar bertahap (bergerigi acak, gaya cel) ke tanah cokelat sekitar yang sama persis → menyatu dengan tanah, tanpa alas pasir bertepi tajam.
     Ikut aturan stencil tanah (tidak menimpa jalan).
   Makam: blok Islam (kiri & baris depan kanan, membujur utara-selatan): gundukan tanah + 2 nisan putih berkepala bulat/kubah,
     kijing keramik (putih/hijau/krem) berisi kerikil, makam tua berumput dengan nisan kayu miring, taburan bunga di makam baru.
     Blok Kristen (kanan belakang): kijing abu/putih dengan salib putih/hitam, gundukan dengan salib kayu, nisan bersalib.
   Lingkungan: tembok rendah berplester bertiang, gapura hijau dengan papan nama di depan (+z lokal), 3 pohon kamboja berbunga putih.
   Semua geometri digabung (mergeGroup) → draw call ±sama seperti sebelumnya (+1 tanah bertekstur, +1 papan nama). */
const OLHT={f:1};
(function(){const b=named['TPU Kampung Bawah']||B.find(q=>q.kind==='tpu');if(!b||!b.g)return;const g=b.g;let w=b.w,d=b.d;
  let sd=1234;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647,rp=a=>a[Math.floor(rn()*a.length)];
  for(const c of g.children.slice())g.remove(c);
  /* diperbesar: coba ×1,3 → ×1,05 (simetris, atau digeser ke belakang supaya sisi depan tetap); dipakai yang terbesar yang tidak
     menabrak bangunan lain & tidak masuk badan jalan (tidak lebih dekat ke jalan dari TPU semula) */
  {const ry=b.ry||0,lain=B.filter(q=>q!==b&&q.g&&!q.gone&&q.w).map(q=>q.R||mkRect(q.x,q.z,q.w,q.d,q.ry||0)),bd=x=>x;
    let m0=1e9;for(let t=-1;t<=1;t+=.1)for(const[lx,lz]of[[t*w/2,d/2],[t*w/2,-d/2],[w/2,t*d/2],[-w/2,t*d/2]]){const P=LW(b,lx,lz);m0=Math.min(m0,gd(RG,P[0],P[1],4))}
    const th=Math.min(1.9,m0-.05);let best=null;
    for(const f of[1.3,1.25,1.2,1.15,1.1,1.05]){for(const back of[1,0]){const W=w*f,D=d*f,sh=back?(D-d)/2:0,C=LW(b,0,-sh),nb={x:C[0],z:C[1],ry};let ok=true;
        for(let lx=-W/2-.3;lx<=W/2+.3&&ok;lx+=.3)for(let lz=-D/2-.3;lz<=D/2+.3&&ok;lz+=.3){const P=LW(nb,lx,lz);
          if(lain.some(R=>R!==b.R&&dRect(R,P[0],P[1])<.15))ok=false;else if(Math.abs(lx)>w/2-.2||Math.abs(lz-sh)>d/2-.2){if(gd(RG,P[0],P[1],4)<th)ok=false}}
        if(ok){best={W,D,C};break}}if(best)break}
    if(best){const ox=b.x,oz=b.z;b.w=best.W;b.d=best.D;b.x=best.C[0];b.z=best.C[1];g.position.x=b.x;g.position.z=b.z;w=b.w;d=b.d;
      if(b.R)Object.assign(b.R,{x:b.x,z:b.z,hw:w/2+.4,hd:d/2+.4});OLHT.ok=1}console.warn('[tpu] ukuran',b.w.toFixed(2),'x',b.d.toFixed(2),best?'(diperbesar)':'(tetap, tidak ada ruang)')}
  const kx=w/7,kz=d/6.6,COLS=[-3.0,-2.35,-1.7,-1.05,1.05,1.7,2.35,3.0].map(v=>v*kx),ROWS=[-2.45,-1.2,.05,1.6].map(v=>v*kz),GL=1.08,GW=.45,ZJ=.86*kz;
  const slots=[];for(const x of COLS)for(const z of ROWS){if(rn()<.16)continue;slots.push({x,z,kr:x>0&&z<ZJ})}
  /* ---------- tanah bertekstur, tepi memudar ke rumput ---------- */
  {const m=.7,PW=w+2*m,PD=d+2*m,N=512,cv=document.createElement('canvas');cv.width=cv.height=N;const c=cv.getContext('2d');
    const X=x=>(x+PW/2)/PW*N,Z=z=>(z+PD/2)/PD*N,S=v=>v/PW*N,SZ=v=>v/PD*N;
    /* dasar = tanah cokelat kampung yang sama dengan tanah di bawah/sekitar TPU (#b08f63 + bintik), rumput hanya tumbuh jarang di dalam */
    const DP=['#9e7d52','#c4a57a','#8f704a','#bc9a6c','#a8875a'];c.fillStyle='#b08f63';c.fillRect(0,0,N,N);
    for(let i=0;i<5200;i++){c.fillStyle=rp(DP);c.fillRect(rn()*N,rn()*N,1+rn()*2.5,1+rn()*2)}
    for(let i=0;i<160;i++){c.fillStyle=rp(['#8c8c86','#a8a49a','#7a776f']);c.beginPath();c.arc(rn()*N,rn()*N,1+rn()*1.6,0,6.3);c.fill()}
    for(let i=0;i<700;i++){const x=(rn()-.5)*(w-.6),z=(rn()-.5)*(d-.6);c.fillStyle=rp(['#8fa35a','#9aaa62','#859a52','#a3ad6a']);const r=2+rn()*4;c.fillRect(X(x),Z(z),r,r*.7)}
    /* tanah gembur di dalam pagar (pinggir rumput) */
    for(let i=0;i<900;i++){const x=(rn()-.5)*(w-.5),z=(rn()-.5)*(d-.5);c.fillStyle=rp(['#a3875e','#977b53','#ad946c']);const r=2+rn()*5;c.fillRect(X(x),Z(z),r,r)}
    /* tanah di sekitar tiap makam (tidak beraturan) */
    for(const s of slots)for(let k=0;k<14;k++){c.fillStyle=rp(['#9a8360','#8e7754','#a68f6a']);const rx=S(GW*.7+rn()*.15),rz=SZ(GL*.55+rn()*.1);c.beginPath();c.ellipse(X(s.x+(rn()-.5)*.12),Z(s.z+(rn()-.5)*.15),rx*(.6+rn()*.4),rz*(.6+rn()*.4),0,0,6.3);c.fill()}
    /* jalan setapak berkerikil: tengah (dari gapura) + melintang */
    const jalan=(x0,z0,x1,z1)=>{for(let i=0;i<1400;i++){const x=x0+rn()*(x1-x0),z=z0+rn()*(z1-z0);c.fillStyle=rp(['#cfc4ad','#bfb399','#dcd2bc','#b0a48a']);c.fillRect(X(x),Z(z),2+rn()*3,2+rn()*3)}};
    jalan(-.42,-d/2+.35,.42,d/2+.5);jalan(-w/2+.35,ZJ-.14,w/2-.35,ZJ+.14);
    /* tepi: memudar bertahap ke tanah cokelat sekitar (#b08f63 berbintik seperti tanah kampung), batasnya bergerigi */
    const img=c.getImageData(0,0,N,N),p=img.data,gr=[0xb0,0x8f,0x63],DPR=DP.map(h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]);
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const lx=Math.abs(x/N-.5)*PW,lz=Math.abs(y/N-.5)*PD,e=Math.max(lx-(w/2-.15),lz-(d/2-.15));if(e<=0)continue;
      const n=(Math.sin(x*.37)+Math.sin(y*.29)+Math.sin((x+y)*.13))*.12+(rn()-.5)*.25,t=Math.min(1,Math.max(0,(e+n)/(m*.75)));const k=t>.8?1:t>.55?.75:t>.3?.45:t>.1?.2:0;
      const i=(y*N+x)*4,q=rn()<.16?DPR[Math.floor(rn()*DPR.length)]:gr;for(let j=0;j<3;j++)p[i+j]=p[i+j]*(1-k)+q[j]*k}
    c.putImageData(img,0,0);
    const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.LinearEncoding;tx.anisotropy=4;
    const gm0=typeof GROUNDM!=='undefined'?GROUNDM:null;
    const mt=new THREE.MeshToonMaterial({color:'#ffffff',map:tx,gradientMap:gm,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    if(gm0){mt.stencilWrite=gm0.stencilWrite;mt.stencilRef=gm0.stencilRef;mt.stencilFunc=gm0.stencilFunc;mt.stencilFail=gm0.stencilFail;mt.stencilZFail=gm0.stencilZFail;mt.stencilZPass=gm0.stencilZPass}
    const pl=new THREE.Mesh(new THREE.PlaneGeometry(PW,PD),mt);pl.rotation.x=-Math.PI/2;pl.position.y=-.152;pl.receiveShadow=true;pl.userData.keep=1;pl.raycast=()=>{};g.add(pl)}
  const Y=-.155;/* permukaan tanah dalam koordinat lokal grup */
  /* ---------- nisan & salib ---------- */
  const nisanIslam=(x,y,z,h,c,kubah)=>{box(g,.12,h,.055,c,x,y,z,{edge:false});if(kubah){add(SPH(.07,8),c,g,x,y+h,z,{edge:false});add(CONE(.025,.07,6),c,g,x,y+h+.08,z,{edge:false})}else{const s=add(CYL(.06,.06,.055,10),c,g,x,y+h,z,{rx:Math.PI/2,edge:false});}};
  const nisanKayu=(x,y,z,h)=>{const r=(rn()-.5)*.25;box(g,.07,h,.04,'#6b4a30',x,y,z,{rz:r,edge:false});add(CONE(.05,.05,4),'#5a3d27',g,x,y+h+.02,z,{rz:r,ry:Math.PI/4,edge:false})};
  const salib=(x,y,z,h,c,miring)=>{const r=miring?(rn()-.5)*.2:0;box(g,.05,h,.04,c,x,y,z,{rz:r,edge:false});box(g,h*.55,.05,.04,c,x-Math.sin(r)*h*.7,y+h*.68,z,{rz:r,edge:false})};
  const bunga=(x,y,z,sx,sz,n)=>{for(let i=0;i<n;i++)box(g,.035,.012,.035,rp(['#d8344a','#f07aa0','#f6f4ef','#e85a7a','#f4c542']),x+(rn()-.5)*sx,y,z+(rn()-.5)*sz,{edge:false,cs:false})};
  const gunduk=(x,z,c,tinggi)=>{const m=add(SPH(.5,10),c,g,x,Y,z,{edge:false});m.scale.set(GW*.95,tinggi||.2,GL*.95);return m};
  for(const s of slots){const{x,z}=s,hz=z-GL/2+.06,fz=z+GL/2-.06;/* kepala di −z (utara) */
    if(!s.kr){const t=rn();
      if(t<.38){/* gundukan tanah + nisan putih; makam baru bertabur bunga */gunduk(x,z,rp(['#8e7552','#9a8360','#86704e']));nisanIslam(x,Y,hz,.3,'#f2efe6',rn()<.35);nisanIslam(x,Y,fz,.2,'#f2efe6',false);if(rn()<.55)bunga(x,Y+.17,z,GW*.6,GL*.7,16)}
      else if(t<.72){/* kijing keramik berisi kerikil */const c=rp(['#f1eee6','#e7e2d3','#6fa877','#d9d2bf','#5e9a7a']);
        box(g,GW+.08,.12,GL+.08,c,x,Y,z,{edge:true});box(g,GW-.04,.02,GL-.04,rp(['#c9c2ae','#b7ae97','#d6cfbe']),x,Y+.12,z,{edge:false,cs:false});
        nisanIslam(x,Y+.12,hz+.02,.34,c==='#6fa877'||c==='#5e9a7a'?'#f2efe6':c,rn()<.6);nisanIslam(x,Y+.12,fz-.02,.2,c==='#6fa877'||c==='#5e9a7a'?'#f2efe6':c,false);if(rn()<.3)bunga(x,Y+.15,z,GW*.5,GL*.6,8)}
      else{/* makam tua berumput, nisan kayu */gunduk(x,z,rp(['#7f9a52','#869f58','#8a9a5a']),.14);nisanKayu(x,Y,hz,.26);nisanKayu(x,Y,fz,.18)}}
    else{const t=rn();
      if(t<.45){/* kijing + salib */const c=rp(['#b9b6ae','#e8e5dc','#9a978f','#d6d2c8']);box(g,GW+.08,.14,GL+.08,c,x,Y,z,{edge:true});box(g,GW-.06,.03,GL-.1,rp(['#a8a49a','#cfcabe']),x,Y+.14,z+.03,{edge:false,cs:false});
        salib(x,Y+.14,hz+.04,.42,rp(['#f4f1ea','#2b2420','#f4f1ea']),false);if(rn()<.4)bunga(x,Y+.18,z+.15,GW*.4,GL*.3,8)}
      else if(t<.75){/* gundukan + salib kayu */gunduk(x,z,rp(['#8e7552','#9a8360']));salib(x,Y,hz,.46,'#6b4a30',true);if(rn()<.5)bunga(x,Y+.17,z,GW*.6,GL*.7,12)}
      else{/* nisan bersalib + batas batu */for(const sx of[-1,1])box(g,.05,.07,GL,'#bdb9b0',x+sx*GW/2,Y,z,{edge:false});box(g,GW,.07,.05,'#bdb9b0',x,Y,z+GL/2,{edge:false});
        box(g,.3,.36,.08,'#d9d6cc',x,Y,hz,{edge:true});add(CYL(.15,.15,.08,10,1,false,0,Math.PI),'#d9d6cc',g,x,Y+.36,hz,{rx:Math.PI/2,rz:Math.PI/2,edge:false});salib(x,Y+.12,hz+.045,.22,'#2b2420',false)}}}
  /* ---------- tembok rendah + gapura ---------- */
  const WC='#ebe6d8',CAP='#c7bfad',PL='#d9d2c0';
  const tembok=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),ry=Math.atan2(x1-x0,z1-z0),mx=(x0+x1)/2,mz=(z0+z1)/2;
    box(g,.12,.36,L,WC,mx,Y,mz,{ry});box(g,.17,.04,L+.04,CAP,mx,Y+.36,mz,{ry,edge:false});
    const n=Math.max(1,Math.round(L/1.3));for(let i=0;i<=n;i++){const t=i/n;box(g,.19,.48,.19,PL,x0+(x1-x0)*t,Y,z0+(z1-z0)*t,{});box(g,.23,.04,.23,CAP,x0+(x1-x0)*t,Y+.48,z0+(z1-z0)*t,{edge:false})}};
  const hw=w/2-.08,hd=d/2-.08,gp=.8;
  b.tpuW={hw,hd,gp,Y,cz:ZJ};/* dipakai ayam & angsa (30-tambahan) untuk melompati tembok */
  tembok(-hw,-hd,hw,-hd);tembok(-hw,-hd,-hw,hd);tembok(hw,-hd,hw,hd);tembok(-hw,hd,-gp,hd);tembok(gp,hd,hw,hd);
  /* gapura (diperbesar ±1,45× atas permintaan pemilik): dua pilar beralas & bertudung, balok ganda, papan nama */
  for(const s of[-1,1]){const x=s*(gp+.08);box(g,.46,.22,.46,'#c7bfad',x,Y,hd,{});box(g,.35,1.62,.35,'#e9e4d6',x,Y+.22,hd,{});box(g,.38,.1,.38,'#2f7a52',x,Y+.42,hd,{edge:false});box(g,.46,.09,.46,'#2f7a52',x,Y+1.84,hd,{});add(CONE(.21,.3,4),'#2f7a52',g,x,Y+2.08,hd,{ry:Math.PI/4,edge:false})}
  box(g,gp*2+.5,.13,.2,'#2f7a52',0,Y+1.7,hd,{});box(g,gp*2-.1,.36,.1,'#e9e4d6',0,Y+1.34,hd,{});
  try{vtext(g,'TPU KAMPUNG BAWAH','#2f7a52','#f6f4ef',1.34,.25,0,Y+1.52,hd+.06,0)}catch(e){}
  /* ---------- pohon kamboja ---------- */
  const kamboja=(x,z,s)=>{const TR=MP('#8a7a68');const top=[];
    const cab=(a,b2,r)=>{seg(g,a,b2,r,r*.8,TR);return b2};
    const b0=[x,Y,z],b1=cab(b0,[x+.05*s,Y+.6*s,z],.06*s);
    for(let k=0;k<4;k++){const an=k*1.57+rn()*.6,l=(.35+rn()*.2)*s;const b2=cab(b1,[b1[0]+Math.cos(an)*l,b1[1]+(.25+rn()*.15)*s,b1[2]+Math.sin(an)*l],.04*s);
      for(let j=0;j<2;j++){const an2=an+(rn()-.5)*1.2,l2=(.2+rn()*.15)*s;top.push(cab(b2,[b2[0]+Math.cos(an2)*l2,b2[1]+(.15+rn()*.1)*s,b2[2]+Math.sin(an2)*l2],.03*s))}}
    for(const t of top){const lf=add(SPH(.16*s,7),rp(['#4f7d3a','#5a8a40','#46733a']),g,t[0],t[1]+.04*s,t[2],{edge:false});lf.scale.y=.6;
      for(let i=0;i<5;i++)add(SPH(.035*s,5),rn()<.75?'#fbf8ee':'#f6dc6a',g,t[0]+(rn()-.5)*.24*s,t[1]+.09*s+rn()*.04,t[2]+(rn()-.5)*.24*s,{edge:false,cs:false})}};
  kamboja(-2.65*kx,2.65*kz,1.1);kamboja(2.7*kx,2.7*kz,1.0);kamboja(-.2,-d/2+.42,.85);
  /* gabung: tanah bertekstur & papan nama tetap terpisah (keep) */
  mergeGroup(g);g.traverse(o=>{if(o.isMesh){o.userData.bid=b.id;o.castShadow=o.castShadow||false}});b.top=2.3})();
