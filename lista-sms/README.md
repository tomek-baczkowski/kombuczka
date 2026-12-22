# Lista SMS o nowych partiach

Formularz na stronie głównej kombuczka.pl zapisuje numer telefonu do arkusza Google „Kombuczka – lista SMS” (konto Google Tomka). Bez imienia, bez powiadomień mailem, żeby numery były tylko w jednym miejscu.

## Wdrożenie (zrobione 22.12.2026, konto tomek.baczkowski@gmail.com; kroki na wypadek zakładania od nowa)

1. Nowy arkusz „Kombuczka – lista SMS”, nieudostępniony nikomu.
2. Rozszerzenia → Apps Script, wklej całość `Kod.gs`, zapisz.
3. Uruchom funkcję `konfiguracja` i zezwól na dostęp. Założy kartę „Lista SMS” i codzienne usuwanie numerów starszych niż 18 miesięcy.
4. Wdróż → Nowe wdrożenie → Aplikacja internetowa. Wykonaj jako: Ja. Kto ma dostęp: Każdy.
5. Adres `/exec` wpisz w `data-url` w `src/partials/sms-form.html`. Bez niego formularz pokazuje błąd, więc nie publikuj strony wcześniej.
6. Zapisz własny numer przez stronę, sprawdź wiersz w arkuszu i usuń go.

Po zmianie `Kod.gs`: Wdróż → Zarządzaj wdrożeniami → ołówek → Nowa wersja.

## Zasady wysyłki (obiecane na stronie)

- Najwyżej jeden SMS na 2 miesiące, tylko od kwietnia do października, tylko o nowych partiach.
- Osoby z listy dostają wiadomość przed ogłoszeniem partii gdzie indziej.
- W każdym SMS-ie: kto pisze i „Wypis: odpisz STOP”. Po STOP usuń cały wiersz z arkusza.
- Wysyłka z telefonu, na który da się odpisać. Nie kopiuj listy do innych narzędzi; bramka SMS wymaga najpierw dopisania dostawcy w polityce prywatności.
- Zmiana treści zgody na stronie = ta sama zmiana w `TRESC_ZGODY` w `Kod.gs`.
