# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.1] - 2026-07-28

### Changed

- Dark mode no longer persists across visits or tabs: removed the Zustand `persist`
  middleware from `src/store/uiStore.ts` and the now-unnecessary anti-FOUC
  localStorage-reading script from `index.html`. The toggle still works within the
  current session but resets to light mode on every fresh page load.
- "Available today" status badges (team page, booking wizard, day slider) now use
  the brand's `salon-sage` color token instead of generic Tailwind green.

## [0.1.0] - 2026-07-23

### Added

- Build-time prerendering (`scripts/prerender.mjs`, Playwright + Vite preview): every
  route is now rendered to static HTML in `dist/<route>/index.html`, so non-JS
  crawlers and agent fetch tools see full page content instead of an empty
  `<div id="root">`.
- Per-route `<title>`, meta description, canonical URL, and Open Graph/Twitter tags
  via a new `PageMeta` component (`src/components/seo/PageMeta.tsx`), using React 19's
  built-in head-tag hoisting.
- Schema.org JSON-LD structured data: `HairSalon` (with reviews/aggregate rating) on
  the homepage and contact page, `OfferCatalog` on the services page, and a `Person`
  list on the team page, all sharing one consistent business `@id`.
- Explicit `robots.txt` entries for named AI crawlers (GPTBot, ClaudeBot, PerplexityBot,
  ChatGPT-User, Google-Extended, CCBot, and others), distinguishing live-retrieval bots
  from training bots, defaulting to allow-all for this public portfolio demo.
- Manual prev/next controls on the homepage testimonial carousel, so it can be
  navigated deterministically instead of only via autoplay or drag.

### Changed

- `llms.txt` corrected to remove a claimed "blog" feature that doesn't exist in the
  app (the homepage has a trends marquee, not a blog), and now lists direct links to
  every route.
- `README.md` corrected: React version (18 → 19), booking step order, and the
  page/folder structure description (removed the non-existent "Blog" page).
- Contact page address corrected from Warszawa to Kraków, matching the business
  name/description used everywhere else on the site (title, meta description,
  manifest, OG image) - the map embed now points at Kraków too.
- Booking wizard, contact form, gallery, and services/gallery category filters:
  associated every label with its input, added `aria-pressed` to filter/selection
  buttons, added a semantic step list with `aria-current` and a live-region step
  announcement, and made gallery items real keyboard-operable buttons instead of
  clickable `<div>`s.

### Fixed

- `index.html` no longer ships static per-page-varying `<title>`/description tags
  alongside the React-rendered ones - React does not adopt or replace tags it didn't
  render itself, so the two co-existed as duplicates until this was removed.

[0.1.1]: https://github.com/konradxmalinowski/demo-fryzjer/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/konradxmalinowski/demo-fryzjer/releases/tag/v0.1.0
