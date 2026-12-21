export interface Market {
  slug: string;
  name: string;
  /** Arabic name — ready for the AR locale (RTL via logical properties). */
  nameAr?: string;
  projectCount: number;
  inProgress: number;
  completed: number;
  newLaunches: number;
  /** Straight-line distance from HQ (West Bay, Doha), km. Qatar = HQ = 0. */
  distanceKm: number;
  /** Capital / flagship city coordinates — drive the three.js globe. */
  lat: number;
  lng: number;
  /** One-line tour note shown under the globe card. */
  note: string;
  flagshipProject: string;
  flagshipTagline: string;
  image: string;
  blurb: string;
}

const img = (id: string) =>
  `https://images.unsplash.com/${id}?q=80&w=1800&auto=format&fit=crop`;

/** Marketing totals: 28 developments across 5 markets (16 ongoing · 7 completed · 5 new). */
export const markets: Market[] = [
  {
    slug: 'qatar',
    name: 'Qatar',
    nameAr: 'قطر',
    projectCount: 23,
    inProgress: 13,
    completed: 5,
    newLaunches: 5,
    distanceKm: 0,
    lat: 25.2854,
    lng: 51.531,
    note: 'Qatar — our headquarters in West Bay, Doha, since 2008.',
    flagshipProject: 'The Pearl Marina Villas',
    flagshipTagline: 'Private frontage, composed courtyards, endless horizon.',
    image: img('photo-1512453979798-5ea266f8880c'),
    blurb: 'Our home market and the canvas for our most ambitious waterfront addresses.',
  },
  {
    slug: 'oman',
    name: 'Oman',
    nameAr: 'عُمان',
    projectCount: 1,
    inProgress: 0,
    completed: 1,
    newLaunches: 0,
    distanceKm: 630,
    lat: 23.588,
    lng: 58.3829,
    note: 'Oman — 630 km south-east of our headquarters, across the Gulf.',
    flagshipProject: 'Muscat Hillside Residences',
    flagshipTagline: 'Stone, shade and sea air above the Gulf of Oman.',
    image: img('photo-1449844908441-8829872d2607'),
    blurb: 'A single, carefully sited residential enclave in the capital hills.',
  },
  {
    slug: 'libya',
    name: 'Libya',
    nameAr: 'ليبيا',
    projectCount: 2,
    inProgress: 1,
    completed: 1,
    newLaunches: 0,
    distanceKm: 3370,
    lat: 32.8966,
    lng: 13.1913,
    note: 'Libya — 3,370 km west, on the Mediterranean Corniche.',
    flagshipProject: 'Tripoli Corniche Hotel & Residences',
    flagshipTagline: 'Mediterranean light, reimagined for the Corniche.',
    image: img('photo-1449824913935-59a10b8d2000'),
    blurb: 'Hospitality and harbour-quarter developments on the Mediterranean.',
  },
  {
    slug: 'pakistan',
    name: 'Pakistan',
    nameAr: 'باكستان',
    projectCount: 1,
    inProgress: 1,
    completed: 0,
    newLaunches: 0,
    distanceKm: 1840,
    lat: 24.8608,
    lng: 67.0011,
    note: 'Pakistan — 1,840 km east, above the Clifton shoreline.',
    flagshipProject: 'Karachi Marina Towers',
    flagshipTagline: 'Vertical living tuned to the rhythm of the Arabian Sea.',
    image: img('photo-1545324418-cc1a3fa10c00'),
    blurb: 'Twin residential towers rising over the Clifton waterfront.',
  },
  {
    slug: 'iraq',
    name: 'Iraq',
    nameAr: 'العراق',
    projectCount: 1,
    inProgress: 1,
    completed: 0,
    newLaunches: 0,
    distanceKm: 1200,
    lat: 33.3152,
    lng: 44.3661,
    note: 'Iraq — 1,200 km north-west, at the capital\u2019s business gate.',
    flagshipProject: 'Baghdad Business Gate',
    flagshipTagline: 'A new commercial threshold for the capital.',
    image: img('photo-1486406146926-c627a92ad1ab'),
    blurb: 'Workplaces and serviced residences at a landmark city gateway.',
  },
];

/** Globe-tour visiting order: HQ first, then west→east hops. */
export const tourMarkets: Market[] = ['qatar', 'oman', 'libya', 'pakistan', 'iraq'].map(
  (slug) => markets.find((m) => m.slug === slug) as Market,
);

/** HQ coordinates (West Bay, Doha) — arc origin for the globe. */
export const HQ_COORDS = { lat: 25.2854, lng: 51.531 };

export const totalProjects = markets.reduce((s, m) => s + m.projectCount, 0);
export const marketBySlug = (slug: string) => markets.find((m) => m.slug === slug);
