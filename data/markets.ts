export type MarketStatus = 'available' | 'coming-soon';

export interface Market {
  id: string;
  label: string;
  slug: string;
  /** Cities cleared for publication. */
  cities: string[];
  summary: string;
  heroImage: string;
  status: MarketStatus;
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

/** Four advisory markets. Dubai is covered inside the UAE market. */
export const markets: Market[] = [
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
    id: 'uae',
    label: 'UAE',
    slug: 'uae',
    cities: [
      'Dubai Marina',
      'Palm Jumeirah',
      'Business Bay',
      'JVC',
      'Dubai Hills',
      'Dubai Creek Harbour',
      'Dubai South',
      'Abu Dhabi',
      'Sharjah',
      'Ras Al Khaimah',
      'Ajman',
      'Fujairah',
    ],
    summary:
      'Dubai’s established and new communities alongside Abu Dhabi and the northern/western emirates — availability confirmed with the relevant seller or developer.',
    heroImage: img('photo-1512453979798-5ea266f8880c'),
    status: 'available',
    lat: 25.2048,
    lng: 55.2708,
    note: 'UAE — Dubai and the wider emirates, from the marina to Abu Dhabi.',
  },
  {
    id: 'greece',
    label: 'Greece',
    slug: 'greece',
    cities: [],
    summary:
      'Island and mainland destinations discussed through partner coverage — cities, availability and process confirmed on enquiry.',
    heroImage: img('photo-1613395877344-13d4a8e0d49e'),
    status: 'coming-soon',
    lat: 37.9838,
    lng: 23.7275,
    note: 'Greece — island and mainland destinations, confirmed on enquiry.',
  },
];

/** Globe-tour visiting order (no HQ — neutral route, west → east). */
export const tourMarkets: Market[] = [
  markets[0], // United Kingdom
  markets[1], // Türkiye
  markets[2], // UAE
  markets[3], // Greece
];

export const availableMarkets = markets.filter((m) => m.status === 'available');
export const marketById = (id: string) => markets.find((m) => m.id === id);