import type { ApplicantProfileDetails } from '../types/domain';

// GET /api/applicants/{id}/profile — ApplicantProfileDto
export const MOCK_APPLICANT_PROFILE: ApplicantProfileDetails = {
  userId: 'USR-001',
  gender: 'male',
  age: 28,
  occupation: 'Software Engineer',
  personality: ['Introverted', 'Organised', 'Quiet'],
  habits: ['Early riser', 'Non-smoker', 'Cooks regularly'],
  hobbies: ['Cycling', 'Reading', 'Hiking'],
  languages: ['English', 'German'],
  smokingStatus: 'non-smoker',
  petOwner: false,
  bio: 'Working professional looking for a calm, long-term stay in Berlin.',
};
