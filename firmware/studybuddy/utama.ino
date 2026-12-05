// ============================================================
// utama.ino - Titik mulai: setup() dan loop()
// ------------------------------------------------------------
// setup() : jalan sekali - siapkan memori, pin, sensor, OLED, WiFi, MQTT.
// loop()  : jalan terus - urutannya:
//   1. hitung selisih waktu, baca 3 tombol (start/reset/mode)
//   2. baca PIR, lalu jalankan timer (belajar hanya jalan kalau ada orang)
//   3. matikan buzzer kalau waktunya habis
//   4. tiap 2 dtk baca sensor, tiap 250 ms gambar layar, tiap 2 dtk kirim data
//   5. netLoop() menjaga WiFi & MQTT
//
// Dipanggil oleh: Arduino (otomatis)
// ============================================================

void setup() {
  Serial.begin(115200);

  prefs.begin("studybuddy", false);
  studyMs = prefs.getULong("study", studyMs);
  breakMs = prefs.getULong("break", breakMs);
  if (studyMs < 30000UL || studyMs > 7200000UL) studyMs = 25UL * 60 * 1000;
  if (breakMs < 30000UL || breakMs > 3600000UL) breakMs = 5UL * 60 * 1000;

  pinMode(PIN_PIR, INPUT);
  pinMode(PIN_BUZZER, OUTPUT);
  digitalWrite(PIN_BUZZER, LOW);
  pinMode(PIN_BTN_START, INPUT_PULLUP);
  pinMode(PIN_BTN_RESET, INPUT_PULLUP);
  pinMode(PIN_BTN_MODE, INPUT_PULLUP);

  Wire.begin(21, 22);

#if USE_BH1750
  if (!lightMeter.begin()) Serial.println("BH1750 tidak ditemukan");
#endif

  dht.begin();
  if (!display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    Serial.println("OLED tidak ditemukan");
  }
  display.clearDisplay();
  display.setTextSize(2);
  display.setTextColor(SSD1306_WHITE);
  display.setCursor(10, 24);
  display.print("StudyBuddy");
  display.display();
  delay(1000);

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  mqtt.setServer(MQTT_HOST, MQTT_PORT);
  mqtt.setBufferSize(512);
  mqtt.setCallback(onMessage);

  readSensors();
  lastTick = millis();
}

void loop() {
  unsigned long now = millis();
  unsigned long dt = now - lastTick;
  lastTick = now;

  if (pressed(btnStart)) toggleRun();
  if (pressed(btnReset)) resetAll();
  if (pressed(btnMode))  page = (page + 1) % 2;

  if (digitalRead(PIN_PIR) == HIGH) lastMotion = now;

  if (running) {
    if (phase == STUDY) {
      if (isPresent()) {
        elapsed += dt;
        totalStudy += dt;
      }
      if (elapsed >= studyMs) {
        phase = BREAK;
        elapsed = 0;
        beep(1000);
      }
    } else if (phase == BREAK) {
      elapsed += dt;
      if (elapsed >= breakMs) {
        phase = STUDY;
        elapsed = 0;
        beep(300);
      }
    }
  }

  if (beepUntil && now >= beepUntil) {
    digitalWrite(PIN_BUZZER, LOW);
    beepUntil = 0;
  }

  if (now - tSensor > 2000)  { tSensor = now;  readSensors(); }
  if (now - tDisplay > 250)  { tDisplay = now; drawDisplay(); }
  if (now - tPublish > 2000) { tPublish = now; publishData(); }

  netLoop();
}
