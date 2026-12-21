/**
 * ─────────────────────────────────────────────────────────────────────────
 * SINGLE BRAND / SITE CONFIG — swap the whole identity from this file.
 * Brand name, contact details, hero media, locales, feature flags and
 * dwell times live here. Colours + fonts are tokenised in
 * `app/globals.css` (:root / @theme) and consumed as CSS variables.
 * ─────────────────────────────────────────────────────────────────────────
 */
export const siteConfig = {
  brand: {
    name: 'AURELIA',
    suffix: 'Developments',
    fullName: 'AURELIA Developments',
    tagline: 'Developing Real Estate with Legacy',
    heroEyebrow: "Building Tomorrow's Outline",
    est: 'Est. 2008',
    hqCity: 'Doha',
    hqCountry: 'Qatar',
    hqDistrict: 'West Bay, Doha',
    address: 'Level 24, Palm Tower, West Bay, Doha, Qatar',
    phoneDisplay: '+974 4000 1200',
    phoneHref: 'tel:+97440001200',
    email: 'hello@aurelia.example',
  },

  /** Design tokens (mirrored as CSS variables in app/globals.css). */
  tokens: {
    ink: '#3b3e40',
    ink2: '#6b6e70',
    bronze: '#978b81',
    bronzeDark: '#7d7168',
    sand: '#e6e4e0',
    sand2: '#efede9',
    card: '#dfddd7',
    night: '#121314',
    gold: '#c9a77c',
    goldLight: '#e2c08f',
    themeColor: '#171717',
  },

  media: {
    heroPoster:
      'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=2400&auto=format&fit=crop',
    // Royalty-free Pixabay stock (modern glass skyscrapers). Add a WebM encode
    // URL as `heroVideoWebm` and the hero will prefer it automatically.
    heroVideoMp4:
      'https://cdn.pixabay.com/video/2022/02/01/106340-672600365_large.mp4',
    heroVideoWebm: '',
  },

  seo: {
    title: 'AURELIA Developments — Developing Real Estate with Legacy',
    description:
      'AURELIA Developments creates residential, waterfront, hospitality and mixed-use destinations across Qatar, Oman, Iraq, Pakistan and Libya since 2008.',
    url: 'https://aurelia.example',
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
    seasonalSlogan: 'Celebrating this season — from Doha, with pride.',
    recaptchaKey: '', // ← paste reCAPTCHA v3 site key in production
    globe: true,
  },

  /** Dwell times (ms) — tune the auto-rotating sections here. */
  dwell: {
    heroRailMs: 6000,
    globeTourMs: 7000,
    newsMs: 6000,
  },

  nav: [
    { label: 'Home', href: '#home' },
    { label: 'About Us', href: '#about' },
    { label: 'Our Expertise', href: '#expertise' },
    { label: 'Projects', href: '#projects', mega: true },
    { label: 'Careers', href: '#contact' },
    { label: 'News & Insights', href: '#news' },
  ],

  stages: [
    { label: 'New launches', count: 5, dot: 'pulse-gold' as const },
    { label: 'Ongoing', count: 16, dot: 'outline' as const },
    { label: 'Completed', count: 7, dot: 'dark' as const },
  ],

  socials: ['Facebook', 'LinkedIn', 'Instagram', 'TikTok', 'YouTube'] as const,
} as const;

export type SiteConfig = typeof siteConfig;
