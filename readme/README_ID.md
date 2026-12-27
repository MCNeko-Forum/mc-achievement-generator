# Pembuat Gambar Pencapaian Minecraft

[English](../README.md) | [简体中文](README_ZH_HANS.md) | [梗体中文](README_ZH_MEME.md) | [繁體中文](README_ZH_HANT.md) | [粵語](README_YUE.md) | [日本語](README_JA.md) | [한국어](README_KO.md) | [Русский](README_RU.md) | **Bahasa Indonesia** | [Deutsch](README_DE.md)

**Demo online**: <https://www.mcneko.com/tools/achievement/>

Pembuat gambar pencapaian Minecraft murni frontend: cari item dan mob langsung di browser, susun pop-up pencapaian, atur warna dan font, lalu ekspor gambar pencapaian berlatar transparan yang siap ditumpuk pada tangkapan layar game — tanpa perlu memasang program dan tidak ada yang diunggah ke server.

## Fitur

- **1.685 item dan 82 mob** — Cari ikon item dan mob bawaan berdasarkan ID, nama Inggris, atau nama Tionghoa; gambar item dan mob dimuat dari jsDelivr (`cdn.jsdmirror.com/gh/MCNeko-Forum/mc-achievement-generator@main/`), file lokal di `static/images/` sebagai cadangan.
- **Preset pencapaian vanilla** — 127 kemajuan vanilla yang dikelompokkan menjadi Cerita, Nether, The End, Petualangan, dan Peternakan; sekali klik mengisi ikon, judul, dan deskripsi, dan judul tantangan berubah menjadi ungu muda (`#ff55ff`).
- **Ikon kustom** — Unggah gambar Anda sendiri; resolusi asli dipertahankan tanpa pengodean ulang dan diskalakan secara proporsional di slot ikon.
- **Pengeditan teks** — Judul pencapaian (maks. 40 karakter) dan isi (maks. 120 karakter) dengan warna yang dapat disesuaikan; isi dibungkus otomatis dan tinggi kanvas bertambah sesuai jumlah baris.
- **Banyak pilihan font** — 13 font bawaan, plus URL font eksternal dan berkas font lokal; tebal dapat diaktifkan.
- **Ekspor** — PNG transparan 1x (lebar 320 px), 2x (lebar 640 px), 3x (lebar 960 px), 4x (lebar 1280 px), 5x (lebar 1600 px), atau 6x (lebar 1920 px), dengan tinggi menyesuaikan jumlah baris isi.
- **12 bahasa UI** — Tionghoa Sederhana, Tionghoa meme, Tionghoa Tradisional, Kanton, Aksara klasik, Jepang, Korea, English, Русский, Bahasa Indonesia, Deutsch, dll., mendukung parameter `?lang=` dan deteksi otomatis bahasa browser.
- **Ramah AI** — Dilengkapi dokumen skill AI dan API otomatisasi `window.mcAchievement` untuk merender gambar pencapaian dalam satu panggilan.

## Cara penggunaan

1. Buka halaman di browser (disarankan lingkungan https atau localhost).
2. Cari item atau mob, atau unggah ikon kustom.
3. Jika perlu, pilih preset pencapaian vanilla untuk mengisi ikon, judul, dan deskripsi secara otomatis.
4. Edit judul dan isi, pilih warna dan font, lalu aktifkan tebal bila perlu.
5. Pilih ukuran ekspor (1x–6x) dan ekspor gambar pencapaian.

## Pengembangan lokal

```powershell
node server.js              # Menjalankan https://localhost:58585 dan http://localhost:58584 (HTTP dialihkan ke HTTPS berdasarkan nama host)
node --check server.js      # Pemeriksaan sintaks
node server.js --self-test  # Menjalankan uji mandiri offline bawaan
```

HTTPS lokal memakai sertifikat mkcert `D:\mkcert\localhost.pem` dan `D:\mkcert\localhost-key.pem`; jika sertifikat tidak ada, server otomatis beralih ke HTTP saja. Skrip lainnya:

```powershell
node scripts/download-textures.js   # Segarkan daftar item, peta CDN, PNG item, dan wajah mob
node scripts/check-seo.js           # Uji mandiri SEO statis
node scripts/generate-skill-docs.js # Buat ulang dokumen skill AI
```

## Teknologi

- [MDUI 2](https://www.mdui.org/) — komponen antarmuka Material Design 3
- Pipeline rendering Canvas 2D — murni frontend, semua rendering dilakukan di browser
- HTML + CSS + JavaScript native, tanpa langkah build dan tanpa dependensi runtime; `server.js` hanya memakai pustaka standar Node.js
- Data item di `static/data/`, tekstur di `static/images/`; gambar item dan mob dimuat dari jsDelivr (`cdn.jsdmirror.com/gh/MCNeko-Forum/mc-achievement-generator@main/`), file lokal sebagai cadangan

## Tautan

- Repositori: <https://github.com/MCNeko-Forum/mc-achievement-generator>
