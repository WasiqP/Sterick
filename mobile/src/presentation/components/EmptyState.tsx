import React from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '../../core/theme';
import { AppButton } from './AppButton';
import { AppText } from './AppText';

interface EmptyStateProps {
  title: string;
  subtitle?: string;
  actionTitle?: string;
  onAction?: () => void;
}

export function EmptyState({ title, subtitle, actionTitle, onAction }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <View style={styles.icon}>
        <AppText weight="bold" size="lg" color={colors.primaryInk}>
          S
        </AppText>
      </View>
      <AppText weight="bold" size="lg" center style={styles.title}>
        {title}
      </AppText>
      {subtitle ? (
        <AppText weight="medium" size="sm" color={colors.textSecondary} center style={styles.subtitle}>
          {subtitle}
        </AppText>
      ) : null}
      {actionTitle && onAction ? (
        <AppButton title={actionTitle} variant="accent" onPress={onAction} style={styles.action} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: spacing.xxxl,
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderStyle: 'dashed',
  },
  icon: {
    width: 48,
    height: 48,
    borderRadius: radius.sm,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    letterSpacing: -0.3,
  },
  subtitle: {
    marginTop: spacing.sm,
    maxWidth: 280,
    lineHeight: 20,
  },
  action: {
    marginTop: spacing.xl,
    alignSelf: 'stretch',
  },
});
