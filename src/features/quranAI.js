/**
 * quranAI.js
 * Handles all AI-related logic for the Quran section.
 */
import * as api from '../api.js';
import { state } from '../state.js';
import { updateModelChip } from '../core/ui.js';

export async function explainAyah({ arabicText, englishText, container }) {
    if (container.style.display === 'block' && container.textContent.length > 0) {
        container.style.display = 'none';
        return;
    }

    container.style.display = 'block';
    container.textContent = 'Thinking...';

    const prompt = `Provide a concise explanation for the following Quranic ayah. First, state the main theme or message, then briefly elaborate on its context and meaning.\n\nArabic: "${arabicText}"\n\nTranslation: "${englishText}"`;
    
    try {
        const explanation = await api.callAI(prompt, state.userSettings, updateModelChip);
        container.textContent = explanation;
    } catch (error) {
        container.textContent = `[Error] Failed to get explanation: ${error.message}`;
    }
}

export async function explainSurah(surahData, container) {
    if (container.style.display === 'block' && container.textContent.length > 0) {
        container.style.display = 'none';
        return;
    }
    
    container.style.display = 'block';
    container.textContent = 'Thinking...';

    const surahName = surahData.editions[0].englishName;
    const fullText = surahData.editions[1].ayahs.map(ayah => `(${ayah.numberInSurah}) ${ayah.text}`).join(' ');

    const prompt = `Provide a summary for Surah ${surahName}. Cover the following points:\n1. The central theme or message of the Surah.\n2. Key topics or stories mentioned.\n3. The historical context or reason for its revelation (if known).\n\nFull Surah Text (for context): "${fullText.substring(0, 3000)}..."`;

    try {
        const explanation = await api.callAI(prompt, state.userSettings, updateModelChip);
        container.textContent = explanation;
    } catch (error) {
        container.textContent = `[Error] Failed to get explanation: ${error.message}`;
    }
}
