'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { Attendee } from '@/types';
import { getAttendees, updateAttendeeCheckIn } from '@/services/dataService'; // Use the new data service
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Check, X } from 'lucide-react';

const AdminAttendees: React.FC = () => {
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAttendees = async () => {
      setLoading(true);
      try {
        const fetchedAttendees = await getAttendees();
        setAttendees(fetchedAttendees);
      } catch (err) {
        setError('Error al cargar la lista de asistentes.');
        console.error('Error fetching attendees:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAttendees();
  }, []);

  const handleCheckInToggle = async (attendeeId: string, currentStatus: boolean) => {
    try {
      const success = await updateAttendeeCheckIn(attendeeId, !currentStatus);
      if (success) {
        setAttendees((prevAttendees) =>
          prevAttendees.map((a) =>
            a.id === attendeeId ? { ...a, isCheckedIn: !currentStatus } : a
          )
        );
      } else {
        setError('No se pudo actualizar el estado del check-in.');
      }
    } catch (err) {
      setError('Error al actualizar el check-in.');
      console.error('Error updating check-in status:', err);
    }
  };

  const filteredAttendees = useMemo(() => {
    const lowerCaseSearchTerm = searchTerm.toLowerCase();
    return attendees.filter(
      (attendee) =>
        attendee.name.toLowerCase().includes(lowerCaseSearchTerm) ||
        attendee.email.toLowerCase().includes(lowerCaseSearchTerm) ||
        attendee.ticketType.toLowerCase().includes(lowerCaseSearchTerm)
    );
  }, [attendees, searchTerm]);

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

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-primary-brand dark:text-white mb-4">Gestión de Asistentes</h2>

      <div className="mb-4">
        <Input
          type="text"
          placeholder="Buscar por nombre, email o tipo de entrada..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full max-w-lg"
        />
      </div>

      <div className="rounded-md border border-border-light dark:border-border-dark">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Tipo de Entrada</TableHead>
              <TableHead className="text-center">Check-in</TableHead>
              <TableHead className="text-center">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAttendees.length > 0 ? (
              filteredAttendees.map((attendee) => (
                <TableRow key={attendee.id}>
                  <TableCell className="font-medium">{attendee.name}</TableCell>
                  <TableCell>{attendee.email}</TableCell>
                  <TableCell>{attendee.ticketType}</TableCell>
                  <TableCell className="text-center">
                    {attendee.isCheckedIn ? (
                      <Check className="h-5 w-5 text-green-500 mx-auto" />
                    ) : (
                      <X className="h-5 w-5 text-red-500 mx-auto" />
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    <Button
                      variant={attendee.isCheckedIn ? 'destructive' : 'default'}
                      size="sm"
                      onClick={() => handleCheckInToggle(attendee.id, attendee.isCheckedIn)}
                    >
                      {attendee.isCheckedIn ? 'Deshacer Check-in' : 'Realizar Check-in'}
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-4 text-gray-500 dark:text-gray-400">
                  No se encontraron asistentes.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default AdminAttendees;