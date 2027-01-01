/* Mafia: Kota Kecil — NPC selalu memakai model terbaru, zoom in maupun zoom out (permintaan pemilik).
   Dulu (55/57): hanya 40 orang + 12 pengendara terdekat memakai model GLB, sisanya kembali ke model lama.
   Sekarang: siapa pun yang tampak di layar memakai GLB. Supaya ringan:
   - orang di luar layar tidak memegang salinan model (dikembalikan ke kolam), tubuh lamanya tetap tersembunyi;
   - yang jauh dari kamera memakai geometri ringan dari model yang SAMA (titik digabung per kotak kecil), tanpa garis tinta, pose tiap 2 frame. */
{const JAUH=30,TINTA=62,fr=new THREE.Frustum(),pm=new THREE.Matrix4(),sp=new THREE.Sphere(),LEPAS=[];let f=0;
/* geometri ringan: titik dalam satu kotak disatukan posisinya, warna (uv) & bobot tulang tiap sudut dipertahankan */
const ringan=g=>{const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,I=g.index;if(!P||!N||!U||!I||P.isInterleavedBufferAttribute)return g;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox,h=Math.max(b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z)/34,n=P.count,K=new Map(),kl=new Int32Array(n),S=[];
 for(let i=0;i<n;i++){const k=Math.floor((P.getX(i)-b.min.x)/h)*1e6+Math.floor((P.getY(i)-b.min.y)/h)*1e3+Math.floor((P.getZ(i)-b.min.z)/h);let j=K.get(k);if(j===undefined){j=S.length;K.set(k,j);S.push([0,0,0,0,0,0,0])}kl[i]=j;const s=S[j];s[0]+=P.getX(i);s[1]+=P.getY(i);s[2]+=P.getZ(i);s[3]+=N.getX(i);s[4]+=N.getY(i);s[5]+=N.getZ(i);s[6]++}
 const V=new Map(),ps=[],ns=[],us=[],wakil=[],ix=[],ada=new Set(),t=i=>{const j=kl[i],k=j+'_'+Math.round(U.getX(i)*48)+'_'+Math.round(U.getY(i)*48);let v=V.get(k);if(v===undefined){v=wakil.length;V.set(k,v);const s=S[j],l=Math.hypot(s[3],s[4],s[5])||1;ps.push(s[0]/s[6],s[1]/s[6],s[2]/s[6]);ns.push(s[3]/l,s[4]/l,s[5]/l);us.push(U.getX(i),U.getY(i));wakil.push(i)}return v};
 for(let i=0;i<I.count;i+=3){const a=I.getX(i),c=I.getX(i+1),d=I.getX(i+2),x=kl[a],y=kl[c],z=kl[d];if(x===y||y===z||x===z)continue;const k=[x,y,z].sort((p,q)=>p-q).join();if(ada.has(k))continue;ada.add(k);ix.push(t(a),t(c),t(d))}
 const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));r.setAttribute('normal',new THREE.Float32BufferAttribute(ns,3));r.setAttribute('uv',new THREE.Float32BufferAttribute(us,2));
 for(const nm of['skinIndex','skinWeight']){const A=g.attributes[nm],Q=new A.array.constructor(wakil.length*4);wakil.forEach((i,v)=>{Q[v*4]=A.getX(i);Q[v*4+1]=A.getY(i);Q[v*4+2]=A.getZ(i);Q[v*4+3]=A.getW(i)});r.setAttribute(nm,new THREE.BufferAttribute(Q,4,A.normalized))}
 r.setIndex(ix);r.boundingSphere=g.boundingSphere;return r};
KG.ringan=ringan;
/* bagian model per salinan: kulit (geometri penuh/ringan) & tinta */
const bagian=I=>{if(I.bg)return I.bg;const B=I.bg={k:[],t:[]};I.root.traverse(o=>{if(!o.isSkinnedMesh)return;if(o.userData.isInk||o.material===INKS){B.t.push(o);return}const g=o.geometry,R=I.T.gR||(I.T.gR=new Map());if(!R.has(g))R.set(g,ringan(g));B.k.push({o,a:g,b:R.get(g)})});/* tinta jauh: bentuk ringan yang sama */const q=B.k[0];if(q&&q.b!==q.a)B.t=B.t.map(o=>{const T=I.T;if(!T.gT){T.gT=new THREE.BufferGeometry();for(const n of['position','skinIndex','skinWeight'])T.gT.setAttribute(n,q.b.attributes[n]);T.gT.setAttribute('onorm',q.b.attributes.normal);T.gT.setIndex(q.b.index)}return{o,a:o.geometry,b:T.gT}});else B.t=B.t.map(o=>({o,a:o.geometry,b:o.geometry}));return B};
const detail=(I,d2)=>{const B=bagian(I),jh=KG.paksaRingan||(I.jh?d2>(JAUH-3)**2:d2>JAUH*JAUH),tn=d2<TINTA*TINTA;if(I.jh!==jh){I.jh=jh;for(const q of[...B.k,...B.t])q.o.geometry=jh?q.b:q.a}if(I.tn!==tn){I.tn=tn;for(const q of B.t)q.o.visible=tn}};
const kolam=I=>{const o=I.o;kgLepas(I);(I.T.pool=I.T.pool||[]).push(I);const j=KG.aktif.indexOf(I);if(j>=0)KG.aktif.splice(j,1);return o};
const tampakDunia=o=>{let v=1;for(let u=o;u;u=u.parent){if(u===scene)return v;if(!u.visible)v=0}return -1};
const layar=(o,r)=>{const e=o.matrixWorld.elements;sp.center.set(e[12],e[13]+.6,e[14]);sp.radius=r;return fr.intersectsSphere(sp)};
const jarak2=o=>{const e=o.matrixWorld.elements,c=(KG.kam||camera).position;return(e[12]-c.x)**2+(e[13]-c.y)**2+(e[14]-c.z)**2};
const urus=(o,n)=>{const U=o.userData,T=KG.T[U.kgNpc];if(!T||!T.siap)return;let I=U.kg;if(I&&I.key!==U.kgNpc)I=null;const s=tampakDunia(o);
 if(s!==1||!layar(o,I?4:2.6)){if(U.kg)kolam(U.kg);return s}
 if(!I){I=kgInstans(U.kgNpc);kgWarnaO(I,o);I.jh=I.jh||false;kgPasang(I,o);kgTubuh(o,31);KG.aktif.push(I)}
 detail(I,jarak2(o));I.lewat=I.jh&&(f+n)%2===1;return s};
KG.tiapFrame=1;KG.maksMotor=1e4;
kgLod=function(){f++;const km=KG.kam||camera;pm.multiplyMatrices(km.projectionMatrix,km.matrixWorldInverse);fr.setFromProjectionMatrix(pm);let n=0;
 for(const o of world.children)if(o.userData.limbs&&o.userData.kgNpc)urus(o,n++);
 /* orang di dalam grup lain (penumpang, penjaga toko): daftar KG.npc; yang sedang dilepas dari dunia diingat supaya tidak kembali ke model lama saat muncul lagi */
 for(let i=KG.npc.length-1;i>=0;i--){const o=KG.npc[i];if(o.parent===world)continue;if(urus(o,n++)===-1){o.userData.kgLp=(o.userData.kgLp||0)+1;if(o.userData.kgLp>300){KG.npc.splice(i,1);LEPAS.push(new WeakRef(o))}}else o.userData.kgLp=0}
 if(f%6===0)for(let i=LEPAS.length-1;i>=0;i--){const o=LEPAS[i].deref();if(!o){LEPAS.splice(i,1);continue}if(o.parent&&tampakDunia(o)>=0){LEPAS.splice(i,1);o.userData.kgLp=0;if(!KG.npc.includes(o))KG.npc.push(o)}}
 /* pengendara motor */kgLodMotor(cam.t,1e6);
 for(const o of world.children){const R=o.userData.kgRider;if(!R||!o.visible)continue;/* pembalap & pengendara lain di luar daftar warga */if(!R.I){const k=KG.T[R.key];if(!R.r.visible||!k||!k.siap||!k.pose||!k.pose[R.pose||'naik'])continue;const I=kgInstansNaik(R.key,R.pose);kgWarnaO(I,o);o.add(I.root);R.r.visible=false;R.I=I}
  const v=layar(o,2.6);R.I.root.visible=v;if(v)detail(R.I,jarak2(o))}};
}
