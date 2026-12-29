/* Mafia: Kota Kecil — lampu plafon ruang pajang Showroom & Bengkel Jaya (03 kind 'show', mobil pajangan 30).
   3 lampu panjang di plafon + 4 lampu sorot; malam: kerucut cahaya, lantai & dinding belakang terang, mobil pajangan kena sorot.
   Hanya 2 mesh. Ruangannya teduh, jadi lampu menyala seharian: tipis saat siang, penuh saat malam. */
const LSR={m:null,lampu:null};
function lsrBuat(){const b=B.find(b=>b.kind==='show'&&b.lot&&b.g&&b.gl);if(!b||LSR.lampu||!CHJ.m)return;
 const GL=b.gl,xc=-b.w/2+GL/2,zb=-b.d/2,D=b.bd,zc=zb+D/2,yA=1.65,yL=.15;
 /* badan lampu (satu mesh, warna per titik) */
 const P=[],C=[],kotakL=(x,y,z,w,h,d,c)=>{let g=new THREE.BoxGeometry(w,h,d).toNonIndexed();const p=g.attributes.position;for(let i=0;i<p.count;i++){P.push(p.getX(i)+x,p.getY(i)+y,p.getZ(i)+z);C.push(...c)}};
 const HT_=[.13,.14,.15],PT_=[1,.95,.82],Z=[zc-.8,zc,zc+.8],SX=[xc-1.05,xc+1.05];
 for(const z of Z){kotakL(xc,yA-.035,z,GL*.62,.07,.17,HT_);kotakL(xc,yA-.08,z,GL*.6,.025,.12,PT_)}
 for(const x of SX)for(const z of[zc-.4,zc+.4]){kotakL(x,yA-.06,z,.11,.12,.11,HT_);kotakL(x,yA-.13,z,.085,.03,.085,PT_)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
 LSR.m=new THREE.MeshBasicMaterial({vertexColors:true});const L=new THREE.Mesh(g,LSR.m);L.raycast=()=>{};L.userData.keep=L.userData.noink=1;b.g.add(L);LSR.lampu=L;
 /* pendar: tiap bidang = 4 titik + uv di tekstur bulat lembut */
 const V=[],U=[],I=[],bid=(q,u)=>{const i=V.length/3;for(let k=0;k<4;k++){V.push(...q[k]);U.push(...u[k])}I.push(i,i+1,i+2,i,i+2,i+3)},PN=[[0,0],[1,0],[1,1],[0,1]];
 const yT=yA-.1,ker=[[.38,.5],[.62,.5],[1,1],[0,1]];
 for(const z of Z){bid([[xc-GL*.3,yT,z],[xc+GL*.3,yT,z],[xc+GL*.47,yL,z],[xc-GL*.47,yL,z]],ker)}
 for(const x of[xc-.8,xc,xc+.8])bid([[x,yT,zc-.85],[x,yT,zc+.85],[x,yL,zc+1.3],[x,yL,zc-1.3]],ker);
 /* lantai (dua lapis) & dinding belakang */
 bid([[xc-GL*.75,yL+.012,zc-D*.7],[xc+GL*.75,yL+.012,zc-D*.7],[xc+GL*.75,yL+.012,zc+D*.7],[xc-GL*.75,yL+.012,zc+D*.7]],PN);
 bid([[xc-GL*.5,yL+.016,zc-D*.3],[xc+GL*.5,yL+.016,zc-D*.3],[xc+GL*.5,yL+.016,zc+D*.55],[xc-GL*.5,yL+.016,zc+D*.55]],PN);
 bid([[xc-GL*.62,-.1,zb+.13],[xc+GL*.62,-.1,zb+.13],[xc+GL*.62,2.5,zb+.13],[xc-GL*.62,2.5,zb+.13]],PN);
 /* cahaya jatuh ke trotoar di depan & samping kaca */
 bid([[xc-GL*.55,.07,zb+D-.5],[xc+GL*.55,.07,zb+D-.5],[xc+GL*.55,.07,zb+D+1],[xc-GL*.55,.07,zb+D+1]],PN);
 const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(V,3));h.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));h.setIndex(I);
 LSR.mp=CHJ.m.clone();LSR.mp.visible=true;LSR.mp.color.set('#ffd9a0');const m=new THREE.Mesh(h,LSR.mp);m.renderOrder=-1;/* digambar sebelum kaca, kalau tidak tertutup kedalaman kaca */m.raycast=()=>{};m.userData.keep=m.userData.noink=1;b.g.add(m);LSR.pendar=m}
{const d0=dayNight;dayNight=function(){const r=d0.apply(this,arguments);if(!LSR.gagal)try{if(!LSR.lampu)lsrBuat();if(LSR.m){const k=Math.min(1,POOLM.opacity*1.6);LSR.m.color.setScalar(.9+.1*k);LSR.mp.opacity=.34+.5*k}}catch(e){LSR.gagal=1;console.warn('[lampu showroom]',e)}return r}}
