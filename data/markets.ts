export type MarketStatus = 'live' | 'coming-soon';

export interface Market {
  id: string;
  label: string;
  slug: string;
  status: MarketStatus;
  /** Cities cleared for publication. Greece is coming-soon and lists none. */
  cities: string[];
  summary: string;
  heroImage: string;
  /** Eyebrow shown on the market detail panel. */
  panelEyebrow: string;
  /** Body copy of the market detail panel. */
  panelCopy: string;
  /** Call-to-action label of the market detail panel. */
  ctaLabel: string;
  /** Globe coordinates (capital/flagship city). */
  lat: number;
  lng: number;
  /** Neutral tour note (no HQ/distance claims — no office is confirmed). */
  note: string;
  /** Only set when a verified count exists — UI renders nothing otherwise. */
  inventoryCount?: number;
}

const img = (id: string) =>
  `https://images.unsplash.com/${id}?q=80&w=1800&auto=format&fit=crop`;

/**
 * Advisory markets. Status is 'live' or 'coming-soon' (Greece is
 * coming-soon and publishes no cities yet).
 * H03 card copy and H05 panel copy are verbatim from PAGE 01.
 */
export const markets: Market[] = [
  {
    id: 'turkiye',
    label: 'Türkiye',
    slug: 'turkiye',
    status: 'live',
    cities: ['Istanbul', 'Antalya', 'Bodrum', 'Izmir/Urla', 'Ankara'],
    summary:
      'Explore city apartments, coastal residences, villas and selected commercial opportunities across Istanbul, Antalya, Bodrum and other inventory-backed locations.',
    heroImage: img('photo-1524231757912-21f4fe3a7200'),
    panelEyebrow: 'Türkiye — City & Coastal Markets',
    panelCopy:
      'Explore Istanbul, Antalya, Bodrum, Izmir / Urla and other locations where current listings are available.',
    ctaLabel: 'Explore Türkiye',
    lat: 41.0082,
    lng: 28.9784,
    note: 'Türkiye — Istanbul, Antalya, Bodrum, Izmir / Urla and other inventory-backed locations.',
  },
  {
    id: 'uae',
    label: 'UAE',
    slug: 'uae',
    status: 'live',
    cities: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ras Al Khaimah', 'Ajman', 'Fujairah'],
    summary:
      'Explore selected opportunities in Dubai, Abu Dhabi, Sharjah, Ras Al Khaimah and other Emirates where local partner coverage and inventory are available.',
    heroImage: img('photo-1518684079-3c830dcef090'),
    panelEyebrow: 'UAE — Opportunities Across the Emirates',
    panelCopy:
      'Explore Dubai, Abu Dhabi, Sharjah, Ras Al Khaimah, Ajman and Fujairah where verified listings and partner support exist.',
    ctaLabel: 'Explore UAE',
    lat: 24.4539,
    lng: 54.3773,
    note: 'UAE — Dubai, Abu Dhabi and the wider Emirates, where partner coverage and inventory exist.',
  },
  {
    id: 'united-kingdom',
    label: 'United Kingdom',
    slug: 'united-kingdom',
    status: 'live',
    cities: ['London', 'Manchester', 'Birmingham', 'Liverpool', 'Leeds', 'Nottingham'],
    summary:
      'Explore residential, buy-to-let, student accommodation and commercial property opportunities in London and selected regional cities.',
    heroImage: img('photo-1513635269975-59663e0ac1ad'),
    panelEyebrow: 'United Kingdom — Established Regional Markets',
    panelCopy:
      'Explore London, Manchester, Birmingham, Liverpool and other cities where current property opportunities are available.',
    ctaLabel: 'Explore United Kingdom',
    lat: 51.5074,
    lng: -0.1278,
    note: 'United Kingdom — London and selected regional cities with current opportunities.',
  },
  {
    id: 'greece',
    label: 'Greece',
    slug: 'greece',
    // Live since 2026-12-24 per client instruction. No cities supplied yet —
    // do not invent coverage; city list stays empty until confirmed.
    status: 'live',
    cities: [],
    summary:
      'Explore selected opportunities in Greece, with local partner coverage and inventory confirmed on enquiry.',
    heroImage: img('photo-1613395877344-13d4a8e0d49e'),
    panelEyebrow: 'Greece — Islands & Mainland Markets',
    panelCopy:
      'Explore selected locations in Greece where current listings are available through local partner coverage. Cities and availability are confirmed on enquiry.',
    ctaLabel: 'Explore Greece',
    lat: 37.9838,
    lng: 23.7275,
    note: 'Greece — selected locations with current availability confirmed on enquiry.',
  },
];

/** Destination panel order (H05). Dubai is folded under UAE (city level), so
 * the tour/globe stops are United Kingdom, Türkiye, UAE, Greece. */
export const tourMarkets: Market[] = [
  markets[2], // United Kingdom
  markets[0], // Türkiye
  markets[1], // UAE
  markets[3], // Greece
];

/** Globe markers (same four destinations; no separate Dubai marker). */
export const globeMarkets: Market[] = tourMarkets;

export const availableMarkets = markets.filter((m) => m.status === 'live');
export const marketById = (id: string) => markets.find((m) => m.id === id);
