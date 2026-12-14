# C Dramatics

The website for C Dramatics, an amateur theatre company in Malta.
First show December 2027.

Live at **cdramatics.com**. Website by Cayden Scicluna.

`SETUP.md` explains how it is hosted and how to rebuild it.
This file explains how to change it.

---

## The files

```
site/            the website itself
  index.html     the page — all the words live here
  styles.css     the look
  script.js      the countdown, the record, the casting form
  admin.js       the stage door
  _headers       security and caching
  assets/        the emblem, the tab icon, the share picture
worker/          the back end that answers /api
wrangler.jsonc   which storage, which email addresses
```

---

## Two ways to change things

**The stage door**, for anything that changes often. Tap the emblem five
times, enter the password. Show dates, the title, the venue, ticket prices,
the booking link, and the record of past productions. Saved changes are live
at once.

**GitHub**, for the site itself. Edit, commit, and it redeploys in a minute.

---

## The record of productions

Through the stage door. Each one takes a photograph, a year, a title, a
writer and director, and a description. Photographs are shrunk to 1600px
before they are stored, so a photo straight off a phone is fine.

Until there is something to show, the section says so honestly rather than
inventing a past the company has not had.

---

## The casting form

Someone fills it in, and you get an email. Every enquiry is also written
down, so nothing is lost if an email goes astray — they are listed under
**Who has written in** in the stage door, newest first.

There is a hidden field in the form that people never see. Anything that
fills it in is a robot, and that submission disappears quietly. One
enquiry per visitor per twenty seconds.

If the back end is ever unreachable, the form falls back to opening the
visitor's own mail app, so it never dead-ends.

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

## The password

It is kept by Cloudflare, not by this page, which is what makes it worth
having. A guess is checked by the server; a wrong one never gets near your
content. To change it, edit the `STAGE_DOOR_PASSWORD` secret on the Worker.

Note what it does and does not do: it stops someone who finds the five taps
from editing your site. It is not a login, and there are no user accounts.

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
