import React from 'react';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, spacing } from '../../core/theme';
import { AppText } from './AppText';

type ChipProps = {
  label: string;
  active?: boolean;
  onPress: () => void;
  tone?: 'default' | 'ink';
  style?: StyleProp<ViewStyle>;
};

export function Chip({ label, active = false, onPress, tone = 'default', style }: ChipProps) {
  const ink = tone === 'ink';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [
        styles.chip,
        active && (ink ? styles.chipActiveInk : styles.chipActive),
        pressed && styles.pressed,
        style,
      ]}>
      <AppText
        weight="semiBold"
        size="sm"
        color={active ? (ink ? colors.primary : colors.primary) : colors.textSecondary}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  chipActive: {
    backgroundColor: colors.black,
    borderColor: colors.black,
  },
  chipActiveInk: {
    backgroundColor: colors.black,
    borderColor: colors.black,
  },
  pressed: {
    opacity: 0.88,
  },
});
