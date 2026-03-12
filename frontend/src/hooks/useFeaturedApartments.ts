import { FEATURED_APARTMENTS } from '../data/featuredApartments';
import type { FeaturedApartmentCard } from '../data/featuredApartments';

/**
 * useFeaturedApartments
 *
 * Currently returns static marketing data from featuredApartments.ts.
 *
 * Future integration:
 *   - Read VITE_API_BASE_URL from import.meta.env.VITE_API_BASE_URL
 *   - Call GET ${API_BASE_URL}/api/apartments?size=6
 *   - Map ApartmentDto fields:
 *       id            -> id
 *       title         -> title
 *       city          -> city
 *       totalRent     -> totalRentLabel  (format: "EUR X Warmmiete")
 *       rooms         -> roomsLabel      (format: "N Zimmer")
 *       size          -> sizeLabel       (format: "Y m²")
 *       imageUrls[0]  -> imageUrl        (fallback to placeholder)
 */
export function useFeaturedApartments(): { apartments: FeaturedApartmentCard[] } {
  return { apartments: FEATURED_APARTMENTS };
}
