/* ============================================================
 * ------------------------------------------------------------
 * jam() menulis jam & tanggal ke #clock, dipanggil sekali lalu diulang tiap 30 detik.
 *
 * Memakai    : utils.js ($, el)
 * Dipakai oleh: jalan sendiri saat halaman dimuat
 * ============================================================ */

function jam() {
  const n = new Date();
  $('clock').textContent = '';
  $('clock').append(
    n.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    el('small', '', n.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }))
  );
}
jam(); setInterval(jam, 30000);
