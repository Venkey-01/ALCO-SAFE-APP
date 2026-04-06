import { useState, useEffect } from 'react';
import { ref, onValue } from 'firebase/database';
import { rtdb } from '@/services/firebase';
import { DB_PATHS, DEFAULTS } from '@/constants/config';

export interface SensorData {
  ppm: number;
  status: 'SAFE' | 'ALERT' | 'NO_DRIVER';
  driverPresent: boolean;
  timestamp: number;
}

export interface ConfigData {
  threshold: number;
  buzzerEnabled: boolean;
  notifications: boolean;
  calibrationOffset: number;
}

export function useFirebaseLive() {
  const [sensor, setSensor] = useState<SensorData | null>(null);
  const [config, setConfig] = useState<ConfigData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let sensorLoaded = false;
    let configLoaded = false;

    const checkLoaded = () => {
      if (sensorLoaded && configLoaded) setLoading(false);
    };

    // Listen to sensor data
    const sensorRef = ref(rtdb, DB_PATHS.sensor);
    const unsubSensor = onValue(sensorRef, (snapshot) => {
      const val = snapshot.val();
      if (val) {
        setSensor({
          ppm: val.ppm ?? 0,
          status: val.status ?? 'SAFE',
          driverPresent: val.driverPresent ?? false,
          timestamp: val.timestamp ?? Date.now(),
        });
      }
      sensorLoaded = true;
      checkLoaded();
    }, (err) => {
      setError(err.message);
      sensorLoaded = true;
      checkLoaded();
    });

    // Listen to config data
    const configRef = ref(rtdb, DB_PATHS.config);
    const unsubConfig = onValue(configRef, (snapshot) => {
      const val = snapshot.val();
      if (val) {
        setConfig({
          threshold: val.threshold ?? DEFAULTS.threshold,
          buzzerEnabled: val.buzzerEnabled ?? DEFAULTS.buzzerEnabled,
          notifications: val.notifications ?? DEFAULTS.notifications,
          calibrationOffset: val.calibrationOffset ?? DEFAULTS.calibrationOffset,
        });
      } else {
        setConfig({
          threshold: DEFAULTS.threshold,
          buzzerEnabled: DEFAULTS.buzzerEnabled,
          notifications: DEFAULTS.notifications,
          calibrationOffset: DEFAULTS.calibrationOffset,
        });
      }
      configLoaded = true;
      checkLoaded();
    }, (err) => {
      setError(err.message);
      configLoaded = true;
      checkLoaded();
    });

    return () => {
      unsubSensor();
      unsubConfig();
    };
  }, []);

  return { sensor, config, loading, error };
}
