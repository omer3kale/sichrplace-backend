export interface LandlordTask {
  id: string;
  label: string;
  status: 'open' | 'done';
  dueDate?: string;
}

export const LANDLORD_TASKS: LandlordTask[] = [
  { id: '1', label: 'Upload lease agreement for Bright 2-Room Flat',   status: 'open', dueDate: '2026-03-15' },
  { id: '2', label: 'Confirm viewing with Anna Schulz',                 status: 'open', dueDate: '2026-03-12' },
  { id: '3', label: 'Complete property energy certificate upload',      status: 'done' },
  { id: '4', label: 'Review applicant documents for Studio Hamburg',   status: 'open', dueDate: '2026-03-14' },
];
