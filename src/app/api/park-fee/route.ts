import { NextResponse } from "next/server";
import { MAX_GUESTS, parkOf } from "@/data/booking";
import { clampTickets, jeepsFor } from "@/lib/quote";
import { getParkFee } from "@/lib/parkFee";

export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const park = parkOf(String(b?.type));
  if (!park) return NextResponse.json({ ok: false }, { status: 400 });

  const guests = Math.min(MAX_GUESTS, Math.max(1, Math.floor(Number(b.guests) || 1)));
  const f = Number(b.tickets?.full);
  const h = Number(b.tickets?.half);
  const t = clampTickets(
    guests,
    Number.isFinite(f) && Number.isFinite(h) ? { full: f, half: h } : undefined,
  );
  const total = await getParkFee({
    park: park.park,
    date: String(b.date || ""),
    full: t.full,
    half: t.half,
    jeeps: jeepsFor(guests),
  });
  return NextResponse.json(total === null ? { ok: false } : { ok: true, total });
}
