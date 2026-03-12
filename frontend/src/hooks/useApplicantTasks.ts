// Endpoint (future): GET /api/applicants/{id}/tasks
import { APPLICANT_TASKS } from '../data/applicantTasks';
import type { ApplicantTask } from '../data/applicantTasks';

export function useApplicantTasks(): ApplicantTask[] {
  return APPLICANT_TASKS;
}
