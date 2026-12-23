/* Mafia: Kota Kecil — pindahan bangunan:
   - Bank Tanjung ke samping Pegadaian; Kantor Koran Kabar Tanjung menempati bekas lahan bank di kawasan Masjid Agung
   - Sentra Pecel Lele digeser ke pojok simpang (sederet Rumah Elit), lalu dua kost di sebelahnya
   - Rutan Kelas II ke samping Polres (bekas lahan Kost Putra-Putri)
   Dipindah setelah peta jadi (bukan di 03) supaya tata letak pohon/PKL/lapak lain tidak ikut teracak.
   Satu kelompok dilewati kalau letaknya sudah diubah lewat Editor Peta. */
{const cari=n=>named[n]||B.find(b=>b.name===n&&!b.gone);
  /* [nama, letak asal, [x,z,arah], lebar baru (opsional)] */
  const KEL=[[['Bank Tanjung',[14.41,32],[-2.9,30.75,Math.PI]],['Kantor Koran Kabar Tanjung',[-3.15,30],[11.2,29.75,Math.PI]]],
    [['Sentra Pecel Lele Kaki Lima',[31.02,3.3],[28.75,3.4,0]],['Kost Putra-Putri Pak Haji',[40.74,11.86],[33.6,4.2,0],3.3],['Kost Melati Bu Rini',[40.74,21.83],[37.1,4.2,0],3.3],['Rutan Kelas II',[39.38,-1.19],[40.55,11.86,-Math.PI/2],3.8]]];
  const ks=new Set();
  for(const K of KEL){const L=K.map(([n,a,k,w])=>({b:cari(n),a,k,w})).filter(q=>q.b);if(L.length!==K.length||!L.every(q=>Math.hypot(q.b.x-q.a[0],q.b.z-q.a[1])<.6))continue;
    for(const{b,k,w}of L){const i=RECTS.indexOf(b.R);if(i>=0)RECTS.splice(i,1);b.x=k[0];b.z=k[1];b.ry=k[2];if(b.at)b.at=[k[0],k[1]];
      if(b.g){b.g.position.x=k[0];b.g.position.z=k[1];b.g.rotation.y=k[2];if(w)b.g.scale.x*=w/b.w}if(w)b.w=w;
      b.R=mkRect(b.x,b.z,b.w+.3,b.d+.3,b.ry);RECTS.push(b.R);if(b.door)b.door=frontOf(b,0,.4);
      /* pohon/semak yang ketiban bangunan atau menutupi mukanya */
      const D=frontOf(b,0,.7),A=[b.R,mkRect(D[0],D[1],Math.min(b.w,3),1.4,b.ry)];for(const r of TREES)if(!r.dead&&A.some(a=>dRect(a,r.x,r.z)<.4)){r.dead=1;ks.add(r.k)}}}
  ks.forEach(c=>treeChunk(c))}
