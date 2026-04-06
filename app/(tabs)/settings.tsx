import { useState } from 'react';
import { View, Text, ScrollView, Pressable, TextInput } from '@/tw';
import { Alert, Switch } from 'react-native';
import { useFirebaseLive } from '@/hooks/useFirebaseLive';
import { useCommands } from '@/hooks/useCommands';
import { useAlerts } from '@/hooks/useAlerts';
import { usePin } from '@/hooks/usePin';
import { Colors } from '@/constants/colors';
import { THRESHOLD_MIN, THRESHOLD_MAX, THRESHOLD_STEP } from '@/constants/config';

export default function Settings() {
  const { config } = useFirebaseLive();
  const { updateConfig } = useCommands();
  const { clearAlerts, addTestAlert } = useAlerts();
  const { changePin } = usePin();

  // PIN change state
  const [showPinChange, setShowPinChange] = useState(false);
  const [currentPinInput, setCurrentPinInput] = useState('');
  const [newPinInput, setNewPinInput] = useState('');

  // Local threshold for slider
  const [localThreshold, setLocalThreshold] = useState<number | null>(null);
  const threshold = localThreshold ?? config?.threshold ?? 400;

  const handleThresholdChange = async (value: number) => {
    setLocalThreshold(value);
    await updateConfig({ threshold: value });
  };

  const handleToggleBuzzer = async (val: boolean) => {
    await updateConfig({ buzzerEnabled: val });
  };

  const handleToggleNotifications = async (val: boolean) => {
    await updateConfig({ notifications: val });
  };

  const handlePinChange = async () => {
    if (currentPinInput.length !== 4 || newPinInput.length !== 4) {
      Alert.alert('Invalid PIN', 'PIN must be exactly 4 digits.');
      return;
    }
    const result = await changePin(currentPinInput, newPinInput);
    if (result.success) {
      Alert.alert('Success', 'PIN has been changed.');
      setShowPinChange(false);
      setCurrentPinInput('');
      setNewPinInput('');
    } else {
      Alert.alert('Error', result.error ?? 'Failed to change PIN.');
    }
  };

  const handleTestAlert = () => {
    Alert.alert('Send Test Alert', 'This will create a test detection event.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Send',
        onPress: async () => {
          await addTestAlert();
          Alert.alert('✅ Done', 'Test alert has been logged.');
        },
      },
    ]);
  };

  const handleClearHistory = () => {
    Alert.alert('Clear All History', 'Delete all alert records? This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear All',
        style: 'destructive',
        onPress: async () => {
          await clearAlerts();
          Alert.alert('✅ Done', 'All alerts cleared.');
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.background }}
      contentContainerStyle={{ padding: 20, paddingBottom: 60 }}
    >
      <Text style={{ color: Colors.textPrimary, fontSize: 26, fontWeight: '800', marginBottom: 24 }}>Settings</Text>

      {/* ── Threshold ── */}
      <Text style={{ color: Colors.textSecondary, fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>
        Detection Threshold
      </Text>
      <View style={{
        backgroundColor: Colors.cardSurface,
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: Colors.cardBorder,
        marginBottom: 24,
      }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <Text style={{ color: Colors.textPrimary, fontSize: 16, fontWeight: '600' }}>Alcohol Threshold</Text>
          <Text style={{ color: Colors.accent, fontSize: 20, fontWeight: '800', fontVariant: ['tabular-nums'] }}>
            {threshold} ppm
          </Text>
        </View>
        {/* Simple threshold buttons */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Pressable
            onPress={() => handleThresholdChange(Math.max(THRESHOLD_MIN, threshold - THRESHOLD_STEP))}
            style={{
              backgroundColor: Colors.inputBg,
              width: 44,
              height: 44,
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: Colors.textPrimary, fontSize: 22, fontWeight: '700' }}>−</Text>
          </Pressable>

          {/* Visual bar */}
          <View style={{ flex: 1, marginHorizontal: 16, height: 6, backgroundColor: Colors.inputBg, borderRadius: 3, overflow: 'hidden' }}>
            <View style={{
              width: `${((threshold - THRESHOLD_MIN) / (THRESHOLD_MAX - THRESHOLD_MIN)) * 100}%`,
              height: '100%',
              backgroundColor: Colors.accent,
              borderRadius: 3,
            }} />
          </View>

          <Pressable
            onPress={() => handleThresholdChange(Math.min(THRESHOLD_MAX, threshold + THRESHOLD_STEP))}
            style={{
              backgroundColor: Colors.inputBg,
              width: 44,
              height: 44,
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: Colors.textPrimary, fontSize: 22, fontWeight: '700' }}>+</Text>
          </Pressable>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
          <Text style={{ color: Colors.textMuted, fontSize: 11 }}>{THRESHOLD_MIN}</Text>
          <Text style={{ color: Colors.textMuted, fontSize: 11 }}>{THRESHOLD_MAX}</Text>
        </View>
      </View>

      {/* ── Toggles ── */}
      <Text style={{ color: Colors.textSecondary, fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>
        Preferences
      </Text>
      <View style={{
        backgroundColor: Colors.cardSurface,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: Colors.cardBorder,
        marginBottom: 24,
        overflow: 'hidden',
      }}>
        {/* Notifications */}
        <View style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: 16,
          borderBottomWidth: 1,
          borderBottomColor: Colors.cardBorder,
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={{ fontSize: 20, marginRight: 12 }}>🔔</Text>
            <Text style={{ color: Colors.textPrimary, fontSize: 16, fontWeight: '500' }}>Push Notifications</Text>
          </View>
          <Switch
            value={config?.notifications ?? true}
            onValueChange={handleToggleNotifications}
            trackColor={{ false: Colors.inputBg, true: Colors.accent }}
            thumbColor={Colors.textPrimary}
          />
        </View>

        {/* Buzzer */}
        <View style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: 16,
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={{ fontSize: 20, marginRight: 12 }}>🔊</Text>
            <Text style={{ color: Colors.textPrimary, fontSize: 16, fontWeight: '500' }}>Buzzer Enabled</Text>
          </View>
          <Switch
            value={config?.buzzerEnabled ?? true}
            onValueChange={handleToggleBuzzer}
            trackColor={{ false: Colors.inputBg, true: Colors.accent }}
            thumbColor={Colors.textPrimary}
          />
        </View>
      </View>

      {/* ── PIN Change ── */}
      <Text style={{ color: Colors.textSecondary, fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>
        Security
      </Text>
      <View style={{
        backgroundColor: Colors.cardSurface,
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: Colors.cardBorder,
        marginBottom: 24,
      }}>
        {!showPinChange ? (
          <Pressable
            onPress={() => setShowPinChange(true)}
            style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={{ fontSize: 20, marginRight: 12 }}>🔐</Text>
              <Text style={{ color: Colors.textPrimary, fontSize: 16, fontWeight: '500' }}>Change PIN</Text>
            </View>
            <Text style={{ color: Colors.textSecondary, fontSize: 18 }}>›</Text>
          </Pressable>
        ) : (
          <View>
            <Text style={{ color: Colors.textPrimary, fontSize: 16, fontWeight: '600', marginBottom: 16 }}>Change PIN</Text>
            <TextInput
              style={{
                backgroundColor: Colors.inputBg,
                color: Colors.textPrimary,
                padding: 14,
                borderRadius: 12,
                fontSize: 18,
                letterSpacing: 8,
                textAlign: 'center',
                marginBottom: 12,
              }}
              placeholder="Current PIN"
              placeholderTextColor={Colors.textMuted}
              keyboardType="number-pad"
              maxLength={4}
              secureTextEntry
              value={currentPinInput}
              onChangeText={setCurrentPinInput}
            />
            <TextInput
              style={{
                backgroundColor: Colors.inputBg,
                color: Colors.textPrimary,
                padding: 14,
                borderRadius: 12,
                fontSize: 18,
                letterSpacing: 8,
                textAlign: 'center',
                marginBottom: 16,
              }}
              placeholder="New PIN"
              placeholderTextColor={Colors.textMuted}
              keyboardType="number-pad"
              maxLength={4}
              secureTextEntry
              value={newPinInput}
              onChangeText={setNewPinInput}
            />
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <Pressable
                onPress={() => { setShowPinChange(false); setCurrentPinInput(''); setNewPinInput(''); }}
                style={{
                  flex: 1,
                  backgroundColor: Colors.inputBg,
                  padding: 14,
                  borderRadius: 12,
                  alignItems: 'center',
                }}
              >
                <Text style={{ color: Colors.textSecondary, fontWeight: '600' }}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handlePinChange}
                style={{
                  flex: 1,
                  backgroundColor: Colors.accent,
                  padding: 14,
                  borderRadius: 12,
                  alignItems: 'center',
                }}
              >
                <Text style={{ color: Colors.textPrimary, fontWeight: '700' }}>Save</Text>
              </Pressable>
            </View>
          </View>
        )}
      </View>

      {/* ── Actions ── */}
      <Text style={{ color: Colors.textSecondary, fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>
        Actions
      </Text>
      <View style={{
        backgroundColor: Colors.cardSurface,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: Colors.cardBorder,
        marginBottom: 24,
        overflow: 'hidden',
      }}>
        <Pressable
          onPress={handleTestAlert}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            padding: 16,
            borderBottomWidth: 1,
            borderBottomColor: Colors.cardBorder,
          }}
        >
          <Text style={{ fontSize: 20, marginRight: 12 }}>🧪</Text>
          <Text style={{ color: Colors.textPrimary, fontSize: 16, fontWeight: '500' }}>Send Test Alert</Text>
        </Pressable>

        <Pressable onPress={handleClearHistory} style={{ flexDirection: 'row', alignItems: 'center', padding: 16 }}>
          <Text style={{ fontSize: 20, marginRight: 12 }}>🗑️</Text>
          <Text style={{ color: Colors.alert, fontSize: 16, fontWeight: '500' }}>Clear All History</Text>
        </Pressable>
      </View>

      {/* Footer */}
      <View style={{ alignItems: 'center', marginTop: 8 }}>
        <Text style={{ color: Colors.textMuted, fontSize: 12 }}>AlcoSafe IoT Platform v1.0.0</Text>
      </View>
    </ScrollView>
  );
}
