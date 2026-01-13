import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { attendeesTable, usersTable, attendeeFavoriteSessionsTable } from '@/lib/schema';
import { verifyAuth } from '@/lib/auth';
import { attendeeSchema } from '@/types';
import { z } from 'zod';
import { eq } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  if (!token) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { payload } = await verifyAuth(token);
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    // If querying by userId (for current attendee profile)
    if (userId) {
      // Allow attendees to query their own data
      if (payload.role !== 'admin' && payload.userId !== userId) {
        return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
      }

      const attendee = await db.query.attendeesTable.findFirst({
        where: eq(attendeesTable.userId, userId),
      });

      if (!attendee) {
        return NextResponse.json({ message: 'Attendee not found' }, { status: 404 });
      }

      // Get favorite session IDs
      const favorites = await db
        .select({ sessionId: attendeeFavoriteSessionsTable.sessionId })
        .from(attendeeFavoriteSessionsTable)
        .where(eq(attendeeFavoriteSessionsTable.attendeeId, attendee.id));

      const favoriteSessionIds = favorites.map(f => f.sessionId);

      return NextResponse.json([{ ...attendee, favoriteSessionIds }], { status: 200 });
    }

    // Admin-only: Get all attendees
    if ((payload as any).role !== 'admin') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    const attendees = await db.query.attendeesTable.findMany();
    return NextResponse.json(attendees, { status: 200 });
  } catch (error) {
    console.error('Error fetching attendees:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  if (!token) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { payload } = await verifyAuth(token);
    if ((payload as any).role !== 'admin') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const newAttendeeData = attendeeSchema.omit({ id: true, userId: true }).parse(body); // ID and userId are generated or linked

    // In a real app, you'd generate a userId, create a user record, then an attendee record.
    // For this MVP, we assume a user already exists or is created elsewhere.
    // For simplicity, let's create a placeholder user if not provided and not linked.
    const userId = body.userId || `user-${newAttendeeData.email.split('@')[0]}-${Date.now()}`;
    const attendeeId = `attendee-${newAttendeeData.email.split('@')[0]}-${Date.now()}`;

    // Check if user already exists
    let user = await db.query.usersTable.findFirst({ where: eq(usersTable.id, userId) });
    if (!user) {
      // If user doesn't exist, create a new one. Password will be a temporary one or default.
      // NOTE: In a production app, this should involve proper user registration/password setting.
      await db.insert(usersTable).values({
        id: userId,
        email: newAttendeeData.email,
        passwordHash: 'placeholder_hash', // This should be properly set
        role: 'attendee',
        createdAt: new Date(),
        updatedAt: new Date(),
      }).execute();
    }

    const attendee = await db.insert(attendeesTable).values({
      id: attendeeId,
      userId: userId,
      name: newAttendeeData.name,
      email: newAttendeeData.email,
      ticketType: newAttendeeData.ticketType,
      isCheckedIn: newAttendeeData.isCheckedIn,
      qrCodeData: newAttendeeData.qrCodeData || attendeeId, // Use attendeeId as default QR data
      createdAt: new Date(),
      updatedAt: new Date(),
    }).returning().execute();

    return NextResponse.json(attendee[0], { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ message: 'Validation Error', errors: error.errors }, { status: 400 });
    }
    console.error('Error creating attendee:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}