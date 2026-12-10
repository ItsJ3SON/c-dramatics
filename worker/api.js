// C Dramatics — the stage door's back end, on Cloudflare.
//
// Served at /api. Same contract as the Netlify version, so the website does
// not know or care which one it is talking to.
//
//   GET  ?what=content   the site's content, for anyone (this is public text)
//   GET  ?photo=<id>     a production photograph
//   POST                 save content, store a photograph, or check a password
//
// Needs two things:
//   • a KV namespace bound as CONTENT (set in wrangler.jsonc)
//   • a secret STAGE_DOOR_PASSWORD (set in the Cloudflare dashboard)
//
// The password never leaves Cloudflare. The browser sends a guess; this
// compares it. A save is refused by the server, not by a script on the page.

const MAX_PHOTO_BYTES = 3_000_000;

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }
  });
}

function sameSecret(given, expected) {
  if (typeof given !== 'string' || typeof expected !== 'string') return false;
  if (given.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < given.length; i++) diff |= given.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}

function bytesFromBase64(b64) {
  const binary = atob(b64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

export async function handleApi(request, env) {
  const store = env.CONTENT;
  if (!store) return json({ error: 'no-storage' }, 503);

  const url = new URL(request.url);

  if (request.method === 'GET') {
    const photo = url.searchParams.get('photo');
    if (photo) {
      const found = await store.getWithMetadata('photo:' + photo, { type: 'arrayBuffer' });
      if (!found || !found.value) return new Response('Not found', { status: 404 });
      return new Response(found.value, {
        headers: {
          'content-type': (found.metadata && found.metadata.type) || 'image/jpeg',
          // The id changes whenever the picture does, so this can cache forever.
          'cache-control': 'public, max-age=31536000, immutable'
        }
      });
    }
    const saved = await store.get('content', { type: 'json' });
    return json(saved || {});
  }

  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 });

  const expected = env.STAGE_DOOR_PASSWORD;
  if (!expected) return json({ error: 'no-password-set' }, 503);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'bad-request' }, 400);
  }

  if (!sameSecret(String(body.password || ''), expected)) {
    return json({ error: 'wrong-password' }, 401);
  }

  if (body.verify) return json({ ok: true });

  if (body.photo) {
    const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(body.photo);
    if (!match) return json({ error: 'bad-image' }, 400);
    const bytes = bytesFromBase64(match[2]);
    if (bytes.length > MAX_PHOTO_BYTES) return json({ error: 'too-big' }, 413);
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    await store.put('photo:' + id, bytes, { metadata: { type: 'image/' + match[1] } });
    return json({ id });
  }

  await store.put('content', JSON.stringify({
    content: body.content && typeof body.content === 'object' ? body.content : {},
    shows: Array.isArray(body.shows) ? body.shows : [],
    savedAt: Date.now()
  }));
  return json({ ok: true });
}
