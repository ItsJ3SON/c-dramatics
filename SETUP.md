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
| Email | Cloudflare Email Sending | Mails you when someone wants to join |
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

## When something is wrong

**The stage door will not save.** The password is wrong, or it was saved as
a plain Variable rather than a Secret.

**It says it cannot reach the editor.** The `kv_namespaces` block is missing
from `wrangler.jsonc`, the ID is wrong, or the binding is not spelled
exactly `CONTENT`.

**No email when someone writes in.** The sending domain is not onboarded, or
your Gmail is not verified as a destination. The enquiry is still safe — open
the stage door and read it there.

**The site shows the wrong thing after a DNS change.** Look in Cloudflare
under **DNS → Records** for anything left over from a previous host.
