import { jsonResponse, errorResponse } from '../utils/response.js';
import { generateFigmaGuideline } from '../services/geminiService.js';
import { getActiveApiKey, reportApiKeyError } from '../services/apiPoolService.js';

export async function handleGenerateRequest(request, env) {
  try {
    const body = await request.json();
    const { code } = body;

    if (!code) {
      return errorResponse("Code is required", 400);
    }

    const apiKey = await getActiveApiKey(env);
    if (!apiKey) {
      return errorResponse("No active API keys available in the Round-Robin pool.", 500);
    }

    try {
        const aiData = await generateFigmaGuideline(code, apiKey);
        return jsonResponse({ success: true, data: aiData });
    } catch (aiError) {
        // If it's a rate limit or auth error, report it to the pool
        if (aiError.message.includes('429') || aiError.message.includes('API') || aiError.message.includes('Fetch')) {
            await reportApiKeyError(env, apiKey);
        }
        throw aiError;
    }

  } catch (error) {
    console.error("Generate Error:", error);
    return errorResponse(error.message, 500);
  }
}
