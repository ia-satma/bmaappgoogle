import React from 'react';
import Navbar from '@/components/Navbar';

interface AuthLayoutProps {
  children: React.ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="flex flex-col min-h-screen bg-background-light dark:bg-background-dark">
      <Navbar appName="XX Congreso Nacional de la Abogacía" />
      <div className="flex-grow flex flex-col justify-center items-center p-4">
        {children}
      </div>
    </div>
  );
}