// ============================================================
// buzzer.ino - Bunyi buzzer
// ------------------------------------------------------------
// beep(ms) : bunyikan buzzer; loop() yang mematikannya setelah ms habis (beepUntil).
//
// Dipanggil oleh: saveConfig() di timer.ino, loop() di utama.ino
// ============================================================

void beep(unsigned long ms) {
  digitalWrite(PIN_BUZZER, HIGH);
  beepUntil = millis() + ms;
}
