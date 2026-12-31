# C Dramatics

The website for C Dramatics, an amateur theatre company in Malta.
First show December 2027.

Live at **cdramatics.com**. Website by Cayden Scicluna.

`SETUP.md` explains how it is hosted and how to rebuild it.
This file explains how to change it.

---

## The files

```
build/           where the wording lives
  content.mjs    every word on the site, English and Maltese
  build.mjs      turns that into the pages below
site/            the website, as served
  *.html         the nine English pages — generated, do not hand-edit
  mt/*.html      the same nine in Maltese — generated
  admin.html     the stage door — generated, English only, not in the nav
  styles.css     the look
  script.js      the countdown, the record, both forms
  admin.js       the stage door
  _headers       security and caching
  assets/        the emblem, the tab icon, the share picture
worker/          the back end that answers /api
wrangler.jsonc   which storage, which email addresses
```

The site has nine pages: home, about, the plan, the record, join us,
register as cast, register as crew, contact, privacy. Each exists twice, once in English at `/about` and once
in Maltese at `/mt/about`, and the EN/MT link in the bar keeps you on the
same page as you switch.

---

## The way in

The home page opens with the emblem at full size and the lighting rig
warming behind it. It is deliberately a little shorter than the window, so
the first show is already showing underneath — an arrival rather than a
title card you have to scroll past. It is on the home page only, and
"reduce motion" collapses it.

## The background

The page is lit once, not section by section. A single layer behind the
whole document carries the warm and cool washes, and it spans the document
rather than the window — pinning it to the window left everything below the
first screenful unlit, with a hard edge across the page where it stopped.

Sections paint no fill of their own. Where one should still feel distinct
it tints through a `::after` whose mask fades out top and bottom, so the
tint has no edge to see. Cards and cells carry a rule down one side rather
than a border on all four. Between them that is what keeps the page from
reading as a stack of boxes, which is what it did before.

## Two ways to change things

**The stage door**, at **/admin**, for anything that changes often. Go to
cdramatics.com/admin and enter the password. Show dates, the title, the venue, ticket prices,
the booking link, and the record of past productions. Saved changes are live
at once.

**GitHub**, for the site itself. Edit, commit, and it redeploys in a minute.

### Changing the wording

The pages in `site/` are generated. Editing one by hand works until the
next build writes over it, so change `build/content.mjs` instead — it holds
the English and the Maltese side by side, which is what stops one drifting
away from the other. Then:

```
npm run build
```

That rewrites all fourteen pages. Commit them along with your change.

To add a page, add its name to `PAGES`, give it a title, a description and
a nav label in both languages, and write a block for it in `build.mjs`.

---

## The record of productions

Through the stage door. Each one takes a photograph, a year, a title, a
writer and director, and a description. Photographs are shrunk to 1600px
before they are stored, so a photo straight off a phone is fine.

Until there is something to show, the section says so honestly rather than
inventing a past the company has not had.

---

## The forms

There are four: cast registration and crew registration on **/join**, an
enquiry form on **/contact**, and the newsletter on the home page. All four
post to the Worker, are written to storage before any email is attempted,
and carry a hidden field that bots fill in and people never see.

### Cast and crew

**/join** is a chooser with two routes and a third way out: anything that is
neither cast nor crew goes to the contact page. Each route then has a page
of its own, **/cast** and **/crew**, so a link can be sent straight to the
right one.

Cast asks how much stage experience someone has; crew asks what they would
like to do and takes a CV as a PDF, up to 3 MB, stored behind the password
and openable from the stage door.

Both ask for a date of birth and have an "I am under 18" box, so a
safeguarding conversation happens before anything else does. Both end with
a disclaimer that registering is not an offer of a part, which has to be
ticked.

### The old casting form

Someone fills it in, and you get an email. Every enquiry is also written
down, so nothing is lost if an email goes astray — they are listed under
**Who has written in** in the stage door, newest first.

There is a hidden field in the form that people never see. Anything that
fills it in is a robot, and that submission disappears quietly. One
enquiry per visitor per twenty seconds.

If the back end is ever unreachable, the form falls back to opening the
visitor's own mail app, so it never dead-ends.

### Keep me posted

A first name, an email address and a tick to say yes. It appears on the
home page under the first show, and again on the contact page — that is
where the "tell me when they go on sale" button goes.

Tick the box, press the button, and you are on the list. Nothing to
confirm, no second step. The moment is written down as the record that
they asked, which is what matters if anyone ever says they did not.

Signing up twice changes nothing and says so pleasantly, rather than
making someone wonder whether the first time worked.

Ticking the news box on a registration or an enquiry adds them the same
way, and you get one email about it rather than two — the registration
email says "Also joined the mailing list" at the bottom.

**If you ever want a confirmation step**, everything for it is still in
place. In the Worker's settings set `CONFIRM_SIGNUPS` to `yes` and a new
signup is instead sent a link to press, landing on `/confirm`. The pages
and the wording exist in both languages. It is one setting, not a rebuild.

You would want it if your mail ever starts going to spam. The reason
services like Resend like confirmation is that it stops two things: a typo
putting your newsletter in a stranger's inbox forever, and somebody
entering a third party's address for a joke. Both end in spam complaints,
and enough of those can get a sending account suspended. With your first
show a year off, addresses collected now will sit a long time before the
first real newsletter — so if a send ever bounces heavily, this is the
switch to reach for.

### Leaving

Every newsletter carries a link at the bottom, personal to the recipient,
that takes them off in one press — no account, no form, no reply. The
record is deleted outright rather than flagged, along with the token, so
they can sign up again later with a clean slate.

Both links land on real pages, **/confirm** and **/bye**, which exist in
both languages and say nothing at all until the Worker has answered. A
page can never claim somebody is subscribed when they are not.

A link that has already been used, or that has expired after fourteen
days, says so plainly rather than failing silently. A spent unsubscribe
link says they are off the list — because they are — rather than throwing
an error at somebody who only wanted to leave.

### What the emails look like

Both the confirmation and the newsletter are laid out properly: the emblem
at the top, the name in gold, the tagline, a rule, then the message. Press
**Preview** in the stage door to see the real thing before you send — the
preview is rendered by the same code that does the sending, so it cannot
drift from what actually goes out.

Email clients are twenty years behind browsers, so it is built out of
tables and inline styles. It is made to survive three things:

- **Images switched off**, which many people have by default. The name
  under the emblem is real text, not part of a picture, so with no images
  at all the message still looks like us.
- **Outlook**, which renders with Word. Nothing in the layout depends on
  CSS that Word ignores.
- **Dark mode**. The design is already dark, so a client that darkens
  things has little left to spoil.

A web address you type into the message becomes a link by itself. Anything
that looks like HTML is shown as written rather than run.

The emblem is fetched from `cdramatics.com/assets/email-logo.png` — a
19 KB copy made for this. If you ever change the logo, replace that file
too or the emails will keep the old one.

### Clearing things out

Every list in the stage door has a **Remove** on each row, which asks a
second time before it does anything.

The mailing list also has a tick on each row and a **Remove the N ticked**
button, for the day you want a pile of test signups gone in one action
rather than fourteen presses. **Copy all addresses** skips anyone not on
the list.

Past sends under **Already sent** can be removed the same way. That clears
the note of it from the panel; an email that has gone cannot be unsent.

If somebody signed up while `CONFIRM_SIGNUPS` was switched on and never
pressed the link, they sit in a state nothing can now resolve — with
confirmation off, no link is ever sent, so they would be stranded. Their
row says *not on the list* and offers **Put on the list**, which is you
deciding by hand that they meant it.

### Sending a newsletter

In the stage door, under **Newsletter**. It tells you how many people will
get it before you send, and asks a second time before anything goes to
real people.

**Send a test to me** is a rehearsal, not a different kind of message. It
is built by the same code and goes down the same pipe as the real thing,
so what lands in your inbox is exactly what the list would get — emblem,
headline, unsubscribe line and all. The only difference is that the
unsubscribe link points at the site rather than at a token, so pressing it
in a test cannot remove anybody.

It tells you which way it went. **Through Resend** means that is precisely
what subscribers will see and that sending is working. **Through
Cloudflare** means it looks right but Resend is not set up yet, so the
list still cannot be sent to — the test falls back so you have something
to look at from the first day.

Mail to you goes through Cloudflare, which is free but may only send to
addresses you have verified. Mail to everyone else goes through Resend,
which is why both exist.

The two have different senders on purpose. Anything going to the public
says **C Dramatics**, because that is who it is from. Anything landing in
your own inbox says what it is — *Cast registration*, *Crew registration*,
*Enquiry*, *Mailing list*, *Casting form*, *Newsletter test* — so you can
tell them apart in the sender column without opening them. They all still
come from the one address; it is the display name that changes. Resend's free plan allows 100 a day, so a list
over 100 goes out across more than one day: each press sends the next 80,
marks them as it goes, and tells you how many are left. Nobody is ever
sent the same newsletter twice, however many times you press Send.

---

## A background photograph for the hero

There is a slot waiting in `styles.css`:

```css
--hero-photo: none;
```

Put the picture in `site/assets/`, then point the slot at it:

```css
--hero-photo: url('assets/hero.jpg');
```

Keep it dark and fairly plain. The headline sits on top of it, and a busy
photograph will fight the type. Under 300 KB if you can.

---

## Consent, and the typefaces

The banner on a first visit is not decoration. The page's typefaces come
from Google, and fetching them tells Google that this browser asked. The
banner asks first; decline and the page uses the faces already on the
device, which the stacks in `styles.css` fall back to cleanly. Nothing else
is loaded from anywhere else, so there is nothing else to ask about.

The choice lives in this browser's own storage and can be changed from
**Cookies and fonts** at the bottom of any page.

## Privacy

There is a privacy policy at `/privacy` and `/mt/privacy`, laid out the way
people expect one: nine numbered sections with a contents list beside them,
and tables for what each form collects, who else sees it, how long it is
kept, and what is stored in the browser. Every form links to it.

What it says is true of this site rather than true of websites in general.
If you change what the site collects, change that page to match and move
the date at the top. A policy that has drifted from the truth is worse
than none.

If you change what the site collects, change that page to match. A privacy
policy that has drifted from the truth is worse than none.

## The password

It is kept by Cloudflare, not by this page, which is what makes it worth
having. A guess is checked by the server; a wrong one never gets near your
content. To change it, edit the `STAGE_DOOR_PASSWORD` secret on the Worker.

Note what it does and does not do: it stops someone who reaches /admin from
editing your site. It is not a login, and there are no user accounts.

---

## Things worth knowing

The site reads its content from one address, `/api`. A copy of the site
opened straight from a folder, with no back end behind it, falls back to the
words written into `index.html` and the stage door offers a downloadable
`content.json` instead of saving. Nothing breaks; it just cannot save.

Animations respect "reduce motion". The drifting stage lights only run on
machines that measure as fast enough, because they cost about 12fps on
slower laptops.

The share picture — the one that shows when the link is posted on Facebook
or WhatsApp — is `site/assets/share.jpg`, and it is a crop of the cover
banner.
