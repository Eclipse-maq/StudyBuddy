/* ============================================================
 * telegram/bot.js - Bot Telegram: menerima perintah & tombol
 * ------------------------------------------------------------
 * tanganiPesan(msg)     : perintah teks (/status, /today, /history, /start, /help).
 * tanganiCallback(cb)   : klik tombol inline.
 * pollTelegram()        : loop terus-menerus menanyakan pesan baru ke Telegram.
 *
 * Memakai       : telegram/api.js, telegram/teks.js, config.js
 * Dipakai oleh  : server.js
 * ============================================================ */

const { TG_TOKEN, TG_CHAT } = require("../config");
const { kirimTelegram, jawabCallback } = require("./api");
const { teksStatus, teksToday, teksHistory } = require("./teks");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function tanganiPesan(msg) {
  if (!msg || !msg.text || !msg.chat) return;

  if (String(msg.chat.id) !== String(TG_CHAT)) return; // hanya chat milikmu

  const cmd = msg.text.trim().split(/[ @]/)[0].toLowerCase();

  if (cmd === "/status") {
    kirimTelegram(teksStatus(), true);
  } else if (cmd === "/today") {
    kirimTelegram(teksToday(), true);
  } else if (cmd === "/history") {
    kirimTelegram(teksHistory(), true);
  } else if (cmd === "/start" || cmd === "/help" || cmd === "/bantuan") {
    kirimTelegram(
      `👋 <b>StudyBuddy</b>

Selamat datang kembali.

📊 Statistik
/status
/today
/history

🎯 Kontrol
/pause
/resume
/reset

Atau gunakan tombol di bawah.`,
      true,
    );
  }
}

function tanganiCallback(cb) {
  if (!cb || !cb.message || String(cb.message.chat.id) !== String(TG_CHAT))
    return;

  if (cb.data === "status") {
    jawabCallback(cb.id, "");

    kirimTelegram(teksStatus(), true);
  } else if (cb.data === "today") {
    jawabCallback(cb.id, "Statistik hari ini");

    kirimTelegram(teksToday(), true);
  } else if (cb.data === "history") {
    jawabCallback(cb.id, "Riwayat belajar");

    kirimTelegram(teksHistory(), true);
  }
}

let tgOffset = 0;
async function pollTelegram() {
  if (!TG_TOKEN) {
    console.log("Telegram nonaktif: isi TELEGRAM_BOT_TOKEN di file .env");
    return;
  }
  if (!TG_CHAT) {
    console.log("Telegram belum aktif: isi TELEGRAM_CHAT_ID di file .env");
    return;
  }
  console.log("Telegram aktif");
  kirimTelegram(
    "🟢 <b>StudyBuddy server aktif</b>\n\nPakai tombol di bawah untuk mengendalikan alat.",
    true,
  );
  while (true) {
    try {
      const r = await fetch(
        `https://api.telegram.org/bot${TG_TOKEN}/getUpdates?timeout=25&offset=${tgOffset}`,
      );
      const j = await r.json();
      if (!j.ok) {
        await sleep(5000);
        continue;
      }
      for (const u of j.result) {
        tgOffset = u.update_id + 1;
        tanganiPesan(u.message);
        tanganiCallback(u.callback_query);
      }
    } catch (e) {
      await sleep(5000);
    }
  }
}

module.exports = { pollTelegram };
