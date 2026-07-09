import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '../../core/theme';
import { AppText } from './AppText';
import { StatusBadge } from './StatusBadge';
import type { InvoiceStatus } from '../../domain/entities';

interface ListRowProps {
  title: string;
  subtitle?: string;
  amount?: string;
  status?: InvoiceStatus;
  trailing?: string;
  onPress: () => void;
}

export function ListRow({ title, subtitle, amount, status, trailing, onPress }: ListRowProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.left}>
        <AppText weight="bold" size="md">
          {title}
        </AppText>
        {subtitle ? (
          <AppText weight="medium" size="sm" color={colors.textSecondary} style={styles.subtitle}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      <View style={styles.right}>
        {amount ? (
          <AppText weight="bold" size="md">
            {amount}
          </AppText>
        ) : null}
        {status ? (
          <View style={styles.badgeWrap}>
            <StatusBadge status={status} />
          </View>
        ) : null}
        {trailing ? (
          <AppText weight="medium" size="sm" color={colors.textTertiary}>
            {trailing}
          </AppText>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  left: {
    flex: 1,
    marginRight: spacing.md,
  },
  subtitle: {
    marginTop: 2,
  },
  right: {
    alignItems: 'flex-end',
  },
  badgeWrap: {
    marginTop: spacing.xs + 2,
  },
});
