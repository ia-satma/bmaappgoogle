'use client';

import React, { useEffect, useState } from 'react';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { getHotels } from '@/services/dataService'; // Use new data service
import { Hotel } from '@/types';
import { Hotel as HotelIcon, MapPin, Link as LinkIcon, Info } from 'lucide-react';
import Image from 'next/image'; // Use Next.js Image component

const AttendeeHotels: React.FC = () => {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHotelsData = async () => {
      setLoading(true);
      try {
        const fetchedHotels = await getHotels();
        setHotels(fetchedHotels);
      } catch (err) {
        setError('Error al cargar la lista de hoteles.');
        console.error('Error fetching hotels data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHotelsData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <Card className="p-6 text-center border-red-500 max-w-md mx-auto my-8">
        <CardTitle className="text-red-600">Error</CardTitle>
        <CardDescription className="text-red-500">{error}</CardDescription>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-primary-brand dark:text-white mb-6">Hoteles Recomendados</h2>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {hotels.length > 0 ? (
          hotels.map((hotel) => (
            <Card key={hotel.id} className="flex flex-col items-center text-center p-6">
              <CardHeader className="p-0 pb-4">
                {hotel.imageUrl ? (
                  <Image src={hotel.imageUrl} alt={hotel.name} width={150} height={100} className="max-w-[150px] h-[100px] object-cover rounded-md mb-2 shadow-sm" />
                ) : (
                  <HotelIcon className="h-20 w-20 text-gray-500 dark:text-gray-400 mb-2" />
                )}
              </CardHeader>
              <CardContent className="flex-grow flex flex-col items-center p-0 pt-4 space-y-2">
                <CardTitle className="text-xl font-semibold">{hotel.name}</CardTitle>
                <CardDescription className="flex items-center text-gray-600 dark:text-gray-300">
                  <MapPin className="h-4 w-4 mr-1 text-accent-brand" /> {hotel.address}
                </CardDescription>
                <p className="text-gray-700 dark:text-gray-300 text-sm mt-2 flex items-start text-left">
                    <Info className="h-4 w-4 mr-1 text-primary-brand mt-1 flex-shrink-0" /> {hotel.description}
                </p>
                <a href={hotel.website} target="_blank" rel="noopener noreferrer" className="text-primary-brand hover:underline flex items-center text-sm mt-3">
                  <LinkIcon className="h-4 w-4 mr-1" /> Visitar sitio web
                </a>
              </CardContent>
            </Card>
          ))
        ) : (
          <p className="col-span-full text-center text-gray-500 dark:text-gray-400 mt-8">No hay hoteles disponibles en este momento.</p>
        )}
      </div>
    </div>
  );
};

export default AttendeeHotels;