import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors, fonts } from '../src/theme';
import { Button } from '../src/components';

const { width } = Dimensions.get('window');

const slides = [
  {
    icon: '📩',
    title: 'Auto-track everything',
    desc: 'We read your SMS & emails so you never miss a transaction — from UPI, banks, or credit cards.',
  },
  {
    icon: '📊',
    title: 'Know where it goes',
    desc: 'Every rupee categorized. Food, transport, shopping — visualized in real time.',
  },
  {
    icon: '🔔',
    title: 'Smart alerts',
    desc: 'Get notified before you overspend. Set your own budget limits per category.',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const current = slides[step];

  const handleNext = () => {
    if (step < 2) {
      setStep(step + 1);
    } else {
      router.replace('/login');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.icon}>{current.icon}</Text>
        <Text style={styles.title}>{current.title}</Text>
        <Text style={styles.desc}>{current.desc}</Text>
        <View style={styles.dots}>
          {slides.map((_, i) => (
            <TouchableOpacity key={i} onPress={() => setStep(i)}>
              <View
                style={[
                  styles.dot,
                  {
                    width: i === step ? 24 : 8,
                    backgroundColor:
                      i === step ? colors.teal : colors.border,
                  },
                ]}
              />
            </TouchableOpacity>
          ))}
        </View>
      </View>
      <View style={styles.footer}>
        <Button
          title={step < 2 ? 'Next →' : 'Get Started'}
          onPress={handleNext}
        />
        {step < 2 && (
          <TouchableOpacity
            onPress={() => router.replace('/login')}
            style={styles.skipBtn}
          >
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        )}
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
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
  },
  icon: {
    fontSize: 72,
    marginBottom: 32,
  },
  title: {
    fontFamily: fonts.headingExtra,
    fontSize: 28,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: 16,
  },
  desc: {
    color: colors.textSecondary,
    fontSize: 16,
    fontFamily: fonts.body,
    textAlign: 'center',
    lineHeight: 26,
  },
  dots: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 48,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  footer: {
    paddingHorizontal: 28,
    paddingBottom: 48,
  },
  skipBtn: {
    alignItems: 'center',
    marginTop: 14,
    paddingVertical: 8,
  },
  skipText: {
    color: colors.textMuted,
    fontSize: 14,
    fontFamily: fonts.body,
  },
});
