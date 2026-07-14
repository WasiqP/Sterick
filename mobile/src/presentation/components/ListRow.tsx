import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '../../core/theme';
import type { InvoiceStatus } from '../../domain/entities';
import { AppText } from './AppText';
import { StatusBadge } from './StatusBadge';

interface ListRowProps {
  title: string;
  subtitle?: string;
  amount?: string;
  status?: InvoiceStatus;
  trailing?: string;
  stub?: string;
  onPress: () => void;
}

export function ListRow({
  title,
  subtitle,
  amount,
  status,
  trailing,
  stub,
  onPress,
}: ListRowProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      {stub ? (
        <View style={styles.stub} accessibilityElementsHidden>
          <AppText weight="bold" size="xs" color={colors.primary} style={styles.stubText}>
            {stub}
          </AppText>
        </View>
      ) : null}
      <View style={styles.body}>
        <View style={styles.left}>
          {status ? (
            <View style={styles.meta}>
              <StatusBadge status={status} />
              <AppText weight="medium" size="xs" color={colors.textTertiary}>
                {title}
              </AppText>
            </View>
          ) : (
            <AppText weight="bold" size="md">
              {title}
            </AppText>
          )}
          {subtitle ? (
            <AppText
              weight={status ? 'bold' : 'medium'}
              size={status ? 'md' : 'sm'}
              color={status ? colors.text : colors.textSecondary}
              style={styles.subtitle}>
              {subtitle}
            </AppText>
          ) : null}
          {amount && status ? (
            <AppText weight="bold" size="lg" style={styles.amount}>
              {amount}
            </AppText>
          ) : null}
        </View>
        {!status ? (
          <View style={styles.right}>
            {amount ? (
              <AppText weight="bold" size="md">
                {amount}
              </AppText>
            ) : null}
            {trailing ? (
              <AppText weight="medium" size="sm" color={colors.textTertiary}>
                {trailing}
              </AppText>
            ) : null}
          </View>
        ) : null}
        {trailing && status ? (
          <AppText weight="medium" size="sm" color={colors.textTertiary} style={styles.trailing}>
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
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.black,
    borderRadius: radius.md,
    marginBottom: spacing.md,
    overflow: 'hidden',
    minHeight: 88,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  stub: {
    width: 36,
    backgroundColor: colors.black,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
  },
  stubText: {
    letterSpacing: 1,
    transform: [{ rotate: '-90deg' }],
    width: 64,
    textAlign: 'center',
  },
  body: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  left: {
    flex: 1,
    marginRight: spacing.md,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  subtitle: {
    marginTop: 2,
  },
  amount: {
    marginTop: spacing.sm,
    letterSpacing: -0.4,
  },
  right: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  trailing: {
    marginLeft: spacing.sm,
  },
});
