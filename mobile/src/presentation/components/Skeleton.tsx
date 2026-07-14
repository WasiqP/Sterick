import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, spacing } from '../../core/theme';

function ShimmerBlock({ style }: { style?: StyleProp<ViewStyle> }) {
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.45, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return <Animated.View style={[styles.block, { opacity }, style]} />;
}

export function SkeletonStats() {
  return (
    <View style={styles.stats}>
      <ShimmerBlock style={styles.stage} />
      <View style={styles.chipRow}>
        <ShimmerBlock style={styles.chip} />
        <ShimmerBlock style={styles.chip} />
        <ShimmerBlock style={styles.chip} />
      </View>
    </View>
  );
}

export function SkeletonList({ rows = 4 }: { rows?: number }) {
  return (
    <View>
      {Array.from({ length: rows }).map((_, i) => (
        <ShimmerBlock key={i} style={styles.row} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
  },
  stats: {
    marginBottom: spacing.xl,
  },
  stage: {
    height: 180,
    borderRadius: 0,
    marginHorizontal: -spacing.xl,
    marginBottom: spacing.md,
  },
  chipRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  chip: {
    flex: 1,
    height: 64,
  },
  row: {
    height: 76,
    marginBottom: spacing.md,
  },
});
