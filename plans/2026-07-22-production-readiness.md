# Production readiness - demo-fryzjer

## Kontekst

Statyczne demo portfolio (React + TS + Vite), bez backendu, deployowane na GitHub Pages
przez `.github/workflows/deploy.yml`. Ten sam audyt uruchamiany równolegle dla
demo-fryzjer, demo-hydraulik, demo-mechanik, demo-restauracja - z tym samym zakresem
kryteriów, żeby portfolio było spójne.

## Zakres (ustalony z użytkownikiem)

"Production readiness" = polish demówki jako portfolio, BEZ dodawania prawdziwego
backendu (formularze/rezerwacje zostają frontendowe/mockowane). W zakresie:

- SEO: meta tagi (title, description, OG/Twitter cards), canonical, robots.txt, sitemap.xml
- Core Web Vitals / wydajność (lazy loading, code splitting, rozmiar bundle, obrazy)
- PWA: manifest.json poprawny, ikony w komplecie, service worker działa offline
- Dostępność (a11y): kontrast, aria, focus states, nawigacja klawiaturą
- Błędy konsoli / warningi w runtime
- Routing SPA na GitHub Pages (404.html redirect, deep links)
- `npm audit` - podatności w zależnościach
- Brak sekretów / danych wrażliwych w repo
- Poprawność builda i CI/CD (deploy.yml)

Poza zakresem: prawdziwy backend, GDPR/cookie consent (brak trackingu/PII), płatności.

## Etapy

1. **Audyt** - production-readiness-auditor analizuje apkę wg powyższej listy,
   zapisuje wyniki do `reports/production-readiness-2026-07-22.md`. Read-only, brak zmian w kodzie.
2. **Plan napraw** - na podstawie znalezisk, orchestrator (główna sesja) uzupełnia ten
   plik o konkretne zadania napraw, priorytetyzowane, z podziałem na agentów.
3. **Delegacja napraw** - frontend-agent / seo-agent / security-agent-sonnet / docs-agent,
   w zależności od kategorii znaleziska.
4. **Review + start apki + testy** - zgodnie ze standardowym workflow (Step 6-8).
5. **Commit** - automatyczny po przejściu review/test/security, bez push bez zgody użytkownika.

## Wyniki audytu

Pełny raport: `reports/production-readiness-2026-07-22.md`. Ocena: 12 PASS / 5 PARTIAL / 2 FAIL.

## Zadania do wykonania (zaakceptowane)

### Critical
1. Dodać `npm run lint` i `npm run test` jako blokujące kroki w `.github/workflows/deploy.yml` przed buildem.
2. Naprawić 7 istniejących błędów `npm run lint` (`Navbar.tsx:48` set-state-in-effect; `routes.tsx:3-8` react-refresh export-boundary) - wymagane przed dodaniem gate'u, inaczej zablokuje każdy deploy.

### High
3. Naprawić kontrast gold/taupe na kremowym tle w trybie jasnym (dodać ciemniejszy text-variant, analogicznie do istniejącego wzorca sage/wine w `tailwind.config.js`) - `Navbar.tsx`, `MasonryGallery.tsx`, `BookingWizard.tsx`.
4. Dodać `role="dialog"`, `aria-modal="true"` i prosty focus trap do `Lightbox.tsx` i `StaffDrawer.tsx`.
5. Powiązać labelki formularza rezerwacji z polami (`id`/`htmlFor`) + `aria-invalid`/`aria-describedby` dla błędów walidacji w `BookingWizard.tsx`.

### Medium
6. Wyeksportować `og-image.svg` do PNG 1200x630, podpiąć w `og:image`/`twitter:image`.
7. `npm audit fix` dla `brace-expansion`/`undici` (dev-only, bezpieczne).
8. Self-hosting/optymalizacja obrazów z Unsplash (galeria, zespół, opinie) - zdecydowano: zrobić teraz. WebP, rozsądne rozmiary, lokalnie w `src/assets/` lub `public/`. To też naprawia offline-cache w service workerze (obecnie cross-origin obrazy nie są cache'owane).

### Low (przy okazji, tanie)
9. Usunąć nieużywany `src/assets/hero.png` oraz nieużywane zależności `leaflet`, `@types/leaflet`, `vite-ssg`.
10. Dodać link "przejdź do treści" (skip-to-content).

## Status

- [x] Audyt wykonany
- [x] Plan napraw uzupełniony i zaakceptowany przez użytkownika
- [x] Naprawy zaimplementowane (build/lint/test przechodzą lokalnie; szczegóły w raporcie frontend-agenta)
- [ ] Review + testy + security przeszły
- [ ] Commit
