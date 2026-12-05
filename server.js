require("dotenv").config();
const express = require("express");
const path = require("path");

const { PORT } = require("./src/config");
require("./src/mqtt-client"); // menyalakan koneksi MQTT & pemantau offline
const { setTelegramCommands } = require("./src/telegram/api");
const { pollTelegram } = require("./src/telegram/bot");

// ---------- Web server ----------
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

require("./src/routes/perangkat")(app);
require("./src/routes/riwayat")(app);
require("./src/routes/grafik")(app);
require("./src/routes/insight")(app);

app.listen(PORT, () => console.log(`Dashboard: http://localhost:${PORT}`));
setTelegramCommands();
pollTelegram();
