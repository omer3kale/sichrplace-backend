export interface Step {
  id: number;
  stepNumber: number;
  borderColor: string;
  numberBg: string;
  iconClass: string;
  iconGradient: string;
  title: string;
  description: string;
  ctaText: string;
  ctaHref: string;
  ctaColor: string;
}

export const STEPS: Step[] = [
  {
    id: 1,
    stepNumber: 1,
    borderColor: 'var(--primary)',
    numberBg: 'var(--primary)',
    iconClass: 'fas fa-search',
    iconGradient: 'linear-gradient(135deg, var(--primary), var(--accent))',
    title: 'Browse Apartments',
    description:
      'Search for apartments by location, use our simple filters (price, rooms, type), or browse all available listings. Every apartment is verified for safety.',
    ctaText: 'Start Browsing',
    ctaHref: 'apartments-listing.html',
    ctaColor: 'var(--primary)',
  },
  {
    id: 2,
    stepNumber: 2,
    borderColor: 'var(--accent)',
    numberBg: 'var(--accent)',
    iconClass: 'fas fa-calendar-check',
    iconGradient: 'linear-gradient(135deg, var(--accent), var(--primary))',
    title: 'Schedule a Viewing',
    description:
      'Found an apartment you like? Click "Schedule Viewing" and fill out the simple form with your contact details and preferred viewing time. We conduct all viewings professionally.',
    ctaText: 'Schedule Now',
    ctaHref: 'viewing-request.html',
    ctaColor: 'var(--accent)',
  },
  {
    id: 3,
    stepNumber: 3,
    borderColor: '#28a745',
    numberBg: '#28a745',
    iconClass: 'fas fa-shield-alt',
    iconGradient: 'linear-gradient(135deg, #28a745, var(--accent))',
    title: 'Managed payments (pilot)',
    description:
      'Platform-handled payments are currently in pilot with selected landlords. Submit your request and our team will guide you through the interim payment flow while the full release is prepared.',
    ctaText: 'Join the payments beta list',
    ctaHref: '#',
    ctaColor: '#28a745',
  },
];
