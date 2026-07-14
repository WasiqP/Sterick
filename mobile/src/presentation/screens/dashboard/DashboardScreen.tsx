import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { getPreferredCurrency, setPreferredCurrency } from '../../../core/currencies';
import { formatMoney, formatMoneyParts } from '../../../core/format';
import { colors, spacing } from '../../../core/theme';
import { invoiceRepository } from '../../../data/repositories/invoiceRepository';
import type { DashboardStats, Invoice } from '../../../domain/entities';
import { AppText } from '../../components/AppText';
import { CurrencyPicker } from '../../components/CurrencyPicker';
import { EmptyState } from '../../components/EmptyState';
import { Enter } from '../../components/Enter';
import { IconPlus } from '../../components/Icons';
import { ListRow } from '../../components/ListRow';
import { Screen } from '../../components/Screen';
import { SkeletonList, SkeletonStats } from '../../components/Skeleton';
import type { AppStackParamList } from '../../navigation/types';
import { useAuthStore } from '../../state/authStore';

function isUnpaid(invoice: Invoice): boolean {
  return invoice.status !== 'paid';
}

function positiveTotal(invoice: Invoice): number {
  return Math.max(0, Number(invoice.total) || 0);
}

function startOfWeek(d: Date): Date {
  const date = new Date(d);
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  date.setDate(date.getDate() + diff);
  date.setHours(0, 0, 0, 0);
  return date;
}

function endOfWeek(d: Date): Date {
  const start = startOfWeek(d);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return end;
}

function parseDate(iso: string | null | undefined): Date | null {
  if (!iso) return null;
  const date = new Date(iso.includes('T') ? iso : `${iso}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function DashboardScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const user = useAuthStore(state => state.user);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [deskCurrency, setDeskCurrency] = useState('USD');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [dash, list, preferred] = await Promise.all([
        invoiceRepository.dashboard(),
        invoiceRepository.list(),
        getPreferredCurrency(),
      ]);
      setStats(dash);
      setInvoices(list);
      setDeskCurrency(preferred);
    } catch {
      // Keep last data; pull-to-refresh retries.
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const handleCurrencyChange = async (code: string) => {
    setDeskCurrency(code);
    await setPreferredCurrency(code);
  };

  const business = user?.business_name || user?.full_name || 'Your desk';

  const currencyExtras = useMemo(() => {
    const codes = new Set<string>([deskCurrency]);
    for (const inv of invoices) codes.add(inv.currency || 'USD');
    return [...codes];
  }, [deskCurrency, invoices]);

  const unpaid = useMemo(
    () =>
      invoices
        .filter(isUnpaid)
        .sort((a, b) => {
          const ad = parseDate(a.due_date)?.getTime() ?? Number.MAX_SAFE_INTEGER;
          const bd = parseDate(b.due_date)?.getTime() ?? Number.MAX_SAFE_INTEGER;
          if (a.status === 'overdue' && b.status !== 'overdue') return -1;
          if (b.status === 'overdue' && a.status !== 'overdue') return 1;
          return ad - bd;
        }),
    [invoices],
  );

  const unpaidInCurrency = useMemo(
    () => unpaid.filter(inv => (inv.currency || 'USD') === deskCurrency),
    [unpaid, deskCurrency],
  );

  const otherCurrencyCount = unpaid.length - unpaidInCurrency.length;

  const owedTotal = useMemo(
    () => unpaidInCurrency.reduce((sum, inv) => sum + positiveTotal(inv), 0),
    [unpaidInCurrency],
  );

  const paidTotal = useMemo(
    () =>
      invoices
        .filter(inv => inv.status === 'paid' && (inv.currency || 'USD') === deskCurrency)
        .reduce((sum, inv) => sum + positiveTotal(inv), 0),
    [invoices, deskCurrency],
  );

  const dueThisWeek = useMemo(() => {
    const now = new Date();
    const from = startOfWeek(now);
    const to = endOfWeek(now);
    return unpaidInCurrency.filter(inv => {
      const due = parseDate(inv.due_date);
      if (!due) return false;
      return due >= from && due <= to;
    }).length;
  }, [unpaidInCurrency]);

  const owedMoney = formatMoneyParts(owedTotal, deskCurrency);

  return (
    <Screen bleed refreshing={refreshing} onRefresh={onRefresh}>
      {loading ? (
        <View style={styles.padded}>
          <SkeletonStats />
          <SkeletonList rows={3} />
        </View>
      ) : (
        <>
          <Enter delay={40}>
            <View style={styles.stage}>
              <View style={styles.stageTop}>
                <View style={styles.stageCopy}>
                  <AppText weight="semiBold" size="xs" color={colors.primaryInk} style={styles.kicker}>
                    Money Desk · {business}
                  </AppText>
                  <AppText weight="bold" size="xxl" color={colors.primaryInk} style={styles.stageTitle}>
                    You’re owed
                  </AppText>
                </View>
                <View style={styles.stageActions}>
                  <CurrencyPicker
                    variant="desk"
                    value={deskCurrency}
                    onChange={code => void handleCurrencyChange(code)}
                    extras={currencyExtras}
                  />
                  <Pressable
                    onPress={() => navigation.navigate('InvoiceForm', {})}
                    style={styles.newBtn}
                    accessibilityRole="button"
                    accessibilityLabel="New invoice">
                    <IconPlus size={14} color={colors.primary} />
                    <AppText weight="semiBold" size="sm" color={colors.primary}>
                      New
                    </AppText>
                  </Pressable>
                </View>
              </View>

              <Enter delay={140}>
                <View style={styles.amountRow}>
                  {owedMoney.text.startsWith(owedMoney.currency) ? (
                    <>
                      <AppText weight="bold" size="hero" color={colors.primaryInk} style={styles.currency}>
                        {owedMoney.currency}
                      </AppText>
                      <AppText weight="bold" size="hero" color={colors.primaryInk} style={styles.amount}>
                        {owedMoney.amount}
                      </AppText>
                    </>
                  ) : (
                    <>
                      <AppText weight="bold" size="hero" color={colors.primaryInk} style={styles.amount}>
                        {owedMoney.amount}
                      </AppText>
                      <AppText weight="bold" size="hero" color={colors.primaryInk} style={styles.currency}>
                        {owedMoney.currency}
                      </AppText>
                    </>
                  )}
                </View>
              </Enter>

              <View style={styles.chipStrip}>
                <Enter delay={220}>
                  <View style={styles.deskChip}>
                    <AppText weight="semiBold" size="xs" color="rgba(255,255,255,0.5)" style={styles.chipLabel}>
                      Unpaid bills
                    </AppText>
                    <AppText weight="bold" size="lg" color={colors.white}>
                      {unpaidInCurrency.length}
                    </AppText>
                  </View>
                </Enter>
                <Enter delay={300}>
                  <View style={styles.deskChip}>
                    <AppText weight="semiBold" size="xs" color="rgba(255,255,255,0.5)" style={styles.chipLabel}>
                      Paid in
                    </AppText>
                    <AppText weight="bold" size="md" color={colors.white}>
                      {formatMoney(paidTotal, deskCurrency)}
                    </AppText>
                  </View>
                </Enter>
                <Enter delay={380}>
                  <View style={styles.deskChip}>
                    <AppText weight="semiBold" size="xs" color="rgba(255,255,255,0.5)" style={styles.chipLabel}>
                      Due this week
                    </AppText>
                    <AppText weight="bold" size="lg" color={colors.white}>
                      {dueThisWeek}
                    </AppText>
                  </View>
                </Enter>
              </View>
            </View>
          </Enter>

          <View style={styles.padded}>
            <Enter delay={420}>
              <View style={styles.sectionHeader}>
                <View style={{ flex: 1 }}>
                  <AppText weight="bold" size="lg">
                    Open invoices
                  </AppText>
                  <AppText weight="medium" size="xs" color={colors.textTertiary} style={styles.sectionHint}>
                    {otherCurrencyCount > 0
                      ? `${deskCurrency} only — ${otherCurrencyCount} open in other currencies`
                      : 'Tap a bill to open it'}
                  </AppText>
                </View>
                <Pressable onPress={() => navigation.navigate('Tabs', { screen: 'Invoices' })}>
                  <AppText weight="semiBold" size="sm" color={colors.textSecondary}>
                    Ledger
                  </AppText>
                </Pressable>
              </View>
            </Enter>

            {unpaidInCurrency.length === 0 ? (
              <Enter delay={480}>
                <EmptyState
                  title={
                    stats && stats.total_invoices === 0
                      ? 'Desk is empty'
                      : otherCurrencyCount > 0
                        ? `No open ${deskCurrency} invoices`
                        : 'Nothing outstanding'
                  }
                  subtitle={
                    stats && stats.total_invoices === 0
                      ? 'Create an invoice, share the link, get paid.'
                      : otherCurrencyCount > 0
                        ? 'Switch currency above to see the rest.'
                        : 'Every bill on this desk is paid. Nice.'
                  }
                  actionTitle={stats && stats.total_invoices === 0 ? 'Create invoice' : undefined}
                  onAction={
                    stats && stats.total_invoices === 0
                      ? () => navigation.navigate('InvoiceForm', {})
                      : undefined
                  }
                />
              </Enter>
            ) : (
              unpaidInCurrency.map((invoice, index) => (
                <Enter key={invoice.id} delay={480 + index * 70}>
                  <ListRow
                    title={invoice.invoice_number}
                    subtitle={invoice.client.name}
                    amount={formatMoney(positiveTotal(invoice), invoice.currency)}
                    status={invoice.status}
                    stub={invoice.invoice_number.replace(/^INV-?/i, '') || '—'}
                    onPress={() =>
                      navigation.navigate('InvoiceDetail', { invoiceId: invoice.id })
                    }
                  />
                </Enter>
              ))
            )}
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  padded: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
  },
  stage: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
    marginBottom: spacing.lg,
  },
  stageTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  stageCopy: {
    flex: 1,
  },
  kicker: {
    textTransform: 'uppercase',
    letterSpacing: 1,
    opacity: 0.65,
    marginBottom: spacing.sm,
  },
  stageTitle: {
    letterSpacing: -0.8,
  },
  stageActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  newBtn: {
    backgroundColor: colors.black,
    minHeight: 42,
    paddingHorizontal: spacing.md,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
    marginBottom: spacing.xl,
  },
  currency: {
    letterSpacing: -1,
  },
  amount: {
    letterSpacing: -1.4,
  },
  chipStrip: {
    gap: spacing.sm,
  },
  deskChip: {
    backgroundColor: 'rgba(10,10,10,0.92)',
    borderRadius: 6,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  chipLabel: {
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: spacing.lg,
    gap: spacing.md,
  },
  sectionHint: {
    marginTop: 4,
  },
});
