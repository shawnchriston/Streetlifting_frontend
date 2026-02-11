import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface Meet {
  id: string;
  name: string;
  date: string;
  venue: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MeetEvent {
  id: string;
  meetId: string;
  name: string;
  code: string;
  maxAttempts: number;
  rules: any;
  createdAt: string;
  updatedAt: string;
}

export interface Athlete {
  id: string;
  meetId: string;
  name: string;
  bodyweight: number;
  createdAt: string;
  updatedAt: string;
}

export interface Attempt {
  id: string;
  athleteId: string;
  eventId: string;
  meetId: string;
  attemptNumber: number;
  weight: number;
  status: 'PENDING' | 'GOOD' | 'NOLIFT';
  judgeReason?: string;
  createdAt: string;
  updatedAt: string;
}

export const apiClient = {
  // Meets
  getMeets: () => api.get<Meet[]>('/meets'),
  createMeet: (data: Omit<Meet, 'id' | 'createdAt' | 'updatedAt'>) =>
    api.post<Meet>('/meets', data),
  getMeet: (id: string) => api.get<Meet>(`/meets/${id}`),

  // Events
  getEvents: () => api.get<MeetEvent[]>('/events'),
  createEvent: (data: Omit<MeetEvent, 'id' | 'createdAt' | 'updatedAt'>) =>
    api.post<MeetEvent>('/events', data),
  getEventsByMeet: (meetId: string) => api.get<MeetEvent[]>(`/events/meet/${meetId}`),

  // Athletes
  getAthletes: () => api.get<Athlete[]>('/athletes'),
  createAthlete: (data: Omit<Athlete, 'id' | 'createdAt' | 'updatedAt'>) =>
    api.post<Athlete>('/athletes', data),
  getAthletesByMeet: (meetId: string) => api.get<Athlete[]>(`/athletes/meet/${meetId}`),

  // Attempts
  getAttempts: () => api.get<Attempt[]>('/attempts'),
  createAttempt: (data: Omit<Attempt, 'id' | 'createdAt' | 'updatedAt'>) =>
    api.post<Attempt>('/attempts', data),
  updateAttempt: (id: string, data: Partial<Pick<Attempt, 'status' | 'judgeReason' | 'weight'>>) =>
    api.patch<Attempt>(`/attempts/${id}`, data),
  getAttemptsByMeet: (meetId: string) => api.get<Attempt[]>(`/attempts/meet/${meetId}`),
  getAttemptsByEvent: (eventId: string) => api.get<Attempt[]>(`/attempts/event/${eventId}`),
  getAttemptsByAthlete: (athleteId: string) => api.get<Attempt[]>(`/attempts/athlete/${athleteId}`),
};