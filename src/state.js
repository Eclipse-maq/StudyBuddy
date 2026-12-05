/* ============================================================
 * state.js - Data terbaru dari alat (dipakai bersama)
 * ------------------------------------------------------------
 * latest   : paket data terakhir dari alat (null kalau belum ada).
 * lastSeen : waktu (ms) paket terakhir diterima.
 * Dibuat sebagai objek agar perubahan nilainya terlihat oleh semua file
 * (di Node, variabel "let" tidak bisa dibagi antar file secara langsung).
 *
 * Memakai       : -
 * Dipakai oleh  : mqtt-client.js (mengisi), telegram/teks.js dan routes/perangkat.js (membaca)
 * ============================================================ */

const state = {
  latest: null,
  lastSeen: 0,
};

module.exports = state;
