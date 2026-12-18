// "Cyan Aurora" palette from the plan. True black saves battery on AMOLED screens.
export const colors = {
  background: '#000000',
  surface: '#141414',
  surfaceHigh: '#1F1F1F',
  outline: '#2A2A2A',
  textPrimary: '#F2F2F2',
  textSecondary: '#9A9A9A',
  accent: '#3DD9FF',
  violet: '#7B61FF',
  onAccent: '#001820',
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
