import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, spacing } from '../../core/theme';
import { AppText } from './AppText';

interface PageHeaderProps {
  kicker?: string;
  title: string;
  subtitle?: string;
  actionTitle?: string;
  onAction?: () => void;
  onBack?: () => void;
}

export function PageHeader({
  kicker,
  title,
  subtitle,
  actionTitle,
  onAction,
  onBack,
}: PageHeaderProps) {
  return (
    <View style={styles.wrap}>
      {onBack ? (
        <Pressable onPress={onBack} hitSlop={12} style={styles.back}>
          <AppText weight="semiBold" size="sm" color={colors.textSecondary}>
            ← Back
          </AppText>
        </Pressable>
      ) : null}
      <View style={styles.row}>
        <View style={styles.copy}>
          {kicker ? (
            <AppText weight="semiBold" size="xs" color={colors.textTertiary} style={styles.kicker}>
              {kicker}
            </AppText>
          ) : null}
          <AppText weight="bold" size="xxl">
            {title}
          </AppText>
          {subtitle ? (
            <AppText weight="medium" size="sm" color={colors.textSecondary} style={styles.subtitle}>
              {subtitle}
            </AppText>
          ) : null}
        </View>
        {actionTitle && onAction ? (
          <Pressable onPress={onAction} style={styles.action}>
            <AppText weight="semiBold" size="sm" color={colors.primaryInk}>
              {actionTitle}
            </AppText>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: spacing.xl,
  },
  back: {
    marginBottom: spacing.md,
    alignSelf: 'flex-start',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  copy: {
    flex: 1,
  },
  kicker: {
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing.xs,
  },
  subtitle: {
    marginTop: spacing.xs + 2,
  },
  action: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderRadius: 10,
    marginTop: 2,
  },
});
