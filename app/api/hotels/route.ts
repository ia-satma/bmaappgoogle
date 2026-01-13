import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { hotelsTable } from '@/lib/schema';
import { verifyAuth } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  if (!token) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    // Basic authentication: ensure user is logged in
    await verifyAuth(token);

    const hotels = await db.query.hotelsTable.findMany();
    return NextResponse.json(hotels, { status: 200 });
  } catch (error) {
    console.error('Error fetching hotels:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
