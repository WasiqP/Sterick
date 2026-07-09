import React, { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { formatDate, formatMoney } from '../../../core/format';
import { colors, radius, spacing } from '../../../core/theme';
import { invoiceRepository } from '../../../data/repositories/invoiceRepository';
import type { Invoice, InvoiceStatus } from '../../../domain/entities';
import { AppText } from '../../components/AppText';
import { EmptyState } from '../../components/EmptyState';
import { ListRow } from '../../components/ListRow';
import { PageHeader } from '../../components/PageHeader';
import { Screen } from '../../components/Screen';
import type { AppStackParamList } from '../../navigation/types';

const FILTERS: Array<{ label: string; value: InvoiceStatus | undefined }> = [
  { label: 'All', value: undefined },
  { label: 'Draft', value: 'draft' },
  { label: 'Sent', value: 'sent' },
  { label: 'Paid', value: 'paid' },
  { label: 'Overdue', value: 'overdue' },
];

export function InvoicesScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const [invoices, setInvoices] = useState<Invoice[] | null>(null);
  const [filter, setFilter] = useState<InvoiceStatus | undefined>(undefined);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (status?: InvoiceStatus) => {
    try {
      setInvoices(await invoiceRepository.list(status));
    } catch {
      // Keep last data; pull-to-refresh retries.
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load(filter);
    }, [load, filter]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load(filter);
    setRefreshing(false);
  };

  return (
    <Screen refreshing={refreshing} onRefresh={onRefresh}>
      <PageHeader
        title="Invoices"
        subtitle="Track drafts, sent invoices, and payments."
        actionTitle="+ New"
        onAction={() => navigation.navigate('InvoiceForm', {})}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filters}
        contentContainerStyle={styles.filtersContent}>
        {FILTERS.map(item => {
          const active = filter === item.value;
          return (
            <Pressable
              key={item.label}
              onPress={() => setFilter(item.value)}
              style={[styles.filterChip, active && styles.filterChipActive]}>
              <AppText
                weight="semiBold"
                size="sm"
                color={active ? colors.primary : colors.textSecondary}>
                {item.label}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>

      {invoices && invoices.length === 0 ? (
        <EmptyState
          title="Nothing here"
          subtitle={
            filter
              ? `You have no ${filter} invoices.`
              : 'Create your first invoice to get paid faster.'
          }
          actionTitle="Create invoice"
          onAction={() => navigation.navigate('InvoiceForm', {})}
        />
      ) : (
        invoices?.map(invoice => (
          <ListRow
            key={invoice.id}
            title={invoice.invoice_number}
            subtitle={`${invoice.client.name} · ${formatDate(invoice.issue_date)}`}
            amount={formatMoney(invoice.total, invoice.currency)}
            status={invoice.status}
            onPress={() => navigation.navigate('InvoiceDetail', { invoiceId: invoice.id })}
          />
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: {
    marginBottom: spacing.lg,
    flexGrow: 0,
  },
  filtersContent: {
    gap: spacing.sm,
  },
  filterChip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  filterChipActive: {
    backgroundColor: colors.black,
    borderColor: colors.black,
  },
});
