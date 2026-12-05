/* ============================================================
 * mqtt-client.js - Penerima data dari alat (ESP32) lewat MQTT
 * ------------------------------------------------------------
 * Alur tiap data masuk: validasi -> simpan ke database (tiap STORE_EVERY_MS) ->
 * isi state.latest -> broadcast ke browser -> cekNotifikasi (Telegram).
 * Di sini juga ada pemantau: kalau alat berhenti kirim data > OFFLINE_NOTIF_MS,
 * kirim notifikasi "offline" (dan "online kembali" saat data masuk lagi).
 * mqttClient diekspor agar /api/cmd bisa mengirim perintah ke alat.
 *
 * Memakai       : config.js, database.js, state.js, sse.js, notifikasi.js, telegram/api.js
 * Dipakai oleh  : routes/perangkat.js, server.js
 * ============================================================ */

const mqtt = require("mqtt");
const { MQTT_URL, TOPIC_DATA, STORE_EVERY_MS, ONLINE_GAP_MS, OFFLINE_NOTIF_MS } = require("./config");
const { insertReading } = require("./database");
const state = require("./state");
const { broadcast } = require("./sse");
const { cekNotifikasi } = require("./notifikasi");
const { kirimTelegram } = require("./telegram/api");

let lastStore = 0;
let onlineSince = 0;
let offlineNotified = false;

// perangkat berhenti mengirim data
setInterval(() => {
  if (
    state.lastSeen &&
    !offlineNotified &&
    Date.now() - state.lastSeen > OFFLINE_NOTIF_MS
  ) {
    offlineNotified = true;
    kirimTelegram(
      "📴 <b>Perangkat offline</b>\n\nAlat berhenti mengirim data. Cek daya dan WiFi alat.",
    );
  }
}, 10000);

const mqttClient = mqtt.connect(MQTT_URL);

mqttClient.on("connect", () => {
  console.log("MQTT tersambung");
  mqttClient.subscribe(TOPIC_DATA);
});
mqttClient.on("error", (e) => console.error("MQTT error:", e.message));

mqttClient.on("message", (topic, payload) => {
  try {
    const d = JSON.parse(payload.toString());
    const now = Date.now();
    const row = {
      ts: now,
      suhu: Number(d.suhu),
      lembap: Number(d.lembap),
      cahaya: Number(d.cahaya),
      fase: String(d.fase || ""),
      duduk: d.duduk ? 1 : 0,
      belajar_detik: Number(d.belajar_detik) || 0,
    };
    if (![row.suhu, row.lembap, row.cahaya].every(Number.isFinite)) return;
    if (row.suhu < -20 || row.suhu > 60 || row.lembap < 0 || row.lembap > 100)
      return;

    // data sebelumnya hanya dipakai kalau datanya masih berkesinambungan
    const prev = state.latest && now - state.lastSeen <= ONLINE_GAP_MS ? state.latest : null;

    if (!onlineSince || now - state.lastSeen > ONLINE_GAP_MS) onlineSince = now;
    state.lastSeen = now;

    if (offlineNotified) {
      offlineNotified = false;
      kirimTelegram(
        "✅ <b>Perangkat online kembali</b>\n\nStudyBuddy sudah terhubung lagi.",
      );
    }

    if (now - lastStore >= STORE_EVERY_MS) {
      insertReading.run(row);
      lastStore = now;
    }

    state.latest = {
      ...row,
      jalan: d.jalan ? 1 : 0,
      sisa_detik: Number(d.sisa_detik) || 0,
      durasi_detik: Number(d.durasi_detik) || 0,
      cfg_belajar_s: Number(d.cfg_belajar_s) || 0,
      cfg_istirahat_s: Number(d.cfg_istirahat_s) || 0,
      online_detik: (now - onlineSince) / 1000,
    };
    broadcast(state.latest);
    cekNotifikasi(prev, state.latest, now);
  } catch (e) {
    console.error("Data tidak valid:", e.message);
  }
});

module.exports = { mqttClient };
