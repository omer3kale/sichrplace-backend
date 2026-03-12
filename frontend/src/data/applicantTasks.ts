export interface ApplicantTask {
  id: string;
  label: string;
  status: 'open' | 'done';
  dueDate?: string;
}

export const APPLICANT_TASKS: ApplicantTask[] = [
  { id: '1', label: 'Upload income proof',          status: 'open', dueDate: '2026-03-15' },
  { id: '2', label: 'Confirm viewing appointment',  status: 'open', dueDate: '2026-03-12' },
  { id: '3', label: 'Complete profile (SCHUFA)',    status: 'done' },
  { id: '4', label: 'Sign digital viewing protocol', status: 'open', dueDate: '2026-03-20' },
];
