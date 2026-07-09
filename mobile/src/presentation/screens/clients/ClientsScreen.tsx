import React, { useCallback, useState } from 'react';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { clientRepository } from '../../../data/repositories/clientRepository';
import type { Client } from '../../../domain/entities';
import { EmptyState } from '../../components/EmptyState';
import { ListRow } from '../../components/ListRow';
import { PageHeader } from '../../components/PageHeader';
import { Screen } from '../../components/Screen';
import type { AppStackParamList } from '../../navigation/types';

export function ClientsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const [clients, setClients] = useState<Client[] | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setClients(await clientRepository.list());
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

  return (
    <Screen refreshing={refreshing} onRefresh={onRefresh}>
      <PageHeader
        title="Clients"
        subtitle="People and companies you invoice."
        actionTitle="+ Add"
        onAction={() => navigation.navigate('ClientForm', {})}
      />

      {clients && clients.length === 0 ? (
        <EmptyState
          title="No clients yet"
          subtitle="Add the people and companies you invoice."
          actionTitle="Add your first client"
          onAction={() => navigation.navigate('ClientForm', {})}
        />
      ) : (
        clients?.map(client => (
          <ListRow
            key={client.id}
            title={client.name}
            subtitle={[client.email, client.phone].filter(Boolean).join(' · ') || 'No contact details'}
            trailing="Edit"
            onPress={() => navigation.navigate('ClientForm', { clientId: client.id })}
          />
        ))
      )}
    </Screen>
  );
}
