/* Mafia: Kota Kecil — rambu "BELOK KIRI / KANAN JALAN TERUS" di tiang lampu merah yang bertanda TL app.terus (-1 kiri, 1 kanan; 04 kiriBebas, 136 LLA.kiriM).
   Papan biru menempel di tiang, menghadap pengemudi; ikut pindah / hilang bila lampunya digeser / dihapus lewat Editor Peta. */
const RBL=[];
{const bl=new THREE.MeshBasicMaterial({color:'#8d9298'}),kotak=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
const papan=t=>{const cv=document.createElement('canvas');cv.width=256;cv.height=192;const c=cv.getContext('2d'),X=x=>t<0?x:256-x;
 c.fillStyle='#f6f4ef';c.fillRect(0,0,256,192);kotak(c,7,7,242,178,14);c.fillStyle='#1f5fa8';c.fill();c.fillStyle=c.strokeStyle='#f6f4ef';
 c.lineWidth=19;c.lineJoin='round';c.beginPath();c.moveTo(X(66),164);c.lineTo(X(66),82);c.lineTo(X(48),82);c.stroke();c.beginPath();c.moveTo(X(18),82);c.lineTo(X(52),50);c.lineTo(X(52),114);c.closePath();c.fill();
 c.textAlign='center';c.textBaseline='middle';['BELOK',t<0?'KIRI':'KANAN','JALAN','TERUS'].forEach((s,i)=>{c.font='bold 36px sans-serif';c.fillText(s,X(166),39+i*39,145)});
 const tx=new THREE.CanvasTexture(cv);tx.anisotropy=4;return new THREE.MeshBasicMaterial({map:tx})};
for(const k in TL)for(const a of TL[k].app){if(!a.terus)continue;const g=new THREE.Group();g.userData.keep=1;const m=new THREE.Mesh(new THREE.BoxGeometry(.92,.69,.035),[bl,bl,bl,bl,papan(a.terus),bl]);m.position.set(0,.92,.17);m.scale.set(.58,.58,1);m.userData.keep=1;m.raycast=()=>{};g.add(m);world.add(g);RBL.push({a,g})}
const pas=()=>{for(const r of RBL){const p=r.a.g.position;r.g.position.set(p.x,0,p.z);r.g.rotation.y=r.a.g.rotation.y;r.g.visible=!r.a.hapus}};pas();
{const t0=lalinTaruh;lalinTaruh=function(){const r=t0.apply(this,arguments);pas();return r}}
{const h0=lalinHapus;lalinHapus=function(){const r=h0.apply(this,arguments);pas();return r}}}
