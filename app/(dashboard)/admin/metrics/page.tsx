'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { getAttendees } from '@/services/dataService'; // Use the new data service
import { Attendee } from '@/types';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Users, CheckCircle } from 'lucide-react';

const AdminMetrics: React.FC = () => {
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAttendees = async () => {
      setLoading(true);
      try {
        const fetchedAttendees = await getAttendees();
        setAttendees(fetchedAttendees);
      } catch (err) {
        setError('Error al cargar métricas de asistentes.');
        console.error('Error fetching attendees for metrics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAttendees();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-red-500 text-center p-4">
        <p>{error}</p>
      </div>
    );
  }

  const totalAttendees = attendees.length;
  const checkedInAttendees = attendees.filter(a => a.isCheckedIn).length;
  const checkInRate = totalAttendees > 0 ? ((checkedInAttendees / totalAttendees) * 100).toFixed(2) : '0.00';

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-primary-brand dark:text-white mb-4">Métricas del Evento</h2>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Asistentes</CardTitle>
            <Users className="h-4 w-4 text-gray-500 dark:text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalAttendees}</div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Registrados</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Check-ins Realizados</CardTitle>
            <CheckCircle className="h-4 w-4 text-gray-500 dark:text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{checkedInAttendees}</div>
            <p className="text-xs text-gray-500 dark:text-gray-400">{checkInRate}% de check-in</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Asistentes Pendientes</CardTitle>
            <Users className="h-4 w-4 text-gray-500 dark:text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalAttendees - checkedInAttendees}</div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Faltan por registrar</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminMetrics;