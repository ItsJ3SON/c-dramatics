// C Dramatics — the stage door's back end, on Cloudflare.
//
// Served at /api. The website does not care which host answers; the shape of
// the replies is all it knows about.
//
//   GET  ?what=content    the site's content, for anyone (this is public text)
//   GET  ?photo=<id>      a production photograph
//   POST {enquiry}        someone asking to join — public, no password
//   POST {signup}         someone wanting news — public, no password
//   GET  ?confirm=<token>  the link in the confirmation email
//   GET  ?leave=<token>    the unsubscribe link in every newsletter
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
const CONFIRM_DAYS = 14;         // how long a confirmation link stays good
const RESEND_AFTER_MS = 10 * 60 * 1000;  // don't re-send a confirmation sooner
const SEND_BATCH = 80;           // recipients per press of Send

// Mail to Cayden goes through Cloudflare, which on the free plan may only
// send to addresses he has verified. Mail to anyone else has to go through
// Resend, which is why both exist.
async function sendOut(env, to, subject, text, html) {
  const key = env.RESEND_API_KEY;
  const from = env.NEWSLETTER_FROM || env.ENQUIRY_FROM;
  if (!key || !from) return { ok: false, why: 'not-configured' };
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'authorization': 'Bearer ' + key, 'content-type': 'application/json' },
      body: JSON.stringify({ from, to: [to], subject, text, html })
    });
    if (!r.ok) return { ok: false, why: 'rejected', status: r.status };
    return { ok: true };
  } catch (err) {
    return { ok: false, why: 'threw' };
  }
}

// ── How an email looks ───────────────────────────────────────────────
// Email clients are twenty years behind browsers: no flexbox, no grid,
// and Outlook renders with Word. So this is tables and inline styles,
// the way it has to be. It is built to survive three things:
//   · images switched off — the wordmark below the emblem is real text,
//     so with no pictures at all the message still looks like us
//   · Outlook — nothing here depends on CSS it ignores
//   · dark mode — the design is already dark, so a client that darkens
//     things has little left to spoil
const MAIL_C = {
  page:   '#04101A',
  card:   '#07141F',
  band:   '#091C2B',
  edge:   '#17293B',
  gold:   '#FDD002',
  amber:  '#C97A00',
  bone:   '#EDE9E0',
  dim:    '#93A6BD'
};
const MAIL_SERIF = "Georgia, 'Times New Roman', Times, serif";
const MAIL_SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

// Turns what Cayden typed into paragraphs. Blank lines separate them,
// single line breaks are kept, and anything that looks like a web
// address becomes a link so he does not have to write HTML.
function mailBody(text) {
  return tidy(text, 20000).split(/\n{2,}/).map(block => {
    const safe = escapeHtml(block)
      .replace(/\n/g, '<br>')
      .replace(/(https?:\/\/[^\s<]+)/g,
        '<a href="$1" style="color:' + MAIL_C.gold + ';text-decoration:underline">$1</a>');
    return '<p style="margin:0 0 18px;font-family:' + MAIL_SANS
      + ';font-size:16px;line-height:26px;color:' + MAIL_C.bone + '">' + safe + '</p>';
  }).join('');
}

function mailButton(label, href) {
  if (!label || !href) return '';
  return '<table role="presentation" cellpadding="0" cellspacing="0" border="0" '
    + 'style="margin:6px 0 22px"><tr><td bgcolor="' + MAIL_C.gold
    + '" style="border-radius:2px;padding:13px 26px">'
    + '<a href="' + escapeHtml(href) + '" style="font-family:' + MAIL_SANS
    + ';font-size:15px;font-weight:bold;color:#0A1118;text-decoration:none;display:inline-block">'
    + escapeHtml(label) + '</a></td></tr></table>';
}

// title    the gold heading inside the card
// body     what to say, as typed
// button   optional { label, href }
// foot     optional lines under the rule at the bottom, already escaped
function emailShell(env, opts) {
  const origin = opts.origin || 'https://cdramatics.com';
  const logo = origin + '/assets/email-logo.png';
  const tagline = opts.lang === 'mt' ? 'Fejn il-Ħolm, Isir Realtà' : 'Fejn il-Ħolm, Isir Realtà';

  return '<!doctype html><html lang="' + (opts.lang === 'mt' ? 'mt' : 'en') + '">'
  + '<head><meta charset="utf-8">'
  + '<meta name="viewport" content="width=device-width,initial-scale=1">'
  + '<meta name="color-scheme" content="dark">'
  + '<meta name="supported-color-schemes" content="dark">'
  + '<title>' + escapeHtml(opts.title || 'C Dramatics') + '</title>'
  + '<style>'
  + ':root{color-scheme:dark;supported-color-schemes:dark}'
  + '@media (max-width:620px){.cd-card{width:100%!important}.cd-pad{padding-left:22px!important;padding-right:22px!important}}'
  + '</style></head>'

  + '<body style="margin:0;padding:0;background-color:' + MAIL_C.page + ';">'
  // what shows in the inbox list beside the subject, then spaced out so
  // the client does not follow it with the first words of the message
  + '<div style="display:none;font-size:1px;color:' + MAIL_C.page + ';line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden">'
  + escapeHtml(opts.preview || '') + '&#8199;&#65279;&#847; '.repeat(40) + '</div>'

  + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" '
  + 'bgcolor="' + MAIL_C.page + '" style="background-color:' + MAIL_C.page + ';margin:0;padding:0">'
  + '<tr><td align="center" style="padding:28px 12px 34px">'

  + '<table role="presentation" class="cd-card" width="600" cellpadding="0" cellspacing="0" border="0" '
  + 'style="width:600px;max-width:600px;background-color:' + MAIL_C.card
  + ';border:1px solid ' + MAIL_C.edge + ';border-radius:3px">'

  // ── the emblem and the name ──
  + '<tr><td align="center" bgcolor="' + MAIL_C.band + '" class="cd-pad" '
  + 'style="background-color:' + MAIL_C.band + ';padding:30px 36px 24px;border-bottom:1px solid ' + MAIL_C.edge + '">'
  + '<img src="' + logo + '" width="104" height="104" alt="" '
  + 'style="display:block;border:0;outline:none;width:104px;height:104px;margin:0 auto 14px">'
  + '<div style="font-family:' + MAIL_SERIF + ';font-size:25px;line-height:30px;font-weight:bold;'
  + 'letter-spacing:.06em;color:' + MAIL_C.gold + '">C&nbsp;Dramatics</div>'
  + '<div style="font-family:' + MAIL_SERIF + ';font-size:13px;line-height:20px;font-style:italic;'
  + 'color:' + MAIL_C.dim + ';padding-top:5px">' + escapeHtml(tagline) + '</div>'
  + '</td></tr>'

  // ── the message ──
  + '<tr><td class="cd-pad" style="padding:34px 36px 10px">'
  + (opts.title
      ? '<h1 style="margin:0 0 18px;font-family:' + MAIL_SERIF + ';font-size:27px;line-height:34px;'
        + 'font-weight:bold;color:' + MAIL_C.gold + '">' + escapeHtml(opts.title) + '</h1>'
      : '')
  + mailBody(opts.body || '')
  + mailButton(opts.button && opts.button.label, opts.button && opts.button.href)
  + '</td></tr>'

  // ── the small print ──
  + '<tr><td class="cd-pad" style="padding:4px 36px 30px">'
  + '<div style="height:1px;background-color:' + MAIL_C.edge + ';font-size:1px;line-height:1px;margin-bottom:18px">&nbsp;</div>'
  + (opts.foot || '')
  + '<div style="font-family:' + MAIL_SANS + ';font-size:12px;line-height:19px;color:' + MAIL_C.dim + ';padding-top:10px">'
  + '<a href="' + origin + '" style="color:' + MAIL_C.dim + ';text-decoration:none">cdramatics.com</a>'
  + '</div></td></tr>'

  + '</table>'
  + '</td></tr></table></body></html>';
}

function token() {
  const b = new Uint8Array(24);
  crypto.getRandomValues(b);
  return [...b].map(n => n.toString(16).padStart(2, '0')).join('');
}

function siteOrigin(request, env) {
  return env.SITE_ORIGIN || new URL(request.url).origin;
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

  const emailed = await mail(env, 'Someone wants to join C Dramatics: ' + name, lines, 'Casting form');
  return json({ ok: true, emailed });
}

// Someone asking to hear about the play, the auditions and the tickets.
// `quiet` is for a signup that rode in on another form: that form sends
// its own notification, and one person filling in one page should not
// land in the inbox twice.
async function takeSignup(raw, env, store, request, quiet) {
  const email = oneLine(raw.email, 200).toLowerCase();
  const name = oneLine(raw.name, 120);
  const lang = oneLine(raw.lang, 8) === 'mt' ? 'mt' : 'en';

  if (oneLine(raw.extra, 200)) return json({ ok: true });
  if (!email || !looksLikeEmail(email)) return json({ error: 'bad-request' }, 400);

  // Off by default: someone who ticks the box is on the list, there and
  // then. Set CONFIRM_SIGNUPS to "yes" in the Worker's settings and they
  // are instead sent a link to press first. Everything for that is still
  // here, so it is one setting to change your mind, not a rebuild.
  const askFirst = String(env.CONFIRM_SIGNUPS || '').toLowerCase() === 'yes';

  // Already on? Say yes and change nothing, rather than making them wonder
  // whether it worked the first time.
  const seen = await store.get('subkey:' + email);
  let waiting = null;
  if (seen) {
    const existing = await store.get(seen, { type: 'json' });
    if (existing && existing.confirmed) return json({ ok: true, already: true });
    if (!askFirst) waiting = existing;
    // A pending one, asked for recently: do not send a second link, or an
    // address could be buried in them by pressing the button over and over.
    else if (existing && existing.when && Date.now() - existing.when < RESEND_AFTER_MS) {
      return json({ ok: true, pending: true, emailed: false });
    } else waiting = existing;
  }

  if (await tooSoon(store, request, 'sub')) return json({ error: 'too-soon' }, 429);

  const when = Date.now();
  const key = seen || stamped('sub:', when);
  if (waiting && waiting.tok) await store.delete('subtok:' + waiting.tok);

  if (!askFirst) {
    // Straight on. The unsubscribe token is made now, so the very first
    // newsletter they get already carries their own way out.
    const leave = (waiting && waiting.leave) || token();
    await store.put(key, JSON.stringify({
      name, email, lang, when, confirmed: true, confirmedAt: when, consented: true, leave
    }));
    await store.put('subkey:' + email, key);
    await store.put('leavetok:' + leave, key);
    if (!quiet) {
      await mail(env, 'New signup for the mailing list: ' + (name || email),
        [(name ? name + ' <' + email + '>' : email),
         'Language: ' + (lang === 'mt' ? 'Maltese' : 'English')],
        'Mailing list');
    }
    return json({ ok: true });
  }

  // Nobody joins by someone else typing their address: they press a link.
  const tok = token();
  await store.put(key, JSON.stringify({ name, email, lang, when, confirmed: false, tok }));
  await store.put('subkey:' + email, key);
  await store.put('subtok:' + tok, key, { expirationTtl: CONFIRM_DAYS * 86400 });

  const origin = siteOrigin(request, env);
  const link = origin + (lang === 'mt' ? '/mt/confirm' : '/confirm') + '?t=' + tok;
  const mt = lang === 'mt';

  const intro = mt
    ? 'Agħfas il-buttuna hawn taħt u nżommuk infurmat dwar awdizzjonijiet, spettakli u biljetti. Xejn aktar.'
    : 'Press the button below and we will keep you posted about auditions, performances and tickets. Nothing else.';
  const ignore = mt
    ? 'Jekk ma tlabtx dan, injora din l-email u ma jiġri xejn. L-indirizz tiegħek ma jintuża qatt u jitħassar.'
    : 'If you did not ask for this, ignore this email and nothing happens. Your address is never used and is deleted.';
  const fallback = mt
    ? 'Jekk il-buttuna ma taħdimx, ikkopja dan fil-brawżer tiegħek:'
    : 'If the button does not work, copy this into your browser:';

  const sent = await sendOut(env, email,
    mt ? 'Ikkonferma l-email tiegħek għal C Dramatics' : 'Confirm your email for C Dramatics',
    intro + '\n\n' + link + '\n\n' + ignore,
    emailShell(env, {
      origin, lang,
      title: mt ? 'Konferma l-indirizz tiegħek' : 'Confirm your address',
      preview: mt ? 'Għafsa waħda u tkun fuq il-lista.' : 'One press and you are on the list.',
      body: intro,
      button: { label: mt ? 'Iva, żommuni infurmat' : 'Yes, keep me posted', href: link },
      foot: '<div style="font-family:' + MAIL_SANS + ';font-size:12px;line-height:19px;color:'
        + MAIL_C.dim + '">' + escapeHtml(fallback)
        + '<br><a href="' + escapeHtml(link) + '" style="color:' + MAIL_C.dim
        + ';word-break:break-all">' + escapeHtml(link) + '</a>'
        + '<br><br>' + escapeHtml(ignore) + '</div>'
    }));

  return json({ ok: true, pending: true, emailed: sent.ok });
}

// The link in the confirmation email.
async function confirmSignup(tok, env, store) {
  const key = await store.get('subtok:' + tok);
  if (!key) return { ok: false };
  const entry = await store.get(key, { type: 'json' });
  if (!entry) return { ok: false };
  if (!entry.confirmed) {
    entry.confirmed = true;
    entry.confirmedAt = Date.now();
    entry.leave = entry.leave || token();
    await store.put(key, JSON.stringify(entry));
    await store.put('leavetok:' + entry.leave, key);
    await store.delete('subtok:' + tok);
    await mail(env, 'Confirmed for the mailing list: ' + (entry.name || entry.email),
      [(entry.name ? entry.name + ' <' + entry.email + '>' : entry.email),
       'Language: ' + (entry.lang === 'mt' ? 'Maltese' : 'English')],
      'Mailing list');
  }
  return { ok: true };
}

// The link at the bottom of every newsletter. One press, no questions.
async function leaveList(tok, store) {
  const key = await store.get('leavetok:' + tok);
  if (!key) return { ok: false };
  const entry = await store.get(key, { type: 'json' });
  if (entry) {
    if (entry.email) await store.delete('subkey:' + entry.email);
    if (entry.tok) await store.delete('subtok:' + entry.tok);
  }
  await store.delete('leavetok:' + tok);
  await store.delete(key);
  return { ok: true };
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
  if (entry.news) {
    await takeSignup({ name: first, email, lang: entry.lang }, env, store, request, true);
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
    entry.news ? 'Also joined the mailing list' : '',
    '',
    entry.about || '(nothing else added)'
  ].filter(l => l !== '');

  await mail(env, 'New ' + kind + ' registration: ' + first + ' ' + last, lines,
    kind === 'crew' ? 'Crew registration' : 'Cast registration');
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

  if (entry.news) {
    await takeSignup({ name: first, email, lang: entry.lang }, env, store, request, true);
  }

  await mail(env, 'Enquiry: ' + subject, [
    first + ' ' + entry.last + ' <' + email + '>',
    entry.org ? 'From: ' + entry.org : '',
    entry.phone ? 'Phone: ' + entry.phone : '',
    entry.nature ? 'About: ' + entry.nature : '',
    entry.news ? 'Also joined the mailing list' : '',
    '', body
  ].filter(l => l !== ''), 'Enquiry');

  return json({ ok: true });
}

// One place that sends, so a failure can never lose what was already saved.
// `who` is the name Cayden sees in the sender column of his inbox.
// Without one, a mail client falls back to the part of the address
// before the @, which was the same word for every kind of message.
async function mail(env, subject, lines, who, html) {
  try {
    const to = env.ENQUIRY_TO;
    const from = env.ENQUIRY_FROM;
    if (!to || !from || !env.EMAIL) return false;
    const text = lines.join('\n');
    await env.EMAIL.send({
      to,
      from: { email: from, name: who || 'C Dramatics' },
      subject,
      text,
      html: html || ('<p>' + escapeHtml(text).replace(/\n/g, '<br>') + '</p>')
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

// The lines under the rule at the bottom of a newsletter. The unsubscribe
// link is whoever's copy this is; in a test there is nobody, so it points
// at the site instead of at a token that would remove a real person.
function newsletterFoot(lang, leaveUrl) {
  const footer = lang === 'mt'
    ? 'Qed tirċievi dan għax tlabtna nżommuk infurmat.'
    : 'You are getting this because you asked us to keep you posted.';
  const off = lang === 'mt' ? 'Neħħini mil-lista' : 'Take me off the list';
  return {
    text: footer + (leaveUrl ? '\n' + off + ': ' + leaveUrl : ''),
    html: '<div style="font-family:' + MAIL_SANS + ';font-size:12px;line-height:19px;color:'
      + MAIL_C.dim + '">' + escapeHtml(footer)
      + (leaveUrl ? '<br><a href="' + escapeHtml(leaveUrl) + '" style="color:' + MAIL_C.dim
         + ';text-decoration:underline">' + escapeHtml(off) + '</a>' : '')
      + '</div>'
  };
}

// ── Sending a newsletter ─────────────────────────────────────────────
// One press of Send does up to SEND_BATCH people and says how many are
// left. Each person is marked as they go, so pressing Send again carries
// on rather than starting over — nobody is ever sent the same one twice.
async function broadcast(body, env, store, request) {
  const subject = oneLine(body.subject, 200);
  const text = tidy(body.body, 20000);
  if (!subject || !text) return json({ error: 'bad-request' }, 400);

  const id = oneLine(body.id, 40) || ('b' + Date.now().toString(36));
  const origin = siteOrigin(request, env);

  if (!env.RESEND_API_KEY) return json({ error: 'no-sender' }, 503);

  const all = await listSignups(store);
  const waiting = all.filter(p => p.confirmed && p.sentId !== id);

  let sent = 0, failed = 0;
  for (const person of waiting.slice(0, SEND_BATCH)) {
    const leave = person.leave
      ? origin + (person.lang === 'mt' ? '/mt/bye' : '/bye') + '?t=' + person.leave
      : '';
    const foot = newsletterFoot(person.lang, leave);

    const r = await sendOut(env, person.email, subject,
      text + '\n\n\u2014\n' + foot.text,
      emailShell(env, {
        origin, lang: person.lang,
        title: subject,
        preview: text.replace(/\s+/g, ' ').slice(0, 140),
        body: text,
        foot: foot.html
      }));

    if (r.ok) {
      sent++;
      const entry = await store.get(person.key, { type: 'json' });
      if (entry) { entry.sentId = id; await store.put(person.key, JSON.stringify(entry)); }
    } else {
      failed++;
    }
  }

  const remaining = Math.max(0, waiting.length - sent);
  await store.put('bcast:' + id, JSON.stringify({
    id, subject, text, at: Date.now(), sent, failed, remaining
  }));

  return json({ ok: true, id, sent, failed, remaining, total: all.filter(p => p.confirmed).length });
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

    const confirmTok = url.searchParams.get('confirm');
    if (confirmTok) return json(await confirmSignup(confirmTok, env, store));

    const leaveTok = url.searchParams.get('leave');
    if (leaveTok) return json(await leaveList(leaveTok, store));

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

  // Someone who signed up while the confirmation step was switched on, and
  // never pressed the link. With it switched off nothing will ever confirm
  // them, so they would sit there unreachable forever. This is the way out:
  // you decide, by hand, that they meant it.
  if (body.approve) {
    const key = oneLine(body.approve, 120);
    if (!/^sub:/.test(key)) return json({ error: 'bad-request' }, 400);
    const entry = await store.get(key, { type: 'json' });
    if (!entry) return json({ error: 'gone' }, 404);
    if (!entry.confirmed) {
      entry.confirmed = true;
      entry.confirmedAt = Date.now();
      entry.leave = entry.leave || token();
      await store.put(key, JSON.stringify(entry));
      await store.put('leavetok:' + entry.leave, key);
      if (entry.tok) await store.delete('subtok:' + entry.tok);
    }
    return json({ ok: true });
  }

  if (body.broadcast && typeof body.broadcast === 'object') {
    return broadcast(body.broadcast, env, store, request);
  }

  if (body.broadcasts) return json({ list: await listUnder(store, 'bcast:') });

  // What it will look like when it lands, rendered by the same code that
  // sends it, so the preview can never drift from the real thing.
  if (body.previewEmail && typeof body.previewEmail === 'object') {
    const origin = siteOrigin(request, env);
    const lang = body.previewEmail.lang === 'mt' ? 'mt' : 'en';
    const html = emailShell(env, {
      origin, lang,
      title: body.previewEmail.subject || '',
      body: body.previewEmail.body || '',
      foot: newsletterFoot(lang, origin).html
    });
    return new Response(html, {
      headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }
    });
  }

  // A test is a rehearsal, so it is built by the same code and sent down
  // the same pipe as the real thing. If Resend is not set up yet it still
  // goes, through Cloudflare, so there is something to look at from the
  // first day — the answer says which route carried it.
  if (body.testSend && typeof body.testSend === 'object') {
    const subject = oneLine(body.testSend.subject, 200);
    const text = tidy(body.testSend.body, 20000);
    if (!subject || !text) return json({ error: 'bad-request' }, 400);

    const to = env.ENQUIRY_TO;
    if (!to) return json({ error: 'no-address' }, 503);

    const origin = siteOrigin(request, env);
    const lang = body.testSend.lang === 'mt' ? 'mt' : 'en';
    const foot = newsletterFoot(lang, origin);
    const html = emailShell(env, {
      origin, lang,
      title: subject,
      preview: text.replace(/\s+/g, ' ').slice(0, 140),
      body: text,
      foot: foot.html
    });
    const plain = text + '\n\n\u2014\n' + foot.text;

    const viaResend = await sendOut(env, to, '[test] ' + subject, plain, html);
    if (viaResend.ok) return json({ ok: true, tested: true, via: 'resend' });

    const ok = await mail(env, '[test] ' + subject, plain.split('\n'), 'Newsletter test', html);
    return json({ ok, tested: true, via: ok ? 'cloudflare' : 'none' });
  }

  if (body.registrations) return json({ list: await listUnder(store, 'reg:') });

  if (body.messages) return json({ list: await listUnder(store, 'msg:') });

  if (body.forget) {
    const key = String(body.forget);
    if (!/^(ask|sub|reg|msg|bcast):/.test(key)) {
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
      if (entry) {
        if (entry.email) await store.delete('subkey:' + entry.email);
        if (entry.tok) await store.delete('subtok:' + entry.tok);
        if (entry.leave) await store.delete('leavetok:' + entry.leave);
      }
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
