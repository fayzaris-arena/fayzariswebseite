/* =========================================================
   SHOP-DATEN – Shopname, Texte und Produkte
   Neue Produkte einfach als weiteren Eintrag in PRODUKTE anlegen.
   "bild" kann später ein Pfad sein, z. B. "assets/img/karte1.jpg" (am besten Hochformat 4:5).
   Ohne Bild wird automatisch eine Karte als Platzhalter gezeichnet, "farbe" färbt ihr Motivfenster.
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

const PRODUKTE = [
  { id: "produkt-1", name: "Produkt Eins", preis: 24.90, kategorie: "Fertige Karten", farbe: "#c9d6e3", badge: "Neu",
    kurz: "Kurze Beschreibung des Produkts in ein bis zwei Sätzen.",
    optionen: { name: "Größe", werte: ["S", "M", "L"] } },
  { id: "produkt-2", name: "Produkt Zwei", preis: 39.00, kategorie: "Fertige Karten", farbe: "#e8d5c4",
    kurz: "Kurze Beschreibung des Produkts in ein bis zwei Sätzen.",
    optionen: { name: "Farbe", werte: ["Natur", "Schwarz"] } },
  { id: "produkt-3", name: "Produkt Drei", preis: 15.50, kategorie: "Nach deinem Motiv", farbe: "#d4e2d4",
    kurz: "Kurze Beschreibung des Produkts in ein bis zwei Sätzen." },
  { id: "produkt-4", name: "Produkt Vier", preis: 59.00, kategorie: "Nach deinem Motiv", farbe: "#e6dff0",
    kurz: "Kurze Beschreibung des Produkts in ein bis zwei Sätzen." },
  { id: "produkt-5", name: "Produkt Fünf", preis: 32.00, kategorie: "Digitale Karten", farbe: "#f0e3c2",
    kurz: "Kurze Beschreibung des Produkts in ein bis zwei Sätzen.",
    optionen: { name: "Variante", werte: ["Standard", "Premium"] } },
  { id: "produkt-6", name: "Produkt Sechs", preis: 19.90, kategorie: "Digitale Karten", farbe: "#d9e4ea",
    kurz: "Kurze Beschreibung des Produkts in ein bis zwei Sätzen." },
  { id: "produkt-7", name: "Produkt Sieben", preis: 74.00, kategorie: "Fertige Karten", farbe: "#ead1d1", badge: "Beliebt",
    kurz: "Kurze Beschreibung des Produkts in ein bis zwei Sätzen." },
  { id: "produkt-8", name: "Produkt Acht", preis: 28.00, kategorie: "Nach deinem Motiv", farbe: "#dcdcd4",
    kurz: "Kurze Beschreibung des Produkts in ein bis zwei Sätzen." }
];
