'use server';

import { db } from '@/lib/db';
import { attendeesTable, usersTable, attendeeFavoriteSessionsTable } from '@/lib/schema';
import { eq } from 'drizzle-orm';
import { hash } from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { TicketType } from '@/types';

/**
 * Register a new attendee
 * Creates both a user account and attendee record
 */
export async function registerAttendee(data: {
  name: string;
  email: string;
  password: string;
  ticketType: TicketType;
}) {
  try {
    // Check if user already exists
    const existingUser = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, data.email))
      .limit(1);

    if (existingUser.length > 0) {
      return { success: false, error: 'User with this email already exists' };
    }

    // Hash password
    const passwordHash = await hash(data.password, 10);

    // Generate IDs
    const userId = uuidv4();
    const attendeeId = uuidv4();
    const qrCodeData = `${attendeeId}-${Date.now()}`;

    // Create user
    await db.insert(usersTable).values({
      id: userId,
      email: data.email,
      passwordHash,
      role: 'attendee',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Create attendee
    await db.insert(attendeesTable).values({
      id: attendeeId,
      userId,
      name: data.name,
      email: data.email,
      ticketType: data.ticketType,
      isCheckedIn: false,
      qrCodeData,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return {
      success: true,
      data: {
        id: attendeeId,
        userId,
        name: data.name,
        email: data.email,
        ticketType: data.ticketType,
        qrCodeData,
      },
    };
  } catch (error) {
    console.error('Error registering attendee:', error);
    return { success: false, error: 'Failed to register attendee' };
  }
}

/**
 * Get all attendees
 */
export async function getAttendees() {
  try {
    const attendees = await db.select().from(attendeesTable);
    return { success: true, data: attendees };
  } catch (error) {
    console.error('Error fetching attendees:', error);
    return { success: false, error: 'Failed to fetch attendees' };
  }
}

/**
 * Get attendee by ID
 */
export async function getAttendeeById(id: string) {
  try {
    const attendee = await db
      .select()
      .from(attendeesTable)
      .where(eq(attendeesTable.id, id))
      .limit(1);

    if (attendee.length === 0) {
      return { success: false, error: 'Attendee not found' };
    }

    return { success: true, data: attendee[0] };
  } catch (error) {
    console.error('Error fetching attendee:', error);
    return { success: false, error: 'Failed to fetch attendee' };
  }
}

/**
 * Get attendee by user ID
 */
export async function getAttendeeByUserId(userId: string) {
  try {
    const attendee = await db
      .select()
      .from(attendeesTable)
      .where(eq(attendeesTable.userId, userId))
      .limit(1);

    if (attendee.length === 0) {
      return { success: false, error: 'Attendee not found' };
    }

    return { success: true, data: attendee[0] };
  } catch (error) {
    console.error('Error fetching attendee:', error);
    return { success: false, error: 'Failed to fetch attendee' };
  }
}

/**
 * Get attendee by user ID with favorite sessions
 */
export async function getAttendeeByUserIdWithFavorites(userId: string) {
  try {
    const attendeeResult = await getAttendeeByUserId(userId);

    if (!attendeeResult.success || !attendeeResult.data) {
      return attendeeResult;
    }

    const attendee = attendeeResult.data;

    // Get favorite session IDs
    const favorites = await db
      .select({ sessionId: attendeeFavoriteSessionsTable.sessionId })
      .from(attendeeFavoriteSessionsTable)
      .where(eq(attendeeFavoriteSessionsTable.attendeeId, attendee.id));

    const favoriteSessionIds = favorites.map(f => f.sessionId);

    return {
      success: true,
      data: {
        ...attendee,
        favoriteSessionIds,
      },
    };
  } catch (error) {
    console.error('Error fetching attendee with favorites:', error);
    return { success: false, error: 'Failed to fetch attendee with favorites' };
  }
}

/**
 * Update attendee check-in status
 */
export async function updateCheckInStatus(id: string, isCheckedIn: boolean) {
  try {
    await db
      .update(attendeesTable)
      .set({ isCheckedIn, updatedAt: new Date() })
      .where(eq(attendeesTable.id, id));

    return { success: true };
  } catch (error) {
    console.error('Error updating check-in status:', error);
    return { success: false, error: 'Failed to update check-in status' };
  }
}

/**
 * Update attendee information
 */
export async function updateAttendee(
  id: string,
  data: {
    name?: string;
    email?: string;
    ticketType?: TicketType;
  }
) {
  try {
    await db
      .update(attendeesTable)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(attendeesTable.id, id));

    return { success: true };
  } catch (error) {
    console.error('Error updating attendee:', error);
    return { success: false, error: 'Failed to update attendee' };
  }
}

/**
 * Delete attendee
 */
export async function deleteAttendee(id: string) {
  try {
    // Get attendee to find associated user
    const attendee = await db
      .select()
      .from(attendeesTable)
      .where(eq(attendeesTable.id, id))
      .limit(1);

    if (attendee.length === 0) {
      return { success: false, error: 'Attendee not found' };
    }

    const userId = attendee[0].userId;

    // Delete attendee (cascade will handle favorites)
    await db.delete(attendeesTable).where(eq(attendeesTable.id, id));

    // Delete user
    await db.delete(usersTable).where(eq(usersTable.id, userId));

    return { success: true };
  } catch (error) {
    console.error('Error deleting attendee:', error);
    return { success: false, error: 'Failed to delete attendee' };
  }
}
