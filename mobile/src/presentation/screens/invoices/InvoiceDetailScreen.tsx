import React, { useCallback, useState } from 'react';
import { Alert, Linking, StyleSheet, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { formatDate, formatMoney } from '../../../core/format';
import { colors, radius, spacing } from '../../../core/theme';
import { extractErrorMessage } from '../../../data/api/httpClient';
import { invoiceRepository } from '../../../data/repositories/invoiceRepository';
import type { Invoice, InvoiceStatus } from '../../../domain/entities';
import { AlertBanner } from '../../components/AlertBanner';
import { AppButton } from '../../components/AppButton';
import { AppText } from '../../components/AppText';
import { Card } from '../../components/Card';
import { Enter } from '../../components/Enter';
import { PageHeader } from '../../components/PageHeader';
import { Screen } from '../../components/Screen';
import { StatusBadge } from '../../components/StatusBadge';
import type { AppStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AppStackParamList, 'InvoiceDetail'>;

const NEXT_STATUS: Partial<Record<InvoiceStatus, { label: string; value: InvoiceStatus }>> = {
  draft: { label: 'Mark as sent', value: 'sent' },
  sent: { label: 'Mark as paid', value: 'paid' },
  overdue: { label: 'Mark as paid', value: 'paid' },
};

export function InvoiceDetailScreen({ navigation, route }: Props) {
  const { invoiceId } = route.params;
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setInvoice(await invoiceRepository.get(invoiceId));
      setError(null);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  }, [invoiceId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const changeStatus = async (status: InvoiceStatus) => {
    setBusy(true);
    try {
      setInvoice(await invoiceRepository.update(invoiceId, { status }));
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const openPdf = async () => {
    try {
      const url = await invoiceRepository.getPdfUrl(invoiceId);
      if (!url) {
        return;
      }
      await Linking.openURL(url);
    } catch {
      setError('Could not open the PDF');
    }
  };

  const handleDelete = () => {
    Alert.alert('Delete invoice', 'This cannot be undone. Continue?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await invoiceRepository.remove(invoiceId);
            navigation.goBack();
          } catch (err) {
            setError(extractErrorMessage(err));
          }
        },
      },
    ]);
  };

  if (!invoice) {
    return (
      <Screen>
        <PageHeader title="Invoice" onBack={() => navigation.goBack()} />
        <AppText weight="medium" size="md" color={colors.textSecondary}>
          {error ?? 'Loading…'}
        </AppText>
      </Screen>
    );
  }

  const nextStatus = NEXT_STATUS[invoice.status];

  return (
    <Screen>
      <Enter delay={40}>
        <PageHeader
          title={invoice.invoice_number}
          subtitle={invoice.client.name}
          onBack={() => navigation.goBack()}
        />
      </Enter>

      <Enter delay={100}>
        <View style={styles.badgeRow}>
          <StatusBadge status={invoice.status} />
        </View>
      </Enter>

      <Enter delay={160}>
        <View style={styles.metaGrid}>
          <View style={styles.metaItem}>
            <AppText weight="semiBold" size="xs" color={colors.textTertiary} style={styles.metaLabel}>
              Issue date
            </AppText>
            <AppText weight="semiBold" size="sm">
              {formatDate(invoice.issue_date)}
            </AppText>
          </View>
          <View style={styles.metaItem}>
            <AppText weight="semiBold" size="xs" color={colors.textTertiary} style={styles.metaLabel}>
              Due date
            </AppText>
            <AppText weight="semiBold" size="sm">
              {formatDate(invoice.due_date)}
            </AppText>
          </View>
        </View>
      </Enter>

      <Enter delay={220}>
        <Card style={styles.card}>
          {invoice.items.map((item, index) => (
            <View key={item.id ?? index} style={[styles.row, styles.itemRow]}>
              <View style={styles.itemInfo}>
                <AppText weight="semiBold" size="sm">
                  {item.description}
                </AppText>
                <AppText weight="medium" size="xs" color={colors.textSecondary}>
                  {Number(item.quantity)} × {formatMoney(item.unit_price, invoice.currency)}
                </AppText>
              </View>
              <AppText weight="bold" size="sm">
                {formatMoney(item.line_total ?? 0, invoice.currency)}
              </AppText>
            </View>
          ))}

          <View style={styles.divider} />
          <View style={styles.row}>
            <AppText weight="medium" size="sm" color={colors.textSecondary}>
              Subtotal
            </AppText>
            <AppText weight="semiBold" size="sm">
              {formatMoney(invoice.subtotal, invoice.currency)}
            </AppText>
          </View>
        {Number(invoice.discount) > 0 ? (
          <View style={styles.row}>
            <AppText weight="medium" size="sm" color={colors.textSecondary}>
              Discount
            </AppText>
            <AppText weight="semiBold" size="sm">
              - {formatMoney(invoice.discount, invoice.currency)}
            </AppText>
          </View>
        ) : null}
        {Number(invoice.tax_rate) > 0 ? (
          <View style={styles.row}>
            <AppText weight="medium" size="sm" color={colors.textSecondary}>
              Tax ({Number(invoice.tax_rate)}%)
            </AppText>
            <AppText weight="semiBold" size="sm">
              {formatMoney(invoice.tax_amount, invoice.currency)}
            </AppText>
          </View>
        ) : null}
        <View style={[styles.row, styles.totalRow]}>
          <AppText weight="bold" size="lg">
            Total
          </AppText>
          <AppText weight="bold" size="lg">
            {formatMoney(invoice.total, invoice.currency)}
          </AppText>
        </View>
        </Card>
      </Enter>

      {invoice.notes ? (
        <Enter delay={280}>
          <Card style={styles.card}>
            <AppText weight="semiBold" size="xs" color={colors.textTertiary} style={styles.metaLabel}>
              Notes
            </AppText>
            <AppText weight="medium" size="sm" color={colors.textSecondary}>
              {invoice.notes}
            </AppText>
          </Card>
        </Enter>
      ) : null}

      {error ? <AlertBanner message={error} /> : null}

      <Enter delay={340}>
        <AppButton title="Download PDF" variant="accent" onPress={openPdf} />
        {nextStatus ? (
          <AppButton
            title={nextStatus.label}
            variant="outline"
            loading={busy}
            onPress={() => changeStatus(nextStatus.value)}
            style={styles.action}
          />
        ) : null}
        <AppButton
          title="Edit invoice"
          variant="outline"
          onPress={() => navigation.navigate('InvoiceForm', { invoiceId })}
          style={styles.action}
        />
        <AppButton
          title="Delete"
          variant="dangerOutline"
          onPress={handleDelete}
          style={styles.action}
        />
      </Enter>
    </Screen>
  );
}

const styles = StyleSheet.create({
  badgeRow: {
    marginTop: -spacing.md,
    marginBottom: spacing.lg,
  },
  metaGrid: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  metaItem: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    padding: spacing.lg,
  },
  metaLabel: {
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.xs,
  },
  card: {
    marginBottom: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  itemRow: {
    paddingVertical: spacing.sm,
  },
  itemInfo: {
    flex: 1,
    marginRight: spacing.md,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
  totalRow: {
    marginTop: spacing.xs,
  },
  action: {
    marginTop: spacing.md,
  },
});
