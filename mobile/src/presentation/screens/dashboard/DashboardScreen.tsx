import React, { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { formatMoney, greeting } from '../../../core/format';
import { colors, spacing } from '../../../core/theme';
import { invoiceRepository } from '../../../data/repositories/invoiceRepository';
import type { DashboardStats } from '../../../domain/entities';
import { AppText } from '../../components/AppText';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { ListRow } from '../../components/ListRow';
import { PageHeader } from '../../components/PageHeader';
import { Screen } from '../../components/Screen';
import { useAuthStore } from '../../state/authStore';
import type { AppStackParamList } from '../../navigation/types';

export function DashboardScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const user = useAuthStore(state => state.user);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setStats(await invoiceRepository.dashboard());
    } catch {
      // Keep last data; pull-to-refresh retries.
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

  const name = user?.business_name || user?.full_name || 'there';

  return (
    <Screen refreshing={refreshing} onRefresh={onRefresh}>
      <PageHeader
        kicker={greeting()}
        title={name}
        subtitle="Here’s what’s happening with your invoices."
        actionTitle="+ New"
        onAction={() => navigation.navigate('InvoiceForm', {})}
      />

      <View style={styles.statsRow}>
        <Card style={styles.statCard}>
          <AppText weight="semiBold" size="xs" color={colors.textTertiary} style={styles.statLabel}>
            Invoices
          </AppText>
          <AppText weight="bold" size="xl">
            {stats?.total_invoices ?? '—'}
          </AppText>
        </Card>
        <Card style={styles.statCard}>
          <AppText weight="semiBold" size="xs" color={colors.textTertiary} style={styles.statLabel}>
            Clients
          </AppText>
          <AppText weight="bold" size="xl">
            {stats?.total_clients ?? '—'}
          </AppText>
        </Card>
      </View>

      <Card variant="dark" style={styles.moneyCard}>
        <View style={styles.moneyAccent} />
        <View style={styles.moneyRow}>
          <View style={styles.moneyCol}>
            <AppText weight="semiBold" size="xs" color="#9A9A9A" style={styles.statLabel}>
              Paid
            </AppText>
            <AppText weight="bold" size="lg" color={colors.primary}>
              {stats ? formatMoney(stats.paid_amount) : '—'}
            </AppText>
          </View>
          <View style={styles.moneyCol}>
            <AppText weight="semiBold" size="xs" color="#9A9A9A" style={styles.statLabel}>
              Outstanding
            </AppText>
            <AppText weight="bold" size="lg" color={colors.white}>
              {stats ? formatMoney(stats.outstanding_amount) : '—'}
            </AppText>
          </View>
        </View>
      </Card>

      <View style={styles.sectionHeader}>
        <AppText weight="bold" size="lg">
          Recent invoices
        </AppText>
        <AppText
          weight="semiBold"
          size="sm"
          color={colors.textSecondary}
          onPress={() => navigation.navigate('Tabs', { screen: 'Invoices' })}>
          View all
        </AppText>
      </View>

      {stats && stats.recent_invoices.length === 0 ? (
        <EmptyState
          title="No invoices yet"
          subtitle="Create your first invoice and it will show up here."
          actionTitle="Create invoice"
          onAction={() => navigation.navigate('InvoiceForm', {})}
        />
      ) : (
        stats?.recent_invoices.map(invoice => (
          <ListRow
            key={invoice.id}
            title={invoice.invoice_number}
            subtitle={`${invoice.client_name} · ${invoice.issue_date}`}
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
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  statCard: {
    flex: 1,
    borderLeftWidth: 3,
    borderLeftColor: colors.borderStrong,
  },
  statLabel: {
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: spacing.sm,
  },
  moneyCard: {
    marginBottom: spacing.xl,
    overflow: 'hidden',
    position: 'relative',
  },
  moneyAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    backgroundColor: colors.primary,
  },
  moneyRow: {
    flexDirection: 'row',
  },
  moneyCol: {
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
});
