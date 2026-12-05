// ============================================================
// timer.ino - Logika timer Pomodoro
// ------------------------------------------------------------
// phaseName() : nama fase (BELAJAR / ISTIRAHAT / SIAP).
// toggleRun()  : mulai/jeda timer.
// resetAll()   : kembali ke awal (fase SIAP, semua hitungan 0).
// saveConfig() : simpan durasi belajar & istirahat (menit) ke memori alat.
// (Hitungan waktu berjalannya ada di loop(), utama.ino.)
//
// Dipanggil oleh: toggleRun/resetAll: tombol di loop() dan onMessage(); saveConfig: onMessage()
// ============================================================

const char* phaseName() {
  if (phase == STUDY) return "BELAJAR";
  if (phase == BREAK) return "ISTIRAHAT";
  return "SIAP";
}

void toggleRun() {
  running = !running;
  if (running && phase == IDLE) { phase = STUDY; elapsed = 0; }
  tPublish = 0;
}

void resetAll() {
  running = false;
  phase = IDLE;
  elapsed = 0;
  totalStudy = 0;
  tPublish = 0;
}

void saveConfig(float studyMin, float breakMin) {
  if (studyMin < 0.5f) studyMin = 0.5f;
  if (studyMin > 120.0f) studyMin = 120.0f;
  if (breakMin < 0.5f) breakMin = 0.5f;
  if (breakMin > 60.0f) breakMin = 60.0f;
  studyMs = (unsigned long)(studyMin * 60000.0f);
  breakMs = (unsigned long)(breakMin * 60000.0f);
  prefs.putULong("study", studyMs);
  prefs.putULong("break", breakMs);
  tPublish = 0;
  beep(100);
}
