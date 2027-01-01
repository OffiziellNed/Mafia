/* Mafia: Kota Kecil — jet ski baru (menggantikan model lama di 04b). Haluan +z, garis air y 0, panjang 2,06 (skala 1,25 di laut).
   Satu mesh berwarna per titik + satu garis tinta. jetski(i) = bentuk saja; speedboat() = dipakai SPEED (09); seatJet = duduk pengemudi/penumpang.
   Bodi miring ke dalam saat belok & haluan naik halus saat ngebut (jetLuwes). */
const JSK=window.JSK={n:0,gc:{},W:[
 {a:'#e0312c',b:'#ffffff',c:'#ffc629',no:'07'},
 {a:'#1769d6',b:'#ffffff',c:'#b6f02c',no:'21'},
 {a:'#12a594',b:'#ffffff',c:'#ff8a3c',no:'88'}]};
function jetski(iw=0){const PI=Math.PI,H=PI/2,W=JSK.W[iw%JSK.W.length],HT='#1d2126',KR='#2f353c',AB='#59626b',BS='#c9d0d6';
 let q=JSK.gc[iw];if(!q){const PO=[],NO=[],CO=[];let F=[];
  const tri=(c,a,b,d)=>{const A=new THREE.Vector3(...a),u=new THREE.Vector3(...b).sub(A),v=new THREE.Vector3(...d).sub(A),n=u.cross(v);if(n.length()<1e-8)return;F.push({c,p:[a,b,d],n:n.normalize()})},
   poly=(c,P,bl)=>{for(let i=1;i+1<P.length;i++)bl?tri(c,P[0],P[i+1],P[i]):tri(c,P[0],P[i],P[i+1])};
  /* tutup satu bagian: sudut landai dihaluskan, lekuk tajam tetap tegas */
  const jadi=(sd=42)=>{const m=new Map(),cs=Math.cos(sd*PI/180),key=p=>p.map(v=>Math.round(v*2000)).join();for(const f of F)for(const p of f.p){const k=key(p);(m.get(k)||m.set(k,[]).get(k)).push(f.n)}const c=new THREE.Color(),n=new THREE.Vector3();for(const f of F){c.set(f.c);for(const p of f.p){n.set(0,0,0);for(const o of m.get(key(p)))if(o.dot(f.n)>cs)n.add(o);n.normalize();PO.push(...p);NO.push(n.x,n.y,n.z);CO.push(c.r,c.g,c.b)}}F=[]};
  const geo=(c,g,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{g=g.index?g.toNonIndexed():g;g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new THREE.Vector3(1,1,1)));const p=g.attributes.position.array;for(let i=0;i<p.length;i+=9)tri(c,[p[i],p[i+1],p[i+2]],[p[i+3],p[i+4],p[i+5]],[p[i+6],p[i+7],p[i+8]])};
  const kotak=(c,w,h,d,...r)=>{geo(c,new THREE.BoxGeometry(w,h,d),...r);jadi()},tab=(c,r1,r2,h,s,...r)=>{geo(c,new THREE.CylinderGeometry(r1,r2,h,s),...r);jadi()},pipa=(c,L,t,n=14,s=7)=>{geo(c,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L.map(p=>new THREE.Vector3(...p))),n,t,s));jadi(80)},bola=(c,r,x,y,z,sx=1,sy=1,sz=1)=>{const g=new THREE.SphereGeometry(r,10,8);g.scale(sx,sy,sz);geo(c,g,x,y,z);jadi(80)};
  /* loft simetris: tiap penampang = separuh kanan dari tengah-bawah ke tengah-atas */
  const loft=(R,w,dp,bk)=>{for(let i=1;i<R.length;i++)for(let k=1;k<R[i].p.length;k++)for(const s of[1,-1]){const m=(r,j)=>[r.p[j][0]*s,r.p[j][1],r.z],a=m(R[i-1],k-1),b=m(R[i],k-1),c=m(R[i],k),d=m(R[i-1],k);poly(typeof w==='function'?w(k-1,(R[i].z+R[i-1].z)/2):w,[a,b,c,d],s>0)}
   const tutup=(r,c,dpn)=>{for(let k=1;k<r.p.length;k++){const[a,b]=[r.p[k-1],r.p[k]];poly(c,[[-a[0],a[1],r.z],[a[0],a[1],r.z],[b[0],b[1],r.z],[-b[0],b[1],r.z]],!dpn)}};if(bk)tutup(R[0],bk,0);if(dp)tutup(R[R.length-1],dp,1)};
  /* ---------- lambung + geladak ---------- */
  const ST=[/* z, lebar, lunas, tekuk, bibir, [geladak 7 titik dari bibir ke tengah] */
   [-.98,.275,-.03,.05,.175,[[.225,.2],[.2,.2],[.15,.2],[.11,.2],[.08,.2],[.04,.2],[0,.2]]],
   [-.9,.3,-.07,.035,.2,[[.25,.235],[.235,.2],[.16,.2],[.12,.2],[.08,.2],[.04,.2],[0,.2]]],
   [-.765,.318,-.09,.03,.235,[[.262,.285],[.245,.19],[.165,.19],[.13,.2],[.1,.2],[.05,.2],[0,.2]]],
   [-.735,.32,-.09,.03,.24,[[.264,.29],[.247,.185],[.165,.185],[.142,.27],[.12,.375],[.06,.385],[0,.385]]],
   [-.45,.33,-.1,.03,.255,[[.272,.305],[.255,.17],[.165,.17],[.14,.28],[.115,.375],[.06,.385],[0,.385]]],
   [-.1,.335,-.1,.03,.265,[[.278,.315],[.26,.17],[.16,.17],[.13,.28],[.105,.37],[.055,.38],[0,.38]]],
   [.03,.335,-.1,.032,.272,[[.28,.325],[.262,.19],[.165,.2],[.14,.32],[.115,.43],[.06,.455],[0,.46]]],
   [.12,.332,-.095,.036,.28,[[.283,.335],[.262,.345],[.215,.405],[.175,.46],[.125,.5],[.065,.518],[0,.522]]],
   [.34,.315,-.085,.05,.3,[[.268,.35],[.246,.368],[.2,.42],[.16,.452],[.115,.478],[.058,.492],[0,.497]]],
   [.58,.266,-.05,.085,.322,[[.222,.364],[.203,.38],[.165,.415],[.13,.434],[.09,.45],[.045,.459],[0,.462]]],
   [.78,.192,.03,.145,.342,[[.155,.376],[.14,.387],[.113,.405],[.09,.414],[.062,.422],[.03,.426],[0,.428]]],
   [.94,.112,.15,.225,.357,[[.086,.381],[.077,.387],[.062,.394],[.049,.398],[.034,.401],[.016,.403],[0,.404]]],
   [1.04,.046,.265,.3,.368,[[.034,.383],[.03,.385],[.024,.388],[.019,.389],[.013,.39],[.006,.391],[0,.391]]],
   [1.08,.012,.335,.345,.373,[[.009,.38],[.008,.381],[.006,.381],[.005,.382],[.003,.382],[.002,.382],[0,.382]]]];
  const LB=ST.map(([z,w,k,c,g,D])=>({z,p:[[0,k],[w*.52,k+(c-k)*.5],[w*.9,c],[w*.975,c+(g-c)*.22],[w,g-(g-c)*.16],[w*1.03,g-.008],[w*1.03,g+.014],[w*.965,g+(D[0][1]-g)*.72],...D]}));
  loft(LB,(k,z)=>k<2?HT:k===2?W.b:k===3?W.a:k<6?HT:k===6?W.a:k===7?W.a:z<-.75?KR:z<.03?(k===8||k===9?KR:k===10?W.a:k===11?W.a:HT):z<.1?(k<10?KR:k<12?W.a:HT):k<=9?W.a:k===10?W.a:k===11?W.c:HT,0,HT);jadi(38);
  const LX=(z,y)=>{/* lebar lambung pada z,y */let i=1;while(i<LB.length-1&&LB[i].z<z)i++;const A=LB[i-1],B=LB[i],t=(z-A.z)/(B.z-A.z),P=A.p.map((p,j)=>[p[0]+(B.p[j][0]-p[0])*t,p[1]+(B.p[j][1]-p[1])*t]);for(let j=3;j<6;j++)if(y>=P[j-1][1]&&y<=P[j][1]){const u=(y-P[j-1][1])/(P[j][1]-P[j-1][1]);return P[j-1][0]+(P[j][0]-P[j-1][0])*u}return y<P[2][1]?P[2][0]:P[5][0]};
  const AT=(z,x)=>{/* tinggi geladak depan */let i=1;while(i<LB.length-1&&LB[i].z<z)i++;const A=LB[i-1],B=LB[i],t=(z-A.z)/(B.z-A.z),P=A.p.map((p,j)=>[p[0]+(B.p[j][0]-p[0])*t,p[1]+(B.p[j][1]-p[1])*t]);for(let j=P.length-1;j>8;j--)if(x<=P[j-1][0])return P[j][1]+(P[j-1][1]-P[j][1])*(x-P[j][0])/((P[j-1][0]-P[j][0])||1);return P[8][1]};
  /* gambar sisi: bidang [z,y] ditempel mengikuti lengkung lambung */
  const GB=new Set(),sisi=(c,A,B,n=8,e=.007)=>{for(const s of[1,-1]){for(let i=0;i<n;i++){const f=(L,t)=>{const u=t*(L.length-1),j=Math.min(L.length-2,u|0),v=u-j,z=L[j][0]+(L[j+1][0]-L[j][0])*v,y=L[j][1]+(L[j+1][1]-L[j][1])*v;return[z,y]},L4=[f(A,i/n),f(A,(i+1)/n),f(B,(i+1)/n),f(B,i/n)],N=n>4?4:1,t=(a,b,v)=>{const z=a[0]+(b[0]-a[0])*v,y=a[1]+(b[1]-a[1])*v;return[s*(LX(z,y)+e),y,z]};for(let j=0;j<N;j++)poly(c,[t(L4[0],L4[3],j/N),t(L4[1],L4[2],j/N),t(L4[1],L4[2],(j+1)/N),t(L4[0],L4[3],(j+1)/N)],s>0)}}jadi()};
  sisi(W.b,[[-.72,.12],[-.1,.1],[.3,.13],[.74,.25]],[[-.66,.165],[-.1,.148],[.3,.19],[.86,.315]],30);
  sisi(W.c,[[-.66,.172],[-.1,.156],[.28,.198],[.66,.28]],[[-.64,.188],[-.1,.172],[.28,.217],[.72,.303]],30);
  for(const[z0,d]of[[-.9,0],[-.84,0],[-.78,0]])sisi(HT,[[z0,.1],[z0+.03,.1]],[[z0+.045,.16],[z0+.075,.16]],1);
  /* nomor balap miring di lambung belakang */{const SG={0:'abcdef',1:'bc',2:'abged',7:'abc',8:'abcdefg'},h=.088,w=.052,t=.014,y0=.108;for(const s of[1,-1])[...W.no].forEach((d,i)=>{const o=s>0?-.27-i*.075:-.345+i*.075,T=(x0,a,x1,b)=>{const P=[[x0,a],[x1,a],[x1,b],[x0,b]].map(([x,y])=>{const z=o-s*(x+y*.25),Y=y0+y;return[s*(LX(z,Y)+.009),Y,z]});poly(HT,P)};for(const k of SG[d])({a:()=>T(0,h-t,w,h),b:()=>T(w-t,h/2,w,h),c:()=>T(w-t,0,w,h/2),d:()=>T(0,0,w,t),e:()=>T(0,0,t,h/2),f:()=>T(0,h/2,t,h),g:()=>T(0,h/2-t/2,w,h/2+t/2)})[k]()});jadi()}
  /* sirip samping */for(const s of[1,-1]){for(let i=0;i<1;i++){const P=[[-.86,.05],[-.3,.05],[-.38,.1],[-.82,.1]].map(([z,y])=>[s*(LX(z,y)+.028),y,z]),Q=[[-.86,.03],[-.24,.03],[-.34,.12],[-.84,.12]].map(([z,y])=>[s*(LX(z,y)-.01),y,z]);poly(HT,P,s>0);for(let j=0;j<4;j++){const n=(j+1)%4;poly(HT,[Q[j],Q[n],P[n],P[j]],s>0)}}jadi()}
  /* ---------- kap depan: hidung hitam, ventilasi, lampu ---------- */
  const kap=(c,L,e=.006,n=6)=>{const t=(u,v)=>{const g=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k],[x,z]=g(g(L[0],L[1],u),g(L[3],L[2],u),v);return[x,AT(z,x)+e,z]},k0=(L[1][0]-L[0][0])*(L[2][1]-L[0][1])-(L[1][1]-L[0][1])*(L[2][0]-L[0][0])>0;/* selalu menghadap ke atas */for(const s of[1,-1])for(let i=0;i<n;i++)for(let j=0;j<n;j++)poly(c,[t(i/n,j/n),t((i+1)/n,j/n),t((i+1)/n,(j+1)/n),t(i/n,(j+1)/n)].map(p=>[p[0]*s,p[1],p[2]]),(s>0)===k0)};
  for(const z of[.44,.5,.56])kap(HT,[[.118,z],[.178-(z-.44)*.28,z-.045],[.178-(z-.44)*.28,z-.02],[.118,z+.025]],.008);jadi();
  /* lampu depan: rumah hitam menyudut + lensa terang */kap(HT,[[.06,.95],[.15,.68],[.19,.645],[.122,.875]],.007,8);kap('#f4fbff',[[.078,.895],[.146,.7],[.172,.676],[.113,.853]],.013,8);kap('#8fd8ff',[[.1,.842],[.144,.716],[.155,.706],[.11,.836]],.018,6);jadi();
  /* cincin derek & bibir haluan */kotak(HT,.05,.05,.07,0,.352,1.05,.25);geo(BS,new THREE.TorusGeometry(.02,.006,6,12),0,.315,1.055,0,H);jadi(80);
  /* ---------- kemudi: tiang, layar, kaca angin, setang, spion ---------- */
  loft([{z:-.005,p:[[0,.44],[.055,.45],[.07,.55],[.05,.585],[0,.59]]},{z:.07,p:[[0,.46],[.085,.47],[.1,.575],[.07,.615],[0,.62]]},{z:.17,p:[[0,.47],[.1,.48],[.108,.56],[.07,.59],[0,.596]]},{z:.27,p:[[0,.45],[.085,.47],[.08,.505],[.05,.52],[0,.522]]}],(k,z)=>k===0?HT:k===1?W.a:k===2?W.a:HT,HT,HT);jadi(50);
  kotak(HT,.13,.014,.085,0,.617,.045,.42);kotak('#7ff0ff',.1,.012,.055,0,.624,.043,.42);kotak('#ffffff',.045,.012,.01,-.018,.63,.05,.42);kotak(W.c,.014,.012,.03,.036,.63,.045,.42);
  {const n=12,B=u=>[.168*Math.sin(u*1.25),.468-.012*u*u,.405-.215*(1-Math.cos(u*1.25))*1.25],T=u=>[.148*Math.sin(u*1.2),.69-.055*u*u,.2-.16*(1-Math.cos(u*1.2))*1.25],C=(u,t)=>{const a=B(u),b=T(u);return a.map((v,i)=>v+(b[i]-v)*t)},d=(p,e)=>[p[0]*(1-e*4),p[1]-e*.4,p[2]-e];for(let i=0;i<n;i++){const u=-1+2*i/n,v=-1+2*(i+1)/n;for(const[a,b,c]of[[0,.26,HT],[.26,.9,'#4cc3ee'],[.9,1,HT]]){const P=[C(u,a),C(v,a),C(v,b),C(u,b)];poly(c,P);poly(c==='#4cc3ee'?'#2f93bd':HT,P.map(p=>d(p,.012)),1)}}
   for(let i=0;i<n;i++){const u=-1+2*i/n,v=-1+2*(i+1)/n,a=C(u,1),b=C(v,1);poly(HT,[a,b,d(b,.012),d(a,.012)])}for(const u of[-1,1]){const P=[C(u,0),C(u,1),d(C(u,1),.012),d(C(u,0),.012)];poly(HT,P,u<0)}
   /* kilau kaca */for(const[u,w]of[[-.5,.13],[-.28,.05]])poly('#d8f6ff',[C(u,.34),C(u+w,.34),C(u+w+.16,.82),C(u+.16,.82)].map(p=>[p[0]*1.01,p[1]+.004,p[2]+.006]));jadi(50)}
  pipa(HT,[[-.255,.6,-.03],[-.13,.612,.02],[0,.61,.04],[.13,.612,.02],[.255,.6,-.03]],.015,16);for(const s of[1,-1]){tab(HT,.025,.025,.105,10,s*.235,.602,-.022,0,0,H+s*.1);tab(W.c,.029,.029,.014,10,s*.18,.606,.0,0,0,H);tab(W.a,.029,.027,.014,10,s*.29,.597,-.044,0,0,H);pipa(BS,[[s*.17,.6,.03],[s*.22,.598,.035],[s*.27,.594,.015]],.0065,7,5)
   /* spion */pipa(HT,[[s*.15,.5,.24],[s*.21,.56,.235],[s*.235,.575,.22]],.011,7,6);loft_(s)}
  function loft_(s){const P=[[-.045,-.024],[.05,-.03],[.06,.008],[.03,.034],[-.04,.028]],m=(p,z,k)=>[s*(.262+p[0]*k),.592+p[1]*k,z],A=P.map(p=>m(p,.175,1)),B=P.map(p=>m(p,.21,1.06)),C=P.map(p=>m(p,.262,.5));poly('#bfe9f7',P.map(p=>m(p,.173,.82)),s>0);poly(HT,A,s>0);for(let i=0;i<5;i++){const j=(i+1)%5;poly(W.a,[A[i],A[j],B[j],B[i]],s<0);poly(W.a,[B[i],B[j],C[j],C[i]],s<0)}poly(W.a,C,s<0);jadi(50)}
  /* ---------- jok dua tingkat ---------- */
  const jk=(z,w,y,b=.37)=>({z,p:[[0,b],[w*.86,b],[w,b+(y-b)*.32],[w*.97,b+(y-b)*.68],[w*.74,y-.006],[w*.4,y],[0,y-.004]]}),JW=(k,z)=>k===2?W.a:k>=5?(z<-.47||z>-.1?W.a:HT):HT;
  loft([jk(-.455,.12,.44),jk(-.435,.13,.452),jk(-.3,.132,.446),jk(-.15,.118,.45),jk(-.04,.092,.468),jk(.0,.07,.478),jk(.015,.05,.46)],JW,HT,HT);jadi(50);
  loft([jk(-.775,.09,.465),jk(-.755,.118,.5),jk(-.7,.135,.515),jk(-.56,.14,.5),jk(-.475,.13,.497),jk(-.44,.118,.48),jk(-.43,.1,.46)],JW,HT,HT);jadi(50);
  /* jahitan di bagian rata jok */for(const[z,y]of[[-.38,.4515],[-.31,.4485],[-.24,.4495],[-.17,.4515],[-.68,.5155],[-.61,.5085],[-.54,.5015]])for(const s of[1,-1])poly(W.c,[[s*.008,y+.0015,z],[s*.05,y+.0015,z-.014],[s*.05,y+.0015,z-.003],[s*.008,y+.0015,z+.011]],s>0);jadi();
  /* pegangan belakang */pipa(BS,[[-.1,.4,-.74],[-.105,.47,-.82],[-.06,.49,-.85],[.06,.49,-.85],[.105,.47,-.82],[.1,.4,-.74]],.0125,20);tab(HT,.019,.019,.1,9,0,.49,-.852,0,0,H);
  /* panel belakang jok + lampu belakang */kotak(W.a,.2,.1,.02,0,.33,-.755,-.06);for(const s of[1,-1]){kotak('#ff3b30',.055,.022,.016,s*.06,.345,-.768,-.06);kotak('#ff3b30',.05,.022,.012,s*.215,.155,-.985)}kotak(HT,.05,.035,.012,0,.345,-.768,-.06);
  /* ---------- pijakan & landasan belakang: alur karet ---------- */
  for(const s of[1,-1])for(let i=0;i<9;i++){const z=-.68+i*.075;kotak(AB,.072,.007,.022,s*.21,.188-.016*Math.min(1,(z+.735)/.285),z)}for(let i=0;i<4;i++)kotak(i%2?W.c:AB,.36-.01*i,.008,.018,0,.203,-.945+i*.045);
  /* ---------- buritan: nosel jet, tangga naik, pelat ---------- */
  tab(AB,.085,.085,.05,14,0,.055,-.99,H);tab(BS,.062,.072,.09,14,0,.055,-1.04,H);tab(HT,.05,.05,.01,14,0,.055,-1.084,H);for(const s of[1,-1])kotak(AB,.012,.09,.05,s*.073,.055,-1.045);pipa(BS,[[-.17,.09,-.985],[-.165,.0,-1.02],[-.1,-.015,-1.03],[.1,-.015,-1.03],[.165,.0,-1.02],[.17,.09,-.985]],.009,18,6);
  q=JSK.gc[iw]=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(new Float32Array(PO),3));q.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(NO),3));q.setAttribute('color',new THREE.BufferAttribute(new Float32Array(CO),3));q.computeBoundingSphere()}
 if(!JSK.mt){JSK.mt=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:gm});JSK.mt.defines=Object.assign({},CELK.cat);JSK.mt.userData.shared=1}
 const g=new THREE.Group(),m=new THREE.Mesh(q,JSK.mt);m.castShadow=true;m.userData.keep=1;g.add(m);if(INKON){const k=inkMesh([q.clone()]);if(k){k.userData.keep=1;g.add(k)}}return g}
function speedboat(){const g=jetski(JSK.n++);g.scale.setScalar(1.25);g.rotation.order='YXZ';g.userData.wake={visible:false};return g}
/* pengemudi: mengangkang, tangan di setang; penumpang: di jok belakang yang lebih tinggi, tangan ke pinggang pengemudi */
function seatJet(p,driver){const L=p.userData.limbs,Y=driver?-.02:0,Z=driver?-.37:-.64;p.scale.setScalar(.9);p.position.set(0,Y,Z);p.rotation.set(0,0,0);
 L.lL.rotation.x=L.lR.rotation.x=-1.35;L.lL.rotation.z=-.52;L.lR.rotation.z=.52;L.body.rotation.x=driver?.05:.06;L.body.rotation.y=0;
 /* tangan diarahkan ke titik pegang (koordinat jet ski) */L.body.updateMatrix();const m=new THREE.Matrix4().copy(L.body.matrix).invert(),d=new THREE.Vector3(0,-1,0);for(const[A,s]of[[L.aL,-1],[L.aR,1]]){const t=driver?[s*.215,.625,-.03]:[s*.13,.62,-.36];A.quaternion.setFromUnitVectors(d,new THREE.Vector3(t[0]/.9,(t[1]-Y)/.9,(t[2]-Z)/.9).applyMatrix4(m).sub(A.position).normalize())}}
/* dipanggil tiap frame dari stepBoats (09) sesudah posisi dihitung */
function jetLuwes(sp,dt,v){if(!(dt>0))return;const o=sp.o,U=o.userData,h=o.rotation.y,d=Math.atan2(Math.sin(h-(U.h0===undefined?h:U.h0)),Math.cos(h-(U.h0===undefined?h:U.h0)))/dt;U.h0=h;const e=Math.min(1,dt*5),mx=v>2?Math.max(-.42,Math.min(.42,-d*.3)):0;U.lean=(U.lean||0)+(mx-(U.lean||0))*e;U.naik=(U.naik||0)+((v>2?-.1:0)-(U.naik||0))*Math.min(1,dt*3);o.rotation.x=U.naik;o.rotation.z=U.lean}
