// Legacy Cloudflare Pages entry point. Pages is no longer offered for new
// projects, so the Worker in worker/ is what actually runs. This is kept so
// an existing Pages project would still work; both call the same code.

import { handleApi } from '../worker/api.js';

export const onRequest = ({ request, env }) => handleApi(request, env);
