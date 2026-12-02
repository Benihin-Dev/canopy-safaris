/* The price maths lives here ONCE. The booking form uses it to show the live
   price, and the server (api/booking) uses it again before saving, so a guest
   can never change a price from the browser. */

import {
  MAX_GUESTS,
  MAX_PERIOD,
  getLines,
  hasDuration,
  hasType,
  isService,
  normalizeDuration,
  parkOf,
  services,
  DURATION_LABEL,
  type Duration,
  type Line,
  type ServiceKey,
} from "@/data/booking";
import {
  JEEP_SEATS,
  SERVICE_PER_JEEP,
  VAT_RATE,
  VEHICLE_PER_JEEP,
} from "@/data/prices";

export type Selection = {
  service: ServiceKey;
  type: string; // slug
  guests: number;
  period: number; // days or nights
  extras: Record<string, number>; // line key -> quantity (0 = not included)
  duration?: Duration; // safari day trips: half or full
  entrance?: boolean; // park safaris: entrance ticket ticked (default true)
  tickets?: { full: number; half: number }; // the rest of the guests are under 5 (free)
};

export type Tickets = { full: number; half: number; free: number };

export type QuoteLine = {
  key: string;
  label: string;
  included: boolean;
  required: boolean;
  qty: number;
  detail: string; // "2 of 4 guests x $8"
  amount: number;
};

export type Quote = {
  service: ServiceKey;
  type: string;
  typeLabel: string;
  guests: number;
  period: number;
  jeeps: number; // 6 guests per jeep
  entrance: boolean; // entrance ticket included (park safaris only)
  tickets: Tickets | null; // null when the safari has no entrance ticket
  /* what is inside the entrance ticket price (shown in the booking card) */
  entranceParts: {
    tickets: number;
    service: number;
    vehicle: number;
    vat: number;
    total: number;
  } | null;
  lines: QuoteLine[];
  total: number;
};

export const money = (n: number) => `$${Math.round(n * 100) / 100}`;

/* does this line have a "how many guests" number? */
export const hasQty = (l: Line) => l.mode === "person" || l.mode === "personNight";

const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, Math.floor(Number.isFinite(n) ? n : min)));

/* 6 guests per jeep: 1-6 = 1 jeep, 7-12 = 2, 13-18 = 3 ... */
export const jeepsFor = (guests: number) =>
  Math.max(1, Math.ceil(guests / JEEP_SEATS));

/* full + half never go above the guests; everyone left is under 5 (free) */
export function clampTickets(
  guests: number,
  t?: { full: number; half: number },
): Tickets {
  const full = clamp(t?.full ?? guests, 0, guests);
  const half = clamp(t?.half ?? 0, 0, guests - full);
  return { full, half, free: guests - full - half };
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function buildQuote(sel: Selection): Quote | null {
  if (!isService(sel.service) || !hasType(sel.service, sel.type)) return null;

  const svc = services[sel.service];
  const duration = normalizeDuration(sel.type, sel.duration);
  const guests = svc.hasGuests ? clamp(sel.guests, 1, MAX_GUESTS) : 1;
  const period = svc.periodLabel ? clamp(sel.period, 1, MAX_PERIOD) : 1;
  const periodWord = svc.periodLabel === "Nights" ? "night" : "day";
  const plural = (n: number) => (n === 1 ? "" : "s");

  const jeeps = sel.service === "safari" ? jeepsFor(guests) : 1;

  const extraLines: QuoteLine[] = getLines(sel.service, sel.type, duration).map((l) => {
    const raw = Number(sel.extras?.[l.key] ?? 0);
    const qty = hasQty(l)
      ? l.required
        ? guests
        : clamp(raw, 0, guests)
      : 1;
    const included = !!l.required || raw > 0;

    let amount = 0;
    let detail = "";
    const who = qty === guests ? `${guests} guest${plural(guests)}` : `${qty} of ${guests} guests`;

    if (l.mode === "person") {
      amount = l.price * qty;
      detail = `${who} x ${money(l.price)}`;
    } else if (l.mode === "personNight") {
      amount = l.price * qty * period;
      detail = `${who} x ${period} ${periodWord}${plural(period)} x ${money(l.price)}`;
    } else if (l.mode === "jeep") {
      amount = l.price * jeeps;
      detail = `${jeeps} jeep${plural(jeeps)} x ${money(l.price)}`;
    } else if (l.mode === "day") {
      amount = l.price * period;
      detail = `${period} ${periodWord}${plural(period)} x ${money(l.price)}`;
    } else {
      amount = l.price;
      detail = `1 x ${money(l.price)}`;
    }
    if (l.price === 0) detail = "Included";

    return {
      key: l.key,
      label: l.label,
      included,
      required: !!l.required,
      qty: included ? qty : 0,
      detail: included ? detail : "Not included",
      amount: included ? amount : 0,
    };
  });

  /* PARK SAFARIS: ONE "Entrance ticket" line.
     Its price already includes the service charge (per jeep) and the VAT,
     so the guest sees a single amount. The private jeep and the other
     extras are outside this price. */
  const park = sel.service === "safari" ? parkOf(sel.type) : undefined;
  const entrance = !!park && sel.entrance !== false;
  const tickets = park && entrance ? clampTickets(guests, sel.tickets) : null;
  /* PARK SAFARIS: ONE "Entrance ticket" line in the price summary.
     Its price already includes, per jeep, the service charge and the vehicle
     charge, and then VAT on all of it (tickets + service + vehicle).
     The shared jeep, private jeep and the other extras are outside this. */
  const park = sel.service === "safari" ? parkOf(sel.type) : undefined;
  const entrance = !!park && sel.entrance !== false;
  const tickets = park && entrance ? clampTickets(guests, sel.tickets) : null;
  let entranceParts: Quote["entranceParts"] = null;
  const parkLines: QuoteLine[] = [];
  if (park) {
    const ticketTotal = tickets
      ? tickets.full * park.full + tickets.half * park.half
      : 0;
    const serviceTotal = jeeps * SERVICE_PER_JEEP;
    const vehicleTotal = jeeps * VEHICLE_PER_JEEP;
    const vatTotal = round2((ticketTotal + serviceTotal + vehicleTotal) * VAT_RATE);
    const all = round2(ticketTotal + serviceTotal + vehicleTotal + vatTotal);
    if (entrance) {
      entranceParts = {
        tickets: ticketTotal,
        service: serviceTotal,
        vehicle: vehicleTotal,
        vat: vatTotal,
        total: all,
      };
    }
    parkLines.push({
      key: "entrance",
      label: `Entrance ticket (${park.park})`,
      included: entrance,
      required: false,
      qty: entrance ? guests : 0,
      detail: tickets
        ? `${tickets.full} full, ${tickets.half} half, ${tickets.free} under 5 (free)`
        : "Not included",
      amount: entrance ? all : 0,
    });
  }

  const lines = [...parkLines, ...extraLines];
  const total = round2(lines.reduce((sum, l) => sum + l.amount, 0));
  const baseLabel = svc.types.find((t) => t.slug === sel.type)?.label ?? sel.type;
  const typeLabel = hasDuration(sel.service, sel.type)
    ? `${baseLabel} (${DURATION_LABEL[duration]})`
    : baseLabel;

  return {
    service: sel.service,
    type: sel.type,
    typeLabel,
    guests,
    period,
    jeeps,
    entrance,
    tickets,
    entranceParts,
    lines,
    total,
  };
}
