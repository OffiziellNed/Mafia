/* Mafia: Kota Kecil — anjungan ujung dermaga Kampung Nelayan (155) diperpanjang menyusuri pantai, disiapkan untuk kapal yang akan bertambat.
   DKN.tambat = {x,z,ry,pj,lb}  titik tengah kapal di sisi laut, arah haluan, panjang & lebar yang muat.
   DKN.tonggak = [[x,y,z],…]    titik ikat tali di dermaga. */
{const PI=Math.PI,H=PI/2,n={edge:false},TN=-.036,Y=.38+TN,Z1=73.82,N=24,Z0=Z1-N*.168,XA=51.85,XL=53.35,W=['#bb8450','#a8713f','#94602f'],TU='#5b3423',PU='#ffffff',TLI='#d9bd84',g=new THREE.Group();g.name='dermaga_kampung';
const DKN=window.DKN={g,tambat:{x:XL+.97,z:71.75,ry:0,pj:5.4,lb:1.7},tonggak:[]};
for(let i=1;i<=N;i++)box(g,1.5,.035,.155,W[(3-i%3)%3],52.6,Y-.035,73.9-i*.168,n);
for(const x of[XA+.14,XL-.14])box(g,.08,.08,Z1-Z0,TU,x,Y-.115,(Z0+Z1)/2,n);
for(const z of[Z0+.12,Z0+1.42,Z0+2.72])for(const x of[XA+.1,XL-.1])add(CYL(.045,.055,1.5,8),TU,g,x,Y-.78,z,n);
/* tiang & tali tambang di sisi pantai dan ujung; sisi laut dibiarkan terbuka untuk naik-turun kapal */
{let a=[51.95,73.95];const P=[];for(const q of[1,2,3,4])P.push([51.95,73.95+(Z0+.1-73.95)*q/4]);P.push([52.6,Z0+.1],[53.25,Z0+.1]);
 for(const[x,z]of P){add(CYL(.042,.048,.42,8),TU,g,x,Y+.21,z,n);add(CYL(.052,.052,.05,8),PU,g,x,Y+.44,z,n);add(new THREE.TorusGeometry(.048,.014,5,10),TLI,g,x,Y+.33,z,{rx:H,edge:false});
  const V=[],y0=a[1]>73.9?Y+.13:Y+.33;for(let q=0;q<=8;q++){const t=q/8;V.push(new THREE.Vector3(a[0]+(x-a[0])*t,y0+(Y+.33-y0)*t-.1*4*t*(1-t)*(y0<Y+.3?.45:1),a[1]+(z-a[1])*t))}add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V),10,.018,6),TLI,g,0,0,0,n);a=[x,z]}
 add(new THREE.TorusGeometry(.053,.014,5,10),TLI,g,51.95,Y+.13,73.95,{rx:H,edge:false})}
/* tonggak tambat & ban penahan di sisi laut */
for(const z of[Z0+.62,(Z0+Z1)/2,Z1-.42]){add(CYL(.07,.08,.32,10),TU,g,XL-.13,Y+.16,z,n);add(CYL(.095,.095,.045,10),PU,g,XL-.13,Y+.34,z,n);add(new THREE.TorusGeometry(.085,.016,6,14),TLI,g,XL-.13,Y+.09,z,{rx:H,edge:false});DKN.tonggak.push([XL-.13,Y+.1,z])}
for(const z of[Z0+1.2,Z1-1.05]){add(new THREE.TorusGeometry(.13,.05,7,14),'#3a4046',g,XL+.05,Y-.17,z,{ry:H,edge:false});box(g,.02,.16,.03,TLI,XL+.01,Y-.1,z,n)}
/* lampu & gulungan tali di ujung */
add(CYL(.028,.036,1.15,8),'#3a4046',g,53.2,Y+.57,Z0+.3,n);add(CYL(.07,.07,.05,10),'#e0ab3a',g,53.2,Y+1.15,Z0+.3,n);add(SPH(.1,12),glow('#ffd98a'),g,53.2,Y+1.26,Z0+.3,{edge:false,cs:false});kolamCahaya(g,52.6,Y+.02,Z0+.95,1.4,1.7);
for(let i=0;i<3;i++)add(new THREE.TorusGeometry(.12-i*.022,.02,6,16),TLI,g,52.2,Y+.02+i*.03,Z0+1.3,{rx:H,edge:false});
g.userData.inkAll=1;mergeGroup(g);g.userData.keep=1;g.traverse(o=>{if(o.isMesh&&!o.userData.isInk&&!o.material.transparent&&o.material.type!=='MeshBasicMaterial')o.castShadow=o.receiveShadow=true});world.add(g);RECTS.push(mkRect(52.6,(Z0+Z1)/2,1.5,Z1-Z0,0));
/* sampan tidak berhenti menjala di tempat tambat */
const s0=sampObstacles;sampObstacles=function(d){const o=s0(d);for(const z of[Z0,(Z0+Z1)/2,Z1])o.push({x:54.5,z});return o}}
