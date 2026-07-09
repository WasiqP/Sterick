import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { Alert } from '../components/Alert';
import { EmptyState } from '../components/EmptyState';
import { IconPlus } from '../components/Icons';
import { ListRow } from '../components/ListRow';
import { SkeletonList } from '../components/Skeleton';
import { extractErrorMessage } from '../data/httpClient';
import { clientRepository } from '../data/repositories/clientRepository';
import type { Client } from '../domain/entities';

export function ClientsPage() {
  const navigate = useNavigate();
  const [clients, setClients] = useState<Client[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    clientRepository
      .list()
      .then(data => {
        setClients(data);
        setError(null);
      })
      .catch(err => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Clients</h1>
          <p className="page-subtitle">People and companies you invoice.</p>
        </div>
        <button className="btn btn-accent" onClick={() => navigate('/clients/new')}>
          <IconPlus size={16} />
          Add client
        </button>
      </div>

      {error ? <Alert>{error}</Alert> : null}

      {loading ? (
        <SkeletonList rows={4} />
      ) : clients && clients.length === 0 ? (
        <EmptyState
          title="No clients yet"
          subtitle="Add the people and companies you invoice."
          actionTitle="Add your first client"
          onAction={() => navigate('/clients/new')}
        />
      ) : (
        <div className="stack">
          {clients?.map(client => (
            <ListRow
              key={client.id}
              ariaLabel={`Edit ${client.name}`}
              onClick={() => navigate(`/clients/${client.id}/edit`)}>
              <div>
                <div className="list-row-title">{client.name}</div>
                <div className="list-row-meta">
                  {[client.email, client.phone].filter(Boolean).join(' · ') || 'No contact details'}
                </div>
              </div>
              <div className="list-row-right muted-sm">Edit</div>
            </ListRow>
          ))}
        </div>
      )}
    </>
  );
}
