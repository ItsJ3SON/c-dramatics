# C Dramatics

*Fejn il-Ħolm, Isir Realtà*

The website for C Dramatics. Website by Cayden Scicluna.

**Setting it up for the first time? Read `SETUP.md` instead of this file.**
It walks through Cloudflare Pages step by step. This file is the reference
for everything else: how to change the words, the background image slot, the
record, the password, and the Netlify alternative.

## The files

```
c-dramatics/
  functions/
    api.js                The back end on Cloudflare Pages (served at /api).
  netlify/functions/
    api.mjs               The same back end for Netlify. Either host works.
  netlify.toml            Netlify's settings, incl. a /api redirect.
  package.json            Netlify's one dependency. Cloudflare needs none.
  site/                   The website itself. This folder is what gets served.
    index.html            The whole page. All the words live here.
    styles.css            Every style. Design notes are comments at the top.
    script.js             Menu, countdown, the record, the enquiry form.
    admin.js              The stage door, the editing panel.
    assets/               The emblem, the tab icon, the share image.
```

The site calls one address, `/api`, on either host. Cloudflare serves it from
`functions/api.js`; Netlify redirects it to its own copy. You do not have to
choose now, and you are not locked in later.

## Putting it on Cloudflare Pages

Free, no badge on your pages, and more generous limits than the alternative.

1. Put this folder in a **GitHub** repository.
2. At **dash.cloudflare.com**, go to **Workers & Pages → Create → Pages →
   Connect to Git**, and pick that repository.
3. Build settings: leave the build command **empty**, and set the
   **build output directory** to `site`.
4. Deploy. The site is live at `your-project.pages.dev`.
5. **Storage:** Storage & Databases → KV → Create a namespace called
   `cdramatics-content`.
6. Back in your Pages project: **Settings → Bindings → Add → KV namespace**.
   Variable name `CONTENT`, pointed at that namespace.
7. **Settings → Variables and Secrets → Add**: `STAGE_DOOR_PASSWORD`, set as
   a **Secret**, with a long password of your choosing.
8. **Redeploy** so the function picks both of them up.
9. Tap the emblem five times, enter the password, and edit away.

Add your domain under **Custom domains** once its DNS can point here.

## Putting it on Netlify instead

1. Put this folder in a **GitHub** repository and import it at netlify.com.
   Netlify reads `netlify.toml`; leave the build settings as it finds them.
2. **Site configuration → Environment variables**: add `STAGE_DOOR_PASSWORD`.
3. **Trigger a deploy** so the function picks it up.

Netlify shows a "Powered by Netlify" badge on free projects. Cloudflare does
not. That is the main difference; everything else works the same.

## The background image

There is a slot waiting for one. Put your picture in `assets/`, then open
`styles.css` and change the line near the top:

```css
--hero-photo: none;   →   --hero-photo: url("assets/your-image.jpg");
--hero-photo-opacity: .38;   /* turn it up or down to taste */
```

The stage lighting and the emblem sit on top of it. Nothing else to change.
The emblem has a real transparent background, so a photo shows through it
properly.

## Changing the words: the stage door

Tap the emblem five times (or put `#stage-door` on the end of the address).
The panel opens and you can edit the show, the box office, the company
details, the contact address, the social links and the record of past
productions, photographs included.

What pressing **Save** does depends on where the site is running, and the
panel tells you which one it is every time it opens:

| Where | What saving does |
|---|---|
| **On Netlify**, set up as above | Saves to your site immediately. Everyone sees it. Nothing to upload. |
| **Any other host** | Writes a `content.json` for you to download and upload beside `index.html`. |
| **On claude.ai** | Saves instantly to the database there. |

If nothing has been saved anywhere yet, the page falls back to the words
written into `index.html`, so the site is never blank. You can edit that file
directly too; saved content wins where both have a value for the same thing.

### Photographs

The panel scales every photograph down before it goes anywhere.

On **Netlify** each one is stored on its own behind the function and served
with a year-long cache, so the page stays light however long the record gets.

On **any other host** there is nowhere to upload a picture to, so each one is
carried inside `content.json` — about 80 KB apiece. One file to manage, but it
grows; the panel tells you the size after each download and warns past 2 MB.

### The password

On **Netlify** it lives in the `STAGE_DOOR_PASSWORD` environment variable and
is checked by the server. Change it there, then redeploy. That is a real lock:
a save without it is refused before anything is written.

**Anywhere else**, set one at the bottom of the panel. It is stored as a
PBKDF2-SHA256 hash with a random salt, never as the password itself. Be clear
about what it does, though: there the panel cannot change your website — only
uploading `content.json` can, and only you can upload. So it stops someone
idly poking about in the panel; your hosting login is what protects the site.
The hash also sits inside `content.json`, which anyone can download, so use a
long one.

The password check needs `crypto.subtle`, which browsers only provide over
https. Every real host gives you that. It will not work on a file opened
straight off a disk.

## Editing on claude.ai

The claude.ai version of this site uses the same panel, but saves straight to
a database there and checks your identity through claude.ai, so there is no
file to download and changes are live immediately. The same files do both; the
page works out which it is running on.

## Notes on how it is built

- One idea runs through the design: the page is a dark stage. Gold and blue
  are amber and steel blue, the two standard gels in a lighting rig, and the
  two colours the emblem is painted in.
- Nothing is hidden waiting for a scroll. The scroll animations use CSS scroll
  timelines, so a browser that cannot do them shows every section fully
  readable instead of blank.
- The continuously drifting lights are switched on only after the page has
  measured its own frame rate for a second and a half and found it has the
  headroom. Slower machines get a still page that runs at full speed.
- Anyone who has reduced motion turned on in their system settings gets no
  animation at all.
- There are no blur effects anywhere. They were the cause of every performance
  problem this site had; the look comes from gradients and gold edges instead.
