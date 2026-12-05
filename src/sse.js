/* ============================================================
 * sse.js - Siaran data live ke browser (Server-Sent Events)
 * ------------------------------------------------------------
 * sseClients : daftar browser yang sedang terhubung ke /api/events.
 * broadcast(data) : kirim data ke semua browser itu.
 *
 * Memakai       : -
 * Dipakai oleh  : mqtt-client.js (broadcast), routes/perangkat.js (sseClients)
 * ============================================================ */

const sseClients = new Set();

function broadcast(data) {
  const msg = `data: ${JSON.stringify(data)}\n\n`;
  for (const res of sseClients) res.write(msg);
}

module.exports = { sseClients, broadcast };
