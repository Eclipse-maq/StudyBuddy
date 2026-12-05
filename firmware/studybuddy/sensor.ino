// ============================================================
// sensor.ino - Sensor PIR, DHT22, dan cahaya
// ------------------------------------------------------------
// isPresent()   : true kalau ada gerakan dalam ABSENT_MS terakhir ("duduk").
// readSensors() : baca suhu/kelembapan (DHT22) dan cahaya (BH1750 atau LDR),
//                 nilai tidak masuk akal atau melonjak ditolak.
//
// Dipanggil oleh: readSensors() dari setup() dan loop(); isPresent() dari loop(), jaringan.ino, layar.ino
// ============================================================

bool isPresent() {
  return lastMotion != 0 && (millis() - lastMotion) < ABSENT_MS;
}

void readSensors() {
  float t = dht.readTemperature();
  float h = dht.readHumidity();

  // terima hanya nilai masuk akal, dan tolak lonjakan mendadak
  bool okT = !isnan(t) && t > -10 && t < 60 && (suhu == 0 || fabs(t - suhu) < 8);
  bool okH = !isnan(h) && h >= 10 && h <= 100 && (lembap == 0 || fabs(h - lembap) < 25);
  if (okT) suhu = t;
  if (okH) lembap = h;

#if USE_BH1750
  float lux = lightMeter.readLightLevel();
  if (lux >= 0) cahaya = (int)lux;
#else
  cahaya = analogRead(PIN_LDR);
#endif
}
