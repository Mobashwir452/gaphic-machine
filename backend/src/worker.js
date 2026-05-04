import { handleOptions } from './utils/cors.js';
import { errorResponse, jsonResponse } from './utils/response.js';
import { handleGenerateRequest } from './routes/generateRoute.js';
import { handleAdminRequest } from './routes/adminRoute.js';
import { handleSyncUserRequest } from './routes/syncRoute.js';

export default {
  async fetch(request, env, ctx) {
    if (request.method === "OPTIONS") {
      return handleOptions(request);
    }

    const url = new URL(request.url);
    const path = url.pathname;

    try {
      if (request.method === 'POST' && path === '/api/engine/generate') {
        return await handleGenerateRequest(request, env);
      }

      if (path.startsWith('/api/admin')) {
        return await handleAdminRequest(request, env);
      }

      if (request.method === 'POST' && path === '/api/users/sync') {
        return await handleSyncUserRequest(request, env);
      }

      if (path === '/') {
        return jsonResponse({ status: "Gaphic Machine Engine 1 Backend is running! (Round-Robin Active)" });
      }

      return errorResponse("Not Found", 404);
    } catch (error) {
      console.error(error);
      return errorResponse("Internal Server Error", 500);
    }
  },
};
