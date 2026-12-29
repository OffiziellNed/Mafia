/* Mafia: Kota Kecil — Kawasan Pendidikan (SD, SMP, SMA Negeri 1, Universitas Tanjung) + SPBU Jalan Utama, satu blok W8-P1-W1-W2.
   Model: model/{sd-negeri-1,smp-negeri-1,sma-negeri-1,universitas-tanjung,spbu-jalan-utama,halaman-pendidikan}.glb; pemasang gedung = 96 (KDP).
   Parkiran depan: masuk x=-5, keluar x=-.7 di jalan W8>P1 (z=8, searah ke timur). Aspal = bahan jalan raya, tanpa garis putus-putus.
   Jam antar (SEK.antar) & jemput (SEK.jemput): orang tua masuk parkiran, anak turun / naik lewat pintu belakang. Bay depan x=-2 = anak SMP & kampus, bay belakang x=-4.15 = SD & SMA.
   Petak: 3 mobil + 3 motor milik guru & mahasiswa; mobil terdaftar di PCARS (bisa dicuri). Satu kendaraan bergerak di lahan dalam satu waktu (giliran).
   SPBU searah: masuk z=17, jalur mobil x=1.4, jalur motor x=-.57, keluar z=24 ke jalan P1>W1. */
{const PI=Math.PI,H=PI/2,TN=.02,DD=TN+.1-.12,SEK=window.SEK={t:0,pakai:0,jalan:0,mobil:[],motor:[],bay:[null,null],gudang:[],hit:{antar:0,jemput:0,parkir:0,pulang:0,masuk:{}}},baju=(shirt,pants='#2f3440')=>({shirt,pants,type:.45}),cari=n=>named[n]||B.find(b=>b.name===n&&!b.gone),halus=/tulisan|tinta|bunga|lampu|karpet|kertas|ubin|terakota|air|marka/;
const SD='SD Negeri 1',SP='SMP Negeri 1',SA='SMA Negeri 1',KM='Universitas Tanjung',NB='SPBU Jalan Utama';
SEK.antar=()=>inH(6.7,9);SEK.jemput=()=>inH(15.5,17.7);const ramai=()=>SEK.antar()||SEK.jemput(),jamKelas=()=>inH(7,15.4);
/* ---------- gedung ---------- */
const SER={[SD]:['#ffffff','#b8322c',.72],[SP]:['#ffffff','#25407a',.8],[SA]:['#ffffff','#7f8b96',.89],[KM]:[0,'#3a3f4a',1]},murid=(n,s)=>{const u=SER[n],p=person({shirt:u[0]||pick(['#8d63b0','#2f80c4','#d9734a','#3f9a5c','#c9a13a']),pants:u[1],type:s?.7:.45});if(n!==KM){p.scale.setScalar(u[2]);p.userData.anak=1}return p};
const kelas=(xs,zs,kosong,c,cl)=>{const o=[];let i=0;for(const z of zs)for(const x of xs){if(i!==kosong)o.push([x,z+.27,DD,1,{shirt:c,pants:cl,type:.45,murid:1},PI]);i++}return o};
const JL={[SD]:[[-6,9.6],[-6,11.9]],[SP]:[[0,9.6],[0,11.9]],[SA]:[[-6,9.6],[-6,14.35],[-5.62,14.35]],[KM]:[[0,9.6],[0,14.35],[-.35,14.35]],[NB]:[[2.55,17.9],[2.4,18.33],[-1.35,18.33]]},
 jalur=(b,sp)=>[visRoad(JL[b.name][0]),...JL[b.name],...sp.lewat.map(q=>LW(b,q[0],q[1])),LW(b,sp.x,sp.z)];
const kursi=(n,x,z,lewat)=>{const L=[{x,z,ry:PI,lewat}];return{y:DD,seats:()=>L,max:1,every:[10,30],when:()=>n===KM?inH(8,20):jamKelas(),stay:[30,80],spawn:()=>murid(n),path:jalur,say:()=>n===KM?['Skripsi bab dua lagi…','Dosennya datang?','Tugas dikumpul hari ini?']:['Pagi, Bu Guru!','PR matematika udah?','Telat nih!','Ada ulangan ya?']}};
const lantai=(w,z)=>(x,q)=>Math.abs(x)<w&&q<z?TN+.1:.04;
const C={[SD]:{f:'sd-negeri-1',p:[-7.2,11.9,H],w:3.9,d:2.05,R:[4,2.1],Rp:[0,0],top:3.2,eng:[0,.4,.98],pijak:lantai(2,1.1),kolam:[[0,.12,0,3.6,2]],muka:[[0,1.6],[0,1.3],[0,.7]],jaga:[6.5,17],
  tetap:[...kelas([-1.58,-1.06,-.54],[-.18,.42],5,...SER[SD]),[-1.06,-.62,TN+.1,0,baju('#4a6a9a')],[1.1,-.66,TN+.1,0,baju('#8d63b0')]],tamu:[kursi(SD,-.54,.69,[[0,1.3],[0,.72],[-.28,.69]])]},
 [SP]:{f:'smp-negeri-1',p:[1.2,11.9,-H],w:3.9,d:2.05,R:[4,2.1],Rp:[0,0],top:3.2,eng:[0,.4,.98],pijak:lantai(2,1.1),kolam:[[0,.12,0,3.6,2]],muka:[[0,1.6],[0,1.3],[0,.7]],jaga:[6.5,17],
  tetap:[...kelas([.54,1.06,1.58],[-.18,.42],3,...SER[SP]),[1.06,-.62,TN+.1,0,baju('#c05a8a')],[-1.15,-.62,TN+.1,0,baju('#f3f1e6')]],tamu:[kursi(SP,.54,.69,[[0,1.3],[0,.72],[.28,.69]])]},
 [SA]:{f:'sma-negeri-1',p:[-5.62,16.6,PI],w:5,d:2.7,R:[5.05,2.75],Rp:[0,-.05],top:4,eng:[0,.4,1.25],pijak:lantai(2.5,1.95),kolam:[[0,.12,0,4.6,2.4],[0,.12,1.7,4,.8]],muka:[[0,2],[0,1.6],[0,.95]],jaga:[6.5,17],
  tetap:[...kelas([-2.05,-1.53,-1.01],[-.5,.1,.7],8,...SER[SA]),[-1.53,-.98,TN+.1,0,baju('#7c8450')],[1.2,-.85,TN+.1,0,baju('#3f7a4f')],[1.98,.86,DD,1,{shirt:'#ffffff',pants:'#7f8b96',type:.45,murid:1},PI]],
  tamu:[kursi(SA,-1.01,.97,[[0,1.6],[0,1.05],[-.7,.97]]),kursi(SA,1.52,.86,[[0,1.6],[0,.9],[1.2,.9]])]},
 [KM]:{f:'universitas-tanjung',p:[-.35,16.6,PI],w:5,d:2.7,R:[5.05,2.75],Rp:[0,-.05],top:4.4,eng:[0,.4,1.25],pijak:lantai(2.5,1.95),kolam:[[0,.12,0,4.6,2.4],[0,.12,1.7,4,.8]],muka:[[0,2],[0,1.6],[0,.95]],jaga:[6.5,21],
  tetap:[...kelas([-2.05,-1.53,-1.01],[-.5,.1,.7],8,'#5a4a8a','#3a3f4a'),[-1.53,-.98,TN+.1,0,baju('#26343c')],[1.2,-.63,DD,1,{...baju('#3f9a5c'),murid:1},PI],[2.04,-.63,DD,1,{...baju('#ee8b34'),murid:1},PI],[1.62,.42,DD,1,{...baju('#c9a13a'),murid:1},PI]],
  tamu:[kursi(KM,-1.01,.97,[[0,1.6],[0,1.05],[-.7,.97]]),kursi(KM,1.2,.42,[[0,1.6],[0,.72],[.9,.72]])]},
 [NB]:{f:'spbu-jalan-utama',p:[-.6,21.5,H],w:5,d:4,R:[4.7,1.95],Rp:[0,-1.95],top:3.7,pijak:(x,z)=>x>-2.35&&x<3.4&&z<-.52?TN+.1:Math.abs(x)<1.78&&Math.abs(z-1)<.42?TN+.13:.04,kolam:[[0,.03,1,4.6,3],[0,.12,-1.9,4.2,1.7]],muka:[[0,-.6],[0,-1.3]],jaga:[0,24],
  tetap:[[1.35,-2.2,TN+.1,0,baju('#d23b36')],[0,.76,TN+.13,0,baju('#d23b36'),PI],[0,1.24,TN+.13,0,baju('#d23b36')]],
  tamu:[{y:TN+.1,spots:()=>[{x:1.1,z:-1.27,ry:PI,lewat:[[0,-.75],[0,-1.3]]},{x:-.3,z:-1.95,ry:-H,lewat:[[0,-.75],[0,-1.4]]}],max:()=>inH(6,22)?2:1,every:[9,22],when:()=>true,stay:[14,34],path:jalur,say:()=>['Kopi susu satu, Mbak','Ada pulsa, Mas?','Es krimnya habis?','Kembaliannya permen lagi…']}]}};
SEK.C=C;
/* bangunan baru; diletakkan di akhir daftar B supaya urutan simpanan lama tidak bergeser */
for(const n of[SD,SP,KM])if(!cari(n)){const c=C[n],b=addBuilding('sekolah',n,c.p[0],c.p[1],c.w,c.d,c.p[2],'Pemerintah');B0.push({kind:b.kind,name:b.name,owner:b.owner,status:b.status})}
{const s=cari(SA);if(s&&s.g&&s.park){for(const o of s.g.children.slice())if(o.userData.wheels)s.g.remove(o)}for(let i=RECTS.length-1;i>=0;i--){const r=RECTS[i];if(Math.hypot(r.x-.37,r.z-11.3)<.6&&Math.abs(r.hw-1.25)<.2)RECTS.splice(i,1)}}
const lengkap=b=>{const c=C[b.name],A=KDP.A[b.name];if(!A||!A.m||!b.g||b.gone)return;A.m.position.y=TN-b.g.position.y;const i=RECTS.indexOf(b.R),q=LW(b,c.Rp[0],c.Rp[1]);if(i>=0)RECTS.splice(i,1);b.R=mkRect(q[0],q[1],c.R[0],c.R[1],b.ry||0);RECTS.push(b.R);
 for(let i=TWINK.length-1;i>=0;i--)for(let p=TWINK[i].m;p;p=p.parent)if(p===b.g){TWINK[i].m.parent.remove(TWINK[i].m);TWINK.splice(i,1);break}
 if(!A.kecil&&SER[b.name]){A.kecil=1;const s=SER[b.name][2];c.tetap.forEach((t,k)=>{const p=A.org[k];if(!p||!t[4].murid)return;p.userData.kelas=k;if(s<1){p.userData.anak=1;p.scale.setScalar(s);const y=()=>p.position.y=t[2]+.46*(1-s);y();wait(.3,y)}})}};
/* gerombolan murid versi lama (09) diganti; dipanggil berulang karena jadwal bisa dibuat belakangan */
const bersihVis=()=>{for(let i=VIS.length-1;i>=0;i--){const V=VIS[i];if(!V.b||!C[V.b.name])continue;const A=KDP.A[V.b.name];if(A&&A.V&&A.V.includes(V))continue;for(const q of V.ppl)if(q.p&&q.tmp)world.remove(q.p);VIS.splice(i,1)}};bersihVis();
for(const n in C){Object.assign(C[n],{jauh:80,dalam:1,halus,lt:.1,lx:1,h:[]});KDP.C[n]=C[n];KMB.nm.add(n);glbMuat(C[n].f+'.glb',sc=>{KDP.A[n]={sc};const b=cari(n);if(!b){console.warn('[127] tak ada',n);return}kdpPasang(b);lengkap(b)})}
{const b0=build;build=function(b){const r=b0.apply(this,arguments);if(b&&C[b.name])try{lengkap(b)}catch(e){console.warn('[127]',e)}return r}}
/* ---------- lahan ---------- */
{const kena=(x,z)=>x>-8.65&&x<2.75&&z>9.2&&z<18.2||x>-3.65&&x<2.75&&z>=18.2&&z<24.5||x>-4.7&&x<=-3.65&&z>=18.2&&z<24.2,O=new THREE.Matrix4().makeScale(0,0,0),m=new THREE.Matrix4(),v=new THREE.Vector3(),sapu=()=>{const L=new Set();if(typeof GRASS!=='undefined')for(const k of['tufts','ferns','flowers'])if(GRASS[k])L.add(GRASS[k]);world.traverse(o=>{if(o.isInstancedMesh&&o.geometry.type==='ConeGeometry')L.add(o)});
  for(const im of L){im.updateWorldMatrix(true,false);let ch=0;for(let i=0;i<im.count;i++){im.getMatrixAt(i,m);v.setFromMatrixPosition(m).applyMatrix4(im.matrixWorld);if(v.y<1.2&&kena(v.x,v.z)){im.setMatrixAt(i,O);ch=1}}if(ch)im.instanceMatrix.needsUpdate=true}};kmbTebang(kena);sapu();wait(3,sapu);
 /* kendaraan pajangan lama di blok ini & di depan pintu keluar-masuk */
 const PT=SEK.pintu=[[-6.6,-4,6.8,9.9],[-1.7,1.2,6.8,9.9],[1.5,4.1,16,19.1],[1.5,4.1,23,25.2]],di=(x,z)=>PT.some(p=>x>p[0]&&x<p[1]&&z>p[2]&&z<p[3]);
 const usir=()=>{const jl=new Set(agents.map(a=>a.o));for(const m of movers)jl.add(m.o);for(const o of world.children.slice()){const U=o.userData,p=o.position;if(!U.wheels||jl.has(o)||MOVV.has(o)||U.sek||typeof me!=='undefined'&&me&&(me.veh===o||me.car===o)||cam.follow===o||TRM.parkir.gerak.some(b=>b.g===o)||!(kena(p.x,p.z)||di(p.x,p.z)))continue;PARKV.delete(o);const i=PCARS.indexOf(o);if(i>=0)PCARS.splice(i,1);const k=RECTS.findIndex(r=>Math.hypot(r.x-p.x,r.z-p.z)<.25&&r.hw<1.6&&r.hd<1.6);if(k>=0)RECTS.splice(k,1);world.remove(o)}};usir();wait(3,usir);
 /* kendaraan bernaskah tidak boleh berhenti / parkir di pintu: ujung rutenya dimundurkan */
 const mv0=mover;mover=function(o,pts,...r){try{const U=o&&o.userData;if(U&&U.wheels&&!U.sek&&pts&&pts.length>1){
   if(U.sekGeser&&di(pts[0][0],pts[0][1])&&!di(o.position.x,o.position.z)){let i=0;while(i<pts.length-1&&di(pts[i][0],pts[i][1]))i++;pts=[[o.position.x,o.position.z],...pts.slice(i)]}U.sekGeser=0;const z=pts[pts.length-1];
   if(di(z[0],z[1])){const P=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[i+1];P.push(a);if(b){const l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let t=.4;t<l;t+=.4)P.push([a[0]+(b[0]-a[0])*t/l,a[1]+(b[1]-a[1])*t/l])}}while(P.length>2&&di(P[P.length-1][0],P[P.length-1][1]))P.pop();if(!di(P[P.length-1][0],P[P.length-1][1])){pts=P;U.sekGeser=1}}}}catch(e){console.warn('[127 parkir]',e)}return mv0.call(this,o,pts,...r)};
 /* tiang lampu lalu lintas tepat di mulut KELUAR SPBU digeser ke pojok trotoar */
 const tiang=()=>{const a=TL.W1&&TL.W1.app.find(a=>Math.hypot(a.g.position.x-2.47,a.g.position.z-23.82)<.3);if(!a)return;const pg=world.children.find(o=>o.userData.lalin&&Math.hypot(o.position.x-2.47,o.position.z-23.82)<.3);if(pg){pg.position.x=1.1;pg.position.z=24.5;lalinTaruh(pg)}else{a.g.position.x=1.1;a.g.position.z=24.5;a.p=[1.1,24.5]}};wait(3,tiang)}
{const P=[],kotak=(x0,x1,z0,z1)=>P.push(x0,0,z0,x0,0,z1,x1,0,z1,x0,0,z0,x1,0,z1,x1,0,z0);kotak(-5.77,-.27,10,13.42);kotak(-5.62,-.41,9.2,10.01);kotak(-1.18,2.3,18.15,24.1);kotak(2.25,2.8,18.15,24.1);
 const g=new THREE.BufferGeometry(),n=P.length/3,N=new Float32Array(n*3);for(let i=0;i<n;i++)N[i*3+1]=1;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));const m=new THREE.Mesh(g,M2('#7b766f'));m.position.y=.031;m.receiveShadow=true;m.raycast=()=>{};m.userData.keep=m.userData.noink=1;m.name='aspal_sekolah';world.add(m);SEK.aspal=m}
glbMuat('halaman-pendidikan.glb',sc=>{const m=SEK.m=new THREE.Group();m.userData.keep=1;m.position.set(-2.95,TN,12);glbPasang(sc,m,(cari(SA)||{}).id,halus);world.add(m);for(const[x,z,w]of[[0,1.7,3.4],[-3,1.6,2.4],[2.9,1.6,2.4]])kolamCahaya(m,x,.04,z,w,w);
 for(const[x,z,w,d]of[[-5.72,9.88,.3,.3],[-.31,9.88,.3,.3],[2.22,21.4,.3,2.1],[-2.35,23.98,.8,.4],[-4.28,19.1,.4,.4],[-4.28,20.75,.4,.4]])RECTS.push(mkRect(x,z,w,d,0))});
/* ---------- kendaraan ---------- */
const MT=TRM.motor,PK=TRM.parkir,setir=(v,L,arah,kec,done,macet=0)=>{const k=new THREE.CatmullRomCurve3(L.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal'),b=v.userData.mtr?{g:v,l:.6,sd:.55,y:.045}:{g:v,l:1,y:.045};PK.gerak.push(b);b.jl={k,len:k.getLength(),s:0,arah,v:kec,macet,kec:0,done:()=>{const i=PK.gerak.indexOf(b);if(i>=0)PK.gerak.splice(i,1);done()}}};
const giliran=(f,boleh)=>{if(SEK.pakai||boleh&&!boleh()){wait(.35,()=>giliran(f,boleh));return}SEK.pakai=1;f()},jauh=()=>{for(let k=0;k<20;k++){const e=pick(EDGES);if(e.out||e.wide)continue;const p=e.pts[e.pts.length>>1];if(Math.hypot(p[0]+3,p[1]-12)>24&&Math.hypot(p[0]+3,p[1]-12)<75&&Math.hypot(p[0]-cam.t.x,p[1]-cam.t.z)>cam.dist*.35&&clearAt(p[0],p[1],null))return p}return null};
const PW=['#c2412f','#f6f4ef','#2b2420','#3f7fb5','#e3b23c','#7a8c96','#5e9a92','#8a9a6a'];
const baru=mtr=>{if(mtr){const v=MT.baru();v.userData.sek=1;return v}let v=SEK.gudang.pop();if(!v){const c=VCOL=pick(PW);v=vehicle('sedan');VCOL=null;v.userData.cat=c}const U=v.userData;U.stolen=0;U.sek=1;v.visible=true;v.rotation.set(0,0,0);return v},
 simpan=v=>{const U=v.userData;U.sek=0;U.sisiKanan=0;PARKV.delete(v);if(v.parent)v.parent.remove(v);if(U.mtr){MT.turun(v);MT.gudang.push(v);return}const i=PCARS.indexOf(v);if(i>=0)PCARS.splice(i,1);U.skP=null;if(SEK.gudang.length<4)SEK.gudang.push(v)};
/* jalan raya → menunggu di sisi kanan sebelum gapura (x=-7.2) */
function dekat(v,tiba){const X=jauh();if(!X)return false;let r=MT.rute(X[0],X[1],-4,8);if(r.length<2)return false;r=MT.potong(r.map(q=>[q[0],q[1]]),3.2);if(r.length<2)return false;SEK.jalan++;v.userData.sisiKanan=1;v.position.set(X[0],.04,X[1]);world.add(v);if(v.userData.mtr)MT.naik(v);mover(v,r,6,.6,tiba);return true}
const dariJalan=v=>[[v.position.x,v.position.z],[-6.45,8.68]],selesaiMasuk=v=>{SEK.pakai=0;SEK.jalan--;v.userData.sisiKanan=0};
/* P = lintasan di lahan → mulut keluar → jalan raya ke timur */
function keluar(v,P,done){setir(v,[...P,[-1.75,10.25],[-1.12,9.66],[-.25,8.85]],1,2.2,()=>{SEK.pakai=0;setir(v,[[v.position.x,v.position.z],[.55,8.62],[1.6,8.58]],1,2.6,()=>{const X=jauh()||ND.N1,R=MT.rute(1.8,8,X[0],X[1]).slice();while(R.length>2&&R[0][0]<2.2&&Math.abs(R[0][1]-8)<.8)R.shift();R.unshift([1.6,8]);mover(v,R,6,.6,()=>done())})})}
/* ---------- antar & jemput ---------- */
const JK={[SD]:[[-6,10.98],[-6,11.9],[-6.4,11.9]],[SP]:[[-.3,10.9],[.02,10.92],[.08,11.3],[.05,11.9],[.4,11.9]],[SA]:[[-6,10.98],[-6,14.35],[-5.62,14.35]],[KM]:[[-.3,10.9],[.02,10.92],[.08,11.3],[0,14.35],[-.35,14.35]]},MSKB={[SD]:[[0,.6],[-.2,.1]],[SP]:[[0,.6],[.2,.1]],[SA]:[[0,.8],[-.1,.1]],[KM]:[[0,.8],[-.1,.1]]},
 jalurAnak=(n,bay)=>{const b=cari(n);return[[(bay?-4.15:-2)-.42,10.98],...JK[n],...MSKB[n].map(q=>LW(b,q[0],q[1]))]},lepas=(n,p)=>MT.hapusOrang(n,p),
 orangDi=(n,p,at)=>{p.position.set(at[0],.04,at[1]);world.add(p);const A=KDP.A[n];(A.lain=A.lain||[]).push(p);return p};
const pintuB=(v,mau)=>{const U=v.userData;if(U.mtr)return;if(!U.pintuB){const d=new THREE.Group(),c=U.cat||'#7a8c96';d.userData.keep=1;box(d,.035,.27,.44,c,0,0,-.22,{edge:false});box(d,.025,.16,.36,'#8fd3ea',0,.27,-.22,{edge:false});d.position.set(-.41,.17,-.04);v.add(d);U.pintuB=d}const d=U.pintuB,a=d.rotation.y,b=mau?1.15:0;d.visible=true;tween(.35,k=>{d.rotation.y=a+(b-a)*k},()=>{if(!mau)d.visible=false})};
/* anak dibonceng di belakang pengendara motor */
const bonceng=(v,n)=>{const p=murid(n,1),s=p.scale.x;p.position.set(0,.38-.46*s+.02,-.3);p.rotation.y=0;v.add(p);sitDown(p);v.userData.anakB=p},lepasBonceng=v=>{const p=v.userData.anakB;if(p){v.remove(p);v.userData.anakB=null}};
const mulutBay=bay=>bay?[[-5.75,8.9],[-4.95,9.6],[-4.5,10.3],[-4.15,10.36]]:[[-5.75,8.9],[-4.75,9.8],[-3.8,10.32],[-2.35,10.36],[-2,10.36]];
function antar(n,jemput){const bay=n===SD||n===SA?1:0,v=baru(Math.random()<.35);if(!dekat(v,()=>giliran(()=>{SEK.bay[bay]=v;
   let p=null,naik=0;const K=jalurAnak(n,bay);
   if(jemput){p=orangDi(n,murid(n,1),K[K.length-1]);mover(p,K.slice().reverse(),1.15,0,()=>{naik=1})}
   setir(v,[...dariJalan(v),...mulutBay(bay)],1,2,()=>{selesaiMasuk(v);
    const pergi=()=>giliran(()=>{SEK.bay[bay]=null;SEK.hit[jemput?'jemput':'antar']++;keluar(v,bay?[[-4.15,10.36],[-2.9,10.36]]:[[-2,10.36]],()=>{lepasBonceng(v);simpan(v)})},()=>bay?!SEK.bay[0]:true);
    if(!jemput){pintuB(v,1);wait(.4,()=>{lepasBonceng(v);const q=orangDi(n,murid(n,1),K[0]);q.rotation.y=n===SD||n===SA?-H:H;if(Math.random()<.5)bubble(q,pick(['Dah, Ma!','Dah, Pa!','Uang jajannya mana?','Assalamualaikum!','Nanti jemput ya!']),1.6,'',1.3);wait(.9,()=>{mover(q,K,.95,0,()=>{SEK.hit.masuk[n]=(SEK.hit.masuk[n]||0)+1;lepas(n,q)});pintuB(v,0);wait(1.6,pergi)})});return}
    let sabar=0;const tunggu=()=>{if(!naik&&(sabar+=.3)<16){wait(.3,tunggu);return}pintuB(v,1);wait(.6,()=>{lepas(n,p);if(v.userData.mtr)bonceng(v,n);pintuB(v,0);wait(.8,pergi)})};tunggu()})},()=>bay?!SEK.bay[1]:!SEK.bay[0]&&!SEK.bay[1]))){simpan(v);return}
 if(v.userData.mtr&&!jemput)bonceng(v,n)}
SEK.antarAnak=antar;
/* ---------- petak guru & mahasiswa ---------- */
for(const x of[-3.38,-2.14,-.91]){const b=x>-1.6?1:1.25;SEK.mobil.push({x,z:12.15,v:null,res:0,m:[[-5.75,8.85],[-5,9.55],[-4.4,10.35],...(x>-3?[[x-1.12,10.58]]:[]),[x-.12,11.1],[x,11.7],[x,12.15]],r:[[x,12.15],[x,11.5],[x-b*.25,10.95],[x-b,10.6]],f:[[x-b,10.6],...(x<-1.6?[[x-b+.7,10.55]]:[]),...(x<-3?[[-2.6,10.5]]:[])]})}
for(const x of[-5.46,-4.88,-4.3])SEK.motor.push({x,z:12.2,mtr:1,v:null,res:0,m:[[-5.75,8.85],[-5.2,9.5],[x-.02,10.6],[x,11.4],[x,12.2]],r:[[x,12.2],[x,11.5],[x-.02,11.1],[x-.08,10.75]],f:[[x-.08,10.75],[x+.6,10.5],[-2.6,10.5]]});
const semua=[...SEK.mobil,...SEK.motor];
const TJ=[{n:SD,q:[1.1,.05,PI],l:[[0,1.3],[0,.4],[.5,.15]]},{n:SP,q:[-1.15,.08,PI],l:[[0,1.3],[0,.4],[-.5,.2]]},{n:SA,q:[1.15,-.08,PI],l:[[0,1.6],[0,.4],[.6,.05]]},{n:SA,q:[.3,-.6,H],l:[[0,1.6],[0,.6]]},{n:KM,q:[0,-.7,PI],l:[[0,1.6],[0,.4]]},{n:KM,q:[.55,-.28,H],l:[[0,1.6],[0,-.2]]}],
 siap=n=>{const A=KDP.A[n],b=cari(n);return A&&A.m&&b&&b.g&&b.g.parent&&inH(6,C[n].jaga[1])},tujuan=()=>{const L=TJ.filter(t=>!t.p&&siap(t.n));return L.length?pick(L):null};
const kaki=(s,t)=>{const b=cari(t.n),x=s.x+(s.mtr?.29:.62);return[[x,12.3],...({[SD]:[[x,13.8],[-6,13.8],[-6,11.9]],[SP]:[[x,13.8],[0,13.8],[0,11.9]],[SA]:[[x,14.35],[-5.62,14.35]],[KM]:[[x,14.35],[-.35,14.35]]})[t.n],...t.l.map(q=>LW(b,q[0],q[1])),LW(b,t.q[0],t.q[1])]},
 pemilik=(s,t,at)=>s.mtr?MT.pengendara(s.v,t.n,at):orangDi(t.n,person(),at);
const taruh=(s,v)=>{const U=v.userData;v.position.set(s.x,s.mtr?.045:.05,s.z);v.rotation.set(0,0,0);if(v.parent!==world)world.add(v);U.sek=1;s.v=v;s.res=0;PARKV.add(v);if(s.mtr)MT.turun(v);else{U.skP=s;if(!PCARS.includes(v))PCARS.push(v)}};
function datang(s){const v=baru(s.mtr);s.res=1;if(!dekat(v,()=>giliran(()=>setir(v,[...dariJalan(v),...s.m],1,2,()=>{selesaiMasuk(v);taruh(s,v);SEK.hit.parkir++;berkunjung(s)}),()=>!SEK.bay[0]&&!SEK.bay[1]))){s.res=0;simpan(v)}}
function berkunjung(s){const t=tujuan();if(!t)return;const K=kaki(s,t),v=s.v,p=pemilik(s,t,K[0]);t.p=p;v.userData.dalam=1;mover(p,K,1.1,0,()=>{p.rotation.y=(cari(t.n).ry||0)+t.q[2];if(Math.random()<.6)bubble(p,pick(t.n===KM?['Bimbingan dulu','Absen dulu ah','Presentasi hari ini!']:['Pagi, anak-anak!','Rapat guru jam berapa?','Koreksi ulangan dulu']),2,'',1.6);
  s.sisa=60+Math.random()*120;const tunggu=()=>{if(inH(6,C[t.n].jaga[1]-.4)&&((s.sisa-=2)>0||ramai())){wait(2,tunggu);return}v.userData.dalam=0;rest(p);pulang(s,t,p)};wait(2,tunggu)})}
function pulang(s,t,p){const v=s.v,K=kaki(s,t).reverse();s.pul=1;if(!p){p=pemilik(s,t,K[0]);t.p=p}mover(p,K,1.1,0,()=>{s.pul=0;t.p=null;
  if(!v||v.userData.stolen||s.v!==v){bubble(p,pick(['Lho, mobil saya mana?!','Mobilku hilang!!']),2.6,'bad',1.6);wait(3,()=>mover(p,[K[K.length-1],[s.x+.62,13.8],[-6,13.8],[-6,9.6]],1.7,0,()=>lepas(t.n,p)));return}
  if(s.mtr&&p.userData.kgW)v.userData.kgW=p.userData.kgW;lepas(t.n,p);if(s.mtr)MT.naik(v);s.res=1;PARKV.delete(v);giliran(()=>setir(v,s.r,-1,s.mtr?.9:1.1,()=>wait(.25,()=>{s.v=null;s.res=0;SEK.hit.pulang++;keluar(v,s.f,()=>simpan(v))})),()=>!SEK.bay[0]&&!SEK.bay[1])})}
Object.assign(SEK,{semua,kaki,TJ,datang,pulang});for(const s of[SEK.mobil[0],SEK.mobil[2],SEK.motor[0],SEK.motor[2]])taruh(s,baru(s.mtr));
/* pencurian mobil: keluar lewat gapura dulu, baru kabur (33) */
{const di=(x,z)=>x>-5.9&&x<-.1&&z>10&&z<13.5,c0=curiJalur;curiJalur=function(P){return di(P.x,P.z)?[[P.x,P.z],[P.x-.6,10.7],[-1.2,9.7],[.6,8.4]]:c0.apply(this,arguments)}}
{const d0=driveOff;driveOff=function(v,W0,maf,actor){const s=v.userData.skP;if(!s)return d0.apply(this,arguments);const U=v.userData,th=this;U.stolen=1;PARKV.delete(v);if(s.v===v)s.v=null;s.res=1;if(!maf){me.busy=1;if(me.o)me.o.visible=false}cam.follow=v;bubble(v,'Brrm…',1.2,'',1.8);
 giliran(()=>setir(v,s.r,-1,2,()=>setir(v,[...s.f,[-1.75,10.25],[-1.12,9.66],[-.25,8.85],[.6,8.6]],1,3.4,()=>{s.res=0;U.skP=null;U.sek=0;SEK.pakai=0;const n0=(S.stolenSpots||[]).length;d0.call(th,v,new THREE.Vector3(v.position.x,v.position.y,v.position.z),maf,actor);const Q=S.stolenSpots;if(Q&&Q.length>n0)Q.pop()},6),6))}}
/* ---------- jadwal ---------- */
let tA=2,tP=3,gl=0;const URUT=[SP,SD,KM,SA,SP,SD];
const atur=dt=>{for(const s of semua){if(s.v&&!s.v.parent)s.v=null;if(s.mtr&&s.v&&!s.res&&s.v.userData.kgRider&&(s.v.userData.kgRider.r.visible||s.v.userData.kgRider.I))MT.turun(s.v)}if(S.curiPesan)return;
 if(ramai()){tA-=dt;if(tA<=0&&SEK.jalan<3&&!(S.curiPesan)){const n=URUT[gl++%URUT.length];if(siap(n))antar(n,SEK.jemput());tA=2.5+Math.random()*3}return}
 tP-=dt;if(tP>0)return;const bebas=semua.filter(s=>s.v&&!s.res&&!s.pul&&!s.v.userData.dalam&&!s.v.userData.stolen),ksg=semua.filter(s=>!s.v&&!s.res),n=semua.length-ksg.length;
 if(!inH(5.7,20)){tP=6+Math.random()*8;if(n>1&&bebas.length){const t=TJ.find(t=>!t.p);if(t)pulang(pick(bebas),t)}return}
 if(!inH(5.7,15.5)){tP=8+Math.random()*10;if(n>3&&bebas.length&&Math.random()<.6){const t=TJ.find(t=>!t.p&&siap(t.n));if(t)pulang(pick(bebas),t)}else if(n<3&&ksg.length&&SEK.jalan<1)datang(pick(ksg));return}
 const pagi=inH(5.7,6.7);tP=pagi?2+Math.random()*3:9+Math.random()*12;if(ksg.length>(pagi?0:1)&&SEK.jalan<2&&!(RAIN.on&&RAIN.k>.5&&Math.random()<.5))datang(pick(ksg));else if(!pagi&&bebas.length&&Math.random()<.5){const t=TJ.find(t=>!t.p&&siap(t.n));if(t)pulang(pick(bebas),t)}};
/* ---------- SPBU: isi bensin searah ---------- */
delete FUEL.S[NB];const E=EDGES.find(e=>e.a==='P1'&&e.b==='W1'||e.a==='W1'&&e.b==='P1'),DR=E.b==='W1'?1:-1,SPJ=SEK.spbu={a:[null,null],k:null,t:3,masuk:0,isi:0,keluar:0},zK=24.4,sK=DR>0?(zK-8)/18*E.len:(26-zK)/18*E.len;
const kosong=a=>{const kn=o=>o!==a.o&&o.visible&&o.position.x>2.7&&o.position.x<4.15&&o.position.z>20.4&&o.position.z<25.6;if(agents.some(b=>b.kind==='p'&&b.st==='out'&&!b.dead&&b.o.visible&&b.o.position.x>1.2&&b.o.position.x<3.9&&b.o.position.z>22.3&&b.o.position.z<25))return false;return!VEH.some(b=>b!==a&&!b.dead&&b.st==='out'&&!b.pit&&kn(b.o))&&![...MOVV].some(o=>o.parent&&kn(o))};
/* pembeli minimarket sedang menyeberang mulut MASUK */const orangLewat=()=>{const A=KDP.A[NB];return!!(A&&A.V)&&A.V.some(V=>V.ppl.some(q=>q.p&&q.st!=='stay'&&q.p.position.x>-1.6&&q.p.position.x<3&&q.p.position.z>17.3&&q.p.position.z<19.6))};
/* pintu keluar tepat di garis henti W1: tunggu hijau; yang akan belok kiri boleh terus (rambu 139). lanjut = arah sesudah W1, dipilih saat itu juga */
const merahW1=a=>{const L=TL.W1,i=L?L.app.findIndex(q=>q.e===E):-1;if(i<0||i===L.g&&!L.yellow)return false;if(!a.sjN)a.sjN=pilihLanjut(a,'W1',E,DR);return!(L.app[i].terus&&a.sjN&&belok(E,DR,a.sjN.e,a.sjN.dir)===L.app[i].terus)};
function isi(a){const m=a.kind==='m'||(a.o.userData.len||2)<1.3,k=m?1:0,b=Math.abs(a.lat),K=posAt(E,DR,sK,-b),lama=(m?4:5)+Math.random()*2.5;SPJ.a[k]=a;SPJ.masuk++;a.pit=NB;a.next=a.nn=null;let n=0;const X=m?[-.57,21.5]:[1.4,21.5],G=m?[-.57,22.1]:[1.42,21.8];
 const cek=()=>{const p=SPJ.k;if(p&&p!==a&&!p.dead&&p.pit===NB&&SPJ.a.includes(p)||(!kosong(a)||merahW1(a)||typeof LLA!=='undefined'&&LLA.dilewati('W1',[[4,24.4],[4,26],[4,27.6]],a.o))&&++n<130){a.q.unshift([G[0],G[1],.35,0,cek]);return}SPJ.k=a};
 a.q=[[3.4,16.5],...(m?[[2.75,18.4],[.6,18.85],[-.2,19.1],[-.6,19.7],[-.6,20.6]]:[[3.15,18.1],[2.55,18.85],[1.8,19.7],[1.45,20.7]]),[X[0],X[1],lama,0,()=>{SPJ.isi++;bubble(a.o,pick(['Pertalite 50 ribu','Full tank, Bang','Isi bensin dulu','Pertamax 100 ribu','Mulai dari nol ya, Pak']),1.8)}],[G[0],G[1],.1,0,cek],...(m?[[-.56,23],[-.35,23.55],[.2,23.8],[1.2,23.85],[2.1,23.85],[2.9,23.95]]:[[1.55,22.6],[2.1,23.25],[2.85,23.75]]),[K[0],K[1]]];
 a.qdone=()=>{a.e=E;a.dir=DR;a.s=sK;a.prev=a.nn=null;a.next=a.sjN||null;a.sjN=null;a.ln=null;a.lk=a.mau=-b;a.v=1.4;a.lag=0;a.jam=0;a.pit=0;SPJ.a[k]=null;if(SPJ.k===a)SPJ.k=null;SPJ.keluar++}}
const cocok=a=>!a.dead&&a.kind!=='p'&&a.e===E&&a.dir===DR&&a.st==='out'&&a.o.visible&&!(a.q&&a.q.length)&&!(a.qw>0)&&!a.pit&&!a.follow&&!a.hold&&!a.bj&&!a.goHome&&selA!==a&&(a.o.userData.len||2)<2.45&&lajur(a)<0&&a.o.position.z>12.6&&a.o.position.z<15.6&&!SPJ.a[a.kind==='m'||(a.o.userData.len||2)<1.3?1:0];
const bensin=dt=>{for(let k=0;k<2;k++){const a=SPJ.a[k];if(a&&(a.dead||a.pit!==NB||!((a.q&&a.q.length)||a.qw>0))){if(a.pit===NB)a.pit=0;SPJ.a[k]=null}}
 for(const a of VEH)if(a.e===E&&a.dir===DR&&a.sjL!==1&&a.o.position.z>8.8&&a.o.position.z<12&&a.st==='out'){a.sjL=1;if(Math.random()<.5&&lajurKosong(a,-Math.abs(a.lat)))a.mau=-Math.abs(a.lat)}else if(a.sjL&&a.e!==E)a.sjL=0;
 SPJ.t-=dt;if(SPJ.t>0)return;SPJ.t=.25;if(orangLewat()||!cari(NB))return;const a=VEH.find(cocok);if(a&&a.sjC!==E.ix+'|'+Math.floor(T/20)){a.sjC=E.ix+'|'+Math.floor(T/20);if(Math.random()<.75){isi(a);SPJ.t=2.5}}};
/* mulut MASUK SPBU tetap kosong walau di depannya antre lampu merah */
{const jaga=o=>{const p=o.position;if(p.x<2.6||p.x>5.4||p.z<8||p.z>19||Math.cos(o.rotation.y)<.6)return 1e9;const l=(o.userData.len||2)/2,s=16.3-(p.z+l);if(s<-.12||s>7)return 1e9;const ada=q=>q!==o&&q.parent&&q.visible&&q.position.z>p.z+.2&&Math.abs(q.position.x-p.x)<.62&&q.position.z-(q.userData.len||2)/2<18.9+2*l+.4&&q.position.z+(q.userData.len||2)/2>16.3&&(q.userData.sjV||0)<.5&&!q.userData.sjPit;
  for(const a of VEH)if(!a.dead&&a.st==='out'&&!a.pit&&a.o!==o&&a.v<.6&&ada(a.o))return Math.max(0,s-.1)*2;return 1e9};SEK.jaga=jaga;
 const v0=vLimit;vLimit=function(a){const l=v0.apply(this,arguments);if(a.kind==='p'||a.e!==E)return l;const j=jaga(a.o);if(j<l){if(j<.3)a.red=1;return j}return l};
 const s0=stepMovers;stepMovers=function(dt){const L=[];for(const m of movers)if(m.o.userData.wheels){const j=jaga(m.o);if(j<m.sp){L.push([m,m.sp]);m.sp=j}}try{return s0.apply(this,arguments)}finally{for(const[m,v]of L)m.sp=v}}}
/* ---------- tik ---------- */
let tB=0;const tik=dt=>{if(!VEH)return;if(S.role)bensin(dt);
 /* murid duduk: datang bertahap pagi hari, pulang bertahap sore; jauh dari kamera tidak digambar */
 const cx=camera.position.x,cz=camera.position.z;for(const n in SER){const A=KDP.A[n];if(!A||!A.org||!A.b)continue;const z=n===KM?20:15.6;for(const p of A.org){const k=p.userData.kelas;if(k!==undefined)TAMPAK(p,inH(6.9+k*.2,z+k*.08),beratap(p,A.b))}}
 SEK.t-=dt;if(SEK.t>0)return;SEK.t=.5;if((tB-=.5)<=0){tB=5;bersihVis()}
 if(CHJ.m)for(const n in C){const A=KDP.A[n];if(!A||!A.m||A.m.userData.pendar)continue;A.m.userData.pendar=1;const c=C[n],k=new THREE.Mesh(POOLG,CHJ.m);k.position.set(0,.13,n===NB?-1.9:0);k.rotation.x=-H;k.scale.set(c.w*.95,n===NB?1.8:c.d*.9,1);k.renderOrder=3;k.raycast=()=>{};k.userData.keep=1;A.m.add(k)}
 if(S.role)atur(.5)};
{let t0=T,err=0;tween(1e12,()=>{const dt=Math.min(.05,Math.max(0,T-t0));t0=T;try{tik(dt)}catch(e){if(!err){err=1;console.warn('[127] tik',e)}}})}}
