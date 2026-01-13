import { NextRequest, NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';
import { db } from '@/lib/db';
import { usersTable, attendeesTable } from '@/lib/schema';
import { eq } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  const token = request.cookies.get('token')?.value;

  if (!token) {
    return NextResponse.json({ isAuthenticated: false, user: null }, { status: 200 });
  }

  try {
    const { payload } = await verifyAuth(token);
    const userId = payload.userId as string;

    const user = await db.query.usersTable.findFirst({
      where: eq(usersTable.id, userId),
    });

    if (!user) {
      // If user not found in DB, token might be valid but user deleted. Clear cookie.
      const response = NextResponse.json({ isAuthenticated: false, user: null }, { status: 200 });
      response.cookies.delete('token');
      return response;
    }

    // Attach attendeeId if applicable
    let attendeeId = (payload as any).attendeeId;
    if (user.role === 'attendee' && !attendeeId) {
       const attendee = await db.query.attendeesTable.findFirst({
         where: eq(attendeesTable.userId, user.id),
         columns: { id: true }
       });
       if (attendee) {
         attendeeId = attendee.id;
       }
    }

    const responsePayload = {
      id: user.id,
      email: user.email,
      role: user.role,
      attendeeId: attendeeId,
    };

    return NextResponse.json({ isAuthenticated: true, user: responsePayload }, { status: 200 });

  } catch (error) {
    console.error('Error verifying auth token in /api/auth/me:', error);
    const response = NextResponse.json({ isAuthenticated: false, user: null }, { status: 200 });
    // Clear potentially invalid token
    response.cookies.delete('token');
    return response;
  }
}