'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Mic, StopCircle, MessageSquare } from 'lucide-react';
import { getGeminiClient } from '@/utils/apiUtils';
import { createPcmBlob, decode, decodeAudioData } from '@/lib/utils'; // Use new utils path

// Audio contexts for input (microphone) and output (model response)
const inputAudioContext = typeof window !== 'undefined' ? new window.AudioContext({ sampleRate: 16000 }) : null;
const outputAudioContext = typeof window !== 'undefined' ? new window.AudioContext({ sampleRate: 24000 }) : null;

let nextStartTime = 0; // Tracks the end of the audio playback queue
const outputAudioSources = new Set<AudioBufferSourceNode>(); // Keep track of active audio sources

const AttendeeVoiceAssistant: React.FC = () => {
  const [isLiveSessionActive, setIsLiveSessionActive] = useState<boolean>(false);
  const [status, setStatus] = useState<string>('Inactivo');
  const [conversationHistory, setConversationHistory] = useState<Array<{ sender: 'user' | 'ai', text: string }>>([]);
  const [currentInputTranscription, setCurrentInputTranscription] = useState<string>('');
  const [currentOutputTranscription, setCurrentOutputTranscription] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  // Corrected typo: changed 'организм' to 'null'
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);

  const resetAudioPlayback = useCallback(() => {
    for (const source of outputAudioSources.values()) {
      source.stop();
    }
    outputAudioSources.clear();
    nextStartTime = 0;
  }, []);

  const handleLiveMessage = useCallback(async (message: LiveServerMessage) => {
    // Process audio output from the model
    const base64EncodedAudioString = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
    if (base64EncodedAudioString && outputAudioContext) {
      nextStartTime = Math.max(nextStartTime, outputAudioContext.currentTime);
      try {
        const audioBuffer = await decodeAudioData(
          decode(base64EncodedAudioString),
          outputAudioContext,
          24000, // Fixed sample rate for output
          1,
        );
        const source = outputAudioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(outputAudioContext.destination);
        source.addEventListener('ended', () => {
          outputAudioSources.delete(source);
        });

        source.start(nextStartTime);
        nextStartTime = nextStartTime + audioBuffer.duration;
        outputAudioSources.add(source);
      } catch (audioErr) {
        console.error('Error decoding or playing audio:', audioErr);
        setError('Error al reproducir el audio del asistente.');
      }
    }

    // Process transcriptions
    if (message.serverContent?.outputTranscription) {
      setCurrentOutputTranscription((prev) => prev + (message.serverContent?.outputTranscription?.text || ''));
    }
    if (message.serverContent?.inputTranscription) {
      setCurrentInputTranscription((prev) => prev + (message.serverContent?.inputTranscription?.text || ''));
    }
    if (message.serverContent?.turnComplete) {
      setConversationHistory((prev) => [
        ...prev,
        { sender: 'user', text: currentInputTranscription },
        { sender: 'ai', text: currentOutputTranscription },
      ]);
      setCurrentInputTranscription('');
      setCurrentOutputTranscription('');
    }
    if (message.serverContent?.interrupted) {
      console.log("Model interrupted its turn.");
      resetAudioPlayback();
    }

  }, [currentInputTranscription, currentOutputTranscription, resetAudioPlayback]);


  const startLiveSession = useCallback(async () => {
    setError(null);
    setStatus('Iniciando sesión...');
    setConversationHistory([]);
    setCurrentInputTranscription('');
    setCurrentInputTranscription('');
    resetAudioPlayback();
    setLoading(true);

    if (!inputAudioContext || !outputAudioContext) {
      setError('AudioContext no disponible en este navegador.');
      setStatus('Error');
      setLoading(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const ai = await getGeminiClient();
      if (!ai) {
        setError('API Key no configurada o AI Studio no disponible.');
        setStatus('Error');
        setLoading(false);
        return;
      }

      sessionPromiseRef.current = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            setStatus('Conectado. Puedes hablar ahora.');
            setIsLiveSessionActive(true);
            setLoading(false);

            const source = inputAudioContext.createMediaStreamSource(stream);
            const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1); // 4096 buffer size, 1 input channel, 1 output channel

            scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
              const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
              const pcmBlob = createPcmBlob(inputData, 16000); // Microphone sample rate

              sessionPromiseRef.current?.then((session) => {
                if (isLiveSessionActive) { // Ensure session is still active
                  session.sendRealtimeInput({ media: pcmBlob });
                }
              }).catch((err) => {
                console.error("Error sending realtime input:", err);
                setError("Error al enviar audio al asistente.");
                stopLiveSession();
              });
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputAudioContext.destination); // Required to keep the scriptProcessor alive
            scriptProcessorRef.current = scriptProcessor;
          },
          onmessage: handleLiveMessage,
          onerror: (e: ErrorEvent) => {
            console.error('Live API Error:', e.error);
            setError(`Error de conexión con el asistente: ${e.error.message || e.error}`);
            setStatus('Error');
            setLoading(false);
            stopLiveSession();
          },
          onclose: (e: CloseEvent) => {
            console.debug('Live API Closed:', e);
            setStatus('Sesión terminada.');
            setLoading(false);
            stopLiveSession();
          },
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }, // Use 'Zephyr' for a natural voice
          },
          systemInstruction: 'Eres un asistente de voz amable y servicial para un congreso de abogados. Proporciona información sobre la agenda, ubicaciones, ponentes, y otros detalles del evento. Si no conoces la respuesta, indica que no tienes esa información.',
          inputAudioTranscription: {}, // Enable transcription for user input audio.
          outputAudioTranscription: {}, // Enable transcription for model output audio.
        },
      });

    } catch (err: any) {
      console.error('Error al iniciar la sesión Live API:', err);
      setError(`No se pudo iniciar el asistente de voz: ${err.message || err.toString()}. Asegúrate de que el micrófono está disponible.`);
      setStatus('Error');
      setLoading(false);
      stopLiveSession();
    }
  }, [handleLiveMessage, isLiveSessionActive, resetAudioPlayback, inputAudioContext, outputAudioContext]);

  const stopLiveSession = useCallback(() => {
    setIsLiveSessionActive(false);
    setStatus('Deteniendo sesión...');
    setLoading(true);

    sessionPromiseRef.current?.then((session) => {
      session.close();
    }).catch(err => {
      console.error("Error closing session:", err);
    }).finally(() => {
      setLoading(false);
      setStatus('Inactivo');
    });
    sessionPromiseRef.current = null;

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (scriptProcessorRef.current) {
      scriptProcessorRef.current.disconnect();
      scriptProcessorRef.current = null;
    }
    resetAudioPlayback();
  }, [resetAudioPlayback]);

  useEffect(() => {
    return () => {
      // Cleanup on component unmount
      if (isLiveSessionActive) {
        stopLiveSession();
      }
    };
  }, [isLiveSessionActive, stopLiveSession]);

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-primary-brand dark:text-white mb-4">Asistente de Voz del Evento</h2>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center"><Mic className="mr-2 h-6 w-6" /> Habla con el Asistente</CardTitle>
          <CardDescription>Obtén información del congreso en tiempo real con tu voz.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex space-x-4 justify-center">
            <Button
              onClick={startLiveSession}
              disabled={isLiveSessionActive || loading}
              variant="default"
              className="min-w-[150px]"
            >
              <Mic className="mr-2 h-4 w-4" />
              {isLiveSessionActive ? 'Iniciado' : 'Iniciar Asistente'}
            </Button>
            <Button
              onClick={stopLiveSession}
              disabled={!isLiveSessionActive || loading}
              variant="destructive"
              className="min-w-[150px]"
            >
              <StopCircle className="mr-2 h-4 w-4" />
              Detener Asistente
            </Button>
          </div>
          <p className="text-center text-sm font-medium text-gray-700 dark:text-gray-300">Estado: {status}</p>
          {loading && <LoadingSpinner />}
        </CardContent>
      </Card>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 dark:bg-red-800 dark:border-red-600 dark:text-red-200 px-4 py-3 rounded relative" role="alert">
          <p>{error}</p>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center"><MessageSquare className="mr-2 h-6 w-6" /> Transcripción de Conversación</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-md min-h-[200px] max-h-[400px] overflow-y-auto">
            {conversationHistory.map((msg, index) => (
              <p key={index} className={msg.sender === 'user' ? 'text-primary-brand dark:text-blue-300 font-semibold' : 'text-gray-800 dark:text-gray-200'}>
                <strong>{msg.sender === 'user' ? 'Tú: ' : 'AI: '}</strong> {msg.text}
              </p>
            ))}
            {currentInputTranscription && (
              <p className="text-primary-brand dark:text-blue-400 italic">
                <strong>Tú (grabando):</strong> {currentInputTranscription}
              </p>
            )}
            {currentOutputTranscription && (
              <p className="text-gray-600 dark:text-gray-300 italic">
                <strong>AI (hablando):</strong> {currentOutputTranscription}
              </p>
            )}
            {!(conversationHistory.length || currentInputTranscription || currentOutputTranscription) && (
              <p className="text-gray-500 dark:text-gray-400">La conversación aparecerá aquí...</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AttendeeVoiceAssistant;