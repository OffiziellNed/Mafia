/* Mafia: Kota Kecil — Penanda, kamera, state permainan */
/* ---------- PENANDA ---------- */
const ring=new THREE.Mesh(new THREE.RingGeometry(1,1.25,32),new THREE.MeshBasicMaterial({color:0xD2693F,transparent:true,opacity:.9,side:THREE.DoubleSide}));
ring.rotation.x=-Math.PI/2;ring.visible=false;world.add(ring);
const markers=new Map();
function setMarker(b,on){if(on&&!markers.has(b.id)){const m=add(new THREE.ConeGeometry(.45,.9,4),glow('#e0523a'),world,b.x,b.top+1.6,b.z,{rx:Math.PI,cs:false});markers.set(b.id,m)}
  if(!on&&markers.has(b.id)){world.remove(markers.get(b.id));markers.delete(b.id)}}
function rebuild(b,kind,name,status){world.remove(b.g);b.kind=kind;if(name)b.name=name;if(status)b.status=status;b.tag=TAG[kind]||(kind==='cafeK'?'hiburan':null);build(b);if(markers.has(b.id)){setMarker(b,false);setMarker(b,true)}}

/* ---------- KAMERA ---------- */
const cam={t:new THREE.Vector3(25,0,28),dist:88,az:-.62,pol:.9};
function placeCam(){const s=Math.sin(cam.pol);camera.position.set(cam.t.x+cam.dist*s*Math.sin(cam.az),cam.dist*Math.cos(cam.pol),cam.t.z+cam.dist*s*Math.cos(cam.az));camera.lookAt(cam.t)}
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;if(w<700)cam.dist=Math.max(cam.dist,95);camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
const ptrs=new Map();let downPos=null,moved=0,lastPinch=null;
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY,btn:e.button,shift:e.shiftKey});downPos={x:e.clientX,y:e.clientY};moved=0;cv.classList.add('drag')});
cv.addEventListener('pointermove',e=>{
  if(!ptrs.size){hover(e);return}
  const p=ptrs.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);
  if(ptrs.size===2){const [a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y),ang=Math.atan2(b.y-a.y,b.x-a.x);
    if(lastPinch){cam.dist=clamp(cam.dist*lastPinch.d/d,22,150);cam.az-=(ang-lastPinch.a)}lastPinch={d,a:ang};return}
  if(p.btn===2||p.shift){cam.az-=dx*.006;cam.pol=clamp(cam.pol-dy*.004,.4,1.25);return}
  cam.follow=null;const k=cam.dist*.0017,ca=Math.cos(cam.az),sa=Math.sin(cam.az);
  cam.t.x-=(ca*dx+sa*dy)*k;cam.t.z-=(-sa*dx+ca*dy)*k;batasKam()});
/* batas geser mengikuti bangunan paling ujung di tiap sisi (termasuk yang dibangun belakangan) */
function batasKam(){let a=-10,b=64,c=-10,d=64;for(const q of B){if(!q||!isFinite(q.x)||!isFinite(q.z))continue;const r=Math.max(q.w||0,q.d||0)/2+6;a=Math.min(a,q.x-r);b=Math.max(b,q.x+r);c=Math.min(c,q.z-r);d=Math.max(d,q.z+r)}cam.t.x=clamp(cam.t.x,a,b);cam.t.z=clamp(cam.t.z,c,d);return[a,b,c,d]}
const up=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2)lastPinch=null;if(!ptrs.size){cv.classList.remove('drag');if(moved<6&&downPos)clickAt(e.clientX,e.clientY)}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',e=>{ptrs.delete(e.pointerId);lastPinch=null});
cv.addEventListener('wheel',e=>{e.preventDefault();cam.dist=clamp(cam.dist*Math.exp(e.deltaY*.0011),22,150)},{passive:false});
addEventListener('keydown',e=>{if(e.target.tagName==='BUTTON'&&(e.key===' '||e.key==='Enter'))return;const k=e.key.toLowerCase();if(k==='q')cam.az+=.08;if(k==='e')cam.az-=.08;
  const ca=Math.cos(cam.az),sa=Math.sin(cam.az);if(k==='w'){cam.t.x-=sa*1.5;cam.t.z-=ca*1.5}if(k==='s'){cam.t.x+=sa*1.5;cam.t.z+=ca*1.5}if(k==='a'){cam.t.x-=ca*1.5;cam.t.z+=sa*1.5}if(k==='d'){cam.t.x+=ca*1.5;cam.t.z-=sa*1.5}if(k==='escape')closePanel()});
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();
function hit(x,y){ndc.set(x/innerWidth*2-1,-(y/innerHeight)*2+1);ray.setFromCamera(ndc,camera);const h=ray.intersectObjects(world.children,true).find(i=>{const u=i.object.userData;return u&&(u.bid!==undefined||(u.aid!==undefined&&agents[u.aid].o.visible))});
  if(!h)return null;const u=h.object.userData;return u.aid!==undefined?{a:agents[u.aid]}:{b:B[u.bid]}}
let hvT=0;const tip=$('#tip');
function hover(e){const now=performance.now();if(now-hvT<70)return;hvT=now;const r=hit(e.clientX,e.clientY);
  if(r){tip.textContent=r.a?r.a.id.nama+' · '+r.a.id.job:r.b.name;tip.style.display='block';tip.style.left=(e.clientX+14)+'px';tip.style.top=(e.clientY+10)+'px';cv.style.cursor='pointer'}else{tip.style.display='none';cv.style.cursor=''}}
function clickAt(x,y){const r=hit(x,y);if(r&&r.a&&!r.a.dead)openPerson(r.a);else if(r&&r.b)openPanel(r.b);else{closePanel();if(S.role&&me.o&&!me.busy){const g=groundAt(x,y);if(g){walkTo(g.x,g.z);bubble(g.clone(),'•',.6,'float',0)}}}}

/* ---------- STATE ---------- */
const ROLES={preman:'Preman',mafia:'Mafia',aparat:'Aparat',pemerintah:'Pemerintah'};
const PANGKAT=['Bripda','Brigadir','Ipda','Iptu','AKP','Kompol','AKBP (Kapolres)'];
const S={day:1,role:null,wallet:0,bank:0,heat:8,dendam:0,unemp:14,unempMod:0,appr:58,apprMod:0,kas:120,mafiaRel:60,anak:0,judi:0,beking:0,pangkat:1,prestasi:0,tip:0,hide:0,bansos:0,speed:1,paused:false,used:{},flags:{},queue:[],dead:0};
const jt=n=>{const v=Math.round(n*1e6);return(v<0?'−':'')+'Rp '+Math.abs(v).toLocaleString('id-ID')};const mil=n=>{const v=Math.round(n*1e9);return(v<0?'−':'')+'Rp '+Math.abs(v).toLocaleString('id-ID')};
const owned=t=>B.filter(b=>b.owner==='Kamu'&&(!t||b.tag===t));
const logL=$('#logL');
/* batch8: kalender — 1 minggu Senin–Minggu, 1 bulan = 4 minggu = 28 hari, 1 tahun = 4 bulan = 112 hari. S.cal/S.day tetap angka internal. */
const HARI=['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'];
function calOf(c){const d=Math.max(1,c|0)-1;return{wd:HARI[d%7],dm:d%28+1,mon:Math.floor(d/28)%4+1,yr:Math.floor(d/112)+1,wk:Math.floor(d/7)}}
function tgl(c,f){const k=calOf(c==null?S.cal||1:c);return f==='s'?k.wd.slice(0,3)+' '+k.dm+'/'+k.mon:f==='h'?k.wd+', '+k.dm+' Bln '+k.mon:k.wd+', '+k.dm+' Bulan '+k.mon+' · Tahun '+k.yr}
/* tglT: tanggal untuk angka tick ekonomi (S.day naik tiap ECON clk) */
function tglT(t){try{const c=clk+(t-S.day)*ECON,h=hourOf(c);return tgl(1+Math.floor((c+MIDOFF)/DAYLEN),'s')+' pk '+String(Math.floor(h)).padStart(2,'0')+'.'+String(Math.floor(h%1*60)).padStart(2,'0')}catch(e){return 'hari ke-'+t}}
function log(msg,cls){const li=document.createElement('li');if(cls)li.className=cls;const i=document.createElement('i');i.textContent=tgl(S.cal||1,'s');li.append(i,document.createTextNode(msg));logL.prepend(li);while(logL.children.length>40)logL.lastChild.remove()}
const usedToday=id=>S.used[id]!==undefined&&S.day-S.used[id]<(ACD[id]||1);
const ACD={demo:3,gerebek:2,singkir:3,markup:2,buzzer:2};

/* jarak tampak orang di kawasan: ikut zoom, supaya tidak lenyap saat kamera menjauh */
const LIHAT=()=>Math.max(75,cam.dist*1.8);
/* orang yang sedang terlihat di layar tidak pernah dimunculkan / disembunyikan mendadak oleh aturan jam, hujan, atau jarak: ditunda sampai di luar layar.
   Pengecualian: orang di bawah atap (dari sudut kamera mana pun tertutup bangunan) boleh, karena memang tidak kelihatan. */
const LYR={f:new THREE.Frustum(),m:new THREE.Matrix4(),v:new THREE.Vector3(),t:-1,k:null};
const diLayar=o=>{if(LYR.t!==T){LYR.t=T;camera.updateMatrixWorld();LYR.k=LYR.k||new THREE.Matrix4();LYR.k.copy(camera.projectionMatrix);LYR.k.elements[0]*=.93;LYR.k.elements[5]*=.93;/* sedikit lebih lebar dari layar */LYR.f.setFromProjectionMatrix(LYR.m.multiplyMatrices(LYR.k,LYR.m.copy(camera.matrixWorld).invert()))}const v=o.getWorldPosition(LYR.v);v.y+=.6;return LYR.f.containsPoint(v)};
function TAMPAK(p,buka,atap){const w=p.getWorldPosition(LYR.v),jr=Math.hypot(w.x-camera.position.x,w.z-camera.position.z),mau=!!buka&&jr<(atap?60:LIHAT());if(mau===p.visible)return;if(atap||!diLayar(p))p.visible=mau}
