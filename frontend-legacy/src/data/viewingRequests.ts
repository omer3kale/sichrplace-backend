import type { ViewingRequest } from '../types/domain';

// GET /api/viewing-requests — ViewingRequestDto[]
export const MOCK_VIEWING_REQUESTS: ViewingRequest[] = [
  {
    id: 'VR-001',
    apartmentId: 'APT-101',
    requestedByUserId: 'USR-001',
    date: '2026-03-15',
    time: '14:00',
    questions: 'Is there sufficient natural light? Any noise issues?',
    status: 'scheduled',
  },
  {
    id: 'VR-002',
    apartmentId: 'APT-203',
    requestedByUserId: 'USR-001',
    date: '2026-03-18',
    time: '11:00',
    questions: 'Please check the heating system.',
    status: 'pending',
  },
];
