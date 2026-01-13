import { z } from 'zod';
import { usersTable, attendeesTable, sessionsTable, speakersTable, sponsorsTable, ticketOptionsTable, hotelsTable, attendeeFavoriteSessionsTable } from '@/lib/schema';
import { InferSelectModel } from 'drizzle-orm';

// --- Core Enums and Types ---
export type Role = 'admin' | 'attendee';

export enum TicketType {
  FULL = 'FULL',
  ACADEMIC = 'ACADEMIC',
  SOCIAL = 'SOCIAL',
}

// --- Drizzle Schema Infered Types ---
export type User = InferSelectModel<typeof usersTable>;
export type Attendee = InferSelectModel<typeof attendeesTable>;
export type Session = InferSelectModel<typeof sessionsTable>;
export type Speaker = InferSelectModel<typeof speakersTable>;
export type Sponsor = InferSelectModel<typeof sponsorsTable>;
export type TicketOption = InferSelectModel<typeof ticketOptionsTable>;
export type Hotel = InferSelectModel<typeof hotelsTable>;
export type AttendeeFavoriteSession = InferSelectModel<typeof attendeeFavoriteSessionsTable>;

// --- Enriched Types for Frontend ---
// Attendee with optional User data
export type EnrichedAttendee = Attendee & {
  user?: User;
};

// Session with optional Speaker data
export type EnrichedSession = Session & {
  speaker?: Speaker;
  isFavorited?: boolean; // For client-side UI state
};


// --- Auth Context Types ---
export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface AuthContextType {
  state: AuthState;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  currentUser: User | null;
  checkAuthStatus: () => Promise<void>; // New method to re-check auth status
}

// --- UI/Theme Context Types ---
export interface ThemeContextType {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

// --- AI Related Types ---
export type AspectRatio = '1:1' | '2:3' | '3:2' | '3:4' | '4:3' | '9:16' | '16:9' | '21:9';

// Define AIStudio as an explicit global interface to resolve TypeScript errors
// "All declarations of 'aistudio' must have identical modifiers." and
// "Subsequent property declarations must have the same type. Property 'aistudio' must be of type 'AIStudio',..."
declare global {
  // Define AIStudio interface matching the expected structure
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  interface Window {
    // Assign the defined AIStudio interface to window.aistudio
    aistudio: AIStudio;
  }
}

// --- Zod Schemas for Validation ---
export const loginSchema = z.object({
  email: z.string().email('Formato de email inválido'),
  password: z.string().min(1, 'La contraseña no puede estar vacía'),
});

export const attendeeSchema = z.object({
  id: z.string(),
  userId: z.string(),
  name: z.string().min(1, 'El nombre no puede estar vacío'),
  email: z.string().email('Formato de email inválido'),
  ticketType: z.nativeEnum(TicketType),
  isCheckedIn: z.boolean(),
  qrCodeData: z.string().min(1, 'El código QR no puede estar vacío'),
  favoriteSessionIds: z.array(z.string()),
});

export const sessionSchema = z.object({
  id: z.string(),
  title: z.string().min(1, 'El título no puede estar vacío'),
  description: z.string().min(1, 'La descripción no puede estar vacía'),
  type: z.enum(['ACADEMIC', 'SOCIAL', 'KEYNOTE']),
  speakerId: z.string().min(1, 'El ID del ponente no puede estar vacío'),
  time: z.string().min(1, 'La hora no puede estar vacía'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato de fecha inválido (YYYY-MM-DD)'),
});