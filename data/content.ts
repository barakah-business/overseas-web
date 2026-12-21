export interface Stat {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  group?: boolean;
  label: string;
}

export const stats: Stat[] = [
  { value: 59, prefix: '+', label: 'Strategic destinations worldwide' },
  { value: 22.6, prefix: '+', suffix: ' Billion', decimals: 1, label: 'Global portfolio value' },
  { value: 18, prefix: '+', label: 'Years of growth & development' },
  { value: 80000, prefix: '+', group: true, label: 'Units in the development pipeline' },
];

export interface NewsItem {
  id: string;
  tag: string;
  date: string;
  headline: string;
  excerpt: string;
  image: string;
}

const img = (id: string) =>
  `https://images.unsplash.com/${id}?q=80&w=1600&auto=format&fit=crop`;

export const news: NewsItem[] = [
  {
    id: 'pearl-launch',
    tag: 'Latest News',
    date: 'December 6, 2026',
    headline: 'AURELIA launches The Pearl Marina Villas, its most anticipated waterfront release',
    excerpt:
      'Forty-eight private villas around shaded marina courtyards opened for reservation this week, marking the first phase of our Pearl-Qatar masterplan and our largest single launch of 2026.',
    image: img('photo-1613490493576-7fde63acd811'),
  },
  {
    id: 'west-bay-topping',
    tag: 'Milestone',
    date: 'November 18, 2026',
    headline: 'West Bay Signature Tower tops out ahead of schedule',
    excerpt:
      'The mixed-use tower reached its highest point in West Bay, with offices and sky residences now moving into fit-out for a 2027 handover.',
    image: img('photo-1486406146926-c627a92ad1ab'),
  },
  {
    id: 'lusail-marina',
    tag: 'New Launch',
    date: 'October 30, 2026',
    headline: 'Lusail Marina Residences opens reservations with marina-view collections',
    excerpt:
      'Two towers of one-to-four-bedroom residences above the Lusail marina podium, with co-working floors and golden-hour terraces.',
    image: img('photo-1545324418-cc1a3fa10c00'),
  },
  {
    id: 'tripoli-partnership',
    tag: 'Partnership',
    date: 'September 12, 2026',
    headline: 'AURELIA signs hospitality partnership for Tripoli Corniche',
    excerpt:
      'Our Libya flagship moves to construction documentation with a long-term operator signed for the hotel and branded residences.',
    image: img('photo-1540541338287-41700207dee6'),
  },
  {
    id: 'investor-guide',
    tag: 'Insights',
    date: 'August 24, 2026',
    headline: 'Investor guide: reading Gulf waterfront premiums in 2026',
    excerpt:
      'Our research team breaks down what drives resale premiums across Doha, Muscat and Lusail — and where the next cycle is forming.',
    image: img('photo-1512917774080-9991f1c4c750'),
  },
  {
    id: 'muscat-handover',
    tag: 'Handover',
    date: 'July 8, 2026',
    headline: 'Keys handed over at Muscat Hillside Residences',
    excerpt:
      'Thirty-four villas above the Gulf of Oman completed with plunge pools and terraced gardens, welcoming first residents this summer.',
    image: img('photo-1613977257363-707ba9348227'),
  },
];

export const investorDownloads = [
  {
    tag: 'Investor Guide',
    title: 'Investor Guide Book 2026',
    description: 'Market primers, payment plans and the AURELIA due-diligence checklist.',
    image: img('photo-1487958449943-2429e8be8625'),
  },
  {
    tag: 'Company Profile',
    title: 'Company Profile & Portfolio',
    description: 'Our track record since 2008: 28 developments across five markets.',
    image: img('photo-1449157291145-7efd050a4d0e'),
  },
];
