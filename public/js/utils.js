/* ============================================================
 * utils.js - Fungsi bantu umum
 * ------------------------------------------------------------
 * $(id)         : singkatan document.getElementById.
 * el(tag,cls,t) : buat elemen DOM dengan class & teks.
 * pad(n)        : angka jadi 2 digit ("5" -> "05").
 * hms(d)        : detik -> "JJ:MM:DD".
 * fmtDur(detik) : detik -> "25 mnt" / "1 j 5 mnt".
 *
 * Memakai    : -
 * Dipakai oleh: hampir semua file lain
 * ============================================================ */

const $ = (id) => document.getElementById(id);

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}
const pad = (n) => String(n).padStart(2, '0');
function hms(d) {
  d = Math.max(0, Math.floor(d));
  return pad(Math.floor(d / 3600)) + ':' + pad(Math.floor((d % 3600) / 60)) + ':' + pad(d % 60);
}
function fmtDur(detik) {
  const m = Math.round(detik / 60);
  return m < 60 ? m + ' mnt' : Math.floor(m / 60) + ' j ' + (m % 60) + ' mnt';
}
