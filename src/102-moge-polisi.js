/* Mafia: Kota Kecil — moge patroli Polres: bentuk motor mafia (mafiaBike 04b) versi polisi, putih-biru + kaca depan, box samping, lampu strobo.
   Parkir di halaman Polres (pengganti dua Vespa). Berkala seorang polisi keluar dari Polres, naik, keliling kota dengan strobo merah-biru
   menyala, pulang, mundur ke tempat parkir, lalu masuk lagi ke Polres. Saat parkir semua lampunya mati (92). */
const MGPOL={o:null,st:'parkir',p:null,trip:0,halo:[]};
function motorPolisi(){const g=new THREE.Group(),U=g.userData,PT='#f4f3ee',BR='#2456a8',CH='#d9d6cf';U.wheels=[];U.len=1.35;U.hw=.26;U.polisi=1;mafiaBike(g);
  const hitam=MP('#1c1c20','cat'),krem=MP('#e6e2d6');g.traverse(o=>{if(!o.isMesh)return;if(o.material===hitam)o.material=MP(PT,'cat');else if(o.material===krem)o.material=MP(BR)});
  /* kaca depan, garis biru, box samping, pelindung mesin */
  box(g,.24,.15,.015,'#a9dcea',0,.73,.46,{edge:false,cs:false}).rotation.x=-.35;box(g,.27,.07,.05,PT,0,.68,.47,{edge:false,cs:false}).rotation.x=-.35;
  for(const s of[-1,1]){box(g,.13,.22,.34,PT,s*.23,.34,-.47,{edge:false}).userData.ink=1;box(g,.135,.05,.345,BR,s*.23,.41,-.47,{edge:false,cs:false});
    vtext(g,'POLISI','rgba(0,0,0,0)','#2456a8',.26,.075,s*.302,.385,-.47,s*Math.PI/2);
    seg(g,[s*.1,.42,.24],[s*.25,.36,.2],.016,.016,MP(CH,'kilap'));seg(g,[s*.25,.36,.2],[s*.25,.2,.12],.016,.016,MP(CH,'kilap'));seg(g,[s*.25,.2,.12],[s*.1,.14,.08],.016,.016,MP(CH,'kilap'))}
  box(g,.46,.03,.16,'#2b2b30',0,.55,-.56,{edge:false,cs:false});seg(g,[0,.56,-.6],[0,.98,-.62],.016,.014,MP(CH,'kilap'));
  /* strobo: pasangan depan & tiang belakang, bergantian merah/biru (berkedip oleh stepMovers 08) */
  U.siren=[-1,1].map(s=>{const c=s<0?'#ff2d2d':'#2f6bff',m=glowBox(g,.1,.09,.09,c,s*.055,.96,-.62),d=new THREE.Mesh(BX(.07,.06,.05),glow(c));d.position.set(s*.13,-.36,1.06);m.add(d);m.userData.keep=d.userData.keep=1;
    /* pantulan cahaya di aspal */const h=new THREE.Mesh(new THREE.PlaneGeometry(2.6,2.6),new THREE.MeshBasicMaterial({color:c,map:typeof GLOWT!=='undefined'?GLOWT:null,transparent:true,opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending}));
    h.rotation.x=-Math.PI/2;h.position.set(s*.25,-.97,.6);h.userData.keep=1;h.castShadow=h.receiveShadow=false;h.renderOrder=2;h.raycast=()=>{};h.visible=false;m.add(h);MGPOL.halo.push(h);return m});
  vehStyle(g,3);U.grip=[.27,.79,.25];
  riderPisah(g,'polisi',{jk:'#7a6a45',pn:'#2f2a26',hm:'#f4f3ee',sy:.6,sz:-.16,hy:.79,hz:.25,lean:.05});U.kgRider.r.visible=false;return g}
{const PI=Math.PI,O={x:41.2,z:17,ry:-PI/2},W=(x,z)=>LW(O,x,z),PX=6.42,PZ=.4,Y=.05,NM='Polres Tanjung Sari',M_=MGPOL;
const nyala=on=>{for(const h of M_.halo)h.visible=on;const U=M_.o.userData;if(!on)U.siren.forEach(m=>m.visible=true)};
const naik=on=>{const R=M_.o.userData.kgRider;if(!on&&R.I)kgTurunMotor(M_.o);R.r.visible=on;M_.naik=on};
/* pengendara GLB polisi (pose naik dari rangka yang sama) saat dekat kamera; jauh = pengendara sederhana */
const lod=()=>{const R=M_.o.userData.kgRider;if(!M_.naik)return;const T_=KG.T.polisi,S_=KG.T.preman;if(!T_||!T_.siap)return;
  if(!(T_.pose&&T_.pose.naik)){if(!(S_&&S_.pose&&S_.pose.naik))return;T_.pose=Object.assign({},T_.pose,{naik:S_.pose.naik})}
  const d=Math.hypot(M_.o.position.x-cam.t.x,M_.o.position.z-cam.t.z),dekat=d<KG.jarak+KG.jarakZoom*cam.dist;
  if(dekat&&!R.I){const I=kgInstansNaik('polisi','naik');kgWarnaO(I,M_.o);I.root.position.y=.07;M_.o.add(I.root);I.root.visible=true;R.r.visible=false;R.I=I}else if(!dekat&&R.I)kgTurunMotor(M_.o)};
const pintu=()=>{const b=named[NM];return[LW(b,-1.4,.6),LW(b,-1.4,2.3)]};
const orang=at=>{const p=person({shirt:'#7a6a45',pants:'#2f2a26',type:.45});p.position.set(at[0],.1,at[1]);world.add(p);return p};
const parkir=()=>{const q=W(PX,PZ);M_.o.position.set(q[0],Y,q[1]);M_.o.rotation.y=O.ry;nyala(false);M_.st='parkir';M_.t=T+45+R()*60};
const tujuan=()=>{const K=Object.keys(ND);for(let i=0;i<30;i++){const n=ND[K[R()*K.length|0]],x=n.x!=null?n.x:n[0],z=n.z!=null?n.z:n[1];if(Math.hypot(x-M_.o.position.x,z-M_.o.position.z)>18&&!(typeof onOut==='function'&&onOut(x,z)))return[x,z]}return null};
const pulang=()=>{const o=M_.o,D=W(PX,3.6),F=W(PX,1.6);let r=route(o.position.x,o.position.z,D[0],D[1]);if(r.length<2)r=[[o.position.x,o.position.z],D];M_.st='pulang';
  mover(o,r,3.2,.6,()=>{const A=[o.position.x,o.position.z],q=W(PX,PZ),m=mover(o,[A,F,q],1.1,0,()=>{naik(false);parkir();M_.st='turun';const at=W(PX+.45,PZ),p=orang(at),[d0,d1]=pintu();mover(p,[at,W(PX+.45,1.7),d1,d0],1,0,()=>{world.remove(p);M_.st='parkir'})});m.rev=1})};
const keliling=()=>{const o=M_.o;if(M_.trip--<=0){pulang();return}const q=tujuan();if(!q){pulang();return}const r=route(o.position.x,o.position.z,q[0],q[1]);if(r.length<2){pulang();return}M_.st='patroli';mover(o,r,3.4,.6,keliling)};
const berangkat=()=>{const [d0,d1]=pintu(),at=W(PX+.45,PZ),p=orang(d0);M_.st='naik';M_.trip=3+(R()*3|0);
  mover(p,[d0,d1,W(PX+.45,1.7),at],1,0,()=>{world.remove(p);naik(true);lod();nyala(true);wait(.8,()=>{const A=W(PX,PZ),D=W(PX,3);mover(M_.o,[A,W(PX,1.6),D],1.6,0,keliling)})})};
M_.berangkat=berangkat;
M_.o=motorPolisi();world.add(M_.o);parkir();M_.t=T+12;
tween(1e12,()=>{try{if(T<(M_.k||0))return;M_.k=T+.25;lod();if(M_.st==='parkir'&&T>M_.t&&typeof DEMO!=='undefined'&&!DEMO&&named[NM])berangkat()}catch(e){if(!M_.err){M_.err=1;console.warn('[moge polisi]',e)}}})}
