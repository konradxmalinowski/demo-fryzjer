# Demo: Salon Fryzjerski

Działające demo strony dla salonu fryzjerskiego - zbudowane w React + TypeScript z Framer Motion.

Część portfolio [Konrad Malinowski](http://konrad.malinowski.ct8.pl) - pokazuje, jak może wyglądać strona Twojej firmy.

**Live demo:** https://konradxmalinowski.github.io/demo-fryzjer/

---

## Co pokazuje to demo

- Wieloetapowy system rezerwacji (wybór usługi → stylisty → terminu → potwierdzenie)
- Galeria realizacji w układzie masonry z lightboxem i filtrowaniem po kategorii
- Karty stylistów z bio, specjalizacjami i ocenami
- Karuzela opinii klientów
- Sekcja trendów fryzjerskich (marquee na stronie głównej)
- Pełna responsywność - mobile-first
- PWA - aplikację można zainstalować na telefonie, działa też offline

## Stack

- **React 19** + TypeScript
- **Framer Motion** - animacje przejść i mikrointerakcji
- **Zustand** - zarządzanie stanem rezerwacji
- **Tailwind CSS** - stylowanie
- **Vite** - bundler

## Uruchomienie lokalne

```bash
npm install
npm run dev
```

Aplikacja będzie dostępna pod http://localhost:5173

## AI-agent accessibility

- `npm run build` uruchamia po `vite build` skrypt `scripts/prerender.mjs`, który
  odwiedza każdą trasę w headless Chrome (Playwright) i zapisuje w pełni
  wyrenderowany HTML do `dist/<trasa>/index.html`. Dzięki temu boty bez
  wykonywania JS (i wtyczka `robots.txt`/`llms.txt` poniżej) widzą realną
  treść strony, a nie pusty `<div id="root">`.
- `public/robots.txt` jawnie wymienia znane boty AI (GPTBot, ClaudeBot,
  PerplexityBot, ChatGPT-User, Google-Extended, CCBot i inne) - domyślnie
  wszystkie są dopuszczone, bo to publiczne demo portfolio bez danych
  prywatnych.
- `public/llms.txt` opisuje strukturę i dane demo dla LLM-ów.
- Każda strona renderuje JSON-LD (schema.org: `HairSalon`, `OfferCatalog`,
  `Person`, `Review`) przez `src/components/seo/PageMeta.tsx`.

## Struktura

```
src/
├── components/     # Komponenty UI
├── pages/          # Strony (Home, Services, Booking, Gallery, Team, Contact)
├── store/          # Stan rezerwacji (Zustand)
└── assets/         # Zdjęcia i ikony
```

## Zainteresowany podobną stroną?

Napisz: [malinowski.konrad45@gmail.com](mailto:malinowski.konrad45@gmail.com)  
Portfolio: [konrad.malinowski.ct8.pl](http://konrad.malinowski.ct8.pl)
