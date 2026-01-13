'use client';

import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import LoadingSpinner from '@/components/LoadingSpinner';
import { getGeminiClient } from '@/utils/apiUtils';
import { Search, Sparkles, Zap } from 'lucide-react';

const AdminContentAssistant: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [response, setResponse] = useState<string>('');
  const [groundingUrls, setGroundingUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [useGoogleSearch, setUseGoogleSearch] = useState<boolean>(false);
  const [selectedModel, setSelectedModel] = useState<'pro' | 'flash-lite'>('pro');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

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

      let modelName: string;
      let config: any = {};

      if (selectedModel === 'pro') {
        modelName = 'gemini-3-pro-preview';
        config = {
          thinkingConfig: { thinkingBudget: 32768 },
          ...(useGoogleSearch && { tools: [{ googleSearch: {} }] }),
        };
      } else { // flash-lite
        modelName = 'gemini-2.5-flash-lite';
        config = {
          ...(useGoogleSearch && { tools: [{ googleSearch: {} }] }),
        };
      }
      
      const result = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: config,
      });

      setResponse(result.text || 'No se recibió respuesta.');

      if (result.candidates?.[0]?.groundingMetadata?.groundingChunks) {
        const urls = result.candidates[0].groundingMetadata.groundingChunks
          .map((chunk: any) => chunk.web?.uri)
          .filter(Boolean);
        setGroundingUrls(urls);
      }

    } catch (err: any) {
      console.error('Error al generar contenido:', err);
      setError(`Error al generar contenido: ${err.message || err.toString()}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-primary-brand dark:text-white mb-4">Asistente de Contenido AI</h2>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center"><Sparkles className="mr-2 h-6 w-6" /> Asistente Gemini</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                ¿En qué puedo ayudarte?
              </label>
              <Input
                id="prompt"
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ej. 'Resume las claves de éxito del congreso de 2023', 'Investiga las últimas tendencias en derecho penal'"
                className="w-full"
                disabled={loading}
              />
            </div>

            <div className="flex items-center space-x-4">
              <Button
                type="button"
                variant={selectedModel === 'pro' ? 'default' : 'outline'}
                onClick={() => setSelectedModel('pro')}
                disabled={loading}
              >
                <Sparkles className="mr-2 h-4 w-4" /> Modo Pro (Análisis Profundo)
              </Button>
              <Button
                type="button"
                variant={selectedModel === 'flash-lite' ? 'default' : 'outline'}
                onClick={() => setSelectedModel('flash-lite')}
                disabled={loading}
              >
                <Zap className="mr-2 h-4 w-4" /> Modo Rápido (Respuestas Directas)
              </Button>
            </div>

            <div className="flex items-center">
              <input
                id="useGoogleSearch"
                type="checkbox"
                checked={useGoogleSearch}
                onChange={(e) => setUseGoogleSearch(e.target.checked)}
                className="h-4 w-4 text-primary-brand focus:ring-primary-brand border-gray-300 rounded"
                disabled={loading}
              />
              <label htmlFor="useGoogleSearch" className="ml-2 block text-sm text-gray-900 dark:text-gray-100">
                Usar Google Search para información actualizada
              </label>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? <LoadingSpinner /> : 'Generar Respuesta'}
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
            <CardTitle>Respuesta de la IA</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap">{response}</p>
            {groundingUrls.length > 0 && (
              <div className="mt-4">
                <h4 className="text-md font-semibold mb-2 flex items-center">
                  <Search className="mr-2 h-4 w-4" /> Fuentes:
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

export default AdminContentAssistant;