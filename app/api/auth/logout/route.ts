import { NextRequest, NextResponse } from 'next/server';
import { getCookieOptions } from '@/lib/auth';

export async function POST(request: NextRequest) {
  const response = NextResponse.json({ message: 'Logged out successfully' }, { status: 200 });
  // Set the token cookie to expire immediately
  response.cookies.set('token', '', { ...getCookieOptions(), maxAge: 0 });
  return response;
}