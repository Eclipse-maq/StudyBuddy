/* ============================================================
 * kontrol.js - Tombol & pengaturan yang mengirim perintah ke alat
 * ------------------------------------------------------------
 * toast(msg) : tampilkan notifikasi kecil di bawah layar.
 * kirim(body,label) : POST ke /api/cmd (toggle / reset / set).
 * Tombol Mulai/Jeda, Reset, dan Simpan pengaturan dipasang di sini.
 *
 * Memakai    : state.js (cur, dirty), utils.js ($)
 * Dipakai oleh: dijalankan sendiri lewat event listener
 * ============================================================ */

let toastTimer;
function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2500);
}

async function kirim(body, label) {
  try {
    const r = await fetch('/api/cmd', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!r.ok) throw new Error();
    toast('Perintah terkirim: ' + label);
    return true;
  } catch (e) {
    toast('Gagal mengirim. Pastikan server.js masih berjalan.');
    return false;
  }
}
$('btnToggle').addEventListener('click', () => kirim({ cmd: 'toggle' }, cur && cur.jalan ? 'Jeda' : 'Mulai'));
$('btnReset').addEventListener('click', () => kirim({ cmd: 'reset' }, 'Reset'));

['inBelajar', 'inIstirahat'].forEach((id) => $(id).addEventListener('input', () => { dirty = true; }));
$('btnSimpan').addEventListener('click', async () => {
  const s = parseFloat($('inBelajar').value);
  const b = parseFloat($('inIstirahat').value);
  if (!(s >= 0.5 && s <= 120) || !(b >= 0.5 && b <= 60)) {
    toast('Belajar 0,5 sampai 120 menit, istirahat 0,5 sampai 60 menit.');
    return;
  }
  if (await kirim({ cmd: 'set', belajar: s, istirahat: b }, 'pengaturan timer')) dirty = false;
});
