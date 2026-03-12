export interface Feature {
  id: number;
  iconClass: string;
  title: string;
  description: string;
}

export const FEATURES: Feature[] = [
  {
    id: 1,
    iconClass: 'fa fa-home',
    title: 'Verified Listings',
    description: 'All apartments are verified for authenticity to protect you from scams.',
  },
  {
    id: 2,
    iconClass: 'fa fa-comments',
    title: 'Secure Messaging',
    description: 'Chat safely with landlords and renters using our built-in messaging system.',
  },
  {
    id: 3,
    iconClass: 'fa fa-filter',
    title: 'Advanced Filters',
    description: 'Find your perfect home with filters for price, location, facilities, and more.',
  },
  {
    id: 4,
    iconClass: 'fa fa-star',
    title: 'Top Rated Apartments',
    description: 'See the best-rated apartments and reviews from real tenants.',
  },
];
