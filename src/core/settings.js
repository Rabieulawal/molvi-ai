/**
 * settings.js
 * Manages the settings modal, including AI provider/model selection and saving preferences.
 */
import * as utils from '../utils.js';
import { db, doc, setDoc } from '../config/firebase.js';
import { AI_PROVIDERS, translations } from '../config/constants.js';
import { state, setState } from '../state.js';
import { setLanguage, updateModelChip } from './ui.js';

const providerSelect = utils.$('#apiProviderSelect');
const modelSelect = utils.$('#apiModelSelect');

export function populateProviders() {
    providerSelect.innerHTML = Object.keys(AI_PROVIDERS).map(key => `<option value="${key}">${AI_PROVIDERS[key].name}</option>`).join('');
}

export function populateModels(providerKey) {
    const provider = AI_PROVIDERS[providerKey];
    if (provider) {
        modelSelect.innerHTML = provider.models.map(model => `<option value="${model}">${model}</option>`).join('');
    }
}

providerSelect.onchange = () => populateModels(providerSelect.value);

export function openSettingsModal() {
    utils.$('#apiKeyInput').value = state.userSettings.apiKey || '';
    providerSelect.value = state.userSettings.provider || 'gemini';
    populateModels(providerSelect.value);
    modelSelect.value = state.userSettings.model || 'gemini-1.5-flash-latest';
    utils.$('#languageSelect').value = utils.storage.get('appLang', 'en');
    utils.$('#accentColorSelect').value = utils.storage.get('appAccent', '#006a4e');
    utils.$('#settingsModal').classList.add('show');
}

export async function saveSettings() {
    const newSettings = {
        provider: providerSelect.value,
        model: modelSelect.value,
        apiKey: utils.$('#apiKeyInput').value.trim()
    };
    setState('userSettings', newSettings);

    if (state.currentUser) {
        const userDocRef = doc(db, "users", state.currentUser.uid);
        await setDoc(userDocRef, { settings: newSettings }, { merge: true });
    } else {
        utils.showAlert("Login to save settings to the cloud.", "warning");
    }

    setLanguage(utils.$('#languageSelect').value);
    utils.applyAccentColor(utils.$('#accentColorSelect').value);
    utils.$('#settingsModal').classList.remove('show');
    utils.showAlert(translations[utils.storage.get('appLang', 'en')]?.settingsSaved || 'Settings saved.');
    updateModelChip();
}
