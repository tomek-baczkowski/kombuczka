/**
 * Licznik ruchu – kombuczka.pl
 * Google Apps Script podpięty pod arkusz „Ruch – kombuczka.pl”. Zapisuje anonimowe kroki z src/static/js/ruch.js.
 * Bez adresów IP, cookies i identyfikatorów. Losowy numer odsłony żyje tylko w otwartej stronie.
 * Wzór: zamowienia/Kod.gs w repozytorium rowerowy-komprachcice. Wdrożenie: licznik/README.md.
 * Skrypt prosi o dostęp tylko do tego jednego arkusza:
 * @OnlyCurrentDoc
 */
function doPost(e) {
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    return d.typ === 'ruch' ? zapiszRuch(d) : odpowiedz({ ok: false });
  } catch (err) {
    console.error(err);
    return odpowiedz({ ok: false });
  }
}

function doGet() {
  return ContentService.createTextOutput('Licznik ruchu kombuczka.pl – skrypt działa.');
}

function odpowiedz(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// Arkusz nie może wziąć tekstu z internetu za formułę.
function bezpieczne(v) {
  if (v === undefined || v === null) return '';
  if (typeof v !== 'string') return v;
  const t = v.trim().slice(0, 500);
  return /^[=+\-@]/.test(t) ? "'" + t : t;
}

const KARTA_RUCHU = 'Ruch na stronie';
const KARTA_RUCHU_PODSUMOWANIE = 'Ruch – podsumowanie';
const KOLUMNY_RUCHU = ['Data', 'Odsłona', 'Krok', 'Strona', 'Szczegóły', 'Sekunda', 'Źródło', 'Kampania', 'Urządzenie', 'Przeglądarka'];
const KROKI_RUCHU = ['wejście', 'kontakt', 'działanie', 'wyjście'];

function zapiszRuch(d) {
  const krok = String(d.krok || '');
  if (KROKI_RUCHU.indexOf(krok) < 0) return odpowiedz({ ok: false });
  const odslona = String(d.odslona || '').replace(/[^a-z0-9]/gi, '').slice(0, 12);
  const strona = String(d.strona || '');
  if (!odslona || strona.charAt(0) !== '/') return odpowiedz({ ok: false });
  // Bezpiecznik: najwyżej 30 kroków na odsłonę.
  const c = CacheService.getScriptCache();
  const ile = Number(c.get('r_' + odslona) || 0);
  if (ile >= 30) return odpowiedz({ ok: false });
  c.put('r_' + odslona, String(ile + 1), 21600);

  const wiersz = [
    new Date(), odslona, krok, strona.slice(0, 150), d.szczegol, Number(d.sekunda) || 0, d.zrodlo, d.kampania, d.urzadzenie, d.przegladarka,
  ].map(function (v) { return bezpieczne(typeof v === 'string' ? v.slice(0, 150) : v); });
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return odpowiedz({ ok: false });
  try {
    kartaRuchu().appendRow(wiersz);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
  return odpowiedz({ ok: true });
}

function kartaRuchu() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(KARTA_RUCHU);
  if (!sh) {
    sh = ss.insertSheet(KARTA_RUCHU);
    sh.appendRow(KOLUMNY_RUCHU);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, KOLUMNY_RUCHU.length).setFontWeight('bold');
    podsumowanieRuchu();
  }
  return sh;
}

// Karta z zestawieniami: wejścia na podstrony, źródła wejść, kontakty i wejścia dzień po dniu.
// Liczy z całej karty „Ruch na stronie”; okres można zawęzić filtrem po dacie w samej karcie danych.
function podsumowanieRuchu() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(KARTA_RUCHU_PODSUMOWANIE);
  if (sh) return sh;
  sh = ss.insertSheet(KARTA_RUCHU_PODSUMOWANIE);
  const kropka = ['en', 'ja', 'zh', 'ko', 'th', 'he', 'hi'].indexOf(String(ss.getSpreadsheetLocale()).slice(0, 2)) > -1;
  const s = kropka ? ', ' : '; ';
  const z = "'" + KARTA_RUCHU + "'!A:J";
  function query(q) { return '=IFERROR(QUERY(' + z + s + '"' + q + '"' + s + '1)' + s + '"brak danych")'; }
  const bloki = [
    ['Wejścia na podstrony', query("select D, count(B) where C = 'wejście' group by D order by count(B) desc label D 'Strona', count(B) 'Wejścia'")],
    ['Skąd przychodzą (wejścia)', query("select G, count(B) where C = 'wejście' group by G order by count(B) desc label G 'Źródło', count(B) 'Wejścia'")],
    ['Kontakt: co kliknięto', query("select E, count(B) where C = 'kontakt' group by E order by count(B) desc label E 'Rodzaj (miejsce)', count(B) 'Kliknięcia'")],
    ['Kontakt: z której podstrony', query("select D, count(B) where C = 'kontakt' group by D order by count(B) desc label D 'Strona', count(B) 'Kliknięcia'")],
    ['Działania: okno zapytania i formularz SMS', query("select E, count(B) where C = 'działanie' group by E order by count(B) desc label E 'Działanie', count(B) 'Liczba'")],
    ['Wejścia dzień po dniu', query("select toDate(A), count(B) where C = 'wejście' group by toDate(A) order by toDate(A) desc label toDate(A) 'Dzień', count(B) 'Wejścia'")],
  ];
  // Bloki obok siebie: kolumny A, D, G, J, M, P.
  bloki.forEach(function (b, i) {
    const kol = 1 + i * 3;
    sh.getRange(1, kol).setValue(b[0]).setFontWeight('bold');
    sh.getRange(2, kol).setFormula(b[1]);
    sh.setColumnWidth(kol, 230);
    sh.setColumnWidth(kol + 1, 90);
    sh.setColumnWidth(kol + 2, 30);
  });
  sh.getRange(2, 16, 400, 1).setNumberFormat('yyyy-mm-dd');
  sh.setFrozenRows(1);
  return sh;
}

// Z edytora: odtwarza kartę podsumowania ruchu (np. po zmianie zestawień).
function odtworzPodsumowanieRuchu() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const stara = ss.getSheetByName(KARTA_RUCHU_PODSUMOWANIE);
  if (stara) ss.deleteSheet(stara);
  podsumowanieRuchu();
}

// Z edytora: usuwa z karty „Ruch na stronie” wiersze testowe (źródło zaczyna się od „test”).
function usunTestyRuchu() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(KARTA_RUCHU);
  if (!sh || sh.getLastRow() < 2) return;
  const zrodla = sh.getRange(2, 7, sh.getLastRow() - 1, 1).getValues();
  for (let i = zrodla.length - 1; i >= 0; i--) {
    if (/^test/i.test(String(zrodla[i][0]))) sh.deleteRow(i + 2);
  }
}

// Z edytora, gdy arkusz zrobi się za duży: usuwa wiersze starsze niż 14 miesięcy.
function usunStareLiczniki() {
  const granica = new Date();
  granica.setMonth(granica.getMonth() - 14);
  [KARTA_RUCHU].forEach(function (nazwa) {
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(nazwa);
    if (!sh || sh.getLastRow() < 2) return;
    const daty = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues();
    let ile = 0; // wiersze dopisywane są po kolei, więc najstarsze są na górze
    while (ile < daty.length && daty[ile][0] instanceof Date && daty[ile][0] < granica) ile++;
    if (ile > 0) sh.deleteRows(2, ile);
  });
}

// Z edytora: zakłada karty i dodaje jeden wiersz testowy.
function testRuch() {
  const wynik = doPost({ postData: { contents: JSON.stringify({
    typ: 'ruch', odslona: 'test0001', krok: 'wejście', strona: '/', szczegol: 'test z edytora', sekunda: 0,
    zrodlo: 'test', kampania: '', urzadzenie: 'komputer', przegladarka: 'zwykła',
  }) } });
  console.log(wynik.getContent());
}
