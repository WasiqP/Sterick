export const colors = {
  // Surfaces
  background: '#F4F3EF',
  surface: '#FFFFFF',
  surfaceMuted: '#EBE9E3',
  sidebar: '#141414',

  // Brand
  primary: '#FFD60A',
  primarySoft: '#FFF4B8',
  primaryInk: '#1A1600',

  // Text
  text: '#141414',
  textSecondary: '#5C5C5C',
  textTertiary: '#8A8A8A',
  textOnDark: '#F5F5F5',
  textOnPrimary: '#141414',

  // Borders & focus
  border: '#E4E2DB',
  borderStrong: '#D0CDC4',
  focusRing: 'rgba(255, 214, 10, 0.55)',

  // Semantic
  black: '#141414',
  white: '#FFFFFF',
  danger: '#C62828',
  dangerSoft: '#FDECEA',
  success: '#1B7A3D',
  successSoft: '#E8F5EC',
  info: '#1565C0',
  infoSoft: '#E8F1FB',

  // Status
  statusDraft: '#5C5C5C',
  statusDraftBg: '#EBE9E3',
  statusSent: '#1565C0',
  statusSentBg: '#E8F1FB',
  statusPaid: '#1B7A3D',
  statusPaidBg: '#E8F5EC',
  statusOverdue: '#C62828',
  statusOverdueBg: '#FDECEA',

  // Legacy aliases used by older screens during transition
  primaryDark: '#E6C009',
  surfaceAlt: '#FFF4B8',
  textMuted: '#5C5C5C',
  borderSoft: '#E4E2DB',
} as const;

export type AppColor = keyof typeof colors;
