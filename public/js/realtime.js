/* ============================================================
 * realtime.js - Menerima data live dari alat
 * ------------------------------------------------------------
 * tampilkan(d) dipanggil setiap ada data baru dari server (lewat EventSource di main.js).
 * Tugasnya: simpan ke cur/seenAt, isi suhu/kelembapan/cahaya, isi kolom pengaturan,
 * lalu memanggil render() agar timer ikut ter-update.
 *
 * Memakai    : state.js, config.js, lingkungan.js (setBadge), timer.js (render)
 * Dipakai oleh: main.js (EventSource)
 * ============================================================ */

function tampilkan(d) {
  cur = d;
  seenAt = Date.now() - (d.umur || 0);
  $('total').textContent = Math.floor(d.belajar_detik / 60);
  $('v-suhu').textContent = d.suhu.toFixed(1);
  $('v-lembap').textContent = d.lembap.toFixed(0);
  setBadge('suhu', d.suhu);
  setBadge('lembap', d.lembap);
  if (ADA_CAHAYA) {
    $('v-cahaya').textContent = d.cahaya;
    $('u-cahaya').textContent = CAHAYA_LUX ? 'lx' : '';
    setBadge('cahaya', d.cahaya);
  }
  // isi kolom pengaturan dari nilai di alat (kecuali sedang diedit)
  if (!dirty && d.cfg_belajar_s) {
    if (document.activeElement !== $('inBelajar')) $('inBelajar').value = +(d.cfg_belajar_s / 60).toFixed(1);
    if (document.activeElement !== $('inIstirahat')) $('inIstirahat').value = +(d.cfg_istirahat_s / 60).toFixed(1);
  }
  render();
}
