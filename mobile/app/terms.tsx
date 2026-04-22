import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, fonts } from '../src/theme';
import { Button } from '../src/components';

export default function TermsScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Button label="← Back" variant="ghost" onPress={() => router.back()} />
        <Text style={styles.headerTitle}>Terms of Service</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.updated}>Last updated: April 22, 2026</Text>

        {[
          { title: '1. Acceptance', body: 'By using Fintrak, you agree to these terms. If you do not agree, please do not use the app.' },
          { title: '2. Service Description', body: 'Fintrak is a personal finance tracking application that helps you manage expenses, budgets, and gain spending insights. The service is provided "as is" without warranties.' },
          { title: '3. User Responsibilities', body: 'You are responsible for maintaining the security of your account and providing accurate information. You must not use the service for any illegal purpose.' },
          { title: '4. Data Accuracy', body: 'While we strive for accuracy in SMS parsing and transaction categorization, automated processing may occasionally make errors. You should verify transaction data for important financial decisions.' },
          { title: '5. Account Termination', body: 'You may delete your account at any time. We reserve the right to suspend or terminate accounts that violate these terms.' },
          { title: '6. Limitation of Liability', body: 'Fintrak is not a financial advisor. We are not liable for any financial decisions made based on data shown in the app. Use the information for personal tracking purposes only.' },
          { title: '7. Changes to Terms', body: 'We may modify these terms at any time. Continued use of the app after changes constitutes acceptance of the new terms.' },
          { title: '8. Contact', body: 'For questions about these terms, contact us at technovert.yogi@gmail.com' },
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
