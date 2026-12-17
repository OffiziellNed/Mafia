/* Mafia: Kota Kecil — pose lompat tembok untuk ayam & angsa GLB (rig HW 58/60) saat masuk/keluar TPU Kampung Bawah (rute di 30-tambahan).
   userData.lompat = {f:'ancang'|'udara'|'mendarat', u:0..1}; ditimpakan setelah animasi biasa (hwAyam/hwAngsa) tiap frame:
     ancang  : merunduk (pinggul turun, lutut ditekuk), badan condong, leher ditarik, sayap mulai terbuka;
     udara   : tolakan → badan mendongak lalu menukik, kaki dilipat rapat lalu diulurkan menjelang mendarat,
               sayap dikepak cepat & lebar (ayam ±9 kepakan/detik, angsa lebih lambat & lebar), ekor terangkat;
     mendarat: badan mengempis menahan benturan, lutut ditekuk, sayap menutup pelan, lalu kembali normal. */
const ULP={};
function ulpTekuk(u){return u<.5?2*u*u:1-2*(1-u)*(1-u)}
{const ha0=hwAyam;hwAyam=function(o,dt){ha0.apply(this,arguments);const J=o.userData.lompat,I=o.userData.hw;if(!J||!I)return;
  const s=I.s,u=J.u;s.lt=(s.lt||0)+dt;let bx=0,lx=0,ph=0,kk=0,jr=0,sy=0,ry=0,ek=0;
  if(J.f==='ancang'){const k=ulpTekuk(u);bx=.3*k;lx=-.25*k;ph=.55*k;kk=.85*k;jr=.2*k;sy=.25*k;ry=-.03*k}
  else if(J.f==='udara'){const lip=u<.75?1:1-(u-.75)/.25;bx=-.45+.75*u;lx=-.2+.15*u;ph=.7*lip+.25*(1-lip);kk=1.1*lip;jr=1.1*lip;sy=.55+.45*Math.abs(Math.sin(s.lt*Math.PI*9));ek=-.35}
  else{const k=1-ulpTekuk(u);bx=.35*k;lx=.1*k;ph=.6*k;kk=.9*k;jr=.1*k;sy=.6*k;ry=-.035*k}
  hwPutar(I,'badan',[[HX,bx]]);hwPutar(I,'leher',[[HX,lx]]);
  for(const S of['l','r']){hwPutar(I,'paha'+S,[[HX,-ph]]);hwPutar(I,'kaki'+S,[[HX,kk]]);hwPutar(I,'jari'+S,[[HX,jr]])}
  hwPutar(I,'sayapl',[[HZ,sy]]);hwPutar(I,'sayapr',[[HZ,-sy]]);hwPutar(I,'ekor',[[HX,ek]]);
  I.root.position.y=ry*(HW.T.ayam.skala||.4)}}
{const hg0=hwAngsa;hwAngsa=function(g,dt){hg0.apply(this,arguments);const J=g.userData.lompat,I=g.userData.hw;if(!J||!I)return;
  const s=I.s,u=J.u;s.lt=(s.lt||0)+dt;let bx=0,l1=0,l2=0,ph=0,kk=0,jr=0,lip=1,kp=0,ry=0;
  if(J.f==='ancang'){const k=ulpTekuk(u);bx=.25*k;l1=.35*k;l2=-.2*k;ph=.45*k;kk=.7*k;lip=1-.6*k;kp=-.2*k;ry=-.04*k}
  else if(J.f==='udara'){const t=u<.75?1:1-(u-.75)/.25;bx=-.35+.6*u;l1=.5;l2=-.3;ph=.6*t+.2*(1-t);kk=.9*t;jr=.8*t;lip=0;kp=Math.sin(s.lt*Math.PI*2*3.6)*.7}
  else{const k=1-ulpTekuk(u);bx=.3*k;l1=.2*k;ph=.5*k;kk=.75*k;lip=1-.8*k;kp=-.15*k;ry=-.045*k}
  hwPutar(I,'badan',[[HX,bx]]);hwPutar(I,'leher1',[[HX,l1]]);hwPutar(I,'leher2',[[HX,l2]]);
  for(const S of['l','r']){hwPutar(I,'paha'+S,[[HX,-ph]]);hwPutar(I,'kaki'+S,[[HX,kk]]);hwPutar(I,'jari'+S,[[HX,jr]])}
  if(typeof hwSayap==='function')hwSayap(I,lip,kp);I.root.position.y=ry*(HW.T.angsa.skala||.65)}}
