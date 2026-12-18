'use strict';

/* ============================================================
   Tiefenrausch – minimalistisches Pixel-Tiefsee-Quiz
   Nur Vanilla JS. Alle Werte zentral als Konstanten.
   ============================================================ */

const SPIELNAME = 'Tiefenrausch';

/* ---- Zentrale Konstanten ---- */
const PIXEL_PRO_METER = 4;
const BILDRATE_FPS = 12;
const FRAME_MS = 1000 / BILDRATE_FPS;
const FRAGEN_PRO_RUNDE = 7;
const TIMER_SEKUNDEN = 20;
const DAUER_MIN_MS = 500;
const DAUER_MS_PRO_METER = 22;
const DAUER_MAX_MS = 3200;
const MAX_RUNDEN_INFINITE = 3;
const PUNKTE_PRO_METER = 10;

const FARBEN = {
  text: '#e8f4f8',
  akzent: '#ffb347',
  fehler: '#ff6b6b',
  mint: '#5ef2c5',
  weiss: '#ffffff',
  dunkel: '#0a2033',
};

const ZONEN = [
  { ab: 0, bis: 149, name: 'Sonnenzone', wasser: '#14405a' },
  { ab: 150, bis: 349, name: 'Dämmerzone', wasser: '#0f2f45' },
  { ab: 350, bis: 599, name: 'Mitternachtszone', wasser: '#0a2033' },
  { ab: 600, bis: 839, name: 'Tiefseegraben', wasser: '#06131f' },
  { ab: 840, bis: Infinity, name: 'Abgrund', wasser: '#030a12' },
];

const STUFEN = [
  { minProzent: 10, name: 'Gewöhnlich', punkte: 1, meter: 10 },
  { minProzent: 3, name: 'Ungewöhnlich', punkte: 3, meter: 30 },
  { minProzent: 1, name: 'Selten', punkte: 5, meter: 50 },
  { minProzent: 0.2, name: 'Sehr selten', punkte: 8, meter: 80 },
  { minProzent: 0, name: 'Einmalig', punkte: 12, meter: 120 },
];

/* ---- 5x7 Pixel-Font ---- */
const FONT = {
  'A': ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  'B': ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  'C': ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  'D': ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  'E': ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  'F': ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  'G': ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
  'H': ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  'I': ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  'J': ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
  'K': ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  'L': ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  'M': ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  'N': ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  'O': ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  'P': ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  'Q': ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  'R': ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  'S': ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  'T': ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  'U': ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  'V': ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  'W': ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  'X': ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  'Y': ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  'Z': ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '0': ['01110', '10011', '10011', '10101', '11001', '11001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  'Ä': ['01010', '00000', '01110', '10001', '11111', '10001', '10001'],
  'Ö': ['01010', '00000', '01110', '10001', '10001', '10001', '01110'],
  'Ü': ['01010', '00000', '10001', '10001', '10001', '10001', '01110'],
  '·': ['00000', '00000', '00000', '00100', '00000', '00000', '00000'],
  '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
  '-': ['00000', '00000', '00000', '01110', '00000', '00000', '00000'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ':': ['00000', '01100', '01100', '00000', '01100', '01100', '00000'],
  '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
};

function pixelTextBreite(text, skala) {
  return text.length * 6 * skala - skala;
}

function pixelText(ctx, text, x, y, skala, farbe) {
  ctx.fillStyle = farbe;
  let cx = x;
  for (const zeichen of text.toUpperCase()) {
    const glyphe = FONT[zeichen] || FONT[' '];
    for (let r = 0; r < glyphe.length; r++) {
      for (let c = 0; c < glyphe[r].length; c++) {
        if (glyphe[r][c] === '1') {
          ctx.fillRect(cx + c * skala, y + r * skala, skala, skala);
        }
      }
    }
    cx += 6 * skala;
  }
}

/* ---- Pixi-Sprites (12x12) ---- */
const PIXI_BILDER = {
  schweben: [
    [
      '............',
      '...mmmmmm...',
      '..mmmmmmmm..',
      '.mmmmmmmmmm.',
      '.mwmmmmmwmm.',
      '.mWmmmmmWmm.',
      '.mmmmmmmmmm.',
      '.mmmmmmmmmm.',
      '..mmmmmmmm..',
      '..m.mm.mm.m.',
      '.b..........',
      '............',
    ],
    [
      '............',
      '...mmmmmm...',
      '..mmmmmmmm..',
      '.mmmmmmmmmm.',
      '.mwmmmmmwmm.',
      '.mWmmmmmWmm.',
      '.mmmmmmmmmm.',
      '..mmmmmmmm..',
      '..mmmmmmmm..',
      '...m.mm.mm..',
      '............',
      '.b..........',
    ],
  ],
  blinzeln: [
    [
      '............',
      '...mmmmmm...',
      '..mmmmmmmm..',
      '.mmmmmmmmmm.',
      '.mmmmmmmmmm.',
      '.mWmmmmmWmm.',
      '.mmmmmmmmmm.',
      '.mmmmmmmmmm.',
      '..mmmmmmmm..',
      '..m.mm.mm.m.',
      '.b..........',
      '............',
    ],
  ],
  fall: [
    [
      '..m......m..',
      '..mm....mm..',
      '...mmmmmm...',
      '..mmmmmmmm..',
      '.mwmmmmmwmm.',
      '.mWmmmmmWmm.',
      '.mmmmmmmmmm.',
      '..mmmmmmmm..',
      '...mmmmmm...',
      '....mmmm....',
      '.b..........',
      '............',
    ],
    [
      '.m........m.',
      '..mm....mm..',
      '...mmmmmm...',
      '..mmmmmmmm..',
      '.mwmmmmmwmm.',
      '.mWmmmmmWmm.',
      '.mmmmmmmmmm.',
      '..mmmmmmmm..',
      '..mmmmmmmm..',
      '...mmmmmm...',
      '.b..........',
      '............',
    ],
    [
      '...m....m...',
      '..mm....mm..',
      '...mmmmmm...',
      '..mmmmmmmm..',
      '.mwmmmmmwmm.',
      '.mWmmmmmWmm.',
      '.mmmmmmmmmm.',
      '..mmmmmmmm..',
      '...mmmmmm...',
      '....mmmm....',
      '.b..........',
      '............',
    ],
  ],
};

const PIXI_FARBE = { m: FARBEN.mint, w: FARBEN.weiss, W: FARBEN.dunkel, b: FARBEN.akzent };

function zeichneSprite(ctx, raster, farbeMap, x, y, skala) {
  for (let r = 0; r < raster.length; r++) {
    for (let c = 0; c < raster[r].length; c++) {
      const zeichen = raster[r][c];
      const farbe = farbeMap[zeichen];
      if (farbe) {
        ctx.fillStyle = farbe;
        ctx.fillRect(x + c * skala, y + r * skala, skala, skala);
      }
    }
  }
}

/* ---- Bewohner (einfarbig, 6x4 bis 10x6) ---- */
const BEWOHNER = {
  fisch: {
    farbe: FARBEN.akzent,
    raster: ['........', '..111...', '.1111111', '..111...'],
  },
  qualle: {
    farbe: FARBEN.mint,
    raster: ['.1111.', '111111', '.1111.', '.1..1.', '.1..1.'],
  },
  laternenfisch: {
    farbe: FARBEN.text,
    raster: ['11.......', '111..11..', '1111111111', '111..11..', '11.......'],
  },
  seeigel: {
    farbe: FARBEN.fehler,
    raster: ['.1.1.1.', '1111111', '.1.1.1.', '1.111.1', '1111111', '.1.1.1.'],
  },
};

/* ---- Datum (Berlin) ---- */
function berlinDatum(d = new Date()) {
  return new Intl.DateTimeFormat('de-CA', {
    timeZone: 'Europe/Berlin',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d);
}

/* ---- Speichern (localStorage, immer try/catch) ---- */
function lese(key) {
  try {
    const roh = localStorage.getItem(key);
    return roh === null ? null : JSON.parse(roh);
  } catch (e) {
    return null;
  }
}

function schreibe(key, wert) {
  try {
    localStorage.setItem(key, JSON.stringify(wert));
  } catch (e) {
    /* Speichern nicht moeglich – Spiel laeuft ohne weiter */
  }
}

function loesche(key) {
  try {
    localStorage.removeItem(key);
  } catch (e) {
    /* ignorieren */
  }
}

const KEY_DAILY = 'tr_daily_';
const KEY_INFINITE = 'tr_infinite_';
const KEY_LAUF = 'tr_lauf';
const KEY_TON = 'tr_ton';

/* ============================================================
   Browser-Teil
   ============================================================ */
if (typeof document !== 'undefined' && typeof window !== 'undefined') {

  const reduzierteBewegung = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function ctxVon(id, breite, hoehe) {
    const canvas = document.getElementById(id);
    canvas.width = breite;
    canvas.height = hoehe;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    return { canvas, ctx };
  }

  function skaliereCanvas(canvas, breitePx, hoehePx) {
    canvas.style.width = breitePx + 'px';
    canvas.style.height = hoehePx + 'px';
  }

  /* ---- Titel zeichnen ---- */
  function zeichneTitel() {
    const skala = 4;
    const breite = pixelTextBreite(SPIELNAME, skala);
    const { canvas, ctx } = ctxVon('titel', breite, 7 * skala);
    skaliereCanvas(canvas, breite, 7 * skala);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pixelText(ctx, SPIELNAME, 0, 0, skala, FARBEN.text);
  }

  /* ---- Ruhiger Pixel-Hintergrund mit Pixi ---- */
  const hintergrund = {
    blasen: [],
    letzterFrame: 0,
    frameZaehler: 0,
  };

  function initHintergrund() {
    const canvas = document.getElementById('hintergrund');
    const passeAn = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      if (hintergrund.blasen.length === 0) {
        for (let i = 0; i < 14; i++) {
          hintergrund.blasen.push({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            groesse: 2 + Math.floor(Math.random() * 3) * 2,
            tempo: 0.1 + Math.random() * 0.3,
          });
        }
      }
    };
    passeAn();
    window.addEventListener('resize', passeAn);
    return canvas;
  }

  function hintergrundSchritt(canvas, zeit) {
    if (zeit - hintergrund.letzterFrame < FRAME_MS) {
      window.requestAnimationFrame((t) => hintergrundSchritt(canvas, t));
      return;
    }
    hintergrund.letzterFrame = zeit;
    hintergrund.frameZaehler++;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    ctx.fillStyle = ZONEN[0].wasser;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (const blase of hintergrund.blasen) {
      blase.y -= blase.tempo * 4;
      if (blase.y < -8) {
        blase.y = canvas.height + 8;
        blase.x = Math.random() * canvas.width;
      }
      ctx.fillStyle = FARBEN.text;
      ctx.globalAlpha = 0.25;
      ctx.fillRect(Math.round(blase.x / 4) * 4, Math.round(blase.y / 4) * 4, blase.groesse, blase.groesse);
      ctx.globalAlpha = 1;
    }

    const skala = 4;
    const px = Math.round((canvas.width / 2 - 6 * skala) / 4) * 4;
    const schweben = Math.sin(hintergrund.frameZaehler / 24) * 8;
    const py = Math.round((canvas.height / 2 - 6 * skala + schweben) / 4) * 4;
    const bild = hintergrund.frameZaehler % 64 < 6
      ? PIXI_BILDER.blinzeln[0]
      : PIXI_BILDER.schweben[Math.floor(hintergrund.frameZaehler / 16) % 2];
    zeichneSprite(ctx, bild, PIXI_FARBE, px, py, skala);

    window.requestAnimationFrame((t) => hintergrundSchritt(canvas, t));
  }

  /* ---- Startseite: Button-Zustaende ---- */
  function initStartseite() {
    zeichneTitel();
    const canvas = initHintergrund();
    window.requestAnimationFrame((t) => hintergrundSchritt(canvas, t));

    const btnDaily = document.getElementById('btn-daily');
    const btnInfinite = document.getElementById('btn-infinite');

    const datum = berlinDatum();
    const daily = lese(KEY_DAILY + datum);
    if (daily && typeof daily.meter === 'number') {
      const hinweis = document.createElement('span');
      hinweis.className = 'btn-hinweis';
      hinweis.textContent = 'Heute erledigt · ' + daily.meter + ' m';
      btnDaily.appendChild(hinweis);
    }

    const runden = lese(KEY_INFINITE + datum) || 0;
    if (runden >= MAX_RUNDEN_INFINITE) {
      const hinweis = document.createElement('span');
      hinweis.className = 'btn-hinweis';
      hinweis.textContent = 'Morgen wieder';
      btnInfinite.appendChild(hinweis);
      btnInfinite.disabled = true;
    }

    btnDaily.addEventListener('click', () => {
      window.location.href = 'daily-dive.html?modus=daily';
    });
    if (!btnInfinite.disabled) {
      btnInfinite.addEventListener('click', () => {
        window.location.href = 'daily-dive.html?modus=infinite';
      });
    }
  }

  if (document.getElementById('titel')) {
    initStartseite();
  }
}

/* ---- Export fuer tests/ ---- */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    SPIELNAME,
    PIXEL_PRO_METER,
    BILDRATE_FPS,
    FRAGEN_PRO_RUNDE,
    TIMER_SEKUNDEN,
    ZONEN,
    STUFEN,
    MAX_RUNDEN_INFINITE,
    berlinDatum,
    pixelTextBreite,
  };
}
