import { checkAuthState } from './auth.js';

// In development, you can use local worker URL (http://localhost:8787).
// When deployed, change this to your Cloudflare Worker domain.
const API_BASE_URL = "https://gaphic-machine-backend.my-secret-proxy.workers.dev/api"; 

export async function generateFigmaData(code) {
    return new Promise((resolve, reject) => {
        checkAuthState(async (userState) => {
            if (!userState) {
                return reject(new Error("User not authenticated. Please log in first."));
            }

            try {
                const response = await fetch(`${API_BASE_URL}/engine/generate`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${userState.idToken}`
                    },
                    body: JSON.stringify({ code })
                });

                if (!response.ok) {
                    const err = await response.json();
                    throw new Error(err.error || "Failed to generate design");
                }

                const result = await response.json();
                resolve(result.data);
            } catch (error) {
                reject(error);
            }
        });
    });
}
