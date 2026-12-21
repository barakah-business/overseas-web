export type ProjectStatus =
  | 'New launch'
  | 'Under development'
  | 'Planned'
  | 'Completed';

export type CategorySlug =
  | 'residential'
  | 'waterfront'
  | 'hospitality'
  | 'commercial'
  | 'mixed-use';

export interface Project {
  id: string;
  name: string;
  countrySlug: string;
  country: string;
  location: string;
  status: ProjectStatus;
  category: CategorySlug;
  type: string;
  units?: string;
  priceFrom?: string;
  tagline: string;
  description: string;
  image: string;
  hoverImage: string;
  featured?: boolean;
  newlyLaunched?: boolean;
}

export interface Category {
  slug: CategorySlug;
  index: string;
  title: string;
  count: number;
  description: string;
  image: string;
}

const img = (id: string, w = 1400) =>
  `https://images.unsplash.com/${id}?q=80&w=${w}&auto=format&fit=crop`;

/**
 * Curated sample portfolio (12 projects) rendered from typed data.
 * Marketing totals (28 across 5 markets) live in data/markets.ts;
 * swap this array for CMS/API data in production — every section re-renders.
 */
export const projects: Project[] = [
  {
    id: 'pearl-marina-villas',
    name: 'The Pearl Marina Villas',
    countrySlug: 'qatar',
    country: 'Qatar',
    location: 'The Pearl-Qatar, Doha',
    status: 'New launch',
    category: 'waterfront',
    type: 'Waterfront villas',
    units: '48 villas',
    priceFrom: '3,450,000 QAR',
    tagline: 'Private frontage and composed courtyards on the marina.',
    description:
      'Low-rise villas arranged around shaded courtyards, each opening to private berths and harbour light.',
    image: img('photo-1613490493576-7fde63acd811'),
    hoverImage: img('photo-1600607687939-ce8a6c25118c'),
    featured: true,
    newlyLaunched: true,
  },
  {
    id: 'west-bay-signature',
    name: 'West Bay Signature Tower',
    countrySlug: 'qatar',
    country: 'Qatar',
    location: 'West Bay, Doha',
    status: 'Under development',
    category: 'mixed-use',
    type: 'Mixed-use tower',
    units: '212 residences · offices',
    priceFrom: '1,890,000 QAR',
    tagline: 'Workplaces above, residences in the sky, the bay below.',
    description:
      'A slender tower pairing Grade-A offices with sky residences and a residents-only sky lounge.',
    image: img('photo-1486406146926-c627a92ad1ab'),
    hoverImage: img('photo-1497366216548-37526070297c'),
    featured: true,
    newlyLaunched: true,
  },
  {
    id: 'lusail-marina-residences',
    name: 'Lusail Marina Residences',
    countrySlug: 'qatar',
    country: 'Qatar',
    location: 'Lusail',
    status: 'New launch',
    category: 'residential',
    type: 'Residential towers',
    units: '364 apartments',
    priceFrom: '965,000 QAR',
    tagline: 'Golden-hour terraces facing the Lusail marina.',
    description:
      'Two residential towers with marina-view balconies, co-working floors and a landscaped podium.',
    image: img('photo-1545324418-cc1a3fa10c00'),
    hoverImage: img('photo-1522708323590-d24dbb6b0267'),
    newlyLaunched: true,
  },
  {
    id: 'doha-bay-hotel',
    name: 'Doha Bay Hotel & Residences',
    countrySlug: 'qatar',
    country: 'Qatar',
    location: 'Corniche, Doha',
    status: 'Under development',
    category: 'hospitality',
    type: 'Hotel & branded residences',
    units: '180 keys · 96 residences',
    tagline: 'Quiet luxury directly on the bay promenade.',
    description:
      'A five-star hotel with branded residences, spa pavilion and a shaded beach club.',
    image: img('photo-1566073771259-6a8506099945'),
    hoverImage: img('photo-1582719508461-905c673771fd'),
    featured: true,
    newlyLaunched: true,
  },
  {
    id: 'msheireb-courtyard',
    name: 'Msheireb Courtyard Living',
    countrySlug: 'qatar',
    country: 'Qatar',
    location: 'Msheireb Downtown, Doha',
    status: 'Completed',
    category: 'mixed-use',
    type: 'Courtyard residences',
    units: '128 apartments',
    priceFrom: '1,240,000 QAR',
    tagline: 'Heritage massing, contemporary calm, walkable streets.',
    description:
      'Courtyard apartments woven into the regenerated Msheireb district, minutes from Msheireb Galleria.',
    image: img('photo-1460317442991-0ec209397118'),
    hoverImage: img('photo-1502672260266-1c1e5ee2ee9e'),
  },
  {
    id: 'lusail-boulevard-quarter',
    name: 'Lusail Boulevard Quarter',
    countrySlug: 'qatar',
    country: 'Qatar',
    location: 'Lusail Boulevard',
    status: 'Completed',
    category: 'commercial',
    type: 'Retail & offices',
    units: '42,000 m² commercial',
    tagline: 'The city\u2019s retail stage, framed in limestone.',
    description:
      'Landmark retail and office frontage along Lusail Boulevard with double-height storefronts.',
    image: img('photo-1449157291145-7efd050a4d0e'),
    hoverImage: img('photo-1497366811353-6870744d04b2'),
  },
  {
    id: 'aspire-park-residences',
    name: 'Aspire Park Residences',
    countrySlug: 'qatar',
    country: 'Qatar',
    location: 'Al Waab, Doha',
    status: 'Planned',
    category: 'residential',
    type: 'Low-rise residences',
    units: '86 townhouses',
    tagline: 'Family living in the green lung of Aspire Zone.',
    description:
      'Townhouses and apartments overlooking Aspire Park with shaded play streets and roof gardens.',
    image: img('photo-1600585154340-be6161a56a0c'),
    hoverImage: img('photo-1600566753086-00f18fb6b3ea'),
  },
  {
    id: 'tripoli-corniche',
    name: 'Tripoli Corniche Hotel & Residences',
    countrySlug: 'libya',
    country: 'Libya',
    location: 'Tripoli Corniche',
    status: 'Under development',
    category: 'hospitality',
    type: 'Hotel & residences',
    units: '220 keys · 140 residences',
    tagline: 'Mediterranean light, reimagined for the Corniche.',
    description:
      'A resort hotel and serviced residences stepping down to the Tripoli Corniche promenade.',
    image: img('photo-1540541338287-41700207dee6'),
    hoverImage: img('photo-1571896349842-33c89424de2d'),
    featured: true,
    newlyLaunched: true,
  },
  {
    id: 'benghazi-harbour',
    name: 'Benghazi Harbour Quarter',
    countrySlug: 'libya',
    country: 'Libya',
    location: 'Benghazi',
    status: 'Planned',
    category: 'mixed-use',
    type: 'Harbour district',
    units: 'Mixed-use masterplan',
    tagline: 'A walkable harbour quarter for the eastern Mediterranean.',
    description:
      'A phased harbour district of residences, souk retail and a marina village square.',
    image: img('photo-1449824913935-59a10b8d2000'),
    hoverImage: img('photo-1519046904884-53103b34b206'),
  },
  {
    id: 'muscat-hillside',
    name: 'Muscat Hillside Residences',
    countrySlug: 'oman',
    country: 'Oman',
    location: 'Muscat Hills',
    status: 'Completed',
    category: 'residential',
    type: 'Hillside villas',
    units: '34 villas',
    priceFrom: '285,000 OMR',
    tagline: 'Stone, shade and sea air above the Gulf of Oman.',
    description:
      'Villas terraced into the Muscat hills with plunge pools framing the gulf.',
    image: img('photo-1613977257363-707ba9348227'),
    hoverImage: img('photo-1600047509807-ba8f99d2cdde'),
    featured: true,
  },
  {
    id: 'baghdad-business-gate',
    name: 'Baghdad Business Gate',
    countrySlug: 'iraq',
    country: 'Iraq',
    location: 'Karrada, Baghdad',
    status: 'Under development',
    category: 'commercial',
    type: 'Office campus',
    units: '58,000 m² offices',
    tagline: 'A new commercial threshold for the capital.',
    description:
      'Grade-A offices and serviced apartments arranged around a shaded business plaza.',
    image: img('photo-1480714378408-67cf0d13bc1b'),
    hoverImage: img('photo-1497366216548-37526070297c'),
    featured: true,
  },
  {
    id: 'karachi-marina',
    name: 'Karachi Marina Towers',
    countrySlug: 'pakistan',
    country: 'Pakistan',
    location: 'Clifton, Karachi',
    status: 'Planned',
    category: 'waterfront',
    type: 'Waterfront towers',
    units: '310 apartments',
    tagline: 'Vertical living tuned to the rhythm of the Arabian Sea.',
    description:
      'Twin towers with sea-facing residences, a residents\u2019 club and a public boardwalk edge.',
    image: img('photo-1431576901776-e539bd916ba2'),
    hoverImage: img('photo-1560448204-e02f11c3d0e2'),
    featured: true,
  },
];

export const categories: Category[] = [
  {
    slug: 'residential',
    index: '01',
    title: 'Residential',
    count: 12,
    description:
      'Homes composed around light, privacy and everyday ritual — from marina towers to courtyard houses and hillside villas.',
    image: img('photo-1600596542815-ffad4c1539a9', 1800),
  },
  {
    slug: 'waterfront',
    index: '02',
    title: 'Waterfront',
    count: 4,
    description:
      'Developments that give the shoreline back to residents: boardwalks, marinas and private frontage on the Gulf and the Mediterranean.',
    image: img('photo-1512917774080-9991f1c4c750', 1800),
  },
  {
    slug: 'hospitality',
    index: '03',
    title: 'Hospitality',
    count: 3,
    description:
      'Hotels and branded residences where service, spa culture and shoreline setting are designed as one experience.',
    image: img('photo-1520250497591-112f2f40a3f4', 1800),
  },
  {
    slug: 'commercial',
    index: '04',
    title: 'Commercial',
    count: 4,
    description:
      'Workplaces and retail stages built for long tenancies — efficient floorplates, generous daylight, landmark presence.',
    image: img('photo-1486406146926-c627a92ad1ab', 1800),
  },
  {
    slug: 'mixed-use',
    index: '05',
    title: 'Mixed-use',
    count: 5,
    description:
      'Districts rather than buildings: residences, offices, retail and hotels sharing courtyards, streets and sky.',
    image: img('photo-1512453979798-5ea266f8880c', 1800),
  },
];

export const projectsByCountry = (slug: string) =>
  projects.filter((p) => p.countrySlug === slug);

export const projectsByCategory = (slug: CategorySlug) =>
  projects.filter((p) => p.category === slug);

export const newlyLaunchedProjects = projects.filter((p) => p.newlyLaunched);
