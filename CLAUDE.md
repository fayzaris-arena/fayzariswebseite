# Hinweise für Claude

Statische Shop-Website (nur HTML, CSS, JavaScript, keine Frameworks, kein Build-Schritt).
Live über Cloudflare Pages: https://fayzaris-arena.pages.dev/
Kommunikation mit dem Inhaber auf Deutsch, einfach und ohne Fachjargon.

## Veröffentlichen
- Cloudflare Pages (Projekt `fayzaris-arena`, Gratis-Tarif) baut automatisch aus dem Branch `main` (Ordner `/`, kein Build-Befehl). Was auf `main` landet, ist nach ca. 1 Minute live.
- Jeder Push auf `main` zählt als eine Veröffentlichung (Gratis-Limit: 500 pro Monat). Mehrere kleine Änderungen lieber in einem Push bündeln.
- Wünscht der Inhaber eine Änderung „live“, die Änderung auf `main` bringen (direkt oder per Pull Request, den der Inhaber bestätigt) und danach die Live-Seite prüfen.
- Cloudflare entfernt `.html` aus den Adressen (`/produkte.html` → `/produkte`). Interne Links funktionieren in beiden Formen.
- `_headers` im Hauptordner setzt Sicherheits-Header für alle Seiten.

## Wo ändere ich was?
- Farben, Schriften, Abstände: `assets/css/style.css`, Block `:root` ganz oben
- Shopname, Kontaktdaten, Ankündigungsleiste, Versandkosten: `assets/js/daten.js` → `SHOP`
- Produkte: `assets/js/daten.js` → `PRODUKTE` (ohne `bild` wird ein farbiger Platzhalter gezeichnet, `versteckt: true` blendet aus)
- Anime-Trainerkarte (Konfigurator auf `trainerkarte.html`): Preise, Höchstzahl Figuren, Hintergründe, Szenen-Vorschläge, Produktfotos und Beispielkarten in `assets/js/daten.js` → `TRAINERKARTE`; Ablauf und Logik in `assets/js/konfigurator.js`
- Bearbeitungs- und Versandzeiten: `TRAINERKARTE.bearbeitung`, `versanddauer`, `lieferzeit` in `daten.js`; bei Änderungen auch `versand-zahlung.html` und `agb.html` (Abschnitt 6) gleich anpassen. Immer eine feste Höchstdauer angeben.
- Produktfotos/Beispiele/Hintergründe: nach `assets/img/trainerkarte/` (Karten 5:7 als WebP ca. 1000 × 1400 px, Hintergründe quadratisch 600 × 600 px), Pfade in `TRAINERKARTE` eintragen
- Fotos der Kunden liegen bis zur Kasse nur in deren Browser (IndexedDB, `FotoDB` in `shop.js`); der Preis im Warenkorb kommt vom Konfigurator und muss bei der späteren Kasse auf dem Server neu berechnet werden
- Menüpunkte: `assets/js/shop.js` → `NAV`; Kopf- und Fußzeile werden dort für alle Seiten erzeugt
- Lieferländer: `assets/js/shop.js` → `LAENDER_CODES` (Israel ist bewusst nicht enthalten und darf nicht in Rechtstexten erwähnt werden)
- Seitentexte: die jeweilige `.html`-Datei

## Regeln des Inhabers
- Keine Zahlungsanbieter (PayPal, Stripe usw.) einbauen, bis ausdrücklich gewünscht.
- Nichts Kostenpflichtiges abschließen (Cloudflare nur im Gratis-Tarif nutzen).
- Bei allem, was Geld, Passwörter oder Verträge betrifft: anhalten und fragen.
- Keine externen Schriften/Skripte von Drittservern (z. B. Google Fonts) einbinden, ohne zu fragen (Datenschutz).
- Impressum und Datenschutz sind Platzhalter, bis der Inhaber echte Angaben liefert.
- Beispielkarten mit KI-Personen nur als „Beispiele“ kennzeichnen, nie als echte Kundenaufträge ausgeben.
- Wechselt das Hosting oder kommt ein Dienst dazu, den Abschnitt in `datenschutz.html` anpassen.

## Prüfen nach Änderungen
Desktop- und Handyansicht (375 px breit) ansehen: kein seitliches Scrollen, Menü klappt auf, Warenkorb rechnet richtig.
