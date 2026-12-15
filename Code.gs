/**
 * Kuis Produk VitaminDiskon
 * Backend Google Apps Script: menyimpan skor ke Google Sheet ini dan mengirim papan skor.
 * Tab "Skor Kuis" dibuat otomatis saat skor pertama masuk.
 */
const SHEET_ID = '1fs4qRnSOr9SHqRzIvsX5KfNV77gIAgnf1ilz6fx2S0U'; // Google Sheet "Skor Kuis Produk VitaminDiskon"
const SHEET_NAME = 'Skor Kuis';
const HEADERS = ['ID', 'Waktu', 'Nama', 'Divisi', 'Benar', 'Total soal', 'Nilai', 'Julukan', 'Jawaban per soal bank (1=benar, 0=salah, -=tidak muncul)'];

/**
 * GET ?aksi=rekap : papan skor dalam JSON (dipakai versi GitHub Pages).
 * GET tanpa aksi  : menampilkan kuis, kalau file HTML "Index" ada di proyek ini.
 */
function doGet(e) {
  if (e && e.parameter && e.parameter.aksi === 'rekap') {
    try { return json_({ ok: true, data: ambilRekap() }); }
    catch (err) { return json_({ ok: false, error: String(err) }); }
  }
  try {
    return HtmlService.createHtmlOutputFromFile('Index')
      .setTitle('Kuis Produk VitaminDiskon')
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
  } catch (err) {
    return ContentService.createTextOutput('API Kuis Produk VitaminDiskon aktif.');
  }
}

/** POST berisi JSON skor (dipakai versi GitHub Pages). */
function doPost(e) {
  try {
    const rec = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    return json_(simpanSkor(rec));
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function sheet_() {
  const ss = SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#2A52A4').setFontColor('#FFFFFF');
  }
  return sh;
}

function teks_(v, max) {
  let s = String(v == null ? '' : v).replace(/[\r\n\t]+/g, ' ').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s; // cegah formula injection
  return s;
}

/** Dipanggil dari kuis saat peserta selesai. */
function simpanSkor(rec) {
  if (!rec || typeof rec !== 'object') throw new Error('Data tidak valid');
  const id = teks_(rec.id, 40);
  const nama = teks_(rec.name, 40);
  if (!id || !nama) throw new Error('Data tidak lengkap');
  const total = Math.max(1, Math.min(50, Math.round(Number(rec.total)) || 15));
  const benar = Math.max(0, Math.min(total, Math.round(Number(rec.ok)) || 0));
  const bits = /^[01-]{1,200}$/.test(String(rec.bits)) ? String(rec.bits) : '';
  const at = Number(rec.at), now = Date.now();
  const waktu = (at > now - 60 * 86400000 && at < now + 60000) ? new Date(at) : new Date(); // waktu main asli

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sh = sheet_();
    const last = sh.getLastRow();
    if (last > 1) {
      const ids = sh.getRange(2, 1, last - 1, 1).getValues().map(r => String(r[0]));
      if (ids.indexOf(id) > -1) return { ok: true, duplikat: true };
    }
    sh.appendRow([id, waktu, nama, teks_(rec.div, 40), benar, total,
      Math.round(benar / total * 100), teks_(rec.julukan, 40), "'" + bits]);
  } finally {
    lock.releaseLock();
  }
  return { ok: true };
}

/** Papan skor: semua skor yang sudah masuk. */
function ambilRekap() {
  const sh = sheet_();
  const last = sh.getLastRow();
  if (last < 2) return [];
  const bersih = v => String(v == null ? '' : v).replace(/^'/, '');
  return sh.getRange(2, 1, last - 1, 9).getValues()
    .filter(r => r[0] !== '' && r[2] !== '')
    .map(r => ({
      id: bersih(r[0]),
      at: r[1] instanceof Date ? r[1].getTime() : (Date.parse(r[1]) || 0),
      name: bersih(r[2]),
      div: bersih(r[3]),
      ok: Number(r[4]) || 0,
      bits: bersih(r[8])
    }));
}
