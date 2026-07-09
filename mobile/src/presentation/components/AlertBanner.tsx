import React from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '../../core/theme';
import { AppText } from './AppText';

interface AlertBannerProps {
  message: string;
  variant?: 'error' | 'info';
}

export function AlertBanner({ message, variant = 'error' }: AlertBannerProps) {
  return (
    <View style={[styles.banner, variant === 'info' ? styles.info : styles.error]}>
      <AppText
        weight="semiBold"
        size="sm"
        color={variant === 'info' ? colors.info : colors.danger}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    marginBottom: spacing.lg,
  },
  error: {
    backgroundColor: colors.dangerSoft,
    borderColor: '#F0B4B4',
  },
  info: {
    backgroundColor: colors.infoSoft,
    borderColor: '#B6D0F0',
  },
});
