import { SignJWT, jwtVerify, type JWTPayload } from 'jose';
import bcrypt from 'bcryptjs';
import { IS_PRODUCTION } from '@/constants';

const secret = new TextEncoder().encode(process.env.JWT_SECRET);

// Function to generate a JWT token
export async function signAuthToken(payload: JWTPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('2h') // Token expires in 2 hours
    .sign(secret);
}

// Function to verify a JWT token
export async function verifyAuth(token: string) {
  try {
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ['HS256'],
    });
    return { payload };
  } catch (error) {
    console.error('Failed to verify authentication token:', error);
    throw new Error('Invalid or expired token.');
  }
}

// Password hashing utility
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10); // 10 is the salt rounds
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// Cookie settings for production vs. development
export const getCookieOptions = () => {
  return {
    httpOnly: true, // Prevent client-side JS access
    secure: IS_PRODUCTION, // Only send over HTTPS in production
    sameSite: 'lax' as const, // Protect against CSRF
    path: '/', // Accessible across the entire site
    maxAge: 60 * 60 * 2, // 2 hours, matches token expiry
  };
};