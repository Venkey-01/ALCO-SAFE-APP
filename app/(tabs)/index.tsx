import { useEffect } from 'react';
import { View, Text, ScrollView } from '@/tw';
import { ActivityIndicator } from 'react-native';
import { useFirebaseLive } from '@/hooks/useFirebaseLive';
import { useAlerts } from '@/hooks/useAlerts';
import { Colors } from '@/constants/colors';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
} from 'react-native-reanimated';

export default function Dashboard() {
  const { sensor, config, loading, error } = useFirebaseLive();
  const { alerts } = useAlerts();

  // Pulse animation for status dot
  const pulse = useSharedValue(1);
  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.3, { duration: 800, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  // Gauge fill animation
  const gaugeFill = useSharedValue(0);
  useEffect(() => {
    if (sensor && config) {
      const ratio = Math.min(sensor.ppm / config.threshold, 1.5);
      gaugeFill.value = withTiming(ratio, { duration: 600 });
    }
  }, [sensor?.ppm, config?.threshold]);

  const gaugeStyle = useAnimatedStyle(() => ({
    width: `${Math.min(gaugeFill.value * 100, 100)}%` as any,
  }));

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={Colors.accent} />
        <Text style={{ color: Colors.textSecondary, marginTop: 16, fontSize: 16 }}>Connecting to sensor...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <Text style={{ color: Colors.alert, fontSize: 18, fontWeight: '600', marginBottom: 8 }}>Connection Error</Text>
        <Text style={{ color: Colors.textSecondary, textAlign: 'center' }}>{error}</Text>
      </View>
    );
  }

  if (!sensor) return null;

  const isSafe = sensor.status === 'SAFE';
  const isAlert = sensor.status === 'ALERT';
  const isNoDriver = sensor.status === 'NO_DRIVER';
  const statusColor = isAlert ? Colors.alert : isSafe ? Colors.safe : Colors.textSecondary;
  const statusBg = isAlert ? Colors.alertBg : isSafe ? Colors.safeBg : 'rgba(138,155,181,0.1)';
  const statusLabel = isAlert ? 'ENGINE LOCKED' : isSafe ? 'ENGINE SAFE' : 'NO DRIVER';
  const statusEmoji = isAlert ? '🔴' : isSafe ? '🟢' : '⚪';

  const lastAlert = alerts.length > 0 ? alerts[0] : null;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: Colors.background }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      {/* Engine Status Card */}
      <View className="glass shadow-premium" style={{
        borderRadius: 24,
        padding: 24,
        borderWidth: 1,
        borderColor: statusColor,
        marginBottom: 20,
        alignItems: 'center',
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
          <Animated.View style={[{
            width: 14,
            height: 14,
            borderRadius: 7,
            backgroundColor: statusColor,
            marginRight: 10,
            shadowColor: statusColor,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.8,
            shadowRadius: 8,
          }, pulseStyle]} />
          <Text style={{ color: Colors.textSecondary, fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1.5 }}>
            System Integrity
          </Text>
        </View>

        <Text style={{ fontSize: 26, fontWeight: '900', color: statusColor, marginBottom: 4 }}>
          {statusEmoji} {statusLabel}
        </Text>

        <View style={{
          backgroundColor: statusBg,
          paddingHorizontal: 16,
          paddingVertical: 6,
          borderRadius: 20,
          marginTop: 8,
        }}>
          <Text style={{ color: statusColor, fontSize: 12, fontWeight: '800' }}>
            {sensor.status}
          </Text>
        </View>
      </View>

      {/* Alcohol Level Card */}
      <View className="glass shadow-premium" style={{
        borderRadius: 24,
        padding: 24,
        borderWidth: 1,
        borderColor: Colors.cardBorder,
        marginBottom: 20,
      }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <Text style={{ color: Colors.textSecondary, fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 }}>
            Ethanol Density
          </Text>
          <View style={{
            backgroundColor: isAlert ? Colors.alertBg : Colors.safeBg,
            paddingHorizontal: 12,
            paddingVertical: 4,
            borderRadius: 12,
          }}>
            <Text style={{ color: isAlert ? Colors.alert : Colors.safe, fontSize: 11, fontWeight: '800' }}>
              {isAlert ? 'DANGER' : 'SECURE'}
            </Text>
          </View>
        </View>

        {/* Big PPM value */}
        <View style={{ alignItems: 'center', marginBottom: 20 }}>
          <Text style={{
            fontSize: 64,
            fontWeight: '800',
            color: Colors.textPrimary,
            fontVariant: ['tabular-nums'],
          }}>
            {sensor.ppm}
          </Text>
          <Text style={{ color: Colors.textSecondary, fontSize: 16 }}>ppm</Text>
        </View>

        {/* Gauge bar */}
        <View style={{ marginBottom: 8 }}>
          <View style={{
            height: 8,
            backgroundColor: Colors.inputBg,
            borderRadius: 4,
            overflow: 'hidden',
          }}>
            <Animated.View style={[{
              height: '100%',
              borderRadius: 4,
              backgroundColor: isAlert ? Colors.alert : sensor.ppm > (config?.threshold ?? 400) * 0.7 ? Colors.warning : Colors.safe,
            }, gaugeStyle]} />
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
            <Text style={{ color: Colors.textMuted, fontSize: 11 }}>0</Text>
            <Text style={{ color: Colors.textMuted, fontSize: 11 }}>Threshold: {config?.threshold ?? 400}</Text>
          </View>
        </View>
      </View>

      {/* Info Row: Driver + Last Updated */}
      <View style={{ flexDirection: 'row', gap: 12, marginBottom: 20 }}>
        {/* Driver Presence */}
        <View style={{
          flex: 1,
          backgroundColor: Colors.cardSurface,
          borderRadius: 16,
          padding: 16,
          borderWidth: 1,
          borderColor: Colors.cardBorder,
          alignItems: 'center',
        }}>
          <Text style={{ fontSize: 28, marginBottom: 8 }}>
            {sensor.driverPresent ? '🧑‍✈️' : '💺'}
          </Text>
          <Text style={{ color: Colors.textSecondary, fontSize: 12, fontWeight: '600', textTransform: 'uppercase', marginBottom: 4 }}>
            Driver
          </Text>
          <Text style={{
            color: sensor.driverPresent ? Colors.safe : Colors.textMuted,
            fontSize: 14,
            fontWeight: '700',
          }}>
            {sensor.driverPresent ? 'Present' : 'Not Detected'}
          </Text>
        </View>

        {/* Sensor Timestamp */}
        <View style={{
          flex: 1,
          backgroundColor: Colors.cardSurface,
          borderRadius: 16,
          padding: 16,
          borderWidth: 1,
          borderColor: Colors.cardBorder,
          alignItems: 'center',
        }}>
          <Text style={{ fontSize: 28, marginBottom: 8 }}>🕐</Text>
          <Text style={{ color: Colors.textSecondary, fontSize: 12, fontWeight: '600', textTransform: 'uppercase', marginBottom: 4 }}>
            Last Updated
          </Text>
          <Text style={{ color: Colors.textPrimary, fontSize: 14, fontWeight: '600' }}>
            {new Date(sensor.timestamp).toLocaleTimeString()}
          </Text>
        </View>
      </View>

      {/* Last Alert Card */}
      {lastAlert && (
        <View style={{
          backgroundColor: Colors.cardSurface,
          borderRadius: 16,
          padding: 16,
          borderWidth: 1,
          borderColor: Colors.alert,
          borderLeftWidth: 4,
        }}>
          <Text style={{ color: Colors.textSecondary, fontSize: 12, fontWeight: '600', textTransform: 'uppercase', marginBottom: 8 }}>
            ⚠️ Most Recent Alert
          </Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View>
              <Text style={{ color: Colors.alert, fontSize: 22, fontWeight: '800' }}>{lastAlert.ppm} ppm</Text>
              <Text style={{ color: Colors.textSecondary, fontSize: 13, marginTop: 2 }}>
                {new Date(lastAlert.timestamp).toLocaleString()}
              </Text>
            </View>
            <View style={{
              backgroundColor: Colors.alertBg,
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 12,
            }}>
              <Text style={{ color: Colors.alert, fontSize: 12, fontWeight: '700' }}>{lastAlert.severity}</Text>
            </View>
          </View>
        </View>
      )}
    </ScrollView>
  );
}
