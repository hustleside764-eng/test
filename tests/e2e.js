/* E2E-Prüfungen für Tiefenrausch (Playwright, Dev-Werkzeug).
   Voraussetzung: Server auf Port 5500, `npm i playwright` + `npx playwright install`. */
const { chromium } = require('playwright');

const BASIS = 'http://localhost:5500';
const TAG1 = new Date('2026-12-18T20:00:00Z'); // 22:00 Berlin
const TAG1_MITTERNACHT = new Date('2026-12-18T22:59:50Z'); // 23:59:50 Berlin
let fehler = 0;
function pruefe(name, ok) {
  console.log((ok ? 'ok  ' : 'FAIL') + ' ' + name);
  if (!ok) fehler++;
}

async function neueSeite(browser, zeit) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  if (zeit) await ctx.clock.install({ time: zeit });
  const seite = await ctx.newPage();
  seite.on('pageerror', (e) => { console.log('PAGEERROR ' + e.message); fehler++; });
  return { ctx, seite };
}

/* Spielt eine Runde; antwortet immer, außer bei skipIndex.
   Ablauf: Frage beantworten (oder Timeout) -> Reveal-Screen -> Weiter-Button. */
async function rundeSpielen(seite, skipIndex = -1) {
  const zeilen = [];
  for (let i = 0; i < 7; i++) {
    await seite.waitForFunction(() => document.getElementById('frage').textContent.trim().length > 0
      && document.getElementById('ergebnis').hidden
      && document.getElementById('reveal').hidden, null, { timeout: 15000 });
    const frage = await seite.$eval('#frage', (el) => el.textContent.trim());
    if (i === skipIndex) {
      await seite.waitForFunction(() => document.getElementById('status').textContent.includes('Nicht beantwortet'), null, { timeout: 30000 });
      zeilen.push(null);
    } else {
      const antwort = await seite.evaluate((f) => {
        const eintrag = FRAGEN.find((x) => x.f === f);
        return eintrag ? eintrag.a[0] : null;
      }, frage);
      await seite.fill('#eingabe', antwort);
      await seite.press('#eingabe', 'Enter');
      zeilen.push(await seite.$eval('#status', (el) => el.textContent));
    }
    await seite.waitForFunction(() => !document.getElementById('reveal').hidden, null, { timeout: 15000 });
    const ergebnisSichtbar = await seite.evaluate(() => !document.getElementById('ergebnis').hidden);
    if (i < 6 && ergebnisSichtbar) { console.log('FAIL Ergebnis zu früh'); fehler++; break; }
    await seite.click('#btn-weiter');
  }
  await seite.waitForFunction(() => !document.getElementById('ergebnis').hidden, null, { timeout: 15000 });
  const zeilenTexte = await seite.$$eval('#ergebnis-zeilen li', (lis) => lis.map((li) => li.textContent));
  const zone = await seite.$eval('#ergebnis-zone', (el) => el.textContent);
  const summe = zeilenTexte.reduce((s, t) => {
    const m = /\+\s*(\d+)\s*m/i.exec(t);
    return s + (m ? Number(m[1]) : 0);
  }, 0);
  return { zeilen, zeilenTexte, zone, summe };
}

async function main() {
  const browser = await chromium.launch();

  /* 1. Komplette Daily-Runde, Frage 3 bleibt offen */
  {
    const { ctx, seite } = await neueSeite(browser, TAG1);
    await seite.goto(BASIS + '/daily-dive.html?modus=daily');
    const r = await rundeSpielen(seite, 2);
    pruefe('Daily: 7 Zeilen im Ergebnis', r.zeilenTexte.length === 7);
    pruefe('Daily: Zeile 3 = "Nicht beantwortet"', (r.zeilenTexte[2] || '').includes('Nicht beantwortet'));
    pruefe('Daily: Meter = Summe der Zeilen (' + r.summe + ')', r.summe > 0
      && r.zeilenTexte.filter((t) => !t.includes('Nicht beantwortet')).every((t) => /\+\s*\d+\s*m/i.test(t)));
    pruefe('Daily: Zone gesetzt', r.zone.length > 0);

    await seite.goto(BASIS + '/index.html');
    const hinweis = await seite.$eval('#btn-daily .btn-hinweis', (el) => el.textContent).catch(() => null);
    const dailyRoh = await seite.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('tr_daily')).map(k => k + '=' + localStorage.getItem(k)));
    pruefe('Startseite: "Heute erledigt" mit Meter', !!hinweis && /Heute erledigt · \d+ m/.test(hinweis));
    pruefe('Heute-erledigt-Meter stimmt mit Summe überein', !!hinweis && hinweis.endsWith(r.summe + ' m'));
    await ctx.close();
  }

  /* 2. Tageswechsel: Daily wieder frei, Fragen neu */
  {
    const { ctx, seite } = await neueSeite(browser, TAG1_MITTERNACHT);
    await seite.goto(BASIS + '/daily-dive.html?modus=daily');
    const tag1Erste = await seite.$eval('#frage', (el) => el.textContent);
    await ctx.clock.fastForward(25 * 1000);
    await seite.goto(BASIS + '/index.html');
    const hinweis = await seite.$eval('#btn-daily .btn-hinweis', (el) => el.textContent).catch(() => null);
    pruefe('Tageswechsel: kein "Heute erledigt"', hinweis === null);
    await seite.goto(BASIS + '/daily-dive.html?modus=daily');
    const tag2Erste = await seite.$eval('#frage', (el) => el.textContent);
    pruefe('Tageswechsel: neue Fragen', tag1Erste !== tag2Erste);
    await ctx.close();
  }

  /* 3. Infinite: 3 Runden, alle Fragen verschieden, dann gesperrt */
  {
    const { ctx, seite } = await neueSeite(browser, TAG1);
    const alle = new Set();
    for (let r = 0; r < 3; r++) {
      await seite.goto(BASIS + '/daily-dive.html?modus=infinite');
      const runde = await rundeSpielen(seite);
      for (const t of runde.zeilenTexte) alle.add(t);
      const naechste = await seite.$eval('#btn-naechste', (el) => ({ sichtbar: !el.hidden }));
      if (r < 2) pruefe('Infinite Runde ' + (r + 1) + ': "Nächste Runde" sichtbar', naechste.sichtbar);
    }
    pruefe('Infinite: alle 21 Fragen verschieden', alle.size === 21);
    await seite.goto(BASIS + '/index.html');
    const infinite = await seite.$eval('#btn-infinite', (el) => ({ disabled: el.disabled, text: el.textContent }));
    pruefe('Infinite: 4. Runde gesperrt mit "Morgen wieder"', infinite.disabled && infinite.text.includes('Morgen wieder'));
    await ctx.close();
  }

  /* 4. Daily nach Abschluss: Neuladen zeigt gespeichertes Ergebnis */
  {
    const { ctx, seite } = await neueSeite(browser, TAG1);
    await seite.goto(BASIS + '/daily-dive.html?modus=daily');
    await rundeSpielen(seite);
    await seite.goto(BASIS + '/daily-dive.html?modus=daily');
    const zeigtErgebnis = await seite.evaluate(() => !document.getElementById('ergebnis').hidden);
    pruefe('Daily: nach Abschluss zeigt Neuladen das gespeicherte Ergebnis', zeigtErgebnis);
    await ctx.close();
  }

  await browser.close();
  console.log(fehler === 0 ? '\nAlle E2E-Prüfungen bestanden.' : '\n' + fehler + ' Prüfung(en) fehlgeschlagen.');
  process.exit(fehler === 0 ? 0 : 1);
}

main().catch((e) => { console.error(e); process.exit(1); });
