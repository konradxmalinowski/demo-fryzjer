// Build-time prerender step.
//
// This is a Vite + React Router SPA with no SSR: `vite build` alone produces
// an `index.html` whose <body> is just `<div id="root"></div>` - a
// non-JS-executing crawler (most AI crawlers, many agent fetch tools) sees no
// content at all. To fix that without adopting a full SSR framework, this
// script runs after `vite build`:
//
//   1. serves the built `dist/` with Vite's preview server (same static
//      output that ships to GitHub Pages)
//   2. visits every route in a real headless browser (Playwright + the
//      system-installed Chrome, via `channel: 'chrome'` - no extra browser
//      binary download needed) so React, JSON-LD, and route-specific
//      <title>/<meta> all actually render
//   3. captures the fully-rendered `document.documentElement.outerHTML` and
//      writes it to `dist/<route>/index.html` (and back to `dist/index.html`
//      for the root route)
//
// The client bundle still loads and mounts normally on top of this (see
// src/main.tsx - it uses createRoot, not hydrateRoot, so it simply
// re-renders over the prerendered markup - a brief, acceptable flash in
// exchange for not having to keep server and client render output in exact
// sync). Crawlers and no-JS fetches get real content immediately; browsers
// get the same interactive app as before.
//
// Fails the build (non-zero exit) if any route's captured HTML looks
// suspiciously empty, so a broken prerender step can never silently ship
// content-less pages.

import { preview } from 'vite'
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const DIST = path.join(ROOT, 'dist')

// Keep in sync with src/routes/routes.tsx.
const ROUTES = [
  { route: '/', outFile: 'index.html' },
  { route: '/uslugi', outFile: 'uslugi/index.html' },
  { route: '/rezerwacja', outFile: 'rezerwacja/index.html' },
  { route: '/galeria', outFile: 'galeria/index.html' },
  { route: '/zespol', outFile: 'zespol/index.html' },
  { route: '/kontakt', outFile: 'kontakt/index.html' },
]

async function main() {
  const server = await preview({
    root: ROOT,
    preview: { port: 4322, strictPort: true, host: '127.0.0.1' },
    logLevel: 'error',
  })

  const baseUrl = server.resolvedUrls?.local?.[0]
  if (!baseUrl) {
    throw new Error('Could not resolve the preview server URL.')
  }

  // Prefer the system-installed Google Chrome (present on this machine and
  // on GitHub Actions' ubuntu-latest runners) so this script needs no
  // separate browser-binary download. Fall back to Playwright's own bundled
  // Chromium if that's not available, with a clear error if neither is.
  let browser
  try {
    browser = await chromium.launch({ channel: 'chrome' })
  } catch (err) {
    console.warn('[prerender] channel "chrome" unavailable, falling back to bundled Chromium:', err.message)
    try {
      browser = await chromium.launch()
    } catch {
      throw new Error(
        'No usable browser found for prerendering. Install Google Chrome, or run ' +
          '`npx playwright install chromium` to fetch Playwright\'s bundled browser.'
      )
    }
  }

  try {
    const page = await browser.newPage()
    const captured = []

    // Capture every route's rendered HTML into memory BEFORE writing any of
    // them to dist/. Vite preview's SPA fallback serves dist/index.html for
    // any path that isn't a real file on disk (e.g. dist/uslugi/ doesn't
    // exist until this script creates it) - if we wrote index.html mid-loop,
    // later navigations for other routes would fall back to serving the
    // already-prerendered home page (complete with its <title> and JSON-LD
    // already baked into static markup), and React would then mount the
    // real route's <title>/meta *alongside* those stale static tags instead
    // of replacing them, since React only dedupes tags it rendered itself.
    // Writing files only after all navigations finish keeps dist/index.html
    // as the pristine, content-less build output for the whole capture pass.
    for (const { route, outFile } of ROUTES) {
      const target = new URL(route.replace(/^\//, ''), baseUrl).toString()
      await page.goto(target, { waitUntil: 'networkidle', timeout: 30_000 })

      // The app renders lazily-loaded route chunks inside a Suspense
      // boundary - wait for real content, not just the loading spinner.
      await page.waitForSelector('#main-content h1, #main-content h2', { timeout: 15_000 })

      const html = await page.content()

      // Match complete <title>...</title> tags only (not the literal string
      // "<title>" as it may appear inside HTML comments, e.g. this script's
      // own doc comments quoted in index.html).
      const titleTags = html.match(/<title>[^<]*<\/title>/g) ?? []
      if (titleTags.length !== 1) {
        throw new Error(`Prerender sanity check failed for "${route}": expected exactly one <title> tag, found ${titleTags.length}.`)
      }
      if (titleTags[0].replace(/<\/?title>/g, '').trim().length < 5) {
        throw new Error(`Prerender sanity check failed for "${route}": <title> content looks empty.`)
      }
      if (!html.includes('id="main-content"') || html.length < 2000) {
        throw new Error(`Prerender sanity check failed for "${route}": output looks too small (${html.length} bytes).`)
      }

      captured.push({ route, outFile, html })
    }

    for (const { route, outFile, html } of captured) {
      const outPath = path.join(DIST, outFile)
      await mkdir(path.dirname(outPath), { recursive: true })
      await writeFile(outPath, `<!doctype html>\n${html}\n`, 'utf-8')
      console.log(`prerendered ${route} -> dist/${outFile} (${html.length} bytes)`)
    }
  } finally {
    await browser.close()
    await new Promise((resolve, reject) => {
      server.httpServer.close((err) => (err ? reject(err) : resolve()))
    })
  }
}

main().catch((err) => {
  console.error('[prerender] failed:', err)
  process.exitCode = 1
})
