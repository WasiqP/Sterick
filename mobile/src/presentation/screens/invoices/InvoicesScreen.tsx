import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { formatDate, formatMoney } from '../../../core/format';
import { spacing } from '../../../core/theme';
import { invoiceRepository } from '../../../data/repositories/invoiceRepository';
import type { Invoice, InvoiceStatus } from '../../../domain/entities';
import { Chip } from '../../components/Chip';
import { EmptyState } from '../../components/EmptyState';
import { Enter } from '../../components/Enter';
import { ListRow } from '../../components/ListRow';
import { PageHeader } from '../../components/PageHeader';
import { Screen } from '../../components/Screen';
import { SkeletonList } from '../../components/Skeleton';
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
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (status?: InvoiceStatus) => {
    try {
      setInvoices(await invoiceRepository.list(status));
    } catch {
      // Keep last data; pull-to-refresh retries.
    } finally {
      setLoading(false);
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
      <Enter delay={40}>
        <PageHeader
          title="Invoices"
          subtitle="Ledger of every bill you’ve sent — or still need to."
          actionTitle="+ New"
          onAction={() => navigation.navigate('InvoiceForm', {})}
        />
      </Enter>

      <Enter delay={100}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filters}
          contentContainerStyle={styles.filtersContent}>
          {FILTERS.map(item => (
            <Chip
              key={item.label}
              label={item.label}
              active={filter === item.value}
              onPress={() => setFilter(item.value)}
            />
          ))}
        </ScrollView>
      </Enter>

      {loading && !invoices ? (
        <SkeletonList rows={5} />
      ) : invoices && invoices.length === 0 ? (
        <Enter delay={160}>
          <EmptyState
            title={filter ? `No ${filter} invoices` : 'No invoices yet'}
            subtitle={
              filter
                ? 'Try another filter, or create a new invoice.'
                : 'Draft one, share the link, get paid.'
            }
            actionTitle="Create invoice"
            onAction={() => navigation.navigate('InvoiceForm', {})}
          />
        </Enter>
      ) : (
        invoices?.map((invoice, index) => (
          <Enter key={invoice.id} delay={160 + index * 55}>
            <ListRow
              title={invoice.invoice_number}
              subtitle={`${invoice.client.name} · ${formatDate(invoice.issue_date)}`}
              amount={formatMoney(invoice.total, invoice.currency)}
              status={invoice.status}
              stub={invoice.invoice_number.replace(/^INV-?/i, '') || '—'}
              onPress={() => navigation.navigate('InvoiceDetail', { invoiceId: invoice.id })}
            />
          </Enter>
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
    paddingRight: spacing.md,
  },
});
