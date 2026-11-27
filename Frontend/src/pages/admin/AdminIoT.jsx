import { Activity, Droplets, Radio, Thermometer } from 'lucide-react';
import useSijanTelemetry from '../../hooks/useSijanTelemetry';

function Metric({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
      <p className="flex items-center gap-1.5 text-xs text-gray-500"><Icon size={14} /> {label}</p>
      <p className="mt-2 text-xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

export default function AdminIoT() {
  const { connected, deviceOnline, lastSeen, data } = useSijanTelemetry();

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Pemantauan IoT SIJAN</h1>
        <p className="mt-1 text-sm text-gray-500">Data langsung ESP32 dan sensor BME280 melalui MQTT.</p>
      </div>

      <section className="max-w-3xl rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-700"><Radio size={19} /></span>
            <div>
              <h2 className="text-sm font-bold text-gray-900">{data?.device || 'esp32-sijan-bme-01'}</h2>
              <p className="text-xs text-gray-500">BME280 • Telemetri MQTT</p>
            </div>
          </div>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${deviceOnline ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>
            {deviceOnline ? 'Daring' : connected ? 'Menunggu data' : 'Broker terputus'}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <Metric icon={Thermometer} label="Suhu" value={data ? `${data.temperature.toFixed(1)} °C` : '--'} />
          <Metric icon={Droplets} label="Kelembapan" value={data ? `${data.humidity.toFixed(1)} %` : '--'} />
          <Metric icon={Activity} label="Tekanan udara" value={data ? `${data.pressure.toFixed(1)} hPa` : '--'} />
        </div>

        <p className="mt-4 border-t border-gray-100 pt-3 text-xs text-gray-500">
          {lastSeen ? `Pembaruan terakhir: ${new Date(lastSeen).toLocaleString('id-ID')}` : 'Belum ada telemetri. Pastikan ESP32 menyala dan terhubung ke WiFi.'}
        </p>
      </section>
    </div>
  );
}
