// Endpoint (future): GET /api/landlords/{id}/tasks
import { LANDLORD_TASKS } from '../data/landlordTasks';
import type { LandlordTask } from '../data/landlordTasks';

export function useLandlordTasks(): LandlordTask[] {
  return LANDLORD_TASKS;
}
