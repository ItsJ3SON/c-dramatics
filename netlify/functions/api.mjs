// C Dramatics — the stage door's back end.
//
// Three jobs, one function:
//   GET  ?what=content   the site's content, for anyone (this is public text)
//   GET  ?photo=<id>     a production photograph
//   POST                 save content, store a photograph, or check a password
//
// The password lives in the STAGE_DOOR_PASSWORD environment variable on
// Netlify. It is never written into any file the public can download, and it
// never leaves Netlify — the browser sends a guess, this function compares.
// That is what makes the lock real here: a save is refused by the server, not
// by a script anyone could edit.

import { getStore } from '@netlify/blobs';

const MAX_PHOTO_BYTES = 3_000_000;

function store() {
  // Strong consistency: an editor saves and immediately reloads to check.
  return getStore({ name: 'cdramatics', consistency: 'strong' });
}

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

export default async (req) => {
  const url = new URL(req.url);
  const blobs = store();

  if (req.method === 'GET') {
    const photo = url.searchParams.get('photo');
    if (photo) {
      const found = await blobs.getWithMetadata('photo:' + photo, { type: 'arrayBuffer' });
      if (!found || !found.data) return new Response('Not found', { status: 404 });
      return new Response(found.data, {
        headers: {
          'content-type': (found.metadata && found.metadata.type) || 'image/jpeg',
          // The id changes whenever the picture does, so this can cache forever.
          'cache-control': 'public, max-age=31536000, immutable'
        }
      });
    }
    const saved = await blobs.get('content', { type: 'json' });
    return json(saved || {});
  }

  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });

  const expected = process.env.STAGE_DOOR_PASSWORD;
  if (!expected) return json({ error: 'no-password-set' }, 503);

  let body;
  try {
    body = await req.json();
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
    const bytes = Buffer.from(match[2], 'base64');
    if (bytes.length > MAX_PHOTO_BYTES) return json({ error: 'too-big' }, 413);
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    await blobs.set('photo:' + id, bytes, { metadata: { type: 'image/' + match[1] } });
    return json({ id });
  }

  await blobs.setJSON('content', {
    content: body.content && typeof body.content === 'object' ? body.content : {},
    shows: Array.isArray(body.shows) ? body.shows : [],
    savedAt: Date.now()
  });
  return json({ ok: true });
};
