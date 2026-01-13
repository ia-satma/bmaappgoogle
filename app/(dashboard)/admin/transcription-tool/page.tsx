'use client';

import React, { useState, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Mic, StopCircle, FileText } from 'lucide-react';
import { getGeminiClient } from '@/utils/apiUtils';
import { blobToBase64 } from '@/lib/utils'; // Use new utils path

const AdminTranscriptionTool: React.FC = () => {
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [transcription, setTranscription] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    setError(null);
    setTranscription('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        setLoading(true);
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' }); // Use webm as a common format
        const base64Audio = await blobToBase64(audioBlob);
        
        try {
          const ai = await getGeminiClient();
          if (!ai) {
            setError('API Key no configurada o AI Studio no disponible.');
            return;
          }

          const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: {
              parts: [
                {
                  inlineData: {
                    mimeType: 'audio/webm', // Must match the blob type
                    data: base64Audio,
                  },
                },
                {
                  text: 'Transcribe el siguiente audio.',
                },
              ],
            },
          });
          setTranscription(response.text || 'No se pudo transcribir el audio.');
        } catch (err: any) {
          console.error('Error durante la transcripción:', err);
          setError(`Error en la transcripción: ${err.message || err.toString()}`);
        } finally {
          setLoading(false);
          // Stop all tracks in the stream
          stream.getTracks().forEach(track => track.stop());
        }
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (err) {
      console.error('Error al acceder al micrófono:', err);
      setError('Error al acceder al micrófono. Por favor, asegúrate de que tienes permiso.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-primary-brand dark:text-white mb-4">Herramienta de Transcripción</h2>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center"><Mic className="mr-2 h-6 w-6" /> Transcribir Audio</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex space-x-4">
            <Button
              onClick={startRecording}
              disabled={isRecording || loading}
              className="flex-1"
              variant={isRecording ? 'secondary' : 'default'}
            >
              <Mic className="mr-2 h-4 w-4" />
              {isRecording ? 'Grabando...' : 'Iniciar Grabación'}
            </Button>
            <Button
              onClick={stopRecording}
              disabled={!isRecording || loading}
              className="flex-1"
              variant="destructive"
            >
              <StopCircle className="mr-2 h-4 w-4" />
              Detener Grabación
            </Button>
          </div>
          {loading && <LoadingSpinner />}
          {isRecording && (
            <div className="text-center text-sm text-gray-600 dark:text-gray-300">
              <span className="relative flex h-3 w-3 mx-auto">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
              </span>
              Grabando audio...
            </div>
          )}
        </CardContent>
      </Card>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 dark:bg-red-800 dark:border-red-600 dark:text-red-200 px-4 py-3 rounded relative" role="alert">
          <p>{error}</p>
        </div>
      )}

      {transcription && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center"><FileText className="mr-2 h-6 w-6" /> Transcripción</CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              readOnly
              value={transcription}
              className="w-full p-3 rounded-md border border-border-light dark:border-border-dark bg-gray-50 dark:bg-gray-700 text-text-light dark:text-text-dark min-h-[150px]"
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AdminTranscriptionTool;