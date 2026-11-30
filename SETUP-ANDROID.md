# Setup on Android — one-time, then everything is in the CMS

Everything below can be done from an Android phone in a browser. Nothing here
needs a laptop or any coding.

---

## Step 1 — Get the code onto GitHub

If the repository is already on GitHub, skip to Step 2.

You need a GitHub account. Create one at **github.com** if you don't have one.

The project needs to live in a GitHub repository because Pages CMS reads and
writes content there, and Netlify deploys from it.

> The person who set this project up has already pushed it to
> `github.com/lakshyabuilds/dhdndn`. If that is your account, you are done with
> this step.

---

## Step 2 — Deploy to Netlify (about 3 minutes)

1. On your phone, open **app.netlify.com** in Chrome.
2. Tap **Sign up** → **GitHub** and approve.
3. Tap **Add new site** → **Import an existing project** → **GitHub**.
4. Approve Netlify's access if asked, then tap your repository.
5. Netlify reads `netlify.toml` automatically. Leave everything as-is:
   - Build command: `npm run build`
   - Publish directory: `out`
6. Tap **Deploy site**.
7. Wait about 2 minutes. When it says **Published**, tap the site link —
   that is your live website.

**Your address** looks like `https://something-random.netlify.app`.
You can rename it: **Site configuration → Change site name**.

Add your own domain later in **Domain management** if you want one.

---

## Step 3 — Connect Pages CMS (about 2 minutes)

1. Open **app.pagescms.org** in Chrome.
2. Tap **Sign in with GitHub** and approve.
3. Tap **Install** when GitHub asks to install the *Pages CMS* app —
   choose **Only select repositories** → pick your website repository.
4. Go back to Pages CMS and tap your repository.
5. If asked for a branch, choose `main`.
6. The left menu appears with:

   - **Website Settings**
   - **Homepage Sections**
   - **Portfolio Manager**
   - **Services Manager**
   - **Pricing Manager**
   - **Production Process Manager**
   - **Testimonials Manager**
   - **FAQ Manager**

**Add Pages CMS to your home screen** so it behaves like an app:
Chrome → ⋮ menu → **Add to Home screen**.

---

## Step 4 — Set your website address (do this once)

1. In Pages CMS open **Website Settings**.
2. Scroll to **Website address** and paste your Netlify link, e.g.
   `https://techiral.netlify.app`
3. Tap **Save**.

This makes WhatsApp and Instagram link previews show your image correctly.

---

## Step 5 — Add your showreel

1. Upload the reel to YouTube (visibility **Unlisted** is fine).
   - In the YouTube app: **+** → **Upload a video** → after upload choose
     **Visibility → Unlisted** → **Copy link**.
2. In Pages CMS tap **Website Settings**.
3. Paste the link into **Showreel video URL**.
4. Optional: upload a **Showreel thumbnail** — a 16:9 still from the reel.
   If you skip it, YouTube's own thumbnail is used.
5. Tap **Save**. Give Netlify about a minute, then reload your website.

---

## Step 6 — Add your first project

1. Pages CMS → **Portfolio Manager** → **+** (new entry).
2. Fill in:
   - **Project title** — required
   - **Short description** — 1–2 lines
   - **Commercial category** — choose one of the seven
   - **YouTube video URL** — paste any YouTube link format
   - **Thumbnail image** — upload a still (or leave empty to use YouTube's)
   - **Aspect ratio** — 9:16, 16:9, 1:1 or 4:5
   - **Video duration** — display only, e.g. `0:32`
   - **Project type** — e.g. `Product launch`
   - **Featured** — show a "Featured" badge
   - **Published** — leave ON
   - **Display order** — lower numbers appear first (10, 20, 30…)
3. Tap **Save**. The project appears on the site automatically.

**To hide a project** without deleting it: switch **Published** off → Save.

**To delete:** open the entry → trash icon.

---

## Everyday edits from your phone

| Task | Where |
| ---- | ----- |
| Change the headline or hero image | Website Settings |
| Change your WhatsApp number | Website Settings → WhatsApp number |
| Hide a whole section | Homepage Sections → Section visibility |
| Reorder the homepage | Homepage Sections → Section order |
| Add or reprice a package | Pricing Manager |
| Add a client testimonial | Testimonials Manager |
| Answer a common question | FAQ Manager |
| Change a process step | Production Process Manager |

Everything is **Save → wait ~1 minute → refresh your site**.
The change lives in your GitHub repository as a commit, so you can always see
the history and undo a mistake from GitHub if needed.

### Entering a price correctly

Prices are stored in the smallest unit of the currency:

| You want | Type |
| -------- | ---- |
| ₹25,000  | `2500000` |
| ₹1,25,000 | `12500000` |
| $1,500   | `150000` |

Leave the amount **empty** and the package shows **Request a Quote**.
Nothing is ever filled in for you.

---

## Phone tips

- **Upload photos from the camera roll:** in any image field tap **Upload** and
  Chrome will offer your Gallery / Photos.
- **Compress before uploading:** for big photos use a free compressor
  (e.g. search "webp compressor") or just use a JPG under ~300 KB. Smaller
  images = faster site on mobile data.
- **Do not upload videos to the CMS.** Videos go to YouTube; the CMS only
  stores the link. This keeps the site fast and the repo small.
- **Use Wi-Fi for the first Netlify deploy** — the build takes a couple of
  minutes but needs no data from your phone.
- **If the site looks unchanged after saving**, wait one more minute and pull
  down to refresh. Netlify builds queue if you save several times quickly.

---

## If something breaks

**You can always undo.** Every CMS save is a GitHub commit. In the GitHub app:
repository → **Commits** → open the bad commit's parent → you can restore a file.

**Site did not update after saving.**
Open **app.netlify.com → your site → Deploys**. The newest deploy should say
*Building* or *Published*. If it says *Failed*, tap it and read the log — the
most common cause is a broken image path.

**I deleted something by accident.**
Pages CMS has no trash bin. Use GitHub's commit history to recover the file:
GitHub app → the file's path → **History** → open the previous version → **Restore**.

**I forgot how the CMS is organised.**
It always mirrors the sections listed in Step 3.

---

## What is NOT on the public website

- No admin link, no login form, no "manage" button.
- The only way to reach the CMS is `app.pagescms.org` with your GitHub login.
- Unpublished projects and packages are never included in the built site —
  they do not exist in the HTML at all, not just hidden with CSS.

---

## New controls added in the premium rebuild

All of these are in **Pages CMS → Homepage Sections**. Every one is optional:
leave it blank and the site stays correct.

### Hero → background motion

Three options:

| Setting | What happens | When to use |
|---|---|---|
| **Still image only** | The poster with a slow push-in. No video at all | Slowest possible load; always safe |
| **Auto** *(default)* | The loop fades in only on fast connections, never on data-saver | Recommended |
| **Always play the loop** | Loads the loop once buffered, still muted | When you know your traffic is on wifi |

Upload your loop under **Hero background loop**. Keep it under 2 MB, MP4 or
WebM, no sound needed — it is muted anyway. Leave it empty and the still
carries the page on its own.

### Hero → Work strip

Five or six stills of **finished work**, with a short caption. They scroll
slowly across the bottom of the first screen.

Use real stills only. A stock image here is the fastest way to lose the trust
the rest of the page is earning.

### Results (ROAS / reach / hook rate)

Open any **Project** and scroll to **Campaign results**. Add up to four:

| Field | Example |
|---|---|
| Value | `+38%` |
| Metric | `hook rate` |
| Note | `3s view-through vs. previous creative` |

The Results section appears automatically once at least one published project
has a figure. **Never guess a number.** An invented metric discredits every
real one on the page — and it is impossible to take back once a client has seen
it.

### The problem section

States what the old production cycle costs. Keep the tone factual. No
countdowns, no urgency timers — they make a premium studio look desperate.

### Service outcomes

Each service has a **What it is for** field. This is the line that lets a
buyer see their own problem in the card. Example: *"Keeps paid social fed with
fresh hooks every week."*

### Testimonial formats

Each testimonial can now be one of three:

| Format | What to fill in |
|---|---|
| Written quote | Quote, name, role |
| Screenshot | Upload the image, add a caption |
| Video | Paste the YouTube link |

**Screenshot rules:** crop to the message only, and cover any phone number or
email address before uploading. It is published publicly.
