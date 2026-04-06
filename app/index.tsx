import { useState, useCallback, useEffect } from 'react';
import { View, Text, Pressable } from '@/tw';
import { Alert, Vibration } from 'react-native';
import { useRouter } from 'expo-router';
import { usePin } from '@/hooks/usePin';
import { Colors } from '@/constants/colors';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  withSpring,
} from 'react-native-reanimated';

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];

export default function PinScreen() {
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [isSettingPin, setIsSettingPin] = useState(false);
  const [step, setStep] = useState<'enter' | 'confirm'>('enter');
  const [errorMsg, setErrorMsg] = useState('');

  const { isFirstLaunch, loading, verifyPin, setPin: savePin } = usePin();
  const router = useRouter();

  // Shake animation
  const shakeX = useSharedValue(0);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  const triggerShake = () => {
    shakeX.value = withSequence(
      withTiming(-12, { duration: 50 }),
      withTiming(12, { duration: 50 }),
      withTiming(-12, { duration: 50 }),
      withTiming(12, { duration: 50 }),
      withTiming(0, { duration: 50 })
    );
  };

  useEffect(() => {
    if (isFirstLaunch === true) {
      setIsSettingPin(true);
      setStep('enter');
    }
  }, [isFirstLaunch]);

  const handleDigit = useCallback(async (digit: string) => {
    if (digit === '') return;

    Vibration.vibrate(10);

    if (digit === '⌫') {
      if (isSettingPin && step === 'confirm') {
        setConfirmPin((p) => p.slice(0, -1));
      } else {
        setPin((p) => p.slice(0, -1));
      }
      setErrorMsg('');
      return;
    }

    if (isSettingPin) {
      if (step === 'enter') {
        const newPin = pin + digit;
        setPin(newPin);
        if (newPin.length === 4) {
          setStep('confirm');
          // Important: We keep 'pin' as the target to match, and confirmPin for the second entry.
          setConfirmPin('');
          Vibration.vibrate(20);
        }
      } else {
        const newConfirm = confirmPin + digit;
        setConfirmPin(newConfirm);
        if (newConfirm.length === 4) {
          if (newConfirm === pin) {
            const saved = await savePin(pin);
            if (saved) {
              Vibration.vibrate([0, 10, 50, 10]);
              router.replace('/(tabs)');
            } else {
              Alert.alert('Error', 'Failed to save PIN. Please try again.');
              setPin('');
              setConfirmPin('');
              setStep('enter');
            }
          } else {
            triggerShake();
            Vibration.vibrate(200);
            setErrorMsg('PINs do not match. Try again.');
            // Reset to start over
            setTimeout(() => {
              setConfirmPin('');
              setPin('');
              setStep('enter');
              setErrorMsg('');
            }, 1000);
          }
        }
      }
    } else {
      const newPin = pin + digit;
      setPin(newPin);
      if (newPin.length === 4) {
        const valid = await verifyPin(newPin);
        if (valid) {
          Vibration.vibrate([0, 10, 50, 10]);
          router.replace('/(tabs)');
        } else {
          triggerShake();
          Vibration.vibrate(200);
          setErrorMsg('Incorrect PIN');
          setPin('');
        }
      }
    }
  }, [pin, confirmPin, isSettingPin, step, verifyPin, savePin, router]);

  const currentInput = isSettingPin && step === 'confirm' ? confirmPin : pin;
  const title = isSettingPin
    ? step === 'enter' ? 'Initialize Security' : 'Confirm Security PIN'
    : 'System Locked';
  const subtitle = isSettingPin
    ? step === 'enter' ? 'Create a 4-digit PIN for this device' : 'Re-enter to verify'
    : 'Enter your 4-digit PIN to unlock';

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: Colors.textSecondary, fontSize: 16 }}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background, paddingTop: 80, alignItems: 'center' }}>
      {/* Title */}
      <Text style={{ color: Colors.textPrimary, fontSize: 28, fontWeight: '700', marginBottom: 8 }}>
        {title}
      </Text>
      <Text style={{ color: Colors.textSecondary, fontSize: 14, marginBottom: 40 }}>
        {subtitle}
      </Text>

      {/* PIN Dots */}
      <Animated.View style={[{ flexDirection: 'row', gap: 16, marginBottom: 16 }, animatedStyle]}>
        {[0, 1, 2, 3].map((i) => (
          <View
            key={i}
            style={{
              width: 20,
              height: 20,
              borderRadius: 10,
              backgroundColor: i < currentInput.length ? Colors.accent : 'transparent',
              borderWidth: 2,
              borderColor: i < currentInput.length ? Colors.accent : Colors.textSecondary,
            }}
          />
        ))}
      </Animated.View>

      {/* Error Message */}
      <View style={{ height: 24, marginBottom: 24 }}>
        {errorMsg ? (
          <Text style={{ color: Colors.alert, fontSize: 14 }}>{errorMsg}</Text>
        ) : null}
      </View>

      {/* Digit Pad */}
      <View style={{ width: 280 }}>
        {[0, 1, 2, 3].map((row) => (
          <View key={row} style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 16 }}>
            {DIGITS.slice(row * 3, row * 3 + 3).map((digit, col) => {
              if (digit === '') {
                return <View key={`empty-${col}`} style={{ width: 76, height: 76, margin: 6 }} />;
              }
              return (
                <Pressable
                  key={digit}
                  onPress={() => handleDigit(digit)}
                  style={{
                    width: 76,
                    height: 76,
                    borderRadius: 38,
                    backgroundColor: Colors.cardSurface,
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: 6,
                    borderWidth: 1,
                    borderColor: Colors.cardBorder,
                  }}
                >
                  <Text style={{
                    color: Colors.textPrimary,
                    fontSize: digit === '⌫' ? 22 : 28,
                    fontWeight: '600',
                  }}>
                    {digit}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      {/* App branding */}
      <View style={{ position: 'absolute', bottom: 40, alignItems: 'center' }}>
        <Text style={{ color: Colors.textMuted, fontSize: 12 }}>AlcoSafe v1.0.0</Text>
      </View>
    </View>
  );
}
