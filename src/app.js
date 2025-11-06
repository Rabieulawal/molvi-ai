/**
 * app.js
 * Main application logic: initialization and event listener setup.
 */
import * as utils from './utils.js';
import * as api from './api.js';
import { auth, onAuthStateChanged, signOut } from './config/firebase.js';
import { state, setState } from './state.js';

// Core Modules
import { loadUserData, loadLocalData, handleLogin, handleGoogleLogin, handleSignup } from './core/auth.js';
import { openSettingsModal, saveSettings, populateProviders, populateModels } from './core/settings.js';
import { applyTheme, setLanguage, updateUIAfterLogin, updateUIAfterLogout } from './core/ui.js';

// Feature Modules
import { handleAskChat, handleClearChat } from './features/chat.js';
import { initQuran } from './features/quran.js';
import { populateHadithBooks, fetchAndDisplayHadith, handleExplainHadith } from './features/hadith.js';
import { fetchAndDisplayPrayerTimes, getQiblaDirection, drawCompass } from './features/prayer.js';
import { updateTasbih, saveTasbihCounter, handleTasbihTap, handleTasbihReset } from './features/tasbih.js';
import { calculateZakat, checkHalal } from './features/tools.js';
import { loadKidsContent, startQuiz, resetQuiz } from './features/kids.js';

function setupEventListeners() {
    // Navigation
    document.querySelectorAll('[data-goto]').forEach(b => b.addEventListener('click', () => utils.goto(b.dataset.goto)));
    document.body.addEventListener('click', e => { const link = e.target.closest('[data-goto-link]'); if (link) { e.preventDefault(); utils.goto(link.dataset.gotoLink); } });

    // Header Actions
    utils.$('#theme-toggle').onclick = () => { applyTheme(utils.docEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'); };
    utils.$('#btnSettings').onclick = openSettingsModal;
    utils.$('#btnLogout').onclick = () => signOut(auth);
    utils.$('#btnLogin').onclick = () => utils.$('#loginModal').classList.add('show');
    utils.$('#btnSignup').onclick = () => utils.$('#signupModal').classList.add('show');

    // Modals
    utils.$('#closeAlert').onclick = () => utils.$('#alertModal').classList.remove('show');
    utils.$('#closeSettings').onclick = () => utils.$('#settingsModal').classList.remove('show');
    utils.$('#saveSettings').onclick = saveSettings;
    utils.$('#closeLogin').onclick = () => utils.$('#loginModal').classList.remove('show');
    utils.$('#submitLogin').onclick = handleLogin;
    utils.$('#googleLoginBtn').onclick = handleGoogleLogin;
    utils.$('#closeSignup').onclick = () => utils.$('#signupModal').classList.remove('show');
    utils.$('#submitSignup').onclick = handleSignup;
    utils.$('#closeVideo').onclick = () => { utils.$('#videoModal').classList.remove('show'); utils.$('#youtubePlayer').src = ''; };

    // AI Chat
    utils.$('#askChat').onclick = handleAskChat;
    utils.$('#clearChat').onclick = handleClearChat;

    // Features
    utils.$('#btnFetchHadith').onclick = fetchAndDisplayHadith;
    utils.$('#btnExplainHadith').onclick = handleExplainHadith;
    utils.$('#btnFetchPrayer').onclick = fetchAndDisplayPrayerTimes;
    utils.$('#btnGetQibla').onclick = getQiblaDirection;
    utils.$('#btnCalcZakat').onclick = calculateZakat;
    utils.$('#btnCheckHalal').onclick = checkHalal;

    // Tasbih
    utils.$('#tasbihTap').onclick = handleTasbihTap;
    utils.$('#tasbihReset').onclick = handleTasbihReset;
    utils.$('#tasbihSave').onclick = saveTasbihCounter;
    utils.$('#tasbihFullscreenBtn').onclick = () => utils.$('#tasbih-fullscreen').classList.add('show');
    utils.$('#tasbihFsExit').onclick = () => utils.$('#tasbih-fullscreen').classList.remove('show');
    utils.$('#tasbihFsReset').onclick = handleTasbihReset;
    utils.$('#tasbihFsDisplay').onclick = handleTasbihTap;

    // Kids Corner
    utils.$('#btnStartQuiz').onclick = startQuiz;
    utils.$('#btnResetQuiz').onclick = resetQuiz;
    utils.$('#fiqhGuide').addEventListener('click', e => { const question = e.target.closest('.fiqh-q'); if (question) { question.parentElement.classList.toggle('open'); } });
    document.body.addEventListener('click', e => { const card = e.target.closest('.story-card'); if (card) { utils.$('#videoTitle').textContent = card.dataset.title; utils.$('#youtubePlayer').src = `https://www.youtube.com/embed/${card.dataset.videoId}?autoplay=1&rel=0`; utils.$('#videoModal').classList.add('show'); } });

    // Global
    document.addEventListener('keydown', (e) => { if (e.key === '.' && (e.ctrlKey || e.metaKey)) openSettingsModal(); });
}

export function init() {
    // Move original content into cards
    utils.$('#tasbih-content').appendChild(utils.$('#tasbih-original'));
    utils.$('#zakat-content').appendChild(utils.$('#zakat-original'));
    utils.$('#halal-content').appendChild(utils.$('#halal-original'));
    utils.$('#dates-content').appendChild(utils.$('#dates-original'));

    // Load saved settings
    applyTheme(utils.storage.get('appTheme', 'dark'));
    utils.applyAccentColor(utils.storage.get('appAccent', '#006a4e'));
    setLanguage(utils.storage.get('appLang', 'en'));

    // Populate dynamic content
    populateProviders();
    populateModels('gemini');
    populateHadithBooks();
    drawCompass();
    loadKidsContent();
    initQuran(); // Initialize the new Quran section

    // Setup event listeners
    setupEventListeners();

    // Initial data fetch
    fetchAndDisplayPrayerTimes();

    // Auth state observer
    onAuthStateChanged(auth, user => {
        if (user) {
            setState('currentUser', user);
            loadUserData(user);
        } else {
            setState('currentUser', null);
            setState('userSettings', { provider: 'gemini', model: 'gemini-1.5-flash-latest', apiKey: '' });
            loadLocalData();
        }
    });
}
