const mqtt = require('mqtt');

const brokerUrl = process.env.SIJAN_MQTT_URL;
const telemetryTopic = process.env.SIJAN_MQTT_TELEMETRY_TOPIC || 'sijan/bme280/telemetry';
const staleAfterMs = Number(process.env.SIJAN_MQTT_STALE_AFTER_MS) || 15000;

let client;
let latest = null;

function startSijanMqtt() {
  if (process.env.SIJAN_MQTT_ENABLED !== 'true' || !brokerUrl) {
    console.log('[SIJAN MQTT] Belum aktif. Atur SIJAN_MQTT_ENABLED=true dan SIJAN_MQTT_URL ke broker private.');
    return;
  }

  client = mqtt.connect(brokerUrl, {
    clientId: `siapsiaga-web-${Math.random().toString(16).slice(2, 10)}`,
    username: process.env.SIJAN_MQTT_USERNAME || undefined,
    password: process.env.SIJAN_MQTT_PASSWORD || undefined,
    clean: true,
    connectTimeout: 10000,
    reconnectPeriod: 5000,
  });

  client.on('connect', () => {
    console.log(`[SIJAN MQTT] Terhubung ke ${brokerUrl}`);
    client.subscribe(telemetryTopic, { qos: 0 }, (error) => {
      if (error) console.error('[SIJAN MQTT] Gagal subscribe:', error.message);
      else console.log(`[SIJAN MQTT] Mendengarkan topic ${telemetryTopic}`);
    });
  });

  client.on('message', (topic, payload) => {
    if (topic !== telemetryTopic) return;

    try {
      const data = JSON.parse(payload.toString());
      const temperature = Number(data.temperature);
      const humidity = Number(data.humidity);
      const pressure = Number(data.pressure);

      if (![temperature, humidity, pressure].every(Number.isFinite)) {
        console.warn('[SIJAN MQTT] Telemetri diabaikan: nilai sensor tidak valid');
        return;
      }

      latest = {
        device: String(data.device || 'esp32-sijan-bme-01'),
        temperature,
        humidity,
        pressure,
        receivedAt: new Date().toISOString(),
      };
    } catch (error) {
      console.warn('[SIJAN MQTT] Payload JSON tidak valid:', error.message);
    }
  });

  client.on('error', (error) => {
    console.error('[SIJAN MQTT] Koneksi error:', error.message);
  });
}

function getSijanTelemetry() {
  const ageMs = latest ? Date.now() - Date.parse(latest.receivedAt) : null;
  return {
    connected: Boolean(client?.connected),
    deviceOnline: ageMs !== null && ageMs <= staleAfterMs,
    lastSeen: latest?.receivedAt || null,
    data: latest,
  };
}

module.exports = { startSijanMqtt, getSijanTelemetry };
