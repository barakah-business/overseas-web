export type MarketStatus = 'available' | 'coming-soon';

export interface Market {
  id: string;
  label: string;
  slug: string;
  /** Cities cleared for publication. Greece intentionally empty until supplied. */
  cities: string[];
  summary: string;
  heroImage: string;
  status: MarketStatus;
  /** Globe coordinates (capital/flagship city). Country-level only for Greece. */
  lat: number;
  lng: number;
  /** Neutral tour note (no HQ/distance claims — no office is confirmed). */
  note: string;
  /** Only set when a verified count exists — UI renders nothing otherwise. */
  inventoryCount?: number;
}

const img = (id: string) =>
  `https://images.unsplash.com/${id}?q=80&w=1800&auto=format&fit=crop`;

export const markets: Market[] = [
  {
    id: 'turkiye',
    label: 'Türkiye',
    slug: 'turkiye',
    cities: ['Istanbul', 'Antalya', 'Bodrum', 'Izmir / Urla', 'Ankara'],
    summary:
      'Mediterranean coastlines, established city markets and residency-linked routes — guidance on areas, process and next steps.',
    heroImage: img('photo-1524231757912-21f4fe3a7200'),
    status: 'available',
    lat: 41.0082,
    lng: 28.9784,
    note: 'Türkiye — Istanbul and the Mediterranean coast cities we advise on.',
  },
  {
    id: 'dubai',
    label: 'Dubai',
    slug: 'dubai',
    cities: [
      'Downtown Dubai',
      'Dubai Marina',
      'Palm Jumeirah',
      'Business Bay',
      'JVC',
      'Dubai Hills',
      'Dubai Creek Harbour',
      'Dubai South',
    ],
    summary:
      'Off-plan and ready communities from the marina to Dubai Creek Harbour — availability confirmed with the relevant seller or developer.',
    heroImage: img('photo-1512453979798-5ea266f8880c'),
    status: 'available',
    lat: 25.2048,
    lng: 55.2708,
    note: 'Dubai — established communities and new districts across the emirate.',
  },
  {
    id: 'uae',
    label: 'UAE',
    slug: 'uae',
    cities: ['Abu Dhabi', 'Sharjah', 'Ras Al Khaimah', 'Ajman', 'Fujairah'],
    summary:
      'Beyond Dubai: emirate-by-emirate comparisons of entry points, payment structures and established residential areas.',
    heroImage: img('photo-1518684079-3c830dcef090'),
    status: 'available',
    lat: 24.4539,
    lng: 54.3773,
    note: 'UAE beyond Dubai — Abu Dhabi and the northern/western emirates.',
  },
  {
    id: 'united-kingdom',
    label: 'United Kingdom',
    slug: 'united-kingdom',
    cities: ['London', 'Manchester', 'Birmingham', 'Liverpool', 'Leeds', 'Nottingham'],
    summary:
      'Regional city markets and London neighbourhoods — leasehold explained, yield context, and solicitor-led conveyancing introductions.',
    heroImage: img('photo-1513635269975-59663e0ac1ad'),
    status: 'available',
    lat: 51.5074,
    lng: -0.1278,
    note: 'United Kingdom — London and the major regional city markets.',
  },
  {
    id: 'greece',
    label: 'Greece',
    slug: 'greece',
    cities: [],
    summary: 'Our Greece advisory coverage is being established. Register interest and we will share details when published.',
    heroImage: img('photo-1613395877344-13d4a8e0d49e'),
    status: 'coming-soon',
    lat: 37.9838,
    lng: 23.7275,
    note: 'Greece — coming soon. Coverage being established; no cities published yet.',
  },
];

/** Globe-tour visiting order (no HQ — neutral route). */
export const tourMarkets: Market[] = markets;

export const availableMarkets = markets.filter((m) => m.status === 'available');
export const marketById = (id: string) => markets.find((m) => m.id === id);
