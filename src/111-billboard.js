/* Mafia: Kota Kecil — 111-billboard.js : semua billboard gaya baru (satu tiang, bingkai lampu bohlam, lampu sorot, titian teknisi). Billboard 3 digeser menjauh dari Gedung DPRD.
   Layar iklan tetap lewat b.setAd(judul, teks, warna latar, warna huruf) supaya aksi baliho (06) jalan seperti biasa. */
{const PS={'Billboard 3':[21.487,17.498,.723]},BBS={},AWAL=[['DISEWAKAN','Hubungi 0812-xxxx','#2f80c4','#fff'],['KOPI SENJA','Ngopi santai tiap sore','#e8692c','#fff'],['PASAR SEMBAKO','Murah, lengkap, dekat','#2f8073','#fff']];
const gelap=(c,k)=>'#'+new THREE.Color(c).multiplyScalar(k).getHexString();
function gambar(BBR,t1,t2,bg,fg){BBR.ad=[t1,t2,bg,fg];if(!BBR.cv){BBR.cv=document.createElement('canvas');BBR.cv.width=1024;BBR.cv.height=544;BBR.tx=new THREE.CanvasTexture(BBR.cv);BBR.tx.anisotropy=4;BBR.mat=new THREE.MeshBasicMaterial({map:BBR.tx})}
  const c=BBR.cv.getContext('2d'),W=1024,Hh=544,kopi=/^(KOPI|PASAR|DISEWAKAN)/.exec(t1)?.[1]||'',tk='#2b2420',cx=kopi?800:W/2,cy=kopi?330:Hh+40;c.fillStyle=bg;c.fillRect(0,0,W,Hh);
  /* sinar matahari dua warna */c.fillStyle=gelap(bg,.86);for(let i=0;i<14;i++){const a=i*Math.PI/7;c.beginPath();c.moveTo(cx,cy);c.arc(cx,cy,1300,a,a+Math.PI/14);c.fill()}
  c.fillStyle=gelap(bg,.62);c.fillRect(0,Hh-46,W,46);c.lineJoin='round';
  if(kopi){c.fillStyle='#ffd34f';c.strokeStyle=tk;c.lineWidth=10;c.beginPath();c.arc(800,300,168,0,7);c.fill();c.stroke();
    if(kopi==='KOPI'){
    c.lineWidth=26;c.beginPath();c.arc(906,338,44,-1.5,1.7);c.stroke();c.strokeStyle='#fff';c.lineWidth=10;c.beginPath();c.arc(906,338,44,-1.5,1.7);c.stroke();c.strokeStyle=tk;
    c.fillStyle='#fff';c.lineWidth=10;c.beginPath();c.moveTo(690,280);c.lineTo(910,280);c.quadraticCurveTo(905,440,840,452);c.lineTo(760,452);c.quadraticCurveTo(695,440,690,280);c.fill();c.stroke();c.fillStyle='#dcd3c4';c.beginPath();c.moveTo(858,290);c.lineTo(902,290);c.quadraticCurveTo(895,430,838,444);c.quadraticCurveTo(858,380,858,290);c.fill();
    c.fillStyle='#6b3d22';c.beginPath();c.ellipse(800,280,110,24,0,0,7);c.fill();c.stroke();c.fillStyle='#c2412f';c.beginPath();c.ellipse(800,470,140,18,0,0,7);c.fill();c.stroke();
    for(const x of[755,800,845]){c.strokeStyle=tk;c.lineWidth=20;const uap=()=>{c.beginPath();c.moveTo(x,236);c.bezierCurveTo(x-28,205,x+28,180,x,146);c.stroke()};c.lineCap='round';uap();c.strokeStyle='#fff';c.lineWidth=9;uap()}}
    if(kopi==='PASAR'){const bl=(x,y,r,w)=>{c.fillStyle=w;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.stroke()};c.strokeStyle=tk;c.lineWidth=10;c.fillStyle='#3f9a4a';for(const[x,a]of[[735,-.35],[775,0],[815,.3]]){c.save();c.translate(x,270);c.rotate(a);c.beginPath();c.ellipse(0,-55,26,72,0,0,7);c.fill();c.stroke();c.restore()}
      bl(870,265,46,'#d8352a');bl(800,285,40,'#ffb14a');bl(725,288,38,'#d8352a');c.fillStyle='#c98d4e';c.beginPath();c.moveTo(668,300);c.lineTo(932,300);c.lineTo(896,452);c.lineTo(704,452);c.closePath();c.fill();c.stroke();c.lineWidth=6;for(const y of[340,380,418]){c.beginPath();c.moveTo(668+(y-300)*.24,y);c.lineTo(932-(y-300)*.24,y);c.stroke()}for(const x of[735,800,865]){c.beginPath();c.moveTo(x,300);c.lineTo(800+(x-800)*.75,452);c.stroke()}}
    if(kopi==='DISEWAKAN'){c.strokeStyle=tk;c.lineWidth=10;c.save();c.translate(800,300);c.rotate(-.18);c.fillStyle='#d8352a';c.beginPath();c.moveTo(-70,-38);c.lineTo(70,-104);c.lineTo(70,104);c.lineTo(-70,38);c.closePath();c.fill();c.stroke();c.fillStyle='#fff';c.fillRect(-112,-40,44,80);c.strokeRect(-112,-40,44,80);c.beginPath();c.ellipse(70,0,24,104,0,0,7);c.fill();c.stroke();c.fillStyle='#3d4455';c.fillRect(-60,42,34,74);c.strokeRect(-60,42,34,74);c.lineCap='round';c.lineWidth=14;for(const[a,b,d,e]of[[116,-58,146,-76],[122,0,158,0],[116,58,146,76]]){c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke()}c.restore()}}
  const lebar=kopi?590:930,x=kopi?345:W/2,tulis=(t,y,px,w)=>{let s=px;do{c.font=w+' '+s+'px "Arial Black",Arial,sans-serif';s-=4}while(c.measureText(t).width>lebar&&s>24);c.textAlign='center';c.textBaseline='middle';const terang=new THREE.Color(fg).getHSL({}).l>.45;c.strokeStyle=terang?tk:'#fff';c.lineWidth=Math.max(8,s*.2);c.strokeText(t,x,y);c.fillStyle=fg;c.fillText(t,x,y)};
  const kata=t1.split(' ');if(kopi&&kata.length===2){tulis(kata[0],140,150,'900');tulis(kata[1],285,150,'900');tulis(t2,418,54,'bold')}else{tulis(t1,205,140,'900');tulis(t2,360,64,'bold')}
  BBR.tx.needsUpdate=true}
function pasang(b){if(!b||!b.g||b.gone||b.kind!=='billboard')return;const BBR=BBS[b.name]||(BBS[b.name]={}),P=PS[b.name];
  if(P&&Math.hypot(b.x-P[0],b.z-P[1])<3){b.x=P[0];b.z=P[1];b.ry=P[2];if(b.at)b.at=[P[0],P[1]];b.g.position.x=b.x;b.g.position.z=b.z;b.g.rotation.y=b.ry}
  for(const o of b.g.children)o.visible=false;if(!BBR.ad)gambar(BBR,...AWAL[b.id%3]);b.setAd=(...a)=>gambar(BBR,...a);
  const m=new THREE.Group();m.userData.keep=1;b.g.add(m);const E={edge:false,cs:false},S='#3d4455',K='#e3b23c',N='#25407a',lampu=glow('#ffe9a8'),Y0=2.15,W=3.2,T=1.76,yt=Y0+T;
  /* kaki beton, tiang tunggal, sabuk kuning */add(CYL(.46,.54,.2,8),'#c9c3b4',m,0,.1,-.12);add(CYL(.3,.36,.16,8),'#a8a294',m,0,.28,-.12);add(CYL(.13,.17,1.75,10),S,m,0,1.2,-.12);for(const y of[.62,.94])add(CYL(.18,.18,.1,10),K,m,0,y,-.12);add(CYL(.24,.15,.2,10),S,m,0,2.0,-.12);
  for(const s of[-1,1]){box(m,.07,.95,.07,S,s*.36,1.62,-.12,{rz:-s*.72,edge:false});}
  /* rangka belakang */box(m,W-.2,.12,.12,S,0,Y0+.22,-.16);box(m,W-.2,.12,.12,S,0,yt-.34,-.16);for(const x of[-1.1,0,1.1])box(m,.1,T-.2,.1,S,x,Y0+.1,-.17);
  /* papan & bingkai: navy tebal, list emas */box(m,W,T,.14,N,0,Y0,0);box(m,W+.1,.1,.24,K,0,yt,.03);box(m,W+.1,.1,.24,K,0,Y0-.1,.03);for(const s of[-1,1])box(m,.1,T+.2,.24,K,s*(W/2+.05),Y0-.1,.03);
  /* mahkota */box(m,1.5,.16,.14,N,0,yt+.1,.02);box(m,.9,.14,.14,N,0,yt+.26,.02);box(m,.96,.05,.18,K,0,yt+.4,.02);add(new THREE.OctahedronGeometry(.13,0),K,m,0,yt+.58,.02);
  /* bohlam keliling (menyala tetap) */const bh=new THREE.SphereGeometry(.042,8,6),B1=(x,y)=>add(bh.clone(),lampu,m,x,y,.115,{edge:false,noink:1,cs:false}),ix=W/2-.085,iy=T/2-.085,ym=Y0+T/2;for(let i=0;i<=15;i++)for(const s of[-1,1])B1(-ix+2*ix*i/15,ym+s*iy);for(let i=1;i<8;i++)for(const s of[-1,1])B1(s*ix,ym-iy+2*iy*i/8);
  /* titian teknisi + pagar + tangga */box(m,W-.3,.05,.36,'#8c8c86',0,Y0-.16,.32);for(let i=0;i<=6;i++)box(m,.03,.26,.03,S,-(W-.36)/2+i*(W-.36)/6,Y0-.11,.48,E);box(m,W-.3,.035,.035,S,0,Y0+.14,.48,{edge:false});
  for(const x of[-.09,.09])box(m,.03,1.75,.03,'#a8a294',x,.36,-.36,E);for(let i=0;i<8;i++)box(m,.18,.025,.025,'#a8a294',0,.5+i*.2,-.36,E);
  /* tiga lampu sorot di lengan atas */for(const x of[-1.05,0,1.05]){box(m,.04,.04,.5,S,x,yt+.12,.3,{edge:false});box(m,.26,.1,.16,S,x,yt+.03,.56);box(m,.2,.025,.11,lampu,x,yt+.008,.56,{edge:false,noink:1,cs:false})}
  mergeGroup(m);const pm=new THREE.Mesh(new THREE.PlaneGeometry(W-.3,T-.3),BBR.mat);pm.position.set(0,ym,.076);pm.userData.keep=1;m.add(pm);m.traverse(o=>{if(o.isMesh)o.userData.bid=b.id});
  /* cahaya malam: berkas sorot di papan, pantulan di trotoar */kolamCahaya(m,0,.06,1.0,3.6,2.4);if(CHJ.m)for(const x of[-1.05,0,1.05]){const k=new THREE.Mesh(POOLG,CHJ.m);k.position.set(x,yt-.35,.13);k.scale.set(1.2,1.3,1);k.renderOrder=3;k.raycast=()=>{};k.userData.keep=1;m.add(k)}
  const i=RECTS.indexOf(b.R);if(i>=0)RECTS.splice(i,1);b.R=mkRect(b.x,b.z,1.1,1.1,b.ry);RECTS.push(b.R);b.top=4.7}
{const b0=build;build=function(b){const r=b0.apply(this,arguments);if(b&&b.kind==='billboard')try{pasang(b)}catch(e){console.warn('[billboard]',e)}return r}}
for(const b of B)if(b.kind==='billboard')try{pasang(b)}catch(e){console.warn('[billboard]',b.name,e)}window.BBS=BBS}
