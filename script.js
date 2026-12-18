'use strict';

/* ============================================================
   Tiefenrausch – minimalistisches Pixel-Tiefsee-Quiz
   Nur Vanilla JS. Alle Werte zentral als Konstanten.
   ============================================================ */

const SPIELNAME = 'Tiefenrausch';

/* ---- Zentrale Konstanten ---- */
const PIXEL_PRO_METER = 4;
const BILDRATE_FPS = 30;
const FRAME_MS = 1000 / BILDRATE_FPS;
const FRAGEN_PRO_RUNDE = 7;
const TIMER_SEKUNDEN = 20;
const DAUER_MIN_MS = 500;
const DAUER_MS_PRO_METER = 33;
const DAUER_MAX_MS = 4800;
const MAX_RUNDEN_INFINITE = 3;
const PUNKTE_PRO_METER = 10;

const FARBEN = {
  text: '#e8f4f8',
  akzent: '#2ec4c4',
  pink: '#f4507c',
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

/* Referenzzeilen am Schachtrand (wie Krillion): Stufenlinien mit Punktwerten
   und echte Tiefen-Funfacts in deutscher Sprache. */
const STUFENLINIEN = [
  { meter: 10, label: 'GEWÖHNLICH · 1 PT', farbe: FARBEN.text },
  { meter: 30, label: 'UNGEWÖHNLICH · 3 PT', farbe: FARBEN.akzent },
  { meter: 50, label: 'SELTEN · 5 PT', farbe: FARBEN.akzent },
  { meter: 80, label: 'SEHR SELTEN · 8 PT', farbe: FARBEN.pink },
  { meter: 120, label: 'EINMALIG · 12 PT', farbe: FARBEN.pink },
];

const RAND_SPRUECHE = [
  { meter: 20, text: 'so tief reicht Schnorcheln' },
  { meter: 40, text: 'hier bricht die erste Angst' },
  { meter: 100, text: 'Wale tauchen tiefer als Hauswände hoch sind' },
  { meter: 214, text: 'Freitauch-Weltrekord: 214 m' },
  { meter: 332, text: 'tiefster Scuba-Tauchgang: 332 m' },
  { meter: 500, text: 'hier ist es dauerhaft dunkel' },
  { meter: 700, text: 'Jagdrevier des Riesenkalmar' },
  { meter: 1000, text: 'ab hier dringt kein Licht mehr vor' },
];

/* Sprüche des Reveal-Screens, je Stufe eine Zeile. */
const REVEAL_SPRUECHE = [
  'Solide — schwimmt mit dem Schwarm.',
  'Gut — du gehst eigenen Ideen nach.',
  'Stark — hier hört das Licht auf.',
  'Klasse — fast niemand findet das.',
  'Einmalig — die Tiefsee kennt das kaum.',
];

/* ---- Fragenpool (mindestens 120 Fragen, je 22 bis 32 Antworten, optional syn-Synonyme) ---- */
const FRAGEN = [
  { f: 'Was isst du gern zum Frühstück?', a: ['Brötchen', 'Brot', 'Müsli', 'Käse', 'Butter', 'Marmelade', 'Nutella', 'Gekochtes Ei', 'Rührei', 'Honig', 'Wurst', 'Leberwurst', 'Cornflakes', 'Toast', 'Joghurt', 'Smoothie', 'Obst', 'Banane', 'Croissant', 'Waffeln', 'Pfannkuchen', 'Porridge', 'Aufschnitt', 'Tomate', 'Schinken', 'Quark'] },
  { f: 'Nenne eine Frucht.', a: ['Apfel', 'Banane', 'Erdbeere', 'Kirsche', 'Birne', 'Orange', 'Mandarine', 'Traube', 'Melone', 'Pfirsich', 'Aprikose', 'Nektarine', 'Zitrone', 'Grapefruit', 'Limette', 'Ananas', 'Kiwi', 'Maracuja', 'Himbeere', 'Johannisbeere', 'Pflaume', 'Mango', 'Granatapfel', 'Blaubeere', 'Feige', 'Dattel'] },
  { f: 'Nenne ein Gemüse.', a: ['Kartoffel', 'Karotte', 'Rote Bete', 'Tomate', 'Gurke', 'Zwiebel', 'Knoblauch', 'Lauch', 'Paprika', 'Aubergine', 'Salat', 'Brokkoli', 'Champignon', 'Mais', 'Rotkohl', 'Erbse', 'Spargel', 'Spinat', 'Kürbis', 'Blumenkohl', 'Rosenkohl', 'Zucchini', 'Radieschen', 'Kohlrabi', 'Sellerie', 'Fenchel'] },
  { f: 'Was isst du an der Würstchenbude?', a: ['Bratwurst', 'Pommes', 'Currywurst', 'Hotdog', 'Frikadelle', 'Bockwurst', 'Wiener', 'Käsekrainer', 'Senf', 'Ketchup', 'Zwiebeln', 'Essiggurke', 'Brötchen', 'Sauerkraut', 'Burger', 'Brezel', 'Schaschlik', 'Mayo', 'Steaksemmel', 'Döner', 'Falafel', 'Cola', 'Fanta', 'Spezi'] },
  { f: 'Nenne eine Süßigkeit.', a: ['Schokolade', 'Milka', 'Gummibärchen', 'Lutscher', 'Schokokuss', 'Bonbon', 'Kekse', 'Kaugummi', 'Riegel', 'Snickers', 'Mars', 'Twix', 'KitKat', 'Duplo', 'Maoam', 'Marshmallow', 'Lakritz', 'Brausepulver', 'Praline', 'Toffee', 'Karamell', 'Nougat', 'Sahnebonbon', 'Fruchtgummi'], syn: {'Haribo': 'Gummibärchen'} },
  { f: 'Nenne ein alkoholfreies Getränk.', a: ['Wasser', 'Apfelsaft', 'Cola', 'Fanta', 'Spezi', 'Limonade', 'Tee', 'Milch', 'Kakao', 'Kaffee', 'Orangensaft', 'Multivitaminsaft', 'Traubensaft', 'Kirschsaft', 'Bananensaft', 'Apfelschorle', 'Eistee', 'Energydrink', 'Smoothie', 'Sprudelwasser', 'Malzbier', 'Gemüsesaft', 'Kombucha', 'Lassi'], syn: {'Sprudel': 'Sprudelwasser', 'Mineralwasser': 'Sprudelwasser'} },
  { f: 'Was gehört auf eine Pizza?', a: ['Käse', 'Schafskäse', 'Parmesan', 'Salami', 'Tomaten', 'Schinken', 'Hähnchen', 'Hackfleisch', 'Pilze', 'Paprika', 'Spinat', 'Zwiebeln', 'Knoblauch', 'Oliven', 'Kapern', 'Artischocken', 'Thunfisch', 'Garnelen', 'Mais', 'Pepperoni', 'Ananas', 'Rucola', 'Basilikum', 'Oregano'] },
  { f: 'Was isst du im Kino?', a: ['Popcorn', 'Nachos', 'Chips', 'Saltletts', 'Eis', 'Softice', 'Gummibärchen', 'Lakritz', 'Schokolade', 'Schokoriegel', 'Lutscher', 'Brausepulver', 'Brezel', 'Salzstangen', 'Hotdog', 'Cola', 'Kekse', 'Waffeln', 'Fanta', 'Apfelschorle', 'Wasser', 'Milchshake', 'Erdnüsse', 'Erdnussflips'] },
  { f: 'Was isst du auf dem Volksfest?', a: ['Bratwurst', 'Pommes', 'Currywurst', 'Zuckerwatte', 'Gebrannte Mandeln', 'Schokofrüchte', 'Langos', 'Eis', 'Waffeln', 'Brezel', 'Crêpe', 'Kaiserschmarrn', 'Fischbrötchen', 'Steckerlfisch', 'Hähnchen', 'Haxn', 'Käsespätzle', 'Flammkuchen', 'Schmalzkuchen', 'Lebkuchenherz', 'Schnitzel', 'Frikadellen', 'Falafel', 'Döner'] },
  { f: 'Was grillst du gern?', a: ['Bratwurst', 'Steak', 'Burger', 'Würstchen', 'Hähnchen', 'Hähnchenschenkel', 'Maiskolben', 'Ananas', 'Halloumi', 'Lachs', 'Kräuterbutter', 'Spareribs', 'Folienkartoffel', 'Kartoffelsalat', 'Nudelsalat', 'Gurkensalat', 'Ketchup', 'Senf', 'Baguette', 'Grilltoast', 'Schaschlik', 'Gemüsespieße', 'Grillgemüse', 'Frikadellen'] },
  { f: 'Nenne ein Milchprodukt.', a: ['Käse', 'Joghurt', 'Butter', 'Sahne', 'Quark', 'Milch', 'Milchreis', 'Frischkäse', 'Hüttenkäse', 'Mascarpone', 'Ricotta', 'Mozzarella', 'Camembert', 'Schmand', 'Crème fraîche', 'Buttermilch', 'Kefir', 'Kondensmilch', 'Kaffeesahne', 'Gouda', 'Feta', 'Ziegenkäse', 'Pudding', 'Grießbrei'] },
  { f: 'Was isst du im Winter gern Warmes?', a: ['Eintopf', 'Suppe', 'Raclette', 'Fondue', 'Gulasch', 'Schweinebraten', 'Sauerbraten', 'Grünkohl', 'Gans', 'Rotkohl', 'Käsespätzle', 'Bratkartoffeln', 'Kartoffelpüree', 'Ofenkartoffeln', 'Knödel', 'Schupfnudeln', 'Dampfnudeln', 'Rouladen', 'Kassler', 'Maultaschen', 'Pelmeni', 'Reibekuchen', 'Linseneintopf', 'Ofengemüse'] },
  { f: 'Nenne eine Beilage.', a: ['Kartoffeln', 'Kartoffelsalat', 'Reis', 'Nudeln', 'Salat', 'Brot', 'Fladenbrot', 'Pommes', 'Klöße', 'Kartoffelpüree', 'Spätzle', 'Gemüse', 'Blumenkohl', 'Brokkoli', 'Rotkohl', 'Sauerkraut', 'Grünkohl', 'Kroketten', 'Gurkensalat', 'Erbsen', 'Bohnen', 'Mais', 'Kuskus', 'Bratkartoffeln'] },
  { f: 'Nenne ein Gewürz.', a: ['Salz', 'Pfeffer', 'Paprika', 'Zimt', 'Kardamom', 'Nelken', 'Oregano', 'Majoran', 'Basilikum', 'Petersilie', 'Schnittlauch', 'Dill', 'Curry', 'Garam Masala', 'Zitronengras', 'Kümmel', 'Muskat', 'Thymian', 'Lorbeer', 'Rosmarin', 'Knoblauch', 'Ingwer', 'Vanille', 'Chili'] },
  { f: 'Was backst du gern?', a: ['Kuchen', 'Plätzchen', 'Vanillekipferl', 'Brot', 'Bananenbrot', 'Brötchen', 'Rosinenbrötchen', 'Muffins', 'Brownies', 'Waffeln', 'Pizza', 'Apfelkuchen', 'Gugelhupf', 'Blechkuchen', 'Donauwelle', 'Streuselkuchen', 'Hefezopf', 'Bienenstich', 'Kekse', 'Laugenbrezel', 'Stollen', 'Zwiebelkuchen', 'Käsekuchen', 'Nusskuchen'] },
  { f: 'Was isst du mit Ketchup?', a: ['Pommes', 'Kroketten', 'Currywurst', 'Hotdog', 'Burger', 'Frikadelle', 'Fischstäbchen', 'Bratwurst', 'Wiener', 'Leberkäse', 'Hackbraten', 'Cevapcici', 'Schnitzel', 'Steak', 'Hähnchen', 'Reis', 'Rührei', 'Pfannkuchen', 'Nudeln', 'Lasagne', 'Toast', 'Kartoffeln', 'Bratkartoffeln', 'Salzkartoffeln'] },
  { f: 'Was isst du zum Kaffee?', a: ['Kuchen', 'Marmorkuchen', 'Schokokuchen', 'Streuselkuchen', 'Blechkuchen', 'Gugelhupf', 'Kekse', 'Vanillekipferl', 'Waffeln', 'Donut', 'Amerikaner', 'Spritzkuchen', 'Muffin', 'Nussecke', 'Croissant', 'Plunderteilchen', 'Rosinenschnecke', 'Strudel', 'Bienenstich', 'Windbeutel', 'Berliner', 'Stollen', 'Käsekuchen', 'Obstkuchen'] },
  { f: 'Was isst du im Sommer gern?', a: ['Eis', 'Eis am Stiel', 'Wassermelone', 'Salat', 'Nudelsalat', 'Tomate-Mozzarella', 'Erdbeeren', 'Kirschen', 'Beeren', 'Grillgut', 'Smoothie', 'Kaltschale', 'Sorbet', 'Eistee', 'Limo', 'Apfelschorle', 'Joghurt', 'Gurke', 'Obst', 'Obstsalat', 'Sommerrollen', 'Maiskolben', 'Gazpacho', 'Brotzeit'] },
  { f: 'Nenne eine Brotart.', a: ['Vollkornbrot', 'Mehrkornbrot', 'Weißbrot', 'Mischbrot', 'Sonnenblumenbrot', 'Baguette', 'Pumpernickel', 'Sauerteigbrot', 'Ciabatta', 'Focaccia', 'Naan', 'Pita', 'Toastbrot', 'Knäckebrot', 'Landbrot', 'Bauernbrot', 'Roggenbrot', 'Dinkelbrot', 'Fladenbrot', 'Graubrot', 'Kartoffelbrot', 'Laugenbrot', 'Stuten', 'Zwiebelbrot'] },
  { f: 'Was knabberst du zwischendurch?', a: ['Apfel', 'Trauben', 'Nüsse', 'Erdnüsse', 'Mandeln', 'Cashewkerne', 'Studentenfutter', 'Kekse', 'Brezel', 'Salzstangen', 'Sesamstangen', 'Müsliriegel', 'Traubenzucker', 'Banane', 'Chips', 'Gummibärchen', 'Lutscher', 'Schokolade', 'Joghurt', 'Karotte', 'Dörraprikosen', 'Popcorn', 'Rohkost', 'Käsewürfel'] },
  { f: 'Nenne eine Farbe.', a: ['Blau', 'Rot', 'Grün', 'Gelb', 'Orange', 'Apricot', 'Lila', 'Indigo', 'Pink', 'Fuchsia', 'Altrosa', 'Türkis', 'Mint', 'Petrol', 'Braun', 'Bordeaux', 'Schwarz', 'Weiß', 'Grau', 'Anthrazit', 'Beige', 'Creme', 'Gold', 'Silber'] },
  { f: 'Nenne einen Beruf.', a: ['Arzt', 'Zahnarzt', 'Tierarzt', 'Lehrer', 'Erzieher', 'Feuerwehrfrau', 'Polizist', 'Bäcker', 'Metzger', 'Landwirt', 'Busfahrer', 'Pilot', 'Koch', 'Kellner', 'Mechaniker', 'Bauarbeiter', 'Friseur', 'Elektriker', 'Schornsteinfeger', 'Verkäufer', 'Briefträger', 'Krankenpfleger', 'Ingenieur', 'Lagerist'], syn: {'Feuerwehrmann': 'Feuerwehrfrau'} },
  { f: 'Nenne ein Schulfach.', a: ['Mathe', 'Deutsch', 'Englisch', 'Sport', 'Biologie', 'Geschichte', 'Politik', 'Sozialkunde', 'Physik', 'Chemie', 'Erdkunde', 'Wirtschaft', 'Musik', 'Kunst', 'Werken', 'Textil', 'Religion', 'Ethik', 'Philosophie', 'Informatik', 'Französisch', 'Latein', 'Spanisch', 'Astronomie'] },
  { f: 'Nenne ein Bundesland.', a: ['Bayern', 'Franken', 'Nordrhein-Westfalen', 'Ruhrgebiet', 'Baden-Württemberg', 'Schwaben', 'Hessen', 'Sachsen', 'Niedersachsen', 'Ostfriesland', 'Berlin', 'Hamburg', 'Allgäu', 'Thüringen', 'Brandenburg', 'Schleswig-Holstein', 'Mecklenburg-Vorpommern', 'Baden', 'Württemberg', 'Rheinland-Pfalz', 'Saarland', 'Bremen', 'Sachsen-Anhalt', 'Vogtland'], syn: {'Ruhrpott': 'Ruhrgebiet'} },
  { f: 'Nenne eine deutsche Großstadt.', a: ['Berlin', 'Hamburg', 'München', 'Köln', 'Bonn', 'Frankfurt', 'Wiesbaden', 'Mainz', 'Stuttgart', 'Karlsruhe', 'Mannheim', 'Düsseldorf', 'Leipzig', 'Dortmund', 'Münster', 'Essen', 'Bielefeld', 'Bremen', 'Chemnitz', 'Dresden', 'Hannover', 'Nürnberg', 'Duisburg', 'Bochum'] },
  { f: 'Nenne ein Land in Europa.', a: ['Deutschland', 'England', 'Frankreich', 'Italien', 'Spanien', 'Polen', 'Tschechien', 'Österreich', 'Schweiz', 'Niederlande', 'Schweden', 'Norwegen', 'Dänemark', 'Griechenland', 'Türkei', 'Kroatien', 'Ungarn', 'Portugal', 'Belgien', 'Luxemburg', 'Irland', 'Finnland', 'Island', 'Albanien'] },
  { f: 'Nenne eine Hauptstadt in Europa.', a: ['Berlin', 'Paris', 'Rom', 'Madrid', 'London', 'Wien', 'Bern', 'Vaduz', 'Amsterdam', 'Brüssel', 'Prag', 'Budapest', 'Warschau', 'Bukarest', 'Kopenhagen', 'Oslo', 'Stockholm', 'Helsinki', 'Lissabon', 'Athen', 'Zagreb', 'Belgrad', 'Dublin', 'Reykjavik'] },
  { f: 'Nenne einen Fluss in Deutschland.', a: ['Rhein', 'Elbe', 'Donau', 'Main', 'Fulda', 'Werra', 'Weser', 'Aller', 'Spree', 'Mosel', 'Saar', 'Nahe', 'Neckar', 'Isar', 'Lech', 'Inn', 'Oder', 'Havel', 'Saale', 'Ems', 'Lahn', 'Sieg', 'Lippe', 'Ruhr'] },
  { f: 'Nenne ein Meer.', a: ['Nordsee', 'Ostsee', 'Mittelmeer', 'Atlantik', 'Pazifik', 'Indischer Ozean', 'Schwarzes Meer', 'Rotes Meer', 'Ägäis', 'Karibisches Meer', 'Adria', 'Ionisches Meer', 'Gelbes Meer', 'Japanisches Meer', 'Kaspisches Meer', 'Weißes Meer', 'Andamanensee', 'Barentssee', 'Korallenmeer', 'Tasmansee', 'Sargassosee', 'Beringmeer', 'Nordpolarmeer', 'Totes Meer'], syn: {'Pazifischer Ozean': 'Pazifik', 'Atlantischer Ozean': 'Atlantik'} },
  { f: 'Nenne ein Gebirge.', a: ['Alpen', 'Dolomiten', 'Himalaja', 'Anden', 'Rocky Mountains', 'Schwarzwald', 'Odenwald', 'Erzgebirge', 'Fichtelgebirge', 'Bayerischer Wald', 'Harz', 'Thüringer Wald', 'Pyrenäen', 'Karpaten', 'Ural', 'Atlas', 'Kilimandscharo', 'Taunus', 'Hunsrück', 'Westerwald', 'Spessart', 'Rhön', 'Vogelsberg', 'Eifel'] },
  { f: 'Nenne eine Insel.', a: ['Rügen', 'Sylt', 'Mallorca', 'Ibiza', 'Kreta', 'Sizilien', 'Gran Canaria', 'Teneriffa', 'Madeira', 'Rhodos', 'Irland', 'Island', 'Helgoland', 'Usedom', 'Föhr', 'Borkum', 'Norderney', 'Amrum', 'Korsika', 'Sardinien', 'Malta', 'Bali', 'Kuba', 'Jamaika', 'Madagaskar', 'Malediven'], syn: {'Malle': 'Mallorca'} },
  { f: 'Nenne eine Wüste.', a: ['Sahara', 'Gobi', 'Kalahari', 'Namib', 'Atacama', 'Arabische Wüste', 'Mojave', 'Negev', 'Rub al Khali', 'Sinai', 'Karakum', 'Taklamakan', 'Libysche Wüste', 'Australische Wüste', 'Simpson-Wüste', 'Death Valley', 'Chihuahua-Wüste', 'Nubische Wüste', 'Sonora-Wüste', 'Danakil-Wüste', 'Gibson-Wüste', 'Kysylkum', 'Lut-Wüste', 'Sahelzone'] },
  { f: 'Nenne ein Musikinstrument.', a: ['Klavier', 'Keyboard', 'Gitarre', 'Trompete', 'Geige', 'Schlagzeug', 'Blockflöte', 'Flöte', 'Saxofon', 'Cello', 'Harfe', 'Pauke', 'Klarinette', 'Posaune', 'Akkordeon', 'Banjo', 'Mandoline', 'Ukulele', 'Xylophon', 'Orgel', 'Kontrabass', 'Oboe', 'Fagott', 'Zither'] },
  { f: 'Nenne ein Verkehrsmittel.', a: ['Auto', 'Bus', 'Bahn', 'Fahrrad', 'Flugzeug', 'Schiff', 'Motorrad', 'U-Bahn', 'Straßenbahn', 'LKW', 'Taxi', 'Moped', 'Roller', 'Traktor', 'Hubschrauber', 'Fähre', 'Kajak', 'Kanu', 'Tretboot', 'Rikscha', 'Wohnmobil', 'Seilbahn', 'Kutsche', 'Dreirad'] },
  { f: 'Nenne etwas mit Rädern.', a: ['Auto', 'Fahrrad', 'Bus', 'Zug', 'Motorrad', 'Roller', 'Rollschuhe', 'Inlineskates', 'Skateboard', 'Kinderwagen', 'Puppenwagen', 'Einkaufswagen', 'Traktor', 'Mähdrescher', 'Lastwagen', 'Rennwagen', 'Kran', 'Bagger', 'Panzer', 'Krankenwagen', 'Kettcar', 'Dreirad', 'Gokart', 'Wohnwagen'] },
  { f: 'Nenne ein Spielzeug.', a: ['Ball', 'Puppe', 'Kuscheltier', 'Bausteine', 'Puzzle', 'Spielzeugauto', 'Seifenblasen', 'Yo-Yo', 'Murmeln', 'Knete', 'Kreisel', 'Hula-Hoop', 'Springseil', 'Barbie', 'Drachen', 'Puppenhaus', 'Kettcar', 'Eisenbahn', 'Bauklötze', 'Kaufladen', 'Wasserpistole', 'Trampolin', 'Frisbee', 'Fidget Spinner'] },
  { f: 'Nenne ein Gesellschaftsspiel.', a: ['Mensch ärgere dich nicht', 'Uno', 'Schach', 'Monopoly', 'Dame', 'Mühle', 'Backgammon', 'Skat', 'Mau Mau', 'Rommé', 'Doppelkopf', 'Halma', 'Domino', 'Mikado', 'Memory', 'Kniffel', 'Vier gewinnt', 'Twister', 'Scrabble', 'Ludo', 'Tabu', 'Schwarzer Peter', 'Siedler von Catan', 'Mastermind'] },
  { f: 'Nenne eine Sportart.', a: ['Fußball', 'Handball', 'Basketball', 'Volleyball', 'Tennis', 'Tischtennis', 'Schwimmen', 'Leichtathletik', 'Turnen', 'Judo', 'Karate', 'Radfahren', 'Skifahren', 'Boxen', 'Tanzen', 'Reiten', 'Golf', 'Badminton', 'Bowling', 'Rugby', 'Baseball', 'Klettern', 'Fechten', 'Ringen', 'Squash', 'Angeln'] },
  { f: 'Nenne eine Wintersportart.', a: ['Skifahren', 'Snowboarden', 'Schlittschuhlaufen', 'Rodeln', 'Eishockey', 'Skispringen', 'Eiskunstlauf', 'Biathlon', 'Langlauf', 'Curling', 'Bobfahren', 'Skeleton', 'Skiwandern', 'Skicross', 'Telemark', 'Skibob', 'Eisstockschießen', 'Schneeschuhwandern', 'Winterwandern', 'Speedskating', 'Eissegeln', 'Snowkiten', 'Skijöring', 'Eisklettern'] },
  { f: 'Nenne eine Leichtathletik-Disziplin.', a: ['100-Meter-Lauf', 'Weitsprung', 'Hochsprung', 'Kugelstoßen', 'Speerwerfen', 'Marathon', 'Halbmarathon', 'Stabhochsprung', 'Diskuswerfen', 'Hürdenlauf', '400-Meter-Lauf', '800-Meter-Lauf', '5000-Meter-Lauf', 'Staffellauf', 'Dreisprung', 'Hammerwerfen', 'Zehnkampf', 'Siebenkampf', 'Hindernislauf', 'Sportgehen', 'Crosslauf', 'Berglauf', 'Dreikampf', 'Schlagball'] },
  { f: 'Nenne ein Haustier.', a: ['Hund', 'Katze', 'Kaninchen', 'Meerschweinchen', 'Hamster', 'Goldfisch', 'Wellensittich', 'Vogel', 'Papagei', 'Schildkröte', 'Pferd', 'Maus', 'Ratte', 'Frettchen', 'Zierfisch', 'Chinchilla', 'Degu', 'Schlange', 'Echse', 'Nymphensittich', 'Huhn', 'Ente', 'Ziege', 'Hahn'] },
  { f: 'Nenne ein Tier im Meer.', a: ['Delfin', 'Hai', 'Wal', 'Qualle', 'Krake', 'Seestern', 'Krebs', 'Rochen', 'Tintenfisch', 'Schildkröte', 'Aal', 'Robbe', 'Orca', 'Seepferdchen', 'Schwertfisch', 'Thunfisch', 'Krabbe', 'Muschel', 'Seeigel', 'Muräne', 'Koralle', 'Seeanemone', 'Barrakuda', 'Schwamm'] },
  { f: 'Nenne ein Tier im Wald.', a: ['Hirsch', 'Wildschwein', 'Fuchs', 'Eichhörnchen', 'Bär', 'Eule', 'Igel', 'Hase', 'Dachs', 'Reh', 'Specht', 'Marder', 'Wiesel', 'Wolf', 'Wildkatze', 'Luchs', 'Siebenschläfer', 'Fledermaus', 'Kröte', 'Frosch', 'Schlange', 'Spitzmaus', 'Regenwurm', 'Bussard'], syn: {'Eichkater': 'Eichhörnchen'} },
  { f: 'Nenne einen Vogel.', a: ['Amsel', 'Spatz', 'Taube', 'Meise', 'Elster', 'Rotkehlchen', 'Buchfink', 'Specht', 'Eule', 'Adler', 'Möwe', 'Ente', 'Gans', 'Schwan', 'Storch', 'Krähe', 'Rabe', 'Star', 'Dohle', 'Fasan', 'Pinguin', 'Strauß', 'Pelikan', 'Kolibri'] },
  { f: 'Nenne ein Insekt.', a: ['Biene', 'Wespe', 'Hummel', 'Ameise', 'Käfer', 'Schmetterling', 'Fliege', 'Mücke', 'Heuschrecke', 'Libelle', 'Maikäfer', 'Marienkäfer', 'Hirschkäfer', 'Nashornkäfer', 'Grille', 'Zikade', 'Wanze', 'Glühwürmchen', 'Ohrwurm', 'Flöhe', 'Läuse', 'Bremsen', 'Silberfischchen', 'Gottesanbeterin'] },
  { f: 'Nenne ein Großtier Afrikas.', a: ['Löwe', 'Elefant', 'Giraffe', 'Zebra', 'Nilpferd', 'Nashorn', 'Gepard', 'Leopard', 'Büffel', 'Hyäne', 'Antilope', 'Gazelle', 'Krokodil', 'Gnu', 'Pavian', 'Erdmännchen', 'Warzenschwein', 'Schimpanse', 'Gorilla', 'Meerkatze', 'Okapi', 'Strauß', 'Flamingo', 'Mamba'] },
  { f: 'Nenne ein Tier der Arktis.', a: ['Eisbär', 'Pinguin', 'Robbe', 'Seehund', 'Walross', 'Rentier', 'Polarfuchs', 'Polarwolf', 'Schneehase', 'Schneeeule', 'Narwal', 'Orca', 'Beluga', 'Buckelwal', 'Grönlandwal', 'Moschusochse', 'Elch', 'Albatros', 'Möwe', 'Eistaucher', 'Schneeammer', 'Eiderente', 'Sturmvogel', 'Lemming', 'Königskrabbe'], syn: {'Eisfuchs': 'Polarfuchs'} },
  { f: 'Nenne eine Blume.', a: ['Rose', 'Tulpe', 'Sonnenblume', 'Löwenzahn', 'Nelke', 'Narzisse', 'Margerite', 'Gänseblümchen', 'Lilie', 'Orchidee', 'Geranie', 'Petunie', 'Dahlie', 'Ringelblume', 'Hyazinthe', 'Mohn', 'Krokus', 'Glockenblume', 'Kornblume', 'Fuchsie', 'Rittersporn', 'Gladiole', 'Veilchen', 'Seerose', 'Edelweiß', 'Schneeglöckchen', 'Vergissmeinnicht', 'Aster'] },
  { f: 'Nenne einen Baum.', a: ['Eiche', 'Birke', 'Kiefer', 'Fichte', 'Buche', 'Linde', 'Ahorn', 'Apfelbaum', 'Kirschbaum', 'Nussbaum', 'Kastanie', 'Palme', 'Pappel', 'Weide', 'Ulme', 'Platane', 'Tanne', 'Lärche', 'Douglasie', 'Eibe', 'Erle', 'Esche', 'Wacholder', 'Haselstrauch', 'Zypresse', 'Mammutbaum', 'Bambus'] },
  { f: 'Nenne ein Wetterphänomen.', a: ['Regen', 'Schnee', 'Gewitter', 'Blitz', 'Donner', 'Nebel', 'Hagel', 'Sturm', 'Sonnenschein', 'Regenbogen', 'Reif', 'Graupel', 'Wolke', 'Wirbelsturm', 'Tornado', 'Orkan', 'Frost', 'Tau', 'Glatteis', 'Platzregen', 'Schauer', 'Eisregen', 'Dauerregen', 'Schneesturm', 'Sandsturm'] },
  { f: 'Nenne ein Tier auf dem Bauernhof.', a: ['Kuh', 'Schwein', 'Huhn', 'Küken', 'Pferd', 'Pony', 'Schaf', 'Ziege', 'Ente', 'Gans', 'Katze', 'Hund', 'Kaninchen', 'Esel', 'Stier', 'Ochse', 'Puter', 'Hahn', 'Ziegenbock', 'Ferkel', 'Biene', 'Taube', 'Wachtel', 'Perlhuhn'] },
  { f: 'Nenne ein Reptil.', a: ['Schlange', 'Echse', 'Schildkröte', 'Krokodil', 'Alligator', 'Kaiman', 'Leguan', 'Gecko', 'Chamäleon', 'Waran', 'Natter', 'Viper', 'Kobra', 'Mamba', 'Boa', 'Anakonda', 'Python', 'Eidechse', 'Klapperschlange', 'Brillenschlange', 'Skink', 'Seeschlange', 'Strumpfbandnatter', 'Gavial'] },
  { f: 'Nenne eine Sportart im Wasser.', a: ['Schwimmen', 'Wasserball', 'Tauchen', 'Schnorcheln', 'Turmspringen', 'Wassergymnastik', 'Rudern', 'Kanufahren', 'Surfen', 'Wasserski', 'Jetski', 'Segeln', 'Kajak', 'Synchronschwimmen', 'Bodyboard', 'Wakeboarden', 'Angeln', 'Paddeln', 'Rettungsschwimmen', 'Tretbootfahren', 'Drachenbootfahren', 'Eistauchen', 'Apnoetauchen', 'Unterwasserrugby'] },
  { f: 'Nenne einen Beruf mit Tieren.', a: ['Tierarzt', 'Tierpfleger', 'Hundetrainer', 'Bauer', 'Jäger', 'Imker', 'Fischer', 'Falkner', 'Hundefriseur', 'Reitlehrer', 'Schäfer', 'Zoowärter', 'Katzensitter', 'Wildhüter', 'Förster', 'Tierschützer', 'Reittherapeut', 'Pferdewirt', 'Delphintrainer', 'Tierheimhelfer', 'Viehhüter', 'Geflügelzüchter', 'Hundezüchter', 'Stallmeister'] },
  { f: 'Was machst du gern im Park?', a: ['Spazieren', 'Gassi gehen', 'Picknick', 'Spielen', 'Joggen', 'Radfahren', 'Enten füttern', 'Lesen', 'Ball spielen', 'Yoga', 'Frisbee', 'Eis essen', 'Grillen', 'Schaukeln', 'Sandkasten', 'Skatern', 'Fotografieren', 'Boule', 'Kreide malen', 'Slackline', 'Meditieren', 'Singen', 'Nickerchen', 'Bäume klettern'] },
  { f: 'Nenne etwas, das fliegen kann.', a: ['Vogel', 'Flugzeug', 'Drohne', 'Drachen', 'Biene', 'Wespe', 'Heißluftballon', 'Luftballon', 'Papierflieger', 'Fledermaus', 'Libelle', 'Motte', 'Schmetterling', 'Rakete', 'Hubschrauber', 'Engel', 'Gleitschirm', 'Fallschirm', 'Albatros', 'Kolibri', 'Segelflugzeug', 'Zeppelin', 'Superheld', 'Ufo'] },
  { f: 'Nenne etwas, das im Wasser schwimmt.', a: ['Boot', 'Ente', 'Fisch', 'Blatt', 'Luftballon', 'Badeente', 'Luftmatratze', 'Schiff', 'Kanu', 'Tretboot', 'Segelboot', 'Motorboot', 'Ast', 'Korken', 'Floß', 'Surfbrett', 'Quietscheente', 'Seifenboot', 'Gummiboot', 'Papierschiffchen', 'Schwimmflügel', 'Schwimmring', 'Badeball', 'Schwan'] },
  { f: 'Was machst du am Strand?', a: ['Sandburg bauen', 'Schwimmen', 'Sonnenbaden', 'Muscheln sammeln', 'Spazierengehen', 'Ball spielen', 'Baden', 'Surfen', 'Volleyball', 'Picknick', 'Steine sammeln', 'Grabeln', 'Strandkorb', 'Kiten', 'Schnorcheln', 'Frisbee', 'Planschen', 'Lesen', 'Grillen', 'Fotos machen', 'Barfußlaufen', 'Freunde treffen', 'Wattwandern', 'Wasserschlacht'] },
  { f: 'Was machst du im Herbst?', a: ['Laub harken', 'Drachen steigen', 'Kürbis schnitzen', 'Pilze sammeln', 'Kastanien sammeln', 'Kürbissuppe kochen', 'Halloween feiern', 'Basteln', 'Spazieren gehen', 'Wandern', 'Tee trinken', 'Laterne basteln', 'Laternenumzug', 'Erntedank feiern', 'Blätter hüpfen', 'Igel helfen', 'Vogelfüttern', 'Maronen rösten', 'Kastanienmännchen basteln', 'Apfelernte', 'Weinlese', 'Eichel sammeln', 'Vogelzug beobachten', 'Herbstferien'] },
  { f: 'Was machst du im Frühling?', a: ['Blumen pflanzen', 'Samen säen', 'Eier färben', 'Eier suchen', 'Osterbasteln', 'Fenster putzen', 'Radfahren', 'Spazierengehen', 'Garten umgraben', 'Balkon bepflanzen', 'Bienen beobachten', 'Wäsche auhängen', 'Drachen steigen', 'Osterfeuer', 'Maibaum aufstellen', 'Unkraut jäten', 'Hecke schneiden', 'Rasen säen', 'Kräuter pflanzen', 'Tomaten pflanzen', 'Erdbeeren pflanzen', 'Schwalben beobachten', 'Schmetterlinge suchen', 'Nistkästen aufhängen'] },
  { f: 'Nenne ein Möbelstück.', a: ['Tisch', 'Stuhl', 'Sofa', 'Couch', 'Bett', 'Schrank', 'Regal', 'Schreibtisch', 'Kommode', 'Bücherregal', 'Sessel', 'Couchtisch', 'Nachttisch', 'Esstisch', 'Spiegel', 'Hocker', 'Vitrine', 'Kleiderschrank', 'Garderobe', 'Bank', 'Truhe', 'Sideboard', 'Anrichte', 'Schrankwand', 'Sekretär', 'Klavier'] },
  { f: 'Nenne ein Küchengerät.', a: ['Kühlschrank', 'Herd', 'Backofen', 'Toaster', 'Wasserkocher', 'Mixer', 'Kaffeemaschine', 'Spülmaschine', 'Geschirrspüler', 'Mikrowelle', 'Handrührgerät', 'Stabmixer', 'Küchenmaschine', 'Fritteuse', 'Airfryer', 'Dampfgarer', 'Eierkocher', 'Dunstabzugshaube', 'Entsafter', 'Waffeleisen', 'Sandwichmaker', 'Küchenwaage', 'Raclette', 'Fleischwolf', 'Slowcooker', 'Dörrautomat'] },
  { f: 'Nenne eine Haushaltsaufgabe.', a: ['Wäsche waschen', 'Abwaschen', 'Staubsaugen', 'Kochen', 'Einkaufen', 'Aufräumen', 'Fegen', 'Bügeln', 'Wäsche aufhängen', 'Bett machen', 'Müll rausbringen', 'Fenster putzen', 'Toilette putzen', 'Blumen gießen', 'Rasen mähen', 'Tisch decken', 'Staubwischen', 'Bad putzen', 'Wäsche falten', 'Spülmaschine ausräumen', 'Unkraut jäten', 'Autos waschen', 'Backofen reinigen', 'Kühlschrank putzen', 'Schnee schaufeln'] },
  { f: 'Nenne ein Werkzeug.', a: ['Hammer', 'Säge', 'Schraubenzieher', 'Bohrmaschine', 'Zange', 'Bohrer', 'Feile', 'Wasserwaage', 'Schraubenschlüssel', 'Inbusschlüssel', 'Axt', 'Meißel', 'Maßband', 'Zollstock', 'Akkuschrauber', 'Kneifzange', 'Rohrzange', 'Beitel', 'Schaufel', 'Hacke', 'Sichel', 'Rechen', 'Schleifpapier', 'Schraubzwinge'] },
  { f: 'Nenne etwas auf einem Schreibtisch.', a: ['Computer', 'Bildschirm', 'Tastatur', 'Maus', 'Mauspad', 'Lampe', 'Notizbuch', 'Notizzettel', 'Stifte', 'Bleistift', 'Kugelschreiber', 'Radiergummi', 'Spitzer', 'Kalender', 'Telefon', 'Bilderrahmen', 'Papierstapel', 'Ordner', 'Schere', 'Kopfhörer', 'Lineal', 'Tasse', 'Heftlocher', 'Hefter', 'Tacker', 'Ladekabel', 'USB-Stick', 'Antistressball'] },
  { f: 'Nenne ein Kleidungsstück.', a: ['Hose', 'Shirt', 'Pullover', 'Kapuzenpullover', 'Jacke', 'Strickjacke', 'Mantel', 'Kleid', 'Rock', 'Socken', 'Strumpfhose', 'Schal', 'Mütze', 'Handschuhe', 'Jeans', 'Jogginghose', 'Leggings', 'Pyjama', 'Hemd', 'Bluse', 'Weste', 'Anzug', 'Krawatte', 'Gürtel', 'Shorts', 'Badehose', 'Latzhose', 'Stiefel', 'Gummistiefel'], syn: {'Hoodie': 'Kapuzenpullover'} },
  { f: 'Was ziehst du im Sommer an?', a: ['Shorts', 'Bikini', 'Sandalen', 'Badeanzug', 'Sonnenhut', 'Strohhut', 'Badehose', 'T-Shirt', 'Sonnenbrille', 'Cap', 'Rock', 'Flipflops', 'Badeschuhe', 'Zehentrenner', 'Sommerkleid', 'Tanktop', 'Trägertop', 'Sneaker', 'Bermudas', 'Leinenhemd', 'Leinenhose', 'Bademantel', 'Badeslip', 'Halstuch'] },
  { f: 'Nenne eine Kopfbedeckung.', a: ['Mütze', 'Hut', 'Cap', 'Basecap', 'Helm', 'Reithelm', 'Skihelm', 'Kopftuch', 'Turban', 'Krone', 'Zylinder', 'Sombrero', 'Piratenhut', 'Cowboyhut', 'Baskenmütze', 'Strohhut', 'Panamahut', 'Sonnenhut', 'Nikolausmütze', 'Zauberhut', 'Schlafhaube', 'Papierhut', 'Fahrradhelm', 'Feuerwehrhelm'] },
  { f: 'Nenne ein Körperteil.', a: ['Kopf', 'Bauch', 'Arm', 'Bein', 'Hand', 'Fuß', 'Hals', 'Auge', 'Ohr', 'Nase', 'Mund', 'Zahn', 'Zunge', 'Haare', 'Knie', 'Ellbogen', 'Schulter', 'Rücken', 'Finger', 'Daumen', 'Po', 'Ferse', 'Stirn', 'Wange', 'Kinn', 'Nacken', 'Brust', 'Herz', 'Magen', 'Zeh'] },
  { f: 'Nenne etwas gegen Schnupfen.', a: ['Tee', 'Kamillentee', 'Taschentücher', 'Inhalieren', 'Hustenbonbon', 'Nasenspray', 'Ruhe', 'Schlafen', 'Sauna', 'Dampfbad', 'Ingwer', 'Hühnersuppe', 'Viel Trinken', 'Gurgeln', 'Wärmflasche', 'Halswickel', 'Erkältungsbad', 'Zitrone', 'Honig', 'Heiße Milch', 'Frische Luft', 'Halswehtabletten', 'Spaziergang', 'Nasendusche', 'Rotlicht'] },
  { f: 'Nenne ein Gefühl.', a: ['Freude', 'Glück', 'Angst', 'Wut', 'Ärger', 'Trauer', 'Überraschung', 'Ekel', 'Stolz', 'Neid', 'Eifersucht', 'Liebe', 'Langeweile', 'Stress', 'Hoffnung', 'Mut', 'Sehnsucht', 'Scham', 'Verlegenheit', 'Erleichterung', 'Dankbarkeit', 'Zufriedenheit', 'Begeisterung', 'Gelassenheit'] },
  { f: 'Nenne etwas Weiches.', a: ['Kissen', 'Teddy', 'Plüsch', 'Wolle', 'Baumwolle', 'Teppich', 'Marshmallow', 'Samt', 'Watte', 'Schwamm', 'Sahne', 'Seide', 'Pudding', 'Decke', 'Feder', 'Daunen', 'Moos', 'Schleim', 'Filz', 'Handtuch', 'Katzenfell', 'Quark', 'Seifenblase', 'Stoffpuppe'] },
  { f: 'Nenne etwas Hartes.', a: ['Stein', 'Fels', 'Beton', 'Metall', 'Eisen', 'Stahl', 'Diamant', 'Glas', 'Granit', 'Knochen', 'Zahn', 'Nussschale', 'Ziegel', 'Holz', 'Eis', 'Marmor', 'Tafelschokolade', 'Keks', 'Zwieback', 'Porzellan', 'Kieselstein', 'Hufeisen', 'Basalt', 'Backstein'] },
  { f: 'Nenne etwas Langes.', a: ['Schlange', 'Giraffe', 'Zug', 'Fluss', 'Brücke', 'Straße', 'Autobahn', 'Stau', 'Baguette', 'Krawatte', 'Giraffenhals', 'Wal', 'Regenwurm', 'Band', 'Schal', 'Kabel', 'Schnur', 'Korridor', 'Weg', 'Tunnel', 'Rodelbahn', 'Sprungturm', 'Perücke', 'Schneise'] },
  { f: 'Nenne etwas Kleines.', a: ['Ameise', 'Floh', 'Krümel', 'Erbse', 'Knopf', 'Stecknadel', 'Mücke', 'Sandkorn', 'Staubkorn', 'Reiskorn', 'Hirsekorn', 'Punkt', 'Komma', 'Perle', 'Puzzlestück', 'Maus', 'Kieselstein', 'Tropfen', 'Buchstabe', 'Gänseblümchen', 'Daumennagel', 'Blattlaus', 'Sesamkorn', 'Silberfischchen'] },
  { f: 'Nenne etwas Stacheliges.', a: ['Kaktus', 'Igel', 'Seeigel', 'Rose', 'Distel', 'Stacheldraht', 'Brennnessel', 'Nadel', 'Dorn', 'Biene', 'Wespe', 'Stachelschwein', 'Brombeere', 'Stachelbeere', 'Ananas', 'Fischgräte', 'Stachelrochen', 'Stechpalme', 'Dornenhecke', 'Kaktusfeige', 'Kiefernnadel', 'Spritze', 'Sägeblatt', 'Dornenkrone'] },
  { f: 'Nenne etwas Lautes.', a: ['Feuerwerk', 'Gewitter', 'Kreissäge', 'Kettensäge', 'Rockkonzert', 'Sirene', 'Alarmanlage', 'Hupe', 'Flugzeug', 'Hubschrauber', 'Rakete', 'Rasenmäher', 'Laubbläser', 'Wecker', 'Kirchenglocken', 'Hundebellen', 'Gekreische', 'Baustelle', 'Presslufthammer', 'Trommeln', 'Schlagzeug', 'Donner', 'Gong', 'Motorrad'] },
  { f: 'Nenne etwas, das glänzt.', a: ['Gold', 'Silber', 'Diamant', 'Spiegel', 'Schnee', 'Sterne', 'Sonne', 'Glas', 'Chrom', 'Ring', 'Münze', 'Schmuck', 'Kerze', 'Kristall', 'Glitzer', 'Nagellack', 'Lack', 'Alufolie', 'Seifenblase', 'Fischschuppen', 'Christbaumkugeln', 'Kronleuchter', 'Lackschuhe', 'Kupfer'] },
  { f: 'Nenne etwas, das duftet.', a: ['Blumen', 'Rose', 'Blumenwiese', 'Kaffee', 'Parfum', 'Frisches Brot', 'Kuchen', 'Kerze', 'Tannenbaum', 'Lebkuchen', 'Vanille', 'Zimt', 'Zitrone', 'Orange', 'Sommerregen', 'Kräuter', 'Lavendel', 'Minze', 'Seife', 'Frischer Wäsche', 'Gewürze', 'Räucherstäbchen', 'Popcorn', 'Schokolade'] },
  { f: 'Nenne etwas, das brummt.', a: ['Biene', 'Hummel', 'Fliege', 'Wespe', 'Kühlschrank', 'Motor', 'Motorrad', 'Motorroller', 'Traktor', 'Hubschrauber', 'Bär', 'Staubsauger', 'Ventilator', 'Waschmaschine', 'Rasenmäher', 'Müllauto', 'Mähdrescher', 'Kompressor', 'Drohne', 'Lautsprecher', 'Verstärker', 'Bass', 'Mikrowelle', 'Transformator'] },
  { f: 'Nenne etwas Grünes.', a: ['Gras', 'Baum', 'Gurke', 'Frosch', 'Wald', 'Klee', 'Salat', 'Spinat', 'Apfel', 'Avocado', 'Brokkoli', 'Kiwi', 'Blatt', 'Paprika', 'Zucchini', 'Bohnen', 'Moos', 'Wiese', 'Busch', 'Farn', 'Tanne', 'Erbse', 'Krokodil', 'Ampel'] },
  { f: 'Nenne etwas Blaues.', a: ['Himmel', 'Meer', 'Ozean', 'See', 'Fluss', 'Jeans', 'Auge', 'Kornblume', 'Enzian', 'Hortensie', 'Veilchen', 'Schlumpf', 'Schwimmbecken', 'Delphin', 'Tinte', 'Kugelschreiber', 'Saphir', 'Eisberg', 'Pfeilgiftfrosch', 'Blauwal', 'Blaukehlchen', 'Blaubeere', 'Lapislazuli', 'Blaulicht'] },
  { f: 'Nenne etwas Rotes.', a: ['Erdbeere', 'Feuer', 'Tomate', 'Rose', 'Kirsche', 'Herz', 'Roter Apfel', 'Feuerwehrauto', 'Ampel', 'Paprika', 'Ketchup', 'Himbeere', 'Stoppschild', 'Johannisbeere', 'Mohnblume', 'Geranie', 'Fliegenpilz', 'Blut', 'Rotwein', 'Lippenstift', 'Rhabarber', 'Traktor', 'Streichholz', 'Postkasten'] },
  { f: 'Nenne etwas Gelbes.', a: ['Sonne', 'Banane', 'Zitrone', 'Käse', 'Honig', 'Gold', 'Butter', 'Mais', 'Senf', 'Sonnenblume', 'Löwenzahn', 'Küken', 'Minions', 'Eigelb', 'Birne', 'Gelbe Karte', 'Taxi', 'Schulbus', 'Tennisball', 'Curry', 'Raps', 'Warnweste', 'Osterei', 'Schwamm'] },
  { f: 'Nenne etwas Weißes.', a: ['Schnee', 'Milch', 'Sahne', 'Wolke', 'Papier', 'Toilettenpapier', 'Zucker', 'Reis', 'Kreide', 'Wand', 'Schwan', 'Schneemann', 'Eisbär', 'Ei', 'Zahn', 'Zahnpasta', 'Taube', 'Möwe', 'Reif', 'Margerite', 'Kissen', 'Brautkleid', 'Vanilleeis', 'Kalk'] },
  { f: 'Nenne etwas Schwarzes.', a: ['Kohle', 'Ruß', 'Nacht', 'Tinte', 'Schwarzer Kaffee', 'Schwarzbrot', 'Asphalt', 'Auto', 'Katze', 'Pinguin', 'Rabe', 'Klavier', 'Anzug', 'Schiefer', 'Kakao', 'Lakritz', 'Pfeffer', 'Olive', 'Tafel', 'Tattoo', 'Reifen', 'Sonnenbrille', 'Regenschirm', 'Schwarzes Loch'] },
  { f: 'Nenne etwas Rundes.', a: ['Ball', 'Fußball', 'Mond', 'Teller', 'Münze', 'Rad', 'Reifen', 'Uhr', 'Apfel', 'Ballon', 'Murmel', 'Knopf', 'Ring', 'Kreis', 'Sonne', 'Kugel', 'Bonbon', 'Lutscher', 'Erbse', 'Keks', 'Krapfen', 'Seifenblase', 'Zielscheibe', 'Hula-Hoop-Reifen'] },
  { f: 'Nenne etwas mit Streifen.', a: ['Zebra', 'Tiger', 'Zebrastreifen', 'Wassermelone', 'Biene', 'Streifenhörnchen', 'Regenbogen', 'Barcode', 'Ringelhemd', 'Gestreifte Socken', 'Gestreiftes Kleid', 'Clown', 'Pirat', 'Sonnenhut', 'Rettungsring', 'Waffel', 'Aal', 'Zahnpasta', 'Zuckerstange', 'Streichholz', 'Tapete', 'Schornstein', 'Verkehrshütchen', 'Ringeltaube'] },
  { f: 'Nenne etwas mit Punkten.', a: ['Marienkäfer', 'Punkt', 'Spielwürfel', 'Domino', 'Giraffe', 'Gepard', 'Schmetterling', 'Punktekleid', 'Sternenhimmel', 'Fleckenteppich', 'Landkarte', 'Lineal', 'Kalender', 'Fußball', 'Lottoschein', 'Rubbellos', 'Zahlenreihe', 'Punktesammeln', 'Bingo', 'Bonuspunkte', 'Rechnung', 'Erfahrungspunkte', 'Schokokeks', 'Braille'] },
  { f: 'Nenne etwas, das man kneten kann.', a: ['Knete', 'Plastilin', 'Knetmasse', 'Teig', 'Hefeteig', 'Kuchenteig', 'Kaugummi', 'Modelliermasse', 'Brotteig', 'Pizzateig', 'Nudelteig', 'Brezelteig', 'Keksteig', 'Schlamm', 'Wachs', 'Tonerde', 'Fondant', 'Marzipan', 'Salzteig', 'Ton', 'Matsch', 'Schleim', 'Muskel', 'Nacken'] },
  { f: 'Nenne etwas, das piepst.', a: ['Küken', 'Maus', 'Meerschweinchen', 'Mikrowelle', 'Wecker', 'Eieruhr', 'Handy', 'Timer', 'Smartwatch', 'Rauchmelder', 'Auto', 'Bagger', 'Kasse', 'Herzmonitor', 'Backofen', 'Kaffeemaschine', 'Drohne', 'Geschirrspüler', 'Gegensprechanlage', 'Echolot', 'Fischfinder', 'Parksensor', 'Kassenbon', 'Fledermaus'] },
  { f: 'Nenne etwas, das klingelt.', a: ['Glocke', 'Türklingel', 'Fahrradklingel', 'Kirchenglocke', 'Wecker', 'Handy', 'Telefon', 'Hotelklingel', 'Schulglocke', 'Kuhglocke', 'Postbote', 'Weihnachtsmann', 'Alarmanlage', 'Boxring', 'Glockenspiel', 'Klingelton', 'Musikdose', 'Eiswagen', 'Bimmelbahn', 'Katzenschelle', 'Handglocke', 'Windspiel', 'Glöckchen', 'Klingelbeutel'] },
  { f: 'Nenne etwas, das du täglich benutzt.', a: ['Toilette', 'Zahnbürste', 'Zahnpasta', 'Bett', 'Dusche', 'Handtuch', 'Waschlappen', 'Handy', 'Besteck', 'Spiegel', 'Seife', 'Deo', 'Kamm', 'Schlüssel', 'Brille', 'Armbanduhr', 'Taschentuch', 'Wasserglas', 'Kühlschrank', 'Haarbürste', 'Kaffeetasse', 'Kleidung', 'Lichtschalter', 'Ladekabel'] },
  { f: 'Nenne etwas, das man schiebt.', a: ['Fahrrad', 'Kinderwagen', 'Einkaufswagen', 'Schrank', 'Schublade', 'Auto', 'Bett', 'Tisch', 'Mopp', 'Rasenmäher', 'Schubkarre', 'Sessel', 'Tür', 'Schlitten', 'Skateboard', 'Rollator', 'Buggy', 'Koffer', 'Bobbycar', 'Bollerwagen', 'Hackenporsche', 'Staubsauger', 'Regal', 'Mülleimer'] },
  { f: 'Nenne etwas, das man zieht.', a: ['Tür', 'Zahn', 'Gummiband', 'Bollerwagen', 'Koffer', 'Schnürsenkel', 'Faden', 'Jalousie', 'Vorhang', 'Reißverschluss', 'Kabel', 'Unkraut', 'Schublade', 'Korken', 'Schlitten', 'Netzstecker', 'Magnet', 'Angel', 'Netz', 'Türklinke', 'Pflug', 'Ziehharmonika', 'Boot', 'Kinderwagen'] },
  { f: 'Nenne etwas, das man wirft.', a: ['Ball', 'Schneeball', 'Stein', 'Münze', 'Würfel', 'Wasserballon', 'Anker', 'Pfeil', 'Angelhaken', 'Netz', 'Frisbee', 'Speer', 'Diskus', 'Darts', 'Ring', 'Kissen', 'Hammer', 'Konfetti', 'Reis', 'Lasso', 'Hufeisen', 'Handtuch', 'Flasche', 'Boje'] },
  { f: 'Nenne etwas, das man fängt.', a: ['Ball', 'Fisch', 'Schmetterling', 'Feuer', 'Erkältung', 'Bus', 'Zug', 'Flug', 'Frisbee', 'Floh', 'Fieber', 'Schneeflocke', 'Maus', 'Regentropfen', 'Blatt', 'Feder', 'Blick', 'Herz', 'Kalte Füße', 'Wort', 'Zeit', 'Läuse', 'Aufmerksamkeit', 'Fehler'] },
  { f: 'Nenne etwas, das man teilt.', a: ['Pizza', 'Kuchen', 'Geld', 'Schokolade', 'Spielzeug', 'Obst', 'Geheimnis', 'Wissen', 'Erlebnis', 'Erfahrung', 'Zimmer', 'Meinung', 'Kopfhörer', 'Buch', 'Freude', 'Liebe', 'Herz', 'Regenschirm', 'Brot', 'Rechnung', 'Fahrrad', 'Arbeit', 'Kosten', 'Urlaub'] },
  { f: 'Nenne einen Grund zum Lachen.', a: ['Witz', 'Freund', 'Kitzeln', 'Film', 'Clown', 'Serie', 'Video', 'Comic', 'Sketch', 'Streich', 'Blödelei', 'Erinnerung', 'Party', 'Panne', 'Scherzfrage', 'Lachflash', 'Zaubertrick', 'Tierszene', 'Fratze', 'Kalauer', 'Verkleidung', 'Sitcom', 'Baby', 'Buch'] },
  { f: 'Was machst du im Advent?', a: ['Kalender öffnen', 'Plätzchen backen', 'Kerzen anzünden', 'Geschenke kaufen', 'Baum kaufen', 'Lieder singen', 'Wichteln', 'Basteln', 'Weihnachtsmarkt', 'Glühwein', 'Kinderpunsch', 'Adventskranz', 'Briefe schreiben', 'Nikolaus', 'Zimmer schmücken', 'Lichterketten aufhängen', 'Schneemann bauen', 'Schlittenfahren', 'Stollen essen', 'Wünsche sammeln', 'Sternsingen', 'Familie besuchen', 'Vorfreude', 'Krippenspiel'] },
  { f: 'Was schmückst du an Weihnachten?', a: ['Tannenbaum', 'Sterne', 'Kerzen', 'Lichterketten', 'Tannenzweige', 'Kugeln', 'Lametta', 'Weihnachtsstern', 'Glocken', 'Kranz', 'Krippe', 'Nussknacker', 'Strohsterne', 'Räuchermännchen', 'Schwibbogen', 'Engel', 'Fensterbilder', 'Weihnachtspyramide', 'Adventskalender', 'Weihnachtsmann', 'Bastelkette', 'Zuckerstange', 'Schneekugel', 'Girlande'] },
  { f: 'Was gibt es an Weihnachten zu essen?', a: ['Gans', 'Karpfen', 'Kartoffelsalat', 'Würstchen', 'Schinken', 'Plätzchen', 'Zimtsterne', 'Stollen', 'Lebkuchen', 'Dominosteine', 'Braten', 'Bratapfel', 'Rotkohl', 'Kartoffelgratin', 'Klöße', 'Kartoffelpüree', 'Ente', 'Raclette', 'Fondue', 'Baumkuchen', 'Glühwein', 'Spekulatius', 'Vanillekipferl', 'Gebrannte Mandeln'] },
  { f: 'Was machst du an Silvester?', a: ['Feuerwerk', 'Böller', 'Tanzen', 'Sekt stoßen', 'Bleigießen', 'Raclette', 'Fondue', 'Party', 'Freunde treffen', 'Countdown zählen', 'Dinner for One', 'Knallbonbons', 'Wunderkerzen', 'Berliner', 'Raketen', 'Luftschlangen', 'Wünsche', 'Neujahrsvorsätze', 'Kartenspielen', 'Konfetti', 'Feuerzangenbowle', 'Brunch', 'Singen', 'Glockenläuten'] },
  { f: 'Was machst du an Ostern?', a: ['Eier färben', 'Eier suchen', 'Osterfeuer', 'Osterhase', 'Schokohase', 'Osternest', 'Osterfrühstück', 'Festessen', 'Familie besuchen', 'Spazierengehen', 'Ausflug', 'Wandern', 'Urlaub', 'Kirche', 'Palmsonntag', 'Eier verstecken', 'Lamm backen', 'Osterkranz', 'Basteln', 'Blumen pflanzen', 'Garten', 'Osterpost', 'Eiertitschen', 'Zweige stecken'] },
  { f: 'Was schenkst du zum Geburtstag?', a: ['Blumen', 'Bücher', 'Geld', 'Karte', 'Gutscheine', 'Spielzeug', 'Tickets', 'Kerze', 'Schokolade', 'Pralinen', 'Schmuck', 'Parfum', 'Kleidung', 'Uhr', 'Selbstgebasteltes', 'Plüschtiere', 'Kopfhörer', 'Fotoalbum', 'Becher', 'Wein', 'Rucksack', 'Süßigkeiten', 'Puzzle', 'Werkzeug'] },
  { f: 'Was gehört auf einen Kindergeburtstag?', a: ['Luftballons', 'Pizza', 'Würstchen', 'Chips', 'Kuchen', 'Getränke', 'Eis', 'Spiele', 'Musik', 'Schatzsuche', 'Hüpfburg', 'Eierlaufen', 'Topfschlagen', 'Blinde Kuh', 'Kinderschminken', 'Torte', 'Geschenke', 'Sackhüpfen', 'Seilspringen', 'Zauberer', 'Basteln', 'Mitgebsel', 'Musikstühle', 'Partymützen'] },
  { f: 'Nenne ein Elektrogerät fürs Wohnzimmer.', a: ['Fernseher', 'Radio', 'Konsole', 'Lautsprecher', 'Soundbar', 'Streamingbox', 'HiFi-Anlage', 'Beamer', 'Plattenspieler', 'Ventilator', 'Wecker', 'Telefon', 'Router', 'Standuhr', 'Klimaanlage', 'Heizlüfter', 'Bilderrahmen', 'DVD-Player', 'Videorekorder', 'Receiver', 'Kassettendeck', 'Luftbefeuchter', 'Stehlampe', 'Elektrokamin'], syn: {'Playstation': 'Konsole', 'Xbox': 'Konsole'} },
  { f: 'Nenne eine Maschine für den Haushalt.', a: ['Waschmaschine', 'Spülmaschine', 'Trockner', 'Staubsauger', 'Saugroboter', 'Rasenmäher', 'Kaffeemaschine', 'Mikrowelle', 'Toaster', 'Mixer', 'Pürierstab', 'Waffeleisen', 'Nähmaschine', 'Bohrmaschine', 'Eierkocher', 'Küchenmaschine', 'Entsafter', 'Fritteuse', 'Brotbackautomat', 'Föhn', 'Dunstabzugshaube', 'Dampfreiniger', 'Hochdruckreiniger', 'Wärmepumpe'] },
  { f: 'Was machst du mit dem Handy?', a: ['Telefonieren', 'Chatten', 'E-Mails', 'Fotos machen', 'Musik hören', 'Podcasts', 'Spiele spielen', 'Surfen', 'Navigieren', 'Wetter', 'Bezahlen', 'Wecken', 'Notizen', 'Posten', 'Videos schauen', 'Videocall', 'Kalender', 'Shoppen', 'Rechnen', 'Übersetzen', 'Schrittzählen', 'Stoppuhr', 'Fitness', 'Taschenlampe'] },
  { f: 'Nenne etwas aus Papier.', a: ['Buch', 'Heft', 'Block', 'Zeitung', 'Brief', 'Zeitschrift', 'Kassenbon', 'Papierflieger', 'Taschentuch', 'Serviette', 'Kalender', 'Karte', 'Ticket', 'Notizzettel', 'Poster', 'Plakat', 'Urkunde', 'Zeugnis', 'Rechnung', 'Verpackung', 'Origami', 'Poesiealbum', 'Papiertüte', 'Faltprospekt'] },
  { f: 'Nenne einen Beruf auf dem Bau.', a: ['Maurer', 'Dachdecker', 'Zimmermann', 'Elektriker', 'Klempner', 'Maler', 'Fliesenleger', 'Kranführer', 'Straßenbauer', 'Polier', 'Bauleiter', 'Architekt', 'Statiker', 'Bauarbeiter', 'Bauzeichner', 'Vermesser', 'Glaser', 'Trockenbauer', 'Bodenleger', 'Gerüstbauer', 'Abbrucharbeiter', 'Tiefbauer', 'Maschinenführer', 'Sprengmeister'] },
  { f: 'Nenne etwas, das man sammelt.', a: ['Briefmarken', 'Münzen', 'Pokémon-Karten', 'Postkarten', 'Steine', 'Muscheln', 'Sticker', 'Pins', 'Bücher', 'Kastanien', 'Schallplatten', 'Comics', 'Bierdeckel', 'Autogramme', 'Magnete', 'Fossilien', 'Anhänger', 'Korken', 'Puppen', 'Teetassen', 'Sneaker', 'Modellautos', 'Antiquitäten', 'Kunst'], syn: {'Panini': 'Sticker', 'Pokemon': 'Pokémon-Karten'} },
  { f: 'Was machst du vor dem Schlafengehen?', a: ['Zähne putzen', 'Toilette', 'Pyjama anziehen', 'Lesen', 'Vorlesen', 'Musik hören', 'Podcast hören', 'Fernsehen', 'Handy weglegen', 'Tagebuch', 'Beten', 'Meditieren', 'Lüften', 'Heizung runterdrehen', 'Decke holen', 'Decke schlagen', 'Kuscheltier holen', 'Gute-Nacht-Kuss', 'Licht ausmachen', 'Wecker stellen', 'Gute Nacht sagen', 'Schlaflied summen', 'Schlafsocken', 'Träumen'] },
  { f: 'Nenne etwas, das man zählt.', a: ['Schafe', 'Geld', 'Punkte', 'Kalorien', 'Schritte', 'Kilometer', 'Sterne', 'Tage', 'Stunden', 'Minuten', 'Wochen', 'Monate', 'Besucher', 'Menschen', 'Autos', 'Stimmen', 'Fehler', 'Runden', 'Karten', 'Sekunden', 'Stufen', 'Jahre', 'Wiederholungen', 'Tiere'] },
  { f: 'Nenne etwas, das leuchtet.', a: ['Sonne', 'Lampe', 'Glühbirne', 'Stern', 'Kerze', 'Feuer', 'Feuerwerk', 'Glühwürmchen', 'Taschenlampe', 'Handy', 'Blitz', 'Laterne', 'Bildschirm', 'Leuchtturm', 'Lichterkette', 'Mond', 'Neonlicht', 'Feuerzeug', 'Streichholz', 'Wunderkerze', 'Quallen', 'Katzenaugen', 'Phosphor', 'Leuchtboje'] },
  { f: 'Nenne etwas Kaltes.', a: ['Eis', 'Schnee', 'Eiswürfel', 'Eiscreme', 'Wind', 'Regen', 'Kühlschrank', 'Gefriertruhe', 'Frost', 'Gletscher', 'Klimaanlage', 'Eistee', 'Schneeflocke', 'Eisberg', 'Eiszapfen', 'Iglu', 'Nordsee', 'Nordpol', 'Südpol', 'Antarktis', 'Winter', 'Hagel', 'Kühltasche', 'Polarluft'] },
  { f: 'Nenne etwas Heißes.', a: ['Sonne', 'Feuer', 'Ofen', 'Kaffee', 'Suppe', 'Tee', 'Glühwein', 'Herd', 'Bratpfanne', 'Kochtopf', 'Bügeleisen', 'Sauna', 'Dampfbad', 'Grill', 'Glut', 'Kamin', 'Kerze', 'Heizung', 'Lava', 'Wüste', 'Backofen', 'Föhn', 'Sommer', 'Tropen'] },
  { f: 'Nenne etwas mit Wasser.', a: ['Meer', 'Fluss', 'See', 'Regen', 'Wolke', 'Nebel', 'Wasserfall', 'Dusche', 'Badewanne', 'Schwimmbecken', 'Planschbecken', 'Teich', 'Bach', 'Gießkanne', 'Brunnen', 'Leitungswasser', 'Wasserhahn', 'Trinkflasche', 'Aquarium', 'Sprinkler', 'Wasserball', 'Wasserpistole', 'Schwamm', 'Wasserrutsche'] },
  { f: 'Warum stehst du früh auf?', a: ['Schule', 'Kita', 'Arbeit', 'Nachtschicht', 'Sonnenaufgang', 'Sport', 'Frühstück', 'Urlaub', 'Reise', 'Baby', 'Hund', 'Kirche', 'Arzt', 'Zug', 'Flug', 'Zahnarzt', 'Wochenmarkt', 'Einkaufen', 'Müllabfuhr', 'Angeln', 'Wandern', 'Fähre', 'Wecker', 'Bäckerei'] },
  { f: 'Was machst du im Schwimmbad?', a: ['Schwimmen', 'Springen', 'Arschbombe', 'Tauchen', 'Rutschen', 'Wettrennen', 'Wasserball', 'Sonnenbaden', 'Schnorcheln', 'Planschen', 'Kinderbecken', 'Bahnen schwimmen', 'Kopfsprung', 'Schraube', 'Brettspringen', 'Augen zuhalten', 'Wassergymnastik', 'Duschen', 'Umkleiden', 'Sauna', 'Whirlpool', 'Föhnen', 'Pommes', 'Eis'] },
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

const PIXI_FARBE = { m: FARBEN.mint, w: FARBEN.weiss, W: FARBEN.dunkel, b: FARBEN.pink };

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
  return new Intl.DateTimeFormat('en-CA', {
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
   Reine Spiellogik (auch in tests/ nutzbar)
   ============================================================ */

function hashString(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function zufallAus(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function mische(liste, rand) {
  const kopie = liste.slice();
  for (let i = kopie.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [kopie[i], kopie[j]] = [kopie[j], kopie[i]];
  }
  return kopie;
}

/* Fragen deterministisch aus dem Datum (Daily) bzw. Datum + Runde (Infinite).
   Der Pool wird vorher auf eindeutige Fragetexte verkuerzt, damit an einem
   Tag keine Frage zweimal kommt. */
function eindeutigeIndizes() {
  const gesehen = new Set();
  const indizes = [];
  FRAGEN.forEach((frage, i) => {
    const schluessel = normalisiere(frage.f);
    if (!gesehen.has(schluessel)) {
      gesehen.add(schluessel);
      indizes.push(i);
    }
  });
  return indizes;
}

function frageIndizesFuerTag(datum) {
  const rand = zufallAus(hashString(datum + '|daily'));
  const reihenfolge = mische(eindeutigeIndizes(), rand);
  return reihenfolge.slice(0, FRAGEN_PRO_RUNDE);
}

function frageIndizesFuerRunde(datum, runde) {
  const rand = zufallAus(hashString(datum + '|infinite'));
  const reihenfolge = mische(eindeutigeIndizes(), rand);
  const start = (runde - 1) * FRAGEN_PRO_RUNDE;
  return reihenfolge.slice(start, start + FRAGEN_PRO_RUNDE);
}

function fragenFuerTag(datum) {
  return frageIndizesFuerTag(datum).map((i) => FRAGEN[i]);
}

function fragenFuerRunde(datum, runde) {
  return frageIndizesFuerRunde(datum, runde).map((i) => FRAGEN[i]);
}

function normalisiere(text) {
  let s = String(text).toLowerCase().trim();
  s = s
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[.,;:!?¡¿"'’„“”()\[\]\-–—\/]/g, ' ')
    .replace(/^(der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines)\s+/, '')
    .replace(/\s+/g, ' ')
    .trim();
  return s;
}

function levenshtein(a, b) {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  let vorherige = new Array(b.length + 1);
  for (let j = 0; j <= b.length; j++) vorherige[j] = j;
  for (let i = 1; i <= a.length; i++) {
    const aktuelle = [i];
    for (let j = 1; j <= b.length; j++) {
      const kosten = a[i - 1] === b[j - 1] ? 0 : 1;
      aktuelle[j] = Math.min(
        aktuelle[j - 1] + 1,
        vorherige[j] + 1,
        vorherige[j - 1] + kosten
      );
    }
    vorherige = aktuelle;
  }
  return vorherige[b.length];
}

function tolerierteDistanz(laenge) {
  if (laenge >= 9) return 2;
  if (laenge >= 5) return 1;
  return 0;
}

/* Erster passender Treffer zaehlt: erst exakt, dann mit Tippfehler-Toleranz,
   jeweils auch ueber Synonyme (z. B. "Haribo" zaehlt als "Gummibaerchen"). */
function findeTreffer(antworten, eingabe) {
  const n = normalisiere(eingabe);
  if (!n) return null;
  for (const antwort of antworten) {
    if (normalisiere(antwort.name) === n) return antwort;
    if (antwort.alt && antwort.alt.some((alt) => normalisiere(alt) === n)) return antwort;
  }
  for (const antwort of antworten) {
    const ziel = normalisiere(antwort.name);
    if (levenshtein(n, ziel) <= tolerierteDistanz(ziel.length)) return antwort;
    if (antwort.alt && antwort.alt.some((alt) => levenshtein(n, normalisiere(alt)) <= tolerierteDistanz(normalisiere(alt).length))) return antwort;
  }
  return null;
}

function stufeFuer(prozent) {
  for (const stufe of STUFEN) {
    if (prozent >= stufe.minProzent) return stufe;
  }
  return STUFEN[STUFEN.length - 1];
}

function punkteZuMeter(punkte) {
  return punkte * PUNKTE_PRO_METER;
}

function dauerFuerMeter(meter) {
  return Math.min(DAUER_MAX_MS, Math.max(DAUER_MIN_MS, DAUER_MIN_MS + meter * DAUER_MS_PRO_METER));
}

function fallstreckePx(meter) {
  return meter * PIXEL_PRO_METER;
}

function zoneFuerMeter(meter) {
  for (const zone of ZONEN) {
    if (meter >= zone.ab && meter <= zone.bis) return zone;
  }
  return ZONEN[ZONEN.length - 1];
}

/* Prozent-Schaetzwerte: Rang 0 = haeufigste Antwort (30 %), abfallend bis 0,1 %. */
const PROZENT_START = 30;
const PROZENT_ENDE = 0.1;

function prozentFuerRang(rang, anzahl) {
  if (anzahl <= 1) return PROZENT_START;
  const quotient = Math.pow(PROZENT_ENDE / PROZENT_START, 1 / (anzahl - 1));
  return Math.round(PROZENT_START * Math.pow(quotient, rang) * 100) / 100;
}

function antwortenVon(frage) {
  const liste = frage.a.map((name, rang) => ({ name, prozent: prozentFuerRang(rang, frage.a.length) }));
  if (frage.syn) {
    for (const antwort of liste) {
      const alternativen = [];
      for (const [von, zu] of Object.entries(frage.syn)) {
        if (normalisiere(zu) === normalisiere(antwort.name)) alternativen.push(von);
      }
      if (alternativen.length) antwort.alt = alternativen;
    }
  }
  return liste;
}

function pruefeFragen() {
  const fehler = [];
  if (FRAGEN.length < 120) {
    fehler.push('Nur ' + FRAGEN.length + ' Fragen, mindestens 120 noetig');
  }
  const fragenTexte = new Set();
  let minAntworten = Infinity;
  let maxAntworten = 0;
  FRAGEN.forEach((frage, index) => {
    if (!frage.f || fragenTexte.has(frage.f)) {
      fehler.push('Frage ' + index + ': fehlender oder doppelter Fragetext');
    }
    fragenTexte.add(frage.f);
    if (!Array.isArray(frage.a) || frage.a.length < 22 || frage.a.length > 32) {
      fehler.push('Frage ' + index + ' ("' + frage.f + '"): ' + (frage.a ? frage.a.length : 0) + ' Antworten, 22 bis 32 noetig');
      return;
    }
    minAntworten = Math.min(minAntworten, frage.a.length);
    maxAntworten = Math.max(maxAntworten, frage.a.length);
    const eindeutig = new Set(frage.a.map(normalisiere));
    if (eindeutig.size !== frage.a.length) {
      fehler.push('Frage ' + index + ' ("' + frage.f + '"): doppelte Antworten');
    }
    let vorheriges = Infinity;
    frage.a.forEach((name, rang) => {
      const prozent = prozentFuerRang(rang, frage.a.length);
      if (!(prozent > 0) || prozent >= vorheriges) {
        fehler.push('Frage ' + index + ' ("' + frage.f + '"): ungueltiger Prozentwert bei "' + name + '"');
      }
      vorheriges = prozent;
    });
    if (frage.syn) {
      const antworten = new Set(frage.a.map(normalisiere));
      for (const [von, zu] of Object.entries(frage.syn)) {
        if (!antworten.has(normalisiere(zu))) {
          fehler.push('Frage ' + index + ' ("' + frage.f + '"): syn-Ziel "' + zu + '" fehlt in den Antworten');
        }
        if (antworten.has(normalisiere(von))) {
          fehler.push('Frage ' + index + ' ("' + frage.f + '"): syn-Quelle "' + von + '" ist selbst eine Antwort');
        }
      }
    }
  });
  if (fehler.length) {
    console.error('pruefeFragen: ' + fehler.length + ' Fehler');
    fehler.forEach((f) => console.error(' - ' + f));
    return false;
  }
  console.log('pruefeFragen: ok – ' + FRAGEN.length + ' Fragen, je ' + minAntworten + ' bis ' + maxAntworten + ' Antworten');
  return true;
}

/* ============================================================
   Browser-Teil
   ============================================================ */
if (typeof document !== 'undefined' && typeof window !== 'undefined') {

  const reduzierteBewegung = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  window.pruefeFragen = pruefeFragen;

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

  /* ---- Titel zeichnen (einfaerbig, pinker Balken darunter) ---- */
  function zeichneTitel() {
    const skala = 4;
    const breite = pixelTextBreite(SPIELNAME, skala);
    const { canvas, ctx } = ctxVon('titel', breite, 9 * skala);
    skaliereCanvas(canvas, breite, 9 * skala);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pixelText(ctx, SPIELNAME, 0, 0, skala, FARBEN.akzent);
    ctx.fillStyle = FARBEN.pink;
    ctx.fillRect(0, 8 * skala, breite, skala);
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
    const schweben = Math.sin(hintergrund.frameZaehler / 60) * 8;
    const py = Math.round((canvas.height * 0.16 - 6 * skala + schweben) / 4) * 4;
    const bild = hintergrund.frameZaehler % 160 < 15
      ? PIXI_BILDER.blinzeln[0]
      : PIXI_BILDER.schweben[Math.floor(hintergrund.frameZaehler / 40) % 2];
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

  /* ---- Spielseite: Ablauf, Timer, Eingabe ---- */
  const spiel = {
    modus: null,
    datum: null,
    runde: 1,
    fragen: [],
    index: 0,
    meter: 0,
    zeilen: [],
    verbleibend: TIMER_SEKUNDEN,
    timerId: null,
    fragenStart: null,
  };

  let elemente = null;

  function initSpielseite() {
    const params = new URLSearchParams(window.location.search);
    const modus = params.get('modus');
    if (modus !== 'daily' && modus !== 'infinite') {
      window.location.href = 'index.html';
      return;
    }
    spiel.modus = modus;
    spiel.datum = berlinDatum();

    elemente = {
      frage: document.getElementById('frage'),
      frageLabel: document.getElementById('frage-label'),
      frageBox: document.getElementById('frage-box'),
      eingabe: document.getElementById('eingabe'),
      eingabeLeiste: document.getElementById('eingabe-leiste'),
      status: document.getElementById('status'),
      timer: document.getElementById('timer'),
      fortschritt: document.getElementById('fortschritt'),
      messerZahl: document.getElementById('messer-zahl'),
      messerZone: document.getElementById('messer-zone'),
      welt: document.getElementById('welt'),
      ergebnis: document.getElementById('ergebnis'),
      dev: document.getElementById('dev'),
      hudTiefe: document.getElementById('hud-tiefe-wert'),
      hudPunkte: document.getElementById('hud-punkte-wert'),
      hudFragenLabel: document.getElementById('hud-fragen-label'),
      reveal: document.getElementById('reveal'),
      revealStufe: document.getElementById('reveal-stufe'),
      revealAntwort: document.getElementById('reveal-antwort'),
      revealPunkte: document.getElementById('reveal-punkte'),
      revealSpruch: document.getElementById('reveal-spruch'),
      btnWeiter: document.getElementById('btn-weiter'),
    };

    for (let i = 0; i < TIMER_SEKUNDEN; i++) {
      elemente.timer.appendChild(document.createElement('span'));
    }
    for (let i = 0; i < FRAGEN_PRO_RUNDE; i++) {
      elemente.fortschritt.appendChild(document.createElement('span'));
    }

    elemente.eingabe.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        pruefeEingabe();
      }
    });
    document.getElementById('btn-tauchen').addEventListener('click', pruefeEingabe);
    elemente.btnWeiter.addEventListener('click', () => {
      klang.klick();
      elemente.reveal.hidden = true;
      weiter();
    });

    if (params.get('dev') === '1') {
      initDevPanel();
    }

    initWelt(spiel.datum, modus);
    initTon();
    zeichneMesser(0);

    if (modus === 'daily') {
      const gespeichert = lese(KEY_DAILY + spiel.datum);
      if (gespeichert && typeof gespeichert.meter === 'number') {
        initWelt(spiel.datum, modus);
        initTon();
        zeichneMesser(gespeichert.meter);
        welt.pixiMeter = gespeichert.meter;
        zeigeErgebnis(gespeichert);
        return;
      }
      spiel.frageIndizes = frageIndizesFuerTag(spiel.datum);
      spiel.fragen = spiel.frageIndizes.map((i) => FRAGEN[i]);
    } else {
      spiel.runde = (lese(KEY_INFINITE + spiel.datum) || 0) + 1;
      if (spiel.runde > MAX_RUNDEN_INFINITE) {
        window.location.href = 'index.html';
        return;
      }
      spiel.frageIndizes = frageIndizesFuerRunde(spiel.datum, spiel.runde);
      spiel.fragen = spiel.frageIndizes.map((i) => FRAGEN[i]);
    }

    if (ladeLauf()) {
      elemente.fortschritt.className = '';
    }

    stelleFrage();
  }

  function stelleFrage() {
    const frage = spiel.fragen[spiel.index];
    const nummer = 'Frage ' + (spiel.index + 1) + ' von ' + FRAGEN_PRO_RUNDE;
    elemente.frageLabel.textContent = nummer;
    elemente.hudFragenLabel.textContent = nummer;
    elemente.frage.textContent = frage.f;
    elemente.eingabe.value = '';
    elemente.eingabe.classList.remove('fehler');
    zeigeStatus('');
    fall.antwortText = '';
    elemente.frageBox.hidden = false;
    elemente.frageBox.classList.remove('versinkt');
    elemente.frageBox.classList.add('rein');
    elemente.frageBox.addEventListener('animationend', () => {
      elemente.frageBox.classList.remove('rein');
    }, { once: true });
    elemente.eingabeLeiste.hidden = false;
    elemente.reveal.hidden = true;
    spiel.verbleibend = TIMER_SEKUNDEN;
    spiel.fragenStart = Date.now();
    aktualisiereTimer();
    aktualisiereFortschritt();
    elemente.eingabe.focus();
    clearInterval(spiel.timerId);
    spiel.timerId = setInterval(timerTick, 1000);
  }

  function timerTick() {
    spiel.verbleibend--;
    aktualisiereTimer();
    if (spiel.verbleibend <= 0) {
      clearInterval(spiel.timerId);
      spiel.timerId = null;
      zeitAbgelaufen();
    }
  }

  function aktualisiereTimer() {
    const bloecke = elemente.timer.children;
    for (let i = 0; i < bloecke.length; i++) {
      bloecke[i].className = i < spiel.verbleibend
        ? (spiel.verbleibend <= 5 ? 'warnung' : '')
        : 'leer';
    }
  }

  function aktualisiereFortschritt() {
    const punkte = elemente.fortschritt.children;
    for (let i = 0; i < punkte.length; i++) {
      punkte[i].className = i < spiel.index ? 'fertig' : (i === spiel.index ? 'aktiv' : '');
    }
  }

  function zeigeStatus(text, art) {
    elemente.status.hidden = !text;
    elemente.status.textContent = text;
    elemente.status.className = art || '';
  }

  function pruefeEingabe() {
    if (spiel.timerId === null) return;
    const frage = spiel.fragen[spiel.index];
    const treffer = findeTreffer(antwortenVon(frage), elemente.eingabe.value);
    if (!treffer) {
      elemente.eingabe.classList.add('fehler');
      zeigeStatus('Nicht erkannt', 'fehler');
      return;
    }
    clearInterval(spiel.timerId);
    spiel.timerId = null;
    elemente.eingabe.classList.remove('fehler');
    const stufe = stufeFuer(treffer.prozent);
    const stufeIndex = STUFEN.indexOf(stufe);
    const meterAlt = spiel.meter;
    const meterNeu = meterAlt + stufe.meter;
    spiel.zeilen.push({ antwort: treffer.name, stufe: stufe.name, meter: stufe.meter });
    zeigeStatus(stufe.name.toUpperCase() + ' +' + stufe.meter + ' m');
    /* Die komplette Antwortbox versinkt, dann zeigt der Reveal-Screen das Ergebnis. */
    fall.antwortText = treffer.name;
    elemente.frageBox.classList.remove('rein');
    elemente.frageBox.classList.add('versinkt');
    elemente.eingabeLeiste.hidden = true;
    nachAntwort(meterAlt, meterNeu, stufeIndex);
  }

  function zeitAbgelaufen() {
    spiel.zeilen.push(null);
    zeigeStatus('Nicht beantwortet', 'fehler');
    elemente.eingabe.classList.add('fehler');
    elemente.eingabeLeiste.hidden = true;
    elemente.frageBox.classList.add('versinkt');
    klang.timeout();
    nachAntwort(spiel.meter, spiel.meter, -1);
  }

  /* Uebergang an die Welt (Fallanimation), danach Reveal-Screen. */
  function nachAntwort(meterAlt, meterNeu, stufeIndex) {
    spiel.meter = meterNeu;
    zeichneMesser(spiel.meter);
    if (stufeIndex < 0) {
      zeigeReveal(-1);
      return;
    }
    weltFaelle(meterAlt, meterNeu, stufeIndex, () => zeigeReveal(stufeIndex));
  }

  /* ---- Reveal-Screen zwischen den Fragen (wie Krillion) ---- */
  function zeigeReveal(stufeIndex) {
    const stufe = stufeIndex >= 0 ? STUFEN[stufeIndex] : null;
    elemente.revealStufe.textContent = stufe ? stufe.name.toUpperCase() : 'NICHT BEANTWORTET';
    elemente.revealStufe.classList.toggle('drittel', stufeIndex >= 2);
    const letzteZeile = spiel.zeilen[spiel.zeilen.length - 1];
    elemente.revealAntwort.textContent = letzteZeile
      ? '\u201E' + letzteZeile.antwort + '\u201C'
      : '\u2014';
    elemente.revealPunkte.textContent = stufe
      ? '+' + stufe.punkte + ' PUNKTE · sinkt ' + stufe.meter + ' m'
      : '+0 PUNKTE · sinkt 0 m';
    elemente.revealSpruch.textContent = stufe
      ? REVEAL_SPRUECHE[stufeIndex]
      : 'Die Tiefe wartet — nächste Mal eintippen!';
    elemente.reveal.hidden = false;
    elemente.frageBox.hidden = true;
    elemente.btnWeiter.focus();
  }

  function weiter() {
    elemente.reveal.hidden = true;
    elemente.frageBox.classList.remove('versinkt');
    spiel.index++;
    aktualisiereFortschritt();
    if (spiel.index >= FRAGEN_PRO_RUNDE) {
      zeigeErgebnis();
    } else {
      speichereLauf();
      stelleFrage();
    }
  }

  /* ---- Tiefenmesser und HUD ---- */
  function zeichneMesser(meter) {
    const zahl = String(meter);
    const skala = 2;
    const breite = Math.max(pixelTextBreite(zahl, skala), 8 * skala);
    const { canvas, ctx } = ctxVon('messer-zahl', breite, 7 * skala);
    skaliereCanvas(canvas, breite, 7 * skala);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pixelText(ctx, zahl, 0, 0, skala, FARBEN.text);
    elemente.messerZone.textContent = zoneFuerMeter(meter).name;
    elemente.hudTiefe.textContent = meter + 'm';
    elemente.hudPunkte.textContent = String(Math.round(meter / PUNKTE_PRO_METER));
  }

  function zeigeErgebnis(vorhanden) {
    const zeilen = vorhanden ? vorhanden.zeilen : spiel.zeilen;
    const meter = vorhanden ? vorhanden.meter : spiel.meter;
    const zone = zoneFuerMeter(meter);

    if (!vorhanden) {
      if (spiel.modus === 'daily') {
        schreibe(KEY_DAILY + spiel.datum, { meter, zeilen });
      } else {
        schreibe(KEY_INFINITE + spiel.datum, spiel.runde);
      }
      loesche(KEY_LAUF);
    }

    elemente.frageBox.hidden = true;
    elemente.eingabeLeiste.hidden = true;
    elemente.status.hidden = true;
    elemente.reveal.hidden = true;
    elemente.ergebnis.hidden = false;
    elemente.hudFragenLabel.textContent = 'Ergebnis';

    const zahl = String(meter);
    const skala = 6;
    const breite = Math.max(pixelTextBreite(zahl, skala), 8 * skala);
    const ergebnisCanvas = ctxVon('ergebnis-meter', breite, 7 * skala);
    skaliereCanvas(ergebnisCanvas.canvas, breite, 7 * skala);
    ergebnisCanvas.ctx.clearRect(0, 0, breite, 7 * skala);
    pixelText(ergebnisCanvas.ctx, zahl, 0, 0, skala, FARBEN.text);

    elemente.messerZone.textContent = zone.name;
    document.getElementById('ergebnis-zone').textContent = zone.name;

    const liste = document.getElementById('ergebnis-zeilen');
    liste.innerHTML = '';
    for (const zeile of zeilen) {
      const punkt = document.createElement('li');
      if (zeile) {
        punkt.textContent = zeile.antwort + ' · ' + zeile.stufe + ' · +' + zeile.meter + ' m';
      } else {
        punkt.textContent = 'Nicht beantwortet · Nicht beantwortet · +0 m';
      }
      liste.appendChild(punkt);
    }

    const btnStart = document.getElementById('btn-start');
    btnStart.replaceWith(btnStart.cloneNode(true));
    document.getElementById('btn-start').addEventListener('click', () => {
      window.location.href = 'index.html';
    });

    const btnNaechste = document.getElementById('btn-naechste');
    if (spiel.modus === 'infinite' && !vorhanden && spiel.runde < MAX_RUNDEN_INFINITE) {
      btnNaechste.hidden = false;
      btnNaechste.replaceWith(btnNaechste.cloneNode(true));
      document.getElementById('btn-naechste').addEventListener('click', () => {
        window.location.href = 'daily-dive.html?modus=infinite';
      });
    } else {
      btnNaechste.hidden = true;
    }
  }

  /* ---- Fortsetzen nach Neuladen ---- */
  function speichereLauf() {
    schreibe(KEY_LAUF, {
      modus: spiel.modus,
      datum: spiel.datum,
      runde: spiel.runde,
      index: spiel.index,
      meter: spiel.meter,
      zeilen: spiel.zeilen,
      frageIndizes: spiel.frageIndizes,
    });
  }

  function ladeLauf() {
    const lauf = lese(KEY_LAUF);
    if (!lauf || lauf.datum !== spiel.datum) return false;
    if (lauf.modus !== spiel.modus) return false;
    if (lauf.modus === 'infinite' && lauf.runde !== spiel.runde) return false;
    if (!Array.isArray(lauf.frageIndizes) || lauf.index >= FRAGEN_PRO_RUNDE) return false;
    spiel.runde = lauf.runde;
    spiel.frageIndizes = lauf.frageIndizes;
    spiel.fragen = lauf.frageIndizes.map((i) => FRAGEN[i]);
    spiel.index = lauf.index;
    spiel.meter = lauf.meter || 0;
    spiel.zeilen = lauf.zeilen || [];
    return true;
  }

  /* ---- Welt: Schacht von 0 bis 840 m, Zonen, Bewohner, Pixi ---- */
  const ZONENGRENZEN = ZONEN.slice(1).map((z) => z.ab);

  const welt = {
    canvas: null,
    ctx: null,
    kameraMeter: 0,
    pixiMeter: 0,
    pixiBild: PIXI_BILDER.schweben[0],
    frameZaehler: 0,
    letzterFrame: 0,
    blasen: [],
    bewohner: [],
    fernDeko: [],
    mittelDeko: [],
    laeuft: false,
  };

  function initWelt(datum, modus) {
    welt.canvas = elemente.welt;
    const passeAn = () => {
      welt.canvas.width = window.innerWidth;
      welt.canvas.height = window.innerHeight;
      welt.ctx = welt.canvas.getContext('2d');
      welt.ctx.imageSmoothingEnabled = false;
    };
    passeAn();
    window.addEventListener('resize', passeAn);

    const rand = zufallAus(hashString(datum + '|' + modus + '|welt'));
    let meter = 20;
    const arten = Object.keys(BEWOHNER);
    while (meter < 900) {
      welt.bewohner.push({
        meter,
        art: arten[Math.floor(rand() * arten.length)],
        xFaktor: 0.08 + rand() * 0.84,
        richtung: rand() < 0.5 ? -1 : 1,
      });
      meter += 20 + Math.floor(rand() * 21);
    }
    for (let i = 0; i < 220; i++) {
      welt.fernDeko.push({ x: rand(), y: rand() * 4200 });
      welt.mittelDeko.push({ x: rand(), y: rand() * 4200 });
    }
    for (let i = 0; i < 10; i++) {
      welt.blasen.push({
        x: rand(),
        y: rand(),
        groesse: 2 + Math.floor(rand() * 3) * 2,
        tempo: 0.2 + rand() * 0.4,
      });
    }
    welt.laeuft = true;
    window.requestAnimationFrame(weltLoop);
  }

  function runde4(wert) {
    return Math.round(wert / 4) * 4;
  }

  function zeichneWelt() {
    const ctx = welt.ctx;
    const b = welt.canvas.width;
    const h = welt.canvas.height;
    const kameraPx = welt.kameraMeter * PIXEL_PRO_METER;

    const zone = zoneFuerMeter(welt.kameraMeter);
    ctx.fillStyle = zone.wasser;
    ctx.fillRect(0, 0, b, h);

    zeichneEbene(ctx, welt.fernDeko, 0.25, kameraPx, b, h, 'rgba(232,244,248,0.10)');
    zeichneEbene(ctx, welt.mittelDeko, 0.6, kameraPx, b, h, 'rgba(232,244,248,0.18)');

    for (const grenze of ZONENGRENZEN) {
      const y = runde4(grenze * PIXEL_PRO_METER - kameraPx + h / 2 - 24);
      if (y >= -32 && y <= h + 32) {
        zeichneZonenlinie(ctx, y, b, grenze);
      }
    }

    zeichneRandZeilen(ctx, kameraPx, b, h);

    for (const bewohner of welt.bewohner) {
      const y = runde4(bewohner.meter * PIXEL_PRO_METER - kameraPx + h / 2 - 24);
      if (y >= -32 && y <= h + 32) {
        zeichneBewohner(ctx, bewohner, runde4(bewohner.xFaktor * b), y);
      }
    }

    for (const blase of welt.blasen) {
      blase.y -= blase.tempo;
      if (blase.y < -0.02) blase.y = 1.02;
      ctx.fillStyle = FARBEN.text;
      ctx.globalAlpha = 0.25;
      ctx.fillRect(runde4(blase.x * b), runde4(blase.y * h), blase.groesse, blase.groesse);
      ctx.globalAlpha = 1;
    }

    const pixiSkala = 4;
    const pixiX = runde4(b / 2 - 6 * pixiSkala);
    const pixiY = runde4(h / 2 - 12 * pixiSkala + (welt.laeuft ? Math.sin(welt.frameZaehler / 40) * 4 : 0));
    zeichneSprite(ctx, welt.pixiBild, PIXI_FARBE, pixiX, pixiY, pixiSkala);
  }

  function zeichneEbene(ctx, deko, faktor, kameraPx, b, h, farbe) {
    ctx.fillStyle = farbe;
    for (const punkt of deko) {
      const weltY = punkt.y * PIXEL_PRO_METER * faktor;
      const y = runde4(weltY - kameraPx * faktor + h / 2);
      if (y >= -8 && y <= h + 8) {
        ctx.fillRect(runde4(punkt.x * b), y, 4, 4);
      }
    }
  }

  function zeichneZonenlinie(ctx, y, b, grenze) {
    ctx.fillStyle = FARBEN.akzent;
    for (let x = 0; x < b; x += 8) {
      ctx.fillRect(x, y, 4, 4);
    }
    const oberzone = ZONEN.find((z) => z.bis === grenze - 1);
    if (oberzone) {
      pixelText(ctx, oberzone.name, 16, y + 8, 1, FARBEN.akzent);
    }
  }

  /* Referenzzeilen am Rand: Stufenlinien mit Punktwerten + deutsche Funfacts. */
  function zeichneRandZeilen(ctx, kameraPx, b, h) {
    for (const linie of STUFENLINIEN) {
      const y = runde4(linie.meter * PIXEL_PRO_METER - kameraPx + h / 2 - 24);
      if (y < -16 || y > h + 16) continue;
      const breite = pixelTextBreite(linie.label, 1);
      const endeX = b - breite - 24;
      ctx.fillStyle = linie.farbe;
      ctx.globalAlpha = 0.5;
      for (let x = 16; x < endeX; x += 8) {
        ctx.fillRect(x, y, 4, 2);
      }
      ctx.globalAlpha = 1;
      pixelText(ctx, linie.label, endeX + 8, y - 5, 1, linie.farbe);
    }
    ctx.fillStyle = FARBEN.text;
    for (const spruch of RAND_SPRUECHE) {
      const y = runde4(spruch.meter * PIXEL_PRO_METER - kameraPx + h / 2 - 24);
      if (y < -16 || y > h + 16) continue;
      const breite = pixelTextBreite(spruch.text, 1);
      ctx.globalAlpha = 0.45;
      ctx.fillRect(b - breite - 40, y + 2, 16, 2);
      pixelText(ctx, spruch.text, b - breite - 16, y - 5, 1, FARBEN.text);
      ctx.globalAlpha = 1;
    }
  }

  function zeichneBewohner(ctx, bewohner, x, y) {
    const eintrag = BEWOHNER[bewohner.art];
    const breite = eintrag.raster[0].length;
    zeichneSprite(ctx, eintrag.raster, { 1: eintrag.farbe }, x, y, 4);
    return breite;
  }

  /* ---- Fallanimation (Herzstück) ---- */
  const GESCHWINDIGKEITSLINIEN_STUFE = [0, 0, 2, 4, 8];
  const WACKELN_STUFE = [0, 0, 1, 3, 5];
  const STAUB_STUFE = [6, 8, 12, 18, 24];
  const RINGE_STUFE = [0, 1, 2, 2, 3];
  const NACHSCHIEBEN_PX = 8;

  const fall = {
    aktiv: false,
    meterAlt: 0,
    meterDiff: 0,
    stufe: 0,
    start: 0,
    dauer: 0,
    phase: 'fall',
    phaseStart: 0,
    fertig: null,
    pixiPx: 0,
    kameraPx: 0,
    letzterZonenIndex: 0,
    letzterTick: -1,
    linien: [],
    blasen: [],
    staub: [],
    funkten: [],
    ringe: [],
    schockwelle: 0,
    wackelFrames: 0,
    blitzFrames: 0,
    letzterBlitz: 0,
    text: null,
    textBis: 0,
    zonenBlitz: null,
    zonenBlitzBis: 0,
    antwortText: '',
  };

  /* ---- Klang (Web Audio, square/triangle, Lautstärke 0,15) ---- */
  const klang = (() => {
    let audioCtx = null;
    let an = lese(KEY_TON) !== false;

    function sicherstelle() {
      if (!an) return false;
      if (!audioCtx) {
        try {
          const Konstruktor = window.AudioContext || window.webkitAudioContext;
          audioCtx = Konstruktor ? new Konstruktor() : null;
        } catch (e) {
          audioCtx = null;
        }
      }
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      return audioCtx !== null;
    }

    function ton(frequenz, dauerS, typ, lautstaerke, zielFrequenz) {
      if (!sicherstelle()) return;
      try {
        const oszillator = audioCtx.createOscillator();
        const verstaerker = audioCtx.createGain();
        oszillator.type = typ || 'square';
        oszillator.frequency.setValueAtTime(frequenz, audioCtx.currentTime);
        if (zielFrequenz) {
          oszillator.frequency.exponentialRampToValueAtTime(zielFrequenz, audioCtx.currentTime + dauerS);
        }
        verstaerker.gain.setValueAtTime(lautstaerke || 0.15, audioCtx.currentTime);
        verstaerker.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dauerS);
        oszillator.connect(verstaerker);
        verstaerker.connect(audioCtx.destination);
        oszillator.start();
        oszillator.stop(audioCtx.currentTime + dauerS);
      } catch (e) {
        /* Ton ist optional */
      }
    }

    function fanfare() {
      const folge = [330, 415, 494, 660, 830, 990];
      folge.forEach((f, i) => {
        window.setTimeout(() => ton(f, 0.14, 'triangle'), i * 110);
      });
    }

    return {
      klick: () => ton(880, 0.03, 'square', 0.08),
      tick: () => ton(1400, 0.02, 'square', 0.08),
      zone: () => ton(520, 0.15, 'triangle', 0.12, 300),
      fallTone: (stufe, dauerMs) => ton(500 + stufe * 100, dauerMs / 1000, 'triangle', 0.12, 110),
      landung: (stufe) => {
        ton(90, 0.12, 'square', 0.15);
        if (stufe === 4) fanfare();
      },
      timeout: () => ton(160, 0.2, 'square', 0.1, 90),
      get an() { return an; },
      umschalten() {
        an = !an;
        schreibe(KEY_TON, an);
        return an;
      },
    };
  })();

  const TON_SYMBOL_AN = [
    '....1.....',
    '...11..2..',
    '.1111.2...',
    '.1111.2.2.',
    '.1111.2.2.',
    '.1111.2...',
    '...11..2..',
    '....1.....',
  ];

  const TON_SYMBOL_AUS = [
    '....1.....',
    '...11.....',
    '.1111.3.3.',
    '.1111..3..',
    '.1111..3..',
    '.1111.3.3.',
    '...11.....',
    '....1.....',
  ];

  function zeichneTonSymbol() {
    const { canvas, ctx } = ctxVon('ton-symbol', 10, 8);
    skaliereCanvas(canvas, 20, 16);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    zeichneSprite(ctx, klang.an ? TON_SYMBOL_AN : TON_SYMBOL_AUS, {
      1: FARBEN.text,
      2: FARBEN.akzent,
      3: FARBEN.fehler,
    }, 0, 0, 2);
  }

  function initTon() {
    zeichneTonSymbol();
    const knopf = document.getElementById('ton');
    knopf.classList.toggle('aus', !klang.an);
    knopf.addEventListener('click', () => {
      const an = klang.umschalten();
      knopf.classList.toggle('aus', !an);
      zeichneTonSymbol();
      if (an) klang.klick();
    });
    elemente.eingabe.addEventListener('input', () => {
      klang.klick();
    });
  }

  function weltFaelle(meterAlt, meterNeu, stufeIndex, fertig) {
    if (reduzierteBewegung) {
      welt.pixiMeter = meterNeu;
      welt.kameraMeter = meterNeu;
      if (elemente) zeichneMesser(meterNeu);
      if (fertig) fertig();
      return;
    }
    starteFall(meterAlt, meterNeu, stufeIndex, fertig);
  }

  function starteFall(meterAlt, meterNeu, stufeIndex, fertig) {
    fall.aktiv = true;
    fall.meterAlt = meterAlt;
    fall.meterDiff = meterNeu - meterAlt;
    fall.stufe = stufeIndex;
    fall.dauer = dauerFuerMeter(meterNeu - meterAlt);
    fall.fertig = fertig;
    fall.phase = stufeIndex === 4 ? 'anlauf' : 'fall';
    fall.phaseStart = performance.now();
    fall.start = fall.phaseStart;
    fall.pixiPx = meterAlt * PIXEL_PRO_METER;
    fall.kameraPx = fall.pixiPx;
    fall.letzterZonenIndex = ZONEN.indexOf(zoneFuerMeter(meterAlt));
    fall.letzterTick = Math.floor(meterAlt / 10) * 10;
    fall.linien = [];
    fall.blasen = welt.blasen.map((bl) => ({ x: bl.x, y: bl.y, groesse: bl.groesse }));
    fall.staub = [];
    fall.funkten = [];
    fall.ringe = [];
    fall.schockwelle = 0;
    fall.wackelFrames = 0;
    fall.blitzFrames = 0;
    fall.text = null;
    fall.zonenBlitz = null;
    welt.laeuft = true;
  }

  function fallFortschritt(t) {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    if (t < 0.25) {
      const u = t / 0.25;
      return u * u * 0.25;
    }
    if (t < 0.8) {
      return 0.25 + (t - 0.25);
    }
    const u = (t - 0.8) / 0.2;
    return 0.8 + (1 - (1 - u) * (1 - u)) * 0.2;
  }

  function fallSchritt(jetzt) {
    const h = welt.canvas.height;

    if (fall.phase === 'anlauf') {
      if (jetzt - fall.phaseStart >= 400) {
        fall.phase = 'fall';
        fall.start = jetzt;
        klang.fallTone(fall.stufe, fall.dauer);
      }
      zeichneFallSzene(jetzt, 0);
      return;
    }

    if (fall.phase === 'fall') {
      const t = Math.min(1, (jetzt - fall.start) / fall.dauer);
      const p = fallFortschritt(t);
      const meterJetzt = fall.meterAlt + p * fall.meterDiff;
      fall.pixiPx = runde4(meterJetzt * PIXEL_PRO_METER);

      const zielKamera = fall.stufe === 3 ? fall.pixiPx + 40 : fall.pixiPx;
      const lag = fall.stufe === 3 ? 0.12 : 1;
      fall.kameraPx = runde4(fall.kameraPx + (zielKamera - fall.kameraPx) * lag);

      const tempo = ((fall.meterDiff * PIXEL_PRO_METER) / (fall.dauer / FRAME_MS)) * p + 4;
      aktualisiereFallEffekte(h, tempo, jetzt);

      pruefeZonenwechsel(meterJetzt, jetzt);
      pruefeTiefenTick(meterJetzt);

      if (t >= 1) {
        fall.phase = 'nachschieben';
        fall.phaseStart = jetzt;
      }
      zeichneFallSzene(jetzt, 0);
      return;
    }

    if (fall.phase === 'nachschieben') {
      const schritt = Math.floor((jetzt - fall.phaseStart) / FRAME_MS);
      const extra = schritt < 2 ? NACHSCHIEBEN_PX : 0;
      fall.pixiPx = runde4((fall.meterAlt + fall.meterDiff) * PIXEL_PRO_METER + extra);
      aktualisiereFallEffekte(h, 4, jetzt);
      if (schritt >= 3) {
        fall.phase = 'landung';
        fall.phaseStart = jetzt;
        starteLandung(jetzt);
      }
      zeichneFallSzene(jetzt, 0);
      return;
    }

    if (fall.phase === 'landung') {
      const verstrichen = jetzt - fall.phaseStart;
      aktualisiereLandungsEffekte(verstrichen);
      const wackelIndex = Math.floor(verstrichen / FRAME_MS);
      if (fall.wackelFrames > 0 && wackelIndex !== fall.letztesWackeln) {
        fall.letztesWackeln = wackelIndex;
        fall.wackelFrames--;
      }
      zeichneFallSzene(jetzt, fall.wackelFrames > 0 ? (fall.wackelFrames % 2 === 0 ? 4 : -4) : 0);
      const fertigIn = 900;
      if (verstrichen >= fertigIn) {
        fall.aktiv = false;
        welt.pixiMeter = fall.meterAlt + fall.meterDiff;
        welt.kameraMeter = welt.pixiMeter;
        const fertig = fall.fertig;
        fall.fertig = null;
        if (fertig) fertig();
      }
    }
  }

  function aktualisiereFallEffekte(h, tempo, jetzt) {
    const zielLinien = GESCHWINDIGKEITSLINIEN_STUFE[fall.stufe];
    while (fall.linien.length < zielLinien) {
      fall.linien.push({ x: Math.random(), y: h + 8 });
    }
    while (fall.linien.length > zielLinien) fall.linien.pop();
    for (const linie of fall.linien) {
      linie.y -= tempo * 1.2 + 12;
      if (linie.y < -16) {
        linie.y = h + Math.random() * 24;
        linie.x = Math.random();
      }
    }

    for (const blase of fall.blasen) {
      blase.y -= (blase.tempo * 0.02 + (tempo / h) * 0.8);
      if (blase.y < -0.02) {
        blase.y = 1.02;
        blase.x = Math.random();
      }
    }
  }

  function pruefeZonenwechsel(meterJetzt, jetzt) {
    const index = ZONEN.indexOf(zoneFuerMeter(meterJetzt));
    if (index !== fall.letzterZonenIndex) {
      fall.letzterZonenIndex = index;
      fall.zonenBlitz = ZONEN[index].name;
      fall.zonenBlitzBis = jetzt + 600;
      klang.zone();
    }
  }

  function pruefeTiefenTick(meterJetzt) {
    const zehner = Math.floor(meterJetzt / 10) * 10;
    if (zehner > fall.letzterTick) {
      fall.letzterTick = zehner;
      zeichneMesser(Math.min(zehner, fall.meterAlt + fall.meterDiff));
      klang.tick();
    }
  }

  function starteLandung(jetzt) {
    const stufe = fall.stufe;
    fall.wackelFrames = WACKELN_STUFE[stufe];
    fall.letztesWackeln = -1;
    const anzahl = STAUB_STUFE[stufe];
    if (stufe === 0) {
      fall.blasen.push({ x: 0.5 + (Math.random() - 0.5) * 0.2, y: 0.7, groesse: 4, tempo: 0.6 });
    }
    const b = welt.canvas.width;
    for (let i = 0; i < anzahl; i++) {
      fall.staub.push({
        x: b / 2 + (Math.random() - 0.5) * 96,
        y: welt.canvas.height / 2 + 24 + Math.random() * 16,
        vx: (Math.random() - 0.5) * 3,
        vy: -Math.random() * 2,
      });
    }
    for (let i = 0; i < RINGE_STUFE[stufe]; i++) {
      fall.ringe.push({ start: i * 120, groesse: 0 });
    }
    if (stufe === 4) {
      fall.schockwelle = 1;
      for (let i = 0; i < 48; i++) {
        fall.funkten.push({
          x: b / 2,
          y: welt.canvas.height / 2,
          vx: Math.cos((i / 48) * Math.PI * 2) * (2 + Math.random() * 3),
          vy: Math.sin((i / 48) * Math.PI * 2) * (2 + Math.random() * 3),
        });
      }
    }
    if ((stufe === 3 || stufe === 4) && jetzt - fall.letzterBlitz > 1000) {
      fall.blitzFrames = 1;
      fall.letzterBlitz = jetzt;
    }
    const namen = ['GEWOEHNLICH', 'UNGEWOEHNLICH', 'SELTEN', 'SEHR SELTEN', 'EINMALIG'];
    const meter = STUFEN[stufe].meter;
    fall.text = namen[stufe] + ' +' + meter + ' m';
    fall.textBis = jetzt + 900;
    welt.pixiBild = PIXI_BILDER.blinzeln[0];
    klang.landung(stufe);
  }

  function aktualisiereLandungsEffekte(verstrichen) {
    for (const staubkorn of fall.staub) {
      staubkorn.x += staubkorn.vx;
      staubkorn.y += staubkorn.vy;
      staubkorn.vy += 0.2;
    }
    for (const funke of fall.funkten) {
      funke.x += funke.vx;
      funke.y += funke.vy;
      funke.vy += 0.15;
    }
    for (const ring of fall.ringe) {
      if (verstrichen >= ring.start) ring.groesse += 4;
    }
    if (fall.schockwelle > 0) {
      fall.schockwelle = 1 + Math.floor(verstrichen / (900 / 8));
      if (fall.schockwelle > 9) fall.schockwelle = 0;
    }
  }

  function zeichneFallSzene(jetzt, wackelOffset) {
    const ctx = welt.ctx;
    const b = welt.canvas.width;
    const h = welt.canvas.height;
    ctx.save();
    if (wackelOffset) {
      ctx.translate(wackelOffset, wackelOffset * 0.5);
    }

    const zone = zoneFuerMeter((fall.kameraPx) / PIXEL_PRO_METER);
    ctx.fillStyle = zone.wasser;
    ctx.fillRect(-8, -8, b + 16, h + 16);

    if (fall.phase === 'anlauf') {
      const u = Math.min(1, (jetzt - fall.phaseStart) / 400);
      ctx.fillStyle = 'rgba(3,10,18,' + (0.6 * u).toFixed(3) + ')';
      ctx.fillRect(0, 0, b, h);
      ctx.restore();
      return;
    }

    zeichneEbene(ctx, welt.fernDeko, 0.25, fall.kameraPx, b, h, 'rgba(232,244,248,0.10)');
    zeichneEbene(ctx, welt.mittelDeko, 0.6, fall.kameraPx, b, h, 'rgba(232,244,248,0.18)');

    for (const grenze of ZONENGRENZEN) {
      const y = runde4(grenze * PIXEL_PRO_METER - fall.kameraPx + h / 2 - 24);
      if (y >= -32 && y <= h + 32) {
        zeichneZonenlinie(ctx, y, b, grenze);
      }
    }

    zeichneRandZeilen(ctx, fall.kameraPx, b, h);

    for (const bewohner of welt.bewohner) {
      const y = runde4(bewohner.meter * PIXEL_PRO_METER - fall.kameraPx + h / 2 - 24);
      if (y >= -32 && y <= h + 32) {
        zeichneBewohner(ctx, bewohner, runde4(bewohner.xFaktor * b), y);
      }
    }

    ctx.fillStyle = FARBEN.text;
    ctx.globalAlpha = 0.5;
    for (const linie of fall.linien) {
      ctx.fillRect(runde4(linie.x * b), runde4(linie.y), 2, 8);
    }
    ctx.globalAlpha = 1;

    for (const blase of fall.blasen) {
      ctx.fillStyle = FARBEN.text;
      ctx.globalAlpha = 0.3;
      ctx.fillRect(runde4(blase.x * b), runde4(blase.y * h), blase.groesse, blase.groesse);
      ctx.globalAlpha = 1;
    }

    const pixiSkala = 4;
    const pixiX = runde4(b / 2 - 6 * pixiSkala);
    const pixiY = runde4(fall.pixiPx - fall.kameraPx + h / 2 - 24);
    let bild = PIXI_BILDER.fall[Math.floor(jetzt / 90) % 3];
    if (fall.phase === 'landung') {
      bild = PIXI_BILDER.blinzeln[0];
    }
    zeichneSprite(ctx, bild, PIXI_FARBE, pixiX, pixiY, pixiSkala);

    /* Die Antwortbox sinkt mit Pixi durch den Schacht (wie Krillion). */
    if (fall.antwortText && fall.phase !== 'anlauf') {
      const textSkala = 2;
      const boxText = fall.antwortText.toUpperCase();
      const innen = pixelTextBreite(boxText, textSkala);
      const boxBreite = innen + 16;
      const boxHoehe = 8 * textSkala + 12;
      const boxX = runde4(b / 2 - boxBreite / 2);
      const boxY = runde4(pixiY + 12 * pixiSkala);
      ctx.fillStyle = 'rgba(3,10,18,0.92)';
      ctx.fillRect(boxX, boxY, boxBreite, boxHoehe);
      ctx.fillStyle = FARBEN.akzent;
      ctx.fillRect(boxX, boxY, boxBreite, 4);
      ctx.fillRect(boxX, boxY + boxHoehe - 4, boxBreite, 4);
      ctx.fillRect(boxX, boxY, 4, boxHoehe);
      ctx.fillRect(boxX + boxBreite - 4, boxY, 4, boxHoehe);
      pixelText(ctx, boxText, boxX + 8, boxY + 4, textSkala, FARBEN.akzent);
    }

    for (const staubkorn of fall.staub) {
      ctx.fillStyle = FARBEN.text;
      ctx.fillRect(runde4(staubkorn.x), runde4(staubkorn.y), 4, 4);
    }

    for (const ring of fall.ringe) {
      if (ring.groesse > 0) {
        zeichneRing(ctx, b / 2, h / 2, ring.groesse, FARBEN.akzent);
      }
    }

    if (fall.schockwelle > 0 && fall.schockwelle <= 8) {
      const groesse = fall.schockwelle * 16;
      zeichneRing(ctx, b / 2, h / 2, groesse, FARBEN.akzent, 8);
    }

    for (const funke of fall.funkten) {
      ctx.fillStyle = FARBEN.akzent;
      ctx.fillRect(runde4(funke.x), runde4(funke.y), 4, 4);
    }

    if (fall.zonenBlitz && jetzt < fall.zonenBlitzBis) {
      pixelText(ctx, fall.zonenBlitz, 12, h / 2 - 40, 2, FARBEN.akzent);
    } else {
      fall.zonenBlitz = null;
    }

    if (fall.text && jetzt < fall.textBis) {
      const breite = pixelTextBreite(fall.text, 2);
      pixelText(ctx, fall.text, Math.max(4, (b - breite) / 2), 16, 2, FARBEN.akzent);
    }

    if (fall.blitzFrames > 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillRect(0, 0, b, h);
      fall.blitzFrames = 0;
    }

    ctx.restore();
  }

  function zeichneRing(ctx, x, y, groesse, farbe, blockGroesse) {
    const bs = blockGroesse || 4;
    const halb = groesse;
    ctx.fillStyle = farbe;
    for (let dx = -halb; dx <= halb; dx += bs * 2) {
      ctx.fillRect(runde4(x + dx), runde4(y - halb), bs, bs);
      ctx.fillRect(runde4(x + dx), runde4(y + halb), bs, bs);
    }
    for (let dy = -halb; dy <= halb; dy += bs * 2) {
      ctx.fillRect(runde4(x - halb), runde4(y + dy), bs, bs);
      ctx.fillRect(runde4(x + halb), runde4(y + dy), bs, bs);
    }
  }

  function weltLoop(zeit) {
    if (!welt.laeuft) return;
    if (zeit - welt.letzterFrame >= FRAME_MS) {
      welt.letzterFrame = zeit;
      welt.frameZaehler++;
      if (fall.aktiv) {
        fallSchritt(zeit);
      } else {
        welt.kameraMeter = welt.pixiMeter;
        welt.pixiBild = welt.frameZaehler % 240 < 15
          ? PIXI_BILDER.blinzeln[0]
          : PIXI_BILDER.schweben[Math.floor(welt.frameZaehler / 60) % 2];
        zeichneWelt();
      }
    }
    window.requestAnimationFrame(weltLoop);
  }

  function initDevPanel() {
    elemente.dev.hidden = false;
    const aktionen = [
      ['Stufe 1 auslösen', () => testFall(0)],
      ['Stufe 2 auslösen', () => testFall(1)],
      ['Stufe 3 auslösen', () => testFall(2)],
      ['Stufe 4 auslösen', () => testFall(3)],
      ['Stufe 5 auslösen', () => testFall(4)],
      ['Zonen durchfallen', () => {
        const ziel = Math.max(840, spiel.meter) + (spiel.meter >= 840 ? 120 : 0);
        if (typeof weltFaelle === 'function') {
          weltFaelle(spiel.meter, ziel, 4, () => zeichneMesser(ziel));
        }
      }],
    ];
    for (const [text, aktion] of aktionen) {
      const knopf = document.createElement('button');
      knopf.type = 'button';
      knopf.textContent = text;
      knopf.addEventListener('click', () => {
        elemente.eingabe.blur();
        aktion();
      });
      elemente.dev.appendChild(knopf);
    }
  }

  function testFall(stufeIndex) {
    const stufe = STUFEN[stufeIndex];
    const meterAlt = spiel.meter;
    const meterNeu = meterAlt + stufe.meter;
    fall.antwortText = 'Testantwort';
    if (typeof weltFaelle === 'function') {
      weltFaelle(meterAlt, meterNeu, stufeIndex, () => zeichneMesser(meterNeu));
    } else {
      zeichneMesser(meterNeu);
    }
  }

  /* ---- Start: je nach Seite initialisieren ---- */
  if (document.getElementById('titel')) {
    initStartseite();
  } else if (document.getElementById('ui')) {
    initSpielseite();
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
    hashString,
    zufallAus,
    mische,
    fragenFuerTag,
    fragenFuerRunde,
    normalisiere,
    levenshtein,
    tolerierteDistanz,
    findeTreffer,
    stufeFuer,
    punkteZuMeter,
    dauerFuerMeter,
    fallstreckePx,
    zoneFuerMeter,
    prozentFuerRang,
    antwortenVon,
    pruefeFragen,
    FRAGEN,
  };
}
