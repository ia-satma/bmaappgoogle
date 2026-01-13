import React from 'react';

interface AttendeeDashboardLayoutProps {
  children: React.ReactNode;
}

export default function AttendeeDashboardLayout({ children }: AttendeeDashboardLayoutProps) {
  return (
    <>
      {children}
    </>
  );
}