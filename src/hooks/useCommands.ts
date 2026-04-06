import { useCallback } from 'react';
import { ref, set, update } from 'firebase/database';
import { rtdb } from '@/services/firebase';
import { DB_PATHS } from '@/constants/config';

type RelayMode = 'AUTO' | 'FORCE_LOCK' | 'FORCE_UNLOCK';

export function useCommands() {
  const setRelayOverride = useCallback(async (mode: RelayMode) => {
    try {
      const cmdRef = ref(rtdb, `${DB_PATHS.commands}/relayOverride`);
      await set(cmdRef, mode);
      return true;
    } catch (err) {
      console.error('Failed to set relay override:', err);
      return false;
    }
  }, []);

  const testBuzzer = useCallback(async () => {
    try {
      const cmdRef = ref(rtdb, `${DB_PATHS.commands}/buzzerTest`);
      await set(cmdRef, true);
      return true;
    } catch (err) {
      console.error('Failed to test buzzer:', err);
      return false;
    }
  }, []);

  const restartModule = useCallback(async () => {
    try {
      const cmdRef = ref(rtdb, `${DB_PATHS.commands}/restart`);
      await set(cmdRef, true);
      return true;
    } catch (err) {
      console.error('Failed to restart module:', err);
      return false;
    }
  }, []);

  const updateConfig = useCallback(async (updates: Record<string, any>) => {
    try {
      const configRef = ref(rtdb, DB_PATHS.config);
      await update(configRef, updates);
      return true;
    } catch (err) {
      console.error('Failed to update config:', err);
      return false;
    }
  }, []);

  const updateWiFi = useCallback(async (ssid: string, password: string) => {
    try {
      const configRef = ref(rtdb, DB_PATHS.config);
      await update(configRef, { wifiSSID: ssid, wifiPassword: password });
      return true;
    } catch (err) {
      console.error('Failed to update WiFi config:', err);
      return false;
    }
  }, []);

  return {
    setRelayOverride,
    testBuzzer,
    restartModule,
    updateConfig,
    updateWiFi,
  };
}
