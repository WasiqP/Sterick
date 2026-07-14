import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '../../core/theme';

type IconProps = {
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
};

function Box({ size = 18, color = colors.text, style, children }: IconProps & { children?: React.ReactNode }) {
  return (
    <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
      {children ?? (
        <View style={[styles.stroke, { width: size * 0.72, height: size * 0.72, borderColor: color }]} />
      )}
    </View>
  );
}

export function IconDesk({ size = 18, color = colors.text, style }: IconProps) {
  const s = size * 0.22;
  return (
    <Box size={size} style={style}>
      <View style={{ width: size * 0.78, height: size * 0.78, justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', height: size * 0.42 }}>
          <View style={[styles.fill, { width: s * 1.4, height: '100%', backgroundColor: color, borderRadius: 1.5 }]} />
          <View style={[styles.fill, { width: s * 1.4, height: size * 0.28, backgroundColor: color, borderRadius: 1.5 }]} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', height: size * 0.28, marginTop: size * 0.08 }}>
          <View style={[styles.fill, { width: s * 1.4, height: '100%', backgroundColor: color, borderRadius: 1.5 }]} />
          <View style={[styles.fill, { width: s * 1.4, height: '100%', backgroundColor: color, borderRadius: 1.5 }]} />
        </View>
      </View>
    </Box>
  );
}

export function IconInvoice({ size = 18, color = colors.text, style }: IconProps) {
  return (
    <Box size={size} style={style}>
      <View
        style={[
          styles.stroke,
          {
            width: size * 0.55,
            height: size * 0.72,
            borderColor: color,
            borderRadius: 2,
            paddingTop: size * 0.18,
            alignItems: 'center',
            gap: size * 0.08,
          },
        ]}>
        <View style={{ width: size * 0.28, height: 1.5, backgroundColor: color, borderRadius: 1 }} />
        <View style={{ width: size * 0.28, height: 1.5, backgroundColor: color, borderRadius: 1 }} />
      </View>
    </Box>
  );
}

export function IconClients({ size = 18, color = colors.text, style }: IconProps) {
  const r = size * 0.14;
  return (
    <Box size={size} style={style}>
      <View style={{ alignItems: 'center' }}>
        <View
          style={{
            width: r * 2,
            height: r * 2,
            borderRadius: r,
            borderWidth: 1.5,
            borderColor: color,
            marginBottom: 2,
          }}
        />
        <View
          style={{
            width: size * 0.5,
            height: size * 0.28,
            borderTopLeftRadius: size * 0.25,
            borderTopRightRadius: size * 0.25,
            borderWidth: 1.5,
            borderBottomWidth: 0,
            borderColor: color,
          }}
        />
      </View>
    </Box>
  );
}

export function IconSettings({ size = 18, color = colors.text, style }: IconProps) {
  return (
    <Box size={size} style={style}>
      <View
        style={{
          width: size * 0.55,
          height: size * 0.55,
          borderRadius: size * 0.28,
          borderWidth: 1.5,
          borderColor: color,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <View
          style={{
            width: size * 0.18,
            height: size * 0.18,
            borderRadius: size * 0.09,
            backgroundColor: color,
          }}
        />
      </View>
    </Box>
  );
}

export function IconPlus({ size = 18, color = colors.text, style }: IconProps) {
  const t = Math.max(1.5, size * 0.1);
  return (
    <Box size={size} style={style}>
      <View style={{ width: size * 0.55, height: size * 0.55, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ position: 'absolute', width: '100%', height: t, backgroundColor: color, borderRadius: 1 }} />
        <View style={{ position: 'absolute', width: t, height: '100%', backgroundColor: color, borderRadius: 1 }} />
      </View>
    </Box>
  );
}

export function IconBack({ size = 18, color = colors.text, style }: IconProps) {
  return (
    <Box size={size} style={style}>
      <View
        style={{
          width: size * 0.32,
          height: size * 0.32,
          borderLeftWidth: 2,
          borderBottomWidth: 2,
          borderColor: color,
          transform: [{ rotate: '45deg' }],
          marginLeft: size * 0.12,
        }}
      />
    </Box>
  );
}

export function IconChevronDown({ size = 18, color = colors.text, style }: IconProps) {
  return (
    <Box size={size} style={style}>
      <View
        style={{
          width: size * 0.28,
          height: size * 0.28,
          borderRightWidth: 2,
          borderBottomWidth: 2,
          borderColor: color,
          transform: [{ rotate: '45deg' }],
          marginTop: -size * 0.08,
        }}
      />
    </Box>
  );
}

export function IconSearch({ size = 18, color = colors.text, style }: IconProps) {
  return (
    <Box size={size} style={style}>
      <View style={{ width: size * 0.7, height: size * 0.7 }}>
        <View
          style={{
            width: size * 0.42,
            height: size * 0.42,
            borderRadius: size * 0.21,
            borderWidth: 1.5,
            borderColor: color,
          }}
        />
        <View
          style={{
            position: 'absolute',
            right: 0,
            bottom: 2,
            width: size * 0.28,
            height: 1.5,
            backgroundColor: color,
            transform: [{ rotate: '45deg' }],
            borderRadius: 1,
          }}
        />
      </View>
    </Box>
  );
}

const styles = StyleSheet.create({
  stroke: {
    borderWidth: 1.5,
  },
  fill: {},
});
