/* Mafia: Kota Kecil — 126-umbul-umbul.js : kain umbul-umbul berkibar tipis tertiup angin (alun-alun, terminal, gang kampung, Kantor Bupati).
   Kain kaku di GLB sudah dibuang (tiangnya tetap); di sini semua kain dibuat ulang jadi SATU mesh + satu garis tepi (2 draw call), digerakkan shader:
   kb = (jarak dari tiang, jarak dari atas, fase, -), kn = arah kibaran. Pangkal di tiang diam, makin ke ujung makin bergerak. */
{const UMB=window.UMB={t:{value:0},kuat:{value:1},n:0},P=[],N=[],C=[],K=[],A=[],I=[],LP=[],LK=[],LA=[],c=new THREE.Color(),v=new THREE.Vector3(),w=new THREE.Vector3();
/* satu umbul: o = grup tempatnya, (x,z) tiang, s = arah kain ±x, baris = [yAtas,yBawah,warna,lebarAtas,lebarBawah] */
const kain=(o,x,z,s,baris)=>{o.updateMatrixWorld(true);const M=o.matrixWorld,f=UMB.n++*2.399,y0=baris[0][0],nx=6,n=w.set(0,0,s).transformDirection(M).clone(),
 titik=(d,y)=>{v.set(x+s*d,y,z).applyMatrix4(M);return[v.x,v.y,v.z]},taruh=(d,y,warna)=>{P.push(...titik(d,y));N.push(n.x,n.y,n.z);A.push(n.x,n.y,n.z);K.push(d,y0-y,f,0);c.set(warna);C.push(c.r,c.g,c.b);return P.length/3-1},
 garis=(a,b)=>{for(const[d,y]of[a,b]){LP.push(...titik(d,y));LA.push(n.x,n.y,n.z);LK.push(d,y0-y,f,0)}};
 baris.forEach(([a,b,warna,wa,wb],r)=>{const ny=Math.max(1,Math.round((a-b)/.17)),id=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const k=j/ny;id.push(taruh((wa+(wb-wa)*k)*i/nx,a+(b-a)*k,warna))}
  for(let j=0;j<ny;j++){for(let i=0;i<nx;i++){const q=j*(nx+1)+i;I.push(id[q],id[q+nx+1],id[q+1],id[q+1],id[q+nx+1],id[q+nx+2])}const g=k=>[wa+(wb-wa)*k,a+(b-a)*k];garis(g(j/ny),g((j+1)/ny));garis([0,g(j/ny)[1]],[0,g((j+1)/ny)[1]])}
  if(!r)for(let i=0;i<nx;i++)garis([wa*i/nx,a],[wa*(i+1)/nx,a]);else if(Math.abs(wa-baris[r-1][4])>.001)garis([wa,a],[baris[r-1][4],a]);
  if(r===baris.length-1)for(let i=0;i<nx;i++)garis([wb*i/nx,b],[wb*(i+1)/nx,b])})};
const susun=[0,1,2,3,4].map(i=>[2.27-i*.33,i<4?1.94-i*.33:.63,i%2?'#ffffff':'#d23b36',.26-.03*i,.26-.03*i]);
const angin=(m,toon)=>{m.onBeforeCompile=sh=>{sh.uniforms.uT=UMB.t;sh.uniforms.uK=UMB.kuat;sh.vertexShader='uniform float uT,uK;attribute vec4 kb;attribute vec3 kn;\n'+sh.vertexShader;
  const gel='float kr=min(kb.x/.26,1.15),ka=kb.x*17.-uT*3.3+kb.y*1.7+kb.z,kc=kb.x*33.-uT*5.9-kb.y*2.3+kb.z*2.,kg=uK*(.8+.3*sin(uT*.6+kb.z));';
  if(toon)sh.vertexShader=sh.vertexShader.replace('#include <beginnormal_vertex>',gel+'\nvec3 kt=vec3(kn.z,0.,-kn.x);float ks=kr*kg*(.046*17.*cos(ka)+.009*33.*cos(kc));vec3 objectNormal=normalize(normal-kt*ks);');
  sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>',(toon?'':gel)+'\nvec3 transformed=position+kn*(kr*kg*(.046*sin(ka)+.009*sin(kc)));transformed.y+=kr*kg*.02*sin(ka+.9)-kr*kr*.012;'+(toon?'vColor.rgb*=1.-.13*kr*kg*(.5+.5*cos(ka));':''))};m.userData.shared=1;return m};
const jadi=()=>{const F=(a,n)=>new THREE.Float32BufferAttribute(a,n),g=new THREE.BufferGeometry();g.setAttribute('position',F(P,3));g.setAttribute('normal',F(N,3));g.setAttribute('color',F(C,3));g.setAttribute('kb',F(K,4));g.setAttribute('kn',F(A,3));g.setIndex(I);
 const m=UMB.m=new THREE.Mesh(g,angin(new THREE.MeshToonMaterial({vertexColors:true,side:THREE.DoubleSide,gradientMap:gm}),1));m.castShadow=true;m.receiveShadow=true;m.raycast=()=>{};m.userData.keep=m.userData.noink=1;
 const l=new THREE.BufferGeometry();l.setAttribute('position',F(LP,3));l.setAttribute('kb',F(LK,4));l.setAttribute('kn',F(LA,3));const t=new THREE.LineSegments(l,angin(new THREE.LineBasicMaterial({color:'#221a16'})));t.raycast=()=>{};t.userData.keep=1;m.add(t);world.add(m);
 let r=1;tween(1e12,()=>{UMB.t.value=T;r+=((RAIN&&RAIN.on?1.45:1)-r)*.02;UMB.kuat.value=r})};
/* tunggu halaman terminal & Kantor Bupati terpasang (GLB), paling lama ±20 dtk */
let coba=0;const siap=()=>{if((!TRM.m||!HBP.g||!PGR.g)&&coba++<70)return wait(.3,siap);
 if(PGR.g)for(const[x,z,warna]of PGR.umbul||[])kain(PGR.g,x,z,1,[[2.22,2,warna,.3,.3],[2,1.9,'#fff3d0',.3,.3],[1.9,.96,warna,.3,.3],[.96,.86,'#fff3d0',.3,.3],[.86,.72,warna,.3,.3]]);
 if(TRM.m)for(const x of[-5.25,-4.2,3.45,8.55])kain(TRM.m,x+.015,-.22,1,susun);
 {const g=new THREE.Object3D();g.position.set(KPR.gx,.02,52);for(const x of[-1.12,1.12])for(const z of[-5.25,-1.95,1.35,4.65])kain(g,x+Math.sign(x)*.015,z,Math.sign(x),susun)}
 if(HBP.g)for(const[x,z]of[[4.52,1.36],[4.88,1.78],[5.24,2.2]])kain(HBP.g,x+.02,z,1,[[2.5,1.7,'#d23b36',.24,.168],[1.7,1.3,'#ffffff',.168,.132]]);
 jadi()};siap()}
