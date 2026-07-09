import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { colors, fonts, radius, spacing } from '../../core/theme';
import { AppText } from '../components/AppText';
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

const TAB_GLYPHS: Record<keyof MainTabParamList, string> = {
  Dashboard: '▣',
  Invoices: '▤',
  Clients: '◎',
  Settings: '⚙',
};

function TabIcon({ name, focused }: { name: keyof MainTabParamList; focused: boolean }) {
  return (
    <View style={[styles.tabIconWrap, focused && styles.tabIconActive]}>
      <AppText size="md" color={focused ? colors.primaryInk : '#8A8A8A'} weight="semiBold">
        {TAB_GLYPHS[name]}
      </AppText>
    </View>
  );
}

function MainTabs() {
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.sidebar,
          borderTopWidth: 0,
          height: 72,
          paddingTop: 8,
          paddingBottom: 10,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: '#8A8A8A',
        tabBarLabelStyle: {
          fontFamily: fonts.semiBold,
          fontSize: 11,
          marginTop: 2,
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
        <ActivityIndicator color={colors.primary} style={styles.spinner} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      {isAuthenticated ? (
        <AppStack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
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
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  splashTitle: {
    color: colors.primary,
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
