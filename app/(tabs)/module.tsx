import { useState } from 'react';
import { View, Text, ScrollView, Pressable, TextInput } from '@/tw';
import { ActivityIndicator, Alert, Switch } from 'react-native';
import { useModuleStatus } from '@/hooks/useModuleStatus';
import { useFirebaseLive } from '@/hooks/useFirebaseLive';
import { useCommands } from '@/hooks/useCommands';
import { Colors } from '@/constants/colors';
import { THRESHOLD_MIN, THRESHOLD_MAX, THRESHOLD_STEP } from '@/constants/config';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useEffect } from 'react';

type RelayMode = 'AUTO' | 'FORCE_LOCK' | 'FORCE_UNLOCK';

export default function ModuleManager() {
  const { module, isOnline, loading, formatUptime, getSignalBars } = useModuleStatus();
  const { sensor, config } = useFirebaseLive();
  const { setRelayOverride, testBuzzer, restartModule, updateConfig, updateWiFi } = useCommands();

  // Local state
  const [relayMode, setRelayMode] = useState<RelayMode>('AUTO');
  const [restarting, setRestarting] = useState(false);
  const [showWifiConfig, setShowWifiConfig] = useState(false);
  const [wifiSSID, setWifiSSID] = useState('');
  const [wifiPass, setWifiPass] = useState('');
  const [showPass, setShowPass] = useState(false);

  // Pulse for online dot
  const pulse = useSharedValue(1);
  useEffect(() => {
    if (isOnline) {
      pulse.value = withRepeat(
        withSequence(
          withTiming(1.4, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
    } else {
      pulse.value = 1;
    }
  }, [isOnline]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  // Sync relay mode from Firebase commands
  // (We manage it locally after user taps)

  const handleRelayChange = (mode: RelayMode) => {
    if (mode === 'AUTO') {
      setRelayMode(mode);
      setRelayOverride(mode);
      return;
    }
    Alert.alert(
      `Activate ${mode === 'FORCE_LOCK' ? 'Force Lock' : 'Force Unlock'}?`,
      mode === 'FORCE_LOCK'
        ? 'Engine will be permanently locked regardless of alcohol readings.'
        : 'Engine will be permanently unlocked regardless of alcohol readings. Use with caution.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          style: mode === 'FORCE_LOCK' ? 'destructive' : 'default',
          onPress: () => {
            setRelayMode(mode);
            setRelayOverride(mode);
          },
        },
      ]
    );
  };

  const handleBuzzerTest = async () => {
    await testBuzzer();
    Alert.alert('✅ Buzzer Test', 'Buzzer test command sent to module.');
  };

  const handleRestart = () => {
    Alert.alert(
      'Restart Module',
      'This will restart the ESP32 module. Engine will be briefly uncontrolled during restart (~10 seconds).',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restart',
          style: 'destructive',
          onPress: async () => {
            setRestarting(true);
            await restartModule();
            setTimeout(() => setRestarting(false), 12000);
          },
        },
      ]
    );
  };

  const handleCalibrate = () => {
    Alert.alert(
      'Calibrate Sensor',
      'Set the current reading as zero baseline. Run this in a fresh-air environment only.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Calibrate',
          onPress: async () => {
            await updateConfig({ calibrationOffset: sensor?.ppm ?? 0 });
            Alert.alert('✅ Calibrated', `Baseline set to ${sensor?.ppm ?? 0} ppm.`);
          },
        },
      ]
    );
  };

  const handleSaveWifi = async () => {
    if (!wifiSSID.trim()) {
      Alert.alert('Error', 'Please enter a WiFi SSID.');
      return;
    }
    Alert.alert(
      'Update WiFi',
      'Module will disconnect and reconnect after saving. A restart is required.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Save & Restart',
          onPress: async () => {
            await updateWiFi(wifiSSID, wifiPass);
            setShowWifiConfig(false);
            setWifiSSID('');
            setWifiPass('');
            // Auto-restart
            setRestarting(true);
            await restartModule();
            setTimeout(() => setRestarting(false), 12000);
          },
        },
      ]
    );
  };

  const getSignalIcon = (bars: number) => {
    const levels = ['▂', '▂▄', '▂▄▆', '▂▄▆█'];
    return levels[Math.min(bars, 3)] || '▂';
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={Colors.accent} />
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.background }}
      contentContainerStyle={{ padding: 20, paddingBottom: 60 }}
    >
      <Text style={{ color: Colors.textPrimary, fontSize: 26, fontWeight: '800', marginBottom: 20 }}>
        Module Manager
      </Text>

      {/* ═══ A. Module Status ═══ */}
      <View className="glass shadow-premium" style={{
        borderRadius: 24,
        padding: 24,
        borderWidth: 1,
        borderColor: isOnline ? Colors.safe : Colors.alert,
        marginBottom: 24,
      }}>
        {/* Online/Offline pill */}
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
          <Animated.View style={[{
            width: 12,
            height: 12,
            borderRadius: 6,
            backgroundColor: isOnline ? Colors.safe : Colors.alert,
            marginRight: 12,
            shadowColor: isOnline ? Colors.safe : Colors.alert,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.8,
            shadowRadius: 6,
          }, pulseStyle]} />
          <View style={{
            backgroundColor: isOnline ? Colors.safeBg : Colors.alertBg,
            paddingHorizontal: 14,
            paddingVertical: 5,
            borderRadius: 20,
          }}>
            <Text style={{
              color: isOnline ? Colors.safe : Colors.alert,
              fontSize: 12,
              fontWeight: '800',
              letterSpacing: 0.5,
            }}>
              {isOnline ? 'SYSTEM CONNECTED' : 'SYSTEM DISCONNECTED'}
            </Text>
          </View>
        </View>

        {restarting && (
          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: Colors.warningBg,
            padding: 14,
            borderRadius: 16,
            marginBottom: 16,
            borderWidth: 1,
            borderColor: Colors.warning,
          }}>
            <ActivityIndicator size="small" color={Colors.warning} />
            <Text style={{ color: Colors.warning, marginLeft: 12, fontSize: 13, fontWeight: '700' }}>
              REBOOTING CORE...
            </Text>
          </View>
        )}

        {/* Info grid */}
        <View style={{ gap: 14 }}>
          <InfoRow label="Access Protocol" value="Encrypted (AES)" />
          <InfoRow label="Node Endpoint" value={module?.ipAddress ?? '—'} />
          <InfoRow label="Network Node" value={`${module?.wifiSSID ?? '—'}  ${getSignalIcon(getSignalBars(module?.wifiSignal ?? -100))}`} />
          <InfoRow label="RF Intensity" value={`${module?.wifiSignal ?? '—'} dBm`} />
          <InfoRow label="Core Uptime" value={formatUptime(module?.uptime ?? 0)} />
          <InfoRow label="Last Telemetry" value={module?.lastSeen ? new Date(module.lastSeen).toLocaleTimeString() : '—'} />
        </View>
      </View>

      {/* ═══ B. Relay Control ═══ */}
      <SectionTitle title="Relay Control" />
      <View style={{
        backgroundColor: Colors.cardSurface,
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: Colors.cardBorder,
        marginBottom: 20,
      }}>
        {relayMode !== 'AUTO' && (
          <View style={{
            backgroundColor: Colors.warningBg,
            padding: 12,
            borderRadius: 12,
            marginBottom: 16,
          }}>
            <Text style={{ color: Colors.warning, fontSize: 13, fontWeight: '600' }}>
              ⚠️ Manual override is active
            </Text>
          </View>
        )}

        <View style={{ flexDirection: 'row', gap: 8 }}>
          {(['AUTO', 'FORCE_LOCK', 'FORCE_UNLOCK'] as RelayMode[]).map((mode) => {
            const isActive = relayMode === mode;
            const colors: Record<RelayMode, string> = {
              AUTO: Colors.safe,
              FORCE_LOCK: Colors.alert,
              FORCE_UNLOCK: Colors.warning,
            };
            const labels: Record<RelayMode, string> = {
              AUTO: '🟢 AUTO',
              FORCE_LOCK: '🔒 LOCK',
              FORCE_UNLOCK: '🔓 UNLOCK',
            };
            return (
              <Pressable
                key={mode}
                onPress={() => handleRelayChange(mode)}
                style={{
                  flex: 1,
                  backgroundColor: isActive ? colors[mode] : Colors.inputBg,
                  paddingVertical: 14,
                  borderRadius: 12,
                  alignItems: 'center',
                }}
              >
                <Text style={{
                  color: isActive ? '#000' : Colors.textSecondary,
                  fontSize: 13,
                  fontWeight: '700',
                }}>
                  {labels[mode]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* ═══ C. Buzzer Control ═══ */}
      <SectionTitle title="Buzzer Control" />
      <View style={{
        backgroundColor: Colors.cardSurface,
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: Colors.cardBorder,
        marginBottom: 20,
      }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={{ fontSize: 20, marginRight: 12 }}>🔊</Text>
            <Text style={{ color: Colors.textPrimary, fontSize: 16, fontWeight: '500' }}>Buzzer Enabled</Text>
          </View>
          <Switch
            value={config?.buzzerEnabled ?? true}
            onValueChange={(val) => { updateConfig({ buzzerEnabled: val }); }}
            trackColor={{ false: Colors.inputBg, true: Colors.accent }}
            thumbColor={Colors.textPrimary}
          />
        </View>
        <Pressable
          onPress={handleBuzzerTest}
          style={{
            backgroundColor: Colors.accentDim,
            paddingVertical: 14,
            borderRadius: 12,
            alignItems: 'center',
          }}
        >
          <Text style={{ color: Colors.accent, fontSize: 15, fontWeight: '700' }}>🔔 Test Buzzer</Text>
        </Pressable>
      </View>

      {/* ═══ D. Sensor Calibration ═══ */}
      <SectionTitle title="Sensor Calibration" />
      <View style={{
        backgroundColor: Colors.cardSurface,
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: Colors.cardBorder,
        marginBottom: 20,
      }}>
        <View style={{ alignItems: 'center', marginBottom: 16 }}>
          <Text style={{ color: Colors.textSecondary, fontSize: 12, fontWeight: '600', textTransform: 'uppercase', marginBottom: 8 }}>
            Current Raw Value
          </Text>
          <Text style={{
            color: Colors.textPrimary,
            fontSize: 42,
            fontWeight: '800',
            fontVariant: ['tabular-nums'],
          }}>
            {sensor?.ppm ?? '—'}
          </Text>
          <Text style={{ color: Colors.textSecondary, fontSize: 14 }}>ppm</Text>
        </View>

        <Pressable
          onPress={handleCalibrate}
          style={{
            backgroundColor: Colors.accentDim,
            paddingVertical: 14,
            borderRadius: 12,
            alignItems: 'center',
            marginBottom: 8,
          }}
        >
          <Text style={{ color: Colors.accent, fontSize: 15, fontWeight: '700' }}>⚗️ Calibrate Baseline</Text>
        </Pressable>
        <Text style={{ color: Colors.textMuted, fontSize: 12, textAlign: 'center' }}>
          Run calibration in a fresh-air environment
        </Text>
      </View>

      {/* ═══ E. Remote Restart ═══ */}
      <SectionTitle title="Device Control" />
      <View style={{
        backgroundColor: Colors.cardSurface,
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: Colors.cardBorder,
        marginBottom: 20,
      }}>
        <Pressable
          onPress={handleRestart}
          disabled={restarting}
          style={{
            borderWidth: 2,
            borderColor: Colors.alert,
            paddingVertical: 14,
            borderRadius: 12,
            alignItems: 'center',
            opacity: restarting ? 0.5 : 1,
          }}
        >
          <Text style={{ color: Colors.alert, fontSize: 15, fontWeight: '700' }}>
            {restarting ? '⏳ Restarting...' : '🔄 Restart Module'}
          </Text>
        </Pressable>
        <Text style={{ color: Colors.textMuted, fontSize: 12, textAlign: 'center', marginTop: 8 }}>
          Engine will be briefly uncontrolled during restart
        </Text>
      </View>

      {/* ═══ F. WiFi Configuration ═══ */}
      <Pressable
        onPress={() => setShowWifiConfig(!showWifiConfig)}
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 12,
        }}
      >
        <Text style={{ color: Colors.textSecondary, fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1 }}>
          Advanced — WiFi Config
        </Text>
        <Text style={{ color: Colors.textSecondary, fontSize: 16 }}>{showWifiConfig ? '▾' : '▸'}</Text>
      </Pressable>

      {showWifiConfig && (
        <View style={{
          backgroundColor: Colors.cardSurface,
          borderRadius: 16,
          padding: 20,
          borderWidth: 1,
          borderColor: Colors.cardBorder,
          marginBottom: 20,
        }}>
          <View style={{
            backgroundColor: Colors.warningBg,
            padding: 12,
            borderRadius: 12,
            marginBottom: 16,
          }}>
            <Text style={{ color: Colors.warning, fontSize: 12, fontWeight: '600' }}>
              ⚠️ Module will disconnect and reconnect after saving
            </Text>
          </View>

          <Text style={{ color: Colors.textSecondary, fontSize: 12, marginBottom: 6 }}>Current: {module?.wifiSSID ?? '—'}</Text>

          <TextInput
            style={{
              backgroundColor: Colors.inputBg,
              color: Colors.textPrimary,
              padding: 14,
              borderRadius: 12,
              fontSize: 16,
              marginBottom: 12,
            }}
            placeholder="New SSID"
            placeholderTextColor={Colors.textMuted}
            value={wifiSSID}
            onChangeText={setWifiSSID}
          />

          <View style={{ position: 'relative', marginBottom: 16 }}>
            <TextInput
              style={{
                backgroundColor: Colors.inputBg,
                color: Colors.textPrimary,
                padding: 14,
                paddingRight: 50,
                borderRadius: 12,
                fontSize: 16,
              }}
              placeholder="New Password"
              placeholderTextColor={Colors.textMuted}
              secureTextEntry={!showPass}
              value={wifiPass}
              onChangeText={setWifiPass}
            />
            <Pressable
              onPress={() => setShowPass(!showPass)}
              style={{ position: 'absolute', right: 14, top: 14 }}
            >
              <Text style={{ color: Colors.textSecondary, fontSize: 14 }}>{showPass ? '🙈' : '👁️'}</Text>
            </Pressable>
          </View>

          <Pressable
            onPress={handleSaveWifi}
            style={{
              backgroundColor: Colors.accent,
              paddingVertical: 14,
              borderRadius: 12,
              alignItems: 'center',
            }}
          >
            <Text style={{ color: Colors.textPrimary, fontSize: 15, fontWeight: '700' }}>Save & Restart</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}

// ── Helper Components ──

function SectionTitle({ title }: { title: string }) {
  return (
    <Text style={{
      color: Colors.textSecondary,
      fontSize: 12,
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: 1,
      marginBottom: 12,
    }}>
      {title}
    </Text>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
      <Text style={{ color: Colors.textSecondary, fontSize: 14 }}>{label}</Text>
      <Text style={{ color: Colors.textPrimary, fontSize: 14, fontWeight: '600', fontVariant: ['tabular-nums'] }}>
        {value}
      </Text>
    </View>
  );
}
