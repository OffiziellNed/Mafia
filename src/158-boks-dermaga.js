/* Mafia: Kota Kecil — boks penyimpanan di dermaga Kampung Nelayan. Diketuk = buka / tutup. Fungsinya menyusul.
   Pegangan untuk nanti:  BOKS.buka() / BOKS.tutup() / BOKS.alih()      BOKS.terbuka (true/false)
                          BOKS.saatBuka = ()=>{…}  BOKS.saatTutup = ()=>{…}   dipanggil setelah tutupnya selesai bergerak
                          BOKS.isi  = THREE.Group di dasar boks: barang yang ditambahkan ke sini tampak saat dibuka
                          BOKS.ketuk = ()=>{…}   kalau diisi, menggantikan buka/tutup biasa saat boks diketuk
                          BOKS.titik = [x,z]     tempat berdiri di depan boks */
const BOKS=window.BOKS={g:new THREE.Group(),tutupG:new THREE.Group(),isi:new THREE.Group(),terbuka:false,k:0,gerak:0,saatBuka:null,saatTutup:null,ketuk:null,titik:[52.74,71.9]};
{const W=.76,D=.4,H=.3,t=.028,PI=Math.PI,n={edge:false},BR='#2f7f95',BT='#26697c',KY='#c98a4e',KT='#8a5a35',BS='#35383e',EM='#d9a53a',g=new THREE.Group(),l=new THREE.Group();
 /* badan: dinding papan, dalamnya kayu polos, depan = +z lokal */
 for(let i=0;i<3;i++){const y=.035+i*H/3,h=H/3-.006,c=i%2?BT:BR;for(const s of[-1,1]){box(g,W,h,t,c,0,y,s*(D-t)/2,n);box(g,W-t*2,h+.006,.006,KY,0,y,s*(D/2-t-.003),n);box(g,t,h,D-t*2,c,s*(W-t)/2,y,0,n);box(g,.006,h+.006,D-t*2,KY,s*(W/2-t-.003),y,0,n)}}
 for(let i=0;i<4;i++)box(g,(W-t*2)/4-.004,.014,D-t*2,i%2?KT:KY,-(W-t*2)/2+(i+.5)*(W-t*2)/4,.04,0,n);
 for(const s of[-1,1]){box(g,.07,.036,D-.04,KT,s*.27,0,0,n);/* siku besi & tali pegangan */for(const q of[-1,1])box(g,.05,H+.004,.05,BS,s*(W/2-.018),.034,q*(D/2-.018),n);
  const P=[];for(let i=0;i<=8;i++){const a=i/8*PI;P.push(new THREE.Vector3(s*(W/2+.008+Math.sin(a)*.035),.235-Math.sin(a)*.05,Math.cos(a)*.075))}add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),12,.011,6),'#e8d9b0',g,0,0,0,n)}
 box(g,.075,.06,.014,EM,0,.235,D/2+.003,n);
 /* tutup: engsel di belakang, sedikit melengkung, ada list bawah & kait */
 const L=W+.03,Q=D+.03,nq=5;for(let i=0;i<nq;i++){const u=(i+.5)/nq*2-1,a=-u*.2;const m=box(l,L,.026,Q/nq+.006,i%2?'#f4ead2':'#e6d6b4',0,.012+.03*(1-u*u),Q/2-.015+u*Q/2*(1-1/nq*.02),n);m.rotation.x=-a}
 for(const s of[-1,1])box(l,.022,.03,Q-.02,BT,s*(L/2-.011),.002,Q/2-.015,n);box(l,L,.03,.02,BT,0,-.002,Q-.022,n);box(l,L,.03,.02,BT,0,-.002,-.008,n);box(l,L-.05,.008,Q-.05,KY,0,-.001,Q/2-.015,n);
 for(const s of[-.25,.25]){box(l,.05,.016,Q+.004,BS,s,.045,Q/2-.015,n);add(CYL(.016,.016,.09,10),BS,l,s,-.004,-.012,{rz:PI/2,edge:false})}box(l,.045,.075,.014,EM,0,-.05,Q-.006,n);
 for(const q of[g,l]){q.userData.inkAll=1;mergeGroup(q);q.userData.keep=1}
 BOKS.tutupG.add(l);BOKS.tutupG.position.set(0,.035+H+.004,-D/2);BOKS.isi.position.y=.056;BOKS.g.add(g,BOKS.tutupG,BOKS.isi);for(const q of[BOKS.g,BOKS.tutupG,BOKS.isi])q.userData.keep=1;BOKS.g.name='boks_dermaga';
 BOKS.g.position.set(52.27,.344,71.9);BOKS.g.rotation.y=PI/2;/* sisi pantai anjungan panjang (160), menghadap ke kapal */world.add(BOKS.g);BOKS.g.traverse(o=>{if(o.isMesh&&!o.userData.isInk){o.castShadow=true;o.receiveShadow=true}});
 const atur=k=>{BOKS.k=k;BOKS.tutupG.rotation.x=-k*1.72;renderer.shadowMap.needsUpdate=true};
 const jalan=b=>{if(BOKS.terbuka===b&&!BOKS.gerak)return false;const no=++nom,k0=BOKS.k,k1=b?1:0;BOKS.terbuka=b;BOKS.gerak=1;tween(b?.7:.55,k=>{if(no!==nom)return;/* buka: melambat lalu mantul tipis; tutup: jatuh makin cepat */const e=b?1-Math.pow(1-k,3)+Math.sin(k*PI)*.05*k:k*k*(1.6-.6*k);atur(k0+(k1-k0)*e)},()=>{if(no!==nom)return;atur(k1);BOKS.gerak=0;const f=b?BOKS.saatBuka:BOKS.saatTutup;if(f)try{f()}catch(e){console.warn('[boks dermaga]',e)}});return true};let nom=0;
 BOKS.buka=()=>jalan(true);BOKS.tutup=()=>jalan(false);BOKS.alih=()=>jalan(!BOKS.terbuka);
 const kena=(x,y)=>{ndc.set(x/innerWidth*2-1,-(y/innerHeight)*2+1);ray.setFromCamera(ndc,camera);const a=ray.intersectObject(BOKS.g,true)[0];if(!a)return false;/* terhalang benda lain? */const b=ray.intersectObjects(world.children,true).find(i=>{if(!i.object.isMesh||i.object.material.transparent)return false;for(let o=i.object;o;o=o.parent)if(!o.visible)return false;return true});return !b||b.distance>a.distance-.05};
 const bebas=()=>!(typeof TK!=='undefined'&&TK.on)&&!(typeof OJ!=='undefined'&&OJ.pick)&&!(typeof BJUI!=='undefined'&&BJUI.pick);
 const c0=clickAt;clickAt=function(x,y){if(bebas()&&kena(x,y)){closePanel();if(BOKS.ketuk)BOKS.ketuk();else BOKS.alih();return}return c0.apply(this,arguments)};
}
