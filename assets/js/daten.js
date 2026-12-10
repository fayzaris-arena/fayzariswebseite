/* =========================================================
   SHOP-DATEN – Shopname, Texte und Produkte
   Neue Produkte einfach als weiteren Eintrag in PRODUKTE anlegen.
   "bild" kann später ein Pfad sein, z. B. "assets/img/karte1.jpg" (am besten Hochformat 4:5).
   Ohne Bild wird automatisch eine Karte als Platzhalter gezeichnet, "farbe" färbt ihr Motivfenster.
   "versteckt: true" blendet ein Produkt aus (bleibt gespeichert, kommt mit "false" wieder rein).
   Kategorien: "Fertige Karten", "Nach deinem Motiv", "Digitale Karten".
   ========================================================= */
const SHOP = {
  name: "Fayzaris-Arena",
  marke: "Fayzaris Arena",
  ankuendigung: "Versand in Deutschland ohne Zusatzkosten, weltweit 9,90 €",
  email: "fayzaris@outlook.de",
  telefon: "+49 176 32699321",
  adresse: "Britzer Damm 148, 12347 Berlin",
  instagram: "https://www.instagram.com/fayzaris_arena/",
  waehrung: "EUR",
  versandkosten: 9.90,
  versandFreiLand: "DE"
};

/* =========================================================
   ANIME-TRAINERKARTE (Konfigurator auf trainerkarte.html)
   Preise, Grenzen, Hintergründe und Fotos werden hier geändert.
   ========================================================= */
const TRAINERKARTE = {
  id: "trainerkarte",
  name: "Anime-Trainerkarte nach deinem Foto",
  kurz: "Du als Trainer im Anime-Zeichenstil, mit einem Haustier oder einer Fantasie-Kreatur an deiner Seite. Handgemachte Sammelkarte mit Holo-Effekt!",

  preise: {
    grund: 24.90,              // 1 Figur
    proFigur: 7.00,            // jede weitere Figur (Person, Haustier oder Kreatur)
    eigenerHintergrund: 5.00,  // Aufpreis eigener Hintergrund-Wunsch
    fertigesBild: 19.90,       // eigenes Bild des Kunden als Karte
    ganzkoerper: 4.90,         // Aufpreis Ganzkörper (Standard ist Halbkörper)
    jumbo: 29.90               // jede Jumbo-Karte, ohne Mengenrabatt
  },
  jumboMax: 99,
  jumboGroesse: "ca. 13,7 × 18,7 cm",

  /* Bearbeitungszeit nach Freigabe, abhängig von der Kartenzahl der Bestellung (Exemplare + Jumbo) */
  bearbeitung: [
    { abKarten: 1,   text: "2–12 Werktage" },
    { abKarten: 25,  text: "bis zu 20 Werktage" },
    { abKarten: 100, text: "bis zu 30 Werktage" }
  ],
  versanddauer: { de: "2–5 Werktage", ausland: "4–14 Werktage" },
  fotoAufbewahrungTage: 90,   // hochgeladene Kundenfotos werden danach automatisch gelöscht

  /* Weitere Exemplare derselben Karte (Staffel: jedes Exemplar kostet den Preis seiner Stufe).
     "ab" = ab dem wievielten Exemplar der Preis gilt. Nie unter 4,90 €. */
  exemplare: {
    max: 999,
    stufen: [
      { ab: 2,   preis: 9.90 },
      { ab: 5,   preis: 7.90 },
      { ab: 10,  preis: 6.90 },
      { ab: 25,  preis: 5.90 },
      { ab: 50,  preis: 5.40 },
      { ab: 100, preis: 4.90 }
    ]
  },

  maxFiguren: 4,      // Personen + Haustiere + Kreaturen zusammen
  maxPersonen: 3,
  maxHaustiere: 3,
  maxKreaturen: 3,
  nameMax: 24,        // Zeichen für den Kartennamen

  effekttext: "Ziehe 5 Karten.",
  entwurf: "Du bekommst einen Entwurf per E-Mail. Eine Korrekturrunde ist inklusive. Die Karte wird erst nach deinem Okay erstellt.",
  lieferzeit: "Nach deiner Freigabe fertigt Fayzaris die Karte in 2–12 Werktagen an, bei 25 bis 99 Karten in bis zu 20 und ab 100 Karten in bis zu 30 Werktagen. Dazu kommt der Versand: innerhalb Deutschlands 2–5 Werktage, ins Ausland 4–14 Werktage.",

  /* Produktfotos (rechts, mit Galerie darunter). Format wie die Karte: Hochformat 5:7.
     Beispiel: bilder: ["assets/img/trainerkarte/01.webp", "assets/img/trainerkarte/02.webp"] */
  bilder: [],

  /* Fotos früherer Kunden (Einverständnis für Werbung liegt laut Inhaber vor). Format 4:5. */
  kundenfotos: [
    { bild: "assets/img/kunden/kunde-01.webp", alt: "Kundin mit ihrer handgemachten Trainerkarte" },
    { bild: "assets/img/kunden/kunde-02.webp", alt: "Kundin mit ihrer handgemachten Trainerkarte" },
    { bild: "assets/img/kunden/kunde-03.webp", alt: "Kundin mit ihrer handgemachten Trainerkarte" },
    { bild: "assets/img/kunden/kunde-04.webp", alt: "Kundin mit ihrer handgemachten Trainerkarte" },
    { bild: "assets/img/kunden/kunde-05.webp", alt: "Kundin mit ihrer handgemachten Trainerkarte" },
    { bild: "assets/img/kunden/kunde-06.webp", alt: "Handgemachte Trainerkarte in Nahaufnahme" },
    { bild: "assets/img/kunden/kunde-07.webp", alt: "Handgemachte Trainerkarte in Nahaufnahme" }
  ],

  /* Hintergründe (Hochformat wie die Karte). Ohne "bild" wird "farben" als Verlauf gezeigt. */
  hintergruende: [
    { id: "holo",     name: "Holo-Regenbogen", bild: "assets/img/trainerkarte/hintergruende/holo.webp",     farben: "linear-gradient(135deg,#8ff3ff,#c7a6ff,#ffb1d8,#ffe9a6,#a6ffd4)" },
    { id: "galaxie",  name: "Galaxie",         bild: "assets/img/trainerkarte/hintergruende/galaxie.webp",  farben: "linear-gradient(160deg,#1b1640,#3b2a7a 55%,#7a4fd1)" },
    { id: "wald",     name: "Zauberwald",      bild: "assets/img/trainerkarte/hintergruende/wald.webp",     farben: "linear-gradient(170deg,#e4f5cf,#6fae5c 45%,#1f4a2c)" },
    { id: "vulkan",   name: "Vulkan",          bild: "assets/img/trainerkarte/hintergruende/vulkan.webp",   farben: "linear-gradient(170deg,#ffd27a,#f0662e 50%,#5e170f)" },
    { id: "wasser",   name: "Unterwasser",     bild: "assets/img/trainerkarte/hintergruende/wasser.webp",   farben: "linear-gradient(180deg,#bff6ff,#2aa6c9 50%,#0b3d66)" },
    { id: "gewitter", name: "Gewitter",        bild: "assets/img/trainerkarte/hintergruende/gewitter.webp", farben: "linear-gradient(160deg,#fff3a6,#f2c230 30%,#55555f 65%,#24242c)" },
    { id: "kirsche",  name: "Kirschblüte",     bild: "assets/img/trainerkarte/hintergruende/kirsche.webp",  farben: "linear-gradient(170deg,#fff0f5,#ffc2d8 55%,#ee86b0)" },
    { id: "neon",     name: "Neon-Stadt",      bild: "assets/img/trainerkarte/hintergruende/neon.webp",     farben: "linear-gradient(170deg,#ff4fb8,#7a3cff 50%,#13c8e8)" }
  ],

  /* Vorschläge zum Antippen im Szenen-Schritt */
  szenen: [
    { name: "Stolz posierend", text: "Steht stolz da und schaut selbstbewusst nach vorn." },
    { name: "Kampfpose",       text: "In dynamischer Kampfpose, bereit für das nächste Duell." },
    { name: "Abenteuer",       text: "Auf Abenteuerreise, mit Rucksack und Blick in die Ferne." },
    { name: "Lustig",          text: "Lacht und macht eine lustige Grimasse." },
    { name: "Gemütlich",       text: "Sitzt entspannt da und lächelt." }
  ]
};

const PRODUKTE = [
  { id: TRAINERKARTE.id, name: TRAINERKARTE.name, preis: TRAINERKARTE.preise.grund, ab: true, link: "trainerkarte.html",
    kategorie: "Nach deinem Motiv", farbe: "#c7a6ff", badge: "Neu", bild: TRAINERKARTE.bilder[0] || "",
    kurz: TRAINERKARTE.kurz },

  /* Ausgeblendete Platzhalter (Fertige Karten, Digitale Karten) */
  { id: "produkt-1", versteckt: true, name: "Produkt Eins", preis: 24.90, kategorie: "Fertige Karten", farbe: "#c9d6e3", badge: "Neu",
    kurz: "Kurze Beschreibung des Produkts in ein bis zwei Sätzen.",
    optionen: { name: "Größe", werte: ["S", "M", "L"] } },
  { id: "produkt-2", versteckt: true, name: "Produkt Zwei", preis: 39.00, kategorie: "Fertige Karten", farbe: "#e8d5c4",
    kurz: "Kurze Beschreibung des Produkts in ein bis zwei Sätzen.",
    optionen: { name: "Farbe", werte: ["Natur", "Schwarz"] } },
  { id: "produkt-3", versteckt: true, name: "Produkt Drei", preis: 15.50, kategorie: "Nach deinem Motiv", farbe: "#d4e2d4",
    kurz: "Kurze Beschreibung des Produkts in ein bis zwei Sätzen." },
  { id: "produkt-4", versteckt: true, name: "Produkt Vier", preis: 59.00, kategorie: "Nach deinem Motiv", farbe: "#e6dff0",
    kurz: "Kurze Beschreibung des Produkts in ein bis zwei Sätzen." },
  { id: "produkt-5", versteckt: true, name: "Produkt Fünf", preis: 32.00, kategorie: "Digitale Karten", farbe: "#f0e3c2",
    kurz: "Kurze Beschreibung des Produkts in ein bis zwei Sätzen.",
    optionen: { name: "Variante", werte: ["Standard", "Premium"] } },
  { id: "produkt-6", versteckt: true, name: "Produkt Sechs", preis: 19.90, kategorie: "Digitale Karten", farbe: "#d9e4ea",
    kurz: "Kurze Beschreibung des Produkts in ein bis zwei Sätzen." },
  { id: "produkt-7", versteckt: true, name: "Produkt Sieben", preis: 74.00, kategorie: "Fertige Karten", farbe: "#ead1d1", badge: "Beliebt",
    kurz: "Kurze Beschreibung des Produkts in ein bis zwei Sätzen." },
  { id: "produkt-8", versteckt: true, name: "Produkt Acht", preis: 28.00, kategorie: "Nach deinem Motiv", farbe: "#dcdcd4",
    kurz: "Kurze Beschreibung des Produkts in ein bis zwei Sätzen." }
];

/* Lieferländer (ISO-Codes, Namen erscheinen automatisch auf Deutsch).
   Israel ist bewusst nicht enthalten. */
const LAENDER_CODES = (
  "AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ " +
  "CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR " +
  "GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IM IN IQ IR IS IT JE JM JO JP " +
  "KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ " +
  "NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW " +
  "SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK TL TM TN TO TR TT TV TW TZ " +
  "UA UG US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW"
).split(" ");

/* Für die Kasse auf dem Server (Cloudflare Functions) dieselben Daten bereitstellen.
   Im Browser schadet das nicht. */
Object.assign(globalThis, { SHOP, TRAINERKARTE, PRODUKTE, LAENDER_CODES });
