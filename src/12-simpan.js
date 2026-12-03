/* Mafia: Kota Kecil — Simpan & muat permainan.
   Di aplikasi PC disimpan sebagai file di folder data aplikasi (lewat window.desktop dari preload.js).
   Di versi web disimpan di localStorage browser. */
const SAVEK='utama',B0=B.map(b=>({kind:b.kind,name:b.name,owner:b.owner,status:b.status}));
function saveRaw(j){try{if(window.desktop&&window.desktop.save)return window.desktop.save(SAVEK,j);localStorage.setItem('mafia-save-'+SAVEK,j);return true}catch(e){return false}}
function loadRaw(){try{if(window.desktop&&window.desktop.load)return window.desktop.load(SAVEK);return localStorage.getItem('mafia-save-'+SAVEK)}catch(e){return null}}
function saveInfo(){const j=loadRaw();if(!j)return null;try{const d=JSON.parse(j);return d&&d.S&&d.S.role?d:null}catch(e){return null}}
function saveGame(silent){if(!S.role||S.jailed)return false;
  const s={};for(const k in S){if(k==='queue'||k==='paused')continue;const v=S[k];if(typeof v!=='function')s[k]=v}
  const bs=[];B.forEach((b,i)=>{const o=B0[i];if(!o){bs.push({i,add:1,kind:b.kind,name:b.name,x:b.x,z:b.z,w:b.w,d:b.d,ry:b.ry,owner:b.owner,status:b.status});return}const ch=b.kind!==o.kind||b.name!==o.name||b.owner!==o.owner||b.status!==o.status||b.bought||b.inc||b.shops||b.closedUntil;
    if(ch)bs.push({i,kind:b.kind,name:b.name,owner:b.owner,status:b.status,inc:b.inc,split:b.split,partner:b.partner,bought:b.bought,closedUntil:b.closedUntil||undefined,shops:b.shops?b.shops.map(u=>({own:u.own,t:u.t,ten:u.ten,until:u.until})):undefined})});
  const boss=typeof BOSSES!=='undefined'&&BOSSES?BOSSES.map(x=>({nm:x.nm,out:x.out})):null;
  const ok=saveRaw(JSON.stringify({v:1,t:Date.now(),clk,dl:DAYLEN,S:s,B:bs,boss}));
  if(!silent)log(ok?'Permainan disimpan.':'Gagal menyimpan permainan.',ok?'ok':'hot');return ok}
function loadGame(){const d=saveInfo();if(!d)return false;
  Object.assign(S,d.S,{queue:[],paused:false});clk=d.clk?d.clk*DAYLEN/(d.dl||3600):clk;/* save lama (1 hari = 3600 dtk) diskalakan supaya Day & jam tetap sama */HOUR=hourOf(clk);
  (d.B||[]).forEach(o=>{if(o.add&&/Pabrik Baru|Garmen Baru/.test(o.name))return;if(o.add){if(typeof addBuilding==='function'&&!B[o.i]){const nb=addBuilding(o.kind,o.name,o.x,o.z,o.w,o.d,o.ry,o.owner);nb.status=o.status;if(o.kind==='constr')S.queue.push({d:S.day+2,f(){rebuild(nb,'pabrik','PT Garmen Baru Jaya','Legal');nb.owner='Pengusaha'}})}return}const b=B[o.i];if(!b||b.gone)return;if(b.kind==='show'&&o.kind==='show')o.name=b.name;if(o.kind!==b.kind||o.name!==b.name)rebuild(b,o.kind,o.name,o.status);
    b.owner=o.owner;b.status=o.status;b.inc=o.inc;b.split=o.split;b.partner=o.partner;b.bought=o.bought;if(o.closedUntil){b.closedUntil=o.closedUntil}if(o.shops&&b.shops)o.shops.forEach((u,k)=>{if(b.shops[k])Object.assign(b.shops[k],u)});
    if(b.owner==='Kamu')setMarker(b,true)});
  if(d.boss&&typeof bossesInit==='function'){bossesInit();d.boss.forEach((x,k)=>{if(BOSSES[k]){BOSSES[k].nm=x.nm;BOSSES[k].out=x.out}})}
  agents.forEach(a=>{if(a.home&&a.hp&&atHome(a))goIn(a)});makeMe(true);cam.follow=me.o;cam.dist=Math.min(cam.dist,50);
  log('Permainan dimuat: '+ROLES[S.role]+', '+tgl(S.cal)+'.','ok');render();return true}
/* tombol Simpan di panel kiri atas + simpan otomatis tiap 2 menit dan saat jendela ditutup */
{const b=document.createElement('button');b.id='bSave';b.type='button';b.className='ico';b.title='Simpan permainan';b.setAttribute('aria-label','Simpan permainan');b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3h11l3 3v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M7 3v5h8V3M7 21v-7h10v7"/></svg>';b.onclick=()=>saveGame();const c=$('#bMe');if(c&&c.parentNode)c.parentNode.insertBefore(b,c)}
setInterval(()=>saveGame(true),120000);addEventListener('beforeunload',()=>saveGame(true));
/* tawarkan lanjutkan di layar pilih peran */
{const sm=startModal;startModal=function(){sm();const d=saveInfo();if(!d)return;const w=document.createElement('div');w.className='opts';
  w.innerHTML=`<button class="main" type="button" id="cont">Lanjutkan permainan tersimpan</button><small class="sub">${ROLES[d.S.role]} · hari ke-${d.S.day} · disimpan ${new Date(d.t).toLocaleString('id-ID')}</small>`;
  mbox.insertBefore(w,mbox.children[1]||null);$('#cont').onclick=()=>{hideModal();loadGame()}}}
if(!S.role&&$('#modal').classList.contains('show'))startModal();
