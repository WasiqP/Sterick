import { Platform } from 'react-native';

export const fonts = {
  regular: Platform.select({ ios: 'Poppins-Regular', android: 'Poppins-Regular' })!,
  medium: Platform.select({ ios: 'Poppins-Medium', android: 'Poppins-Medium' })!,
  semiBold: Platform.select({ ios: 'Poppins-SemiBold', android: 'Poppins-SemiBold' })!,
  bold: Platform.select({ ios: 'Poppins-Bold', android: 'Poppins-Bold' })!,
} as const;

export const fontSizes = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 22,
  xxl: 28,
  display: 36,
  hero: 48,
} as const;
