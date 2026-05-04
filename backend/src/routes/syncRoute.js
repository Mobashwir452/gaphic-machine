import { jsonResponse, errorResponse } from '../utils/response.js';

export async function handleSyncUserRequest(request, env) {
    if (request.method !== 'POST') {
        return errorResponse("Method not allowed", 405);
    }

    try {
        const { name, email } = await request.json();
        if (!email) {
            return errorResponse("Email is required", 400);
        }

        // Upsert user in D1
        const stmt = env.DB.prepare(`
            INSERT INTO users (name, email) 
            VALUES (?, ?)
            ON CONFLICT(email) DO UPDATE SET last_login = CURRENT_TIMESTAMP
        `).bind(name || 'Unknown', email);
        
        await stmt.run();

        return jsonResponse({ success: true, message: "User synced" });
    } catch (error) {
        console.error("Sync Error:", error);
        return errorResponse("Failed to sync user", 500);
    }
}
