/* ============================================================
 * config.js - Semua pengaturan server
 * ------------------------------------------------------------
 * MQTT (broker & topik), PORT, interval simpan data, batas offline,
 * pengaturan Telegram (token dari .env), ambang suhu panas, target belajar.
 *
 * Memakai       : process.env (.env sudah dimuat di server.js)
 * Dipakai oleh  : hampir semua file lain
 * ============================================================ */

const MQTT_URL = "mqtt://broker.hivemq.com:1883";
const TOPIC_DATA = "studybuddy/kel-5/data"; // samakan dengan kode ESP32
const TOPIC_CMD = "studybuddy/kel-5/cmd"; // samakan dengan kode ESP32
const PORT = 3000;
const STORE_EVERY_MS = 5000; // data disimpan ke database tiap 5 detik
const ONLINE_GAP_MS = 15000; // jeda lebih dari ini = perangkat dianggap offline

const TG_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "";
const TG_CHAT = process.env.TELEGRAM_CHAT_ID || "";
const SUHU_PANAS = 30; // peringatan jika suhu >= ini (°C)
const PANAS_LAMA_MS = 5 * 60 * 1000; // ...selama minimal 5 menit
const PANAS_JEDA_MS = 60 * 60 * 1000; // jeda antar peringatan panas
const OFFLINE_NOTIF_MS = 60 * 1000; // tanpa data selama ini = kirim notifikasi offline
const TARGET_MENIT = 60; // target belajar untuk bar progres

const ADA_CAHAYA = true; // true jika BH1750 sudah aktif

module.exports = {
  MQTT_URL, TOPIC_DATA, TOPIC_CMD, PORT, STORE_EVERY_MS, ONLINE_GAP_MS,
  TG_TOKEN, TG_CHAT, SUHU_PANAS, PANAS_LAMA_MS, PANAS_JEDA_MS, OFFLINE_NOTIF_MS, TARGET_MENIT, ADA_CAHAYA,
};
