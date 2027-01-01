/* Mafia: Kota Kecil — Bengkel Motor Jaya aktif (BKM). Dua tempat servis: slot 0 di atas lift yang naik turun, slot 1 di lantai.
   Siklus: warga datang naik motor → masuk bengkel → motor ditinggal, jalan kaki pulang → mekanik memperbaiki → pemilik datang mengambil & pergi.
   Motor curian pemain: ikon Jual (145) → pemain masuk ke dalam bengkel, motornya diservis, lalu dibawa pembelinya keluar kota.
   Bengkel didaftarkan sebagai lahan 145 (NYT.LH id 'bengkel', tanpa badge P), jadi jalur masuk/keluar & motor yang dicuri dari sini memakai alur yang sama.
   Motor pajangan & lift lama sudah dicabut dari model/bengkel-motor-jaya.glb. */
(()=>{const PI=Math.PI,H=PI/2,NB='Bengkel Motor Jaya',X0=-6.2,Z0=38.78,JL=42,MT=TRM.motor,L_=(x,z)=>[X0+x,Z0+z],JKT=L_(-.62,.66),TRS=L_(-.62,1.25),TRT=L_(-.62,1.8);
const slot=(x,z)=>({x:X0+x,z:Z0+z,v:null,res:0,st:'kosong',kerja:0,t:0}),BKM=window.BKM={slot:[slot(-1.02,.08),slot(-.2,.12)],pakai:0,t:14,lt:0,lift:0,urut:0,datang:0,siap:0,antar:0,ambil:0},A=()=>KDP.A[NB];
const hidup=()=>{const a=A();return!!(a&&a.b&&a.m&&!a.b.gone&&Math.hypot(a.b.x-X0,a.b.z-Z0)<.3&&Math.abs(a.b.ry||0)<.05)};
/* tinggi lantai: jalan .045 → teras → keramik → dek lift */
const mul=(a,b,k)=>a+(b-a)*Math.min(1,Math.max(0,k)),dek=()=>.22+BKM.lift*.2,tinggi=(x,z)=>{const lx=x-X0,lz=z-Z0;if(Math.abs(lx)>2||lz<-1||lz>1.75)return .045;if(lz>1.4)return mul(.05,.045,(lz-1.4)/.3);if(lz>.86)return mul(.13,.05,(lz-.86)/.3);return Math.abs(lx+1.02)<.24?mul(dek(),.13,(lz-.42)/.35):.13};
/* ---------- lahan & jalur ---------- */
const kn=(q,r)=>NYT.alat.tmr(r,[q.x,JL]),lahan={id:'bengkel',nm:NB,sembunyi:1,at:[X0,Z0],tuju:[-6.75,JL],sisa:1.95,kunci:{get:()=>BKM.pakai,set:v=>{BKM.pakai=v}},
 pra:(v,q)=>{const p=v.position,a=[p.x,p.z];return p.x<q.x?[a,[q.x-.62,41.2],[q.x-.12,40.75]]:[a,[q.x+.75,42.15],[q.x+.16,41.35]]},
 legaM:(v,q)=>v.position.x<q.x?[[q.x-.3,41.1]]:[-3.2,-1.6,0,.8].map(d=>[q.x+d,41.4]),F:[-6.75,JL],Fq:q=>[q.x,JL],
 mundur:(q,r)=>{const k=kn(q,r)?1:-1;return[[q.x,q.z],[q.x,q.z+.4],[q.x,q.z+.8],[q.x,Z0+1.3],[q.x-k*.12,40.85],...(k>0?[[q.x-.55,41.25],[q.x-1.25,41.4]]:[[q.x+.3,41.7],[q.x+.75,42.35],[q.x+1.45,42.6]])]},
 lega:(q,r)=>kn(q,r)?[-3.2,-1.8,-.9,.2].map(d=>[q.x+d,41.4]):[...[-2.6,-1,.4].map(d=>[q.x+d,41.4]),...[0,1.4,2.8,4.2].map(d=>[q.x+d,42.6])],jln:()=>[],
 tiba:(q,c)=>terima(q,c)};
lahan.L=BKM.slot.map((s,i)=>s.q={s,k:'v',mtr:1,x:s.x,z:s.z,ry:PI,y:.13,m:[[s.x,Z0+1.25],[s.x,Z0+.8],[s.x,s.z]],r:null,f:null,lh:lahan,kode:'bengkel:'+i});BKM.lahan=lahan;
const unitM=v=>({o:v,curi:{mtr:1}}),jauh=()=>masukKota()/* selalu lewat jalan luar kota (152) */;
const taruh=(s,v)=>{v.position.set(s.x,tinggi(s.x,s.z),s.z);v.rotation.set(0,PI,0);if(v.parent!==world)world.add(v);s.v=v;s.res=0;s.n=++BKM.urut;PARKV.add(v);MT.turun(v)};
const mulaiServis=(s,lama)=>{s.st='servis';s.kerja=lama||28+Math.random()*24};
const rumahDekat=()=>{const L=B.filter(b=>HOMEK.has(b.kind)&&!b.gone).map(b=>{const f=b.ry||0,d=(b.d||4)/2+.9,D=[b.x+Math.sin(f)*d,b.z+Math.cos(f)*d];return{D,j:Math.hypot(D[0]-X0,D[1]-JL)}}).filter(q=>q.j>7).sort((a,b)=>a.j-b.j).slice(0,5);return L.length?pick(L).D:null};
/* ---------- warga mengantar motor ---------- */
function datang(s){const X=jauh();if(!X)return;const q=s.q,F=lahan.tuju;let r=MT.rute(X[0],X[1],F[0],F[1]);if(r.length<3)return;r=MT.potong(r.map(p=>[p[0],p[1]]),lahan.sisa);const v=MT.baru(),al=NYT.alat;s.res=1;s.st='datang';BKM.datang=1;v.position.set(X[0],.04,X[1]);v.userData.sisiKanan=0;world.add(v);MT.naik(v);
 mover(v,r,6.5,.6,()=>{MOVV.add(v);al.ambilKunci(lahan,()=>al.tungguLega(lahan.legaM(v,q),v,()=>al.setir(unitM(v),[...lahan.pra(v,q),...q.m],1,1.9,()=>{BKM.pakai=0;BKM.datang=0;BKM.antar++;taruh(s,v);s.jual=0;s.st='titip';const p=MT.pengendara(v,NB,JKT);p.rotation.y=-H;bubble(p,pick(['Tolong servis ya, Bang','Remnya bunyi terus nih','Ganti oli sekalian, Bang','Mesinnya brebet','Bannya bocor, Bang']),2.2,'',1.6);
  wait(2.4,()=>{mulaiServis(s);s.rumah=rumahDekat();mover(p,[JKT,TRS,TRT],1.1,0,()=>{if(s.rumah)walkP(p,TRT,s.rumah,1.25,()=>MT.hapusOrang(NB,p));else MT.hapusOrang(NB,p)})})})))})}
/* ---------- warga mengambil motor ---------- */
function ambil(s){const v=s.v,D=s.rumah||rumahDekat()||TRT;s.st='diambil';const p=s.jual?person({type:.7,shirt:'#3a4a6a',pants:'#2b2420'}):MT.pengendara(v,NB,D);if(s.jual){p.position.set(D[0],.04,D[1]);world.add(p);(A().lain=A().lain||[]).push(p)}
 walkP(p,D,TRT,1.3,()=>mover(p,[TRT,TRS,JKT],1.1,0,()=>{if(s.v!==v){marah(p);return}p.rotation.y=-H;bubble(p,s.jual?'Cakep, gue ambil!':pick(['Udah enak, makasih Bang','Wah, halus lagi','Berapa, Bang?','Mantap, kayak baru']),2,'ok',1.6);wait(2.2,()=>{if(s.v!==v){marah(p);return}keluar(s,v,p)})}))}
const marah=p=>{bubble(p,'Motor gue mana?!',2.6,'bad',1.6);wait(3,()=>mover(p,[JKT,TRS,TRT],1.6,0,()=>MT.hapusOrang(NB,p)))};
function keluar(s,v,p){const q=s.q,al=NYT.alat;s.res=1;if(p.userData.kgW)v.userData.kgW=p.userData.kgW;MT.hapusOrang(NB,p);const kg=!!v.userData.kgRider;if(kg)MT.naik(v);else{naikMotor(v,p,0);v.userData.pmb=p}PARKV.delete(v);const X=s.jual?ND.X1:jauh()||XO();
 al.ambilKunci(lahan,()=>{const r=MT.rute(q.x,JL,X[0],X[1]).map(a=>[a[0],a[1]]),L=lahan.mundur(q,r),k=kn(q,r),c=unitM(v);al.setir(c,L.slice(0,4),-1,.9,()=>al.tungguLega(lahan.lega(q,r),v,()=>al.setir(c,L.slice(3),-1,1.4,()=>{s.v=null;s.res=0;s.st='kosong';BKM.pakai=0;BKM.ambil++;const x=v.position.x;while(r.length>2&&(k?r[0][0]<x+.8:r[0][0]>x-.8)&&Math.abs(r[0][1]-JL)<.8)r.shift();r.unshift([x,JL]);
  mover(v,r,6.5,.6,()=>{if(kg)MT.turun(v);PARKV.delete(v);world.remove(v);if(kg&&!v.userData.stolen)MT.gudang.push(v)})})))})}
/* ---------- pemain menjual motor curian: dibawa masuk ke dalam bengkel ---------- */
BKM.jual=(b,L)=>{if(!hidup())return false;const c=L.find(c=>c===me.car&&MBL.dalam)||L.find(c=>Math.hypot(c.o.position.x-b.x,c.o.position.z-b.z)<16);if(!c)return false;if(me.busy){toast('💰',NB,'Tunggu sebentar, kamu masih sibuk.');return true}
 if(!lahan.L.some(NYT.alat.bisa)){BKM.minta=T+90;BKM.antri=c;toast('🔧',NB,'Tempat servis lagi penuh. Begitu kosong, motormu langsung masuk.');return true}
 closePanel();const f=()=>{if(me.car===c&&MBL.dalam)NYT.parkirDi(lahan)};if(me.car===c&&MBL.dalam)f();else{if(MBL.dalam){if(movers.some(m=>m.o===me.car.o)){toast('💰',NB,'Berhenti dulu, baru jual.');return true}NYT.turun()}NYT.alat.dekati(c,()=>{NYT.alat.naik(c);f()})}return true};
function terima(q,c){const s=q.s,v=c.o,val=c.curi.val;c.petak=null;q.unit=null;const i=NYT.unit.indexOf(c);if(i>=0)NYT.unit.splice(i,1);if(me.car===c)me.car=null;S.curianJln=NYT.unit.filter(c=>c.curi&&c.o.parent===world).map(c=>c.curi);taruh(s,v);s.jual=1;s.rumah=null;s.st='titip';wait(1.6,()=>mulaiServis(s,22+Math.random()*10));
 S.wallet+=val;S.heat=Math.min(100,(S.heat||0)+1);log('Penadah di '+NB+' membayar '+jt(val)+' untuk motor curian. Motornya langsung dibongkar dan diganti plat.','hot');me.o.position.set(JKT[0],.13,JKT[1]);me.o.rotation.set(0,0,0);if(cam.follow===v)cam.follow=me.o;bubble(me.o,'+'+jt(val),2.2,'ok',1.8);me.busy=1;wait(1.4,()=>mover(me.o,[JKT,TRS,TRT],1.2,0,()=>{me.busy=0}));render()}
/* ---------- lift ---------- */
let LF=null;const PJ=.6,buatLift=()=>{const g=new THREE.Group();g.userData.keep=1;const d=new THREE.Group(),k=[1,-1].map(()=>new THREE.Group());d.userData.keep=1;add(BX(.46,.05,1.06),'#a9b0b6',d,0,-.025,0);add(BX(.48,.03,.05),'#e8b52c',d,0,-.02,.53);add(BX(.48,.03,.05),'#e8b52c',d,0,-.02,-.53);mergeGroup(d);
 k.forEach((q,i)=>{q.userData.keep=1;for(const x of[-.2,.2])add(BX(.035,.04,PJ),'#c33a2c',q,x+(i?.018:-.018),0,0);mergeGroup(q);g.add(q)});g.add(d);g.position.set(-1.02,0,.08);g.traverse(o=>{if(o.isMesh)o.raycast=()=>{}});return{g,d,k}};
const aturLift=()=>{const a=A();if(!LF)LF=buatLift();if(LF.g.parent!==a.m)a.m.add(LF.g);const at=.2+BKM.lift*.2,c=(at-.05-.15)/2,th=Math.asin(Math.min(.95,Math.max(.03,(at-.2)*1.0+.02)/PJ));LF.d.position.y=at;LF.k[0].position.y=LF.k[1].position.y=.15+c;LF.k[0].rotation.x=th;LF.k[1].rotation.x=-th};
/* ---------- mekanik: kunci pas, putar roda, percikan ---------- */
let KP=null,PR=null;const mk=new THREE.Matrix4(),alat=p=>{if(!KP){KP=new THREE.Group();KP.userData.keep=1;add(BX(.03,.2,.018),'#c9ced3',KP,0,.06,0,{edge:false});add(BX(.075,.045,.02),'#c9ced3',KP,0,.17,0,{edge:false});mergeGroup(KP);KP.rotation.x=H;KP.position.set(0,-.36,.02);
  PR=new THREE.InstancedMesh(new THREE.BoxGeometry(.022,.022,.022),new THREE.MeshBasicMaterial({color:'#ffc23a'}),7);PR.frustumCulled=false;PR.visible=false;PR.raycast=()=>{};PR.userData.noink=1;world.add(PR);BKM.p=Array.from({length:7},()=>({x:0,y:-9,z:0,a:0,b:0,c:0}))}const L=limbs(p);if(L&&L.aR&&KP.parent!==L.aR)L.aR.add(KP);return L};
function mekanik(dt){const p=A().org&&A().org[1];if(!p)return;const L=alat(p);if(!L)return;const Q=BKM.slot.filter(s=>s.v&&s.st==='servis').sort((a,b)=>a.n-b.n),s=BKM.kini&&Q.includes(BKM.kini)?BKM.kini:BKM.kini=Q[0]||null,kerja=!!s&&p.visible,ry=s===BKM.slot[1]?H:-H;let d=ry-p.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));if(s||Math.abs(d)<.01)p.rotation.y+=d*Math.min(1,dt*5);
 KP.visible=kerja;let api=0;if(kerja){if(s!==BKM.slot[0]||BKM.lift>.95)s.kerja-=dt;const f=Math.floor(T/3.2)%3,w=Math.sin(T*(f===1?4:11));L.aR.rotation.x=-1.02+w*(f===1?.12:.24);L.aL.rotation.x=-.98-(f===1?Math.sin(T*4)*.3:.05);p.position.z=Z0+.08+(f===0?.2:f===1?-.22:0)*Math.min(1,(T/3.2%1)*3);const R=s.v.userData.wheels;if(f===1&&s===BKM.slot[0]&&R&&R[1])R[1].rotation.x+=dt*9;api=f===2?1:0;if(s.kerja<=0){s.st='siap';s.t=6+Math.random()*16;BKM.kini=null;bubble(p,pick(['Beres!','Tinggal dicoba','Aman, udah halus']),1.8,'ok',1.6)}}
 else if(p.visible){L.aR.rotation.x*=.9;L.aL.rotation.x*=.9}
 const dkt=Math.hypot(camera.position.x-X0,camera.position.z-Z0)<55;PR.visible=kerja&&dkt&&(api||BKM.p.some(q=>q.y>.1));if(PR.visible){BKM.p.forEach((q,i)=>{if(q.y<.12&&api&&Math.random()<dt*7){q.x=s.x+(s===BKM.slot[0]?.2:-.2);q.y=tinggi(s.x,s.z)+.24;q.z=p.position.z;const a=Math.random()*6.28;q.a=Math.cos(a)*.7;q.c=Math.sin(a)*.7;q.b=.6+Math.random()*1.1}if(q.y>.1){q.b-=dt*5;q.x+=q.a*dt;q.y+=q.b*dt;q.z+=q.c*dt}else q.y=-9;mk.makeTranslation(q.x,q.y,q.z);PR.setMatrixAt(i,mk)});PR.instanceMatrix.needsUpdate=true}}
/* ---------- tik ---------- */
let t0=T,tk=0,err=0;const pemainPunya=()=>NYT.unit.some(c=>c.curi&&c.curi.mtr&&c.o.parent===world);
function urus(dt){if(!BKM.siap){if(!NYT.LH.length)return;NYT.LH.push(lahan);BKM.siap=1;BKM.slot.forEach((s,i)=>{taruh(s,MT.baru());s.jual=0;mulaiServis(s,i?30:18)})}
 /* pemain menunggu giliran masuk */if(BKM.antri){const c=BKM.antri;if(BKM.minta<T||!NYT.unit.includes(c)||me.car===c&&MBL.dalam&&movers.some(m=>m.o===c.o))BKM.antri=null;else if(!me.busy&&lahan.L.some(NYT.alat.bisa)&&c.o.parent===world){const a=A();BKM.antri=null;BKM.jual(a.b,[c])}}
 const buka=inH(8,19),hujan=RAIN.on&&RAIN.k>.4,mau=pemainPunya()||BKM.minta>T;
 for(const s of BKM.slot){/* dicuri pemain (145) */if(s.st!=='kosong'&&s.st!=='datang'&&!s.v){const st=s.st;s.st='kosong';if(st!=='diambil'&&!s.jual){const D=s.rumah||rumahDekat();if(D)wait(18,()=>{const p=person();p.position.set(D[0],.04,D[1]);world.add(p);walkP(p,D,TRT,1.4,()=>mover(p,[TRT,TRS,JKT],1.1,0,()=>marah(p)))})}}
  if(s===BKM.slot[1]&&mau&&s.st==='servis'&&!s.jual)s.kerja=Math.min(s.kerja,1.5);if(s.st==='siap'){s.t-=dt;if(s===BKM.slot[1]&&mau)s.t=Math.min(s.t,0);if(s.t<=0&&(buka&&!hujan||mau)&&(s!==BKM.slot[0]||BKM.lift<.03)&&!BKM.slot.some(q=>q!==s&&q.st==='diambil'))ambil(s)}}
 if((BKM.t-=dt)<=0){BKM.t=9+Math.random()*14;if(buka&&!hujan&&!BKM.datang){const s=BKM.slot.find((s,i)=>s.st==='kosong'&&!s.v&&!s.res&&!s.q.unit&&!(s.q.tahan>T)&&!(i&&mau));if(s)datang(s)}}}
tweens.unshift({t:0,dur:1e12,fn:()=>{try{const dt=Math.min(.05,Math.max(0,T-t0));t0=T;if(!S.role||!hidup())return;if((tk-=dt)<=0){tk=.5;urus(.5)}if(!BKM.siap)return;const a=BKM.slot[0],k=a.v&&a.st==='servis'?1:0;BKM.lift+=Math.max(-dt/1.6,Math.min(dt/1.6,k-BKM.lift));aturLift();
 for(const s of BKM.slot)if(s.v&&!s.res)s.v.position.y=tinggi(s.x,s.z);/* motor & orang yang sedang lewat mengikuti lantai */for(const b of TRM.parkir.gerak){const p=b.g.position;if(Math.abs(p.x-X0)<2.2&&Math.abs(p.z-Z0)<2.2){b.y=p.y=tinggi(p.x,p.z)}else if(b.bkm)b.y=.045}
 if(me.o&&me.o.parent===world&&!MBL.dalam&&me.o.visible){const p=me.o.position;if(Math.abs(p.x-X0)<1.9&&p.z>Z0-.9&&p.z<Z0+1.7)p.y=p.z<Z0+.95?.12:.05}
 mekanik(dt)}catch(e){if(!err){err=1;console.error('[146]',e)}}}});
BKM.datangkan=datang;BKM.ambilkan=ambil})();
