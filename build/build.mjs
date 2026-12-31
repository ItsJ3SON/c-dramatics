// Builds every page of the site, in both languages, from content.mjs.
//
// Run:  node build/build.mjs
//
// Writes site/*.html and site/mt/*.html. Those are the files that get
// committed and served — nothing here runs on Cloudflare. If you edit a
// page by hand, edit the wording in content.mjs instead, or the next build
// will write over you.

import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join as pathJoin } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, PAGES, T } from './content.mjs';

const ROOT = pathJoin(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = pathJoin(ROOT, 'site');

const e = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
  .replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Normally every link is absolute from the site root, so one template works
// at any depth. With --relative the pages link to each other by filename
// instead, which is what lets a copy be opened straight from a folder or
// served from somewhere that is not the root of a domain.
const REL = process.argv.includes('--relative');
let CUR = 'en';            // the language of the page being written

function href(lang, page) {
  if (!REL) return '/' + (lang === 'mt' ? 'mt/' : '') + (page === 'index' ? '' : page);
  const file = page + '.html';
  if (CUR === lang) return file;
  return lang === 'mt' ? 'mt/' + file : '../' + file;
}

// styles.css, script.js, assets/... — same idea.
const asset = p => REL ? (CUR === 'mt' ? '../' + p : p) : '/' + p;

const ICONS = {
  facebook: '<path fill="currentColor" d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.15 8.44 9.94v-7.03H7.9v-2.9h2.54V9.85c0-2.52 1.5-3.91 3.77-3.91 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.45 2.9h-2.33V22c4.78-.79 8.44-4.94 8.44-9.94Z"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4.1" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.3" cy="6.7" r="1.25" fill="currentColor"/>',
  tiktok: '<path fill="currentColor" d="M16.9 2h-3.2v13.3a2.5 2.5 0 1 1-2.1-2.47V9.5a5.8 5.8 0 1 0 5.3 5.78V8.93a7.2 7.2 0 0 0 4.1 1.3V7.03a4.2 4.2 0 0 1-4.1-4.2V2Z"/>',
  youtube: '<rect x="1.6" y="4.9" width="20.8" height="14.2" rx="4.3" fill="none" stroke="currentColor" stroke-width="1.8"/><path fill="currentColor" d="M10.2 8.9v6.2l5.3-3.1z"/>'
};

// MLT | ENG, with the one you are reading marked and not a link to itself.
const LANG_LABEL = { mt: 'MLT', en: 'ENG' };
const langSwitch = (t, page, cls) => {
  const cell = code => code === t.code
    ? `<span class="lang__on" aria-current="true">${e(LANG_LABEL[code])}</span>`
    : `<a class="lang__off" href="${href(code, page)}" lang="${code}" hreflang="${code}">${e(LANG_LABEL[code])}</a>`;
  return `<span class="lang ${cls}" role="group" aria-label="${e(t.langLabel)}">`
    + cell('mt') + '<span class="lang__bar" aria-hidden="true">|</span>' + cell('en')
    + '</span>';
};

const socialList = () => `<ul class="social">
${SITE.social.map(([k, url, name]) => `          <li>
            <a class="soc fill" data-link="${k}" href="${e(url)}" rel="noopener" aria-label="${e(SITE.name)} on ${e(name)}">
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[k]}</svg>
            </a>
          </li>`).join('\n')}
        </ul>`;

// ── pieces every page shares ──────────────────────────────────────────

function head(t, page) {
  const canonical = 'https://cdramatics.com' + href(t.code, page);
  const alt = 'https://cdramatics.com' + href(t.other, page);
  return `<!DOCTYPE html>
<html lang="${t.code}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(t.title[page])}</title>
${REL ? `<meta name="claude:search" content="${e('A preview of the C Dramatics website, a new amateur theatre company in Malta whose first show opens in December 2027. Dark gold-and-blue theatre styling with the comedy and tragedy masks. Seven pages in English and Maltese: home with a countdown and a newsletter signup, who we are, the road to opening night, the record of past shows, a casting form, contact, and a privacy policy.')}">\n` : ''}<meta name="description" content="${e(t.desc[page])}">
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="${t.code}" href="${canonical}">
<link rel="alternate" hreflang="${t.other}" href="${alt}">
<link rel="alternate" hreflang="x-default" href="https://cdramatics.com${href('en', page)}">
<meta property="og:title" content="${e(t.title[page])}">
<meta property="og:description" content="${e(t.ogDesc)}">
<meta property="og:image" content="https://cdramatics.com/assets/share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="${t.code === 'mt' ? 'mt_MT' : 'en_GB'}">
<meta property="og:url" content="${canonical}">
<meta name="twitter:card" content="summary_large_image">
<meta property="og:type" content="website">
<meta name="author" content="${e(SITE.author)}">
<link rel="icon" href="${asset('assets/icon.png')}" type="image/png">
<link rel="apple-touch-icon" href="${asset('assets/icon.png')}">
<link rel="stylesheet" href="${asset('styles.css')}">
<script>
// The typefaces come from Google, which lets Google see the request. We do
// not make it until the reader has said yes. Everything still reads without
// them: the stacks in styles.css fall back to what is already on the device.
(function(){
  try{
    if(localStorage.getItem('cd-fonts')!=='yes') return;
  }catch(e){ return; }
  var l=document.createElement('link');
  l.rel='stylesheet';
  l.href='https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..900;1,6..96,400..700&family=Archivo:wght@300;400;500;600;700&display=swap';
  document.head.appendChild(l);
})();
</script>
</head>
<body data-page="${page}" data-lang="${t.code}">

<div class="grain" aria-hidden="true"></div>

<a class="skip" href="#main">${e(t.skip)}</a>

<header class="bar" id="bar">
  <div class="bar__in">
    <a class="mark" href="${href(t.code, 'index')}">
      <img src="${asset('assets/masks.webp')}" alt="" width="44" height="44" aria-hidden="true">
      <span class="mark__text">
        <span class="mark__name">${e(SITE.name)}</span>
        <span class="mark__tag">${e(SITE.tagline)}</span>
      </span>
    </a>

    <button class="bar__toggle" id="menuBtn" aria-expanded="false" aria-controls="nav">
      <span class="bar__bars" aria-hidden="true"></span>
      <span class="sr">${e(t.menu)}</span>
    </button>

    <nav class="nav" id="nav" aria-label="${t.code === 'mt' ? 'Prinċipali' : 'Main'}">
${['index', 'about', 'plan', 'record', 'join'].map(p =>
  `      <a href="${href(t.code, p)}"${p === page ? ' class="is-here" aria-current="page"' : ''}>${e(t.nav[p])}</a>`).join('\n')}
      <a href="${href(t.code, 'contact')}" class="nav__cta${page === 'contact' ? ' is-here' : ''}"${page === 'contact' ? ' aria-current="page"' : ''}>${e(t.nav.contact)}</a>
      ${langSwitch(t, page, 'nav__lang')}
    </nav>
  </div>
</header>

<main id="main">
`;
}

function foot(t, page, withAdmin) {
  return `</main>

<footer class="foot">
  <div class="wrap">
    <div class="foot__grid">
      <div class="foot__brand">
        <img src="${asset('assets/masks.webp')}" alt="" width="54" height="54" aria-hidden="true">
        <p class="foot__name">${e(SITE.name)}</p>
        <p class="foot__mt">${e(SITE.tagline)}</p>
      </div>

      <nav class="foot__col" aria-label="${e(t.foot.explore)}">
        <h2 class="foot__h">${e(t.foot.explore)}</h2>
        <ul>
${['index', 'about', 'plan', 'record'].map(p =>
  `          <li><a href="${href(t.code, p)}">${e(t.nav[p])}</a></li>`).join('\n')}
        </ul>
      </nav>

      <nav class="foot__col" aria-label="${e(t.foot.involved)}">
        <h2 class="foot__h">${e(t.foot.involved)}</h2>
        <ul>
          <li><a href="${href(t.code, 'join')}">${e(t.foot.joinUs)}</a></li>
          <li><a href="${href(t.code, 'contact')}#news">${e(t.foot.newsletter)}</a></li>
        </ul>
      </nav>

      <div class="foot__col">
        <h2 class="foot__h">${e(t.foot.touch)}</h2>
        <ul>
          <li><a class="fill" data-field="email" data-mailto href="mailto:${e(SITE.email)}">${e(SITE.email)}</a></li>
          <li><a href="${href(t.code, 'contact')}">${e(t.nav.contact)}</a></li>
        </ul>
        ${socialList()}
      </div>
    </div>

    <div class="foot__legal">
      <p>&copy; <span id="yr">2026</span> ${e(t.foot.rights)}</p>
      <p><a href="${href(t.code, 'privacy')}">${e(t.foot.privacy)}</a></p>
      <p>${langSwitch(t, page, 'foot__lang')}</p>
      <p><button type="button" class="foot__link" id="consentOpen">${e(t.consent.change)}</button></p>
      <p class="foot__by">${e(t.foot.by)}${e(SITE.author)}</p>
    </div>
  </div>
</footer>

<div class="consent" id="consent" hidden>
  <div class="consent__in">
    <div class="consent__text">
      <h2 class="consent__h">${e(t.consent.h)}</h2>
      <p>${e(t.consent.p)}</p>
      <p class="consent__more" id="consentMore" hidden>${e(t.consent.more)}</p>
      <p class="consent__now" id="consentNow" hidden></p>
    </div>
    <div class="consent__act">
      <button type="button" class="btn btn--gold btn--sm" id="consentYes">${e(t.consent.accept)}</button>
      <button type="button" class="btn btn--ghost btn--sm" id="consentNo">${e(t.consent.decline)}</button>
      <button type="button" class="foot__link" id="consentMoreBtn">${e(t.consent.manage)}</button>
    </div>
  </div>
</div>

<script>
// What a page shows when a field is not on it. The About page has no
// month or year of its own, but still prints "First show".
window.CD_D = ${JSON.stringify({
  showMonth: t.show.month, showDay: t.show.day, showYear: t.show.year
})};
window.CD_T = ${JSON.stringify({
  hero: { datePre: t.hero.datePre },
  count: { days: t.show.countDays, day: t.show.countDay, tonight: t.show.countTonight },
  join: {
    sending: t.join.sending, needName: t.join.needName, needContact: t.join.needContact,
    sent: t.join.sent, tooSoon: t.join.tooSoon
  },
  sub: {
    sending: t.sub.sending, needEmail: t.sub.needEmail, badEmail: t.sub.badEmail,
    needConsent: t.sub.needConsent, done: t.sub.done, tooSoon: t.sub.tooSoon
  },
  joinPage: {
    sending: t.joinPage.sending, needFirst: t.joinPage.needFirst, needLast: t.joinPage.needLast,
    needEmail: t.joinPage.needEmail, badEmail: t.joinPage.badEmail,
    needPrivacy: t.joinPage.needPrivacy, needTerms: t.joinPage.needTerms,
    cvTooBig: t.joinPage.cvTooBig, cvWrongType: t.joinPage.cvWrongType,
    sent: t.joinPage.sent, tooSoon: t.joinPage.tooSoon, failed: t.joinPage.failed
  },
  contactForm: {
    sending: t.contactForm.sending, needSubject: t.contactForm.needSubject,
    needMessage: t.contactForm.needMessage, sent: t.contactForm.sent,
    tooSoon: t.joinPage.tooSoon, failed: t.contactForm.failed,
    cvTooBig: t.joinPage.cvTooBig, cvWrongType: t.joinPage.cvWrongType
  },
  consent: { onNow: t.consent.onNow, offNow: t.consent.offNow },
  mail: {
    okH: t.mail.okH, okP: t.mail.okP,
    badH: t.mail.badH, badP: t.mail.badP,
    goneH: t.mail.goneH, goneP: t.mail.goneP, goneAlready: t.mail.goneAlready
  }
})};
</script>
<script src="${asset('script.js')}"></script>
${withAdmin && !REL ? '<script src="/admin.js"></script>\n' : ''}
</body>
</html>
`;
}

// ── the blocks that make up the pages ─────────────────────────────────

// A page's own heading, set beside its standfirst rather than above a void.
const pagehead = (t, h, sub) => !h ? '' : `<div class="wrap pagehead reveal">
  <h1>${e(h)}</h1>
  ${sub ? `<p>${e(sub)}</p>` : '<p></p>'}
</div>
`;

// The way in. The emblem at full size with the rig warming up behind it,
// which is the moment Cayden liked. It stops short of a full screen so the
// masthead below is already visible, and it only appears on the home page.
const curtain = t => `<section class="hero hero--short" id="top">
  <div class="hero__photo" aria-hidden="true"></div>
  <div class="hero__rig" aria-hidden="true">
    <span class="rig rig--amber"></span>
    <span class="rig rig--steel"></span>
    <span class="rig rig--spot"></span>
  </div>

  <div class="hero__in">
    <img class="hero__logo" src="${asset('assets/masks.webp')}" width="370" height="370" alt="${e(t.logoAlt)}">
    <h1 class="hero__name">C&nbsp;Dramatics</h1>
    <p class="hero__mt">${e(SITE.tagline)}</p>
${t.code === 'en' ? `    <p class="hero__en" lang="en">${e(t.hero.en)}</p>\n` : ''}  </div>
</section>
`;

// The masthead. What used to be a screen of logo is now the show itself,
// with the facts about it in a rail alongside.
const mast = t => `<section class="mast" id="top">
  <img class="mast__mark" src="${asset('assets/masks.webp')}" width="370" height="370" alt="" aria-hidden="true">
  <div class="wrap mast__grid">
    <div class="mast__main">
      <p class="eyebrow">${e(t.show.h)}</p>
      <p class="mast__when">
        <span data-field="showMonth">${e(t.show.month)}</span>
        <span data-field="showYear">${e(t.show.year)}</span>
      </p>
      <p class="mast__title" data-field="showTitle">${e(t.show.title)}</p>
      <p class="mast__by" data-field="showBy">${e(t.show.by)}</p>
      <p class="mast__note" data-field="showNote">${e(t.show.note)}</p>
      <div class="btns">
        <a class="btn btn--gold" href="${href(t.code, 'join')}">${e(t.show.cta)}</a>
        <a class="btn btn--ghost" href="${href(t.code, 'plan')}">${e(t.hero.plan)}</a>
      </div>

      <p class="mast__who">
        ${e(t.hero.blurb[0])}<span class="fill" data-field="base">Malta</span>${e(t.hero.blurb[1])}
      </p>
    </div>

    <aside class="rail">
      <div class="rail__block">
        <p class="rail__count count" id="count" hidden></p>
        <p class="rail__sub" data-field="heroDate">${e(t.hero.date)}</p>
      </div>

      <div class="rail__block">
        <h2 class="rail__h">${e(t.show.nightH)}</h2>
        <dl class="facts facts--stack">
          <div><dt>${e(t.show.dates)}</dt><dd class="fill" data-field="showDay">${e(t.show.day)}</dd></div>
          <div><dt>${e(t.show.venue)}</dt><dd class="fill" data-field="showVenue">${e(t.show.tbc)}</dd></div>
          <div><dt>${e(t.show.curtain)}</dt><dd class="fill" data-field="showCurtain">${e(t.show.tbc)}</dd></div>
          <div><dt>${e(t.show.auditions)}</dt><dd class="fill" data-field="showAuditions">${e(t.show.tbc)}</dd></div>
        </dl>
      </div>

    </aside>
  </div>
</section>

<section class="bar2" id="box-office">
  <div class="wrap bar2__in">
    <p class="eyebrow bar2__label">${e(t.box.h)}</p>
    <p class="bar2__status" data-field="ticketStatus">${e(t.box.status)}</p>
    <dl class="bar2__facts">
      <div><dt>${e(t.box.onSale)}</dt><dd class="fill" data-field="ticketOnSale">${e(t.box.tba)}</dd></div>
      <div><dt>${e(t.box.price)}</dt><dd class="fill" data-field="ticketPrice">${e(t.box.tba)}</dd></div>
    </dl>
    <div class="bar2__act">
      <a class="btn btn--gold btn--sm" id="buyBtn" hidden>${e(t.box.buy)}</a>
      <a class="btn btn--ghost btn--sm" id="tellMe" href="#news">${e(t.box.tell)}</a>
    </div>
  </div>
</section>
`;

// The first few steps of the plan, across rather than down.
const planStrip = t => `<section class="sec sec--dim">
  <div class="wrap">
    <div class="sec__head reveal">
      <p class="eyebrow eyebrow--steel">${e(t.plan.h)}</p>
    </div>
  </div>
  <div class="wrap">
    <div class="strip reveal">
${t.plan.steps.slice(0, 3).map(([when, h, p]) => `      <div class="strip__cell">
        <span class="strip__when">${e(when)}</span>
        <h3>${e(h)}</h3>
        <p>${e(p)}</p>
      </div>`).join('\n')}
      <div class="strip__cell">
        <span class="strip__when">${e(t.plan.steps[5][0])}</span>
        <h3>${e(t.plan.steps[5][1])}</h3>
        <p><a class="link" href="${href(t.code, 'plan')}">${e(t.plan.more)}</a></p>
      </div>
    </div>
  </div>
</section>
`;

// Who we are, kept short on the home page and in full on its own.
const whoStrip = t => `<section class="sec sec--amber">
  <div class="wrap split">
    <div class="copy reveal">
      <p class="eyebrow">${e(t.about.h)}</p>
      <p class="lede">${e(t.about.lede[0])}<span class="fill" data-field="started">2026</span>${e(t.about.lede[1])}</p>
      <p>${e(t.about.p3)}</p>
      <p><a class="link" href="${href(t.code, 'about')}">${e(t.about.more)}</a></p>
    </div>
    <aside class="rail reveal">
      <div class="rail__block">
        <h2 class="rail__h">${e(t.about.glanceH)}</h2>
        <dl class="facts facts--stack">
          <div><dt>${e(t.about.started)}</dt><dd class="fill" data-field="started">2026</dd></div>
          <div><dt>${e(t.about.firstShow)}</dt><dd data-field="showWhen">${e(t.show.month + ' ' + t.show.year)}</dd></div>
          <div><dt>${e(t.about.members)}</dt><dd class="fill" data-field="members">${e(t.about.membersV)}</dd></div>
        </dl>
      </div>
    </aside>
  </div>
</section>
`;

const about = t => pagehead(t, t.about.h, t.about.stand) + `<section class="sec sec--amber" id="about">
  <div class="wrap split">
    <div class="copy reveal">
      <p class="lede">${e(t.about.lede[0])}<span class="fill" data-field="started">2026</span>${e(t.about.lede[1])}</p>
      <p>${e(t.about.p2)}</p>
      <p>${e(t.about.p3)}</p>
    </div>

    <aside class="rail reveal">
      <div class="rail__block">
        <h2 class="rail__h">${e(t.about.glanceH)}</h2>
        <dl class="facts facts--stack">
          <div><dt>${e(t.about.started)}</dt><dd class="fill" data-field="started">2026</dd></div>
          <div><dt>${e(t.about.firstShow)}</dt><dd data-field="showWhen">${e(t.show.month + ' ' + t.show.year)}</dd></div>
          <div><dt>${e(t.about.members)}</dt><dd class="fill" data-field="members">${e(t.about.membersV)}</dd></div>
        </dl>
      </div>
      <div class="rail__block">
        <h2 class="rail__h">${e(t.show.h)}</h2>
        <p class="box__status"><span data-field="showMonth">${e(t.show.month)}</span> <span data-field="showYear">${e(t.show.year)}</span></p>
        <div class="box__act">
          <a class="btn btn--ghost btn--sm" href="${href(t.code, 'index')}">${e(t.show.cta)}</a>
        </div>
      </div>
    </aside>
  </div>
</section>
`;

const plan = t => pagehead(t, t.plan.h, t.plan.sub) + `<section class="sec sec--dim" id="plan">
  <ol class="road">
${t.plan.steps.map(([when, h, p], i) => `    <li class="road__step${i === t.plan.steps.length - 1 ? ' road__step--last' : ''} reveal">
      <span class="road__when${i > 0 && i < t.plan.steps.length - 1 ? ' fill' : ''}">${e(when)}</span>
      <div class="road__body">
        <h2>${e(h)}</h2>
        <p>${e(p)}</p>
      </div>
    </li>`).join('\n')}
  </ol>
</section>
`;

const record = t => pagehead(t, t.record.h, t.record.sub) + `<section class="sec sec--amber" id="record">
  <div class="wrap">
    <div class="records" id="records">
      <p class="records__none">${e(t.record.none)}</p>
    </div>
  </div>
</section>
`;

const privacy = t => pagehead(t, t.privacy.h, t.privacy.updated) + `<section class="sec sec--dim" id="privacy">
  <div class="wrap split">
    <div class="policy copy reveal">
      <p class="lede">${e(t.privacy.intro)}</p>

${t.privacy.secs.map((sec, i) => `      <section id="p${i + 1}">
        <h2><span class="policy__n">${i + 1}.</span> ${e(sec.h)}</h2>
${(sec.ps || []).map(p => `        <p>${e(p)}</p>`).join('\n')}
${sec.table ? `        <div class="ptable__scroll">
          <table class="ptable">
            <thead><tr>${sec.table.head.map(h => `<th scope="col">${e(h)}</th>`).join('')}</tr></thead>
            <tbody>
${sec.table.rows.map(r => `              <tr>${r.map((cell, ci) => ci === 0
    ? `<th scope="row">${e(cell)}</th>`
    : `<td>${e(cell)}</td>`).join('')}</tr>`).join('\n')}
            </tbody>
          </table>
        </div>` : ''}
${sec.list ? `        <ul class="policy__list">
${sec.list.map(li => `          <li>${e(li)}</li>`).join('\n')}
        </ul>` : ''}
${(sec.after || []).map(p => `        <p>${e(p)}</p>`).join('\n')}
      </section>`).join('\n\n')}

      <p class="prose__note">${e(t.privacy.notLawyer)}</p>
    </div>

    <aside class="rail reveal">
      <div class="rail__block">
        <h2 class="rail__h">${e(t.privacy.contentsH)}</h2>
        <ol class="railnav railnav--num">
${t.privacy.secs.map((sec, i) => `          <li><a href="#p${i + 1}">${e(sec.h)}</a></li>`).join('\n')}
        </ol>
      </div>
      <div class="rail__block">
        <h2 class="rail__h">${e(t.contact.emailH)}</h2>
        <p><a class="link fill" data-field="email" data-mailto href="mailto:${e(SITE.email)}">${e(SITE.email)}</a></p>
      </div>
      <div class="rail__block">
        <h2 class="rail__h">${e(t.consent.change)}</h2>
        <p style="margin:0"><button type="button" class="btn btn--ghost btn--sm" id="consentOpen2">${e(t.consent.manage)}</button></p>
      </div>
    </aside>
  </div>
</section>
`;

const field = (id, label, opts = {}) => {
  const req = opts.req ? ' <abbr title="required">*</abbr>' : '';
  const wide = opts.wide ? ' ask__field--wide' : '';
  let input;
  if (opts.options) {
    input = `<select id="${id}">\n`
      + opts.options.map(o => `            <option>${e(o)}</option>`).join('\n')
      + `\n          </select>`;
  } else if (opts.rows) {
    input = `<textarea id="${id}" rows="${opts.rows}"></textarea>`;
  } else {
    input = `<input id="${id}" type="${opts.type || 'text'}"`
      + (opts.autocomplete ? ` autocomplete="${opts.autocomplete}"` : '')
      + (opts.placeholder ? ` placeholder="${e(opts.placeholder)}"` : '')
      + (opts.accept ? ` accept="${opts.accept}"` : '')
      + (opts.inputmode ? ` inputmode="${opts.inputmode}"` : '')
      + '>';
  }
  return `        <p class="ask__field${wide}">
          <label for="${id}">${e(label)}${req}</label>
          ${input}
          ${opts.hint ? `<span class="ask__hint">${e(opts.hint)}</span>` : ''}
        </p>`;
};

const check = (id, label) =>
  `      <p class="sub__consent">
        <label><input id="${id}" type="checkbox"> <span>${e(label)}</span></label>
      </p>`;

const CODES = ['Malta (+356)', 'Italy (+39)', 'United Kingdom (+44)', 'Other'];

// One form, built twice: cast and crew differ by a handful of fields.
function regForm(t, kind) {
  const j = t.joinPage;
  const crew = kind === 'crew';
  const p = crew ? 'crew' : 'cast';
  return pagehead(t, crew ? j.crewH : j.castH, crew ? j.crewP : j.castP)
    + `<section class="sec ${crew ? 'sec--dim' : 'sec--amber'}" id="${p}">
  <div class="wrap split">
    <form class="ask reveal" id="${p}Form" novalidate>
      <p class="eyebrow">${e(j.open)}</p>
      <h2 class="form__h">${e(crew ? j.formCrewH : j.formCastH)}</h2>
      <p class="ask__small">${e(j.required)}</p>

      <div class="ask__grid">
${field(p + 'First', j.first, { req: true, autocomplete: 'given-name' })}
${field(p + 'Last', j.last, { req: true, autocomplete: 'family-name' })}
${field(p + 'Email', j.email, { req: true, type: 'email', autocomplete: 'email', inputmode: 'email' })}
${field(p + 'Dob', j.dob, { type: 'date' })}
${field(p + 'Code', j.phoneCode, { options: CODES })}
${field(p + 'Phone', j.phone, { type: 'tel', autocomplete: 'tel' })}
${crew
  ? field(p + 'Spec', j.spec, { options: j.specCrew, wide: true })
  : field(p + 'Exp', j.exp, { options: j.expCast, wide: true })}
${crew ? field(p + 'Other', j.other, { wide: true }) : ''}
${field(p + 'About', j.about, { rows: 5, wide: true, hint: crew ? j.aboutHintCrew : j.aboutHintCast })}
${crew ? field(p + 'Cv', j.cv, { type: 'file', accept: 'application/pdf,.pdf', wide: true, hint: j.cvHint }) : ''}
${crew ? field(p + 'Link', j.portfolio, { type: 'url', wide: true, placeholder: 'https://' }) : ''}
        <p class="ask__trap" aria-hidden="true">
          <label for="${p}Extra">${e(t.join.trap)}</label>
          <input id="${p}Extra" name="${p}Extra" type="text" tabindex="-1" autocomplete="off">
        </p>
      </div>

${check(p + 'Minor', j.under18)}
      <p class="ask__small">${e(j.under18Note)}</p>

      <div class="terms">
        <p>${e(j.disclaimer)}</p>
      </div>

${check(p + 'Terms', j.agreeTerms)}
${check(p + 'Privacy', j.agreePrivacy)}
${check(p + 'News', j.agreeNews)}

      <div class="ask__foot">
        <button class="btn btn--gold" type="submit">${e(crew ? j.submitCrew : j.submitCast)}</button>
        <a class="btn btn--ghost btn--sm" href="${href(t.code, 'join')}">${e(j.backToChoice)}</a>
      </div>
      <p class="ask__status" id="${p}Status" role="status"></p>
      <p class="ask__small">${e(t.join.privacyNote)}<a class="link" href="${href(t.code, 'privacy')}">${e(t.join.privacyLink)}</a>.</p>
    </form>

    <aside class="rail reveal">
      <div class="rail__block">
        <h2 class="rail__h">${e(t.plan.h)}</h2>
        <dl class="facts facts--stack">
${t.plan.steps.slice(0, 3).map(([when, h]) => `          <div><dt>${e(when)}</dt><dd>${e(h)}</dd></div>`).join('\n')}
        </dl>
      </div>
      <div class="rail__block">
        <h2 class="rail__h">${e(t.contact.emailH)}</h2>
        <p><a class="link fill" data-field="email" data-mailto href="mailto:${e(SITE.email)}">${e(SITE.email)}</a></p>
        <p class="rail__sub">${e(t.contact.emailSmall)}</p>
      </div>
    </aside>
  </div>
</section>
`;
}

const join = t => pagehead(t, t.join.h, t.joinPage.stand) + `<section class="sec sec--call" id="routes">
  <div class="wrap">
    <p class="call__p reveal">${e(t.join.p)}</p>
    <div class="routes">
${[['cast', t.joinPage.castH, t.joinPage.castP, t.joinPage.castCta],
   ['crew', t.joinPage.crewH, t.joinPage.crewP, t.joinPage.crewCta]].map(([id, h, p, cta]) =>
`      <article class="route reveal">
        <p class="eyebrow">${e(t.joinPage.open)}</p>
        <h2 class="route__h">${e(h)}</h2>
        <p class="route__p">${e(p)}</p>
        <a class="btn btn--gold btn--sm" href="${href(t.code, id)}">${e(cta)}</a>
      </article>`).join('\n')}
    </div>
  </div>
</section>

<section class="sec sec--dim">
  <div class="wrap split">
    <div class="copy reveal">
      <p class="eyebrow eyebrow--steel">${e(t.joinPage.elseH)}</p>
      <p>${e(t.joinPage.elseP)}</p>
      <p><a class="btn btn--ghost btn--sm" href="${href(t.code, 'contact')}">${e(t.joinPage.elseCta)}</a></p>
    </div>
    <aside class="rail reveal">
      <div class="rail__block">
        <h2 class="rail__h">${e(t.contact.emailH)}</h2>
        <p><a class="link fill" data-field="email" data-mailto href="mailto:${e(SITE.email)}">${e(SITE.email)}</a></p>
        <p class="rail__sub">${e(t.contact.emailSmall)}</p>
      </div>
    </aside>
  </div>
</section>
`;

const news = t => `<section class="sec sec--steel" id="news">
  <div class="wrap">
    <div class="sec__head reveal">
      <h2>${e(t.sub.h)}</h2>
      <p class="sec__sub">${e(t.sub.p)}</p>
    </div>

    <form class="sub reveal" id="sub" novalidate>
      <div class="sub__row">
        <p class="ask__field">
          <label for="subName">${e(t.sub.name)}</label>
          <input id="subName" type="text" autocomplete="given-name">
        </p>
        <p class="ask__field">
          <label for="subEmail">${e(t.sub.email)}</label>
          <input id="subEmail" type="email" autocomplete="email" inputmode="email">
        </p>
      </div>
      <p class="sub__consent">
        <label><input id="subOk" type="checkbox"> <span>${e(t.sub.consent)}</span></label>
      </p>
      <p class="ask__trap" aria-hidden="true">
        <label for="subExtra">${e(t.sub.trap)}</label>
        <input id="subExtra" name="subExtra" type="text" tabindex="-1" autocomplete="off">
      </p>
      <div class="ask__foot">
        <button class="btn btn--gold" type="submit">${e(t.sub.send)}</button>
      </div>
      <p class="ask__status" id="subStatus" role="status"></p>
      <p class="ask__small">${e(t.sub.small)}<a class="link" href="${href(t.code, 'privacy')}">${e(t.join.privacyLink)}</a>.</p>
    </form>
  </div>
</section>
`;

const contact = t => pagehead(t, t.contact.h, t.contactForm.stand) + `<section class="sec sec--dim" id="contact">
  <div class="wrap split">
    <form class="ask reveal" id="msgForm" novalidate>
      <h2 class="form__h">${e(t.contactForm.h)}</h2>
      <p class="ask__small">${e(t.joinPage.required)}</p>
      <div class="ask__grid">
${field('msgFirst', t.contactForm.first, { req: true, autocomplete: 'given-name' })}
${field('msgLast', t.contactForm.last, { autocomplete: 'family-name' })}
${field('msgEmail', t.contactForm.email, { req: true, type: 'email', autocomplete: 'email', inputmode: 'email' })}
${field('msgPhone', t.contactForm.phone, { type: 'tel', autocomplete: 'tel' })}
${field('msgOrg', t.contactForm.org, {})}
${field('msgNature', t.contactForm.nature, { options: t.contactForm.natures })}
${field('msgSubject', t.contactForm.subject, { req: true, wide: true })}
${field('msgBody', t.contactForm.message, { req: true, rows: 6, wide: true })}
        <p class="ask__trap" aria-hidden="true">
          <label for="msgExtra">${e(t.join.trap)}</label>
          <input id="msgExtra" name="msgExtra" type="text" tabindex="-1" autocomplete="off">
        </p>
      </div>
${check('msgPrivacy', t.contactForm.agreePrivacy)}
${check('msgNews', t.contactForm.agreeNews)}
      <div class="ask__foot">
        <button class="btn btn--gold" type="submit">${e(t.contactForm.send)}</button>
      </div>
      <p class="ask__status" id="msgStatus" role="status"></p>
      <p class="ask__small">${e(t.join.privacyNote)}<a class="link" href="${href(t.code, 'privacy')}">${e(t.join.privacyLink)}</a>.</p>
    </form>

    <aside class="rail reveal">
      <div class="rail__block">
        <h2 class="rail__h">${e(t.contact.emailH)}</h2>
        <p><a class="link fill" data-field="email" data-mailto href="mailto:${e(SITE.email)}">${e(SITE.email)}</a></p>
        <p class="rail__sub">${e(t.contact.emailSmall)}</p>
      </div>
      <div class="rail__block" id="followBlock">
        <h2 class="rail__h">${e(t.contact.followH)}</h2>
        ${socialList()}
        <p class="rail__sub">${e(t.contact.followSmall)}</p>
      </div>
      <div class="rail__block">
        <h2 class="rail__h">${e(t.joinPage.castH)}</h2>
        <p class="rail__sub">${e(t.joinPage.open)}</p>
        <p style="margin:.6rem 0 0"><a class="btn btn--ghost btn--sm" href="${href(t.code, 'join')}">${e(t.foot.joinUs)}</a></p>
      </div>
    </aside>
  </div>
</section>
`;

// Two small pages the links in an email land on. Both start saying nothing:
// the script fills in which outcome actually happened, so a page cannot
// claim success before the server has agreed to it.
const outcome = (t, kind) => `<section class="sec sec--dim">
  <div class="wrap wrap--narrow">
    <div class="outcome reveal" id="outcome" data-kind="${kind}">
      <h1 class="outcome__h" id="outcomeH">\u2026</h1>
      <p class="outcome__p" id="outcomeP"></p>
      <p><a class="btn btn--ghost btn--sm" href="${href(t.code, 'index')}">${e(t.mail.home)}</a></p>
    </div>
  </div>
</section>
`;

const BODY = {
  index: t => curtain(t) + mast(t) + planStrip(t) + whoStrip(t) + news(t),
  about: t => about(t),
  plan: t => plan(t),
  record: t => record(t),
  join: t => join(t),
  cast: t => regForm(t, 'cast'),
  crew: t => regForm(t, 'crew'),
  contact: t => contact(t),
  privacy: t => privacy(t),
  confirm: t => outcome(t, 'confirm'),
  bye: t => outcome(t, 'bye')
};

// The stage door. One page, English only, out of the nav and out of the
// sitemap — it is a door, not a destination.
const adminPage = () => {
  const t = T.en;
  CUR = 'en';
  return head(t, 'index')
      .replace('<title>' + e(t.title.index) + '</title>', '<title>Stage door \u2014 C Dramatics</title>')
      .replace(/<meta name="description"[^>]*>/, '<meta name="robots" content="noindex, nofollow">')
      // It is not one of the nav's pages, so nothing in the nav is current.
      .replace(' class="is-here" aria-current="page"', '')
    + `<div class="wrap pagehead">
  <h1>Stage door</h1>
  <p>Everything on the site that changes: the show, the box office, the record, and who has written in.</p>
</div>

<section class="sec sec--dim">
  <div class="wrap">
    <div id="stage-host"></div>
  </div>
</section>
`
    + foot(t, 'index', true)
        .replace(/<div class="consent" id="consent" hidden>[\s\S]*?<\/div>\n<\/div>\n/, '')
        .replace(/<p><button type="button" class="foot__link" id="consentOpen">[^<]*<\/button><\/p>\n/, '');
};

let written = 0;
for (const lang of ['en', 'mt']) {
  const t = T[lang];
  CUR = lang;
  const dir = lang === 'mt' ? pathJoin(OUT, 'mt') : OUT;
  mkdirSync(dir, { recursive: true });
  for (const page of PAGES) {
    const html = head(t, page) + BODY[page](t) + foot(t, page);
    writeFileSync(pathJoin(dir, page + '.html'), html, 'utf8');
    written++;
  }
}
writeFileSync(pathJoin(OUT, 'admin.html'), adminPage(), 'utf8');
written++;

console.log('wrote ' + written + ' pages into site/'
  + (REL ? ' (relative links, no stage door)' : ''));
