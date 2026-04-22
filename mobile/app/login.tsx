import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { colors, fonts, borderRadius } from '../src/theme';
import { Button } from '../src/components';
import { useAuthStore } from '../src/stores/auth';

WebBrowser.maybeCompleteAuthSession();

const GOOGLE_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID || '';

export default function LoginScreen() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const sendOtp = useAuthStore((s) => s.sendOtp);
  const googleLogin = useAuthStore((s) => s.googleLogin);

  const [request, response, promptAsync] = Google.useAuthRequest({
    webClientId: GOOGLE_CLIENT_ID,
    iosClientId: GOOGLE_CLIENT_ID,
  });

  useEffect(() => {
    if (response?.type === 'success') {
      const { id_token } = response.params;
      if (id_token) {
        handleGoogleToken(id_token);
      }
    }
  }, [response]);

  const handleGoogleToken = async (idToken: string) => {
    setIsGoogleLoading(true);
    try {
      await googleLogin(idToken);
      const currentUser = useAuthStore.getState().user;
      if (currentUser?.isSetupComplete) {
        router.replace('/(tabs)/dashboard');
      } else {
        router.replace('/setup');
      }
    } catch {
      Alert.alert('Error', 'Google sign-in failed. Please try again.');
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleSendOtp = async () => {
    if (phone.length < 10) {
      Alert.alert('Invalid', 'Please enter a valid 10-digit phone number');
      return;
    }
    try {
      await sendOtp(`+91${phone}`);
      router.push({ pathname: '/otp', params: { phone: `+91${phone}` } });
    } catch {
      Alert.alert('Error', 'Failed to send OTP. Please try again.');
    }
  };

  const handleGoogleLogin = async () => {
    if (!GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID === 'placeholder-google-client-id') {
      Alert.alert('Setup Required', 'Google Client ID is not configured.');
      return;
    }

    setIsGoogleLoading(true);
    try {
      await promptAsync();
    } catch {
      Alert.alert('Error', 'Google sign-in failed. Please try again.');
      setIsGoogleLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.heading}>Welcome back 👋</Text>
          <Text style={styles.subtitle}>
            Sign in to track your expenses
          </Text>
        </View>

        <Button
          title={isGoogleLoading ? 'Signing in...' : '🔵  Continue with Google'}
          variant="secondary"
          onPress={handleGoogleLogin}
          disabled={!request || isGoogleLoading}
        />

        <View style={styles.divider}>
          <View style={styles.line} />
          <Text style={styles.dividerText}>or use phone</Text>
          <View style={styles.line} />
        </View>

        <View>
          <Text style={styles.label}>Phone Number</Text>
          <View style={styles.phoneRow}>
            <View style={styles.countryCode}>
              <Text style={styles.countryText}>🇮🇳 +91</Text>
            </View>
            <TextInput
              style={styles.phoneInput}
              placeholder="9876543210"
              placeholderTextColor={colors.textMuted}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              maxLength={10}
            />
          </View>
        </View>

        <Button
          title="Send OTP →"
          onPress={handleSendOtp}
          style={{ marginTop: 8 }}
        />

        <View style={styles.terms}>
          <Text style={styles.termsText}>
            By continuing, you agree to our{' '}
            <Text style={styles.link}>Terms</Text> &{' '}
            <Text style={styles.link}>Privacy Policy</Text>
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    flex: 1,
    padding: 28,
    paddingTop: 60,
  },
  header: {
    marginBottom: 40,
  },
  heading: {
    fontSize: 28,
    fontFamily: fonts.headingExtra,
    color: colors.textPrimary,
    marginBottom: 8,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 15,
    fontFamily: fonts.body,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 24,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    color: colors.textMuted,
    fontSize: 13,
    fontFamily: fonts.body,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 13,
    fontFamily: fonts.bodyMedium,
    marginBottom: 8,
  },
  phoneRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  countryCode: {
    paddingHorizontal: 14,
    paddingVertical: 16,
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
  },
  countryText: {
    color: colors.textPrimary,
    fontSize: 15,
    fontFamily: fonts.bodySemiBold,
  },
  phoneInput: {
    flex: 1,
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
  terms: {
    marginTop: 'auto',
    alignItems: 'center',
  },
  termsText: {
    color: colors.textMuted,
    fontSize: 13,
    fontFamily: fonts.body,
    textAlign: 'center',
    lineHeight: 20,
  },
  link: {
    color: colors.teal,
  },
});
