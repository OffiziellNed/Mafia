/* Mafia: Kota Kecil — 109-garis-zoom.js : garis tepi objek menipis & memudar saat kamera zoom out (dekat = tetap tebal seperti biasa).
   INK/INKS berbagi uniform k (tebal garis); LM = garis rusuk bangunan (selalu 1 px, jadi dipudarkan lewat opacity). */
const GZM={d0:26,d1:95,f:-1,k0:0,h:0,fov:0};
function garisZoom(){
  if(GZM.h!==innerHeight||GZM.fov!==camera.fov){GZM.h=innerHeight;GZM.fov=camera.fov;inkK();GZM.k0=INK.uniforms.k.value;GZM.f=-1}
  const t=Math.max(0,Math.min(1,(cam.dist-GZM.d0)/(GZM.d1-GZM.d0))),f=Math.pow(1-t,1.5);if(Math.abs(f-GZM.f)<.004)return;GZM.f=f;
  INK.uniforms.k.value=GZM.k0*(.22+.78*f);
  const o=.1+.9*f,tr=o<.99;if(LM.transparent!==tr){LM.transparent=tr;LM.depthWrite=!tr;LM.needsUpdate=true}LM.opacity=tr?o:1}
{const lod0=inkLod;inkLod=function(){garisZoom();return lod0()}}
