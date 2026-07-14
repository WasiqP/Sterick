import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, spacing } from '../../core/theme';

interface ScreenProps {
  children: React.ReactNode;
  scroll?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  padded?: boolean;
  /** Edge-to-edge content (e.g. Desk hero) — disables horizontal padding */
  bleed?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  statusBarStyle?: 'dark-content' | 'light-content';
}

export function Screen({
  children,
  scroll = true,
  refreshing = false,
  onRefresh,
  padded = true,
  bleed = false,
  contentStyle,
  statusBarStyle = 'dark-content',
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const bottomPad = insets.bottom + spacing.xxl;

  const content = scroll ? (
    <ScrollView
      contentContainerStyle={[
        padded && !bleed && styles.content,
        bleed && styles.bleedContent,
        { paddingBottom: bottomPad },
        contentStyle,
      ]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.black}
            colors={[colors.black]}
          />
        ) : undefined
      }>
      {children}
    </ScrollView>
  ) : (
    <View
      style={[styles.flex, padded && !bleed && styles.content, bleed && styles.bleedContent, contentStyle]}>
      {children}
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={[styles.root, { paddingTop: insets.top }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar barStyle={statusBarStyle} backgroundColor={colors.background} />
      {content}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
  },
  bleedContent: {
    paddingTop: 0,
  },
});
