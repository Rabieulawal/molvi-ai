/**
 * utils.js
 * Contains shared helper functions for DOM manipulation, storage, and theming.
 */

export const $ = s => document.querySelector(s);

export const storage = {
  get(k, d=null){ try{return JSON.parse(localStorage.getItem(k)) ?? d}catch{return d} },
  set(k, v){ localStorage.setItem(k, JSON.stringify(v)); }
};

export const docEl = document.documentElement;

export function showAlert(msg, type = 'ok') {
    $('#alertMessage').textContent = msg;
    $('#alertModal').classList.add('show');
    $('#closeAlert').className = `btn ${type === 'danger' ? 'danger' : 'primary'}`;
}

export function applyTheme(theme) {
    docEl.setAttribute('data-theme', theme);
    $('#theme-toggle').textContent = theme === 'dark' ? '☀️' : '🌙';
    storage.set('appTheme', theme);
}

export function applyAccentColor(color) {
    docEl.style.setProperty('--accent', color);
    storage.set('appAccent', color);
}

export function todayDDMMYYYY(){
    const d = new Date();
    return `${String(d.getDate()).padStart(2,'0')}-${String(d.getMonth()+1).padStart(2,'0')}-${d.getFullYear()}`;
}

export function goto(id){
    document.querySelectorAll('section').forEach(s=>s.classList.remove('active'));
    $(`#${id}`)?.classList.add('active');
    document.querySelectorAll('.nav-btn').forEach(b=>b.classList.remove('active'));
    const navBtn = $(`[data-goto="${id}"]`);
    if (navBtn) navBtn.classList.add('active');
    window.scrollTo({top:0,behavior:'smooth'});
}

export function formatTime(seconds) {
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
}
