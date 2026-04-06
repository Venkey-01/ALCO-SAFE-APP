import { useState, useEffect } from 'react';
import { ref, onValue } from 'firebase/database';
import { rtdb } from '@/services/firebase';
import { DB_PATHS, MODULE_TIMEOUT_MS } from '@/constants/config';

export interface ModuleData {
  online: boolean;
  ipAddress: string;
  firmwareVersion: string;
  uptime: number;
  lastSeen: number;
  wifiSSID: string;
  wifiSignal: number;
}

export function useModuleStatus() {
  const [module, setModule] = useState<ModuleData | null>(null);
  const [isOnline, setIsOnline] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const moduleRef = ref(rtdb, DB_PATHS.module);
    const unsub = onValue(moduleRef, (snapshot) => {
      const val = snapshot.val();
      if (val) {
        const data: ModuleData = {
          online: val.online ?? false,
          ipAddress: val.ipAddress ?? '—',
          firmwareVersion: val.firmwareVersion ?? '—',
          uptime: val.uptime ?? 0,
          lastSeen: val.lastSeen ?? 0,
          wifiSSID: val.wifiSSID ?? '—',
          wifiSignal: val.wifiSignal ?? -100,
        };
        setModule(data);

        // Derive online status from lastSeen timestamp
        const now = Date.now();
        const lastSeenMs = data.lastSeen > 1e12 ? data.lastSeen : data.lastSeen * 1000;
        setIsOnline(data.online && (now - lastSeenMs) < MODULE_TIMEOUT_MS);
      }
      setLoading(false);
    });

    return () => unsub();
  }, []);

  // Refresh online status periodically
  useEffect(() => {
    const interval = setInterval(() => {
      if (module) {
        const now = Date.now();
        const lastSeenMs = module.lastSeen > 1e12 ? module.lastSeen : module.lastSeen * 1000;
        setIsOnline(module.online && (now - lastSeenMs) < MODULE_TIMEOUT_MS);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [module]);

  // Format uptime to human readable string
  const formatUptime = (seconds: number): string => {
    if (seconds < 60) return `${seconds}s`;
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m`;
  };

  // WiFi signal strength to bars (0-4)
  const getSignalBars = (dbm: number): number => {
    if (dbm >= -50) return 4;
    if (dbm >= -60) return 3;
    if (dbm >= -70) return 2;
    if (dbm >= -80) return 1;
    return 0;
  };

  return {
    module,
    isOnline,
    loading,
    formatUptime,
    getSignalBars,
  };
}
