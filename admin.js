// --- Admin Panel Logic ---

const $ = s => document.querySelector(s);
const tokenKey = 'molvi-admin-token';

// --- DOM Elements ---
const loginSection = $('#loginSection');
const contentSection = $('#contentSection');
const loginForm = $('#loginForm');
const logoutBtn = $('#btnLogout');
const loginError = $('#loginError');

const fiqhList = $('#fiqhList');
const duaList = $('#duaList');
const btnAddFiqh = $('#btnAddFiqh');
const btnAddDua = $('#btnAddDua');

const modal = $('#formModal');
const modalTitle = $('#modalTitle');
const modalForm = $('#modalForm');
const btnCancel = $('#btnCancel');
const btnSave = $('#btnSave');
const formError = $('#formError');

// --- State ---
let currentEditing = { type: null, id: null };

// --- API Helper ---
const api = {
    async request(endpoint, method = 'GET', body = null) {
        const token = localStorage.getItem(tokenKey);
        const headers = { 'Content-Type': 'application/json' };
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const config = {
            method,
            headers,
            body: body ? JSON.stringify(body) : null
        };

        try {
            const response = await fetch(`/api${endpoint}`, config);
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `Request failed with status ${response.status}`);
            }
            if (response.status === 204 || response.headers.get('content-length') === '0') {
                return null; // No content
            }
            return response.json();
        } catch (error) {
            console.error(`API Error (${method} ${endpoint}):`, error);
            throw error;
        }
    },
    login: (username, password) => api.request('/admin/login', 'POST', { username, password }),
    getFiqhs: () => api.request('/fiqhs'),
    addFiqh: (data) => api.request('/fiqhs', 'POST', data),
    updateFiqh: (id, data) => api.request(`/fiqhs/${id}`, 'PUT', data),
    deleteFiqh: (id) => api.request(`/fiqhs/${id}`, 'DELETE'),
    getDuas: () => api.request('/duas'),
    addDua: (data) => api.request('/duas', 'POST', data),
    updateDua: (id, data) => api.request(`/duas/${id}`, 'PUT', data),
    deleteDua: (id) => api.request(`/duas/${id}`, 'DELETE'),
};

// --- Authentication ---
async function handleLogin(e) {
    e.preventDefault();
    loginError.textContent = '';
    const username = $('#username').value;
    const password = $('#password').value;

    try {
        const data = await api.login(username, password);
        if (data.token) {
            localStorage.setItem(tokenKey, data.token);
            showContentPanel();
        }
    } catch (error) {
        loginError.textContent = `Login failed: ${error.message}`;
    }
}

function handleLogout() {
    localStorage.removeItem(tokenKey);
    showLoginPanel();
}

function checkAuth() {
    const token = localStorage.getItem(tokenKey);
    if (token) {
        showContentPanel();
    } else {
        showLoginPanel();
    }
}

function showLoginPanel() {
    loginSection.classList.add('active');
    contentSection.classList.remove('active');
    contentSection.style.display = 'none';
    logoutBtn.style.display = 'none';
}

function showContentPanel() {
    loginSection.classList.remove('active');
    contentSection.classList.add('active');
    contentSection.style.display = 'block';
    logoutBtn.style.display = 'inline-block';
    loadAllContent();
}

// --- Content Rendering ---
async function loadAllContent() {
    loadFiqhs();
    loadDuas();
}

async function loadFiqhs() {
    try {
        const data = await api.getFiqhs();
        fiqhList.innerHTML = data.map(item => `
            <div class="content-item">
                <div class="info">
                    <h4>[${item.language.toUpperCase()}] ${item.topic}</h4>
                    <p>${item.question}</p>
                </div>
                <div class="actions">
                    <button class="btn" data-action="edit" data-type="fiqh" data-id="${item.id}">Edit</button>
                    <button class="btn danger" data-action="delete" data-type="fiqh" data-id="${item.id}">Delete</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        fiqhList.innerHTML = `<p class="error-message">Failed to load Fiqh data: ${error.message}</p>`;
    }
}

async function loadDuas() {
    try {
        const data = await api.getDuas();
        duaList.innerHTML = data.map(item => `
            <div class="content-item">
                <div class="info">
                    <h4>[${item.language.toUpperCase()}] ${item.title}</h4>
                    <p>${item.arabic}</p>
                </div>
                <div class="actions">
                    <button class="btn" data-action="edit" data-type="dua" data-id="${item.id}">Edit</button>
                    <button class="btn danger" data-action="delete" data-type="dua" data-id="${item.id}">Delete</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        duaList.innerHTML = `<p class="error-message">Failed to load Dua data: ${error.message}</p>`;
    }
}

// --- Modal & Form Handling ---
function openModal(type, data = {}) {
    currentEditing = { type, id: data.id || null };
    formError.textContent = '';

    if (type === 'fiqh') {
        modalTitle.textContent = data.id ? 'Edit Fiqh Item' : 'Add Fiqh Item';
        modalForm.innerHTML = `
            <div class="field"><label for="fiqh-topic">Topic</label><input id="fiqh-topic" value="${data.topic || ''}" required></div>
            <div class="field"><label for="fiqh-question">Question</label><textarea id="fiqh-question" required>${data.question || ''}</textarea></div>
            <div class="field"><label for="fiqh-answer">Answer</label><textarea id="fiqh-answer" required>${data.answer || ''}</textarea></div>
            <div class="field"><label for="fiqh-language">Language</label><select id="fiqh-language" required><option value="en">English</option><option value="ur">Urdu</option><option value="ar">Arabic</option></select></div>
        `;
        $('#fiqh-language').value = data.language || 'en';
    } else if (type === 'dua') {
        modalTitle.textContent = data.id ? 'Edit Dua' : 'Add Dua';
        modalForm.innerHTML = `
            <div class="field"><label for="dua-title">Title</label><input id="dua-title" value="${data.title || ''}" required></div>
            <div class="field"><label for="dua-arabic">Arabic</label><textarea id="dua-arabic" required>${data.arabic || ''}</textarea></div>
            <div class="field"><label for="dua-translit">Transliteration</label><textarea id="dua-translit" required>${data.transliteration || ''}</textarea></div>
            <div class="field"><label for="dua-translation">Translation</label><textarea id="dua-translation" required>${data.translation || ''}</textarea></div>
            <div class="field"><label for="dua-language">Language</label><select id="dua-language" required><option value="en">English</option><option value="ur">Urdu</option><option value="ar">Arabic</option></select></div>
        `;
        $('#dua-language').value = data.language || 'en';
    }
    modal.classList.add('show');
}

function closeModal() {
    modal.classList.remove('show');
    modalForm.innerHTML = '';
    currentEditing = { type: null, id: null };
}

async function handleSave() {
    formError.textContent = '';
    const { type, id } = currentEditing;
    let data, promise;

    try {
        if (type === 'fiqh') {
            data = {
                topic: $('#fiqh-topic').value,
                question: $('#fiqh-question').value,
                answer: $('#fiqh-answer').value,
                language: $('#fiqh-language').value,
            };
            promise = id ? api.updateFiqh(id, data) : api.addFiqh(data);
        } else if (type === 'dua') {
            data = {
                title: $('#dua-title').value,
                arabic: $('#dua-arabic').value,
                transliteration: $('#dua-translit').value,
                translation: $('#dua-translation').value,
                language: $('#dua-language').value,
            };
            promise = id ? api.updateDua(id, data) : api.addDua(data);
        }

        await promise;
        closeModal();
        loadAllContent();
    } catch (error) {
        formError.textContent = `Save failed: ${error.message}`;
    }
}

// --- Event Delegation for Edit/Delete ---
async function handleContentActions(e) {
    const target = e.target.closest('button[data-action]');
    if (!target) return;

    const { action, type, id } = target.dataset;

    if (action === 'delete') {
        if (confirm(`Are you sure you want to delete this ${type} item?`)) {
            try {
                if (type === 'fiqh') await api.deleteFiqh(id);
                if (type === 'dua') await api.deleteDua(id);
                loadAllContent();
            } catch (error) {
                alert(`Deletion failed: ${error.message}`);
            }
        }
    } else if (action === 'edit') {
        try {
            let data;
            if (type === 'fiqh') data = await api.getFiqhs().then(items => items.find(i => i.id === id));
            if (type === 'dua') data = await api.getDuas().then(items => items.find(i => i.id === id));
            if (data) openModal(type, data);
        } catch (error) {
            alert(`Failed to fetch item for editing: ${error.message}`);
        }
    }
}

// --- Event Listeners ---
document.addEventListener('DOMContentLoaded', checkAuth);
loginForm.addEventListener('submit', handleLogin);
logoutBtn.addEventListener('click', handleLogout);

btnAddFiqh.addEventListener('click', () => openModal('fiqh'));
btnAddDua.addEventListener('click', () => openModal('dua'));

btnSave.addEventListener('click', handleSave);
btnCancel.addEventListener('click', closeModal);

fiqhList.addEventListener('click', handleContentActions);
duaList.addEventListener('click', handleContentActions);
