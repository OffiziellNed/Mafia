/* Kucing kota pakai model low-poly "Lowpoly Siamese Cat" (Gwinna, CC-BY 3.0) — data di 38-kucing-data.js.
   Model dipecah jadi 7 bagian (badan, kepala, 4 kaki, ekor) dengan titik putar di sendi, jadi animasi lama
   (stepCats, pose Si Oren di 28-hidup.js) tetap jalan: userData.cat = {L:[4 kaki], tl:ekor, h:kepala}.
   Warna per titik (vertex color, satu material toon bersama, tanpa tekstur). 6 varian warna diturunkan dari
   tekstur Siam asli: terang-gelap bulu dipakai sebagai bayangan, bagian gelap (wajah/telinga/kaki/ekor) sebagai "point".
   7 mesh per kucing (kucing lama 12) → draw call berkurang. Geometri di-cache per varian. */
(function(){if(typeof KUCING_DATA==='undefined'){console.warn('39-kucing: data model tidak ada');return}
  const D=KUCING_DATA,dec=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),pb=dec(D.pos),P=new Int16Array(pb.buffer),C=dec(D.col),NC=P.length/3;
  const start=[];{let o=0;for(const n of D.n){start.push(o);o+=n}}
  const partOf=new Uint8Array(NC);D.n.forEach((n,p)=>{for(let t=start[p];t<start[p]+n;t++)for(let c=0;c<3;c++)partOf[t*3+c]=p});
  const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
  const hx=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]};
  /* varian: f(ctx) → [r,g,b] (0..1, sRGB seperti warna material lain di game) */
  const PUTIH=hx('#f4efe6');
  const VAR={
    siam:{w:.2,f:q=>q.eye?q.src:q.src.map(v=>cl(v*1.06))},
    oren:{w:.22,f:q=>{if(q.eye)return q.pupil?[.08,.07,.06]:hx('#c9c63a');
      if(q.dada||q.kaki||q.moncong)return mix(PUTIH,hx('#e6d6c2'),1-q.sh);
      const b=mix(hx('#f0a24e'),hx('#c8702e'),q.belang*.75+q.m*.25);return b.map(v=>v*(.8+.3*q.sh))}},
    hitam:{w:.15,f:q=>q.eye?(q.pupil?[.05,.05,.05]:hx('#d9c23a')):hx('#2b2622').map(v=>v*(.85+.35*q.sh))},
    putih:{w:.13,f:q=>q.eye?(q.pupil?[.06,.06,.08]:hx('#6fa8de')):mix(PUTIH,hx('#d9cfc3'),.35*(1-q.sh))},
    abu:{w:.17,f:q=>{if(q.eye)return q.pupil?[.06,.06,.05]:hx('#8cc04a');
      if(q.dada||q.moncong)return mix(hx('#d8d6d0'),hx('#b7b4ad'),1-q.sh);
      return mix(hx('#9a9993'),hx('#55544f'),q.belang*.8+q.m*.2).map(v=>v*(.85+.25*q.sh))}},
    belang:{w:.13,f:q=>{if(q.eye)return q.pupil?[.06,.05,.05]:hx('#d6b13a');
      if(q.kaki||q.dada||q.moncong)return PUTIH;
      const n=Math.sin(q.x*38+q.z*21)*Math.sin(q.y*27-q.z*33)+Math.sin(q.z*15+q.x*9+1)*.7;
      return(n>.45?hx('#e39a48'):n<-.55?hx('#2e2824'):PUTIH).map(v=>v*(.88+.16*q.sh))}}};
  const VN=Object.keys(VAR),VW=VN.map(k=>VAR[k].w);
  const pilih=()=>{let r=Math.random()*VW.reduce((a,b)=>a+b,0);for(let i=0;i<VN.length;i++){r-=VW[i];if(r<=0)return VN[i]}return VN[0]};
  function warna(nm,merem){const f=VAR[nm].f,out=new Float32Array(NC*3);
    for(let k=0;k<NC;k++){const r=C[k*3]/255,g=C[k*3+1]/255,b=C[k*3+2]/255,l=.3*r+.59*g+.11*b,p=partOf[k],x=P[k*3]/8000,y=P[k*3+1]/8000,z=P[k*3+2]/8000;
      const eye=p===1&&b>r+.1&&b>.43,q={src:[r,g,b],x,y,z,p,eye,pupil:eye&&l<.18,m:cl((.5-l)/.3),sh:cl((l-.12)/.6),
        kaki:p>=2&&p<=5&&y<.045,dada:p===0&&z>.09&&y<.2,moncong:p===1&&z>.215&&y<.255,belang:p===1?0:Math.sin(z*75+y*25)>.3?1:0};
      let c;if(merem&&eye){/* mata terpejam: warna bulu wajah yang digelapkan */if(nm==='siam')c=hx('#4a382c');else{q.eye=q.pupil=false;q.sh=.6;q.m=.5;c=f(q).map(v=>v*.62)}}else c=f(q);out[k*3]=c[0];out[k*3+1]=c[1];out[k*3+2]=c[2]}return out}
  /* ekor: arah alami dibuat menghadap +y supaya sudut lama tl.rotation.x berlaku (-0.6 = istirahat, -1.25 duduk, …) */
  let ekorRot=0;{const p6=D.piv[6];let sy=0,sz=0;for(let t=start[6];t<start[6]+D.n[6];t++)for(let c=0;c<3;c++){const k=t*3+c;sy+=P[k*3+1]/8000-p6[1];sz+=P[k*3+2]/8000-p6[2]}ekorRot=-Math.atan2(sz,sy)}
  const GEO={};function geos(nm){if(GEO[nm])return GEO[nm];const col=warna(nm),out=[],m4=new THREE.Matrix4().makeRotationX(ekorRot);
    for(let p=0;p<7;p++){const n=D.n[p]*3,pos=new Float32Array(n*3),cc=new Float32Array(n*3),pv=p?D.piv[p]:[0,0,0];
      for(let j=0;j<n;j++){const k=start[p]*3+j;pos[j*3]=P[k*3]/8000-pv[0];pos[j*3+1]=P[k*3+1]/8000-pv[1];pos[j*3+2]=P[k*3+2]/8000-pv[2];cc[j*3]=col[k*3];cc[j*3+1]=col[k*3+1];cc[j*3+2]=col[k*3+2]}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(cc,3));if(p===6)g.applyMatrix4(m4);g.computeVertexNormals();out.push(g)}
    return GEO[nm]=out}
  /* geometri kepala dengan mata terpejam (untuk tidur), dipakai bergantian dengan kepala biasa: tanpa tambahan draw call */
  const PJ={};window.KUCING_MEREM=nm=>{if(PJ[nm])return PJ[nm];const g=geos(nm)[1].clone(),c=warna(nm,true),n=D.n[1]*3;g.setAttribute('color',new THREE.BufferAttribute(c.slice(start[1]*9,start[1]*9+n*3),3));return PJ[nm]=g};
  const MAT=vmat('kucingVC',M('#ffffff'));
  /* cat(varian?) — varian: siam | oren | hitam | putih | abu | belang (kosong = acak) */
  cat=function(v){const nm=VAR[v]?v:pilih(),G=geos(nm),g=new THREE.Group();g.userData.varian=nm;
    const mk=(p,par,at)=>{const o=new THREE.Mesh(G[p],MAT);par.add(o);if(at){const j=new THREE.Group();j.position.set(...at);par.add(j);par.remove(o);j.add(o);return j}return o};
    const body=mk(0,g);body.castShadow=true;
    const h=mk(1,g,D.piv[1]);h.children[0].castShadow=true;
    /* urutan kaki sama dengan kucing lama: depan x-, depan x+, belakang x-, belakang x+ (fase jalan bergantian) */
    const L=[3,2,5,4].map(p=>mk(p,g,D.piv[p]));
    const tl=mk(6,g,D.piv[6]);tl.rotation.x=-.6;
    g.userData.cat={L,tl,h};return g};
  /* kucing yang sudah dibuat saat file-file sebelumnya dimuat (09-kota-hidup: 8 kucing, 28-hidup: Si Oren) diganti model baru */
  try{CATS.forEach(q=>{const o=q.o,n=cat();n.position.copy(o.position);n.rotation.copy(o.rotation);n.visible=o.visible;if(o.parent){o.parent.add(n);o.parent.remove(o)}q.o=n})}catch(e){console.error('kucing: ganti CATS',e)}
  try{if(typeof OREN!=='undefined'&&OREN.o&&OREN.c){const old=OREN.c,n=cat('oren');n.scale.copy(old.scale);n.position.copy(old.position);n.rotation.copy(old.rotation);OREN.o.remove(old);OREN.o.add(n);OREN.c=n;OREN.C=n.userData.cat}}catch(e){console.error('kucing: ganti Oren',e)}
})();
