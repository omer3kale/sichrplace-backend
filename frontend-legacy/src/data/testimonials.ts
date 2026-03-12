export interface Testimonial {
  id: number;
  quote: string;
  author: string;
  role: string;
  imageUrl: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 1,
    quote:
      'SichrPlace helped me find a safe apartment in Cologne. The process was smooth and transparent!',
    author: 'Anna S.',
    role: 'Student',
    imageUrl: 'img/user1.jpg',
  },
  {
    id: 2,
    quote:
      'As a landlord, I appreciate the verification and messaging tools. Highly recommended!',
    author: 'Markus R.',
    role: 'Landlord',
    imageUrl: 'img/user2.jpg',
  },
  {
    id: 3,
    quote: 'The advanced filters made it easy to find exactly what I needed. Great platform!',
    author: 'Fatima K.',
    role: 'Young Professional',
    imageUrl: 'img/user3.jpg',
  },
];
