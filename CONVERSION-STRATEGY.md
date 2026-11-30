# How this site converts visitors into clients

A working strategy document for Techiral. It explains why the page is ordered
the way it is, what each section is doing to a specific objection, and the
ongoing habits that make the difference between a site that gets traffic and a
site that gets briefs.

This is written to be acted on, not admired.

---

## 1. The one thing that decides everything

Techiral sells AI-produced commercials. That means the buyer's quiet question
is never *"can you do this?"* — a model can do anything. It is:

> **"Will this look like the brand I am accountable for, or will it look like
> AI slop?"**

Nearly every section on the page exists to answer that one fear. The work
gallery, the before/after, the perceived-value block, the process — they are
all the same argument from different angles. Any copy you add should keep
answering that question, not drift into "we leverage cutting-edge AI".

A visitor scanning the page has three objections in sequence:

1. **"Is this any good?"** — decided in the first two seconds, by the hero and
   the first work card they see.
2. **"Can I trust this person with my brand?"** — decided by work quality,
   process, and whether the site itself feels premium.
3. **"What does it cost and what happens if I ask?"** — decided by pricing and
   the inquiry form.

The funnel is built in exactly that order. That is the whole design.

---

## 2. Why the page is ordered this way

The spine is: **hook → prove → problem → solve → value → price → ask**. Both of
your sequences reconcile to that; "exposure → attention → curiosity → trust →
value → risk → decision" is the internal state, the page is what causes it.

| # | Section | The question it answers |
|---|---|---|
| — | **Hero** | *Should I stay?* Hook, one CTA, and a trust line under it |
| 1 | **Work, short form** | *Is this any good?* Vertical work in a swipe rail |
| 2 | **Work, long form** | *Can they shoot properly?* Landscape, full width |
| 3 | **Results** | *Did it work?* ROAS / CPA / hook rate, client-reported |
| 4 | **The problem** | *Is this me?* The cost of the old production cycle |
| 5 | **Services** | *Can they do my job?* Formats, with the outcome each one is for |
| 6 | **Showreel** | *Do I trust them with budget?* |
| 7 | **Before / after** | *Will it look like AI?* The honest proof |
| 8 | **Process** | *Will this be chaos?* |
| 9 | **Why Techiral** | *Why not someone cheaper?* |
| 10 | **What you are buying** | *Is it worth the money?* |
| 11 | **Testimonials** | *Has someone like me done this?* |
| 12 | **Pricing** | *Can I afford it?* |
| 13 | **Founder** | *Who answers if it goes wrong?* |
| 14 | **Inquiry** | *What happens if I ask?* |
| 15 | **FAQ** | *The one thing still bothering me* |
| 16 | **Final CTA** | One more door |

Two sections are new since the last version, and they carry the most weight:

**Results** is the only place the page speaks in the units a brand actually
buys — ROAS, CPA, hook rate — rather than adjectives. It renders only when a
published project carries a real figure. An invented number would cost more
than ten missing ones.

**The problem** is the PAS beat the page was missing. Nothing was naming the
pain, so the solution had nothing to land against. It states the cost of the
old production cycle as a fact — no countdown, no urgency timer, no "ARE YOU
LOSING MONEY". Blame the constraint, never the buyer.

### The hero, specifically

Three things happen in the first second, none of which cost a video file:

1. The backdrop is a real still that **moves on its own** — a 26-second slow
   push-in. It reads as footage from frame one, at the cost of one WebP.
2. A **work strip** marquees real stills across the bottom of the first screen.
   Proof is visible before the visitor has scrolled once.
3. If you upload a loop, it fades in *after* it has buffered — never on
   save-data, never on a slow connection, never with sound.

The alternative — a full-bleed autoplay MP4 — was measured and rejected. It
buys two seconds of wow with five seconds of waiting on mobile, and three
simultaneous decoders will throttle a mid-range Android in under a minute.
Premium is effortless; stuttering is the opposite of premium.

### Motion

Parallax is built in **CSS scroll timelines**, which run on the compositor
thread. Zero JavaScript, zero libraries, and where a browser does not support
them the element simply sits still — the page is never broken, only quieter.

Only three things parallax: the hero backdrop, the hero content (counter-drift,
which is what creates the actual sense of depth), and the hero eyebrow.
Everything else holds still. Motion is a hierarchy, not a texture.

## 3. The things that matter more than the order

The funnel is the skeleton. These are the muscles, roughly in order of impact.

### 1. The first work card is the whole pitch

Most visitors decide within one or two cards. Put your single best, most
brand-credible piece first — a real product in a real setting, well lit, with
readable packaging. A beautiful abstract animation says "I can make pretty
things"; a convincing product frame says "I can work on your account."

**Action:** publish your strongest piece with a low display order so it leads
the rail.

### 2. Specificity everywhere

"Aggressive, premium, cinematic" is invisible. Numbers are visible: 4 formats,
28 hours, 6 days, 3 rounds. Every section on this site has a place for a
specific number. Use them.

### 3. Speed is a sales feature

A static export, no database, thumbnail-first video, one poster image. A
studio whose own site loads instantly has already made an argument about
craft before the visitor reads a word. Loading a 4MB hero video would undo it.

### 4. One action, repeated

"Start a Project" appears in the hero, the header, the mobile bar, the
perceived-value block, the pricing block, and the final CTA — always the same
words, always the same destination. Repetition without variation is how a page
teaches a visitor what to do next.

Do not add a second, competing action later. The moment there are two primary
buttons, there are none.

### 5. Match the social profile to the site

Most traffic will arrive from Instagram. A visitor who taps through must
recognise the same studio — same work, same voice, same standard. The
Instagram link in the founder section closes this loop.

---

## 4. What to do in the first week

In this order. The first four are worth more than any redesign.

1. **Publish 3–5 real projects**, at least two in 9:16, with real thumbnails.
   The site currently shows designed empty states because the collections are
   empty — honest, but an empty gallery cannot convert anyone.
2. **Add the hero work strip** (Website Settings → Hero → Work strip). Drop in
   five stills of finished work. This puts proof in the first second.
3. **Add one real result figure** to each project (ROAS, CPA, hook rate,
   savings). This switches on the Results section, which is the only block on
   the page that speaks the buyer's language.
4. **Set the hero trust line.** Keep the reply time truthful. Two days honest
   beats one day broken.
5. **Add one before/after pair.** Highest-trust block on the page.
6. **Add one pricing anchor** — one package with a real number is enough to
   change the conversation.
7. **Collect one real testimonial** after the next project ships, and ask for
   the specific number. Screenshots are supported and convert well — but crop
   to the message and cover any phone number before uploading.

If you do only 1, 2 and 3, the page will already out-convert most studio
sites, because most of them lead with a paragraph about themselves and never
show a result.

## 5. What to measure

You have no analytics yet, and you do not need much. When you add one, these
are the four numbers that matter:

| What | Why it matters | Healthy direction |
|---|---|---|
| **Scroll depth to Selected Work** | Did the hero earn the scroll? | High |
| **Rail interaction** (swipe or arrow clicks) | Did the work get browsed, not just seen? | High |
| **Inquiry clicks** | Did the page ask successfully? | Track raw count |
| **Completed WhatsApp messages** | Did the form actually get used? | The only number that pays |

The gap between the last two is the most useful diagnostic on the site:

- **Many clicks, few messages** → the form is too long, or the budget field
  scares people. Shorten it, or make budget optional first.
- **Good scroll, no clicks** → the proof is fine but the ask is buried or
  unconvincing. Strengthen pricing and the trust line.
- **No scroll** → the hero is not landing. Rewrite the headline and the trust
  line; do not touch the work.

### Where traffic should come from

Instagram is the natural channel — the audience already trusts process videos
and before/afters. The highest-converting content is not finished spots (those
belong on the site) but **the transformation**: raw product photo → finished
frame, in 15 seconds. That is the same argument the before/after section makes,
delivered to people who have not visited yet.

Every post that shows a transformation should end with the studio link, and
every project published on the site should become one transformation post.

---

## 6. What not to do

- **Do not fabricate.** No invented clients, awards, logos, numbers, reviews, or
  prices. One planted claim, once caught, retroactively discredits the real
  work — and the whole strategy above depends on the work being believed.
- **Do not add a second primary CTA.** One action, repeated.
- **Do not autoplay video.** It costs speed, battery, and goodwill.
- **Do not lead with the technology.** The buyer is not purchasing models; they
  are purchasing a commercial that performs. "AI" is the how, never the why.
- **Do not publish unfinished work to fill the gap.** An empty rail is a
  statement that you are new. A weak rail is a statement that you are mediocre.
  New is recoverable; mediocre is not.
- **Do not let the site drift from your Instagram.** Same work, same voice.

---

## 7. The short version

The page is ordered to answer three questions in sequence — *is this good, can
I trust this person, what happens if I ask*. The hero removes the fear of
asking. The two-track gallery proves platform fluency and craft, filtered so
any buyer finds their own category in one tap. The perceived-value block turns
quality into checkable promises, which is what makes the pricing below it feel
small. The ask is a pre-filled WhatsApp message, so the buyer knows exactly
what happens next.

The structure is done. What fills it — real work, a truthful trust line, one
before/after, one anchor price, one specific testimonial — is what converts.
