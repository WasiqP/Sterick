import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { spacing } from '../../../core/theme';
import { extractErrorMessage } from '../../../data/api/httpClient';
import { clientRepository } from '../../../data/repositories/clientRepository';
import { AlertBanner } from '../../components/AlertBanner';
import { AppButton } from '../../components/AppButton';
import { AppInput } from '../../components/AppInput';
import { Enter } from '../../components/Enter';
import { PageHeader } from '../../components/PageHeader';
import { Screen } from '../../components/Screen';
import type { AppStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AppStackParamList, 'ClientForm'>;

export function ClientFormScreen({ navigation, route }: Props) {
  const clientId = route.params?.clientId;
  const isEditing = clientId != null;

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
      .list()
      .then(clients => {
        const client = clients.find(c => c.id === clientId);
        if (client) {
          setName(client.name);
          setEmail(client.email ?? '');
          setPhone(client.phone ?? '');
          setAddress(client.address ?? '');
        }
      })
      .catch(() => setError('Could not load client'));
  }, [clientId, isEditing]);

  const handleSave = async () => {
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
      } else {
        await clientRepository.create(payload);
      }
      navigation.goBack();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!isEditing) {
      return;
    }
    Alert.alert('Delete client', 'This cannot be undone. Continue?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await clientRepository.remove(clientId);
            navigation.goBack();
          } catch (err) {
            setError(extractErrorMessage(err));
          }
        },
      },
    ]);
  };

  return (
    <Screen>
      <Enter delay={40}>
        <PageHeader
          title={isEditing ? 'Edit client' : 'New client'}
          subtitle={
            isEditing
              ? 'Update who you bill and how to reach them.'
              : 'Add someone you’ll invoice — keep it tight.'
          }
          onBack={() => navigation.goBack()}
        />
      </Enter>

      <Enter delay={120}>
        <AppInput label="Name" value={name} onChangeText={setName} placeholder="Acme Inc." />
        <AppInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="billing@acme.com"
        />
        <AppInput
          label="Phone"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholder="+1 555 000 1234"
        />
        <AppInput
          label="Address"
          value={address}
          onChangeText={setAddress}
          placeholder="Street, city, country"
        />
      </Enter>

      {error ? <AlertBanner message={error} /> : null}

      <Enter delay={220}>
        <AppButton
          title={isEditing ? 'Save changes' : 'Add client'}
          variant="accent"
          onPress={handleSave}
          loading={saving}
        />
        {isEditing ? (
          <AppButton
            title="Delete client"
            variant="dangerOutline"
            onPress={handleDelete}
            style={styles.delete}
          />
        ) : (
          <AppButton
            title="Cancel"
            variant="ghost"
            onPress={() => navigation.goBack()}
            style={styles.delete}
          />
        )}
      </Enter>
    </Screen>
  );
}

const styles = StyleSheet.create({
  delete: {
    marginTop: spacing.md,
  },
});
