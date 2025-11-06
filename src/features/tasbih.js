/**
 * tasbih.js
 * Handles the Tasbih Counter feature.
 */
import * as utils from '../utils.js';
import { db, doc, getDoc, setDoc } from '../config/firebase.js';
import { state, setState } from '../state.js';
import { translations } from '../config/constants.js';

export function updateTasbih() {
    utils.$('#tasbihCount').textContent = state.tasbih;
    utils.$('#tasbihFsDisplay').textContent = state.tasbih;
    if (state.currentUser) {
        saveCurrentTasbihDebounced();
    } else {
        utils.storage.set('tasbihCurrent', state.tasbih);
    }
}

export function handleTasbihTap() {
    setState('tasbih', state.tasbih + 1);
    updateTasbih();
}

export function handleTasbihReset() {
    setState('tasbih', 0);
    updateTasbih();
}

function saveCurrentTasbihDebounced() {
    if (!state.currentUser) return;
    clearTimeout(state.tasbihSaveTimeout);
    const newTimeout = setTimeout(async () => {
        const userDocRef = doc(db, "users", state.currentUser.uid);
        await setDoc(userDocRef, { tasbihCurrent: state.tasbih }, { merge: true });
    }, 1500);
    setState('tasbihSaveTimeout', newTimeout);
}

export function renderSaved(savedCounters = []) {
    const lang = utils.storage.get('appLang', 'en');
    utils.$('#tasbihSaved').innerHTML = savedCounters.map((s, i) => `<div class="flex"><span class="kbd">${s.name}</span><span>${s.count}</span><button class="btn" data-load="${i}">${translations[lang]?.load || 'Load'}</button><button class="btn danger" data-del="${i}">X</button></div>`).join('') || (translations[lang]?.noSavedCounters || 'No saved counters.');
    document.querySelectorAll('[data-load]').forEach(b => b.onclick = () => {
        setState('tasbih', savedCounters[+b.dataset.load].count);
        updateTasbih();
    });
    document.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
        const currentCounters = [...savedCounters];
        currentCounters.splice(+b.dataset.del, 1);
        await saveTasbihCounters(currentCounters);
        renderSaved(currentCounters);
    });
}

async function saveTasbihCounters(counters) {
    if (state.currentUser) {
        const userDocRef = doc(db, "users", state.currentUser.uid);
        await setDoc(userDocRef, { tasbihSaved: counters }, { merge: true });
    } else {
        utils.storage.set('tasbihSaved', counters);
    }
}

export async function saveTasbihCounter() {
    const name = utils.$('#tasbihName').value.trim() || 'Counter';
    let currentCounters = [];
    if (state.currentUser) {
        const userDocRef = doc(db, "users", state.currentUser.uid);
        const docSnap = await getDoc(userDocRef);
        if (docSnap.exists()) {
            currentCounters = docSnap.data().tasbihSaved || [];
        }
    } else {
        currentCounters = utils.storage.get('tasbihSaved', []);
    }
    currentCounters.push({ name: name, count: state.tasbih });
    await saveTasbihCounters(currentCounters);
    renderSaved(currentCounters);
}
