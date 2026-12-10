/* =========================================================
   KONFIGURATOR – Anime-Trainerkarte (trainerkarte.html)
   Ein Schritt nach dem anderen, Preis läuft live mit.
   Preise, Hintergründe und Fotos stehen in daten.js → TRAINERKARTE.
   ========================================================= */
(function () {
  const ziel = document.querySelector("[data-konfigurator]");
  if (!ziel || typeof TRAINERKARTE === "undefined") return;

  const K = TRAINERKARTE;
  const P = K.preise;
  const ruhig = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rund = (x) => Math.round(x * 100) / 100;

  /* Texte und Preise auf der Seite aus daten.js füllen */
  const fuelle = (sel, text) => document.querySelectorAll(sel).forEach((el) => { el.textContent = text; });
  fuelle("[data-tk-name]", K.name);
  fuelle("[data-tk-ab]", preis(P.grund));
  fuelle("[data-tk-kurz]", K.kurz);
  fuelle("[data-tk-lieferzeit]", `${K.entwurf} ${K.lieferzeit}`);
  fuelle("[data-tk-versand]", preis(SHOP.versandkosten));

  /* ---------- Zustand ---------- */
  const leer = () => ({
    modus: "",              // "gestalten" oder "fertig"
    schritt: 0,
    weitest: 0,
    personen: 0,
    haustiere: 0,
    kreaturen: 0,
    fotos: { person: [], tier: [], fertig: [] },
    kreaturTexte: [],
    hintergrund: "",
    hintergrundText: "",
    ausschnitt: "halb",
    szene: "",
    einverstanden: false,
    fertigHinweis: "",
    fertigImKorb: false
  });
  let z = leer();

  const figuren = () => z.personen + z.haustiere + z.kreaturen;
  const freiePlaetze = () => K.maxFiguren - figuren();

  function reihenfolge() {
    if (z.modus === "fertig") return ["start", "fertig", "uebersicht"];
    return ["start", "personen", "begleiter", "hintergrund", "szene", "uebersicht"];
  }

  /* ---------- Preis ---------- */
  function berechne() {
    if (z.modus === "fertig") {
      return { zeilen: [["Druck deines fertigen Bildes", P.fertigesBild]], summe: P.fertigesBild };
    }
    const n = Math.max(1, figuren());
    const zeilen = [["Grundpreis (1 Figur, Halbkörper)", P.grund]];
    if (n > 1) zeilen.push([`${n - 1} weitere Figur${n > 2 ? "en" : ""} à ${preis(P.proFigur)}`, (n - 1) * P.proFigur]);
    if (z.ausschnitt === "ganz") zeilen.push(["Ganzkörper", P.ganzkoerper]);
    if (z.hintergrund === "eigen") zeilen.push(["Eigener Hintergrund-Wunsch", P.eigenerHintergrund]);
    return { zeilen, summe: rund(zeilen.reduce((s, x) => s + x[1], 0)) };
  }

  /* ---------- Prüfen, ob ein Schritt fertig ist ---------- */
  function fehlt(schritt) {
    switch (schritt) {
      case "start": return z.modus ? "" : "Wähle eine der beiden Möglichkeiten.";
      case "personen":
        if (!z.personen) return "Wähle die Anzahl der Personen.";
        return alleFotos("person", z.personen) ? "" : "Lade für jede Person ein Foto hoch.";
      case "begleiter":
        if (!alleFotos("tier", z.haustiere)) return "Lade für jedes Haustier ein Foto hoch.";
        for (let i = 0; i < z.kreaturen; i++) {
          if ((z.kreaturTexte[i] || "").trim().length < 2) return "Beschreibe jede Kreatur kurz.";
        }
        return "";
      case "hintergrund":
        if (!z.hintergrund) return "Wähle einen Hintergrund.";
        if (z.hintergrund === "eigen" && z.hintergrundText.trim().length < 3) return "Beschreibe deinen Wunsch-Hintergrund.";
        return "";
      case "szene": return "";
      case "fertig": return alleFotos("fertig", 1) ? "" : "Lade dein Bild hoch.";
      case "uebersicht": return z.einverstanden ? "" : "Bitte bestätige das Häkchen oben.";
      default: return "";
    }
  }
  function alleFotos(art, anzahl) {
    for (let i = 0; i < anzahl; i++) if (!z.fotos[art][i]) return false;
    return true;
  }

  /* ---------- Kurztext für erledigte Schritte ---------- */
  const mehrzahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
  function hintergrundName() {
    if (z.hintergrund === "eigen") return "Eigener Wunsch";
    const h = K.hintergruende.find((x) => x.id === z.hintergrund);
    return h ? h.name : "";
  }
  function kurz(schritt) {
    switch (schritt) {
      case "start": return z.modus === "fertig" ? "Eigenes Bild drucken" : "Karte gestalten lassen";
      case "personen": return mehrzahl(z.personen, "Person", "Personen");
      case "begleiter": {
        const teile = [];
        if (z.haustiere) teile.push(mehrzahl(z.haustiere, "Haustier", "Haustiere"));
        if (z.kreaturen) teile.push(mehrzahl(z.kreaturen, "Kreatur", "Kreaturen"));
        return teile.length ? teile.join(", ") : "Keine Begleiter";
      }
      case "hintergrund": return hintergrundName();
      case "szene": return (z.ausschnitt === "ganz" ? "Ganzkörper" : "Halbkörper") + (z.szene.trim() ? ", mit Szene" : "");
      case "fertig": return "Bild hochgeladen";
      default: return "";
    }
  }

  /* ---------- Bausteine ---------- */
  const TITEL = {
    start: "Hast du schon ein fertiges Bild für deine Karte?",
    personen: "Wie viele Personen sollen auf die Karte?",
    begleiter: "Sollen Haustiere oder Fantasie-Kreaturen mit drauf?",
    hintergrund: "Welcher Hintergrund passt?",
    szene: "Ausschnitt und Szene",
    fertig: "Lade dein fertiges Bild hoch",
    uebersicht: "Deine Karte im Überblick"
  };

  function wahlKnopf(aktion, wert, text, aktiv, zusatz = "", gesperrt = false) {
    return `<button type="button" class="${aktiv ? "aktiv" : ""}" data-aktion="${aktion}" data-wert="${esc(wert)}" aria-pressed="${aktiv}"${gesperrt ? " disabled" : ""}>${text}${zusatz ? ` <span class="leise">${zusatz}</span>` : ""}</button>`;
  }

  function uploadBox(art, i, beschriftung) {
    const f = z.fotos[art][i];
    const id = `foto-${art}-${i}`;
    if (f) {
      return `
        <div class="upload upload--voll">
          <img src="${f.url}" alt="${esc(beschriftung)}: dein Foto">
          <span class="upload__name">${esc(beschriftung)}</span>
          <label class="upload__aendern" for="${id}">Ändern</label>
          <input id="${id}" type="file" accept="image/*" data-foto-art="${art}" data-foto-i="${i}" class="nur-technik">
        </div>`;
    }
    return `
      <label class="upload" for="${id}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V5M7.5 9.5 12 5l4.5 4.5M5 19h14"/></svg>
        <span><b>${esc(beschriftung)}</b><br>Foto hochladen</span>
        <input id="${id}" type="file" accept="image/*" data-foto-art="${art}" data-foto-i="${i}" class="nur-technik">
      </label>`;
  }

  function zaehler(feld, wert, max, beschriftung) {
    const plus = wert < max && freiePlaetze() > 0;
    return `
      <div class="zaehler">
        <span class="zaehler__name">${beschriftung}</span>
        <div class="menge">
          <button type="button" data-aktion="zaehler" data-feld="${feld}" data-d="-1" aria-label="${beschriftung}: weniger"${wert <= 0 ? " disabled" : ""}>−</button>
          <output aria-live="polite">${wert}</output>
          <button type="button" data-aktion="zaehler" data-feld="${feld}" data-d="1" aria-label="${beschriftung}: mehr"${plus ? "" : " disabled"}>+</button>
        </div>
      </div>`;
  }

  function inhalt(schritt) {
    switch (schritt) {
      case "start":
        return `
          <div class="optionen optionen--gross">
            ${wahlKnopf("modus", "gestalten", "Nein, Karte gestalten lassen", z.modus === "gestalten", `ab ${preis(P.grund)}`)}
            ${wahlKnopf("modus", "fertig", "Ja, mein Bild drucken lassen", z.modus === "fertig", preis(P.fertigesBild))}
          </div>`;

      case "personen":
        return `
          <div class="optionen">
            ${[1, 2, 3].slice(0, K.maxPersonen).map((n) => wahlKnopf("personen", n, String(n), z.personen === n)).join("")}
          </div>
          ${z.personen ? `
            <p class="konfig__tipp">Am besten ein helles Foto, auf dem das Gesicht gut zu sehen ist.</p>
            <div class="upload-raster">${Array.from({ length: z.personen }, (_, i) => uploadBox("person", i, `Person ${i + 1}`)).join("")}</div>` : ""}`;

      case "begleiter":
        return `
          <p class="konfig__tipp">Auf eine Karte passen bis zu ${K.maxFiguren} Figuren. Noch frei: <b>${freiePlaetze()}</b>. Jede weitere Figur kostet ${preis(P.proFigur)}.</p>
          ${zaehler("haustiere", z.haustiere, K.maxHaustiere, "Haustiere")}
          ${z.haustiere ? `<div class="upload-raster">${Array.from({ length: z.haustiere }, (_, i) => uploadBox("tier", i, `Haustier ${i + 1}`)).join("")}</div>` : ""}
          ${zaehler("kreaturen", z.kreaturen, K.maxKreaturen, "Fantasie-Kreaturen")}
          ${z.kreaturen ? `<div class="konfig__felder">${Array.from({ length: z.kreaturen }, (_, i) => `
            <label class="konfig__feld">
              <span>Kreatur ${i + 1}</span>
              <input type="text" maxlength="160" data-text="kreatur" data-i="${i}" value="${esc(z.kreaturTexte[i] || "")}" placeholder="z. B. kleiner Feuerdrache namens Blaze">
            </label>`).join("")}</div>` : ""}`;

      case "hintergrund":
        return `
          <div class="hg-raster">
            ${K.hintergruende.map((h) => `
              <button type="button" class="hg-kachel${z.hintergrund === h.id ? " aktiv" : ""}" data-aktion="hg" data-wert="${esc(h.id)}" aria-pressed="${z.hintergrund === h.id}">
                <span class="hg-kachel__bild" style="${h.bild ? `background-image:url('${esc(h.bild)}')` : `background:${esc(h.farben)}`}"></span>
                <span class="hg-kachel__name">${esc(h.name)}</span>
              </button>`).join("")}
            <button type="button" class="hg-kachel hg-kachel--eigen${z.hintergrund === "eigen" ? " aktiv" : ""}" data-aktion="hg" data-wert="eigen" aria-pressed="${z.hintergrund === "eigen"}">
              <span class="hg-kachel__bild"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></span>
              <span class="hg-kachel__name">Eigener Wunsch <span class="leise">+${preis(P.eigenerHintergrund)}</span></span>
            </button>
          </div>
          ${z.hintergrund === "eigen" ? `
            <label class="konfig__feld">
              <span>Beschreibe deinen Wunsch-Hintergrund</span>
              <textarea rows="3" maxlength="600" data-text="hintergrund" placeholder="Beispiel: Ein Leuchtturm am Meer bei Sonnenuntergang.">${esc(z.hintergrundText)}</textarea>
            </label>` : ""}`;

      case "szene":
        return `
          <div class="optionen">
            ${wahlKnopf("ausschnitt", "halb", "Halbkörper", z.ausschnitt === "halb")}
            ${wahlKnopf("ausschnitt", "ganz", "Ganzkörper", z.ausschnitt === "ganz", `+${preis(P.ganzkoerper)}`)}
          </div>
          <p class="konfig__tipp">Wie soll das Bild aussehen? Das ist freiwillig. Tippe einen Vorschlag an oder schreib selbst.</p>
          <div class="chips">
            ${K.szenen.map((s) => `<button type="button" data-aktion="szene-vorschlag" data-wert="${esc(s.text)}">${esc(s.name)}</button>`).join("")}
          </div>
          <label class="konfig__feld">
            <span class="nur-technik">Beschreibe die Szene</span>
            <textarea rows="3" maxlength="600" data-text="szene" placeholder="Beispiel-Szene: Die Person soll stolz im Wald stehen, mit grüner Mütze und Pfadfinderkleidung.">${esc(z.szene)}</textarea>
          </label>`;

      case "fertig":
        return `
          <p class="konfig__tipp">Hochformat, am besten mindestens 750 × 1050 Pixel. Ich drucke dein Bild auf Holofolie und schneide die Karte von Hand.</p>
          <div class="upload-raster upload-raster--eins">${uploadBox("fertig", 0, "Dein Bild")}</div>
          ${z.fertigHinweis ? `<p class="konfig__warnung">${esc(z.fertigHinweis)}</p>` : ""}`;

      case "uebersicht": {
        const b = berechne();
        const einverstaendnis = z.modus === "fertig"
          ? "Ich habe die Rechte an dem Bild und darf es drucken lassen."
          : "Ich habe das Einverständnis aller abgebildeten Personen (bei Kindern das der Eltern), ihre Fotos für diese Karte zu verwenden.";
        return `
          <ul class="konfig__liste">${zusammenfassung().map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
          <table class="konfig__preise">
            <tbody>${b.zeilen.map(([t, w]) => `<tr><td>${esc(t)}</td><td>${preis(w)}</td></tr>`).join("")}</tbody>
            <tfoot><tr><td>Gesamt</td><td>${preis(b.summe)}</td></tr></tfoot>
          </table>
          ${z.modus === "gestalten" ? `<p class="konfig__tipp">${esc(K.entwurf)}</p>` : ""}
          <label class="konfig__haken">
            <input type="checkbox" data-aktion="einverstanden"${z.einverstanden ? " checked" : ""}>
            <span>${einverstaendnis}</span>
          </label>`;
      }
      default: return "";
    }
  }

  function zusammenfassung() {
    if (z.modus === "fertig") return ["Eigenes Bild drucken"];
    const zeilen = [`Personen: ${z.personen}`];
    if (z.haustiere) zeilen.push(`Haustiere: ${z.haustiere}`);
    for (let i = 0; i < z.kreaturen; i++) zeilen.push(`Kreatur ${i + 1}: ${(z.kreaturTexte[i] || "").trim()}`);
    zeilen.push(`Hintergrund: ${hintergrundName()}${z.hintergrund === "eigen" ? ` (${z.hintergrundText.trim()})` : ""}`);
    zeilen.push(`Ausschnitt: ${z.ausschnitt === "ganz" ? "Ganzkörper" : "Halbkörper"}`);
    if (z.szene.trim()) zeilen.push(`Szene: ${z.szene.trim()}`);
    return zeilen;
  }

  /* ---------- Zeichnen ---------- */
  function zeichne(fokusSchritt) {
    if (z.fertigImKorb) return zeichneErfolg();
    const r = reihenfolge();
    const gesamt = r.length - 1;
    const b = berechne();

    const schritte = r.map((schritt, i) => {
      if (i > z.schritt) return "";
      const offen = i === z.schritt;
      const letzter = schritt === "uebersicht";
      const nr = i === 0 ? "★" : String(i);
      return `
        <li class="konfig-schritt${offen ? " konfig-schritt--offen" : " konfig-schritt--erledigt"}" data-schritt="${schritt}" id="schritt-${schritt}">
          <div class="konfig-schritt__kopf">
            <span class="konfig-schritt__nr" aria-hidden="true">${offen ? nr : "✓"}</span>
            <h3 tabindex="-1">${TITEL[schritt]}</h3>
            ${offen ? "" : `<span class="konfig-schritt__wahl">${esc(kurz(schritt))}</span><button type="button" class="link-knopf" data-aktion="aendern" data-i="${i}">Ändern<span class="nur-technik">: ${TITEL[schritt]}</span></button>`}
          </div>
          ${offen ? `
            <div class="konfig-schritt__inhalt">
              ${inhalt(schritt)}
              <div class="konfig-schritt__weiter">
                <button type="button" class="btn" data-aktion="${letzter ? "warenkorb" : "weiter"}"${fehlt(schritt) ? " disabled" : ""}>${letzter ? "In den Warenkorb" : "Weiter"}</button>
                <span class="konfig__fehlt" aria-live="polite">${esc(fehlt(schritt))}</span>
              </div>
            </div>` : ""}
        </li>`;
    }).join("");

    ziel.innerHTML = `
      ${z.schritt > 0 ? `<p class="konfig__fortschritt">Schritt ${z.schritt} von ${gesamt}</p>` : ""}
      <ol class="konfig__schritte">${schritte}</ol>
      ${z.modus ? `
        <div class="konfig__preisleiste" aria-live="polite">
          <span>Dein Preis</span>
          <strong data-summe>${preis(b.summe)}</strong>
          <a class="leise" href="versand-zahlung.html">zzgl. Versand</a>
        </div>` : ""}`;

    if (fokusSchritt) {
      const el = document.getElementById(`schritt-${fokusSchritt}`);
      if (el) {
        el.scrollIntoView({ block: "start", behavior: ruhig ? "auto" : "smooth" });
        const h = el.querySelector("h3");
        if (h) h.focus({ preventScroll: true });
      }
    }
  }

  /* Nur Knopf, Hinweis und Preis auffrischen (beim Tippen, ohne neu zu zeichnen) */
  function auffrischen() {
    const schritt = reihenfolge()[z.schritt];
    const offen = ziel.querySelector(".konfig-schritt--offen");
    if (offen) {
      const knopf = offen.querySelector(".konfig-schritt__weiter .btn");
      const text = offen.querySelector(".konfig__fehlt");
      const f = fehlt(schritt);
      if (knopf) knopf.disabled = !!f;
      if (text) text.textContent = f;
    }
    const summe = ziel.querySelector("[data-summe]");
    if (summe) summe.textContent = preis(berechne().summe);
  }

  function zeichneErfolg() {
    ziel.innerHTML = `
      <div class="konfig-erfolg" tabindex="-1">
        <h3>Deine Karte liegt im Warenkorb.</h3>
        <p class="leise">${z.modus === "gestalten" ? esc(K.entwurf) : "Ich drucke dein Bild auf Holofolie und schneide die Karte von Hand."}</p>
        <div class="knoepfe">
          <a class="btn" href="warenkorb.html">Zum Warenkorb</a>
          <button type="button" class="btn btn--rahmen" data-aktion="neu">Noch eine Karte gestalten</button>
        </div>
      </div>`;
    const box = ziel.querySelector(".konfig-erfolg");
    box.scrollIntoView({ block: "center", behavior: ruhig ? "auto" : "smooth" });
    box.focus({ preventScroll: true });
  }

  /* ---------- Fotos verkleinern (spart Speicher und Upload-Zeit) ---------- */
  function ladeBild(datei) {
    return new Promise((ok, fehler) => {
      const url = URL.createObjectURL(datei);
      const img = new Image();
      img.onload = () => { ok(img); setTimeout(() => URL.revokeObjectURL(url), 1000); };
      img.onerror = () => { URL.revokeObjectURL(url); fehler(new Error("format")); };
      img.src = url;
    });
  }
  async function bildVerarbeiten(datei, maxKante, qualitaet) {
    if (!datei.type || !datei.type.startsWith("image/")) throw new Error("typ");
    if (datei.size > 30 * 1024 * 1024) throw new Error("gross");
    let quelle;
    try { quelle = await createImageBitmap(datei, { imageOrientation: "from-image" }); }
    catch { quelle = await ladeBild(datei); }
    const breite = quelle.width, hoehe = quelle.height;
    const f = Math.min(1, maxKante / Math.max(breite, hoehe));
    const c = document.createElement("canvas");
    c.width = Math.round(breite * f);
    c.height = Math.round(hoehe * f);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(quelle, 0, 0, c.width, c.height);
    if (quelle.close) quelle.close();
    const blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", qualitaet));
    if (!blob) throw new Error("fehler");
    return { blob, url: URL.createObjectURL(blob), breite, hoehe };
  }

  async function fotoGewaehlt(input) {
    const datei = input.files && input.files[0];
    if (!datei) return;
    const art = input.dataset.fotoArt;
    const i = parseInt(input.dataset.fotoI, 10);
    const box = input.closest(".upload");
    if (box) box.classList.add("upload--laedt");
    try {
      const fertig = art === "fertig";
      const foto = await bildVerarbeiten(datei, fertig ? 3000 : 2048, fertig ? 0.92 : 0.85);
      const alt = z.fotos[art][i];
      if (alt) URL.revokeObjectURL(alt.url);
      z.fotos[art][i] = foto;
      if (fertig) {
        const kurzeSeite = Math.min(foto.breite, foto.hoehe), langeSeite = Math.max(foto.breite, foto.hoehe);
        z.fertigHinweis = kurzeSeite < 750 || langeSeite < 1050
          ? `Dein Bild ist recht klein (${foto.breite} × ${foto.hoehe} Pixel). Für einen scharfen Druck sind mindestens 750 × 1050 Pixel besser.`
          : (foto.breite > foto.hoehe ? "Dein Bild ist im Querformat. Die Karte ist Hochformat, ich schneide es passend zu." : "");
      }
      zeichne();
    } catch (fehler) {
      if (box) box.classList.remove("upload--laedt");
      const grund = fehler && fehler.message;
      zeigeToast(grund === "gross" ? "Das Foto ist zu groß (max. 30 MB)."
        : grund === "typ" ? "Bitte ein Foto auswählen (JPG oder PNG)."
        : "Dieses Foto kann dein Browser nicht öffnen. Bitte als JPG oder PNG hochladen.");
      input.value = "";
    }
  }

  /* ---------- Anzahl ändern ---------- */
  function setzeAnzahl(feld, neu) {
    const max = { personen: K.maxPersonen, haustiere: K.maxHaustiere, kreaturen: K.maxKreaturen }[feld];
    z[feld] = Math.max(0, Math.min(max, neu));
    /* Gesamtgrenze: zuerst Kreaturen, dann Haustiere kürzen */
    let zuViel = figuren() - K.maxFiguren;
    if (zuViel > 0) {
      for (const f of ["kreaturen", "haustiere"]) {
        if (f === feld) continue;
        const weg = Math.min(z[f], zuViel);
        z[f] -= weg;
        zuViel -= weg;
      }
      if (zuViel > 0) z[feld] -= zuViel;
      zeigeToast(`Auf eine Karte passen höchstens ${K.maxFiguren} Figuren. Die Begleiter wurden angepasst.`);
    }
  }

  /* ---------- Weiter / Zurück ---------- */
  function weiter() {
    const r = reihenfolge();
    if (fehlt(r[z.schritt])) return;
    let naechster = z.schritt + 1;
    /* Wer einen früheren Schritt geändert hat, springt zurück bis zur ersten offenen Stelle */
    while (naechster < z.weitest && naechster < r.length - 1 && !fehlt(r[naechster])) naechster++;
    z.schritt = Math.min(naechster, r.length - 1);
    z.weitest = Math.max(z.weitest, z.schritt);
    zeichne(r[z.schritt]);
  }

  async function inDenWarenkorb() {
    if (fehlt("uebersicht")) return;
    const knopf = ziel.querySelector('[data-aktion="warenkorb"]');
    if (knopf) { knopf.disabled = true; knopf.textContent = "Wird gespeichert …"; }

    const schluessel = "k" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const fotos = [];
    if (z.modus === "fertig") fotos.push(["Fertiges Bild", z.fotos.fertig[0]]);
    else {
      for (let i = 0; i < z.personen; i++) fotos.push([`Person ${i + 1}`, z.fotos.person[i]]);
      for (let i = 0; i < z.haustiere; i++) fotos.push([`Haustier ${i + 1}`, z.fotos.tier[i]]);
    }
    try {
      for (let i = 0; i < fotos.length; i++) await FotoDB.speichern(`${schluessel}/${i}`, fotos[i][1].blob);
    } catch {
      zeigeToast("Die Fotos konnten nicht gespeichert werden. Bitte versuch es noch einmal oder in einem anderen Browser.");
      if (knopf) { knopf.disabled = false; knopf.textContent = "In den Warenkorb"; }
      return;
    }

    const posten = wkLaden();
    posten.push({
      id: K.id,
      menge: 1,
      option: "",
      key: schluessel,
      preis: berechne().summe,
      zeilen: zusammenfassung(),
      fotos: fotos.map((f) => f[0]),
      konfig: {
        modus: z.modus,
        personen: z.personen,
        haustiere: z.haustiere,
        kreaturen: z.kreaturTexte.slice(0, z.kreaturen).map((t) => t.trim()),
        hintergrund: z.hintergrund,
        hintergrundText: z.hintergrundText.trim(),
        ausschnitt: z.ausschnitt,
        szene: z.szene.trim()
      }
    });
    wkSpeichern(posten);
    z.fertigImKorb = true;
    zeichne();
  }

  /* ---------- Ereignisse ---------- */
  ziel.addEventListener("click", (e) => {
    const el = e.target.closest("[data-aktion]");
    if (!el || el.disabled) return;
    const aktion = el.dataset.aktion;
    const wert = el.dataset.wert;

    switch (aktion) {
      case "modus":
        if (z.modus !== wert) { z.modus = wert; z.weitest = 0; z.einverstanden = false; }
        zeichne();
        return;
      case "personen":
        setzeAnzahl("personen", parseInt(wert, 10));
        zeichne();
        return;
      case "zaehler":
        setzeAnzahl(el.dataset.feld, z[el.dataset.feld] + parseInt(el.dataset.d, 10));
        zeichne();
        return;
      case "hg":
        z.hintergrund = wert;
        zeichne();
        if (wert === "eigen") ziel.querySelector('[data-text="hintergrund"]')?.focus();
        return;
      case "ausschnitt":
        z.ausschnitt = wert;
        zeichne();
        return;
      case "szene-vorschlag": {
        z.szene = wert;
        const feld = ziel.querySelector('[data-text="szene"]');
        if (feld) { feld.value = wert; feld.focus(); }
        auffrischen();
        return;
      }
      case "einverstanden":
        z.einverstanden = el.checked;
        auffrischen();
        return;
      case "weiter": weiter(); return;
      case "aendern":
        z.schritt = parseInt(el.dataset.i, 10);
        zeichne(reihenfolge()[z.schritt]);
        return;
      case "warenkorb": inDenWarenkorb(); return;
      case "neu":
        Object.values(z.fotos).forEach((liste) => liste.forEach((f) => f && URL.revokeObjectURL(f.url)));
        z = leer();
        zeichne("start");
        return;
    }
  });

  ziel.addEventListener("change", (e) => {
    if (e.target.matches("input[type=file][data-foto-art]")) fotoGewaehlt(e.target);
  });

  ziel.addEventListener("input", (e) => {
    const t = e.target;
    if (!t.dataset || !t.dataset.text) return;
    if (t.dataset.text === "kreatur") z.kreaturTexte[parseInt(t.dataset.i, 10)] = t.value;
    if (t.dataset.text === "hintergrund") z.hintergrundText = t.value;
    if (t.dataset.text === "szene") z.szene = t.value;
    auffrischen();
  });

  /* Vor dem Verlassen warnen, wenn schon Fotos hochgeladen, aber nicht im Warenkorb sind */
  window.addEventListener("beforeunload", (e) => {
    const hatFotos = Object.values(z.fotos).some((l) => l.some(Boolean));
    if (hatFotos && !z.fertigImKorb) { e.preventDefault(); e.returnValue = ""; }
  });

  zeichne();

  /* ---------- Galerie rechts ---------- */
  const galerie = document.querySelector("[data-galerie]");
  if (galerie) {
    const bilder = K.bilder.length
      ? K.bilder.map((src, i) => ({ html: `<img src="${esc(src)}" alt="${esc(K.name)}, Bild ${i + 1}"${i ? ' loading="lazy"' : ""}>` }))
      : ["#c7a6ff", "#8fd3e8", "#f3a6c8", "#ffd27a"].map((farbe, i) => ({ html: produktBild({ name: `${K.name}, Platzhalter ${i + 1}`, farbe }), platzhalter: true }));
    let aktiv = 0;
    const male = () => {
      galerie.innerHTML = `
        <div class="tk-galerie__haupt">${bilder[aktiv].html}${bilder[aktiv].platzhalter ? '<span class="badge">Foto folgt</span>' : ""}</div>
        ${bilder.length > 1 ? `<div class="tk-galerie__leiste">${bilder.map((b, i) => `
          <button type="button" class="${i === aktiv ? "aktiv" : ""}" data-bild="${i}" aria-label="Bild ${i + 1} zeigen" aria-pressed="${i === aktiv}">${b.html}</button>`).join("")}</div>` : ""}`;
    };
    galerie.addEventListener("click", (e) => {
      const b = e.target.closest("[data-bild]");
      if (!b) return;
      aktiv = parseInt(b.dataset.bild, 10);
      male();
    });
    male();
  }

  /* ---------- Beispielkarten ---------- */
  const beispiele = document.querySelector("[data-beispiele]");
  if (beispiele) {
    const liste = K.beispiele.length
      ? K.beispiele.map((src, i) => `<figure class="tk-beispiel"><img src="${esc(src)}" alt="Beispielkarte ${i + 1}" loading="lazy"></figure>`)
      : ["#8fd3e8", "#f3a6c8", "#c7a6ff", "#ffd27a"].map((farbe, i) => `<figure class="tk-beispiel">${produktBild({ name: `Beispielkarte ${i + 1}, Platzhalter`, farbe })}<span class="badge">Beispiel folgt</span></figure>`);
    beispiele.innerHTML = liste.join("");
  }
})();
