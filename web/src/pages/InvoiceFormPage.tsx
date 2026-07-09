import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { Alert } from '../components/Alert';
import { Field, SelectField, TextAreaField } from '../components/Field';
import { IconArrowLeft, IconPlus } from '../components/Icons';
import { useToast } from '../components/Toast';
import { formatMoney } from '../core/format';
import { extractErrorMessage } from '../data/httpClient';
import { clientRepository } from '../data/repositories/clientRepository';
import { invoiceRepository } from '../data/repositories/invoiceRepository';
import type { Client, InvoiceItemInput } from '../domain/entities';

const EMPTY_ITEM: InvoiceItemInput = { description: '', quantity: '1', unit_price: '' };

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function InvoiceFormPage() {
  const { id } = useParams();
  const invoiceId = id ? Number(id) : undefined;
  const isEditing = invoiceId !== undefined;
  const navigate = useNavigate();
  const toast = useToast();

  const [clients, setClients] = useState<Client[]>([]);
  const [clientId, setClientId] = useState<number | ''>('');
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

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (clientId === '') {
      setError('Select a client');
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
      if (isEditing) {
        await invoiceRepository.update(invoiceId, payload);
        toast.push('Invoice updated');
        navigate(`/invoices/${invoiceId}`);
      } else {
        const created = await invoiceRepository.create({ ...payload, status: 'draft' });
        toast.push('Invoice created');
        navigate(`/invoices/${created.id}`);
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Link to={isEditing ? `/invoices/${invoiceId}` : '/invoices'} className="back-link">
        <IconArrowLeft size={14} />
        Back
      </Link>

      <div className="page-header">
        <div>
          <h1>{isEditing ? 'Edit invoice' : 'New invoice'}</h1>
          <p className="page-subtitle">
            {isEditing ? 'Update line items, dates, and totals.' : 'Fill in the details and save as a draft.'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{ maxWidth: 720 }} noValidate>
        {clients.length === 0 ? (
          <div className="card" style={{ marginBottom: 16 }}>
            <p className="muted" style={{ marginBottom: 12 }}>
              You need a client before creating an invoice.
            </p>
            <button
              type="button"
              className="btn btn-accent btn-sm"
              onClick={() => navigate('/clients/new')}>
              <IconPlus size={14} />
              Add a client
            </button>
          </div>
        ) : (
          <SelectField
            label="Client"
            value={clientId}
            onChange={e => setClientId(e.target.value ? Number(e.target.value) : '')}
            required>
            <option value="">Select a client…</option>
            {clients.map(client => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </SelectField>
        )}

        <div className="form-grid">
          <Field
            label="Issue date"
            type="date"
            value={issueDate}
            onChange={e => setIssueDate(e.target.value)}
            required
          />
          <Field
            label="Due date"
            type="date"
            value={dueDate}
            onChange={e => setDueDate(e.target.value)}
            hint="Optional"
          />
        </div>

        <div className="form-grid-3">
          <Field label="Currency" value={currency} onChange={e => setCurrency(e.target.value)} />
          <Field
            label="Tax rate %"
            type="number"
            min="0"
            max="100"
            step="0.01"
            value={taxRate}
            onChange={e => setTaxRate(e.target.value)}
          />
          <Field
            label="Discount"
            type="number"
            min="0"
            step="0.01"
            value={discount}
            onChange={e => setDiscount(e.target.value)}
          />
        </div>

        <div className="form-section">
          <h2 className="form-section-title">Line items</h2>
          <div className="stack" style={{ marginBottom: 12 }}>
            {items.map((item, index) => (
              <div className="line-item-card" key={index}>
                <Field
                  label={`Item ${index + 1}`}
                  value={item.description}
                  onChange={e => updateItem(index, { description: e.target.value })}
                  placeholder="Logo design, consulting…"
                />
                <div className="form-grid">
                  <Field
                    label="Qty"
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.quantity}
                    onChange={e => updateItem(index, { quantity: e.target.value })}
                  />
                  <Field
                    label="Unit price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.unit_price}
                    onChange={e => updateItem(index, { unit_price: e.target.value })}
                    placeholder="0.00"
                  />
                </div>
                {items.length > 1 ? (
                  <button
                    type="button"
                    className="btn btn-danger-outline btn-sm"
                    onClick={() => removeItem(index)}>
                    Remove item
                  </button>
                ) : null}
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            style={{ marginBottom: 16 }}
            onClick={() => setItems(prev => [...prev, { ...EMPTY_ITEM }])}>
            <IconPlus size={14} />
            Add line item
          </button>
        </div>

        <TextAreaField
          label="Notes"
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="Payment terms, thank-you note…"
        />

        <div className="totals-panel">
          <div className="totals-row">
            <span className="muted-label">Subtotal</span>
            <strong>{formatMoney(totals.subtotal, currency || 'USD')}</strong>
          </div>
          <div className="totals-row" style={{ fontSize: 18 }}>
            <span className="accent-label">Total</span>
            <strong style={{ color: 'var(--primary)' }}>
              {formatMoney(totals.total, currency || 'USD')}
            </strong>
          </div>
        </div>

        {error ? <Alert>{error}</Alert> : null}

        <div className="action-bar">
          <button className="btn btn-primary" type="submit" disabled={saving || clients.length === 0}>
            {saving ? 'Saving…' : isEditing ? 'Save changes' : 'Create invoice'}
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => navigate(isEditing ? `/invoices/${invoiceId}` : '/invoices')}>
            Cancel
          </button>
        </div>
      </form>
    </>
  );
}
