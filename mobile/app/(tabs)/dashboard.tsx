import { useEffect, useState, useCallback, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, fonts, borderRadius } from '../../src/theme';
import { Card, ChipFilter, ProgressBar, TransactionItem } from '../../src/components';
import { useAuthStore } from '../../src/stores/auth';
import { useTransactionsStore } from '../../src/stores/transactions';
import { useBudgetsStore } from '../../src/stores/budgets';
import { useNotificationsStore } from '../../src/stores/notifications';

function getDateRange(filter: string) {
  const now = new Date();
  let startDate: Date;
  let endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  switch (filter) {
    case 'Last Month': {
      startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      endDate = new Date(now.getFullYear(), now.getMonth(), 0);
      break;
    }
    case '3 Months': {
      startDate = new Date(now.getFullYear(), now.getMonth() - 2, 1);
      break;
    }
    default:
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
  }

  return {
    month: `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, '0')}`,
    startDate: startDate.toISOString().split('T')[0],
    endDate: endDate.toISOString().split('T')[0],
  };
}

export default function DashboardScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const summary = useTransactionsStore((s) => s.summary);
  const transactions = useTransactionsStore((s) => s.transactions);
  const fetchSummary = useTransactionsStore((s) => s.fetchSummary);
  const fetchTransactions = useTransactionsStore((s) => s.fetchTransactions);
  const fetchNotifications = useNotificationsStore((s) => s.fetchNotifications);
  const unreadCount = useNotificationsStore((s) => s.unreadCount);
  const budgets = useBudgetsStore((s) => s.budgets);
  const fetchBudgets = useBudgetsStore((s) => s.fetchBudgets);
  const [filter, setFilter] = useState('This Month');
  const [refreshing, setRefreshing] = useState(false);

  const dateRange = useMemo(() => getDateRange(filter), [filter]);

  const spent = summary?.totalExpenses ?? 0;
  const income = summary?.totalIncome ?? 0;
  const totalBudget = budgets.reduce((sum, b) => sum + b.amount, 0);
  const pct = totalBudget > 0 ? Math.round((spent / totalBudget) * 100) : 0;

  const categories = summary?.categoryBreakdown?.map((c) => {
    const catBudget = budgets.find((b) => b.categoryId === c.categoryId);
    return {
      id: c.categoryId,
      name: c.categoryName,
      icon: c.icon,
      color: c.color,
      spend: c.spent,
      budget: catBudget?.amount ?? 0,
    };
  }) ?? [];

  const recentTxns = transactions.slice(0, 5).map((tx) => ({
    id: tx.id,
    icon: tx.category?.icon || '💰',
    merchant: tx.merchant,
    category: tx.category?.name || '',
    time: new Date(tx.date).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }),
    amount: tx.type === 'EXPENSE' ? -tx.amount : tx.amount,
    color: tx.category?.color || '#8A9BB5',
  }));

  const loadData = useCallback(async () => {
    await Promise.all([
      fetchSummary(dateRange.month),
      fetchTransactions({ limit: 5, startDate: dateRange.startDate, endDate: dateRange.endDate }),
      fetchNotifications(),
      fetchBudgets(dateRange.month),
    ]);
  }, [dateRange]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  const displayName = user?.name?.split(' ')[0] || 'there';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning,' : hour < 17 ? 'Good afternoon,' : 'Good evening,';

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{greeting}</Text>
          <Text style={styles.name}>{displayName} 👋</Text>
        </View>
        <TouchableOpacity onPress={() => router.push('/(tabs)/notifications')} style={styles.bellContainer}>
          <View style={styles.bell}>
            <Text style={{ fontSize: 20 }}>🔔</Text>
          </View>
          {unreadCount > 0 && <View style={styles.notifDot} />}
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.teal} />}
      >
        <View style={styles.budgetCard}>
          <View style={styles.budgetRow}>
            <View>
              <Text style={styles.budgetLabel}>MONTHLY SPEND</Text>
              <Text style={styles.budgetAmount}>₹{spent.toLocaleString('en-IN')}</Text>
              {totalBudget > 0 ? (
                <Text style={styles.budgetSub}>of ₹{totalBudget.toLocaleString('en-IN')} budget</Text>
              ) : (
                <Text style={styles.budgetSub}>No budget set</Text>
              )}
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.budgetLabel}>LEFT</Text>
              <Text style={styles.budgetLeft}>
                ₹{(totalBudget - spent > 0 ? totalBudget - spent : 0).toLocaleString('en-IN')}
              </Text>
            </View>
          </View>
          {totalBudget > 0 && <ProgressBar progress={pct} />}
          <View style={styles.budgetFooter}>
            <Text style={styles.budgetPct}>{totalBudget > 0 ? `${pct}% used` : 'Set a budget in Profile'}</Text>
            <View style={styles.liveIndicator}>
              <View style={styles.glowDot} />
              <Text style={styles.liveText}>Live</Text>
            </View>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll} contentContainerStyle={{ gap: 8 }}>
          {['This Month', 'Last Month', '3 Months'].map((f) => (
            <ChipFilter key={f} label={f} active={filter === f} onPress={() => setFilter(f)} />
          ))}
        </ScrollView>

        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Text style={{ fontSize: 20, marginBottom: 8 }}>⬆️</Text>
            <Text style={styles.statLabel}>Income</Text>
            <Text style={[styles.statValue, { color: colors.teal }]}>₹{income.toLocaleString('en-IN')}</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={{ fontSize: 20, marginBottom: 8 }}>⬇️</Text>
            <Text style={styles.statLabel}>Expenses</Text>
            <Text style={[styles.statValue, { color: colors.red }]}>₹{spent.toLocaleString('en-IN')}</Text>
          </Card>
        </View>

        {categories.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Categories</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/transactions')}>
                <Text style={styles.seeAll}>See all →</Text>
              </TouchableOpacity>
            </View>

            {categories.slice(0, 4).map((cat) => {
              const catPct = cat.budget > 0 ? Math.round((cat.spend / cat.budget) * 100) : 0;
              const isOver = cat.budget > 0 && cat.spend > cat.budget;
              return (
                <Card key={cat.id} style={styles.catCard}>
                  <View style={styles.catRow}>
                    <View style={[styles.catIcon, { backgroundColor: cat.color + '22' }]}>
                      <Text style={{ fontSize: 20 }}>{cat.icon}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={styles.catNameRow}>
                        <Text style={styles.catName}>{cat.name}</Text>
                        <Text style={[styles.catSpend, isOver && { color: colors.red }]}>
                          ₹{cat.spend.toLocaleString('en-IN')}
                        </Text>
                      </View>
                      {cat.budget > 0 && (
                        <>
                          <ProgressBar progress={catPct} color={isOver ? colors.red : cat.color} height={4} />
                          <View style={styles.catFooter}>
                            <Text style={styles.catPct}>{catPct}% of ₹{cat.budget.toLocaleString('en-IN')}</Text>
                            {isOver && <Text style={styles.overBudget}>Over budget!</Text>}
                          </View>
                        </>
                      )}
                    </View>
                  </View>
                </Card>
              );
            })}
          </>
        )}

        {categories.length === 0 && spent === 0 && income === 0 && (
          <Card style={{ alignItems: 'center', paddingVertical: 32 }}>
            <Text style={{ fontSize: 40, marginBottom: 12 }}>📊</Text>
            <Text style={{ color: colors.textPrimary, fontFamily: fonts.heading, fontSize: 16, marginBottom: 4 }}>
              No data yet
            </Text>
            <Text style={{ color: colors.textMuted, fontFamily: fonts.body, fontSize: 13, textAlign: 'center' }}>
              Add your first transaction to see spending insights here.
            </Text>
          </Card>
        )}

        <View style={[styles.sectionHeader, { marginTop: 20 }]}>
          <Text style={styles.sectionTitle}>Recent</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/transactions')}>
            <Text style={styles.seeAll}>See all →</Text>
          </TouchableOpacity>
        </View>

        {recentTxns.length > 0 ? (
          recentTxns.map((tx) => (
            <TransactionItem
              key={tx.id}
              icon={tx.icon}
              merchant={tx.merchant}
              category={tx.category}
              time={tx.time}
              amount={tx.amount}
              color={tx.color}
            />
          ))
        ) : (
          <Card style={{ alignItems: 'center', paddingVertical: 24 }}>
            <Text style={{ fontSize: 32, marginBottom: 8 }}>🧾</Text>
            <Text style={{ color: colors.textMuted, fontFamily: fonts.body, fontSize: 13 }}>
              No transactions yet
            </Text>
          </Card>
        )}

        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, paddingTop: 50 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingBottom: 16 },
  greeting: { color: colors.textSecondary, fontSize: 13, fontFamily: fonts.body },
  name: { fontFamily: fonts.headingExtra, fontSize: 22, color: colors.textPrimary },
  bellContainer: { position: 'relative' },
  bell: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  notifDot: { position: 'absolute', top: -2, right: -2, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.red },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 24, paddingBottom: 24 },
  budgetCard: { backgroundColor: '#0D2137', borderWidth: 1, borderColor: '#1E3A5F', borderRadius: borderRadius.xxl, padding: 24, marginBottom: 20 },
  budgetRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  budgetLabel: { color: colors.textSecondary, fontSize: 12, fontFamily: fonts.body, marginBottom: 4 },
  budgetAmount: { fontFamily: fonts.headingExtra, fontSize: 36, color: colors.textPrimary, letterSpacing: -1 },
  budgetSub: { color: colors.textSecondary, fontSize: 13, fontFamily: fonts.body, marginTop: 2 },
  budgetLeft: { fontFamily: fonts.heading, fontSize: 22, color: colors.teal },
  budgetFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  budgetPct: { color: colors.textMuted, fontSize: 12, fontFamily: fonts.body },
  liveIndicator: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  glowDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.teal },
  liveText: { color: colors.teal, fontSize: 12, fontFamily: fonts.body },
  chipScroll: { marginBottom: 20 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  statCard: { flex: 1 },
  statLabel: { color: colors.textSecondary, fontSize: 12, fontFamily: fonts.body, marginBottom: 4 },
  statValue: { fontFamily: fonts.heading, fontSize: 18 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  sectionTitle: { fontFamily: fonts.heading, fontSize: 17, color: colors.textPrimary },
  seeAll: { color: colors.teal, fontSize: 13, fontFamily: fonts.body },
  catCard: { marginBottom: 10, padding: 14 },
  catRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  catIcon: { width: 40, height: 40, borderRadius: borderRadius.md, alignItems: 'center', justifyContent: 'center' },
  catNameRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  catName: { color: colors.textPrimary, fontSize: 14, fontFamily: fonts.bodyMedium },
  catSpend: { color: colors.textPrimary, fontSize: 14, fontFamily: fonts.bodySemiBold },
  catFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  catPct: { color: colors.textMuted, fontSize: 11, fontFamily: fonts.body },
  overBudget: { color: colors.red, fontSize: 11, fontFamily: fonts.body },
});
