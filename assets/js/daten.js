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
  ankuendigung: "Versand in Deutschland kostenlos, weltweit 5,90 €",
  email: "fayzaris@outlook.de",
  telefon: "+49 176 32699321",
  adresse: "Britzer Damm 148, 12347 Berlin",
  instagram: "https://www.instagram.com/fayzaris_arena/",
  waehrung: "EUR",
  versandkosten: 5.90,
  versandFreiLand: "DE"
};

/* =========================================================
   ANIME-TRAINERKARTE (Konfigurator auf trainerkarte.html)
   Preise, Grenzen, Hintergründe und Fotos werden hier geändert.
   ========================================================= */
const TRAINERKARTE = {
  id: "trainerkarte",
  name: "Anime-Trainerkarte nach deinem Foto",
  kurz: "Du als Anime-Trainer, mit deinem Haustier oder einer Fantasie-Kreatur an deiner Seite. Gedruckt auf Holofolie und von Hand geschnitten.",

  preise: {
    grund: 24.90,              // 1 Figur, Halbkörper
    proFigur: 7.00,            // jede weitere Figur (Person, Haustier oder Kreatur)
    ganzkoerper: 5.00,         // Aufpreis Ganzkörper
    eigenerHintergrund: 5.00,  // Aufpreis eigener Hintergrund-Wunsch
    fertigesBild: 19.90        // Druck eines fertigen Bildes des Kunden
  },

  maxFiguren: 4,      // Personen + Haustiere + Kreaturen zusammen
  maxPersonen: 3,
  maxHaustiere: 3,
  maxKreaturen: 3,

  entwurf: "Du bekommst innerhalb von 48 Stunden 2 Entwürfe per E-Mail. Eine Korrekturrunde ist inklusive. Gedruckt wird erst nach deiner Freigabe.",
  lieferzeit: "Nach deiner Freigabe fertige ich die Karte in 3–9 Werktagen an, dazu kommt die Versanddauer.",

  /* Produktfotos (rechts, mit Galerie darunter). Format wie die Karte: Hochformat 5:7.
     Beispiel: bilder: ["assets/img/trainerkarte/01.webp", "assets/img/trainerkarte/02.webp"] */
  bilder: [],

  /* Beispielkarten unter dem Konfigurator. Werden als „Beispiele“ gekennzeichnet. */
  beispiele: [],

  /* Hintergründe. "bild" später als Pfad zu einem quadratischen Bild, sonst wird "farben" als Verlauf gezeigt. */
  hintergruende: [
    { id: "holo",      name: "Holo-Regenbogen", farben: "linear-gradient(135deg,#8ff3ff,#c7a6ff 30%,#ffb1d8 55%,#ffe9a6 78%,#a6ffd4)", bild: "" },
    { id: "galaxie",   name: "Galaxie",         farben: "radial-gradient(circle at 70% 25%,#ffffff 0 1.5%,transparent 2%),radial-gradient(circle at 25% 60%,#ffffff 0 1%,transparent 1.5%),linear-gradient(160deg,#1b1640,#3b2a7a 55%,#7a4fd1)", bild: "" },
    { id: "wald",      name: "Zauberwald",      farben: "linear-gradient(170deg,#e4f5cf,#6fae5c 45%,#1f4a2c)", bild: "" },
    { id: "vulkan",    name: "Vulkan",          farben: "linear-gradient(170deg,#ffd27a,#f0662e 50%,#5e170f)", bild: "" },
    { id: "wasser",    name: "Unterwasser",     farben: "linear-gradient(180deg,#bff6ff,#2aa6c9 50%,#0b3d66)", bild: "" },
    { id: "gewitter",  name: "Gewitter",        farben: "linear-gradient(160deg,#fff3a6,#f2c230 30%,#55555f 65%,#24242c)", bild: "" },
    { id: "kirsche",   name: "Kirschblüte",     farben: "radial-gradient(circle at 30% 30%,#ffffff 0 4%,transparent 4.5%),linear-gradient(170deg,#fff0f5,#ffc2d8 55%,#ee86b0)", bild: "" },
    { id: "neon",      name: "Neon-Stadt",      farben: "linear-gradient(170deg,#ff4fb8,#7a3cff 50%,#13c8e8)", bild: "" }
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
