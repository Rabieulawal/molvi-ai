/**
 * hadith.js
 * Handles the Hadith Search feature.
 */
import * as utils from '../utils.js';
import * as api from '../api.js';
import { state } from '../state.js';
import { updateModelChip } from '../core/ui.js';

export async function populateHadithBooks() {
    try {
        const books = await api.fetchHadithBooks();
        utils.$('#hadithBook').innerHTML = books.map(b => `<option value="${b.id}">${b.name} (${b.available})</option>`).join('');
    } catch (e) {
        utils.showAlert(e.message);
    }
}

export async function fetchAndDisplayHadith() {
    const b = utils.$('#hadithBook').value, n = +utils.$('#hadithNumber').value;
    utils.$('#hadithOut').textContent = 'Loading…';
    utils.$('#hadithExplain').textContent = '';
    try {
        const data = await api.fetchHadithData(b, n);
        utils.$('#hadithOut').innerHTML = `<b>${data.name} #${data.contents.number}</b>\n\n${data.contents.arab}\n\n${data.contents.id}`;
    } catch (e) {
        utils.$('#hadithOut').textContent = `[Error] ${e.message}`;
    }
}

export async function handleExplainHadith() {
    const text = utils.$('#hadithOut').textContent.trim();
    if (text && !text.startsWith('[')) {
        utils.$('#hadithExplain').textContent = 'Thinking…';
        utils.$('#hadithExplain').textContent = await api.geminiExplain('hadith', text, state.userSettings, updateModelChip);
    }
}
