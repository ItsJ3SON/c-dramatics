// C Dramatics — the stage door's back end, on Cloudflare.
//
// Served at /api. The website does not care which host answers; the shape of
// the replies is all it knows about.
//
//   GET  ?what=content    the site's content, for anyone (this is public text)
//   GET  ?photo=<id>      a production photograph
//   POST {enquiry}        someone asking to join — public, no password
//   POST {signup}         someone wanting news — public, no password
//   POST {registration}   cast or crew signing up — public, no password
//   POST {message}        an enquiry from the contact page — public
//   POST {password, ...}  save content, store a photograph, read both lists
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
const MAX_CV_BYTES = 3_000_000;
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
function stamped(prefix, when) {
  return prefix + String(1e15 - when).padStart(16, '0') + '-'
    + Math.random().toString(36).slice(2, 8);
}

// Loose on purpose. The real test of an address is whether mail reaches it.
function looksLikeEmail(s) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
}

// One per address per THROTTLE_SECONDS. Returns true if they should wait.
async function tooSoon(store, request, what) {
  const from = request.headers.get('cf-connecting-ip') || 'unknown';
  const gate = 'rate:' + what + ':' + from;
  if (await store.get(gate)) return true;
  await store.put(gate, '1', { expirationTtl: Math.max(60, THROTTLE_SECONDS) });
  return false;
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

  if (await tooSoon(store, request, 'ask')) return json({ error: 'too-soon' }, 429);

  const when = Date.now();
  const entry = { name, contact, what, note, when };
  await store.put(stamped('ask:', when), JSON.stringify(entry));

  const lines = [
    'Name: ' + name,
    'Contact: ' + contact,
    'Would like to try: ' + (what || 'not said'),
    '',
    note || '(nothing else added)'
  ];

  const emailed = await mail(env, 'Someone wants to join C Dramatics: ' + name, lines);
  return json({ ok: true, emailed });
}

// Someone asking to hear about the play, the auditions and the tickets.
async function takeSignup(raw, env, store, request) {
  const email = oneLine(raw.email, 200).toLowerCase();
  const name = oneLine(raw.name, 120);
  const lang = oneLine(raw.lang, 8) === 'mt' ? 'mt' : 'en';

  if (oneLine(raw.extra, 200)) return json({ ok: true });
  if (!email || !looksLikeEmail(email)) return json({ error: 'bad-request' }, 400);

  // Already on the list? Say yes and change nothing, rather than making
  // them wonder whether it worked the first time.
  const seen = await store.get('subkey:' + email);
  if (seen) return json({ ok: true, already: true });

  if (await tooSoon(store, request, 'sub')) return json({ error: 'too-soon' }, 429);

  const when = Date.now();
  const key = stamped('sub:', when);
  await store.put(key, JSON.stringify({ name, email, lang, when }));
  await store.put('subkey:' + email, key);

  try {
    const to = env.ENQUIRY_TO;
    const sender = env.ENQUIRY_FROM;
    if (to && sender && env.EMAIL) {
      const body = (name ? name + ' <' + email + '>' : email)
        + '\nLanguage: ' + (lang === 'mt' ? 'Maltese' : 'English');
      await env.EMAIL.send({
        to,
        from: sender,
        subject: 'New signup for C Dramatics news: ' + (name || email),
        text: body,
        html: '<p>' + escapeHtml(body).replace(/\n/g, '<br>') + '</p>'
      });
    }
  } catch (err) {
    console.log('signup email failed', err && err.message);
  }

  return json({ ok: true });
}

// Cast or crew. Everything is written down before any email is attempted.
async function takeRegistration(raw, env, store, request) {
  if (oneLine(raw.extra, 200)) return json({ ok: true });

  const kind = oneLine(raw.kind, 10) === 'crew' ? 'crew' : 'cast';
  const first = oneLine(raw.first, 100);
  const last = oneLine(raw.last, 100);
  const email = oneLine(raw.email, 200).toLowerCase();

  if (!first || !last || !email || !looksLikeEmail(email)) {
    return json({ error: 'bad-request' }, 400);
  }
  // Check the file before spending their one attempt on it: someone whose
  // CV is a megabyte too big should be able to fix it and send again now,
  // not in twenty seconds.
  let cvBytes = null, cvName = '';
  if (raw.cv && typeof raw.cv === 'object' && typeof raw.cv.data === 'string') {
    const match = /^data:application\/pdf;base64,([A-Za-z0-9+/=]+)$/.exec(raw.cv.data);
    if (!match) return json({ error: 'bad-file' }, 400);
    cvBytes = bytesFromBase64(match[1]);
    if (cvBytes.length > MAX_CV_BYTES) return json({ error: 'too-big' }, 413);
    cvName = oneLine(raw.cv.name, 160);
  }

  if (await tooSoon(store, request, 'reg')) return json({ error: 'too-soon' }, 429);

  const when = Date.now();
  const entry = {
    kind, first, last, email,
    dob: oneLine(raw.dob, 20),
    phone: (oneLine(raw.code, 40) + ' ' + oneLine(raw.phone, 40)).trim(),
    role: oneLine(raw.role, 120),
    other: oneLine(raw.other, 120),
    about: tidy(raw.about, 4000),
    link: oneLine(raw.link, 400),
    minor: raw.minor === true,
    news: raw.news === true,
    lang: oneLine(raw.lang, 8) === 'mt' ? 'mt' : 'en',
    when
  };

  // Stored beside the entry, not inside it, so reading the list stays cheap.
  if (cvBytes) {
    const id = when.toString(36) + Math.random().toString(36).slice(2, 8);
    await store.put('cv:' + id, cvBytes, { metadata: { name: cvName } });
    entry.cv = id;
    entry.cvName = cvName;
  }

  const key = stamped('reg:', when);
  await store.put(key, JSON.stringify(entry));

  // Someone who ticked the news box joins that list too.
  if (entry.news && !(await store.get('subkey:' + email))) {
    const subKey = stamped('sub:', when);
    await store.put(subKey, JSON.stringify({ name: first, email, lang: entry.lang, when }));
    await store.put('subkey:' + email, subKey);
  }

  const lines = [
    (kind === 'crew' ? 'Crew' : 'Cast') + ' registration',
    '',
    first + ' ' + last + ' <' + email + '>',
    entry.phone ? 'Phone: ' + entry.phone : '',
    entry.dob ? 'Born: ' + entry.dob : '',
    entry.minor ? 'UNDER 18 — needs a parent or guardian' : '',
    entry.role ? (kind === 'crew' ? 'Would like to do: ' : 'Experience: ') + entry.role : '',
    entry.other ? 'Other: ' + entry.other : '',
    entry.link ? 'Link: ' + entry.link : '',
    entry.cvName ? 'CV attached: ' + entry.cvName : '',
    '',
    entry.about || '(nothing else added)'
  ].filter(l => l !== '');

  await mail(env, 'New ' + kind + ' registration: ' + first + ' ' + last, lines);
  return json({ ok: true });
}

// An enquiry from the contact page.
async function takeMessage(raw, env, store, request) {
  if (oneLine(raw.extra, 200)) return json({ ok: true });

  const first = oneLine(raw.first, 100);
  const email = oneLine(raw.email, 200).toLowerCase();
  const subject = oneLine(raw.subject, 200);
  const body = tidy(raw.body, 6000);

  if (!first || !email || !looksLikeEmail(email) || !subject || !body) {
    return json({ error: 'bad-request' }, 400);
  }
  if (await tooSoon(store, request, 'msg')) return json({ error: 'too-soon' }, 429);

  const when = Date.now();
  const entry = {
    first, last: oneLine(raw.last, 100), email,
    phone: oneLine(raw.phone, 60), org: oneLine(raw.org, 160),
    nature: oneLine(raw.nature, 120), subject, body,
    news: raw.news === true,
    lang: oneLine(raw.lang, 8) === 'mt' ? 'mt' : 'en',
    when
  };
  await store.put(stamped('msg:', when), JSON.stringify(entry));

  if (entry.news && !(await store.get('subkey:' + email))) {
    const subKey = stamped('sub:', when);
    await store.put(subKey, JSON.stringify({ name: first, email, lang: entry.lang, when }));
    await store.put('subkey:' + email, subKey);
  }

  await mail(env, 'Enquiry: ' + subject, [
    first + ' ' + entry.last + ' <' + email + '>',
    entry.org ? 'From: ' + entry.org : '',
    entry.phone ? 'Phone: ' + entry.phone : '',
    entry.nature ? 'About: ' + entry.nature : '',
    '', body
  ].filter(l => l !== ''));

  return json({ ok: true });
}

// One place that sends, so a failure can never lose what was already saved.
async function mail(env, subject, lines) {
  try {
    const to = env.ENQUIRY_TO;
    const from = env.ENQUIRY_FROM;
    if (!to || !from || !env.EMAIL) return false;
    await env.EMAIL.send({
      to, from, subject,
      text: lines.join('\n'),
      html: '<p>' + escapeHtml(lines.join('\n')).replace(/\n/g, '<br>') + '</p>'
    });
    return true;
  } catch (err) {
    console.log('email failed', err && err.message);
    return false;
  }
}

async function listUnder(store, prefix) {
  const found = await store.list({ prefix, limit: KEEP_ENQUIRIES });
  const items = await Promise.all(found.keys.map(async k => {
    const v = await store.get(k.name, { type: 'json' });
    return v ? Object.assign({ key: k.name }, v) : null;
  }));
  return items.filter(Boolean);
}

async function listSignups(store) {
  const found = await store.list({ prefix: 'sub:', limit: KEEP_ENQUIRIES });
  const items = await Promise.all(found.keys.map(async k => {
    const v = await store.get(k.name, { type: 'json' });
    return v ? Object.assign({ key: k.name }, v) : null;
  }));
  return items.filter(Boolean);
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
    const cv = url.searchParams.get('cv');
    if (cv) {
      // Behind the password: a CV is not public.
      if (!env.STAGE_DOOR_PASSWORD
        || !sameSecret(url.searchParams.get('k') || '', env.STAGE_DOOR_PASSWORD)) {
        return new Response('Not found', { status: 404 });
      }
      const found = await store.getWithMetadata('cv:' + cv, { type: 'arrayBuffer' });
      if (!found || !found.value) return new Response('Not found', { status: 404 });
      return new Response(found.value, {
        headers: {
          'content-type': 'application/pdf',
          'content-disposition': 'inline; filename="'
            + String((found.metadata && found.metadata.name) || 'cv.pdf').replace(/[^\w. -]/g, '') + '"',
          'cache-control': 'private, no-store'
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

  if (body.signup && typeof body.signup === 'object') {
    return takeSignup(body.signup, env, store, request);
  }

  if (body.registration && typeof body.registration === 'object') {
    return takeRegistration(body.registration, env, store, request);
  }

  if (body.message && typeof body.message === 'object') {
    return takeMessage(body.message, env, store, request);
  }

  const expected = env.STAGE_DOOR_PASSWORD;
  if (!expected) return json({ error: 'no-password-set' }, 503);

  if (!sameSecret(String(body.password || ''), expected)) {
    return json({ error: 'wrong-password' }, 401);
  }

  if (body.verify) return json({ ok: true });

  if (body.enquiries) return json({ list: await listEnquiries(store) });

  if (body.signups) return json({ list: await listSignups(store) });

  if (body.registrations) return json({ list: await listUnder(store, 'reg:') });

  if (body.messages) return json({ list: await listUnder(store, 'msg:') });

  if (body.forget) {
    const key = String(body.forget);
    if (!/^(ask|sub|reg|msg):/.test(key)) {
      return json({ error: 'bad-request' }, 400);
    }
    // A registration may own a stored CV; it goes with it.
    if (key.startsWith('reg:')) {
      const entry = await store.get(key, { type: 'json' });
      if (entry && entry.cv) await store.delete('cv:' + entry.cv);
    }
    // A signup also holds a lookup by address, so taking someone off the
    // list has to remove both or they can never rejoin.
    if (key.startsWith('sub:')) {
      const entry = await store.get(key, { type: 'json' });
      if (entry && entry.email) await store.delete('subkey:' + entry.email);
    }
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
