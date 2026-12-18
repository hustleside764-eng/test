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

/* ---- Fragenpool (mindestens 120 Fragen, je 45 bis 65 Antworten, optional syn-Synonyme) ---- */
const FRAGEN = [
  { f: 'Was isst du gern zum Frühstück?', a: ['Brötchen', 'Brot', 'Butterbrot', 'Belegtes Brot', 'Käsebrot', 'Müsli', 'Haferflocken', 'Käse', 'Butter', 'Frischkäse', 'Gouda', 'Camembert', 'Hüttenkäse', 'Marmelade', 'Nutella', 'Gekochtes Ei', 'Rührei', 'Spiegelei', 'Omelett', 'Bauernfrühstück', 'Honig', 'Wurst', 'Leberwurst', 'Teewurst', 'Fleischwurst', 'Salami', 'Mett', 'Cornflakes', 'Granola', 'Toast', 'Knäckebrot', 'Cracker', 'Joghurt', 'Skyr', 'Kefir', 'Smoothie', 'Obst', 'Apfel', 'Trauben', 'Birne', 'Banane', 'Croissant', 'Bagel', 'Waffeln', 'Pfannkuchen', 'Kaiserschmarrn', 'Crêpe', 'Porridge', 'Aufschnitt', 'Tomate', 'Gurke', 'Paprika', 'Avocado', 'Radieschen', 'Schinken', 'Speck', 'Nüsse', 'Quark'], syn: {'Stulle': 'Butterbrot', 'Haferschleim': 'Porridge'} },
  { f: 'Nenne eine Frucht.', a: ['Apfel', 'Banane', 'Erdbeere', 'Kirsche', 'Birne', 'Orange', 'Mandarine', 'Traube', 'Melone', 'Wassermelone', 'Pfirsich', 'Aprikose', 'Nektarine', 'Zitrone', 'Grapefruit', 'Limette', 'Kumquat', 'Ananas', 'Kokosnuss', 'Kiwi', 'Litschi', 'Maracuja', 'Papaya', 'Drachenfrucht', 'Sternfrucht', 'Himbeere', 'Brombeere', 'Johannisbeere', 'Stachelbeere', 'Preiselbeere', 'Cranberry', 'Pflaume', 'Mirabelle', 'Rhabarber', 'Mango', 'Granatapfel', 'Kaki', 'Nashi', 'Physalis', 'Blaubeere', 'Feige', 'Dattel', 'Quitte', 'Hagebutte', 'Sanddorn', 'Holunderbeere', 'Maulbeere', 'Kaktusfeige', 'Jackfrucht', 'Durian'], syn: {'Heidelbeere': 'Blaubeere', 'Apfelsine': 'Orange', 'Pampelmuse': 'Grapefruit', 'Zwetschge': 'Pflaume'} },
  { f: 'Nenne ein Gemüse.', a: ['Kartoffel', 'Süßkartoffel', 'Karotte', 'Pastinake', 'Rote Bete', 'Tomate', 'Avocado', 'Gurke', 'Zwiebel', 'Knoblauch', 'Ingwer', 'Lauch', 'Paprika', 'Aubergine', 'Okra', 'Oliven', 'Salat', 'Brokkoli', 'Romanesco', 'Champignon', 'Steinpilze', 'Pfifferlinge', 'Mais', 'Rotkohl', 'Weißkohl', 'Wirsing', 'Chinakohl', 'Grünkohl', 'Pak Choi', 'Erbse', 'Bohnen', 'Sojabohne', 'Spargel', 'Schwarzwurzel', 'Topinambur', 'Spinat', 'Mangold', 'Kürbis', 'Blumenkohl', 'Rosenkohl', 'Zucchini', 'Radieschen', 'Rettich', 'Meerrettich', 'Kohlrabi', 'Sellerie', 'Kresse', 'Sprossen', 'Fenchel', 'Artischocke'], syn: {'Erdapfel': 'Kartoffel', 'Karfiol': 'Blumenkohl', 'Randen': 'Rote Bete'} },
  { f: 'Was isst du an der Würstchenbude?', a: ['Bratwurst', 'Thüringer', 'Pommes', 'Currywurst', 'Hotdog', 'Frikadelle', 'Bockwurst', 'Wiener', 'Weißwurst', 'Käsekrainer', 'Nürnberger', 'Rostbratwurst', 'Regensburger', 'Landjäger', 'Senf', 'Ketchup', 'Zwiebeln', 'Essiggurke', 'Brötchen', 'Sauerkraut', 'Burger', 'Brezel', 'Schaschlik', 'Mayo', 'Cevapcici', 'Steaksemmel', 'Leberkäse', 'Extrawurst', 'Döner', 'Pita', 'Falafel', 'Langos', 'Pommes rot-weiß', 'Steak', 'Hähnchen', 'Steckerlfisch', 'Backfisch', 'Fischbrötchen', 'Sandwich', 'Baguette', 'Käsebrezel', 'Pizzabrötchen', 'Kartoffelsalat', 'Nudelsalat', 'Gurkensalat', 'Salzstangen', 'Erdnussflips', 'Cola', 'Fanta', 'Spezi', 'Apfelschorle', 'Limo', 'Eistee', 'Wasser', 'Eis'], syn: {'Boulette': 'Frikadelle', 'Kebap': 'Döner', 'Pommes Schranke': 'Pommes rot-weiß', 'Hendl': 'Hähnchen'} },
  { f: 'Nenne eine Süßigkeit.', a: ['Schokolade', 'Milka', 'Ritter Sport', 'Lindt', 'Gummibärchen', 'Lutscher', 'Schokokuss', 'Bonbon', 'Kekse', 'Leibniz', 'Oreo', 'Kaugummi', 'Riegel', 'Snickers', 'Mars', 'Twix', 'KitKat', 'Duplo', 'Kinder Bueno', 'Kinderriegel', 'M&M', 'Smarties', 'Bounty', 'Milky Way', 'Yogurette', 'Milchschnitte', 'Maoam', 'Marshmallow', 'Lakritz', 'Salmiakpastillen', 'Brausepulver', 'Brausebonbons', 'Praline', 'Marzipan', 'Toffee', 'Toffifee', 'Karamell', 'Nougat', 'Nussecke', 'Hanuta', 'Dominosteine', 'Mozartkugel', 'Schokobananen', 'Schokomünzen', 'Schokocrossies', 'Sahnebonbon', 'Fruchtgummi', 'Fruchtschnitten', 'Werthers', 'Zuckerstange'], syn: {'Haribo': 'Gummibärchen', 'Chupa Chups': 'Lutscher', 'Schokoriegel': 'Riegel'} },
  { f: 'Nenne ein alkoholfreies Getränk.', a: ['Wasser', 'Apfelsaft', 'Cola', 'Pepsi', 'Fanta', 'Spezi', 'Limonade', 'Vita Cola', 'Bionade', 'Tee', 'Früchtetee', 'Kräutertee', 'Kamillentee', 'Grüner Tee', 'Schwarzer Tee', 'Chai', 'Matcha', 'Milch', 'Kakao', 'Heiße Schokolade', 'Kaffee', 'Cappuccino', 'Erdbeermilch', 'Buttermilch', 'Kefir', 'Ayran', 'Molke', 'Orangensaft', 'Johannisbeersaft', 'Pfirsichsaft', 'Ananassaft', 'Mangosaft', 'Birnensaft', 'Aprikosensaft', 'Grapefruitsaft', 'Rhabarbersaft', 'Multivitaminsaft', 'Traubensaft', 'Kirschsaft', 'Bananensaft', 'Tomatensaft', 'Karottensaft', 'Apfelschorle', 'Eistee', 'Energydrink', 'Smoothie', 'Haferdrink', 'Mandeldrink', 'Sojadrink', 'Sprudelwasser', 'Malzbier', 'Gemüsesaft', 'Kombucha', 'Lassi', 'Kinderpunsch'], syn: {'Sprudel': 'Sprudelwasser', 'Mineralwasser': 'Sprudelwasser', 'Leitungswasser': 'Wasser'} },
  { f: 'Was gehört auf eine Pizza?', a: ['Käse', 'Mozzarella', 'Gouda', 'Schafskäse', 'Feta', 'Gorgonzola', 'Ricotta', 'Burrata', 'Parmesan', 'Salami', 'Cabanossi', 'Sucuk', 'Tomaten', 'Kirschtomaten', 'Schinken', 'Speck', 'Parmaschinken', 'Hähnchen', 'Gyros', 'Hackfleisch', 'Pilze', 'Paprika', 'Spinat', 'Brokkoli', 'Zucchini', 'Aubergine', 'Zwiebeln', 'Frühlingszwiebeln', 'Knoblauch', 'Bärlauch', 'Oliven', 'Kapern', 'Artischocken', 'Thunfisch', 'Meeresfrüchte', 'Garnelen', 'Sardellen', 'Mais', 'Ei', 'Honig', 'Pepperoni', 'Jalapeños', 'Ananas', 'Rucola', 'Walnüsse', 'Pinienkerne', 'Feldsalat', 'Basilikum', 'Pesto', 'Oregano', 'Thymian', 'Rosmarin', 'Chili', 'Trüffel'], syn: {'Tonno': 'Thunfisch', 'Rukola': 'Rucola', 'Scampi': 'Garnelen'} },
  { f: 'Was isst du im Kino?', a: ['Popcorn', 'Nachos', 'Chips', 'Tortilla-Chips', 'Saltletts', 'Eis', 'Eisbecher', 'Softice', 'Sorbet', 'Slush', 'Gummibärchen', 'Snickers', 'Mars', 'Twix', 'M&M', 'KitKat', 'Lakritz', 'Maoam', 'Schokolade', 'Schokoriegel', 'Lutscher', 'Bonbon', 'Brausepulver', 'Brausebonbons', 'Kaugummi', 'Traubenzucker', 'Brezel', 'Salzstangen', 'Hotdog', 'Cola', 'Sprite', 'Spezi', 'Orangensaft', 'Apfelsaft', 'Eistee', 'Limo', 'Kaffee', 'Kekse', 'Donut', 'Cookie', 'Brownie', 'Churros', 'Waffeln', 'Fanta', 'Apfelschorle', 'Wasser', 'Milchshake', 'Erdnüsse', 'Pistazien', 'Cashewkerne', 'Mandeln', 'Studentenfutter', 'Erdnussflips', 'Müsliriegel'], syn: {'Haribo': 'Gummibärchen', 'Pretzels': 'Brezel'} },
  { f: 'Was isst du auf dem Volksfest?', a: ['Bratwurst', 'Pommes', 'Popcorn', 'Currywurst', 'Zuckerwatte', 'Liebesäpfel', 'Gebrannte Mandeln', 'Gebrannte Erdnüsse', 'Schokofrüchte', 'Langos', 'Eis', 'Spaghetti-Eis', 'Donut', 'Waffeln', 'Brezel', 'Laugenbrezel', 'Käsebrezel', 'Crêpe', 'Kaiserschmarrn', 'Reibekuchen', 'Schupfnudeln', 'Fischbrötchen', 'Matjes', 'Rollmops', 'Steckerlfisch', 'Räucherfisch', 'Forelle', 'Backfisch', 'Hähnchen', 'Haxn', 'Spanferkel', 'Spießbraten', 'Käsespätzle', 'Kartoffelsalat', 'Zwiebelkuchen', 'Flammkuchen', 'Schmalzkuchen', 'Lebkuchenherz', 'Schnitzel', 'Leberkässemmel', 'Fleischkäse', 'Weißwurst', 'Obatzda', 'Radi', 'Frikadellen', 'Senf', 'Ketchup', 'Falafel', 'Döner', 'Cola', 'Fanta', 'Spezi', 'Limo', 'Apfelschorle', 'Wasser', 'Kinderpunsch'], syn: {'Schweinshaxe': 'Haxn', 'Kartoffelpuffer': 'Reibekuchen', 'Brezn': 'Brezel', 'Backhendl': 'Hähnchen'} },
  { f: 'Was grillst du gern?', a: ['Bratwurst', 'Rostbratwurst', 'Steak', 'Nackensteak', 'Rumpsteak', 'Burger', 'Würstchen', 'Hähnchen', 'Hähnchenflügel', 'Hähnchenbrust', 'Hähnchenschenkel', 'Lammkoteletts', 'Cevapcici', 'Maiskolben', 'Ananas', 'Banane', 'Halloumi', 'Feta', 'Lachs', 'Forelle', 'Garnelen', 'Tintenfisch', 'Kräuterbutter', 'Spareribs', 'Schweinefilet', 'Folienkartoffel', 'Kartoffelsalat', 'Tomatensalat', 'Griechischer Salat', 'Nudelsalat', 'Gurkensalat', 'Coleslaw', 'Ketchup', 'Mayo', 'Senf', 'Aioli', 'Tzatziki', 'Barbecuesauce', 'Baguette', 'Knoblauchbrot', 'Ciabatta', 'Grilltoast', 'Paprika', 'Zucchini', 'Champignons', 'Aubergine', 'Schaschlik', 'Gemüsespieße', 'Grillgemüse', 'Frikadellen', 'Marshmallows', 'Cola', 'Limonade', 'Apfelschorle'], syn: {'Gambas': 'Garnelen', 'Grillkäse': 'Halloumi'} },
  { f: 'Nenne ein Milchprodukt.', a: ['Käse', 'Schafskäse', 'Emmentaler', 'Edamer', 'Joghurt', 'Skyr', 'Trinkjoghurt', 'Butter', 'Sahne', 'Quark', 'Milch', 'Ziegenmilch', 'Rohmilch', 'Schokomilch', 'Erdbeermilch', 'Milchshake', 'Milchreis', 'Frischkäse', 'Schmelzkäse', 'Liptauer', 'Obazda', 'Hüttenkäse', 'Mascarpone', 'Ricotta', 'Mozzarella', 'Burrata', 'Stracciatella', 'Camembert', 'Brie', 'Bergkäse', 'Tilsiter', 'Leerdammer', 'Blausimmelkäse', 'Schmand', 'Sour Cream', 'Crème fraîche', 'Buttermilch', 'Dickmilch', 'Kefir', 'Ayran', 'Lassi', 'Kondensmilch', 'Kaffeesahne', 'Gouda', 'Feta', 'Halloumi', 'Ziegenkäse', 'Pudding', 'Flan', 'Panna Cotta', 'Grießbrei', 'Milchschnitte'], syn: {'Topfen': 'Quark', 'Philadelphia': 'Frischkäse'} },
  { f: 'Was isst du im Winter gern Warmes?', a: ['Eintopf', 'Suppe', 'Raclette', 'Fondue', 'Gulasch', 'Wildgulasch', 'Schweinebraten', 'Krustenbraten', 'Sauerbraten', 'Zwiebelrostbraten', 'Hirschbraten', 'Grünkohl', 'Rosenkohl', 'Gans', 'Entenbraten', 'Gänsekeule', 'Rotkohl', 'Sauerkraut', 'Käsespätzle', 'Spätzle', 'Schinkennudeln', 'Bratkartoffeln', 'Kartoffelpüree', 'Ofenkartoffeln', 'Kartoffelgratin', 'Auflauf', 'Nudelauflauf', 'Lasagne', 'Quiche', 'Zwiebelkuchen', 'Flammkuchen', 'Knödel', 'Semmelknödel', 'Germknödel', 'Schupfnudeln', 'Dampfnudeln', 'Rouladen', 'Kohlrouladen', 'Kassler', 'Rippchen', 'Eisbein', 'Blutwurst', 'Bockwurst', 'Wiener', 'Brathähnchen', 'Maultaschen', 'Königsberger Klopse', 'Frikadellen', 'Pelmeni', 'Gefüllte Paprika', 'Reibekuchen', 'Rösti', 'Linseneintopf', 'Ofengemüse', 'Bratapfel'], syn: {'Blaukraut': 'Rotkohl', 'Buletten': 'Frikadellen'} },
  { f: 'Nenne eine Beilage.', a: ['Kartoffeln', 'Salzkartoffeln', 'Pellkartoffeln', 'Ofenkartoffeln', 'Kartoffelecken', 'Kartoffelsalat', 'Reis', 'Bulgur', 'Quinoa', 'Hirse', 'Linsen', 'Kichererbsen', 'Nudeln', 'Schupfnudeln', 'Salat', 'Tomatensalat', 'Griechischer Salat', 'Coleslaw', 'Brot', 'Baguette', 'Ciabatta', 'Fladenbrot', 'Pommes', 'Pommes rot-weiß', 'Wedges', 'Klöße', 'Semmelknödel', 'Kartoffelpüree', 'Rösti', 'Spätzle', 'Gemüse', 'Grillgemüse', 'Ofengemüse', 'Blumenkohl', 'Rosenkohl', 'Brokkoli', 'Wirsing', 'Feldsalat', 'Spinat', 'Rotkohl', 'Sauerkraut', 'Grünkohl', 'Kroketten', 'Gurkensalat', 'Erbsen', 'Bohnen', 'Mais', 'Polenta', 'Kuskus', 'Bratkartoffeln', 'Falafel'], syn: {'Brägele': 'Bratkartoffeln'} },
  { f: 'Nenne ein Gewürz.', a: ['Salz', 'Pfeffer', 'Zucker', 'Paprika', 'Zimt', 'Kardamom', 'Nelken', 'Anis', 'Piment', 'Wacholder', 'Oregano', 'Majoran', 'Basilikum', 'Estragon', 'Petersilie', 'Kerbel', 'Schnittlauch', 'Liebstöckel', 'Dill', 'Bohnenkraut', 'Kräuter der Provence', 'Curry', 'Kurkuma', 'Garam Masala', 'Ras el Hanout', 'Tandoori', 'Harissa', 'Sambal Oelek', 'Zitronengras', 'Kreuzkümmel', 'Kümmel', 'Koriander', 'Muskat', 'Muskatblüte', 'Thymian', 'Lorbeer', 'Rosmarin', 'Bärlauch', 'Knoblauch', 'Meerrettich', 'Senf', 'Wasabi', 'Ingwer', 'Safran', 'Vanille', 'Vanillezucker', 'Tonkabohne', 'Lavendel', 'Chili', 'Cayennepfeffer', 'Bockshornklee'], syn: {'Currypulver': 'Curry'} },
  { f: 'Was backst du gern?', a: ['Kuchen', 'Marmorkuchen', 'Schokokuchen', 'Butterkuchen', 'Obstkuchen', 'Erdbeerkuchen', 'Kirschkuchen', 'Rhabarberkuchen', 'Mohnkuchen', 'Schmandkuchen', 'Torte', 'Schwarzwälder Kirschtorte', 'Frankfurter Kranz', 'Linzer Torte', 'Plätzchen', 'Vanillekipferl', 'Zimtsterne', 'Kokosmakronen', 'Brot', 'Sauerteigbrot', 'Bananenbrot', 'Baguette', 'Brötchen', 'Rosinenbrötchen', 'Rosinenschnecke', 'Muffins', 'Brownies', 'Waffeln', 'Donut', 'Pizza', 'Apfelkuchen', 'Gugelhupf', 'Blechkuchen', 'Donauwelle', 'Streuselkuchen', 'Hefezopf', 'Bienenstich', 'Strudel', 'Apfelstrudel', 'Kaiserschmarrn', 'Kekse', 'Nussecke', 'Lebkuchen', 'Spekulatius', 'Berliner', 'Spritzkuchen', 'Laugenbrezel', 'Stollen', 'Zwiebelkuchen', 'Käsekuchen', 'Nusskuchen'], syn: {'Napfkuchen': 'Gugelhupf', 'Krapfen': 'Berliner', 'Christstollen': 'Stollen'} },
  { f: 'Was isst du mit Ketchup?', a: ['Pommes', 'Pommes rot-weiß', 'Wedges', 'Kroketten', 'Currywurst', 'Hotdog', 'Chicken Nuggets', 'Hähnchenflügel', 'Burger', 'Frikadelle', 'Fischstäbchen', 'Backfisch', 'Bratwurst', 'Würstchen', 'Wiener', 'Bockwurst', 'Weißwurst', 'Käsekrainer', 'Leberkäse', 'Extrawurst', 'Fleischwurst', 'Hackbraten', 'Cevapcici', 'Schaschlik', 'Gyros', 'Schnitzel', 'Steak', 'Labskaus', 'Hähnchen', 'Döner', 'Falafel', 'Pizza', 'Reis', 'Rührei', 'Spiegelei', 'Pfannkuchen', 'Maultaschen', 'Schupfnudeln', 'Knödel', 'Nudeln', 'Lasagne', 'Sandwich', 'Toast', 'Brezel', 'Laugenbrezel', 'Kartoffeln', 'Pellkartoffeln', 'Bratkartoffeln', 'Kartoffelpuffer', 'Salzkartoffeln'], syn: {'Hamburger': 'Burger', 'Bulette': 'Frikadelle', 'Fleischkäse': 'Leberkäse'} },
  { f: 'Was isst du zum Kaffee?', a: ['Kuchen', 'Rührkuchen', 'Marmorkuchen', 'Schokokuchen', 'Butterkuchen', 'Nusskuchen', 'Streuselkuchen', 'Blechkuchen', 'Gugelhupf', 'Torte', 'Schwarzwälder Kirschtorte', 'Frankfurter Kranz', 'Linzer Torte', 'Sachertorte', 'Erdbeerkuchen', 'Kirschkuchen', 'Pflaumenkuchen', 'Rhabarberkuchen', 'Karottenkuchen', 'Quarkkuchen', 'Schmandkuchen', 'Kekse', 'Plätzchen', 'Cookie', 'Brownie', 'Vanillekipferl', 'Zimtsterne', 'Spritzgebäck', 'Kokosmakronen', 'Dominosteine', 'Waffeln', 'Donut', 'Amerikaner', 'Spritzkuchen', 'Muffin', 'Nussecke', 'Bagel', 'Brezel', 'Laugenbrezel', 'Croissant', 'Plunderteilchen', 'Rosinenbrötchen', 'Rosinenschnecke', 'Hefezopf', 'Nusszopf', 'Strudel', 'Apfelstrudel', 'Pfannkuchen', 'Crêpe', 'Bienenstich', 'Windbeutel', 'Berliner', 'Lebkuchen', 'Spekulatius', 'Stollen', 'Käsekuchen', 'Obstkuchen'], syn: {'Napfkuchen': 'Gugelhupf', 'Krapfen': 'Berliner', 'Zwetschgendatschi': 'Pflaumenkuchen'} },
  { f: 'Was isst du im Sommer gern?', a: ['Eis', 'Eis am Stiel', 'Spaghetti-Eis', 'Eisbecher', 'Softice', 'Milchshake', 'Wassermelone', 'Salat', 'Griechischer Salat', 'Tomatensalat', 'Gurkensalat', 'Kartoffelsalat', 'Coleslaw', 'Couscoussalat', 'Nudelsalat', 'Tomate-Mozzarella', 'Erdbeeren', 'Himbeeren', 'Blaubeeren', 'Johannisbeeren', 'Kirschen', 'Beeren', 'Aprikosen', 'Pfirsiche', 'Nektarinen', 'Trauben', 'Rhabarber', 'Grillgut', 'Burger', 'Wrap', 'Sandwich', 'Bruschetta', 'Antipasti', 'Smoothie', 'Kaltschale', 'Rote Grütze', 'Sorbet', 'Eistee', 'Limo', 'Mineralwasser', 'Apfelschorle', 'Buttermilch', 'Joghurt', 'Gurke', 'Obst', 'Obstsalat', 'Sommerrollen', 'Belegte Brote', 'Maiskolben', 'Gazpacho', 'Brotzeit'], syn: {'Popsicle': 'Eis am Stiel', 'Caprese': 'Tomate-Mozzarella', 'Vesper': 'Brotzeit'} },
  { f: 'Nenne eine Brotart.', a: ['Vollkornbrot', 'Körnerbrot', 'Mehrkornbrot', 'Weißbrot', 'Mischbrot', 'Roggenmischbrot', 'Sonnenblumenbrot', 'Kürbiskernbrot', 'Leinsamenbrot', 'Nussbrot', 'Walnussbrot', 'Baguette', 'Pumpernickel', 'Schwarzbrot', 'Kommissbrot', 'Sauerteigbrot', 'Krustenbrot', 'Steinofenbrot', 'Ciabatta', 'Focaccia', 'Olivenbrot', 'Tomatenbrot', 'Naan', 'Pita', 'Lavash', 'Toastbrot', 'Knäckebrot', 'Zwieback', 'Landbrot', 'Bauernbrot', 'Roggenbrot', 'Gerstenbrot', 'Haferbrot', 'Schrotbrot', 'Dinkelbrot', 'Fladenbrot', 'Graubrot', 'Kartoffelbrot', 'Birnenbrot', 'Laugenbrot', 'Brezel', 'Laugenstange', 'Stuten', 'Rosinenstuten', 'Milchbrot', 'Zopfbrot', 'Brioche', 'Kornspitz', 'Semmel', 'Zwiebelbrot', 'Rosinenbrot'], syn: {'Schrippe': 'Semmel', 'Weck': 'Semmel'} },
  { f: 'Was knabberst du zwischendurch?', a: ['Apfel', 'Trauben', 'Rosinen', 'Nüsse', 'Haselnüsse', 'Walnüsse', 'Erdnüsse', 'Pistazien', 'Mandeln', 'Cashewkerne', 'Pekannüsse', 'Paranüsse', 'Macadamia', 'Studentenfutter', 'Kekse', 'Brezel', 'Salzstangen', 'Grissini', 'Sesamstangen', 'Knäckebrot', 'Zwieback', 'Müsliriegel', 'Traubenzucker', 'Banane', 'Bananenchips', 'Chips', 'Tortilla-Chips', 'Nachos', 'Saltletts', 'Gummibärchen', 'Fruchtgummi', 'Fruchtschnitten', 'Lutscher', 'Lakritz', 'Schokolade', 'Schokoriegel', 'Snickers', 'Mars', 'KitKat', 'M&M', 'Joghurt', 'Karotte', 'Dörraprikosen', 'Dörrpflaumen', 'Datteln', 'Apfelchips', 'Popcorn', 'Sonnenblumenkerne', 'Kürbiskerne', 'Oliven', 'Rohkost', 'Erdnussflips', 'Käsewürfel'], syn: {'Trail Mix': 'Studentenfutter', 'Nussmischung': 'Nüsse'} },
  { f: 'Nenne eine Farbe.', a: ['Blau', 'Hellblau', 'Himmelblau', 'Dunkelblau', 'Marineblau', 'Rot', 'Terrakotta', 'Rostrot', 'Kirschrot', 'Dunkelrot', 'Grün', 'Hellgrün', 'Smaragdgrün', 'Dunkelgrün', 'Olive', 'Khaki', 'Gelb', 'Senfgelb', 'Orange', 'Apricot', 'Lachs', 'Koralle', 'Lila', 'Purpur', 'Lavendel', 'Mauve', 'Aubergine', 'Indigo', 'Pink', 'Magenta', 'Fuchsia', 'Altrosa', 'Türkis', 'Mint', 'Petrol', 'Braun', 'Hellbraun', 'Dunkelbraun', 'Bronze', 'Kupfer', 'Bordeaux', 'Schwarz', 'Weiß', 'Elfenbein', 'Grau', 'Dunkelgrau', 'Hellgrau', 'Anthrazit', 'Beige', 'Creme', 'Gold', 'Silber'], syn: {'Rosa': 'Pink', 'Violett': 'Lila', 'Weinrot': 'Bordeaux'} },
  { f: 'Nenne einen Beruf.', a: ['Arzt', 'Kinderarzt', 'Zahnarzt', 'Tierarzt', 'Krankenschwester', 'Physiotherapeut', 'Psychologe', 'Apotheker', 'Lehrer', 'Erzieher', 'Feuerwehrfrau', 'Polizist', 'Soldat', 'Bäcker', 'Konditor', 'Metzger', 'Landwirt', 'Imker', 'Jäger', 'Förster', 'Gärtner', 'Busfahrer', 'Pilot', 'Kapitän', 'Koch', 'Kellner', 'Mechaniker', 'Lokführer', 'Taxifahrer', 'Lkw-Fahrer', 'Bauarbeiter', 'Maurer', 'Zimmermann', 'Tischler', 'Klempner', 'Maler', 'Friseur', 'Elektriker', 'Schornsteinfeger', 'Hausmeister', 'Müllmann', 'Verkäufer', 'Sekretärin', 'Briefträger', 'Tierpfleger', 'Krankenpfleger', 'Sänger', 'Schauspieler', 'Anwalt', 'Ingenieur', 'Astronaut', 'Lagerist'], syn: {'Feuerwehrmann': 'Feuerwehrfrau', 'Fleischer': 'Metzger', 'Kaminkehrer': 'Schornsteinfeger', 'Postbote': 'Briefträger'} },
  { f: 'Nenne ein Schulfach.', a: ['Mathe', 'Deutsch', 'Literatur', 'Englisch', 'Sport', 'Singen', 'Tanz', 'Theater', 'Biologie', 'Ökologie', 'Geschichte', 'Politik', 'Sozialkunde', 'Psychologie', 'Pädagogik', 'Physik', 'Chemie', 'Erdkunde', 'Medien', 'Statistik', 'Wirtschaft', 'Rechnungswesen', 'Technik', 'Elektrotechnik', 'Musik', 'Chor', 'Orchester', 'Kunst', 'Basteln', 'Werken', 'Textil', 'Hauswirtschaft', 'Ernährungslehre', 'Gesundheitslehre', 'Sexualkunde', 'Verkehrserziehung', 'Religion', 'Ethik', 'Philosophie', 'Informatik', 'Französisch', 'Latein', 'Spanisch', 'Griechisch', 'Russisch', 'Türkisch', 'Polnisch', 'Niederländisch', 'Portugiesisch', 'Chinesisch', 'Astronomie'], syn: {'Mathematik': 'Mathe', 'Geografie': 'Erdkunde', 'Darstellendes Spiel': 'Theater', 'Praktische Philosophie': 'Ethik'} },
  { f: 'Nenne ein Bundesland.', a: ['Bayern', 'Franken', 'Chiemgau', 'Nordrhein-Westfalen', 'Ruhrgebiet', 'Rheinland', 'Westfalen', 'Münsterland', 'Sauerland', 'Baden-Württemberg', 'Schwaben', 'Bodensee', 'Schwarzwald', 'Kaiserstuhl', 'Hohenzollern', 'Hessen', 'Odenwald', 'Vogelsberg', 'Spessart', 'Rhön', 'Taunus', 'Sachsen', 'Lausitz', 'Niedersachsen', 'Ostfriesland', 'Friesland', 'Nordfriesland', 'Emsland', 'Lüneburger Heide', 'Berlin', 'Hamburg', 'Allgäu', 'Thüringen', 'Brandenburg', 'Uckermark', 'Spreewald', 'Schleswig-Holstein', 'Dithmarschen', 'Mecklenburg-Vorpommern', 'Altmark', 'Baden', 'Württemberg', 'Rheinland-Pfalz', 'Pfalz', 'Westerwald', 'Hunsrück', 'Eifel', 'Saarland', 'Bremen', 'Sachsen-Anhalt', 'Vogtland'], syn: {'Ruhrpott': 'Ruhrgebiet'} },
  { f: 'Nenne eine deutsche Großstadt.', a: ['Berlin', 'Hamburg', 'München', 'Köln', 'Bonn', 'Frankfurt', 'Wiesbaden', 'Mainz', 'Stuttgart', 'Karlsruhe', 'Mannheim', 'Heidelberg', 'Freiburg', 'Ulm', 'Düsseldorf', 'Wuppertal', 'Mönchengladbach', 'Krefeld', 'Leipzig', 'Erfurt', 'Halle', 'Jena', 'Göttingen', 'Kassel', 'Dortmund', 'Münster', 'Essen', 'Bielefeld', 'Osnabrück', 'Oldenburg', 'Bremen', 'Chemnitz', 'Magdeburg', 'Potsdam', 'Dresden', 'Braunschweig', 'Hannover', 'Kiel', 'Lübeck', 'Rostock', 'Flensburg', 'Augsburg', 'Regensburg', 'Würzburg', 'Nürnberg', 'Trier', 'Koblenz', 'Saarbrücken', 'Duisburg', 'Bochum'] },
  { f: 'Nenne ein Land in Europa.', a: ['Deutschland', 'Schottland', 'Wales', 'England', 'Frankreich', 'Italien', 'Spanien', 'Polen', 'Tschechien', 'Slowakei', 'Österreich', 'Schweiz', 'Liechtenstein', 'Niederlande', 'Schweden', 'Norwegen', 'Dänemark', 'Griechenland', 'Zypern', 'Malta', 'Türkei', 'Kroatien', 'Slowenien', 'Bosnien', 'Serbien', 'Montenegro', 'Kosovo', 'Mazedonien', 'Ungarn', 'Rumänien', 'Bulgarien', 'Moldawien', 'Portugal', 'Belgien', 'Luxemburg', 'Monaco', 'Andorra', 'San Marino', 'Vatikanstadt', 'Irland', 'Finnland', 'Estland', 'Lettland', 'Litauen', 'Island', 'Albanien', 'Ukraine', 'Belarus', 'Georgien', 'Armenien'], syn: {'Großbritannien': 'England', 'Weißrussland': 'Belarus'} },
  { f: 'Nenne eine Hauptstadt in Europa.', a: ['Berlin', 'Paris', 'Rom', 'Madrid', 'London', 'Edinburgh', 'Wien', 'Bern', 'Vaduz', 'Luxemburg', 'Amsterdam', 'Brüssel', 'Monaco', 'Prag', 'Bratislava', 'Budapest', 'Warschau', 'Krakau', 'Moskau', 'Minsk', 'Kiew', 'Bukarest', 'Sofia', 'Skopje', 'Tirana', 'Podgorica', 'Sarajevo', 'Kopenhagen', 'Oslo', 'Stockholm', 'Helsinki', 'Tallinn', 'Riga', 'Vilnius', 'Lissabon', 'Athen', 'Nikosia', 'Valletta', 'Istanbul', 'Ankara', 'Zagreb', 'Belgrad', 'Ljubljana', 'Chisinau', 'Dublin', 'Reykjavik', 'Andorra la Vella', 'San Marino', 'Tiflis', 'Jerewan'], syn: {'Den Haag': 'Amsterdam'} },
  { f: 'Nenne einen Fluss in Deutschland.', a: ['Rhein', 'Elbe', 'Moldau', 'Mulde', 'Elster', 'Donau', 'Iller', 'Naab', 'Regen', 'Altmühl', 'Main', 'Regnitz', 'Pegnitz', 'Tauber', 'Fulda', 'Eder', 'Werra', 'Weser', 'Leine', 'Aller', 'Spree', 'Neiße', 'Mosel', 'Saar', 'Blies', 'Nahe', 'Neckar', 'Enz', 'Kocher', 'Jagst', 'Rems', 'Isar', 'Lech', 'Inn', 'Oder', 'Havel', 'Peene', 'Unstrut', 'Saale', 'Ems', 'Lahn', 'Sieg', 'Lippe', 'Ruhr', 'Wupper', 'Erft', 'Rur', 'Weichsel', 'Trave', 'Warnow', 'Eider'] },
  { f: 'Nenne ein Meer.', a: ['Nordsee', 'Wattenmeer', 'Ostsee', 'Mittelmeer', 'Tyrrhenisches Meer', 'Atlantik', 'Ärmelkanal', 'Biskaya', 'Golf von Mexiko', 'Pazifik', 'Indischer Ozean', 'Südlicher Ozean', 'Schwarzes Meer', 'Rotes Meer', 'Persischer Golf', 'Golf von Aden', 'Golf von Bengalen', 'Arabische See', 'Ägäis', 'Marmarameer', 'Karibisches Meer', 'Adria', 'Ionisches Meer', 'Gelbes Meer', 'Japanisches Meer', 'Südchinesisches Meer', 'Ostchinesisches Meer', 'Philippinensee', 'Javasee', 'Bandasee', 'Celebessee', 'Ochotskisches Meer', 'Kaspisches Meer', 'Baikalsee', 'Aralsee', 'Weißes Meer', 'Andamanensee', 'Barentssee', 'Karasee', 'Laptevsee', 'Grönlandsee', 'Norwegische See', 'Korallenmeer', 'Tasmansee', 'Sargassosee', 'Beringmeer', 'Nordpolarmeer', 'Weddellmeer', 'Rossmeer', 'Totes Meer'], syn: {'Pazifischer Ozean': 'Pazifik', 'Atlantischer Ozean': 'Atlantik', 'Arktischer Ozean': 'Nordpolarmeer'} },
  { f: 'Nenne ein Gebirge.', a: ['Alpen', 'Dolomiten', 'Karawanken', 'Julische Alpen', 'Hohe Tauern', 'Himalaja', 'Karakorum', 'Hindukusch', 'Pamir', 'Anden', 'Rocky Mountains', 'Appalachen', 'Sierra Nevada', 'Schwarzwald', 'Vogesen', 'Jura', 'Odenwald', 'Pfälzerwald', 'Schwäbische Alb', 'Fränkische Alb', 'Erzgebirge', 'Elbsandsteingebirge', 'Fichtelgebirge', 'Frankenwald', 'Bayerischer Wald', 'Böhmerwald', 'Harz', 'Thüringer Wald', 'Teutoburger Wald', 'Pyrenäen', 'Karpaten', 'Balkan', 'Rhodopen', 'Ural', 'Altai', 'Taurus', 'Zagros', 'Kaukasus', 'Atlas', 'Kilimandscharo', 'Drakensberge', 'Taunus', 'Hunsrück', 'Westerwald', 'Sauerland', 'Rothaargebirge', 'Spessart', 'Rhön', 'Vogelsberg', 'Eifel'] },
  { f: 'Nenne eine Insel.', a: ['Rügen', 'Sylt', 'Mallorca', 'Ibiza', 'Kreta', 'Sizilien', 'Gran Canaria', 'Fuerteventura', 'Lanzarote', 'Teneriffa', 'La Palma', 'Madeira', 'Zypern', 'Rhodos', 'Kos', 'Lesbos', 'Samos', 'Santorin', 'Irland', 'Island', 'Grönland', 'Helgoland', 'Usedom', 'Hiddensee', 'Föhr', 'Langeoog', 'Juist', 'Borkum', 'Norderney', 'Spiekeroog', 'Wangerooge', 'Amrum', 'Baltrum', 'Pellworm', 'Korsika', 'Sardinien', 'Elba', 'Capri', 'Malta', 'Gotland', 'Bali', 'Hawaii', 'Kuba', 'Jamaika', 'Fidschi', 'Bora Bora', 'Madagaskar', 'Malediven', 'Sri Lanka', 'Taiwan'], syn: {'Malle': 'Mallorca', 'Ballermann': 'Mallorca', 'Fuerte': 'Fuerteventura'} },
  { f: 'Nenne eine Wüste.', a: ['Sahara', 'Gobi', 'Kalahari', 'Namib', 'Atacama', 'Arabische Wüste', 'Mojave', 'Negev', 'Rub al Khali', 'Sinai', 'Karakum', 'Taklamakan', 'Libysche Wüste', 'Australische Wüste', 'Simpson-Wüste', 'Death Valley', 'Chihuahua-Wüste', 'Nubische Wüste', 'Sonora-Wüste', 'Danakil-Wüste', 'Gibson-Wüste', 'Kysylkum', 'Lut-Wüste', 'Sahelzone', 'Thar-Wüste', 'Karroo', 'Patagonische Wüste', 'Antarktis', 'Arktis', 'Große Sandwüste', 'Große Victoriawüste', 'Tanami-Wüste', 'Kavir-Wüste', 'Nefud-Wüste', 'Judäische Wüste', 'Syrische Wüste', 'Großes Becken', 'Colorado-Wüste', 'Monte-Wüste', 'Sechura-Wüste', 'Registan-Wüste', 'Ordos-Wüste', 'Tabernas-Wüste', 'Bardenas Reales', 'Tsaidam-Wüste', 'Betpak-Dala', 'Sandwüste', 'Salzwüste', 'Halbwüste', 'Kältewüste'], syn: {'Gobi-Wüste': 'Gobi', 'Namib-Wüste': 'Namib'} },
  { f: 'Nenne ein Musikinstrument.', a: ['Klavier', 'Keyboard', 'Gitarre', 'E-Gitarre', 'E-Bass', 'Trompete', 'Geige', 'Schlagzeug', 'Blockflöte', 'Flöte', 'Piccoloflöte', 'Panflöte', 'Saxofon', 'Cello', 'Harfe', 'Pauke', 'Trommel', 'Becken', 'Triangel', 'Gong', 'Tambourin', 'Kastagnetten', 'Maracas', 'Bongo', 'Conga', 'Djembé', 'Cajón', 'Klarinette', 'Englischhorn', 'Posaune', 'Tuba', 'Waldhorn', 'Horn', 'Akkordeon', 'Mundharmonika', 'Banjo', 'Mandoline', 'Ukulele', 'Laute', 'Bouzouki', 'Balalaika', 'Sitar', 'Didgeridoo', 'Dudelsack', 'Drehleier', 'Xylophon', 'Marimba', 'Vibraphon', 'Orgel', 'Cembalo', 'Kontrabass', 'Oboe', 'Fagott', 'Zither'], syn: {'Ziehharmonika': 'Akkordeon', 'Knopfakkordeon': 'Akkordeon', 'Quetsche': 'Akkordeon', 'Violine': 'Geige', 'Bassgitarre': 'E-Bass', 'Elektrogitarre': 'E-Gitarre', 'Timpani': 'Pauke', 'Piccolo': 'Piccoloflöte', 'Handharmonika': 'Mundharmonika'} },
  { f: 'Nenne ein Verkehrsmittel.', a: ['Auto', 'Bus', 'Bahn', 'Fahrrad', 'Flugzeug', 'Schiff', 'Motorrad', 'U-Bahn', 'S-Bahn', 'Straßenbahn', 'LKW', 'Taxi', 'Moped', 'Roller', 'Motorroller', 'Segway', 'E-Scooter', 'Traktor', 'Hubschrauber', 'Fähre', 'Kajak', 'Boot', 'Segelboot', 'Kanu', 'Tretboot', 'Rikscha', 'Wohnmobil', 'Seilbahn', 'Sessellift', 'Skilift', 'Gondelbahn', 'Standseilbahn', 'Schwebebahn', 'Zahnradbahn', 'Bergbahn', 'Kutsche', 'Pferdekutsche', 'Planwagen', 'Fiaker', 'Karren', 'Bollerwagen', 'Yacht', 'Katamaran', 'U-Boot', 'Heißluftballon', 'Zeppelin', 'Rakete', 'Segelflugzeug', 'Gleitschirm', 'Motorschiff', 'Wohnwagen', 'Kahn', 'Dreirad'], syn: {'Vespa': 'Roller', 'E-Roller': 'E-Scooter', 'Bimmelbahn': 'Straßenbahn', 'Pferdefuhrwerk': 'Pferdekutsche', 'Draisine': 'Bahn'} },
  { f: 'Nenne etwas mit Rädern.', a: ['Auto', 'Fahrrad', 'Bus', 'Zug', 'Motorrad', 'Roller', 'Rollschuhe', 'Inlineskates', 'Tretroller', 'Skateboard', 'Kinderwagen', 'Buggy', 'Puppenwagen', 'Einkaufswagen', 'Traktor', 'Mähdrescher', 'Lastwagen', 'Rennwagen', 'Kran', 'Bagger', 'Gabelstapler', 'Radlader', 'Panzer', 'Krankenwagen', 'Müllauto', 'Feuerwehrauto', 'Polizeiauto', 'Kettcar', 'Dreirad', 'Gokart', 'Quad', 'Bobbycar', 'Leiterwagen', 'Karren', 'Handwagen', 'Bollerwagen', 'Wohnwagen', 'Motorroller', 'E-Scooter', 'Riesenrad', 'Karussell', 'Achterbahn', 'Rollator', 'Rollstuhl', 'Mountainbike', 'Rennrad', 'Hollandrad', 'BMX-Rad', 'Lastenrad', 'Doppeldeckerbus'], syn: {'Bobby Car': 'Bobbycar', 'Karre': 'Karren', 'Handkarren': 'Karren', 'Inliner': 'Inlineskates', 'Rollschuh': 'Rollschuhe', 'Baggern': 'Bagger'} },
  { f: 'Nenne ein Spielzeug.', a: ['Ball', 'Puppe', 'Kuscheltier', 'Teddybär', 'Bausteine', 'Lego', 'Playmobil', 'Puzzle', 'Spielzeugauto', 'Modellauto', 'Seifenblasen', 'Yo-Yo', 'Diabolo', 'Murmeln', 'Murmelbahn', 'Knete', 'Kreisel', 'Hula-Hoop', 'Springseil', 'Hüpfball', 'Hüpfburg', 'Barbie', 'Drachen', 'Puppenhaus', 'Puppenstube', 'Handpuppen', 'Fingerpuppen', 'Marionette', 'Kasperletheater', 'Kettcar', 'Eisenbahn', 'Holzeisenbahn', 'Bauklötze', 'Kaufladen', 'Autorennbahn', 'Seifenkiste', 'Wasserpistole', 'Trampolin', 'Frisbee', 'Federball', 'Fidget Spinner', 'Ü-Ei', 'Sammelkarten', 'Pokémon-Karten', 'Tamagotchi', 'Zauberwürfel', 'Schaukelpferd', 'Schaukel', 'Stelzenlaufen', 'Jonglieren'], syn: {'Teddy': 'Teddybär', 'Jojo': 'Yo-Yo', 'Kaufmannsladen': 'Kaufladen', 'Überraschungsei': 'Ü-Ei', 'Hulahup': 'Hula-Hoop', 'Bauklotz': 'Bauklötze'} },
  { f: 'Nenne ein Gesellschaftsspiel.', a: ['Mensch ärgere dich nicht', 'Uno', 'Schach', 'Monopoly', 'Dame', 'Mühle', 'Backgammon', 'Skat', 'Mau Mau', 'Rommé', 'Doppelkopf', 'Halma', 'Domino', 'Mikado', 'Memory', 'Kniffel', 'Vier gewinnt', 'Twister', 'Scrabble', 'Ludo', 'Tabu', 'Schwarzer Peter', 'Siedler von Catan', 'Mastermind', 'Phase 10', 'Skip-Bo', 'Ligretto', 'Halli Galli', 'Looping Louie', 'Zicke Zacke', 'Tier auf Tier', 'Malefiz', 'Fang den Hut', 'Scotland Yard', 'Cluedo', 'Risiko', 'Carcassonne', 'Elfer raus', 'Canasta', 'Bridge', 'Poker', 'Solitär', 'Quartett', 'Sechsundsechzig', 'Watten', 'Activity', 'Trivial Pursuit', 'Stadt Land Fluss', 'Montagsmaler', 'Scharade'], syn: {'MADN': 'Mensch ärgere dich nicht', 'Crazy Eights': 'Mau Mau', 'Rummy': 'Rommé', 'Solitaire': 'Solitär', 'Patience': 'Solitär'} },
  { f: 'Nenne eine Sportart.', a: ['Fußball', 'Handball', 'Basketball', 'Volleyball', 'Tennis', 'Tischtennis', 'Schwimmen', 'Leichtathletik', 'Turnen', 'Judo', 'Karate', 'Kampfsport', 'Taekwondo', 'Jiu Jitsu', 'Radfahren', 'Skifahren', 'Boxen', 'Tanzen', 'Reiten', 'Golf', 'Badminton', 'Bowling', 'Rugby', 'Baseball', 'American Football', 'Softball', 'Hockey', 'Faustball', 'Floorball', 'Klettern', 'Bergsteigen', 'Fechten', 'Ringen', 'Squash', 'Angeln', 'Bogenschießen', 'Schießen', 'Darts', 'Billard', 'Kegeln', 'Minigolf', 'Triathlon', 'Fitnessstudio', 'Krafttraining', 'Aerobic', 'Zumba', 'Gymnastik', 'Inlineskaten', 'Skateboarden', 'Surfen', 'Segeln', 'Rudern', 'Kanufahren', 'Wandern'], syn: {'Unihockey': 'Floorball', 'Teakwondo': 'Taekwondo'} },
  { f: 'Nenne eine Wintersportart.', a: ['Skifahren', 'Snowboarden', 'Ski Alpin', 'Schlittschuhlaufen', 'Eislaufen', 'Eisschnelllauf', 'Shorttrack', 'Rodeln', 'Schlittenfahren', 'Schlitten', 'Rennrodeln', 'Eishockey', 'Skispringen', 'Eiskunstlauf', 'Biathlon', 'Langlauf', 'Ski', 'Skitouren', 'Curling', 'Bobfahren', 'Bob', 'Skeleton', 'Skiwandern', 'Skicross', 'Telemark', 'Skibob', 'Skirollern', 'Eisstockschießen', 'Schneeschuhwandern', 'Winterwandern', 'Speedskating', 'Eissegeln', 'Snowkiten', 'Skijöring', 'Eisklettern', 'Freeride', 'Freestyle', 'Halfpipe', 'Slalom', 'Riesenslalom', 'Abfahrt', 'Super-G', 'Parallelslalom', 'Nordische Kombination', 'Bandy', 'Wintertriathlon', 'Eisspeedway', 'Skifox', 'Schneeballschlacht', 'Iglu bauen', 'Eisbaden', 'Schneemann bauen'], syn: {'Schlittschuh': 'Schlittschuhlaufen', 'Rodelschlitten': 'Rodeln', 'Skijumping': 'Skispringen', 'Snowboard': 'Snowboarden', 'Alpinski': 'Ski Alpin', 'Langlaufski': 'Langlauf'} },
  { f: 'Nenne eine Leichtathletik-Disziplin.', a: ['100-Meter-Lauf', 'Sprint', '200-Meter-Lauf', '60-Meter-Lauf', 'Weitsprung', 'Hochsprung', 'Kugelstoßen', 'Speerwerfen', 'Marathon', 'Halbmarathon', 'Ultramarathon', 'Stabhochsprung', 'Diskuswerfen', 'Hürdenlauf', '110-Meter-Hürden', '400-Meter-Lauf', '800-Meter-Lauf', '1500-Meter-Lauf', '5000-Meter-Lauf', '10000-Meter-Lauf', 'Staffellauf', 'Staffel', '4x100-Meter-Staffel', '4x400-Meter-Staffel', 'Pendelstaffel', 'Sprintstaffel', 'Marathonstaffel', 'Dreisprung', 'Hammerwerfen', 'Zehnkampf', 'Siebenkampf', 'Fünfkampf', 'Hindernislauf', 'Sportgehen', 'Crosslauf', 'Berglauf', 'Geländelauf', 'Waldlauf', 'Straßenlauf', 'Mittelstreckenlauf', 'Langstreckenlauf', 'Kurzstreckenlauf', 'Hallenlauf', 'Spartathlon', 'Weitwurf', 'Hochwurf', 'Schleuderballwerfen', 'Ballweitwurf', 'Dreikampf', 'Schlagball'], syn: {'Diskuswurf': 'Diskuswerfen', 'Speerwurf': 'Speerwerfen', 'Hammerwurf': 'Hammerwerfen', 'Langsprung': 'Weitsprung', '100m': '100-Meter-Lauf', 'Marathonlauf': 'Marathon'} },
  { f: 'Nenne ein Haustier.', a: ['Hund', 'Katze', 'Kaninchen', 'Meerschweinchen', 'Hamster', 'Rennmaus', 'Goldfisch', 'Guppy', 'Neonfisch', 'Kampffisch', 'Wellensittich', 'Kanarienvogel', 'Graupapagei', 'Agaporniden', 'Vogel', 'Papagei', 'Schildkröte', 'Pferd', 'Pony', 'Maus', 'Ratte', 'Frettchen', 'Zierfisch', 'Chinchilla', 'Degu', 'Schlange', 'Echse', 'Leguan', 'Gecko', 'Chamäleon', 'Bartagame', 'Nymphensittich', 'Axolotl', 'Tarantel', 'Vogelspinne', 'Huhn', 'Ente', 'Ziege', 'Hahn', 'Taube', 'Wachtel', 'Gans', 'Puter', 'Kater', 'Igel', 'Schnecke', 'Esel', 'Waschbär', 'Schaf', 'Alpaka'], syn: {'Zwergkaninchen': 'Kaninchen', 'Sittich': 'Wellensittich', 'Meerschwein': 'Meerschweinchen', 'Aquarienfisch': 'Zierfisch'} },
  { f: 'Nenne ein Tier im Meer.', a: ['Delfin', 'Hai', 'Weißer Hai', 'Hammerhai', 'Wal', 'Blauwal', 'Buckelwal', 'Pottwal', 'Schweinswal', 'Tümmler', 'Qualle', 'Krake', 'Kalmar', 'Nautilus', 'Seestern', 'Schlangenstern', 'Krebs', 'Rochen', 'Manta', 'Stachelrochen', 'Tintenfisch', 'Schildkröte', 'Aal', 'Robbe', 'Orca', 'Seepferdchen', 'Schwertfisch', 'Marlin', 'Thunfisch', 'Hering', 'Lachs', 'Dorsch', 'Kabeljau', 'Makrele', 'Sardine', 'Forelle', 'Krabbe', 'Garnele', 'Shrimps', 'Muschel', 'Auster', 'Seeigel', 'Seegurke', 'Muräne', 'Koralle', 'Seeanemone', 'Barrakuda', 'Schwamm', 'Hummer', 'Languste'], syn: {'Delphin': 'Delfin', 'Manta Rochen': 'Manta'} },
  { f: 'Nenne ein Tier im Wald.', a: ['Hirsch', 'Wildschwein', 'Frischling', 'Fuchs', 'Rotfuchs', 'Eichhörnchen', 'Bär', 'Braunbär', 'Eule', 'Waldkauz', 'Waldohreule', 'Igel', 'Hase', 'Feldhase', 'Dachs', 'Reh', 'Rehkitz', 'Specht', 'Buntspecht', 'Marder', 'Steinmarder', 'Iltis', 'Hermelin', 'Wiesel', 'Wolf', 'Wildkatze', 'Luchs', 'Otter', 'Biber', 'Siebenschläfer', 'Haselmaus', 'Fledermaus', 'Murmeltier', 'Wisent', 'Elch', 'Maulwurf', 'Wühlmaus', 'Kröte', 'Frosch', 'Grasfrosch', 'Salamander', 'Feuersalamander', 'Blindschleiche', 'Schlange', 'Spitzmaus', 'Regenwurm', 'Bussard', 'Eichelhäher', 'Tannenhäher', 'Kleiber'], syn: {'Eichkater': 'Eichhörnchen', 'Eichkatze': 'Eichhörnchen', 'Kitz': 'Reh', 'Schwarzwild': 'Wildschwein', 'Rotwild': 'Hirsch'} },
  { f: 'Nenne einen Vogel.', a: ['Amsel', 'Spatz', 'Taube', 'Meise', 'Elster', 'Rotkehlchen', 'Buchfink', 'Grünfink', 'Stieglitz', 'Gimpel', 'Zeisig', 'Specht', 'Grünspecht', 'Eule', 'Uhu', 'Schleiereule', 'Adler', 'Falke', 'Turmfalke', 'Sperber', 'Habicht', 'Kuckuck', 'Lerche', 'Schwalbe', 'Mauersegler', 'Möwe', 'Ente', 'Gans', 'Schwan', 'Storch', 'Krähe', 'Rabe', 'Star', 'Dohle', 'Fasan', 'Rebhuhn', 'Wachtel', 'Truthahn', 'Kakadu', 'Ara', 'Pinguin', 'Strauß', 'Nandu', 'Emu', 'Pelikan', 'Kolibri', 'Graureiher', 'Kranich', 'Kiebitz', 'Austernfischer', 'Kleiber'], syn: {'Distelfink': 'Stieglitz', 'Seeadler': 'Adler'} },
  { f: 'Nenne ein Insekt.', a: ['Biene', 'Honigbiene', 'Wildbiene', 'Wespe', 'Hornisse', 'Hummel', 'Ameise', 'Termite', 'Käfer', 'Schmetterling', 'Raupe', 'Tagpfauenauge', 'Admiral', 'Zitronenfalter', 'Schachbrettfalter', 'Distelfalter', 'Nachtfalter', 'Fliege', 'Mücke', 'Stechmücke', 'Schnake', 'Heuschrecke', 'Libelle', 'Maikäfer', 'Marienkäfer', 'Hirschkäfer', 'Nashornkäfer', 'Mistkäfer', 'Rosenkäfer', 'Bockkäfer', 'Kartoffelkäfer', 'Grille', 'Zikade', 'Wanze', 'Blattlaus', 'Glühwürmchen', 'Ohrwurm', 'Flöhe', 'Läuse', 'Bremsen', 'Zecke', 'Milbe', 'Spinne', 'Kreuzspinne', 'Silberfischchen', 'Kellerassel', 'Tausendfüßler', 'Hundertfüßer', 'Gottesanbeterin', 'Skorpion'], syn: {'Assel': 'Kellerassel'} },
  { f: 'Nenne ein Großtier Afrikas.', a: ['Löwe', 'Elefant', 'Giraffe', 'Zebra', 'Nilpferd', 'Nashorn', 'Gepard', 'Leopard', 'Jaguar', 'Puma', 'Büffel', 'Wasserbüffel', 'Hyäne', 'Schakal', 'Fennek', 'Antilope', 'Gazelle', 'Springbock', 'Impala', 'Kudu', 'Oryx', 'Krokodil', 'Nilkrokodil', 'Gnu', 'Pavian', 'Mandrill', 'Erdmännchen', 'Warzenschwein', 'Schimpanse', 'Bonobo', 'Gorilla', 'Orang-Utan', 'Meerkatze', 'Lemur', 'Katta', 'Gibbon', 'Okapi', 'Erdferkel', 'Strauß', 'Nandu', 'Emu', 'Flamingo', 'Geier', 'Marabu', 'Serval', 'Ozelot', 'Karakal', 'Mamba', 'Python', 'Waran'], syn: {'Springbok': 'Springbock', 'Impalaantilope': 'Impala'} },
  { f: 'Nenne ein Tier der Arktis.', a: ['Eisbär', 'Pinguin', 'Robbe', 'Seehund', 'Walross', 'Rentier', 'Polarfuchs', 'Polarwolf', 'Schneehase', 'Schneeeule', 'Narwal', 'Orca', 'Beluga', 'Buckelwal', 'Blauwal', 'Pottwal', 'Finnwal', 'Zwergwal', 'Grönlandwal', 'Grönlandhai', 'Moschusochse', 'Elch', 'Hermelin', 'Vielfraß', 'Husky', 'Schlittenhund', 'Grönlandhund', 'Albatros', 'Möwe', 'Eismöve', 'Eistaucher', 'Schneeammer', 'Eiderente', 'Schneehuhn', 'Sturmvogel', 'Eissturmvogel', 'Lemming', 'Papageitaucher', 'Krabbentaucher', 'Königskrabbe', 'Krabbe', 'Garnele', 'Kabeljau', 'Dorsch', 'Hering', 'Seelachs', 'Schneeleopard', 'Klapprobbe', 'Sattelrobbe', 'Ringelrobbe'], syn: {'Eisfuchs': 'Polarfuchs', 'Polarhase': 'Schneehase', 'Schwertwal': 'Orca', 'Weißwal': 'Beluga', 'Polarbär': 'Eisbär', 'Kamtschatkakrabbe': 'Königskrabbe'} },
  { f: 'Nenne eine Blume.', a: ['Rose', 'Tulpe', 'Sonnenblume', 'Löwenzahn', 'Nelke', 'Narzisse', 'Margerite', 'Gänseblümchen', 'Lilie', 'Orchidee', 'Geranie', 'Petunie', 'Dahlie', 'Ringelblume', 'Astern', 'Chrysantheme', 'Begonie', 'Fleißiges Lieschen', 'Hyazinthe', 'Mohn', 'Krokus', 'Glockenblume', 'Kornblume', 'Fuchsie', 'Rittersporn', 'Gladiole', 'Veilchen', 'Seerose', 'Edelweiß', 'Schneeglöckchen', 'Vergissmeinnicht', 'Löwenmäulchen', 'Stockrose', 'Akelei', 'Lavendel', 'Primel', 'Schlüsselblume', 'Buschwindröschen', 'Anemone', 'Iris', 'Pfingstrose', 'Christrose', 'Freesie', 'Ranunkel', 'Gerbera', 'Tagetes', 'Klee', 'Schleierkraut', 'Salbei', 'Funkie', 'Aster'], syn: {'Weihnachtsrose': 'Christrose', 'Klatschmohn': 'Mohn', 'Osterglocke': 'Narzisse', 'Löwenmaul': 'Löwenmäulchen'} },
  { f: 'Nenne einen Baum.', a: ['Eiche', 'Birke', 'Kiefer', 'Fichte', 'Buche', 'Hainbuche', 'Linde', 'Ahorn', 'Bergahorn', 'Feldahorn', 'Apfelbaum', 'Birnbaum', 'Kirschbaum', 'Pflaumenbaum', 'Zwetschgenbaum', 'Aprikosenbaum', 'Pfirsichbaum', 'Mandelbaum', 'Nussbaum', 'Kastanie', 'Palme', 'Pappel', 'Zitterpappel', 'Weide', 'Silberweide', 'Trauerweide', 'Ulme', 'Platane', 'Tanne', 'Lärche', 'Douglasie', 'Zirbelkiefer', 'Eibe', 'Erle', 'Esche', 'Wacholder', 'Haselstrauch', 'Holunder', 'Lebensbaum', 'Zypresse', 'Mammutbaum', 'Ginkgo', 'Bambus', 'Ölbaum', 'Feigenbaum', 'Magnolie', 'Judasbaum', 'Kornelkirsche', 'Mispel', 'Quitte', 'Robinie', 'Stechpalme', 'Lorbeer', 'Buchsbaum', 'Traubenkirsche', 'Mehlbeere', 'Eberesche'], syn: {'Vogelbeere': 'Eberesche', 'Sequoia': 'Mammutbaum', 'Espe': 'Pappel', 'Rosskastanie': 'Kastanie', 'Roßkastanie': 'Kastanie', 'Thuja': 'Lebensbaum', 'Zirbe': 'Zirbelkiefer', 'Olivbaum': 'Ölbaum'} },
  { f: 'Nenne ein Wetterphänomen.', a: ['Regen', 'Schnee', 'Gewitter', 'Blitz', 'Donner', 'Nebel', 'Hagel', 'Sturm', 'Sonnenschein', 'Sonne', 'Regenbogen', 'Reif', 'Graupel', 'Wolke', 'Wirbelsturm', 'Tornado', 'Taifun', 'Hurrikan', 'Zyklon', 'Orkan', 'Frost', 'Tau', 'Glatteis', 'Blitzeis', 'Platzregen', 'Schauer', 'Nieselregen', 'Sprühregen', 'Eisregen', 'Dauerregen', 'Landregen', 'Wolkenbruch', 'Schneesturm', 'Schneeschauer', 'Schneetreiben', 'Sandsturm', 'Föhn', 'Böen', 'Dunst', 'Schwüle', 'Hitze', 'Kälte', 'Hoch', 'Tief', 'Bodennebel', 'Hagelschauer', 'Aprilwetter', 'Schmuddelwetter', 'Kaiserwetter', 'Lawine'], syn: {'Tiefdruckgebiet': 'Tief', 'Hochdruckgebiet': 'Hoch', 'Regenguß': 'Landregen', 'Sprühnebel': 'Sprühregen'} },
  { f: 'Nenne ein Tier auf dem Bauernhof.', a: ['Kuh', 'Rind', 'Kalb', 'Färse', 'Schwein', 'Eber', 'Sau', 'Huhn', 'Henne', 'Küken', 'Pferd', 'Pony', 'Hengst', 'Stute', 'Fohlen', 'Schaf', 'Lamm', 'Widder', 'Bock', 'Ziege', 'Ente', 'Gans', 'Katze', 'Kater', 'Hund', 'Welpe', 'Kaninchen', 'Esel', 'Maultier', 'Maulesel', 'Stier', 'Ochse', 'Puter', 'Hahn', 'Ziegenbock', 'Zicklein', 'Ferkel', 'Biene', 'Taube', 'Wachtel', 'Perlhuhn', 'Yak', 'Lama', 'Alpaka', 'Wasserbüffel', 'Büffel', 'Bison', 'Truthahn', 'Strauß', 'Heidschnucke'], syn: {'Gockel': 'Hahn', 'Pute': 'Puter', 'Kücken': 'Küken', 'Schafbock': 'Widder', 'Muli': 'Maultier', 'Rinder': 'Kuh'} },
  { f: 'Nenne ein Reptil.', a: ['Schlange', 'Echse', 'Schildkröte', 'Krokodil', 'Alligator', 'Kaiman', 'Nilkrokodil', 'Leguan', 'Felsenleguan', 'Gecko', 'Kronengecko', 'Tokeh', 'Chamäleon', 'Waran', 'Basilisk', 'Natter', 'Ringelnatter', 'Würfelnatter', 'Äskulapnatter', 'Viper', 'Hornviper', 'Sandviper', 'Kobra', 'Königskobra', 'Mamba', 'Boa', 'Hundskopfboa', 'Anakonda', 'Python', 'Tigerpython', 'Riesenschlange', 'Eidechse', 'Klapperschlange', 'Brillenschlange', 'Zauneidechse', 'Mauereidechse', 'Waldeidechse', 'Kreuzotter', 'Skink', 'Blindschleiche', 'Seeschlange', 'Strumpfbandnatter', 'Gavial', 'Bartagame', 'Galapagosschildkröte', 'Riesenschildkröte', 'Meeresschildkröte', 'Lederschildkröte', 'Sumpfschildkröte', 'Taubenschlängchen'], syn: {'Galapagos': 'Galapagosschildkröte'} },
  { f: 'Nenne eine Sportart im Wasser.', a: ['Schwimmen', 'Brustschwimmen', 'Rückenschwimmen', 'Kraulen', 'Freiwasserschwimmen', 'Wasserball', 'Wasserpolo', 'Tauchen', 'Gerätetauchen', 'Schnorcheln', 'Turmspringen', 'Klippenspringen', 'Kunstspringen', 'Wassergymnastik', 'Rudern', 'Kanufahren', 'Surfen', 'Wellenreiten', 'Kitesurfen', 'Windsurfen', 'Wasserski', 'Jetski', 'Segeln', 'Kajak', 'Kanupolo', 'Rafting', 'Synchronschwimmen', 'Bodyboard', 'Wakeboarden', 'Angeln', 'Paddeln', 'Paddelboot', 'Fliegenfischen', 'Rettungsschwimmen', 'Flossenschwimmen', 'Tretbootfahren', 'Drachenbootfahren', 'Eistauchen', 'Apnoetauchen', 'Eisbaden', 'Unterwasserrugby', 'Unterwasserhockey', 'Stand-Up-Paddling', 'Planschen', 'Baden', 'Wassertreten', 'Wasserrutschen', 'Blobbing', 'Bodysurfen', 'Ruderregatta'], syn: {'Wasserskilaufen': 'Wasserski', 'SUP': 'Stand-Up-Paddling', 'Wasseraerobic': 'Wassergymnastik', 'Kanadier': 'Kanufahren'} },
  { f: 'Nenne einen Beruf mit Tieren.', a: ['Tierarzt', 'Tierärztin', 'Tierpfleger', 'Wildtierpfleger', 'Hundetrainer', 'Hundeschulleiter', 'Tiertrainer', 'Bauer', 'Landwirt', 'Jäger', 'Imker', 'Imkerin', 'Fischer', 'Fischzüchter', 'Falkner', 'Falknerin', 'Hundefriseur', 'Hundefriseuse', 'Hundesitter', 'Reitlehrer', 'Reitstallbesitzer', 'Ponyhofbesitzer', 'Schäfer', 'Zoowärter', 'Zoologe', 'Tierfotograf', 'Katzensitter', 'Wildhüter', 'Förster', 'Tierschützer', 'Reittherapeut', 'Pferdewirt', 'Pferdepfleger', 'Delphintrainer', 'Tierheimhelfer', 'Tierheimpfleger', 'Tierheimleiter', 'Viehhüter', 'Geflügelzüchter', 'Hundezüchter', 'Stallmeister', 'Stallbursche', 'Melker', 'Sennerin', 'Hufschmied', 'Sattler', 'Polizeihundeführer', 'Rettungshundeführer', 'Militärhundeführer', 'Kynologe'], syn: {'Veterinär': 'Tierarzt', 'Tiermediziner': 'Tierarzt', 'Landwirtin': 'Landwirt'} },
  { f: 'Was machst du gern im Park?', a: ['Spazieren', 'Spazierengehen', 'Gassi gehen', 'Picknick', 'Spielen', 'Verstecken spielen', 'Fangen spielen', 'Joggen', 'Nordic Walking', 'Radfahren', 'Enten füttern', 'Lesen', 'Ball spielen', 'Federball', 'Badminton', 'Fußball', 'Volleyball', 'Yoga', 'Tai Chi', 'Pilates', 'Qigong', 'Frisbee', 'Hula Hoop', 'Gummitwist', 'Gummihüpfen', 'Seilspringen', 'Stelzenlaufen', 'Eis essen', 'Grillen', 'Schaukeln', 'Sandkasten', 'Skatern', 'Toben', 'Fotografieren', 'Boule', 'Kreide malen', 'Malen', 'Zeichnen', 'Musik hören', 'Slackline', 'Meditieren', 'Singen', 'Nickerchen', 'Sonnenbaden', 'Bäume klettern', 'Baumhaus bauen', 'Hütten bauen', 'Steine sammeln', 'Vögel beobachten', 'Wolken beobachten'], syn: {'Picknicken': 'Picknick', 'Spaziergang': 'Spazieren', 'Walken': 'Nordic Walking', 'Buch lesen': 'Lesen'} },
  { f: 'Nenne etwas, das fliegen kann.', a: ['Vogel', 'Flugzeug', 'Kampfflugzeug', 'Düsenjet', 'Drohne', 'Drachen', 'Biene', 'Wespe', 'Hummel', 'Hornisse', 'Heißluftballon', 'Fesselballon', 'Luftballon', 'Papierflieger', 'Fledermaus', 'Libelle', 'Motte', 'Nachtfalter', 'Schmetterling', 'Rakete', 'Hubschrauber', 'Engel', 'Gleitschirm', 'Hängegleiter', 'Ultraleichtflugzeug', 'Fallschirm', 'Albatros', 'Kolibri', 'Falke', 'Adler', 'Schwalbe', 'Storch', 'Möwe', 'Nachtigall', 'Amsel', 'Segelflugzeug', 'Luftschiff', 'Zeppelin', 'Satellit', 'Sternschnuppe', 'Komet', 'Superheld', 'Superman', 'Hexe', 'Gespenst', 'Ufo', 'Boomerang', 'Frisbee', 'Pusteblume', 'Samen'], syn: {'Helikopter': 'Hubschrauber', 'Ballon': 'Luftballon'} },
  { f: 'Nenne etwas, das im Wasser schwimmt.', a: ['Boot', 'Ente', 'Fisch', 'Blatt', 'Luftballon', 'Badeente', 'Luftmatratze', 'Wassernudel', 'Schiff', 'Kahn', 'Kanu', 'Tretboot', 'Segelboot', 'Motorboot', 'Ruderboot', 'Paddelboot', 'Katamaran', 'Yacht', 'Fähre', 'Ausflugsdampfer', 'Ast', 'Zweig', 'Stock', 'Korken', 'Floß', 'Surfbrett', 'Schwimmbrett', 'Quietscheente', 'Seifenboot', 'Gummiboot', 'Schlauchboot', 'Papierschiffchen', 'Schwimmflügel', 'Schwimmring', 'Rettungsring', 'Rettungsinsel', 'Badeball', 'Wasserball', 'Schwan', 'Seerose', 'Schilf', 'Schwamm', 'Strohhalm', 'Stroh', 'Holz', 'Plastikflasche', 'Eiswürfel', 'Feder', 'Badeinsel', 'Seifenblase'], syn: {'Gummiente': 'Badeente', 'Dinghi': 'Schlauchboot', 'Wassermatratze': 'Luftmatratze', 'Flöz': 'Floß'} },
  { f: 'Was machst du am Strand?', a: ['Sandburg bauen', 'Schwimmen', 'Sonnenbaden', 'Muscheln sammeln', 'Spazierengehen', 'Strandspaziergang', 'Ball spielen', 'Baden', 'Surfen', 'Wellenreiten', 'Bodyboarden', 'Volleyball', 'Beachvolleyball', 'Beachsoccer', 'Strandfußball', 'Badminton', 'Federball', 'Picknick', 'Steine sammeln', 'Bernstein suchen', 'Grabeln', 'Buddeln', 'Strandkorb', 'Kiten', 'Schnorcheln', 'Stand-Up-Paddling', 'Pedalo', 'Frisbee', 'Planschen', 'Wellen springen', 'Krabben fangen', 'Lesen', 'Faulenzen', 'Dösen', 'Nickerchen', 'Entspannen', 'Chillen', 'Grillen', 'Fotos machen', 'Selfie machen', 'Barfußlaufen', 'Freunde treffen', 'Musik hören', 'Joggen', 'Wattwandern', 'Seehunde beobachten', 'Wasserschlacht', 'Sandkuchen backen', 'Strandgymnastik', 'Strandgut sammeln'], syn: {'Sandburgen bauen': 'Sandburg bauen', 'SUP': 'Stand-Up-Paddling'} },
  { f: 'Was machst du im Herbst?', a: ['Laub harken', 'Drachen steigen', 'Kürbis schnitzen', 'Pilze sammeln', 'Kastanien sammeln', 'Haselnüsse sammeln', 'Kürbissuppe kochen', 'Kürbisfeld besuchen', 'Halloween feiern', 'Verkleiden', 'Süßes oder Saures', 'Gruselgeschichten erzählen', 'Basteln', 'Spazieren gehen', 'Herbstspaziergang', 'Waldspaziergang', 'Wandern', 'Tee trinken', 'Kuscheln', 'Laterne basteln', 'Laternenumzug', 'Laternenlieder singen', 'St. Martin feiern', 'Martinslieder singen', 'Erntedank feiern', 'Blätter hüpfen', 'Blätter pressen', 'Igel helfen', 'Igelhaus bauen', 'Vogelfüttern', 'Vogelfutter basteln', 'Vogelhaus bauen', 'Insektenhotel bauen', 'Eichhörnchen füttern', 'Wild beobachten', 'Maronen rösten', 'Kastanienmännchen basteln', 'Apfelernte', 'Apfelsaft pressen', 'Weinlese', 'Zwetschgenkuchen backen', 'Zwiebelkuchen backen', 'Eichel sammeln', 'Vogelzug beobachten', 'Herbstferien', 'Feuerholz stapeln', 'Lagerfeuer machen', 'Stockbrot grillen', 'Kerzen anzünden', 'Blumenzwiebeln pflanzen'], syn: {'Drachen steigen lassen': 'Drachen steigen', 'St Martin': 'St. Martin feiern', 'Gruseln': 'Gruselgeschichten erzählen'} },
  { f: 'Was machst du im Frühling?', a: ['Blumen pflanzen', 'Blumen gießen', 'Samen säen', 'Beet anlegen', 'Eier färben', 'Ostereier bemalen', 'Eier suchen', 'Ostereiersuche', 'Eier verstecken', 'Osterbasteln', 'Osternest basteln', 'Osterdeko basteln', 'Osterkranz binden', 'Fenster putzen', 'Frühjahrsputz', 'Radfahren', 'Fahrradreifen pumpen', 'Fahrrad putzen', 'Spazieren gehen', 'Frühlingswanderung', 'Spazierengehen', 'Garten umgraben', 'Balkon bepflanzen', 'Balkon fegen', 'Terrasse fegen', 'Bienen beobachten', 'Kuckuck hören', 'Wäsche auhängen', 'Drachen steigen', 'Pfützen hüpfen', 'Osterfeuer', 'Maibaum aufstellen', 'Unkraut jäten', 'Hecke schneiden', 'Rasen mähen', 'Rasen säen', 'Kräuter pflanzen', 'Tomaten pflanzen', 'Gurken pflanzen', 'Salat pflanzen', 'Zucchini pflanzen', 'Erdbeeren pflanzen', 'Kompost umsetzen', 'Schwalben beobachten', 'Vögel beobachten', 'Schmetterlinge suchen', 'Frühlingsblumen suchen', 'Palmkätzchen sammeln', 'Kirschblüten anschauen', 'Regenwürmer sammeln', 'Nistkästen aufhängen'], syn: {'Ostereier suchen': 'Eier suchen', 'Rasenmähen': 'Rasen mähen', 'Unkraut zupfen': 'Unkraut jäten'} },
  { f: 'Nenne ein Möbelstück.', a: ['Tisch', 'Stuhl', 'Sofa', 'Couch', 'Doppelbett', 'Einzelbett', 'Kinderbett', 'Bett', 'Schrank', 'Wandregal', 'Schuhregal', 'Regal', 'Bürostuhl', 'Schreibtisch', 'Küchenschrank', 'Kommode', 'Bücherregal', 'Ohrensessel', 'Schaukelstuhl', 'Klappstuhl', 'Sessel', 'Beistelltisch', 'Couchtisch', 'Nachttisch', 'Esstisch', 'Wandspiegel', 'Standspiegel', 'Spiegel', 'Fußhocker', 'Schemel', 'Barhocker', 'Hocker', 'Vitrine', 'Kleiderständer', 'Kleiderschrank', 'Sitzbank', 'Garderobe', 'Gartenbank', 'Bank', 'Truhe', 'Theke', 'Einbauküche', 'Sideboard', 'Zeitungsständer', 'Anrichte', 'Schrankwand', 'Sekretär', 'Sitzsack', 'Hängematte', 'Hängesessel', 'Sonnenliege', 'Gartenstuhl', 'Wasserbett', 'Klavier'] },
  { f: 'Nenne ein Küchengerät.', a: ['Gefrierschrank', 'Kühlschrank', 'Gasherd', 'Cerankochfeld', 'Induktionskochfeld', 'Herd', 'Backofen', 'Toaster', 'Teekocher', 'Heißwasserspender', 'Wasserkocher', 'Mixer', 'Kaffeemühle', 'Milchaufschäumer', 'Wassersprudler', 'Kaffeemaschine', 'Spülmaschine', 'Geschirrspüler', 'Mikrowelle', 'Handrührgerät', 'Stabmixer', 'Küchenmaschine', 'Fritteuse', 'Airfryer', 'Dampfgarer', 'Eieruhr', 'Eierkocher', 'Küchenspüle', 'Abfallzerkleinerer', 'Dunstabzugshaube', 'Saftpresse', 'Zitruspresse', 'Entsafter', 'Nudelmaschine', 'Brotbackautomat', 'Eismaschine', 'Joghurtbereiter', 'Waffeleisen', 'Sandwichmaker', 'Knoblauchpresse', 'Dosenöffner', 'Küchenwaage', 'Elektrogrill', 'Raclette', 'Fleischwolf', 'Schnellkochtopf', 'Dampfreiniger', 'Vakuumierer', 'Sous-vide-Garer', 'Wasserfilter', 'Slowcooker', 'Dörrautomat'], syn: {'Kapselmaschine': 'Kaffeemaschine', 'Espressomaschine': 'Kaffeemaschine', 'Pürierstab': 'Stabmixer', 'Standmixer': 'Mixer', 'E-Herd': 'Herd', 'Heißluftfritteuse': 'Airfryer', 'Handmixer': 'Handrührgerät'} },
  { f: 'Nenne eine Haushaltsaufgabe.', a: ['Wäsche sortieren', 'Wäsche waschen', 'Geschirrspüler einräumen', 'Abwaschen', 'Wischen', 'Staubsaugen', 'Kochen', 'Einkaufen', 'Schrank einräumen', 'Spielzeug aufräumen', 'Keller aufräumen', 'Aufräumen', 'Treppe fegen', 'Teppich klopfen', 'Fegen', 'Bügeln', 'Wäsche aufhängen', 'Bett beziehen', 'Bett machen', 'Müll trennen', 'Briefkasten leeren', 'Müll rausbringen', 'Lüften', 'Fenster putzen', 'Toilette putzen', 'Blumen umpflanzen', 'Blumen gießen', 'Hecke schneiden', 'Laub rechen', 'Rasen mähen', 'Tisch decken', 'Staubwischen', 'Bad putzen', 'Wäsche falten', 'Spülmaschine ausräumen', 'Unkraut jäten', 'Autos waschen', 'Kühlschrank abtauen', 'Backofen reinigen', 'Kühlschrank putzen', 'Kaminholz holen', 'Schnee schaufeln', 'Spinnweben entfernen', 'Hund ausführen', 'Katze füttern', 'Wand streichen', 'Zaun streichen', 'Renovieren', 'Reparieren', 'Glühbirnen wechseln', 'Staubsauger leeren'], syn: {'Abstauben': 'Staubwischen'} },
  { f: 'Nenne ein Werkzeug.', a: ['Hammer', 'Blechschere', 'Säge', 'Bithalter', 'Schraubenzieher', 'Handbohrer', 'Kurbelbohrer', 'Bohrmaschine', 'Seitenschneider', 'Abisolierzange', 'Wasserpumpenzange', 'Crimpzange', 'Schraubstock', 'Zange', 'Bohrer', 'Raspel', 'Feile', 'Winkel', 'Messschieber', 'Wasserwaage', 'Ringschlüssel', 'Gabelschlüssel', 'Steckschlüssel', 'Ratsche', 'Drehmomentschlüssel', 'Schlagschrauber', 'Schraubenschlüssel', 'Inbusschlüssel', 'Axt', 'Meißel', 'Maßband', 'Zollstock', 'Akkuschrauber', 'Kneifzange', 'Rohrzange', 'Beitel', 'Spaten', 'Grabegabel', 'Schaufel', 'Hacke', 'Sichel', 'Rechen', 'Schleifpapier', 'Schraubzwinge', 'Gartenschere', 'Astschere', 'Schubkarre', 'Leiter', 'Werkzeugkiste', 'Dübel', 'Multitool', 'Dremel', 'Heißklebepistole', 'Lötkolben', 'Schweißgerät', 'Gasbrenner', 'Maurerkelle'], syn: {'Harke': 'Rechen'} },
  { f: 'Nenne etwas auf einem Schreibtisch.', a: ['Laptop', 'Tablet', 'Computer', 'Bildschirm', 'Tastatur', 'Maus', 'Mauspad', 'Schreibtischlampe', 'Lampe', 'Notizbuch', 'Klebezettel', 'Zettel', 'Notizzettel', 'Füller', 'Textmarker', 'Fineliner', 'Buntstifte', 'Wachsmalstifte', 'Filzstifte', 'Stiftebecher', 'Stifte', 'Bleistift', 'Kugelschreiber', 'Korrekturstift', 'Tintenfass', 'Radiergummi', 'Spitzer', 'Kalender', 'Telefon', 'Familienfotos', 'Bilderrahmen', 'Papierstapel', 'Ordner', 'Schere', 'Mikrofon', 'Lautsprecher', 'Webcam', 'Kopfhörer', 'Geodreieck', 'Zirkel', 'Lineal', 'Tasse', 'Heftlocher', 'Hefter', 'Tacker', 'Ladegerät', 'Ladekabel', 'Festplatte', 'USB-Stick', 'Antistressball', 'Pflanze', 'Papierkorb', 'Brille', 'Wecker', 'Tischuhr', 'Klebestift', 'Tesafilm', 'Schreibtischunterlage'], syn: {'Monitor': 'Bildschirm'} },
  { f: 'Nenne ein Kleidungsstück.', a: ['Cargohose', 'Hose', 'Shirt', 'Pullover', 'Kapuzenpullover', 'Jeansjacke', 'Lederjacke', 'Regenjacke', 'Fleecejacke', 'Daunenjacke', 'Jacke', 'Strickjacke', 'Parka', 'Regenmantel', 'Anorak', 'Mantel', 'Abendkleid', 'Kleid', 'Rock', 'Strümpfe', 'Socken', 'Strumpfhose', 'Schal', 'Mütze', 'Handschuhe', 'Jeans', 'Jogginghose', 'Leggings', 'Pyjama', 'Hemd', 'Bluse', 'Weste', 'Blazer', 'Anzug', 'Fliege', 'Krawatte', 'Hosenträger', 'Gürtel', 'Shorts', 'Badehose', 'Overall', 'Latzhose', 'Stiefeletten', 'Pumps', 'Ballerinas', 'Pantoletten', 'Schuhe', 'Hausschuhe', 'Stiefel', 'Gummistiefel', 'Unterhemd', 'Unterwäsche', 'Dirndl', 'Lederhose', 'Schürze'], syn: {'Hoodie': 'Kapuzenpullover', 'Beanie': 'Mütze'} },
  { f: 'Was ziehst du im Sommer an?', a: ['Jeansshorts', 'Shorts', 'Bikini', 'Espadrilles', 'Holzsandalen', 'Römersandalen', 'Sandalen', 'Badeanzug', 'Panamahut', 'Cowboyhut', 'Sonnenhut', 'Strohhut', 'Badehose', 'Kurzarmshirt', 'Kurzarmhemd', 'Hawaiihemd', 'Karohemd', 'Leinenshirt', 'UV-Shirt', 'T-Shirt', 'Sonnenbrille', 'Cap', 'Sommerrock', 'Minirock', 'Blumenrock', 'Rock', 'Flipflops', 'Wasserschuhe', 'Badeschuhe', 'Zehentrenner', 'Trägerkleid', 'Maxikleid', 'Minikleid', 'Sommerkleid', 'Muskelshirt', 'Spaghettitop', 'Crop-Top', 'Bustier', 'Tanktop', 'Trägertop', 'Sneaker', 'Caprihose', 'Bermudas', 'Leinenhemd', 'Leinenhose', 'Bademantel', 'Badeslip', 'Halstuch', 'Bademütze', 'Sarong', 'Schwimmflügel', 'Schwimmweste', 'Neoprenanzug', 'Turnhose', 'Radlerhose', 'Jogginghose'], syn: {'Pareo': 'Sarong', 'Badeschlappen': 'Flipflops'} },
  { f: 'Nenne eine Kopfbedeckung.', a: ['Strickmütze', 'Häkelmütze', 'Zipfelmütze', 'Mütze', 'Fedora', 'Fischerhut', 'Anglerhut', 'Trachtenhut', 'Matrosenhut', 'Hexenhut', 'Hut', 'Cap', 'Basecap', 'Motorradhelm', 'Ritterhelm', 'Sturzhelm', 'Bauhelm', 'Schutzhelm', 'Polizeihelm', 'Pickelhaube', 'Helm', 'Reithelm', 'Skihelm', 'Bandana', 'Kippa', 'Schleier', 'Kopftuch', 'Turban', 'Diadem', 'Tiara', 'Blumenkranz', 'Lorbeerkranz', 'Krone', 'Zylinder', 'Sombrero', 'Piratenhut', 'Cowboyhut', 'Schirmmütze', 'Offiziersmütze', 'Baskenmütze', 'Strohhut', 'Panamahut', 'Sonnenhut', 'Nikolausmütze', 'Zauberhut', 'Duschkappe', 'Sturmhaube', 'Schlafhaube', 'Papierhut', 'Fahrradhelm', 'Tropenhelm', 'Feuerwehrhelm', 'Hütchen', 'Narrenkappe', 'Stirnband', 'Haarreif'], syn: {'Kappe': 'Cap'} },
  { f: 'Nenne ein Körperteil.', a: ['Schädel', 'Hinterkopf', 'Kopf', 'Hüfte', 'Bauch', 'Oberarm', 'Unterarm', 'Arm', 'Oberschenkel', 'Schienbein', 'Bein', 'Handgelenk', 'Handfläche', 'Faust', 'Fingernagel', 'Hand', 'Knöchel', 'Zehennagel', 'Fuß', 'Adamsapfel', 'Schlüsselbein', 'Hals', 'Augenbraue', 'Wimpern', 'Auge', 'Ohrläppchen', 'Ohr', 'Nase', 'Lippen', 'Kiefer', 'Mund', 'Zahn', 'Zunge', 'Haare', 'Kniescheibe', 'Knie', 'Ellbogen', 'Schulter', 'Rücken', 'Finger', 'Daumen', 'Po', 'Ferse', 'Schläfe', 'Stirn', 'Wange', 'Kinn', 'Nacken', 'Rippen', 'Brust', 'Herz', 'Magen', 'Zeh', 'Lunge', 'Leber', 'Niere', 'Gehirn'] },
  { f: 'Nenne etwas gegen Schnupfen.', a: ['Ingwertee', 'Salbei', 'Tee', 'Kamillentee', 'Taschentücher', 'Inhalieren', 'Hustensaft', 'Schleimlöser', 'Hustenbonbon', 'Nasenspray', 'Ruhe', 'Schlafen', 'Aufguss', 'Schwitzkur', 'Sauna', 'Dampfbad', 'Ingwer', 'Hühnersuppe', 'Orangensaft', 'Viel Trinken', 'Meersalz', 'Gurgeln', 'Wärmekissen', 'Kirschkernkissen', 'Körnerkissen', 'Wärmflasche', 'Zwiebelwickel', 'Kartoffelwickel', 'Brustwickel', 'Wadenwickel', 'Halswickel', 'Erkältungsbad', 'Zitrone', 'Honig', 'Heiße Milch', 'Föhn', 'Frische Luft', 'Vitamintabletten', 'Zinktabletten', 'Halswehtabletten', 'Massage', 'Spaziergang', 'Nasendusche', 'Infrarotlampe', 'Rotlicht', 'Baldrian', 'Spitzwegerich', 'Lindenblütentee', 'Holunderblütentee', 'Rettichsaft', 'Propolis', 'Arztbesuch'], syn: {'Fencheltee': 'Tee', 'Erkältungstee': 'Tee', 'Nasentropfen': 'Nasenspray'} },
  { f: 'Nenne ein Gefühl.', a: ['Freude', 'Glückseligkeit', 'Glück', 'Panik', 'Nervosität', 'Aufregung', 'Angst', 'Hass', 'Wut', 'Ärger', 'Kummer', 'Enttäuschung', 'Wehmut', 'Melancholie', 'Trauer', 'Überraschung', 'Abscheu', 'Ekel', 'Stolz', 'Missgunst', 'Neid', 'Eifersucht', 'Verliebtheit', 'Liebe', 'Langeweile', 'Stress', 'Zuversicht', 'Hoffnung', 'Feigheit', 'Mut', 'Heimweh', 'Einsamkeit', 'Verzweiflung', 'Sehnsucht', 'Scham', 'Verlegenheit', 'Erleichterung', 'Dankbarkeit', 'Wohlbefinden', 'Zufriedenheit', 'Tatendrang', 'Begeisterung', 'Gelassenheit', 'Staunen', 'Respekt', 'Bewunderung', 'Sympathie', 'Gier', 'Neugier', 'Fassungslosigkeit'], syn: {'Frust': 'Ärger', 'Zorn': 'Wut'} },
  { f: 'Nenne etwas Weiches.', a: ['Kissen', 'Kuscheltier', 'Teddy', 'Plüsch', 'Kaschmir', 'Wolle', 'Frottee', 'Fleece', 'Baumwolle', 'Teppich', 'Schaumkuss', 'Baiser', 'Marshmallow', 'Tüll', 'Spitze', 'Samt', 'Ohropax', 'Watte', 'Schwamm', 'Creme', 'Körperlotion', 'Sahne', 'Seide', 'Grießbrei', 'Joghurt', 'Pudding', 'Decke', 'Feder', 'Daunen', 'Moos', 'Gummi', 'Silikon', 'Schleim', 'Filz', 'Badetuch', 'Bademantel', 'Feuchttuch', 'Serviette', 'Küchenrolle', 'Handtuch', 'Fell', 'Katzenfell', 'Frischkäse', 'Camembert', 'Butter', 'Quark', 'Seifenblase', 'Stoffpuppe', 'Talkum', 'Windel', 'Apfelmus'] },
  { f: 'Nenne etwas Hartes.', a: ['Gestein', 'Sandstein', 'Kies', 'Schotter', 'Stein', 'Fels', 'Zement', 'Mörtel', 'Mauerwerk', 'Beton', 'Kupfer', 'Aluminium', 'Titan', 'Blei', 'Zink', 'Gusseisen', 'Metall', 'Eisen', 'Stahl', 'Diamant', 'Glas', 'Granit', 'Knochen', 'Zahn', 'Walnuss', 'Kirschkern', 'Nussschale', 'Kachel', 'Fliese', 'Ziegel', 'Holz', 'Eiszapfen', 'Frost', 'Eis', 'Marmor', 'Tafelschokolade', 'Keks', 'Knäckebrot', 'Brotkruste', 'Zwieback', 'Porzellan', 'Kieselstein', 'Horn', 'Geweih', 'Hufeisen', 'Basalt', 'Backstein', 'Nagel', 'Schraube', 'Kandiszucker', 'Panzer', 'Muschelschale', 'Schneckenhaus'] },
  { f: 'Nenne etwas Langes.', a: ['Boa', 'Natter', 'Blindschleiche', 'Schlange', 'Krokodil', 'Giraffe', 'ICE', 'Zug', 'Nil', 'Rhein', 'Donau', 'Amazonas', 'Fluss', 'Hängebrücke', 'Brücke', 'Straße', 'Autobahn', 'Stau', 'Spaghetti', 'Bandnudeln', 'Baguette', 'Krawatte', 'Schwanenhals', 'Giraffenhals', 'Wal', 'Regenwurm', 'Faden', 'Garn', 'Seil', 'Schnürsenkel', 'Band', 'Schal', 'Kabel', 'Schnur', 'Korridor', 'Wanderweg', 'Lebensweg', 'Weg', 'Tunnel', 'Achterbahn', 'Rodelbahn', 'Sprungturm', 'Zopf', 'Pferdeschwanz', 'Perücke', 'Schneise', 'Warteschlange', 'Dinosaurier', 'Marathon', 'Roman'] },
  { f: 'Nenne etwas Kleines.', a: ['Ameise', 'Laus', 'Milbe', 'Zecke', 'Floh', 'Krümel', 'Linse', 'Erbse', 'Knopf', 'Stecknadel', 'Fruchtfliege', 'Mücke', 'Sand', 'Sandkorn', 'Staubkorn', 'Reiskorn', 'Pfefferkorn', 'Senfkorn', 'Leinsamen', 'Kürbiskern', 'Hirsekorn', 'Punkt', 'Komma', 'Koralle', 'Muschel', 'Perle', 'Puzzlestück', 'Hamster', 'Spitzmaus', 'Wiesel', 'Maus', 'Kieselstein', 'Blutstropfen', 'Tropfen', 'Ziffer', 'Buchstabe', 'Gänseblümchen', 'Daumennagel', 'Blattlaus', 'Sesamkorn', 'Silberfischchen', 'Assel', 'Käfer', 'Wurm', 'Insekt', 'Splitter', 'Holzspan', 'Erdnuss', 'Fichtennadel', 'Kresse', 'Samen'] },
  { f: 'Nenne etwas Stacheliges.', a: ['Säulenkaktus', 'Feigenkaktus', 'Agave', 'Kaktus', 'Igel', 'Seeigel', 'Rose', 'Karde', 'Distel', 'Stacheldraht', 'Brennnessel', 'Nähnadel', 'Stricknadel', 'Akupunkturnadel', 'Kompassnadel', 'Nadel', 'Schlehdorn', 'Schlehe', 'Weißdorn', 'Dorn', 'Biene', 'Wespe', 'Stachelschwein', 'Brombeerranke', 'Brombeere', 'Stachelbeere', 'Ananas', 'Gräten', 'Fischgräte', 'Stachelrochen', 'Ilex', 'Stechpalme', 'Hecke', 'Dornenhecke', 'Kaktusfeige', 'Fichtennadel', 'Kiefernnadel', 'Spritze', 'Sägezahn', 'Sägeblatt', 'Dornenkrone', 'Klette', 'Granne', 'Ähre', 'Drahtbürste', 'Zahnbürste', 'Palmwedel', 'Stechginster', 'Borretsch', 'Dornbusch', 'Dornröschen'] },
  { f: 'Nenne etwas Lautes.', a: ['Feuerwerk', 'Gewitter', 'Kreissäge', 'Kettensäge', 'Techno', 'Disco', 'Party', 'Rockkonzert', 'Feueralarm', 'Sirene', 'Rauchmelder', 'Alarmanlage', 'Hupe', 'Düsenjet', 'Kampfflugzeug', 'Flugzeug', 'Hubschrauber', 'Rakete', 'Rasenmäher', 'Laubbläser', 'Wecker', 'Glocke', 'Schulglocke', 'Türklingel', 'Kirchenglocken', 'Hundebellen', 'Geschrei', 'Kinderlärm', 'Jubel', 'Gekreische', 'Abbruchhammer', 'Betonmischer', 'Kran', 'Baustelle', 'Presslufthammer', 'Trommeln', 'Orgel', 'Schlagzeug', 'Donner', 'Gong', 'Motorrad', 'Autoscooter', 'Jahrmarkt', 'Rummel', 'Kirmes', 'Feuerwehrauto', 'Rettungswagen', 'Fußballfans', 'Fankurve', 'Generator', 'Notstromaggregat', 'Müllabfuhr', 'Glascontainer', 'S-Bahn', 'Subwoofer'] },
  { f: 'Nenne etwas, das glänzt.', a: ['Goldkette', 'Gold', 'Silberlöffel', 'Silberbesteck', 'Silber', 'Diamant', 'Spiegel', 'Schnee', 'Sternschnuppe', 'Sterne', 'Sonne', 'Kristallglas', 'Fenster', 'Glas', 'Messing', 'Bronze', 'Chrom', 'Ohrringe', 'Armband', 'Halskette', 'Ring', 'Münze', 'Schmuck', 'Kerzenlicht', 'Kerze', 'Kristall', 'Glitzer', 'Klarlack', 'Politur', 'Nagellack', 'Lack', 'Alufolie', 'Seifenblase', 'Katzenaugen', 'Fischschuppen', 'Christbaumkugeln', 'Kronleuchter', 'Lederschuhe', 'Lackschuhe', 'Kupfer', 'Licht', 'Blitz', 'Glut', 'Glühwürmchen', 'Fernseher', 'Handydisplay', 'Touchscreen', 'Strass', 'Perlenkette', 'Eiskristalle'], syn: {'Brilliant': 'Diamant'} },
  { f: 'Nenne etwas, das duftet.', a: ['Blumen', 'Rose', 'Blumenwiese', 'Espresso', 'Cappuccino', 'Kaffee', 'Ätherische Öle', 'Parfum', 'Frisches Brot', 'Apfelkuchen', 'Waffeln', 'Crêpes', 'Kuchen', 'Weihrauch', 'Räucherkerzen', 'Kerze', 'Tannenbaum', 'Zimtsterne', 'Stollen', 'Lebkuchen', 'Vanille', 'Zimt', 'Zitrone', 'Orange', 'Sommerregen', 'Basilikum', 'Rosmarin', 'Dill', 'Petersilie', 'Kräuter', 'Lavendel', 'Pfefferminze', 'Zitronenmelisse', 'Minze', 'Seife', 'Frischer Wäsche', 'Gewürze', 'Räucherstäbchen', 'Popcorn', 'Heiße Schokolade', 'Pralinen', 'Schokolade', 'Bratkartoffeln', 'Gegrilltes', 'Bacon', 'Bratwurst', 'Pizza', 'Suppe', 'Flieder', 'Maiglöckchen', 'Heu', 'Wald'] },
  { f: 'Nenne etwas, das brummt.', a: ['Biene', 'Hummel', 'Motte', 'Maikäfer', 'Mistkäfer', 'Fliege', 'Hornisse', 'Wespe', 'Gefriertruhe', 'Kühlschrank', 'Dieselmotor', 'Motor', 'Motorrad', 'Mofa', 'Moped', 'Motorroller', 'Rasentraktor', 'Traktor', 'Quadrocopter', 'Modellflugzeug', 'Hubschrauber', 'Eisbär', 'Bär', 'Staubsaugroboter', 'Staubsauger', 'Lüfter', 'Föhn', 'Ventilator', 'Trockner', 'Waschmaschine', 'Rasenmäher', 'Lastwagen', 'Müllauto', 'Mähdrescher', 'Kompressor', 'Drohne', 'Lautsprecher', 'Bassgitarre', 'Verstärker', 'Bass', 'Mikrowelle', 'Transformator', 'Brummkreisel', 'Orgel', 'Bohrmaschine', 'Akkuschrauber', 'Kreissäge', 'Kettensäge', 'Laubbläser', 'Computer', 'Server', 'Klimaanlage', 'Wärmepumpe', 'Heizung', 'Kaminofen', 'Zug', 'S-Bahn'] },
  { f: 'Nenne etwas Grünes.', a: ['Rasen', 'Fußballrasen', 'Gras', 'Eiche', 'Birke', 'Linde', 'Fichte', 'Kiefer', 'Baum', 'Gurke', 'Frosch', 'Wald', 'Kleeblatt', 'Klee', 'Kopfsalat', 'Feldsalat', 'Rucola', 'Salat', 'Mangold', 'Spinat', 'Apfel', 'Avocado', 'Romanesco', 'Brokkoli', 'Kiwi', 'Blatt', 'Paprika', 'Zucchini', 'Zuckerschoten', 'Bohnen', 'Moos', 'Alm', 'Wiese', 'Busch', 'Farn', 'Tanne', 'Erbse', 'Krokodil', 'Ampel', 'Efeu', 'Weinreben', 'Hopfen', 'Radieschen', 'Sellerie', 'Lauch', 'Kohlrabi', 'Rosenkohl', 'Spargel', 'Grünkohl', 'Limette', 'Leguan', 'Papagei'] },
  { f: 'Nenne etwas Blaues.', a: ['Himmel', 'Weltmeer', 'Nordsee', 'Ostsee', 'Pazifik', 'Meer', 'Ozean', 'Bodensee', 'Baggersee', 'See', 'Fluss', 'Jeansjacke', 'Jeans', 'Auge', 'Vergissmeinnicht', 'Kornblume', 'Enzian', 'Hyazinthe', 'Hortensie', 'Veilchen', 'Schlumpf', 'Freibad', 'Hallenbad', 'Schwimmbecken', 'Delphin', 'Füller', 'Tinte', 'Kugelschreiber', 'Aquamarin', 'Topas', 'Saphir', 'Gletscher', 'Eisberg', 'Pfeilgiftfrosch', 'Blauwal', 'Blaukehlchen', 'Pflaume', 'Zwetschge', 'Heidelbeere', 'Blaubeere', 'Indigo', 'Kobaltblau', 'Marineblau', 'Himmelblau', 'Türkis', 'Petrol', 'Azurblau', 'Lapislazuli', 'Blaulicht', 'Wasserfall', 'Wasserrutsche', 'Billardtuch'] },
  { f: 'Nenne etwas Rotes.', a: ['Erdbeermarmelade', 'Marmelade', 'Erdbeere', 'Flamme', 'Lagerfeuer', 'Kaminfeuer', 'Feuer', 'Tomatensauce', 'Tomate', 'Rosenblüte', 'Rose', 'Kirsche', 'Herz', 'Roter Apfel', 'Rettungswagen', 'Feuerwehrauto', 'Ampel', 'Peperoni', 'Rote Bete', 'Paprika', 'Tomatensaft', 'Ketchup', 'Himbeere', 'Verbotsschild', 'Stoppschild', 'Preiselbeere', 'Cranberry', 'Johannisbeere', 'Klatschmohn', 'Mohnblume', 'Dahlie', 'Hibiskus', 'Amaryllis', 'Weihnachtsstern', 'Geranie', 'Fliegenpilz', 'Blut', 'Rotwein', 'Lippenstift', 'Rhabarber', 'Traktor', 'Feuerzeug', 'Streichholz', 'Postkasten', 'Abendrot', 'Sonnenuntergang', 'Granatapfel', 'Wassermelone', 'Rote Linsen', 'Kidneybohnen', 'Ferrari', 'Tulpe', 'Sonnenbrand'] },
  { f: 'Nenne etwas Gelbes.', a: ['Sonne', 'Bananenschale', 'Banane', 'Zitronensaft', 'Zitrone', 'Emmentaler', 'Käse', 'Honigwabe', 'Honig', 'Goldbarren', 'Goldfisch', 'Goldregen', 'Goldlack', 'Gold', 'Butter', 'Maisfeld', 'Popcorn', 'Mais', 'Senf', 'Sonnenblume', 'Pusteblume', 'Löwenzahn', 'Kanarienvogel', 'Huhn', 'Küken', 'Minions', 'Omelett', 'Rührei', 'Spiegelei', 'Eigelb', 'Birne', 'Gelbe Karte', 'Taxi', 'Schulbus', 'Tennisball', 'Curry', 'Rapsfeld', 'Raps', 'Warnweste', 'Osternest', 'Osterei', 'Schwamm', 'Narzisse', 'Primel', 'Schlüsselblume', 'Glühwürmchen', 'Zitronenfalter', 'Gummibärchen', 'Brausepulver', 'Honigmelone', 'Kürbis', 'Bagger', 'Mango', 'Weizenbier'] },
  { f: 'Nenne etwas Weißes.', a: ['Schneeflocke', 'Schneekugel', 'Schnee', 'Milchshake', 'Milchreis', 'Kokosmilch', 'Milch', 'Sahne', 'Wolke', 'Papier', 'Toilettenpapier', 'Puderzucker', 'Zucker', 'Reis', 'Kreide', 'Wandfarbe', 'Wand', 'Schwan', 'Schneemann', 'Eisbär', 'Eischnee', 'Ei', 'Milchzahn', 'Zahn', 'Zahnpasta', 'Friedenstaube', 'Taube', 'Kranich', 'Albatros', 'Reiher', 'Schneeeule', 'Möwe', 'Reif', 'Schneeglöckchen', 'Margerite', 'Kissen', 'Brautkleid', 'Vanilleeis', 'Kalk', 'Salz', 'Meersalz', 'Schaf', 'Iglu', 'Perlmutter', 'Zwiebel', 'Knoblauch', 'Blumenkohl', 'Champignons', 'Weiße Schokolade', 'Kokosraspeln', 'Fenchel', 'Panna Cotta'] },
  { f: 'Nenne etwas Schwarzes.', a: ['Holzkohle', 'Grillkohle', 'Brikett', 'Kohle', 'Asche', 'Ruß', 'Nachthimmel', 'Nacht', 'Tusche', 'Tinte', 'Schwarztee', 'Schwarzer Kaffee', 'Schwarzbrot', 'Teer', 'Asphalt', 'Auto', 'Panther', 'Katze', 'Pinguin', 'Kolkrabe', 'Krähe', 'Elster', 'Amsel', 'Kormoran', 'Rabe', 'Klavier', 'Anzug', 'Schiefer', 'Kakao', 'Salmiak', 'Lakritz', 'Pfeffer', 'Aubergine', 'Schwarzwurzel', 'Olive', 'Tafel', 'Tattoo', 'Reifen', 'Sonnenbrille', 'Regenschirm', 'Schwarzes Loch', 'Fledermaus', 'Kaviar', 'Tintenfisch', 'Zartbitterschokolade', 'Dominosteine', 'Schatten', 'Onyx', 'Schwarze Perle', 'Trauerflor', 'Lava'] },
  { f: 'Nenne etwas Rundes.', a: ['Volleyball', 'Handball', 'Beachball', 'Wasserball', 'Ball', 'Fußball', 'Vollmond', 'Mond', 'Untertasse', 'Schüssel', 'Schale', 'Teller', 'Euromünze', 'Münze', 'Zahnrad', 'Rad', 'Reifen', 'Wanduhr', 'Armbanduhr', 'Stoppuhr', 'Uhr', 'Apfel', 'Ballon', 'Murmel', 'Knopf', 'Ring', 'Kringel', 'Kreis', 'Sonne', 'Globus', 'Planet', 'Kugel', 'Bonbon', 'Lutscher', 'Erbse', 'Donut', 'Berliner', 'Pfannkuchen', 'Keks', 'Krapfen', 'Seifenblase', 'Dartscheibe', 'Zielscheibe', 'Hula-Hoop-Reifen', 'Scheibe', 'Brillenglas', 'Pupille', 'Untersetzer', 'Deckel', 'Vase', 'Fass', 'Tonne', 'Mandarine', 'Medaille'] },
  { f: 'Nenne etwas mit Streifen.', a: ['Zebrafisch', 'Zebra', 'Leopard', 'Jaguar', 'Ozelot', 'Luchs', 'Tiger', 'Zebrastreifen', 'Wassermelone', 'Biene', 'Streifenhörnchen', 'Regenbogen', 'QR-Code', 'Barcode', 'Matrosenhemd', 'Ringelhemd', 'Gestreifte Socken', 'Gestreiftes Kleid', 'Clownskostüm', 'Clown', 'Pirat', 'Sonnenhut', 'Rettungsring', 'Waffel', 'Aal', 'Zahnpasta', 'Zuckerstange', 'Streichholzschachtel', 'Streichholz', 'Tapete', 'Leuchtturm', 'Schornstein', 'Verkehrshütchen', 'Ringeltaube', 'Ringelnatter', 'Kornnatter', 'Wachtel', 'Rebhuhn', 'Buntspecht', 'Spatz', 'Wespenspinne', 'Kreuzspinne', 'Startlinie', 'Ziellinie', 'Rennstrecke', 'Streifenwagen', 'Etikett', 'Isolierband', 'Zirkuszelt', 'Wimpelkette', 'Luftschlange', 'Konfetti'], syn: {'Strichcode': 'Barcode'} },
  { f: 'Nenne etwas mit Punkten.', a: ['Siebenpunkt', 'Marienkäfer', 'Pünktchen', 'Fleck', 'Punkt', 'Würfelaugen', 'Würfelbecher', 'Spielwürfel', 'Domino', 'Giraffe', 'Gepard', 'Schmetterling', 'Punktekleid', 'Sternenhimmel', 'Schokoladenfleck', 'Fleckenteppich', 'Stadtplan', 'Schatzkarte', 'Landkarte', 'Lineal', 'Kalender', 'Tabelle', 'Fußball', 'Lotto', 'Lottokugeln', 'Lottoschein', 'Rubbellos', 'Zahlenschloss', 'Telefonnummer', 'Postleitzahl', 'Zahlenreihe', 'Punktesammeln', 'Bingo', 'Bonuspunkte', 'Rechenaufgabe', 'Abakus', 'Rechnung', 'Erfahrungspunkte', 'Schokokeks', 'Braille', 'Spielkarte', 'Glücksrad', 'Twister', 'Meisterschaft', 'Notenblatt', 'Schulnote', 'Bewertungssterne', 'Hotelsterne', 'Asterisk', 'Malzeichen'] },
  { f: 'Nenne etwas, das man kneten kann.', a: ['Knete', 'Plastilin', 'Knetmasse', 'Sauerteig', 'Blätterteig', 'Mürbeteig', 'Rührteig', 'Strudelteig', 'Teig', 'Hefeteig', 'Biskuitteig', 'Quarkteig', 'Kuchenteig', 'Kaugummi', 'Modellierknete', 'Modelliermasse', 'Brotteig', 'Flammkuchenteig', 'Pizzateig', 'Nudelteig', 'Brezelteig', 'Keksteig', 'Schlamm', 'Bienenwachs', 'Kerzenwachs', 'Wachs', 'Lehm', 'Lehmboden', 'Tonerde', 'Fondant', 'Marzipan', 'Salzteig', 'Tontopf', 'Töpferscheibe', 'Keramik', 'Steinzeug', 'Ton', 'Glibber', 'Matsch', 'Schleim', 'Muskel', 'Nacken', 'Knetbrot', 'Knödelteig', 'Kloßteig', 'Schupfnudeln', 'Dampfnudeln', 'Zopfteig', 'Nudelholz', 'Therapieknete'], syn: {'Fimo': 'Knete', 'Playdoh': 'Knete', 'Slime': 'Schleim'} },
  { f: 'Nenne etwas, das piepst.', a: ['Küken', 'Maus', 'Meerschweinchen', 'Vogel', 'Wellensittich', 'Mikrowelle', 'Wecker', 'Eieruhr', 'Handy', 'Timer', 'Smartwatch', 'Fitnesstracker', 'Kühlschrank', 'Waschmaschine', 'Herd', 'Wasserkocher', 'Airfryer', 'Rauchmelder', 'Alarmanlage', 'Auto', 'LKW', 'Bus', 'Straßenbahn', 'E-Scooter', 'Elektroauto', 'Feuerwehrauto', 'Krankenwagen', 'Bagger', 'Kasse', 'Scanner', 'Kartenlesegerät', 'Herzmonitor', 'Fieberthermometer', 'Blutdruckmessgerät', 'Blutzuckermessgerät', 'Defibrillator', 'Backofen', 'Kaffeemaschine', 'Faxgerät', 'Anrufbeantworter', 'Drohne', 'Garagentor', 'Schranke', 'Geschirrspüler', 'Gegensprechanlage', 'Tiptoi', 'Fotoapparat', 'Echolot', 'Fischfinder', 'Parksensor', 'Kassenbon', 'Zeiterfassung', 'Multimeter', 'Laserentfernungsmesser', 'Türsummer', 'Radarwarner', 'Fledermaus'], syn: {'Apple Watch': 'Smartwatch', 'E-Auto': 'Elektroauto'} },
  { f: 'Nenne etwas, das klingelt.', a: ['Glocke', 'Türklingel', 'Fahrradklingel', 'Kirchenglocke', 'Feueralarm', 'Wecker', 'Handy', 'Telefon', 'Münztelefon', 'Faxgerät', 'Hotelklingel', 'Schulglocke', 'Pausengong', 'Kuhglocke', 'Postbote', 'Postkutsche', 'Droschkenklingel', 'Weihnachtsmann', 'Alarmanlage', 'Türsummer', 'Türsprechanlage', 'Boxring', 'Startgong', 'Glockenspiel', 'Klingelton', 'Musikdose', 'Straßenbahn', 'Karussell', 'Eiswagen', 'Bimmelbahn', 'Katzenschelle', 'Schellen', 'Handglocke', 'Schlaguhr', 'Windspiel', 'Rathausglocke', 'Feierabendglocke', 'Glöckchen', 'Schiffsglocke', 'Tempelglocke', 'Sterbeglocke', 'Kirchturmuhr', 'Carillon', 'Glockenblume', 'Fußglocke', 'Schlittenglocken', 'Büroglocke', 'Schellenbaum', 'Klingelbeutel', 'Postillion'], syn: {'Bimmel': 'Bimmelbahn'} },
  { f: 'Nenne etwas, das du täglich benutzt.', a: ['Toilette', 'Toilettenpapier', 'Zahnbürste', 'Zahnpasta', 'Zahnseide', 'Mundspülung', 'Bett', 'Dusche', 'Duschgel', 'Shampoo', 'Handtuch', 'Waschlappen', 'Bademantel', 'Handy', 'Wecker', 'Laptop', 'Besteck', 'Spiegel', 'Seife', 'Bodylotion', 'Handcreme', 'Deo', 'Parfum', 'Rasierer', 'Kamm', 'Haargel', 'Haargummi', 'Schlüssel', 'Geldbörse', 'Ausweis', 'Brille', 'Armbanduhr', 'Taschentuch', 'Ohrenstäbchen', 'Wasserglas', 'Trinkflasche', 'Kühlschrank', 'Haarbürste', 'Föhn', 'Kaffeetasse', 'Kaffeemaschine', 'Wasserkocher', 'Mikrowelle', 'Herd', 'Geschirr', 'Teller', 'Gabel', 'Löffel', 'Kleidung', 'Schuhe', 'Hausschuhe', 'Mütze', 'Lichtschalter', 'Wanduhr', 'Fernseher', 'Kopfhörer', 'Regenschirm', 'Ladekabel'], syn: {'Portemonnaie': 'Geldbörse'} },
  { f: 'Nenne etwas, das man schiebt.', a: ['Fahrrad', 'Laufrad', 'Dreirad', 'Kinderwagen', 'Puppenwagen', 'Einkaufswagen', 'Handkarren', 'Schrank', 'Kommode', 'Vitrine', 'Truhe', 'Schublade', 'Auto', 'E-Scooter', 'Bett', 'Sofa', 'Schreibtisch', 'Tisch', 'Hochstuhl', 'Mopp', 'Rasenmäher', 'Kehrmaschine', 'Schneeschaufel', 'Schubkarre', 'Gabelstapler', 'Hubwagen', 'Sessel', 'Rollstuhl', 'Tür', 'Fenster', 'Schlitten', 'Skateboard', 'Longboard', 'Inline-Skates', 'Rollator', 'Buggy', 'Koffer', 'Bobbycar', 'Bollerwagen', 'Hackenporsche', 'Kühlschrank', 'Waschmaschine', 'Klavier', 'Staubsauger', 'Kiste', 'Palette', 'Fass', 'Wäschekorb', 'Biotonne', 'Regal', 'Trage', 'Mülleimer', 'Surfbrett', 'Kajak'] },
  { f: 'Nenne etwas, das man zieht.', a: ['Tür', 'Zahn', 'Gummiband', 'Kaugummi', 'Bollerwagen', 'Karren', 'Koffer', 'Schnürsenkel', 'Faden', 'Kette', 'Jalousie', 'Rollladen', 'Vorhang', 'Reißverschluss', 'Kabel', 'Leine', 'Hund', 'Pferd', 'Ochse', 'Traktor', 'LKW', 'Unkraut', 'Karotte', 'Kartoffel', 'Nagel', 'Dorn', 'Splitter', 'Schublade', 'Eimer', 'Korken', 'Kassette', 'Kassenbon', 'Schlitten', 'Netzstecker', 'Magnet', 'Angel', 'Angelhaken', 'Kescher', 'Fisch', 'Netz', 'Türklinke', 'Pflug', 'Ziehharmonika', 'Boot', 'Schiff', 'Kinderwagen', 'Socke', 'Spanngurt', 'Möbelgurt', 'Wäscheleine'] },
  { f: 'Nenne etwas, das man wirft.', a: ['Ball', 'Federball', 'Schneeball', 'Stein', 'Münze', 'Würfel', 'Bowlingkugel', 'Kugel', 'Wasserballon', 'Wasserbombe', 'Anker', 'Pfeil', 'Wurfstern', 'Angelhaken', 'Netz', 'Frisbee', 'Bumerang', 'Speer', 'Diskus', 'Darts', 'Dose', 'Ring', 'Rettungsring', 'Kissen', 'Becher', 'Hammer', 'Axt', 'Messer', 'Konfetti', 'Luftschlange', 'Papierschnipsel', 'Bierdeckel', 'Reis', 'Blumenstrauß', 'Torte', 'Lasso', 'Hufeisen', 'Handtuch', 'Flasche', 'Rakete', 'Luftballon', 'Papierflieger', 'Eicheln', 'Zapfen', 'Nüsse', 'Kastanien', 'Ahornsamen', 'Stöcke', 'Strohballen', 'Rettungsleine', 'Boje'] },
  { f: 'Nenne etwas, das man fängt.', a: ['Ball', 'Pass', 'Fisch', 'Aal', 'Krabben', 'Kaulquappe', 'Schmetterling', 'Biene', 'Wespe', 'Mücke', 'Fliege', 'Käfer', 'Spinne', 'Glühwürmchen', 'Feuer', 'Virus', 'Erkältung', 'Husten', 'Bus', 'Zug', 'Anschluss', 'Verbindung', 'Flug', 'Anruf', 'Frisbee', 'Floh', 'Zecken', 'Fieber', 'Schneeflocke', 'Sternschnuppe', 'Seifenblase', 'Maus', 'Pokémon', 'Regentropfen', 'Wind', 'Zugluft', 'Blatt', 'Feder', 'Blick', 'Interesse', 'Ohrwurm', 'Traum', 'Herz', 'Kalte Füße', 'Wort', 'Buchstabe', 'Zeit', 'Läuse', 'Aufmerksamkeit', 'Fehler'] },
  { f: 'Nenne etwas, das man teilt.', a: ['Pizza', 'Kuchen', 'Geld', 'Schokolade', 'Spielzeug', 'Obst', 'Apfel', 'Brezel', 'Salz', 'Geheimnis', 'Passwort', 'WLAN', 'Wissen', 'Ideen', 'Erlebnis', 'Erfahrung', 'Erinnerungen', 'Zimmer', 'Bett', 'Sofa', 'Zelt', 'Tisch', 'Meinung', 'Gefühle', 'Freude', 'Glück', 'Trauer', 'Sorgen', 'Liebe', 'Herz', 'Kopfhörer', 'Musik', 'Playlist', 'Buch', 'Notizen', 'Regenschirm', 'Brot', 'Kaffee', 'Tee', 'Limo', 'Essen', 'Rechnung', 'Miete', 'Fahrrad', 'Arbeit', 'Hausaufgaben', 'Kosten', 'Foto', 'Video', 'Link', 'Urlaub'] },
  { f: 'Nenne einen Grund zum Lachen.', a: ['Witz', 'Freund', 'Familie', 'Kinder', 'Opa', 'Oma', 'Onkel', 'Kollegen', 'Hund', 'Katze', 'Affe', 'Kitzeln', 'Film', 'Clown', 'Zirkus', 'Kabarett', 'Comedy', 'Video', 'TikTok', 'YouTube', 'Meme', 'Podcast', 'Comic', 'Sketch', 'Improtheater', 'Streich', 'Blödelei', 'Schlittern', 'Erinnerung', 'Party', 'Pantomime', 'Panne', 'Pech', 'Blamage', 'Bananenschale', 'Scherzfrage', 'Lachflash', 'Zaubertrick', 'Talkshow', 'Tierszene', 'Papagei', 'Pinguin', 'Schnarchen', 'Fratze', 'Slapstick', 'Kalauer', 'Verkleidung', 'Karneval', 'Sitcom', 'Baby', 'Buch', 'Serie'] },
  { f: 'Was machst du im Advent?', a: ['Kalender öffnen', 'Plätzchen backen', 'Kerzen anzünden', 'Geschenke kaufen', 'Geschenke einpacken', 'Baum kaufen', 'Baum schmücken', 'Lieder singen', 'Wichteln', 'Basteln', 'Türkranz', 'Weihnachtsmarkt', 'Glühwein', 'Kinderpunsch', 'Maronen', 'Mandarinen', 'Lebkuchenhaus', 'Tee trinken', 'Adventskranz', 'Briefe schreiben', 'Nikolaus', 'Stiefel putzen', 'Bescherung', 'Kirche besuchen', 'Konzert', 'Zimmer schmücken', 'Lichterketten aufhängen', 'Schneeflocken ausschneiden', 'Klappstern', 'Weihnachtsfilme', 'Vorlesen', 'Spieleabend', 'Brettspiele', 'Puzzeln', 'Kaminfeuer', 'Kuscheln', 'Schneeballschlacht', 'Schneemann bauen', 'Schlittenfahren', 'Schlittschuhlaufen', 'Skifahren', 'Winterurlaub', 'Wanderung', 'Spazierengehen', 'Nüsse', 'Stollen essen', 'Wünsche sammeln', 'Sternsingen', 'Krampuslauf', 'Familie besuchen', 'Vorfreude', 'Krippenspiel'] },
  { f: 'Was schmückst du an Weihnachten?', a: ['Tannenbaum', 'Baumspitze', 'Sterne', 'Fensterstern', 'Kerzen', 'Teelichter', 'LED-Kerzen', 'Kerzenständer', 'Windlicht', 'Laterne', 'Lichterketten', 'Lichtervorhang', 'Tannenzweige', 'Tannenzapfen', 'Kugeln', 'Lametta', 'Weihnachtsstern', 'Adventsgesteck', 'Glocken', 'Kranz', 'Türkranz', 'Krippe', 'Jesuskind', 'Schaf', 'Esel', 'Heilige Drei Könige', 'Nussknacker', 'Strohsterne', 'Bergmann', 'Räuchermännchen', 'Schwibbogen', 'Engel', 'Wichtel', 'Rentier', 'Fensterbilder', 'Weihnachtspyramide', 'Adventskalender', 'Weihnachtsmann', 'Schneemann', 'Pinguin', 'Bastelkette', 'Girlande', 'Lampion', 'Mistel', 'Orangenscheiben', 'Zimtstangen', 'Lebkuchenhaus', 'Tischdecke', 'Schneeflocken', 'Zuckerstange', 'Schneekugel'] },
  { f: 'Was gibt es an Weihnachten zu essen?', a: ['Gans', 'Karpfen', 'Forelle', 'Lachs', 'Kartoffelsalat', 'Nudelsalat', 'Kartoffelsuppe', 'Würstchen', 'Bratwurst', 'Schinken', 'Schnitzel', 'Frikadellen', 'Plätzchen', 'Zimtsterne', 'Spritzgebäck', 'Anisplätzchen', 'Schwarz-Weiß-Gebäck', 'Haselnussmakronen', 'Kokosmakronen', 'Mandelhörnchen', 'Bethmännchen', 'Printen', 'Lebkuchen', 'Lebkuchenherz', 'Pfeffernüsse', 'Basler Läckerli', 'Dominosteine', 'Stollen', 'Marzipan', 'Schokonikolaus', 'Bienenstich', 'Gugelhupf', 'Braten', 'Wild', 'Bratapfel', 'Apfelmus', 'Rotkohl', 'Rosenkohl', 'Grünkohl', 'Kartoffelgratin', 'Kartoffelpuffer', 'Klöße', 'Schupfnudeln', 'Spätzle', 'Käsespätzle', 'Kartoffelpüree', 'Ente', 'Raclette', 'Fondue', 'Vanillesoße', 'Rote Grütze', 'Baumkuchen', 'Glühwein', 'Kinderpunsch', 'Spekulatius', 'Vanillekipferl', 'Gebrannte Mandeln'], syn: {'Christstollen': 'Stollen'} },
  { f: 'Was machst du an Silvester?', a: ['Feuerwerk', 'Kinderfeuerwerk', 'Böller', 'Tanzen', 'Disco', 'Sekt stoßen', 'Champagner', 'Bleigießen', 'Raclette', 'Fondue', 'Karpfen', 'Chips', 'Punsch', 'Glühwein', 'Bowle', 'Party', 'Lagerfeuer', 'Grillen', 'Feuershow', 'Freunde treffen', 'Familie treffen', 'Mitternachtskuss', 'Umarmen', 'Countdown zählen', 'Wachbleiben', 'Dinner for One', 'Fernsehen', 'Silvesterkonzert', 'Musik hören', 'Knallbonbons', 'Wunderkerzen', 'Kerze anzünden', 'Berliner', 'Raketen', 'Silvesterlauf', 'Silvesterschwimmen', 'Neujahrsspaziergang', 'Luftschlangen', 'Kartenspielen', 'Konfetti', 'Würfelspiel', 'Gesellschaftsspiel', 'Quiz', 'Wünsche', 'Glückwünsche', 'Neujahrsvorsätze', 'Feuerzangenbowle', 'Brunch', 'Singen', 'Einschlafen', 'Glockenläuten'], syn: {'Pfannkuchen': 'Berliner'} },
  { f: 'Was machst du an Ostern?', a: ['Eier färben', 'Eier ausblasen', 'Eier suchen', 'Osterfeuer', 'Osterhase', 'Schokohase', 'Marzipaneier', 'Schokolade', 'Osternest', 'Osterfrühstück', 'Rührei', 'Eiersalat', 'Ostereier', 'Eierlikör', 'Osterbrot', 'Osterzopf', 'Festessen', 'Familie besuchen', 'Kaffee trinken', 'Spazierengehen', 'Ausschlafen', 'Ausflug', 'Ostermarkt', 'Osterbaum', 'Osterglocken', 'Palmkätzchen', 'Wanderung', 'Radfahren', 'Urlaub', 'Brückentage', 'Ostermontag', 'Kirche', 'Osternacht', 'Karfreitag', 'Gründonnerstag', 'Ostersonntag', 'Palmsonntag', 'Eier verstecken', 'Lamm backen', 'Osterkranz', 'Osterlieder', 'Basteln', 'Federkiel', 'Blumen pflanzen', 'Garten', 'Osterpost', 'Eierlaufen', 'Eierschieben', 'Eiertitschen', 'Zweige stecken', 'Wandern'] },
  { f: 'Was schenkst du zum Geburtstag?', a: ['Blumen', 'Pflanze', 'Bücher', 'Malbuch', 'Rätselheft', 'Geld', 'Geldbörse', 'Karte', 'Gutscheine', 'Spielzeug', 'Puppen', 'Kettcar', 'Roller', 'Fahrrad', 'Ball', 'Brettspiel', 'Kartenspiel', 'Spiele', 'Tickets', 'Kerze', 'Schokolade', 'Kekse', 'Gummibärchen', 'Pralinen', 'Obstkorb', 'Schmuck', 'Kette', 'Ohrringe', 'Armband', 'Sonnenbrille', 'Parfum', 'Kleidung', 'Schal', 'Mütze', 'Handschuhe', 'Sneaker', 'Tasche', 'Uhr', 'Kamera', 'Selbstgebasteltes', 'Bastelset', 'Stifte', 'Plüschtiere', 'Kopfhörer', 'Fotoalbum', 'Becher', 'Wein', 'Sekt', 'Rucksack', 'Süßigkeiten', 'Puzzle', 'Werkzeug'], syn: {'Geldgeschenk': 'Geld'} },
  { f: 'Was gehört auf einen Kindergeburtstag?', a: ['Luftballons', 'Wimpel', 'Girlande', 'Konfetti', 'Luftschlangen', 'Seifenblasen', 'Pizza', 'Pommes', 'Würstchen', 'Hotdog', 'Frikadellen', 'Chips', 'Brezeln', 'Kuchen', 'Waffeln', 'Crêpe', 'Torte', 'Getränke', 'Saft', 'Limonade', 'Kakao', 'Eis', 'Schokolade', 'Kekse', 'Lutscher', 'Gummibärchen', 'Marshmallows', 'Obstteller', 'Gemüsesticks', 'Popcorn', 'Spiele', 'Malen', 'Kindertattoos', 'Musik', 'Schatzsuche', 'Hüpfburg', 'Verstecken', 'Fangen', 'Ball spielen', 'Wettlauf', 'Eierlaufen', 'Topfschlagen', 'Blinde Kuh', 'Kinderschminken', 'Geschenke', 'Sackhüpfen', 'Seilspringen', 'Zauberer', 'Basteln', 'Mitgebsel', 'Musikstühle', 'Partymützen'] },
  { f: 'Nenne ein Elektrogerät fürs Wohnzimmer.', a: ['Fernseher', 'Fernbedienung', 'Radio', 'Antenne', 'Satellitenschüssel', 'Konsole', 'Lautsprecher', 'Soundbar', 'Verstärker', 'Streamingbox', 'Mediaplayer', 'Festplattenrecorder', 'HiFi-Anlage', 'Mischpult', 'DJ-Pult', 'Beamer', 'Plattenspieler', 'E-Piano', 'Ventilator', 'Wecker', 'Wanduhr', 'Funkuhr', 'Telefon', 'Gegensprechanlage', 'Router', 'Smart-Home-Zentrale', 'Standuhr', 'Klimaanlage', 'Heizlüfter', 'Heizdecke', 'Infrarotheizung', 'Raumthermostat', 'Luftreiniger', 'Luftentfeuchter', 'Aromadiffuser', 'Bilderrahmen', 'Smarte Glühbirne', 'LED-Streifen', 'Deckenfluter', 'DVD-Player', 'Videorekorder', 'Receiver', 'Kassettendeck', 'Alarmanlage', 'Rauchmelder', 'Bewegungsmelder', 'Überwachungskamera', 'Saugroboter', 'Mähroboter', 'Luftbefeuchter', 'Stehlampe', 'Elektrokamin', 'Flipperautomat', 'Dartautomat', 'Tischkicker', 'Airhockey'], syn: {'Playstation': 'Konsole', 'Xbox': 'Konsole', 'Gameboy': 'Konsole', 'Apple TV': 'Streamingbox'} },
  { f: 'Nenne eine Maschine für den Haushalt.', a: ['Waschmaschine', 'Spülmaschine', 'Trockner', 'Staubsauger', 'Saugroboter', 'Nasssauger', 'Rasenmäher', 'Kaffeemaschine', 'Espressomaschine', 'Kaffeemühle', 'Milchaufschäumer', 'Mikrowelle', 'Backofen', 'Herd', 'Cerankochfeld', 'Dampfgarer', 'Toaster', 'Sandwichmaker', 'Kontaktgrill', 'Raclettegrill', 'Mixer', 'Stabmixer', 'Pürierstab', 'Zitruspresse', 'Entsafter', 'Eismaschine', 'Joghurtmaschine', 'Waffeleisen', 'Crêpemaker', 'Popcornmaschine', 'Zuckerwattemaschine', 'Nähmaschine', 'Bohrmaschine', 'Eierkocher', 'Reiskocher', 'Slowcooker', 'Sousvide-Garer', 'Dörrautomat', 'Vakuumiergerät', 'Küchenmaschine', 'Kartoffelschälmaschine', 'Fritteuse', 'Heißluftfritteuse', 'Pizzaofen', 'Brotbackautomat', 'Wasserkocher', 'Föhn', 'Bügeleisen', 'Dunstabzugshaube', 'Dampfreiniger', 'Hochdruckreiniger', 'Wärmepumpe'], syn: {'Airfryer': 'Heißluftfritteuse', 'Thermomix': 'Küchenmaschine', 'Nespresso': 'Espressomaschine'} },
  { f: 'Was machst du mit dem Handy?', a: ['Telefonieren', 'SMS schreiben', 'Chatten', 'E-Mails', 'Nachrichten lesen', 'Fotos machen', 'Bilder bearbeiten', 'Musik hören', 'Radio hören', 'Hörbücher', 'Podcasts', 'Serien schauen', 'Streamen', 'Spiele spielen', 'Quiz spielen', 'Surfen', 'Recherchieren', 'Navigieren', 'Wetter', 'Timer stellen', 'Bezahlen', 'Banking', 'Überweisen', 'Preise vergleichen', 'Tickets kaufen', 'Shoppen', 'Einchecken', 'Urlaub buchen', 'Tanken', 'Paketverfolgung', 'Wecken', 'Erinnerungen', 'Geburtstage', 'Notizen', 'Einkaufsliste', 'To-do-Liste', 'Posten', 'Videos schauen', 'Videocall', 'Kalender', 'Kalorien zählen', 'Rechnen', 'Übersetzen', 'Vokabeln lernen', 'Sprachen lernen', 'E-Books lesen', 'Schrittzählen', 'Stoppuhr', 'Fitness', 'Taschenlampe'], syn: {'Anrufen': 'Telefonieren', 'WhatsApp': 'Chatten', 'Zocken': 'Spiele spielen', 'Google Maps': 'Navigieren'} },
  { f: 'Nenne etwas aus Papier.', a: ['Buch', 'Malbuch', 'Heft', 'Block', 'Zeitung', 'Brief', 'Briefumschlag', 'Zeitschrift', 'Kassenbon', 'Quittung', 'Papierflieger', 'Taschentuch', 'Papierhandtücher', 'Küchenrolle', 'Toilettenpapier', 'Serviette', 'Kalender', 'Karte', 'Postkarte', 'Glückwunschkarte', 'Einladung', 'Speisekarte', 'Fahrkarte', 'Ticket', 'Boardingpass', 'Reisepass', 'Personalausweis', 'Führerschein', 'Impfpass', 'Notizzettel', 'Haftnotizen', 'Poster', 'Plakat', 'Urkunde', 'Zeugnis', 'Zertifikat', 'Vertrag', 'Formular', 'Bewerbungsschreiben', 'Lebenslauf', 'Kontoauszug', 'Rechnung', 'Verpackung', 'Karton', 'Pappbecher', 'Pappteller', 'Origami', 'Bastelpapier', 'Tonpapier', 'Poesiealbum', 'Papiertüte', 'Faltprospekt'], syn: {'Bon': 'Kassenbon'} },
  { f: 'Nenne einen Beruf auf dem Bau.', a: ['Maurer', 'Betonleger', 'Eisenflechter', 'Dachdecker', 'Zimmermann', 'Elektriker', 'Solarinstallateur', 'Klempner', 'Heizungsbauer', 'Maler', 'Lackierer', 'Stuckateur', 'Isolierer', 'Fliesenleger', 'Pflasterleger', 'Kranführer', 'Baggerfahrer', 'Straßenbauer', 'Asphaltbauer', 'Gleisbauer', 'Tunnelbauer', 'Polier', 'Bauleiter', 'Bauingenieur', 'Architekt', 'Statiker', 'Baugutachter', 'Bauarbeiter', 'Bauzeichner', 'Vermesser', 'Glaser', 'Fassadenbauer', 'Trockenbauer', 'Bodenleger', 'Steinmetz', 'Restaurator', 'Gerüstbauer', 'Höhenarbeiter', 'Industrielkletterer', 'Abbrucharbeiter', 'Erdarbeiter', 'Kanalbauer', 'Brunnenbauer', 'Tiefbauer', 'Hausmeister', 'Sicherheitsbeauftragter', 'Metallbauer', 'Schlosser', 'Schweißer', 'Bergmann', 'Maschinenführer', 'Sprengmeister'], syn: {'Geometer': 'Vermesser'} },
  { f: 'Nenne etwas, das man sammelt.', a: ['Briefmarken', 'Münzen', 'Banknoten', 'Pokémon-Karten', 'Magic-Karten', 'Postkarten', 'Ansichtskarten', 'Steine', 'Mineralien', 'Kristalle', 'Edelsteine', 'Muscheln', 'Sticker', 'Pins', 'Buttons', 'Aufnäher', 'Bücher', 'Manga', 'Kastanien', 'Trockenblumen', 'Insekten', 'Schallplatten', 'Kassetten', 'CDs', 'DVDs', 'Comics', 'Funko-Figuren', 'Playmobil-Figuren', 'Lego', 'Teddybären', 'Zinnfiguren', 'Bierdeckel', 'Fotos', 'Autogramme', 'Magnete', 'Souvenirs', 'Fossilien', 'Anhänger', 'Korken', 'Flaschen', 'Teekannen', 'Puppen', 'Teetassen', 'Wimpel', 'Sneaker', 'Fanschal', 'Trikots', 'Kinotickets', 'Festivalbändchen', 'Uhren', 'Pokale', 'Abzeichen', 'Modellautos', 'Modelleisenbahnen', 'Modellflugzeuge', 'Antiquitäten', 'Kunst'], syn: {'Panini': 'Sticker', 'Pokemon': 'Pokémon-Karten', 'Vinyl': 'Schallplatten', 'Hot Wheels': 'Modellautos'} },
  { f: 'Was machst du vor dem Schlafengehen?', a: ['Zähne putzen', 'Zahnseide', 'Mundspülung', 'Toilette', 'Gesicht waschen', 'Duschen', 'Baden', 'Pyjama anziehen', 'Haare kämmen', 'Lesen', 'Märchen', 'Vorlesen', 'Musik hören', 'Podcast hören', 'Hörspiel', 'Fernsehen', 'Handy weglegen', 'Handy aufladen', 'Tagebuch', 'Sorgen loslassen', 'Morgen planen', 'Schulranzen packen', 'Beten', 'Meditieren', 'Yoga', 'Dehnen', 'Atemübungen', 'Lüften', 'Vorhänge schließen', 'Heizung runterdrehen', 'Heizdecke', 'Wärmflasche', 'Wasser trinken', 'Tee trinken', 'Milch mit Honig', 'Decke holen', 'Decke schlagen', 'Kissen schlagen', 'Kissenburg', 'Kuscheltier holen', 'Hund rauslassen', 'Katze füttern', 'Tür abschließen', 'Nachtlicht', 'Gute-Nacht-Kuss', 'Licht ausmachen', 'Kerze ausblasen', 'Schlafmaske', 'Ohrenstöpsel', 'Nasenspray', 'Wecker stellen', 'Gute Nacht sagen', 'Schlaflied summen', 'Schlafsocken', 'Träumen'] },
  { f: 'Nenne etwas, das man zählt.', a: ['Schafe', 'Hühner', 'Kühe', 'Schweine', 'Geld', 'Punkte', 'Tore', 'Treffer', 'Kalorien', 'Schritte', 'Meter', 'Kilometer', 'Sterne', 'Wolken', 'Regentropfen', 'Schneeflocken', 'Tage', 'Geburtstage', 'Stunden', 'Minuten', 'Wochen', 'Monate', 'Jahrhunderte', 'Besucher', 'Gäste', 'Zuschauer', 'Menschen', 'Kinder', 'Autos', 'Fahrräder', 'Stimmen', 'Fehler', 'Runden', 'Spiele', 'Würfe', 'Versuche', 'Karten', 'Sekunden', 'Stufen', 'Jahre', 'Klicks', 'Likes', 'Follower', 'Aufrufe', 'Wiederholungen', 'Tiere', 'Vögel', 'Fische', 'Blumen', 'Bäume', 'Zahlen'] },
  { f: 'Nenne etwas, das leuchtet.', a: ['Sonne', 'Lampe', 'Nachtlampe', 'Solarlampe', 'Glühbirne', 'LED', 'Stern', 'Sternschnuppe', 'Sternenhimmel', 'Mondlicht', 'Polarlicht', 'Kerze', 'Teelicht', 'Windlicht', 'Öllampe', 'Feuer', 'Kaminfeuer', 'Lagerfeuer', 'Fackel', 'Glut', 'Lava', 'Feuerwerk', 'Glühwürmchen', 'Irrlicht', 'Leuchtalgen', 'Taschenlampe', 'Stirnlampe', 'Handy', 'Tablet', 'Beamer', 'Laserpointer', 'Discokugel', 'Blitz', 'Blitzlicht', 'Ampel', 'Blaulicht', 'Feuerwehrauto', 'Rücklicht', 'Scheinwerfer', 'Fahrradlicht', 'Laterne', 'Lampion', 'Bildschirm', 'Leuchtturm', 'Lichterkette', 'Mond', 'Neonlicht', 'Feuerzeug', 'Streichholz', 'Wunderkerze', 'Quallen', 'Katzenaugen', 'Phosphor', 'Leuchtboje'], syn: {'Zippo': 'Feuerzeug'} },
  { f: 'Nenne etwas Kaltes.', a: ['Eis', 'Schnee', 'Eisbecher', 'Wassereis', 'Eiswürfel', 'Eiscreme', 'Wind', 'Kaltluft', 'Zugluft', 'Nordwind', 'Regen', 'Kühlschrank', 'Gefriertruhe', 'Frost', 'Gletscher', 'Eiszeit', 'Eisbrecher', 'Klimaanlage', 'Eistee', 'Eishockey', 'Eisbahn', 'Schneeflocke', 'Eiskristall', 'Schneeball', 'Schneemann', 'Schlitten', 'Skier', 'Schlittschuhe', 'Glatteis', 'Schneematsch', 'Eisregen', 'Graupel', 'Eisberg', 'Eiszapfen', 'Iglu', 'Nordsee', 'Nordpol', 'Südpol', 'Antarktis', 'Eisbär', 'Pinguin', 'Robbe', 'Walross', 'Polarfuchs', 'Schneehase', 'Winter', 'Hagel', 'Kühltasche', 'Schneekugel', 'Polarluft', 'Kälte'] },
  { f: 'Nenne etwas Heißes.', a: ['Sonne', 'Sonnenschein', 'Hitze', 'Hitzewelle', 'Feuer', 'Feuerzeug', 'Streichholz', 'Kaminfeuer', 'Lagerfeuer', 'Feuerspucker', 'Feuerwerk', 'Wunderkerze', 'Ofen', 'Kaffee', 'Espresso', 'Suppe', 'Eintopf', 'Gulasch', 'Tee', 'Wasserkocher', 'Punsch', 'Glühwein', 'Feuerzangenbowle', 'Herd', 'Heizlüfter', 'Bratpfanne', 'Bratapfel', 'Bratkartoffeln', 'Pfannkuchen', 'Toast', 'Kochtopf', 'Bügeleisen', 'Heizdecke', 'Wärmflasche', 'Sauna', 'Dampfbad', 'Dampf', 'Heißluftballon', 'Grill', 'Glut', 'Kamin', 'Kerze', 'Heizung', 'Lava', 'Wüste', 'Backofen', 'Glühbirne', 'Föhn', 'Sommer', 'Tropen'] },
  { f: 'Nenne etwas mit Wasser.', a: ['Meer', 'Küste', 'Strand', 'Welle', 'Brandung', 'Fluss', 'See', 'Regen', 'Schauer', 'Nieselregen', 'Starkregen', 'Wolke', 'Nebel', 'Wasserfall', 'Dusche', 'Badewanne', 'Schwimmbecken', 'Schwimmbad', 'Freibad', 'Kinderbecken', 'Whirlpool', 'Planschbecken', 'Teich', 'Bach', 'Gießkanne', 'Brunnen', 'Springbrunnen', 'Leitungswasser', 'Mineralwasser', 'Quellwasser', 'Wasserhahn', 'Trinkflasche', 'Aquarium', 'Sprinkler', 'Regentonne', 'Regentropfen', 'Morgentau', 'Reif', 'Frost', 'Hagel', 'Schnee', 'Eis', 'Tränen', 'Schweiß', 'Wasserrad', 'Wassermühle', 'Wasserball', 'Wasserbombe', 'Wasserballon', 'Wasserpistole', 'Schwamm', 'Wasserrutsche'] },
  { f: 'Warum stehst du früh auf?', a: ['Schule', 'Klassenfahrt', 'Kita', 'Arbeit', 'Frühdienst', 'Dienstreise', 'Meeting', 'Termin', 'Kunden', 'Nachtschicht', 'Sonnenaufgang', 'Hahn', 'Sport', 'Joggen', 'Fitnessstudio', 'Training', 'Fußball', 'Turnier', 'Schwimmbad', 'Frühstück', 'Brunch', 'Kaffee kochen', 'Brötchen holen', 'Zeitung holen', 'Urlaub', 'Ausflug', 'Reise', 'Bus', 'Fahrrad', 'Auto', 'Fahrgemeinschaft', 'Baby', 'Kind weckt', 'Katze', 'Hund', 'Kirche', 'Arzt', 'Zug', 'Bahnhof', 'Flug', 'Zahnarzt', 'Wochenmarkt', 'Flohmarkt', 'Einkaufen', 'Paketbote', 'Postbote', 'Handwerker', 'Baustelle', 'Müllabfuhr', 'Angeln', 'Wandern', 'Fähre', 'Wecker', 'Bäckerei'], syn: {'Handywecker': 'Wecker'} },
  { f: 'Was machst du im Schwimmbad?', a: ['Schwimmen', 'Kraulen', 'Brustschwimmen', 'Rückenschwimmen', 'Beinschlag', 'Schwimmkurs', 'Seepferdchen', 'Schwimmflügel', 'Schwimmnudel', 'Kickboard', 'Luftmatratze', 'Springen', 'Salto', 'Delphinsprung', 'Arschbombe', 'Bauchklatscher', 'Tauchen', 'Tauchringe', 'Luft anhalten', 'Ohren zuhalten', 'Rutschen', 'Wasserflitzer', 'Wettrennen', 'Wasserball', 'Volleyball', 'Ball spielen', 'Wasserbomben', 'Sonnenbaden', 'Sonnenliege', 'Sonnencreme', 'Eincremen', 'Sonnenhut', 'Lesen', 'Bademeister rufen', 'Schnorcheln', 'Wassertreten', 'Planschen', 'Kinderbecken', 'Bahnen schwimmen', 'Kopfsprung', 'Schraube', 'Brettspringen', 'Augen zuhalten', 'Wassergymnastik', 'Duschen', 'Haare waschen', 'Umkleiden', 'Sauna', 'Whirlpool', 'Föhnen', 'Getränke', 'Pommes', 'Eis'] },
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

/* Grosszuegiger Abgleich: Plural-Endungen streifen ("Nudeln" zaehlt wie
   "Nudel") und Wortreihenfolge ignorieren ("Gebrannte Mandeln" wie
   "Mandeln gebrannt"). */
function pluralVarianten(s) {
  const varianten = new Set([s]);
  const gestaucht = s.replace(/(en|er|n|e|s)$/, (ende, treffer, offset) => (s.length - offset >= 4 ? '' : ende));
  if (gestaucht !== s) varianten.add(gestaucht);
  return varianten;
}

function woerterSortiert(s) {
  return s.split(' ').filter(Boolean).sort().join(' ');
}

function kandidatenVon(antwort) {
  const liste = [antwort.name];
  if (antwort.alt) liste.push(...antwort.alt);
  return liste;
}

/* Erster passender Treffer zaehlt: erst exakt (auch bei anderer
   Wortreihenfolge und Singular/Plural), dann grosszuegig (Praefix wie
   "Schoko" fuer "Schokolade" und Tippfehler), jeweils auch ueber
   Synonyme (z. B. "Haribo" zaehlt als "Gummibaerchen"). */
function findeTreffer(antworten, eingabe) {
  const n = normalisiere(eingabe);
  if (!n) return null;
  const nWoerter = woerterSortiert(n);
  const nVarianten = pluralVarianten(n);
  for (const antwort of antworten) {
    for (const kandidat of kandidatenVon(antwort)) {
      const ziel = normalisiere(kandidat);
      if (ziel === n || woerterSortiert(ziel) === nWoerter) return antwort;
      const zielVarianten = pluralVarianten(ziel);
      for (const variante of nVarianten) {
        if (zielVarianten.has(variante)) return antwort;
      }
    }
  }
  for (const antwort of antworten) {
    for (const kandidat of kandidatenVon(antwort)) {
      const ziel = normalisiere(kandidat);
      if (n.length >= 5 && ziel.startsWith(n)) return antwort;
      if (levenshtein(n, ziel) <= tolerierteDistanz(ziel.length)) return antwort;
    }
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
    if (!Array.isArray(frage.a) || frage.a.length < 45 || frage.a.length > 65) {
      fehler.push('Frage ' + index + ' ("' + frage.f + '"): ' + (frage.a ? frage.a.length : 0) + ' Antworten, 45 bis 65 noetig');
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
