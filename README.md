# StudyBuddy

Alat bantu belajar berbasis **ESP32** dengan timer Pomodoro, pemantau kondisi ruangan, dasbor web, dan notifikasi **Telegram**.

Alat mengirim datanya lewat MQTT ke server Node.js. Server menyimpannya ke database SQLite, menampilkannya di dasbor web secara langsung, dan mengirim pengingat ke Telegram.

## Fitur

- **Timer Pomodoro**: fase Belajar, Istirahat, dan Siap, bisa dijeda, direset, dan diatur durasinya dari dasbor.
- **Kondisi ruangan**: suhu, kelembapan, dan intensitas cahaya (sensor BH1750), lengkap dengan badge Nyaman / Panas / Gelap, dll.
- **Dasbor live**: data diperbarui otomatis lewat Server-Sent Events, tanpa refresh.
- **Riwayat & grafik**: sesi belajar terakhir, grafik 7 hari, dan pola belajar (jam, suhu, dan cahaya terbaik).
- **Bot Telegram**: perintah `/status`, `/today`, `/history`, plus notifikasi pergantian fase, peringatan ruangan panas, dan alat offline.

## Cara kerja

```
ESP32 --MQTT--> server (Node.js) --SSE--> dasbor di browser
                    |
                    +--> SQLite (studybuddy.db)
                    +--> Telegram
```

Dasbor mengirim perintah (pause, resume, reset, set durasi) ke server lewat `/api/cmd`, lalu server meneruskannya ke alat lewat MQTT.

## Struktur proyek

```
StudyBuddy/
├── server.js              Titik masuk server (hanya merakit modul di src/)
├── src/
│   ├── config.js          Semua konstanta (MQTT, port, Telegram, ambang suhu)
│   ├── database.js        Tabel SQLite dan query
│   ├── state.js           Data terbaru dari alat (dipakai bersama)
│   ├── sse.js             Siaran data live ke browser
│   ├── mqtt-client.js     Terima data alat + pemantau offline
│   ├── notifikasi.js      Notifikasi otomatis ke Telegram
│   ├── telegram/
│   │   ├── api.js         Kirim pesan ke Telegram
│   │   ├── teks.js        Menyusun teks pesan
│   │   └── bot.js         Menerima perintah dan tombol
│   └── routes/
│       ├── perangkat.js   /api/latest, /api/history, /api/cmd, /api/events
│       ├── riwayat.js     /api/sessions
│       ├── grafik.js      /api/daily
│       └── insight.js     /api/insight
└── public/                Dasbor (disajikan oleh server)
    ├── index.html
    ├── css/style.css
    └── js/                Dimuat berurutan oleh index.html (main.js paling akhir)
```

## Kebutuhan

- [Node.js](https://nodejs.org) (disarankan versi LTS)
- Alat StudyBuddy (ESP32) yang mengirim data ke topik MQTT yang sama dengan `src/config.js`
- (Opsional) bot Telegram untuk notifikasi

## Instalasi

```bash
git clone https://github.com/USERNAME/studybuddy.git
cd studybuddy
npm install
```

Salin `.env.example` menjadi `.env`, lalu isi nilainya (lihat bagian Telegram di bawah):

```bash
cp .env.example .env
```

Jalankan server dari folder proyek:

```bash
node server.js
```

Buka dasbor di <http://localhost:3000>. Database `studybuddy.db` dibuat otomatis saat server pertama kali jalan.

## Konfigurasi

Semua pengaturan ada di `src/config.js`:

| Konstanta | Fungsi |
|---|---|
| `MQTT_URL` | Alamat broker MQTT (bawaan: `mqtt://broker.hivemq.com:1883`) |
| `TOPIC_DATA`, `TOPIC_CMD` | Topik data dari alat dan perintah ke alat |
| `PORT` | Port server (bawaan: 3000) |
| `STORE_EVERY_MS` | Seberapa sering data disimpan ke database |
| `ONLINE_GAP_MS` | Jeda data yang membuat alat dianggap offline |
| `SUHU_PANAS`, `PANAS_LAMA_MS`, `PANAS_JEDA_MS` | Aturan peringatan ruangan panas |
| `OFFLINE_NOTIF_MS` | Lama tanpa data sebelum notifikasi offline dikirim |
| `TARGET_MENIT` | Target belajar untuk bar progres |
| `ADA_CAHAYA` | `true` jika sensor cahaya BH1750 aktif |

> **Penting:** `TOPIC_DATA` dan `TOPIC_CMD` bawaannya memakai `kel-anda`. Ganti dengan nama unik milikmu, dan samakan persis dengan kode ESP32. Broker HiveMQ bersifat publik, jadi siapa pun yang memakai topik yang sama akan terbaca datanya.

Pengaturan `ADA_CAHAYA` juga ada di `public/js/config.js` untuk tampilan dasbor. Keduanya harus diset sama.

## Menyiapkan bot Telegram (opsional)

1. Buka [@BotFather](https://t.me/BotFather) di Telegram, kirim `/newbot`, lalu salin token yang diberikan.
2. Kirim satu pesan apa saja ke botmu, lalu cari **chat id** kamu (misalnya lewat [@userinfobot](https://t.me/userinfobot)).
3. Isi `.env`:

   ```
   TELEGRAM_BOT_TOKEN=token_dari_botfather
   TELEGRAM_CHAT_ID=chat_id_kamu
   ```

4. Jalankan ulang server. Bot hanya merespons chat id yang kamu isi.

Perintah yang tersedia: `/status`, `/today`, `/history`, `/start`, `/help`. Tanpa token, server tetap jalan dan fitur Telegram dinonaktifkan.

> Jangan pernah meng-commit file `.env`. Sudah dimasukkan ke `.gitignore`.

## Format data dari alat

Alat mengirim JSON ke `TOPIC_DATA`:

```json
{
  "suhu": 24.5,
  "lembap": 55,
  "cahaya": 400,
  "fase": "BELAJAR",
  "duduk": true,
  "belajar_detik": 760,
  "jalan": true,
  "sisa_detik": 900,
  "durasi_detik": 1500,
  "cfg_belajar_s": 1500,
  "cfg_istirahat_s": 300
}
```

`fase` bernilai `BELAJAR`, `ISTIRAHAT`, atau `SIAP`. Data dengan suhu di luar -20 sampai 60 °C atau kelembapan di luar 0 sampai 100 % ditolak.

Perintah yang dikirim server ke `TOPIC_CMD`: `pause`, `resume`, `reset`, dan `set=<belajar>,<istirahat>` (dalam menit).

## API

| Metode | Alamat | Fungsi |
|---|---|---|
| GET | `/api/latest` | Data terbaru dari alat |
| GET | `/api/history?limit=60` | Pembacaan sensor mentah (maks. 1000) |
| POST | `/api/cmd` | Kirim perintah ke alat |
| GET | `/api/events` | Aliran data live (SSE) |
| GET | `/api/sessions` | 5 sesi belajar terakhir |
| GET | `/api/daily` | Menit belajar per hari selama 7 hari |
| GET | `/api/insight?hari=14` | Pola belajar per jam, suhu, dan cahaya |

## Teknologi

Node.js, Express, MQTT.js, better-sqlite3, dotenv, dan Chart.js (dimuat dari CDN di dasbor).
