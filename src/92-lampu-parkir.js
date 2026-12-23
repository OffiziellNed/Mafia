/* Mafia: Kota Kecil — motor yang tidak dikendarai (parkir) lampunya mati.
   Menyala hanya kalau: agen lalu lintas yang sedang di jalan (termasuk berhenti di lampu merah), sedang digerakkan mover, atau dinaiki pemain.
   Vespa: mesh "lampu" (LMP_MAT, 71) diganti bahan toon redup & "lampu_sorot" disembunyikan; motor lain: bagian ber-glow() diganti toon biasa. */
const LPK={L:[],t:0,ts:-9,mati:new THREE.MeshToonMaterial({color:'#9a968c',vertexColors:true,gradientMap:gm})};LPK.mati.userData.shared=1;
function lpkCari(){const L=[];world.traverse(o=>{const u=o.userData;if(u&&u.wheels&&u.len&&u.len<1.5)L.push(o)});if(typeof KPL!=='undefined')L.push(...KPL.mobil);LPK.L=L}
function lpkSet(g,on){g.traverse(o=>{if(!o.isMesh)return;const u=o.userData;
  if(o.name==='lampu_sorot'){o.visible=on;return}
  if(o.name==='lampu'){o.material=on?LMP_MAT:LPK.mati;return}
  if(on){if(u.lpk){o.material=u.lpk;u.lpk=null}}else if(!u.lpk&&o.material&&o.material.isMeshBasicMaterial&&o.material.color&&GL['#'+o.material.color.getHexString()]===o.material){u.lpk=o.material;o.material=M('#'+o.material.color.getHexString())}})}
function lpkTik(){if(T-LPK.ts>2.5){LPK.ts=T;lpkCari()}if(T-LPK.t<.2)return;LPK.t=T;const jalan=new Set();
  for(const a of agents)if(a.o&&a.kind!=='p'&&a.st!=='in'&&!a.dead)jalan.add(a.o);for(const m of movers)jalan.add(m.o);
  if(typeof me!=='undefined'&&me&&me.o)for(let p=me.o.parent;p&&p!==world;p=p.parent)jalan.add(p);
  for(const g of LPK.L){const on=jalan.has(g),k=(on?1:2)+g.children.length*4;if(g.userData.lpkS===k)continue;g.userData.lpkS=k;lpkSet(g,on)}}
tween(1e12,()=>{try{lpkTik()}catch(e){if(!LPK.err){LPK.err=1;console.warn('[lampu parkir]',e)}}});
