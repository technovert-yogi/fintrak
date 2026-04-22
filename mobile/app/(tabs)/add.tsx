import { useState, useEffect } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, fonts, borderRadius } from '../../src/theme';
import { Button, CategoryGrid, Card } from '../../src/components';
import { useTransactionsStore } from '../../src/stores/transactions';
import { useBudgetsStore } from '../../src/stores/budgets';

export default function AddTransactionScreen() {
  const router = useRouter();
  const [type, setType] = useState<'EXPENSE' | 'INCOME'>('EXPENSE');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const [merchant, setMerchant] = useState('');
  const addTransaction = useTransactionsStore((s) => s.addTransaction);
  const categories = useBudgetsStore((s) => s.categories);
  const fetchCategories = useBudgetsStore((s) => s.fetchCategories);
  const isLoading = useBudgetsStore((s) => s.isLoading);

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSave = async () => {
    if (!amount || !selectedCat) {
      Alert.alert('Missing fields', 'Please enter an amount and select a category.');
      return;
    }
    try {
      await addTransaction({
        type,
        amount: parseFloat(amount),
        categoryId: selectedCat,
        merchant: merchant || (type === 'INCOME' ? 'Income' : 'Expense'),
        note: note || undefined,
        date: new Date().toISOString(),
      });
      Alert.alert('Saved', 'Transaction added successfully.');
      setAmount('');
      setNote('');
      setMerchant('');
      setSelectedCat(null);
    } catch {
      Alert.alert('Error', 'Failed to save transaction.');
    }
  };

  const today = new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Add Transaction</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Type Toggle */}
        <View style={styles.typeToggle}>
          {(['EXPENSE', 'INCOME'] as const).map((t) => (
            <TouchableOpacity
              key={t}
              onPress={() => setType(t)}
              style={[
                styles.typeBtn,
                type === t && {
                  backgroundColor: t === 'INCOME' ? colors.teal : colors.red,
                },
              ]}
            >
              <Text style={[styles.typeText, type === t && { color: t === 'INCOME' ? colors.bg : '#FFFFFF' }]}>
                {t === 'EXPENSE' ? '⬇️ Expense' : '⬆️ Income'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Amount */}
        <View style={styles.amountSection}>
          <Text style={styles.amountLabel}>Amount</Text>
          <View style={styles.amountRow}>
            <Text style={[styles.currencySymbol, { color: type === 'INCOME' ? colors.teal : colors.red }]}>₹</Text>
            <TextInput
              value={amount}
              onChangeText={setAmount}
              placeholder="0"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              style={[styles.amountInput, { color: type === 'INCOME' ? colors.teal : colors.red }]}
            />
          </View>
        </View>

        {/* Merchant */}
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Merchant / Source</Text>
          <TextInput
            style={styles.textInput}
            placeholder="e.g. Swiggy, Salary"
            placeholderTextColor={colors.textMuted}
            value={merchant}
            onChangeText={setMerchant}
          />
        </View>

        {/* Category */}
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Category</Text>
          {isLoading ? (
            <ActivityIndicator color={colors.teal} style={{ paddingVertical: 20 }} />
          ) : categories.length > 0 ? (
            <CategoryGrid categories={categories} selected={selectedCat} onSelect={setSelectedCat} />
          ) : (
            <Card style={{ alignItems: 'center', paddingVertical: 20 }}>
              <Text style={{ color: colors.textMuted, fontFamily: fonts.body, fontSize: 13 }}>
                No categories found. Run the database seed first.
              </Text>
            </Card>
          )}
        </View>

        {/* Note */}
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Note (optional)</Text>
          <TextInput
            style={styles.textInput}
            placeholder="e.g. Dinner with family"
            placeholderTextColor={colors.textMuted}
            value={note}
            onChangeText={setNote}
          />
        </View>

        {/* Date */}
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Date</Text>
          <View style={styles.dateBox}>
            <Text style={styles.dateText}>Today, {today}</Text>
            <Text>📅</Text>
          </View>
        </View>

        <Button title="Save Transaction ✓" onPress={handleSave} style={{ marginTop: 8 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingTop: 50,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  title: {
    fontFamily: fonts.headingExtra,
    fontSize: 22,
    color: colors.textPrimary,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.md,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    color: colors.textSecondary,
    fontSize: 18,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  typeToggle: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    padding: 4,
    marginBottom: 28,
  },
  typeBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 13,
    alignItems: 'center',
  },
  typeText: {
    fontFamily: fonts.heading,
    fontSize: 14,
    color: colors.textMuted,
  },
  amountSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  amountLabel: {
    color: colors.textMuted,
    fontSize: 14,
    fontFamily: fonts.body,
    marginBottom: 8,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currencySymbol: {
    fontFamily: fonts.headingExtra,
    fontSize: 48,
  },
  amountInput: {
    fontFamily: fonts.headingExtra,
    fontSize: 48,
    width: 160,
  },
  field: {
    marginBottom: 24,
  },
  fieldLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    fontFamily: fonts.bodyMedium,
    marginBottom: 12,
  },
  textInput: {
    paddingHorizontal: 18,
    paddingVertical: 16,
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    color: colors.textPrimary,
    fontSize: 16,
    fontFamily: fonts.body,
  },
  dateBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 16,
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
  },
  dateText: {
    color: colors.textPrimary,
    fontSize: 15,
    fontFamily: fonts.body,
  },
});
