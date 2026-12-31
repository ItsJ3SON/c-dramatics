// C Dramatics — the stage door.
//
// It lives at /admin. Nothing on the public pages opens it.
//
// Two locks, doing different jobs:
//
//   The password keeps people out of the panel. It is never written into
//   this page. You set it from inside the door, and what gets stored is a
//   PBKDF2-SHA256 hash of it with a random salt, so the password itself is
//   nowhere — not in this file, not in the database. Guesses are slowed
//   after a few wrong tries. A long password matters: a short one can still
//   be worn down by someone patient.
//
//   The editor check decides who may actually change anything. That one is
//   enforced by the server when the save is written, not by this script, so
//   editing the page in a browser gets nobody anywhere.

(function () {
  'use strict';

  var CD = window.CD;
  if (!CD) return;

  var ITERATIONS = 150000;

  var panel = null;
  var inputs = {};
  var lastFocus = null;
  var saving = false;
  var unlocked = false;
  var hosted = false;
  var backend = false;
  var secret = '';   // the password, held only for this panel session
  var attempts = 0;
  var blockedUntil = 0;

  // ── Hashing ────────────────────────────────────────────────────────

  function subtle() {
    return (window.crypto && window.crypto.subtle) ? window.crypto.subtle : null;
  }

  function toHex(buf) {
    return Array.prototype.map.call(new Uint8Array(buf), function (b) {
      return ('0' + b.toString(16)).slice(-2);
    }).join('');
  }

  function fromHex(h) {
    var a = new Uint8Array(h.length / 2);
    for (var i = 0; i < a.length; i++) a[i] = parseInt(h.substr(i * 2, 2), 16);
    return a;
  }

  async function derive(password, saltHex, iterations) {
    var s = subtle();
    if (!s) throw new Error('no-crypto');
    var key = await s.importKey('raw', new TextEncoder().encode(password),
                                'PBKDF2', false, ['deriveBits']);
    var bits = await s.deriveBits(
      { name: 'PBKDF2', salt: fromHex(saltHex), iterations: iterations, hash: 'SHA-256' },
      key, 256);
    return toHex(bits);
  }

  function newSalt() {
    var a = new Uint8Array(16);
    window.crypto.getRandomValues(a);
    return toHex(a);
  }

  // ── Opening and closing ────────────────────────────────────────────

  // On its own page the panel is the page: it sits in the flow rather
  // than over the top of something, and there is nothing to close.
  var host = document.getElementById('stage-host');
  var inPage = !!host;

  if (inPage) open();

  function open() {
    if (!panel) {
      panel = build();
      (host || document.body).appendChild(panel);
    }
    panel.hidden = false;
    start();
  }

  function close() {
    if (!panel || inPage) return;
    panel.hidden = true;
    document.body.style.overflow = '';
    document.documentElement.classList.remove('sd-open');
    if (location.hash === '#stage-door') {
      history.replaceState(null, '', location.pathname + location.search);
    }
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  // ── Scaffolding ────────────────────────────────────────────────────

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  // The stage door is a page, not a pop-up. It has a bar of tabs, one
  // panel at a time, and a save bar that appears only where there is
  // something to save.
  var tabs = [];
  var current = -1;

  function build() {
    var root = el('div', 'sd sd--page');

    var bar = el('nav', 'sd__tabs');
    bar.setAttribute('role', 'tablist');
    root.appendChild(bar);

    var body = el('div', 'sd__body');
    root.appendChild(body);

    var foot = el('footer', 'sd__foot');
    var save = el('button', 'btn btn--gold btn--sm', 'Save changes');
    save.type = 'button';
    save.addEventListener('click', doSave);
    var status = el('p', 'sd__status');
    status.setAttribute('role', 'status');
    foot.appendChild(save); foot.appendChild(status);
    foot.hidden = true;
    root.appendChild(foot);

    root._bar = bar; root._body = body; root._foot = foot;
    root._status = status; root._save = save;
    root._who = el('p', 'sd__who');     // kept for the code that reports who you are
    return root;
  }

  // Each tab builds its contents the first time it is opened, so opening
  // the door does not fetch four lists nobody has asked for yet.
  function addTab(label, builder, opts) {
    opts = opts || {};
    var i = tabs.length;

    var btn = el('button', 'sd__tab', label);
    btn.type = 'button';
    btn.setAttribute('role', 'tab');
    btn.addEventListener('click', function () { showTab(i); });
    panel._bar.appendChild(btn);

    var pane = el('div', 'sd__pane');
    pane.setAttribute('role', 'tabpanel');
    pane.hidden = true;
    panel._body.appendChild(pane);

    tabs.push({ btn: btn, pane: pane, build: builder, built: false, save: !!opts.save });
  }

  function showTab(i) {
    if (!tabs[i]) return;
    tabs.forEach(function (t, n) {
      t.btn.classList.toggle('is-on', n === i);
      t.btn.setAttribute('aria-selected', n === i ? 'true' : 'false');
      t.pane.hidden = n !== i;
    });
    current = i;
    var t = tabs[i];
    if (!t.built) {
      t.built = true;
      var made = t.build();
      if (made) t.pane.appendChild(made);
    }
    panel._foot.hidden = !t.save;
    say('');
    try {
      history.replaceState(null, '', '#' + t.btn.textContent.toLowerCase().replace(/[^a-z]+/g, '-'));
    } catch (e) { /* a hash is a convenience, not a requirement */ }
  }

  function openTabFromHash() {
    var want = (location.hash || '').replace('#', '');
    if (!want) return false;
    for (var i = 0; i < tabs.length; i++) {
      if (tabs[i].btn.textContent.toLowerCase().replace(/[^a-z]+/g, '-') === want) {
        showTab(i); return true;
      }
    }
    return false;
  }

  function say(msg, kind) {
    if (!panel) return;
    panel._status.textContent = msg || '';
    panel._status.className = 'sd__status' + (kind ? ' is-' + kind : '');
  }

  function message(title, lines) {
    var box = el('div', 'sd__msg');
    box.appendChild(el('h3', null, title));
    lines.forEach(function (t) { box.appendChild(el('p', null, t)); });
    panel._body.textContent = '';
    panel._body.appendChild(box);
    panel._foot.hidden = true;
  }

  // ── The sequence at the door ───────────────────────────────────────

  var lock = null;        // the stored {salt, hash, iterations}, or null
  var lockVersion = null;

  function start() {
    if (unlocked) return;              // already through this session
    panel._body.textContent = '';
    panel._body.appendChild(el('p', 'sd__intro', 'Checking the door…'));
    panel._foot.hidden = true;

    var timer = setTimeout(function () {
      message('No answer from the server', [
        'The page could not reach the service behind this door. Close it, reload, and try again.'
      ]);
    }, 10000);

    // Hosted somewhere other than claude.ai there is no editor service at all,
    // which is a different thing from being signed out and deserves saying.
    // But the host injects window.claude, and this script may simply have run
    // first, so give it a couple of seconds before concluding anything.
    CD.runtimeReady().then(function (present) {
      if (present) return openDoor(timer);
      clearTimeout(timer);
      return hostedDoor();
    });
  }

  // ── Hosted on your own domain ──────────────────────────────────────
  // There is no database and no sign-in here, so the panel edits the content
  // file instead. It cannot touch the live site: only uploading the file it
  // writes can do that, and only you can upload.

  function hostedDoor() {
    hosted = true;
    return Promise.resolve(CD.ready()).then(function () {
      backend = CD.isBackend();
      if (backend) {
        // The server holds the password and checks it, so there is no hash
        // here to compare against and nothing useful to tamper with.
        panel._who.textContent = 'Connected to your site';
        askServerPassword();
        return;
      }
      var data = CD.fileData() || {};
      lock = (data.lock && data.lock.hash && data.lock.salt) ? data.lock : null;
      panel._who.textContent = 'Editing the content file';
      if (lock) askPassword(); else { unlocked = true; afterUnlock(); }
    });
  }

  // On the server the guess goes to the server, which is the only thing that
  // knows the answer. A wrong one never gets near the content.
  function askServerPassword() {
    panel._foot.hidden = true;
    var body = panel._body;
    body.textContent = '';

    var box = el('div', 'sd__lock');
    box.appendChild(el('h3', null, 'Password'));
    box.appendChild(el('p', 'sd__msgline',
      'Checked by your site, not by this page. Saving is refused without it.'));

    var row = el('div', 'sd__lockrow');
    var input = document.createElement('input');
    input.type = 'password';
    input.id = 'sd-pw';
    input.autocomplete = 'current-password';
    input.setAttribute('aria-label', 'Stage door password');
    var go = el('button', 'btn btn--gold btn--sm', 'Unlock');
    go.type = 'button';
    row.appendChild(input); row.appendChild(go);
    box.appendChild(row);

    var err = el('p', 'sd__err');
    err.setAttribute('role', 'alert');
    box.appendChild(err);
    box.appendChild(el('p', 'sd__fine',
      'Set in Cloudflare under the c-dramatics Worker, Settings, Variables and '
      + 'Secrets, STAGE_DOOR_PASSWORD. Change it there if you forget it.'));
    body.appendChild(box);
    setTimeout(function () { input.focus(); }, 30);

    function attempt() {
      if (!input.value) { err.textContent = 'Type the password first.'; input.focus(); return; }
      go.disabled = true;
      err.textContent = 'Checking…';
      fetch(CD.api, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ password: input.value, verify: true })
      }).then(function (r) {
        go.disabled = false;
        if (r.ok) {
          secret = input.value;
          unlocked = true;
          afterUnlock();
          return;
        }
        if (r.status === 503) {
          err.textContent = 'No password is set on the site yet. Add STAGE_DOOR_PASSWORD as a secret on the Worker first.';
          return;
        }
        err.textContent = 'That is not the password.';
        input.select();
      }).catch(function () {
        go.disabled = false;
        err.textContent = 'Could not reach your site. Check your connection.';
      });
    }

    go.addEventListener('click', attempt);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); attempt(); }
    });
  }

  function afterUnlock() {
    CD.markEditor();
    if (hosted) { form(); return; }
    identify();
  }

  function openDoor(timer) {
    CD.database().then(function (db) {
      if (!db) throw new Error('signed-out');
      return Promise.resolve(db.doc('site/lock').get());
    }).then(function (snap) {
      clearTimeout(timer);
      var d = CD.unwrap(snap);
      lockVersion = (snap && snap.version) || null;
      lock = (d && d.hash && d.salt) ? d : null;
      if (lock) askPassword();
      else { unlocked = true; afterUnlock(); }
    }).catch(function (err) {
      clearTimeout(timer);
      if (String(err && err.message) === 'signed-out') {
        panel._who.textContent = 'Not signed in';
        message('Sign in first', [
          'You need to be signed in to edit the site in this browser.',
          'Sign in and open this page again.'
        ]);
      } else {
        message('The door did not open', ['Close this and try again.']);
      }
    });
  }

  function askPassword() {
    panel._who.textContent = 'Locked';
    panel._foot.hidden = true;
    var body = panel._body;
    body.textContent = '';

    var box = el('div', 'sd__lock');
    box.appendChild(el('h3', null, 'Password'));
    box.appendChild(el('p', 'sd__msgline', 'Enter the stage door password to go through.'));

    var row = el('div', 'sd__lockrow');
    var input = document.createElement('input');
    input.type = 'password';
    input.id = 'sd-pw';
    input.autocomplete = 'current-password';
    input.setAttribute('aria-label', 'Stage door password');
    var go = el('button', 'btn btn--gold btn--sm', 'Unlock');
    go.type = 'button';
    row.appendChild(input); row.appendChild(go);
    box.appendChild(row);

    var err = el('p', 'sd__err');
    err.setAttribute('role', 'alert');
    box.appendChild(err);
    box.appendChild(el('p', 'sd__fine',
      'Forgotten it? Ask whoever set this site up — they can clear it for you.'));

    body.appendChild(box);
    setTimeout(function () { input.focus(); }, 30);

    function attempt() {
      var wait = Math.ceil((blockedUntil - Date.now()) / 1000);
      if (wait > 0) {
        err.textContent = 'Too many tries. Wait ' + wait + ' second' + (wait === 1 ? '' : 's') + '.';
        return;
      }
      if (!input.value) { err.textContent = 'Type the password first.'; input.focus(); return; }

      go.disabled = true;
      err.textContent = 'Checking…';

      derive(input.value, lock.salt, lock.iterations || ITERATIONS).then(function (h) {
        go.disabled = false;
        if (h === lock.hash) {
          attempts = 0;
          unlocked = true;
          afterUnlock();
        } else {
          attempts++;
          if (attempts >= 5) blockedUntil = Date.now() + 15000;
          else if (attempts >= 3) blockedUntil = Date.now() + 3000;
          err.textContent = 'That is not the password.';
          input.select();
        }
      }).catch(function () {
        go.disabled = false;
        err.textContent = 'This browser cannot check the password here. Open the site over https.';
      });
    }

    go.addEventListener('click', attempt);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); attempt(); }
    });
  }

  function identify() {
    panel._body.textContent = '';
    panel._body.appendChild(el('p', 'sd__intro', 'Checking who you are…'));

    var userP = CD.runtimeReady().then(function (ok) {
      return ok ? window.claude.use('user') : null;
    }).catch(function () { return null; });

    userP.then(function (user) {
      if (!user) {
        panel._who.textContent = 'Not signed in';
        message('Sign in first', [
          'The door needs to know who you are before it lets you change anything.'
        ]);
        return;
      }
      return Promise.all([
        Promise.resolve(user.canEdit ? user.canEdit() : false).catch(function () { return false; }),
        Promise.resolve(user.me ? user.me() : null).catch(function () { return null; })
      ]).then(function (u) {
        var canEdit = u[0] === true;
        var name = (u[1] && u[1].name) || '';
        panel._who.textContent = name ? 'Signed in as ' + name : 'Signed in';

        if (!canEdit) {
          message('You do not have editing rights', [
            'The password got you through the door, but only the owner of this site and the people it has been shared with as editors can change it.',
            'Ask whoever set it up to share it with you as an editor.'
          ]);
          return;
        }
        form();
      });
    });
  }


  // ── Productions ────────────────────────────────────────────────────

  var draft = [];          // the record, as it stands in this panel
  var assetsNs;            // resolved once, null for anyone who may not upload

  function freshId() {
    return 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function useAssets() {
    if (assetsNs !== undefined) return Promise.resolve(assetsNs);
    return CD.runtimeReady().then(function (ok) {
      return ok ? window.claude.use('assets') : null;
    }).catch(function () { return null; }).then(function (a) { assetsNs = a; return a; });
  }

  // Photographs off a phone are several megabytes and would make the page
  // crawl, so they are scaled down and re-encoded here before they are sent.
  function shrink(file, maxW, quality) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var scale = Math.min(1, maxW / img.naturalWidth);
        var w = Math.max(1, Math.round(img.naturalWidth * scale));
        var h = Math.max(1, Math.round(img.naturalHeight * scale));
        var c = document.createElement('canvas');
        c.width = w; c.height = h;
        c.getContext('2d').drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) { b ? resolve(b) : reject(new Error('encode')); },
                 'image/jpeg', quality || 0.8);
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('decode')); };
      img.src = url;
    });
  }

  function readAsDataURL(blob) {
    return new Promise(function (resolve, reject) {
      var fr = new FileReader();
      fr.onload = function () { resolve(fr.result); };
      fr.onerror = function () { reject(new Error('read')); };
      fr.readAsDataURL(blob);
    });
  }

  function showsSection() {
    var fs = el('fieldset', 'sd__set');
    fs.appendChild(el('legend', null, 'The record'));
    fs.appendChild(el('p', 'sd__note',
      'One row per production, in the order they appear on the page. Photographs are '
      + 'scaled down before they are stored, so a picture straight off a phone is fine.'));

    var list = el('div', 'sd__shows');
    fs.appendChild(list);

    var add = el('button', 'btn btn--ghost btn--sm', 'Add a production');
    add.type = 'button';
    add.addEventListener('click', function () {
      draft.push({ id: freshId(), title: '', year: '', by: '', desc: '', photo: '' });
      paint();
      var fields = list.querySelectorAll('.sd__show input[type="text"]');
      if (fields.length) fields[fields.length - 2].focus();
    });
    fs.appendChild(add);

    function paint() {
      list.textContent = '';
      if (!draft.length) {
        list.appendChild(el('p', 'sd__none', 'No productions yet.'));
        return;
      }
      draft.forEach(function (show, i) { list.appendChild(row(show, i, paint)); });
    }
    paint();
    return fs;
  }

  function row(show, index, repaint) {
    var wrap = el('div', 'sd__show');

    // picture
    var pic = el('div', 'sd__showpic');
    var frame = el('div', 'sd__thumb');
    if (show.photo) {
      var im = document.createElement('img');
      im.src = CD.photoSrc(show.photo);
      im.alt = '';
      frame.appendChild(im);
    } else {
      frame.appendChild(el('span', null, 'No photo'));
    }
    pic.appendChild(frame);

    var file = document.createElement('input');
    file.type = 'file';
    file.accept = 'image/*';
    file.className = 'sd__file';
    file.id = 'sd-file-' + show.id;

    var pickLabel = el('label', 'btn btn--ghost btn--sm', show.photo ? 'Replace photo' : 'Add photo');
    pickLabel.htmlFor = file.id;

    var picNote = el('p', 'sd__hint', '');
    pic.appendChild(file);
    pic.appendChild(pickLabel);

    if (show.photo) {
      var drop = el('button', 'sd__mini', 'Remove photo');
      drop.type = 'button';
      drop.addEventListener('click', function () { show.photo = ''; repaint(); });
      pic.appendChild(drop);
    }
    pic.appendChild(picNote);

    file.addEventListener('change', function () {
      var f = file.files && file.files[0];
      if (!f) return;
      picNote.textContent = 'Preparing…';
      // Hosted, there is nowhere to upload to, so the picture is carried
      // inside content.json. Smaller, because every visitor downloads it.
      (backend
        ? shrink(f, 1600, 0.82).then(readAsDataURL).then(function (dataUrl) {
            picNote.textContent = 'Uploading…';
            return fetch(CD.api, {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ password: secret, photo: dataUrl })
            }).then(function (r) {
              if (!r.ok) throw new Error('upload');
              return r.json();
            }).then(function (d) { return d.id; });
          })
        : hosted
        ? shrink(f, 1200, 0.74).then(readAsDataURL)
        : useAssets().then(function (a) {
            if (!a) throw new Error('no-assets');
            return shrink(f, 1600, 0.82).then(function (blob) {
              picNote.textContent = 'Uploading…';
              return a.upload(blob);
            }).then(function (res) { return res.id; });
          })
      ).then(function (ref) {
        show.photo = ref;
        repaint();
      }).catch(function (e) {
        picNote.textContent = String(e && e.message) === 'no-assets'
          ? 'Your account may not upload photographs here.'
          : 'That picture would not upload. Try a JPEG or PNG.';
      });
    });

    wrap.appendChild(pic);

    // words
    var fields = el('div', 'sd__showfields');
    function field(label, key, type) {
      var f = el('div', 'sd__field');
      var id = 'sd-' + show.id + '-' + key;
      var l = el('label', null, label); l.htmlFor = id; f.appendChild(l);
      var input = type === 'textarea' ? document.createElement('textarea')
                                      : document.createElement('input');
      if (type === 'textarea') input.rows = 3; else input.type = 'text';
      input.id = id;
      input.value = show[key] || '';
      input.addEventListener('input', function () { show[key] = input.value; });
      f.appendChild(input);
      return f;
    }
    var pair = el('div', 'sd__grid');
    pair.appendChild(field('Production', 'title'));
    pair.appendChild(field('Year', 'year'));
    fields.appendChild(pair);
    fields.appendChild(field('Writer and director', 'by'));
    fields.appendChild(field('Description', 'desc', 'textarea'));
    wrap.appendChild(fields);

    // order and removal
    var acts = el('div', 'sd__showacts');
    function act(label, enabled, fn) {
      var btn = el('button', 'sd__mini', label);
      btn.type = 'button';
      btn.disabled = !enabled;
      btn.addEventListener('click', fn);
      acts.appendChild(btn);
    }
    act('Move up', index > 0, function () {
      var t = draft[index - 1]; draft[index - 1] = draft[index]; draft[index] = t; repaint();
    });
    act('Move down', index < draft.length - 1, function () {
      var t = draft[index + 1]; draft[index + 1] = draft[index]; draft[index] = t; repaint();
    });
    act('Delete', true, function () {
      if (confirmDelete(show)) { draft.splice(index, 1); repaint(); }
    });
    wrap.appendChild(acts);

    return wrap;
  }

  // The frame refuses window.confirm, so the row asks for itself.
  var pendingDelete = null;
  function confirmDelete(show) {
    if (pendingDelete === show.id) { pendingDelete = null; return true; }
    pendingDelete = show.id;
    say('Press Delete again on "' + (show.title || 'that row') + '" to remove it.', 'bad');
    setTimeout(function () { if (pendingDelete === show.id) pendingDelete = null; }, 5000);
    return false;
  }

  // ── The form ───────────────────────────────────────────────────────

  function form() {
    var body = panel._body;
    body.textContent = '';
    panel._bar.textContent = '';
    tabs = []; current = -1;

    draft = CD.shows();

    addTab('The show', showFields, { save: true });
    addTab('The record', function () { return showsSection(); }, { save: true });

    if (backend) {
      addTab('Registrations', function () {
        return listSection({
          legend: 'Cast and crew registrations',
          ask: 'registrations',
          empty: 'Nobody has registered yet.',
          one: 'One registration.',
          many: ' registrations, newest first.',
          title: function (i) { return (i.first || '') + ' ' + (i.last || ''); },
          tag: function (i) { return i.kind === 'crew' ? 'Crew' : 'Cast'; },
          lines: function (i) {
            return [
              i.email, i.phone,
              i.minor ? 'Under 18 \u2014 needs a parent or guardian' : '',
              i.role ? (i.kind === 'crew' ? 'Would like to do: ' : 'Experience: ') + i.role : '',
              i.other, i.link,
              i.cvName ? 'CV: ' + i.cvName : ''
            ];
          },
          body: function (i) { return i.about; },
          file: function (i) { return i.cv ? { id: i.cv, name: i.cvName || 'CV' } : null; }
        });
      });

      addTab('Enquiries', function () {
        return listSection({
          legend: 'From the contact page',
          ask: 'messages',
          empty: 'No enquiries yet.',
          one: 'One enquiry.',
          many: ' enquiries, newest first.',
          title: function (i) { return i.subject || '(no subject)'; },
          tag: function (i) { return i.nature || ''; },
          lines: function (i) {
            return [(i.first || '') + ' ' + (i.last || '') + ' <' + i.email + '>', i.org, i.phone];
          },
          body: function (i) { return i.body; }
        });
      });

      addTab('Casting form', function () { return enquiriesSection(); });
      addTab('Mailing list', function () { return signupsSection(); });
      addTab('Newsletter', function () { return newsletterSection(); });
    }

    addTab('Password', function () { return passwordSection(); });

    if (!openTabFromHash()) showTab(0);
  }

  // The fields that make up the page: show dates, box office, the lot.
  function showFields() {
    var content = CD.get();
    var wrap = el('div');

    if (backend) {
      wrap.appendChild(el('p', 'sd__intro',
        'Changes go live on your site the moment you save. Nothing to upload, '
        + 'nothing to download.'));
    } else if (hosted) {
      var mode = el('div', 'sd__warn');
      mode.appendChild(el('strong', null, 'This edits a file, not your live site.'));
      mode.appendChild(document.createTextNode(
        ' Make your changes, press Download content.json, then upload that file beside '
        + 'index.html on your host. Nothing on the website changes until you do.'));
      wrap.appendChild(mode);
      panel._save.textContent = 'Download content.json';
    } else {
      wrap.appendChild(el('p', 'sd__intro',
        'Changes go live on your site the moment you save.'));
    }

    if (!backend && !lock) {
      var warn = el('div', 'sd__warn');
      warn.appendChild(el('strong', null, 'No password set.'));
      warn.appendChild(document.createTextNode(
        ' Anyone who reaches this page can change the site. Set one under Password.'));
      wrap.appendChild(warn);
    }

    CD.SCHEMA.forEach(function (g) {
      var fs = el('fieldset', 'sd__set');
      fs.appendChild(el('legend', null, g.group));
      if (g.note) fs.appendChild(el('p', 'sd__note', g.note));

      var grid = el('div', 'sd__grid');
      g.fields.forEach(function (f) {
        var box = el('div', 'sd__field' + (f.type === 'textarea' ? ' sd__field--wide' : ''));
        var id = 'sd-' + f.key;
        var lab = el('label', null, f.label);
        lab.htmlFor = id;
        box.appendChild(lab);

        var input;
        if (f.type === 'textarea') { input = document.createElement('textarea'); input.rows = 3; }
        else { input = document.createElement('input'); input.type = f.type || 'text'; }
        input.id = id;
        input.value = content[f.key] == null ? '' : content[f.key];
        if (f.link) input.placeholder = 'https://';
        box.appendChild(input);
        if (f.hint) box.appendChild(el('span', 'sd__hint', f.hint));

        inputs[f.key] = input;
        grid.appendChild(box);
      });
      fs.appendChild(grid);
      wrap.appendChild(fs);
    });

    return wrap;
  }

  // Everyone who has filled in the casting form. These are written down
  // before the email is attempted, so this list is the one that cannot lie.
  function enquiriesSection() {
    var fs = el('fieldset', 'sd__set sd__set--asks');
    fs.appendChild(el('legend', null, 'Who has written in'));

    var note = el('p', 'sd__note', 'Loading\u2026');
    fs.appendChild(note);

    var list = el('div', 'sd__asks');
    fs.appendChild(list);

    function when(ms) {
      try {
        return new Date(ms).toLocaleString(undefined,
          { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      } catch (e) { return ''; }
    }

    function paint(items) {
      list.textContent = '';
      if (!items.length) {
        note.textContent = 'Nobody yet. They will appear here as they come in, '
          + 'whether or not the email reaches you.';
        return;
      }
      note.textContent = items.length === 1
        ? 'One person so far.'
        : items.length + ' people so far, newest first.';

      items.forEach(function (item) {
        var card = el('article', 'sd__ask');
        var head = el('div', 'sd__ask-head');
        head.appendChild(el('strong', null, item.name || 'No name given'));
        head.appendChild(el('span', 'sd__ask-when', when(item.when)));
        card.appendChild(head);
        card.appendChild(el('p', 'sd__ask-contact', item.contact || ''));
        if (item.what) card.appendChild(el('p', 'sd__ask-what', 'Would like to try: ' + item.what));
        if (item.note) card.appendChild(el('p', 'sd__ask-note', item.note));

        var drop = el('button', 'sd__mini', 'Delete');
        drop.type = 'button';
        drop.addEventListener('click', function () {
          if (drop.dataset.sure !== 'yes') {
            drop.dataset.sure = 'yes';
            drop.textContent = 'Press again';
            setTimeout(function () {
              if (!drop.isConnected) return;
              drop.dataset.sure = '';
              drop.textContent = 'Delete';
            }, 5000);
            return;
          }
          drop.disabled = true;
          fetch(CD.api, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ password: secret, forget: item.key })
          }).then(function (r) {
            if (!r.ok) throw new Error('http');
            card.remove();
          }).catch(function () {
            drop.disabled = false;
            drop.textContent = 'Would not delete';
          });
        });
        card.appendChild(drop);
        list.appendChild(card);
      });
    }

    fetch(CD.api, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ password: secret, enquiries: true })
    }).then(function (r) {
      if (!r.ok) throw new Error('http');
      return r.json();
    }).then(function (d) {
      paint(Array.isArray(d && d.list) ? d.list : []);
    }).catch(function () {
      note.textContent = 'Could not read these just now. Close the stage door and open it again.';
    });

    return fs;
  }

  // Everyone waiting to hear about the play, the auditions and the tickets.
  function signupsSection() {
    var fs = el('fieldset', 'sd__set sd__set--asks');
    fs.appendChild(el('legend', null, 'Keep me posted list'));

    var note = el('p', 'sd__note', 'Loading\u2026');
    fs.appendChild(note);

    var tools = el('div', 'sd__tools');
    fs.appendChild(tools);

    var list = el('div', 'sd__asks');
    fs.appendChild(list);

    function paint(items) {
      list.textContent = '';
      tools.textContent = '';

      if (!items.length) {
        note.textContent = 'Nobody yet. Anyone who signs up on the site appears here.';
        return;
      }
      var on = items.filter(function (i) { return i.confirmed; }).length;
      var stuck = items.length - on;
      note.textContent = (on === 1 ? 'One person is on the list.'
                                   : on + ' people are on the list.')
        + (stuck ? ' ' + stuck + (stuck === 1 ? ' signed up' : ' signed up')
            + ' while confirmation was switched on and never pressed the link, so '
            + (stuck === 1 ? 'they are' : 'they are') + ' not sent to. '
            + 'Put them on, or remove them.' : '');

      // For the day there is something to announce and a mail tool to do
      // it with. Addresses only, comma separated, ready to paste.
      var copy = el('button', 'sd__mini', 'Copy all addresses');
      copy.type = 'button';
      copy.addEventListener('click', function () {
        var line = items.filter(function (i) { return i.confirmed; })
          .map(function (i) { return i.email; }).join(', ');
        try {
          navigator.clipboard.writeText(line).then(function () {
            copy.textContent = 'Copied ' + items.length;
            setTimeout(function () {
              if (copy.isConnected) copy.textContent = 'Copy all addresses';
            }, 2500);
          }, function () { copy.textContent = 'Could not copy'; });
        } catch (err) { copy.textContent = 'Could not copy'; }
      });
      tools.appendChild(copy);

      // Clearing out test entries one at a time is a lot of pressing, so
      // the ticks let a batch go in one action.
      var picked = [];
      var wipe = el('button', 'sd__mini sd__mini--warn', 'Remove ticked');
      wipe.type = 'button';
      wipe.hidden = true;
      function countPicked() {
        picked = items.filter(function (i) { return i.picked; });
        wipe.hidden = !picked.length;
        wipe.dataset.sure = '';
        wipe.textContent = picked.length === 1
          ? 'Remove the 1 ticked' : 'Remove the ' + picked.length + ' ticked';
      }
      wipe.addEventListener('click', function () {
        if (wipe.dataset.sure !== 'yes') {
          wipe.dataset.sure = 'yes';
          wipe.textContent = 'Press again to remove ' + picked.length;
          setTimeout(function () {
            if (wipe.isConnected && wipe.dataset.sure === 'yes') countPicked();
          }, 5000);
          return;
        }
        wipe.disabled = true;
        wipe.textContent = 'Removing\u2026';
        var going = picked.slice();
        Promise.all(going.map(function (i) {
          return fetch(CD.api, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ password: secret, forget: i.key })
          }).then(function (r) { return r.ok; }, function () { return false; });
        })).then(function (results) {
          wipe.disabled = false;
          var gone = going.filter(function (i, n) { return results[n]; });
          var left = items.filter(function (i) { return gone.indexOf(i) < 0; });
          items.length = 0;
          left.forEach(function (i) { i.picked = false; items.push(i); });
          paint(items);
          if (gone.length < going.length) {
            note.textContent = 'Some would not remove. Try those again.';
          }
        });
      });
      tools.appendChild(wipe);

      items.forEach(function (item) {
        var row = el('article', 'sd__ask sd__ask--thin');
        var head = el('div', 'sd__ask-head');

        var tick = document.createElement('input');
        tick.type = 'checkbox';
        tick.className = 'sd__tick';
        tick.checked = !!item.picked;
        tick.setAttribute('aria-label', 'Select ' + (item.name || item.email));
        tick.addEventListener('change', function () {
          item.picked = tick.checked;
          countPicked();
        });
        head.appendChild(tick);

        head.appendChild(el('strong', null, item.name || item.email));
        head.appendChild(el('span', 'sd__ask-when',
          (item.lang === 'mt' ? 'Malti' : 'English')
          + (item.confirmed ? '' : ' \u00b7 not on the list')));
        row.appendChild(head);
        if (item.name) row.appendChild(el('p', 'sd__ask-contact', item.email));

        if (!item.confirmed) {
          var add = el('button', 'sd__mini', 'Put on the list');
          add.type = 'button';
          add.addEventListener('click', function () {
            add.disabled = true;
            add.textContent = 'Adding\u2026';
            fetch(CD.api, {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ password: secret, approve: item.key })
            }).then(function (r) {
              if (!r.ok) throw new Error('no');
              item.confirmed = true;
              paint(items);
            }).catch(function () {
              add.disabled = false;
              add.textContent = 'Could not add';
            });
          });
          row.appendChild(add);
        }

        var drop = el('button', 'sd__mini', 'Remove');
        drop.type = 'button';
        drop.addEventListener('click', function () {
          if (drop.dataset.sure !== 'yes') {
            drop.dataset.sure = 'yes';
            drop.textContent = 'Press again';
            setTimeout(function () {
              if (!drop.isConnected) return;
              drop.dataset.sure = '';
              drop.textContent = 'Remove';
            }, 5000);
            return;
          }
          drop.disabled = true;
          fetch(CD.api, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ password: secret, forget: item.key })
          }).then(function (r) {
            if (!r.ok) throw new Error('http');
            row.remove();
          }).catch(function () {
            drop.disabled = false;
            drop.textContent = 'Would not remove';
          });
        });
        row.appendChild(drop);
        list.appendChild(row);
      });
      countPicked();
    }

    fetch(CD.api, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ password: secret, signups: true })
    }).then(function (r) {
      if (!r.ok) throw new Error('http');
      return r.json();
    }).then(function (d) {
      paint(Array.isArray(d && d.list) ? d.list : []);
    }).catch(function () {
      note.textContent = 'Could not read these just now. Close the stage door and open it again.';
    });

    return fs;
  }

  // One list, several shapes. Registrations and enquiries differ only in
  // what they put on each row.
  function listSection(spec) {
    var fs = el('fieldset', 'sd__set sd__set--asks');
    fs.appendChild(el('legend', null, spec.legend));
    var note = el('p', 'sd__note', 'Loading\u2026');
    fs.appendChild(note);
    var list = el('div', 'sd__asks');
    fs.appendChild(list);

    function when(ms) {
      try {
        return new Date(ms).toLocaleString(undefined,
          { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      } catch (e) { return ''; }
    }

    function paint(items) {
      list.textContent = '';
      if (!items.length) { note.textContent = spec.empty; return; }
      note.textContent = items.length === 1 ? spec.one : items.length + spec.many;

      items.forEach(function (item) {
        var card = el('article', 'sd__ask');
        var head = el('div', 'sd__ask-head');
        head.appendChild(el('strong', null, String(spec.title(item)).trim()));
        var tag = spec.tag && spec.tag(item);
        head.appendChild(el('span', 'sd__ask-when',
          (tag ? tag + ' \u00b7 ' : '') + when(item.when)));
        card.appendChild(head);

        (spec.lines(item) || []).forEach(function (line) {
          if (line && String(line).trim()) {
            card.appendChild(el('p', 'sd__ask-contact', String(line).trim()));
          }
        });

        var text = spec.body && spec.body(item);
        if (text) card.appendChild(el('p', 'sd__ask-note', text));

        var file = spec.file && spec.file(item);
        if (file) {
          var a = el('a', 'sd__mini', 'Open ' + file.name);
          a.href = CD.api + '?cv=' + encodeURIComponent(file.id)
                 + '&k=' + encodeURIComponent(secret);
          a.target = '_blank';
          a.rel = 'noopener';
          card.appendChild(a);
        }

        var drop = el('button', 'sd__mini', 'Delete');
        drop.type = 'button';
        drop.addEventListener('click', function () {
          if (drop.dataset.sure !== 'yes') {
            drop.dataset.sure = 'yes';
            drop.textContent = 'Press again';
            setTimeout(function () {
              if (!drop.isConnected) return;
              drop.dataset.sure = ''; drop.textContent = 'Delete';
            }, 5000);
            return;
          }
          drop.disabled = true;
          fetch(CD.api, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ password: secret, forget: item.key })
          }).then(function (r) {
            if (!r.ok) throw new Error('http');
            card.remove();
          }).catch(function () {
            drop.disabled = false; drop.textContent = 'Would not delete';
          });
        });
        card.appendChild(drop);
        list.appendChild(card);
      });
    }

    var ask = {};
    ask.password = secret;
    ask[spec.ask] = true;
    fetch(CD.api, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(ask)
    }).then(function (r) {
      if (!r.ok) throw new Error('http');
      return r.json();
    }).then(function (d) {
      paint(Array.isArray(d && d.list) ? d.list : []);
    }).catch(function () {
      note.textContent = 'Could not read these just now. Reload the page.';
    });

    return fs;
  }

  // Write one, send it to yourself first, then send it to everybody.
  function newsletterSection() {
    var fs = el('fieldset', 'sd__set');
    fs.appendChild(el('legend', null, 'Write a newsletter'));
    fs.appendChild(el('p', 'sd__note',
      'It goes only to people who confirmed their address. Every copy carries '
      + 'their own unsubscribe link at the bottom.'));

    var grid = el('div', 'sd__grid');
    var sWrap = el('div', 'sd__field sd__field--wide');
    var sLab = el('label', null, 'Subject');
    sLab.htmlFor = 'nl-subject';
    var subject = document.createElement('input');
    subject.type = 'text'; subject.id = 'nl-subject';
    sWrap.appendChild(sLab); sWrap.appendChild(subject);
    grid.appendChild(sWrap);

    var bWrap = el('div', 'sd__field sd__field--wide');
    var bLab = el('label', null, 'Message');
    bLab.htmlFor = 'nl-body';
    var bodyBox = document.createElement('textarea');
    bodyBox.rows = 12; bodyBox.id = 'nl-body';
    bWrap.appendChild(bLab); bWrap.appendChild(bodyBox);
    bWrap.appendChild(el('span', 'sd__hint',
      'Plain text. Line breaks are kept; there is no formatting and no images.'));
    grid.appendChild(bWrap);
    fs.appendChild(grid);

    // How many people this will actually reach, fetched now rather than
    // discovered after pressing Send.
    var count = el('span', 'sd__count', 'Counting the list\u2026');
    fs.appendChild(count);

    var note = el('p', 'sd__note', '');
    var actions = el('div', 'sd__tools');

    var preview = el('button', 'btn btn--ghost btn--sm', 'Preview');
    preview.type = 'button';
    var test = el('button', 'btn btn--ghost btn--sm', 'Send a test to me');
    test.type = 'button';
    var send = el('button', 'btn btn--gold btn--sm', 'Send to the list');
    send.type = 'button';

    // Sending to real people is not undoable, so it asks once.
    var armed = false;
    var sendId = null;

    function post(payload, then) {
      fetch(CD.api, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(Object.assign({ password: secret }, payload))
      }).then(function (r) {
        return r.json().then(function (d) { then(r.status, d); },
                             function () { then(r.status, {}); });
      }).catch(function () { then(0, {}); });
    }

    test.addEventListener('click', function () {
      if (!subject.value.trim() || !bodyBox.value.trim()) {
        note.textContent = 'It needs a subject and a message.';
        return;
      }
      test.disabled = true;
      note.textContent = 'Sending a test\u2026';
      post({ testSend: { subject: subject.value, body: bodyBox.value } }, function (st, d) {
        test.disabled = false;
        if (st !== 200 || !d.ok) {
          note.textContent = 'The test did not go. Check the email settings on the Worker.';
          return;
        }
        note.textContent = d.via === 'resend'
          ? 'Sent to your own address through Resend \u2014 exactly what the list will get.'
          : 'Sent to your own address through Cloudflare. It looks right, but Resend is not '
            + 'set up yet, so the list cannot be sent to.';
      });
    });

    send.addEventListener('click', function () {
      if (!subject.value.trim() || !bodyBox.value.trim()) {
        note.textContent = 'It needs a subject and a message.';
        return;
      }
      if (!armed) {
        armed = true;
        send.textContent = 'Press again to send for real';
        note.textContent = 'This goes to real people and cannot be taken back.';
        setTimeout(function () {
          if (!send.isConnected) return;
          armed = false; send.textContent = 'Send to the list';
        }, 8000);
        return;
      }
      armed = false;
      send.disabled = true;
      send.textContent = 'Sending\u2026';
      note.textContent = '';
      post({ broadcast: { subject: subject.value, body: bodyBox.value, id: sendId } },
        function (st, d) {
          send.disabled = false;
          if (st === 503) {
            send.textContent = 'Send to the list';
            note.textContent = 'No sending service is set up yet. Add the Resend key to the Worker.';
            return;
          }
          if (st !== 200) {
            send.textContent = 'Send to the list';
            note.textContent = 'That did not go through.';
            return;
          }
          sendId = d.id;
          var parts = ['Sent to ' + d.sent + '.'];
          if (d.failed) parts.push(d.failed + ' would not go.');
          if (d.remaining) {
            parts.push(d.remaining + ' still to go \u2014 press Send again to carry on. '
              + 'Nobody gets it twice.');
            send.textContent = 'Send to the rest';
          } else {
            parts.push('That is everybody.');
            send.textContent = 'Send to the list';
            sendId = null;
          }
          note.textContent = parts.join(' ');
        });
    });

    post({ signups: true }, function (st, d) {
      var list = (d && d.list) || [];
      var on = list.filter(function (p) { return p.confirmed; }).length;
      var waiting = list.length - on;
      if (!on) {
        count.textContent = 'Nobody has confirmed an address yet, so there is nobody to send to.';
        send.disabled = true;
        return;
      }
      var bits = [];
      bits.push(on === 1 ? '1 person will get this.' : on + ' people will get this.');
      if (waiting) bits.push(waiting + (waiting === 1 ? ' has' : ' have')
        + ' not confirmed yet and will not.');
      if (on > 100) bits.push('Over 100, so it goes out across more than one day.');
      count.textContent = bits.join(' ');
    });

    actions.appendChild(preview);
    actions.appendChild(test);
    actions.appendChild(send);
    fs.appendChild(actions);
    fs.appendChild(note);

    // The real email, rendered by the Worker and shown in a frame.
    var stage = el('div', 'sd__preview');
    stage.hidden = true;
    var frame = document.createElement('iframe');
    frame.title = 'What the email will look like';
    frame.setAttribute('sandbox', '');
    stage.appendChild(frame);
    fs.appendChild(stage);

    preview.addEventListener('click', function () {
      if (!stage.hidden) {
        stage.hidden = true;
        preview.textContent = 'Preview';
        return;
      }
      if (!bodyBox.value.trim()) {
        note.textContent = 'Write something first and I will show you how it lands.';
        return;
      }
      preview.disabled = true;
      fetch(CD.api, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          password: secret,
          previewEmail: { subject: subject.value, body: bodyBox.value, lang: 'en' }
        })
      }).then(function (r) { return r.text(); }).then(function (html) {
        preview.disabled = false;
        frame.srcdoc = html;
        stage.hidden = false;
        preview.textContent = 'Hide the preview';
        note.textContent = '';
      }).catch(function () {
        preview.disabled = false;
        note.textContent = 'Could not build the preview.';
      });
    });

    // What has gone out before.
    var past = el('div', 'sd__asks');
    fs.appendChild(el('legend', null, 'Already sent'));
    fs.appendChild(past);
    post({ broadcasts: true }, function (st, d) {
      var list = (d && d.list) || [];
      if (!list.length) { past.appendChild(el('p', 'sd__note', 'Nothing sent yet.')); return; }
      list.forEach(function (b) {
        var card = el('article', 'sd__ask sd__ask--thin');
        var head = el('div', 'sd__ask-head');
        head.appendChild(el('strong', null, b.subject || '(no subject)'));
        var when = '';
        try { when = new Date(b.at).toLocaleString(undefined,
          { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) {}
        head.appendChild(el('span', 'sd__ask-when', b.sent + ' sent \u00b7 ' + when));
        card.appendChild(head);

        // Clearing a test send out of the history. It only removes the
        // note of it here; an email that has gone cannot be unsent.
        var drop = el('button', 'sd__mini', 'Remove from the list');
        drop.type = 'button';
        drop.addEventListener('click', function () {
          if (drop.dataset.sure !== 'yes') {
            drop.dataset.sure = 'yes';
            drop.textContent = 'Press again';
            setTimeout(function () {
              if (!drop.isConnected) return;
              drop.dataset.sure = '';
              drop.textContent = 'Remove from the list';
            }, 5000);
            return;
          }
          drop.disabled = true;
          fetch(CD.api, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ password: secret, forget: b.key })
          }).then(function (r) {
            if (!r.ok) throw new Error('http');
            card.remove();
            if (!past.querySelector('.sd__ask')) {
              past.appendChild(el('p', 'sd__note', 'Nothing sent yet.'));
            }
          }).catch(function () {
            drop.disabled = false;
            drop.textContent = 'Would not remove';
          });
        });
        card.appendChild(drop);

        past.appendChild(card);
      });
    });

    return fs;
  }

  function passwordSection() {
    var fs = el('fieldset', 'sd__set sd__set--lock');
    fs.appendChild(el('legend', null, 'Stage door password'));

    if (backend) {
      fs.appendChild(el('p', 'sd__note',
        'Your password is kept by Cloudflare, not by this page, which is what makes '
        + 'it worth having. To change it, open the c-dramatics Worker in the Cloudflare '
        + 'dashboard, go to Settings, then Variables and Secrets, and edit '
        + 'STAGE_DOOR_PASSWORD. The change takes effect after the Worker redeploys.'));
      return fs;
    }
    fs.appendChild(el('p', 'sd__note', lock
      ? 'A password is set. Type a new one to change it, or remove it altogether.'
      : 'No password yet. Anything over twelve characters is worth having; a short one can be guessed.'));

    var grid = el('div', 'sd__grid');

    var w1 = el('div', 'sd__field');
    var l1 = el('label', null, lock ? 'New password' : 'Password');
    l1.htmlFor = 'sd-pw1'; w1.appendChild(l1);
    var pw1 = document.createElement('input');
    pw1.type = 'password'; pw1.id = 'sd-pw1'; pw1.autocomplete = 'new-password';
    w1.appendChild(pw1); grid.appendChild(w1);

    var w2 = el('div', 'sd__field');
    var l2 = el('label', null, 'Type it again');
    l2.htmlFor = 'sd-pw2'; w2.appendChild(l2);
    var pw2 = document.createElement('input');
    pw2.type = 'password'; pw2.id = 'sd-pw2'; pw2.autocomplete = 'new-password';
    w2.appendChild(pw2); grid.appendChild(w2);

    fs.appendChild(grid);

    var row = el('div', 'sd__lockrow');
    var set = el('button', 'btn btn--ghost btn--sm', lock ? 'Change password' : 'Set password');
    set.type = 'button';
    row.appendChild(set);

    if (lock) {
      var rm = el('button', 'btn btn--ghost btn--sm', 'Remove password');
      rm.type = 'button';
      rm.addEventListener('click', function () {
        writeLock(null, rm, note);
      });
      row.appendChild(rm);
    }
    fs.appendChild(row);

    var note = el('p', 'sd__err');
    note.setAttribute('role', 'status');
    fs.appendChild(note);

    set.addEventListener('click', function () {
      if (pw1.value.length < 8) { note.textContent = 'Use at least eight characters.'; pw1.focus(); return; }
      if (pw1.value !== pw2.value) { note.textContent = 'The two do not match.'; pw2.focus(); return; }
      if (!subtle()) { note.textContent = 'This browser cannot hash a password here. Open the site over https.'; return; }

      set.disabled = true;
      note.textContent = 'Setting…';
      var salt = newSalt();
      derive(pw1.value, salt, ITERATIONS).then(function (h) {
        return writeLock({ salt: salt, hash: h, iterations: ITERATIONS }, set, note);
      }).then(function () {
        pw1.value = ''; pw2.value = '';
      }).catch(function () {}).then(function () { set.disabled = false; });
    });

    return fs;
  }

  function writeLock(value, button, note) {
    if (hosted) {
      lock = value;
      note.className = 'sd__err is-good';
      note.textContent = value
        ? 'Password set. It applies once you download content.json and upload it.'
        : 'Password removed. Download content.json and upload it to apply that.';
      return Promise.resolve();
    }
    button.disabled = true;
    note.textContent = value ? 'Saving…' : 'Removing…';
    return CD.database().then(function (db) {
      if (!db) throw new Error('no db');
      var ref = db.doc('site/lock');
      return value ? ref.set(value) : (ref.delete ? ref.delete() : ref.set({}));
    }).then(function () {
      lock = value;
      note.textContent = value ? 'Password set. It applies the next time the door is opened.'
                               : 'Password removed.';
      note.className = 'sd__err is-good';
    }).catch(function () {
      note.textContent = 'That did not save. Your account may not have editing rights.';
      note.className = 'sd__err';
    }).then(function () { button.disabled = false; });
  }

  // ── Saving the content ─────────────────────────────────────────────

  function collect() {
    var out = {};
    CD.KEYS.forEach(function (k) { if (inputs[k]) out[k] = inputs[k].value.trim(); });
    return out;
  }

  function doSave() {
    if (saving) return;
    var payload = collect();

    var bad = ['facebook', 'instagram', 'tiktok', 'youtube'].filter(function (k) {
      return payload[k] && !/^https:\/\//i.test(payload[k]);
    });
    if (bad.length) {
      say('Social links must start with https:// — check ' + bad.join(', ') + '.', 'bad');
      if (inputs[bad[0]]) inputs[bad[0]].focus();
      return;
    }

    var clean = draft
      .filter(function (s) { return (s.title || s.desc || s.photo || s.year); })
      .map(function (s) {
        return { id: s.id, title: (s.title || '').trim(), year: (s.year || '').trim(),
                 by: (s.by || '').trim(), desc: (s.desc || '').trim(), photo: s.photo || '' };
      });

    if (backend) { saveToServer(payload, clean); return; }
    if (hosted) { writeFile(payload, clean); return; }

    saving = true;
    panel._save.disabled = true;
    say('Saving…');

    CD.database().then(function (db) {
      if (!db) throw new Error('no db');
      return db.doc('site/content').set(payload).then(function () {
        return db.doc('site/shows').set({ list: clean });
      });
    }).then(function () {
      CD.render(payload);
      CD.renderShows(clean);
      draft = clean;
      say(clean.length
        ? 'Saved. The page and the record are updated.'
        : 'Saved. The page is updated.', 'good');
    }).catch(function (err) {
      var m = String((err && err.message) || err || '');
      say(/permission|denied|refus|forbid/i.test(m)
        ? 'The save was refused — your account does not have editing rights on this site.'
        : 'The save did not go through. Check your connection and try again.', 'bad');
    }).then(function () {
      saving = false;
      panel._save.disabled = false;
    });
  }


  // The save goes to the server, which checks the password again
  // before it writes anything. The site is updated for everyone at once.
  function saveToServer(content, shows) {
    saving = true;
    panel._save.disabled = true;
    say('Saving…');
    fetch(CD.api, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ password: secret, content: content, shows: shows })
    }).then(function (r) {
      if (r.status === 401) throw new Error('auth');
      if (!r.ok) throw new Error('http');
      CD.render(content);
      CD.renderShows(shows);
      draft = shows;
      say('Saved. Your site is updated.', 'good');
    }).catch(function (e) {
      say(String(e && e.message) === 'auth'
        ? 'The password was refused. Close the stage door and open it again.'
        : 'The save did not reach your site. Check your connection and try again.', 'bad');
    }).then(function () {
      saving = false;
      panel._save.disabled = false;
    });
  }

  // Writes content.json out for the user to upload. The browser does the
  // saving; this page has no way to put a file on anyone's host, and does
  // not pretend otherwise.
  function writeFile(content, shows) {
    var payload = { content: content, shows: shows };
    if (lock) payload.lock = lock;
    var text = JSON.stringify(payload, null, 2);
    var kb = Math.round(text.length / 1024);

    CD.render(content);
    CD.renderShows(shows);
    draft = shows;

    try {
      var blob = new Blob([text], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'content.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
      say(kb > 2048
        ? 'Downloaded, but content.json is ' + kb + ' KB \u2014 heavy for every visitor. Fewer or smaller photographs would help.'
        : 'content.json downloaded (' + kb + ' KB). Upload it beside index.html and the site is updated.',
        kb > 2048 ? 'bad' : 'good');
    } catch (e) {
      var ta = document.createElement('textarea');
      ta.className = 'sd__dump';
      ta.value = text;
      ta.readOnly = true;
      panel._body.insertBefore(ta, panel._body.firstChild);
      ta.focus(); ta.select();
      say('The browser would not download it. Copy the text at the top and save it as content.json.', 'bad');
    }
  }
})();
