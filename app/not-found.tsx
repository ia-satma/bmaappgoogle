import Link from 'next/link';
import Button from '@/components/ui/Button';
import Navbar from '@/components/Navbar';

export default function NotFoundPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background-light dark:bg-background-dark">
      <Navbar appName="Error 404 - XX Congreso Nacional de la Abogacía" />
      <div className="flex-grow flex flex-col justify-center items-center text-center p-4">
        <h1 className="text-6xl font-bold text-primary-brand dark:text-white mb-4">404</h1>
        <p className="text-xl text-gray-700 dark:text-gray-300 mb-8">Página no encontrada</p>
        <Link href="/">
          <Button>Volver al Inicio</Button>
        </Link>
      </div>
    </div>
  );
}
