import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Re-export audio utilities for consistency, although they are mostly frontend-specific.
// In a full-stack Next.js app, these might be moved if audio processing were server-side.
export { decode, decodeAudioData, encode, createPcmBlob, blobToBase64 } from '../utils/audioUtils';