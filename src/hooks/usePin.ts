import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULTS } from '@/constants/config';

const PIN_KEY = '@alcosafe_pin';
const PIN_SET_KEY = '@alcosafe_pin_set';

export function usePin() {
  const [isFirstLaunch, setIsFirstLaunch] = useState<boolean | null>(null);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkFirstLaunch();
  }, []);

  const checkFirstLaunch = async () => {
    try {
      const pinSet = await AsyncStorage.getItem(PIN_SET_KEY);
      setIsFirstLaunch(pinSet === null);
    } catch {
      setIsFirstLaunch(true);
    } finally {
      setLoading(false);
    }
  };

  const setPin = useCallback(async (pin: string): Promise<boolean> => {
    try {
      await AsyncStorage.setItem(PIN_KEY, pin);
      await AsyncStorage.setItem(PIN_SET_KEY, 'true');
      setIsFirstLaunch(false);
      return true;
    } catch {
      return false;
    }
  }, []);

  const verifyPin = useCallback(async (pin: string): Promise<boolean> => {
    try {
      const storedPin = await AsyncStorage.getItem(PIN_KEY);
      // If no PIN set yet, accept the default
      if (storedPin === null) {
        return pin === DEFAULTS.pin;
      }
      return storedPin === pin;
    } catch {
      return false;
    }
  }, []);

  const changePin = useCallback(async (currentPin: string, newPin: string): Promise<{ success: boolean; error?: string }> => {
    const isValid = await verifyPin(currentPin);
    if (!isValid) {
      return { success: false, error: 'Current PIN is incorrect' };
    }
    const result = await setPin(newPin);
    return { success: result, error: result ? undefined : 'Failed to save PIN' };
  }, [verifyPin, setPin]);

  const unlock = useCallback(() => {
    setIsUnlocked(true);
  }, []);

  const lock = useCallback(() => {
    setIsUnlocked(false);
  }, []);

  return {
    isFirstLaunch,
    isUnlocked,
    loading,
    setPin,
    verifyPin,
    changePin,
    unlock,
    lock,
  };
}
