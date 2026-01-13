'use client';

import React from 'react';
import { LogOut, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation'; // Use Next.js useRouter
import Button from './ui/Button';
import ModeToggle from './ModeToggle';

interface NavbarProps {
  appName: string;
}

const Navbar: React.FC<NavbarProps> = ({ appName }) => {
  const { logout, currentUser } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <nav className="sticky top-0 z-50 w-full bg-white dark:bg-gray-900 border-b border-border-light dark:border-border-dark shadow-sm">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <h1 className="text-xl font-bold text-primary-brand dark:text-white">{appName}</h1>
        <div className="flex items-center space-x-4">
          {currentUser && (
            <span className="text-sm font-medium hidden sm:flex items-center">
              <UserIcon size={16} className="mr-1" />
              {currentUser.email} ({currentUser.role})
            </span>
          )}
          <ModeToggle />
          {currentUser && (
            <Button onClick={handleLogout} variant="ghost" size="sm" className="flex items-center">
              <LogOut size={18} className="mr-2" />
              <span className="hidden sm:inline">Salir</span>
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;