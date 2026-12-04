/* Mafia: Kota Kecil — Tombol kembali ke menu utama (simpan dulu, lalu buka layar "Pilih jalanmu") */
{const st=document.createElement('style');st.textContent=`
#hud-l{display:flex;align-items:center;gap:10px}
#bMenu{display:grid;place-items:center}
#bMenu[hidden]{display:none}`;document.head.append(st)}
const bMenu=document.createElement('button');bMenu.id='bMenu';bMenu.className='ico';bMenu.type='button';bMenu.title='Kembali ke menu';bMenu.setAttribute('aria-label','Kembali ke menu utama');
bMenu.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';
$('#hud-l').prepend(bMenu);
/* tombol hanya muncul setelah pemain memilih peran */
const menuSync=()=>{bMenu.hidden=!S.role};menuSync();setInterval(menuSync,500);
function backToMenu(){if(!S.role)return;
  showModal(`<h2>Kembali ke menu?</h2><p>Permainanmu disimpan dulu, lalu kamu kembali ke layar pilih peran. Dari sana kamu bisa <b>lanjutkan</b> permainan ini atau mulai peran baru.</p>
    <div class="opts"><button class="main" type="button" id="toMenu">Simpan &amp; ke menu</button><button class="opt" type="button" id="stay"><b>Batal</b><small>Tetap main</small></button></div>`,()=>{
    $('#stay').onclick=hideModal;
    $('#toMenu').onclick=()=>{let ok=true;try{ok=saveGame(true)!==false}catch(e){console.error(e);ok=false}
      if(!ok&&!confirm('Gagal menyimpan permainan. Tetap kembali ke menu? Progres sejak simpanan terakhir akan hilang.'))return;
      location.reload()}})}
bMenu.onclick=backToMenu;
