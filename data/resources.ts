export interface Resource {
  title: string;
  description: string;
  /** Null until the PDFs are supplied by the client. */
  href: string | null;
}

/** H11 — investor resources, verbatim from PAGE 01. */
export const resources: Resource[] = [
  {
    title: "International Property Buyer's Guide",
    description:
      'A practical overview of destination selection, budgeting, due diligence and the purchase process.',
    href: null,
  },
  {
    title: 'Overseas Property Checklist',
    description:
      'Questions to ask about ownership, documentation, transaction costs, property management and ongoing obligations.',
    href: null,
  },
  {
    title: 'Company Profile',
    description:
      'An overview of our advisory approach, service scope and international partner network.',
    href: null,
  },
];
