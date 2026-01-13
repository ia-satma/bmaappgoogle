import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { attendeeFavoriteSessionsTable, attendeesTable } from '@/lib/schema';
import { and, eq } from 'drizzle-orm';
import { verifyAuth } from '@/lib/auth';

// PUT /api/sessions/[id]/favorite (Toggle favorite status)
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const sessionId = params.id;
  const token = request.cookies.get('token')?.value;
  if (!token) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { payload } = await verifyAuth(token);
    if ((payload as any).role !== 'attendee') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    const attendeeId = (payload as any).attendeeId as string;

    if (!attendeeId) {
        return NextResponse.json({ message: 'Attendee ID not found in token payload' }, { status: 400 });
    }

    const existingFavorite = await db.query.attendeeFavoriteSessionsTable.findFirst({
      where: and(
        eq(attendeeFavoriteSessionsTable.attendeeId, attendeeId),
        eq(attendeeFavoriteSessionsTable.sessionId, sessionId)
      ),
    });

    if (existingFavorite) {
      // Remove from favorites
      await db.delete(attendeeFavoriteSessionsTable)
        .where(
          and(
            eq(attendeeFavoriteSessionsTable.attendeeId, attendeeId),
            eq(attendeeFavoriteSessionsTable.sessionId, sessionId)
          )
        )
        .execute();
      return NextResponse.json({ message: 'Session removed from favorites', isFavorited: false }, { status: 200 });
    } else {
      // Add to favorites
      await db.insert(attendeeFavoriteSessionsTable)
        .values({
          attendeeId: attendeeId,
          sessionId: sessionId,
          favoritedAt: new Date(),
        })
        .execute();
      return NextResponse.json({ message: 'Session added to favorites', isFavorited: true }, { status: 200 });
    }
  } catch (error) {
    console.error(`Error toggling favorite for session ${sessionId}:`, error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
