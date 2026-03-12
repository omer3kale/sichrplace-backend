// Endpoint (future): GET /api/landlords/{id}/stats (derived from apartments + bookings)
import { LANDLORD_STATS } from '../data/landlordStats';
import type { LandlordStatCard } from '../data/landlordStats';

export function useLandlordStats(): LandlordStatCard[] {
  return LANDLORD_STATS;
}
