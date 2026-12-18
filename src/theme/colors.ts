// "Cyan Aurora" palette from the plan. True black saves battery on AMOLED screens.
export const colors = {
  background: '#000000',
  surface: '#141414',
  surfaceHigh: '#1F1F1F',
  outline: '#2A2A2A',
  textPrimary: '#F2F2F2',
  textSecondary: '#9A9A9A',
  accent: '#3DD9FF',
  accentSoft: 'rgba(61, 217, 255, 0.12)',
  violet: '#7B61FF',
  onAccent: '#001820',
  // Glass: white 6% fill, white 10% border.
  glassFill: 'rgba(255, 255, 255, 0.06)',
  glassBorder: 'rgba(255, 255, 255, 0.10)',
  glassBorderStrong: 'rgba(255, 255, 255, 0.16)',
  lilac: '#C4AAFF',
  peach: '#FFB478',
  lime: '#B8FF5C',
  success: '#4ADE80',
  warning: '#FBBF24',
  error: '#F87171',
} as const;

export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

/**
 * Reggae One (subset to Latin, ~44 KB) is embedded at build time by the expo-font
 * plugin, so nothing loads at runtime. Used only for big display text.
 */
export const display = { fontFamily: 'ReggaeOne-Regular', fontWeight: 'normal' } as const;

/**
 * Pastel tiles (F + glass design): each pairs a soft fill with a dark ink that passes
 * contrast on it. Used for check-in tiles and muscle-group icons.
 */
export const pastel = {
  cyan: { fill: '#C9F2FF', ink: '#062530' },
  lilac: { fill: '#E3D9FF', ink: '#1E1240' },
  peach: { fill: '#FFE0CC', ink: '#3A1A06' },
  mint: { fill: '#D8F7C8', ink: '#123008' },
} as const;

export const radius = { sm: 12, md: 18, lg: 24, xl: 32, pill: 999 } as const;
