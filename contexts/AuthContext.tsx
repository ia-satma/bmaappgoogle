'use client';

import React, { createContext, useState, useEffect, useContext, ReactNode, useCallback } from 'react';
import { User, AuthState, AuthContextType } from '@/types';
import { useRouter } from 'next/navigation';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
  });
  const router = useRouter();

  const checkAuthStatus = useCallback(async () => {
    setState((prevState) => ({ ...prevState, isLoading: true }));
    try {
      const response = await fetch('/api/auth/me');
      if (response.ok) {
        const { isAuthenticated, user } = await response.json();
        setState({ user, isAuthenticated, isLoading: false });
      } else {
        setState({ user: null, isAuthenticated: false, isLoading: false });
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
      setState({ user: null, isAuthenticated: false, isLoading: false });
    }
  }, []);

  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  const login = async (email: string, password: string): Promise<boolean> => {
    setState((prevState) => ({ ...prevState, isLoading: true }));
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (response.ok) {
        const { user } = await response.json();
        setState({ user, isAuthenticated: true, isLoading: false });
        return true;
      } else {
        const errorData = await response.json();
        console.error('Login failed:', errorData.message);
        setState({ user: null, isAuthenticated: false, isLoading: false });
        return false;
      }
    } catch (error) {
      console.error('Login error:', error);
      setState({ user: null, isAuthenticated: false, isLoading: false });
      return false;
    }
  };

  const logout = async (): Promise<void> => {
    setState((prevState) => ({ ...prevState, isLoading: true }));
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setState({ user: null, isAuthenticated: false, isLoading: false });
      router.push('/login'); // Redirect to login after logout
    } catch (error) {
      console.error('Logout error:', error);
      setState({ user: null, isAuthenticated: false, isLoading: false });
    }
  };

  return (
    <AuthContext.Provider value={{ state, login, logout, currentUser: state.user, checkAuthStatus }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};