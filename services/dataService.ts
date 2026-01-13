// This file now acts as a client-side API client, making fetch requests to Next.js API routes.
// The actual data persistence and business logic live in the /api routes and lib/db.ts.

import { Attendee, EnrichedSession, Speaker, Sponsor, TicketOption, User, Hotel } from '@/types';

const API_BASE_URL = '/api'; // All API routes start with /api

/**
 * Helper to handle API responses.
 * @param response The fetch Response object.
 * @returns The JSON data from the response.
 * @throws An error if the response is not OK.
 */
async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: 'Unknown error' }));
    throw new Error(errorData.message || `API Error: ${response.status}`);
  }
  return response.json();
}

// --- Users ---
// NOTE: User data is primarily handled by the auth system.
// These methods are illustrative if direct user management were needed.

export const getUsers = async (): Promise<User[]> => {
  const response = await fetch(`${API_BASE_URL}/users`);
  return handleResponse<User[]>(response);
};

export const getUserById = async (userId: string): Promise<User | undefined> => {
  const response = await fetch(`${API_BASE_URL}/users/${userId}`);
  return handleResponse<User>(response);
};

// --- Attendees ---
export const getAttendees = async (): Promise<Attendee[]> => {
  const response = await fetch(`${API_BASE_URL}/attendees`);
  return handleResponse<Attendee[]>(response);
};

export const getAttendeeById = async (attendeeId: string): Promise<Attendee | undefined> => {
  const response = await fetch(`${API_BASE_URL}/attendees/${attendeeId}`);
  if (response.status === 404) return undefined;
  return handleResponse<Attendee>(response);
};

export const getAttendeeByUserId = async (userId: string): Promise<Attendee | undefined> => {
  // Assuming the /api/attendees/[id] route can handle userId to find the attendee.
  // In a real scenario, you might have a dedicated route like /api/users/[userId]/attendee
  // For this implementation, we'll try to fetch by ID, and the API needs to be smart enough.
  // Alternatively, the token payload should carry attendeeId for current user.
  const response = await fetch(`${API_BASE_URL}/attendees?userId=${userId}`); // Hypothetical query param
  const attendees = await handleResponse<Attendee[]>(response);
  return attendees.find(a => a.userId === userId);
};

export const updateAttendeeCheckIn = async (attendeeId: string, isCheckedIn: boolean): Promise<boolean> => {
  try {
    const response = await fetch(`${API_BASE_URL}/attendees/${attendeeId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isCheckedIn }),
    });
    return response.ok;
  } catch (error) {
    console.error('Error updating check-in:', error);
    return false;
  }
};

// --- Sessions ---
export const getSessions = async (): Promise<EnrichedSession[]> => {
  const response = await fetch(`${API_BASE_URL}/sessions`);
  return handleResponse<EnrichedSession[]>(response);
};

export const getSessionById = async (sessionId: string): Promise<EnrichedSession | undefined> => {
  const response = await fetch(`${API_BASE_URL}/sessions/${sessionId}`);
  if (response.status === 404) return undefined;
  return handleResponse<EnrichedSession>(response);
};

export const toggleFavoriteSession = async (attendeeId: string, sessionId: string): Promise<boolean> => {
  try {
    const response = await fetch(`${API_BASE_URL}/sessions/${sessionId}/favorite`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      // The attendeeId is implicitly known by the server from the JWT token for this action.
      // We pass it here for clarity or if the API might need it explicitly.
      body: JSON.stringify({ attendeeId }),
    });
    return response.ok;
  } catch (error) {
    console.error('Error toggling favorite session:', error);
    return false;
  }
};

// --- Speakers ---
export const getSpeakers = async (): Promise<Speaker[]> => {
  const response = await fetch(`${API_BASE_URL}/speakers`);
  return handleResponse<Speaker[]>(response);
};

export const getSpeakerById = async (speakerId: string): Promise<Speaker | undefined> => {
  const response = await fetch(`${API_BASE_URL}/speakers/${speakerId}`);
  if (response.status === 404) return undefined;
  return handleResponse<Speaker>(response);
};

// --- Sponsors ---
export const getSponsors = async (): Promise<Sponsor[]> => {
  const response = await fetch(`${API_BASE_URL}/sponsors`);
  return handleResponse<Sponsor[]>(response);
};

// --- Ticket Options ---
export const getTicketOptions = async (): Promise<TicketOption[]> => {
  const response = await fetch(`${API_BASE_URL}/tickets`); // This is a public route
  return handleResponse<TicketOption[]>(response);
};

// --- Hotels ---
export const getHotels = async (): Promise<Hotel[]> => {
  const response = await fetch(`${API_BASE_URL}/hotels`);
  return handleResponse<Hotel[]>(response);
};