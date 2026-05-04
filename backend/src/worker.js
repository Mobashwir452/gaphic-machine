import { handleOptions } from './utils/cors.js';
import { errorResponse, jsonResponse } from './utils/response.js';

export default {
  async fetch(request, env, ctx) {
    // Handle CORS preflight requests
    if (request.method === "OPTIONS") {
      return handleOptions(request);
    }

    const url = new URL(request.url);
    const path = url.pathname;

    try {
      // Basic Router
      if (request.method === 'POST' && path === '/api/auth/login') {
        // TODO: Import and use authRoute
        return jsonResponse({ message: "Auth route pending" });
      }

      if (request.method === 'POST' && path === '/api/engine/generate') {
        // TODO: Import and use generateRoute
        return jsonResponse({ message: "Generate route pending" });
      }

      if (request.method === 'GET' && path === '/api/engine/history') {
        // TODO: Import and use historyRoute
        return jsonResponse({ message: "History route pending" });
      }

      if (path.startsWith('/api/admin')) {
        // TODO: Import and use adminRoute
        return jsonResponse({ message: "Admin route pending" });
      }

      // Healthcheck
      if (path === '/') {
        return jsonResponse({ status: "Gaphic Machine Engine 1 Backend is running!" });
      }

      // 404 Not Found
      return errorResponse("Not Found", 404);

    } catch (error) {
      console.error(error);
      return errorResponse("Internal Server Error", 500);
    }
  },
};
