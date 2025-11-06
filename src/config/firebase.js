/**
 * firebase.js
 * Initializes and exports Firebase services.
 */
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, updateProfile, GoogleAuthProvider, signInWithPopup } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyA6iR5I3zJZ6-wgKOzx-05Dyu8_5LPrkBM",
  authDomain: "molviai.firebaseapp.com",
  databaseURL: "https://molviai-default-rtdb.firebaseio.com",
  projectId: "molviai",
  storageBucket: "molviai.appspot.com",
  messagingSenderId: "247982585642",
  appId: "1:247982585642:web:481f0949ff79f98324d053",
  measurementId: "G-XS5ZTYDKWM"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

export {
    auth,
    db,
    googleProvider,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updateProfile,
    signInWithPopup,
    doc,
    getDoc,
    setDoc
};
