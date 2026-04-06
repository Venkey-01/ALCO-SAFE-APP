import { useState, useCallback } from 'react';
import { View, Text, ScrollView, Pressable } from '@/tw';
import { ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { useAlerts } from '@/hooks/useAlerts';
import { Colors } from '@/constants/colors';

export default function History() {
  const { alerts, loading, clearAlerts } = useAlerts();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    // The hook auto-updates, just simulate refresh UX
    setTimeout(() => setRefreshing(false), 800);
  }, []);

  const handleClearAll = () => {
    Alert.alert(
      'Clear All History',
      'Are you sure you want to delete all alert records? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            await clearAlerts();
          },
        },
      ]
    );
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'HIGH': return Colors.alert;
      case 'MEDIUM': return Colors.warning;
      default: return Colors.textSecondary;
    }
  };

  const getSeverityBg = (severity: string) => {
    switch (severity) {
      case 'HIGH': return Colors.alertBg;
      case 'MEDIUM': return Colors.warningBg;
      default: return 'rgba(138,155,181,0.1)';
    }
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
      contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.accent} />
      }
    >
      {/* Header */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <View>
          <Text style={{ color: Colors.textPrimary, fontSize: 26, fontWeight: '800' }}>Alert History</Text>
          <Text style={{ color: Colors.textSecondary, fontSize: 14, marginTop: 4 }}>
            {alerts.length} detection event{alerts.length !== 1 ? 's' : ''}
          </Text>
        </View>
        {alerts.length > 0 && (
          <Pressable
            onPress={handleClearAll}
            style={{
              backgroundColor: Colors.alertBg,
              paddingHorizontal: 14,
              paddingVertical: 8,
              borderRadius: 12,
            }}
          >
            <Text style={{ color: Colors.alert, fontSize: 13, fontWeight: '600' }}>Clear All</Text>
          </Pressable>
        )}
      </View>

      {/* Empty State */}
      {alerts.length === 0 ? (
        <View style={{ alignItems: 'center', paddingTop: 60 }}>
          <Text style={{ fontSize: 56, marginBottom: 16 }}>✅</Text>
          <Text style={{ color: Colors.textPrimary, fontSize: 20, fontWeight: '700', marginBottom: 8 }}>
            No Alerts
          </Text>
          <Text style={{ color: Colors.textSecondary, fontSize: 14, textAlign: 'center', maxWidth: 260 }}>
            No alcohol detection events have been recorded. The system is operating normally.
          </Text>
        </View>
      ) : (
        /* Alert List */
        alerts.map((item, index) => (
          <View
            key={item.id}
            style={{
              backgroundColor: Colors.cardSurface,
              borderRadius: 16,
              padding: 16,
              marginBottom: 12,
              borderWidth: 1,
              borderColor: Colors.cardBorder,
              borderLeftWidth: 4,
              borderLeftColor: getSeverityColor(item.severity),
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                  <Text style={{ color: Colors.alert, fontSize: 13, marginRight: 6 }}>🔴</Text>
                  <Text style={{ color: Colors.textSecondary, fontSize: 12, fontWeight: '500' }}>
                    Engine Locked
                  </Text>
                </View>
                <Text style={{ color: Colors.textPrimary, fontSize: 15, fontWeight: '500' }}>
                  {new Date(item.timestamp).toLocaleDateString('en-US', {
                    weekday: 'short', month: 'short', day: 'numeric',
                  })}
                </Text>
                <Text style={{ color: Colors.textSecondary, fontSize: 13, marginTop: 2 }}>
                  {new Date(item.timestamp).toLocaleTimeString()}
                </Text>
              </View>

              <View style={{ alignItems: 'flex-end' }}>
                <Text style={{
                  color: getSeverityColor(item.severity),
                  fontSize: 26,
                  fontWeight: '800',
                  fontVariant: ['tabular-nums'],
                }}>
                  {item.ppm}
                </Text>
                <Text style={{ color: Colors.textSecondary, fontSize: 12, marginBottom: 6 }}>ppm</Text>
                <View style={{
                  backgroundColor: getSeverityBg(item.severity),
                  paddingHorizontal: 10,
                  paddingVertical: 3,
                  borderRadius: 8,
                }}>
                  <Text style={{ color: getSeverityColor(item.severity), fontSize: 11, fontWeight: '700' }}>
                    {item.severity}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}
