/* Mafia: Kota Kecil — Debt collector (Preman). Kerjaan diambil di Pegadaian & Bank Tanjung.
   1) Tarik kendaraan kredit macet, bawa ke Pegadaian/Bank: motor Rp 1,5 jt/unit, mobil Rp 5 jt/unit.
   2) Tagih utang untuk klien Rumah Elit (penghutang di rumah biasa/kost): tagihan Rp 20–100 jt, pemain dapat 15%.
   3) Tagih utang untuk klien rumah biasa (penghutang di rumah biasa/kost): tagihan Rp 2–10 jt, pemain dapat 20%.
   Penghutang berlutut memohon. Risiko: kabur, melawan, atau warga lapor polisi (Heat naik). */
let DC=null;
const DCN=['Pak Ujang','Bu Narti','Mas Yogi','Bang Rahmat','Pak Sardi','Bu Imas','Mas Dodi','Teh Euis','Pak Bonar','Bu Yati'];
const DCBEG={motor:['Tolong Pak, jangan diambil motornya!','Itu motor buat ngojek, Pak…','Anak saya sekolah naik motor itu…','Kasih waktu seminggu lagi, saya bayar!','Ampun Pak, saya mohon…'],
  mobil:['Jangan Pak, itu mobil buat dagang!','Saya baru di-PHK, Pak… kasih waktu!','Tolong Pak, saya bayar bulan depan!','Istri saya lagi sakit, Pak…','Saya mohon, Pak… jangan ditarik…'],
  utang:['Pak, saya belum gajian…','Kasih waktu, Pak, sumpah saya bayar!','Jangan sakiti saya, Pak…','Anak saya masih kecil, Pak…','Saya cicil ya, Pak? Saya mohon…']};
const dcHome=()=>{const H=B.filter(b=>['men','kum','kost'].includes(b.kind)&&b.owner!=='Kamu'&&b.g&&b.g.parent);return H[Math.floor(R()*H.length)]};
const dcCan=()=>S.role!=='preman'?'Khusus Preman':S.jailed?'Sedang ditahan':DC?'Selesaikan tagihan yang sekarang dulu':(typeof JOB!=='undefined'&&JOB)?'Selesaikan kerjaan Bos dulu':!me.o?'—':true;
/* animasi memohon: berlutut, tangan dikatupkan naik-turun, badan membungkuk */
function begPose(p,on){const L=limbs(p);p.rotation.order='YXZ';if(!on){rest(p);p.rotation.x=0;p.position.y=.04;if(L){L.aL.rotation.z=L.aR.rotation.z=0}return}
  if(L){L.lL.rotation.x=L.lR.rotation.x=.25;L.aL.rotation.z=.3;L.aR.rotation.z=-.3}p.position.y=-.32}
function beg(p,kind,sec,done){begPose(p,true);const L=limbs(p),ph=R()*6;let said=0;const lines=DCBEG[kind].slice().sort(()=>R()-.5);
  tween(sec,k=>{if(!p.parent)return;const s=Math.sin(T*8+ph);if(L){L.aL.rotation.x=L.aR.rotation.x=-1.55+s*.35;L.aL.rotation.z=.3;L.aR.rotation.z=-.3;L.lL.rotation.x=L.lR.rotation.x=.25}p.position.y=-.32;p.rotation.x=.2+Math.sin(T*4+ph)*.12;
    const n=Math.floor(k*sec/2.3);if(n>=said&&said<lines.length){bubble(p,lines[said],2.2,'bad',1.3);said=n+1}},()=>{done&&done()})}
function cry(p,sec,txt){const L=limbs(p);bubble(p,txt,sec,'bad',1.5);tween(sec,()=>{if(L){L.aL.rotation.x=L.aR.rotation.x=-2.5+Math.sin(T*12)*.08;L.aL.rotation.z=-.5;L.aR.rotation.z=.5}p.rotation.x=.25})}
function scuffle(a,b,sec,done){tween(sec,()=>{[a,b].forEach((p,i)=>{const L=limbs(p);if(L){L.aR.rotation.x=-1.2+Math.sin(T*14+i*2)*1.1;L.aL.rotation.x=-.6+Math.cos(T*12+i)*.8}p.position.x+=Math.sin(T*9+i)*.004})},()=>{[a,b].forEach(p=>{if(p&&limbs(p))rest(p)});done&&done()})}
function dcPolice(x,z){const pol=named['Polres Tanjung Sari'];S.heat=clamp(S.heat+8,0,100);if(typeof curiga==='function')curiga(4);
  log('Warga yang melihat kejadian itu menelepon polisi. Heat naik.','hot');if(pol)wait(2,()=>callVehicle('polisi',x,z,pol,()=>bubble(new THREE.Vector3(x,0,z),'Ada apa ini?!',2,'bad',1.6)))}
function dcEnd(msg,cls){if(msg)log(msg,cls);if(me.o){me.o.visible=true;me.busy=0;cam.follow=me.o}DC=null;render();if(selB)renderPanel()}
function dcRemove(p,door){if(!p||!p.parent)return;begPose(p,false);walkP(p,[p.position.x,p.position.z],door,1.6,()=>world.remove(p))}

/* 1. tarik kendaraan kredit macet */
function dcTarik(kind,from,t){let h=t&&B.find(b=>b.id===t.hid);if(!h)h=dcHome();if(!h){log('Tidak ada nasabah kredit macet hari ini.');return}const nm=t&&t.nm||rpB(DCN),pay=0;/* sudah digaji kontrak: tanpa upah per unit */
  DC={kind,from};const f=h.ry||0,V=frontOf(h,1.4,1.3),door=frontOf(h,0,.35);
  const v=kind==='motor'?parkedMotor():(VCOL=rpB(['#c2412f','#f6f4ef','#3f7fb5','#2b2420','#7a8c96']),vehicle('sedan'));VCOL=null;v.position.set(V[0],.04,V[1]);v.rotation.y=f+Math.PI/2;world.add(v);PARKV.add(v);
  log(from.name+' memberimu surat tarik: '+kind+' milik '+nm+' di '+h.name+' sudah 4 bulan nunggak. Tarik dan serahkan ke kantor.','hot');
  toast('📄','Surat tarik kendaraan',kind[0].toUpperCase()+kind.slice(1)+' milik '+nm+' di '+h.name+' · serahkan ke kantor','Lihat',()=>{cam.follow=null;cam.t.set(h.x,0,h.z)});
  const P=frontOf(h,-.6,1.8);meGo(P[0],P[1],()=>{if(!me.o)return dcEnd();me.busy=1;face(me.o,door[0],door[1]);bubble(me.o,'Permisi! Saya dari '+(from.kind==='bank'?'bank':'Pegadaian')+'. Kendaraannya kami tarik.',2.4,'',1.9);
    const d=person({shirt:rpB(['#d2693f','#3f7fb5','#e3b23c','#8a6a44','#2f9e5b']),pants:'#3a3532',type:.6+R()*.15});d.position.set(door[0],.04,door[1]);world.add(d);face(d,me.o.position.x,me.o.position.z);
    wait(2.2,()=>{const M=[(me.o.position.x+door[0])/2,(me.o.position.z+door[1])/2];walkP(d,door,M,1.4,()=>{face(d,me.o.position.x,me.o.position.z);
      beg(d,kind,7,()=>{const r=R();
        if(R()<.22)dcPolice(h.x,h.z);
        if(r<.15){/* kabur bawa kendaraannya */begPose(d,false);bubble(d,'Nggak! Ini punya saya!',1.8,'bad',1.5);walkP(d,[d.position.x,d.position.z],V,3.2,()=>{world.remove(d);PARKV.delete(v);
            const n=nearestOnEdge(V[0],V[1]),far=EDGES[Math.floor(R()*EDGES.length)].pts[0],q=route(n.e.pts[n.i][0],n.e.pts[n.i][1],far[0],far[1]);bubble(v,'BRRMM!',1.4,'bad',1.4);
            mover(v,[[V[0],V[1]],...(q.length>1?q:[far])],kind==='motor'?9:8,.6,()=>world.remove(v))});
          bubble(me.o,'Woi! Berhenti!',1.8,'bad',1.9);wait(3,()=>dcEnd(nm+' kabur membawa '+kind+'nya. Surat tarik dikembalikan ke '+from.name+'.','hot'));return}
        if(r<.32){/* melawan */begPose(d,false);bubble(d,'Langkahi dulu mayat saya!',2,'bad',1.5);face(me.o,d.position.x,d.position.z);scuffle(me.o,d,4,()=>{
            if(R()<.55){fall(d);S.heat=clamp(S.heat+4,0,100);log(nm+' melawan, tapi kalah. Kamu ambil kuncinya.','hot');wait(1.5,()=>{d.rotation.x=0;cry(d,4,'Kunci saya…!');wait(4,()=>dcRemove(d,door))});dcDrive(v,kind,from,pay,nm)}
            else{fall(me.o);wait(1.2,()=>{me.o.rotation.x=0});S.dendam+=4;S.heat=clamp(S.heat+3,0,100);bubble(d,'Pergi kau!',2,'bad',1.5);wait(2,()=>dcRemove(d,door));
              wait(5,()=>{PARKV.delete(v);world.remove(v)});wait(2,()=>dcEnd(nm+' melawan dan mengusirmu. Kamu pulang babak belur, kendaraan gagal ditarik.','hot'))}});return}
        /* berhasil: kendaraan ditarik, penghutang menangis */
        begPose(d,false);d.rotation.x=0;cry(d,5,rpB(['Ya Allah… besok saya kerja pakai apa…','Tega kamu, Pak…','Habis sudah…']));wait(5.5,()=>dcRemove(d,door));
        bubble(me.o,'Maaf, Pak. Saya cuma kerja.',2,'',1.9);wait(1.6,()=>dcDrive(v,kind,from,pay,nm))})})})})}
function dcDrive(v,kind,from,pay,nm){PARKV.delete(v);const G=frontOf(from,0,1.6),n0=nearestOnEdge(v.position.x,v.position.z),s0=n0.e.pts[n0.i];let q=route(s0[0],s0[1],G[0],G[1]);q.pop();
  meFree();me.busy=1;if(kind==='motor'){v.add(me.o);me.o.position.set(0,.12,-.12);me.o.rotation.set(0,0,0);me.o.scale.setScalar(1);sitDown(me.o);const L=limbs(me.o);L.lL.rotation.x=L.lR.rotation.x=-1.2;L.aL.rotation.x=L.aR.rotation.x=-1.1}else me.o.visible=false;
  cam.follow=v;bubble(v,'Kamu membawa '+kind+' tarikan',2,'',1.6);
  mover(v,[[v.position.x,v.position.z],...(q.length>1?q:[G])],kind==='motor'?8:7,.6,()=>{PARKV.add(v);const y=v.rotation.y;meFree();me.o.position.set(v.position.x+Math.cos(y)*.9,.04,v.position.z-Math.sin(y)*.9);
    if(pay){S.wallet+=pay;bubble(me.o,'+'+jt(pay),2,'ok float',1.9)}else bubble(me.o,'Diterima kantor ✓',1.8,'ok float',1.9);S.dcDone=(S.dcDone||0)+1;wait(8,()=>{PARKV.delete(v);world.remove(v)});
    dcEnd(kind[0].toUpperCase()+kind.slice(1)+' milik '+nm+' sudah diserahkan ke '+from.name+'. Kamu sudah digaji, jadi tidak ada upah tambahan.','ok')})}

/* 2 & 3. tagih utang */
/* Penagihan bersama: datang ke rumah sasaran, penghutang memohon, lalu kabur / melawan / bayar.
   o={h,bill,nm,who,done(ok,msg)}: done(true) dipanggil setelah uang di tangan pemain. */
function dcCollect(o){const h=o.h,bill=o.bill,nm=o.nm,door=frontOf(h,0,.35);
  const P=frontOf(h,0,1.8);meGo(P[0],P[1],()=>{if(!me.o)return o.done(false);me.busy=1;face(me.o,door[0],door[1]);bubble(me.o,nm+'! Keluar! Utangmu ke '+o.who+' '+jt(bill)+'!',2.4,'bad',1.9);
    const d=person({shirt:rpB(['#d2693f','#3f7fb5','#e3b23c','#8a6a44','#e88aa0']),pants:'#3a3532',type:.6+R()*.15});d.position.set(door[0],.04,door[1]);world.add(d);face(d,me.o.position.x,me.o.position.z);
    wait(2.2,()=>{const M=[(me.o.position.x+door[0])/2,(me.o.position.z+door[1])/2];walkP(d,door,M,1.3,()=>{face(d,me.o.position.x,me.o.position.z);
      beg(d,'utang',6,()=>{const r=R();if(R()<.2)dcPolice(h.x,h.z);begPose(d,false);d.rotation.x=0;
        if(r<.15){bubble(d,'Kabur!',1.4,'bad',1.5);const far=frontOf(h,6,8);walkP(d,[d.position.x,d.position.z],far,4.2,()=>world.remove(d));bubble(me.o,'Woi! Jangan lari!',1.8,'bad',1.9);
          wait(3,()=>o.done(false,nm+' kabur lewat gang belakang. Tagihan gagal.'));return}
        if(r<.3){bubble(d,'Saya nggak takut sama kamu!',2,'bad',1.5);face(me.o,d.position.x,d.position.z);scuffle(me.o,d,4,()=>{
            if(R()<.55){fall(d);S.heat=clamp(S.heat+5,0,100);wait(1.6,()=>{d.rotation.x=0;bubble(d,'Iya, iya! Saya bayar!',2,'bad',1.5);wait(2,()=>dcPay(d,door,h,o))})}
            else{fall(me.o);wait(1.2,()=>{me.o.rotation.x=0});S.dendam+=4;S.heat=clamp(S.heat+3,0,100);wait(1.5,()=>dcRemove(d,door));wait(2,()=>o.done(false,nm+' melawan dan membanting pintu. Tagihan gagal.'))}});return}
        bubble(d,'Tunggu… saya ambil uangnya…',2,'',1.5);dcPay(d,door,h,o)})})})})}
function dcPay(d,door,h,o){walkP(d,[d.position.x,d.position.z],door,1.6,()=>{d.visible=false;wait(2.5,()=>{d.visible=true;const L=limbs(d);
    walkP(d,door,frontOf(h,0,1.1),1.4,()=>{face(d,me.o.position.x,me.o.position.z);if(L)L.aR.rotation.x=-1.4;bubble(d,'Ini… semua tabungan saya…',2.2,'bad',1.5);bubble(me.o,'Lunas. Jangan ulangi.',2,'',1.9);
      wait(2.4,()=>{cry(d,3,'…');wait(3,()=>dcRemove(d,door));me.busy=0;o.done(true)})})})})}
/* rumah biasa sasaran tagihan (bukan milikmu, bukan rumah bos) */
function dcTarget(kinds){const bossHome=new Set((typeof BOSSES!=='undefined'&&BOSSES||[]).map(x=>x.b));const H=B.filter(b=>kinds.includes(b.kind)&&b.owner!=='Kamu'&&!bossHome.has(b)&&b.g&&b.g.parent);return H[Math.floor(R()*H.length)]}
/* versi Pegadaian/Bank: kantor menunjuk rumahnya, uang disetor balik ke kantor, tanpa bagian (sudah digaji) */
function dcTagih(t,from){let h=t&&B.find(b=>b.id===t.hid);if(!h)h=dcTarget(['men','kum']);if(!h){log('Belum ada tagihan hari ini.');return}
  const bill=t&&t.bill||2+Math.round(R()*8),nm=t&&t.nm||rpB(DCN),who=dcOffice(from);DC={kind:'utang',from};
  log(from.name+' memerintahkan: tagih tunggakan '+nm+' di '+h.name+' sebesar '+jt(bill)+', lalu setor ke kantor.','hot');
  dcCollect({h,bill,nm,who,done(ok,msg){if(!ok)return dcEnd(msg+' Uangnya belum masuk ke '+who+'.','hot');
    const K=frontOf(from,0,1.6);meGo(K[0],K[1],()=>{if(!me.o)return dcEnd();face(me.o,from.x,from.z);bubble(me.o,'Setor tagihan '+nm+', '+jt(bill)+'.',2.2,'',1.9);
      wait(2.2,()=>{bubble(me.o,'Diterima kantor ✓',1.8,'ok float',1.9);S.dcDone=(S.dcDone||0)+1;dcEnd('Tunggakan '+nm+' ('+jt(bill)+') ditagih dan disetor utuh ke '+from.name+'. Kamu sudah digaji, jadi tidak ada bagian.','ok')})})}})}
/* versi bos mafia: bos menunjuk sasaran, uang dibawa ke bos, lapor dulu, baru dapat bagian 20% */
function jobTagih(){const bs=CURB||bossesInit()[0],h=dcTarget(['men','kum','kost','umkm','deret']);if(!h){log(bs.nm+': "Belum ada yang perlu ditagih."');JOB=null;CURB=null;return}
  const bill=10+Math.round(R()*30),nm=rpB(DCN);
  meetBoss([nm+' di '+h.name+' ngutang '+jt(bill)+' ke '+bs.fam+'.','Tagih semuanya, bawa ke sini. Bagianmu 20%.'],()=>{log(bs.nm+' menyuruhmu menagih '+jt(bill)+' dari '+nm+' di '+h.name+'.','hot');
    toast('💸','Perintah '+bs.nm,'Tagih '+nm+' di '+h.name+' · '+jt(bill),'Lihat',()=>{cam.follow=null;cam.t.set(h.x,0,h.z)});DC={kind:'mafia'};
    dcCollect({h,bill,nm,who:bs.fam,done(ok,msg){DC=null;if(me.o){me.o.visible=true;me.busy=0}curiga(ok?3:5);S.heat=clamp(S.heat+2,0,100);
      if(!ok){log(msg,'hot');report(0,msg);return}
      report(Math.round(bill*.2*100)/100,'Uang '+jt(bill)+' dari '+nm+' sudah di tangan. Bawa ke rumah '+bs.nm+'.')}})})}
JOBN.tagih=['Tagih utang keluarga',0];
/* ---------- KONTRAK KERJA di Pegadaian / Bank Tanjung ----------
   Preman tanda tangan kontrak 3, 5, atau 7 hari game (1 hari = 24 jam waktu game). Gaji dibayar tiap tengah malam selama kontrak,
   plus upah/bagian dari tiap tugas. Selama kontrak, kantor mengirim 1–2 tugas per hari lewat notifikasi; tugas hangus di akhir hari. */
const DCK=[{d:3,g:.5},{d:5,g:.6},{d:7,g:.75}];
const DCT={motor:{l:'Tarik motor kredit macet',s:'Serahkan ke kantor'},mobil:{l:'Tarik mobil kredit macet',s:'Serahkan ke kantor'},
  tagih:{l:'Tagih utang nasabah',s:'Setor utuh ke kantor · tanpa bagian'}};
const dcOffice=b=>b.kind==='gadai'?'Pegadaian':'Bank Tanjung';
function dcSign(b,o){const cal=S.cal||1;S.dcK={id:b.id,nm:b.name,dur:o.d,gaji:o.g,start:cal,end:cal+o.d,paid:cal,day:0,next:[],tasks:[]};
  log('Kamu tanda tangan kontrak debt collector dengan '+b.name+': '+o.d+' hari (Day '+cal+'–Day '+(cal+o.d-1)+'), gaji '+jt(o.g)+'/hari plus upah tiap tugas.','ok');dcSchedule(true);render();if(selB)renderPanel()}
function dcSignModal(b){const cal=S.cal||1;
  showModal(`<h2>Kerja buat ${dcOffice(b)}</h2><p>Jadi debt collector ${b.name}: tarik kendaraan kredit macet dan tagih utang nasabah. Kantor mengirim <b>1–2 tugas per hari</b> lewat notifikasi. Tugas yang tidak dikerjakan hangus di akhir hari.</p>
   <p class="sub">Hari ini Day ${cal}. Gaji dibayar tiap tengah malam (00:00) selama kontrak, ditambah upah/bagian dari tiap tugas.</p>
   <div class="opts">${DCK.map((o,i)=>`<button class="opt" type="button" data-k="${i}"><b>Kontrak ${o.d} hari · gaji ${jt(o.g)}/hari</b><small>Day ${cal}–Day ${cal+o.d-1} · total gaji ${jt(o.g*o.d)} · selesai Day ${cal+o.d} pukul 00:00</small></button>`).join('')}<button type="button" id="cx">Nanti dulu</button></div>`,
  ()=>{$('#cx').onclick=hideModal;mbox.querySelectorAll('[data-k]').forEach(x=>x.onclick=()=>{hideModal();dcSign(b,DCK[+x.dataset.k])})})}
/* jadwal notifikasi hari ini: 1–2 kali, antara sekarang dan jam 21 */
function dcSchedule(first){const K=S.dcK;if(!K)return;K.day=S.cal||1;const h0=Math.max(first?HOUR+.3:7,7);if(h0>=21){K.next=[];return}
  const n=1+(Math.random()<.5?1:0);K.next=Array.from({length:n},()=>h0+Math.random()*(21-h0)).sort((a,b)=>a-b)}
function dcNewTask(){const K=S.dcK,b=B.find(x=>x.id===K.id);if(!b)return;const kind=rpB(['motor','mobil','tagih','tagih']),t={kind,exp:S.cal||1,id:Date.now()+Math.random()};{const h=kind==='tagih'?dcTarget(['men','kum']):dcHome();if(!h)return;t.hid=h.id;t.hn=h.name;t.nm=rpB(DCN);if(kind==='tagih')t.bill=2+Math.round(R()*8)}K.tasks.push(t);
  log(b.name+' mengirim tugas: '+DCT[kind].l+(t.hn?' — '+t.nm+' di '+t.hn+(t.bill?', '+jt(t.bill):''):'')+'. Berlaku sampai akhir Day '+t.exp+'.','hot');
  toast('📋','Tugas dari '+dcOffice(b),DCT[kind].l+(t.hn?': '+t.nm+' di '+t.hn+(t.bill?' · '+jt(t.bill):'')+' · '+DCT[kind].s:' · '+DCT[kind].s)+' · berlaku hari ini','Kerjakan',()=>dcDo(t))}
function dcDo(t){const K=S.dcK;if(!K||!K.tasks.includes(t)){log('Tugas itu sudah tidak berlaku.');return}const c=dcCan();if(c!==true){log('Belum bisa ambil tugas: '+c+'.');return}
  const b=B.find(x=>x.id===K.id);K.tasks=K.tasks.filter(x=>x!==t);if(t.kind==='motor'||t.kind==='mobil')dcTarik(t.kind,b,t);else dcTagih(t.kind==='tagih'?t:null,b)}
/* detak kontrak: notifikasi sesuai jam game, gaji tengah malam, tugas hangus, kontrak selesai */
function dcTickK(){const K=S.dcK;if(!K)return;const cal=S.cal||1;
  if(S.role!=='preman'){S.dcK=null;log('Kontrak debt collector dengan '+K.nm+' putus karena kamu bukan Preman lagi.');return}
  let paid=0;while(K.paid<cal&&K.paid<K.end){S.wallet+=K.gaji;K.paid++;paid+=K.gaji}if(paid)log('Gaji debt collector dari '+K.nm+' masuk: +'+jt(paid)+'.','ok');
  if(cal!==K.day){const lost=K.tasks.filter(t=>t.exp<cal).length;K.tasks=K.tasks.filter(t=>t.exp>=cal);if(lost)log(lost+' tugas dari '+K.nm+' hangus karena tidak dikerjakan.','hot');
    if(cal>=K.end){S.dcK=null;log('Kontrak debt collector dengan '+K.nm+' selesai (Day '+K.start+'–Day '+(K.end-1)+'). Mau lanjut? Tanda tangan lagi di '+K.nm+'.','ok');toast('📄','Kontrak selesai','Kontrak dengan '+K.nm+' berakhir. Bisa diperpanjang di kantornya.');render();return}
    dcSchedule(false)}
  if(K.next.length&&HOUR>=K.next[0]&&!S.jailed){K.next.shift();dcNewTask()}}
{let acc=0;tween(1e12,()=>{acc++;if(acc%20)return;try{if(S.role&&!S.paused)dcTickK()}catch(e){console.error(e)}})}
/* tombol di Pegadaian & Bank Tanjung */
{const a0=actsFor0;actsFor0=function(b){const L=a0(b);if(b.kind!=='gadai'&&b.kind!=='bank')return L;if(S.role!=='preman')return L;const K=S.dcK,x=[];
  if(!K)x.push({r:'P',l:'Kerja buat '+dcOffice(b),note:'Kontrak 3, 5, atau 7 hari · gaji harian + upah tiap tugas',cd:-1,can:()=>S.jailed?'Sedang ditahan':true,fn(b){dcSignModal(b)}});
  else if(K.id!==b.id)x.push({r:'P',l:'Kerja buat '+dcOffice(b),note:'Masih terikat kontrak dengan '+K.nm+' sampai Day '+(K.end-1),cd:-1,can:()=>'Kontrak lain aktif',fn(){}});
  else{x.push({r:'P',l:'Kontrak aktif',note:tgl(K.start,'h')+' – '+tgl(K.end-1,'h')+' · gaji '+jt(K.gaji)+'/hari · '+(K.tasks.length?K.tasks.length+' tugas menunggu':'tunggu notifikasi tugas'),cd:-1,can:()=>'Sedang berjalan',fn(){}});
    K.tasks.forEach(t=>x.push({r:'P',l:'Kerjakan: '+(DCT[t.kind]||DCT.tagih).l,note:(t.hn?t.nm+' di '+t.hn+(t.bill?' · '+jt(t.bill)+' · setor ke kantor':' · serahkan ke kantor'):(DCT[t.kind]||DCT.tagih).s)+' · berlaku sampai akhir Day '+t.exp,cd:-1,can:dcCan,fn(){dcDo(t)}}))}
  return x.concat(L)}}
/* info kontrak di panel statistik */
{const r0=render;render=function(){const r=r0.apply(this,arguments);try{const K=S.dcK,ex=$('#extra');if(K&&ex&&S.role==='preman')ex.insertAdjacentHTML('beforeend',`<span>Kontrak ${dcOffice(B.find(b=>b.id===K.id)||{})}: <b>s/d Day ${K.end-1}</b></span>`)}catch(e){}return r}}