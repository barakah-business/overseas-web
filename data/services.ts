export interface ServiceDiscipline {
  title: string;
  description: string;
}

/** H08 — six disciplines, verbatim from PAGE 01. */
export const disciplines: ServiceDiscipline[] = [
  {
    title: 'Property Advisory',
    description: 'Understand destinations, locations, property categories and market considerations before shortlisting.',
  },
  {
    title: 'Acquisition & Sales Support',
    description: 'Coordinate property presentations, viewings, negotiation discussions and transaction milestones.',
  },
  {
    title: 'Investment Assessment',
    description: 'Review property fundamentals, rental context, acquisition costs and potential risks with appropriate professional input.',
  },
  {
    title: 'Property Management Coordination',
    description: 'Connect with local providers for leasing, maintenance and ongoing ownership support.',
  },
  {
    title: 'Residency & Relocation Coordination',
    description: 'Understand relevant pathways and connect with qualified legal and immigration professionals.',
  },
  {
    title: 'Business & Commercial Consultancy',
    description: 'Explore commercial property and selected business-entry opportunities through relevant local partners.',
  },
];
