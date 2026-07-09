import React from 'react';
import { StyleSheet, Text, type TextProps } from 'react-native';

import { colors, fonts, fontSizes } from '../../core/theme';

type Weight = 'regular' | 'medium' | 'semiBold' | 'bold';
type Size = keyof typeof fontSizes;

interface AppTextProps extends TextProps {
  weight?: Weight;
  size?: Size;
  color?: string;
  center?: boolean;
}

export function AppText({
  weight = 'medium',
  size = 'md',
  color = colors.text,
  center = false,
  style,
  ...rest
}: AppTextProps) {
  const dynamicStyle = {
    fontFamily: fonts[weight],
    fontSize: fontSizes[size],
    color,
    textAlign: center ? ('center' as const) : undefined,
  };
  return <Text {...rest} style={[styles.base, dynamicStyle, style]} />;
}

const styles = StyleSheet.create({
  base: {
    includeFontPadding: false,
  },
});
