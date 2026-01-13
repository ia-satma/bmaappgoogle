import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { attendeesTable } from '@/lib/schema';
import { eq } from 'drizzle-orm';
import { verifyAuth } from '@/lib/auth';
import { attendeeSchema } from '@/types';
import { z } from 'zod';

// GET /api/attendees/[id]
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  const token = request.cookies.get('token')?.value;
  if (!token) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { payload } = await verifyAuth(token);
    // Allow attendee to fetch their own profile, admin can fetch any
    if ((payload as any).role === 'attendee' && (payload as any).attendeeId !== id && (payload as any).userId !== id) {
        return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    const attendee = await db.query.attendeesTable.findFirst({
      where: eq(attendeesTable.id, id),
    });

    if (!attendee) {
      return NextResponse.json({ message: 'Attendee not found' }, { status: 404 });
    }
    return NextResponse.json(attendee, { status: 200 });
  } catch (error) {
    console.error(`Error fetching attendee ${id}:`, error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

// PUT /api/attendees/[id] (Update attendee info, including check-in)
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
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
    const updateData = attendeeSchema.partial().parse(body); // Allow partial updates

    const updatedAttendees = await db.update(attendeesTable)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(attendeesTable.id, id))
      .returning()
      .execute();

    if (updatedAttendees.length === 0) {
      return NextResponse.json({ message: 'Attendee not found or no changes made' }, { status: 404 });
    }
    return NextResponse.json(updatedAttendees[0], { status: 200 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ message: 'Validation Error', errors: error.errors }, { status: 400 });
    }
    console.error(`Error updating attendee ${id}:`, error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

// DELETE /api/attendees/[id]
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  const token = request.cookies.get('token')?.value;
  if (!token) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { payload } = await verifyAuth(token);
    if ((payload as any).role !== 'admin') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    const deletedAttendees = await db.delete(attendeesTable)
      .where(eq(attendeesTable.id, id))
      .returning()
      .execute();

    if (deletedAttendees.length === 0) {
      return NextResponse.json({ message: 'Attendee not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Attendee deleted successfully' }, { status: 200 });
  } catch (error) {
    console.error(`Error deleting attendee ${id}:`, error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}