/*The form posts here. This route:
   1. checks the details,
   2. works out the price AGAIN from your price file (src/data/booking.ts),
   3. sends everything to your Google Apps Script, which fills the Google
      Sheet and saves the PDF to Drive.
   The Apps Script address and the secret stay on the server (.env.local). */

import { NextResponse } from "next/server";
import {
  scooterTypeFor,
  MAX_GUESTS,
  MAX_PERIOD,
  TRIP_MAX_GUESTS,
  hasType,
  isService,
  isTrip,
  normalizeDuration,
  parkOf,
  services,
  usesGuests,
  usesPeriod,
} from "@/data/booking";
import { buildQuote, clampTickets } from "@/lib/quote";
import { getParkFeeForGroup } from "@/lib/parkFee";
import { getRate } from "@/lib/rate";

const SCRIPT_URL = process.env.BOOKING_SCRIPT_URL;
const SECRET = process.env.BOOKING_SECRET;

const text = (v: unknown, max: number) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

const fail = (error: string, status = 400) =>
  NextResponse.json({ ok: false, error }, { status });

export async function POST(req: Request) {
  if (!SCRIPT_URL || !SECRET) {
    return fail("Booking is not set up yet. Please message us on WhatsApp.", 500);
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return fail("Something went wrong. Please try again.");
  }
  if (!body || typeof body !== "object") {
    return fail("Something went wrong. Please try again.");
  }

  /* hidden "website" box: only bots fill it. Pretend it worked. */
  if (text(body.website, 100)) return NextResponse.json({ ok: true, ref: "CS-0000" });

  const service = text(body.service, 20);
  const rawType = text(body.type, 60);
  const type =
    service === "rental"
      ? scooterTypeFor(rawType, Math.max(1, Math.floor(Number(body.period)) || 1))
      : rawType;
  if (!isService(service) || !hasType(service, type)) {
    return fail("Choose what you would like to book.");
  }

  const name = text(body.name, 80);
  const email = text(body.email, 120);
  const whatsapp = text(body.whatsapp, 30);
  const date = text(body.date, 10);
  const needsPassport = service === "rental" && !isTrip(type);
  const passport = needsPassport ? text(body.passport, 30) : "";

  if (!name) return fail("Enter your name.");
  if (needsPassport && passport.length < 5) {
    return fail("Enter your passport number.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Enter a valid email.");
  if (whatsapp.replace(/\D/g, "").length < 8) return fail("Enter your WhatsApp number.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail("Choose a date.");
  const d = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== date) {
    return fail("Choose a valid date.");
  }

  /* today in Sri Lanka, so a guest booking early morning is not rejected */
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });
  if (date < today) return fail("Choose a date that is today or later.");

  const svc = services[service];
  const guests = Math.floor(Number(body.guests));
  const period = Math.floor(Number(body.period));
  const guestCap = service === "rental" ? TRIP_MAX_GUESTS : MAX_GUESTS;
  if (usesGuests(service, type) && !(guests >= 1 && guests <= guestCap)) {
    return fail(`Guests must be between 1 and ${guestCap}.`);
  }
  if (usesPeriod(service, type) && !(period >= 1 && period <= MAX_PERIOD)) {
    return fail(`${svc.periodLabel} must be between 1 and ${MAX_PERIOD}.`);
  }

  const extras: Record<string, number> = {};
  if (body.extras && typeof body.extras === "object") {
    for (const [k, v] of Object.entries(body.extras as Record<string, unknown>)) {
      extras[k] = Number(v) || 0;
    }
  }

  const duration = normalizeDuration(type, text(body.duration, 10));
  const tk = (body.tickets ?? {}) as Record<string, unknown>;
  const tf = Number(tk.full);
  const th = Number(tk.half);
  const park = service === "safari" ? parkOf(type) : undefined;
  let parkFee: number | undefined;
  if (park && body.entrance !== false) {
    const g = Math.floor(guests);
    const t = clampTickets(
      g,
      Number.isFinite(tf) && Number.isFinite(th) ? { full: tf, half: th } : undefined,
    );
    parkFee =
      (await getParkFeeForGroup({
        park: park.park,
        date,
        full: t.full,
        half: t.half,
      })) ?? undefined;
    if (parkFee === undefined)
      return fail(
        "We could not get the entrance ticket price right now. Please try again, or message us on WhatsApp.",
        502,
      );
  }
  const quote = buildQuote({
    service,
    type,
    guests,
    parkFee,
    period,
    extras,
    duration,
    entrance: body.entrance !== false,
    tickets:
      Number.isFinite(tf) && Number.isFinite(th)
        ? { full: tf, half: th }
        : undefined, // missing: everyone gets a full ticket
  });
  if (!quote) return fail("Choose what you would like to book.");

  /* the server gets the rate itself, so a guest cannot change it */
  const { rate, live } = await getRate();
  const lkr = Math.round((quote.total * rate) / 100) * 100;

  try {
    const res = await fetch(SCRIPT_URL, {
      method: "POST",
      /* text/plain avoids a CORS pre-flight. Apps Script reads the JSON text. */
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        secret: SECRET,
        section: svc.label,
        slug: type,
        type: quote.typeLabel,
        date,
        guests: usesGuests(service, type) ? quote.guests : "",
        periodLabel: usesPeriod(service, type) ? (svc.periodLabel ?? "") : "",
        period: usesPeriod(service, type) ? quote.period : "",
        name,
        email,
        whatsapp,
        passport,
        hotel: text(body.hotel, 500),
        note: text(body.note, 600),
        lines: quote.lines,
        total: quote.total,
        lkr,
        rate,
        rateIsEstimate: !live, // true = live rate was not available, rupees are estimated
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });

    const data = await res.json();
    if (!data?.ok) throw new Error(data?.error || "script error");

    return NextResponse.json({ ok: true, ref: data.ref });
  } catch (err) {
    console.error("Booking send failed:", err);
    return fail(
      "We could not send your booking. Please try again or message us on WhatsApp.",
      502,
    );
  }
}
