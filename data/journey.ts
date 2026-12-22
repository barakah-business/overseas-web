export interface JourneyStep {
  number: number;
  title: string;
  description: string;
}

/** H09 — buyer journey, verbatim from PAGE 01. */
export const buyerJourney: JourneyStep[] = [
  {
    number: 1,
    title: 'Consultation',
    description: 'Tell us your destination preference, budget, intended use and investment objectives.',
  },
  {
    number: 2,
    title: 'Shortlisting',
    description: 'Review suitable properties, locations, unit types and available project information.',
  },
  {
    number: 3,
    title: 'Verification',
    description: 'Coordinate title, seller/developer, project and transaction checks with qualified local professionals.',
  },
  {
    number: 4,
    title: 'Purchase Coordination',
    description: 'Understand reservation terms, payment arrangements, documentation and completion steps.',
  },
  {
    number: 5,
    title: 'Ownership Support',
    description: 'Where available, connect with handover, furnishing, leasing and property management services.',
  },
];
