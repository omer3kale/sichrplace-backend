export interface QuickTip {
  id: number;
  iconClass: string;
  iconBg: string;
  title: string;
  description: string;
}

export const QUICK_TIPS: QuickTip[] = [
  {
    id: 1,
    iconClass: 'fas fa-search',
    iconBg: 'var(--primary)',
    title: 'Use Location Search',
    description:
      'Search by neighborhood names, postal codes, or nearby landmarks for the best results.',
  },
  {
    id: 2,
    iconClass: 'fas fa-clock',
    iconBg: 'var(--accent)',
    title: 'Book Viewings Early',
    description:
      'Popular apartments fill up quickly. Schedule your viewing as soon as you find something you like.',
  },
  {
    id: 3,
    iconClass: 'fas fa-shield-alt',
    iconBg: '#28a745',
    title: 'Stay Safe',
    description:
      'All our listings are verified. If something seems suspicious, contact our customer service immediately.',
  },
];
