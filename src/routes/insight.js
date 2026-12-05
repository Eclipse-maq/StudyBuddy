/* ============================================================
 * routes/insight.js - Pola belajar
 * ------------------------------------------------------------
 * GET /api/insight : menit belajar per jam, per rentang suhu, per rentang cahaya,
 * plus total online & belajar hari ini. Dipakai kartu "Pola Belajar".
 *
 * Memakai       : database.js, config.js (ONLINE_GAP_MS)
 * Dipakai oleh  : server.js
 * ============================================================ */

const { selectSince } = require("../database");
const { ONLINE_GAP_MS } = require("../config");

const SUHU_BAND = [
  { l: "<22", max: 22 },
  { l: "22-24", max: 24 },
  { l: "24-26", max: 26 },
  { l: "26-28", max: 28 },
  { l: "28-30", max: 30 },
  { l: ">30", max: Infinity },
];
const LUX_BAND = [
  { l: "<100", max: 100 },
  { l: "100-300", max: 300 },
  { l: "300-500", max: 500 },
  { l: "500-1000", max: 1000 },
  { l: ">1000", max: Infinity },
];

module.exports = function daftarRuteInsight(app) {
  app.get("/api/insight", (req, res) => {
    const hari = Math.min(Math.max(parseInt(req.query.hari) || 14, 1), 90);
    const rows = selectSince.all(Date.now() - hari * 24 * 3600 * 1000);
    const awalHari = new Date();
    awalHari.setHours(0, 0, 0, 0);
    const awal = awalHari.getTime();

    const perJam = new Array(24).fill(0);
    const suhuMenit = SUHU_BAND.map(() => 0);
    const luxMenit = LUX_BAND.map(() => 0);
    let total = 0,
      onlineHariIni = 0,
      belajarHariIni = 0;

    let prev = null;
    for (const r of rows) {
      if (prev) {
        const gap = r.ts - prev.ts;
        if (gap <= ONLINE_GAP_MS) {
          if (r.ts >= awal) onlineHariIni += gap / 1000;
          const delta = r.belajar_detik - prev.belajar_detik;
          if (delta > 0 && delta < 600) {
            const menit = delta / 60;
            perJam[new Date(r.ts).getHours()] += menit;
            suhuMenit[SUHU_BAND.findIndex((b) => r.suhu < b.max)] += menit;
            luxMenit[LUX_BAND.findIndex((b) => r.cahaya < b.max)] += menit;
            total += menit;
            if (r.ts >= awal) belajarHariIni += menit;
          }
        }
      }
      prev = r;
    }

    const bulat = (a) => a.map((v) => Math.round(v * 10) / 10);
    res.json({
      hari,
      totalMenit: Math.round(total * 10) / 10,
      perJam: bulat(perJam),
      suhu: { label: SUHU_BAND.map((b) => b.l), menit: bulat(suhuMenit) },
      cahaya: { label: LUX_BAND.map((b) => b.l), menit: bulat(luxMenit) },
      onlineHariIni: Math.round(onlineHariIni),
      belajarHariIni: Math.round(belajarHariIni * 10) / 10,
    });
  });
};
