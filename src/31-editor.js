/* ---------- EDITOR PETA ----------
   Buka: tombol "Editor Peta" di menu awal (tanpa memulai game), atau F9 di dalam game.
   Alat (tombol di panel atau angka):
     1 Bangunan    klik = pilih, seret = pindah, R / Shift+R = putar 15°, [ ] = putar 1°, panah = geser halus (Shift lebih jauh)
     2 Tanah       kuas tanah ladang oranye + rumput kering
     3 Rumput      kuas tanah rumput hijau + rumput hijau (juga menghapus tanah)
     4 Batu bata   kuas paving batu bata krem (sama dengan plaza alun-alun)
     5 + Pohon     klik = tanam (pilih jenis; ukuran acak)
     6 Pindah      seret pohon
     7 Hapus       klik pohon
     8 Objek       tambah objek dari file (.glb / .gltf / .obj) + beri nama; klik = pilih, seret = pindah,
                   R / Shift+R = putar 15°, T = luruskan (kelipatan 90°), [ ] = putar 1°, + / - = skala, PageUp/PageDown = naik/turun, Delete = hapus
   Bangunan: R / Shift+R memutar ke kelipatan 15° (jadi bisa tepat 0°/90°), T = luruskan ke kelipatan 90° terdekat, Delete / tombol 🗑 = hapus bangunan.
   Kuas: slider ukuran, atau [ ] saat alat kuas aktif. Tidak bisa mengecat jalan, trotoar, sungai, laut. Cat menempel rapat sampai tepi
   trotoar & lis kali (sel di tepi ikut tergambar di bawah trotoar/lis yang menutupinya, jadi tidak ada sisa hijau).
   Ctrl+Z = urungkan, Ctrl+S = simpan. Kamera: klik kanan seret = putar, WASD = geser, roda = zoom.

   FORMAT FILE (folder save, slot "editorlayout"; dibaca di 03-bangunan.js sebagai EDL saat load):
   {
     "v": 2,
     "bld":   { "Nama Bangunan": [x, z, ry], ... },            // posisi & rotasi (radian), diterapkan sebelum bangunan dibangun
     "paint": { "i,j": "d" | "g" | "p", ... },                 // sel 0,5: x = i*0.5, z = j*0.5. d = tanah ladang, g = rumput, p = batu bata (PLZ)
     "del":   [ "Nama Bangunan", ... ],                         // bangunan yang dihapus (tidak dibangun)
     "obj":   { "Nama Objek": {slot, ext, x, z, y, ry, s}, ... }, // objek tambahan (lihat 42-objek.js)
     "trees": {
       "add": [[x, z, skala, jenis], ...],                     // jenis: "" acak | round | tall | flower | bush | palm | pisang
       "rm":  [[x, z], ...],                                   // posisi asli pohon bawaan yang dihapus
       "mv":  [[x0, z0, x1, z1], ...]                          // pohon bawaan dipindah dari (x0,z0) ke (x1,z1)
     }
   }
   Format lama { "Nama": {x, z, ry} } tetap dibaca (dianggap "bld").
   Cara membakukan ke kode: bld -> LAYOUT_FIX di 03-bangunan.js; paint -> DIRT/PLZ add/delete sebelum loop pohon acak
   (lalu gambar selnya: lihat pchunk di bawah); trees -> blok "pohon dari Editor Peta" di 03-bangunan.js (sebelum merge chunk TCHS). */
(function(){try{
  const SLOT='editorlayout',DK=window.desktop,L=window.EDL||{v:2,bld:{},paint:{},trees:{add:[],rm:[],mv:[]}};
  const r3=v=>Math.round(v*1000)/1000;
  L.del=L.del||[];L.obj=L.obj||{};L.lalin=L.lalin||{};L.lalinHapus=L.lalinHapus||[];L.arah=L.arah||{};L.tiang=L.tiang||{};L.listrik=L.listrik||{p:[],k:[]};
  const out=()=>({v:2,roads:L.roads||[],bld:L.bld,paint:L.paint,del:L.del,obj:L.obj,lalin:L.lalin,lalinHapus:L.lalinHapus,arah:L.arah,tiang:L.tiang,listrik:L.listrik,trees:{
    add:TREES.filter(r=>r.src==='add'&&!r.dead).map(r=>[r3(r.x),r3(r.z),r3(r.s),r.kind||'']),
    rm:TREES.filter(r=>r.src==='gen'&&r.dead&&!r.sys).map(r=>[r3(r.ox),r3(r.oz)]),
    mv:TREES.filter(r=>r.src==='gen'&&!r.dead&&(Math.abs(r.x-r.ox)>.001||Math.abs(r.z-r.oz)>.001)).map(r=>[r3(r.ox),r3(r.oz),r3(r.x),r3(r.z)])}});
  const wr=()=>{const j=JSON.stringify(out());try{if(DK&&DK.save)return DK.save(SLOT,j);localStorage.setItem('mkk_'+SLOT,j);return true}catch(e){return false}};

  /* ===== lapisan cat tanah/rumput: mesh per chunk 10×10 (20×20 sel), dibangun ulang hanya chunk yang berubah ===== */
  const CH=20,PCH={},dirty=new Set();let raf=0;
  const BD=window.BASED||new Set(DIRT),BP=window.BASEP||new Set(PLZ),base=k=>BP.has(k)?'p':BD.has(k)?'d':'g',eff=k=>L.paint[k]||base(k);
  const WG=mkGrid(EDGES.filter(e=>e.out).flatMap(e=>e.pts));
  /* sel boleh dicat kalau tepinya hanya masuk ke bawah trotoar / lis kali (yang menutupinya); kursor di jalan / air tetap merah */
  const canPaint=(x,z)=>okPt(x,z,false,-1.9)&&gd(RG,x,z,4)>=1.5&&gd(WG,x,z,5)>=3.05&&gd(VG,x,z,4)>=2.3;
  const canHere=(x,z)=>okPt(x,z,false,-1.9)&&gd(RG,x,z,4)>=1.85&&gd(WG,x,z,5)>=3.4&&gd(VG,x,z,4)>=2.6;
  const hs=(i,j,n)=>{let h=Math.imul(i|0,374761393)^Math.imul(j|0,668265263)^Math.imul(n|0,1274126177);h=Math.imul(h^h>>>13,1103515245);return((h^h>>>16)>>>0)/4294967296};
  const inBld=(x,z,m)=>B.some(b=>b.R&&!b.gone&&Math.abs(b.x-x)<b.w+3&&Math.abs(b.z-z)<b.d+3&&dRect(b.R,x,z)<m);
  const DTX=window.FARMTX||null,dirtM=new THREE.MeshToonMaterial({map:DTX,color:DTX?'#ffffff':'#c08a52',gradientMap:gm,stencilWrite:true,stencilRef:1,stencilFunc:THREE.NotEqualStencilFunc,side:THREE.DoubleSide});
  const dryGeo=new THREE.ConeGeometry(.055,.26,4);dryGeo.translate(0,.13,0);const dryM=new THREE.MeshToonMaterial({color:'#ffffff',gradientMap:gm}),PK=['#7a5a32','#8c6a3c','#6b4e2c','#9a7746','#5e4428'];
  const EG=new THREE.CircleGeometry(1,14);EG.rotateX(-Math.PI/2);const EM=new THREE.MeshBasicMaterial({map:DTX,color:'#e0b07a',transparent:true,opacity:.55,depthWrite:false,stencilWrite:true,stencilRef:1,stencilFunc:THREE.NotEqualStencilFunc});
  const TG=GRASS&&GRASS.tufts?GRASS.tufts.geometry:null,TM=GRASS&&GRASS.tufts?GRASS.tufts.material:null;
  const O3=new THREE.Object3D(),CO=new THREE.Color();
  const quad=(cells,mat,y,us=4,vs=4)=>{const P=new Float32Array(cells.length*12),U=new Float32Array(cells.length*8),I=[];cells.forEach(([i,j],n)=>{const x0=i*.5-.27,z0=j*.5-.27,x1=x0+.54,z1=z0+.54;P.set([x0,0,z0,x1,0,z0,x1,0,z1,x0,0,z1],n*12);U.set([x0/us,z0/vs,x1/us,z0/vs,x1/us,z1/vs,x0/us,z1/vs],n*8);const b=n*4;I.push(b,b+2,b+1,b,b+3,b+2)});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.position.y=y;m.receiveShadow=true;m.raycast=()=>{};world.add(m);return m};
  const inst=(geo,mat,list,fn)=>{if(!list.length||!geo)return null;const im=new THREE.InstancedMesh(geo,mat,list.length);list.forEach((p,i)=>{fn(p,i);O3.updateMatrix();im.setMatrixAt(i,O3.matrix);im.setColorAt(i,CO)});im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.raycast=()=>{};im.frustumCulled=false;im.receiveShadow=true;world.add(im);return im};
  /* hamparan tanah kawasan (115 TPU, 119 pecinan) menutupi cat tanah lama di dalamnya; sel di tepinya memakai bahan hamparan supaya tidak belang */
  const hmp=(x,z)=>[window.KBW,window.PCN].some(q=>q&&q.dalam&&q.tanah&&q.dalam(x,z)),dkHmp=(x,z)=>{for(let k=0;k<8;k++)if(hmp(x+Math.cos(k*.785)*1.3,z+Math.sin(k*.785)*1.3))return true;return false};
  function pchunk(key){const C=PCH[key];if(C)for(const m of Object.values(C)){world.remove(m);if(m.isInstancedMesh){if(m.dispose)m.dispose()}else m.geometry.dispose()}
    const N=PCH[key]={},[ci,cj]=key.split(',').map(Number),Dc=[],Gc=[],Pc=[],Tc=[];
    for(let i=ci*CH;i<ci*CH+CH;i++)for(let j=cj*CH;j<cj*CH+CH;j++){const v=L.paint[i+','+j];if(v==='d'){if(hmp(i*.5,j*.5))continue;(dkHmp(i*.5,j*.5)?Tc:Dc).push([i,j])}else if(v==='g')Gc.push([i,j]);else if(v==='p')Pc.push([i,j])}
    if(Pc.length&&window.PLZM)N.pq=quad(Pc,window.PLZM,-.0317,7,-7);
    if(Tc.length)N.tq=quad(Tc,KBW.tanah.material,-.0376);
    if(Dc.length){N.dq=quad(Dc,dirtM,-.0316);const T=[];for(const[i,j]of Dc){const x=i*.5,z=j*.5,n=Math.sin(x*.85+Math.cos(z*.6)*1.6)+Math.cos(z*.75-x*.35);if(n<-.15||gd(RG,x,z,4)<2.1||gd(VG,x,z,4)<2.75||inBld(x,z,.01))continue;const k=n>.6?5:3;for(let q=0;q<k;q++)T.push([x+(hs(i,j,q)-.5)*.5,z+(hs(i,j,q+9)-.5)*.5,.7+hs(i,j,q+19)*.7,hs(i,j,q+29)*.5,hs(i,j,q+39)])}
      const t=inst(dryGeo,dryM,T,([x,z,sc,tl,h],n)=>{O3.position.set(x,0,z);O3.rotation.set(tl*(h<.5?-1:1),h*6.3,tl*.6);O3.scale.set(1,sc,1);CO.set(PK[n%PK.length])});if(t)N.dc=t
      /* tepi memudar: noda tanah bulat transparan di sel tepi, mengarah keluar (seperti tepi ladang bawaan) */
      const E=[],isD=k=>eff(k)==='d';for(const[i,j]of Dc){let ox=0,oz=0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(!isD((i+a)+','+(j+b))){ox+=a;oz+=b}if(!ox&&!oz)continue;const l=Math.hypot(ox,oz)||1;
        for(let q=0;q<2;q++){const d=.1+hs(i,j,q+80)*.45,px=i*.5+ox/l*d+(hs(i,j,q+90)-.5)*.4,pz=j*.5+oz/l*d+(hs(i,j,q+95)-.5)*.4;if(!canPaint(px,pz)||hmp(px,pz)||dkHmp(px,pz)||eff(Math.round(px/.5)+','+Math.round(pz/.5))==='p')continue;E.push([px,pz,.2+hs(i,j,q+99)*.22,hs(i,j,q+101)])}}
      const eb=inst(EG,EM,E,([x,z,r,h])=>{O3.position.set(x,-.0318,z);O3.rotation.set(0,h*6.3,0);O3.scale.set(r*(1+h*.6),1,r);CO.set('#ffffff')});if(eb){eb.receiveShadow=false;eb.renderOrder=1;N.eb=eb}}
    if(Gc.length){N.gq=quad(Gc,GROUNDM,-.0315);const T=[];for(const[i,j]of Gc){const x=i*.5,z=j*.5;if(gd(RG,x,z,4)<2.75||gd(VG,x,z,4)<2.8||inBld(x,z,.15))continue;for(let q=0;q<2;q++)T.push([x+(hs(i,j,q+50)-.5)*.48,z+(hs(i,j,q+60)-.5)*.48,hs(i,j,q+70)])}
      const t=inst(TG,TM,T,([x,z,h])=>{O3.position.set(x,-.05,z);O3.rotation.set(0,h*6.3,0);const s=.75+h*.55;O3.scale.set(s,s*(.85+h*.4),s);const v=.93+h*.09;CO.setRGB(v,v+.015,v-.01)});if(t)N.gt=t;
      /* tepi membulat: cakram rumput di sel tepi supaya tidak kotak-kotak */
      const E=[],isG=k=>eff(k)==='g';for(const[i,j]of Gc){let ox=0,oz=0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(!isG((i+a)+','+(j+b))){ox+=a;oz+=b}if(!ox&&!oz)continue;const l=Math.hypot(ox,oz)||1;
        for(let q=0;q<2;q++){const d=.08+hs(i,j,q+110)*.3,px=i*.5+ox/l*d+(hs(i,j,q+120)-.5)*.4,pz=j*.5+oz/l*d+(hs(i,j,q+125)-.5)*.4;if(!canPaint(px,pz))continue;E.push([px,pz,.22+hs(i,j,q+130)*.18,hs(i,j,q+135)])}}
      const eb=inst(EG,GROUNDM,E,([x,z,r,h])=>{O3.position.set(x,-.0314,z);O3.rotation.set(0,h*6.3,0);O3.scale.set(r*(1+h*.5),1,r);CO.set('#ffffff')});if(eb)N.ge=eb}}
  const flush=()=>{raf=0;dirty.forEach(pchunk);dirty.clear()};
  const mark=k=>{const[i,j]=k.split(',').map(Number);dirty.add(Math.floor(i/CH)+','+Math.floor(j/CH));if(!raf)raf=requestAnimationFrame(flush)};
  /* sembunyikan rumput hijau bawaan di sel tanah, rumput kering ladang bawaan di sel rumput (bisa dikembalikan) */
  let OIX=null;const oix=()=>{if(OIX)return OIX;OIX=[];const reg=(im,hideOn)=>{if(!im)return;const a=im.instanceMatrix.array,m=new Map();for(let i=0;i<im.count;i++){const k=Math.round(a[i*16+12]/.5)+','+Math.round(a[i*16+14]/.5);let q=m.get(k);if(!q)m.set(k,q=[]);q.push(i)}OIX.push({im,o:new Float32Array(a),m,hideOn})};
    if(typeof GRASS!=='undefined')['tufts','ferns','flowers'].forEach(k=>reg(GRASS[k],'dp'));(window.FARMDRY||[]).forEach(im=>reg(im,'gp'));return OIX};
  const hideCell=k=>{const v=L.paint[k]?eff(k):'-';for(const e of oix()){const q=e.m.get(k);if(!q)continue;const a=e.im.instanceMatrix.array;for(const i of q){if(e.hideOn.includes(v))a.fill(0,i*16,i*16+16);else a.set(e.o.subarray(i*16,i*16+16),i*16)}e.im.instanceMatrix.needsUpdate=true}};
  const setCell=(k,v)=>{if(v)L.paint[k]=v;else delete L.paint[k];const e=eff(k);if(e==='d')DIRT.add(k);else DIRT.delete(k);if(e==='p')PLZ.add(k);else PLZ.delete(k);hideCell(k);mark(k)};
  for(const k of Object.keys(L.paint)){hideCell(k);mark(k)}cancelAnimationFrame(raf);flush();window.CATULANG=()=>{for(const k of Object.keys(L.paint))if(L.paint[k]==='d'){const[i,j]=k.split(',').map(Number);if(hmp(i*.5,j*.5)||dkHmp(i*.5,j*.5))dirty.add(Math.floor(i/CH)+','+Math.floor(j/CH))}flush()};

  /* ===== status editor & UI ===== */
  let osel=null,odrag=null,ohelp=null;
  let on=false,menu=false,tool='bld',kind='',bR=1.5,sel=null,drag=null,helper=null,stroke=null,tmv=null,dirtyF=false,pausedBefore=false;
  const BR=t=>t==='dirt'||t==='grass'||t==='brick',TV={dirt:'d',grass:'g',brick:'p'};
  const UNDO=[],pushU=a=>{UNDO.push(a);if(UNDO.length>40)UNDO.shift();dirtyF=true};
  L.roads=Array.isArray(L.roads)?L.roads:(window.JALAN_ED||[]).slice();
  window.EDHOOK={L,get on(){return on},get tool(){return tool},pushU,dirty:()=>{dirtyF=true},msg:t=>msg(t),sel:t=>{const e=document.getElementById('edSel');if(e)e.textContent=t},save:()=>save(),panel:()=>P};
  const css=document.createElement('style');css.textContent=`#edP{position:fixed;top:12px;left:12px;z-index:9999;width:236px;background:#2b2420f2;color:#f6efe1;font:13px/1.35 sans-serif;padding:10px 12px;border-radius:12px;box-shadow:0 6px 18px #0007;display:none;user-select:none}
#edP h3{margin:0 0 6px;font-size:14px;letter-spacing:.5px}#edP .g{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin:6px 0}#edP button{background:#4a3d35;color:#f6efe1;border:0;border-radius:7px;padding:6px 6px;cursor:pointer;font:12px sans-serif;text-align:left}
#edP button:hover{background:#5d4c41}#edP button.on{background:#e3b23c;color:#2b2420;font-weight:bold}#edP .row{display:flex;gap:6px;align-items:center;margin:6px 0}#edP select,#edP input[type=range]{flex:1}#edP select{background:#f6efe1;border:0;border-radius:6px;padding:3px;font:12px sans-serif}
#edP .act{display:flex;gap:5px;margin-top:8px}#edP .act button{flex:1;text-align:center}#edP .act .pri{background:#3f8a5e}#edP small{opacity:.75;display:block;margin-top:6px}#edMsg{color:#ffd98a;min-height:16px;margin-top:4px}#edSel{font-size:12px;opacity:.9;min-height:16px}#edBA button{flex:1;text-align:center;padding:5px 2px}#edOb{display:none}`;document.head.appendChild(css);
  const P=document.createElement('div');P.id='edP';const TL=[['bld','1 Bangunan'],['dirt','2 Tanah'],['grass','3 Rumput'],['brick','4 Batu bata'],['tadd','5 + Pohon'],['tmv','6 Pindah pohon'],['tdel','7 Hapus pohon'],['obj','8 Objek'],['jalan','9 Jalan'],['listrik','10 Tiang listrik'],['arah','11 Arah jalan']];/* 10: modul 76-tiang-listrik (window.EDLS) */
  P.innerHTML='<h3>🗺️ EDITOR PETA</h3><div class="g">'+TL.map(([k,n])=>`<button data-t="${k}">${n}</button>`).join('')+'</div>'+
    '<div class="row" id="edBr"><span>Kuas</span><input id="edSz" type="range" min="0.5" max="5" step="0.25" value="1.5"><span id="edSzV">1.5</span></div>'+
    '<div class="row" id="edKd"><span>Jenis</span><select id="edK"><option value="">Acak</option><option value="round">Bulat</option><option value="tall">Cemara</option><option value="flower">Berbunga</option><option value="bush">Semak</option><option value="palm">Kelapa</option><option value="pisang">Pisang</option></select></div>'+
    '<div class="row" id="edBA"><button id="edRL">⟲ 15°</button><button id="edRR">⟳ 15°</button><button id="edLurus">⊾ Lurus</button><button id="edDel">🗑 Hapus</button></div>'+
    '<div id="edOb"><div class="row"><input id="edOf" type="file" accept=".glb,.gltf,.obj" style="flex:1;min-width:0;color:#f6efe1;font-size:11px"></div><div class="row"><input id="edOn" type="text" placeholder="Nama objek (mis. Patung Kuda)" maxlength="40" style="flex:1;min-width:0;border:0;border-radius:6px;padding:4px"><button id="edOa">＋ Tambah</button></div><small style="margin-top:0">.glb disarankan (model + tekstur 1 file). Nama dipakai untuk logic: OBJEK["Nama"]</small></div>'+
    '<button id="edLl" style="display:none;width:100%;margin:4px 0"></button><div id="edSel"></div><div class="act"><button id="edUndo">↶ Urungkan</button><button id="edSave" class="pri">💾 Simpan</button></div><div class="act"><button id="edExit">Kembali ke Menu</button></div><div id="edMsg"></div>'+
    '<small>Klik kanan seret = putar kamera · WASD = geser · roda = zoom · Ctrl+Z urungkan · Ctrl+S simpan</small>';
  document.body.appendChild(P);const $p=id=>P.querySelector('#'+id),msg=t=>{$p('edMsg').textContent=t;clearTimeout(msg.t);msg.t=setTimeout(()=>$p('edMsg').textContent='',2600)};
  const ring=new THREE.Mesh(new THREE.RingGeometry(.92,1,48),new THREE.MeshBasicMaterial({color:'#ffd24a',transparent:true,opacity:.9,depthTest:false,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.renderOrder=999;ring.visible=false;ring.raycast=()=>{};world.add(ring);
  const showSel=()=>{if(tool==='jalan'){if(window.EDJ)EDJ.info();return}if(tool==='listrik'){if(window.EDLS)EDLS.info();return}if(tool==='arah'){if(window.EDA)EDA.info();return}$p('edSel').textContent=tool==='bld'?(sel?sel.name+' (x '+sel.x.toFixed(1)+', z '+sel.z.toFixed(1)+', '+Math.round((sel.ry||0)*180/Math.PI)+'°)':'Klik bangunan untuk memilih'):BR(tool)?'Klik/seret untuk mengecat':tool==='tadd'?'Klik untuk menanam pohon':tool==='tmv'?'Seret pohon untuk memindah':tool==='obj'?(osel?'Objek: '+osel.userData.objek+' (x '+osel.position.x.toFixed(1)+', z '+osel.position.z.toFixed(1)+', '+Math.round(osel.rotation.y*180/Math.PI)+'°, skala '+osel.scale.x.toFixed(2)+')':'Pilih file + nama lalu Tambah, atau klik objek / lampu merah / tiang lampu untuk memilih (Delete = hapus)'):'Klik pohon untuk menghapus';if(helper)helper.update()};
  const setTool=t=>{tool=t;P.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===t));$p('edBr').style.display=BR(t)?'flex':'none';$p('edKd').style.display=t==='tadd'?'flex':'none';$p('edBA').style.display=t==='bld'||t==='obj'?'flex':'none';$p('edOb').style.display=t==='obj'?'block':'none';if(t!=='bld')pickB(null);if(t!=='obj')pickO(null);showSel();if(window.EDJ)EDJ.tool(t);if(window.EDLS)EDLS.tool(t);if(window.EDA)EDA.tool(t);tampilLalin()};
  P.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>setTool(b.dataset.t));
  const setR=v=>{bR=Math.max(.5,Math.min(5,v));$p('edSz').value=bR;$p('edSzV').textContent=String(bR)};$p('edSz').oninput=e=>setR(+e.target.value);$p('edK').onchange=e=>kind=e.target.value;
  const save=()=>{const ok=wr();if(ok)dirtyF=false;msg(ok?'Tersimpan: '+Object.keys(L.bld).length+' bangunan, '+Object.keys(L.paint).length+' sel cat'+(window.EDA&&EDA.tunda()?'. ⚠ Arah jalan terakhir BELUM ikut: masih ada bagian kota yang terkunci':''):'Gagal menyimpan');return ok};
  $p('edSave').onclick=save;$p('edUndo').onclick=()=>undo();$p('edExit').onclick=()=>{if(menu){if(dirtyF)save();setTimeout(()=>location.reload(),150)}else toggle(false)};

  /* ===== bangunan ===== */
  const setPos=(b,x,z,ry)=>{b.x=x;b.z=z;b.ry=ry;if(b.g){b.g.position.x=x;b.g.position.z=z;b.g.rotation.y=ry}if(b.R){const i=RECTS.indexOf(b.R);b.R=mkRect(x,z,b.w+.8,b.d+.8,ry);if(i>=0)RECTS[i]=b.R}};
  const pickB=b=>{sel=b;if(helper){world.remove(helper);helper=null}if(b&&b.g){helper=new THREE.BoxHelper(b.g,0xffcc33);world.add(helper)}showSel()};
  const markB=b=>{L.bld[b.name]=[r3(b.x),r3(b.z),Math.round((b.ry||0)*1e4)/1e4];dirtyF=true;showSel()};
  const bU=b=>({t:'b',b,x:b.x,z:b.z,ry:b.ry||0,had:L.bld[b.name]});

  /* putar ke kelipatan 15° berikutnya (bukan +15° dari sudut miring) → bisa tepat 0°/90°; lurus = kelipatan 90° terdekat */
  const Q=Math.PI/12,snapR=(ry,dir)=>{const k=ry/Q,n=dir>0?Math.floor(k+1e-6)+1:Math.ceil(k-1e-6)-1;return n*Q},lurus=ry=>Math.round(ry/(Math.PI/2))*(Math.PI/2);
  const rotB=f=>{if(!sel)return;pushU(bU(sel));setPos(sel,sel.x,sel.z,f(sel.ry||0));markB(sel)};
  const delB=()=>{if(!sel)return;const b=sel;if(!L.del.includes(b.name))L.del.push(b.name);if(b.g)b.g.visible=false;const i=RECTS.indexOf(b.R);if(i>=0)RECTS.splice(i,1);pushU({t:'bd',b});pickB(null);
    msg('Dihapus: '+b.name+' (simpan untuk permanen; Ctrl+Z urungkan). Bangunan yang dipakai misi/fitur bisa membuat fitur itu rusak.')};
  /* ===== objek tambahan (42-objek.js) ===== */
  const pickO=g=>{osel=g;if(ohelp){world.remove(ohelp);ohelp=null}if(g){ohelp=new THREE.BoxHelper(g,0x66ddff);world.add(ohelp)}showSel()};
  const markO=g=>{if(g.userData.edKat){/* penanda lampu lalin (74) / tiang lampu jalan (73): hanya geser & putar */g.scale.setScalar(1);g.position.y=0;const K=g.userData.edKat;(L[K]=L[K]||{})[g.userData.objek]=[r3(g.position.x),r3(g.position.z),Math.round(g.rotation.y*1e4)/1e4];if(g.userData.edTaruh)g.userData.edTaruh(g);dirtyF=true;if(ohelp)ohelp.update();showSel();return}const r=L.obj[g.userData.objek];if(!r)return;r.x=r3(g.position.x);r.z=r3(g.position.z);r.y=r3(g.position.y);r.ry=Math.round(g.rotation.y*1e4)/1e4;r.s=Math.round(g.scale.x*1e4)/1e4;dirtyF=true;if(ohelp)ohelp.update();showSel()};
  const hitO=(x,y)=>{const y0=y;const L2=Object.values(typeof OBJEK!=='undefined'?OBJEK:{}).concat(typeof LALINP!=='undefined'?LALINP:[],typeof TIANGP!=='undefined'?TIANGP:[]).filter(g=>g.parent);if(!L2.length)return null;const ray=new THREE.Raycaster(),v=new THREE.Vector2(x/innerWidth*2-1,-(y/innerHeight)*2+1);ray.setFromCamera(v,camera);
    const naik=o=>{while(o&&!(o.userData.objek&&o.parent===world))o=o.parent;return o},H2=[...new Set(ray.intersectObjects(L2,true).map(h=>naik(h.object)))].filter(Boolean);if(!H2.length)return null;if(!H2[0].userData.edKat)return H2[0];
    /* tiang & lampu merah sering bertumpuk di layar: ambil yang tiangnya paling dekat kursor */const jr=o=>{let m=1e9;for(const y of[.3,1.5,2.7]){const q=new THREE.Vector3(o.position.x,y,o.position.z).project(camera);m=Math.min(m,Math.hypot((q.x+1)/2*innerWidth-x,(1-q.y)/2*innerHeight-y0))}return m};return H2.filter(o=>o.userData.edKat).sort((p,q)=>jr(p)-jr(q))[0]};
  /* lampu merah: hapus / kembalikan (74 lalinHapus) */
  const tampilLalin=()=>{const b=$p('edLl');if(b){b.style.display=tool==='obj'&&L.lalinHapus.length?'block':'none';b.textContent='↩ Kembalikan lampu merah yang dihapus ('+L.lalinHapus.length+')'}};
  const lampu=(n,ya)=>{const a=TLX.app.find(a=>a.nama===n),i=L.lalinHapus.indexOf(n);if(ya){if(i<0)L.lalinHapus.push(n)}else if(i>=0)L.lalinHapus.splice(i,1);if(a)lalinHapus(a,ya);dirtyF=true;tampilLalin()};
  const delO=()=>{if(!osel)return;if(osel.userData.edKat==='lalin'){const n=osel.userData.objek;pickO(null);lampu(n,true);pushU({t:'fn',fn:()=>lampu(n,false)});msg('Lampu merah dihapus: '+n+' (Simpan supaya permanen · Ctrl+Z urungkan)');return}if(osel.userData.edKat){msg(osel.userData.objek+' tidak bisa dihapus, hanya dipindah/diputar');return}const n=osel.userData.objek;objekLib.hapus(n);delete L.obj[n];dirtyF=true;pickO(null);msg('Objek dihapus: '+n+' (simpan untuk permanen)')};
  const addO=()=>{const f=$p('edOf').files[0],n=($p('edOn').value||'').trim();if(!f){msg('Pilih file .glb / .gltf / .obj dulu');return}if(!n){msg('Beri nama objeknya');return}
    if(L.obj[n]||(typeof B!=='undefined'&&B.some(b=>b.name===n))){msg('Nama sudah dipakai');return}if(typeof objekLib==='undefined'){msg('Modul objek belum termuat');return}
    msg('Memuat '+f.name+'…');objekLib.impor(f,n,[cam.t.x,cam.t.z],(g,err,rec)=>{if(!g){msg(err);return}L.obj[n]=rec;dirtyF=true;save();pickO(g);$p('edOn').value='';$p('edOf').value='';msg('Objek "'+n+'" ditambahkan. Logic: OBJEK["'+n+'"]')})};
  $p('edOa').onclick=addO;$p('edLl').onclick=()=>{const N=L.lalinHapus.slice();N.forEach(n=>lampu(n,false));pushU({t:'fn',fn:()=>N.forEach(n=>lampu(n,true))});msg(N.length+' lampu merah dikembalikan')};
  $p('edRL').onclick=()=>{if(tool==='obj'&&osel){osel.rotation.y=snapR(osel.rotation.y,-1);markO(osel)}else rotB(r=>snapR(r,-1))};
  $p('edRR').onclick=()=>{if(tool==='obj'&&osel){osel.rotation.y=snapR(osel.rotation.y,1);markO(osel)}else rotB(r=>snapR(r,1))};
  $p('edLurus').onclick=()=>{if(tool==='obj'&&osel){osel.rotation.y=lurus(osel.rotation.y);markO(osel)}else rotB(lurus)};
  $p('edDel').onclick=()=>{if(tool==='obj')delO();else delB()};

  /* ===== pohon ===== */
  const findT=(x,z)=>{let b=null,bd=1e9;for(const r of TREES){if(r.dead)continue;const d=Math.hypot(r.x-x,r.z-z),lim=Math.max(.55,r.s*.55);if(d<lim&&d<bd){bd=d;b=r}}return b};
  const chunkOf=(x,z)=>TCH(x,z).userData.tch;

  /* ===== kuas ===== */
  const paint=(x,z)=>{const r=bR,i0=Math.floor((x-r)/.5),i1=Math.ceil((x+r)/.5),j0=Math.floor((z-r)/.5),j1=Math.ceil((z+r)/.5);
    for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const cx=i*.5,cz=j*.5;if(Math.hypot(cx-x,cz-z)>r||!canPaint(cx,cz))continue;const k=i+','+j,cur=L.paint[k];
      const t=TV[tool],nv=base(k)===t?undefined:t;if(cur===nv)continue;if(stroke&&!stroke.has(k))stroke.set(k,cur);setCell(k,nv)}};

  /* ===== urungkan ===== */
  function undo(){const a=UNDO.pop();if(!a){msg('Tidak ada yang bisa diurungkan');return}
    if(a.t==='bd'){const i=L.del.indexOf(a.b.name);if(i>=0)L.del.splice(i,1);if(a.b.g)a.b.g.visible=true;if(a.b.R&&!RECTS.includes(a.b.R))RECTS.push(a.b.R);pickB(a.b)}
    else if(a.t==='b'){setPos(a.b,a.x,a.z,a.ry);if(a.had)L.bld[a.b.name]=a.had;else delete L.bld[a.b.name];showSel()}
    else if(a.t==='p'){a.m.forEach((v,k)=>setCell(k,v))}
    else if(a.t==='fn'){a.fn()}
    else if(a.t==='ta'){a.r.dead=1;const i=TREES.indexOf(a.r);if(i>=0)TREES.splice(i,1);treeChunk(a.r.k)}
    else if(a.t==='td'){a.r.dead=0;treeChunk(a.r.k)}
    else if(a.t==='tm'){const k0=a.r.k;a.r.x=a.x;a.r.z=a.z;a.r.k=chunkOf(a.x,a.z);treeChunk(k0);if(a.r.k!==k0)treeChunk(a.r.k)}
    dirtyF=true;msg('Diurungkan')}

  /* ===== input (capture: didahulukan sebelum kamera) ===== */
  const cvs=(typeof cv!=='undefined'&&cv)||document.querySelector('canvas');
  const gp=e=>{const g=groundAt(e.clientX,e.clientY);return g?{x:g.x,z:g.z}:null};
  const hover=e=>{if(!on){ring.visible=false;return}const g=gp(e);if(!g){ring.visible=false;return}
    if(BR(tool)){ring.visible=true;ring.position.set(g.x,.06,g.z);ring.scale.setScalar(bR);ring.material.color.set(canHere(g.x,g.z)?({dirt:'#ffb35a',grass:'#9be36a',brick:'#f3e6c4'})[tool]:'#ff5a5a')}
    else if(tool==='tmv'||tool==='tdel'){const r=tmv?tmv.r:findT(g.x,g.z);ring.visible=!!r;if(r){const p=tmv?tmv.g.position:r;ring.position.set(p.x,.06,p.z);ring.scale.setScalar(Math.max(.5,r.s*.6));ring.material.color.set(tool==='tdel'?'#ff5a5a':'#ffd24a')}}
    else if(tool==='tadd'){ring.visible=true;ring.position.set(g.x,.06,g.z);ring.scale.setScalar(.5);ring.material.color.set(gd(RG,g.x,g.z,4)<1.95?'#ff5a5a':'#9be36a')}else ring.visible=false};
  const cap=(e,id)=>{e.stopImmediatePropagation();e.preventDefault();try{cvs.setPointerCapture(id)}catch(_){}};
  cvs.addEventListener('pointerdown',e=>{if(!on||e.button!==0||e.shiftKey||tool==='jalan'||tool==='listrik'||tool==='arah')return;const g=gp(e);
    if(tool==='obj'){const o=hitO(e.clientX,e.clientY);pickO(o);if(!o)return;cap(e,e.pointerId);odrag=g?{ox:o.position.x-g.x,oz:o.position.z-g.z}:null;return}
    if(tool==='bld'){const r=hit(e.clientX,e.clientY);if(!r||!r.b)return;cap(e,e.pointerId);pickB(r.b);drag=g?{ox:r.b.x-g.x,oz:r.b.z-g.z,u:bU(r.b),mv:0}:null;return}
    if(!g)return;cap(e,e.pointerId);
    if(BR(tool)){stroke=new Map();paint(g.x,g.z);return}
    if(tool==='tadd'){if(gd(RG,g.x,g.z,4)<1.95){msg('Tidak bisa menanam di jalan');return}const r={x:g.x,z:g.z,ox:g.x,oz:g.z,s:.85+Math.random()*.6,kind:kind||undefined,sd:treeSeed(g.x,g.z),k:chunkOf(g.x,g.z),src:'add'};TREES.push(r);treeChunk(r.k);pushU({t:'ta',r});return}
    const r=findT(g.x,g.z);if(!r)return;
    if(tool==='tdel'){r.dead=1;treeChunk(r.k);pushU({t:'td',r});ring.visible=false;return}
    if(tool==='tmv'){r.hold=1;treeChunk(r.k);const tg=treeMake(r);world.add(tg);tmv={r,g:tg,x:r.x,z:r.z,ox:r.x-g.x,oz:r.z-g.z}}},true);
  cvs.addEventListener('pointermove',e=>{if(!on)return;
    if(odrag&&osel){e.stopImmediatePropagation();const g=gp(e);if(g){osel.position.x=g.x+odrag.ox;osel.position.z=g.z+odrag.oz;markO(osel)}}
    else if(drag&&sel){e.stopImmediatePropagation();const g=gp(e);if(g){if(!drag.mv){drag.mv=1;pushU(drag.u)}setPos(sel,g.x+drag.ox,g.z+drag.oz,sel.ry||0);markB(sel)}}
    else if(stroke){e.stopImmediatePropagation();const g=gp(e);if(g)paint(g.x,g.z)}
    else if(tmv){e.stopImmediatePropagation();const g=gp(e);if(g)tmv.g.position.set(g.x+tmv.ox,0,g.z+tmv.oz)}
    hover(e)},true);
  const end=e=>{if(!on)return;let used=false;if(drag){drag=null;used=true}if(odrag){odrag=null;used=true}
    if(stroke){if(stroke.size)pushU({t:'p',m:stroke});stroke=null;used=true}
    if(tmv){const{r,g,x,z}=tmv;world.remove(g);const k0=r.k;r.x=g.position.x;r.z=g.position.z;r.k=chunkOf(r.x,r.z);r.hold=0;treeChunk(k0);if(r.k!==k0)treeChunk(r.k);pushU({t:'tm',r,x,z});tmv=null;used=true}
    if(used){e.stopImmediatePropagation();try{cvs.releasePointerCapture(e.pointerId)}catch(_){}}};
  cvs.addEventListener('pointerup',end,true);cvs.addEventListener('pointercancel',end,true);

  addEventListener('keydown',e=>{if(e.key==='F9'){e.preventDefault();if(!menu)toggle(!on);return}if(!on||e.target.tagName==='INPUT'||e.target.tagName==='SELECT')return;const k=e.key;
    if((e.ctrlKey||e.metaKey)&&(k==='z'||k==='Z')){e.preventDefault();e.stopImmediatePropagation();undo();return}
    if((e.ctrlKey||e.metaKey)&&(k==='s'||k==='S')){e.preventDefault();e.stopImmediatePropagation();save();return}
    if(/^[1-9]$/.test(k)&&!e.ctrlKey&&TL[+k-1]){setTool(TL[+k-1][0]);e.stopImmediatePropagation();return}
    if((BR(tool))&&(k==='['||k===']')){setR(bR+(k===']'?.25:-.25));e.stopImmediatePropagation();return}
    if(tool==='obj'&&osel){const o=osel,st2=e.shiftKey?.5:.1;let ok=true;
      if(k==='r'||k==='R')o.rotation.y=snapR(o.rotation.y,e.shiftKey?-1:1);else if(k==='t'||k==='T')o.rotation.y=lurus(o.rotation.y);else if(k==='[')o.rotation.y-=Math.PI/180;else if(k===']')o.rotation.y+=Math.PI/180;
      else if(k==='+'||k==='=')o.scale.multiplyScalar(1.05);else if(k==='-'||k==='_')o.scale.multiplyScalar(1/1.05);else if(k==='PageUp')o.position.y+=.05;else if(k==='PageDown')o.position.y-=.05;
      else if(k==='Delete'||k==='Backspace'){e.preventDefault();e.stopImmediatePropagation();delO();return}
      else if(k.startsWith('Arrow')){const a=cam.az,ca=Math.cos(a),sa=Math.sin(a),f=k==='ArrowUp'?1:k==='ArrowDown'?-1:0,s2=k==='ArrowRight'?1:k==='ArrowLeft'?-1:0;o.position.x+=(-sa*f+ca*s2)*st2;o.position.z+=(-ca*f-sa*s2)*st2}else ok=false;
      if(ok){e.preventDefault();e.stopImmediatePropagation();markO(o)}return}
    if(tool!=='bld'||!sel)return;let dx=0,dz=0,dr=0;const st=e.shiftKey?.5:.1;
    if(k==='Delete'||k==='Backspace'){e.preventDefault();e.stopImmediatePropagation();delB();return}
    if(k==='t'||k==='T'){e.preventDefault();e.stopImmediatePropagation();rotB(lurus);return}
    if(k==='r'||k==='R'){e.preventDefault();e.stopImmediatePropagation();rotB(r=>snapR(r,e.shiftKey?-1:1));return}
    if(k==='[')dr=-Math.PI/180;else if(k===']')dr=Math.PI/180;
    else if(k==='ArrowLeft'||k==='ArrowRight'||k==='ArrowUp'||k==='ArrowDown'){const a=cam.az,ca=Math.cos(a),sa=Math.sin(a),f=k==='ArrowUp'?1:k==='ArrowDown'?-1:0,s=k==='ArrowRight'?1:k==='ArrowLeft'?-1:0;dx=(-sa*f+ca*s)*st;dz=(-ca*f-sa*s)*st}else return;
    e.preventDefault();e.stopImmediatePropagation();pushU(bU(sel));setPos(sel,sel.x+dx,sel.z+dz,(sel.ry||0)+dr);markB(sel)},true);

  /* ===== nyala/mati ===== */
  function toggle(v){on=v;window.EDITOR_ON=!!v;/* 74: penanda lampu lalin hanya bisa diklik saat editor terbuka */if(window.EDJ)EDJ.toggle(v);if(window.EDLS)EDLS.toggle(v);if(window.EDA)EDA.toggle(v);P.style.display=on?'block':'none';ring.visible=false;if(!on){pickB(null);if(!menu){S.paused=pausedBefore;if(typeof syncSpeed==='function')syncSpeed()}}
    else{if(!menu){pausedBefore=S.paused;S.paused=true;if(typeof syncSpeed==='function')syncSpeed()}setTool(tool)}
    $p('edExit').textContent=menu?'Kembali ke Menu':'Tutup (F9)';msg(on?'Mode editor aktif':'')}

  /* ===== masuk dari menu utama: peta tanpa memulai game ===== */
  function enterMenu(){menu=true;window.EDMODE=1;modal.classList.remove('show');S.paused=true;if(typeof syncSpeed==='function')syncSpeed();
    const nop=()=>{};try{log=nop}catch(_){}try{toast=nop}catch(_){}
    const hideAll=()=>{for(const o of world.children){const u=o.userData;if(u&&(u.limbs||u.wheels||u.bones||u.siren))o.visible=false}};hideAll();setInterval(hideAll,800);
    document.querySelectorAll('#panel,#phone').forEach(x=>x.classList.remove('show'));toggle(true)}
  const inject=()=>{if(S.role||!modal.classList.contains('show')||!mbox.querySelector('.roles')||mbox.querySelector('#edMenuBtn'))return;const w=document.createElement('div');w.className='opts';
    w.innerHTML='<button class="opt" type="button" id="edMenuBtn"><b>🗺️ Editor Peta</b><small>Atur bangunan, cat tanah & rumput, tanam/pindah/hapus pohon. Game tidak dimulai.</small></button>';mbox.appendChild(w);w.querySelector('button').onclick=enterMenu};
  {const sm=startModal;startModal=function(){sm.apply(this,arguments);inject()}}inject();
  window.EDITOR={enterMenu,toggle,save,setTool,paintAt:(x,z,t)=>{const tv=tool;tool=t;stroke=null;paint(x,z);tool=tv;flush()}};
}catch(e){console.error('editor',e)}})();
