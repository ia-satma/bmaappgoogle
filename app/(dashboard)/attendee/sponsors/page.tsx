'use client';

import React, { useEffect, useState, useMemo } from 'react';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { getSponsors } from '@/services/dataService'; // Use new data service
import { Sponsor } from '@/types';
import { Link as LinkIcon } from 'lucide-react';
import Image from 'next/image'; // Use Next.js Image component

const AttendeeSponsors: React.FC = () => {
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSponsorsData = async () => {
      setLoading(true);
      try {
        const fetchedSponsors = await getSponsors();
        setSponsors(fetchedSponsors);
      } catch (err) {
        setError('Error al cargar la lista de patrocinadores.');
        console.error('Error fetching sponsors data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSponsorsData();
  }, []);

  const sponsorsGroupedByLevel = useMemo(() => {
    return sponsors.reduce((acc, sponsor) => {
      if (!acc[sponsor.level]) {
        acc[sponsor.level] = [];
      }
      acc[sponsor.level].push(sponsor);
      return acc;
    }, {} as Record<string, Sponsor[]>);
  }, [sponsors]);

  const sortedLevels = useMemo(() => {
    const order = ['Gold', 'Silver', 'Bronze', 'Media'];
    return Object.keys(sponsorsGroupedByLevel).sort((a, b) => order.indexOf(a) - order.indexOf(b));
  }, [sponsorsGroupedByLevel]);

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
      <h2 className="text-3xl font-bold text-primary-brand dark:text-white mb-6">Nuestros Patrocinadores</h2>

      {sortedLevels.length === 0 && (
        <p className="text-center text-gray-500 dark:text-gray-400 mt-8">No hay patrocinadores disponibles en este momento.</p>
      )}

      {sortedLevels.map((level) => (
        <div key={level} className="mb-8">
          <h3 className="text-2xl font-semibold text-gray-800 dark:text-gray-100 mb-4">{level}</h3>
          <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {sponsorsGroupedByLevel[level].map((sponsor) => (
              <Card key={sponsor.id} className="flex flex-col items-center text-center p-4">
                <CardContent className="flex-grow flex flex-col items-center p-0 space-y-3">
                  <Image src={sponsor.logoUrl} alt={sponsor.name} width={120} height={80} className="max-w-[120px] max-h-[80px] object-contain mb-2" />
                  <CardTitle className="text-lg font-semibold">{sponsor.name}</CardTitle>
                  <a href={sponsor.website} target="_blank" rel="noopener noreferrer" className="text-primary-brand hover:underline flex items-center text-sm">
                    <LinkIcon className="h-4 w-4 mr-1" /> Visitar sitio
                  </a>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default AttendeeSponsors;