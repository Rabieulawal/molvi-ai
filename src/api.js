/**
 * api.js
 * Handles all API communication, both with the backend and external services.
 */
import { storage } from './utils.js';

// --- ✨ AI Fallback Configuration ---
const GEMINI_FALLBACK_ORDER = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash', 'gemini-2.0-flash-lite'];
const failedModels = new Map(); // Tracks models that hit rate limits
const MODEL_BLOCK_DURATION_MS = 60 * 1000; // 60 seconds

// --- 래 Backend Communication ---
const API_BASE_URL = window.location.origin;

async function callBackendAI(provider, model, prompt, systemPrompt, userApiKey = '') {
  try {
    if (!provider || !model || !prompt || !systemPrompt) throw new Error('Missing required parameters');
    const response = await fetch(`${API_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider, model, prompt, systemPrompt, userApiKey })
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Request failed' }));
      const errorMsg = errorData.error || `Request failed with status ${response.status}`;
      const error = new Error(errorMsg);
      if (errorData.isRateLimit) error.isRateLimit = true;
      throw error;
    }
    const data = await response.json();
    if (!data.text) throw new Error('No response text received from AI');
    return data.text;
  } catch (error) {
    throw error;
  }
}

export async function getProviders() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/providers`);
    if (!response.ok) throw new Error('Failed to fetch providers');
    return await response.json();
  } catch (error) {
    console.error('Error fetching providers:', error);
    return {}; // Return empty on failure
  }
}

// --- 래 AI Call Wrapper (with Fallback Logic) ---
export async function callAI(prompt, userSettings, updateModelChipCallback) {
    const providerKey = userSettings.provider || 'gemini';
    const customKey = userSettings.apiKey || '';
    const sysPrompt = `You are an Islamic chatbot named Molvi AI. Provide concise, clear answers based on authentic Islamic sources. Avoid symbols and excessive formatting. Answer in this language: ${storage.get('appLang', 'en')}.`;

    // If not Gemini or if a custom key is provided, use the simple, non-fallback method
    if (providerKey !== 'gemini' || customKey) {
        const model = userSettings.model;
        console.log(`Using standard call for ${providerKey} with model ${model}`);
        updateModelChipCallback(model, true);
        try {
            const response = await callBackendAI(providerKey, model, prompt, sysPrompt, customKey);
            updateModelChipCallback(model, false);
            return response.replace(/[\*`_>#~]/g, '');
        } catch (error) {
            console.error('AI Error:', error);
            updateModelChipCallback(model, false);
            return `[AI Error] ${error.message || 'Request failed'}`;
        }
    }

    // --- ✨ Gemini Fallback Logic ---
    const tryNextModel = async (attemptedModels = []) => {
        // Find the next available model in the fallback order
        const nextModel = GEMINI_FALLBACK_ORDER.find(m => {
            const isAttempted = attemptedModels.includes(m);
            const isBlocked = failedModels.has(m) && Date.now() < failedModels.get(m);
            return !isAttempted && !isBlocked;
        });

        if (!nextModel) {
            console.error("All Gemini models are currently rate-limited or have failed.");
            return "[AI Error] All models at capacity. Please try again in 1 minute.";
        }

        console.log(`%c[Fallback] Attempting model: ${nextModel}`, 'color: #38bdf8');
        updateModelChipCallback('FALLBACK', true, nextModel); // Show "Retrying..." state

        try {
            const response = await callBackendAI(providerKey, nextModel, prompt, sysPrompt, customKey);
            console.log(`%c[Fallback] Success with model: ${nextModel}`, 'color: #10b981');
            updateModelChipCallback(nextModel, false);
            return response.replace(/[\*`_>#~]/g, '');
        } catch (error) {
            if (error.isRateLimit) {
                console.warn(`%c[Fallback] Rate limit hit for ${nextModel}. Blocking for 60s.`, 'color: #f59e0b');
                failedModels.set(nextModel, Date.now() + MODEL_BLOCK_DURATION_MS);
                return await tryNextModel([...attemptedModels, nextModel]);
            } else {
                console.error(`[Fallback] Non-rate-limit error with ${nextModel}:`, error);
                updateModelChipCallback(nextModel, false);
                return `[AI Error] ${error.message || 'Request failed'}`;
            }
        }
    };

    return await tryNextModel();
}


// --- 래 External API Fetchers ---

export async function fetchSurahList() {
    const res = await fetch('https://api.alquran.cloud/v1/surah');
    if (!res.ok) throw new Error('Failed to fetch Surah list.');
    const json = await res.json();
    return json.data;
}

export async function fetchFullSurah(surahNumber) {
    const res = await fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,en.asad,ar.alafasy`);
    if (!res.ok) throw new Error(`Failed to fetch Surah ${surahNumber}.`);
    const json = await res.json();
    return { number: surahNumber, editions: json.data };
}

export async function fetchHadithBooks() {
    const res = await fetch('https://api.hadith.gading.dev/books'); 
    if (!res.ok) throw new Error('Failed to fetch Hadith books.');
    const books = await res.json(); 
    return books.data;
}

export async function fetchHadithData(bookId, hadithNumber) {
    const res = await fetch(`https://api.hadith.gading.dev/books/${bookId}/${hadithNumber}`); 
    if (!res.ok) throw new Error('Hadith not found.'); 
    const { data } = await res.json(); 
    return data;
}

export async function fetchPrayerData(city, country, method, date) {
    const res = await fetch(`https://api.aladhan.com/v1/timingsByCity/${date}?city=${city}&country=${country}&method=${method}`);
    if (!res.ok) throw new Error('Failed to fetch prayer times.');
    const { data } = await res.json();
    return data;
}

export async function fetchQiblaData(latitude, longitude) {
    const qiblaRes = await fetch(`https://api.aladhan.com/v1/qibla/${latitude}/${longitude}`); 
    if (!qiblaRes.ok) throw new Error('Qibla API request failed.'); 
    const { data } = await qiblaRes.json();
    return data;
}

export async function fetchFiqhData() {
    const res = await fetch('/api/fiqhs');
    if (!res.ok) throw new Error('Failed to fetch Fiqh data from server.');
    return await res.json();
}

export async function fetchDuaData() {
    const res = await fetch('/api/duas');
    if (!res.ok) throw new Error('Failed to fetch Dua data from server.');
    return await res.json();
}
