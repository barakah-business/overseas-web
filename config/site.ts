import { globalCopy } from '@/src/copy/global';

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
    heroEyebrow: 'INTERNATIONAL PROPERTY & BUSINESS ADVISORY',
    heroTitle: 'Your Gateway to Global Property Investment',
    heroBody:
      'Discover carefully selected residential, luxury and commercial property opportunities across Türkiye, the UAE, the United Kingdom and Greece. Whether you are purchasing a home, diversifying your property portfolio or exploring an overseas investment, our team helps you understand the market, assess available options and coordinate the next steps with relevant local professionals.',
    marketsLine: 'Türkiye · UAE · United Kingdom · Greece',
    utilityBarText: globalCopy.topStrip,
    footerTagline: globalCopy.footerTagline,
    disclaimer: globalCopy.globalDisclaimer,
    /** Business WhatsApp number supplied by the client (+91 98480 35871), digits only in links. Single source of truth — see lib/whatsapp.ts. */
    whatsappNumber: '919848035871',
    whatsappHref: 'https://wa.me/919848035871',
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

  /** Supplied logo artwork (2026-12-23 masters in public/logo-master-*.png; variants derived by scripts/make-logo-variants.py). */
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
        label: 'Lagos, Portugal',
      },
      {
        webm: "/videos/london_riviera.webm",
        mp4: "/videos/london_riviera.mp4",
        label: 'Riviera estates',
      },
      {
        webm: "/videos/london_mediterranean.webm",
        mp4: "/videos/london_mediterranean.mp4",
        label: 'Coastal Mediterranean village',
      },
      {
        webm: "/videos/london_pixabay.webm",
        mp4: "/videos/london_pixabay.mp4",
        label: 'Aerial city in fog',
      },
    ],
  },

  seo: {
    title: 'Overseas Property Investment | Türkiye and the UAE & UK',
    description:
      'Explore selected overseas property opportunities in Türkiye, the UAE, the UK and Greece. Get international property guidance, project information and purchase support.',
    // Absolute base for canonicals, og:url/image and JSON-LD. Real domain via
    // NEXT_PUBLIC_SITE_URL (Coolify/Vercel env); on Vercel the stable
    // production alias (VERCEL_PROJECT_PRODUCTION_URL) — NOT VERCEL_URL,
    // which is the per-deployment URL and may sit behind deployment
    // protection (302) that social crawlers cannot pass. Placeholder last.
    url: (() => {
      const env = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '');
      if (env && !env.includes('example.com')) return env;
      const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : '';
      if (prod) return prod;
      const vercel = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '';
      return vercel || 'https://overseasproperty.example';
    })(),
  },

  /**
   * Direct contact channels — EMPTY until supplied by the client.
   * The Contact page renders a row/group/icon only for non-empty values
   * here (and brand.whatsappHref above); nothing is shown as a placeholder.
   * `offices` distinguishes owned offices from partner locations.
   */
  contact: {
    phone: '' as string,
    email: '' as string,
    address: '' as string,
    offices: [] as { label: string; kind: 'owned' | 'partner'; address: string }[],
    socials: [] as { label: string; href: string }[],
  },

  /**
   * Sister site — Indo-Turkish Consultants (India–Türkiye Desk).
   * Single source for every cross-link to that site; change URLs here only.
   * All links using these open in a new tab (target="_blank" rel="noopener").
   */
  crossLinks: {
    indoTurkish: {
      label: 'India–Türkiye Desk',
      homeUrl: 'https://indo-turkey.onrender.com/',
      businessSetupUrl: 'https://indo-turkey.onrender.com/services/business-setup/',
    },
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
    { label: 'Home', href: '/' },
    { label: 'About Us', href: '/about' },
    { label: 'Our Expertise', href: '/expertise' },
    { label: 'Properties', href: '/properties' },
    { label: 'Destinations', href: '/destinations', mega: true },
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
    placeholder: globalCopy.searchPlaceholder,
    noResults: globalCopy.searchEmpty,
  },
} as const;

export type SiteConfig = typeof siteConfig;
export type PropertyStage = (typeof siteConfig.stages)[number];
