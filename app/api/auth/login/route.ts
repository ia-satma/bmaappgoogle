import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { usersTable, attendeesTable } from '@/lib/schema';
import { comparePassword, signAuthToken, getCookieOptions } from '@/lib/auth';
import { eq } from 'drizzle-orm';
import { loginSchema } from '@/types';
import { z } from 'zod';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = loginSchema.parse(body);

    const user = await db.query.usersTable.findFirst({
      where: eq(usersTable.email, email),
    });

    if (!user || !await comparePassword(password, user.passwordHash)) {
      return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
    }

    // Prepare payload for JWT
    const jwtPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    // If attendee, get attendeeId
    if (user.role === 'attendee') {
      const attendee = await db.query.attendeesTable.findFirst({
        where: eq(attendeesTable.userId, user.id),
      });
      if (attendee) {
        (jwtPayload as any).attendeeId = attendee.id;
      }
    }

    const token = await signAuthToken(jwtPayload);

    const response = NextResponse.json({ user: jwtPayload }, { status: 200 });
    response.cookies.set('token', token, getCookieOptions());

    return response;
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ message: 'Validation Error', errors: error.errors }, { status: 400 });
    }
    console.error('Login error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}