/* ============================================================
 * lingkungan.js - Badge kondisi lingkungan
 * ------------------------------------------------------------
 * setBadge(name, value) membandingkan nilai sensor dengan RANGES lalu mengubah
 * badge menjadi "Nyaman" (hijau) atau Dingin/Panas, Kering/Lembap, Gelap/Terang (kuning).
 *
 * Memakai    : config.js (RANGES), utils.js ($)
 * Dipakai oleh: realtime.js (tampilkan)
 * ============================================================ */

function setBadge(name, value) {
  const r = RANGES[name], b = $('b-' + name);
  if (value < r.lo)      { b.textContent = r.low;  b.className = 'badge warn'; }
  else if (value > r.hi) { b.textContent = r.high; b.className = 'badge warn'; }
  else                   { b.textContent = 'Nyaman'; b.className = 'badge ok'; }
}
