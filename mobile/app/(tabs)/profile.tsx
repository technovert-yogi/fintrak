import { useState, useEffect, useCallback } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet, Alert, Share } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, fonts, borderRadius } from '../../src/theme';
import { Card, Toggle, Button } from '../../src/components';
import { useAuthStore } from '../../src/stores/auth';
import { useBudgetsStore } from '../../src/stores/budgets';
import { useTransactionsStore } from '../../src/stores/transactions';

export default function ProfileScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const budgets = useBudgetsStore((s) => s.budgets);
  const fetchBudgets = useBudgetsStore((s) => s.fetchBudgets);
  const upsertBudget = useBudgetsStore((s) => s.upsertBudget);
  const enableSmsTracking = useTransactionsStore((s) => s.enableSmsTracking);
  const disableSmsTracking = useTransactionsStore((s) => s.disableSmsTracking);
  const smsTrackingEnabled = useTransactionsStore((s) => s.smsTrackingEnabled);
  const [notifToggle, setNotifToggle] = useState(true);
  const [smsToggle, setSmsToggle] = useState(smsTrackingEnabled);
  const [budget, setBudget] = useState('');

  const currentMonth = new Date().toISOString().slice(0, 7);

  useEffect(() => {
    fetchBudgets(currentMonth);
  }, []);

  useEffect(() => {
    const total = budgets.reduce((sum, b) => sum + b.amount, 0);
    if (total > 0) {
      setBudget(total.toLocaleString('en-IN'));
    }
  }, [budgets]);

  const handleSaveBudget = useCallback(async () => {
    const numericValue = parseFloat(budget.replace(/,/g, ''));
    if (isNaN(numericValue) || numericValue <= 0) {
      Alert.alert('Invalid', 'Please enter a valid budget amount.');
      return;
    }
    try {
      await upsertBudget({ amount: numericValue, month: currentMonth });
      Alert.alert('Saved', 'Monthly budget updated.');
      await fetchBudgets(currentMonth);
    } catch {
      Alert.alert('Error', 'Failed to save budget.');
    }
  }, [budget, currentMonth]);

  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  const handleMenuPress = (label: string) => {
    switch (label) {
      case 'Contact Us':
        router.push('/contact');
        break;
      case 'About Fintrak':
        router.push('/about');
        break;
      case 'Rate the App':
        Alert.alert('Rate Us', 'Thank you for your support! Rating coming soon.');
        break;
      case 'Share with Friends':
        Share.share({ message: 'Check out Fintrak - your personal finance tracker! Download now.' });
        break;
      case 'Delete Account':
        Alert.alert(
          'Delete Account',
          'Are you sure? This will permanently delete all your data. This action cannot be undone.',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Delete',
              style: 'destructive',
              onPress: async () => {
                try {
                  await useAuthStore.getState().deleteAccount();
                  router.replace('/');
                } catch {
                  Alert.alert('Error', 'Failed to delete account.');
                }
              },
            },
          ],
        );
        break;
    }
  };

  const menuItems = [
    { icon: '📧', label: 'Contact Us' },
    { icon: 'ℹ️', label: 'About Fintrak' },
    { icon: '⭐', label: 'Rate the App' },
    { icon: '📤', label: 'Share with Friends' },
    { icon: '🗑️', label: 'Delete Account' },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.headerSection}>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Avatar + Edit Profile */}
        <View style={styles.avatarRow}>
          <View style={styles.avatar}>
            <Text style={{ fontSize: 28 }}>🧑</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.userName}>{user?.name || 'Fintrak User'}</Text>
            <Text style={styles.userEmail}>{user?.email || user?.phone || 'Not set'}</Text>
            <View style={styles.planTag}>
              <Text style={styles.planText}>Free Plan</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.editProfileBtn} onPress={() => router.push('/edit-profile')}>
            <Text style={styles.editProfileText}>Edit</Text>
          </TouchableOpacity>
        </View>

        {/* Budget */}
        <Text style={styles.sectionLabel}>BUDGET</Text>
        <Card>
          <Text style={styles.budgetLabel}>Monthly Limit</Text>
          <View style={styles.budgetRow}>
            <Text style={styles.currencySymbol}>₹</Text>
            <TextInput
              value={budget}
              onChangeText={setBudget}
              placeholder="0"
              placeholderTextColor={colors.textMuted}
              style={styles.budgetInput}
              keyboardType="numeric"
              onBlur={handleSaveBudget}
            />
          </View>
        </Card>

        {/* Preferences */}
        <Text style={styles.sectionLabel}>PREFERENCES</Text>
        <Card noPadding>
          <View style={[styles.prefRow, styles.prefBorder]}>
            <View>
              <Text style={styles.prefTitle}>Spending Notifications</Text>
              <Text style={styles.prefSub}>Budget alerts & summaries</Text>
            </View>
            <Toggle value={notifToggle} onToggle={() => setNotifToggle(!notifToggle)} />
          </View>
          <View style={styles.prefRow}>
            <View>
              <Text style={styles.prefTitle}>SMS Auto-tracking</Text>
              <Text style={styles.prefSub}>Read bank transaction SMS</Text>
            </View>
            <Toggle value={smsToggle} onToggle={() => {
              if (smsToggle) {
                disableSmsTracking();
                setSmsToggle(false);
              } else {
                enableSmsTracking();
                setSmsToggle(true);
              }
            }} />
          </View>
        </Card>

        {/* Menu Items */}
        <Text style={styles.sectionLabel}>ACCOUNT</Text>
        <Card noPadding>
          {menuItems.map((item, i) => (
            <TouchableOpacity key={item.label} style={[styles.menuRow, i < menuItems.length - 1 && styles.menuBorder]} onPress={() => handleMenuPress(item.label)}>
              <Text style={styles.menuIcon}>{item.icon}</Text>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Text style={styles.menuChevron}>›</Text>
            </TouchableOpacity>
          ))}
        </Card>

        {/* Logout */}
        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>🚪 Logout</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Fintrak v1.0.0 · Made with ❤️ in India</Text>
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
  headerSection: {
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  headerTitle: {
    fontFamily: fonts.headingExtra,
    fontSize: 22,
    color: colors.textPrimary,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 28,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    fontFamily: fonts.heading,
    fontSize: 20,
    color: colors.textPrimary,
  },
  userEmail: {
    color: colors.textSecondary,
    fontSize: 13,
    fontFamily: fonts.body,
  },
  planTag: {
    marginTop: 4,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: colors.tealDim,
    borderWidth: 1,
    borderColor: colors.tealMid,
    borderRadius: 20,
  },
  planText: {
    color: colors.teal,
    fontSize: 11,
    fontFamily: fonts.bodySemiBold,
  },
  sectionLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    fontFamily: fonts.bodySemiBold,
    letterSpacing: 0.5,
    marginBottom: 10,
    marginTop: 20,
  },
  budgetLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    fontFamily: fonts.body,
    marginBottom: 8,
  },
  budgetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  currencySymbol: {
    color: colors.textPrimary,
    fontSize: 16,
  },
  budgetInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    color: colors.textPrimary,
    fontSize: 18,
    fontFamily: fonts.heading,
  },
  prefRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  prefBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  prefTitle: {
    color: colors.textPrimary,
    fontSize: 14,
    fontFamily: fonts.bodyMedium,
  },
  prefSub: {
    color: colors.textMuted,
    fontSize: 12,
    fontFamily: fonts.body,
    marginTop: 2,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  menuBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  menuIcon: {
    fontSize: 18,
    width: 24,
    textAlign: 'center',
  },
  menuLabel: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 14,
    fontFamily: fonts.body,
  },
  menuChevron: {
    color: colors.textMuted,
    fontSize: 18,
  },
  logoutBtn: {
    marginTop: 20,
    paddingVertical: 16,
    backgroundColor: '#FF4D6D18',
    borderWidth: 1.5,
    borderColor: '#FF4D6D44',
    borderRadius: borderRadius.lg,
    alignItems: 'center',
  },
  logoutText: {
    color: colors.red,
    fontFamily: fonts.heading,
    fontSize: 15,
  },
  editProfileBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: colors.tealDim,
    borderWidth: 1,
    borderColor: colors.tealMid,
    borderRadius: borderRadius.pill,
  },
  editProfileText: {
    color: colors.teal,
    fontSize: 13,
    fontFamily: fonts.bodySemiBold,
  },
  version: {
    textAlign: 'center',
    color: colors.textMuted,
    fontSize: 12,
    fontFamily: fonts.body,
    marginTop: 20,
  },
});
