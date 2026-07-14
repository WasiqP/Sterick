import React, { useCallback, useState } from 'react';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { clientRepository } from '../../../data/repositories/clientRepository';
import type { Client } from '../../../domain/entities';
import { EmptyState } from '../../components/EmptyState';
import { Enter } from '../../components/Enter';
import { ListRow } from '../../components/ListRow';
import { PageHeader } from '../../components/PageHeader';
import { Screen } from '../../components/Screen';
import { SkeletonList } from '../../components/Skeleton';
import type { AppStackParamList } from '../../navigation/types';

export function ClientsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const [clients, setClients] = useState<Client[] | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setClients(await clientRepository.list());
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

  return (
    <Screen refreshing={refreshing} onRefresh={onRefresh}>
      <Enter delay={40}>
        <PageHeader
          title="Clients"
          subtitle="Who you bill — and who still owes you."
          actionTitle="+ Add"
          onAction={() => navigation.navigate('ClientForm', {})}
        />
      </Enter>

      {loading && !clients ? (
        <SkeletonList rows={4} />
      ) : clients && clients.length === 0 ? (
        <Enter delay={120}>
          <EmptyState
            title="No clients yet"
            subtitle="Add someone you invoice — then send them a bill."
            actionTitle="Add your first client"
            onAction={() => navigation.navigate('ClientForm', {})}
          />
        </Enter>
      ) : (
        clients?.map((client, index) => (
          <Enter key={client.id} delay={120 + index * 55}>
            <ListRow
              title={client.name}
              subtitle={
                [client.email, client.phone].filter(Boolean).join(' · ') || 'No contact details'
              }
              trailing="Edit"
              onPress={() => navigation.navigate('ClientForm', { clientId: client.id })}
            />
          </Enter>
        ))
      )}
    </Screen>
  );
}
