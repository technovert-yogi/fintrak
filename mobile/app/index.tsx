import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, fonts } from '../src/theme';
import { useAuthStore } from '../src/stores/auth';

export default function SplashScreen() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (isAuthenticated && user?.isSetupComplete) {
        router.replace('/(tabs)/dashboard');
      } else if (isAuthenticated) {
        router.replace('/setup');
      } else {
        router.replace('/onboarding');
      }
    }, 2000);
    return () => clearTimeout(timer);
  }, [isAuthenticated, user]);

  return (
    <View style={styles.container}>
      <View style={styles.logoBox}>
        <Text style={styles.logoEmoji}>💸</Text>
      </View>
      <Text style={styles.appName}>Fintrak</Text>
      <Text style={styles.tagline}>Smart money. Zero effort.</Text>
      <View style={styles.dots}>
        {[0, 1, 2].map((i) => (
          <View
            key={i}
            style={[
              styles.dot,
              {
                width: i === 0 ? 24 : 8,
                backgroundColor: i === 0 ? colors.teal : colors.border,
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoBox: {
    width: 88,
    height: 88,
    borderRadius: 28,
    backgroundColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  logoEmoji: {
    fontSize: 40,
  },
  appName: {
    fontFamily: fonts.headingExtra,
    fontSize: 32,
    color: colors.textPrimary,
    letterSpacing: -0.5,
  },
  tagline: {
    color: colors.textMuted,
    fontSize: 14,
    fontFamily: fonts.body,
    marginTop: 8,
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
});
