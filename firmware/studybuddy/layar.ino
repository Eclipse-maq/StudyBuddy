// ============================================================
// layar.ino - Tampilan OLED
// ------------------------------------------------------------
// drawDisplay() : halaman 0 = timer; halaman 1 = suhu, lembap, cahaya, total belajar, status online.
// Ganti halaman dengan tombol MODE.
//
// Dipanggil oleh: loop() di utama.ino
// ============================================================

void drawDisplay() {
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);

  if (page == 0) {
    display.setTextSize(1);
    display.setCursor(0, 0);
    display.print(phaseName());
    display.print(running ? "  [JALAN]" : "  [JEDA]");

    unsigned long target = (phase == BREAK) ? breakMs : studyMs;
    unsigned long sisa = (elapsed >= target) ? 0 : (target - elapsed) / 1000;
    char tm[8];
    snprintf(tm, sizeof(tm), "%02lu:%02lu", sisa / 60, sisa % 60);
    display.setTextSize(3);
    display.setCursor(8, 20);
    display.print(tm);

    display.setTextSize(1);
    display.setCursor(0, 54);
    display.print(isPresent() ? "Duduk: YA" : "Duduk: TIDAK");
  } else {
    display.setTextSize(1);
    display.setCursor(0, 0);  display.print("Suhu   : "); display.print(suhu, 1); display.print(" C");
    display.setCursor(0, 14); display.print("Lembap : "); display.print(lembap, 0); display.print(" %");
    display.setCursor(0, 28); display.print("Cahaya : "); display.print(cahaya);
    display.print(USE_BH1750 ? " lux" : "");
    display.setCursor(0, 42); display.print("Belajar: "); display.print(totalStudy / 60000); display.print(" mnt");
    display.setCursor(0, 56); display.print(mqtt.connected() ? "Online" : "Offline");
  }
  display.display();
}
