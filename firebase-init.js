// Firebase init — shared by login page + page guard.
// Web config is safe to expose publicly; security is enforced by Auth + Firestore rules.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAQjqq8tz8664ZIy6jhsX7U5UBnjz8TZYg",
  authDomain: "fishpool-162b9.firebaseapp.com",
  projectId: "fishpool-162b9",
  storageBucket: "fishpool-162b9.firebasestorage.app",
  messagingSenderId: "876921987870",
  appId: "1:876921987870:web:ea42deee2c49fc652a1f0f"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Phone number -> internal account id. Members only ever type their phone.
export function normPhone(raw){
  let d = (raw || "").replace(/\D/g, "");
  if (d.length === 11 && d.startsWith("852")) d = d.slice(3); // drop HK country code
  return d;
}
export const phoneToEmail = p => normPhone(p) + "@fishpool.local";
