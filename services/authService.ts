// This file is now a thin client-side wrapper around Next.js API routes for authentication.
// The actual authentication logic (password hashing, JWT generation) lives in /api/auth/*

import { User } from '@/types';

export const login = async (email: string, password: string): Promise<User | null> => {
  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (response.ok) {
      const { user } = await response.json();
      return user as User;
    } else {
      const errorData = await response.json();
      console.error('API Login Failed:', errorData.message);
      return null;
    }
  } catch (error) {
    console.error('Network or unexpected error during login:', error);
    return null;
  }
};

export const logout = async (): Promise<void> => {
  try {
    await fetch('/api/auth/logout', { method: 'POST' });
  } catch (error) {
    console.error('Error during logout:', error);
  }
};

export const getCurrentUser = async (): Promise<User | null> => {
  try {
    const response = await fetch('/api/auth/me');
    if (response.ok) {
      const { user } = await response.json();
      return user as User;
    } else {
      const errorData = await response.json();
      console.error('API Get Current User Failed:', errorData.message);
      return null;
    }
  } catch (error) {
    console.error('Network or unexpected error getting current user:', error);
    return null;
  }
};