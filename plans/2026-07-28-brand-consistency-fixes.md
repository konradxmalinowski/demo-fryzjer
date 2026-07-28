# Spójność brandingu i motyw - demo-fryzjer

## Problem

Dwie niezależne rzeczy zgłoszone przez użytkownika:

1. Motyw ciemny "trzyma się" po odświeżeniu/ponownej wizycie, mimo że to nie jest kopiowanie
   ustawienia systemowego (kod nie czyta `prefers-color-scheme` nigdzie w tym projekcie -
   potwierdzone gruntownym grep). Przyczyna: `src/store/uiStore.ts` używa `persist` middleware
   Zustand, więc raz włączony tryb ciemny zostaje zapisany w `localStorage['fryzjer-ui']` i
   wraca przy każdej kolejnej wizycie. Decyzja użytkownika: wymusić zawsze jasny motyw przy
   wejściu - przełącznik ma działać tylko w ramach bieżącej sesji/karty, bez trwałego zapisu.
2. Karty/statusy "Dostępny/a dzisiaj" używają surowych klas Tailwind `green-*` zamiast już
   istniejącego w palecie marki tokenu `salon-sage` (zdefiniowanego w `tailwind.config.js` właśnie
   z myślą o tego typu "success/available" akcentach). Efekt: przypadkowa, niespójna z resztą
   ciepłej palety (cream/taupe/gold/espresso) zieleń.

## Kryteria akceptacji

- Świeża wizyta (bez wcześniejszego localStorage) zawsze pokazuje jasny motyw - potwierdzone.
- Ręczne przełączenie na ciemny motyw działa w ramach sesji, ale NIE przetrwa odświeżenia/nowej
  karty - po odświeżeniu zawsze wraca jasny.
- Wszystkie miejsca z `bg-green-*`/`text-green-*` dla statusu dostępności zamienione na
  `salon-sage` (lub `salon-sage-light-text`/`salon-sage-dark-text` odpowiednio) - wygląd zachowuje
  sens semantyczny (zielony = dostępne) ale w odcieniu spójnym z paletą salonu.
- Brak regresji w trybie ciemnym (kontrast WCAG AA zachowany).

## Zakres i skala

Jedna aplikacja, jeden agent (frontend-agent). Część szerszego zadania spójności brandingu
obejmującego 4 niezależne demo (fryzjer, hydraulik, restauracja, mechanik) - każde to osobne repo
git, każde dostaje własnego frontend-agenta równolegle względem pozostałych trzech (rozłączne
zbiory plików, brak zależności między nimi).

## Warstwy dotknięte

Wyłącznie frontend (React + Vite + Tailwind + Zustand). Brak zmian backend/DB/auth/API.

## Pliki do zmiany (owned by frontend-agent)

- `src/store/uiStore.ts` - usunąć `persist` middleware (albo `partialize`/`onRehydrateStorage` tak,
  żeby `darkMode` nigdy nie był odczytywany/zapisywany do localStorage); zachować zwykły stan w
  pamięci na czas sesji.
- `index.html` - usunąć blokujący skrypt czytający `localStorage.getItem('fryzjer-ui')` (FOUC-guard
  nie jest już potrzebny, skoro start zawsze jest jasny).
- `src/pages/Team.tsx:28` - `available: 'text-green-700 bg-green-100 dark:text-green-300
  dark:bg-green-900/30'` -> zamiana na tokeny `salon-sage`.
- `src/components/booking/BookingWizard.tsx:26` - analogiczna zamiana.
- `src/components/booking/DaySlider.tsx:8` (mapa statusów) i `:82` (legenda `bg-green-400`) -
  analogiczna zamiana.

## Strategia naprawy

Dla motywu: najprostsza poprawka to usunięcie trwałości stanu, nie dodawanie nowej logiki -
Zustand store bez `persist` domyślnie startuje z wartością initial (`darkMode: false`) przy każdym
załadowaniu modułu/odświeżeniu strony.

Dla kolorów: `salon-sage` już istnieje w `tailwind.config.js` (linie ok. 25-30) właśnie po to, żeby
nie trzeba było wymyślać nowego tokenu - to prosta zamiana nazw klas, bez zmiany struktury JSX.

## Edge case'y

- Przełącznik motywu musi nadal działać płynnie w ramach jednej sesji (np. przechodzenie między
  podstronami SPA) - usunięcie `persist` nie może zresetować `darkMode` przy każdej nawigacji
  wewnątrz SPA, tylko przy pełnym przeładowaniu/nowej karcie.
- Sprawdzić czy `dark:` warianty w `salon-sage` (light-text/dark-text, light/dark) dają wystarczający
  kontrast w obu trybach.
