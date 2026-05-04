import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAdI6MP31s1oJ5HBubh2b9asU1b-ZhpyQY",
  authDomain: "figmastatic.firebaseapp.com",
  projectId: "figmastatic",
  storageBucket: "figmastatic.firebasestorage.app",
  messagingSenderId: "298779256759",
  appId: "1:298779256759:web:c1ce24455711849b5c6a32"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

export const loginWithGoogle = async () => {
    try {
        const result = await signInWithPopup(auth, provider);
        const user = result.user;
        const idToken = await user.getIdToken();
        
        // Return user data and token to be used by api.js
        console.log("Logged in successfully:", user.displayName);
        return { user, idToken };
    } catch (error) {
        console.error("Login Failed", error);
        throw error;
    }
};

export const logout = async () => {
    try {
        await signOut(auth);
        console.log("Logged out");
    } catch (error) {
        console.error("Logout Failed", error);
    }
};

export const checkAuthState = (callback) => {
    onAuthStateChanged(auth, async (user) => {
        if (user) {
            const idToken = await user.getIdToken();
            
            // Sync user with backend
            try {
                fetch("https://gaphic-machine-backend.my-secret-proxy.workers.dev/api/users/sync", {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name: user.displayName, email: user.email })
                }).catch(e => console.error(e));
            } catch(e) {}

            callback({ user, idToken });
        } else {
            callback(null);
        }
    });
};

export const loginWithEmail = async (email, password) => {
    try {
        const result = await signInWithEmailAndPassword(auth, email, password);
        const user = result.user;
        const idToken = await user.getIdToken();
        return { user, idToken };
    } catch (error) {
        console.error("Email Login Failed", error);
        throw error;
    }
};
