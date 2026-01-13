'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getAttendeeByUserId } from '@/services/dataService'; // Use new data service
import { Attendee } from '@/types';
import QRCode from 'react-qr-code';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Mail, Ticket, User, QrCode, CheckCircle, XCircle, Download, Award } from 'lucide-react';
import Link from 'next/link'; // Use Next.js Link
import Button from '@/components/ui/Button';
import { EVENT_ENDED } from '@/constants';

const AttendeeProfile: React.FC = () => {
  const { currentUser, state: { isLoading: authLoading } } = useAuth();
  const [attendee, setAttendee] = useState<Attendee | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAttendeeData = async () => {
      if (!currentUser || !currentUser.id) { // Use currentUser.id, not attendeeId directly from currentUser
        setError('No se encontró información del usuario autenticado.');
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const fetchedAttendee = await getAttendeeByUserId(currentUser.id);
        if (fetchedAttendee) {
          setAttendee(fetchedAttendee);
        } else {
          setError('No se pudo cargar el perfil del asistente. Asegúrate de que tu usuario está asociado a un asistente.');
        }
      } catch (err) {
        setError('Error al cargar los datos del asistente.');
        console.error('Error fetching attendee data:', err);
      } finally {
        setLoading(false);
      }
    };

    if (!authLoading && currentUser) { // Only fetch if auth state is loaded and user exists
      fetchAttendeeData();
    } else if (!authLoading && !currentUser) {
       // If auth is loaded and no user, it means unauthenticated or error in auth context
       setError('No autenticado o sesión expirada.');
       setLoading(false);
    }
  }, [currentUser, authLoading]);

  const handleDownloadDiploma = () => {
    if (attendee && attendee.isCheckedIn && EVENT_ENDED) {
      // Simulate PDF download
      const diplomaText = `Constancia de Asistencia\n\nEste documento certifica que ${attendee.name} asistió al XX Congreso Nacional de la Abogacía.\n\nFecha: 27 de Octubre de 2024\n\n¡Felicidades!`;
      const blob = new Blob([diplomaText], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Constancia_${attendee.name.replace(/\s+/g, '_')}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const isDiplomaEnabled = attendee && attendee.isCheckedIn && EVENT_ENDED;

  if (authLoading || loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  if (error || !attendee) {
    return (
      <Card className="p-6 text-center border-red-500 max-w-md mx-auto my-8">
        <CardTitle className="text-red-600">Error</CardTitle>
        <CardDescription className="text-red-500">{error || 'No se pudo cargar el perfil del asistente.'}</CardDescription>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-primary-brand dark:text-white mb-6">Mi Perfil</h2>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center"><User className="mr-2 h-5 w-5" /> Información Personal</CardTitle>
            <CardDescription>Detalles de tu registro.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="flex items-center text-gray-700 dark:text-gray-200"><User className="mr-2 h-4 w-4" /> <strong>Nombre:</strong> {attendee.name}</p>
            <p className="flex items-center text-gray-700 dark:text-gray-200"><Mail className="mr-2 h-4 w-4" /> <strong>Email:</strong> {attendee.email}</p>
            <p className="flex items-center text-gray-700 dark:text-gray-200"><Ticket className="mr-2 h-4 w-4" /> <strong>Tipo de Entrada:</strong> {attendee.ticketType}</p>
            <p className="flex items-center text-gray-700 dark:text-gray-200">
              {attendee.isCheckedIn ? (
                <span className="text-green-600 flex items-center"><CheckCircle className="mr-2 h-4 w-4" /> Check-in Realizado</span>
              ) : (
                <span className="text-orange-600 flex items-center"><XCircle className="mr-2 h-4 w-4" /> Pendiente de Check-in</span>
              )}
            </p>
          </CardContent>
        </Card>

        <Card className="flex flex-col items-center justify-center p-6">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center"><QrCode className="mr-2 h-6 w-6" /> Tu Código QR</CardTitle>
            <CardDescription>Preséntalo en la entrada del evento.</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow flex items-center justify-center p-0">
            <div className="p-4 bg-white rounded-lg shadow-md">
              {attendee.qrCodeData ? (
                <QRCode value={attendee.qrCodeData} size={180} level="H" />
              ) : (
                <p className="text-red-500">QR no disponible</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="flex flex-col items-center justify-center p-6">
          <CardHeader className="text-center">
            <CardTitle>Acciones del Evento</CardTitle>
            <CardDescription>Gestiona tu experiencia en el congreso.</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow flex flex-col items-center justify-center p-0 space-y-4">
            <Link href="/attendee/agenda" className="w-full">
              <Button size="lg" className="w-full">Ir a Mi Agenda</Button>
            </Link>
            <Button
              onClick={handleDownloadDiploma}
              disabled={!isDiplomaEnabled}
              variant={isDiplomaEnabled ? 'default' : 'secondary'}
              className={`w-full ${isDiplomaEnabled ? 'bg-accent-brand hover:bg-accent-brand/90' : 'cursor-not-allowed'}`}
            >
              <Award className="mr-2 h-5 w-5" />
              Descargar Constancia
            </Button>
            {!EVENT_ENDED && <p className="text-xs text-gray-500 dark:text-gray-400">Disponible al finalizar el evento.</p>}
            {EVENT_ENDED && !attendee.isCheckedIn && <p className="text-xs text-red-500">Debes haberte registrado en el evento para descargar tu constancia.</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AttendeeProfile;