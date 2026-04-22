import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, fonts, borderRadius } from '../src/theme';
import { Button } from '../src/components';

export default function PrivacyPolicyScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Button label="← Back" variant="ghost" onPress={() => router.back()} />
        <Text style={styles.headerTitle}>Privacy Policy</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.updated}>Last updated: April 22, 2026</Text>

        {[
          { title: '1. Information We Collect', body: 'We collect your phone number for authentication, transaction data you enter manually, and SMS data (with your permission) to auto-track transactions from bank messages. If you sign in with Google, we receive your name, email, and profile picture.' },
          { title: '2. How We Use Your Data', body: 'Your data is used solely to provide the Fintrak service: tracking expenses, managing budgets, and generating spending insights. We do not sell your data to third parties.' },
          { title: '3. SMS Processing', body: 'When you enable SMS tracking, bank transaction messages are sent to our servers for parsing. We only process transactional SMS (debits, credits) and never read personal messages. Processed data is stored as transaction records.' },
          { title: '4. Data Storage', body: 'Your data is stored securely on our servers with encryption in transit (HTTPS) and at rest. Authentication tokens are stored securely on your device using platform-specific secure storage.' },
          { title: '5. Data Deletion', body: 'You can delete your account at any time from the Profile screen. This permanently removes all your data including transactions, budgets, categories, and notifications.' },
          { title: '6. Third-Party Services', body: 'We use Fast2SMS for OTP delivery, Google OAuth for social login, and may use Ollama (on-device or server-side) for SMS parsing. These services have their own privacy policies.' },
          { title: '7. Changes', body: 'We may update this policy from time to time. We will notify you of significant changes through the app.' },
          { title: '8. Contact', body: 'For privacy concerns, email us at technovert.yogi@gmail.com' },
        ].map((section) => (
          <View key={section.title} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={styles.sectionBody}>{section.body}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, paddingTop: 50 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 12 },
  headerTitle: { fontFamily: fonts.headingExtra, fontSize: 18, color: colors.textPrimary },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 24, paddingBottom: 40 },
  updated: { color: colors.textMuted, fontSize: 12, fontFamily: fonts.body, marginBottom: 20 },
  section: { marginBottom: 20 },
  sectionTitle: { color: colors.textPrimary, fontSize: 15, fontFamily: fonts.bodySemiBold, marginBottom: 8 },
  sectionBody: { color: colors.textSecondary, fontSize: 14, fontFamily: fonts.body, lineHeight: 22 },
});
