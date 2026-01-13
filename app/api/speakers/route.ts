import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { speakersTable } from '@/lib/schema';
import { verifyAuth } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  if (!token) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    // Basic authentication: ensure user is logged in
    await verifyAuth(token);

    const speakers = await db.query.speakersTable.findMany();
    return NextResponse.json(speakers, { status: 200 });
  } catch (error) {
    console.error('Error fetching speakers:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
