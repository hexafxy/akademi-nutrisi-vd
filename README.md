# Kuis Produk VitaminDiskon

Kuis singkat Product Knowledge VitaminDiskon: isi nama, jawab 15 soal produk, lihat skor dan julukan. Ada papan skor untuk semua peserta.

Bank soal berisi 45 soal. Setiap main diambil 15 soal acak: 7 tentang produk terlaris (Blackmores Multivitamins Plus Minerals, Nutrimax D3, I-Folic, Asthin B-Ond, Ultimate Radiance Skin, Bio D3) dan 8 tentang produk lain. Jadi soalnya beda-beda tiap kali main. Kolom "Jawaban per soal bank" di Sheet berisi 45 karakter: 1 benar, 0 salah, - tidak muncul.

Link game: https://hexafxy.github.io/akademi-nutrisi-vd/

## Isi repo
- `index.html`: kuisnya.
- `config.js`: tempat menempel URL Google Apps Script supaya skor semua peserta masuk ke papan skor bersama.
- `Code.gs`: kode untuk Google Apps Script (arsip, tidak dipakai oleh GitHub).

## Mengaktifkan papan skor bersama (Google Sheet)
1. Buat Google Sheet baru, buka menu Ekstensi > Apps Script.
2. Hapus isi Code.gs bawaan, tempel isi file `Code.gs` dari repo ini, simpan.
3. Deploy > Deployment baru > Aplikasi web. Execute as: Saya. Who has access: Siapa saja. Deploy, lalu izinkan akses.
4. Salin URL yang berakhiran `/exec`.
5. Di repo ini, edit `config.js`, tempel URL itu di antara tanda kutip pada `window.VD_SHEET_API = '';`, lalu Commit changes.

Selama `config.js` kosong, kuis tetap bisa dimainkan, tapi skor hanya tersimpan di perangkat masing-masing.

## Catatan
- Data lengkap ada di tab "Skor Kuis" pada Google Sheet. Hapus baris uji coba dari sana.
- Siapa pun yang punya link bisa main dan melihat papan skor.
