'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getSessions, getAttendeeByUserId, toggleFavoriteSession } from '@/services/dataService'; // Use new data service
import { Attendee, EnrichedSession, TicketType } from '@/types'; // Use EnrichedSession
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { Star, StarOff, AlertCircle, Lock, UserCircle } from 'lucide-react';
import Image from 'next/image'; // Use Next.js Image component

const AttendeeAgenda: React.FC = () => {
  const { currentUser, state: { isLoading: authLoading } } = useAuth();
  const [attendee, setAttendee] = useState<Attendee | null>(null);
  const [allSessions, setAllSessions] = useState<EnrichedSession[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!currentUser || !currentUser.id) {
        setError('No se encontró información del usuario autenticado.');
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const [fetchedAttendee, fetchedSessions] = await Promise.all([
          getAttendeeByUserId(currentUser.id),
          getSessions(),
        ]);
        
        if (fetchedAttendee) {
          // Manually enrich sessions with favorite status for client-side display
          const favoriteIds = (fetchedAttendee as any).favoriteSessionIds || [];
          const sessionsWithFavorites = fetchedSessions.map(session => ({
            ...session,
            isFavorited: favoriteIds.includes(session.id)
          }));
          setAttendee(fetchedAttendee);
          setAllSessions(sessionsWithFavorites);
        } else {
          setError('No se pudo cargar la agenda del asistente. Asegúrate de que tu usuario está asociado a un asistente.');
        }
      } catch (err) {
        setError('Error al cargar los datos de la agenda.');
        console.error('Error fetching agenda data:', err);
      } finally {
        setLoading(false);
      }
    };

    if (!authLoading && currentUser) {
      fetchData();
    } else if (!authLoading && !currentUser) {
       setError('No autenticado o sesión expirada.');
       setLoading(false);
    }
  }, [currentUser, authLoading]);

  const toggleFavorite = async (sessionId: string, sessionType: EnrichedSession['type']) => {
    if (!attendee) return;

    if (attendee.ticketType === TicketType.SOCIAL && sessionType === 'ACADEMIC') {
      setError('¡Atención! Tu pase SOCIAL no permite agregar charlas ACADÉMICAS a tu agenda personal.');
      setTimeout(() => setError(null), 5000); // Clear error after 5 seconds
      return;
    }

    try {
      const success = await toggleFavoriteSession(attendee.id, sessionId);
      if (success) {
        // Optimistically update UI
        setAllSessions(prevSessions =>
          prevSessions.map(session =>
            session.id === sessionId ? { ...session, isFavorited: !session.isFavorited } : session
          )
        );
      } else {
        setError('No se pudo actualizar la sesión favorita.');
      }
    } catch (err) {
      setError('Error al actualizar la sesión favorita.');
      console.error('Error toggling favorite session:', err);
    }
  };

  const sessionsGroupedByDate = useMemo(() => {
    return allSessions.reduce((acc, session) => {
      const date = session.date;
      if (!acc[date]) {
        acc[date] = [];
      }
      acc[date].push(session);
      return acc;
    }, {} as Record<string, EnrichedSession[]>);
  }, [allSessions]);

  const sortedDates = useMemo(() => Object.keys(sessionsGroupedByDate).sort(), [sessionsGroupedByDate]);

  if (authLoading || loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <Card className="p-6 text-center border-red-500 max-w-md mx-auto my-8">
        <CardTitle className="text-red-600 flex items-center justify-center"><AlertCircle className="mr-2 h-6 w-6" /> Error</CardTitle>
        <CardDescription className="text-red-500">{error}</CardDescription>
      </Card>
    );
  }

  if (!attendee) {
    return (
      <Card className="p-6 text-center max-w-md mx-auto my-8">
        <CardTitle>Error de Perfil</CardTitle>
        <CardDescription>No se pudo cargar la información de tu perfil de asistente.</CardDescription>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-primary-brand dark:text-white mb-6">Mi Agenda Personal</h2>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 dark:bg-red-800 dark:border-red-600 dark:text-red-200 px-4 py-3 rounded relative mb-4 flex items-center" role="alert">
          <AlertCircle className="mr-2 h-5 w-5" />
          <span className="block sm:inline">{error}</span>
        </div>
      )}

      {sortedDates.map((date) => (
        <div key={date} className="mb-8">
          <h3 className="text-2xl font-semibold text-gray-800 dark:text-gray-100 mb-4">
            {new Date(date).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </h3>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {sessionsGroupedByDate[date].map((session) => {
              const isAcademicForSocial = attendee.ticketType === TicketType.SOCIAL && session.type === 'ACADEMIC';

              return (
                <Card key={session.id} className={`flex flex-col justify-between ${isAcademicForSocial ? 'opacity-60 grayscale' : ''}`}>
                  <CardHeader>
                    <CardTitle className={`flex items-center ${isAcademicForSocial ? 'text-gray-500 dark:text-gray-400' : ''}`}>
                      {isAcademicForSocial && <Lock className="mr-2 h-5 w-5" />}
                      {session.title}
                    </CardTitle>
                    <CardDescription>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        session.type === 'ACADEMIC' ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100' :
                        session.type === 'SOCIAL' ? 'bg-purple-100 text-purple-800 dark:bg-purple-800 dark:text-purple-100' :
                        'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100'
                      }`}>
                        {session.type}
                      </span>
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2 flex-grow">
                    <p className="text-gray-600 dark:text-gray-300">{session.description}</p>
                    {session.speaker && (
                      <div className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-200">
                        {session.speaker.photoUrl ? (
                          <Image src={session.speaker.photoUrl} alt={session.speaker.name} width={32} height={32} className="h-8 w-8 rounded-full mr-2 object-cover" />
                        ) : (
                          <UserCircle className="mr-2 h-8 w-8 text-gray-500 dark:text-gray-400" />
                        )}
                        <div>
                          <p>Ponente: {session.speaker.name}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{session.speaker.title}</p>
                        </div>
                      </div>
                    )}
                    <p className="text-sm text-gray-500 dark:text-gray-400">Hora: {session.time}</p>
                  </CardContent>
                  <div className="p-6 pt-0">
                    <Button
                      variant={session.isFavorited ? 'secondary' : 'default'}
                      onClick={() => toggleFavorite(session.id, session.type)}
                      disabled={isAcademicForSocial}
                      className="w-full"
                    >
                      {isAcademicForSocial ? (
                        <AlertCircle className="mr-2 h-4 w-4" />
                      ) : session.isFavorited ? (
                        <StarOff className="mr-2 h-4 w-4" />
                      ) : (
                        <Star className="mr-2 h-4 w-4" />
                      )}
                      {isAcademicForSocial ? 'Pase no compatible' : (session.isFavorited ? 'Eliminar de mi agenda' : 'Añadir a mi agenda')}
                    </Button>
                    {isAcademicForSocial && (
                      <p className="text-red-500 text-xs mt-1 text-center">Solo pase FULL/ACADÉMICO</p>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export default AttendeeAgenda;