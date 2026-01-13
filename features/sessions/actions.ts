'use server';

import { db } from '@/lib/db';
import { sessionsTable, speakersTable, attendeeFavoriteSessionsTable } from '@/lib/schema';
import { eq, and, inArray } from 'drizzle-orm';
import { TicketType } from '@/types';

/**
 * Get agenda/sessions filtered by user's ticket type
 *
 * - FULL: All sessions (ACADEMIC + SOCIAL + KEYNOTE)
 * - ACADEMIC: Academic sessions + Keynotes
 * - SOCIAL: Social sessions + Keynotes
 */
export async function getAgenda(ticketType: TicketType) {
  try {
    let allowedTypes: ('ACADEMIC' | 'SOCIAL' | 'KEYNOTE')[] = [];

    switch (ticketType) {
      case TicketType.FULL:
        // Full access to all sessions
        allowedTypes = ['ACADEMIC', 'SOCIAL', 'KEYNOTE'];
        break;
      case TicketType.ACADEMIC:
        // Academic sessions and keynotes only
        allowedTypes = ['ACADEMIC', 'KEYNOTE'];
        break;
      case TicketType.SOCIAL:
        // Social sessions and keynotes only
        allowedTypes = ['SOCIAL', 'KEYNOTE'];
        break;
      default:
        return { success: false, error: 'Invalid ticket type' };
    }

    // Fetch sessions with speaker information
    const sessions = await db
      .select({
        id: sessionsTable.id,
        title: sessionsTable.title,
        description: sessionsTable.description,
        type: sessionsTable.type,
        time: sessionsTable.time,
        date: sessionsTable.date,
        speakerId: sessionsTable.speakerId,
        speaker: {
          id: speakersTable.id,
          name: speakersTable.name,
          title: speakersTable.title,
          bio: speakersTable.bio,
          photoUrl: speakersTable.photoUrl,
          socialLinks: speakersTable.socialLinks,
        },
      })
      .from(sessionsTable)
      .leftJoin(speakersTable, eq(sessionsTable.speakerId, speakersTable.id))
      .where(inArray(sessionsTable.type, allowedTypes));

    return { success: true, data: sessions };
  } catch (error) {
    console.error('Error fetching agenda:', error);
    return { success: false, error: 'Failed to fetch agenda' };
  }
}

/**
 * Get all sessions (admin access)
 */
export async function getAllSessions() {
  try {
    const sessions = await db
      .select({
        id: sessionsTable.id,
        title: sessionsTable.title,
        description: sessionsTable.description,
        type: sessionsTable.type,
        time: sessionsTable.time,
        date: sessionsTable.date,
        speakerId: sessionsTable.speakerId,
        speaker: {
          id: speakersTable.id,
          name: speakersTable.name,
          title: speakersTable.title,
          bio: speakersTable.bio,
          photoUrl: speakersTable.photoUrl,
          socialLinks: speakersTable.socialLinks,
        },
      })
      .from(sessionsTable)
      .leftJoin(speakersTable, eq(sessionsTable.speakerId, speakersTable.id));

    return { success: true, data: sessions };
  } catch (error) {
    console.error('Error fetching sessions:', error);
    return { success: false, error: 'Failed to fetch sessions' };
  }
}

/**
 * Get session by ID
 */
export async function getSessionById(id: string) {
  try {
    const session = await db
      .select({
        id: sessionsTable.id,
        title: sessionsTable.title,
        description: sessionsTable.description,
        type: sessionsTable.type,
        time: sessionsTable.time,
        date: sessionsTable.date,
        speakerId: sessionsTable.speakerId,
        speaker: {
          id: speakersTable.id,
          name: speakersTable.name,
          title: speakersTable.title,
          bio: speakersTable.bio,
          photoUrl: speakersTable.photoUrl,
          socialLinks: speakersTable.socialLinks,
        },
      })
      .from(sessionsTable)
      .leftJoin(speakersTable, eq(sessionsTable.speakerId, speakersTable.id))
      .where(eq(sessionsTable.id, id))
      .limit(1);

    if (session.length === 0) {
      return { success: false, error: 'Session not found' };
    }

    return { success: true, data: session[0] };
  } catch (error) {
    console.error('Error fetching session:', error);
    return { success: false, error: 'Failed to fetch session' };
  }
}

/**
 * Toggle favorite session for an attendee
 */
export async function toggleFavoriteSession(attendeeId: string, sessionId: string) {
  try {
    // Check if favorite already exists
    const existing = await db
      .select()
      .from(attendeeFavoriteSessionsTable)
      .where(
        and(
          eq(attendeeFavoriteSessionsTable.attendeeId, attendeeId),
          eq(attendeeFavoriteSessionsTable.sessionId, sessionId)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      // Remove favorite
      await db
        .delete(attendeeFavoriteSessionsTable)
        .where(
          and(
            eq(attendeeFavoriteSessionsTable.attendeeId, attendeeId),
            eq(attendeeFavoriteSessionsTable.sessionId, sessionId)
          )
        );

      return { success: true, isFavorite: false };
    } else {
      // Add favorite
      await db.insert(attendeeFavoriteSessionsTable).values({
        attendeeId,
        sessionId,
        favoritedAt: new Date(),
      });

      return { success: true, isFavorite: true };
    }
  } catch (error) {
    console.error('Error toggling favorite session:', error);
    return { success: false, error: 'Failed to toggle favorite session' };
  }
}

/**
 * Get favorite sessions for an attendee
 */
export async function getFavoriteSessions(attendeeId: string) {
  try {
    const favorites = await db
      .select({
        id: sessionsTable.id,
        title: sessionsTable.title,
        description: sessionsTable.description,
        type: sessionsTable.type,
        time: sessionsTable.time,
        date: sessionsTable.date,
        speakerId: sessionsTable.speakerId,
        favoritedAt: attendeeFavoriteSessionsTable.favoritedAt,
        speaker: {
          id: speakersTable.id,
          name: speakersTable.name,
          title: speakersTable.title,
          bio: speakersTable.bio,
          photoUrl: speakersTable.photoUrl,
          socialLinks: speakersTable.socialLinks,
        },
      })
      .from(attendeeFavoriteSessionsTable)
      .innerJoin(sessionsTable, eq(attendeeFavoriteSessionsTable.sessionId, sessionsTable.id))
      .leftJoin(speakersTable, eq(sessionsTable.speakerId, speakersTable.id))
      .where(eq(attendeeFavoriteSessionsTable.attendeeId, attendeeId));

    return { success: true, data: favorites };
  } catch (error) {
    console.error('Error fetching favorite sessions:', error);
    return { success: false, error: 'Failed to fetch favorite sessions' };
  }
}

/**
 * Get sessions by date
 */
export async function getSessionsByDate(date: string, ticketType?: TicketType) {
  try {
    let query = db
      .select({
        id: sessionsTable.id,
        title: sessionsTable.title,
        description: sessionsTable.description,
        type: sessionsTable.type,
        time: sessionsTable.time,
        date: sessionsTable.date,
        speakerId: sessionsTable.speakerId,
        speaker: {
          id: speakersTable.id,
          name: speakersTable.name,
          title: speakersTable.title,
          bio: speakersTable.bio,
          photoUrl: speakersTable.photoUrl,
          socialLinks: speakersTable.socialLinks,
        },
      })
      .from(sessionsTable)
      .leftJoin(speakersTable, eq(sessionsTable.speakerId, speakersTable.id))
      .where(eq(sessionsTable.date, date));

    // If ticket type is provided, filter by allowed session types
    if (ticketType) {
      let allowedTypes: string[] = [];
      switch (ticketType) {
        case TicketType.FULL:
          allowedTypes = ['ACADEMIC', 'SOCIAL', 'KEYNOTE'];
          break;
        case TicketType.ACADEMIC:
          allowedTypes = ['ACADEMIC', 'KEYNOTE'];
          break;
        case TicketType.SOCIAL:
          allowedTypes = ['SOCIAL', 'KEYNOTE'];
          break;
      }

      const sessions = await query;
      const filtered = sessions.filter((s) => allowedTypes.includes(s.type as string));
      return { success: true, data: filtered };
    }

    const sessions = await query;
    return { success: true, data: sessions };
  } catch (error) {
    console.error('Error fetching sessions by date:', error);
    return { success: false, error: 'Failed to fetch sessions by date' };
  }
}
