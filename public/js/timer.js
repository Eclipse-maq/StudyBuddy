/* ============================================================
 * timer.js - Tampilan timer Pomodoro & status koneksi
 * ------------------------------------------------------------
 * statusTimer(d) : ubah data alat jadi status (idle/study/break) beserta teksnya.
 * mmss(s)        : detik -> "MM:DD".
 * render()       : gambar ulang timer, cincin progres, status online/offline.
 *                  dipanggil tiap 1 detik (setInterval di bawah) dan tiap data baru masuk.
 *
 * Memakai    : state.js (cur, seenAt, CIRC), utils.js (pad, hms, $)
 * Dipakai oleh: realtime.js (tampilkan)
 * ============================================================ */

function statusTimer(d) {
  if (!d.jalan && d.fase === 'SIAP')
    return { key: 'idle', chip: 'Siap', title: 'Siap dimulai', info: 'Tekan Mulai di alat atau di sini.' };
  if (!d.jalan)
    return { key: 'idle', chip: 'Jeda', title: 'Timer dijeda', info: 'Tekan Mulai untuk melanjutkan.' };
  if (d.fase === 'ISTIRAHAT')
    return { key: 'break', chip: 'Istirahat', title: 'Waktunya istirahat', info: 'Berdiri dan regangkan badan. Timer lanjut otomatis setelah istirahat.' };
  if (d.duduk)
    return { key: 'study', chip: 'Belajar', title: 'Sedang belajar', info: 'Timer berjalan otomatis saat terdeteksi duduk.' };
  return { key: 'idle', chip: 'Belajar', title: 'Menunggu kamu duduk', info: 'Meja kosong. Timer berhenti sampai sensor mendeteksi gerakan.' };
}

function mmss(s) { return pad(Math.floor(s / 60)) + ':' + pad(s % 60); }

function render() {
  if (!cur) return;
  const umur = Math.round((Date.now() - seenAt) / 1000);
  const online = umur < 10;
  const onl = cur.online_detik + (online ? (Date.now() - seenAt) / 1000 : 0);
  $('conn').className = 'pill ' + (online ? 'on' : 'off');
  $('connText').textContent = online ? 'Online ' + hms(onl) : 'Offline, data terakhir ' + umur + ' detik lalu';
  $('chipLive').textContent = online ? 'Live' : 'Offline';
  $('chipLive').className = 'chip' + (online ? ' live' : '');

  const st = statusTimer(cur);
  $('timer').dataset.phase = st.key;
  $('chipFase').textContent = 'Sesi: ' + st.chip;
  $('actTitle').textContent = st.title;
  $('actInfo').textContent = st.info;
  $('actDot').className = 'dot ' + (st.key === 'idle' ? '' : st.key);
  $('btnToggle').textContent = cur.jalan ? 'Jeda' : 'Mulai';

  const ticking = online && cur.jalan && (cur.fase === 'ISTIRAHAT' || (cur.fase === 'BELAJAR' && cur.duduk));
  const lewat = ticking ? (Date.now() - seenAt) / 1000 : 0;
  const sisa = Math.max(0, Math.round(cur.sisa_detik - lewat));
  $('sisa').textContent = mmss(sisa);
  const frac = cur.durasi_detik > 0 ? 1 - sisa / cur.durasi_detik : 0;
  $('ringFill').style.strokeDashoffset = CIRC * (1 - Math.max(0, Math.min(1, frac)));
}
setInterval(render, 1000);
