import React, { useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { colors, fonts, fontSizes, radius, spacing } from '../../core/theme';
import { AppText } from './AppText';

interface AppInputProps extends TextInputProps {
  label?: string;
  error?: string | null;
  hint?: string;
}

export function AppInput({ label, error, hint, style, ...rest }: AppInputProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.container}>
      {label ? (
        <AppText weight="semiBold" size="sm" style={styles.label}>
          {label}
        </AppText>
      ) : null}
      <TextInput
        placeholderTextColor={colors.textTertiary}
        {...rest}
        onFocus={e => {
          setFocused(true);
          rest.onFocus?.(e);
        }}
        onBlur={e => {
          setFocused(false);
          rest.onBlur?.(e);
        }}
        style={[
          styles.input,
          focused && styles.inputFocused,
          error ? styles.inputError : null,
          rest.multiline ? styles.multiline : null,
          style,
        ]}
      />
      {hint && !error ? (
        <AppText weight="medium" size="xs" color={colors.textTertiary} style={styles.hint}>
          {hint}
        </AppText>
      ) : null}
      {error ? (
        <AppText weight="medium" size="xs" color={colors.danger} style={styles.error}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.lg,
  },
  label: {
    marginBottom: spacing.xs + 2,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontFamily: fonts.medium,
    fontSize: fontSizes.md,
    color: colors.text,
    minHeight: 48,
  },
  inputFocused: {
    borderColor: colors.black,
    borderWidth: 2,
    paddingHorizontal: spacing.lg - 0.5,
    paddingVertical: spacing.md - 0.5,
  },
  inputError: {
    borderColor: colors.danger,
    backgroundColor: colors.dangerSoft,
  },
  multiline: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
  hint: {
    marginTop: spacing.xs,
  },
  error: {
    marginTop: spacing.xs,
  },
});
