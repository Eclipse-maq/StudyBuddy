// StudyBuddy - ESP32
//
// Folder ini berisi beberapa tab (.ino). Arduino menggabungkannya jadi SATU program,
// jadi variabel global di file ini bisa dipakai di semua tab.
//
//   studybuddy.ino   (file ini) include, pengaturan, pin, objek, variabel global
//   utama.ino        setup() dan loop()  <- mulai baca dari sini untuk alurnya
//   tombol.ino       pressed()
//   buzzer.ino       beep()
//   sensor.ino       isPresent(), readSensors()
//   timer.ino        phaseName(), toggleRun(), resetAll(), saveConfig()
//   perintah.ino     onMessage()  (perintah dari web lewat MQTT)
//   jaringan.ino     netLoop(), publishData()
//   layar.ino        drawDisplay()  (OLED)
//   secrets.h        WIFI_SSID dan WIFI_PASS (salin dari secrets.example.h)

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <DHT.h>
#include <WiFi.h>
#include <PubSubClient.h>
#include <Preferences.h>


// ===== PENGATURAN (ubah bagian ini) =====
#include "secrets.h"   // berisi WIFI_SSID dan WIFI_PASS (tidak ikut ke GitHub)

// Harus SAMA PERSIS dengan di server.js
const char* TOPIC_DATA = "studybuddy/kel-5/data";
const char* TOPIC_CMD  = "studybuddy/kel-5/cmd";

#define USE_BH1750 true   // ubah ke true kalau BH1750 sudah terbaca

const char* MQTT_HOST = "broker.hivemq.com";
const int   MQTT_PORT = 1883;

#if USE_BH1750
  #include <BH1750.h>
  BH1750 lightMeter;
#endif

const unsigned long ABSENT_MS = 60000UL;   // tanpa gerakan selama ini = meja kosong

// Durasi timer (bisa diubah dari web, tersimpan di memori alat)
unsigned long studyMs = 25UL * 60 * 1000;
unsigned long breakMs = 5UL * 60 * 1000;
Preferences prefs;

// ===== PIN =====
#define PIN_DHT    4
#define PIN_LDR    34
#define PIN_PIR    27
#define PIN_BUZZER 25
#define PIN_BTN_START 32
#define PIN_BTN_RESET 33
#define PIN_BTN_MODE  14

Adafruit_SSD1306 display(128, 64, &Wire, -1);
DHT dht(PIN_DHT, DHT22);
WiFiClient wifiClient;
PubSubClient mqtt(wifiClient);

enum Phase { IDLE, STUDY, BREAK };
Phase phase = IDLE;
bool running = false;
unsigned long elapsed = 0;
unsigned long totalStudy = 0;
unsigned long lastTick = 0;
unsigned long lastMotion = 0;
unsigned long beepUntil = 0;
int page = 0;

float suhu = 0, lembap = 0;
int cahaya = 0;

unsigned long tSensor = 0, tDisplay = 0, tPublish = 0, tMqttTry = 0, tWifiTry = 0;

struct Button {
  uint8_t pin;
  bool lastState;
  unsigned long lastChange;
};
Button btnStart = {PIN_BTN_START, HIGH, 0};
Button btnReset = {PIN_BTN_RESET, HIGH, 0};
Button btnMode  = {PIN_BTN_MODE,  HIGH, 0};
