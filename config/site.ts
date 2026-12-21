/**
 * ─────────────────────────────────────────────────────────────────────────
 * SINGLE BRAND / SITE CONFIG — Overseas Property & Business Consultants.
 * Re-skin of the previous build's config slot: same shape, new brand.
 * No phone/email/address/socials are configured (none supplied) — the UI
 * omits them rather than showing placeholders.
 * ─────────────────────────────────────────────────────────────────────────
 */
export const siteConfig = {
  brand: {
    name: 'Overseas Property',
    suffix: '& Business Consultants',
    fullName: 'Overseas Property & Business Consultants',
    tagline: 'International Property & Business Advisory',
    heroEyebrow: 'International Property & Business Advisory',
    heroTitle: 'Your Gateway to Global Property Investment',
    heroBody:
      'Buying across borders raises legal, tax and market questions in every jurisdiction. We help international buyers and investors explore opportunities in Türkiye, the UAE and the United Kingdom — with clear next steps, local guidance through partner coverage, and every detail confirmed before you commit.',
    marketsLine: 'Türkiye · UAE · United Kingdom · Greece',
    utilityBarText:
      'International Property & Business Advisory | Türkiye · UAE · United Kingdom · Greece',
    footerTagline:
      'Connecting international buyers and investors with property opportunities across borders.',
    disclaimer:
      'Property information, prices, availability, payment plans and completion dates are subject to confirmation by the relevant seller, developer or authorised local representative. Property investment involves risk; values and rental income can rise or fall. Nothing on this website constitutes legal, tax, immigration or regulated financial advice.',
    /** Empty until a verified WhatsApp number is supplied (CTA routes to advisor form). */
    whatsappHref: '',
  },

  /** Design tokens (mirrored as CSS variables in app/globals.css). */
  tokens: {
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

  /** Supplied logo artwork; master public/image.png, variants derived (see scripts/). */
  logo: {
    light: '/logo-light.png',
    dark: '/logo-dark.png',
    mark: '/logo-mark.png',
    markLight: '/logo-mark-light.png',
    alt: 'Overseas Property & Business Consultants',
  },

  media: {
    heroPoster:
      'https://images.unsplash.com/photo-1519046904884-53103b34b206?q=80&w=2400&auto=format&fit=crop',
    // Hero film: Pexels "Aerial View of Coastal Mediterranean Village Homes"
    // (royalty-free). Alternates supplied by client, ready to swap in:
    //  - Lagos, Portugal:  https://videos.pexels.com/video-files/27535861/12162205_1920_1080_30fps.mp4
    //  - Riviera estates:  https://videos.pexels.com/video-files/15413622/15413622-hd_1920_1080_30fps.mp4
    //  - Foggy aerial city (Pixabay): https://cdn.pixabay.com/video/2019/05/21/23857-337674800_large.mp4
    heroVideoMp4:
      'https://videos.pexels.com/video-files/39638881/16898513_1920_1080_60fps.mp4',
    heroVideoWebm: '',
  },

  seo: {
    title: 'Overseas Property Investment | Türkiye and the UAE & UK',
    description:
      'Explore property opportunities in Türkiye, the UAE and the United Kingdom with Overseas Property & Business Consultants. All prices and availability subject to confirmation.',
    url: 'https://overseasproperty.example',
  },

  locales: [
    { code: 'en', label: 'English', dir: 'ltr' as const },
    { code: 'ar', label: 'العربية', dir: 'rtl' as const },
  ],

  /** Feature flags — flip behaviour without touching components. */
  features: {
    preloader: true,
    heroLoop: true,
    seasonalLayer: false,
    seasonalSlogan: 'Celebrating this season — with you, wherever you are.',
    recaptchaKey: '[RECAPTCHA SITE KEY]',
    globe: true,
  },

  /** Dwell times (ms) — unchanged motion timings. */
  dwell: {
    heroRailMs: 5000,
    globeTourMs: 7000,
    newsMs: 6000,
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

  /** Property stages (filters/mega-menu) — no counts, none verified. */
  stages: [
    'New Launches',
    'Off-Plan',
    'Under Development',
    'Ready to Move',
    'Completed',
    'Resale',
  ] as const,

  search: {
    placeholder: 'Search properties, locations, projects and insights...',
    noResults: 'No results found. Try another location, destination or keyword.',
  },
} as const;

export type SiteConfig = typeof siteConfig;
export type PropertyStage = (typeof siteConfig.stages)[number];
