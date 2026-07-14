import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { colors, fonts, radius, spacing } from '../../core/theme';
import { AppText } from '../components/AppText';
import { IconClients, IconDesk, IconInvoice, IconSettings } from '../components/Icons';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { RegisterScreen } from '../screens/auth/RegisterScreen';
import { ClientFormScreen } from '../screens/clients/ClientFormScreen';
import { ClientsScreen } from '../screens/clients/ClientsScreen';
import { DashboardScreen } from '../screens/dashboard/DashboardScreen';
import { InvoiceDetailScreen } from '../screens/invoices/InvoiceDetailScreen';
import { InvoiceFormScreen } from '../screens/invoices/InvoiceFormScreen';
import { InvoicesScreen } from '../screens/invoices/InvoicesScreen';
import { SettingsScreen } from '../screens/settings/SettingsScreen';
import { useAuthStore } from '../state/authStore';
import type { AppStackParamList, AuthStackParamList, MainTabParamList } from './types';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const AppStack = createNativeStackNavigator<AppStackParamList>();
const Tabs = createBottomTabNavigator<MainTabParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    card: colors.background,
    text: colors.text,
    primary: colors.black,
    border: colors.border,
  },
};

function TabIcon({ name, focused }: { name: keyof MainTabParamList; focused: boolean }) {
  const color = focused ? colors.primaryInk : '#8A8A8A';
  const Icon =
    name === 'Dashboard'
      ? IconDesk
      : name === 'Invoices'
        ? IconInvoice
        : name === 'Clients'
          ? IconClients
          : IconSettings;

  return (
    <View style={[styles.tabIconWrap, focused && styles.tabIconActive]}>
      <Icon size={16} color={color} />
    </View>
  );
}

const TAB_LABELS: Record<keyof MainTabParamList, string> = {
  Dashboard: 'Desk',
  Invoices: 'Invoices',
  Clients: 'Clients',
  Settings: 'Settings',
};

function MainTabs() {
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.sidebar,
          borderTopWidth: 0,
          height: 74,
          paddingTop: 10,
          paddingBottom: 12,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: '#8A8A8A',
        tabBarLabel: TAB_LABELS[route.name],
        tabBarLabelStyle: {
          fontFamily: fonts.semiBold,
          fontSize: 11,
          marginTop: 2,
          letterSpacing: 0.2,
        },
        // eslint-disable-next-line react/no-unstable-nested-components -- standard react-navigation pattern
        tabBarIcon: ({ focused }) => <TabIcon name={route.name} focused={focused} />,
      })}>
      <Tabs.Screen name="Dashboard" component={DashboardScreen} />
      <Tabs.Screen name="Invoices" component={InvoicesScreen} />
      <Tabs.Screen name="Clients" component={ClientsScreen} />
      <Tabs.Screen name="Settings" component={SettingsScreen} />
    </Tabs.Navigator>
  );
}

export function RootNavigator() {
  const { isAuthenticated, isBootstrapping, bootstrap } = useAuthStore();

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  if (isBootstrapping) {
    return (
      <View style={styles.splash}>
        <View style={styles.brandMark}>
          <AppText weight="bold" size="xl" color={colors.primaryInk}>
            S
          </AppText>
        </View>
        <AppText weight="bold" size="xxl" style={styles.splashTitle}>
          Sterick
        </AppText>
        <AppText weight="medium" size="sm" color="rgba(255,214,10,0.65)" style={styles.splashTag}>
          Money Desk
        </AppText>
        <ActivityIndicator color={colors.primary} style={styles.spinner} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      {isAuthenticated ? (
        <AppStack.Navigator
          screenOptions={{
            headerShown: false,
            animation: 'slide_from_right',
            contentStyle: { backgroundColor: colors.background },
          }}>
          <AppStack.Screen name="Tabs" component={MainTabs} />
          <AppStack.Screen name="InvoiceDetail" component={InvoiceDetailScreen} />
          <AppStack.Screen name="InvoiceForm" component={InvoiceFormScreen} />
          <AppStack.Screen name="ClientForm" component={ClientFormScreen} />
        </AppStack.Navigator>
      ) : (
        <AuthStack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
          <AuthStack.Screen name="Login" component={LoginScreen} />
          <AuthStack.Screen name="Register" component={RegisterScreen} />
        </AuthStack.Navigator>
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: colors.sidebar,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandMark: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  splashTitle: {
    color: colors.primary,
    letterSpacing: -0.6,
  },
  splashTag: {
    marginTop: spacing.xs,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  spinner: {
    marginTop: spacing.xl,
  },
  tabIconWrap: {
    width: 36,
    height: 28,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconActive: {
    backgroundColor: colors.primary,
  },
});
