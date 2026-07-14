import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { getPreferredCurrency, setPreferredCurrency } from '../../../core/currencies';
import { formatMoney } from '../../../core/format';
import { colors, spacing } from '../../../core/theme';
import { extractErrorMessage } from '../../../data/api/httpClient';
import { clientRepository } from '../../../data/repositories/clientRepository';
import { invoiceRepository } from '../../../data/repositories/invoiceRepository';
import type { Client, InvoiceItemInput } from '../../../domain/entities';
import { AlertBanner } from '../../components/AlertBanner';
import { AppButton } from '../../components/AppButton';
import { AppInput } from '../../components/AppInput';
import { AppText } from '../../components/AppText';
import { Card } from '../../components/Card';
import { Chip } from '../../components/Chip';
import { CurrencyPicker } from '../../components/CurrencyPicker';
import { Enter } from '../../components/Enter';
import { PageHeader } from '../../components/PageHeader';
import { Screen } from '../../components/Screen';
import type { AppStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AppStackParamList, 'InvoiceForm'>;

const EMPTY_ITEM: InvoiceItemInput = { description: '', quantity: '1', unit_price: '' };

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function InvoiceFormScreen({ navigation, route }: Props) {
  const invoiceId = route.params?.invoiceId;
  const isEditing = invoiceId != null;

  const [clients, setClients] = useState<Client[]>([]);
  const [clientId, setClientId] = useState<number | null>(null);
  const [issueDate, setIssueDate] = useState(todayISO());
  const [dueDate, setDueDate] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [taxRate, setTaxRate] = useState('0');
  const [discount, setDiscount] = useState('0');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<InvoiceItemInput[]>([{ ...EMPTY_ITEM }]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    clientRepository
      .list()
      .then(setClients)
      .catch(() => setError('Could not load clients'));
  }, []);

  useEffect(() => {
    if (isEditing) return;
    void getPreferredCurrency().then(setCurrency);
  }, [isEditing]);

  useEffect(() => {
    if (!isEditing) {
      return;
    }
    invoiceRepository
      .get(invoiceId)
      .then(invoice => {
        setClientId(invoice.client.id);
        setIssueDate(invoice.issue_date);
        setDueDate(invoice.due_date ?? '');
        setCurrency(invoice.currency);
        setTaxRate(String(Number(invoice.tax_rate)));
        setDiscount(String(Number(invoice.discount)));
        setNotes(invoice.notes ?? '');
        setItems(
          invoice.items.map(item => ({
            description: item.description,
            quantity: String(Number(item.quantity)),
            unit_price: String(Number(item.unit_price)),
          })),
        );
      })
      .catch(() => setError('Could not load invoice'));
  }, [invoiceId, isEditing]);

  const updateItem = (index: number, patch: Partial<InvoiceItemInput>) => {
    setItems(prev => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const removeItem = (index: number) => {
    setItems(prev => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
  };

  const totals = useMemo(() => {
    const subtotal = items.reduce(
      (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unit_price) || 0),
      0,
    );
    const afterDiscount = subtotal - (Number(discount) || 0);
    const tax = (afterDiscount * (Number(taxRate) || 0)) / 100;
    return { subtotal, total: afterDiscount + tax };
  }, [items, discount, taxRate]);

  const handleSave = async () => {
    if (clientId == null) {
      setError('Select a client');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(issueDate)) {
      setError('Issue date must be YYYY-MM-DD');
      return;
    }
    if (dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
      setError('Due date must be YYYY-MM-DD');
      return;
    }
    const validItems = items.filter(item => item.description.trim());
    if (validItems.length === 0) {
      setError('Add at least one line item');
      return;
    }
    setError(null);
    setSaving(true);
    const payload = {
      client_id: clientId,
      issue_date: issueDate,
      due_date: dueDate || null,
      currency: currency.trim().toUpperCase() || 'USD',
      tax_rate: taxRate || '0',
      discount: discount || '0',
      notes: notes.trim() || null,
      items: validItems.map(item => ({
        description: item.description.trim(),
        quantity: item.quantity || '1',
        unit_price: item.unit_price || '0',
      })),
    };
    try {
      await setPreferredCurrency(payload.currency);
      if (isEditing) {
        await invoiceRepository.update(invoiceId, payload);
      } else {
        await invoiceRepository.create({ ...payload, status: 'draft' });
      }
      navigation.goBack();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <Enter delay={40}>
        <PageHeader
          title={isEditing ? 'Edit invoice' : 'New invoice'}
          subtitle="Build the bill. Watch the totals update live."
          onBack={() => navigation.goBack()}
        />
      </Enter>

      <Enter delay={100}>
        <AppText weight="semiBold" size="sm" style={styles.label}>
          Client
        </AppText>
        {clients.length === 0 ? (
          <Card style={styles.noClients}>
            <AppText weight="medium" size="sm" color={colors.textSecondary}>
              You need a client first.
            </AppText>
            <AppButton
              title="Add a client"
              variant="accent"
              size="sm"
              onPress={() => navigation.navigate('ClientForm', {})}
              style={styles.addClientBtn}
            />
          </Card>
        ) : (
          <View style={styles.clientChips}>
            {clients.map(client => (
              <Chip
                key={client.id}
                label={client.name}
                active={clientId === client.id}
                onPress={() => setClientId(client.id)}
              />
            ))}
          </View>
        )}
      </Enter>

      <Enter delay={160}>
        <View style={styles.rowFields}>
          <View style={styles.flexField}>
            <AppInput
              label="Issue date"
              value={issueDate}
              onChangeText={setIssueDate}
              placeholder="YYYY-MM-DD"
            />
          </View>
          <View style={styles.flexField}>
            <AppInput
              label="Due date"
              value={dueDate}
              onChangeText={setDueDate}
              placeholder="YYYY-MM-DD"
              hint="Optional"
            />
          </View>
        </View>

        <CurrencyPicker
          label="Currency"
          value={currency}
          onChange={setCurrency}
          extras={[currency]}
        />

        <View style={styles.rowFields}>
          <View style={styles.flexField}>
            <AppInput
              label="Tax %"
              value={taxRate}
              onChangeText={setTaxRate}
              keyboardType="decimal-pad"
              placeholder="0"
            />
          </View>
          <View style={styles.flexField}>
            <AppInput
              label="Discount"
              value={discount}
              onChangeText={setDiscount}
              keyboardType="decimal-pad"
              placeholder="0"
            />
          </View>
        </View>
      </Enter>

      <Enter delay={220}>
        <AppText weight="bold" size="lg" style={styles.itemsTitle}>
          Line items
        </AppText>
      </Enter>
      {items.map((item, index) => (
        <Card key={index} variant="muted" style={styles.itemCard}>
          <AppInput
            label={`Item ${index + 1}`}
            value={item.description}
            onChangeText={text => updateItem(index, { description: text })}
            placeholder="Logo design, consulting…"
          />
          <View style={styles.rowFields}>
            <View style={styles.flexField}>
              <AppInput
                label="Qty"
                value={item.quantity}
                onChangeText={text => updateItem(index, { quantity: text })}
                keyboardType="decimal-pad"
                placeholder="1"
              />
            </View>
            <View style={styles.flexField}>
              <AppInput
                label="Unit price"
                value={item.unit_price}
                onChangeText={text => updateItem(index, { unit_price: text })}
                keyboardType="decimal-pad"
                placeholder="0.00"
              />
            </View>
          </View>
          {items.length > 1 ? (
            <Pressable onPress={() => removeItem(index)}>
              <AppText weight="semiBold" size="sm" color={colors.danger}>
                Remove item
              </AppText>
            </Pressable>
          ) : null}
        </Card>
      ))}
      <AppButton
        title="+ Add line item"
        variant="outline"
        onPress={() => setItems(prev => [...prev, { ...EMPTY_ITEM }])}
        style={styles.addItem}
      />

      <AppInput
        label="Notes"
        value={notes}
        onChangeText={setNotes}
        placeholder="Payment terms, thank-you note…"
        multiline
        hint="Optional"
      />

      <Card variant="dark" style={styles.totalsCard}>
        <View style={styles.totalsRow}>
          <AppText weight="medium" size="sm" color="#9A9A9A">
            Subtotal
          </AppText>
          <AppText weight="bold" size="md" color={colors.white}>
            {formatMoney(totals.subtotal, currency || 'USD')}
          </AppText>
        </View>
        <View style={styles.totalsRow}>
          <AppText weight="medium" size="sm" color={colors.primary}>
            Total
          </AppText>
          <AppText weight="bold" size="lg" color={colors.primary}>
            {formatMoney(totals.total, currency || 'USD')}
          </AppText>
        </View>
      </Card>

      {error ? <AlertBanner message={error} /> : null}

      <AppButton
        title={isEditing ? 'Save changes' : 'Create invoice'}
        onPress={handleSave}
        loading={saving}
        disabled={clients.length === 0}
      />
      <AppButton title="Cancel" variant="ghost" onPress={() => navigation.goBack()} style={styles.cancel} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: {
    marginBottom: spacing.sm,
  },
  noClients: {
    marginBottom: spacing.lg,
  },
  addClientBtn: {
    marginTop: spacing.md,
    alignSelf: 'flex-start',
  },
  clientChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  rowFields: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  flexField: {
    flex: 1,
  },
  itemsTitle: {
    marginBottom: spacing.md,
  },
  itemCard: {
    marginBottom: spacing.md,
  },
  addItem: {
    marginBottom: spacing.lg,
  },
  totalsCard: {
    marginBottom: spacing.lg,
  },
  totalsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  cancel: {
    marginTop: spacing.sm,
  },
});
