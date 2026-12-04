/* OBJEK TAMBAHAN dari Editor Peta (alat "8 Objek").
   File yang bisa dimasukkan: .glb (paling disarankan: satu file berisi model + tekstur), .gltf (hanya yang buffernya tertanam
   di dalam file), .obj (tanpa .mtl → warna abu, bisa diwarnai lewat kode). Usahakan model low-poly: tiap mesh = 1 draw call.
   Penyimpanan: posisi/rotasi/skala di file editor (slot "editorlayout", bagian "obj"):
     "obj": { "Nama Objek": { "slot":"edobj_nama_objek", "ext":"glb", "x":0, "z":0, "y":0, "ry":0, "s":1 }, ... }
   isi file model di slot terpisah (slot "edobj_…": JSON {ext, data} — data base64 untuk glb, teks untuk gltf/obj).
   Untuk LOGIC KHUSUS: tiap objek tersedia di OBJEK["Nama Objek"] (THREE.Group, userData.objek = nama) setelah termuat;
   objekSiap("Nama Objek", g=>{ ... }) menjalankan fungsi begitu objek itu ada (langsung kalau sudah termuat). */
const OBJEK={};
(function(){const DK=window.desktop,tunggu={};
  const slotOf=n=>'edobj_'+String(n).toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'').slice(0,40)+'_'+(Math.abs([...String(n)].reduce((h,c)=>(h*31+c.charCodeAt(0))|0,7))%46656).toString(36);
  const tulis=(slot,o)=>{const j=JSON.stringify(o);try{if(DK&&DK.save)return DK.save(slot,j)!==false;localStorage.setItem('mkk_'+slot,j);return true}catch(e){console.warn('objek: gagal simpan',slot,e);return false}};
  const baca=slot=>{try{const j=DK&&DK.load?DK.load(slot):localStorage.getItem('mkk_'+slot);return j?JSON.parse(j):null}catch(e){return null}};
  const b64=buf=>{const u=new Uint8Array(buf);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
  const unb64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer};
  /* bahan model → toon seperti game (warna & tekstur dipertahankan) */
  const toon=root=>root.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;const cv=m=>{if(!m||m.isMeshToonMaterial)return m;const t=new THREE.MeshToonMaterial({color:m.color?m.color.clone():new THREE.Color('#bdb6aa'),map:m.map||null,gradientMap:typeof gm!=='undefined'?gm:null,transparent:!!m.transparent,opacity:m.opacity==null?1:m.opacity,side:m.side,vertexColors:!!m.vertexColors});if(t.map)t.map.encoding=THREE.LinearEncoding;return t};o.material=Array.isArray(o.material)?o.material.map(cv):cv(o.material)});
  function urai(ext,data,cb,err){try{
    if(ext==='glb'||ext==='gltf'){if(!THREE.GLTFLoader)throw new Error('GLTFLoader tidak termuat');new THREE.GLTFLoader().parse(ext==='glb'?unb64(data):data,'',g=>cb(g.scene||g.scenes[0]),e=>err&&err(e))}
    else if(ext==='obj'){if(!THREE.OBJLoader)throw new Error('OBJLoader tidak termuat');cb(new THREE.OBJLoader().parse(data))}
    else throw new Error('format tidak didukung: '+ext)}catch(e){err&&err(e)}}
  /* bungkus: anak dinormalkan sekali (alas di y=0, tengah di 0,0); grup luar = posisi/rotasi/skala dari editor */
  function pasang(nama,rec,root){if(OBJEK[nama]&&OBJEK[nama].parent)OBJEK[nama].parent.remove(OBJEK[nama]);toon(root);
    const bb=new THREE.Box3().setFromObject(root),c=bb.getCenter(new THREE.Vector3());root.position.sub(new THREE.Vector3(c.x,bb.min.y,c.z));
    const g=new THREE.Group();g.add(root);g.userData.objek=nama;g.userData.ukuran=bb.getSize(new THREE.Vector3());g.traverse(o=>{if(o.isMesh)o.userData.objek=nama});
    g.position.set(rec.x||0,rec.y||0,rec.z||0);g.rotation.y=rec.ry||0;g.scale.setScalar(rec.s||1);world.add(g);OBJEK[nama]=g;
    (tunggu[nama]||[]).forEach(f=>{try{f(g)}catch(e){console.error('objekSiap',nama,e)}});delete tunggu[nama];return g}
  window.objekSiap=(nama,f)=>{if(OBJEK[nama])f(OBJEK[nama]);else(tunggu[nama]=tunggu[nama]||[]).push(f)};
  /* dipakai editor: file → simpan isi model → pasang; skala awal: sisi terpanjang ±3 satuan */
  window.objekLib={slotOf,tulis,baca,pasang,
    impor(file,nama,at,done){const ext=(file.name.split('.').pop()||'').toLowerCase(),rd=new FileReader();
      rd.onerror=()=>done(null,'File gagal dibaca');
      rd.onload=()=>{const data=ext==='glb'?b64(rd.result):rd.result,slot=slotOf(nama);
        urai(ext,data,root=>{const bb=new THREE.Box3().setFromObject(root),sz=bb.getSize(new THREE.Vector3()),m=Math.max(sz.x,sz.y,sz.z)||1;
          const rec={slot,ext,x:+at[0].toFixed(3),z:+at[1].toFixed(3),y:0,ry:0,s:+(3/m).toFixed(4)};
          if(!tulis(slot,{ext,data}))return done(null,'Gagal menyimpan file model (terlalu besar?)');done(pasang(nama,rec,root),null,rec)},e=>done(null,'Model tidak bisa dibaca: '+(e&&e.message||e)))};
      if(ext==='glb')rd.readAsArrayBuffer(file);else rd.readAsText(file)},
    hapus(nama){const g=OBJEK[nama];if(g&&g.parent)g.parent.remove(g);delete OBJEK[nama]}};
  /* muat semua objek tersimpan saat game/editor dibuka */
  const L=window.EDL&&window.EDL.obj||{};
  for(const[nama,rec]of Object.entries(L)){const f=baca(rec.slot);if(!f){console.warn('objek: file model tidak ada untuk',nama,rec.slot);continue}
    urai(f.ext||rec.ext,f.data,root=>pasang(nama,rec,root),e=>console.warn('objek: gagal memuat',nama,e))}
})();
