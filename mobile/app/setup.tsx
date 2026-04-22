import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, fonts, borderRadius } from '../src/theme';
import { Button, Card, Toggle, ChipFilter } from '../src/components';
import { useAuthStore } from '../src/stores/auth';

export default function SetupScreen() {
  const router = useRouter();
  const updateUser = useAuthStore((s) => s.updateUser);
  const [step, setStep] = useState(0);
  const [budget, setBudget] = useState(30000);
  const [smsAccess, setSmsAccess] = useState(false);
  const [notifications, setNotifications] = useState(false);

  const quickBudgets = [
    { label: '₹10,000', value: 10000 },
    { label: '₹25,000', value: 25000 },
    { label: '₹50,000', value: 50000 },
    { label: '₹1,00,000', value: 100000 },
  ];

  const handleFinish = async () => {
    try {
      await updateUser({ isSetupComplete: true } as any);
    } catch {
      // Continue even if API fails
    }
    router.replace('/(tabs)/dashboard');
  };

  if (step === 0) {
    return (
      <View style={styles.container}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.tagContainer}>
            <View style={styles.tag}>
              <Text style={styles.tagText}>Step 1 of 2</Text>
            </View>
          </View>
          <Text style={styles.heading}>Set your monthly budget</Text>
          <Text style={styles.subtitle}>
            We'll alert you before you go over
          </Text>

          <View style={styles.budgetDisplay}>
            <Text style={styles.budgetAmount}>
              ₹{budget.toLocaleString('en-IN')}
            </Text>
            <Text style={styles.perMonth}>per month</Text>
          </View>

          <View style={styles.sliderContainer}>
            <View style={styles.sliderTrack}>
              <View
                style={[
                  styles.sliderFill,
                  {
                    width: `${((budget - 5000) / 195000) * 100}%`,
                  },
                ]}
              />
            </View>
          </View>

          <View style={styles.quickBudgets}>
            {quickBudgets.map((b) => (
              <ChipFilter
                key={b.value}
                label={b.label}
                active={budget === b.value}
                onPress={() => setBudget(b.value)}
              />
            ))}
          </View>
        </ScrollView>
        <View style={styles.footer}>
          <Button title="Next →" onPress={() => setStep(1)} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.tagContainer}>
          <View style={styles.tag}>
            <Text style={styles.tagText}>Step 2 of 2</Text>
          </View>
        </View>
        <Text style={styles.heading}>Permissions</Text>
        <Text style={styles.subtitle}>
          Help us track your transactions automatically
        </Text>

        <Card style={styles.permCard}>
          <View style={styles.permRow}>
            <Text style={styles.permIcon}>📩</Text>
            <View style={styles.permInfo}>
              <Text style={styles.permTitle}>SMS Access</Text>
              <Text style={styles.permDesc}>
                Read bank & UPI transaction messages. We never read personal
                chats.
              </Text>
            </View>
            <Toggle
              value={smsAccess}
              onToggle={() => setSmsAccess(!smsAccess)}
            />
          </View>
        </Card>

        <Card style={styles.permCard}>
          <View style={styles.permRow}>
            <Text style={styles.permIcon}>🔔</Text>
            <View style={styles.permInfo}>
              <Text style={styles.permTitle}>Notifications</Text>
              <Text style={styles.permDesc}>
                Get spending alerts & budget warnings when you need them.
              </Text>
            </View>
            <Toggle
              value={notifications}
              onToggle={() => setNotifications(!notifications)}
            />
          </View>
        </Card>

        <View style={styles.privacyBox}>
          <Text style={styles.privacyTitle}>🔒 Privacy First</Text>
          <Text style={styles.privacyText}>
            All data is processed on-device. We never store your raw SMS or
            share data with third parties.
          </Text>
        </View>
      </ScrollView>
      <View style={styles.footer}>
        <Button title="Start Tracking 🚀" onPress={handleFinish} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 28,
    paddingTop: 60,
  },
  tagContainer: {
    marginBottom: 8,
  },
  tag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: colors.tealDim,
    borderWidth: 1,
    borderColor: colors.tealMid,
    borderRadius: 20,
  },
  tagText: {
    color: colors.teal,
    fontSize: 12,
    fontFamily: fonts.bodySemiBold,
  },
  heading: {
    fontSize: 26,
    fontFamily: fonts.headingExtra,
    color: colors.textPrimary,
    marginTop: 16,
    marginBottom: 8,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 15,
    fontFamily: fonts.body,
    marginBottom: 36,
  },
  budgetDisplay: {
    alignItems: 'center',
    marginBottom: 32,
  },
  budgetAmount: {
    fontSize: 48,
    fontFamily: fonts.headingExtra,
    color: colors.teal,
  },
  perMonth: {
    color: colors.textMuted,
    fontSize: 13,
    fontFamily: fonts.body,
    marginTop: 4,
  },
  sliderContainer: {
    marginBottom: 32,
  },
  sliderTrack: {
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  sliderFill: {
    height: 4,
    backgroundColor: colors.teal,
    borderRadius: 2,
  },
  quickBudgets: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 32,
  },
  footer: {
    padding: 28,
    paddingBottom: 48,
  },
  permCard: {
    marginBottom: 16,
  },
  permRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
  },
  permIcon: {
    fontSize: 28,
  },
  permInfo: {
    flex: 1,
  },
  permTitle: {
    color: colors.textPrimary,
    fontFamily: fonts.bodySemiBold,
    fontSize: 15,
    marginBottom: 4,
  },
  permDesc: {
    color: colors.textSecondary,
    fontSize: 13,
    fontFamily: fonts.body,
    lineHeight: 20,
  },
  privacyBox: {
    marginTop: 16,
    padding: 14,
    backgroundColor: '#00D4AA0A',
    borderWidth: 1,
    borderColor: colors.tealDim,
    borderRadius: borderRadius.md,
  },
  privacyTitle: {
    color: colors.teal,
    fontSize: 13,
    fontFamily: fonts.bodySemiBold,
    marginBottom: 4,
  },
  privacyText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontFamily: fonts.body,
    lineHeight: 18,
  },
});
