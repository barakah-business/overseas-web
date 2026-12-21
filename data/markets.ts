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
      'Residency-by-investment routes, Mediterranean coastlines and established city markets — guidance on routes, areas and next steps.',
    heroImage: img('photo-1524231757912-21f4fe3a7200'),
    status: 'available',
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
      'Off-plan and ready communities from the marina to Dubai Creek Harbour — current availability confirmed with the relevant seller or developer.',
    heroImage: img('photo-1512453979798-5ea266f8880c'),
    status: 'available',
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
  },
  {
    id: 'greece',
    label: 'Greece',
    slug: 'greece',
    cities: [],
    summary: 'Our Greece advisory coverage is being established. Register interest and we will share details when published.',
    heroImage: img('photo-1613395877344-13d4a8e0d49e'),
    status: 'coming-soon',
  },
];

export const availableMarkets = markets.filter((m) => m.status === 'available');
export const marketById = (id: string) => markets.find((m) => m.id === id);
