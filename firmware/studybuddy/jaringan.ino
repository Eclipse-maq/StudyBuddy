// ============================================================
// jaringan.ino - WiFi, MQTT, dan pengiriman data
// ------------------------------------------------------------
// netLoop()     : jaga koneksi WiFi & MQTT (coba ulang otomatis), jalankan mqtt.loop().
// publishData() : kirim JSON (suhu, lembap, cahaya, fase, duduk, sisa waktu, dll)
//                 ke TOPIC_DATA. Format ini dibaca server (src/mqtt-client.js).
//
// Dipanggil oleh: loop() di utama.ino
// ============================================================

void netLoop() {
  if (WiFi.status() != WL_CONNECTED) {
    if (millis() - tWifiTry > 10000) {
      tWifiTry = millis();
      Serial.println("WiFi belum tersambung, mencoba lagi...");
      WiFi.reconnect();
    }
    return;
  }
  if (!mqtt.connected()) {
    if (millis() - tMqttTry > 5000) {
      tMqttTry = millis();
      String id = "studybuddy-" + String((uint32_t)esp_random(), HEX);
      if (mqtt.connect(id.c_str())) {
        mqtt.subscribe(TOPIC_CMD);
        Serial.println("MQTT tersambung");
      } else {
        Serial.print("MQTT gagal, kode: ");
        Serial.println(mqtt.state());
      }
    }
    return;
  }
  mqtt.loop();
}

void publishData() {
  if (!mqtt.connected()) return;
  unsigned long target = (phase == BREAK) ? breakMs : studyMs;
  unsigned long sisa = (elapsed >= target) ? 0 : (target - elapsed) / 1000;
  char buf[380];
  snprintf(buf, sizeof(buf),
           "{\"suhu\":%.1f,\"lembap\":%.1f,\"cahaya\":%d,\"fase\":\"%s\",\"duduk\":%d,"
           "\"belajar_detik\":%lu,\"jalan\":%d,\"sisa_detik\":%lu,\"durasi_detik\":%lu,"
           "\"cfg_belajar_s\":%lu,\"cfg_istirahat_s\":%lu}",
           suhu, lembap, cahaya, phaseName(), isPresent() ? 1 : 0,
           totalStudy / 1000, running ? 1 : 0, sisa, target / 1000,
           studyMs / 1000, breakMs / 1000);
  mqtt.publish(TOPIC_DATA, buf);
}
