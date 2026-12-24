/* batch4: bersihkan rumput liar (instanced) & pohon di dalam suatu persegi */
function clearArea(Rr){const mt=new THREE.Matrix4(),v=new THREE.Vector3(),Z=new THREE.Matrix4().makeScale(0,0,0);if(typeof GRASS!=='undefined')for(const k of['tufts','ferns','flowers']){const im=GRASS[k];if(!im)continue;let ch=0;for(let i=0;i<im.count;i++){im.getMatrixAt(i,mt);v.setFromMatrixPosition(mt);if(dRect(Rr,v.x,v.z)<.12){im.setMatrixAt(i,Z);ch=1}}if(ch)im.instanceMatrix.needsUpdate=true}
  /* batch7: pohon dihapus lewat registri TREES lalu chunk dibangun ulang (chunk sudah di-merge, anaknya bukan pohon satuan lagi) */
  const ks=new Set();for(const r of TREES)if(!r.dead&&dRect(Rr,r.x,r.z)<.6){r.dead=1;r.sys=1;ks.add(r.k)}ks.forEach(treeChunk)}
/* ---------- tambahan batch 2: parkir motor warga, ayam & angsa di TPU, dsb ---------- */
/* parkir motor di samping Rumah Warga 12, tempat motor warga yang tinggal di situ */
try{(function(){const h=B.find(b=>b.name==='Rumah Warga 12');if(!h)return;let pw=1.5,pd=2.3;
  /* diperbesar sampai menutup lahan hijau di sampingnya (berhenti sebelum jalan / bangunan lain) */
  const okR=(sx,w,d,oz)=>{if(oz-d/2<-h.d/2-1.2)return null;/* boleh melewati garis belakang rumah maks 1,2 (mengisi lahan kosong), sisanya tetap jalan masuk gang perumahan */const p=LW(h,sx*(h.w/2+.1+w/2),oz),Rr=mkRect(p[0],p[1],w,d,h.ry||0);return B.every(o=>o===h||!o.R||o.kind==='park'||!overlap(Rr,mkRect(o.x,o.z,o.w,o.d,o.ry||0)))&&corners(Rr).every(c=>gd(RG,c[0],c[1],3)>=1.95&&okPt(c[0],c[1],false,0))?p:null};
  const grow=sx=>{if(!okR(sx,1.5,2.3,0))return null;let w=1.5,d=2.3,oz=0;while(w<6&&okR(sx,w+.1,d,oz))w+=.1;for(let k=0;k<30;k++){let g2=0;if(okR(sx,w,d+.1,oz+.05)){d+=.1;oz+=.05;g2=1}if(okR(sx,w,d+.1,oz-.05)){d+=.1;oz-=.05;g2=1}if(!g2)break}return{w,d,oz}};
  let sx=1,G=grow(1),G2=grow(-1);if(!G||(G2&&G2.w*G2.d>G.w*G.d)){sx=-1;G=G2}if(!G){sx=1;G={w:1.5,d:2.3,oz:0}}pw=G.w;pd=G.d;const p=LW(h,sx*(h.w/2+.1+pw/2),G.oz);
  const g=new THREE.Group();g.position.set(p[0],.02,p[1]);g.rotation.y=h.ry||0;world.add(g);
  /* batch4: rumput liar tidak menembus lantai parkir; pohon di depan rumah & di lahan parkir dibuang */clearArea(mkRect(p[0],p[1],pw+.5,pd+.5,h.ry||0));{const q=LW(h,0,h.d/2+1.6);clearArea(mkRect(q[0],q[1],h.w+1.6,3.2,h.ry||0))}
  box(g,pw,.05,pd,'#8d8678',0,0,0,{edge:false,cs:false});for(let i=0;i<=Math.round(pd/.7);i++)box(g,pw*.9,.01,.035,'#f6f4ef',0,.055,-pd/2+.15+i*(pd-.3)/Math.round(pd/.7),{edge:false,cs:false});
  box(g,.05,1.5,.05,'#6d5a48',sx*-.0+pw/2-.05,0,-pd/2+.05,{edge:false});box(g,.05,1.5,.05,'#6d5a48',pw/2-.05,0,pd/2-.05,{edge:false});box(g,.05,1.5,.05,'#6d5a48',-pw/2+.05,0,-pd/2+.05,{edge:false});box(g,.05,1.5,.05,'#6d5a48',-pw/2+.05,0,pd/2-.05,{edge:false});
  box(g,pw+.2,.05,pd+.2,'#8a8f94',0,1.5,0,{edge:false});
  const nm=Math.max(3,Math.floor((pd-.3)/.7))*Math.max(1,Math.floor(pw/1.2));for(let i=0;i<nm;i++){const cols=Math.max(1,Math.floor(pw/1.2)),rows=Math.ceil(nm/cols),ci=i%cols,ri=Math.floor(i/cols);if(i%5===3)continue;const m=parkedMotor();m.position.set(-pw/2+(ci+.5)*pw/cols,.05,-pd/2+.4+ri*(pd-.8)/Math.max(1,rows-1));m.rotation.y=Math.PI/2*(sx>0?1:-1);m.scale.setScalar(.95);g.add(m)}
  h.motorPark=g})()}catch(e){console.error(e)}

/* ayam (3-4) & angsa (2) mondar-mandir di tanah kiri-kanan TPU Kampung Bawah, sesekali masuk TPU dengan melompati tembok (pose lompat: 69-unggas-lompat) */
function goose(){const g=new THREE.Group(),W='#f6f4ef',OR='#e8902c';const bd=add(SPH(.17,10),W,g,0,.26,0,{edge:false});bd.scale.set(.95,.8,1.35);
  const tl=add(new THREE.ConeGeometry(.08,.16,6),W,g,0,.32,-.24,{rx:-1.9,edge:false});for(const s of[-1,1]){const wg=add(SPH(.1,8),'#e9e4d8',g,s*.13,.3,-.02,{edge:false});wg.scale.set(.35,.6,1.2)}
  const nk=new THREE.Group();nk.position.set(0,.34,.17);g.add(nk);add(CYL(.035,.045,.32,6),W,nk,0,.15,0,{rx:.25,edge:false});
  const hd=new THREE.Group();hd.position.set(0,.32,.05);nk.add(hd);add(SPH(.06,8),W,hd,0,0,0,{edge:false});add(new THREE.ConeGeometry(.03,.1,6),OR,hd,0,-.01,.08,{rx:1.57,edge:false});
  for(const s of[-1,1])box(hd,.012,.012,.012,'#1d1b1a',s*.045,.015,.02,{edge:false,cs:false});
  const legs=[];for(const s of[-1,1]){const l=box(g,.025,.12,.025,OR,s*.06,0,0,{edge:false,cs:false});box(g,.07,.01,.08,OR,s*.06,0,.03,{edge:false,cs:false});legs.push(l)}
  g.userData.head=nk;g.userData.legs=legs;g.userData.angsa=1;/* 58-hewan-glb: model angsa.glb */world.add(g);return g}
try{(function(){const tp=named['TPU Kampung Bawah']||B.find(b=>b.kind==='tpu');if(!tp||typeof kdChicken!=='function')return;const F=[];
  const pkD=named['Parkiran Sawah Pak Darto'],inPk=(pk,avoid)=>{for(let k=0;k<12;k++){const lx=(Math.random()-.5)*(pk.w-.8),lz=(Math.random()-.5)*(pk.d-.8);if(avoid&&avoid(lx,lz))continue;return LW(pk,lx,lz)}return LW(pk,0,0)};
  /* 45% di sekitar TPU, 25% di dalam TPU (masuk/keluar dengan melompati tembok, 68-tpu-makam), 30% jalan-jalan ke parkiran sawah Pak Darto (menghindari truk) */
  const luar=()=>{if(pkD&&Math.random()<.4)return inPk(pkD,(lx,lz)=>Math.abs(lx-1.15)<.95&&Math.abs(lz-(-pkD.d/2+2.3))<2.2);const sd=Math.random()<.5?-1:1;return LW(tp,sd*(tp.w/2+.5+Math.random()*1.6),(Math.random()-.5)*(tp.d-.6))};
  const dlm=()=>{const W=tp.tpuW,hw=(W?W.hw:tp.w/2)-.55,hd=(W?W.hd:tp.d/2)-.55,r=Math.random();let lx,lz;
    if(r<.45){lx=(Math.random()-.5)*.45;lz=(Math.random()*2-1)*hd}else if(r<.75){lx=(Math.random()*2-1)*hw;lz=(W?W.cz:.86)+(Math.random()-.5)*.2}else{lx=(Math.random()*2-1)*hw;lz=(Math.random()*2-1)*hd}return LW(tp,lx,lz)};
  const zone=()=>tp.tpuW&&Math.random()<.25?dlm():luar();
  const toL=(x,z)=>{const f=tp.ry||0,c=Math.cos(f),s=Math.sin(f),dx=x-tp.x,dz=z-tp.z;return[c*dx-s*dz,s*dx+c*dz]};
  const dalam=(x,z)=>{const W=tp.tpuW;if(!W)return false;const q=toL(x,z);return Math.abs(q[0])<W.hw&&Math.abs(q[1])<W.hd};
  /* titik lompat: di tembok terdekat dari sisi luar, tepat di tengah antara dua tiang (tidak di gapura); A = berdiri sebelum lompat, L = mendarat */
  const lintas=(px,pz,qx,qz,masuk)=>{const W=tp.tpuW,a=toL(px,pz),b2=toL(qx,qz),O=masuk?a:b2,I=masuk?b2:a,ex=Math.abs(O[0])-W.hw,ez=Math.abs(O[1])-W.hd;
    const sisiX=ex>ez,sg=Math.sign(sisiX?O[0]:O[1])||1;let t=sisiX?(O[1]+I[1])/2:(O[0]+I[0])/2,t0,t1;
    if(sisiX){t0=-W.hd;t1=W.hd}else if(sg>0){/* tembok depan terbelah gapura */if(t<0){t0=-W.hw;t1=-W.gp}else{t0=W.gp;t1=W.hw}}else{t0=-W.hw;t1=W.hw}
    const L=t1-t0,n=Math.max(1,Math.round(L/1.3)),st=L/n,k=Math.max(0,Math.min(n-1,Math.floor((t-t0)/st)));t=t0+(k+.5)*st;
    const wl=(o)=>sisiX?[sg*(W.hw+o),t]:[t,sg*(W.hd+o)],A=masuk?wl(.36):wl(-.36),Lp=masuk?wl(-.36):wl(.36);return{A:LW(tp,A[0],A[1]),L:LW(tp,Lp[0],Lp[1])}};
  const n=3+(Math.random()<.5?1:0);for(let i=0;i<n;i++){const o=kdChicken(rpk(['#f6f4ef','#8a5a35','#c26a2e','#2b2420'])),p=luar();o.position.set(p[0],.02,p[1]);F.push({o,tgt:luar(),wait:Math.random()*2,sp:.5,peck:1})}
  for(let i=0;i<2;i++){const o=goose(),p=luar();o.position.set(p[0],.02,p[1]);F.push({o,tgt:luar(),wait:Math.random()*3,sp:.32,peck:0})}
  /* apakah garis lurus a→b (keduanya di luar) memotong area TPU (tembok + tebal) */
  const potong=(a,b2)=>{const W=tp.tpuW,P=toL(a[0],a[1]),Q=toL(b2[0],b2[1]),dx=Q[0]-P[0],dz=Q[1]-P[1],hx=W.hw+.25,hz=W.hd+.25;let t0=0,t1=1;
    for(const[p,q]of[[-dx,P[0]+hx],[dx,hx-P[0]],[-dz,P[1]+hz],[dz,hz-P[1]]]){if(Math.abs(p)<1e-9){if(q<0)return false;continue}const r=q/p;if(p<0){if(r>t1)return false;if(r>t0)t0=r}else{if(r<t0)return false;if(r<t1)t1=r}}return t1>t0};
  /* rute: daftar lompatan berurutan (masuk dan/atau keluar); tidak pernah menembus tembok */
  const tuju=(c,t)=>{const o=c.o,P=[o.position.x,o.position.z];c.tgt=t;c.vias=[];c.via=null;c.rencana=!!tp.tpuW;if(!tp.tpuW)return;
    const a=dalam(P[0],P[1]),b2=dalam(t[0],t[1]),C=[tp.x,tp.z];
    if(a&&!b2)c.vias.push(lintas(P[0],P[1],t[0],t[1],false));
    else if(!a&&b2)c.vias.push(lintas(P[0],P[1],t[0],t[1],true));
    else if(!a&&!b2&&potong(P,t)){if(Math.random()<.5){/* lewat dalam: lompat masuk lalu lompat keluar di sisi seberang */c.vias.push(lintas(P[0],P[1],C[0],C[1],true),lintas(C[0],C[1],t[0],t[1],false))}
      else{/* atau batal menyeberang: pilih tujuan lain di sisi yang sama */c.tgt=LW(tp,Math.sign(toL(P[0],P[1])[0]||1)*(tp.tpuW.hw+.6+Math.random()*1.4),(Math.random()-.5)*(tp.d-.6));
        if(potong(P,c.tgt))c.vias.push(lintas(P[0],P[1],C[0],C[1],true),lintas(C[0],C[1],c.tgt[0],c.tgt[1],false))}}
    c.vias.forEach(v=>v.st='dekat');c.via=c.vias.shift()||null};
  let lt=T;tween(1e12,()=>{const dt=Math.min(.1,Math.max(0,T-lt));lt=T;for(const c of F){const o=c.o,h=o.userData.head;
    /* lompat tembok: ancang-ancang (merunduk menatap tembok) → melayang melengkung sambil mengepak → mendarat (badan mengempis) */
    if(!c.rencana&&tp.tpuW&&!c.jmp)tuju(c,c.tgt);
    if(c.jmp){const J=c.jmp,goo=!c.peck,TA=goo?.45:.32,TU=goo?.78:.56,TM=goo?.3:.24,HJ=goo?.5:.46;J.t+=dt;const V=c.via;
      if(J.f==='ancang'){const u=Math.min(1,J.t/TA);o.userData.lompat={f:'ancang',u};if(u>=1){J.f='udara';J.t=0}}
      else if(J.f==='udara'){const u=Math.min(1,J.t/TU),e=u;o.position.x=V.A[0]+(V.L[0]-V.A[0])*e;o.position.z=V.A[1]+(V.L[1]-V.A[1])*e;o.position.y=.02+HJ*4*u*(1-u);o.userData.lompat={f:'udara',u,t:J.t};if(u>=1){J.f='mendarat';J.t=0;o.position.y=.02}}
      else{const u=Math.min(1,J.t/TM);o.userData.lompat={f:'mendarat',u};if(u>=1){c.jmp=null;c.via=c.vias&&c.vias.shift()||null;o.userData.lompat=null;c.wait=Math.random()<.4?.6+Math.random():0}}
      if(o.userData.legs&&J.f==='udara')o.userData.legs.forEach(l=>l.rotation.x=-.9);continue}
    if(c.wait>0){c.wait-=dt;if(h){if(c.peck){h.position.y=.3-(Math.sin(T*14)>.3?.1:0);h.rotation.x=Math.sin(T*14)>.3?.8:0}else h.rotation.x=Math.sin(T*2+o.id||0)*.25}continue}
    const V=c.via,G=V&&V.st==='dekat'?V.A:c.tgt;const dx=G[0]-o.position.x,dz=G[1]-o.position.z,d=Math.hypot(dx,dz);
    if(d<.08){if(V&&V.st==='dekat'){V.st='lompat';c.jmp={f:'ancang',t:0};o.rotation.y=Math.atan2(V.L[0]-V.A[0],V.L[1]-V.A[1]);o.position.y=.02;continue}
      c.wait=1.5+Math.random()*3.5;tuju(c,zone());continue}
    const s=Math.min(d,c.sp*dt);o.position.x+=dx/d*s;o.position.z+=dz/d*s;o.rotation.y=Math.atan2(dx,dz);o.position.y=.02+Math.abs(Math.sin(T*(c.peck?16:9)))*.02;
    if(o.userData.legs)o.userData.legs.forEach((l,k)=>l.rotation.x=Math.sin(T*9+k*3.14)*.5);if(h&&c.peck){h.rotation.x=0;h.position.y=.3+Math.sin(T*16)*.015}}})})()}catch(e){console.error(e)}

/* parkir motor depan kost: motor asli (skuter/bebek), berjajar rapi menghadap gedung */
try{B.filter(b=>b.kind==='kost'&&b.kostPark&&b.g).forEach(b=>b.kostPark.forEach(([x,z],i)=>{if(i%4===2&&Math.random()<.5)return;const m=parkedMotor();m.position.set(x,-.07,z);m.rotation.y=Math.PI/2*(i%2?1:-1)*0+(Math.random()-.5)*.1;m.scale.setScalar(.82);b.g.add(m)}))}catch(e){console.error(e)}

/* batch 3: panggung kayu Pos Polisi Pelabuhan di pinggir dermaga */
try{(function(){const pp=B.find(b=>b.name==='Pos Polisi Pelabuhan');if(!pp||!pp.deck)return;const[x,z,w,d]=pp.deck,g=new THREE.Group();g.position.set(x,0,z);world.add(g);
  const dk=box(g,w,.35,d,'#9b6b43',0,.05,0);for(let i=0;i<5;i++)box(g,.02,.012,d,'#6d4a2f',-w/2+.2+i*(w-.4)/4,.4,0,{edge:false,cs:false});
  for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]])add(CYL(.08,.1,1,6),'#4a3b30',g,sx*(w/2-.12),-.2,sz*(d/2-.12),{edge:false});
  for(const sx of[-1,1])box(g,.06,.06,d,'#7a5236',sx*(w/2-.03),.62,0,{edge:false});box(g,w,.06,.06,'#7a5236',0,.62,d/2-.03,{edge:false});
  for(const[sx,sz]of[[-1,1],[1,1],[-1,0],[1,0]])box(g,.06,.26,.06,'#6d4a2f',sx*(w/2-.03),.4,sz*(d/2-.03),{edge:false})})()}catch(e){console.error(e)}

/* ---------- batch 3: properti yang dirampok tutup 3x24 jam, dikelilingi garis polisi ---------- */
const ROBH=3*DAYLEN;
function isClosed(b){return!!(b&&b.closedUntil&&clk<b.closedUntil)}
function policeTape(b){if(b.tapeG||!b.g)return;const g=new THREE.Group(),w=b.w+1.3,d=b.d+1.3;g.position.set(b.x,.02,b.z);g.rotation.y=b.ry||0;world.add(g);
  const P=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]];P.forEach(([x,z])=>{add(CYL(.035,.04,.95,6),'#f08a24',g,x,.47,z,{edge:false});box(g,.09,.08,.09,'#f6f4ef',x,.6,z,{edge:false,cs:false})});
  for(let i=0;i<4;i++){const[a0,a1]=[P[i],P[(i+1)%4]],L=Math.hypot(a1[0]-a0[0],a1[1]-a0[1]),ry=Math.atan2(a1[0]-a0[0],a1[1]-a0[1]),mx=(a0[0]+a1[0])/2,mz=(a0[1]+a1[1])/2;
    const n=Math.max(2,Math.round(L/.35));for(let k=0;k<n;k++){const t=(k+.5)/n-.5;box(g,.012,.07,L/n+.002,k%2?'#2b2420':'#f2d01e',mx+Math.sin(ry)*t*L,.78,mz+Math.cos(ry)*t*L,{ry,edge:false,cs:false})}}
  b.tapeG=g}
function closeRobbed(b){if(!b)return;b.closedUntil=clk+ROBH;policeTape(b);
  for(const V of VIS)if(V.b===b){(V.ppl||[]).forEach(q=>{if(q&&q.p&&q.p.parent)q.p.parent.remove(q.p)});V.ppl=[]}
  log(b.name+' ditutup polisi selama 3x24 jam. Garis polisi dipasang, tidak ada yang boleh masuk.','hot')}
function reopenRobbed(){for(const b of B){if(!b.closedUntil)continue;if(clk>=b.closedUntil){b.closedUntil=0;if(b.tapeG){world.remove(b.tapeG);b.tapeG=null}log(b.name+' kembali beroperasi. Garis polisi sudah dilepas.')}else if(!b.tapeG)policeTape(b)}}
{const _sv=stepVis;stepVis=function(dt){const hold=[];for(let i=VIS.length-1;i>=0;i--)if(isClosed(VIS[i].b)){hold.push([i,VIS[i]]);VIS.splice(i,1)}try{_sv(dt)}finally{for(let k=hold.length-1;k>=0;k--)VIS.splice(hold[k][0],0,hold[k][1])}
  for(const V of VIS)if(V.tick&&!V._tk){V._tk=V.tick;V.tick=function(t){if(isClosed(V.b))return;return V._tk.call(this,t)}}
  if((reopenRobbed.t=(reopenRobbed.t||0)-dt)<=0){reopenRobbed.t=2;reopenRobbed()}}}
{const _di=dailyInc;dailyInc=function(){let v=_di();try{owned().forEach(b=>{if(isClosed(b))v-=(b.inc||.45)*(b.split||1)})}catch(e){}return v}}
{const _ab=applyB;applyB=function(a,b){if(a&&b&&isClosed(b)){log(b.name+' sedang ditutup polisi (garis polisi) sampai Day '+(1+Math.floor((b.closedUntil+MIDOFF)/DAYLEN))+'.','hot');return false}
  const ok=_ab(a,b);if(ok!==false&&a&&b&&/Rampok|Bobol/.test(a.l))closeRobbed(b);return ok}}

/* ---------- batch 3: penyewa ban & tikar beneran memakainya: berenang pakai ban di laut, berjemur di atas tikar ---------- */
try{(function(){const sb=B.find(b=>b.name==='Sewa Ban & Tikar');if(!sb)return;
  const gY=o=>{if(o<1.7)return .2;const P=[[1.7,-.02],[4.5,-.03],[7.6,-.12],[10.5,-.5],[14,-1.05]];for(let i=1;i<P.length;i++)if(o<P[i][0])return P[i-1][1]+(P[i][1]-P[i-1][1])*(o-P[i-1][0])/(P[i][0]-P[i-1][0]);return-1.05};
  const water=()=>-.32+(typeof TIDE!=='undefined'?TIDE:0),okZ=z=>Math.abs(z-24)>3.2&&z>-6&&z<60;
  const freeAt=(x,z,r)=>B.every(o=>!o.R||Math.hypot(o.x-x,o.z-z)>Math.max(o.w,o.d)/2+r);
  /* PTI: kawasan pantai (z -3..22, 108) sudah terbangun → lewat gapura & jalan papan, bukan menembus warung */
  const PTI=window.PTI=window.PTI||{};Object.assign(PTI,{jl:new Set(),on:z=>z>-3&&z<22.5,tikar:()=>Math.random()<.65?[54.3,Math.random()<.5?.4:2.2]:(z=>[coastX(z)+4.6+Math.random()*2.2,z])(27.4+Math.random()*5),renang:()=>7.2+Math.random()*8.5,
    jalur:(F,x,z,k)=>!PTI.on(z)?null:k==='m'?[F,[50.55,F[1]-.4],[50.55,4.85],[53.95,4.85],[54.1,3.6],[x-.9,z+.8]]:[F,[50.55,F[1]-.4],[50.55,4.85],[53.95,4.85],[54.05,6.05],[54.05,7.2],[55.7,7.2],[x,z]]});
  const pickZ=()=>{for(let k=0;k<30;k++){const z=sb.z+(Math.random()-.5)*26;if(okZ(z))return z}return sb.z+6};
  const MATC=['#e8692c','#2f8fc4','#e3b23c','#c2412f','#3f8a5e','#d878c8'],TUBC=['#ff5a3c','#ffd23f','#3fb8ff','#ff7ac8','#7ddc5a'];
  const BEACH={mat:[],tube:[]};
  function goer(){const p=person({type:.7});const F=frontOf(sb,0,.6);p.position.set(F[0],.04,F[1]);world.add(p);PTI.jl.add(p);return[p,F]}
  function matGoer(){let x,z;for(let k=0;k<20;k++){[x,z]=PTI.tikar();if((PTI.on(z)||freeAt(x,z,1.2))&&BEACH.mat.every(q=>Math.hypot(q.x-x,q.z-z)>1.6))break}
    const[p,F]=goer(),q={p,x,z};BEACH.mat.push(q);const J=PTI.jalur(F,x+.9,z,'m')||[F,[coastX(z)+2.2,z],[x+.9,z]];mover(p,J,1.1,0,()=>{const y=gY(x-coastX(z)),m=new THREE.Group();m.position.set(x,y+.01,z);m.rotation.y=Math.random()*.4-.2;world.add(m);q.m=m;
      box(m,.75,.02,1.45,rp(MATC),0,0,0,{edge:false,cs:false});for(let i=0;i<3;i++)box(m,.76,.022,.08,'#f6f4ef',0,.001,-.5+i*.5,{edge:false,cs:false});
      if(Math.random()<.5){add(CYL(.02,.02,1.3,5),'#f6f4ef',m,.45,.65,-.55,{edge:false});add(new THREE.ConeGeometry(.6,.3,8),rp(MATC),m,.45,1.35,-.55,{edge:false})}
      p.rotation.order='YXZ';p.rotation.set(-Math.PI/2,m.rotation.y,0);p.position.set(x,y+.1,z+.55);const L=p.userData.limbs;if(L){L.aL.rotation.x=L.aR.rotation.x=-2.6}
      bubble(p,rp(['Panasnya pas!','Berjemur dulu ah','Anginnya enak','Tidur siang di pantai']),1.6,'',.6);
      wait(45+Math.random()*60,()=>{p.rotation.set(0,0,0);rest&&rest(p);const K=J.slice().reverse();p.position.set(K[0][0],.04,K[0][1]);world.remove(m);mover(p,K,1.1,0,()=>{world.remove(p);BEACH.mat.splice(BEACH.mat.indexOf(q),1)})})})}
  function tubeGoer(){const z=PTI.renang(),x0=coastX(z)+8,[p,F]=goer(),q={p};BEACH.tube.push(q);const tc=rp(TUBC);
    mover(p,PTI.jalur(F,x0,z,'b')||[F,[coastX(z)+2.2,z],[x0,z]],1.1,0,()=>{const g=new THREE.Group();world.add(g);q.g=g;const tor=new THREE.Mesh(new THREE.TorusGeometry(.32,.12,8,16),MP(tc));tor.rotation.x=Math.PI/2;g.add(tor);
      for(let i=0;i<4;i++){const s2=new THREE.Mesh(new THREE.TorusGeometry(.32,.125,6,3,.35),MP('#f6f4ef'));s2.rotation.set(Math.PI/2,0,i*Math.PI/2);g.add(s2)}
      g.add(p);p.position.set(0,-.38,0);p.rotation.set(0,0,0);sitDown(p);const L=p.userData.limbs;
      let gx=x0+3+Math.random()*3,gz=z,el=0;const dur=60+Math.random()*70,ph=Math.random()*6,out=[x0,z];g.position.set(x0,water(),z);
      tween(dur,()=>{el+=1/60;const P=g.position;if(Math.hypot(gx-P.x,gz-P.z)<.3){gz=z+(Math.random()-.5)*5;if(!okZ(gz))gz=z;gx=coastX(gz)+10.5+Math.random()*4.5}
        const dx=gx-P.x,dz=gz-P.z,d=Math.hypot(dx,dz)||1;P.x+=dx/d*.35/60;P.z+=dz/d*.35/60;P.y=water()+Math.sin(T*1.8+ph)*.04;g.rotation.y+=.002;tor.rotation.z=Math.sin(T*1.3+ph)*.06;
        if(L){L.aL.rotation.x=-.9+Math.sin(T*3+ph)*.5;L.aR.rotation.x=-.9-Math.sin(T*3+ph)*.5}if(Math.random()<.004&&typeof splash==='function')splash(P.x,P.z,.5)},
        ()=>{const P=g.position,to=[coastX(P.z)+8,P.z];tween(6,k=>{P.x+=(to[0]-P.x)*.02;P.z+=(to[1]-P.z)*.02},()=>{g.remove(p);world.remove(g);rest&&rest(p);p.position.set(P.x,.04,P.z);world.add(p);
          mover(p,(PTI.jalur(F,P.x,P.z,'b')||[F,[coastX(P.z)+2.2,P.z],[P.x,P.z]]).reverse(),1.1,0,()=>{world.remove(p);BEACH.tube.splice(BEACH.tube.indexOf(q),1)})})})})}
  let tm=6;VIS.push({b:sb,c:{every:[1,1],max:0},t:1e9,ppl:[],tick(dt){if(!S.role)return;tm-=dt;if(tm>0)return;tm=8+Math.random()*10;const day=HOUR>=7.5&&HOUR<17.5&&!(RAIN.on&&RAIN.k>.3);if(!day)return;
    if(BEACH.mat.length<3&&Math.random()<.6)matGoer();else if(BEACH.tube.length<3)tubeGoer()}})})()}catch(e){console.error(e)}

/* ---------- batch 3: bola futsal disembunyikan kalau lapangan kosong / sedang sesi foto ---------- */
{const _ss=stepSport;stepSport=function(dt){const r=_ss(dt);try{if(FUT.ball){const on=(FUT.pl||[]).some(p=>p.visible&&p.parent);FUT.ball.visible=on}}catch(e){}return r}}

/* ---------- batch 3: Turnamen Mancing hanya jam 07.00-12.00; diputuskan di luar jam itu = digelar besok pagi jam 07.00 ---------- */
try{if(POL.festNelayan){const P0=POL.festNelayan,g0=P0.go,c0=P0.can,okH=()=>HOUR>=7&&HOUR<11.5;
  P0.can=function(){if(S.festPend)return'Sudah dijadwalkan, besok jam 07.00';return c0.apply(this,arguments)};
  P0.go=function(){if(okH())return g0.apply(this,arguments);S.festPend=1;try{again('festNelayan',10)}catch(e){}
    log('Turnamen Mancing hanya digelar pagi, jam 07.00 sampai 12.00. Acara dijadwalkan '+(HOUR<7?'pagi ini':'besok pagi')+' jam 07.00.','ok');toast('🎣','Turnamen Mancing dijadwalkan','Turnamen digelar '+(HOUR<7?'pagi ini':'besok pagi')+' jam 07.00.')};
  let ft=3;VIS.push({b:{},c:{every:[1,1],max:0},t:1e9,ppl:[],tick(dt){if(!S.role||!S.festPend)return;ft-=dt;if(ft>0)return;ft=3;if(okH()&&!FN){S.festPend=0;festNelayan()}}})}}catch(e){console.error(e)}

/* ---------- batch 3: efek hujan di genteng: cipratan & riak kecil di atap bangunan sekitar kamera ---------- */
try{(function(){const N=70,pool=[],rc=new THREE.Raycaster(),DN=new THREE.Vector3(0,-1,0),nm=new THREE.Matrix3(),up=new THREE.Vector3(0,0,1),tmp=new THREE.Vector3();
  const G=new THREE.RingGeometry(.03,.07,10);for(let i=0;i<N;i++){const m=new THREE.Mesh(G,new THREE.MeshBasicMaterial({color:0xe8f2f8,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));m.visible=false;m.raycast=()=>{};m.renderOrder=3;world.add(m);pool.push({m,t:1,life:.4})}
  let cand=[],ct=0,pi=0;const SKIP=new Set(['park','sawah','ladang','parkir','futsal','padel','tpu','galian','kuliner','lapak','pkl','billboard','puing']);
  VIS.push({b:{},c:{every:[1,1],max:0},t:1e9,ppl:[],tick(dt){const k=(typeof RAIN!=='undefined'&&RAIN.on)?RAIN.k:0;
    for(const q of pool){if(!q.m.visible)continue;q.t+=dt;const u=q.t/q.life;if(u>=1){q.m.visible=false;continue}const sc=1+u*2.2;q.m.scale.set(sc,sc,sc);q.m.material.opacity=.75*(1-u)}
    if(k<.2)return;ct-=dt;if(ct<=0){ct=1.5;const c=cam.t;cand=B.filter(b=>b.g&&b.g.parent&&!SKIP.has(b.kind)&&Math.abs(b.x-c.x)<26&&Math.abs(b.z-c.z)<26)}if(!cand.length)return;
    const n=Math.min(6,Math.ceil(k*7));for(let i=0;i<n;i++){const b=cand[Math.floor(Math.random()*cand.length)],f=b.ry||0,lx=(Math.random()-.5)*b.w,lz=(Math.random()-.5)*b.d,x=b.x+Math.cos(f)*lx+Math.sin(f)*lz,z=b.z-Math.sin(f)*lx+Math.cos(f)*lz;
      rc.set(tmp.set(x,(b.top||4)+3,z),DN);const hit=rc.intersectObject(b.g,true)[0];if(!hit||hit.point.y<.6)continue;const q=pool[pi=(pi+1)%N];
      q.m.position.copy(hit.point);if(hit.face){nm.getNormalMatrix(hit.object.matrixWorld);const nv=hit.face.normal.clone().applyMatrix3(nm).normalize();q.m.quaternion.setFromUnitVectors(up,nv);q.m.position.addScaledVector(nv,.015)}else q.m.rotation.set(-Math.PI/2,0,0);
      q.t=0;q.life=.3+Math.random()*.25;q.m.visible=true;q.m.scale.setScalar(1);q.m.material.opacity=.75}}})})()}catch(e){console.error(e)}

/* ---------- batch 3: modal awal Mafia & Aparat Rp 0. Aparat memakai Dana Operasional Negara, ditambah dari pusat tiap 10x24 jam ---------- */
const DANA_PUSAT=25;
{const _sr=setRole;setRole=function(r){const out=_sr.apply(this,arguments);if(r==='mafia'){S.wallet=0;S.bank=0}
  if(r==='aparat'){S.wallet=0;S.bank=0;S.danaNeg=DANA_PUSAT;S.danaNext=(S.cal||1)+10;log('Dana operasional negara '+jt(DANA_PUSAT)+' diterima dari pusat. Dipakai untuk operasi, ditambah lagi tiap 10 hari.','ok')}try{render()}catch(e){}return out}}
{const _ap=apply;apply=function(e={}){if(S.role==='aparat'&&e&&e.w<0&&(S.danaNeg||0)>0){const use=Math.min(-e.w,S.danaNeg);S.danaNeg=Math.round((S.danaNeg-use)*1000)/1000;e=Object.assign({},e,{w:e.w+use})}return _ap(e)}}
{const _af=afford;afford=function(e={},need={}){if(S.role==='aparat'&&e&&e.w<0&&S.wallet+(S.danaNeg||0)>=-e.w)e=Object.assign({},e,{w:0});return _af(e,need)}}
{const _rd=render;render=function(){const r=_rd.apply(this,arguments);try{let c=document.getElementById('chipDN');if(S.role==='aparat'){if(!c){const vb=document.getElementById('vB');if(vb&&vb.parentNode){c=document.createElement('div');c.className='chip';c.id='chipDN';c.title='Dana operasional negara (ditambah pusat tiap 10 hari)';c.innerHTML='<span aria-hidden="true">🏛️</span><b id="vDN"></b>';vb.parentNode.after(c)}}
  if(c){c.style.display='';document.getElementById('vDN').textContent=jt(S.danaNeg||0)}}else if(c)c.style.display='none'}catch(e){}return r}}
VIS.push({b:{},c:{every:[1,1],max:0},t:1e9,ppl:[],tick(){if(S.role!=='aparat'||S.danaNext==null)return;if((S.cal||1)>=S.danaNext){S.danaNeg=(S.danaNeg||0)+DANA_PUSAT;S.danaNext+=10;log('Dana operasional negara '+jt(DANA_PUSAT)+' masuk dari pusat (jatah 10 hari).','ok');toast('🏛️','Dana dari pusat','+'+jt(DANA_PUSAT)+' dana operasional negara.');try{render()}catch(e){}}}});

/* ---------- batch 3: Pemerintah bisa menanggapi postingan sosmed warga ----------
   Pilihan: Klarifikasi resmi, Minta maaf, Janji tindak lanjut, Abaikan, Kerahkan buzzer.
   Hasilnya tergantung nada postingan (marah/netral/memuji), apakah viral, dan sedikit keberuntungan. Ada jeda 1 jam game antar tanggapan. */
try{(function(){const GOV={n:'Pemkot Tanjung Sari',h:'pemkot_tanjungsari',v:1,f:27000,k:'gov',st:.3,c:'#2f6b6e'};
  const cit=()=>{const L=SACC.filter(a=>!a.v&&a.k!=='gosip'&&a.k!=='gov');return L[Math.floor(Math.random()*L.length)]};
  const OPT={
    klar:{l:'Klarifikasi resmi',s:'Jelaskan fakta & data. Ampuh untuk hoaks, bisa dianggap ngeles.',txt:['Terima kasih atas masukannya. Faktanya, program ini masih berjalan sesuai jadwal. Data lengkap ada di situs resmi Pemkot.','Kami luruskan: informasi yang beredar tidak sepenuhnya benar. Penjelasan resmi sudah kami rilis hari ini.'],
      go(p){const ok=Math.random()<(p.sent<-.25?.55:.75);return ok?{appr:.7,heat:-1,msg:'Klarifikasi diterima warga.',re:['Oke, makasih penjelasannya min 👍','Nah gitu dong dijelasin, jadi jelas'],rs:.4}:{appr:-.8,msg:'Klarifikasi dianggap ngeles.',re:['Klarifikasi mulu, kerjanya kapan?','Ngeles aja terus 🙄'],rs:-.6}}},
    maaf:{l:'Minta maaf',s:'Akui kekurangan. Meredam amarah, tapi bisa dinilai lemah.',txt:['Kami mohon maaf atas ketidaknyamanannya. Masukan ini kami catat dan segera kami perbaiki.','Mohon maaf, warga. Ini jadi evaluasi kami. Terima kasih sudah bersuara.'],
      go(p){const ok=Math.random()<.82;return ok?{appr:p.sent<-.25?1.1:.4,heat:-2,msg:'Permintaan maaf meredakan suasana.',re:['Respect min, jarang ada yang mau minta maaf 🙏','Semoga beneran diperbaiki ya'],rs:.5}:{appr:-.4,msg:'Permintaan maaf dinilai cuma basa-basi.',re:['Maaf doang, besok diulang lagi','Template banget jawabannya'],rs:-.5}}},
    janji:{l:'Janji tindak lanjut',s:'Kepuasan naik sekarang. Kalau tidak ditepati, 5 hari lagi bisa jadi bumerang.',txt:['Siap, laporan ini kami teruskan ke dinas terkait. Akan ditindaklanjuti minggu ini.','Terima kasih! Tim kami turun ke lokasi dalam beberapa hari ke depan.'],
      go(p){S.sosJanji=(S.sosJanji||[]);S.sosJanji.push({d:(S.cal||1)+5,h:p.a.h});return{appr:1.2,msg:'Warga menunggu janji ditepati (cek lagi 5 hari).',re:['Ditunggu ya min, jangan cuma janji','Mantap, gercep!'],rs:.3}}},
    abai:{l:'Abaikan',s:'Tidak keluar biaya. Kalau postingannya viral, kepuasan turun.',txt:null,go(p){return p.viral?{appr:-.8,msg:'Postingan viral dibiarkan, warga makin kesal.',re:['Diem aja nih Pemkot? 🤐','Viral pun tetap dicuekin'],rs:-.6}:{appr:0,msg:'Postingan dibiarkan tenggelam.'}}},
    buzzer:{l:'Kerahkan buzzer',s:'Kas −Rp 300 jt. Banjiri komentar positif, tapi bisa ketahuan.',kas:.3,txt:null,
      go(p){if(Math.random()<.28)return{appr:-2,heat:5,msg:'Buzzer ketahuan! Akun-akun bayaran dibongkar warganet.',re:['Akun baru semua yang belain, buzzer nih 😂','#BuzzerPemkot ketahuan lagi'],rs:-.8,tag:'BuzzerPemkot'};
        return{appr:.9,msg:'Kolom komentar dibanjiri dukungan.',re:['Pemkot udah kerja keras kok, sabar ya warga 🇮🇩','Yang protes pasti belum tahu programnya','Dukung terus Pemkot!'],rs:.6,many:1}}}};
  function reply(p,k){const O=OPT[k];if(!O)return;if(S.sosCD&&clk<S.sosCD){toast('⏳','Tunggu dulu','Tim humas masih menyusun tanggapan. Coba lagi sebentar.');return}
    if(O.kas&&S.kas<O.kas){toast('💸','Kas kurang','Kas kota tidak cukup untuk mengerahkan buzzer.');return}if(O.kas)S.kas-=O.kas;
    const r=O.go(p);S.apprMod+=r.appr||0;S.heat=Math.max(0,(S.heat||0)+(r.heat||0));p.gr=O.l;S.sosCD=clk+60;
    let gp=null;if(O.txt)gp=spost(GOV,'@'+p.a.h+' '+O.txt[Math.floor(Math.random()*O.txt.length)],{reply:p.id,sent:.3,heat:.7,about:null});
    if(r.re){const n=r.many?3:1+Math.floor(Math.random()*2);for(let i=0;i<n;i++){const a=cit(),tx=r.re[i%r.re.length];wait(1.5+i*2,()=>spost(a,(gp?'@'+GOV.h+' ':'')+tx+(r.tag&&i===0?' #'+r.tag:''),{reply:(gp||p).id,sent:r.rs,heat:.9,about:'pemerintah',tags:r.tag?[r.tag]:[]}))}}
    log('Sosmed: Pemkot '+(k==='abai'?'mengabaikan':'menanggapi')+' postingan @'+p.a.h+' ('+O.l+'). '+r.msg,(r.appr||0)<0?'hot':'ok');try{render();renderPhone()}catch(e){}}
  function modal(p){const tx=esc(p.txt);showModal('<h2>Tanggapi postingan</h2><p><b>@'+esc(p.a.h)+'</b>'+(p.viral?' <span style="color:#c2412f">🔥 viral</span>':'')+'<br><i>'+tx+'</i></p><div class="opts">'+Object.entries(OPT).map(([k,o])=>'<button class="opt" type="button" data-k="'+k+'"><b>'+o.l+'</b><small>'+o.s+'</small></button>').join('')+'</div><button class="opt" type="button" id="no">Batal</button>',
    ()=>{mbox.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{hideModal();reply(p,b.dataset.k)});$('#no').onclick=hideModal})}
  const pb=document.getElementById('phB');if(pb)pb.addEventListener('click',ev=>{const b=ev.target.closest('[data-rp]');if(!b)return;ev.stopPropagation();const p=SOS.posts.find(q=>q.id===+b.dataset.rp);if(p&&!p.gr&&S.role==='pemerintah')modal(p)});
  VIS.push({b:{},c:{every:[1,1],max:0},t:1e9,ppl:[],tick(){if(!S.sosJanji||!S.sosJanji.length)return;const now=S.cal||1;for(let i=S.sosJanji.length-1;i>=0;i--){const j=S.sosJanji[i];if(now<j.d)continue;S.sosJanji.splice(i,1);
    if(Math.random()<.45){S.apprMod-=1.5;spost(cit(),'Katanya mau ditindaklanjuti minggu ini, mana buktinya? Janji tinggal janji 😤 #JanjiPemkot',{sent:-.7,heat:1.2,about:'pemerintah',tags:['JanjiPemkot']});log('Sosmed: janji Pemkot ke @'+j.h+' ditagih warga. Kepuasan −1,5.','hot')}
    else{S.apprMod+=.5;spost(cit(),'Wah beneran ditindaklanjuti sama Pemkot, makasih! 👏',{sent:.6,heat:1,about:'pemerintah'});log('Sosmed: janji Pemkot ke @'+j.h+' ditepati. Warga mengapresiasi.','ok')}}}})})()}catch(e){console.error(e)}

/* ---------- batch 3: bagian belakang bus, damkar & ambulans dirapikan (pintu belakang, lampu, bemper, pijakan) ---------- */
try{{const NI={edge:false,cs:false},GLS=()=>MP('#2f3b44','kaca');
  const _sb=schoolBus;schoolBus=function(g,c,big){_sb(g,c,big);const L=big?5.2:3.2,W=big?1.25:1.05,H=big?1.25:.95,y0=.28,z=-L/2;
    const dk='#'+new THREE.Color(c).multiplyScalar(.78).getHexString();box(g,W*.5,H*.42,.012,dk,0,y0+H*.08,z-.006,NI);box(g,.012,H*.42,.016,'#1d1b1a',0,y0+H*.08,z-.01,NI);
    box(g,.14,.035,.03,'#d9d6cf',W*.12,y0+H*.3,z-.02,NI);box(g,W*.56,.02,.014,'#1d1b1a',0,y0+H*.5,z-.008,NI);
    for(const sd of[-1,1]){glowBox(g,.07,.2,.02,'#ff3b30',sd*W*.42,y0+H*.35,z-.012);glowBox(g,.07,.07,.02,'#ffb347',sd*W*.42,y0+H*.12,z-.012);box(g,.05,.12,.014,'#f6f4ef',sd*W*.42,y0+H*.56,z-.01,NI)}
    for(let i=0;i<5;i++)box(g,W*.18,.045,.012,i%2?'#e3b23c':'#2b2420',-W*.36+i*W*.18,y0-.06,z-.075,NI)};
  const _am=ambulanceBody;ambulanceBody=function(g){const r=_am(g),z=-1.0;/* batch4: pintu belakang ambulans ditata ulang: palang biru lama dibuang, belahan pintu tidak menembus atap */
    for(let k=g.children.length-1;k>=0;k--){const m=g.children[k];if(m.isMesh&&Math.abs(m.position.z+1.003)<.012&&m.material&&m.material.color&&m.material.color.getHexString()==='2f6bd8')g.remove(m)}
    box(g,.86,.9,.006,'#ecebe6',0,.27,z-.004,NI);box(g,.014,.9,.014,'#8f8e8a',0,.27,z-.01,NI);for(const sd of[-1,1]){box(g,.012,.9,.012,'#b9b7b2',sd*.43,.27,z-.008,NI);
      add(BX(.3,.17,.012),GLS(),g,sd*.21,1.03,z-.01,NI);box(g,.34,.02,.014,'#8f8e8a',sd*.21,.935,z-.012,NI);box(g,.04,.09,.03,'#c9c7c2',sd*.05,.62,z-.022,NI);
      box(g,.15,.045,.012,'#2f6bd8',sd*.21,.78,z-.012,NI);box(g,.045,.15,.012,'#2f6bd8',sd*.21,.73,z-.012,NI)}
    box(g,.86,.022,.012,'#d23b2e',0,.42,z-.011,NI);for(let i=0;i<6;i++)box(g,.12,.06,.012,i%2?'#d23b2e':'#f6f4ef',-.36+i*.144,.33,z-.012,NI);
    box(g,.72,.04,.2,'#8f8e8a',0,.2,z-.12);for(const sd of[-1,1])glowBox(g,.06,.06,.02,'#ffb347',sd*.4,.7,z-.008);return r};
  const _dk=damkarTruck;damkarTruck=function(){const g=_dk(),z=-1.93;box(g,.86,.52,.012,'#b8b7b4',0,.5,z-.006,NI);for(let i=0;i<8;i++)box(g,.82,.008,.016,'#8f8e8a',0,.54+i*.06,z-.01,NI);
    box(g,.2,.03,.03,'#d9d6cf',0,.56,z-.025,NI);for(let i=0;i<7;i++)box(g,.14,.06,.012,i%2?'#ffd23f':'#d22a24',-.42+i*.14,.27,z-.11,NI);box(g,.8,.04,.18,'#8f8e8a',0,.34,z-.14);/* batch4: tangga naik di sisi kanan belakang */for(const sx of[.36,.5])box(g,.025,.75,.025,'#d9d6cf',sx,.38,z-.04,NI);for(let i=0;i<6;i++)box(g,.16,.02,.02,'#d9d6cf',.43,.44+i*.12,z-.04,NI);return g}}}catch(e){console.error(e)}

/* ---------- batch 3: NPC berpayung menggenggam gagang payung: lengan kanan diangkat, payung tetap tegak ---------- */
{const _bb=stepBubs;stepBubs=function(dt){const r=_bb.apply(this,arguments);try{if(window.UMBH)for(const o of UMBH){const u=o.userData.umb,L=o.userData.limbs;if(!u||!L)continue;if(!o.parent){UMBH.delete(o);continue}
  if(u.visible&&!o.userData.wkU){umbPose(o,L,1)}}}catch(e){}return r}}

/* ---------- batch4: konferensi pers penangkapan Bos Mafia → berita Kabar Tanjung → ramai di sosmed ---------- */
{const KR=[{k:'tppu',l:'Pencucian uang',d:'pencucian uang lewat usaha keluarga',tg:'TPPU',cr:.15},{k:'judi',l:'Judi ilegal',d:'jaringan judi ilegal',tg:'JudiIlegal',cr:.25},
  {k:'narko',l:'Peredaran narkoba',d:'peredaran narkoba ke anak muda',tg:'PeredaranNarkoba',cr:.35},{k:'suap',l:'Suap pejabat',d:'menyuap pejabat daerah',tg:'SuapPejabat',cr:-.05},
  {k:'peras',l:'Pemerasan & pungli',d:'pemerasan dan pungutan liar ke pedagang',tg:'PunguliPasar',cr:.3},{k:'diam',l:'Tidak memberi keterangan',d:'',tg:'PolresBungkam',cr:-.45}];
  const POS={tppu:['Akhirnya duit kotornya ketahuan juga 👏','Usut tuntas sampai ke rekening-rekeningnya, Pak Polisi!'],judi:['Semoga lapak judi di gang-gang ikut ditutup','Mantap, judi bikin banyak keluarga hancur'],
    narko:['Ini yang ditunggu! Selamatkan anak-anak kita 🙏','Bandar narkoba memang harus dihukum berat'],suap:['Berani juga polisi bongkar soal suap','Tangkap juga pejabat yang disuap dong'],
    peras:['Pedagang pasar bisa napas lega 🙏','Setoran keamanan tiap minggu akhirnya berhenti?'],diam:['Semoga prosesnya transparan nanti']};
  const NEG=['Paling cuma ganti orang, bisnisnya jalan terus 🙄','Pengalihan isu nggak sih?','Yang ditangkap kroco, yang besar aman-aman aja','Nanti juga keluar lagi, biasa…','Kok baru sekarang? Dari dulu warga udah tahu'];
  const NEU=['Ada yang tahu detail kasusnya?','Nunggu rilis lengkap dari Polres','Rame banget beritanya hari ini'];
  function konpers(bs,r,byMe){const pol='Polres Tanjung Sari',why=r.k==='diam'?'tanpa menjelaskan alasan penangkapan':'atas dugaan '+r.d,head='Polres Tanjung Sari menggelar konferensi pers: '+bs.nm+' ('+bs.fam+') ditangkap '+why+'.';
    log('📰 Kabar Tanjung: '+head,'hot');toast('📰','Kabar Tanjung',head);
    const cred=r.cr+((S.appr||50)-50)/120-(S.heat||0)/250+(byMe&&S.beking?-.25:0);
    if(byMe){if(r.k==='diam'){S.apprMod-=1}else{S.apprMod+=.6+Math.max(0,r.cr);S.heat=Math.max(0,(S.heat||0)-2)}}
    if(typeof spost!=='function')return;const tg=['KonpersPolres',r.tg],ab=pol;
    {const m=sacc(a=>a.k==='media');if(m)wait(1.5,()=>spost(m,'[BREAKING] '+head+' #KonpersPolres #'+r.tg,{topic:'kriminal',about:ab,sent:0,heat:2.2,tags:tg,boost:1.5}))}
    const wave=(n,t0,t1)=>{for(let i=0;i<n;i++)wait(t0+Math.random()*(t1-t0),()=>{const a=Math.random()<.12?SACC.find(x=>x.k==='gosip'):warga();if(!a)return;const s=sentimentFor(a,cred);
      const L=s>.2?POS[r.k]:s<-.2?NEG:NEU;let t=L[Math.floor(Math.random()*L.length)];if(Math.random()<.6)t+=' #'+(Math.random()<.5?r.tg:'KonpersPolres');spost(a,t,{topic:'kriminal',about:ab,sent:s,heat:1.6,tags:(t.match(/#(\w+)/g)||[]).map(x=>x.slice(1))})})};
    wave(5+Math.floor(Math.random()*3),3,40);wave(4,60,180);/* gelombang lanjutan keesokan hari */S.queue.push({d:S.day+1,f(){wave(3,2,60);const m=sacc(a=>a.k==='media');if(m)spost(m,'Sehari setelah konpers soal '+bs.nm+', warga masih ramai membahas #'+r.tg,{topic:'kriminal',about:ab,sent:0,heat:1.4,tags:[r.tg]})}})}
  window.konpers=konpers;
  const _ab=arrestBoss;arrestBoss=function(bs){const was=bs&&!bs.out;_ab.apply(this,arguments);if(!was)return;
    const B0=Object.assign({},bs);/* nama bos saat ditangkap (penggantinya bisa naik sebelum berita keluar) */const kp=()=>{if(S.role==='aparat'){showModal(`<h2>Konferensi Pers · Polres Tanjung Sari</h2><p><b>${B0.nm}</b> (${B0.fam}) sudah diamankan. Wartawan menunggu di depan Polres. Apa alasan penangkapan yang kamu umumkan?</p><div class="opts">${KR.map((r,i)=>`<button class="opt" type="button" data-r="${i}"><b>${r.l}</b><small>${r.k==='diam'?'Warga curiga, kepuasan turun':'Diberitakan Kabar Tanjung & ramai di sosmed'}</small></button>`).join('')}</div>`,
      ()=>mbox.querySelectorAll('[data-r]').forEach(x=>x.onclick=()=>{hideModal();konpers(B0,KR[+x.dataset.r],true)}))}
      else konpers(B0,KR[Math.floor(Math.random()*(KR.length-1))],false)};/* dengan mobil tangkap: berita keluar setelah konferensi pers di depan Polres */if(bs._tangkap)bs._konpers=kp;else wait(9,kp)}}

/* batch4: mobil & motor guru/siswa parkir di halaman SMA */
B.filter(b=>b.kind==='sekolah'&&b.park&&b.g).forEach(b=>{b.park.car.forEach(([x,z],i)=>{if(i%3===1)return;const c=vehicle('sedan');c.position.set(x,.047,z);/* di atas aspal halaman (atas .047), roda tidak tenggelam */c.rotation.y=i%2?0:Math.PI;b.g.add(c)});b.park.mot.forEach(([x,z],i)=>{if(i%4===3)return;const m=parkedMotor();m.position.set(x,.047,z);m.rotation.y=(Math.random()-.5)*.12;m.scale.setScalar(.85);b.g.add(m)})});

/* batch5: Showroom & Bengkel Jaya: mobil dijual berlabel harga, mobil pajangan di dalam kaca, mobil diservis di bay tengah; rumput/pohon di halaman dibersihkan */
{const sh=B.find(b=>b.kind==='show'&&b.lot&&b.g);if(sh){const CL=['#c2412f','#f2efe6','#2f6db5','#1f2124','#9aa3ab'],PR=['Rp 165 jt','Rp 210 jt','Rp 189 jt','Rp 245 jt','Rp 132 jt'],car=(c,x,z,ry,t)=>{VCOL=c;const v=vehicle(t||'sedan');VCOL=null;v.position.set(x,.05,z);v.rotation.y=ry;sh.g.add(v);return v};
  sh.sale.forEach(([x,z],i)=>{car(CL[i],x,z,0,i%2?'suv':'sedan')});/* SUV dipajang selang-seling *//* label harga putih di atas mobil dihapus */
  const bz=-sh.d/2+sh.bd/2;car(CL[3],-sh.w/2+sh.gl/2,bz+.1,Math.PI/2).position.y=.19;
  if(sh.bays3){const v=car(CL[4],sh.bays3[1],bz+.15,0);v.position.y=.44;const L=new THREE.Group();box(L,1.0,.06,1.9,'#d3a23a',0,.2,0,{edge:false});for(const s of[-1,1])box(L,.08,.22,.08,'#5b5f66',s*.42,0,0,{edge:false});L.position.set(sh.bays3[1],0,bz+.15);sh.g.add(L)}
  if(typeof clearArea==='function')clearArea(sh.R)}}
/* showroom hidup: mobil NPC keluar-masuk bay servis kiri & kanan (bay tengah tetap mobil di lift) */
try{const sh=B.find(b=>b.kind==='show'&&b.lot&&b.g);if(sh&&sh.bays3){const bz=-sh.d/2+sh.bd/2,fz=-sh.d/2+sh.bd,BAYS=[{x:sh.bays3[0],v:null,busy:0},{x:sh.bays3[2],v:null,busy:0}];let t=5,mv=0;
  const gate=lx=>LW(sh,lx,sh.d/2+.6),front=lx=>LW(sh,lx,fz+1.1),inside=lx=>LW(sh,lx,bz+.1),COL=['#c2412f','#f6f4ef','#2b2420','#3f7fb5','#e3b23c','#7a8c96','#3f8a5e'];
  const roadPt=()=>{for(let k=0;k<25;k++){const e=pick(EDGES);if(e.out||e.wide)continue;const p=e.pts[Math.floor(e.pts.length/2)];if(Math.hypot(p[0]-sh.x,p[1]-sh.z)>18&&Math.hypot(p[0]-cam.t.x,p[1]-cam.t.z)>cam.dist*.35)return p}return null};
  const mkCar=()=>{VCOL=pick(COL);const v=vehicle(carMix(.25));VCOL=null;return v};
  const arrive=bay=>{const X=roadPt();if(!X)return;const G=gate(bay.x),n=nearestOnEdge(G[0],G[1]),r=n.e.pts[n.i];let pts=route(X[0],X[1],r[0],r[1]);if(pts.length<2)pts=[X,r];
    const v=mkCar();v.position.set(X[0],.04,X[1]);world.add(v);bay.busy=1;mv++;
    mover(v,[...pts,G,front(bay.x),inside(bay.x)],7,.6,()=>{bay.v=v;bay.busy=0;mv--;PARKV.add(v);if(Math.random()<.5)bubble(v,pick(['Servis rutin ya, Bang','Ganti oli sekalian','Remnya bunyi, Mas','Cek AC-nya dong']),2.5,'',1.4)})};
  const leave=bay=>{const v=bay.v;if(!v)return;bay.busy=1;mv++;PARKV.delete(v);const G=gate(bay.x),n=nearestOnEdge(G[0],G[1]),r=n.e.pts[n.i],X=roadPt()||r;let pts=route(r[0],r[1],X[0],X[1]);if(pts.length<2)pts=[r,X];
    const mid=LW(sh,bay.x+(bay.x<0?1.2:-1.2),fz+1.8);mover(v,[[v.position.x,v.position.z],front(bay.x),mid,G,...pts],7,.6,()=>{world.remove(v);bay.v=null;bay.busy=0;mv--})};
  /* dipakai curi mobil (33-curi.js): bay dikunci (lock) & mobil servis bisa disuruh keluar */
  sh.svcBays=BAYS;sh.svcLeave=leave;
  {const b0=BAYS[0],v=mkCar(),p=inside(b0.x);v.position.set(p[0],.04,p[1]);v.rotation.y=(sh.ry||0)+Math.PI;world.add(v);PARKV.add(v);b0.v=v}
  VIS.push({b:{},c:{every:[1,1],max:0},t:1e9,ppl:[],tick(dt){if(!S.role||sh.gone||isClosed(sh))return;t-=dt;if(t>0||mv>=2)return;t=14+Math.random()*16;const open=HOUR>=8&&HOUR<20;
    const parked=BAYS.filter(b=>b.v&&!b.busy),free=BAYS.filter(b=>!b.v&&!b.busy&&!b.lock);if(parked.length&&(Math.random()<.5||!free.length||!open))leave(pick(parked));else if(open&&free.length)arrive(pick(free))}})}}catch(e){console.error('showroom hidup',e)}
/* parkiran padel (gaya futsal): beberapa mobil terparkir di petak belakang */
try{const pk=B.find(b=>b.name==='Parkiran Padel'&&b.lane&&b.g);if(pk){const nc=pk.nc||3;for(let i=0;i<nc;i++){if(Math.random()<.4)continue;const lx=-pk.w/2+.2+(i+.5)*(pk.w-.4)/nc;const p=LW(pk,lx,-pk.d*.25);VCOL=pick(['#c2412f','#f6f4ef','#2b2420','#3f7fb5','#e3b23c','#7a8c96']);const v=vehicle(carMix());VCOL=null;v.position.set(p[0],.17,p[1]);/* menghadap keluar (ke jalur & pintu): dicuri tinggal gas (37-padel-akses.js) */v.rotation.y=(pk.ry||0);world.add(v);PARKV.add(v);PCARS.push(v)}}}catch(e){console.error('parkir padel',e)}
/* burung kuntul/bangau (model 60-hewan2-glb): siang terbang datang dari jauh, mendarat di TENGAH petak sawah beberapa saat, lalu terbang jauh lagi.
   Lepas landas sambil maju & naik pelan, mendarat meluncur turun pelan; jalur dipilih yang tidak menembus gedung/pohon/tiang/dangau.
   Malam (18.00–06.00): tetap / mendarat di tengah petak (spotMalam), berdiri & jalan pelan ±0,6 di sela padi; jam 6 pagi terbang lagi. */
try{const FIELDS=B.filter(b=>b.kind==='sawah'&&b.g&&!b.gone);if(FIELDS.length){const NB=Math.min(5,FIELDS.length*2),WH='#f4f1ea',OR='#e89a3a';
  const mk=()=>{const g=new THREE.Group(),bd=add(SPH(.16,10),WH,g,0,.42,0,{edge:false});bd.scale.set(1,.9,1.6);add(SPH(.09,8),WH,g,0,.38,-.26,{edge:false});
    const nk=add(CYL(.035,.045,.26,6),WH,g,0,.6,.18,{rx:-.5,edge:false}),hd=new THREE.Group();hd.position.set(0,.74,.26);g.add(hd);add(SPH(.065,8),WH,hd,0,0,0,{edge:false});
    box(hd,.04,.035,.3,OR,0,-.03,.17,{edge:false,cs:false});box(hd,.035,.06,.22,'#f2b45a',0,-.08,.13,{edge:false,cs:false});box(hd,.012,.012,.012,'#1f1d1c',.045,.01,.03,{edge:false,cs:false});box(hd,.012,.012,.012,'#1f1d1c',-.045,.01,.03,{edge:false,cs:false});
    const legs=[];for(const s of[-1,1]){const l=add(CYL(.012,.012,.3,5),OR,g,s*.05,.15,.02,{edge:false,cs:false});legs.push(l)}
    const W=[];for(const s of[-1,1]){const p=new THREE.Group();p.position.set(s*.12,.48,0);g.add(p);box(p,.5,.025,.24,WH,s*.25,0,0,{edge:false});box(p,.16,.026,.24,'#2b2420',s*.46,0,0,{edge:false,cs:false});W.push(p)}
    g.scale.setScalar(.95);g.userData.bangau={W,hd,legs};/* 60-hewan2-glb: model bangau.glb */world.add(g);g.visible=false;return{g,hd,W,legs,st:'off',t:Math.random()*8,a:null,b:null,u:0,dur:1}};
  /* hanya sawah berpematang (bukan bedeng Pak Darto/Bu Ijah). Petak: genangan air y .05, rumpun padi kisi .38 mulai −w/2+.35,
     pematang keliling (puncak .14) + pematang tengah lx=0 (puncak .12), dangau di (w/2−.6, −d/2+.6), orang-orangan sawah di (−w/4, d/4) */
  const PMT=FIELDS.filter(f=>!/Pak Darto|Bu Ijah/.test(f.name||'')),FL=PMT.length?PMT:FIELDS,bedeng=f=>/Pak Darto|Bu Ijah/.test(f.name||'');
  const W2=(f,lx,lz)=>{const c=Math.cos(f.ry||0),s=Math.sin(f.ry||0);return[f.x+c*lx+s*lz,f.z-s*lx+c*lz]};
  /* siang: titik mendarat di TENGAH petak (jauh dari pematang, dangau & orang-orangan sawah), tepat di sela rumpun padi */
  const spotTengah=f=>{const y=bedeng(f)?.18:.05,g=(v,L)=>-L/2+.35+.38*(Math.floor((v+L/2-.35)/.38)+.5);
    for(let n=0;n<14;n++){const lx=(Math.random()-.5)*(f.w-1.7),lz=(Math.random()-.5)*(f.d-1.7);
      if(Math.abs(lx)<.5||Math.hypot(lx-(f.w/2-.6),lz+f.d/2-.6)<1.2||Math.hypot(lx+f.w/4,lz-f.d/4)<.7)continue;
      const p=W2(f,g(lx,f.w),g(lz,f.d));return{x:p[0],z:p[1],y,f}}
    const p=W2(f,g(f.w/4,f.w),g(f.d/4,f.d));return{x:p[0],z:p[1],y,f}};
  /* titik pematang yang mepet bangunan/billboard/lapak ditolak (tapak R sudah diberi jarak) */
  const dekatObjek=(x,z)=>B.some(b=>!b.gone&&b.R&&b.kind!=='sawah'&&dRect(b.R,x,z)<.15);
  /* (tidak dipakai lagi: malam kini di tengah petak, lihat spotMalam) titik di garis tengah pematang + sumbu pematang (ax: sumbu lokal yang sejajar pematang) */
  const spotPmt=f=>{const bd=bedeng(f);for(let n=0;n<10;n++){const u=Math.random()-.5,r=bd?.4+Math.random()*.6:Math.random();let lx,lz,y=bd?.17:.14,ax;
      if(r<.4){lx=0;lz=u*(f.d-.6);y=.12;ax='z'}else if(r<.7){lx=(Math.random()<.5?-1:1)*f.w/2;lz=u*(f.d-.6);ax='z'}else{lz=(Math.random()<.5?-1:1)*f.d/2;lx=u*(f.w-.6);ax='x'}
      if(lx>f.w/2-1.3&&lz<-f.d/2+1.3)continue;const p=W2(f,lx,lz);if(dekatObjek(p[0],p[1]))continue;return{x:p[0],z:p[1],y,f,lx,lz,ax}}
    const lz=(Math.random()-.5)*(f.d-.6),lx=bedeng(f)?-f.w/2:0,p=W2(f,lx,lz);return{x:p[0],z:p[1],y:bedeng(f)?.17:.12,f,lx,lz,ax:'z'}};/* bedeng (Pak Darto/Bu Ijah): tanpa pematang tengah → hanya pematang pinggir */
  /* malam: berdiri di tengah petak (di sela padi, sama seperti siang), jalan pelan ±0,6 sepanjang sumbu acak tetap jauh dari pinggir */
  const spotMalam=f=>{const t=spotTengah(f),c=Math.cos(f.ry||0),si=Math.sin(f.ry||0),dx=t.x-f.x,dz=t.z-f.z;return Object.assign(t,{lx:c*dx-si*dz,lz:si*dx+c*dz,ax:Math.random()<.5?'x':'z',tengah:1})};
  const fold=(P,on)=>{P.W.forEach((w,i)=>{w.rotation.z=on?(i?-1:1)*1.25:0;w.scale.x=on?.45:1});P.legs.forEach(l=>l.visible=on)};
  /* ---- jalur terbang mulus: lepas landas sambil maju & naik pelan (kurva landai), mendarat meluncur turun pelan ----
     Jalur = garis lurus mendatar dari titik tanah (x0,z0) arah (ux,uz) sejauh D=75; tinggi y(d): naik dari y0 ke ATAS sepanjang Lc
     (kurva ease: awal landai, makin naik), lalu naik pelan ke yJ di ujung. Sebelum terbang dicoba 16 arah × beberapa Lc (paling landai dulu):
     dipilih yang tidak mengenai gedung (pakai tinggi b.top), pohon, tiang lampu, dangau & orang-orangan sawah → tidak menembus objek. */
  const ATAS=7,D=75,Vh=3.2;
  const hambatan=(x0,z0,R)=>{const O=[],bx=[];/* [x,z,r,h] titik & [b] gedung di sekitar */
    for(const b of B){if(b.gone||!b.R||Math.hypot(b.x-x0,b.z-z0)>R+Math.hypot(b.w||0,b.d||0)/2+1)continue;
      if(b.kind==='sawah'){const c=Math.cos(b.ry||0),s=Math.sin(b.ry||0),L=(lx,lz)=>[b.x+c*lx+s*lz,b.z-s*lx+c*lz],q=L(-b.w/4,b.d/4);O.push([q[0],q[1],.55,1.5]);
        if(!bedeng(b)){const p=L(b.w/2-.6,-b.d/2+.6);O.push([p[0],p[1],.75,1.7])}continue}
      if(['park','parkir','parkT','ladang','tpu'].includes(b.kind))continue;bx.push(b)}
    if(typeof TREES!=='undefined')for(const r of TREES)if(!r.dead&&Math.hypot(r.x-x0,r.z-z0)<R+2)O.push([r.x,r.z,.95*r.s+.35,(r.kind==='palm'?4.8:3.8)*r.s+.5]);
    if(typeof TIANG!=='undefined')for(const t of TIANG)if(Math.hypot(t[0]-x0,t[1]-z0)<R+2)O.push([t[0],t[1],.45,t[4]+.4]);
    /* petani yang sedang di sawah (61-petani-gerak; posisi saat rencana dibuat, diberi jarak lebih) */if(typeof PTN!=='undefined')for(const F of PTN){const q=F.o.position;if(F.o.parent&&Math.hypot(q.x-x0,q.z-z0)<R+2)O.push([q.x,q.z,1.1,2.3])}return{O,bx}};
  const tinggi=(d,y0,Lc,yJ)=>{if(d<Lc){const x=d/Lc;return y0+(ATAS-y0)*x*x*(1.6-.6*x)}return ATAS+(yJ-ATAS)*Math.min(1,(d-Lc)/(D-Lc))};
  /* di luar petak sawah minimal 2,6 dari tanah: di atas kepala orang, kendaraan & lapak */
  const diSawah=(x,z)=>FIELDS.some(f=>{const c=Math.cos(f.ry||0),s=Math.sin(f.ry||0),dx=x-f.x,dz=z-f.z;return Math.abs(c*dx-s*dz)<f.w/2+.1&&Math.abs(s*dx+c*dz)<f.d/2+.1});
  const bersih=(H,x0,z0,ux,uz,y0,Lc,yJ)=>{for(let d=.5;d<=Lc+6;d+=.35){const x=x0+ux*d,z=z0+uz*d,y=tinggi(d,y0,Lc,yJ);if(y<2.6&&!diSawah(x,z))return false;
      for(const o of H.O)if(y<o[3]&&Math.hypot(x-o[0],z-o[1])<o[2])return false;
      for(const b of H.bx)if(y<(b.top||3)+.6&&dRect(b.R,x,z)<.35)return false}return true};
  const rencana=(x0,z0,y0,yJ)=>{const H=hambatan(x0,z0,24),a0=Math.random()*6.283;
    for(const Lc of[18,15,12,10,8,6,4,3])for(let i=0;i<16;i++){const a=a0+i*Math.PI/8,ux=Math.sin(a),uz=Math.cos(a);if(bersih(H,x0,z0,ux,uz,y0,Lc,yJ))return{x0,z0,y0,ux,uz,Lc,yJ}}
    return{x0,z0,y0,ux:Math.sin(a0),uz:Math.cos(a0),Lc:3,yJ}};
  /* posisi pada jarak d; mendarat = d dari D turun ke 0 (melambat dekat tanah), pergi = d dari 0 naik ke D (mulai pelan, makin cepat) */
  const terbang=(P,J,next)=>{P.st='fly';P.J=J;P.next=next;P.d=next==='away'?0:D;P.g.visible=true;fold(P,false)};
  const datang=(P,sp,next)=>{P.sp=sp;terbang(P,rencana(sp.x,sp.z,sp.y,18+Math.random()*4),next)};
  const pergi=P=>{const p=P.g.position;terbang(P,rencana(p.x,p.z,p.y,20+Math.random()*4),'away')};
  /* senja: dari tengah petak lompat-terbang rendah (di atas dangau & orang-orangan sawah) ke pematang petak yang sama */
  const loncat=(P,sp)=>{const p=P.g.position;P.sp=sp;P.st='hop';P.h={a:[p.x,p.y,p.z],b:[sp.x,sp.y,sp.z],u:0,dur:Math.max(1.6,Math.hypot(sp.x-p.x,sp.z-p.z)/1.8)};P.g.visible=true;fold(P,false)};
  const BIRDS=Array.from({length:NB},mk),day=()=>HOUR>=6&&HOUR<18;
  VIS.push({b:{},c:{every:[1,1],max:0},t:1e9,ppl:[],tick(dt){
    for(const P of BIRDS){
      if(P.st==='off'){P.t-=dt;if(P.t>0)continue;const f=pick(FL);if(day())datang(P,spotTengah(f),'land');else{datang(P,spotMalam(f),'night')}continue}
      if(P.st==='fly'){const J=P.J,lan=P.next!=='away',v=Vh*Math.min(1,.3+(lan?P.d:P.d+1)/7);P.d+=lan?-v*dt:v*dt;const d=Math.max(0,Math.min(D,P.d));
        P.g.position.set(J.x0+J.ux*d,tinggi(d,J.y0,J.Lc,J.yJ),J.z0+J.uz*d);P.g.rotation.y=Math.atan2(lan?-J.ux:J.ux,lan?-J.uz:J.uz);
        const glide=lan&&d<J.Lc*.7&&d>.6;P.W.forEach((w,i)=>w.rotation.z=(i?-1:1)*(glide?-.15:Math.sin(T*11+P.dur)*.75));P.g.rotation.z=glide?0:Math.sin(T*1.7)*.06;
        if(!lan&&P.d>=D){P.st='off';P.g.visible=false;P.t=day()?8+Math.random()*25:2+Math.random()*6}
        else if(lan&&P.d<=0){fold(P,true);P.g.rotation.z=0;if(P.next==='night'){P.st='night';P.wt=2+Math.random()*4;P.wl=null}else{P.st='stand';P.t=15+Math.random()*30}}continue}
      if(P.st==='hop'){const H=P.h;H.u+=dt/H.dur;const k=Math.min(1,H.u),e=k*k*(3-2*k),x=H.a[0]+(H.b[0]-H.a[0])*e,z=H.a[2]+(H.b[2]-H.a[2])*e,y=H.a[1]+(H.b[1]-H.a[1])*e+Math.sin(Math.PI*e)*1.75;
        P.g.position.set(x,y,z);P.g.rotation.y=Math.atan2(H.b[0]-H.a[0],H.b[2]-H.a[2]);P.W.forEach((w,i)=>w.rotation.z=(i?-1:1)*(k>.7?-.15:Math.sin(T*11+P.dur)*.75));
        if(k>=1){fold(P,true);P.g.rotation.z=0;P.st='night';P.wt=2+Math.random()*4;P.wl=null}continue}
      if(P.st==='stand'){P.t-=dt;P.hd.rotation.x=Math.max(0,Math.sin(T*.9+P.dur))*.5;P.g.rotation.y+=Math.sin(T*.3+P.dur)*.002;
        if(!day()){P.st='night';P.sp=Object.assign(P.sp,spotMalam(P.sp.f),{x:P.g.position.x,z:P.g.position.z});{const c=Math.cos(P.sp.f.ry||0),si=Math.sin(P.sp.f.ry||0),dx=P.g.position.x-P.sp.f.x,dz=P.g.position.z-P.sp.f.z;P.sp.lx=c*dx-si*dz;P.sp.lz=si*dx+c*dz;P.sp.y=P.g.position.y}P.wt=2+Math.random()*4;P.wl=null;continue}/* senja: tetap di tengah sawah tempat ia berdiri */if(P.t<=0)pergi(P);continue}
      if(P.st==='night'){if(day()){pergi(P);continue}/* jam 6 pagi: terbang lagi */
        const sp=P.sp,f=sp.f,g=P.g;
        if(P.wl==null){P.wt-=dt;P.hd.rotation.x=Math.max(0,Math.sin(T*.5+P.dur))*.25;g.position.y=sp.y;
          if(P.wt<=0){/* jalan pelan di sepanjang pematang, ±0,6 dari titik asal */const lim=(sp.ax==='z'?f.d:f.w)/2-(sp.tengah?1.1:.35),o=sp.ax==='z'?sp.lz:sp.lx;
            P.wl=Math.max(-lim,Math.min(lim,o+(Math.random()-.5)*1.2));if(sp.ax==='x'&&sp.lz<-f.d/2+.1&&P.wl>f.w/2-1.3)P.wl=f.w/2-1.3}}
        else{const cur=sp.ax==='z'?sp.lz:sp.lx,d=P.wl-cur,st=Math.sign(d)*Math.min(Math.abs(d),.12*dt);if(sp.ax==='z')sp.lz+=st;else sp.lx+=st;
          const p=W2(f,sp.lx,sp.lz),dx=p[0]-g.position.x,dz=p[1]-g.position.z;if(Math.hypot(dx,dz)>1e-4)g.rotation.y=Math.atan2(dx,dz);
          g.position.set(p[0],sp.y+Math.abs(Math.sin(T*7))*.012,p[1]);P.hd.rotation.x=Math.max(0,Math.sin(T*7))*.15;
          if(Math.abs(d)<.01){P.wl=null;P.wt=3+Math.random()*7}}}}}})}}catch(e){console.error('pelikan',e)}

/* ayam & angsa mondar-mandir di parkiran + jalur masuk Sawah Bu Ijah */
try{(function(){const pk=named['Parkiran Sawah Bu Ijah'];if(!pk||typeof kdChicken!=='function'||typeof goose!=='function')return;const F=[],cor=pk.zx&&pk.zx[0];
  const zone=()=>{if(cor&&Math.random()<.3){const lx=(Math.random()-.5)*(cor.hw*2-.6),lz=(Math.random()-.5)*(cor.hd*2-.6),c=cor.c!=null?cor.c:Math.cos(pk.ry||0),sn=cor.s!=null?cor.s:Math.sin(pk.ry||0);return[cor.x+c*lx+sn*lz,cor.z-sn*lx+c*lz]}return LW(pk,(Math.random()-.5)*(pk.w-.8),(Math.random()-.5)*(pk.d-.8))};
  for(let i=0;i<3;i++){const o=kdChicken(rpk(['#f6f4ef','#8a5a35','#c26a2e','#2b2420'])),p=zone();o.position.set(p[0],.02,p[1]);F.push({o,tgt:zone(),wait:Math.random()*2,sp:.5,peck:1})}
  for(let i=0;i<2;i++){const o=goose(),p=zone();o.position.set(p[0],.02,p[1]);F.push({o,tgt:zone(),wait:Math.random()*3,sp:.32,peck:0})}
  let lt=T;tween(1e12,()=>{const dt=Math.min(.1,Math.max(0,T-lt));lt=T;for(const c of F){const o=c.o,h=o.userData.head;
    if(c.wait>0){c.wait-=dt;if(h){if(c.peck){h.position.y=.3-(Math.sin(T*14)>.3?.1:0);h.rotation.x=Math.sin(T*14)>.3?.8:0}else h.rotation.x=Math.sin(T*2)*.25}continue}
    const dx=c.tgt[0]-o.position.x,dz=c.tgt[1]-o.position.z,d=Math.hypot(dx,dz);if(d<.08){c.wait=1.5+Math.random()*3.5;c.tgt=zone();continue}
    const st=Math.min(d,c.sp*dt);o.position.x+=dx/d*st;o.position.z+=dz/d*st;o.rotation.y=Math.atan2(dx,dz);o.position.y=.02+Math.abs(Math.sin(T*(c.peck?16:9)))*.02}})})()}catch(e){console.error('unggas bu ijah',e)}
