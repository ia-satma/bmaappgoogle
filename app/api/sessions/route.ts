import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sessionsTable, speakersTable, attendeesTable, attendeeFavoriteSessionsTable } from '@/lib/schema';
import { verifyAuth } from '@/lib/auth';
import { eq } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  if (!token) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { payload } = await verifyAuth(token);
    const userId = payload.userId as string;

    const sessions = await db.query.sessionsTable.findMany({
      with: {
        speaker: true, // Eager load speaker details
      },
    });

    let attendeeFavoriteSessionIds: string[] = [];
    if (payload.role === 'attendee') {
      // Get attendee by userId
      const attendee = await db.query.attendeesTable.findFirst({
        where: eq(attendeesTable.userId, userId),
      });

      if (attendee) {
        // Get favorite session IDs
        const favorites = await db
          .select({ sessionId: attendeeFavoriteSessionsTable.sessionId })
          .from(attendeeFavoriteSessionsTable)
          .where(eq(attendeeFavoriteSessionsTable.attendeeId, attendee.id));

        attendeeFavoriteSessionIds = favorites.map(f => f.sessionId);
      }
    }

    // Enrich sessions with `isFavorited` status for the current attendee
    const enrichedSessions = sessions.map(session => ({
      ...session,
      isFavorited: attendeeFavoriteSessionIds.includes(session.id),
    }));

    return NextResponse.json(enrichedSessions, { status: 200 });
  } catch (error) {
    console.error('Error fetching sessions:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
