# Production Readiness Report — demo-fryzjer

**Project:** demo-fryzjer (Studio Fryzjerskie Elegance — portfolio demo)
**Audit Date:** 2026-07-22
**Auditor:** Production Readiness Auditor
**Scope:** Focused review — SEO, Core Web Vitals/performance, PWA correctness, accessibility, console errors/warnings, SPA routing on GitHub Pages, `npm audit`, secrets scan, build/CI correctness. Explicitly out of scope per `plans/2026-07-22-production-readiness.md`: real backend, GDPR/cookie consent, payments.
**Method:** Static code review of `src/`, `public/`, config files, and `.github/workflows/deploy.yml`; ran `npm run build`, `npm run lint`, `npm run test`, `npm audit` locally. No browser was available, so visual rendering/console output could not be observed directly — findings from runtime code paths (build warnings, lint errors, computed color contrast) are noted as such.

---

## Executive Summary

The site is in solid shape for a static portfolio demo: SEO meta tags, sitemap/robots, PWA manifest+icons, and the GitHub Pages SPA-routing workaround are all correctly implemented. The build is clean and reasonably small (116 KB gzip main chunk). The two biggest gaps are **CI/CD not gating on lint or tests** (both scripts exist but `deploy.yml` never calls them) combined with `npm run lint` currently failing with 7 errors, and a **real WCAG color-contrast failure** (gold/taupe text on cream backgrounds, ~2.1:1 measured ratio, needs 4.5:1) that's visible on every non-home page in light mode. Neither is expensive to fix. No secrets, no `npm audit` criticals, no broken SPA deep-links.

### Score
- PASS: 12
- PARTIAL: 5
- FAIL: 2
- N/A: 0 (all 9 in-scope categories produced findings)

### Top Blockers (fix first)
1. **CI/CD never runs `npm run lint` or `npm run test`** — both scripts exist and pass/fail meaningfully, but `deploy.yml` only runs `npm run build`. Broken code can ship silently.
2. **`npm run lint` currently fails** (7 errors) — must be fixed before it can be added as a CI gate, otherwise the gate blocks every deploy immediately.
3. **Color contrast failure in light mode** — gold (#C9A96E) and taupe (#C4B5A0) text on cream (#FAF8F5) backgrounds measure ~2.1:1 and ~1.9:1 respectively, both well under the 4.5:1 WCAG AA minimum for normal text. Visible on the nav bar of every non-home page and in gallery/booking filter UI.
4. **Booking form labels not programmatically associated with inputs** (`BookingWizard.tsx`) — `<label>` has no `htmlFor`, `<input>` has no `id`. Screen readers won't announce field names.
5. **Modal/lightbox missing `role="dialog"`, `aria-modal`, and focus trapping** — keyboard/screen-reader users can tab into background content behind an open overlay.

---

## Detailed Findings

### SEO
| Check | Status | Severity | Finding | Recommendation |
|---|---|---|---|---|
| Title / meta description | PASS | — | `index.html:44-47` — unique, descriptive title and description in Polish, correctly localized. | — |
| Open Graph / Twitter cards | PARTIAL | 🟡 MEDIUM | `index.html:50-63` — full OG + Twitter tag set present, but `og:image`/`twitter:image` point to `og-image.svg` (`public/og-image.svg`, 1200×630 viewBox — correct dimensions). Facebook, LinkedIn and X do not reliably render SVG as a share-card image; several will show a blank/broken preview. | Export the SVG to a 1200×630 PNG (or JPG) and point `og:image`/`twitter:image` at that instead. Keep the SVG only as a design source. |
| Canonical tag | PASS | — | `index.html:48` — correct absolute canonical URL matching the GH Pages origin. | — |
| robots.txt | PASS | — | `public/robots.txt` — `Allow: /` plus sitemap reference. | — |
| sitemap.xml | PARTIAL | 🟢 LOW | `public/sitemap.xml` lists all 6 routes, but this is a client-rendered SPA with no prerendering/SSG — a crawler fetching `/uslugi` directly gets the GitHub Pages 404→redirect dance (works for browsers via `404.html`'s JS redirect, but plain HTTP crawlers that don't execute JS may not follow it, and even those that do only ever see the same `index.html` shell, not distinct pre-rendered content per route). | Out of scope to add SSR/SSG here, but worth noting: `vite-ssg` is already a devDependency (`package.json`) yet unused — if deeper SEO indexing of subpages ever matters, that's the tool already sitting in the repo for it. |

### Core Web Vitals / Performance
| Check | Status | Severity | Finding | Recommendation |
|---|---|---|---|---|
| Code splitting | PASS | — | `src/routes/routes.tsx:3-8` — every page is `React.lazy()`-loaded, wrapped in `<Suspense>` (`src/App.tsx:16-22`). Build output confirms per-route chunks (Home 28.9 KB, Booking 14.4 KB, etc.), not one monolith. | — |
| Bundle size | PASS | — | `npm run build` output: main `index-*.js` is 361.6 KB / **116.4 KB gzip** — under the ~200 KB gzip guideline. Largest single non-vendor chunk is `useDemoModal-*.js` at 87.6 KB raw / 26 KB gzip. | — |
| Image lazy loading | PASS | — | `loading="lazy"` applied consistently across gallery, team, and card images (`MasonryGallery.tsx:48`, `StaffDrawer.tsx:63,127`, `Team.tsx:44`, `Home.tsx:129`, `Contact.tsx:155`, `BookingWizard.tsx:194`). Lightbox's full-size image (`Lightbox.tsx:82-86`) correctly omits `loading="lazy"` since it's shown on-demand, not off-screen. | — |
| Image optimization/format | PARTIAL | 🟡 MEDIUM | Gallery/team/testimonial images are hotlinked directly from `images.unsplash.com` (`src/data/gallery.data.ts:14-91`, `StaffDrawer.tsx:123`) rather than self-hosted/optimized. This works for a demo but means: no control over format (served as whatever Unsplash returns), no CDN cache-control guarantees for this project, and — see PWA section — these images can never be cached by the service worker for offline use since it only handles same-origin requests. `src/assets/hero.png` (13 KB, 343×361 PNG) is bundled but **unused** anywhere in the codebase (`grep` for `hero.png`/`assets/hero` returns nothing) — dead asset. | Either accept the Unsplash dependency as an intentional portfolio-demo shortcut (fine), or self-host a handful of optimized WebP images. Remove the unused `src/assets/hero.png`. |
| Unused dependencies bloating bundle/audit surface | PARTIAL | 🟢 LOW | `leaflet` and `@types/leaflet` are declared in `package.json` but never imported anywhere in `src/` (confirmed via grep for `from 'leaflet'`/`react-leaflet`). `vite-ssg` is also declared but the build script (`"build": "tsc -b && vite build"`) never invokes it. None of these end up in the shipped bundle (tree-shaken/unused), but they add install size, widen the `npm audit` surface, and mislead future maintainers about what's actually used. | Remove `leaflet`, `@types/leaflet`, and `vite-ssg` from `package.json` if there's no near-term plan to use them, or wire up `vite-ssg` if prerendering is actually intended (see SEO note above). |

### PWA Correctness
| Check | Status | Severity | Finding | Recommendation |
|---|---|---|---|---|
| manifest.json validity | PASS | — | `public/manifest.webmanifest` — valid: `name`, `short_name`, `start_url: "./"`, `scope: "./"` (correctly relative, resolves under `/demo-fryzjer/`), `display: "standalone"`, `background_color`/`theme_color` set, `lang: "pl"`. Linked correctly in `index.html:41` with the `/demo-fryzjer/` base prefix. | — |
| Icon completeness | PASS | — | `public/icons/`: `icon-192.png` (192×192 PNG, verified via `file`), `icon-512.png` (512×512), `icon-maskable-512.png` (512×512, `purpose: maskable`). Covers the minimum required set (192, 512, one maskable) for installability on Android/Chrome and iOS (`apple-touch-icon` also present, `index.html:42`). | — |
| Service worker registration | PASS | — | `src/main.tsx:11-15` registers `sw.js` only in production (`import.meta.env.PROD`) with the correct base-aware path (`import.meta.env.BASE_URL + 'sw.js'`). | — |
| Service worker offline correctness | PARTIAL | 🟠 HIGH | `public/sw.js:20-22` — the fetch handler explicitly bails on cross-origin requests (`if (... new URL(request.url).origin !== self.location.origin) return`). Since **all gallery/team/testimonial images are hotlinked from `images.unsplash.com`** (see Performance section), none of them are ever cached. Offline or flaky-connection visits to the Gallery/Team pages will show broken images even though the app shell itself loads fine. The precache list (`sw.js:2`) also only seeds `'./'`, `manifest.webmanifest`, and the two PNG icons — it does not include the hashed JS/CSS bundle filenames, so first-ever offline visit before any prior online visit will have an incomplete cache (acceptable given hashed filenames can't be hardcoded without a build-time SW generator, but worth knowing). | Either self-host the demo images (fixes this and the perf/format finding together) or accept this as a known limitation of using external image URLs in an offline-capable app — document it if so. Consider `vite-plugin-pwa` (Workbox-based) instead of the hand-rolled `sw.js` if precise precache manifests matter going forward. |

### Accessibility
| Check | Status | Severity | Finding | Recommendation |
|---|---|---|---|---|
| Color contrast | FAIL | 🟠 HIGH | Computed contrast ratios (WCAG relative luminance formula): gold `#C9A96E` on cream `#FAF8F5` ≈ **2.1:1**; taupe `#C4B5A0` on cream ≈ **1.9:1**. Both fail the 4.5:1 AA minimum for normal text (and even the 3:1 minimum for large/bold text). Confirmed usage as *text* color (not just borders/backgrounds) in light mode: `Navbar.tsx:69` (breadcrumb, `text-[var(--color-taupe)]`), `Navbar.tsx:81-87` (active nav link `text-[var(--color-gold)]` on `bg-[var(--color-bg)]` = cream when `scrolled` is true, which is the default state on any non-home page since there's no hero image behind the transparent header there), `MasonryGallery.tsx:81` and `BookingWizard.tsx:123,295` (inactive filter/nav taupe text on light surface). In dark mode the same tokens resolve against `--color-ink` (near-black) instead of cream, where contrast is fine — this is a light-mode-only regression. | Introduce a darker text variant for gold/taupe specifically for use as foreground text on light backgrounds (the codebase already does this correctly for `sage`/`wine` badge colors in `tailwind.config.js` — e.g. `sage.light-text`/`sage.dark-text` — apply the same light/dark-text-variant pattern to gold and taupe). |
| ARIA / semantic markup | PARTIAL | 🟡 MEDIUM | Icon-only buttons are well labeled throughout (`Navbar.tsx:95,109,120,142`, `Lightbox.tsx:50,57,64` all have `aria-label`). `DemoModal.tsx:42-43` correctly sets `role="dialog"` and `aria-modal="true"`. However, `Lightbox.tsx` (full-screen image overlay, `:37-93`) and `StaffDrawer.tsx` (slide-in panel, `:36-43`) have **no `role="dialog"`/`aria-modal`**, and neither traps focus on open or restores it on close — a keyboard user can Tab past the visible overlay into page content underneath. Booking form labels (`BookingWizard.tsx:234-278`) render as plain `<label>` text with no `htmlFor`, and inputs have no `id` — no programmatic label association, so screen readers announce unlabeled fields. Validation errors (`errors.imię.message` etc., same file) are shown via color (`text-red-500`) only, with no `aria-invalid` on the input and no `aria-describedby` linking the error text to its field. | Add `role="dialog" aria-modal="true"` + a simple focus trap (move focus to the close button on open, return focus to the trigger on close) to `Lightbox` and `StaffDrawer`. Add matching `id`/`htmlFor` pairs to all booking form fields, plus `aria-invalid={!!errors.x}` and `aria-describedby` pointing at the error `<p>` id. |
| Keyboard navigation | PARTIAL | 🟢 LOW | Escape-to-close works in both `Lightbox.tsx:31` and `DemoModal.tsx:20`. Arrow-key navigation in the lightbox is a nice touch (`Lightbox.tsx:29-30`). No skip-to-content link exists anywhere in `src/` (grep for "skip"/"Skip to" returns nothing) — with only 6 nav items this is low-impact, but it's a standard WCAG 2.4.1 bypass-block expectation. | Add a visually-hidden "Przejdź do treści" link as the first focusable element in `App.tsx`, target the `<main>` element. |
| Focus states | PASS | — | Focus rings are applied via Tailwind `focus:` utilities in interactive elements (`BookingWizard.tsx:112,239,251,263,275` use `focus:outline-none focus:border-[var(--color-gold)]`; `Home.tsx:123` uses `focus:ring-2 focus:ring-[var(--color-gold)]`). Note: swapping the default outline for only a border/ring color change should be checked against the same contrast concern above if it's the only focus indicator on a light background, but a visible focus state does exist everywhere checked. | — |

### Console Errors / Runtime Warnings
| Check | Status | Severity | Finding | Recommendation |
|---|---|---|---|---|
| Build-time warnings | PASS | — | `npm run build` completes cleanly: `tsc -b` reports zero type errors, `vite build` reports zero warnings, 2266 modules transformed without issue. | — |
| Lint-detected runtime anti-patterns | FAIL | 🟠 HIGH | `npm run lint` (ESLint flat config, `eslint.config.js`) currently **fails with 7 errors**: (1) `Navbar.tsx:48` — `react-hooks/set-state-in-effect`: `setMobileOpen(false)` called synchronously inside a `useEffect` body reacting to `location.pathname` changes, which the React hooks linter flags as a cascading-render anti-pattern; (2) `routes.tsx:3-8` — six `react-refresh/only-export-components` errors because the module mixes lazy component references with a plain-data array in its one export, breaking Vite's Fast Refresh boundary. Neither crashes production, but both are real code-quality regressions the linter is designed to catch, and neither can be verified as absent in the live browser console since no browser was available for this audit. | Fix both before wiring lint into CI (see below) or the new CI gate will fail immediately on merge. For `Navbar.tsx:48`, this specific pattern (closing mobile menu on route change) is usually safe to keep but should either be justified with an eslint-disable-next-line comment explaining why, or restructured to avoid the setState-in-effect shape entirely (e.g., derive open/closed state from location during render). For `routes.tsx`, split the lazy component definitions from the exported `routes` data array into separate files, or move `routes` to a `.ts` (non-component) file so react-refresh doesn't need to reason about it. |
| Test suite | PASS (thin) | 🟢 LOW | `npm run test` (Vitest): 1 test file, 5 tests, all passing (`src/__tests__/bookingStore.test.ts`). Coverage is limited to the Zustand booking store; no component or integration tests exist for forms, routing, or the lightbox/modal focus issues found above. Acceptable for a portfolio demo, flagged for completeness only. | Not blocking. If expanded, prioritize a smoke test for `BookingWizard` submission and the SPA route redirect. |

### SPA Routing on GitHub Pages
| Check | Status | Severity | Finding | Recommendation |
|---|---|---|---|---|
| 404.html deep-link redirect | PASS | — | `public/404.html` implements the standard rafgraph `spa-github-pages` pattern correctly (`pathSegmentsToKeep = 1`, matching the `/demo-fryzjer/` repo-path segment), redirecting to `/demo-fryzjer/?/<encoded-path>`. | — |
| index.html redirect decoder | PASS | — | `index.html:16-26` implements the matching decode half of the same pattern, correctly rewriting `history.state` back to the clean URL before React Router mounts. | — |
| Base path consistency | PASS | — | `vite.config.ts:8` sets `base: '/demo-fryzjer/'`; `App.tsx:11` sets matching `<BrowserRouter basename="/demo-fryzjer">`; `sitemap.xml`, `robots.txt`, canonical/OG URLs, manifest icon paths, and the SW registration path (`main.tsx:15`) all consistently use the same `/demo-fryzjer/` prefix. No mismatches found. | — |

### npm audit — Dependency Vulnerabilities
| Check | Status | Severity | Finding | Recommendation |
|---|---|---|---|---|
| Vulnerability scan | PARTIAL | 🟡 MEDIUM | `npm audit` reports **2 high-severity** advisories: `brace-expansion` (3.0.0–5.0.6, DoS via exponential regex expansion, GHSA-3jxr-9vmj-r5cp) and `undici` (7.0.0–7.27.2, 6 separate advisories bundled under one entry — TLS bypass, header injection, DoS, cache poisoning). Both are transitive **devDependencies** (pulled in by tooling, not by any of the 12 listed `dependencies` in `package.json`) — they never ship in the production `dist/` bundle (confirmed: `dist/assets/` contains no reference to either package), so there is no end-user exposure. They do represent risk to the local dev/CI environment. `npm audit fix` reports a fix is available for both. | Run `npm audit fix` — low-effort, no expected breaking changes since both are transitive dev tooling. Re-run `npm audit` after to confirm zero remaining. |

### Secrets / Sensitive Data
| Check | Status | Severity | Finding | Recommendation |
|---|---|---|---|---|
| Committed secrets scan | PASS | — | No `.env*` files found in the repo tree. Grepped `src/`, `public/`, and root config/JSON files for API-key/secret/password/token patterns and common key formats (AWS `AKIA...`, OpenAI `sk-...`) — no matches. `.gitignore` doesn't need a `.env` entry since none is used, and none was found committed. This app has no backend, no API calls requiring credentials, and no analytics/tracking keys — consistent with the "no PII/tracking" scope note. | — |

### Build & CI/CD Correctness
| Check | Status | Severity | Finding | Recommendation |
|---|---|---|---|---|
| Build script correctness | PASS | — | `package.json` `"build": "tsc -b && vite build"` — type-checks before bundling, fails fast on type errors. Verified working via direct run. | — |
| CI pipeline gating | FAIL | 🔴 CRITICAL | `.github/workflows/deploy.yml:24-32` runs only `npm ci` and `npm run build` before deploying straight to production (GitHub Pages) on every push to `main`. **`npm run lint` and `npm run test` are never invoked in CI**, even though both scripts exist, are configured, and (per the finding above) lint is *currently failing*. Any future regression that breaks lint or tests will deploy anyway, since nothing blocks it. | Add a `lint` and `test` step before `build` in the `build` job of `deploy.yml` (e.g. `run: npm run lint` and `run: npm run test` immediately after `npm ci`), so a failing gate blocks the deploy. Must fix the existing 7 lint errors first (see Console/Runtime section) or the new gate will immediately break every future deploy. |
| Node/tooling pinning | PASS | — | `deploy.yml:19-21` pins Node 24 via `actions/setup-node@v4` with npm cache enabled; `npm ci` (not `npm install`) used for reproducible installs from `package-lock.json`. | — |
| Concurrency / deploy safety | PASS | — | `deploy.yml:13-15` sets `concurrency: group: "pages", cancel-in-progress: false` — prevents overlapping deploys from racing, without cancelling an in-flight deploy mid-way. Minimal `permissions` block (`contents: read, pages: write, id-token: write`) follows least-privilege for the `actions/deploy-pages` flow. | — |

---

## Action Plan

### 🔴 Critical — Fix Before Next Deploy is Considered "Done"
1. Add `npm run lint` and `npm run test` as blocking steps in `.github/workflows/deploy.yml` before the build step — 15 min.
2. Fix the 7 existing `npm run lint` errors (`Navbar.tsx:48` set-state-in-effect; `routes.tsx:3-8` react-refresh export-boundary) so the new CI gate doesn't fail on merge — 30-60 min.

### 🟠 High — Fix Shortly After
3. Fix gold/taupe-on-cream color contrast in light mode — add darker text-variant tokens for gold/taupe (mirroring the existing `sage`/`wine` light-text/dark-text pattern already in `tailwind.config.js`) and apply to `Navbar.tsx` active-link/breadcrumb, `MasonryGallery.tsx`, `BookingWizard.tsx` filter states — 1-2 hrs.
4. Add `role="dialog"`, `aria-modal="true"`, and basic focus trapping to `Lightbox.tsx` and `StaffDrawer.tsx` — 1-2 hrs.
5. Associate booking form `<label>`s with their inputs via `id`/`htmlFor`, add `aria-invalid`/`aria-describedby` for validation errors in `BookingWizard.tsx` — 1 hr.

### 🟡 Medium — Next Sprint
6. Convert `og-image.svg` to a real PNG/JPG export and repoint `og:image`/`twitter:image` — 30 min.
7. Run `npm audit fix` for `brace-expansion`/`undici` transitive dev vulns and re-verify — 15 min.
8. Decide on Unsplash-hotlinked images: either accept as demo shortcut or self-host optimized WebP versions (also fixes the offline-caching gap noted in PWA) — 2-4 hrs if pursued.

### 🟢 Low — Backlog
9. Remove unused `src/assets/hero.png`, and unused deps `leaflet`, `@types/leaflet`, `vite-ssg` (or wire up `vite-ssg` if SPA-crawlability is ever prioritized) — 30 min.
10. Add a skip-to-content link — 20 min.

---

## Evidence Log

**Files read:** `plans/2026-07-22-production-readiness.md`, `README.md`, `index.html`, `public/robots.txt`, `public/sitemap.xml`, `public/manifest.webmanifest`, `public/sw.js`, `public/404.html`, `public/og-image.svg`, `vite.config.ts`, `package.json`, `.gitignore`, `.github/workflows/deploy.yml`, `tailwind.config.js`, `src/index.css`, `src/main.tsx`, `src/App.tsx`, `src/routes/routes.tsx`, `src/components/layout/Navbar.tsx`, `src/components/layout/Footer.tsx`, `src/components/gallery/Lightbox.tsx`, `src/components/gallery/MasonryGallery.tsx`, `src/components/team/StaffDrawer.tsx`, `src/components/booking/BookingWizard.tsx`, `src/pages/Home.tsx`, `src/data/gallery.data.ts`.

**Commands run:**
- `npm run build` — clean build, chunk sizes captured above.
- `npm run lint` — 7 errors (captured verbatim above).
- `npm run test` — 5/5 passing.
- `npm audit` / `npm audit --json` — 2 high (brace-expansion, undici), both dev-only transitive.
- `file public/icons/*.png` — confirmed actual pixel dimensions (192×192, 512×512 ×2) match manifest declarations.
- `find dist -type f` / `du -sh dist` — confirmed no stray/unused assets in build output (688K total).
- Grep sweeps for: `alt=` / `<img` (10 alt attrs, all `<img>` tags covered), `loading=` (8 lazy-loaded instances), `aria-` (10 files), `focus:` (10 usages), secret patterns (none), `hero.png` usage (none — dead asset), `leaflet` imports (none — unused dep), `skip`/`Skip to` (none found).
- Manual WCAG relative-luminance contrast calculation for `#C9A96E` on `#FAF8F5` (≈2.11:1) and `#C4B5A0` on `#FAF8F5` (≈1.9:1), both against the standard formula from WCAG 2.1 §1.4.3.

**Not verifiable via static analysis (no browser available):** live console errors/warnings during actual user interaction, real Lighthouse/Core Web Vitals scores, actual rendered color contrast (computed from hex values instead), real device installability of the PWA manifest.
