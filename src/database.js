/* ============================================================
 * database.js - Database SQLite (studybuddy.db)
 * ------------------------------------------------------------
 * Membuat tabel readings dan menyiapkan query:
 * insertReading (simpan), selectHistory, selectSince, selectTodayRows (baca).
 *
 * Memakai       : better-sqlite3
 * Dipakai oleh  : mqtt-client.js, telegram/teks.js, routes/*
 * ============================================================ */

const Database = require("better-sqlite3");

const db = new Database("studybuddy.db");
db.exec(`
  CREATE TABLE IF NOT EXISTS readings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ts INTEGER NOT NULL,
    suhu REAL,
    lembap REAL,
    cahaya INTEGER,
    fase TEXT,
    duduk INTEGER,
    belajar_detik INTEGER
  )
`);
const insertReading = db.prepare(`
  INSERT INTO readings (ts, suhu, lembap, cahaya, fase, duduk, belajar_detik)
  VALUES (@ts, @suhu, @lembap, @cahaya, @fase, @duduk, @belajar_detik)
`);
const selectHistory = db.prepare(
  "SELECT * FROM readings ORDER BY ts DESC LIMIT ?",
);
const selectSince = db.prepare(
  "SELECT ts, suhu, cahaya, fase, belajar_detik FROM readings WHERE ts >= ? ORDER BY ts ASC",
);
const selectTodayRows = db.prepare(`
  SELECT *
  FROM readings
  WHERE ts >= ?
  ORDER BY ts ASC
`);

module.exports = { db, insertReading, selectHistory, selectSince, selectTodayRows };
