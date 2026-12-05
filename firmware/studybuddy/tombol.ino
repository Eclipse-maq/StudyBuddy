// ============================================================
// tombol.ino - Pembacaan tombol fisik
// ------------------------------------------------------------
// pressed(b) : true sekali saat tombol ditekan (sudah ada anti-bouncing 50 ms).
//
// Dipanggil oleh: loop() di utama.ino (btnStart, btnReset, btnMode)
// ============================================================

bool pressed(Button &b) {
  bool s = digitalRead(b.pin);
  unsigned long now = millis();
  if (s != b.lastState && now - b.lastChange > 50) {
    b.lastChange = now;
    b.lastState = s;
    if (s == LOW) return true;
  }
  return false;
}
