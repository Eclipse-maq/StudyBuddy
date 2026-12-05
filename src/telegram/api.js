/* ============================================================
 * telegram/api.js - Kirim pesan ke Telegram
 * ------------------------------------------------------------
 * TOMBOL               : tombol inline (Hari Ini, Riwayat, Status).
 * kirimTelegram(t, b)  : kirim pesan ke chat kamu.
 * jawabCallback(id, t) : balas klik tombol.
 * setTelegramCommands(): daftarkan menu perintah bot.
 *
 * Memakai       : config.js (TG_TOKEN, TG_CHAT)
 * Dipakai oleh  : telegram/bot.js, notifikasi.js, mqtt-client.js, server.js
 * ============================================================ */

const { TG_TOKEN, TG_CHAT } = require("../config");

const TOMBOL = {
  inline_keyboard: [
    [
      { text: "📊 Hari Ini", callback_data: "today" },
      { text: "📚 Riwayat", callback_data: "history" },
    ],
    [{ text: "📈 Status", callback_data: "status" }],
  ],
};

async function kirimTelegram(teks, tombol = false) {
  if (!TG_TOKEN || !TG_CHAT) return;
  try {
    const r = await fetch(
      `https://api.telegram.org/bot${TG_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: TG_CHAT,
          text: teks,
          parse_mode: "HTML",
          ...(tombol ? { reply_markup: TOMBOL } : {}),
        }),
      },
    );
    if (!r.ok) console.error("Telegram gagal, kode:", r.status);
  } catch (e) {
    console.error("Telegram error:", e.message);
  }
}

async function jawabCallback(id, teks) {
  try {
    await fetch(`https://api.telegram.org/bot${TG_TOKEN}/answerCallbackQuery`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ callback_query_id: id, text: teks || "" }),
    });
  } catch (e) {}
}

async function setTelegramCommands() {
  if (!TG_TOKEN) return;

  try {
    await fetch(`https://api.telegram.org/bot${TG_TOKEN}/setMyCommands`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        commands: [
          {
            command: "start",
            description: "Menu utama",
          },
          {
            command: "help",
            description: "Bantuan",
          },
          {
            command: "status",
            description: "Status perangkat",
          },
        ],
      }),
    });
  } catch (e) {
    console.error(e);
  }
}

module.exports = { kirimTelegram, jawabCallback, setTelegramCommands };
