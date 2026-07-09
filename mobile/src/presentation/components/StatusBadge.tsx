import React from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '../../core/theme';
import type { InvoiceStatus } from '../../domain/entities';
import { AppText } from './AppText';

const STATUS_STYLES: Record<InvoiceStatus, { bg: string; fg: string }> = {
  draft: { bg: colors.statusDraftBg, fg: colors.statusDraft },
  sent: { bg: colors.statusSentBg, fg: colors.statusSent },
  paid: { bg: colors.statusPaidBg, fg: colors.statusPaid },
  overdue: { bg: colors.statusOverdueBg, fg: colors.statusOverdue },
};

export function StatusBadge({ status }: { status: InvoiceStatus }) {
  const tone = STATUS_STYLES[status];
  return (
    <View style={[styles.badge, { backgroundColor: tone.bg }]}>
      <AppText weight="bold" size="xs" color={tone.fg} style={styles.label}>
        {status}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
  },
  label: {
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
});
