/* Mafia: Kota Kecil — Apartement Samudera (dulu Hotel Samudra) bertukar tempat dengan Rumah Warga 2: hotel di tepi jalan, rumah di belakangnya.
   Cara yang sama dengan 97 (setelah peta jadi); dilewati kalau letaknya sudah diubah lewat Editor Peta. */
{const cari=n=>named[n]||B.find(b=>b.name===n&&!b.gone),h=cari('Apartement Samudera'),r=cari('Rumah Warga 2');
if(h&&r&&Math.hypot(h.x-13.875,h.z+3.119)<.6&&Math.hypot(r.x-14.071,r.z-2.709)<.6){const P=b=>[b.x,b.z,b.ry||0],ph=P(h),pr=P(r),ks=new Set();
  for(const[b,k]of[[h,pr],[r,ph]]){const i=RECTS.indexOf(b.R);if(i>=0)RECTS.splice(i,1);b.x=k[0];b.z=k[1];b.ry=k[2];if(b.at)b.at=[k[0],k[1]];
    if(b.g){b.g.position.x=k[0];b.g.position.z=k[1];b.g.rotation.y=k[2]}
    b.R=mkRect(b.x,b.z,b.w+.3,b.d+.3,b.ry);RECTS.push(b.R);if(b.door)b.door=frontOf(b,0,.4);
    const D=frontOf(b,0,.7),A=[b.R,mkRect(D[0],D[1],Math.min(b.w,3),1.4,b.ry)];for(const t of TREES)if(!t.dead&&A.some(a=>dRect(a,t.x,t.z)<.4)){t.dead=1;ks.add(t.k)}}
  ks.forEach(c=>treeChunk(c))}}
