/* =========================================================
   PREISRECHNER – Anime-Trainerkarte
   Wird im Browser (Konfigurator, Kasse) UND auf dem Server (Kasse bei Cloudflare)
   benutzt, damit überall derselbe Preis herauskommt.
   Die Preise selbst stehen in daten.js → TRAINERKARTE.
   ========================================================= */

/* Prüft eine Konfiguration und gibt Fehlertext oder "" zurück */
function trainerkartePruefen(k, K) {
  if (!k || typeof k !== "object") return "Konfiguration fehlt.";
  const ganz = (n) => Number.isInteger(n);
  const text = (s, max) => typeof s === "string" && s.length <= max;
  if (!text(k.name, K.nameMax) || !k.name.trim()) return "Name auf der Karte fehlt.";
  if (!text(k.sprache, 40) || !k.sprache.trim()) return "Sprache fehlt.";
  if (k.modus !== "gestalten" && k.modus !== "fertig") return "Modus ungültig.";
  if (!ganz(k.exemplare) || k.exemplare < 1 || k.exemplare > K.exemplare.max) return "Anzahl der Exemplare ungültig.";
  if (!ganz(k.jumbo) || k.jumbo < 0 || k.jumbo > K.jumboMax) return "Anzahl der Jumbo-Karten ungültig.";
  if (k.modus === "fertig") return "";
  if (!ganz(k.personen) || k.personen < 1 || k.personen > K.maxPersonen) return "Anzahl der Personen ungültig.";
  if (!ganz(k.haustiere) || k.haustiere < 0 || k.haustiere > K.maxHaustiere) return "Anzahl der Haustiere ungültig.";
  if (!Array.isArray(k.kreaturen) || k.kreaturen.length > K.maxKreaturen) return "Kreaturen ungültig.";
  if (k.kreaturen.some((t) => !text(t, 160) || t.trim().length < 2)) return "Kreatur-Beschreibung ungültig.";
  if (k.personen + k.haustiere + k.kreaturen.length > K.maxFiguren) return "Zu viele Figuren.";
  const hg = K.hintergruende.some((h) => h.id === k.hintergrund);
  if (!hg && k.hintergrund !== "eigen") return "Hintergrund ungültig.";
  if (k.hintergrund === "eigen" && (!text(k.hintergrundText, 600) || k.hintergrundText.trim().length < 3)) return "Wunsch-Hintergrund fehlt.";
  if (k.ausschnitt !== "halb" && k.ausschnitt !== "ganz") return "Ausschnitt ungültig.";
  if (!text(k.szene || "", 600)) return "Szene zu lang.";
  return "";
}

/* Wie viele Fotos gehören zu dieser Konfiguration? */
function trainerkarteFotoAnzahl(k) {
  return k.modus === "fertig" ? 1 : k.personen + k.haustiere;
}

/* Preis mit Aufschlüsselung. k.kreaturen darf Zahl oder Liste sein. */
function trainerkartePreis(k, K) {
  const P = K.preise;
  const eur = (x) => new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(x);
  const zeilen = [];
  if (k.modus === "fertig") {
    zeilen.push(["Dein Bild als Sammelkarte", P.fertigesBild]);
  } else {
    const kreaturen = Array.isArray(k.kreaturen) ? k.kreaturen.length : (k.kreaturen || 0);
    const n = Math.max(1, (k.personen || 0) + (k.haustiere || 0) + kreaturen);
    zeilen.push(["Karte mit 1 Figur", P.grund]);
    if (n > 1) zeilen.push([`${n - 1} weitere Figur${n > 2 ? "en" : ""} à ${eur(P.proFigur)}`, (n - 1) * P.proFigur]);
    if (k.hintergrund === "eigen") zeilen.push(["Eigener Hintergrund-Wunsch", P.eigenerHintergrund]);
    if (k.ausschnitt === "ganz") zeilen.push(["Ganzkörper", P.ganzkoerper]);
  }
  const anzahl = Math.max(1, k.exemplare || 1);
  K.exemplare.stufen.forEach((s, i) => {
    const bis = i + 1 < K.exemplare.stufen.length ? K.exemplare.stufen[i + 1].ab - 1 : Infinity;
    const menge = Math.max(0, Math.min(anzahl, bis) - s.ab + 1);
    if (!menge) return;
    const ende = Math.min(anzahl, bis);
    const bereich = s.ab === ende ? `${s.ab}.` : `${s.ab}.–${ende}.`;
    zeilen.push([`Exemplar ${bereich} (${menge} × ${eur(s.preis)})`, menge * s.preis]);
  });
  const jumbo = k.jumbo || 0;
  if (jumbo) zeilen.push([`${jumbo} Jumbo-Karte${jumbo > 1 ? "n" : ""} à ${eur(P.jumbo)}`, jumbo * P.jumbo]);
  const summe = Math.round(zeilen.reduce((s, x) => s + x[1], 0) * 100) / 100;
  return { zeilen, summe };
}

/* Bearbeitungszeit nach Kartenzahl (Exemplare + Jumbo) */
function trainerkarteBearbeitung(k, K) {
  const karten = (k.exemplare || 1) + (k.jumbo || 0);
  let text = K.bearbeitung[0].text;
  K.bearbeitung.forEach((b) => { if (karten >= b.abKarten) text = b.text; });
  return text;
}

Object.assign(globalThis, { trainerkartePruefen, trainerkarteFotoAnzahl, trainerkartePreis, trainerkarteBearbeitung });
