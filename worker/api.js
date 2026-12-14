// C Dramatics — the stage door's back end, on Cloudflare.
//
// Served at /api. The website does not care which host answers; the shape of
// the replies is all it knows about.
//
//   GET  ?what=content    the site's content, for anyone (this is public text)
//   GET  ?photo=<id>      a production photograph
//   POST {enquiry}        someone asking to join — public, no password
//   POST {password, ...}  save content, store a photograph, read enquiries
//
// Needs three things:
//   • a KV namespace bound as CONTENT          (wrangler.jsonc)
//   • a secret STAGE_DOOR_PASSWORD             (Cloudflare dashboard)
//   • a send_email binding named EMAIL         (wrangler.jsonc)
//
// The password never leaves Cloudflare. The browser sends a guess; this
// compares it. A save is refused by the server, not by a script on the page.
//
// Enquiries are written to storage BEFORE the email is attempted, so a
// failed send loses nothing — the panel can still read them.

const MAX_PHOTO_BYTES = 3_000_000;
const MAX_BODY_BYTES = 4_000_000;
const KEEP_ENQUIRIES = 300;      // oldest beyond this are dropped on read
const THROTTLE_SECONDS = 20;     // one enquiry per address per this long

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

// Keep newlines, drop the control characters that let someone forge extra
// headers or hide text in the middle of a message.
function tidy(value, max) {
  return String(value == null ? '' : value)
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, max);
}

function oneLine(value, max) {
  return tidy(value, max).replace(/\s+/g, ' ');
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

// Newest first: KV lists keys in lexical order, so count the clock downwards.
function enquiryKey(when) {
  return 'ask:' + String(1e15 - when).padStart(16, '0') + '-'
    + Math.random().toString(36).slice(2, 8);
}

async function takeEnquiry(raw, env, store, request) {
  const name = oneLine(raw.name, 120);
  const contact = oneLine(raw.contact, 200);
  const what = oneLine(raw.what, 120);
  const note = tidy(raw.note, 4000);

  // A hidden field no person ever sees, named so that no browser's autofill
  // reaches for it. Anything in it is a bot, so answer as though all is well
  // and quietly drop it.
  if (oneLine(raw.extra, 200)) return json({ ok: true });

  if (!name || !contact) return json({ error: 'bad-request' }, 400);

  const from = request.headers.get('cf-connecting-ip') || 'unknown';
  const gate = 'rate:' + from;
  if (await store.get(gate)) return json({ error: 'too-soon' }, 429);
  await store.put(gate, '1', { expirationTtl: Math.max(60, THROTTLE_SECONDS) });

  const when = Date.now();
  const entry = { name, contact, what, note, when };
  await store.put(enquiryKey(when), JSON.stringify(entry));

  const lines = [
    'Name: ' + name,
    'Contact: ' + contact,
    'Would like to try: ' + (what || 'not said'),
    '',
    note || '(nothing else added)'
  ];

  let emailed = false;
  try {
    const to = env.ENQUIRY_TO;
    const sender = env.ENQUIRY_FROM;
    if (to && sender && env.EMAIL) {
      await env.EMAIL.send({
        to,
        from: sender,
        subject: 'Someone wants to join C Dramatics: ' + name,
        text: lines.join('\n'),
        html: '<p>' + lines.slice(0, 3).map(escapeHtml).join('<br>') + '</p>'
            + '<p>' + escapeHtml(note || '(nothing else added)').replace(/\n/g, '<br>') + '</p>'
      });
      emailed = true;
    }
  } catch (err) {
    // Saved already. The panel is the safety net.
    console.log('enquiry email failed', err && err.message);
  }

  return json({ ok: true, emailed });
}

async function listEnquiries(store) {
  const found = await store.list({ prefix: 'ask:', limit: KEEP_ENQUIRIES });
  const items = await Promise.all(found.keys.map(async k => {
    const v = await store.get(k.name, { type: 'json' });
    return v ? Object.assign({ key: k.name }, v) : null;
  }));
  return items.filter(Boolean);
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

  const declared = Number(request.headers.get('content-length') || 0);
  if (declared > MAX_BODY_BYTES) return json({ error: 'too-big' }, 413);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'bad-request' }, 400);
  }

  // Public, and deliberately before the password check: this is the one thing
  // a visitor is allowed to do.
  if (body.enquiry && typeof body.enquiry === 'object') {
    return takeEnquiry(body.enquiry, env, store, request);
  }

  const expected = env.STAGE_DOOR_PASSWORD;
  if (!expected) return json({ error: 'no-password-set' }, 503);

  if (!sameSecret(String(body.password || ''), expected)) {
    return json({ error: 'wrong-password' }, 401);
  }

  if (body.verify) return json({ ok: true });

  if (body.enquiries) return json({ list: await listEnquiries(store) });

  if (body.forget) {
    const key = String(body.forget);
    if (!key.startsWith('ask:')) return json({ error: 'bad-request' }, 400);
    await store.delete(key);
    return json({ ok: true });
  }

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
