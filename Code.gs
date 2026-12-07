/**
 * Akademi Nutrisi VitaminDiskon
 * Backend Google Apps Script: menyajikan game dan menyimpan skor ke Google Sheet ini.
 * Tab "Skor" dibuat otomatis saat skor pertama masuk.
 */
const SHEET_NAME = 'Skor';
const HEADERS = ['ID', 'Waktu', 'Nama', 'Divisi', 'Pretest', 'Post test', 'Kenaikan',
  'Julukan pretest', 'Julukan post test', 'Jawaban pretest (1=benar)', 'Jawaban post test (1=benar)'];

/**
 * GET ?aksi=rekap  : data rekap dalam JSON (dipakai versi GitHub Pages).
 * GET tanpa aksi   : menampilkan game, kalau file HTML "Index" ada di proyek ini.
 */
function doGet(e) {
  if (e && e.parameter && e.parameter.aksi === 'rekap') {
    try { return json_({ ok: true, data: ambilRekap() }); }
    catch (err) { return json_({ ok: false, error: String(err) }); }
  }
  try {
    return HtmlService.createHtmlOutputFromFile('Index')
      .setTitle('Akademi Nutrisi VitaminDiskon')
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
  } catch (err) {
    return ContentService.createTextOutput('API Akademi Nutrisi VitaminDiskon aktif.');
  }
}

/** POST berisi JSON skor (dipakai versi GitHub Pages). */
function doPost(e) {
  try {
    const rec = JSON.parse(e && e.postData && e.postData.contents || '{}');
    return json_(simpanSkor(rec));
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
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

function angka_(v) {
  const n = Math.round(Number(v));
  return isFinite(n) ? Math.max(0, Math.min(100, n)) : 0;
}

/** Dipanggil dari game saat peserta selesai post test. */
function simpanSkor(rec) {
  if (!rec || typeof rec !== 'object') throw new Error('Data tidak valid');
  const id = teks_(rec.id, 40);
  const nama = teks_(rec.name, 40);
  if (!id || !nama) throw new Error('Data tidak lengkap');
  const pre = angka_(rec.pre), post = angka_(rec.post);
  const pb = /^[01]{1,60}$/.test(String(rec.pb)) ? String(rec.pb) : '';
  const qb = /^[01]{1,60}$/.test(String(rec.qb)) ? String(rec.qb) : '';

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sh = sheet_();
    const last = sh.getLastRow();
    if (last > 1) {
      const ids = sh.getRange(2, 1, last - 1, 1).getValues().map(r => String(r[0]));
      if (ids.indexOf(id) > -1) return { ok: true, duplikat: true };
    }
    sh.appendRow([id, new Date(), nama, teks_(rec.div, 40), pre, post, post - pre,
      teks_(rec.tPre, 40), teks_(rec.tPost, 40), "'" + pb, "'" + qb]);
  } finally {
    lock.releaseLock();
  }
  return { ok: true };
}

/** Dipanggil dari halaman rekap. Mengembalikan semua skor. */
function ambilRekap() {
  const sh = sheet_();
  const last = sh.getLastRow();
  if (last < 2) return [];
  const bersih = v => String(v == null ? '' : v).replace(/^'/, '');
  return sh.getRange(2, 1, last - 1, 11).getValues()
    .filter(r => r[0] !== '' && r[2] !== '')
    .map(r => ({
      id: bersih(r[0]),
      at: r[1] instanceof Date ? r[1].getTime() : (Date.parse(r[1]) || 0),
      name: bersih(r[2]),
      div: bersih(r[3]),
      pre: Number(r[4]) || 0,
      post: Number(r[5]) || 0,
      pb: bersih(r[9]),
      qb: bersih(r[10])
    }));
}
