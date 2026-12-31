# How C Dramatics is put together

Everything below is already done and running. This is here so you can see
how it fits, and redo any part of it if something breaks.

Live at **cdramatics.com**, served by a Cloudflare Worker named
`c-dramatics`, built from the GitHub repository of the same name. Pushing to
GitHub redeploys the site on its own.

---

## The pieces

| Piece | Where | What it does |
|---|---|---|
| The wording | `build/content.mjs` | English and Maltese, in one place |
| The website | `site/` | Generated from the above; served straight from Cloudflare |
| The back end | `worker/` | Answers `/api` — saves, photographs, casting enquiries |
| Storage | KV namespace `cdramatics-content` | Content, photographs, enquiries |
| Password | Secret `STAGE_DOOR_PASSWORD` | Guards the stage door at /admin |
| Email to you | Cloudflare Email Sending | Mails you when someone registers or writes in |
| The emblem in emails | `site/assets/email-logo.png` | Change it if you change the logo |
| Email to everyone else | Resend | Confirmation messages and the newsletter |
| Mailing list | KV, alongside the rest | Only addresses that confirmed |
| Domain | Registered at Name.com, DNS on Cloudflare | cdramatics.com |

---

## Changing the site

Two ways, and they do different things.

**The stage door** is at **/admin**. Show dates, ticket prices, the record
of past productions, and everyone who has registered or written in. Enter
the password, change what you like, press **Save changes**. It is live
immediately. Nothing to upload.

The page is marked `noindex` and appears in no menu, but it is not a secret
address: the password is what keeps people out, so make it a long one.

**The Newsletter tab** writes and sends to the mailing list. Write it,
press **Send a test to me** and read it in your own inbox first, then
**Send to the list**. It asks a second time before it really goes.

It tells you how many people will get it before you send. Anyone who has
not confirmed their address is not counted and is not sent to. If the list
is over 100, one press sends the first 80 and the button changes to
**Send to the rest** — press it again the next day. Nobody is ever sent
the same newsletter twice, even if you press Send five times.

**GitHub** is for the site itself — layout, wording built into the page,
colours. Edit the file, commit, and Cloudflare redeploys within a minute.

---

## If you ever need to rebuild it

### 1. The files on GitHub

Drag the **contents** of the `c-dramatics` folder into the repository, not
the folder itself. The repository should list `build`, `site`, `worker`,
`wrangler.jsonc` and the rest at the top level.

The pages in `site/` are generated from `build/content.mjs` and committed
as they are, so Cloudflare has nothing to build. Change the wording there
and run `npm run build` before committing.

### 2. The Worker

**dash.cloudflare.com** → **Workers & Pages** → **Create application** →
**From Git repository** → pick `c-dramatics`.

| Field | Value |
|---|---|
| Project name | `c-dramatics` |
| Build command | leave empty |
| Deploy command | `npx wrangler deploy` |

### 3. Storage

Sidebar → **Storage & Databases** → **KV** → **Create**, named
`cdramatics-content`. Copy its ID into `wrangler.jsonc` under
`kv_namespaces`. The ID is not a secret.

### 4. The password

Worker → **Settings** → **Variables and Secrets** → **Add**, type
**Secret**, named `STAGE_DOOR_PASSWORD`. Secrets apply without a redeploy.

### 5. Email for the casting form

Search **Email** in the sidebar → **Email Service** → **Email Sending**.

1. Onboard `cdramatics.com` as a sending domain. Because the domain is on
   Cloudflare DNS, the SPF, DKIM and DMARC records are written for you.
2. Add `cdramaticsmalta@gmail.com` as a **verified destination address** and
   click the link Cloudflare emails you.

On the free plan a Worker may only send to addresses verified in your own
account. That is fine here — the form only ever writes to you. The two
addresses live in `wrangler.jsonc` under `vars`, so you can change them
there without touching any code.

Enquiries are written to storage **before** the email is tried, so a failed
send loses nothing. They are listed under **Who has written in** in the
stage door.

### 6. The domain

Worker → **Settings** → **Domains & Routes** → **Add** → **Custom domain**,
for both `cdramatics.com` and `www.cdramatics.com`. Cloudflare writes the
DNS records and issues the certificate itself.

---

## Setting up the sending (do this once)

Nothing goes out to the public until this is done. The site works without
it; the signup form just cannot finish.

**1. Make a Resend account.** resend.com, free. On the free plan you get
3,000 emails a month and 100 a day, which is far more than this needs.

**2. Add cdramatics.com as a domain.** Resend shows you three DNS records
to add. In Cloudflare, go to **cdramatics.com → DNS → Records**, add each
one exactly as shown, and set the proxy to **DNS only** (grey cloud, not
orange) on all three. Then press Verify in Resend. It usually takes a
couple of minutes.

**3. Make an API key.** In Resend, **API Keys → Create**, with sending
permission. Copy it — Resend shows it once.

**4. Give it to the Worker as a secret, not a variable.**

Cloudflare dashboard → **Workers & Pages → c-dramatics → Settings →
Variables and Secrets → Add**. Name it `RESEND_API_KEY`, choose
**Secret** (not Text), paste the key, Save and deploy.

Or from your own machine:

```
npx wrangler secret put RESEND_API_KEY
```

Never put the key in `wrangler.jsonc` or anywhere in the repository. A
secret is write-only: nobody, including you, can read it back afterwards.

**5. Check it.** Open /admin → Newsletter, write a line, and press
**Send a test to me**. Then put your own address in **Keep me posted** on
the site and check it appears under **Mailing list**.

---

## When something is wrong

**The stage door will not save.** The password is wrong, or it was saved as
a plain Variable rather than a Secret.

**It says it cannot reach the editor.** The `kv_namespaces` block is missing
from `wrangler.jsonc`, the ID is wrong, or the binding is not spelled
exactly `CONTENT`.

**No email when someone writes in.** The sending domain is not onboarded, or
your Gmail is not verified as a destination. The enquiry is still safe — open
the stage door and read it there.

**Someone says they never signed up.** Open /admin → Mailing list and
look at when they were added. If it was not them, remove them there. If it
keeps happening, set `CONFIRM_SIGNUPS` to `yes` in the Worker's settings
(Variables and Secrets, as Text) and new signups have to press a link
before they count.

**Mail starts landing in spam, or Resend complains about bounces.** Same
switch. It is the usual cause.

**Nobody gets a confirmation email.** Resend is not set up yet, or the key
is wrong. The signup is not lost — it sits in the mailing list marked as
not confirmed, and the moment Resend works they can sign up again and the
message will arrive.

**Send to the list says there is nobody to send to.** Nobody has confirmed
an address yet. Addresses that were typed in but never confirmed do not
count, by design.

**Somebody says they never asked to join.** They did not, or somebody typed
their address. Either way they were never sent anything but the one
confirmation message, and because they did not press the link they are not
on the list. Nothing to do.

**The site shows the wrong thing after a DNS change.** Look in Cloudflare
under **DNS → Records** for anything left over from a previous host.
