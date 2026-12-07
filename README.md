# Akademi Nutrisi VitaminDiskon

Game Product Knowledge VitaminDiskon: pretest 25 soal, 17 kartu nutrisi lengkap dengan produk VitaminDiskon, post test, julukan, dan rekap skor semua peserta.

## Isi repo
- `index.html`: game-nya.
- `config.js`: tempat menempel URL Google Apps Script supaya skor semua peserta tersimpan di Google Sheet.
- `Code.gs`: kode untuk Google Apps Script. Tidak dipakai oleh GitHub, hanya disimpan di sini sebagai arsip.

## 1. Siapkan penyimpanan skor (Google Sheet)
1. Buat Google Sheet baru, misalnya "Rekap PK VitaminDiskon".
2. Buka menu Ekstensi > Apps Script.
3. Hapus isi Code.gs bawaan, tempel isi file `Code.gs` dari repo ini, lalu simpan.
4. Klik Deploy > Deployment baru > pilih jenis Aplikasi web.
5. Set "Execute as" ke Saya dan "Who has access" ke Siapa saja. Klik Deploy dan izinkan akses.
6. Salin URL yang berakhiran `/exec`.

## 2. Hubungkan game ke Sheet
1. Di repo ini, buka `config.js`, klik ikon pensil (Edit).
2. Tempel URL `/exec` di antara tanda kutip pada baris `window.VD_SHEET_API = '';`.
3. Klik Commit changes.

## 3. Aktifkan GitHub Pages
1. Buka Settings > Pages.
2. Di "Build and deployment", pilih Source: Deploy from a branch, Branch: main, folder: / (root). Klik Save.
3. Tunggu 1 sampai 2 menit. Link game muncul di halaman itu, formatnya `https://NAMA-AKUN.github.io/NAMA-REPO/`.

## Catatan
- Rekap skor bisa dilihat dari tombol "Lihat rekap skor" di game atau langsung di tab "Skor" pada Google Sheet.
- Hapus baris uji coba langsung dari Google Sheet.
- Setelah mengubah kode Apps Script, buka Deploy > Kelola deployment > Edit > Versi baru supaya URL `/exec` tetap sama.
- Siapa pun yang punya link game bisa bermain dan melihat rekap. Jangan bagikan link ke luar tim kalau rekap ingin tetap internal.
