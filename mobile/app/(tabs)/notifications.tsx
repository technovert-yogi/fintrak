import { useEffect, useCallback, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { colors, fonts, borderRadius } from '../../src/theme';
import { Card, ScreenHeader } from '../../src/components';
import { useNotificationsStore } from '../../src/stores/notifications';
import type { NotificationType } from '../../src/types';

const typeColors: Record<NotificationType, string> = {
  WARNING: colors.red,
  INFO: '#60A5FA',
  ALERT: colors.amber,
  SUCCESS: colors.teal,
};

const iconMap: Record<NotificationType, string> = {
  WARNING: '⚠️',
  INFO: '📊',
  ALERT: '🔔',
  SUCCESS: '✅',
};

export default function NotificationsScreen() {
  const notifications = useNotificationsStore((s) => s.notifications);
  const fetchNotifications = useNotificationsStore((s) => s.fetchNotifications);
  const markAllRead = useNotificationsStore((s) => s.markAllRead);
  const markRead = useNotificationsStore((s) => s.markRead);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchNotifications();
    setRefreshing(false);
  }, []);

  const displayNotifs = notifications.map((n) => ({
    id: n.id,
    type: n.type,
    icon: iconMap[n.type] || '📊',
    title: n.title,
    body: n.body,
    time: new Date(n.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
    isRead: n.isRead,
  }));

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Notifications"
        right={
          notifications.length > 0 ? (
            <TouchableOpacity onPress={markAllRead}>
              <Text style={styles.markAll}>Mark all read</Text>
            </TouchableOpacity>
          ) : null
        }
        style={{ paddingTop: 50 }}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.teal} />}
      >
        {displayNotifs.length > 0 ? (
          displayNotifs.map((n) => {
            const color = typeColors[n.type];
            return (
              <TouchableOpacity key={n.id} style={styles.notifRow} activeOpacity={0.7} onPress={() => !n.isRead && markRead(n.id)}>
                <View style={[styles.notifIcon, { backgroundColor: color + '22' }]}>
                  <Text style={{ fontSize: 20 }}>{n.icon}</Text>
                </View>
                <Card style={{...styles.notifCard, ...(!n.isRead ? { borderColor: color + '44' } : {}), ...(n.isRead ? { opacity: 0.7 } : {})}}>
                  <View style={styles.notifHeader}>
                    <Text style={[styles.notifTitle, { flex: 1 }]}>{n.title}</Text>
                    {!n.isRead && <View style={[styles.unreadDot, { backgroundColor: color }]} />}
                  </View>
                  <Text style={styles.notifBody}>{n.body}</Text>
                  <Text style={styles.notifTime}>{n.time}</Text>
                </Card>
              </TouchableOpacity>
            );
          })
        ) : (
          <View style={styles.emptyState}>
            <Text style={{ fontSize: 48, marginBottom: 12 }}>🔔</Text>
            <Text style={styles.emptyTitle}>No notifications</Text>
            <Text style={styles.emptyBody}>
              You're all caught up! Budget alerts and spending summaries will show here.
            </Text>
          </View>
        )}
        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  markAll: {
    color: colors.teal,
    fontSize: 13,
    fontFamily: fonts.body,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  notifRow: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 14,
  },
  notifIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifCard: {
    flex: 1,
    padding: 14,
  },
  notifHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  notifTitle: {
    color: colors.textPrimary,
    fontSize: 14,
    fontFamily: fonts.bodySemiBold,
    paddingRight: 8,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 3,
  },
  notifBody: {
    color: colors.textSecondary,
    fontSize: 13,
    fontFamily: fonts.body,
    lineHeight: 20,
  },
  notifTime: {
    color: colors.textMuted,
    fontSize: 11,
    fontFamily: fonts.body,
    marginTop: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    color: colors.textPrimary,
    fontFamily: fonts.heading,
    fontSize: 18,
    marginBottom: 6,
  },
  emptyBody: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 13,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});
