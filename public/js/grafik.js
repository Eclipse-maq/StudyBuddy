/* ============================================================
 * grafik.js - Grafik penggunaan 7 hari terakhir
 * ------------------------------------------------------------
 * sumbu       : konfigurasi sumbu x/y yang dipakai bersama grafik pola (pola.js).
 * chart       : objek Chart.js untuk #chart.
 * muatHarian(): ambil /api/daily lalu isi data grafik.
 *
 * Memakai    : Chart.js (CDN), utils.js ($)
 * Dipakai oleh: pola.js (sumbu), main.js (muatHarian)
 * ============================================================ */

const sumbu = {
  x: { grid: { display: false }, ticks: { color: '#9A9CC4', maxRotation: 0, autoSkip: true, maxTicksLimit: 12 } },
  y: { beginAtZero: true, grid: { color: '#2F2F5A' }, ticks: { color: '#9A9CC4' } },
};
const chart = new Chart($('chart'), {
  type: 'bar',
  data: { labels: [], datasets: [{ data: [], backgroundColor: '#8B7CF6', borderRadius: 6, maxBarThickness: 34 }] },
  options: { maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => c.parsed.y + ' menit' } } },
    scales: sumbu },
});

async function muatHarian() {
  try {
    const data = await (await fetch('/api/daily')).json();
    chart.data.labels = data.map((d) => d.label);
    chart.data.datasets[0].data = data.map((d) => d.menit);
    chart.update();
  } catch (e) {}
}
