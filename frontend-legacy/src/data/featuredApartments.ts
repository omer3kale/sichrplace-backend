export interface FeaturedApartmentCard {
  id: number;
  title: string;
  city: string;
  totalRentLabel: string;
  roomsLabel: string;
  sizeLabel: string;
  imageUrl: string;
  rating: string;
  reviewCount: number;
  applicants: number;
  interviewRequired: boolean;
}

export const FEATURED_APARTMENTS: FeaturedApartmentCard[] = [
  {
    id: 1,
    title: '123 Main St',
    city: 'Cologne',
    totalRentLabel: '€850 Warmmiete',
    roomsLabel: '2 Zimmer',
    sizeLabel: '55 m²',
    imageUrl: 'img/apartment1.jpg',
    rating: '4.8',
    reviewCount: 32,
    applicants: 12,
    interviewRequired: true,
  },
  {
    id: 2,
    title: '456 Elm St',
    city: 'Berlin',
    totalRentLabel: '€1,100 Warmmiete',
    roomsLabel: '3 Zimmer',
    sizeLabel: '72 m²',
    imageUrl: 'img/apartment2.jpg',
    rating: '4.7',
    reviewCount: 21,
    applicants: 7,
    interviewRequired: false,
  },
  {
    id: 3,
    title: '789 Oak Ave',
    city: 'Munich',
    totalRentLabel: '€950 Warmmiete',
    roomsLabel: '2 Zimmer',
    sizeLabel: '48 m²',
    imageUrl: 'img/apartment3.jpg',
    rating: '4.9',
    reviewCount: 18,
    applicants: 3,
    interviewRequired: true,
  },
];
