/* Mafia: Kota Kecil — padel main sungguhan (bola kelihatan) + lapangan padel & futsal bubar saat hujan, main lagi setelah reda.
   PADEL (Lapangan Padel Sinar Jaya): 2 pemain lama (cuma bergoyang, tanpa bola) diganti 2 pemain baru yang reli:
     - bola kuning kecil disimulasi (gravitasi, pantul lantai, pantul dinding kaca belakang & samping, net) dengan langkah tetap 1/60 s;
     - tiap pukulan diarahkan ke titik pantul acak di petak lawan (melambung bila perlu supaya lewat net);
       penerima memprediksi bola (simulasi maju yang sama) lalu lari ke titik pukul setelah bola memantul (kadang setelah memantul di kaca),
       langkah samping menghadap net, ayunan raket (ancang-ancang → pukul → lanjut), badan memutar;
     - poin selesai kalau bola kena net / tidak terkejar / memantul dua kali; jeda, lalu servis bawah (bola dipantulkan dulu) bergantian.
   HUJAN: pemain padel berlari keluar lewat bukaan samping kanan lapangan lalu pergi; pemain futsal (FUT, 09) berlari keluar lewat jalur
     keluar arena (TRB_EXIT, 25) dan pergi; bola disembunyikan. Setelah hujan reda ±6 detik mereka datang lagi, kembali ke posisi, lalu main lagi.
     Turnamen / foto juara (pemain futsal disembunyikan sistem lain) tidak diganggu. 1 mesh bola padel (tambahan kecil, diminta pemilik). */
const OLH={pd:null,fh:{st:'main',t:0,n:0}};
const olhHujan=()=>typeof RAIN!=='undefined'&&RAIN.on;
/* ================= PADEL ================= */
(function(){const b=B.find(q=>q.padelG&&q.kind==='padel');if(!b)return;const g=b.padelG,cw=b.w-1.6,cx=(b.w-cw)/2,d=b.d,Y0=.1;
  for(const c of g.children.slice())if(c.userData&&c.userData.limbs)g.remove(c);
  const P=[1,-1].map((s,i)=>{const o=person({shirt:['#f6f4ef','#e8692c'][i],pants:['#2b2420','#3f7fb5'][i]});o.scale.setScalar(.95);g.add(o);
    box(o.userData.limbs.aR,.14,.03,.2,'#2b2420',0,-.42,.06,{edge:false,cs:false});box(o.userData.limbs.aR,.025,.025,.1,'#d8d3c6',0,-.36,-.06,{edge:false,cs:false});
    return{o,s,x:0,z:s*d*.32,vx:0,vz:0,tx:0,tz:s*d*.32,ph:Math.random()*6,sw:-1,hitN:-1}});
  const ball=new THREE.Mesh(new THREE.SphereGeometry(.045,8,6),M('#d9ef3c'));ball.castShadow=true;ball.userData.keep=1;ball.visible=false;g.add(ball);
  const BL={x:0,y:.4,z:0,vx:0,vy:0,vz:0,bn:0,side:0};const G=6,DT=1/60,HW=cw/2-.06,HD=d/2-.06,NET=.62;
  OLH.pd={b,g,P,ball,BL,st:'jeda',t:1.5,acc:0,n:0,srv:0,cnt:0,hitter:null,recv:null};
  const PD=OLH.pd;
  /* satu langkah fisika bola (dipakai simulasi nyata & prediksi) — mengembalikan peristiwa: 'lantai','net' */
  function langkah(q){const z0=q.z;q.vy-=G*DT;q.x+=q.vx*DT;q.y+=q.vy*DT;q.z+=q.vz*DT;let ev=null;
    if((z0>0)!==(q.z>0)&&q.y<NET){q.z=z0>0?.03:-.03;q.vz*=-.15;q.vx*=.3;ev='net'}
    if(q.y<Y0+.045){q.y=Y0+.045;if(q.vy<0){q.vy=-q.vy*.62;q.vx*=.88;q.vz*=.88;ev=ev||'lantai'}}
    if(Math.abs(q.z)>HD){q.z=Math.sign(q.z)*HD;q.vz=-q.vz*.7;q.vx*=.9}
    if(Math.abs(q.x)>HW){q.x=Math.sign(q.x)*HW;q.vx=-q.vx*.7}
    return ev}
  /* arah sisi kanan (tangan raket) dalam x lapangan: pemain sisi +z menghadap −z → kanan = +x */
  const kanan=p=>p.s>0?1:-1;
  /* rencanakan penerima: cari titik pukul setelah bola memantul sekali di sisinya, setinggi pinggang & turun, terjangkau */
  function rencana(rc){const q={...BL};let bn=0,n=0;for(;n<240;n++){const ev=langkah(q);if(ev==='net')return null;
      if(ev==='lantai'){if(Math.sign(q.z)===rc.s){bn++;if(bn>=2)return null}else return null}
      if(bn===1&&q.vy<0&&q.y<.55&&q.y>.25){const sx=q.x-kanan(rc)*.27,sz=q.z+rc.s*.12,dist=Math.hypot(sx-rc.x,sz-rc.z);if(dist<=2.6*Math.max(.05,n*DT-.12))return{n:n+1,x:q.x,y:q.y,z:q.z,sx,sz}}}
    return null}
  /* pukulan dari posisi bola sekarang ke titik pantul di sisi lawan; kadang sengaja gagal (nyangkut net) */
  function pukul(h,servis){const lw=PD.P.find(p=>p!==h),gagal=!servis&&Math.random()<.08;
    const tx=(Math.random()*2-1)*(HW-.35),tz=lw.s*(servis?d*(.08+Math.random()*.2):d*(.15+Math.random()*.27)),dx=tx-BL.x,dz=tz-BL.z,D=Math.hypot(dx,dz);
    let tf=D/(servis?3.6:4.2+Math.random()*1.6);if(Math.random()<.18&&!servis)tf*=1.6;/* lob */
    BL.bn=0;BL.side=0;let ok=false;
    for(let k=0;k<8;k++){const vy=(Y0+.045-BL.y+.5*G*tf*tf)/tf,tc=Math.abs(BL.z)/Math.max(1e-3,Math.abs(dz/tf)),yc=BL.y+vy*tc-.5*G*tc*tc;if(gagal||yc>NET+.08||k===7){BL.vx=dx/tf;BL.vz=dz/tf;BL.vy=gagal?vy*.55:vy;ok=true;break}tf*=1.15}
    PD.hitter=h;PD.recv=lw;const R=rencana(lw);lw.plan=R;if(R){lw.tx=R.sx;lw.tz=R.sz}PD.cnt++}
  function servis(){const sv=PD.P[PD.srv%2],rc=PD.P[(PD.srv+1)%2],sd=PD.srv%4<2?1:-1;
    sv.tx=sd*.55;sv.tz=sv.s*d*.44;rc.tx=-sd*.55;rc.tz=rc.s*d*.38;PD.st='siap';PD.t=1.6;PD.sv=sv}
  function selesai(){PD.st='mati';PD.t=1.6;for(const p of PD.P){p.plan=null}if(Math.random()<.35){const p=PD.P[Math.random()<.5?0:1];bubble(p.o,pick(['Mantap!','Aduh, nyangkut!','Out, out!','Yes! Poin!','Bagus pukulannya','Lagi, lagi!']),1.4,'',1.1)}}
  function ayun(p,dt){const L=p.o.userData.limbs;if(p.sw<0){L.aR.rotation.x+=(-.35-L.aR.rotation.x)*Math.min(1,dt*6);L.aR.rotation.z+=(-.25-L.aR.rotation.z)*Math.min(1,dt*6);L.body.rotation.y*=1-Math.min(1,dt*6);return}
    p.sw+=dt/.5;const u=p.sw,lr=(a,c,t)=>a+(c-a)*Math.max(0,Math.min(1,t));let ax,tw;
    if(u<.45){ax=lr(-.35,.9,u/.45);tw=lr(0,.55,u/.45)}else if(u<.62){ax=lr(.9,-1.5,(u-.45)/.17);tw=lr(.55,-.45,(u-.45)/.17)}else{ax=lr(-1.5,-.35,(u-.62)/.38);tw=lr(-.45,0,(u-.62)/.38)}
    L.aR.rotation.x=ax;L.aR.rotation.z=-.55;L.body.rotation.y=tw;if(u>=1)p.sw=-1}
  function gerak(p,dt){const dx=p.tx-p.x,dz=p.tz-p.z,dl=Math.hypot(dx,dz),mx=2.6,k=Math.min(1,dl/.35),ac=Math.min(1,dt*7);
    p.vx+=((dl>.02?dx/dl*mx*k:0)-p.vx)*ac;p.vz+=((dl>.02?dz/dl*mx*k:0)-p.vz)*ac;p.x+=p.vx*dt;p.z+=p.vz*dt;
    if(!p.pergi){p.x=Math.max(-HW+.1,Math.min(HW-.1,p.x));p.z=p.s>0?Math.max(.35,Math.min(HD+.15,p.z)):Math.min(-.35,Math.max(-HD-.15,p.z))}
    const sp=Math.hypot(p.vx,p.vz),o=p.o,L=o.userData.limbs;o.position.set(cx+p.x,Y0,p.z);
    /* menghadap net (bergeser menyamping); saat pergi/datang menghadap arah jalan */
    let want=p.pergi&&sp>.3?Math.atan2(p.vx,p.vz):(p.s>0?Math.PI:0)+(PD.st==='reli'?Math.max(-.5,Math.min(.5,(BL.x-p.x)*.3*-p.s)):0);
    let a=want-o.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));o.rotation.y+=a*Math.min(1,dt*8);
    if(sp>.15){p.ph=walkAnim(o,p.ph,Math.min(1.8,.6+sp*.5),dt)}
    else{/* kuda-kuda siap: lutut sedikit ditekuk, memantul kecil */p.ph+=dt*6;const bb=Math.abs(Math.sin(p.ph))*.02;L.lL.rotation.x+=(-.18-L.lL.rotation.x)*Math.min(1,dt*8);L.lR.rotation.x+=(.12-L.lR.rotation.x)*Math.min(1,dt*8);L.aL.rotation.x+=(-.5-L.aL.rotation.x)*Math.min(1,dt*6);if(L.body)L.body.position.y=-.02+bb}
    ayun(p,dt)}
  /* keluar / datang lewat bukaan samping kanan lapangan (sisi kiri tertutup tribun) */
  const jalurKeluar=p=>[[HW-.25,p.s*.38],[HW+.7,p.s*.38],[HW+1.4,p.s*.38]];/* pintu tunggal di tengah sisi timur (120) */
  function ikutJalur(p,dt){if(!p.jl||!p.jl.length)return true;const[tx,tz]=p.jl[0];p.tx=tx;p.tz=tz;if(Math.hypot(tx-p.x,tz-p.z)<.12)p.jl.shift();return!p.jl.length}
  PD.step=function(dt){const hujan=olhHujan();
    if(PD.st==='pergi'){let semua=true;for(const p of P){if(!p.o.visible)continue;const ok=ikutJalur(p,dt);gerak(p,dt);if(ok&&Math.hypot(p.tx-p.x,p.tz-p.z)<.15)p.o.visible=false;else semua=false}
      if(semua){PD.st='kosong';PD.t=0}return}
    if(PD.st==='kosong'){if(hujan){PD.t=0;return}PD.t+=dt;if(PD.t>6){PD.st='datang';for(const p of P){const J=jalurKeluar(p);p.x=J[2][0];p.z=J[2][1];p.vx=p.vz=0;p.jl=[J[1],J[0],[0,p.s*d*.32]];p.o.visible=true}}return}
    if(PD.st==='datang'){let semua=true;for(const p of P){const ok=ikutJalur(p,dt);gerak(p,dt);if(!ok||Math.hypot(p.tx-p.x,p.tz-p.z)>.15)semua=false}if(semua){for(const p of P)p.pergi=false;PD.st='jeda';PD.t=1}return}
    if(hujan){PD.st='pergi';ball.visible=false;for(const p of P){p.pergi=true;p.sw=-1;p.plan=null;p.jl=jalurKeluar(p)}bubble(P[0].o,pick(['Hujan! Udahan dulu!','Waduh, hujan. Bubar!','Neduh dulu, Bro!']),1.6,'',1.1);return}
    if(PD.st==='jeda'){PD.t-=dt;for(const p of P){p.tx=0;p.tz=p.s*d*.32;gerak(p,dt)}if(PD.t<=0)servis();return}
    if(PD.st==='siap'){PD.t-=dt;for(const p of P)gerak(p,dt);const sv=PD.sv;
      if(PD.t<=.6&&!PD.lempar){PD.lempar=1;/* bola dijatuhkan di samping server lalu memantul */BL.x=sv.x+kanan(sv)*.27;BL.z=sv.z-sv.s*.12;BL.y=.42;BL.vx=BL.vz=0;BL.vy=0;ball.visible=true;PD.acc=0}
      if(PD.lempar){PD.acc+=dt;while(PD.acc>=DT){PD.acc-=DT;langkah(BL)}if(PD.t<=0&&BL.vy<0&&BL.y<.35){PD.lempar=0;sv.sw=.45;pukul(sv,true);PD.st='reli';PD.n=0;PD.srv++}}
      ball.position.set(cx+BL.x,BL.y,BL.z);return}
    if(PD.st==='reli'||PD.st==='mati'){PD.acc+=dt;while(PD.acc>=DT){PD.acc-=DT;PD.n++;const ev=langkah(BL);
        if(PD.st==='reli'){const rc=PD.recv;
          if(ev==='net'){selesai();break}
          if(ev==='lantai'){BL.bn=(Math.sign(BL.z)===BL.side)?BL.bn+1:1;BL.side=Math.sign(BL.z);if(BL.bn>=2||Math.sign(BL.z)!==rc.s){selesai();break}}
          if(rc.plan){rc.plan.n--;if(rc.plan.n===Math.round(.225/DT))rc.sw=0;if(rc.plan.n<=0){rc.plan=null;BL.bn=0;BL.side=0;pukul(rc,false);if(PD.cnt>4+Math.random()*10&&Math.random()<.25){/* kadang pukulan berikutnya tak terkejar: biarkan rencana kosong */PD.recv.plan=null;PD.cnt=0}}}}}
      ball.position.set(cx+BL.x,BL.y,BL.z);ball.rotation.x+=dt*8;
      for(const p of P){if(PD.st==='reli'&&p!==PD.recv&&p.sw<0){p.tx=Math.max(-HW+.3,Math.min(HW-.3,BL.x*.35));p.tz=p.s*d*.33}gerak(p,dt)}
      if(PD.st==='mati'){PD.t-=dt;if(PD.t<=0){ball.visible=false;PD.st='jeda';PD.t=.8}}}};
})();
/* ================= FUTSAL: bubar saat hujan ================= */
function olhFutsalJalur(){return(typeof TRB_EXIT!=='undefined'&&TRB_EXIT.length)?TRB_EXIT.map(p=>p.slice()):null}
{const ss0=stepSport;stepSport=function(dt){const F=OLH.fh,ft=named['Lapangan Futsal'];
  try{if(OLH.pd&&OLH.pd.step)OLH.pd.step(Math.min(.1,dt))}catch(e){if(!OLH.err1){OLH.err1=1;console.warn('padel',e)}}
  if(!ft||!FUT.pl.length)return ss0.apply(this,arguments);
  try{const turnamen=typeof TURN!=='undefined'&&TURN,pl=FUT.pl;
    if(F.st==='main'){if(olhHujan()&&!turnamen&&pl.every(p=>p.visible&&p.parent===world)){const J=olhFutsalJalur();if(J){F.st='pergi';F.n=pl.length;if(FUT.ball)FUT.ball.visible=false;
          bubble(pl[6],pick(['Hujan! Bubar, bubar!','Lanjut besok aja, hujan!','Neduh dulu, woy!']),1.6,'',1.2);
          pl.forEach((p,i)=>{const U=p.userData;rest(p);wait(Math.random()*1.2,()=>{if(F.st!=='pergi'){F.n--;return}mover(p,[[p.position.x,p.position.z],...J],1.9+Math.random()*.4,0,()=>{p.visible=false;F.n--})})});return}}
      return ss0.apply(this,arguments)}
    if(FUT.ball)FUT.ball.visible=false;
    if(F.st==='pergi'){if(F.n<=0){F.st='kosong';F.t=0}return}
    if(F.st==='kosong'){if(olhHujan()){F.t=0;return}F.t+=dt;if(F.t>6){const J=olhFutsalJalur().reverse();F.st='datang';F.n=pl.length;
        pl.forEach((p,i)=>{const U=p.userData,H=LW(ft,U.home[0],U.home[1]);wait(i*.35,()=>{p.position.set(J[0][0],.04,J[0][1]);p.visible=true;mover(p,[...J,H],1.5+Math.random()*.3,0,()=>{p.position.y=.1;U.lp=U.home.slice();U.v=[0,0];F.n--})})})}return}
    if(F.st==='datang'){if(F.n<=0){F.st='main';FUT.pause=1.2;FUT.bp[0]=FUT.bp[1]=0;FUT.bv[0]=FUT.bv[1]=0;if(FUT.ball)FUT.ball.visible=true}return}
  }catch(e){if(!OLH.err2){OLH.err2=1;console.warn('futsal hujan',e)}F.st='main';return ss0.apply(this,arguments)}}}
