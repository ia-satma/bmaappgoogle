import React from 'react'; // Import React
import type { Metadata } from 'next';
// import { Inter } from 'next/font/google'; // Temporarily commented for build
import './globals.css';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { APP_HOSTNAME } from '@/constants';

// const inter = Inter({ subsets: ['latin'] }); // Temporarily commented for build

export const metadata: Metadata = {
  title: 'XX Congreso Nacional de la Abogacía',
  description: "Una plataforma completa para la gestión de eventos, diseñada para el 'XX Congreso Nacional de la Abogacía'.",
  icons: {
    icon: '/images/favicon.svg',
  },
  metadataBase: new URL(`https://${APP_HOSTNAME}`), // Important for sitemaps and canonical URLs
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className="bg-background-light dark:bg-background-dark text-text-light dark:text-text-dark min-h-screen transition-colors duration-200">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <AuthProvider>
            {children}
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}