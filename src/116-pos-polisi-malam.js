/* Mafia: Kota Kecil — lampu malam Pos Polisi (Alun-alun, Pelabuhan): kaca kabin memakai PKM.kaca sehingga menyala hangat + berpendar lembut
   lewat 91-cahaya-jendela, ditambah cahaya lampu teras di lantai & dinding meja jaga. Siang hari kacanya tetap gelap seperti semula.
   Ukuran mengikuti case'pos' di 03-bangunan. */
/* Pos Polisi Selatan dihapus (slot B tetap, ditandai gone seperti 110) */
{const b=B.find(b=>b.name==='Pos Polisi Selatan');if(b){rmR(b);b.gone=1;b.kind='hapus';b.tag=null;delete named[b.name];if(b.g)world.remove(b.g)}}
{const PSM=window.PSM={n:0,antre:[]};
function pasang(b){if(!b||b.kind!=='pos'||!b.g||b.gone||b.g.userData.psm)return;b.g.userData.psm=1;PSM.n++;
  if(!PKM.kaca){PKM.kaca=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:gm});PKM.kaca.userData.shared=1}
  const w=b.w,d=b.d,PW=w+.55,cw=w*.62,cx=PW/2-.08-cw/2,P=[],N=[],C=[],c=new THREE.Color('#1d232b');
  const kaca=(o,u,n,lw,lh)=>{const q=(s,t)=>[o[0]+u[0]*s*lw/2,o[1]+t*lh/2,o[2]+u[2]*s*lw/2];for(const v of[q(-1,-1),q(1,-1),q(1,1),q(-1,-1),q(1,1),q(-1,1)]){P.push(...v);N.push(...n);C.push(c.r,c.g,c.b)}};
  kaca([cx,.955,d/2+.037],[1,0,0],[0,0,1],.54,.49);kaca([cx+cw/2+.029,.95,-.15],[0,0,-1],[1,0,0],.44,.44);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
  const m=new THREE.Mesh(g,PKM.kaca);m.userData.keep=1;m.raycast=()=>{};b.g.add(m);PSM.antre.push(b)}
/* cahaya lampu teras (bahan pendar bersama 91, dibuat saat dayNight pertama jalan) */
function teras(b){const w=b.w,d=b.d,PW=w+.55,cw=w*.62,cx=PW/2-.08-cw/2,x0=-PW/2+.15,x1=cx-cw/2,x=(x0+x1)/2;
  for(const[px,y,z,lw,lh,rx,ry]of[[x,.14,0,(x1-x0)*1.5,d*1.25,-Math.PI/2,0],[x1-.03,.85,0,d*1.1,1.3,0,-Math.PI/2]]){const p=new THREE.Mesh(POOLG,CHJ.m);p.position.set(px,y,z);p.rotation.set(rx,ry,0);p.scale.set(lw,lh,1);p.renderOrder=3;p.raycast=()=>{};p.userData.keep=1;b.g.add(p)}}
{const b0=build;build=function(b){const r=b0.apply(this,arguments);try{if(b&&b.g)b.g.userData.psm=0;pasang(b)}catch(e){console.warn('[pos malam]',e)}return r}}
B.forEach(pasang);
{const dn=dayNight;dayNight=function(){const r=dn.apply(this,arguments);if(PSM.antre.length&&CHJ.m)for(const b of PSM.antre.splice(0))if(b.g)teras(b);return r}}}
