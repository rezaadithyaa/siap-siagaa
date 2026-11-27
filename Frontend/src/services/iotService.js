import { API_URL } from '../config';

export async function getSijanTelemetry() {
  const response = await fetch(`${API_URL}/iot/sijan`, { cache: 'no-store' });
  if (!response.ok) throw new Error('Gagal mengambil data sensor SIJAN');
  return response.json();
}
