/**
 * state.js
 * Manages the global, mutable state of the application.
 */
import { storage } from './utils.js';

/**
 * Loads and sanitizes user settings from storage.
 * This ensures that the model is always set to a valid, supported version,
 * correcting any outdated values stored in localStorage.
 * @returns {object} The sanitized user settings.
 */
function loadAndSanitizeUserSettings() {
    const settings = storage.get('userSettings', {});
    
    // If the stored model is the old unsupported one, or if no model is set,
    // default to 'gemini-2.5-flash' and persist the correction.
    if (!settings.model || settings.model.includes('1.5-flash')) {
        settings.model = 'gemini-2.5-flash';
        storage.set('userSettings', settings);
    }
    
    return settings;
}

export let state = {
    currentUser: null,
    userSettings: loadAndSanitizeUserSettings(),
    tasbih: 0,
    tasbihSaveTimeout: null,
    quizState: {
        questions: [],
        score: 0,
        currentQuestionIndex: 0,
        userAnswers: []
    }
};

export function setState(key, value) {
    if (key in state) {
        state[key] = value;
    } else {
        console.warn(`Attempted to set unknown state key: ${key}`);
    }
}

export function setQuizState(value) {
    state.quizState = { ...state.quizState, ...value };
}
