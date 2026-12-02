# Mafia: Kota Kecil

Simulasi kota kecil toon 3D (Three.js r128). Satu kode untuk dua versi:

- **Versi web**: https://mafia-kota-kecil.vercel.app (otomatis update tiap ada push ke GitHub).
- **Aplikasi PC (Windows)**: dibungkus dengan Electron, installer `.exe`.

## Cara pakai di PC

| File | Fungsi |
|---|---|
| `1-pasang.bat` | Sekali di awal: sambungkan folder ke GitHub dan pasang paket. Butuh Git dan Node.js LTS. |
| `2-main.bat` | Buka game sebagai aplikasi PC. |
| `3-kirim-update.bat` | Kirim perubahan ke GitHub. Vercel update sendiri, installer `.exe` dibuat otomatis di tab **Actions** GitHub. |
| `4-bikin-exe.bat` | Bikin installer `.exe` langsung di PC (hasil di folder `dist`). |

Tombol di aplikasi: **F11** layar penuh, **F5** muat ulang, **F12** alat developer.
Save game: tombol **Simpan** di kiri atas, plus simpan otomatis tiap 2 menit. Di aplikasi PC disimpan di `%APPDATA%\Mafia Kota Kecil\saves`, di versi web disimpan di browser.

## Struktur kode

```
index.html            halaman game (HUD, modal), memuat file di bawah sesuai urutan
css/style.css         tampilan HUD dan tombol
src/01-dasar.js       helper, renderer, material, geometri, penggabung mesh
src/02-peta.js        jalan, sungai, pantai
src/03-bangunan.js    penempatan dan bentuk semua bangunan, perabot jalan
src/04-lalu-lintas.js rute, kendaraan, warga, lampu lalu lintas
src/05-kamera-state.js penanda, kamera, state permainan (S)
src/06-aksi.js        kebijakan, aksi per peran, aksi di bangunan
src/07-warga.js       identitas warga
src/08-pemain.js      karakter pemain, pergerakan, adegan 3D
src/09-kota-hidup.js  hewan, cuaca, transportasi, jadwal kota, PKL, yacht, reaksi kota
src/10-kriminal.js    emas curian, aksi massa, nego properti, kerja untuk mafia, bos mafia
src/11-ui-simulasi.js bank, modal, ancaman, simulasi harian, render UI, loop waktu
src/12-simpan.js      simpan dan muat permainan
main.js, preload.js   jendela aplikasi PC dan akses file save
```

Semua file `src/` berbagi ruang nama yang sama dan dimuat berurutan, jadi fungsi di file lain bisa dipanggil saat game berjalan. Kode yang langsung jalan ketika halaman dibuka hanya boleh memakai fungsi dari file itu sendiri atau file sebelumnya.

Mode debug: buka dengan `#dbg` di akhir alamat. Mode tanpa penggabungan mesh (untuk perbandingan): `?nomerge`.
