'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { getAttendeeById, updateAttendeeCheckIn } from '@/services/dataService'; // Use new data service
import { Attendee } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { Scan, CheckCircle, XCircle, User, AlertTriangle } from 'lucide-react';

const QR_SCANNER_ID = 'qr-reader';

// Define result types for clearer state management
type ScanResult = {
  status: 'success' | 'duplicate' | 'error' | 'none';
  message: string;
  attendee?: Attendee | null;
} | null;

const AdminScanner: React.FC = () => {
  const html5QrcodeScannerRef = useRef<Html5QrcodeScanner | null>(null);
  const [scanResult, setScanResult] = useState<ScanResult>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [cameraPermissionGranted, setCameraPermissionGranted] = useState<boolean>(false);

  // Check camera permission status
  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.mediaDevices) {
      navigator.mediaDevices.getUserMedia({ video: true })
        .then(() => setCameraPermissionGranted(true))
        .catch(() => setCameraPermissionGranted(false));
    } else {
      setCameraPermissionGranted(false);
    }
  }, []);

  const startScanner = useCallback(() => {
    if (!cameraPermissionGranted) {
      setScanResult({ status: 'error', message: 'Permiso de cámara denegado. Por favor, habilite la cámara en la configuración de su navegador.' });
      return;
    }

    if (html5QrcodeScannerRef.current) {
      html5QrcodeScannerRef.current.clear();
      html5QrcodeScannerRef.current = null;
    }

    const scanner = new Html5QrcodeScanner(
      QR_SCANNER_ID,
      {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        disableFlip: false, // Allows scanning inverted codes
      },
      false // verbose
    );

    const onScanSuccess = async (decodedText: string) => {
      // Pause scanner to process result
      scanner.pause();
      setScanResult(null); // Clear previous result

      try {
        const attendee = await getAttendeeById(decodedText);
        if (attendee) {
          if (attendee.isCheckedIn) {
            setScanResult({ status: 'duplicate', message: `El asistente ${attendee.name} (${attendee.email}) ya ha sido registrado.`, attendee });
          } else {
            const success = await updateAttendeeCheckIn(attendee.id, true);
            if (success) {
              setScanResult({ status: 'success', message: `¡Check-in exitoso para ${attendee.name} (${attendee.email})!`, attendee: { ...attendee, isCheckedIn: true } });
            } else {
              setScanResult({ status: 'error', message: `Error al registrar a ${attendee.name}.`, attendee });
            }
          }
        } else {
          setScanResult({ status: 'error', message: `QR Inválido: Asistente con ID '${decodedText}' no encontrado.` });
        }
      } catch (error) {
        console.error('Error during QR scan processing:', error);
        setScanResult({ status: 'error', message: 'Ocurrió un error al procesar el QR.' });
      } finally {
        // Resume scan after a short delay or user interaction
        setTimeout(() => scanner.resume(), 3000); // Resume scanning after 3 seconds
      }
    };

    const onScanFailure = (error: string) => {
      // console.warn(`QR Scan Failure: ${error}`); // Keep this silent to avoid spamming console
    };

    scanner.render(onScanSuccess, onScanFailure);
    html5QrcodeScannerRef.current = scanner;
    setIsScanning(true);
  }, [cameraPermissionGranted]);

  const stopScanner = useCallback(() => {
    if (html5QrcodeScannerRef.current) {
      html5QrcodeScannerRef.current.clear().then(() => {
        setIsScanning(false);
        setScanResult(null); // Clear result when stopping
      }).catch((err) => {
        console.error("Failed to clear html5QrcodeScanner", err);
        setIsScanning(false);
      });
    }
  }, []);

  useEffect(() => {
    // Attempt to start scanner if permission is granted and not already scanning
    if (cameraPermissionGranted && !isScanning) {
        startScanner();
    }
    return () => {
      stopScanner();
    };
  }, [cameraPermissionGranted, isScanning, startScanner, stopScanner]);

  const getResultClasses = (status: 'success' | 'duplicate' | 'error' | 'none') => {
    switch (status) {
      case 'success':
        return 'border-green-600 bg-green-100 dark:bg-green-800/30';
      case 'duplicate':
        return 'border-orange-600 bg-orange-100 dark:bg-orange-800/30';
      case 'error':
        return 'border-red-600 bg-red-100 dark:bg-red-800/30';
      default:
        return '';
    }
  };

  const getResultTitleClasses = (status: 'success' | 'duplicate' | 'error' | 'none') => {
    switch (status) {
      case 'success':
        return 'text-green-800 dark:text-green-300';
      case 'duplicate':
        return 'text-orange-800 dark:text-orange-300';
      case 'error':
        return 'text-red-800 dark:text-red-300';
      default:
        return '';
    }
  };

  const getResultIcon = (status: 'success' | 'duplicate' | 'error' | 'none') => {
    switch (status) {
      case 'success':
        return <CheckCircle className="mr-2 h-6 w-6" />;
      case 'duplicate':
        return <AlertTriangle className="mr-2 h-6 w-6" />;
      case 'error':
        return <XCircle className="mr-2 h-6 w-6" />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-primary-brand dark:text-white mb-4">Escáner de Entradas</h2>

      <Card className="p-4 sm:p-6">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Scan className="mr-2 h-6 w-6" /> Escanear QR
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center space-y-4">
          <div id={QR_SCANNER_ID} className="w-full max-w-sm border border-border-light dark:border-border-dark rounded-md overflow-hidden">
            {/* QR scanner will render here */}
          </div>
          {!cameraPermissionGranted && (
            <div className="text-red-500 text-center">
              Por favor, habilite el permiso de la cámara para usar el escáner QR.
            </div>
          )}
          <div className="flex space-x-4">
            <Button onClick={isScanning ? stopScanner : startScanner} variant={isScanning ? 'destructive' : 'default'}>
              {isScanning ? 'Detener Escáner' : 'Iniciar Escáner'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {scanResult && scanResult.status !== 'none' && (
        <Card className={`p-4 sm:p-6 transition-colors duration-300 ${getResultClasses(scanResult.status)}`}>
          <CardHeader>
            <CardTitle className={`flex items-center text-lg md:text-xl ${getResultTitleClasses(scanResult.status)}`}>
              {getResultIcon(scanResult.status)}
              {scanResult.status === 'success' && 'Acceso Concedido'}
              {scanResult.status === 'duplicate' && 'Asistente ya Registrado'}
              {scanResult.status === 'error' && 'QR Inválido / Error'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className={`text-base md:text-lg ${getResultTitleClasses(scanResult.status)}`}>
              {scanResult.message}
            </p>
            {scanResult.attendee && (
              <div className="flex items-center text-gray-700 dark:text-gray-200">
                <User className="mr-2 h-5 w-5" />
                <span>Asistente: {scanResult.attendee.name} (${scanResult.attendee.email}) - Ticket: ${scanResult.attendee.ticketType}</span>
              </div>
            )}
            {scanResult.attendee && scanResult.attendee.isCheckedIn && (
              <p className="text-gray-600 dark:text-gray-300 text-sm">Estado: Registrado</p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AdminScanner;