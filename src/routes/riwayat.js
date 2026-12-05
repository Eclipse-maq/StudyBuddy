/* ============================================================
 * routes/riwayat.js - Riwayat sesi belajar
 * ------------------------------------------------------------
 * GET /api/sessions : 5 sesi terakhir (3 hari ke belakang), dipakai kartu "Riwayat Sesi".
 *
 * Memakai       : database.js
 * Dipakai oleh  : server.js
 * ============================================================ */

const { selectSince } = require("../database");

module.exports = function daftarRuteRiwayat(app) {
  app.get("/api/sessions", (req, res) => {
    const rows = selectSince.all(Date.now() - 3 * 24 * 3600 * 1000);
    const sesi = [];
    let cur = null;
    for (const r of rows) {
      const aktif = r.fase === "BELAJAR" || r.fase === "ISTIRAHAT";
      if (cur && (!aktif || r.fase !== cur.fase || r.ts - cur.end > 30000)) {
        sesi.push(cur);
        cur = null;
      }
      if (aktif) {
        if (!cur)
          cur = {
            fase: r.fase,
            start: r.ts,
            end: r.ts,
            b0: r.belajar_detik,
            b1: r.belajar_detik,
          };
        else {
          cur.end = r.ts;
          cur.b1 = r.belajar_detik;
        }
      }
    }
    if (cur) sesi.push(cur);

    const hasil = sesi
      .map((s) => ({
        fase: s.fase,
        start: s.start,
        detik:
          s.fase === "BELAJAR"
            ? Math.max(0, s.b1 - s.b0)
            : Math.round((s.end - s.start) / 1000) + 5,
      }))
      .filter((s) => s.detik >= 5);

    res.json(hasil.slice(-5).reverse());
  });
};
