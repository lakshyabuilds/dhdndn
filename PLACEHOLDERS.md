# Replace before launch

Every item below is **generated imagery standing in for work that does not exist
yet**. None of it is a client's real campaign, and none of the projects carry invented
metrics, client names or testimonials.

Delete this file once the real assets are in.

## 1. Founder photograph — highest priority

`public/uploads/founder.webp` is an **AI-generated portrait of a person who does not
exist**, displayed next to the real founder's name.

This is the one placeholder that can actively mislead a buyer. Replace it with a real
photograph, or clear the field in the CMS to show initials instead.

- CMS: Website Settings → Founder photograph

## 2. Hero wall and portfolio thumbnails

`public/uploads/w1.webp` … `w9.webp` fill the hero wall, the nine project cards and
seven service cards.

- CMS: Homepage → Hero → Hero tile wall
- CMS: Portfolio → each project → Thumbnail

## 3. Founder stat grid and case-study results

Both are **empty on purpose**. They render only when real numbers are entered, so the
page never claims a result it cannot prove.

- CMS: Portfolio → project → Campaign results
- CMS: Homepage → Founder section → Stats

## What was deliberately NOT fabricated

- client names — empty on all nine projects
- campaign metrics — no project has a number, so no badge renders
- testimonials — no entries exist, so the section is hidden
- aggregate ratings — no `aggregateRating` in the structured data
- pricing figures — tiers describe scope; the number is quoted per brief

The results, testimonials and before/after sections are built and working. They appear
the moment real content is entered, and are invisible until then.
