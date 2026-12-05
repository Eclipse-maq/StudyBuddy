/* ============================================================
 * notifikasi.js - Notifikasi otomatis ke Telegram
 * ------------------------------------------------------------
 * cekNotifikasi(prev, cur, now) dipanggil tiap data baru masuk. Mengirim pesan saat:
 * - fase berganti (belajar -> istirahat, istirahat -> belajar)
 * - suhu >= SUHU_PANAS selama PANAS_LAMA_MS (peringatan panas).
 *
 * Memakai       : telegram/api.js, telegram/teks.js (bar), config.js
 * Dipakai oleh  : mqtt-client.js
 * ============================================================ */

const { SUHU_PANAS, PANAS_LAMA_MS, PANAS_JEDA_MS, TARGET_MENIT, ADA_CAHAYA } = require("./config");
const { kirimTelegram } = require("./telegram/api");
const { bar } = require("./telegram/teks");

const menitStr = (detik) => String(+(detik / 60).toFixed(1));
let hotSince = 0;
let lastHotAlert = 0;

function cekNotifikasi(prev, cur, now) {
  const menit = cur.belajar_detik / 60;

  // pergantian fase
  if (prev && prev.fase !== cur.fase) {
    if (prev.fase === "BELAJAR" && cur.fase === "ISTIRAHAT") {
      const b = cur.cfg_belajar_s ? menitStr(cur.cfg_belajar_s) : "";
      const i = cur.cfg_istirahat_s ? menitStr(cur.cfg_istirahat_s) : "";
      kirimTelegram(
        [
          "🍅 <b>Waktunya istirahat!</b>",
          "",
          b
            ? `Kamu sudah fokus belajar ${b} menit. Istirahat ${i} menit dulu ya.`
            : "Saatnya istirahat sebentar.",
          "",
          "💡 Berdiri, minum air, dan regangkan badan.",
          "",
          "🎯 <b>Total belajar</b>",
          `${bar(menit, TARGET_MENIT)} ${Math.floor(menit)}/${TARGET_MENIT} menit`,
          `🌡 ${cur.suhu.toFixed(1)} °C   💧 ${cur.lembap.toFixed(0)} %`,
          ...(ADA_CAHAYA ? [`💡 ${Math.round(cur.cahaya)} lux`] : []),
        ].join("\n"),
        true,
      );
    } else if (prev.fase === "ISTIRAHAT" && cur.fase === "BELAJAR") {
      kirimTelegram(
        "⏰ <b>Istirahat selesai</b>\n\nSaatnya lanjut belajar. Kamu pasti bisa! 💪",
        true,
      );
    }
  }

  // suhu terlalu panas
  if (cur.suhu >= SUHU_PANAS) {
    if (!hotSince) hotSince = now;
    if (
      now - hotSince >= PANAS_LAMA_MS &&
      now - lastHotAlert >= PANAS_JEDA_MS
    ) {
      lastHotAlert = now;
      kirimTelegram(
        [
          "🔥 <b>Ruangan terasa panas</b>",
          "",
          `Suhu <b>${cur.suhu.toFixed(1)} °C</b> sudah lebih dari 5 menit.`,
          "",
          "💡 Coba buka jendela, nyalakan kipas, atau minum air putih.",
        ].join("\n"),
      );
    }
  } else {
    hotSince = 0;
  }
}

module.exports = { cekNotifikasi };
