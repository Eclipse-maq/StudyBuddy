/* ============================================================
 * main.js - Titik mulai (dimuat paling akhir)
 * ------------------------------------------------------------
 * muatSemua() memuat riwayat, grafik harian, dan pola; diulang tiap 20 detik.
 * EventSource membuka koneksi live ke /api/events; tiap pesan masuk -> tampilkan(d).
 *
 * Memakai    : semua file js lain
 * Dipakai oleh: -
 * ============================================================ */

function muatSemua() { muatSesi(); muatHarian(); muatPola(); }
muatSemua();
setInterval(muatSemua, 20000);

const es = new EventSource('/api/events');
es.onmessage = (e) => tampilkan(JSON.parse(e.data));
