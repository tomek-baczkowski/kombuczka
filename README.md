# kombuczka.pl

Statyczna strona Kombuczki (Tomek Bączkowski): wykłady, warsztaty i degustacje kombuchy oraz poradnik domowej kombuchy.

## Jak to działa

- `src/pages/` – treść każdej podstrony (HTML). Na górze pliku komentarz z ustawieniami: adres, tytuł, opis dla Google.
- `src/partials/` – powtarzane bloki (karty formatów, „Gdzie prowadziłem”, pasek kontaktu, stopka poradnika).
- `src/layout.html` – nagłówek, menu, stopka i okno „Zapytaj o termin” wspólne dla wszystkich stron.
- `src/static/` – CSS, JavaScript, zdjęcia (WebP), fonty, `llms.txt`.
- `build.py` – składa stronę do folderu `_site/` (Python 3, bez dodatkowych bibliotek). Tworzy też `sitemap.xml`, `robots.txt` i przekierowania starych adresów.
- `DESIGN.md` – kolory, fonty, odstępy i komponenty. Nowe elementy projektujemy według niego.

Podgląd lokalnie: `python3 build.py && python3 -m http.server -d _site 8000`, potem http://localhost:8000.

## Publikacja

Każdy push do gałęzi `main` uruchamia GitHub Actions (`.github/workflows/pages.yml`): budowanie i publikacja na GitHub Pages.
Jednorazowo w ustawieniach repozytorium: Settings → Pages → Source: **GitHub Actions**.

### Domena kombuczka.pl (przepięta 09.11.2026)

Zrobione 09.11.2026: plik `src/static/CNAME`, domena w Settings → Pages.

1. Plik `src/static/CNAME` z jedną linią: `kombuczka.pl`.
2. W DNS: rekordy A dla `kombuczka.pl` na 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153 oraz CNAME `www` → `tomek-baczkowski.github.io`.
3. W Settings → Pages wpisać domenę i włączyć „Enforce HTTPS”.
4. Hosting WordPressa w cyber_Folks jest wyłączony, a DNS przeniesiony (Tomek, 22.12.2026). Serwery nazw domeny: dns1–dns3.tld.pl.

## Formularz „Oceń partię”

Wysyła przez Web3Forms (darmowy plan, 250 zgłoszeń miesięcznie) na adres ustawiony w panelu Web3Forms. Klucz formularza jest publiczny i może być w kodzie. Ochrona przed spamem: ukryte pole `botcheck`, blokada zbyt szybkiego wysłania i filtr Web3Forms; jeśli pojawi się spam, w panelu można włączyć captchę.

## Lista SMS o nowych partiach

Formularz na stronie głównej (`src/partials/sms-form.html`), zapis przez skrypt Google do arkusza. Kod skryptu, wdrożenie i zasady wysyłki: `lista-sms/README.md`.

## Analityka

Google Analytics 4 (usługa „kombuczka.pl”, identyfikator `G-GLCD0BFP3B`, konto Google Tomka), od 24.11.2026.
Skrypt `src/static/js/analityka.js` wczytuje GA4 dopiero po zgodzie odwiedzającego (okienko na dole strony, wybór zapamiętany w przeglądarce; link „Ustawienia statystyk” w stopce otwiera je ponownie). Liczy też kliknięcia e-mail, telefon i WhatsApp jako zdarzenia `kontakt_email`, `kontakt_telefon`, `kontakt_whatsapp`. Opis w polityce prywatności (`prywatnosc.html`). Ten sam plik jest w repozytoriach rowerowy-komprachcice i tomekbaczkowski_pl – zmiany wprowadzać we wszystkich.

Anonimowy licznik ruchu: `src/static/js/ruch.js` na każdej podstronie, bez cookies i bez zgody, zapis do arkusza „Ruch – kombuczka.pl”. Szczegóły: `licznik/README.md`. Atrybut `data-licznik="tak"` przy `analityka.js` zmienia tekst okienka zgody na zgodny z licznikiem.

Google Search Console: usługa `https://kombuczka.pl/`, weryfikacja plikiem `src/static/google3c1a9864a3aa46fe.html` (nie usuwać), mapa witryny przesłana 24.11.2026.
