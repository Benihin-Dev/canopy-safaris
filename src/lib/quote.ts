/* The price maths lives here ONCE. The booking form uses it to show the live
   price, and the server (api/booking) uses it again before saving, so a guest
   can never change a price from the browser. */
import {
  MAX_GUESTS,
  MAX_PERIOD,
  TRIP_MAX_GUESTS,
  getLines,
  isTrip,
  tuktuksFor,
  usesGuests,
  usesPeriod,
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
import { JEEP_SEATS, JEEP_BASE_GUESTS, SAFARI_PRICES } from "@/data/prices";

export type Selection = {
  service: ServiceKey;
  type: string; // slug
  guests: number;
  period: number; // days or nights
  extras: Record<string, number>; // line key -> quantity (0 = not included)
  duration?: Duration; // safari day trips: half or full
  entrance?: boolean; // park safaris: entrance ticket ticked (default true)
  tickets?: { full: number; half: number }; // the rest of the guests are under 5 (free)
  parkFee?: number; // entrance total from the Google Sheet; if missing, the built-in maths is used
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

/* guests in each jeep, filled to 6 first: 8 -> [6, 2], 13 -> [6, 6, 1] */
export const jeepLoads = (seats: number) => {
  const loads: number[] = [];
  let left = Math.max(1, seats);
  while (left > 0) {
    loads.push(Math.min(JEEP_SEATS, left));
    left -= JEEP_SEATS;
  }
  return loads;
};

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

/* seats needed: under-5s have no seat, so only full + half tickets count */
export const seatsFor = (guests: number, t?: { full: number; half: number }) => {
  const c = clampTickets(guests, t);
  return Math.max(1, c.full + c.half);
};

/* split the paying guests into jeep groups of up to 6: 16 -> 6, 6, 4 */
export function splitJeeps(t: { full: number; half: number }) {
  const groups: { full: number; half: number }[] = [];
  let full = t.full;
  let half = t.half;
  while (full + half > 0) {
    const f = Math.min(JEEP_SEATS, full);
    const h = Math.min(JEEP_SEATS - f, half);
    groups.push({ full: f, half: h });
    full -= f;
    half -= h;
  }
  return groups.length ? groups : [{ full: 0, half: 0 }];
}

export function buildQuote(sel: Selection): Quote | null {
  if (!isService(sel.service) || !hasType(sel.service, sel.type)) return null;

  const svc = services[sel.service];
  const duration = normalizeDuration(sel.type, sel.duration);
  const guestCap = sel.service === "rental" ? TRIP_MAX_GUESTS : MAX_GUESTS;
  const guests = usesGuests(sel.service, sel.type) ? clamp(sel.guests, 1, guestCap) : 1;
  const period = usesPeriod(sel.service, sel.type) ? clamp(sel.period, 1, MAX_PERIOD) : 1;
  const tuktuks = sel.service === "rental" && isTrip(sel.type) ? tuktuksFor(guests) : 1;
  const periodWord = svc.periodLabel === "Nights" ? "night" : "day";
  const plural = (n: number) => (n === 1 ? "" : "s");

  const parkSafari = sel.service === "safari" && !!parkOf(sel.type);
  const seats = parkSafari ? seatsFor(guests, sel.tickets) : guests;
  const jeeps = sel.service === "safari" ? jeepsFor(seats) : 1;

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
    } else if (l.mode === "guestMin") {
      const billed = Math.max(JEEP_BASE_GUESTS, seats); // minimum 2 guests
      amount = l.price * billed;
      detail =
        seats < JEEP_BASE_GUESTS
          ? `2 guests (minimum) x ${money(l.price)}`
          : `${billed} guests x ${money(l.price)}`;
    } else if (l.mode === "jeep") {
      const ex = l.key === "shared" ? SAFARI_PRICES[sel.type]?.extraGuest : undefined;
      const perExtra = ex ? (ex[duration] ?? ex.full) : 0;
      const loads = jeepLoads(seats);
      const extraGuests = loads.reduce(
        (s, n) => s + Math.max(0, n - JEEP_BASE_GUESTS),
        0,
      );
      if (perExtra > 0 && extraGuests > 0) {
        amount = l.price * jeeps + perExtra * extraGuests;
        detail = `${jeeps} x ${money(l.price)} jeep${plural(jeeps)} (${loads.join(" + ")} guests) + ${extraGuests} extra guest${plural(extraGuests)} x ${money(perExtra)} each`;
      } else {
        amount = l.price * jeeps;
        detail = `${jeeps} jeep${plural(jeeps)} x ${money(l.price)}`;
      }
    } else if (l.mode === "tuktuk") {
      amount = l.price * tuktuks;
      detail = `${tuktuks} tuk-tuk${plural(tuktuks)} x ${money(l.price)}`;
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
      qty: included ? (l.mode === "guestMin" ? Math.max(JEEP_BASE_GUESTS, seats) : qty) : 0,
      detail: included ? detail : "Not included",
      amount: included ? amount : 0,
    };
  });

  /* PARK SAFARIS: ONE "Entrance ticket" line in the price summary.
     Its price already includes, per jeep, the service charge and the vehicle
     charge, and then VAT on all of it (tickets + service + vehicle).
     The shared jeep, private jeep and the other extras are outside this. */
  const park = sel.service === "safari" ? parkOf(sel.type) : undefined;
  const entrance = !!park && sel.entrance !== false;
  const tickets = park && entrance ? clampTickets(guests, sel.tickets) : null;
  const parkLines: QuoteLine[] = [];
  if (park) {
    parkLines.push({
      key: "entrance",
      label: `Entrance ticket (${park.park})`,
      included: entrance,
      required: false,
      qty: entrance ? guests : 0,
      detail: tickets
        ? `${tickets.full} full, ${tickets.half} half, ${tickets.free} under 5 (free)`
        : "Not included",
      amount: entrance ? (sel.parkFee ?? 0) : 0, // price comes from the Google Sheet only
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
    lines,
    total,
  };
}
