'use client';

import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Map, MapPin, Search } from 'lucide-react';
import { getGeminiClient } from '@/utils/apiUtils';

const AttendeeExploreMap: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [response, setResponse] = useState<string>('');
  const [groundingUrls, setGroundingUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
          setLocationError(null);
        },
        (err) => {
          console.error('Error getting geolocation:', err);
          setLocationError('No se pudo obtener tu ubicación. Por favor, habilita los permisos de geolocalización.');
        },
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
    } else {
      setLocationError('Tu navegador no soporta la geolocalización.');
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    if (!userLocation) {
      setError(locationError || 'Tu ubicación no está disponible para esta búsqueda.');
      return;
    }

    setLoading(true);
    setResponse('');
    setGroundingUrls([]);
    setError(null);

    try {
      const ai = await getGeminiClient();
      if (!ai) {
        setError('API Key no configurada o AI Studio no disponible.');
        return;
      }

      const result = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          tools: [{ googleMaps: {} }],
          toolConfig: {
            retrievalConfig: {
              latLng: {
                latitude: userLocation.latitude,
                longitude: userLocation.longitude,
              },
            },
          },
        },
      });

      setResponse(result.text || 'No se recibió respuesta.');

      if (result.candidates?.[0]?.groundingMetadata?.groundingChunks) {
        const urls = result.candidates[0].groundingMetadata.groundingChunks
          .map((chunk: any) => chunk.maps?.uri || chunk.maps?.placeAnswerSources?.[0]?.reviewSnippets?.[0]?.uri)
          .filter(Boolean);
        setGroundingUrls(urls);
      }

    } catch (err: any) {
      console.error('Error al generar contenido con Maps Grounding:', err);
      setError(`Error al buscar lugares: ${err.message || err.toString()}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-primary-brand dark:text-white mb-4">Explorar Lugares Cercanos</h2>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center"><Map className="mr-2 h-6 w-6" /> Búsqueda en Google Maps</CardTitle>
          <CardDescription>Encuentra restaurantes, hoteles y puntos de interés cercanos al congreso.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {locationError && (
              <div className="bg-red-100 border border-red-400 text-red-700 dark:bg-red-800 dark:border-red-600 dark:text-red-200 px-4 py-3 rounded relative" role="alert">
                <p className="flex items-center"><MapPin className="mr-2 h-5 w-5" /> {locationError}</p>
              </div>
            )}
            {!userLocation && !locationError && (
              <div className="flex items-center text-gray-600 dark:text-gray-300">
                <LoadingSpinner />
                <span className="ml-2">Obteniendo tu ubicación...</span>
              </div>
            )}
            <div>
              <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                ¿Qué te gustaría buscar?
              </label>
              <Input
                id="prompt"
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ej. 'restaurantes italianos', 'cafeterías con wifi', 'hoteles cercanos'"
                className="w-full"
                disabled={loading || !userLocation}
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading || !userLocation}>
              {loading ? <LoadingSpinner /> : 'Buscar'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 dark:bg-red-800 dark:border-red-600 dark:text-red-200 px-4 py-3 rounded relative" role="alert">
          <p>{error}</p>
        </div>
      )}

      {response && (
        <Card>
          <CardHeader>
            <CardTitle>Resultados de la Búsqueda</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap">{response}</p>
            {groundingUrls.length > 0 && (
              <div className="mt-4">
                <h4 className="text-md font-semibold mb-2 flex items-center">
                  <Search className="mr-2 h-4 w-4" /> Enlaces de Interés:
                </h4>
                <ul className="list-disc list-inside space-y-1">
                  {groundingUrls.map((url, index) => (
                    <li key={index}>
                      <a href={url} target="_blank" rel="noopener noreferrer" className="text-accent-brand hover:underline text-sm">
                        {url}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AttendeeExploreMap;