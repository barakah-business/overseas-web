/**
 * Brand contract (single source for the public/working/legal names,
 * logo paths, palette, fonts, locales, feature flags and dwell times).
 * No phone/email/address/socials are configured (none supplied).
 */

export const brand = {
  publicName: 'Overseas Property & Business Consultants',
  workingName: 'Overseas Property & Business Consultants',
  /** Do not render the legal name until the client supplies it. */
  legalName: '[CLIENT INPUT REQUIRED]',
  logo: {
    light: '/logo-light.png',
    dark: '/logo-dark.png',
    mark: '/logo-mark.png',
    markLight: '/logo-mark-light.png',
    alt: 'Overseas Property & Business Consultants',
  },
  palette: {
    brandBlue: '#0B6FB8',
    brandBlueDeep: '#064C84',
    brandTeal: '#0E9B78',
    brandGreen: '#2BAE85',
    ink: '#172A36',
    ink2: '#52616B',
    paper: '#F7F5F0',
    paper2: '#EEF3F4',
    card: '#E3E8EA',
    night: '#0B1F2A',
    night2: '#102F3D',
  },
  fonts: {
    display: '"Cormorant Garamond", Georgia, serif',
    sans: '"Vazirmatn", ui-sans-system, system-ui, sans-serif',
  },
  locales: [
    { code: 'en', label: 'English', dir: 'ltr' as const },
    { code: 'ar', label: 'العربية', dir: 'rtl' as const },
  ],
  features: {
    preloader: true,
    heroLoop: true,
    recaptchaKey: '[RECAPTCHA SITE KEY]',
    globe: true,
  },
  dwell: {
    heroRailMs: 5000,
    heroVideoSegmentMs: 14000,
    globeTourMs: 7000,
    newsMs: 6000,
  },
};

export type BrandConfig = typeof brand;
