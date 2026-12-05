/* ============================================================
 * telegram/teks.js - Menyusun teks pesan Telegram
 * ------------------------------------------------------------
 * teksStatus()  : status alat saat ini (/status).
 * teksToday()   : statistik belajar hari ini (/today).
 * teksHistory() : 5 sesi terakhir (/history).
 * teksHelp()    : teks bantuan (di kode asli belum dipakai di mana pun).
 * bar(menit,target) : bar progres "▰▰▰▱▱".
 * pad2, mmss, esc, labelCahaya, FASE_TEKS : fungsi/data bantu.
 *
 * Memakai       : config.js, database.js, state.js
 * Dipakai oleh  : telegram/bot.js, notifikasi.js
 * ============================================================ */

const { TARGET_MENIT, ADA_CAHAYA } = require("../config");
const { selectSince, selectTodayRows } = require("../database");
const state = require("../state");

const pad2 = (n) => String(n).padStart(2, "0");
const mmss = (s) => `${pad2(Math.floor(s / 60))}:${pad2(Math.floor(s % 60))}`;
const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const FASE_TEKS = {
  BELAJAR: "Sedang belajar",
  ISTIRAHAT: "Waktunya istirahat",
  SIAP: "Siap dimulai",
};

function teksHelp() {
  return `
📖 <b>StudyBuddy Commands</b>

📊 Statistik
/status
/today
/history

ℹ️ Bantuan
/start
/help
`;
}

function teksToday() {
  const awalHari = new Date();
  awalHari.setHours(0, 0, 0, 0);

  const rows = selectTodayRows.all(awalHari.getTime());

  let totalDetik = 0;
  let sesiBelajar = 0;
  let sesiIstirahat = 0;

  let prev = null;

  for (const r of rows) {
    if (prev && prev.fase !== r.fase) {
      if (r.fase === "BELAJAR") sesiBelajar++;

      if (r.fase === "ISTIRAHAT") sesiIstirahat++;
    }

    if (prev) {
      const delta = r.belajar_detik - prev.belajar_detik;

      if (delta > 0 && delta < 600) {
        totalDetik += delta;
      }
    }

    prev = r;
  }

  const menit = Math.floor(totalDetik / 60);

  const persen = Math.min(100, Math.round((menit / TARGET_MENIT) * 100));

  return [
    "📊 <b>Statistik Belajar Hari Ini</b>",
    "",
    `⏱ Total belajar: <b>${menit} menit</b>`,
    `📚 Sesi selesai: ${sesiBelajar}`,
    `☕ Istirahat: ${sesiIstirahat}`,
    "",
    `🎯 Target: ${TARGET_MENIT} menit`,
    `${bar(menit, TARGET_MENIT)}`,
    `${persen}% target tercapai`,
  ].join("\n");
}

function teksHistory() {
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
      if (!cur) {
        cur = {
          fase: r.fase,
          start: r.ts,
          end: r.ts,
        };
      } else {
        cur.end = r.ts;
      }
    }
  }

  if (cur) sesi.push(cur);

  if (!sesi.length) return "📭 Belum ada sesi belajar.";

  let text = "📚 <b>Riwayat Sesi Belajar</b>\n\n";

  sesi
    .slice(-5)
    .reverse()
    .forEach((s, i) => {
      const menit = Math.round((s.end - s.start) / 60000);

      text += `${i + 1}. ${s.fase}
⏱ ${menit} menit
🕒 ${new Date(s.start).toLocaleString("id-ID")}

`;
    });

  return text;
}

function bar(menit, target) {
  const n = 10;
  const isi = Math.max(0, Math.min(n, Math.round((menit / target) * n)));
  return "▰".repeat(isi) + "▱".repeat(n - isi);
}

function labelCahaya(lux) {
  if (lux < 300) return "agak gelap";
  if (lux > 500) return "terang";
  return "nyaman";
}

function teksStatus() {
  if (!state.latest)
    return "📭 <b>Belum ada data</b>\n\nPerangkat belum mengirim apa pun.";
  const umur = (Date.now() - state.lastSeen) / 1000;
  if (umur > 30)
    return `📴 <b>Perangkat offline</b>\n\nData terakhir ${Math.round(umur)} detik lalu.`;
  const ikon =
    state.latest.fase === "BELAJAR"
      ? "📚"
      : state.latest.fase === "ISTIRAHAT"
        ? "☕"
        : "💤";
  const menit = state.latest.belajar_detik / 60;
  return [
    `${ikon} <b>${esc(FASE_TEKS[state.latest.fase] || state.latest.fase)}</b>${state.latest.jalan ? "" : " (dijeda)"}`,
    `⏳ Sisa waktu: <b>${mmss(state.latest.sisa_detik)}</b>`,
    `🪑 Duduk: ${state.latest.duduk ? "ya" : "tidak"}`,
    "",
    `🌡 ${state.latest.suhu.toFixed(1)} °C   💧 ${state.latest.lembap.toFixed(0)} %`,
    ...(ADA_CAHAYA
      ? [`💡 ${Math.round(state.latest.cahaya)} lux (${labelCahaya(state.latest.cahaya)})`]
      : []),
    "",
    "🎯 <b>Belajar sesi ini</b>",
    `${bar(menit, TARGET_MENIT)} ${Math.floor(menit)}/${TARGET_MENIT} menit`,
  ].join("\n");
}

module.exports = { teksHelp, teksToday, teksHistory, teksStatus, bar };
