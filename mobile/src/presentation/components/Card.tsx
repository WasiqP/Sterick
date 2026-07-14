import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, spacing } from '../../core/theme';

interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  variant?: 'default' | 'dark' | 'muted' | 'dashed' | 'stage';
}

export function Card({ children, style, variant = 'default' }: CardProps) {
  return (
    <View
      style={[
        styles.card,
        variant === 'dark' && styles.dark,
        variant === 'muted' && styles.muted,
        variant === 'dashed' && styles.dashed,
        variant === 'stage' && styles.stage,
        style,
      ]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  dark: {
    backgroundColor: colors.black,
    borderColor: colors.black,
  },
  muted: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
  },
  dashed: {
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  stage: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    borderRadius: 0,
  },
});
