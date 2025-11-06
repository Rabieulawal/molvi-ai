/**
 * ui.js
 * Manages UI updates, including language switching and dynamic content.
 */
import * as utils from '../utils.js';
import { translations } from '../config/constants.js';
import { state } from '../state.js';

/**
 * Sets the application language, updates UI text, and saves the preference.
 * @param {string} lang - The language code (e.g., 'en', 'ur', 'ar').
 */
export function setLanguage(lang) {
    if (!translations[lang]) {
        console.warn(`Language "${lang}" not found. Defaulting to English.`);
        lang = 'en';
    }

    utils.storage.set('appLang', lang);
    const isRTL = lang === 'ur' || lang === 'ar';
    
    document.documentElement.lang = lang;
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';

    const trans = translations[lang] || translations.en;

    document.querySelectorAll('[data-lang-key]').forEach(el => {
        const key = el.dataset.langKey;
        if (trans[key]) {
            el.textContent = trans[key];
        }
    });

    document.querySelectorAll('[data-lang-key-placeholder]').forEach(el => {
        const key = el.dataset.langKeyPlaceholder;
        if (trans[key]) {
            el.placeholder = trans[key];
        }
    });
}

/**
 * Updates the model chip display based on current settings and AI state.
 * @param {string} model - The model name, or 'FALLBACK' for retry state.
 * @param {boolean} isThinking - Whether the AI is processing.
 * @param {string} [currentAttempt] - The model being attempted during fallback.
 */
export function updateModelChip(model, isThinking, currentAttempt = '') {
    const modelChip = utils.$('#model-chip');
    if (!modelChip) return;

    if (isThinking) {
        modelChip.classList.add('thinking');
        if (model === 'FALLBACK') {
            modelChip.innerHTML = `🔄 Retrying with ${currentAttempt}...`;
        } else {
            modelChip.innerHTML = `🤔 Thinking with ${model}...`;
        }
    } else {
        modelChip.classList.remove('thinking');
        const finalModel = model === 'FALLBACK' ? (state.userSettings.model || 'gemini-2.5-flash') : model;
        modelChip.textContent = `Model: ${finalModel}`;
    }
}


/**
 * Updates the UI to reflect a logged-in user state.
 * @param {string} displayName - The user's display name.
 */
export function updateUIAfterLogin(displayName) {
    utils.$('#user-profile-display').style.display = 'flex';
    utils.$('#guest-actions').style.display = 'none';
    utils.$('#user-name-display').textContent = displayName;
}

/**
 * Updates the UI to reflect a logged-out (guest) state.
 */
export function updateUIAfterLogout() {
    utils.$('#user-profile-display').style.display = 'none';
    utils.$('#guest-actions').style.display = 'flex';
    utils.$('#user-name-display').textContent = '';
}

/**
 * Applies the selected theme (dark/light) to the application.
 * @param {string} theme - The theme to apply ('dark' or 'light').
 */
export function applyTheme(theme) {
    utils.docEl.setAttribute('data-theme', theme);
    utils.storage.set('appTheme', theme);
    utils.$('#theme-toggle').textContent = theme === 'dark' ? '☀️' : '🌙';
}
