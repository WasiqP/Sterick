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
import { IconBack } from '../../components/Icons';
import { Screen } from '../../components/Screen';
import { useAuthStore } from '../../state/authStore';
import type { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const register = useAuthStore(state => state.register);
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!fullName.trim() || !email.trim() || !password) {
      setError('Name, email and password are required');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await register({
        full_name: fullName.trim(),
        business_name: businessName.trim() || undefined,
        email: email.trim().toLowerCase(),
        password,
      });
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
          <AppText
            weight="semiBold"
            size="sm"
            color={colors.textSecondary}
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            style={styles.back}>
            <IconBack size={12} color={colors.textSecondary} /> Back to sign in
          </AppText>
          <AppText weight="bold" size="xxl" style={styles.headline}>
            Your money desk starts here.
          </AppText>
          <AppText weight="medium" size="md" color={colors.textSecondary}>
            One place for invoices, clients, and shareable payment links.
          </AppText>
        </View>
      </Enter>

      <Enter delay={140}>
        <View style={styles.panel}>
          <AppText weight="bold" size="xl" style={styles.panelTitle}>
            Create account
          </AppText>
          <AppText weight="medium" size="sm" color={colors.textSecondary} style={styles.panelTag}>
            Set up your desk — then send your first invoice.
          </AppText>

          <AppInput
            label="Full name"
            value={fullName}
            onChangeText={setFullName}
            placeholder="Jane Doe"
          />
          <AppInput
            label="Business name"
            value={businessName}
            onChangeText={setBusinessName}
            placeholder="Jane Studio"
            hint="Optional — shown on invoices"
          />
          <AppInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="you@business.com"
          />
          <AppInput
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="At least 8 characters"
            hint="Minimum 8 characters"
          />

          {error ? <AlertBanner message={error} /> : null}

          <AppButton
            title="Create account"
            variant="accent"
            onPress={handleRegister}
            loading={loading}
          />
        </View>
      </Enter>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
    gap: spacing.sm,
  },
  back: {
    marginBottom: spacing.sm,
  },
  headline: {
    marginTop: spacing.md,
    letterSpacing: -0.7,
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
});
