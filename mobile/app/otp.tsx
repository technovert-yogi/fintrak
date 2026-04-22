import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { colors, fonts } from '../src/theme';
import { Button, OTPInput } from '../src/components';
import { useAuthStore } from '../src/stores/auth';

export default function OTPScreen() {
  const router = useRouter();
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [countdown, setCountdown] = useState(30);
  const verifyOtp = useAuthStore((s) => s.verifyOtp);

  useEffect(() => {
    if (countdown > 0) {
      const t = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [countdown]);

  const handleVerify = async () => {
    const otpString = otp.join('');
    if (otpString.length < 6) {
      Alert.alert('Invalid', 'Please enter the complete 6-digit OTP');
      return;
    }
    try {
      await verifyOtp(phone || '', otpString);
      const currentUser = useAuthStore.getState().user;
      if (currentUser?.isSetupComplete) {
        router.replace('/(tabs)/dashboard');
      } else {
        router.replace('/setup');
      }
    } catch {
      Alert.alert('Error', 'Invalid OTP. Please try again.');
    }
  };

  const displayPhone = phone
    ? `${phone.slice(0, 3)} ${phone.slice(3, 8)} ${phone.slice(8)}`
    : '';

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
        >
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>

        <Text style={styles.heading}>Enter OTP 🔐</Text>
        <Text style={styles.subtitle}>Sent to {displayPhone}</Text>

        <View style={styles.otpContainer}>
          <OTPInput value={otp} onChange={setOtp} />
        </View>

        <Button title="Verify OTP →" onPress={handleVerify} />

        <View style={styles.resend}>
          <Text style={styles.resendText}>Didn't receive? </Text>
          <TouchableOpacity
            disabled={countdown > 0}
            onPress={async () => {
              setCountdown(30);
              try {
                await useAuthStore.getState().sendOtp(phone || '');
              } catch {
                Alert.alert('Error', 'Failed to resend OTP.');
              }
            }}
          >
            <Text
              style={[
                styles.resendAction,
                countdown > 0 && { opacity: 0.5 },
              ]}
            >
              {countdown > 0 ? `Resend in ${countdown}s` : 'Resend OTP'}
            </Text>
          </TouchableOpacity>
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
  backBtn: {
    marginBottom: 32,
  },
  backText: {
    color: colors.textSecondary,
    fontSize: 22,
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
    marginBottom: 40,
  },
  otpContainer: {
    marginBottom: 40,
  },
  resend: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  resendText: {
    color: colors.textMuted,
    fontSize: 14,
    fontFamily: fonts.body,
  },
  resendAction: {
    color: colors.teal,
    fontSize: 14,
    fontFamily: fonts.bodySemiBold,
  },
});
