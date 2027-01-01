/* Mafia: Kota Kecil — Penjaga Showroom Jaya: model bertulang (24 tulang, 11 gerakan) di ruang beli mobil.
   Cara menyuruh dia:  PENJAGA.aksi('sapa')            → sekali, lalu kembali diam
                       PENJAGA.aksi('ketik',true)      → diulang terus sampai diganti
                       PENJAGA.aksi('diam')            → kembali diam
                       PENJAGA.ke(x,z)                 → berjalan ke titik itu di ruang showroom
   Gerakan: diam, jalan, sapa, tunjuk, jelaskan, ketik, angguk, hormat, tepuk, telepon, duduk.
   Tulang satuan: PENJAGA.tulang.head, .handL, .forearmR, dst. (kosong sampai model selesai dimuat) */
const PENJAGA=window.PENJAGA={g:new THREE.Group(),tulang:{},klip:{},kini:'',siap:false,tinggi:1.42,asal:[2.95,-2.95],hadap:-.42,tuju:null,mx:null};
{const P=PENJAGA;let akt=null,ulang=true,jeda=6,antre=null;
 P.g.userData.keep=1;P.g.position.set(P.asal[0],0,P.asal[1]);P.g.rotation.y=P.hadap;
 const main=(k,lp,f=.28)=>{const c=P.klip[k];if(!c)return false;if(akt===c&&lp&&ulang)return true;c.reset();c.setLoop(lp?THREE.LoopRepeat:THREE.LoopOnce,lp?Infinity:1);c.clampWhenFinished=true;c.enabled=true;c.setEffectiveWeight(1);c.play();if(akt&&akt!==c)akt.crossFadeTo(c,f,false);akt=c;ulang=lp;P.kini=k;return true};
 P.aksi=(k,terus)=>{if(!P.siap){antre=[k,terus];return true}if(!P.klip[k]){console.warn('[penjaga] gerakan tidak ada:',k);return false}P.tuju=null;jeda=7+Math.random()*6;return main(k,!!terus||k==='diam'||k==='jalan'||k==='duduk')};
 P.ke=(x,z,lalu)=>{P.tuju={x,z,lalu};if(P.siap)main('jalan',true)};
 const putar=(t,dt)=>{let d=(t-P.g.rotation.y)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;P.g.rotation.y+=Math.sign(d)*Math.min(Math.abs(d),dt*4);return Math.abs(d)};
 P.tik=dt=>{if(!P.siap)return;const t=P.tuju;if(t){const dx=t.x-P.g.position.x,dz=t.z-P.g.position.z,d=Math.hypot(dx,dz);if(d<.04){P.tuju=null;main('diam',true);if(t.lalu)t.lalu()}else{const s=putar(Math.atan2(dx,dz),dt)<.6?Math.min(d,dt*.95):0;P.g.position.x+=dx/d*s;P.g.position.z+=dz/d*s}}
  else{if(P.kini==='diam')putar(P.hadap,dt);if(!ulang&&akt&&akt.time>=akt.getClip().duration-.3)main('diam',true,.3);else if(P.kini==='diam'&&(jeda-=dt)<0){jeda=9+Math.random()*8;main(['jelaskan','angguk','tunjuk'][Math.floor(Math.random()*3)],false)}}
  P.mx.update(dt)};
 const x=new XMLHttpRequest();x.open('GET','model/penjaga-showroom.glb');x.responseType='arraybuffer';x.onerror=()=>console.warn('[penjaga] model tidak terbaca');
 x.onload=()=>{if(!x.response||!x.response.byteLength){console.warn('[penjaga] model tidak terbaca');return}new THREE.GLTFLoader().parse(x.response,'',gl=>{try{const r=gl.scene,bb=new THREE.Box3().setFromObject(r),s=P.tinggi/(bb.max.y-bb.min.y);r.scale.setScalar(s);r.position.y=-bb.min.y*s;let sk=null;
   r.traverse(o=>{if(o.isBone)P.tulang[o.name.replace(/[^a-z]/gi,'')]=o;if(!o.isMesh)return;sk=o;o.frustumCulled=false;o.castShadow=true;o.receiveShadow=false;const t=o.material.map;if(t)t.encoding=THREE.LinearEncoding;o.material=new THREE.MeshToonMaterial({map:t||null,gradientMap:gm,skinning:true});o.material.defines={CEL_RIM:'.5'}});
   /* garis tinta */const g=sk.geometry,p=g.attributes.position.array,na=g.attributes.normal.array,n=p.length/3,mp=new Map(),A=[],ix=new Int32Array(n),O=new Float32Array(n*3);for(let i=0;i<n;i++){const k=[0,1,2].map(q=>Math.round(p[i*3+q]*2000)).join();let j=mp.get(k);if(j===undefined){j=mp.size;mp.set(k,j);A.push([0,0,0])}ix[i]=j;for(let q=0;q<3;q++)A[j][q]+=na[i*3+q]}for(let i=0;i<n;i++){const a=A[ix[i]],l=Math.hypot(...a)||1;for(let q=0;q<3;q++)O[i*3+q]=a[q]/l}
   const ig=new THREE.BufferGeometry();for(const k of['position','skinIndex','skinWeight'])ig.setAttribute(k,g.attributes[k]);ig.setAttribute('onorm',new THREE.BufferAttribute(O,3));ig.setIndex(g.index);const mt=INKS.clone();mt.uniforms.k={get value(){return INK.uniforms.k.value*.5},set value(v){}};mt.uniforms.color=INK.uniforms.color;mt.vertexShader=mt.vertexShader.replace(/}\s*$/,'gl_Position.z+=.0035*gl_Position.w/max(1.,gl_Position.w);}');/* lebih tipis & didorong ke belakang supaya wajah bersih */const ink=new THREE.SkinnedMesh(ig,mt);ink.frustumCulled=false;ink.castShadow=false;ink.userData.isInk=1;sk.parent.add(ink);ink.bind(sk.skeleton,sk.bindMatrix);
   P.g.add(r);P.mx=new THREE.AnimationMixer(r);for(const c of gl.animations)P.klip[c.name]=P.mx.clipAction(c);P.siap=true;main('diam',true);if(P.tuju)main('jalan',true);else if(antre)P.aksi(...antre);antre=null}catch(e){console.warn('[penjaga]',e)}},e=>console.warn('[penjaga]',e))};x.send();
}
