import { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { colors, fonts, borderRadius } from '../../src/theme';
import { ChipFilter, Card, ScreenHeader } from '../../src/components';
import { useTransactionsStore } from '../../src/stores/transactions';
import { useBudgetsStore } from '../../src/stores/budgets';

export default function TransactionsScreen() {
  const [active, setActive] = useState('All');
  const [search, setSearch] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const transactions = useTransactionsStore((s) => s.transactions);
  const fetchTransactions = useTransactionsStore((s) => s.fetchTransactions);
  const categories = useBudgetsStore((s) => s.categories);
  const fetchCategories = useBudgetsStore((s) => s.fetchCategories);
  const [refreshing, setRefreshing] = useState(false);
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    fetchTransactions();
    fetchCategories();
  }, []);

  useEffect(() => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      const params: Record<string, unknown> = {};
      if (search.trim()) params.search = search.trim();
      if (active === 'Income') params.type = 'INCOME';
      else if (active !== 'All') {
        const cat = categories.find((c) => c.name === active);
        if (cat) params.categoryId = cat.id;
      }
      fetchTransactions(params);
    }, 400);
    return () => { if (searchTimeout.current) clearTimeout(searchTimeout.current); };
  }, [search, active]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    const params: Record<string, unknown> = {};
    if (search.trim()) params.search = search.trim();
    await fetchTransactions(params);
    setRefreshing(false);
  }, [search]);

  const filterOptions = useMemo(() => {
    const catNames = [...new Set(categories.map((c) => c.name))];
    return ['All', 'Income', ...catNames.slice(0, 4)];
  }, [categories]);

  const displayTxns = useMemo(() => {
    return transactions.map((tx) => ({
      id: tx.id,
      merchant: tx.merchant,
      amount: tx.type === 'EXPENSE' ? -tx.amount : tx.amount,
      type: tx.type,
      category: tx.category?.name || '',
      icon: tx.category?.icon || '💰',
      time: new Date(tx.date).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }),
      date: formatDate(tx.date),
      color: tx.category?.color || '#8A9BB5',
    }));
  }, [transactions]);

  const grouped = useMemo(() => {
    return displayTxns.reduce<Record<string, typeof displayTxns>>((acc, tx) => {
      (acc[tx.date] = acc[tx.date] || []).push(tx);
      return acc;
    }, {});
  }, [displayTxns]);

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Transactions"
        right={
          <TouchableOpacity style={styles.searchBtn} onPress={() => setShowSearch(!showSearch)}>
            <Text style={styles.searchText}>{showSearch ? '✕' : '🔍 Search'}</Text>
          </TouchableOpacity>
        }
        style={{ paddingTop: 50 }}
      />

      {showSearch && (
        <View style={styles.searchBar}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search merchants, notes..."
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={setSearch}
            autoFocus
          />
        </View>
      )}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={styles.filterContent}>
        {filterOptions.map((f) => (
          <ChipFilter key={f} label={f} active={active === f} onPress={() => setActive(f)} />
        ))}
      </ScrollView>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.teal} />}
      >
        {Object.keys(grouped).length > 0 ? (
          Object.entries(grouped).map(([date, txs]) => (
            <View key={date} style={styles.group}>
              <Text style={styles.dateLabel}>{date}</Text>
              <Card noPadding>
                {txs.map((tx, i) => (
                  <View key={tx.id} style={[styles.txRow, i < txs.length - 1 && styles.txBorder]}>
                    <View style={[styles.txIcon, { backgroundColor: tx.color + '22' }]}>
                      <Text style={{ fontSize: 18 }}>{tx.icon}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.txMerchant}>{tx.merchant}</Text>
                      <Text style={styles.txCategory}>{tx.category}</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={[styles.txAmount, { color: tx.amount > 0 ? colors.teal : colors.textPrimary }]}>
                        {tx.amount > 0 ? '+' : '-'}₹{Math.abs(tx.amount).toLocaleString('en-IN')}
                      </Text>
                      <Text style={styles.txTime}>{tx.time}</Text>
                    </View>
                  </View>
                ))}
              </Card>
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={{ fontSize: 48, marginBottom: 12 }}>🧾</Text>
            <Text style={styles.emptyTitle}>No transactions found</Text>
            <Text style={styles.emptyBody}>
              {search ? 'Try a different search term.' : 'Add your first transaction using the + button below.'}
            </Text>
          </View>
        )}
        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  const now = new Date();
  const diff = Math.floor((now.getTime() - d.getTime()) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  searchBtn: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: borderRadius.md, paddingHorizontal: 14, paddingVertical: 8 },
  searchText: { color: colors.textSecondary, fontSize: 13, fontFamily: fonts.body },
  searchBar: { paddingHorizontal: 24, marginBottom: 12 },
  searchInput: { paddingHorizontal: 18, paddingVertical: 14, backgroundColor: colors.card, borderWidth: 1.5, borderColor: colors.teal, borderRadius: borderRadius.md, color: colors.textPrimary, fontSize: 15, fontFamily: fonts.body },
  filterScroll: { flexGrow: 0, paddingHorizontal: 24, marginBottom: 16 },
  filterContent: { gap: 8 },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 24, paddingBottom: 24 },
  group: { marginBottom: 20 },
  dateLabel: { color: colors.textMuted, fontSize: 12, fontFamily: fonts.bodySemiBold, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  txRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 18, paddingVertical: 14 },
  txBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  txIcon: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  txMerchant: { color: colors.textPrimary, fontSize: 14, fontFamily: fonts.bodyMedium },
  txCategory: { color: colors.textMuted, fontSize: 12, fontFamily: fonts.body, marginTop: 2 },
  txAmount: { fontFamily: fonts.heading, fontSize: 15 },
  txTime: { color: colors.textMuted, fontSize: 11, fontFamily: fonts.body, marginTop: 2 },
  emptyState: { alignItems: 'center', paddingVertical: 60 },
  emptyTitle: { color: colors.textPrimary, fontFamily: fonts.heading, fontSize: 18, marginBottom: 6 },
  emptyBody: { color: colors.textMuted, fontFamily: fonts.body, fontSize: 13, textAlign: 'center', paddingHorizontal: 40 },
});
