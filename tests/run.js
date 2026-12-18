'use strict';

/* Tiefenrausch – Prüfungen ohne Abhängigkeiten: node tests/run.js */

const s = require('../script.js');

let bestanden = 0;
let fehlgeschlagen = 0;

function pruefe(name, bedingung) {
  if (bedingung) {
    bestanden++;
  } else {
    fehlgeschlagen++;
    console.error('FEHLER: ' + name);
  }
}

function gleich(name, ist, soll) {
  pruefe(name + ' (ist ' + JSON.stringify(ist) + ', soll ' + JSON.stringify(soll) + ')', ist === soll);
}

/* 1. Berliner Tageswechsel 23:59:50 -> 00:00:10 */
gleich('Winter 23:59:50 Berlin ist noch derselbe Tag',
  s.berlinDatum(new Date('2024-01-15T22:59:50Z')), '2024-01-15');
gleich('Winter 00:00:10 Berlin ist der Folgetag',
  s.berlinDatum(new Date('2024-01-15T23:00:10Z')), '2024-01-16');
gleich('Sommer 23:59:50 Berlin ist noch derselbe Tag',
  s.berlinDatum(new Date('2024-07-15T21:59:50Z')), '2024-07-15');
gleich('Sommer 00:00:10 Berlin ist der Folgetag',
  s.berlinDatum(new Date('2024-07-15T22:00:10Z')), '2024-07-16');

/* 2. Seeds: deterministisch, Daily 7 Fragen, Infinite 3 Runden ohne Wiederholung */
const dailyA = s.fragenFuerTag('2024-05-01').map((f) => f.f);
const dailyB = s.fragenFuerTag('2024-05-01').map((f) => f.f);
gleich('Daily deterministisch', JSON.stringify(dailyA), JSON.stringify(dailyB));
gleich('Daily hat 7 Fragen', dailyA.length, 7);

const andere = s.fragenFuerTag('2024-05-02').map((f) => f.f);
pruefe('Anderer Tag, andere Fragen', JSON.stringify(dailyA) !== JSON.stringify(andere));

const alle = new Set();
for (let runde = 1; runde <= 3; runde++) {
  const fragen = s.fragenFuerRunde('2024-05-01', runde);
  gleich('Infinite Runde ' + runde + ' hat 7 Fragen', fragen.length, 7);
  for (const frage of fragen) alle.add(frage.f);
}
gleich('21 verschiedene Fragen an einem Tag', alle.size, 21);

const runde1 = s.fragenFuerRunde('2024-05-01', 1).map((f) => f.f);
const runde1b = s.fragenFuerRunde('2024-05-01', 1).map((f) => f.f);
gleich('Infinite deterministisch pro Runde', JSON.stringify(runde1), JSON.stringify(runde1b));

/* 3. Normalisierung */
gleich('Kleinschreibung und Trim', s.normalisiere('  Erdbeere  '), 'erdbeere');
gleich('Umlaute vereinheitlicht', s.normalisiere('Bär'), 'baer');
gleich('ß vereinheitlicht', s.normalisiere('Straße'), 'strasse');
gleich('Satzzeichen entfernt', s.normalisiere('Hallo, Welt!'), 'hallo welt');
gleich('Artikel entfernt', s.normalisiere('die Schokolade'), 'schokolade');
gleich('Artikel mit Umlaut', s.normalisiere('das Bötchen'), 'boetchen');

/* 4. Levenshtein und Tippfehler-Toleranz */
gleich('Levenshtein identisch', s.levenshtein('baum', 'baum'), 0);
gleich('Levenshtein 1', s.levenshtein('baum', 'baun'), 1);
gleich('Levenshtein 2', s.levenshtein('schokolade', 'schokelane'), 2);
gleich('Toleranz ab 5 Buchstaben', s.tolerierteDistanz(5), 1);
gleich('Toleranz ab 9 Buchstaben', s.tolerierteDistanz(9), 2);
gleich('Toleranz unter 5', s.tolerierteDistanz(4), 0);

const antworten = s.antwortenVon({ a: ['Erdbeere', 'Banane', 'Apfel', 'Birne', 'Kirsche'] });
pruefe('Exakter Treffer', s.findeTreffer(antworten, 'erdbeere') !== null);
pruefe('Mit Artikel', s.findeTreffer(antworten, 'eine Erdbeere') !== null);
pruefe('Tippfehler 1 bei 8 Buchstaben', s.findeTreffer(antworten, 'Erdbeere!'.replace('r', 't')) !== null);
pruefe('Tippfehler 1 bei 6 Buchstaben toleriert', s.findeTreffer(antworten, 'Banan') !== null);
pruefe('Kein Treffer bei Unsinn', s.findeTreffer(antworten, 'qwertz') === null);
gleich('Erster passender Treffer zählt', s.findeTreffer(antworten, 'Erdbeerf').name, 'Erdbeere');

/* 4b. Grosszuegiger Abgleich */
const mehrwort = s.antwortenVon({ a: ['Gebrannte Mandeln', 'Kartoffelsalat', 'Gummibärchen'] });
pruefe('Plural erlaubt', s.findeTreffer(antworten, 'Erdbeeren') !== null);
pruefe('Singular erlaubt', s.findeTreffer(mehrwort, 'Gummibärchens') !== null);
pruefe('Wortreihenfolge egal', s.findeTreffer(mehrwort, 'Mandeln gebrannte') !== null);
pruefe('Praefix ab 5 Buchstaben', s.findeTreffer(antworten, 'Schoko') === null && s.findeTreffer(mehrwort, 'Gummi') !== null);
pruefe('Praefix unter 5 Buchstaben abgelehnt', s.findeTreffer(mehrwort, 'Gumm') === null);

/* 5. Punkte und Meter */
gleich('Gewöhnlich ab 10 %', s.stufeFuer(10).name, 'Gewöhnlich');
gleich('Ungewöhnlich unter 10 %', s.stufeFuer(9.9).name, 'Ungewöhnlich');
gleich('Ungewöhnlich ab 3 %', s.stufeFuer(3).name, 'Ungewöhnlich');
gleich('Selten unter 3 %', s.stufeFuer(2.9).name, 'Selten');
gleich('Selten ab 1 %', s.stufeFuer(1).name, 'Selten');
gleich('Sehr selten unter 1 %', s.stufeFuer(0.9).name, 'Sehr selten');
gleich('Sehr selten ab 0,2 %', s.stufeFuer(0.2).name, 'Sehr selten');
gleich('Einmalig unter 0,2 %', s.stufeFuer(0.19).name, 'Einmalig');

gleich('Maximum pro Runde: 7 × 12 Punkte = 84', s.STUFEN[4].punkte * 7, 84);
gleich('Maximum pro Runde: 840 Meter', s.STUFEN[4].meter * 7, 840);

/* 6. Fall: Strecke und Dauer */
gleich('Fallstrecke 120 m = 480 Pixel', s.fallstreckePx(120), 480);
gleich('Pixel pro Meter = 4', s.PIXEL_PRO_METER, 4);
gleich('Dauer 10 m', s.dauerFuerMeter(10), 500 + 10 * 33);
gleich('Dauer 120 m', s.dauerFuerMeter(120), 500 + 120 * 33);
gleich('Dauer 1 m', s.dauerFuerMeter(1), 500 + 33);
pruefe('Dauer Maximum geklemmt', s.dauerFuerMeter(500) <= 4800);
gleich('Bilddrate 30 fps', s.BILDRATE_FPS, 30);

/* 7. Fragenpool */
pruefe('Mindestens 120 Fragen', s.FRAGEN.length >= 120);
pruefe('pruefeFragen besteht', s.pruefeFragen() === true);
let alleImBereich = true;
for (const frage of s.FRAGEN) {
  if (frage.a.length < 45 || frage.a.length > 65) alleImBereich = false;
}
pruefe('Je 45 bis 65 Antworten', alleImBereich);

/* Synonyme: Ziel muss in den Antworten liegen, Quelle darf nicht selbst Antwort sein */
let alleSynOk = true;
for (const frage of s.FRAGEN) {
  if (!frage.syn) continue;
  const antworten = new Set(frage.a.map(s.normalisiere));
  for (const [von, zu] of Object.entries(frage.syn)) {
    if (!antworten.has(s.normalisiere(zu)) || antworten.has(s.normalisiere(von))) alleSynOk = false;
  }
}
pruefe('Synonyme gueltig', alleSynOk);
pruefe('Synonym-Treffer ueber alt-Feld', (() => {
  const frage = s.FRAGEN.find((f) => f.syn && Object.keys(f.syn).length > 0);
  if (!frage) return false;
  const von = Object.keys(frage.syn)[0];
  const liste = s.antwortenVon(frage);
  return s.findeTreffer(liste, von) !== null && s.findeTreffer(liste, von.toUpperCase()) !== null;
})());

/* 8. Prozent-Schätzwerte */
const prozent = s.antwortenVon({ a: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'] });
gleich('Häufigste Antwort 30 %', prozent[0].prozent, 30);
gleich('Seltenste Antwort 0,1 %', prozent[prozent.length - 1].prozent, 0.1);
pruefe('Prozente fallen ab', prozent.every((p, i) => i === 0 || p.prozent < prozent[i - 1].prozent));

/* 9. Zonen */
gleich('149 m ist Sonnenzone', s.zoneFuerMeter(149).name, 'Sonnenzone');
gleich('150 m ist Dämmerzone', s.zoneFuerMeter(150).name, 'Dämmerzone');
gleich('349 m ist Dämmerzone', s.zoneFuerMeter(349).name, 'Dämmerzone');
gleich('350 m ist Mitternachtszone', s.zoneFuerMeter(350).name, 'Mitternachtszone');
gleich('599 m ist Mitternachtszone', s.zoneFuerMeter(599).name, 'Mitternachtszone');
gleich('600 m ist Tiefseegraben', s.zoneFuerMeter(600).name, 'Tiefseegraben');
gleich('839 m ist Tiefseegraben', s.zoneFuerMeter(839).name, 'Tiefseegraben');
gleich('840 m ist Abgrund', s.zoneFuerMeter(840).name, 'Abgrund');
gleich('900 m ist Abgrund', s.zoneFuerMeter(900).name, 'Abgrund');

/* 10. Feste Grenzen */
gleich('7 Fragen pro Runde', s.FRAGEN_PRO_RUNDE, 7);
gleich('20 Sekunden Timer', s.TIMER_SEKUNDEN, 20);
gleich('3 Infinite-Runden', s.MAX_RUNDEN_INFINITE, 3);

console.log('');
console.log(bestanden + ' Prüfungen bestanden, ' + fehlgeschlagen + ' fehlgeschlagen');
process.exit(fehlgeschlagen === 0 ? 0 : 1);
