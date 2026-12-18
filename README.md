# Tiefenrausch

Minimalistisches Pixel-Tiefsee-Quiz als Vanilla HTML/CSS/JS – kein Build, keine Bibliotheken, keine externen Dateien.

## Spielen

Lokalen Server starten (z. B.):

```
py -m http.server 5500
```

Dann `http://localhost:5500` öffnen.

- **Startseite** (`index.html`): Titel, „Daily Dive" und „Infinite".
- **Daily** (`daily-dive.html?modus=daily`): 7 Fragen pro Berliner Kalendertag, Fragen deterministisch aus dem Datum, einmal pro Tag.
- **Infinite** (`daily-dive.html?modus=infinite`): bis zu 3 zusätzliche Runden pro Tag, je 7 andere Fragen.

20 Sekunden pro Frage, erster passender Treffer zählt, leichte Tippfehler werden toleriert. Punkte nach Prozent-Schätzwert der Antwort: 10 Punkte = 100 Meter, maximal 84 Punkte = 840 m pro Runde. Pixi, der kleine Tintenfisch, fällt bei jeder Antwort tiefer – je seltener die Antwort, desto weiter.

## Entwickler

- `?dev=1` auf der Spielseite zeigt ein Panel zum Auslösen jeder Fallstufe und eines Zonen-Durchfalls.
- `pruefeFragen()` in der Browser-Konsole prüft den Fragenpool.
- Tests ohne Abhängigkeiten: `node tests/run.js`
- E2E mit Playwright (Dev-Werkzeug): `node tests/e2e.js` – benötigt einen laufenden Server auf Port 5500 sowie `npm i playwright` und `npx playwright install`

## Technik

- Alle Grafiken entstehen im Code (Pixel-Raster auf Canvas), Sounds per Web Audio API.
- Speicherung nur in `localStorage` (immer in try/catch).
- Bei `prefers-reduced-motion` springt Pixi ohne Fall direkt auf die neue Tiefe.
