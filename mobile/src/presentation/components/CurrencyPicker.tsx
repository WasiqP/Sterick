import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { resolveCurrency, searchCurrencies } from '../../core/currencies';
import { colors, fonts, fontSizes, radius, spacing } from '../../core/theme';
import { AppText } from './AppText';
import { IconChevronDown, IconSearch } from './Icons';

type CurrencyPickerProps = {
  value: string;
  onChange: (code: string) => void;
  label?: string;
  extras?: string[];
  variant?: 'field' | 'desk';
};

export function CurrencyPicker({
  value,
  onChange,
  label,
  extras = [],
  variant = 'field',
}: CurrencyPickerProps) {
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const selected = resolveCurrency(value);
  const options = useMemo(() => searchCurrencies(query, extras), [query, extras]);
  const searching = query.trim().length > 0;

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  const pick = (code: string) => {
    onChange(code);
    setOpen(false);
  };

  return (
    <View style={variant === 'field' ? styles.fieldWrap : undefined}>
      {label ? (
        <AppText weight="semiBold" size="sm" style={styles.label}>
          {label}
        </AppText>
      ) : null}

      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={label ?? 'Currency'}
        style={({ pressed }) => [
          variant === 'desk' ? styles.triggerDesk : styles.triggerField,
          pressed && styles.pressed,
        ]}>
        <AppText
          weight="bold"
          size="sm"
          color={variant === 'desk' ? colors.white : colors.text}
          style={styles.code}>
          {selected.code}
        </AppText>
        {variant === 'field' ? (
          <AppText weight="medium" size="sm" color={colors.textSecondary} style={styles.name}>
            {selected.label}
          </AppText>
        ) : null}
        <IconChevronDown
          size={14}
          color={variant === 'desk' ? colors.primary : colors.textTertiary}
        />
      </Pressable>

      <Modal visible={open} animationType="slide" transparent onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)} />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, spacing.lg) }]}>
          <View style={styles.handle} />
          <AppText weight="bold" size="lg" style={styles.sheetTitle}>
            Currency
          </AppText>

          <View style={styles.searchRow}>
            <IconSearch size={16} color={colors.textTertiary} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search currencies…"
              placeholderTextColor={colors.textTertiary}
              style={styles.searchInput}
              autoFocus
              autoCorrect={false}
              autoCapitalize="characters"
            />
          </View>

          <AppText weight="semiBold" size="xs" color={colors.textTertiary} style={styles.hint}>
            {searching
              ? options.length === 0
                ? 'No matches'
                : `${options.length} result${options.length === 1 ? '' : 's'}`
              : 'Main currencies'}
          </AppText>

          <FlatList
            data={options}
            keyExtractor={item => item.code}
            keyboardShouldPersistTaps="handled"
            style={styles.list}
            renderItem={({ item }) => {
              const active = item.code === selected.code;
              return (
                <Pressable
                  onPress={() => pick(item.code)}
                  style={({ pressed }) => [
                    styles.option,
                    active && styles.optionActive,
                    pressed && styles.pressed,
                  ]}>
                  <AppText weight="bold" size="sm" style={styles.optionCode}>
                    {item.code}
                  </AppText>
                  <AppText weight="medium" size="sm" color={colors.textSecondary}>
                    {item.label}
                  </AppText>
                </Pressable>
              );
            }}
          />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  fieldWrap: {
    marginBottom: spacing.lg,
  },
  label: {
    marginBottom: spacing.xs + 2,
  },
  triggerField: {
    minHeight: 48,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  triggerDesk: {
    minHeight: 42,
    backgroundColor: 'rgba(10,10,10,0.92)',
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  code: {
    letterSpacing: 0.4,
  },
  name: {
    flex: 1,
  },
  pressed: {
    opacity: 0.88,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(10,10,10,0.45)',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    maxHeight: '72%',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.borderStrong,
    marginBottom: spacing.md,
  },
  sheetTitle: {
    marginBottom: spacing.md,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    minHeight: 44,
    marginBottom: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: fontSizes.sm,
    color: colors.text,
    paddingVertical: spacing.sm,
  },
  hint: {
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing.sm,
    marginTop: spacing.xs,
  },
  list: {
    flexGrow: 0,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  optionActive: {
    backgroundColor: 'rgba(10,10,10,0.04)',
    marginHorizontal: -spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
  },
  optionCode: {
    minWidth: 40,
    letterSpacing: 0.4,
  },
});
