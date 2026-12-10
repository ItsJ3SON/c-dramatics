# Putting the site online — Cloudflare Pages

About fifteen minutes, start to finish. Free, no badge on your pages.

---

## 1. Put the files on GitHub

Cloudflare needs the files in a GitHub repository. Dragging a folder straight
into Cloudflare skips the step that builds the stage door's back end, and
saving would not work. GitHub's website does all of this for you — you do not
need to learn anything about Git.

1. Unzip this folder if you have not already.
2. Go to **github.com** and make a free account.
3. Top right **+** → **New repository**.
4. Name it `c-dramatics`. Leave everything else alone. **Create repository**.
5. On the empty page, click **uploading an existing file**.
6. Open the `c-dramatics` folder, select **everything inside it**, and drag it
   into the browser.
7. **Commit changes**.

> **Check this before moving on.** The repository should show `site`,
> `functions`, `netlify`, `README.md` and the rest at the top level. If it
> shows a single `c-dramatics` folder instead, you dragged the folder rather
> than its contents. Delete the repository and do step 6 again.

---

## 2. Connect it to Cloudflare

1. Go to **dash.cloudflare.com** and sign in.
2. **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Authorise GitHub and choose `c-dramatics`.
4. Build settings — the part people get wrong:

   | Setting | Value |
   |---|---|
   | Framework preset | **None** |
   | Build command | **leave completely empty** |
   | Build output directory | **`site`** |

5. **Save and Deploy**.

A minute later the site is live at an address ending `.pages.dev`. It works
at this point, but the stage door cannot save yet — that is the next part.

---

## 3. Storage and password

The stage door needs somewhere to keep what you type, and a password to stop
anyone else typing it.

1. In the sidebar: **Storage & Databases** → **KV** → **Create**.
2. Name it `cdramatics-content`. Create.
3. Go back to your Pages project → **Settings** → **Bindings** → **Add** →
   **KV namespace**.

   | Field | Value |
   |---|---|
   | Variable name | **`CONTENT`** — exactly that, capitals included |
   | KV namespace | `cdramatics-content` |

4. **Settings** → **Variables and Secrets** → **Add**.

   | Field | Value |
   |---|---|
   | Name | `STAGE_DOOR_PASSWORD` |
   | Type | **Secret** |
   | Value | a long password of your choosing |

5. **Deployments** → the most recent one → **Retry deployment**.

   This last step matters. The back end only picks up the storage and the
   password when it is deployed again.

---

## 4. Check it worked

Open your `.pages.dev` address and:

- The page loads, with the emblem and the countdown
- Tap the emblem **five times** — the stage door asks for your password
- Enter it, change something, press **Save changes**
- Reload the page. Your change is still there.

If the save is refused, the password is not set or the deployment was not
retried. If the panel says it cannot reach the editor, the `CONTENT` binding
is missing or misspelled.

---

## 5. Your own domain

Do this only once the domain has moved to a registrar that allows nameserver
changes, and those nameservers point at Cloudflare.

1. Your Pages project → **Custom domains** → **Set up a domain**.
2. Enter `cdramatics.com`. Cloudflare adds the DNS records itself.
3. Add `www.cdramatics.com` the same way.
4. HTTPS switches itself on within a few minutes. Nothing to buy or install.

---

## If you end up on Netlify instead

Everything still works; the README has those steps. The only difference is
the "Powered by Netlify" badge in the corner of every page, which their free
plan adds and cannot be turned off.

Nothing in this folder is specific to one host. The website calls a single
address, `/api`, and each host answers it in its own way.
