# Dark mode - dopasowanie do brandu (polish po fix z 96f7b62)

## Problem

Poprzedni fix (`96f7b62`, plan `2026-07-20-dark-mode-fixes.md`) naprawil widocznosc tekstu i FOUC.
Uzytkownik potwierdza, ze funkcjonalnie dziala, ale wizualnie mu nie odpowiada: kolory/kontrast oraz
niezgodnosc z brandem salonu. Tryb jasny jest OK, zmiany dotycza wylacznie trybu ciemnego.

Diagnoza (przeglad `src/index.css` + `grep dark:` w `src/`):
- `.dark` nadpisuje tylko `--color-bg` i `--color-text` na `--color-charcoal` (#2C2C2C, neutralny szary)
  i `--color-cream`. Wszystkie karty/panele w calej aplikacji dostaly recznie dopisany
  `dark:bg-[var(--color-charcoal)]` - czyli i tlo strony, i kazda karta na niej, maja dokladnie ten
  sam plaski szary kolor. Brak hierarchii (page vs. surface), brak glebi.
- Charcoal to neutralny szary, nie ma nic wspolnego z paleta marki (`espresso` #3D2B1F,
  `brown` #8B6F5E, `gold` #C9A96E) zdefiniowana w `tailwind.config.js`. Stad wrazenie "generycznego"
  dark mode, niezwiazanego z cieplym, drewnianym charakterem salonu fryzjerskiego.
- `src/pages/Services.tsx` - badge "Nowosc" i "Wymaga konsultacji" uzywaja surowych
  Tailwind `blue-100/900` i `purple-100/900` - jaskrawe, zimne kolory kontrastujace z cala reszta
  cieplej palety.
- Powtarzalny wzorzec `text-[var(--color-espresso)] dark:text-[var(--color-cream)]` w 79 miejscach
  (zamiast uzycia juz istniejacej zmiennej `--color-text`) - to sam diagnozowal poprzedni plan jako
  zrodlo niespojnosci i warto to teraz doprowadzic do konca.

## Kryteria akceptacji

- Tlo strony i tlo kart/paneli w trybie ciemnym sa wizualnie odrozniane (surface jasniejszy/cieplejszy
  niz page background) zamiast jednego plaskiego szarego koloru.
- Kolory tla w trybie ciemnym pochodza z palety marki (espresso/brown), nie z neutralnego szarego
  Tailwind ani z nowych, niezwiazanych kolorow.
- Badge "Nowosc" i "Wymaga konsultacji" w `Services.tsx` dostaja stonowane, cieple warianty spojne z
  reszta palety (nie surowy Tailwind blue/purple), przy zachowaniu wizualnego rozroznienia miedzy
  trzema typami badge (Bestseller/Nowosc/Wymaga konsultacji).
- Wszystkie zmiany utrzymuja WCAG AA kontrast tekstu na tle (min. 4.5:1 dla tekstu podstawowego) - do
  zweryfikowania recznie (np. WebAIM contrast checker) dla kazdej nowej pary kolorow.
- Status slotow w `DaySlider.tsx`/`BookingWizard.tsx` (available/limited/unavailable: zielony/
  bursztynowy/szary) pozostaja bez zmian - to sa kolory semantyczne (funkcjonalne), nie brandingowe;
  jawny non-goal tego zadania.
- Tryb jasny bez regresji - obecnie OK, nie dotykac wartosci `:root` (poza ewentualnym dodaniem nowych
  zmiennych, nie zmiana istniejacych).
- Przelacznik jasny/ciemny (Navbar) dziala tak jak dotychczas - zero zmian w mechanizmie
  (`uiStore.ts`, FOUC-guard w `index.html`).

## Zakres i skala

Jedna aplikacja (demo-fryzjer), jeden agent (frontend-agent), sekwencyjnie - wylacznie warstwa
CSS/stylowanie w istniejacych komponentach. Brak zmian logiki, routingu, stanu.

## Warstwy dotkniete

Wylacznie frontend - style (Tailwind + CSS variables). Brak zmian backend/DB/auth/routing/stanu.

## Strategia

1. **`src/index.css`** - wprowadzic hierarchie tla w trybie ciemnym zamiast plaskiego charcoal:
   - Nowa zmienna `--color-ink` (bardzo ciemny, cieply niemal-czarny odcien z domieszka brazu -
     ciemniejszy niz `--color-espresso`) - tlo calej strony w dark mode (`--color-bg`).
   - Nowa zmienna `--color-surface` w `:root` (domyslnie = `var(--color-warm)`, obecne zachowanie
     jasnego motywu dla kart) i w `.dark` (= `var(--color-espresso)`, czyli marka-brazowy, jasniejszy
     niz `--color-ink` - daje widoczna warstwe/glebie miedzy tlem strony a kartami).
   - `--color-text` juz istnieje - upewnic sie, ze pozostaje `var(--color-espresso)` w `:root` i
     `var(--color-cream)` w `.dark` (bez zmian, juz poprawne).
2. **Refaktor komponentow** - zastapic powtarzalny wzorzec:
   - `bg-[var(--color-warm)] dark:bg-[var(--color-charcoal)]` -> `bg-[var(--color-surface)]`
   - `text-[var(--color-espresso)] dark:text-[var(--color-cream)]` -> `text-[var(--color-text)]`

   w plikach: `BookingWizard.tsx`, `DaySlider.tsx` (tylko czesci nie-statusowe), `DemoModal.tsx`,
   `Navbar.tsx` (breadcrumb/link/tekst, NIE stale-ciemne elementy jak overlay mobilny), `StaffDrawer.tsx`,
   `TrendsMarquee.tsx`, `Gallery.tsx`, `Team.tsx`, `Booking.tsx`, `Contact.tsx`, `Services.tsx`, `Home.tsx`.
   Cel: jedno zrodlo prawdy w `index.css` zamiast 79 rozproszonych par klas - latwiej utrzymac spojnosc
   i unikamy przyszlych "zapomnianych" `dark:` wariantow (dokladnie ten problem naprawial poprzedni fix
   punktowo, teraz naprawiamy systemowo).
3. **`src/pages/Services.tsx`** (linie 11-13) - zastapic `bg-blue-100/900` i `bg-purple-100/900` dla
   "Nowosc" i "Wymaga konsultacji" stonowanymi kolorami spojnymi z cieplą paletą marki (np. przygaszona
   zielen szalwiowa i przygaszony burgund/wino zamiast jaskrawego niebieskiego/fioletowego), z osobnymi
   wariantami jasny/ciemny zachowujacymi kontrast AA. "Bestseller" (`--color-gold`) zostaje bez zmian.
4. **`tailwind.config.js`** - jesli nowe stonowane kolory dla badge lepiej zdefiniowac jako nazwane
   tokeny w `theme.extend.colors.salon` (zamiast surowych hexow w JSX) - dodac je tam dla spojnosci z
   istniejacym wzorcem (`salon.gold`, `salon.taupe` itd.).

## Edge cases

- Elementy z NA STALE ciemnym tlem niezaleznie od motywu (Footer, LoadingScreen, mobilne menu w
  Navbar, aktywny filtr w MasonryGallery) uzywaja `--color-espresso`/`--color-cream` na sztywno (nie
  przez `--color-bg`/`--color-text`) - to celowe, zostaja bez zmian, nie myslic z nimi jako "bug".
- Focus states na inputach (`focus:border-[var(--color-gold)]`) - upewnic sie, ze widocznosc obwodki
  fokusu jest zachowana na nowym `--color-surface` w dark mode (gold na espresso ma dobry kontrast,
  do potwierdzenia wizualnie).
- Hover states na kartach (`hover:border-[var(--color-gold)]/50`) - sprawdzic czy nadal widoczne na
  nowym cieplejszym tle karty.
- Status slotow (zielony/bursztynowy/szary) na nowym `--color-surface` (espresso) zamiast obecnego
  charcoal - sprawdzic, czy istniejace warianty `dark:bg-green-900/30` itd. nadal czytelne (powinny,
  bo to niezalezne kolory z wlasna przezroczystoscia, ale wymaga wizualnej weryfikacji po zmianie tla).

## Delegacja

frontend-agent - pelny zakres opisany wyzej. Zadanie sekwencyjne, jeden plik konfiguracyjny
(`index.css`) + komponenty w jednym przebiegu (brak konfliktu, jeden agent, brak potrzeby
rownoleglosci - to jedno spojne zadanie stylistyczne w jednej aplikacji).

## Weryfikacja po implementacji

- Uruchomic `npm run dev`, wejsc na kazda strone (Home, Services, Team, Gallery, Booking, Contact) w
  trybie ciemnym i sprawdzic wizualnie: czytelnosc, kontrast, spojnosc kolorystyczna z marka.
  Przejsc pelny flow `BookingWizard` w dark mode.
- Sprawdzic tryb jasny na tych samych stronach - zero regresji.
- Sprawdzic kontrast AA dla nowych par kolorow (surface/text, badge Nowosc/Wymaga konsultacji).
