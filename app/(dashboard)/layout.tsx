import React from 'react';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import { useAuth } from '@/contexts/AuthContext';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { currentUser, state: { isLoading } } = useAuth();

  // The middleware should handle redirection if not authenticated or authorized,
  // but we still need to provide a basic loading state for initial client-side render
  if (isLoading || !currentUser) {
    return (
      <div className="flex flex-col min-h-screen items-center justify-center bg-background-light dark:bg-background-dark">
        {/* Potentially render a full page loader or null */}
      </div>
    );
  }

  const isAdmin = currentUser.role === 'admin';
  const appName = isAdmin ? 'Admin - XX Congreso Nacional de la Abogacía' : 'Attendee - XX Congreso Nacional de la Abogacía';

  return (
    <div className="flex flex-col min-h-screen bg-background-light dark:bg-background-dark">
      <Navbar appName={appName} />
      <div className="flex flex-grow">
        <Sidebar isAdmin={isAdmin} />
        <main className="flex-grow p-4 sm:p-6 lg:p-8 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}