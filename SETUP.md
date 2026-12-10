# Putting the site online — Cloudflare

About fifteen minutes. Free, and no badge on your pages.

Cloudflare has retired Pages for new projects, so this uses **Workers**,
which is where they have moved everything. Same result.

---

## 1. Put the files on GitHub

If you have already done this, just repeat steps 5 to 7 with the new files —
GitHub replaces what has changed and adds what is new. Nothing is lost.

1. Unzip this folder.
2. Go to **github.com** and make a free account.
3. Top right **+** → **New repository**. Name it `c-dramatics`.
   **Create repository**.
4. Click **uploading an existing file**.
5. Open the `c-dramatics` folder, select **everything inside it**, and drag
   it into the browser.
6. **Commit changes**.

> **Check before moving on.** The repository should list `site`, `worker`,
> `functions`, `wrangler.jsonc` and the rest at the top level. If it shows a
> single `c-dramatics` folder, you dragged the folder instead of its
> contents. Delete the repository and do step 5 again.

---

## 2. Deploy it

1. **dash.cloudflare.com** → **Workers & Pages**.
2. If an old `c-dramatics` is listed from an earlier attempt, delete it with
   the **…** menu. It is holding the name.
3. **Create application** → **From Git repository** → choose
   `c-dramatics`.
4. Settings:

   | Field | Value |
   |---|---|
   | Project name | `c-dramatics` |
   | Build command | **leave empty** |
   | Deploy command | `npx wrangler deploy` (already filled in) |

5. **Deploy.**

A minute or two later the site is live at an address ending `.workers.dev`.
Open it — the whole site works. The stage door will say it cannot save yet,
which is expected; that is the next part.

---

## 3. Storage

The stage door needs somewhere to keep what you type.

1. Sidebar → **Storage & Databases** → **KV** → **Create**.
2. Name it `cdramatics-content`. Create.
3. **Copy its ID** — a long string of letters and numbers, shown next to the
   namespace. It is not a secret.
4. Go back to **GitHub**, open `wrangler.jsonc`, and click the **pencil** to
   edit it.
5. Find the `"assets"` block. Add a **comma** after its closing `}`, then
   paste this underneath, with your ID in place of the placeholder:

   ```jsonc
   "kv_namespaces": [
     { "binding": "CONTENT", "id": "paste-the-namespace-id-here" }
   ]
   ```

   The file has the same thing written out in a comment, so you can copy it
   from there.

6. **Commit changes**. Cloudflare redeploys by itself within a minute.

---

## 4. Password

1. Your Worker in Cloudflare → **Settings** → **Variables and Secrets** →
   **Add**.

   | Field | Value |
   |---|---|
   | Name | `STAGE_DOOR_PASSWORD` |
   | Type | **Secret** |
   | Value | a long password of your choosing |

2. Save. Secrets apply without needing another deploy.

---

## 5. Check it worked

Open your `.workers.dev` address:

- The page loads, with the emblem and the countdown
- Tap the emblem **five times** — the stage door asks for the password
- Enter it, change something, press **Save changes**
- Reload. Your change is still there.

**If the save is refused:** the password is wrong or not saved as a Secret.

**If the panel says it cannot reach the editor:** the `kv_namespaces` block
is missing, the ID is wrong, or the binding is not spelled exactly
`CONTENT`.

---

## 6. Your own domain

Only once the domain has moved off Netlify to a registrar that allows
nameserver changes, with those nameservers pointing at Cloudflare.

1. Your Worker → **Settings** → **Domains & Routes** → **Add** →
   **Custom domain**.
2. Enter `cdramatics.com`. Cloudflare adds the DNS records itself.
3. Add `www.cdramatics.com` the same way.
4. HTTPS switches itself on within a few minutes.

---

## If you end up on Netlify instead

Everything in here still works there — the README has those steps. The only
difference is the "Powered by Netlify" badge their free plan adds to every
page.

The website calls one address, `/api`, and each host answers it its own way.
Nothing here is tied to one of them.
