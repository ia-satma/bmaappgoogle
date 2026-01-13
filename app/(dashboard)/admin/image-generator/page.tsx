'use client';

import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Image } from 'lucide-react';
import { getGeminiClient } from '@/utils/apiUtils';
import GeminiApiKeyModal from '@/components/GeminiApiKeyModal';
import { ASPECT_RATIOS } from '@/constants';
import Select from '@/components/ui/Select'; // Assuming a Select component for dropdown

const AdminImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState<string>(ASPECT_RATIOS[0]);
  const [showApiKeyModal, setShowApiKeyModal] = useState<boolean>(false);

  const handleApiKeySelected = () => {
    setShowApiKeyModal(false); // Close modal once key is selected/confirmed
    // We can then re-attempt the generation or inform the user to try again
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    setGeneratedImageUrl(null);
    setError(null);

    // Check for API key before proceeding with paid model
    // window.aistudio might not be available in all environments/iframes
    if (typeof window !== 'undefined' && window.aistudio?.hasSelectedApiKey) {
      const hasSelectedKey = await window.aistudio?.hasSelectedApiKey();
      if (typeof hasSelectedKey === 'boolean' && !hasSelectedKey) {
        setShowApiKeyModal(true);
        setLoading(false);
        return;
      }
    }


    try {
      const ai = await getGeminiClient(true); // Explicitly check key selection here too
      if (!ai) {
        setError('API Key no configurada o AI Studio no disponible.');
        setLoading(false);
        if (typeof window !== 'undefined' && window.aistudio?.openSelectKey) {
          setShowApiKeyModal(true); // Show modal if getGeminiClient failed due to key
        }
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: {
          parts: [{ text: prompt }],
        },
        config: {
          imageConfig: {
            aspectRatio: aspectRatio as '1:1' | '3:4' | '4:3' | '9:16' | '16:9', // Narrow down for Gemini's supported types
            imageSize: '1K',
          },
        },
      });

      const imagePart = response.candidates?.[0]?.content?.parts?.find((part: any) => part.inlineData);
      if (imagePart && imagePart.inlineData) {
        setGeneratedImageUrl(`data:image/png;base64,${imagePart.inlineData.data}`);
      } else {
        setError('No se pudo generar una imagen con el prompt proporcionado.');
      }

    } catch (err: any) {
      console.error('Error generating image:', err);
      // Check for specific error message from the API key selection
      if (err.message && err.message.includes("Requested entity was not found.") && typeof window !== 'undefined' && window.aistudio?.openSelectKey) {
        setError("Error de clave API. Por favor, asegúrate de haber seleccionado una clave de un proyecto de GCP facturable.");
        setShowApiKeyModal(true);
      } else {
        setError(`Error al generar imagen: ${err.message || err.toString()}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-primary-brand dark:text-white mb-4">Generador de Imágenes AI</h2>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center"><Image className="mr-2 h-6 w-6" /> Generar Imagen con Gemini</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                Descripción de la imagen
              </label>
              <Input
                id="prompt"
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ej. 'Un robot sosteniendo un patinete rojo', 'Logo del congreso en estilo futurista'"
                className="w-full"
                disabled={loading}
              />
            </div>
            <div>
              <label htmlFor="aspectRatio" className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                Relación de Aspecto
              </label>
              <Select
                id="aspectRatio"
                value={aspectRatio}
                onValueChange={setAspectRatio}
                disabled={loading}
              >
                {ASPECT_RATIOS.map((ratio) => (
                  <option key={ratio} value={ratio}>
                    {ratio}
                  </option>
                ))}
              </Select>
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? <LoadingSpinner /> : 'Generar Imagen'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 dark:bg-red-800 dark:border-red-600 dark:text-red-200 px-4 py-3 rounded relative" role="alert">
          <p>{error}</p>
        </div>
      )}

      {generatedImageUrl && (
        <Card>
          <CardHeader>
            <CardTitle>Imagen Generada</CardTitle>
          </CardHeader>
          <CardContent>
            <img src={generatedImageUrl} alt="Generated by AI" className="max-w-full h-auto rounded-md border border-border-light dark:border-border-dark" />
          </CardContent>
        </Card>
      )}

      <GeminiApiKeyModal isOpen={showApiKeyModal} onApiKeySelected={handleApiKeySelected} />
    </div>
  );
};

export default AdminImageGenerator;