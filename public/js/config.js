/* ============================================================
 * ------------------------------------------------------------
 * ADA_CAHAYA : true = sensor cahaya (BH1750) aktif, tab & kartu cahaya tampil.
 * CAHAYA_LUX : true = satuan cahaya ditampilkan "lx"/"lux".
 * RANGES     : batas nyaman suhu, kelembapan, cahaya (dipakai untuk badge).
 *
 * Memakai    : -
 * Dipakai oleh: lingkungan.js, realtime.js, pola.js
 * ============================================================ */

const ADA_CAHAYA = true;   // ubah ke true kalau BH1750 sudah terbaca
const CAHAYA_LUX = true;    // true = BH1750 (satuan lux)

const RANGES = {
  suhu:   { lo: 22,  hi: 27,  low: 'Dingin', high: 'Panas' },
  lembap: { lo: 40,  hi: 60,  low: 'Kering', high: 'Lembap' },
  cahaya: { lo: 300, hi: 500, low: 'Gelap',  high: 'Terang' },
};
