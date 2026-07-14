import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { getPreferredCurrency, resolveCurrency, setPreferredCurrency } from '../../../core/currencies';
import { initials } from '../../../core/format';
import { colors, radius, spacing } from '../../../core/theme';
import { AppButton } from '../../components/AppButton';
import { AppText } from '../../components/AppText';
import { Card } from '../../components/Card';
import { CurrencyPicker } from '../../components/CurrencyPicker';
import { Enter } from '../../components/Enter';
import { PageHeader } from '../../components/PageHeader';
import { Screen } from '../../components/Screen';
import { useAuthStore } from '../../state/authStore';

export function SettingsScreen() {
  const user = useAuthStore(state => state.user);
  const logout = useAuthStore(state => state.logout);
  const [loggingOut, setLoggingOut] = useState(false);
  const [currency, setCurrency] = useState('USD');
  const displayName = user?.business_name || user?.full_name || 'Account';

  useEffect(() => {
    void getPreferredCurrency().then(setCurrency);
  }, []);

  const handleCurrencyChange = async (code: string) => {
    setCurrency(code);
    await setPreferredCurrency(code);
  };

  const handleLogout = () => {
    Alert.alert('Log out', 'You will need to log in again on this device.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: async () => {
          setLoggingOut(true);
          await logout();
        },
      },
    ]);
  };

  return (
    <Screen>
      <Enter delay={40}>
        <PageHeader title="Settings" subtitle="Account and workspace preferences." />
      </Enter>

      <Enter delay={100}>
        <Card style={styles.card}>
          <View style={styles.profileRow}>
            <View style={styles.avatar}>
              <AppText weight="bold" size="lg" color={colors.primaryInk}>
                {initials(displayName)}
              </AppText>
            </View>
            <View style={styles.profileCopy}>
              <AppText weight="bold" size="lg">
                {user?.full_name}
              </AppText>
              <AppText weight="medium" size="sm" color={colors.textSecondary}>
                {user?.email}
              </AppText>
              {user?.business_name ? (
                <AppText weight="medium" size="sm" color={colors.textTertiary} style={styles.biz}>
                  {user.business_name}
                </AppText>
              ) : null}
            </View>
          </View>
        </Card>
      </Enter>

      <Enter delay={180}>
        <Card style={styles.card}>
          <AppText weight="semiBold" size="xs" color={colors.textTertiary} style={styles.sectionLabel}>
            Default currency
          </AppText>
          <AppText weight="medium" size="sm" color={colors.textSecondary} style={styles.currencyHint}>
            Used for new invoices and your Money Desk totals.
          </AppText>
          <CurrencyPicker
            value={currency}
            onChange={code => void handleCurrencyChange(code)}
            extras={[currency]}
          />
          <AppText weight="medium" size="xs" color={colors.textTertiary}>
            Currently {resolveCurrency(currency).label} ({currency})
          </AppText>
        </Card>
      </Enter>

      <Enter delay={260}>
        <AppButton
          title="Log out"
          variant="dangerOutline"
          onPress={handleLogout}
          loading={loggingOut}
        />
      </Enter>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.lg,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileCopy: {
    flex: 1,
  },
  biz: {
    marginTop: 2,
  },
  sectionLabel: {
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing.xs,
  },
  currencyHint: {
    marginBottom: spacing.md,
  },
});
