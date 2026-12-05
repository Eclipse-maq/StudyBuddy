/* ============================================================
 * state.js - Variabel bersama (state) dasbor
 * ------------------------------------------------------------
 * CIRC     : keliling lingkaran timer (2 x pi x 52).
 * cur      : data terbaru dari alat (diisi oleh tampilkan()).
 * seenAt   : waktu (ms) data terakhir diterima, untuk hitung online/offline.
 * dirty    : true kalau kolom pengaturan timer sedang diedit user.
 * pola     : hasil /api/insight.   polaTab : tab grafik pola yang aktif.
 *
 * Memakai    : -
 * Dipakai oleh: timer.js, realtime.js, pola.js, kontrol.js
 * ============================================================ */

const CIRC = 326.7;
let cur = null, seenAt = 0, dirty = false, pola = null, polaTab = 'jam';
