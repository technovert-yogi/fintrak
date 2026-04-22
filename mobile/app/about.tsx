import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, fonts, borderRadius } from '../src/theme';
import { Card, Button } from '../src/components';

export default function AboutScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Button label="← Back" variant="ghost" onPress={() => router.back()} />
        <Text style={styles.headerTitle}>About Fintrak</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.logoSection}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>₹</Text>
          </View>
          <Text style={styles.appName}>Fintrak</Text>
          <Text style={styles.version}>Version 1.0.0</Text>
        </View>

        <Card>
          <Text style={styles.description}>
            Fintrak is your personal finance companion that helps you track expenses, manage budgets, and gain insights into your spending habits.
          </Text>
        </Card>

        <Text style={styles.sectionLabel}>FEATURES</Text>
        <Card noPadding>
          {[
            { icon: '📊', title: 'Smart Tracking', desc: 'Auto-track transactions from bank SMS' },
            { icon: '🎯', title: 'Budget Management', desc: 'Set monthly budgets and track spending' },
            { icon: '📈', title: 'Insights', desc: 'Category-wise spending breakdown' },
            { icon: '🔔', title: 'Alerts', desc: 'Get notified when nearing budget limits' },
          ].map((feature, i) => (
            <View key={feature.title} style={[styles.featureRow, i < 3 && styles.featureBorder]}>
              <Text style={styles.featureIcon}>{feature.icon}</Text>
              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>{feature.title}</Text>
                <Text style={styles.featureDesc}>{feature.desc}</Text>
              </View>
            </View>
          ))}
        </Card>

        <Text style={styles.sectionLabel}>DEVELOPER</Text>
        <Card>
          <Text style={styles.devName}>Technovert</Text>
          <Text style={styles.devInfo}>Built with React Native (Expo) & NestJS</Text>
        </Card>

        <Text style={styles.footer}>Made with ❤️ in India</Text>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  headerTitle: {
    fontFamily: fonts.headingExtra,
    fontSize: 18,
    color: colors.textPrimary,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 12,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  logoText: {
    fontSize: 36,
    color: colors.bg,
    fontFamily: fonts.headingExtra,
  },
  appName: {
    fontFamily: fonts.headingExtra,
    fontSize: 28,
    color: colors.textPrimary,
  },
  version: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 4,
  },
  description: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 22,
    textAlign: 'center',
  },
  sectionLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    fontFamily: fonts.bodySemiBold,
    letterSpacing: 0.5,
    marginBottom: 10,
    marginTop: 20,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  featureBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  featureIcon: {
    fontSize: 24,
    width: 32,
    textAlign: 'center',
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    color: colors.textPrimary,
  },
  featureDesc: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  devName: {
    fontFamily: fonts.heading,
    fontSize: 16,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  devInfo: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 4,
  },
  footer: {
    textAlign: 'center',
    color: colors.textMuted,
    fontSize: 12,
    fontFamily: fonts.body,
    marginTop: 24,
  },
});
