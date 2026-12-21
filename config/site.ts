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
    brandTeal: '#0B7A5F',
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
    // First-frame poster of the opening playlist clip (Lagos).
    heroPoster:
      'https://images.pexels.com/videos/27535861/pictures/preview-0.jpg',
    /**
     * Hero playlist — cycles with a crossfade every `dwell.heroVideoSegmentMs`
     * (or on clip end if shorter). Royalty-free sources supplied by the client:
     * Pexels Lagos/Riviera/Mediterranean + Pixabay foggy aerial city.
     */
    heroVideos: [
      {
        webm: "/videos/london_lagos.webm",
        mp4: "/videos/london_lagos.mp4",
        label: "Lagos, Portugal",
      },
      {
        webm: "/videos/london_riviera.webm",
        mp4: "/videos/london_riviera.mp4",
        label: "Riviera estates",
      },
      {
        webm: "/videos/london_mediterranean.webm",
        mp4: "/videos/london_mediterranean.mp4",
        label: "Coastal Mediterranean village",
      },
      {
        webm: "/videos/london_pixabay.webm",
        mp4: "/videos/london_pixabay.mp4",
        label: "Aerial city in fog",
      },
    ],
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
    heroVideoSegmentMs: 14000,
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
