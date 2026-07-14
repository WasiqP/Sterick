export const colors = {
  background: '#FAFAF8',
  surface: '#FFFFFF',
  surfaceMuted: '#F0EFEB',
  sidebar: '#0A0A0A',

  primary: '#FFD60A',
  primarySoft: '#FFF3A8',
  primaryInk: '#0A0A0A',

  text: '#0A0A0A',
  textSecondary: '#4A4A4A',
  textTertiary: '#7A7A7A',
  textOnDark: '#F5F5F5',
  textOnPrimary: '#0A0A0A',

  border: '#E6E4DE',
  borderStrong: '#CFCBC2',
  focusRing: 'rgba(255, 214, 10, 0.65)',

  black: '#0A0A0A',
  blackSoft: '#161616',
  white: '#FFFFFF',
  danger: '#C62828',
  dangerSoft: '#FDECEA',
  success: '#1B7A3D',
  successSoft: '#E8F5EC',
  info: '#1565C0',
  infoSoft: '#E8F1FB',
  warning: '#9A6B00',
  warningSoft: '#FFF6D6',

  statusDraft: '#5C5C5C',
  statusDraftBg: '#EBE9E3',
  statusSent: '#1565C0',
  statusSentBg: '#E8F1FB',
  statusPaid: '#1B7A3D',
  statusPaidBg: '#E8F5EC',
  statusOverdue: '#C62828',
  statusOverdueBg: '#FDECEA',

  // Legacy aliases
  primaryDark: '#E6C009',
  surfaceAlt: '#FFF3A8',
  textMuted: '#4A4A4A',
  borderSoft: '#E6E4DE',
} as const;

export type AppColor = keyof typeof colors;
