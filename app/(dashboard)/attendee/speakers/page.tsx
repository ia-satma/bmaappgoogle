'use client';

import React, { useEffect, useState } from 'react';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { getSpeakers } from '@/services/dataService'; // Use new data service
import { Speaker } from '@/types';
import { UserCircle, Linkedin, Globe } from 'lucide-react';
import Image from 'next/image'; // Use Next.js Image component

const AttendeeSpeakers: React.FC = () => {
  const [speakers, setSpeakers] = useState<Speaker[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSpeakersData = async () => {
      setLoading(true);
      try {
        const fetchedSpeakers = await getSpeakers();
        setSpeakers(fetchedSpeakers);
      } catch (err) {
        setError('Error al cargar la lista de ponentes.');
        console.error('Error fetching speakers data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSpeakersData();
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
      <h2 className="text-3xl font-bold text-primary-brand dark:text-white mb-6">Nuestros Ponentes</h2>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {speakers.map((speaker) => (
          <Card key={speaker.id} className="flex flex-col items-center text-center p-6">
            <CardHeader className="p-0 pb-4">
              {speaker.photoUrl ? (
                <Image src={speaker.photoUrl} alt={speaker.name} width={96} height={96} className="h-24 w-24 rounded-full object-cover border-2 border-accent-brand shadow-md" />
              ) : (
                <UserCircle className="h-24 w-24 text-gray-500 dark:text-gray-400" />
              )}
            </CardHeader>
            <CardContent className="flex-grow flex flex-col items-center p-0 pt-4 space-y-2">
              <CardTitle className="text-xl font-semibold">{speaker.name}</CardTitle>
              <CardDescription className="text-accent-brand text-sm">{speaker.title}</CardDescription>
              <p className="text-gray-700 dark:text-gray-300 text-sm mt-2">{speaker.bio}</p>
              {speaker.socialLinks && (
                <div className="flex space-x-3 mt-3">
                  {speaker.socialLinks.linkedin && (
                    <a href={speaker.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="text-primary-brand hover:text-accent-brand">
                      <Linkedin className="h-5 w-5" />
                    </a>
                  )}
                  {speaker.socialLinks.twitter && (
                    <a href={speaker.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="text-primary-brand hover:text-accent-brand">
                      <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 fill-current"><title>X</title><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm6.064 8.232c-.22.096-.45.16-.69.192.256-.153.45-.392.544-.688-.24.144-.504.256-.784.32-.224-.24-.544-.392-.912-.392-1.04 0-1.872.832-1.872 1.872 0 .144.016.288.048.416-.784-.032-1.472-.416-1.936-.976-.08.144-.128.32-.128.496 0 .64.32.96.816 1.216-.208-.016-.416-.064-.592-.16v.016c0 .912.656 1.664 1.52 1.84-.16.032-.32.048-.496.048-.128 0-.256-.016-.384-.048.24.752.944 1.296 1.76 1.312-.672.528-1.52 1.056-2.528 1.056-.16 0-.32-.016-.48-.032.864.56 1.888.896 2.992.896 3.584 0 5.552-2.928 5.552-5.552 0-.08-.016-.16-.016-.24.384-.288.704-.64.96-1.024z"/></svg>
                    </a>
                  )}
                  {speaker.socialLinks.website && (
                    <a href={speaker.socialLinks.website} target="_blank" rel="noopener noreferrer" className="text-primary-brand hover:text-accent-brand">
                      <Globe className="h-5 w-5" />
                    </a>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {speakers.length === 0 && (
        <p className="text-center text-gray-500 dark:text-gray-400 mt-8">No hay ponentes disponibles en este momento.</p>
      )}
    </div>
  );
};

export default AttendeeSpeakers;