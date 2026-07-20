# Naprawa routingu SPA na GitHub Pages - demo-fryzjer

## Problem

Uzytkownik zglosil: przy wejsciu np. w `/uslugi` i odswiezeniu strony, w URL pojawia sie znak
zapytania na poczatku, a strona jest "nierozpoznana". Diagnoza (orchestrator, bezposrednia analiza
kodu, 2026-07-20): to PRE-EXISTING bug, niezwiazany z wczesniejsza naprawa dark mode (diff do
`index.html` z commita `96f7b62` byl wylacznie addytywny - dodal FOUC-guard script, nic nie usunal
ani nie zmienil w zakresie routingu). Bug istnial od poczatku projektu (potwierdzone przez
`git log -- index.html public/404.html`).

Root cause: `public/404.html` implementuje standardowy trik SPA-na-GitHub-Pages (rafgraph
spa-github-pages) - gdy GH Pages nie znajdzie pliku dla `/demo-fryzjer/uslugi`, serwuje
`404.html`, ktory przekierowuje na `/demo-fryzjer/?/uslugi` (zakodowana sciezka w query string).
ALE `index.html` NIE MA odpowiadajacego skryptu dekodujacego, ktory powinien odczytac ten zakodowany
query string i przywrocic prawdziwa sciezke przez `history.replaceState` PRZED zamontowaniem
React Router. Bez tego skryptu aplikacja startuje na `/` ze smieciowym `?/uslugi` w URL, ktorego
`BrowserRouter basename="/demo-fryzjer"` (src/App.tsx) nie rozpoznaje.

Uwaga: bug nie odtwarza sie w lokalnym `vite dev` (dev server ma wbudowany SPA fallback bez
potrzeby 404.html), wiec test lokalny wymaga symulacji (np. `vite preview` + recznego wejscia w
zakodowany URL, lub weryfikacji logiki skryptu w izolacji) - realny test odbywa sie na
zdeployowanej wersji GitHub Pages.

## Kryteria akceptacji

- Wejscie bezposrednio (lub odswiezenie) w dowolna podstrone (`/uslugi`, `/rezerwacja`, `/galeria`,
  `/zespol`, `/kontakt`) na zdeployowanej wersji GitHub Pages laduje wlasciwa podstrone, bez
  smieciowego `?/` w URL po zaladowaniu.
- Standardowa nawigacja klikaniem w menu (dziala juz poprawnie) bez regresji.
- `public/404.html` bez zmian (juz poprawny wg standardowego wzorca).

## Zakres i skala

Jedna aplikacja, jeden agent (frontend-agent), jeden plik (`index.html`). Rownolegle z fixem
komponentow wspolnych w demo-mechanik (inne repo, brak konfliktu).

## Plik do naprawy (owned by frontend-agent)

- `index.html` - dodac standardowy skrypt dekodujacy (wzorzec rafgraph/spa-github-pages) w `<head>`,
  ktory:
  1. Sprawdza czy `location.search` zaczyna sie od `?/`.
  2. Jesli tak - dekoduje zakodowana sciezke (`~and~` -> `&`) i rekonstruuje prawdziwy URL.
  3. Wywoluje `window.history.replaceState(null, null, ...)` z poprawnym URL PRZED zamontowaniem
     React (czyli przed `<script type="module" src="/src/main.tsx">` w `<body>`, lub jako pierwszy
     skrypt w `<head>`).

## Delegacja

frontend-agent - pelny zakres pliku wyzej, rownolegle z frontend-agent naprawiajacym komponenty
wspolne w demo-mechanik.
