import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyAuth } from '@/lib/auth';

// Define paths that are always public
const PUBLIC_FILE = /\.(.*)$/;
const publicPaths = ['/login', '/', '/api/auth/login', '/api/tickets']; // Add any other public API routes or static files

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow requests for public assets
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api/_lib') || // Exclude internal Next.js APIs from auth check
    pathname.startsWith('/static') ||
    PUBLIC_FILE.test(pathname)
  ) {
    return NextResponse.next();
  }

  // Check if the current path is public
  if (publicPaths.includes(pathname)) {
    return NextResponse.next();
  }

  // Verify authentication token
  const token = request.cookies.get('token')?.value;

  if (!token) {
    // If no token, redirect to login unless it's an API route which should return 401
    if (pathname.startsWith('/api')) {
      return new NextResponse(JSON.stringify({ message: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return NextResponse.redirect(new URL('/login', request.url));
  }

  try {
    const { payload } = await verifyAuth(token);
    // Attach user payload to the request for API routes if needed,
    // though for simple checks, verifying existence is enough.
    // For full user context, it's better to refetch from DB or decode JWT in the API route itself.

    const userRole = (payload as any).role; // Assuming role is in JWT payload

    // Role-based authorization
    if (pathname.startsWith('/admin') && userRole !== 'admin') {
      return NextResponse.redirect(new URL('/attendee/profile', request.url));
    }
    if (pathname.startsWith('/attendee') && userRole !== 'attendee') {
      return NextResponse.redirect(new URL('/admin/dashboard/metrics', request.url));
    }

    return NextResponse.next();
  } catch (error) {
    console.error('Authentication error in middleware:', error);
    // If token verification fails, clear the invalid token and redirect to login
    const response = NextResponse.redirect(new URL('/login', request.url));
    response.cookies.delete('token');
    return response;
  }
}

// Config matcher to apply middleware to specific paths
export const config = {
  matcher: ['/admin/:path*', '/attendee/:path*', '/api/:path*'],
};