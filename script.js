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

/* ---- Fragenpool (mindestens 120 Fragen, je 12 bis 25 Antworten) ---- */
const FRAGEN = [
  { f: 'Was isst du gern zum Frühstück?', a: ['Brötchen', 'Brot', 'Müsli', 'Käse', 'Marmelade', 'Gekochtes Ei', 'Honig', 'Wurst', 'Cornflakes', 'Joghurt', 'Obst', 'Croissant', 'Pfannkuchen', 'Porridge', 'Aufschnitt', 'Quark'] },
  { f: 'Nenne eine Frucht.', a: ['Apfel', 'Banane', 'Erdbeere', 'Kirsche', 'Birne', 'Orange', 'Traube', 'Melone', 'Pfirsich', 'Zitrone', 'Ananas', 'Kiwi', 'Himbeere', 'Pflaume', 'Mango', 'Blaubeere'] },
  { f: 'Nenne ein Gemüse.', a: ['Kartoffel', 'Karotte', 'Tomate', 'Gurke', 'Zwiebel', 'Paprika', 'Salat', 'Brokkoli', 'Mais', 'Erbse', 'Spinat', 'Kürbis', 'Blumenkohl', 'Zucchini', 'Radieschen', 'Kohlrabi'] },
  { f: 'Was isst du an der Würstchenbude?', a: ['Bratwurst', 'Pommes', 'Currywurst', 'Hotdog', 'Bockwurst', 'Senf', 'Ketchup', 'Brötchen', 'Sauerkraut', 'Burger', 'Brezel', 'Schaschlik', 'Mayo'] },
  { f: 'Nenne eine Süßigkeit.', a: ['Schokolade', 'Gummibärchen', 'Lutscher', 'Bonbon', 'Kekse', 'Kaugummi', 'Riegel', 'Marshmallow', 'Lakritz', 'Brausepulver', 'Praline', 'Toffee', 'Nougat', 'Fruchtgummi'] },
  { f: 'Nenne ein alkoholfreies Getränk.', a: ['Wasser', 'Apfelsaft', 'Cola', 'Limonade', 'Tee', 'Milch', 'Kakao', 'Orangensaft', 'Apfelschorle', 'Eistee', 'Smoothie', 'Sprudelwasser', 'Malzbier', 'Gemüsesaft'] },
  { f: 'Was gehört auf eine Pizza?', a: ['Käse', 'Salami', 'Tomaten', 'Schinken', 'Pilze', 'Paprika', 'Zwiebeln', 'Oliven', 'Thunfisch', 'Mais', 'Pepperoni', 'Ananas', 'Rucola', 'Oregano'] },
  { f: 'Was isst du im Kino?', a: ['Popcorn', 'Nachos', 'Chips', 'Eis', 'Gummibärchen', 'Schokolade', 'Lutscher', 'Brezel', 'Hotdog', 'Cola', 'Kekse', 'Erdnüsse'] },
  { f: 'Was isst du auf dem Volksfest?', a: ['Bratwurst', 'Pommes', 'Zuckerwatte', 'Gebrannte Mandeln', 'Eis', 'Brezel', 'Crêpe', 'Fischbrötchen', 'Hähnchen', 'Käsespätzle', 'Schmalzkuchen', 'Lebkuchenherz', 'Schnitzel'] },
  { f: 'Was grillst du gern?', a: ['Bratwurst', 'Steak', 'Burger', 'Würstchen', 'Maiskolben', 'Halloumi', 'Spareribs', 'Kartoffelsalat', 'Gurkensalat', 'Baguette', 'Schaschlik', 'Gemüsespieße', 'Frikadellen'] },
  { f: 'Nenne ein Milchprodukt.', a: ['Käse', 'Joghurt', 'Butter', 'Sahne', 'Quark', 'Milch', 'Frischkäse', 'Mozzarella', 'Schmand', 'Buttermilch', 'Kefir', 'Gouda', 'Feta', 'Pudding'] },
  { f: 'Was isst du im Winter gern Warmes?', a: ['Eintopf', 'Suppe', 'Raclette', 'Fondue', 'Gulasch', 'Grünkohl', 'Käsespätzle', 'Bratkartoffeln', 'Knödel', 'Rouladen', 'Kassler', 'Reibekuchen', 'Linseneintopf', 'Ofengemüse'] },
  { f: 'Nenne eine Beilage.', a: ['Kartoffeln', 'Reis', 'Nudeln', 'Salat', 'Brot', 'Pommes', 'Klöße', 'Spätzle', 'Gemüse', 'Kroketten', 'Gurkensalat', 'Kuskus', 'Bratkartoffeln'] },
  { f: 'Nenne ein Gewürz.', a: ['Salz', 'Pfeffer', 'Paprika', 'Zimt', 'Oregano', 'Basilikum', 'Curry', 'Kümmel', 'Muskat', 'Thymian', 'Rosmarin', 'Knoblauch', 'Vanille', 'Chili'] },
  { f: 'Was backst du gern?', a: ['Kuchen', 'Plätzchen', 'Brot', 'Brötchen', 'Muffins', 'Waffeln', 'Pizza', 'Apfelkuchen', 'Blechkuchen', 'Hefezopf', 'Kekse', 'Laugenbrezel', 'Stollen', 'Käsekuchen'] },
  { f: 'Was isst du mit Ketchup?', a: ['Pommes', 'Currywurst', 'Hotdog', 'Burger', 'Frikadelle', 'Bratwurst', 'Leberkäse', 'Schnitzel', 'Reis', 'Rührei', 'Nudeln', 'Kartoffeln'] },
  { f: 'Was isst du zum Kaffee?', a: ['Kuchen', 'Kekse', 'Waffeln', 'Donut', 'Muffin', 'Croissant', 'Strudel', 'Bienenstich', 'Windbeutel', 'Berliner', 'Käsekuchen', 'Obstkuchen'] },
  { f: 'Was isst du im Sommer gern?', a: ['Eis', 'Wassermelone', 'Salat', 'Erdbeeren', 'Grillgut', 'Smoothie', 'Kaltschale', 'Sorbet', 'Joghurt', 'Gurke', 'Obst', 'Brotzeit'] },
  { f: 'Nenne eine Brotart.', a: ['Vollkornbrot', 'Weißbrot', 'Mischbrot', 'Baguette', 'Pumpernickel', 'Sauerteigbrot', 'Ciabatta', 'Toastbrot', 'Landbrot', 'Roggenbrot', 'Fladenbrot', 'Graubrot', 'Laugenbrot'] },
  { f: 'Was knabberst du zwischendurch?', a: ['Apfel', 'Nüsse', 'Kekse', 'Brezel', 'Müsliriegel', 'Banane', 'Chips', 'Gummibärchen', 'Joghurt', 'Karotte', 'Popcorn', 'Käsewürfel'] },
  { f: 'Nenne eine Farbe.', a: ['Blau', 'Rot', 'Grün', 'Gelb', 'Orange', 'Lila', 'Pink', 'Türkis', 'Braun', 'Schwarz', 'Weiß', 'Grau', 'Beige', 'Gold'] },
  { f: 'Nenne einen Beruf.', a: ['Arzt', 'Lehrer', 'Feuerwehrfrau', 'Polizist', 'Bäcker', 'Busfahrer', 'Pilot', 'Koch', 'Mechaniker', 'Friseur', 'Elektriker', 'Verkäufer', 'Briefträger', 'Krankenpfleger', 'Ingenieur'] },
  { f: 'Nenne ein Schulfach.', a: ['Mathe', 'Deutsch', 'Englisch', 'Sport', 'Biologie', 'Geschichte', 'Physik', 'Chemie', 'Erdkunde', 'Musik', 'Kunst', 'Religion', 'Informatik', 'Französisch'] },
  { f: 'Nenne ein Bundesland.', a: ['Bayern', 'Nordrhein-Westfalen', 'Baden-Württemberg', 'Hessen', 'Sachsen', 'Niedersachsen', 'Berlin', 'Hamburg', 'Thüringen', 'Brandenburg', 'Schleswig-Holstein', 'Mecklenburg-Vorpommern', 'Rheinland-Pfalz', 'Saarland', 'Bremen', 'Sachsen-Anhalt'] },
  { f: 'Nenne eine deutsche Großstadt.', a: ['Berlin', 'Hamburg', 'München', 'Köln', 'Frankfurt', 'Stuttgart', 'Düsseldorf', 'Leipzig', 'Dortmund', 'Essen', 'Bremen', 'Dresden', 'Hannover', 'Nürnberg', 'Duisburg', 'Bochum'] },
  { f: 'Nenne ein Land in Europa.', a: ['Deutschland', 'Frankreich', 'Italien', 'Spanien', 'Polen', 'Österreich', 'Schweiz', 'Niederlande', 'Schweden', 'Norwegen', 'Dänemark', 'Griechenland', 'Portugal', 'Belgien', 'Irland', 'Finnland'] },
  { f: 'Nenne eine Hauptstadt in Europa.', a: ['Berlin', 'Paris', 'Rom', 'Madrid', 'London', 'Wien', 'Bern', 'Amsterdam', 'Brüssel', 'Prag', 'Warschau', 'Kopenhagen', 'Stockholm', 'Lissabon', 'Athen', 'Dublin'] },
  { f: 'Nenne einen Fluss in Deutschland.', a: ['Rhein', 'Elbe', 'Donau', 'Main', 'Weser', 'Spree', 'Mosel', 'Neckar', 'Isar', 'Oder', 'Havel', 'Saale', 'Lahn', 'Ruhr'] },
  { f: 'Nenne ein Meer.', a: ['Nordsee', 'Ostsee', 'Mittelmeer', 'Schwarzes Meer', 'Rotes Meer', 'Karibisches Meer', 'Adria', 'Gelbes Meer', 'Japanisches Meer', 'Barentssee', 'Nordpolarmeer', 'Totes Meer'] },
  { f: 'Nenne ein Gebirge.', a: ['Alpen', 'Himalaja', 'Anden', 'Rocky Mountains', 'Schwarzwald', 'Erzgebirge', 'Harz', 'Pyrenäen', 'Karpaten', 'Atlas', 'Taunus', 'Rhön', 'Eifel'] },
  { f: 'Nenne eine Insel.', a: ['Rügen', 'Sylt', 'Mallorca', 'Kreta', 'Sizilien', 'Irland', 'Island', 'Helgoland', 'Usedom', 'Föhr', 'Amrum', 'Korsika', 'Sardinien', 'Malta'] },
  { f: 'Nenne eine Wüste.', a: ['Sahara', 'Gobi', 'Kalahari', 'Namib', 'Atacama', 'Arabische Wüste', 'Mojave', 'Negev', 'Taklamakan', 'Libysche Wüste', 'Nubische Wüste', 'Sonora-Wüste'] },
  { f: 'Nenne ein Musikinstrument.', a: ['Klavier', 'Gitarre', 'Trompete', 'Geige', 'Schlagzeug', 'Flöte', 'Saxofon', 'Cello', 'Harfe', 'Klarinette', 'Posaune', 'Akkordeon', 'Banjo', 'Orgel'] },
  { f: 'Nenne ein Verkehrsmittel.', a: ['Auto', 'Bus', 'Bahn', 'Fahrrad', 'Flugzeug', 'Schiff', 'Motorrad', 'U-Bahn', 'Straßenbahn', 'Taxi', 'Traktor', 'Roller', 'Kajak', 'Rikscha'] },
  { f: 'Nenne etwas mit Rädern.', a: ['Auto', 'Fahrrad', 'Bus', 'Zug', 'Motorrad', 'Rollschuhe', 'Skateboard', 'Kinderwagen', 'Einkaufswagen', 'Traktor', 'Roller', 'Lastwagen', 'Bagger', 'Krankenwagen'] },
  { f: 'Nenne ein Spielzeug.', a: ['Ball', 'Puppe', 'Kuscheltier', 'Bausteine', 'Puzzle', 'Spielzeugauto', 'Yo-Yo', 'Kreisel', 'Hula-Hoop', 'Springseil', 'Drachen', 'Kettcar', 'Bauklötze', 'Kaufladen'] },
  { f: 'Nenne ein Gesellschaftsspiel.', a: ['Mensch ärgere dich nicht', 'Schach', 'Dame', 'Mühle', 'Backgammon', 'Skat', 'Rommé', 'Halma', 'Domino', 'Mikado', 'Memory', 'Kniffel'] },
  { f: 'Nenne eine Sportart.', a: ['Fußball', 'Handball', 'Basketball', 'Volleyball', 'Tennis', 'Schwimmen', 'Leichtathletik', 'Turnen', 'Judo', 'Radfahren', 'Skifahren', 'Boxen', 'Tanzen', 'Reiten'] },
  { f: 'Nenne eine Wintersportart.', a: ['Skifahren', 'Snowboarden', 'Schlittschuhlaufen', 'Rodeln', 'Eishockey', 'Skispringen', 'Biathlon', 'Langlauf', 'Curling', 'Bobfahren', 'Skiwandern', 'Eisstockschießen'] },
  { f: 'Nenne eine Leichtathletik-Disziplin.', a: ['100-Meter-Lauf', 'Weitsprung', 'Hochsprung', 'Kugelstoßen', 'Speerwerfen', 'Marathon', 'Stabhochsprung', 'Diskuswerfen', 'Hürdenlauf', 'Staffellauf', 'Dreisprung', 'Hammerwerfen'] },
  { f: 'Nenne ein Haustier.', a: ['Hund', 'Katze', 'Kaninchen', 'Meerschweinchen', 'Hamster', 'Goldfisch', 'Wellensittich', 'Schildkröte', 'Pferd', 'Maus', 'Zierfisch', 'Schlange', 'Echse', 'Hahn'] },
  { f: 'Nenne ein Tier im Meer.', a: ['Delfin', 'Hai', 'Wal', 'Qualle', 'Krake', 'Seestern', 'Krebs', 'Rochen', 'Tintenfisch', 'Schildkröte', 'Aal', 'Robbe', 'Seepferdchen', 'Schwertfisch'] },
  { f: 'Nenne ein Tier im Wald.', a: ['Hirsch', 'Wildschwein', 'Fuchs', 'Eichhörnchen', 'Eule', 'Igel', 'Hase', 'Dachs', 'Reh', 'Specht', 'Marder', 'Wiesel', 'Wolf', 'Luchs'] },
  { f: 'Nenne einen Vogel.', a: ['Amsel', 'Spatz', 'Taube', 'Elster', 'Rotkehlchen', 'Specht', 'Eule', 'Adler', 'Möwe', 'Ente', 'Schwan', 'Storch', 'Krähe', 'Fasan'] },
  { f: 'Nenne ein Insekt.', a: ['Biene', 'Wespe', 'Ameise', 'Käfer', 'Schmetterling', 'Fliege', 'Mücke', 'Heuschrecke', 'Libelle', 'Maikäfer', 'Marienkäfer', 'Grille', 'Zikade', 'Wanze'] },
  { f: 'Nenne ein Großtier Afrikas.', a: ['Löwe', 'Elefant', 'Giraffe', 'Zebra', 'Nilpferd', 'Nashorn', 'Gepard', 'Leopard', 'Büffel', 'Hyäne', 'Antilope', 'Krokodil', 'Gnu', 'Pavian'] },
  { f: 'Nenne ein Tier der Arktis.', a: ['Eisbär', 'Pinguin', 'Robbe', 'Walross', 'Rentier', 'Polarfuchs', 'Schneehase', 'Narwal', 'Orca', 'Albatros', 'Möwe', 'Lemming'] },
  { f: 'Nenne eine Blume.', a: ['Rose', 'Tulpe', 'Sonnenblume', 'Nelke', 'Narzisse', 'Margerite', 'Gänseblümchen', 'Lilie', 'Orchidee', 'Vergissmeinnicht', 'Krokus', 'Aster', 'Veilchen', 'Schneeglöckchen'] },
  { f: 'Nenne einen Baum.', a: ['Eiche', 'Birke', 'Kiefer', 'Fichte', 'Buche', 'Linde', 'Ahorn', 'Kastanie', 'Pappel', 'Weide', 'Tanne', 'Lärche', 'Erle', 'Esche'] },
  { f: 'Nenne ein Wetterphänomen.', a: ['Regen', 'Schnee', 'Gewitter', 'Blitz', 'Donner', 'Nebel', 'Hagel', 'Sturm', 'Sonnenschein', 'Regenbogen', 'Reif', 'Graupel', 'Wolke', 'Wirbelsturm'] },
  { f: 'Nenne ein Tier auf dem Bauernhof.', a: ['Kuh', 'Schwein', 'Huhn', 'Pferd', 'Schaf', 'Ziege', 'Ente', 'Gans', 'Katze', 'Hund', 'Esel', 'Puter', 'Hahn', 'Ziegenbock'] },
  { f: 'Nenne ein Reptil.', a: ['Schlange', 'Echse', 'Schildkröte', 'Krokodil', 'Alligator', 'Leguan', 'Gecko', 'Chamäleon', 'Waran', 'Natter', 'Viper', 'Kobra', 'Python', 'Eidechse'] },
  { f: 'Nenne eine Sportart im Wasser.', a: ['Schwimmen', 'Wasserball', 'Tauchen', 'Schnorcheln', 'Turmspringen', 'Wassergymnastik', 'Rudern', 'Kanufahren', 'Surfen', 'Segeln', 'Kajak', 'Synchronschwimmen'] },
  { f: 'Nenne einen Beruf mit Tieren.', a: ['Tierarzt', 'Tierpfleger', 'Hundetrainer', 'Bauer', 'Jäger', 'Imker', 'Fischer', 'Falkner', 'Hundefriseur', 'Reitlehrer', 'Zoowärter', 'Katzensitter'] },
  { f: 'Was machst du gern im Park?', a: ['Spazieren', 'Picknick', 'Spielen', 'Joggen', 'Radfahren', 'Enten füttern', 'Lesen', 'Ball spielen', 'Yoga', 'Eis essen', 'Grillen', 'Schaukeln', 'Sandkasten', 'Skatern'] },
  { f: 'Nenne etwas, das fliegen kann.', a: ['Vogel', 'Flugzeug', 'Drachen', 'Biene', 'Heißluftballon', 'Papierflieger', 'Fledermaus', 'Libelle', 'Rakete', 'Hubschrauber', 'Gleitschirm', 'Albatros'] },
  { f: 'Nenne etwas, das im Wasser schwimmt.', a: ['Boot', 'Ente', 'Blatt', 'Luftballon', 'Badeente', 'Luftmatratze', 'Kanu', 'Tretboot', 'Ast', 'Korken', 'Floß', 'Surfbrett', 'Quietscheente', 'Seifenboot'] },
  { f: 'Was machst du am Strand?', a: ['Sandburg bauen', 'Schwimmen', 'Sonnenbaden', 'Muscheln sammeln', 'Spazierengehen', 'Ball spielen', 'Baden', 'Surfen', 'Volleyball', 'Picknick', 'Steine sammeln', 'Grabeln', 'Strandkorb', 'Kiten'] },
  { f: 'Was machst du im Herbst?', a: ['Laub harken', 'Drachen steigen', 'Kürbis schnitzen', 'Pilze sammeln', 'Kastanien sammeln', 'Kürbissuppe kochen', 'Basteln', 'Wandern', 'Tee trinken', 'Laterne basteln', 'Erntedank feiern', 'Blätter hüpfen'] },
  { f: 'Was machst du im Frühling?', a: ['Blumen pflanzen', 'Samen säen', 'Eier färben', 'Osterbasteln', 'Fenster putzen', 'Radfahren', 'Spazierengehen', 'Garten umgraben', 'Balkon bepflanzen', 'Bienen beobachten', 'Wäsche auhängen', 'Drachen steigen'] },
  { f: 'Nenne ein Möbelstück.', a: ['Tisch', 'Stuhl', 'Sofa', 'Bett', 'Schrank', 'Regal', 'Kommode', 'Sessel', 'Nachttisch', 'Esstisch', 'Hocker', 'Kleiderschrank', 'Bank', 'Sideboard'] },
  { f: 'Nenne ein Küchengerät.', a: ['Kühlschrank', 'Herd', 'Backofen', 'Toaster', 'Wasserkocher', 'Mixer', 'Kaffeemaschine', 'Spülmaschine', 'Mikrowelle', 'Handrührgerät', 'Stabmixer', 'Fritteuse', 'Dampfgarer', 'Eierkocher'] },
  { f: 'Nenne eine Haushaltsaufgabe.', a: ['Wäsche waschen', 'Abwaschen', 'Staubsaugen', 'Kochen', 'Einkaufen', 'Fegen', 'Bügeln', 'Bett machen', 'Müll rausbringen', 'Fenster putzen', 'Blumen gießen', 'Rasen mähen', 'Tisch decken', 'Staubwischen'] },
  { f: 'Nenne ein Werkzeug.', a: ['Hammer', 'Säge', 'Schraubenzieher', 'Bohrmaschine', 'Zange', 'Feile', 'Wasserwaage', 'Schraubenschlüssel', 'Axt', 'Meißel', 'Maßband', 'Akkuschrauber', 'Kneifzange', 'Beitel'] },
  { f: 'Nenne etwas auf einem Schreibtisch.', a: ['Computer', 'Tastatur', 'Maus', 'Lampe', 'Notizbuch', 'Stifte', 'Kalender', 'Telefon', 'Bilderrahmen', 'Papierstapel', 'Kopfhörer', 'Lineal', 'Tasse', 'Heftlocher'] },
  { f: 'Nenne ein Kleidungsstück.', a: ['Hose', 'Shirt', 'Pullover', 'Jacke', 'Mantel', 'Kleid', 'Rock', 'Socken', 'Schal', 'Mütze', 'Handschuhe', 'Jeans', 'Pyjama', 'Gummistiefel'] },
  { f: 'Was ziehst du im Sommer an?', a: ['Shorts', 'Sandalen', 'Sonnenhut', 'Badehose', 'T-Shirt', 'Sonnenbrille', 'Cap', 'Flipflops', 'Sommerkleid', 'Tanktop', 'Sneaker', 'Bademantel'] },
  { f: 'Nenne eine Kopfbedeckung.', a: ['Mütze', 'Hut', 'Cap', 'Helm', 'Kopftuch', 'Turban', 'Krone', 'Zylinder', 'Sombrero', 'Piratenhut', 'Baskenmütze', 'Strohhut', 'Fahrradhelm', 'Feuerwehrhelm'] },
  { f: 'Nenne ein Körperteil.', a: ['Kopf', 'Arm', 'Bein', 'Hand', 'Fuß', 'Auge', 'Ohr', 'Nase', 'Mund', 'Knie', 'Ellbogen', 'Schulter', 'Rücken', 'Finger'] },
  { f: 'Nenne etwas gegen Schnupfen.', a: ['Tee', 'Taschentücher', 'Inhalieren', 'Hustenbonbon', 'Ruhe', 'Sauna', 'Ingwer', 'Hühnersuppe', 'Wärmflasche', 'Zitrone', 'Honig', 'Heiße Milch'] },
  { f: 'Nenne ein Gefühl.', a: ['Freude', 'Angst', 'Wut', 'Trauer', 'Überraschung', 'Ekel', 'Stolz', 'Neid', 'Liebe', 'Langeweile', 'Hoffnung', 'Mut', 'Scham', 'Erleichterung'] },
  { f: 'Nenne etwas Weiches.', a: ['Kissen', 'Plüsch', 'Wolle', 'Baumwolle', 'Teppich', 'Marshmallow', 'Samt', 'Schwamm', 'Seide', 'Decke', 'Feder', 'Moos', 'Katzenfell', 'Quark'] },
  { f: 'Nenne etwas Hartes.', a: ['Stein', 'Beton', 'Metall', 'Diamant', 'Knochen', 'Nussschale', 'Ziegel', 'Eis', 'Marmor', 'Keks', 'Porzellan', 'Backstein'] },
  { f: 'Nenne etwas Langes.', a: ['Schlange', 'Zug', 'Fluss', 'Brücke', 'Autobahn', 'Giraffenhals', 'Regenwurm', 'Band', 'Schal', 'Kabel', 'Weg', 'Tunnel'] },
  { f: 'Nenne etwas Kleines.', a: ['Ameise', 'Krümel', 'Erbse', 'Knopf', 'Stecknadel', 'Mücke', 'Sandkorn', 'Reiskorn', 'Punkt', 'Perle', 'Puzzlestück', 'Gänseblümchen', 'Daumennagel'] },
  { f: 'Nenne etwas Stacheliges.', a: ['Kaktus', 'Igel', 'Seeigel', 'Rose', 'Distel', 'Nadel', 'Dorn', 'Brombeere', 'Stachelbeere', 'Fischgräte', 'Kaktusfeige', 'Kiefernnadel'] },
  { f: 'Nenne etwas Lautes.', a: ['Feuerwerk', 'Gewitter', 'Kreissäge', 'Rockkonzert', 'Sirene', 'Flugzeug', 'Rasenmäher', 'Wecker', 'Hundebellen', 'Baustelle', 'Trommeln', 'Donner', 'Motorrad'] },
  { f: 'Nenne etwas, das glänzt.', a: ['Gold', 'Silber', 'Diamant', 'Spiegel', 'Schnee', 'Sterne', 'Glas', 'Chrom', 'Schmuck', 'Glitzer', 'Alufolie', 'Kronleuchter'] },
  { f: 'Nenne etwas, das duftet.', a: ['Blumen', 'Kaffee', 'Parfum', 'Frisches Brot', 'Kerze', 'Tannenbaum', 'Vanille', 'Zitrone', 'Sommerregen', 'Kräuter', 'Seife', 'Gewürze'] },
  { f: 'Nenne etwas, das brummt.', a: ['Biene', 'Hummel', 'Kühlschrank', 'Motor', 'Bär', 'Staubsauger', 'Ventilator', 'Waschmaschine', 'Rasenmäher', 'Drohne', 'Lautsprecher', 'Bass'] },
  { f: 'Nenne etwas Grünes.', a: ['Gras', 'Baum', 'Gurke', 'Frosch', 'Wald', 'Klee', 'Salat', 'Spinat', 'Kiwi', 'Blatt', 'Zucchini', 'Moos', 'Tanne', 'Erbse'] },
  { f: 'Nenne etwas Blaues.', a: ['Himmel', 'Meer', 'Jeans', 'Kornblume', 'Veilchen', 'Schwimmbecken', 'Tinte', 'Eisberg', 'Pfeilgiftfrosch', 'Blauwal', 'Blaubeere', 'Blaulicht'] },
  { f: 'Nenne etwas Rotes.', a: ['Erdbeere', 'Feuer', 'Tomate', 'Rose', 'Kirsche', 'Roter Apfel', 'Feuerwehrauto', 'Paprika', 'Himbeere', 'Fliegenpilz', 'Blut', 'Postkasten'] },
  { f: 'Nenne etwas Gelbes.', a: ['Sonne', 'Banane', 'Zitrone', 'Käse', 'Honig', 'Gold', 'Mais', 'Sonnenblume', 'Küken', 'Gelbe Karte', 'Warnweste', 'Schwamm'] },
  { f: 'Nenne etwas Weißes.', a: ['Schnee', 'Milch', 'Wolke', 'Papier', 'Zucker', 'Kreide', 'Schwan', 'Ei', 'Zahn', 'Taube', 'Reif', 'Kissen'] },
  { f: 'Nenne etwas Schwarzes.', a: ['Kohle', 'Nacht', 'Tinte', 'Schwarzer Kaffee', 'Asphalt', 'Katze', 'Pinguin', 'Schiefer', 'Kakao', 'Pfeffer', 'Reifen', 'Regenschirm'] },
  { f: 'Nenne etwas Rundes.', a: ['Ball', 'Mond', 'Teller', 'Münze', 'Rad', 'Uhr', 'Apfel', 'Ballon', 'Knopf', 'Ring', 'Sonne', 'Bonbon', 'Erbse', 'Keks'] },
  { f: 'Nenne etwas mit Streifen.', a: ['Zebra', 'Zebrastreifen', 'Wassermelone', 'Biene', 'Regenbogen', 'Barcode', 'Ringelhemd', 'Gestreifte Socken', 'Sonnenhut', 'Waffel', 'Aal', 'Ringeltaube'] },
  { f: 'Nenne etwas mit Punkten.', a: ['Marienkäfer', 'Spielwürfel', 'Domino', 'Punktekleid', 'Sternenhimmel', 'Lineal', 'Kalender', 'Fußball', 'Zahlenreihe', 'Punktesammeln', 'Bingo', 'Rechnung'] },
  { f: 'Nenne etwas, das man kneten kann.', a: ['Knete', 'Teig', 'Kaugummi', 'Modelliermasse', 'Brotteig', 'Pizzateig', 'Schlamm', 'Wachs', 'Tonerde', 'Fondant', 'Marzipan', 'Salzteig'] },
  { f: 'Nenne etwas, das piepst.', a: ['Mikrowelle', 'Wecker', 'Eieruhr', 'Handy', 'Rauchmelder', 'Herzmonitor', 'Backofen', 'Auto', 'Drohne', 'Echolot', 'Fischfinder', 'Fledermaus'] },
  { f: 'Nenne etwas, das klingelt.', a: ['Türklingel', 'Fahrradklingel', 'Kirchenglocke', 'Wecker', 'Handy', 'Schulglocke', 'Kuhglocke', 'Alarmanlage', 'Glockenspiel', 'Eiswagen', 'Katzenschelle', 'Handglocke'] },
  { f: 'Nenne etwas, das du täglich benutzt.', a: ['Zahnbürste', 'Handtuch', 'Handy', 'Besteck', 'Spiegel', 'Seife', 'Kamm', 'Schlüssel', 'Brille', 'Taschentuch', 'Wasserglas', 'Haarbürste', 'Kaffeetasse', 'Kleidung'] },
  { f: 'Nenne etwas, das man schiebt.', a: ['Kinderwagen', 'Einkaufswagen', 'Schrank', 'Auto', 'Mopp', 'Schubkarre', 'Tür', 'Schlitten', 'Skateboard', 'Rollator', 'Buggy', 'Koffer', 'Bobbycar', 'Staubsauger'] },
  { f: 'Nenne etwas, das man zieht.', a: ['Tür', 'Zahn', 'Bollerwagen', 'Koffer', 'Schnürsenkel', 'Jalousie', 'Vorhang', 'Unkraut', 'Schublade', 'Schlitten', 'Netzstecker', 'Angel'] },
  { f: 'Nenne etwas, das man wirft.', a: ['Ball', 'Schneeball', 'Stein', 'Münze', 'Würfel', 'Angelhaken', 'Netz', 'Frisbee', 'Ring', 'Kissen', 'Konfetti', 'Lasso'] },
  { f: 'Nenne etwas, das man fängt.', a: ['Ball', 'Fisch', 'Erkältung', 'Bus', 'Zug', 'Flug', 'Frisbee', 'Schneeflocke', 'Blick', 'Zeit', 'Aufmerksamkeit', 'Fehler'] },
  { f: 'Nenne etwas, das man teilt.', a: ['Pizza', 'Kuchen', 'Spielzeug', 'Geheimnis', 'Erlebnis', 'Zimmer', 'Kopfhörer', 'Buch', 'Regenschirm', 'Brot', 'Fahrrad', 'Arbeit'] },
  { f: 'Nenne einen Grund zum Lachen.', a: ['Witz', 'Kitzeln', 'Clown', 'Video', 'Comic', 'Sketch', 'Erinnerung', 'Scherzfrage', 'Lachflash', 'Zaubertrick', 'Tierszene', 'Verkleidung'] },
  { f: 'Was machst du im Advent?', a: ['Kalender öffnen', 'Plätzchen backen', 'Kerzen anzünden', 'Geschenke kaufen', 'Lieder singen', 'Basteln', 'Weihnachtsmarkt', 'Kinderpunsch', 'Adventskranz', 'Briefe schreiben', 'Zimmer schmücken', 'Wünsche sammeln'] },
  { f: 'Was schmückst du an Weihnachten?', a: ['Tannenbaum', 'Kerzen', 'Lichterketten', 'Kugeln', 'Lametta', 'Weihnachtsstern', 'Kranz', 'Krippe', 'Strohsterne', 'Engel', 'Adventskalender', 'Zuckerstange', 'Schneekugel', 'Girlande'] },
  { f: 'Was gibt es an Weihnachten zu essen?', a: ['Gans', 'Kartoffelsalat', 'Würstchen', 'Plätzchen', 'Stollen', 'Lebkuchen', 'Braten', 'Rotkohl', 'Klöße', 'Ente', 'Raclette', 'Fondue', 'Spekulatius', 'Vanillekipferl'] },
  { f: 'Was machst du an Silvester?', a: ['Feuerwerk', 'Sekt stoßen', 'Bleigießen', 'Raclette', 'Party', 'Countdown zählen', 'Dinner for One', 'Raketen', 'Wünsche', 'Neujahrsvorsätze', 'Konfetti', 'Singen'] },
  { f: 'Was machst du an Ostern?', a: ['Eier färben', 'Eier suchen', 'Osterfeuer', 'Osterhase', 'Osternest', 'Osterfrühstück', 'Spazierengehen', 'Eier verstecken', 'Lamm backen', 'Basteln', 'Eiertitschen', 'Zweige stecken'] },
  { f: 'Was schenkst du zum Geburtstag?', a: ['Blumen', 'Bücher', 'Gutscheine', 'Spielzeug', 'Kerze', 'Schokolade', 'Schmuck', 'Kleidung', 'Selbstgebasteltes', 'Plüschtiere', 'Fotoalbum', 'Becher', 'Süßigkeiten', 'Puzzle'] },
  { f: 'Was gehört auf einen Kindergeburtstag?', a: ['Luftballons', 'Würstchen', 'Kuchen', 'Spiele', 'Schatzsuche', 'Eierlaufen', 'Topfschlagen', 'Blinde Kuh', 'Torte', 'Sackhüpfen', 'Seilspringen', 'Basteln', 'Musikstühle', 'Partymützen'] },
  { f: 'Nenne ein Elektrogerät fürs Wohnzimmer.', a: ['Fernseher', 'Radio', 'Konsole', 'Lautsprecher', 'Soundbar', 'Streamingbox', 'HiFi-Anlage', 'Beamer', 'Ventilator', 'Standuhr', 'Bilderrahmen', 'DVD-Player', 'Receiver', 'Stehlampe'] },
  { f: 'Nenne eine Maschine für den Haushalt.', a: ['Waschmaschine', 'Spülmaschine', 'Trockner', 'Staubsauger', 'Rasenmäher', 'Kaffeemaschine', 'Mixer', 'Nähmaschine', 'Bohrmaschine', 'Eierkocher', 'Küchenmaschine', 'Entsafter', 'Fritteuse', 'Brotbackautomat'] },
  { f: 'Was machst du mit dem Handy?', a: ['Telefonieren', 'Chatten', 'Fotos machen', 'Musik hören', 'Spiele spielen', 'Navigieren', 'Wecken', 'Notizen', 'Videos schauen', 'Kalender', 'Rechnen', 'Übersetzen', 'Stoppuhr', 'Taschenlampe'] },
  { f: 'Nenne etwas aus Papier.', a: ['Buch', 'Zeitung', 'Brief', 'Zeitschrift', 'Papierflieger', 'Taschentuch', 'Serviette', 'Kalender', 'Karte', 'Notizzettel', 'Verpackung', 'Origami', 'Papiertüte', 'Faltprospekt'] },
  { f: 'Nenne einen Beruf auf dem Bau.', a: ['Maurer', 'Dachdecker', 'Zimmermann', 'Elektriker', 'Klempner', 'Maler', 'Kranführer', 'Straßenbauer', 'Architekt', 'Bauarbeiter', 'Vermesser', 'Glaser', 'Gerüstbauer', 'Tiefbauer'] },
  { f: 'Nenne etwas, das man sammelt.', a: ['Briefmarken', 'Münzen', 'Steine', 'Muscheln', 'Sticker', 'Bücher', 'Schallplatten', 'Comics', 'Autogramme', 'Fossilien', 'Anhänger', 'Korken', 'Teetassen', 'Modellautos'] },
  { f: 'Was machst du vor dem Schlafengehen?', a: ['Zähne putzen', 'Pyjama anziehen', 'Lesen', 'Vorlesen', 'Musik hören', 'Tagebuch', 'Lüften', 'Kuscheltier holen', 'Licht ausmachen', 'Wecker stellen', 'Schlaflied summen', 'Träumen'] },
  { f: 'Nenne etwas, das man zählt.', a: ['Schafe', 'Geld', 'Punkte', 'Kalorien', 'Schritte', 'Sterne', 'Tage', 'Besucher', 'Stimmen', 'Fehler', 'Karten', 'Sekunden', 'Jahre', 'Wiederholungen'] },
  { f: 'Nenne etwas, das leuchtet.', a: ['Sonne', 'Lampe', 'Stern', 'Kerze', 'Feuer', 'Glühwürmchen', 'Taschenlampe', 'Blitz', 'Laterne', 'Bildschirm', 'Leuchtturm', 'Mond', 'Neonlicht', 'Streichholz'] },
  { f: 'Nenne etwas Kaltes.', a: ['Eis', 'Schnee', 'Eiswürfel', 'Eiscreme', 'Kühlschrank', 'Frost', 'Gletscher', 'Klimaanlage', 'Eistee', 'Eisberg', 'Iglu', 'Nordsee', 'Winter', 'Hagel'] },
  { f: 'Nenne etwas Heißes.', a: ['Sonne', 'Feuer', 'Ofen', 'Suppe', 'Tee', 'Herd', 'Bügeleisen', 'Sauna', 'Grill', 'Kamin', 'Kerze', 'Lava', 'Backofen', 'Sommer'] },
  { f: 'Nenne etwas mit Wasser.', a: ['Meer', 'Fluss', 'See', 'Regen', 'Wasserfall', 'Dusche', 'Badewanne', 'Schwimmbecken', 'Teich', 'Bach', 'Gießkanne', 'Brunnen', 'Leitungswasser', 'Sprinkler'] },
  { f: 'Warum stehst du früh auf?', a: ['Schule', 'Arbeit', 'Sonnenaufgang', 'Sport', 'Frühstück', 'Urlaub', 'Baby', 'Hund', 'Zug', 'Zahnarzt', 'Wochenmarkt', 'Angeln', 'Fähre', 'Wecker'] },
  { f: 'Was machst du im Schwimmbad?', a: ['Schwimmen', 'Springen', 'Tauchen', 'Rutschen', 'Wasserball', 'Sonnenbaden', 'Schnorcheln', 'Planschen', 'Bahnen schwimmen', 'Kopfsprung', 'Brettspringen', 'Augen zuhalten'] },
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

/* Fragen deterministisch aus dem Datum (Daily) bzw. Datum + Runde (Infinite). */
function fragenFuerTag(datum) {
  const rand = zufallAus(hashString(datum + '|daily'));
  const reihenfolge = mische(FRAGEN.map((_, i) => i), rand);
  return reihenfolge.slice(0, FRAGEN_PRO_RUNDE).map((i) => FRAGEN[i]);
}

function fragenFuerRunde(datum, runde) {
  const rand = zufallAus(hashString(datum + '|infinite|' + runde));
  const reihenfolge = mische(FRAGEN.map((_, i) => i), rand);
  const start = (runde - 1) * FRAGEN_PRO_RUNDE;
  return reihenfolge.slice(start, start + FRAGEN_PRO_RUNDE).map((i) => FRAGEN[i]);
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

/* Erster passender Treffer zaehlt: erst exakt, dann mit Tippfehler-Toleranz. */
function findeTreffer(antworten, eingabe) {
  const n = normalisiere(eingabe);
  if (!n) return null;
  for (const antwort of antworten) {
    if (normalisiere(antwort.name) === n) return antwort;
  }
  for (const antwort of antworten) {
    const ziel = normalisiere(antwort.name);
    if (levenshtein(n, ziel) <= tolerierteDistanz(ziel.length)) return antwort;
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
  return frage.a.map((name, rang) => ({ name, prozent: prozentFuerRang(rang, frage.a.length) }));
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
    if (!Array.isArray(frage.a) || frage.a.length < 12 || frage.a.length > 25) {
      fehler.push('Frage ' + index + ' ("' + frage.f + '"): ' + (frage.a ? frage.a.length : 0) + ' Antworten, 12 bis 25 noetig');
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
  } else if (document.getElementById('ui')) {
    initSpielseite();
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
      eingabe: document.getElementById('eingabe'),
      status: document.getElementById('status'),
      timer: document.getElementById('timer'),
      fortschritt: document.getElementById('fortschritt'),
      messerZahl: document.getElementById('messer-zahl'),
      messerZone: document.getElementById('messer-zone'),
      welt: document.getElementById('welt'),
      ergebnis: document.getElementById('ergebnis'),
      dev: document.getElementById('dev'),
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

    if (params.get('dev') === '1') {
      initDevPanel();
    }

    initWelt(spiel.datum, modus);
    zeichneMesser(0);

    if (modus === 'daily') {
      spiel.fragen = fragenFuerTag(spiel.datum);
    } else {
      spiel.runde = (lese(KEY_INFINITE + spiel.datum) || 0) + 1;
      if (spiel.runde > MAX_RUNDEN_INFINITE) {
        window.location.href = 'index.html';
        return;
      }
      spiel.fragen = fragenFuerRunde(spiel.datum, spiel.runde);
    }

    stelleFrage();
  }

  function stelleFrage() {
    const frage = spiel.fragen[spiel.index];
    elemente.frage.textContent = frage.f;
    elemente.eingabe.value = '';
    elemente.eingabe.classList.remove('fehler');
    zeigeStatus('');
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
      punkte[i].className = i < spiel.index ? 'fertig' : '';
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
    zeigeStatus(stufe.name.toUpperCase() + ' +' + stufe.meter + ' m', 'akzent');
    nachAntwort(meterAlt, meterNeu, stufeIndex);
  }

  function zeitAbgelaufen() {
    spiel.zeilen.push(null);
    zeigeStatus('Nicht beantwortet', 'fehler');
    elemente.eingabe.classList.add('fehler');
    nachAntwort(spiel.meter, spiel.meter, -1);
  }

  /* Uebergang an die Welt (Schritt 6: Fallanimation). Ohne Welt: direkt weiter. */
  function nachAntwort(meterAlt, meterNeu, stufeIndex) {
    spiel.meter = meterNeu;
    zeichneMesser(spiel.meter);
    if (typeof weltFaelle === 'function' && stufeIndex >= 0) {
      weltFaelle(meterAlt, meterNeu, stufeIndex, () => weiter());
    } else {
      window.setTimeout(weiter, 700);
    }
  }

  function weiter() {
    spiel.index++;
    aktualisiereFortschritt();
    if (spiel.index >= FRAGEN_PRO_RUNDE) {
      zeigeErgebnis();
    } else {
      stelleFrage();
    }
  }

  /* ---- Tiefenmesser ---- */
  function zeichneMesser(meter) {
    const zahl = String(meter);
    const skala = 2;
    const breite = Math.max(pixelTextBreite(zahl, skala), 8 * skala);
    const { canvas, ctx } = ctxVon('messer-zahl', breite, 7 * skala);
    skaliereCanvas(canvas, breite, 7 * skala);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pixelText(ctx, zahl, 0, 0, skala, FARBEN.text);
    elemente.messerZone.textContent = zoneFuerMeter(meter).name;
  }

  function zeigeErgebnis() {
    const zone = zoneFuerMeter(spiel.meter);
    elemente.frage.hidden = true;
    elemente.eingabe.hidden = true;
    elemente.timer.hidden = true;
    elemente.fortschritt.hidden = true;
    elemente.status.hidden = false;
    elemente.status.textContent = spiel.meter + ' m · ' + zone.name;
    elemente.status.className = 'akzent';
    elemente.messerZone.textContent = zone.name;
    zeichneMesser(spiel.meter);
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
    const pixiY = runde4(h / 2 - 12 * pixiSkala + (welt.laeuft ? Math.sin(welt.frameZaehler / 16) * 4 : 0));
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

  function zeichneBewohner(ctx, bewohner, x, y) {
    const eintrag = BEWOHNER[bewohner.art];
    const breite = eintrag.raster[0].length;
    zeichneSprite(ctx, eintrag.raster, { 1: eintrag.farbe }, x, y, 4);
    return breite;
  }

  function weltLoop(zeit) {
    if (!welt.laeuft) return;
    if (zeit - welt.letzterFrame >= FRAME_MS) {
      welt.letzterFrame = zeit;
      welt.frameZaehler++;
      welt.kameraMeter = welt.pixiMeter;
      welt.pixiBild = welt.frameZaehler % 96 < 6
        ? PIXI_BILDER.blinzeln[0]
        : PIXI_BILDER.schweben[Math.floor(welt.frameZaehler / 24) % 2];
      zeichneWelt();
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
        if (typeof weltFaelle === 'function') {
          weltFaelle(spiel.meter, 840, 4, () => zeichneMesser(840));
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
    if (typeof weltFaelle === 'function') {
      weltFaelle(meterAlt, meterNeu, stufeIndex, () => zeichneMesser(meterNeu));
    } else {
      zeichneMesser(meterNeu);
    }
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
