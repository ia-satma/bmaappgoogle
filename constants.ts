// New constant to simulate event end for diploma availability
import { AspectRatio } from '@/types';

export const EVENT_ENDED = false; // Set to true to enable diploma download

export const EXTERNAL_TICKET_PURCHASE_URL_BASE = 'https://intranet.bma.org.mx/events/xx-congreso-nacional-de-la-abogacia';

export const ASPECT_RATIOS: AspectRatio[] = ['1:1', '2:3', '3:2', '3:4', '4:3', '9:16', '16:9', '21:9'];

// GitHub Raw Data URLs for synchronization (used by the seed script)
// These URLs should point to the raw JSON files in your GitHub repository.
export const GITHUB_RAW_DATA_BASE_URL = process.env.NEXT_PUBLIC_GITHUB_RAW_DATA_BASE_URL || 'https://raw.githubusercontent.com/ia-satma/pagina-congresobma/main';

export const GITHUB_DATA_PATHS = {
  ATTENDEES: `${GITHUB_RAW_DATA_BASE_URL}/data/attendees.json`,
  SESSIONS: `${GITHUB_RAW_DATA_BASE_URL}/data/sessions.json`,
  SPEAKERS: `${GITHUB_RAW_DATA_BASE_URL}/data/speakers.json`,
  SPONSORS: `${GITHUB_RAW_DATA_BASE_URL}/data/sponsors.json`,
  USERS: `${GITHUB_RAW_DATA_BASE_URL}/data/users.json`,
  TICKETS: `${GITHUB_RAW_DATA_BASE_URL}/data/tickets.json`,
  HOTELS: `${GITHUB_RAW_DATA_BASE_URL}/data/hotels.json`,
};

// Next.js will automatically inject process.env.NODE_ENV
export const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// The hostname for the application, used for secure cookie settings in production.
// This should be set in environment variables (e.g., in Vercel)
export const APP_HOSTNAME = process.env.NEXT_PUBLIC_APP_HOSTNAME || 'localhost';