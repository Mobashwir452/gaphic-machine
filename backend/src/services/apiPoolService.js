export async function getActiveApiKey(env) {
    try {
        const stmt = env.DB.prepare(`
            SELECT api_key FROM api_keys 
            WHERE is_active = 1 AND (error_count < 3) 
            ORDER BY last_used ASC LIMIT 1
        `);
        const result = await stmt.first();
        
        if (result && result.api_key) {
            // Update last_used timestamp
            await env.DB.prepare(`UPDATE api_keys SET last_used = CURRENT_TIMESTAMP WHERE api_key = ?`).bind(result.api_key).run();
            return result.api_key;
        }
    } catch (err) {
        console.error("D1 Api Pool Error:", err);
    }

    // Fallback to wrangler.toml secret if D1 is empty
    return env.GEMINI_API_KEY;
}

export async function reportApiKeyError(env, apiKey) {
    try {
        await env.DB.prepare(`UPDATE api_keys SET error_count = error_count + 1 WHERE api_key = ?`).bind(apiKey).run();
    } catch (err) {
        console.error("D1 Update Error:", err);
    }
}
