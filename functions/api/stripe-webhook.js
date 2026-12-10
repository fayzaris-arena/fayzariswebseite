/* POST /api/stripe-webhook – Stripe meldet hier, ob bezahlt wurde.
   In Stripe als Webhook-Ziel eintragen: https://<deine-adresse>/api/stripe-webhook
   Ereignisse: checkout.session.completed, checkout.session.async_payment_succeeded,
               checkout.session.async_payment_failed, checkout.session.expired */
import { stripeSignaturOk, bestellungLaden, bestellungSpeichern } from "../_lib/basis.js";

const ZUORDNUNG = {
  "checkout.session.async_payment_succeeded": () => "bezahlt",
  "checkout.session.async_payment_failed": () => "zahlung_fehlgeschlagen",
  "checkout.session.expired": () => "abgelaufen",
  "checkout.session.completed": (s) => (s.payment_status === "paid" ? "bezahlt" : "zahlung_ausstehend")
};

export async function onRequestPost({ request, env }) {
  const rohtext = await request.text();
  const ok = await stripeSignaturOk(rohtext, request.headers.get("stripe-signature"), env.STRIPE_WEBHOOK_SECRET);
  if (!ok) return new Response("Signatur ungültig", { status: 400 });

  let ereignis;
  try { ereignis = JSON.parse(rohtext); } catch { return new Response("Ungültig", { status: 400 }); }
  const regel = ZUORDNUNG[ereignis.type];
  const s = ereignis.data && ereignis.data.object;
  if (!regel || !s || !env.BESTELLUNGEN) return new Response("ok");

  const id = s.client_reference_id || (s.metadata && s.metadata.bestellung);
  const b = id && (await bestellungLaden(env, id));
  if (!b) return new Response("ok");

  const neu = regel(s);
  if (b.status === "bezahlt" && neu !== "bezahlt") return new Response("ok");
  b.status = neu;
  b.zahlung = {
    betrag: typeof s.amount_total === "number" ? s.amount_total / 100 : null,
    waehrung: s.currency || "eur",
    zahlungsId: s.payment_intent || null,
    email: (s.customer_details && s.customer_details.email) || null,
    aktualisiert: new Date().toISOString()
  };
  if (neu === "bezahlt" && !b.bezahltAm) b.bezahltAm = new Date().toISOString();
  await bestellungSpeichern(env, b);
  return new Response("ok");
}
