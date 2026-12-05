/* ============================================================
 * riwayat.js - Daftar riwayat sesi belajar
 * ------------------------------------------------------------
 * durasi(detik) : detik -> "30 dtk" / "25 mnt".
 * muatSesi()    : ambil /api/sessions lalu tampilkan ke #sesiList.
 *
 * Memakai    : utils.js ($, el)
 * Dipakai oleh: main.js (muatSemua)
 * ============================================================ */

function durasi(detik) { return detik < 60 ? detik + ' dtk' : Math.round(detik / 60) + ' mnt'; }

async function muatSesi() {
  try {
    const data = await (await fetch('/api/sessions')).json();
    const box = $('sesiList');
    box.textContent = '';
    if (!data.length) {
      box.append(el('div', 'empty', 'Belum ada sesi. Tekan Mulai untuk memulai sesi pertamamu.'));
      return;
    }
    data.forEach((s) => {
      const t = new Date(s.start);
      const row = el('div', 'sesi');
      row.append(
        el('span', 'w', t.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) + ', ' +
          t.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })),
        el('span', 'badge ' + (s.fase === 'BELAJAR' ? 'ok' : 'warn'), s.fase === 'BELAJAR' ? 'Belajar' : 'Istirahat'),
        el('span', 'd', durasi(s.detik))
      );
      box.append(row);
    });
  } catch (e) {}
}
