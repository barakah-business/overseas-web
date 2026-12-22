const img = (id: string) =>
  `https://images.unsplash.com/${id}?q=80&w=1400&auto=format&fit=crop`;

export interface CategoryInfo {
  slug: string;
  index: string;
  title: string;
  description: string;
  image: string;
}

/** H07 categories — verbatim from PAGE 01. */
export const categories: CategoryInfo[] = [
  {
    slug: 'Residential',
    index: '01',
    title: 'Residential',
    description: 'Apartments, family homes and residential communities for personal use or investment.',
    image: img('photo-1600596542815-ffad4c1539a9'),
  },
  {
    slug: 'Waterfront & Lifestyle',
    index: '02',
    title: 'Waterfront & Lifestyle',
    description: 'Selected coastal, marina, island and waterfront residences, subject to market availability.',
    image: img('photo-1512917774080-9991f1c4c750'),
  },
  {
    slug: 'Luxury',
    index: '03',
    title: 'Luxury',
    description: 'Premium villas, penthouses, branded residences and high-specification homes.',
    image: img('photo-1613490493576-7fde63acd811'),
  },
  {
    slug: 'Commercial',
    index: '04',
    title: 'Commercial',
    description: 'Offices, retail premises, warehouses and selected business-use properties.',
    image: img('photo-1486406146926-c627a92ad1ab'),
  },
  {
    slug: 'Off-Plan & New Launches',
    index: '05',
    title: 'Off-Plan & New Launches',
    description: 'New developments and properties under construction, with project details and payment terms subject to confirmation.',
    image: img('photo-1545324418-cc1a3fa10c00'),
  },
  {
    slug: 'Rental Investment',
    index: '06',
    title: 'Rental Investment',
    description: 'Properties assessed for rental-market context, operating costs and potential income; no return is guaranteed.',
    image: img('photo-1560448204-e02f11c3d0e2'),
  },
];
