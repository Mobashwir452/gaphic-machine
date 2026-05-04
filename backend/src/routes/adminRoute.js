import { jsonResponse, errorResponse } from '../utils/response.js';

export async function handleAdminRequest(request, env) {
    const adminEmail = request.headers.get('X-Admin-Email');
    if (adminEmail !== 'mobashwirrahman6@gmail.com') {
        return errorResponse("Forbidden: Admin access required", 403);
    }

    const url = new URL(request.url);
    const path = url.pathname;

    try {
        // GET /api/admin/users -> List all users
        if (request.method === 'GET' && path === '/api/admin/users') {
            const stmt = env.DB.prepare(`SELECT name, email, joined_at, last_login FROM users ORDER BY joined_at DESC`);
            const { results } = await stmt.all();
            return jsonResponse({ success: true, users: results });
        }

        // GET /api/admin/keys -> List all keys
        if (request.method === 'GET' && path === '/api/admin/keys') {
            const stmt = env.DB.prepare(`SELECT id, api_key, is_active, last_used, error_count FROM api_keys ORDER BY id DESC`);
            const { results } = await stmt.all();
            
            // Mask keys for security (only show first 8 chars)
            const maskedResults = results.map(row => ({
                ...row,
                api_key: row.api_key.substring(0, 8) + '****************'
            }));

            return jsonResponse({ success: true, keys: maskedResults });
        }

        // POST /api/admin/keys -> Add a new key
        if (request.method === 'POST' && path === '/api/admin/keys') {
            const { apiKey } = await request.json();
            if (!apiKey || typeof apiKey !== 'string') {
                return errorResponse("Valid API key is required", 400);
            }

            // Insert into D1
            const stmt = env.DB.prepare(`INSERT INTO api_keys (api_key) VALUES (?)`).bind(apiKey);
            await stmt.run();

            return jsonResponse({ success: true, message: "API Key added successfully." });
        }

        return errorResponse("Admin Endpoint Not Found", 404);
    } catch (error) {
        console.error("Admin Error:", error);
        
        // If UNIQUE constraint fails
        if (error.message.includes('UNIQUE')) {
            return errorResponse("This API Key already exists in the database.", 400);
        }
        
        return errorResponse("Failed to process admin request", 500);
    }
}
