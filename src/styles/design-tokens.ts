/**
 * SHARED DESIGN TOKENS — UNSLOP 2026 CROSS-PLATFORM SYSTEM
 * Identical numeric tokens to design-tokens.css across all 6 repositories.
 */
export const DESIGN_TOKENS = {
  spacing: {
    1: '4px',
    2: '8px',
    3: '12px',
    4: '16px',
    6: '24px',
    8: '32px',
    12: '48px',
    16: '64px',
  },
  radius: {
    sm: '8px',
    md: '12px',
    lg: '16px',
  },
  typography: {
    fontSans: '"Be Vietnam Pro", "Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    fontMono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
    scale: {
      xs: '12px',
      sm: '14px',
      base: '16px',
      lg: '20px',
      xl: '24px',
      '2xl': '32px',
      '3xl': '40px',
      '4xl': '56px',
    },
    lineHeight: {
      body: 1.5,
      heading: 1.15,
    },
    weight: {
      regular: 400,
      medium: 500,
      semibold: 600,
    },
  },
  motion: {
    fast: '150ms cubic-bezier(0.22, 1, 0.36, 1)',
    base: '200ms cubic-bezier(0.22, 1, 0.36, 1)',
    modal: '250ms cubic-bezier(0.22, 1, 0.36, 1)',
  },
  shadow: {
    sm: '0 1px 2px rgba(0, 0, 0, 0.06)',
    md: '0 8px 24px rgba(0, 0, 0, 0.12)',
  },
  accessibility: {
    tapMin: '44px',
    focusRingWidth: '2px',
    focusRingOffset: '2px',
  },
} as const;
