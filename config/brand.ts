/**
 * ─────────────────────────────────────────────────────────────────────────
 * SINGLE BRAND CONFIG — Overseas Property & Business Consultants.
 * Swap brand name, logo paths, palette references, fonts, locales,
 * feature flags and copy strings here. Colours are tokenised in
 * app/globals.css (:root / @theme); hex values are mirrored below.
 *
 * Guardrails: no phone/email/address/socials are configured because none
 * have been supplied — UI omits them instead of showing placeholders.
 * ─────────────────────────────────────────────────────────────────────────
 */
export const brandConfig = {
  publicName: 'Overseas Property & Business Consultants',
  workingName: 'Overseas Property & Business Consultants',
  /** Not rendered publicly until the client supplies the legal entity name. */
  legalName: '[CLIENT INPUT REQUIRED]',

  tagline: 'International Property & Business Advisory',
  utilityBarText:
    'International Property & Business Advisory | Türkiye · UAE · United Kingdom · Greece',
  footerTagline:
    'Connecting international buyers and investors with property opportunities across borders.',
  disclaimer:
    'Property information, prices, availability, payment plans and completion dates are subject to confirmation by the relevant seller, developer or authorised local representative. Property investment involves risk; values and rental income can rise or fall. Nothing on this website constitutes legal, tax, immigration or regulated financial advice.',

  hero: {
    eyebrow: 'International Property & Business Advisory',
    title: 'Your Gateway to Global Property Investment',
    body: 'Buying across borders raises legal, tax and market questions in every jurisdiction. We help international buyers and investors explore opportunities in Türkiye, Dubai and the wider UAE, and the United Kingdom — with clear next steps, local guidance through our partner network, and every detail confirmed before you commit.',
  },

  search: {
    placeholder: 'Search properties, locations, projects and insights...',
    emptyQueryHint: 'Popular right now',
    noResults: 'No results found. Try another location, destination or keyword.',
  },

  /**
   * Supplied logo artwork. Master file: public/image.png (kept untouched).
   * Variants derived from it (background-keyed + trimmed):
   * logo-dark.png (colour, paper), logo-light.png (pale, night),
   * logo-mark.png / logo-mark-light.png (swoosh crop). Re-derive with the
   * make_logo_variants.py recipe in the README if the master is replaced.
   */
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
    themeColor: '#0B1F2A',
  },

  fonts: {
    display: 'Newsreader',
    body: 'Manrope',
    arabic: 'IBM Plex Sans Arabic',
  },

  locales: [
    { code: 'en', label: 'English', dir: 'ltr' as const },
    { code: 'ar', label: 'العربية', dir: 'rtl' as const },
  ],

  features: {
    preloaderEnabled: true,
    /** Minimum preloader display (ms) while real poster/font assets load. */
    preloaderMinMs: 2000,
    heroVideo: true,
    seasonalLayer: false,
    seasonalSlogan: 'Celebrating this season — with you, wherever you are.',
    recaptchaKey: '[RECAPTCHA SITE KEY]',
  },

  seo: {
    title: 'Overseas Property Investment | Türkiye and the UAE & UK',
    description:
      'Explore property opportunities in Türkiye, Dubai and the wider UAE, and the United Kingdom, with Overseas Property & Business Consultants. Greece coming soon. All prices and availability subject to confirmation.',
    url: 'https://overseasproperty.example',
  },

  nav: [
    { label: 'Home', href: '#home' },
    { label: 'About Us', href: '#about' },
    { label: 'Our Expertise', href: '#expertise' },
    { label: 'Properties', href: '#properties' },
    { label: 'Destinations', href: '#destinations', mega: true },
    { label: 'Partnerships', href: '#partnerships' },
    { label: 'News & Insights', href: '#news' },
    { label: 'Careers', href: '#careers' },
  ],

  /** Property stage facets for filters/mega-menu (no counts — none verified). */
  stages: ['New Launches', 'Off-Plan', 'Under Development', 'Ready to Move', 'Completed', 'Resale'] as const,

  media: {
    heroPoster:
      'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?q=80&w=2000&auto=format&fit=crop',
    // Royalty-free placeholder video (modern glass towers). Replace with the
    // client's licensed hero film (webm preferred) in production.
    heroVideoMp4:
      'https://cdn.pixabay.com/video/2022/02/01/106340-672600365_large.mp4',
    heroVideoWebm: '',
  },
} as const;

export type BrandConfig = typeof brandConfig;
export type PropertyStage = (typeof brandConfig.stages)[number];
