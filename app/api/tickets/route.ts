import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { ticketOptionsTable } from '@/lib/schema';

export async function GET(request: NextRequest) {
  try {
    const ticketOptions = await db.query.ticketOptionsTable.findMany();
    return NextResponse.json(ticketOptions, { status: 200 });
  } catch (error) {
    console.error('Error fetching ticket options:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
