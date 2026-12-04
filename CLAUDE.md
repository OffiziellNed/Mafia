# Mafia: Kota Kecil — catatan untuk Claude

Game simulasi kota kecil 3D (Three.js r128, gaya cel/toon) untuk PC (Electron) + web (Vercel).
Pemain memilih peran: Preman, Mafia, Aparat, Pemerintah. Bahasa game & percakapan: **Indonesia santai (gue/lo)**.

## Sebelum mulai kerja (WAJIB)
- Pemilik main di **2 mesin** (komputer + laptop) lewat GitHub `OffiziellNed/Mafia`, branch `main`.
  Selalu `git fetch` dulu dan bandingkan dengan `origin/main`. Jangan `pull`/`reset` sebelum
  memastikan perubahan lokal yang belum di-commit sudah ada di GitHub atau sudah di-backup.
- Jangan commit/push kecuali diminta. Pemilik biasanya kirim sendiri via `3-kirim-update.bat`.

## Struktur
- `index.html` memuat `lib/three.min.js` lalu `src/01-…` s/d `src/34-…` **berurutan sebagai script biasa**.
  Tidak ada bundler/modul: semua fungsi & variabel global, file belakangan boleh memakai/menimpa
  milik file sebelumnya. Urutan di `index.html` = urutan dependensi.
- Fitur baru → buat file `src/NN-nama.js` baru dan daftarkan di `index.html` (di **kedua** lokasi, lihat Deploy).
- Penting: `01-dasar` (renderer, shader cel, `add/box/M/MP/glow`, `mergeGroup`, outline/ink),
  `02-peta` (jalan, laut shader, sungai, `boat()`), `03-bangunan` (bangunan, `person()` skinned),
  `04/04b` (lalu lintas, semua model kendaraan/motor/kapal), `08-pemain` (`mover`, `tween`, `wait`),
  `11-ui-simulasi` (loop utama `loop()`, `startModal`, `setRole`), `12-simpan` (save/load),
  `16/17` (festival, turnamen, taruhan, Festival Nelayan, adu penalti), `18-sungai`, `19-ponsel`
  (Kabar Kota + sosmed), `34-menu` (tombol kembali ke menu).
- State game: objek global `S` (role, wallet, bank, kas, appr, heat, cal, …). Bangunan: array `B`, `named[...]`.
- Kode sangat padat (baris ribuan karakter). Cari dengan grep/`-o` berpotongan, jangan cat seluruh file.

## Deploy ke game terpasang
- Game PC terpasang di `D:\MAFIA\Mafia Kota Kecil\`; ia memuat kode dari
  `D:\MAFIA\Mafia Kota Kecil\resources\app\` (app.asar hanya pengarah). Setelah mengubah kode di
  `D:\MAFIA\Proyek`, **salin file yang berubah ke `resources\app\`** (src, css, index.html, …).
- Game memuat ulang otomatis saat file di `resources\app\src` berubah; kalau tidak, pemilik tekan F5.
- Log error konsol game: `D:\MAFIA\Mafia Kota Kecil\resources\app\log.txt`.

## Jebakan yang sudah pernah terjadi
- **Jangan deklarasikan `function x()` dua kali di satu file** (hoisting → deklarasi terakhir menang,
  menyebabkan error saat load dan game rusak). Untuk menimpa fungsi: `const x0=x; x=function(){…}`.
- Mengganti fungsi lintas file: deklarasi di file belakangan menimpa global; referensi yang sudah
  ditangkap sebelumnya (mis. `KINDS.m[0]=motor`) harus diperbarui manual.
- Objek yang disembunyikan (`visible=false`) tetap dijalankan sistem lain (orbit kapal, buih, jaring) —
  selalu cek `visible`.
- `mergeGroup()` menggabung mesh per material/vertex-color; mesh yang dianimasikan/diubah materialnya
  harus diberi `userData.keep=1`.
- Cek sintaks setiap file sebelum deploy: `node --check src/xxx.js`.

## Gaya visual & performa
- Gaya: cel shading 2 nada + rim light, outline tinta (inverted hull, `INK`), model low-poly
  dari `rbox()`/loft (`vb()`, `seg()`), tanpa file model 3D. Material bersama: `M()`, `MP(c,'baju'|'kulit'|'kilap'|'kaca'|'cat')`, `glow()`.
- Laptop pemilik mudah berat: **jangan menambah draw call**. Gabungkan mesh (`vehStyle`, `mergeGroup`),
  orang = satu `SkinnedMesh` (`skinPerson`), geometri di-cache via `GC[key]`.

## Pengujian
- Chrome headless (`--use-angle=swiftshader`) bisa dipakai untuk render diam, tetapi
  **`requestAnimationFrame` tidak berjalan** di headless → animasi tidak teruji; loop bisa dipanggil
  manual `loop(t)`. Uji berat pernah membuat RAM laptop habis — batasi, dan tanyakan dulu ke pemilik.
- Hemat token: jangan render/screenshot kecuali perlu; cukup `node --check` + cek log, biar pemilik
  yang cek visual di game.

## Lain-lain
- Graph kode ada di `graphify-out/` (pakai `/graphify query "…"` sebelum menjelajah banyak file).
  `lib/three.min.js` (library pihak ketiga) sengaja dikeluarkan dari graph.
