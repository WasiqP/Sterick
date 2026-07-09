import React, { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { initials } from '../../../core/format';
import { colors, radius, spacing } from '../../../core/theme';
import { AppButton } from '../../components/AppButton';
import { AppText } from '../../components/AppText';
import { Card } from '../../components/Card';
import { PageHeader } from '../../components/PageHeader';
import { Screen } from '../../components/Screen';
import { useAuthStore } from '../../state/authStore';

export function SettingsScreen() {
  const user = useAuthStore(state => state.user);
  const logout = useAuthStore(state => state.logout);
  const [loggingOut, setLoggingOut] = useState(false);
  const displayName = user?.business_name || user?.full_name || 'Account';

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
      <PageHeader title="Settings" subtitle="Account and workspace preferences." />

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

      <Card variant="muted" style={styles.noteCard}>
        <AppText weight="semiBold" size="sm">
          Static mode
        </AppText>
        <AppText weight="medium" size="sm" color={colors.textSecondary} style={styles.noteBody}>
          The app is using mock data while the frontend is being refined. Flip USE_STATIC_DATA off
          in config when the API is ready again.
        </AppText>
      </Card>

      <AppButton title="Log out" variant="dangerOutline" onPress={handleLogout} loading={loggingOut} />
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
    borderRadius: radius.pill,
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
  noteCard: {
    marginBottom: spacing.xl,
  },
  noteBody: {
    marginTop: spacing.sm,
  },
});
