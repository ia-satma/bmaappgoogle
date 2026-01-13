// This file handles the initialization of the GoogleGenAI client for both client and server components.

import { GoogleGenAI } from "@google/genai";

/**
 * Initializes a new GoogleGenAI instance.
 * @param checkApiKeySelection If true, checks and prompts for API key selection via window.aistudio for paid models.
 *                             This is only relevant in client-side contexts where window.aistudio exists.
 * @returns A new GoogleGenAI instance.
 */
export async function getGeminiClient(checkApiKeySelection: boolean = false): Promise<GoogleGenAI | null> {
  // Check for client-side context for window.aistudio
  if (typeof window !== 'undefined' && window.aistudio && checkApiKeySelection) {
    try {
      const hasKey = await window.aistudio.hasSelectedApiKey();
      if (!hasKey) {
        await window.aistudio.openSelectKey();
        // Assume selection was successful and proceed.
        // The API_KEY environment variable will be updated automatically.
      }
    } catch (error: any) {
      // If the user cancels the API key selection, or there's an error.
      // This is crucial for models requiring billing-enabled keys (e.g., image generation).
      if (error.message && error.message.includes("Requested entity was not found.")) {
        console.error("AI Studio API key selection failed or cancelled. Ensure a valid, billable key is selected.");
        // Propagate error or return null to indicate failure
        return null;
      }
      console.error("Error during AI Studio API key selection process:", error);
      return null;
    }
  }

  // Use process.env.NEXT_PUBLIC_API_KEY for client-side (prefixed NEXT_PUBLIC_)
  // For server-side (API routes), process.env.API_KEY would be used, but this utility is client-side.
  const apiKey = process.env.NEXT_PUBLIC_API_KEY;

  if (!apiKey) {
    console.error("Google Gemini API Key is not configured. Please set NEXT_PUBLIC_API_KEY in your .env.local file.");
    return null;
  }

  try {
    return new GoogleGenAI({ apiKey: apiKey });
  } catch (error) {
    console.error("Error initializing GoogleGenAI client:", error);
    return null;
  }
}