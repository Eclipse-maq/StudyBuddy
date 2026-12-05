/* ============================================================
 * pola.js - Pola belajar (teks ringkasan + grafik per jam/suhu/cahaya)
 * ------------------------------------------------------------
 * maxIdx(arr)  : cari indeks nilai terbesar.
 * teksPola()   : tulis ringkasan pola (jam, suhu, cahaya terbaik).
 * gambarPola() : gambar grafik sesuai tab aktif (polaTab).
 * muatPola()   : ambil /api/insight, lalu panggil teksPola() & gambarPola().
 * Klik tab (Per jam / Suhu / Cahaya) mengganti polaTab lalu menggambar ulang.
 *
 * Memakai    : config.js, state.js, utils.js, grafik.js (sumbu)
 * Dipakai oleh: main.js (muatSemua)
 * ============================================================ */

if (ADA_CAHAYA) $('tabCahaya').hidden = false;

const chartPola = new Chart($('chartPola'), {
  type: 'bar',
  data: { labels: [], datasets: [{ data: [], backgroundColor: '#8B7CF6', borderRadius: 6, maxBarThickness: 28 }] },
  options: { maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => c.parsed.y + ' menit' } } },
    scales: sumbu },
});

function maxIdx(arr) {
  let bi = 0;
  arr.forEach((v, i) => { if (v > arr[bi]) bi = i; });
  return bi;
}

function teksPola() {
  const box = $('polaTeks');
  box.textContent = '';
  const baris = (label, nilai) => {
    const r = el('div', 'pt');
    r.append(el('span', '', label), el('b', '', nilai));
    box.append(r);
  };
  if (!pola || pola.totalMenit < 5) {
    box.append(el('div', 'empty', 'Belum cukup data. Pakai alat untuk beberapa sesi belajar, lalu jam dan kondisi ruangan terbaikmu muncul di sini.'));
    return;
  }
  const j = maxIdx(pola.perJam);
  baris('Paling banyak belajar', 'jam ' + pad(j) + '.00 sampai ' + pad((j + 1) % 24) + '.00 (' + Math.round(pola.perJam[j]) + ' menit)');
  const s = maxIdx(pola.suhu.menit);
  baris('Suhu saat paling sering belajar', pola.suhu.label[s] + ' °C (' + Math.round(pola.suhu.menit[s]) + ' menit)');
  if (ADA_CAHAYA) {
    const c = maxIdx(pola.cahaya.menit);
    baris('Cahaya saat paling sering belajar', pola.cahaya.label[c] + (CAHAYA_LUX ? ' lux' : '') + ' (' + Math.round(pola.cahaya.menit[c]) + ' menit)');
  }
  baris('Total belajar tercatat', Math.round(pola.totalMenit) + ' menit dalam ' + pola.hari + ' hari');
}

function gambarPola() {
  if (!pola) return;
  let labels, data, hint;
  if (polaTab === 'jam') {
    labels = pola.perJam.map((_, i) => pad(i));
    data = pola.perJam;
    hint = 'Menit belajar menurut jam dalam sehari (00 sampai 23).';
  } else if (polaTab === 'suhu') {
    labels = pola.suhu.label;
    data = pola.suhu.menit;
    hint = 'Menit belajar menurut suhu ruangan (°C).';
  } else {
    labels = pola.cahaya.label;
    data = pola.cahaya.menit;
    hint = 'Menit belajar menurut cahaya ruangan' + (CAHAYA_LUX ? ' (lux).' : '.');
  }
  chartPola.data.labels = labels;
  chartPola.data.datasets[0].data = data;
  chartPola.update();
  $('polaHint').textContent = hint;
}

document.querySelectorAll('.tab').forEach((b) => {
  b.addEventListener('click', () => {
    polaTab = b.dataset.t;
    document.querySelectorAll('.tab').forEach((t) => t.setAttribute('aria-pressed', t === b));
    gambarPola();
  });
});

async function muatPola() {
  try {
    pola = await (await fetch('/api/insight?hari=14')).json();
    $('onlineHariIni').textContent = fmtDur(pola.onlineHariIni);
    $('belajarHariIni').textContent = Math.round(pola.belajarHariIni) + ' menit';
    teksPola();
    gambarPola();
  } catch (e) {}
}
