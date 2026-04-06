import { useState, useEffect, useCallback } from 'react';
import { ref, onValue, remove, push, serverTimestamp } from 'firebase/database';
import { rtdb } from '@/services/firebase';
import { DB_PATHS } from '@/constants/config';

export interface AlertItem {
  id: string;
  ppm: number;
  timestamp: number;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
}

export function useAlerts() {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const alertsRef = ref(rtdb, DB_PATHS.alerts);
    const unsub = onValue(alertsRef, (snapshot) => {
      const val = snapshot.val();
      if (val) {
        const items: AlertItem[] = Object.entries(val).map(([id, data]: [string, any]) => ({
          id,
          ppm: data.ppm ?? 0,
          timestamp: data.timestamp ?? 0,
          severity: data.severity ?? 'LOW',
        }));
        // Sort newest first
        items.sort((a, b) => b.timestamp - a.timestamp);
        setAlerts(items);
      } else {
        setAlerts([]);
      }
      setLoading(false);
    });

    return () => unsub();
  }, []);

  const clearAlerts = useCallback(async () => {
    try {
      const alertsRef = ref(rtdb, DB_PATHS.alerts);
      await remove(alertsRef);
      return true;
    } catch (err) {
      console.error('Failed to clear alerts:', err);
      return false;
    }
  }, []);

  const addTestAlert = useCallback(async () => {
    try {
      const alertsRef = ref(rtdb, DB_PATHS.alerts);
      await push(alertsRef, {
        ppm: 550 + Math.floor(Math.random() * 200),
        timestamp: Date.now(),
        severity: 'HIGH',
      });
      return true;
    } catch (err) {
      console.error('Failed to add test alert:', err);
      return false;
    }
  }, []);

  return { alerts, loading, clearAlerts, addTestAlert };
}
