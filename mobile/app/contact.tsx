import { View, Text, ScrollView, TouchableOpacity, Linking, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, fonts, borderRadius } from '../src/theme';
import { Card, Button } from '../src/components';

const PHONE = '+919056605610';
const EMAIL = 'technovert.yogi@gmail.com';

export default function ContactScreen() {
  const router = useRouter();

  const handleCall = () => Linking.openURL(`tel:${PHONE}`);
  const handleEmail = () => Linking.openURL(`mailto:${EMAIL}`);
  const handleWhatsApp = () => Linking.openURL(`https://wa.me/919056605610`);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Button label="← Back" variant="ghost" onPress={() => router.back()} />
        <Text style={styles.headerTitle}>Contact Us</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.heroSection}>
          <Text style={styles.heroEmoji}>💬</Text>
          <Text style={styles.heroTitle}>Get in Touch</Text>
          <Text style={styles.heroDesc}>
            Have questions, feedback, or need help? We'd love to hear from you.
          </Text>
        </View>

        <Text style={styles.sectionLabel}>REACH US</Text>
        <Card noPadding>
          <TouchableOpacity style={[styles.contactRow, styles.contactBorder]} onPress={handleCall}>
            <Text style={styles.contactIcon}>📞</Text>
            <View style={styles.contactContent}>
              <Text style={styles.contactLabel}>Phone</Text>
              <Text style={styles.contactValue}>+91 90566 05610</Text>
            </View>
            <Text style={styles.contactAction}>Call</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.contactRow, styles.contactBorder]} onPress={handleEmail}>
            <Text style={styles.contactIcon}>📧</Text>
            <View style={styles.contactContent}>
              <Text style={styles.contactLabel}>Email</Text>
              <Text style={styles.contactValue}>{EMAIL}</Text>
            </View>
            <Text style={styles.contactAction}>Mail</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.contactRow} onPress={handleWhatsApp}>
            <Text style={styles.contactIcon}>💬</Text>
            <View style={styles.contactContent}>
              <Text style={styles.contactLabel}>WhatsApp</Text>
              <Text style={styles.contactValue}>+91 90566 05610</Text>
            </View>
            <Text style={styles.contactAction}>Chat</Text>
          </TouchableOpacity>
        </Card>

        <Text style={styles.sectionLabel}>SUPPORT HOURS</Text>
        <Card>
          <Text style={styles.hoursText}>Monday - Saturday</Text>
          <Text style={styles.hoursTime}>10:00 AM - 7:00 PM IST</Text>
          <Text style={styles.hoursNote}>
            We typically respond within 24 hours.
          </Text>
        </Card>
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
  heroSection: {
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 12,
  },
  heroEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  heroTitle: {
    fontFamily: fonts.headingExtra,
    fontSize: 24,
    color: colors.textPrimary,
  },
  heroDesc: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  sectionLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    fontFamily: fonts.bodySemiBold,
    letterSpacing: 0.5,
    marginBottom: 10,
    marginTop: 20,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  contactBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  contactIcon: {
    fontSize: 22,
    width: 28,
    textAlign: 'center',
  },
  contactContent: {
    flex: 1,
  },
  contactLabel: {
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    color: colors.textPrimary,
  },
  contactValue: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
  },
  contactAction: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 13,
    color: colors.teal,
  },
  hoursText: {
    fontFamily: fonts.bodyMedium,
    fontSize: 15,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  hoursTime: {
    fontFamily: fonts.heading,
    fontSize: 18,
    color: colors.teal,
    textAlign: 'center',
    marginTop: 4,
  },
  hoursNote: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 8,
  },
});
