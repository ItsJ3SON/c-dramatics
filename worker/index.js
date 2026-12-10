// C Dramatics — the Worker that serves the site.
//
// Cloudflare serves anything in site/ directly, without running this. So this
// only gets called for /api, which is the stage door's back end. The fallback
// to ASSETS at the end is a safety net rather than the usual path.

import { handleApi } from './api.js';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api') {
      return handleApi(request, env);
    }

    if (env.ASSETS) return env.ASSETS.fetch(request);
    return new Response('Not found', { status: 404 });
  }
};
