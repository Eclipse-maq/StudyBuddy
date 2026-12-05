/* ============================================================
 * routes/perangkat.js - API terkait alat
 * ------------------------------------------------------------
 * GET  /api/latest  : data terbaru dari alat.
 * GET  /api/history : riwayat pembacaan sensor mentah.
 * POST /api/cmd     : kirim perintah ke alat lewat MQTT (pause/resume/reset/set).
 * GET  /api/events  : aliran data live (SSE) yang dipakai dasbor.
 *
 * Memakai       : state.js, sse.js, database.js, mqtt-client.js, config.js
 * Dipakai oleh  : server.js
 * ============================================================ */

const state = require("../state");
const { sseClients } = require("../sse");
const { selectHistory } = require("../database");
const { mqttClient } = require("../mqtt-client");
const { TOPIC_CMD } = require("../config");

module.exports = function daftarRutePerangkat(app) {
  app.get("/api/latest", (req, res) => res.json(state.latest));

  app.get("/api/history", (req, res) => {
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 60, 1), 1000);
    res.json(selectHistory.all(limit).reverse());
  });

  app.post("/api/cmd", (req, res) => {
    const body = req.body || {};
    if (body.cmd === "pause" || body.cmd === "resume" || body.cmd === "reset") {
      mqttClient.publish(TOPIC_CMD, body.cmd);
      return res.json({ ok: true });
    }
    if (body.cmd === "set") {
      const s = Number(body.belajar);
      const b = Number(body.istirahat);
      if (
        !Number.isFinite(s) ||
        !Number.isFinite(b) ||
        s < 0.5 ||
        s > 120 ||
        b < 0.5 ||
        b > 60
      ) {
        return res.status(400).json({ error: "durasi di luar batas" });
      }
      mqttClient.publish(TOPIC_CMD, `set=${s},${b}`);
      return res.json({ ok: true });
    }
    res.status(400).json({ error: "perintah tidak dikenal" });
  });

  app.get("/api/events", (req, res) => {
    res.set({
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });
    res.flushHeaders();
    if (state.latest) {
      res.write(
        `data: ${JSON.stringify({ ...state.latest, umur: Date.now() - state.latest.ts })}\n\n`,
      );
    }
    sseClients.add(res);
    req.on("close", () => sseClients.delete(res));
  });
};
