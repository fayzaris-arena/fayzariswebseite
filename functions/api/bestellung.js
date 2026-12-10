/* POST /api/bestellung – legt nach „Zahlungspflichtig bestellen“ die Bestellung an
   und gibt den Link zur Bezahlseite von Stripe zurück.
   Der Preis wird hier neu berechnet; was der Browser schickt, zählt nicht. */
import {
  SHOP, K, LAENDER, json, fehler, cent, UUID, bestellNummer, stripe, zusammenfassung, fotoRollen,
  bestellungSpeichern, trainerkartePruefen, trainerkarteFotoAnzahl, trainerkartePreis, trainerkarteBearbeitung
} from "../_lib/basis.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const feld = (wert, min, max) => typeof wert === "string" && wert.trim().length >= min && wert.trim().length <= max;

function kundePruefen(k) {
  if (!k || typeof k !== "object") return "Bitte Name und Adresse angeben.";
  if (!feld(k.name, 2, 100)) return "Bitte deinen Namen angeben.";
  if (!feld(k.email, 5, 200) || !EMAIL.test(k.email.trim())) return "Bitte eine gültige E-Mail-Adresse angeben.";
  if (!feld(k.strasse, 3, 120)) return "Bitte Straße und Hausnummer angeben.";
  if (k.zusatz && !feld(k.zusatz, 0, 120)) return "Adresszusatz ist zu lang.";
  if (!feld(k.plz, 2, 20)) return "Bitte die Postleitzahl angeben.";
  if (!feld(k.ort, 2, 80)) return "Bitte den Ort angeben.";
  if (!LAENDER.includes(k.land)) return "In dieses Land können wir leider nicht liefern.";
  if (k.telefon && !feld(k.telefon, 0, 40)) return "Telefonnummer ist zu lang.";
  return "";
}

async function fotoVorhanden(env, id) {
  const eintrag = await env.BESTELLUNGEN.get(`foto:${id}`, { type: "stream" });
  if (!eintrag) return false;
  await eintrag.cancel();
  return true;
}

export async function onRequestPost({ request, env }) {
  if (!env.BESTELLUNGEN || !env.STRIPE_SECRET_KEY) {
    return fehler(503, "Die Kasse ist noch nicht eingerichtet. Bitte versuch es später noch einmal.");
  }
  let d;
  try { d = await request.json(); } catch { return fehler(400, "Ungültige Anfrage."); }

  const kunde = d.kunde || {};
  const kundeFehler = kundePruefen(kunde);
  if (kundeFehler) return fehler(400, kundeFehler);
  const k = {
    name: kunde.name.trim(),
    email: kunde.email.trim(),
    strasse: kunde.strasse.trim(),
    zusatz: (kunde.zusatz || "").trim(),
    plz: kunde.plz.trim(),
    ort: kunde.ort.trim(),
    land: kunde.land,
    telefon: (kunde.telefon || "").trim()
  };

  if (!Array.isArray(d.posten) || !d.posten.length) return fehler(400, "Dein Warenkorb ist leer.");
  if (d.posten.length > 10) return fehler(400, "Bitte höchstens 10 verschiedene Karten pro Bestellung.");

  const posten = [];
  for (const [nr, p] of d.posten.entries()) {
    const konfig = p && p.konfig;
    const pruef = trainerkartePruefen(konfig, K);
    if (pruef) return fehler(400, `Karte ${nr + 1}: ${pruef}`);
    const fotos = Array.isArray(p.fotos) ? p.fotos : [];
    if (fotos.length !== trainerkarteFotoAnzahl(konfig)) return fehler(400, `Karte ${nr + 1}: Es fehlen Fotos.`);
    for (const id of fotos) {
      if (!UUID.test(id) || !(await fotoVorhanden(env, id))) return fehler(400, `Karte ${nr + 1}: Ein Foto ist nicht angekommen. Bitte noch einmal versuchen.`);
    }
    const preis = trainerkartePreis(konfig, K);
    const rollen = fotoRollen(konfig);
    posten.push({
      konfig,
      zeilen: zusammenfassung(konfig),
      preiszeilen: preis.zeilen,
      summe: preis.summe,
      bearbeitung: trainerkarteBearbeitung(konfig, K),
      fotos: fotos.map((id, i) => ({ id, rolle: rollen[i] || `Foto ${i + 1}` }))
    });
  }

  const versand = k.land === SHOP.versandFreiLand ? 0 : SHOP.versandkosten;
  const summe = Math.round((posten.reduce((s, p) => s + p.summe, 0) + versand) * 100) / 100;
  const id = bestellNummer();
  const herkunft = new URL(request.url).origin;

  const zeilen = posten.map((p) => ({
    quantity: 1,
    price_data: {
      currency: "eur",
      unit_amount: cent(p.summe),
      product_data: {
        name: p.konfig.modus === "fertig" ? `Sammelkarte aus deinem Bild „${p.konfig.name}“` : `Anime-Trainerkarte „${p.konfig.name}“`,
        description: p.zeilen.filter((z) => !z.startsWith("Name:")).join(" · ").slice(0, 400)
      }
    }
  }));
  if (versand) {
    zeilen.push({ quantity: 1, price_data: { currency: "eur", unit_amount: cent(versand), product_data: { name: "Versand ins Ausland" } } });
  }

  let sitzung;
  try {
    sitzung = await stripe(env, "checkout/sessions", {
      mode: "payment",
      locale: "auto",
      submit_type: "pay",
      customer_email: k.email,
      client_reference_id: id,
      metadata: { bestellung: id },
      line_items: zeilen,
      payment_intent_data: {
        description: `Bestellung ${id}`,
        metadata: { bestellung: id },
        shipping: {
          name: k.name,
          phone: k.telefon,
          address: { line1: k.strasse, line2: k.zusatz, postal_code: k.plz, city: k.ort, country: k.land }
        }
      },
      success_url: `${herkunft}/danke.html?bestellung=${encodeURIComponent(id)}`,
      cancel_url: `${herkunft}/kasse.html?abgebrochen=1`
    });
  } catch (e) {
    return fehler(502, "Die Bezahlseite konnte nicht geöffnet werden. Bitte versuch es gleich noch einmal.");
  }

  await bestellungSpeichern(env, {
    id,
    zeit: new Date().toISOString(),
    status: "wartet_auf_zahlung",
    ablauf: "neu",
    kunde: k,
    posten,
    versand,
    summe,
    stripeSitzung: sitzung.id
  });

  return json({ id, url: sitzung.url });
}
