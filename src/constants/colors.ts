/**
 * AlcoSafe Design System — Color Tokens
 * Matches the project documentation palette.
 */
export const Colors = {
  // Backgrounds
  background: '#0A0E1A',       // Deep Navy
  cardSurface: '#151B2E',      // Dark Slate
  cardBorder: '#1E293B',       // Subtle border

  // Status
  safe: '#00E676',             // Mint Green
  alert: '#FF1744',            // Vivid Red
  warning: '#FF9100',          // Amber
  info: '#2979FF',             // Electric Blue

  // Primary
  accent: '#2979FF',           // Electric Blue
  accentDim: 'rgba(41,121,255,0.15)',

  // Text
  textPrimary: '#FFFFFF',
  textSecondary: '#8A9BB5',    // Light Grey
  textMuted: '#4A5568',

  // Misc
  inputBg: '#1A2235',
  divider: '#1E293B',
  overlay: 'rgba(0,0,0,0.6)',

  // Status backgrounds (translucent)
  safeBg: 'rgba(0,230,118,0.12)',
  alertBg: 'rgba(255,23,68,0.12)',
  warningBg: 'rgba(255,145,0,0.12)',
} as const;
