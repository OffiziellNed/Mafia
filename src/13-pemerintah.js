/* Mafia: Kota Kecil — Pemerintah: rincian pemasukan kas kota, dan kebijakan yang dianimasikan
   (gusur PKL dikejar polisi, pabrik baru di lahan kosong, bansos keliling rumah warga, UMK dengan angka jelas).
   Satuan kas: miliar rupiah per hari ekonomi. */

/* ---------- PEMASUKAN KAS KOTA ---------- */
const taxMul=id=>((S.tax&&S.tax[id])||1)*(typeof dinasMul==='function'?dinasMul(id):1),flagMul=id=>id==='parkir'?(S.flags.parkirTertib?1.4:.6):id==='hibur'?(S.flags.jamMalam?.6:1):1;
const INCOME=[
  {id:'dau',n:'Dana transfer pusat (DAU/DAK)',fix:0.9,note:'Tetap tiap hari'},
  {id:'pbbw',n:'PBB rumah warga',k:['kum','men','deret'],v:0.0188,note:'Pajak bumi & bangunan'},
  {id:'pbbe',n:'PBB rumah elit',k:['elit'],v:0.045},
  {id:'pasar',n:'Retribusi pasar',k:['pasar','ikan'],v:0.09,note:'Sewa kios & karcis pedagang'},
  {id:'pkl',n:'Retribusi PKL & lapak',k:['pkl','lapak'],v:0.006,alive:1},
  {id:'resto',n:'Pajak restoran & kafe (PB1 10%)',k:['cafe','cafeS','cafeP','kafetaria','kuliner','cafeK'],v:0.0263},
  {id:'hibur',n:'Pajak hiburan',k:['club','karaoke','pijat'],v:0.0675,note:'Club, karaoke, pijat'},
  {id:'hotel',n:'Pajak hotel',k:['hotel'],v:0.09},
  {id:'usaha',n:'Pajak usaha UMKM & ruko',k:['umkm','umkmP','ruko','mini','gadai','show','warnet','loak'],v:0.015},
  {id:'pabrik',n:'Pajak & CSR pabrik',k:['pabrik'],v:0.21,note:'Ditambah pajak penghasilan buruh'},
  {id:'parkir',n:'Retribusi parkir & terminal',k:['parkir','terminal','ojek'],v:0.0375},
  {id:'reklame',n:'Pajak reklame',k:['billboard'],v:0.0188},
  {id:'bbm',n:'Pajak BBM & SPBU',k:['spbu'],v:0.0375},
  {id:'galian',n:'Pajak galian C (pasir)',k:['galian'],v:0.0525},
  {id:'pelabuhan',n:'Retribusi pelabuhan',k:['syahbandar','sewaBoat'],v:0.045},
  {id:'olahraga',n:'Retribusi olahraga',k:['futsal','padel'],v:0.0225}
];
function kasIncome(){const rows=[];let tot=0;
  for(const it of INCOME){let n=1,v;if(it.fix!==undefined)v=it.fix;else{n=B.filter(b=>it.k.includes(b.kind)&&b.g&&b.g.parent&&!b.gone&&b.status!=='Disegel'&&b.status!=='Tutup').length;v=n*it.v*taxMul(it.id)*flagMul(it.id)}
    if(v>0){rows.push({n:it.n,c:it.fix!==undefined?'':n+' objek',v,note:it.note||''});tot+=v}}
  if(typeof pmActive==='function'&&pmActive()){rows.push({n:'Retribusi pasar malam',c:'',v:.25,note:'Selama pasar malam'});tot+=.25}
  if(S.bansos)rows.push({n:'Bansos berjalan ('+S.bansos+' hari lagi)',c:'',v:-1.5,note:'Beban harian'}),tot-=1.5;
  return{rows,tot}}
function incomeModal(back){const I=kasIncome();
  showModal(`<h2>Pemasukan Kas Kota</h2><p>Per hari, dari objek yang ada di Tanjung Sari. Kas sekarang: <b>${mil(S.kas)}</b>.</p>
   <div style="max-height:52vh;overflow:auto">${I.rows.map(r=>`<div style="display:flex;justify-content:space-between;gap:10px;padding:5px 0;border-bottom:1px dashed #d8ccb8"><span>${r.n}<br><small style="color:var(--soft)">${[r.c,r.note].filter(Boolean).join(' · ')}</small></span><b style="white-space:nowrap;color:${r.v<0?'var(--bad)':'inherit'}">${r.v<0?'−':'+'}${mil(Math.abs(r.v))}</b></div>`).join('')}
   <div style="display:flex;justify-content:space-between;padding:8px 0;font-weight:800"><span>Total per hari</span><span>${mil(I.tot)}</span></div></div>
   <div class="opts"><button type="button" id="cx">${back?'Kembali ke kitab':'Tutup'}</button></div>`,()=>$('#cx').onclick=()=>{hideModal();if(back)polModal()})}

/* ---------- GUSUR PKL: polisi keluar dari Polres mengejar pedagang ---------- */
function polisi(){return person({shirt:'#7a6a45',pants:'#2f2a26'})}
function gusurPolisi(L){const pol=named['Polres Tanjung Sari'];if(!pol||!L.length)return;const st=frontOf(pol,0,1.2);
  log('Polisi keluar dari Polres membantu Satpol PP mengejar PKL di depan pasar.','hot');
  L.forEach((b,i)=>{const F=frontOf(b,0,1),v=person({shirt:pick(['#c2412f','#3f7fb5','#e3b23c'])}),c=box(v.userData.limbs.body,.3,.18,.2,'#d9a441',0,.55,.18,{edge:false,cs:false});v.position.set(F[0],.04,F[1]);world.add(v);
    const away=[b.x+(Math.random()-.5)*30,b.z+18+Math.random()*10];
    for(let k=0;k<2;k++){const p=polisi();wait(i*.6+k*.4,()=>walkP(p,[st[0]+(Math.random()-.5),st[1]+(Math.random()-.5)],[F[0]+k*.6-.3,F[1]+.6],4.4,()=>{bubble(p,pick(['Bubar! Bubar!','Jangan lari!','Tertibkan!']),1.6,'bad',1.4);
      if(k===0){bubble(v,'Ampun Pak!',1.4,'bad',1.4);walkP(v,[v.position.x,v.position.z],away,3.6,()=>world.remove(v))}
      wait(.4,()=>walkP(p,[p.position.x,p.position.z],[away[0]+(k?.8:-.8),away[1]-1],4,()=>wait(1.5,()=>walkP(p,[p.position.x,p.position.z],st,3.4,()=>world.remove(p)))))}))}})}

/* ---------- PABRIK BARU: cari lahan kosong, proyek konstruksi 5 hari ---------- */
function freeSpot(w,d,near){let best=null,bd=1e9;const N=near||[12,-13];
  for(let x=-22;x<=58;x+=1)for(let z=-20;z<=78;z+=1){const dd=Math.hypot(x-N[0],z-N[1]);if(dd>=bd)continue;
    const ry=Math.round(faceRoad(x,z)/(Math.PI/2))*(Math.PI/2),R0=mkRect(x,z,w+.6,d+.6,ry);
    if(B.some(o=>o.kind!=='park'&&o.g&&o.g.parent&&overlap(R0,mkRect(o.x,o.z,o.w+.4,o.d+.4,o.ry||0))))continue;
    if(RECTS.some(q=>(q.tl||q.raw)&&overlap(R0,q)))continue;
    const cs=corners(mkRect(x,z,w+1,d+1,ry));if(!cs.every(p=>gd(RG,p[0],p[1],3)>=2.1&&okPt(p[0],p[1],false,0)&&gd(VG,p[0],p[1],3)>=2))continue;
    if(gd(RG,x,z,10)>Math.max(w,d)/2+3.5)continue;bd=dd;best=[x,z,ry]}return best}
function addBuilding(kind,name,x,z,w,d,ry,owner){const b={id:BID++,kind,name,x,z,w,d,ry,owner:owner||'Pemerintah',own0:owner||'Pemerintah',status:'Legal',tag:TAG[kind]||null};
  b.R=mkRect(x,z,w+.8,d+.8,ry);RECTS.push(b.R);B.push(b);build(b);named[name]=b;return b}
function bangunPabrik(){const sp=freeSpot(6.4,4.6);if(!sp){log('Tidak ada lahan kosong yang cukup untuk pabrik. Proyek dibatalkan, kas dikembalikan.','hot');S.kas+=30;done.delete('pabrik');return}
  const b=addBuilding('constr','Proyek Pabrik Baru',sp[0],sp[1],6.4,4.6,sp[2],'Pemerintah');b.newB=1;
  log('Pemerintah membangun pabrik di lahan kosong dekat kawasan industri. Truk material mulai berdatangan.','ok');
  toast('🏗️','Proyek pabrik baru','Lokasi di lahan kosong dekat kawasan industri. Selesai dalam 5 hari.','Lihat',()=>{cam.follow=null;cam.t.set(b.x,0,b.z);cam.dist=Math.min(cam.dist,34)});
  const W=[];for(let i=0;i<4;i++){const p=person({type:.45,shirt:'#e8692c'}),P=frontOf(b,-2.2+i*1.5,.8);p.position.set(P[0],.04,P[1]);face(p,b.x,b.z);world.add(p);W.push(p);
    const L=p.userData.limbs,ph=Math.random()*6;tween(220,()=>{if(p.parent)L.aR.rotation.x=-1.2+Math.sin(T*6+ph)*.6})}
  const gate=named['Pos Gerbang Kota']||named['Terminal Bus'],truk=()=>{if(b.kind!=='constr')return;if(gate)callVehicle('truk',b.x,b.z,gate,()=>bubble(b.g,'Material datang',1.6,'',b.top+.5));wait(40+Math.random()*30,truk)};truk();
  S.queue.push({d:S.day+5,f(){W.forEach(p=>world.remove(p));rebuild(b,'pabrik','PT Garmen Baru Jaya','Legal');b.owner=b.own0='Pengusaha';S.unempMod-=4;S.apprMod+=3;
    log('Pabrik baru PT Garmen Baru Jaya resmi beroperasi. Ratusan warga dapat kerja, kas kota dapat pajak pabrik.','ok');toast('🏭','Pabrik baru beroperasi','Pengangguran turun, pajak pabrik masuk kas.','Lihat',()=>{cam.follow=null;cam.t.set(b.x,0,b.z)})}})}

/* ---------- BANSOS: Bupati & jajaran keliling ke rumah warga (bukan elit) ---------- */
function bansosTour(){const kb=named['Kantor Bupati'],H=B.filter(b=>['kum','men','deret'].includes(b.kind)&&b.g&&b.g.parent);if(!kb||!H.length)return;
  const route0=[];let cur=[kb.x,kb.z];const pool=H.slice();for(let i=0;i<6&&pool.length;i++){pool.sort((a,c)=>Math.hypot(a.x-cur[0],a.z-cur[1])-Math.hypot(c.x-cur[0],c.z-cur[1]));const h=pool.shift();route0.push(h);cur=[h.x,h.z]}
  const usePlayer=S.role==='pemerintah'&&me.o,st=frontOf(kb,0,1.5),staff=[0,1,2].map(()=>{const p=person({shirt:'#8a5a2e',pants:'#2f2a26'});box(p.userData.limbs.body,.32,.22,.24,'#d9c39a',0,.55,.2,{edge:false,cs:false});p.position.set(st[0]+(Math.random()-.5)*1.5,.04,st[1]+(Math.random()-.5));world.add(p);return p});
  const lead=usePlayer?null:(()=>{const p=person({shirt:'#f6f4ef',pants:'#2f2a26'});p.position.set(st[0],.04,st[1]);world.add(p);return p})();
  log('Bupati dan jajaran berangkat membagikan bansos dari rumah ke rumah.','ok');toast('📦','Bansos keliling','Bupati dan staf membagikan paket sembako ke '+route0.length+' rumah warga.','Lihat',()=>{cam.follow=usePlayer?me.o:lead});
  let i=0;const next=()=>{const h=route0[i++];if(!h){log('Bansos selesai dibagikan ke '+route0.length+' rumah. Warga lain antre di kelurahan.','ok');staff.forEach((p,k)=>wait(k*.3,()=>walkP(p,[p.position.x,p.position.z],st,3.2,()=>world.remove(p))));if(lead)walkP(lead,[lead.position.x,lead.position.z],st,3.2,()=>world.remove(lead));return}
    const P=frontOf(h,0,1.5);staff.forEach((p,k)=>walkP(p,[p.position.x,p.position.z],[P[0]+(k-1)*.7,P[1]+.9],4.2,()=>face(p,h.x,h.z)));
    const arrive=()=>{const D=frontOf(h,0,.3),r=person();r.position.set(D[0],.04,D[1]);r.rotation.y=(h.ry||0);world.add(r);bubble(staff[0],'Bansos dari Pemkot!',1.6,'',1.5);
      wait(1.2,()=>{bubble(r,pick(['Alhamdulillah!','Terima kasih, Pak!','Puji Tuhan!','Mantap, Pak Bupati!']),1.6,'ok',1.5);box(r.userData.limbs.body,.3,.2,.22,'#d9c39a',0,.55,.2,{edge:false,cs:false});
        wait(1.4,()=>{mover(r,[[r.position.x,r.position.z],frontOf(h,0,-.2)],1.5,0,()=>world.remove(r));next()})})};
    if(usePlayer)meGo(P[0],P[1]+.3,()=>{face(me.o,h.x,h.z);wait(.6,arrive)});else walkP(lead,[lead.position.x,lead.position.z],[P[0],P[1]+.3],3.8,()=>{face(lead,h.x,h.z);wait(.6,arrive)})};
  wait(.5,next)}

/* ---------- UMK: angka jelas, pilih besar kenaikan ---------- */
function umkModal(){const u=S.umk||(S.umk=2.45),opt=[[5,2,.15,1.5],[10,4,.35,3],[20,7,.6,4.5]];
  showModal(`<h2>Naikkan UMK</h2><p>UMK Tanjung Sari sekarang <b>${jt(u)}</b> per bulan. Makin tinggi kenaikan, makin senang buruh, tapi makin besar risiko pabrik PHK.</p><div class="opts">
   ${opt.map(([p,a,ph,un],i)=>`<button class="opt" type="button" data-u="${i}"><b>Naik ${p}% → ${jt(u*(1+p/100))}</b><small>Kepuasan +${a} · ${Math.round(ph*100)}% kemungkinan PHK (pengangguran +${un}) dalam 6 hari</small></button>`).join('')}
   <button type="button" id="cx">Batal</button></div>`,
  ()=>{$('#cx').onclick=()=>{hideModal();done.delete('umk');polModal()};mbox.querySelectorAll('[data-u]').forEach(x=>x.onclick=()=>{hideModal();const[p,a,ph,un]=opt[+x.dataset.u],old=S.umk;S.umk=Math.round(old*(1+p/100)*1000)/1000;S.apprMod+=a;
    log('UMK naik '+p+'%: dari '+jt(old)+' jadi '+jt(S.umk)+' per bulan. Serikat buruh merayakan di depan Kantor Bupati.','ok');
    const kb=named['Kantor Bupati'];if(kb)crowd(kb,6);
    S.queue.push({d:S.day+6,f(){if(R()<ph){S.unempMod+=un;log('Pabrik PHK buruh karena UMK '+jt(S.umk)+' dianggap terlalu tinggi. Pengangguran naik.','hot')}else log('Pabrik bertahan dengan UMK '+jt(S.umk)+'. Untuk sekarang.','ok')}});
    S.queue.push({d:S.day+8,f(){done.delete('umk')}});render()})})}

/* tombol rincian pemasukan di kitab kebijakan */
{const pm=polModal;polModal=function(){pm();const p=mbox.querySelector('p');if(!p||S.role!=='pemerintah')return;const b=document.createElement('button');b.type='button';b.className='main';b.style.margin='6px 0 8px';
  b.textContent='Lihat pemasukan kas kota · '+mil(kasIncome().tot)+'/hari';b.onclick=()=>{hideModal();incomeModal(true)};p.after(b)}}
