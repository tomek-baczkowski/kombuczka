/**
 * Lista SMS o nowych partiach – kombuczka.pl
 * Google Apps Script podpięty pod arkusz „Kombuczka – lista SMS”.
 * Zapisuje numer telefonu z formularza na stronie głównej razem z datą i treścią zgody
 * i codziennie usuwa numery starsze niż 18 miesięcy (tak obiecuje polityka prywatności).
 * Wdrożenie: lista-sms/README.md.
 * Skrypt prosi o dostęp tylko do tego jednego arkusza:
 * @OnlyCurrentDoc
 */
const KARTA = 'Lista SMS';
const KOLUMNY = ['Telefon', 'Data zgody', 'Treść zgody'];
const MIESIACE = 18;
const LIMIT_NA_GODZINE = 60; // bezpiecznik przed botami
// To samo brzmienie co przy polu zgody w src/partials/sms-form.html. Po zmianie tam zmień też tutaj.
const TRESC_ZGODY = 'Zgadzam się, żeby Kombuczka Sp. z o.o. wysyłała mi na ten numer SMS-y o nowych partiach kombuchy i możliwości ich zamówienia.';

function doGet() {
  return ContentService.createTextOutput('Lista SMS Kombuczki – skrypt działa.');
}

function doPost(e) {
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (d.typ !== 'sms' || d.zgoda !== true) return odpowiedz({ ok: false, blad: 'Brak zgody.' });
    const cyfry = String(d.telefon || '').replace(/\D/g, '').replace(/^(0048|48)(?=\d{9}$)/, '');
    if (!/^(45|50|51|53|57|60|66|69|72|73|78|79|88)\d{7}$/.test(cyfry)) return odpowiedz({ ok: false, blad: 'Zły numer.' });

    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      const c = CacheService.getScriptCache();
      const klucz = 'h_' + Math.floor(Date.now() / 3600000);
      const ile = Number(c.get(klucz) || 0);
      if (ile >= LIMIT_NA_GODZINE) return odpowiedz({ ok: false, blad: 'Za dużo zapisów.' });
      c.put(klucz, String(ile + 1), 3600);

      const sh = karta();
      const nr = '+48' + cyfry;
      const wiersz = znajdz(sh, nr) || sh.getLastRow() + 1; // ten sam numer: odświeżamy datę zgody
      sh.getRange(wiersz, 1, 1, 3).setNumberFormats([['@', 'yyyy-mm-dd hh:mm', '@']]).setValues([[nr, new Date(), TRESC_ZGODY]]);
      SpreadsheetApp.flush();
    } finally {
      lock.releaseLock();
    }
    return odpowiedz({ ok: true });
  } catch (err) {
    console.error(err);
    return odpowiedz({ ok: false, blad: 'Błąd zapisu.' });
  }
}

function karta() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(KARTA);
  if (!sh) {
    sh = ss.insertSheet(KARTA);
    sh.appendRow(KOLUMNY);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, KOLUMNY.length).setFontWeight('bold');
  }
  return sh;
}

function znajdz(sh, nr) {
  if (sh.getLastRow() < 2) return 0;
  const t = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues();
  for (let i = 0; i < t.length; i++) if (String(t[i][0]) === nr) return i + 2;
  return 0;
}

function odpowiedz(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// Uruchom raz z edytora: zakłada kartę i codzienne usuwanie starych numerów.
function konfiguracja() {
  karta();
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'usunStare') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('usunStare').timeBased().everyDays(1).atHour(4).create();
}

function usunStare() {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = karta();
    if (sh.getLastRow() < 2) return;
    const granica = new Date();
    granica.setMonth(granica.getMonth() - MIESIACE);
    const daty = sh.getRange(2, 2, sh.getLastRow() - 1, 1).getValues();
    for (let i = daty.length - 1; i >= 0; i--) if (daty[i][0] instanceof Date && daty[i][0] < granica) sh.deleteRow(i + 2);
  } finally {
    lock.releaseLock();
  }
}
