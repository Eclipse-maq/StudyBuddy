// ============================================================
// perintah.ino - Perintah dari web/server lewat MQTT
// ------------------------------------------------------------
// onMessage() menerima teks dari TOPIC_CMD: "toggle", "reset", atau "set=belajar,istirahat".
// Perhatikan: alat TIDAK mengenal "pause" / "resume".
//
// Dipanggil oleh: library PubSubClient (didaftarkan di setup(): mqtt.setCallback)
// ============================================================

void onMessage(char* topic, byte* payload, unsigned int len) {
  String msg;
  for (unsigned int i = 0; i < len; i++) msg += (char)payload[i];
  msg.trim();
  msg.toLowerCase();
  if (msg == "toggle") toggleRun();
  else if (msg == "reset") resetAll();
  else if (msg.startsWith("set=")) {
    int c = msg.indexOf(',');
    if (c > 4) {
      float a = msg.substring(4, c).toFloat();
      float b = msg.substring(c + 1).toFloat();
      saveConfig(a, b);
    }
  }
}
