'use client';

import React from 'react';
import Link from 'next/link'; // Use Next.js Link
import { usePathname } from 'next/navigation'; // Use Next.js usePathname
import { LayoutDashboard, Users, Scan, CalendarCheck, Sparkles, Image, Mic, Map, Megaphone, Handshake, Hotel } from 'lucide-react'; // Import Hotel icon

interface SidebarProps {
  isAdmin?: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ isAdmin = false }) => {
  const pathname = usePathname();

  const adminNavItems = [
    { name: 'Métricas', icon: LayoutDashboard, path: '/admin/dashboard/metrics' },
    { name: 'Asistentes', icon: Users, path: '/admin/dashboard/attendees' },
    { name: 'Escáner QR', icon: Scan, path: '/admin/dashboard/scanner' },
    { name: 'Asistente de Contenido', icon: Sparkles, path: '/admin/dashboard/content-assistant' },
    { name: 'Generador de Imágenes', icon: Image, path: '/admin/dashboard/image-generator' },
    { name: 'Herramienta de Transcripción', icon: Mic, path: '/admin/dashboard/transcription-tool' },
  ];

  const attendeeNavItems = [
    { name: 'Mi Perfil', icon: Users, path: '/attendee/profile' },
    { name: 'Mi Agenda', icon: CalendarCheck, path: '/attendee/agenda' },
    { name: 'Ponentes', icon: Megaphone, path: '/attendee/speakers' },
    { name: 'Patrocinadores', icon: Handshake, path: '/attendee/sponsors' },
    { name: 'Hoteles', icon: Hotel, path: '/attendee/hotels' },
    { name: 'Asistente de Voz', icon: Mic, path: '/attendee/voice-assistant' },
    { name: 'Explorar Mapa', icon: Map, path: '/attendee/explore-map' },
  ];

  const navItems = isAdmin ? adminNavItems : attendeeNavItems;

  return (
    <aside className="w-full sm:w-64 bg-gray-50 dark:bg-gray-900 border-r border-border-light dark:border-border-dark p-4 flex flex-col justify-between">
      <nav>
        <ul className="space-y-2">
          {navItems.map((item) => (
            <li key={item.name}>
              <Link
                href={item.path}
                className={`flex items-center p-2 rounded-md text-sm font-medium transition-colors hover:bg-primary-brand hover:text-white ${
                  pathname?.startsWith(item.path) ? 'bg-primary-brand text-white' : 'text-gray-700 dark:text-gray-300'
                }`}
              >
                <item.icon size={18} className="mr-3" />
                {item.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;