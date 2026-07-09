import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { Alert } from '../components/Alert';
import { Field } from '../components/Field';
import { IconArrowLeft } from '../components/Icons';
import { useToast } from '../components/Toast';
import { extractErrorMessage } from '../data/httpClient';
import { clientRepository } from '../data/repositories/clientRepository';

export function ClientFormPage() {
  const { id } = useParams();
  const clientId = id ? Number(id) : undefined;
  const isEditing = clientId !== undefined;
  const navigate = useNavigate();
  const toast = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEditing) {
      return;
    }
    clientRepository
      .get(clientId)
      .then(client => {
        setName(client.name);
        setEmail(client.email ?? '');
        setPhone(client.phone ?? '');
        setAddress(client.address ?? '');
      })
      .catch(() => setError('Could not load client'));
  }, [clientId, isEditing]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      setError('Client name is required');
      return;
    }
    setError(null);
    setSaving(true);
    const payload = {
      name: name.trim(),
      email: email.trim() || null,
      phone: phone.trim() || null,
      address: address.trim() || null,
    };
    try {
      if (isEditing) {
        await clientRepository.update(clientId, payload);
        toast.push('Client updated');
      } else {
        await clientRepository.create(payload);
        toast.push('Client added');
      }
      navigate('/clients');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!isEditing || !window.confirm('Delete this client? This cannot be undone.')) {
      return;
    }
    try {
      await clientRepository.remove(clientId);
      toast.push('Client deleted');
      navigate('/clients');
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <>
      <Link to="/clients" className="back-link">
        <IconArrowLeft size={14} />
        Back to clients
      </Link>

      <div className="page-header">
        <div>
          <h1>{isEditing ? 'Edit client' : 'New client'}</h1>
          <p className="page-subtitle">
            {isEditing ? 'Update contact details for this client.' : 'Add someone you invoice.'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{ maxWidth: 480 }} noValidate>
        <Field
          label="Name"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Acme Inc."
          required
        />
        <Field
          label="Email"
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="billing@acme.com"
        />
        <Field
          label="Phone"
          value={phone}
          onChange={e => setPhone(e.target.value)}
          placeholder="+1 555 000 1234"
        />
        <Field
          label="Address"
          value={address}
          onChange={e => setAddress(e.target.value)}
          placeholder="Street, city, country"
        />

        {error ? <Alert>{error}</Alert> : null}

        <div className="action-bar">
          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving ? 'Saving…' : isEditing ? 'Save changes' : 'Add client'}
          </button>
          {isEditing ? (
            <button type="button" className="btn btn-danger-outline" onClick={() => void handleDelete()}>
              Delete client
            </button>
          ) : (
            <button type="button" className="btn btn-ghost" onClick={() => navigate('/clients')}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </>
  );
}
