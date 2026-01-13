'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Button from './ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';
import { Key } from 'lucide-react';

interface GeminiApiKeyModalProps {
  onApiKeySelected: () => void;
  isOpen: boolean;
}

const GeminiApiKeyModal: React.FC<GeminiApiKeyModalProps> = ({ onApiKeySelected, isOpen }) => {
  const [hasKey, setHasKey] = useState<boolean | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const checkKey = useCallback(async () => {
    if (typeof window === 'undefined' || typeof window.aistudio === 'undefined' || !window.aistudio.hasSelectedApiKey) {
      setError("La API de AI Studio no está disponible. No se puede verificar la clave API.");
      setHasKey(false);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const selected = await window.aistudio.hasSelectedApiKey();
      setHasKey(selected);
      if (selected) {
        onApiKeySelected(); // Notify parent if key is already selected
      }
    } catch (err) {
      console.error("Error al verificar la clave API:", err);
      setError("Error al verificar la clave API. Inténtalo de nuevo.");
      setHasKey(false);
    } finally {
      setLoading(false);
    }
  }, [onApiKeySelected]);

  useEffect(() => {
    if (isOpen) {
      checkKey();
    }
  }, [isOpen, checkKey]);

  const handleSelectKey = async () => {
    if (typeof window === 'undefined' || typeof window.aistudio === 'undefined' || !window.aistudio.openSelectKey) {
      setError("La API de AI Studio no está disponible. No se puede abrir el selector de clave.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await window.aistudio.openSelectKey();
      // Assume selection was successful, the API_KEY env var will be updated.
      // We don't wait for hasSelectedApiKey() to be true immediately due to race conditions.
      // Instead, we notify the parent to proceed.
      onApiKeySelected();
      setHasKey(true); // Optimistically set to true
    } catch (err) {
      console.error("Error al abrir el selector de clave API:", err);
      setError("Error al seleccionar la clave API. Asegúrate de tener una clave de un proyecto de GCP facturable.");
      setHasKey(false);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 flex justify-center items-center z-[100]">
      <Card className="w-full max-w-lg p-6 text-center">
        <CardHeader>
          <CardTitle className="flex items-center justify-center text-primary-brand dark:text-white">
            <Key className="mr-2 h-6 w-6" /> Clave API Requerida
          </CardTitle>
          <CardDescription>
            Algunas funciones avanzadas de IA requieren una clave API de Gemini de un proyecto de GCP facturable.
            Por favor, selecciona una clave para continuar.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading ? (
            <p>Verificando estado de la clave API...</p>
          ) : (
            <>
              {hasKey === false && (
                <p className="text-red-600 dark:text-red-400">
                  No se ha seleccionado una clave API válida o la actual no es apta para este modelo.
                </p>
              )}
              {error && (
                <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
              )}
              <Button onClick={handleSelectKey} className="w-full" disabled={loading}>
                Seleccionar Clave API
              </Button>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                Para más información sobre la facturación, visita{' '}
                <a
                  href="https://ai.google.dev/gemini-api/docs/billing"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent-brand hover:underline"
                >
                  ai.google.dev/gemini-api/docs/billing
                </a>
              </p>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default GeminiApiKeyModal;