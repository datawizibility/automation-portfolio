# datawizibility — automation journal

Astro rebuild of the portfolio + blog. Static output, deployed on Vercel. One domain, one repo:
the portfolio is `/`, the blog is `/blog`.

## Why Astro

Posts are Markdown/MDX files with frontmatter. Everything else — index, tag pages, RSS, sitemap,
JSON-LD, prev/next, related posts, TOC, reading time — is generated. Adding a post is one file, not
one HTML page plus an edit to the index.

## Commands

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # static output in dist/
npm run preview   # serve dist/ locally
```

## Adding a post

Create `src/content/posts/<slug>.mdx`. The filename becomes the URL: `my-post.mdx` →
`/blog/my-post/`.

```yaml
---
title: 'Your title'
description: 'One or two sentences. Used for the card, the meta description and the RSS item.'
date: 2026-12-10
tags: ['recipe', 'gst']
stack: ['Google Apps Script', 'Python']
project: 'compliance-tracker'
featured: false
draft: false
---
```

| Field | Required | Notes |
| --- | --- | --- |
| `title` | yes | |
| `description` | yes | Keep under ~160 characters, it becomes the meta description |
| `date` | yes | `YYYY-MM-DD`. Ordering, RSS and JSON-LD all use it |
| `updated` | no | Shows "Updated …" and sets `article:modified_time` |
| `tags` | no | **Slugs**, not labels. See the list below |
| `stack` | no | Display-only, shown in the post header |
| `project` | no | Slug of the related project |
| `demo` | no | External URL; renders as a "Live artefact" line |
| `featured` | no | Marks the single "Start here" post shown above the lists on `/` and `/blog`. Set it on **one** post only |
| `draft` | no | `true` hides it from lists, RSS and the build |

### Tag slugs

Tags must match the keys in `src/lib/posts.ts` → `TAG_LABELS`, otherwise the label falls back to a
title-cased slug. Current set:

```
apps-script · power-query · python · powershell · tally · node
gst · ai · sheets · excel · recipe · build-log · failure-modes
```

To add a topic, add the key to `TAG_LABELS` and use it in a post. The tag page, count and RSS
categories appear automatically.

## Where things live

```
src/
  content/posts/        one .mdx per post
  content.config.ts     frontmatter schema
  lib/posts.ts          queries, reading time, tag labels
  layouts/Base.astro    <head>, SEO, JSON-LD, copy buttons, progress bar, TOC highlight
  components/           Header, Footer, PostRow
  pages/index.astro     portfolio home (projects + latest posts)
  pages/about.astro
  pages/blog/           index, [slug], tag/[tag]
  pages/rss.xml.ts
  styles/global.css     design tokens + prose/code/TOC styles
vercel.json             framework + redirects from the old .html URLs
public/                 favicon, robots.txt
```

## Before you publish — checklist

1. **Contact email.** `src/pages/index.astro` → `const CONTACT_EMAIL = ''`. While empty, the CTA
   falls back to GitHub. Fill it in.
2. **Dates.** The migrated posts had no dates, so they were assigned plausible ones (Oct–Dec 2026).
   Correct them to the real publication dates — `date` drives ordering and the RSS.
3. **Canonical URL.** `astro.config.mjs` → `site`. Change it when a custom domain is attached, and
   update `public/robots.txt` to match.
4. **Post slugs.** Migrated posts kept their original filenames (`post-compliance-tracker.mdx`) so the
   old URLs redirect cleanly. You can rename them to something cleaner later — just update
   `vercel.json` and any internal links.
5. **Verify the demo links** in `index.astro` still resolve.

## Deploying

The repo currently serves hand-written HTML from `index.html` + `post-*.html`. Replacing it:

```bash
# from this folder
git init
git add .
git commit -m "Astro rebuild: portfolio + blog"
git remote add origin https://github.com/datawizibility/automation-portfolio.git
git push --force origin main   # force only because the old files are being replaced
```

Vercel auto-detects Astro (`vercel.json` pins it anyway). Build command `npm run build`, output `dist`.
The seven `redirects` in `vercel.json` keep the old `.html` links working.

## Deliberate omissions (next steps)

- **OG images.** Posts currently get a `summary` Twitter card with no image. Add
  `@astrojs/og` or a static `/public/og/<slug>.png` per post and pass `image` to `<Base>`.
- **Search.** ~11 posts does not need it; revisit past 30.
- **Newsletter.** The right gate is the downloadable starter file, not the article. Add a provider
  (Buttondown / Resend) and a single form partial when there is something to give away.
- **Analytics.** Vercel Analytics is one `<script>` in `Base.astro`; track *newsletter/starter
  downloads*, not pageviews.
- **Project pages.** `/work/<project>` case studies are the highest-intent SEO surface and the natural
  next layer above the project cards.
