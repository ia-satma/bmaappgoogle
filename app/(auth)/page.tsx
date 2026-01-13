// This file is the root page for the (auth) group, serving as the Login/Landing page.
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import TicketCard from '@/components/TicketCard';
import { CircleUser, Lock, Ticket } from 'lucide-react';
import LoadingSpinner from '@/components/LoadingSpinner';
import { TicketOption, loginSchema } from '@/types';
import { z } from 'zod';
import { getTicketOptions } from '@/services/dataService'; // New data service for API calls

const AuthPage: React.FC = () => {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [showTickets, setShowTickets] = useState<boolean>(false);
  const [ticketOptions, setTicketOptions] = useState<TicketOption[]>([]);
  const [loadingTickets, setLoadingTickets] = useState<boolean>(true);
  const { login, state } = useAuth();
  const router = useRouter();

  // Redirect if already authenticated
  useEffect(() => {
    if (state.isAuthenticated && state.user) {
      if (state.user.role === 'admin') {
        router.replace('/admin/dashboard/metrics');
      } else if (state.user.role === 'attendee') {
        router.replace('/attendee/profile');
      }
    }
  }, [state.isAuthenticated, state.user, router]);

  useEffect(() => {
    const fetchTicketData = async () => {
      setLoadingTickets(true);
      try {
        const fetchedOptions = await getTicketOptions();
        setTicketOptions(fetchedOptions);
      } catch (err) {
        console.error('Error fetching ticket options:', err);
        setError('Error al cargar las opciones de entradas.');
      } finally {
        setLoadingTickets(false);
      }
    };
    fetchTicketData();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      loginSchema.parse({ email, password });

      const success = await login(email, password);
      if (success) {
        // Redirection handled by useEffect after state update
      } else {
        setError('Credenciales inválidas. Inténtalo de nuevo.');
      }
    } catch (err) {
      if (err instanceof z.ZodError) {
        setError(err.errors[0].message);
      } else {
        setError('Ocurrió un error inesperado al iniciar sesión.');
      }
    }
  };

  return (
    <>
      <h2 className="text-4xl font-bold text-primary-brand dark:text-white mb-6 text-center">
        XX Congreso Nacional de la Abogacía
      </h2>

      {/* Login Instructions */}
      <div className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 text-blue-800 dark:text-blue-200 px-4 py-3 rounded-lg mb-8 max-w-xl text-sm shadow-md">
        <p className="font-semibold mb-2">Credenciales de Acceso (Sembradas en DB):</p>
        <ul className="list-disc list-inside space-y-1">
          <li>
            <strong className="font-medium">Administrador:</strong>
            <span className="ml-2">Email: <code className="font-mono text-blue-900 dark:text-blue-100">admin@example.com</code>, Contraseña: <code className="font-mono text-blue-900 dark:text-blue-100">admin</code></span>
          </li>
          <li>
            <strong className="font-medium">Asistente (Pase Completo):</strong>
            <span className="ml-2">Email: <code className="font-mono text-blue-900 dark:text-blue-100">attendee@example.com</code>, Contraseña: <code className="font-mono text-blue-900 dark:text-blue-100">attendee</code></span>
          </li>
          <li>
            <strong className="font-medium">Asistente (Pase Académico):</strong>
            <span className="ml-2">Email: <code className="font-mono text-blue-900 dark:text-blue-100">academic@example.com</code>, Contraseña: <code className="font-mono text-blue-900 dark:text-blue-100">attendee</code></span>
          </li>
          <li>
            <strong className="font-medium">Asistente (Pase Social):</strong>
            <span className="ml-2">Email: <code className="font-mono text-blue-900 dark:text-blue-100">social@example.com</code>, Contraseña: <code className="font-mono text-blue-900 dark:text-blue-100">attendee</code></span>
          </li>
        </ul>
      </div>

      <Card className="w-full max-w-md mx-auto mb-8">
        <CardHeader>
          <CardTitle>Iniciar Sesión</CardTitle>
          <CardDescription>Accede a tu panel de administración o perfil de asistente.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="email" className="sr-only">Email</label>
              <div className="relative">
                <CircleUser size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <Input
                  id="email"
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>
            <div>
              <label htmlFor="password" className="sr-only">Contraseña</label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <Input
                  id="password"
                  type="password"
                  placeholder="Contraseña"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <Button type="submit" className="w-full" disabled={state.isLoading}>
              {state.isLoading ? <LoadingSpinner /> : 'Acceder'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle>Adquirir Entradas</CardTitle>
          <CardDescription>Elige el tipo de entrada que mejor se adapte a tus necesidades.</CardDescription>
        </CardHeader>
        <CardContent className="flex-grow flex items-center justify-center">
          <Button onClick={() => setShowTickets(!showTickets)} className="w-full" disabled={loadingTickets}>
            <Ticket size={18} className="mr-2" />
            {showTickets ? 'Ocultar Opciones' : 'Ver Opciones de Entradas'}
          </Button>
        </CardContent>
      </Card>

      {showTickets && (
        <div className="mt-8 w-full max-w-4xl animate-in fade-in slide-in-from-top-10 duration-500">
          <h3 className="text-2xl font-semibold text-primary-brand dark:text-white mb-6 text-center">Tipos de Entradas</h3>
          {loadingTickets ? (
            <div className="flex justify-center items-center h-32">
              <LoadingSpinner />
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              {ticketOptions.length > 0 ? (
                ticketOptions.map((ticket) => (
                  <TicketCard key={ticket.id} ticket={ticket} />
                ))
              ) : (
                <p className="col-span-full text-center text-gray-500 dark:text-gray-400">No hay opciones de entradas disponibles.</p>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default AuthPage;