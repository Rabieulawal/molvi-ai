/**
 * auth.js
 * Handles user authentication, login, signup, and user data management.
 */
import * as utils from '../utils.js';
import { auth, db, doc, getDoc, setDoc, createUserWithEmailAndPassword, updateProfile, signInWithEmailAndPassword, signInWithPopup, googleProvider } from '../config/firebase.js';
import { state, setState } from '../state.js';
import { updateUIAfterLogin, updateUIAfterLogout } from './ui.js';
import { renderSaved, updateTasbih } from '../features/tasbih.js';

export async function loadUserData(user) {
    const userDocRef = doc(db, "users", user.uid);
    const docSnap = await getDoc(userDocRef);
    if (docSnap.exists()) {
        const data = docSnap.data();
        setState('userSettings', data.settings || { provider: 'gemini', model: 'gemini-1.5-flash-latest', apiKey: '' });
        renderSaved(data.tasbihSaved || []);
        setState('tasbih', data.tasbihCurrent || 0);
    } else {
        const localTasbihSaved = utils.storage.get('tasbihSaved', []);
        const localTasbihCurrent = utils.storage.get('tasbihCurrent', 0);
        const initialData = { displayName: user.displayName, email: user.email, tasbihSaved: localTasbihSaved, tasbihCurrent: localTasbihCurrent, settings: { provider: 'gemini', model: 'gemini-1.5-flash-latest', apiKey: '' } };
        await setDoc(userDocRef, initialData);
        setState('userSettings', initialData.settings);
        renderSaved(initialData.tasbihSaved);
        setState('tasbih', initialData.tasbihCurrent);
    }
    updateTasbih();
    updateUIAfterLogin(user.displayName || 'User');
}

export function loadLocalData() {
    renderSaved(utils.storage.get('tasbihSaved', []));
    setState('tasbih', utils.storage.get('tasbihCurrent', 0));
    updateTasbih();
    updateUIAfterLogout();
}

export async function handleSignup() {
    const name = utils.$('#signupName').value.trim();
    const email = utils.$('#signupEmail').value.trim();
    const password = utils.$('#signupPassword').value.trim();
    if (!name || !email || password.length < 6) {
        utils.showAlert('Please fill all fields. Password must be at least 6 characters.', 'danger');
        return;
    }
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: name });
        utils.showAlert('Account created successfully!');
        utils.$('#signupModal').classList.remove('show');
    } catch (error) {
        utils.showAlert(error.message, 'danger');
    }
}

export async function handleLogin() {
    const email = utils.$('#loginEmail').value.trim();
    const password = utils.$('#loginPassword').value.trim();
    if (!email || !password) {
        utils.showAlert('Please enter email and password.', 'danger');
        return;
    }
    try {
        await signInWithEmailAndPassword(auth, email, password);
        utils.$('#loginModal').classList.remove('show');
    } catch (error) {
        utils.showAlert(error.message, 'danger');
    }
}

export async function handleGoogleLogin() {
    try {
        await signInWithPopup(auth, googleProvider);
        utils.$('#loginModal').classList.remove('show');
    } catch (error) {
        utils.showAlert(error.message, 'danger');
    }
}
