const { selectSince } = require("../database");

module.exports = function daftarRuteGrafik(app) {
  app.get("/api/daily", (req, res) => {
    const namaHari = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
    const awal = new Date();
    awal.setHours(0, 0, 0, 0);
    const hari = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(awal);
      d.setDate(d.getDate() - i);
      hari.push({ key: d.toDateString(), label: namaHari[d.getDay()], menit: 0 });
    }
    const rows = selectSince.all(awal.getTime() - 6 * 24 * 3600 * 1000);
    let prev = null;
    for (const r of rows) {
      if (prev) {
        const delta = r.belajar_detik - prev.belajar_detik;
        if (delta > 0 && delta < 600) {
          const h = hari.find((x) => x.key === new Date(r.ts).toDateString());
          if (h) h.menit += delta / 60;
        }
      }
      prev = r;
    }
    res.json(
      hari.map((h) => ({ label: h.label, menit: Math.round(h.menit * 10) / 10 })),
    );
  });
};
