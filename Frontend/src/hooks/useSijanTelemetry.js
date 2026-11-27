import { useEffect, useState } from 'react';
import { getSijanTelemetry } from '../services/iotService';

const initialState = { connected: false, deviceOnline: false, lastSeen: null, data: null };

export default function useSijanTelemetry() {
  const [telemetry, setTelemetry] = useState(initialState);

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const result = await getSijanTelemetry();
        if (active) setTelemetry(result);
      } catch {
        if (active) setTelemetry((current) => ({ ...current, connected: false, deviceOnline: false }));
      }
    };

    refresh();
    const timer = window.setInterval(refresh, 3000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  return telemetry;
}
