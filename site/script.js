// C Dramatics — the bar, the menu, and the live site content.
//
// Everything editable on this page is marked in the HTML with data-field.
// The text written into the HTML is the fallback: it is what a visitor sees
// before, or instead of, anything saved through the stage door.

window.CD = (function () {
  'use strict';

  // ── Opening night ──────────────────────────────────────────────────
  // The stage door can change this. This is only the starting value.
  var DEFAULT_OPENING = '2027-12-01T19:30';

  // The fields the stage door offers, in the order they appear there.
  var SCHEMA = [
    { group: 'The first show', fields: [
      { key: 'showMonth',     label: 'Month' },
      { key: 'showDay',       label: 'Dates' },
      { key: 'showYear',      label: 'Year' },
      { key: 'showTitle',     label: 'Play' },
      { key: 'showBy',        label: 'Writer and director' },
      { key: 'showNote',      label: 'Description', type: 'textarea' },
      { key: 'showVenue',     label: 'Venue' },
      { key: 'showCurtain',   label: 'Curtain' },
      { key: 'showAuditions', label: 'Auditions' },
      { key: 'openingISO',    label: 'Opening night', type: 'datetime-local',
        hint: 'Sets the countdown on the page.' }
    ]},
    { group: 'Box office', note: 'Paste the booking link once tickets go on sale and the Buy tickets button appears by itself.', fields: [
      { key: 'ticketStatus', label: 'Where things stand' },
      { key: 'ticketOnSale', label: 'On sale' },
      { key: 'ticketPrice',  label: 'Prices' },
      { key: 'ticketUrl',    label: 'Booking link', type: 'url', link: true,
        hint: 'Leave blank until there is one.' }
    ]},
    { group: 'The company', fields: [
      { key: 'base',    label: 'Where you are based' },
      { key: 'started', label: 'Year started' },
      { key: 'members', label: 'Members' }
    ]},
    { group: 'Contact', fields: [
      { key: 'email', label: 'Email address', type: 'email' }
    ]},
    { group: 'Social links', note: 'Full addresses, starting https://. Leave one blank to grey its icon out.', fields: [
      { key: 'facebook',  label: 'Facebook',  type: 'url', link: true },
      { key: 'instagram', label: 'Instagram', type: 'url', link: true },
      { key: 'tiktok',    label: 'TikTok',    type: 'url', link: true },
      { key: 'youtube',   label: 'YouTube',   type: 'url', link: true }
    ]}
  ];

  var KEYS = [];
  SCHEMA.forEach(function (g) { g.fields.forEach(function (f) { KEYS.push(f.key); }); });

  // Whatever the HTML says is the default. Source indentation is not content,
  // so runs of whitespace collapse to single spaces.
  var defaults = {};
  KEYS.forEach(function (k) {
    var el = document.querySelector('[data-field="' + k + '"]');
    defaults[k] = el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
  });
  defaults.openingISO = DEFAULT_OPENING;
  // A link's default is whatever the page itself ships with, so a signed-out
  // visitor gets the real addresses rather than empty ones.
  ['facebook', 'instagram', 'tiktok', 'youtube'].forEach(function (k) {
    var a = document.querySelector('[data-link="' + k + '"]');
    var h = a ? a.getAttribute('href') : '';
    defaults[k] = (h && /^https:\/\//i.test(h)) ? h : '';
  });
  defaults.ticketUrl = '';

  var current = Object.assign({}, defaults);
  var lastContent = null;     // the last thing read from the database
  var canEdit = false;        // whether the person looking may change the site

  // ── Rendering ──────────────────────────────────────────────────────

  function put(key, value, edited) {
    document.querySelectorAll('[data-field="' + key + '"]').forEach(function (el) {
      el.textContent = value;
      if (el.hasAttribute('data-mailto')) el.href = 'mailto:' + value;
      // The dotted underline marks a placeholder. Once a real value has been
      // saved, it has stopped being one.
      if (edited && value) el.classList.remove('fill');
    });
  }

  function render(content) {
    if (content) lastContent = content;
    current = Object.assign({}, defaults, lastContent || {});
    var saved = lastContent || {};

    KEYS.forEach(function (k) {
      if (k === 'openingISO') return;
      if (['facebook', 'instagram', 'tiktok', 'youtube', 'ticketUrl'].indexOf(k) > -1) return;
      put(k, current[k], Object.prototype.hasOwnProperty.call(saved, k));
    });

    // Two lines are built from the show's month and year.
    var when = (current.showMonth + ' ' + current.showYear).trim();
    put('showWhen', when, !!(saved.showMonth || saved.showYear));
    put('heroDate', 'First curtain, ' + when, false);

    // Social icons. Only a real https address becomes a link, and an icon with
    // no address is shown to nobody but an editor: a dead icon in the footer
    // of a drama group's site looks like neglect.
    var live = 0;
    ['facebook', 'instagram', 'tiktok', 'youtube'].forEach(function (k) {
      var a = document.querySelector('[data-link="' + k + '"]');
      if (!a) return;
      var url = String(current[k] || '').trim();
      if (/^https:\/\//i.test(url)) {
        a.href = url;
        a.rel = 'noopener';
        a.classList.remove('fill');
        a.hidden = false;
        live++;
      } else {
        a.removeAttribute('href');
        a.classList.add('fill');
        a.hidden = !canEdit;
      }
    });
    var follow = document.getElementById('followBlock');
    if (follow) follow.hidden = (live === 0 && !canEdit);

    // The booking link decides what the box office offers. No link, no button:
    // a Buy tickets button that goes nowhere is worse than saying "not yet".
    var buy = document.getElementById('buyBtn');
    var tell = document.getElementById('tellMe');
    if (buy) {
      var tix = String(current.ticketUrl || '').trim();
      if (/^https:\/\//i.test(tix)) {
        buy.href = tix; buy.rel = 'noopener'; buy.hidden = false;
        if (tell) tell.hidden = true;
      } else {
        buy.hidden = true; buy.removeAttribute('href');
        if (tell) tell.hidden = false;
      }
    }

    countdown(current.openingISO);
  }

  function countdown(iso) {
    var el = document.getElementById('count');
    if (!el) return;
    var when = new Date(iso);
    if (isNaN(when)) { el.hidden = true; return; }
    var days = Math.ceil((when - new Date()) / 86400000);
    el.textContent = '';
    if (days > 0) {
      var b = document.createElement('b');
      b.textContent = days.toLocaleString();
      el.appendChild(b);
      el.appendChild(document.createTextNode(days === 1 ? ' day to opening night.' : ' days to opening night.'));
      el.hidden = false;
      countUp(b, days);
    } else if (days === 0) {
      var t = document.createElement('b');
      t.textContent = 'Tonight.';
      el.appendChild(t);
      el.hidden = false;
    } else {
      el.hidden = true;
    }
  }

  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── How much motion this machine can carry ─────────────────────────
  // The page runs at full speed on anything. The one effect that never
  // stops — the drifting stage lights — is switched on provisionally, then
  // judged on real frame times with it actually running. Measuring an idle
  // page proves nothing: even a slow machine idles at sixty. If frames come
  // in late, the lights settle and stay settled. The verdict is remembered.

  function smooth(on) {
    document.documentElement.classList.toggle('smooth', !!on);
    try { localStorage.setItem('cd-smooth', on ? '1' : '0'); } catch (e) {}
  }

  (function watchFrames() {
    if (still) return;
    var seen = null;
    try { seen = localStorage.getItem('cd-smooth'); } catch (e) {}
    if (seen === '1') { document.documentElement.classList.add('smooth'); return; }
    if (seen === '0') return;

    // Try it, then see.
    document.documentElement.classList.add('smooth');

    setTimeout(function () {
      var frames = 0, t0 = 0, last = 0, late = 0;
      requestAnimationFrame(function run(t) {
        if (!t0) { t0 = last = t; requestAnimationFrame(run); return; }
        var dt = t - last; last = t;
        frames++;
        if (dt > 20) late++;
        if (t - t0 < 1500) { requestAnimationFrame(run); return; }
        smooth(frames > 40 && late / frames < 0.15);
      });
    }, 1200);
  })();

  // The number counts itself up the first time it appears, once only.
  var counted = false;
  function countUp(node, target) {
    if (still || counted || target > 50000) return;
    counted = true;
    var t0 = 0, dur = 2200;
    var step = function (t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur);
      node.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))).toLocaleString();
      if (k < 1) requestAnimationFrame(step);
    };
    node.textContent = '0';
    requestAnimationFrame(step);
  }

  // Film grain. One noise tile, painted once. It no longer moves: shifting a
  // translucent layer across the whole viewport cost more than it was worth.
  (function grain() {
    var layer = document.querySelector('.grain');
    if (!layer) return;
    try {
      var n = 128, c = document.createElement('canvas');
      c.width = c.height = n;
      var ctx = c.getContext('2d');
      if (!ctx) return;
      var img = ctx.createImageData(n, n), d = img.data;
      for (var i = 0; i < d.length; i += 4) {
        var v = (Math.random() * 255) | 0;
        d[i] = d[i + 1] = d[i + 2] = v;
        d[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      layer.style.backgroundImage = 'url(' + c.toDataURL('image/png') + ')';
    } catch (e) { /* no grain, no harm */ }
  })();

  // ── The enquiry form ───────────────────────────────────────────────
  // A page hosted here cannot post anywhere or send mail of its own, so this
  // does not pretend to. It writes the enquiry out properly, copies it, and
  // hands it to the visitor's email app addressed to the company. That way
  // it lands in a real inbox, which is also how you find out about it.

  (function enquiry() {
    var form = document.getElementById('ask');
    if (!form) return;
    var status = document.getElementById('askStatus');

    function value(id) {
      var el = document.getElementById(id);
      return el ? el.value.trim() : '';
    }

    function tell(msg, kind) {
      status.textContent = msg;
      status.className = 'ask__status' + (kind ? ' is-' + kind : '');
    }

    function fallbackBox(text, to) {
      var old = document.getElementById('askDump');
      if (old) old.remove();
      var wrap = document.createElement('div');
      wrap.id = 'askDump';
      wrap.className = 'ask__dump';
      var p = document.createElement('p');
      p.textContent = 'Send this to ' + to;
      var ta = document.createElement('textarea');
      ta.readOnly = true;
      ta.rows = 8;
      ta.value = text;
      wrap.appendChild(p);
      wrap.appendChild(ta);
      form.appendChild(wrap);
      ta.focus();
      ta.select();
    }

    // The mail app, as it used to be. Only reached when there is no save
    // service to post to — a downloaded copy, or the preview on claude.ai.
    function mailFallback(name, contact) {
      var to = String(current.email || '').trim();
      var subject = 'Joining C Dramatics: ' + name;
      var body = [
        'Name: ' + name,
        'Contact: ' + contact,
        'Would like to try: ' + value('askWhat'),
        '',
        value('askNote') || '(nothing else added)'
      ].join('\n');
      var whole = 'To: ' + to + '\nSubject: ' + subject + '\n\n' + body;

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(whole).then(function () {}, function () {});
        }
      } catch (err) { /* nothing lost; the box below still appears */ }

      var opened = false;
      try {
        window.location.href = 'mailto:' + to
          + '?subject=' + encodeURIComponent(subject)
          + '&body=' + encodeURIComponent(body);
        opened = true;
      } catch (err) { /* handled below */ }

      setTimeout(function () {
        tell(opened
          ? 'Your email app should have opened with this ready. Check it over and press send — nothing has been sent yet.'
          : 'Your browser would not open an email app.', opened ? 'good' : 'bad');
        fallbackBox(whole, to || 'the address in Find us');
      }, 400);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = value('askName');
      var contact = value('askContact');
      if (!name) { tell('Add your name, so we know who we are replying to.', 'bad');
                   document.getElementById('askName').focus(); return; }
      if (!contact) { tell('Add an email address or a phone number, or we cannot answer you.', 'bad');
                      document.getElementById('askContact').focus(); return; }

      var button = form.querySelector('button[type="submit"]');
      var settle = function () { if (button) button.disabled = false; };

      if (button) button.disabled = true;
      tell('Sending\u2026');

      fetch(API, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          enquiry: {
            name: name,
            contact: contact,
            what: value('askWhat'),
            note: value('askNote'),
            extra: value('askExtra')    // the trap; a person leaves this empty
          }
        })
      }).then(function (r) {
        if (r.status === 429) {
          settle();
          tell('That one is already on its way. Give it a moment before sending another.', 'bad');
          return;
        }
        if (!r.ok) return Promise.reject(new Error('status ' + r.status));
        settle();
        tell('Sent \u2014 thank you. We will be in touch at ' + contact + '.', 'good');
        ['askName', 'askContact', 'askNote', 'askExtra'].forEach(function (id) {
          var el = document.getElementById(id);
          if (el) el.value = '';
        });
      }).catch(function () {
        settle();
        mailFallback(name, contact);
      });
    });
  })();

  // ── Shared storage ─────────────────────────────────────────────────
  // Saved content reaches anyone signed in to claude.ai who opens the page.
  // A signed-out visitor sees the text written into the HTML instead.

  // The host injects window.claude, and these scripts may run before it does.
  // Asking once and caching the answer would write the editor off for good on
  // a slow load, so wait a couple of seconds before deciding it is absent.
  var readyPromise = null;
  function runtimeReady() {
    if (!readyPromise) {
      readyPromise = new Promise(function (resolve) {
        var tries = 0;
        (function look() {
          if (window.claude && window.claude.use) return resolve(true);
          if (++tries > 24) return resolve(false);
          setTimeout(look, 100);
        })();
      });
    }
    return readyPromise;
  }

  var dbPromise = null;
  function database() {
    if (!dbPromise) {
      dbPromise = runtimeReady().then(function (ok) {
        return ok ? Promise.resolve(window.claude.use('db')).catch(function () { return null; })
                  : null;
      });
    }
    return dbPromise;
  }

  function unwrap(snap) {
    if (!snap) return null;
    if (snap.exists === false) return null;
    var d = (typeof snap.data === 'function') ? snap.data() : (snap.data || snap);
    return (d && typeof d === 'object' && !Array.isArray(d)) ? d : null;
  }

  // Subscribe once, so an edit made in the stage door shows up here without
  // a reload.
  function follow(path, apply) {
    database().then(function (db) {
      if (!db) return;
      var ref = db.doc(path);
      try {
        if (typeof ref.onSnapshot === 'function') {
          ref.onSnapshot(function (snap) { apply(unwrap(snap)); },
                         function () { /* keep what is on screen */ });
          return;
        }
      } catch (e) { /* fall through to a plain read */ }
      Promise.resolve(ref.get()).then(function (snap) { apply(unwrap(snap)); })
        .catch(function () {});
    });
  }

  // Two homes for the same content. On claude.ai it lives in the artifact's
  // database and saves instantly. Hosted anywhere else there is no database,
  // so it lives in content.json beside index.html, and the stage door writes
  // that file out for you to upload.
  var hosted = false;          // true when running outside claude.ai
  var backend = false;         // true when the site's own save service answers
  var fileData = null;         // whatever the content source held
  var API = '/api';

  // A photograph is referred to differently in each of the three homes:
  // an asset id on claude.ai, a stored id behind the save service,
  // or the picture itself when it is carried inside content.json.
  function photoSrc(ref) {
    if (/^data:image\//.test(ref)) return ref;
    if (backend) return API + '?photo=' + encodeURIComponent(ref);
    return '/_blob/' + encodeURIComponent(ref);
  }

  function useDatabase() {
    follow('site/content', function (d) { render(d); });
    follow('site/shows', function (d) { renderShows(d && d.list); });
  }

  var loaded;
  if (window.claude && window.claude.use) {
    // On claude.ai the service is there from the start. Go straight to it:
    // waiting would show the built-in words for a second and then swap them.
    useDatabase();
    loaded = Promise.resolve();
  } else {
    hosted = true;
    document.documentElement.classList.add('hosted');

    function apply(d) {
      if (!d || typeof d !== 'object') return;
      fileData = d;
      if (d.content) render(d.content);
      if (Array.isArray(d.shows)) renderShows(d.shows);
    }

    // Three places the content might live, tried in order of how good they
    // are: the save service (saves are instant), content.json (saves
    // mean uploading a file), or the words written into index.html.
    loaded = fetch(API + '?what=content', { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('no api');
      return r.json();
    }).then(function (d) {
      backend = true;
      document.documentElement.classList.add('backend');
      apply(d);
    }).catch(function () {
      return fetch('content.json', { cache: 'no-store' }).then(function (r) {
        if (!r.ok) throw new Error('no file');
        return r.json();
      }).then(apply).catch(function () {
        // Nothing stored anywhere yet, or opened straight off a disk where
        // fetch is barred. index.html stands in, which is why it holds the
        // real words rather than placeholders.
      });
    });
    // A late-arriving service still wins, for the odd slow load on claude.ai.
    runtimeReady().then(function (ok) {
      if (!ok) return;
      hosted = false;
      document.documentElement.classList.remove('hosted');
      useDatabase();
    });
  }

  // Who is looking. An editor sees the scaffolding — dotted placeholders and
  // the icons that still need addresses. Everyone else reads a finished page.
  (function whoIsLooking() {
    runtimeReady().then(function (ok) {
      return ok ? window.claude.use('user') : null;
    }).then(function (u) {
      return (u && u.canEdit) ? u.canEdit() : false;
    }).then(function (ok) {
      if (ok !== true) return;
      canEdit = true;
      document.documentElement.classList.add('can-edit');
      render(null);
    }).catch(function () {});
  })();

  render(null);

  // ── The record ─────────────────────────────────────────────────────
  // One row per production. Everything here was typed by an editor, so it
  // goes in as text, never as markup, and a photo is only ever shown from
  // an asset id this artifact stores.

  var shows = [];

  function renderShows(list) {
    var host = document.getElementById('records');
    if (!host) return;
    shows = Array.isArray(list) ? list : [];

    host.textContent = '';

    if (!shows.length) {
      var none = document.createElement('p');
      none.className = 'records__none';
      none.textContent = 'Nothing to show yet. Our first production opens in '
        + 'December 2027, and this is where it will live once the set is struck.';
      host.appendChild(none);
      return;
    }

    shows.forEach(function (show) {
      var art = document.createElement('article');
      art.className = 'rec reveal' + (show.photo ? '' : ' rec--noshot');

      if (show.photo) {
        var fig = document.createElement('figure');
        fig.className = 'rec__shot';
        var img = document.createElement('img');
        img.src = photoSrc(show.photo);
        img.alt = show.title ? ('A photograph from ' + show.title) : 'Production photograph';
        img.loading = 'lazy';
        img.decoding = 'async';
        fig.appendChild(img);
        art.appendChild(fig);
      }

      var txt = document.createElement('div');
      txt.className = 'rec__text';
      [['rec__year', show.year], ['rec__title', show.title],
       ['rec__by', show.by], ['rec__desc', show.desc]].forEach(function (pair) {
        if (!pair[1]) return;
        var tag = pair[0] === 'rec__title' ? 'h3' : 'p';
        var n = document.createElement(tag);
        n.className = pair[0];
        n.textContent = pair[1];
        txt.appendChild(n);
      });
      art.appendChild(txt);
      host.appendChild(art);
    });
  }

  // ── Chrome ─────────────────────────────────────────────────────────

  // The bar's hairline. Watched with an observer rather than a scroll
  // listener, so scrolling costs nothing at all.
  var bar = document.getElementById('bar');
  if (bar) {
    var mark = function (on) { bar.classList.toggle('is-stuck', on); };
    if (window.IntersectionObserver) {
      var sentinel = document.createElement('div');
      sentinel.setAttribute('aria-hidden', 'true');
      sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:26px;pointer-events:none';
      document.body.insertBefore(sentinel, document.body.firstChild);
      new IntersectionObserver(function (e) { mark(!e[0].isIntersecting); }).observe(sentinel);
    } else {
      var queued = false;
      window.addEventListener('scroll', function () {
        if (queued) return;
        queued = true;
        requestAnimationFrame(function () { queued = false; mark(window.scrollY > 24); });
      }, { passive: true });
    }
  }

  var btn = document.getElementById('menuBtn');
  var nav = document.getElementById('nav');
  if (btn && nav) {
    var close = function () {
      nav.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
    };
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) close(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { close(); btn.focus(); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 860) close(); });
  }

  // The light rig only shows in the hero, so it stops running the moment the
  // hero is off screen — which is most of the time you spend scrolling.
  (function parkRig() {
    var rig = document.querySelector('.hero__rig');
    var hero = document.getElementById('top');
    if (!rig || !hero || !window.IntersectionObserver) return;
    new IntersectionObserver(function (e) {
      rig.classList.toggle('is-off', !e[0].isIntersecting);
    }, { threshold: 0 }).observe(hero);
  })();

  // Which section you are in lights its link. Observers only, so scrolling
  // still costs nothing.
  (function spotlightNav() {
    if (!window.IntersectionObserver) return;
    var links = {}, seen = {}, watched = [];
    document.querySelectorAll('.nav a[href^="#"]').forEach(function (a) {
      var id = a.getAttribute('href').slice(1);
      var sec = document.getElementById(id);
      if (sec) { links[id] = a; watched.push(sec); }
    });
    if (!watched.length) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        seen[e.target.id] = e.isIntersecting ? e.intersectionRatio : 0;
      });
      var best = null, score = 0;
      Object.keys(seen).forEach(function (id) {
        if (seen[id] > score) { score = seen[id]; best = id; }
      });
      Object.keys(links).forEach(function (id) {
        links[id].classList.toggle('is-here', id === best);
      });
    }, { threshold: [0, 0.12, 0.3, 0.55, 0.8], rootMargin: '-80px 0px -40% 0px' });

    watched.forEach(function (sec) { io.observe(sec); });
  })();

  var yr = document.getElementById('yr');
  if (yr) yr.textContent = String(new Date().getFullYear());

  return {
    SCHEMA: SCHEMA,
    KEYS: KEYS,
    defaults: defaults,
    database: database,
    runtimeReady: runtimeReady,
    ready: function () { return loaded; },
    isHosted: function () { return hosted; },
    isBackend: function () { return backend; },
    api: API,
    photoSrc: photoSrc,
    fileData: function () { return fileData; },
    markEditor: function () { document.documentElement.classList.add('can-edit'); },
    unwrap: unwrap,
    render: render,
    renderShows: renderShows,
    shows: function () { return shows.slice(); },
    get: function () { return Object.assign({}, current); }
  };
})();
