import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { colors, radius, spacing } from '../../../core/theme';
import { extractErrorMessage } from '../../../data/api/httpClient';
import { AlertBanner } from '../../components/AlertBanner';
import { AppButton } from '../../components/AppButton';
import { AppInput } from '../../components/AppInput';
import { AppText } from '../../components/AppText';
import { Enter } from '../../components/Enter';
import { Screen } from '../../components/Screen';
import { useAuthStore } from '../../state/authStore';
import type { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const login = useAuthStore(state => state.login);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError('Enter your email and password');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await login(email.trim().toLowerCase(), password);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Enter delay={40}>
        <View style={styles.hero}>
          <View style={styles.brandRow}>
            <View style={styles.mark}>
              <AppText weight="bold" size="lg" color={colors.primaryInk}>
                S
              </AppText>
            </View>
            <AppText weight="bold" size="xl" color={colors.primaryInk}>
              Sterick
            </AppText>
          </View>
          <AppText weight="bold" size="xxl" style={styles.headline}>
            Get paid like a business.
          </AppText>
          <AppText weight="medium" size="md" color={colors.textSecondary} style={styles.sub}>
            See what’s owed. Send a serious invoice. Share a link that gets you paid.
          </AppText>
        </View>
      </Enter>

      <Enter delay={160}>
        <View style={styles.panel}>
          <AppText weight="bold" size="xl" style={styles.panelTitle}>
            Sign in
          </AppText>
          <AppText weight="medium" size="sm" color={colors.textSecondary} style={styles.panelTag}>
            Open your desk and check what’s outstanding.
          </AppText>

          <AppInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
            placeholder="you@business.com"
          />
          <AppInput
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="password"
            placeholder="Your password"
          />

          {error ? <AlertBanner message={error} /> : null}

          <AppButton title="Sign in" variant="accent" onPress={handleLogin} loading={loading} />
          <AppButton
            title="Create an account"
            variant="outline"
            onPress={() => navigation.navigate('Register')}
            style={styles.secondary}
          />
        </View>
      </Enter>

      <Enter delay={280}>
        <AppText weight="medium" size="sm" color={colors.textTertiary} center style={styles.footer}>
          Money Desk for freelancers
        </AppText>
      </Enter>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    marginTop: spacing.xl,
    marginBottom: spacing.xl,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
    marginBottom: spacing.xl,
  },
  mark: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headline: {
    marginBottom: spacing.sm,
    letterSpacing: -0.7,
  },
  sub: {
    lineHeight: 22,
  },
  panel: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    padding: spacing.xl,
  },
  panelTitle: {
    letterSpacing: -0.4,
    marginBottom: spacing.xs,
  },
  panelTag: {
    marginBottom: spacing.xl,
  },
  secondary: {
    marginTop: spacing.md,
  },
  footer: {
    marginTop: spacing.xxl,
    letterSpacing: 0.4,
  },
});
