# Anonimowy licznik ruchu

Ten sam pomysł co na stronie serwisu rowerowego. Każda podstrona (`src/static/js/ruch.js`) wysyła anonimowe kroki do skryptu Google, a skrypt zapisuje je w arkuszu „Ruch – kombuczka.pl” (konto Google Tomka).

- Kroki: **wejście** (skąd), **kontakt** (e-mail, telefon, WhatsApp), **działanie** (okno „Zapytaj o termin”, formularz SMS na ekranie), **wyjście** (czas, przewinięcie).
- Karty: „Ruch na stronie” (dane) i „Ruch – podsumowanie” (zestawienia).
- Zapisu na listę SMS nie liczymy, bo po godzinie dałoby się połączyć odsłonę z numerem telefonu. Liczba zapisów jest w arkuszu „Kombuczka – lista SMS”.
- Działa tylko na kombuczka.pl; pomija roboty i przeglądarki sterowane automatycznie.
- Testy: `?utm_source=test_...`, potem funkcja `usunTestyRuchu`.

## Wdrożenie

1. Arkusz „Ruch – kombuczka.pl” → Rozszerzenia → Apps Script → wklej `Kod.gs` → uruchom `testRuch`, zezwól na dostęp do tego arkusza.
2. Wdróż → Nowe wdrożenie → Aplikacja internetowa (wykonaj jako: Ja, dostęp: Każdy).
3. Adres `/exec` wpisz w `data-ruch` w `src/layout.html`. Bez adresu licznik nic nie wysyła.

Nowe rodzaje danych w liczniku = zmiana opisu w polityce prywatności (`src/pages/prywatnosc.html`, sekcja „Anonimowy licznik ruchu”).
