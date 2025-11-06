/**
 * chat.js
 * Handles the logic for the AI chat feature.
 */
import * as utils from '../utils.js';
import { callAI } from '../api.js';
import { state } from '../state.js';
import { updateModelChip } from '../core/ui.js';

export async function handleAskChat() {
    const input = utils.$('#chatInput');
    const output = utils.$('#chatOut');
    const question = input.value.trim();

    if (!question) return;

    output.innerHTML = '<div class="spinner"></div>';
    input.disabled = true;
    utils.$('#askChat').disabled = true;

    const response = await callAI(question, state.userSettings, updateModelChip);
    
    output.textContent = response;
    input.disabled = false;
    utils.$('#askChat').disabled = false;
}

export function handleClearChat() {
    utils.$('#chatInput').value = '';
    utils.$('#chatOut').textContent = '';
}
