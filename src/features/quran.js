/**
 * quran.js
 * Handles the new, premium Quran section.
 */
import * as utils from '../utils.js';
import * as api from '../api.js';
import { explainAyah, explainSurah } from './quranAI.js';
import { translations } from '../config/constants.js';

const quranSection = utils.$('#quran');
const listView = utils.$('#quran-list-view');
const detailView = utils.$('#quran-detail-view');
const listContainer = utils.$('#quran-list-container');
const searchInput = utils.$('#quran-search');
const backBtn = utils.$('#quran-back-btn');
const loader = utils.$('#quran-loader');
const detailTitle = utils.$('#quran-detail-title');
const detailSubtitle = utils.$('#quran-detail-subtitle');
const ayahContainer = utils.$('#quran-ayah-container');
const reciteSurahBtn = utils.$('#quran-recite-surah-btn');
const explainSurahBtn = utils.$('#quran-explain-surah-btn');
const surahExplanationContainer = utils.$('#quran-surah-explanation');
const audioPlayer = utils.$('#quran-audio-player');

let allSurahs = [];
let currentSurahData = null;
let currentlyPlayingBtn = null;

function showLoader(show) {
    loader.style.display = show ? 'flex' : 'none';
}

function switchView(viewToShow) {
    listView.style.display = viewToShow === 'list' ? 'block' : 'none';
    detailView.style.display = viewToShow === 'detail' ? 'block' : 'none';
}

function renderSurahList(surahsToRender) {
    listContainer.innerHTML = surahsToRender.map(surah => `
        <div class="quran-surah-card" data-surah-number="${surah.number}">
            <div class="quran-surah-number">${surah.number}</div>
            <div class="quran-surah-names">
                <div class="arabic">${surah.name}</div>
                <div class="english">${surah.englishName}</div>
            </div>
            <div class="quran-surah-info">${surah.numberOfAyahs} Ayahs</div>
        </div>
    `).join('');
}

async function showSurahDetail(surahNumber) {
    switchView('detail');
    showLoader(true);
    ayahContainer.innerHTML = '';
    surahExplanationContainer.style.display = 'none';
    surahExplanationContainer.innerHTML = '';

    try {
        const data = await api.fetchFullSurah(surahNumber);
        currentSurahData = data; // Store for AI functions
        const surahInfo = allSurahs.find(s => s.number === surahNumber);
        
        detailTitle.textContent = surahInfo.name;
        detailSubtitle.textContent = `${surahInfo.englishName} • ${surahInfo.numberOfAyahs} Ayahs`;

        let ayahsHtml = '';
        // Add Bismillah for all Surahs except 1 (Al-Fatiha, which has it) and 9 (At-Tawbah)
        if (surahNumber !== 1 && surahNumber !== 9) {
            ayahsHtml += `<div class="bismillah">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>`;
        }

        const arabicAyahs = data.editions[0].ayahs;
        const englishAyahs = data.editions[1].ayahs;
        const audioAyahs = data.editions[2].ayahs;

        const lang = utils.storage.get('appLang', 'en');
        const trans = translations[lang] || translations.en;
        const playText = trans.quranPlayAyah;
        const explainText = trans.quranExplainAyah;

        for (let i = 0; i < arabicAyahs.length; i++) {
            ayahsHtml += `
                <div class="quran-ayah-card" id="ayah-${i+1}">
                    <div class="quran-ayah-header">
                        <span class="quran-ayah-number">${surahNumber}:${arabicAyahs[i].numberInSurah}</span>
                        <div class="quran-ayah-actions">
                            <button class="btn btn-play-ayah" data-audio-src="${audioAyahs[i].audio}">${playText}</button>
                            <button class="btn btn-explain-ayah" data-ayah-index="${i}">${explainText}</button>
                        </div>
                    </div>
                    <p class="quran-ayah-arabic">${arabicAyahs[i].text}</p>
                    <p class="quran-ayah-translation">${englishAyahs[i].text}</p>
                    <div class="quran-ayah-explanation" style="display: none;"></div>
                </div>
            `;
        }
        ayahContainer.innerHTML = ayahsHtml;

    } catch (error) {
        console.error("Error fetching Surah details:", error);
        ayahContainer.innerHTML = `<p style="color: var(--danger)">Failed to load Surah. Please try again.</p>`;
    } finally {
        showLoader(false);
    }
}

function handleAudioPlay(btn, audioSrc) {
    const lang = utils.storage.get('appLang', 'en');
    const trans = translations[lang] || translations.en;

    if (currentlyPlayingBtn === btn) { // If clicking the same button
        if (audioPlayer.paused) {
            audioPlayer.play();
        } else {
            audioPlayer.pause();
        }
    } else { // Clicking a new button
        if (currentlyPlayingBtn) {
            currentlyPlayingBtn.textContent = currentlyPlayingBtn.id === 'quran-recite-surah-btn' ? trans.quranReciteSurah : trans.quranPlayAyah;
        }
        audioPlayer.src = audioSrc;
        audioPlayer.play();
        currentlyPlayingBtn = btn;
    }
}

export async function initQuran() {
    // Event Listeners
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const filteredSurahs = allSurahs.filter(surah => 
            surah.englishName.toLowerCase().includes(searchTerm) ||
            surah.name.toLowerCase().includes(searchTerm) ||
            String(surah.number).includes(searchTerm)
        );
        renderSurahList(filteredSurahs);
    });

    listContainer.addEventListener('click', (e) => {
        const card = e.target.closest('.quran-surah-card');
        if (card) {
            const surahNumber = parseInt(card.dataset.surahNumber, 10);
            showSurahDetail(surahNumber);
        }
    });

    backBtn.addEventListener('click', () => {
        switchView('list');
        currentSurahData = null;
        audioPlayer.pause();
        audioPlayer.src = '';
        if(currentlyPlayingBtn) {
            const lang = utils.storage.get('appLang', 'en');
            const trans = translations[lang] || translations.en;
            currentlyPlayingBtn.textContent = currentlyPlayingBtn.id === 'quran-recite-surah-btn' ? trans.quranReciteSurah : trans.quranPlayAyah;
            currentlyPlayingBtn = null;
        }
    });

    ayahContainer.addEventListener('click', e => {
        const playBtn = e.target.closest('.btn-play-ayah');
        if (playBtn) {
            handleAudioPlay(playBtn, playBtn.dataset.audioSrc);
            return;
        }

        const explainBtn = e.target.closest('.btn-explain-ayah');
        if (explainBtn) {
            const ayahIndex = parseInt(explainBtn.dataset.ayahIndex, 10);
            const arabicText = currentSurahData.editions[0].ayahs[ayahIndex].text;
            const englishText = currentSurahData.editions[1].ayahs[ayahIndex].text;
            const explanationContainer = explainBtn.closest('.quran-ayah-card').querySelector('.quran-ayah-explanation');
            explainAyah({ arabicText, englishText, container: explanationContainer });
        }
    });
    
    explainSurahBtn.addEventListener('click', () => {
        explainSurah(currentSurahData, surahExplanationContainer);
    });

    reciteSurahBtn.addEventListener('click', (e) => {
        const audioSrc = currentSurahData.editions[2].ayahs[0].audio.replace(/\d+$/, '1'); // HACK: get surah audio from first ayah url
        const fullSurahAudio = audioSrc.substring(0, audioSrc.lastIndexOf('/') + 1) + currentSurahData.number + '.mp3';
        handleAudioPlay(e.target, fullSurahAudio);
    });

    audioPlayer.onplay = () => {
        if (currentlyPlayingBtn) currentlyPlayingBtn.textContent = '⏸️ Pause';
    };
    audioPlayer.onpause = () => {
        if (currentlyPlayingBtn) {
            const lang = utils.storage.get('appLang', 'en');
            const trans = translations[lang] || translations.en;
            currentlyPlayingBtn.textContent = currentlyPlayingBtn.id === 'quran-recite-surah-btn' ? trans.quranReciteSurah : trans.quranPlayAyah;
        }
    };
    audioPlayer.onended = () => {
        if (currentlyPlayingBtn) {
            const lang = utils.storage.get('appLang', 'en');
            const trans = translations[lang] || translations.en;
            currentlyPlayingBtn.textContent = currentlyPlayingBtn.id === 'quran-recite-surah-btn' ? trans.quranReciteSurah : trans.quranPlayAyah;
            currentlyPlayingBtn = null;
        }
    };

    // Initial Load
    showLoader(true);
    try {
        const cachedSurahs = utils.storage.get('allSurahs');
        if (cachedSurahs) {
            allSurahs = cachedSurahs;
        } else {
            allSurahs = await api.fetchSurahList();
            utils.storage.set('allSurahs', allSurahs);
        }
        renderSurahList(allSurahs);
    } catch (error) {
        console.error("Failed to load Surah list:", error);
        listContainer.innerHTML = `<p style="color: var(--danger)">Failed to load Surah list. Please check your connection and try again.</p>`;
    } finally {
        showLoader(false);
    }
}
