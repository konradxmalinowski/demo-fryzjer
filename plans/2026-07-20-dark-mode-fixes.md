# Naprawa dark mode - demo-fryzjer

## Problem

Zgloszenie: "tryb ciemny nie jest dokonczony i dziala zle". Diagnoza (Explore agent, 2026-07-20):
mechanizm przelaczania dziala poprawnie (Zustand store `src/store/uiStore.ts` + klasa `dark` na
`document.documentElement`, Tailwind `darkMode: 'class'`), ale wiele komponentow ma niedokonczone
style - tla kart zostaja jasne (`bg-[var(--color-warm)]`) podczas gdy tekst dostaje
`dark:text-[var(--color-cream)]`, co daje niemal niewidoczny tekst w trybie ciemnym. Dodatkowo brak
blokujacego skryptu w `index.html` powoduje migniecie jasnego motywu (FOUC) przy odswiezeniu strony
z aktywnym trybem ciemnym.

Uzytkownik potwierdzil: naprawic rowniez FOUC (poza pierwotnym zgloszeniem, ale bezposrednio
zwiazane z jakoscia dark mode).

## Kryteria akceptacji

- Caly flow rezerwacji (`BookingWizard.tsx`) jest czytelny w trybie ciemnym - kontrast tekstu na tle
  spelnia WCAG AA na kazdym kroku (wybor uslugi, stylisty, dane osobowe).
- `Services.tsx` - karty uslug czytelne w obu trybach.
- `Contact.tsx` - pola formularza (inputy) poprawnie zmieniaja tlo/tekst w trybie ciemnym.
- `DaySlider.tsx` - statusy slotow (zielony/bursztynowy/szary) i przyciski dni maja warianty dark:.
- Brak mignięcia jasnego motywu przy odswiezeniu strony z zapisanym trybem ciemnym (FOUC fix w
  `index.html`).
- Brak regresji w trybie jasnym (obecnie dziala poprawnie).

## Zakres i skala

Jedna aplikacja, jeden agent (frontend-agent), sekwencyjnie w ramach repo - wszystkie pliki nalezy
do jednego zestawu zadan bez podzialu na rownolegle pod-agenty (mala skala, jeden layer: frontend).
Ten projekt jest jednym z 4 rownoleglych zadan (demo-fryzjer, demo-hydraulik, demo-restauracja,
demo-mechanik) - kazdy to osobne repo git, kazdy dostaje wlasnego frontend-agenta rownolegle wzgledem
pozostalych trzech.

## Warstwy dotkniete

Wylacznie frontend (React + Vite + Tailwind CSS). Brak zmian backend/DB/auth.

## Pliki do naprawy (owned by frontend-agent)

- `src/components/booking/BookingWizard.tsx` (linie ~104-275) - karty/inputy z
  `bg-[var(--color-warm)]` bez dark: + etykiety z `dark:text-[var(--color-cream)]` bez dopasowanego
  tla
- `src/pages/Services.tsx` (linie 12-13, 58, 67, 80) - karty uslug, badge kolory (`bg-blue-100`,
  `bg-purple-100`)
- `src/pages/Contact.tsx` (linie 59, 71, 83) - inputy formularza kontaktowego
- `src/components/booking/DaySlider.tsx` (linie 6-9) - statusy slotow, przyciski dni
- `src/components/demo/DemoModal.tsx` (linia 51) - `gray-900` zamiast palety salonu (przy okazji,
  spojnosc brandingu)
- `src/index.css` (linie 5-20) - `.dark` selector nie nadpisuje wszystkich zmiennych
  (`--color-warm`, `--color-cream`, `--color-espresso`, `--color-taupe`, `--color-charcoal`)
- `index.html` - dodac blokujacy inline script ustawiajacy klase `dark` przed pierwszym renderem
  (FOUC fix)

## Strategia naprawy

Preferowac rozszerzenie zmiennych CSS w `.dark` (index.css) tam, gdzie to mozliwe - to naprawia
wiele komponentow naraz bez zmiany kazdego z osobna. Tam gdzie komponenty uzywaja bezposrednio
Tailwind `dark:` variant zamiast zmiennych CSS (niespojnie), dodac brakujace pary klas tla/tekstu tak,
aby kontrast byl zachowany w obu trybach.

## Edge cases

- Odswiezenie strony z trybem ciemnym w localStorage - musi renderowac dark od pierwszej klatki
  (FOUC fix).
- Przelaczenie trybu w trakcie wypelniania BookingWizard - stan formularza nie moze sie zresetowac.
- Systemowe `prefers-color-scheme: dark` bez zapisanej preferencji w localStorage - zachowanie bez
  zmian (poza scope tego zadania, chyba ze agent znajdzie tu bug).

## Delegacja

frontend-agent - pelny zakres pliku wyzej, rownolegle z frontend-agent dla demo-hydraulik,
demo-restauracja, demo-mechanik (osobne repo, brak konfliktu plikow).
