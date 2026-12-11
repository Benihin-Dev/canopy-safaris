/* The booking form layout. PRICES ARE NOT HERE: they all come from
   src/data/prices.ts (USD). Rupees come from the live exchange rate. */

import { packages } from "@/data/packages";
import { rentals } from "@/data/rentals";
import { camping } from "@/data/camping";
import {
  CAMPING_PRICES,
  MAX_GUESTS,
  PARK_FEES,
  RENTAL_PRICES,
  SAFARI_PRICES,
  SHARED_JEEP_UNIT,
  SCOOTER_SHORT_STAY_MAX_DAYS,
} from "@/data/prices";

export type ServiceKey = "safari" | "rental" | "camping";

/* how a line is charged
   personNight = price x guests x nights (camping)
   group       = one flat price
   day         = price x number of days (rental)
   jeep        = price x number of jeeps (6 guests per jeep) */
export type Mode = "person" | "personNight" | "group" | "day" | "jeep" | "tuktuk" | "guestMin";

export type Duration = "half" | "full" | "h3" | "h6";

export const DURATION_LABEL: Record<Duration, string> = {
  half: "Half day",
  full: "Full day",
  h3: "3 hours",
  h6: "6 hours",
};

export type Line = {
  key: string;
  label: string;
  hint: string; // small grey text under the label
  price: number;
  mode: Mode;
  required?: boolean; // always included, guest cannot untick it
  kind?: "day" | "night"; // safari only: day = Kumana/Wilpattu/Yala/Udawalawe, night = Adventure/Night
  only?: Duration; // show only for half or full day (day safaris)
  halfPrice?: number; // price used when Half day is chosen (day safaris)
};

/* Adventure and Night safari have no Half/Full day choice */
export const NIGHT_SLUGS = ["night-safari", "adventure-safari"];
export const hasDuration = (service: string, type: string | null | undefined) =>
  service === "safari" && !!type && !NIGHT_SLUGS.includes(type);

/* which choices the dropdown shows for each safari */
export const durationOptions = (type: string | null | undefined): Duration[] =>
  type === "udawalawe-safari" ? ["h3", "h6", "full"] : ["half", "full"];

/* if the saved choice does not belong to this safari, use its first choice */
export const normalizeDuration = (
  type: string | null | undefined,
  d?: string,
): Duration => {
  const options = durationOptions(type);
  return options.includes(d as Duration) ? (d as Duration) : options[0];
};

export type TypeOption = {
  slug: string;
  label: string;
  img?: string; // photo on the choose card and in the banner
  tagline?: string; // small line on the choose card
  park?: string; // shown in the banner (leave out to hide)
  kind?: string; // shown in the banner as "Type"
  bannerFocus?: string; // photo position on the "Your details" banner (desktop only)
  focus?: string; // photo position on the choose card (desktop only)
};

/* edit these two lists to change what the banner shows */
const PARKS: Record<string, string> = {
  "kumana-safari": "Kumana",
  "wilpattu-safari": "Wilpattu",
  "yala-safari": "Yala",
  "udawalawe-safari": "Udawalawe",
};
const KINDS: Record<string, string> = {
  "night-safari": "Night drive",
  "adventure-safari": "Adventure tour",
};

export type Service = {
  key: ServiceKey;
  label: string;
  tagline: string;
  typeTitle: string; // "Choose a safari"
  dateLabel: string;
  hasGuests: boolean;
  periodLabel: string | null; // "Days" / "Nights" (null = not used)
  lines: Line[];
  types: TypeOption[];
};

export { MAX_GUESTS }; // the number is in prices.ts
export const MAX_PERIOD = 30;

export const services: Record<ServiceKey, Service> = {
  /* ------------------------------ SAFARI ------------------------------ */
  safari: {
    key: "safari",
    label: "Safari",
    tagline: "Jeep safaris and night drives",
    typeTitle: "Choose a safari",
    dateLabel: "Safari date",
    hasGuests: true,
    periodLabel: null,
    types: packages.map((p) => ({
      slug: p.slug,
      label: p.title,
      img: p.img,
      tagline: p.tagline,
      focus: p.bookFocus,
      bannerFocus: p.detailsFocus,
      park: PARKS[p.slug],
      kind: KINDS[p.slug],
    })),
    lines: [
      /* ---- always included ---- */
      {
        key: "shared",
        label: "Shared jeep",
        hint: SHARED_JEEP_UNIT === "jeep" ? "Per jeep for 1 to 2 guests. Each extra guest costs more." : "Per guest.",
        price: 0, // real price: SAFARI_PRICES[safari].sharedJeep in prices.ts
        mode: SHARED_JEEP_UNIT === "jeep" ? "jeep" : "person",
        required: true,
      },
      {
        key: "water",
        label: "Bottled water",
        hint: "Included in your package.",
        price: 0, // real price: SAFARI_PRICES[safari] in prices.ts
        mode: "person",
        required: true,
      },
      {
        key: "pickup",
        label: "Hotel pickup",
        hint: "Included in your package.",
        price: 0, // real price: SAFARI_PRICES[safari] in prices.ts
        mode: "group",
        required: true,
      },
      /* ---- optional ---- */
      {
        key: "jeep",
        label: "Private safari",
        hint: "Your own jeep, no other guests.",
        price: 0, // real price: SAFARI_PRICES[safari] in prices.ts
        mode: "jeep",
      },
      {
        key: "guide",
        label: "Naturalist",
        hint: "One naturalist per jeep.",
        price: 0, // real price: SAFARI_PRICES[safari] in prices.ts
        mode: "jeep",
      },
      {
        key: "breakfast",
        label: "Breakfast",
        hint: "Per guest. Choose how many.",
        price: 0, // real price: SAFARI_PRICES[safari] in prices.ts
        mode: "person",
        kind: "day",
      },
      {
        key: "snack",
        label: "Snack",
        hint: "Per guest. Choose how many.",
        price: 0, // real price: SAFARI_PRICES[safari] in prices.ts
        mode: "person",
      },
      {
        key: "beverage",
        label: "Beverage",
        hint: "Per guest. Choose how many.",
        price: 0, // real price: SAFARI_PRICES[safari] in prices.ts
        mode: "person",
      },
      {
        key: "lunch",
        label: "Lunch",
        hint: "Per guest. Choose how many.",
        price: 0, // real price: SAFARI_PRICES[safari] in prices.ts
        mode: "person",
        kind: "day",
        only: "full", // not shown for Half day
      },
      {
        key: "dinner",
        label: "Dinner",
        hint: "Per guest. Choose how many.",
        price: 0, // real price: SAFARI_PRICES[safari] in prices.ts
        mode: "person",
        kind: "night", // Adventure and Night safari only
      },
    ],
  },

  /* ------------------------------ RENTAL ------------------------------ */
  rental: {
    key: "rental",
    label: "Rental",
    tagline: "Scooters and tuk-tuks",
    typeTitle: "Choose a vehicle",
    dateLabel: "Pickup date",
    hasGuests: false,
    periodLabel: "Days",
    types: rentals
      .filter((r) => r.priceUsd !== null)
      .map((r) => ({
        slug: r.slug,
        label: r.title,
        img: r.img,
        tagline: r.sub,
        kind: r.badge,
      })),
    lines: [
      {
        key: "vehicle",
        label: "Vehicle rental",
        hint: "Per day. 24/7 support included.",
        price: 0, // the real price comes from prices.ts through rentals.ts
        mode: "day",
        required: true,
      },
      {
        key: "cover",
        label: "Extra damage cover",
        hint: "Per day.",
        price: 0, // real price: RENTAL_PRICES[rental] in prices.ts
        mode: "day",
      },
      {
        key: "helmet",
        label: "Extra helmet",
        hint: "Per day.",
        price: 0, // real price: RENTAL_PRICES[rental] in prices.ts
        mode: "day",
      },
      {
        key: "delivery",
        label: "Delivery to your hotel",
        hint: "One time.",
        price: 0, // real price: RENTAL_PRICES[rental] in prices.ts
        mode: "group",
      },
      {
        key: "updown",
        label: "Up and down",
        hint: "Return trip too. The price is doubled.",
        price: 0, // real price: RENTAL_PRICES[rental] in prices.ts
        mode: "tuktuk",
      },
    ],
  },

  /* ------------------------------ CAMPING ----------------------------- */
  camping: {
    key: "camping",
    label: "Camping",
    tagline: "Sleep inside Kumana National Park",
    typeTitle: "Choose a stay",
    dateLabel: "Check-in date",
    hasGuests: true,
    periodLabel: "Nights",
    types: [
      {
        slug: "tent-stay",
        label: "Tent stay",
        img: camping.img,
        tagline: camping.tagline,
        park: "Kumana",
        kind: "Tent stay",
      },
    ],
    lines: [
      {
        key: "tent",
        label: "Tent and bedding",
        hint: "Per guest, per night.",
        price: 0, // real price: CAMPING_PRICES[stay] in prices.ts
        mode: "personNight",
        required: true,
      },
      {
        key: "fullboard",
        label: "Full board",
        hint: "Lunch, dinner and breakfast. Per guest, per night.",
        price: 0,
        mode: "personNight",
      },
      {
        key: "halfboard",
        label: "Half board",
        hint: "Dinner and breakfast. Per guest, per night.",
        price: 0,
        mode: "personNight",
      },
      {
        key: "beddinner",
        label: "Bed and dinner",
        hint: "Dinner only. Per guest, per night.",
        price: 0,
        mode: "personNight",
      },
      {
        key: "walk",
        label: "Sunrise birdwatching walk",
        hint: "Free for all guests.",
        price: 0,
        mode: "person",
        required: true,
      },
      {
        key: "transport",
        label: "Transport to camp",
        hint: "Free.",
        price: 0,
        mode: "group",
        required: true,
      },
    ],
  },
};

/* park (entrance ticket) details for a safari, or undefined if it has none */
export const parkOf = (slug: string | null | undefined) =>
  slug ? PARK_FEES[slug] : undefined;

/* the two tuk-tuk trips: guests (not days), one tuk-tuk carries 3, pickup place needed */
export const TRIP_SLUGS = ["tuktuk-two", "tuktuk-three"];
export const TRIP_MAX_GUESTS = 30;
export const TUKTUK_SEATS = 3;
export const isTrip = (type: string | null | undefined) =>
  !!type && TRIP_SLUGS.includes(type);
export const tuktuksFor = (guests: number) =>
  Math.max(1, Math.ceil(guests / TUKTUK_SEATS));
/* does this service + type use a Guests counter / a Days counter? */
export const usesGuests = (service: ServiceKey, type: string | null | undefined) =>
  services[service].hasGuests || (service === "rental" && isTrip(type));
export const usesPeriod = (service: ServiceKey, type: string | null | undefined) =>
  !!services[service].periodLabel && !(service === "rental" && isTrip(type));

/* The price of ONE line for ONE safari / rental / stay, from prices.ts.
   half = the Half day price (only some lines have one). */
function priceFor(
  service: ServiceKey,
  slug: string,
  key: string,
): { price: number; half?: number } | undefined {
  if (service === "safari") {
    const p = SAFARI_PRICES[slug];
    if (!p) return undefined;
    switch (key) {
      case "shared": return { price: typeof p.sharedJeep === "number" ? p.sharedJeep : p.sharedJeep.full };
      case "water": return { price: p.water };
      case "pickup": return { price: p.hotelPickup };
      case "jeep": return { price: typeof p.privateJeep === "number" ? p.privateJeep : p.privateJeep.full };
      case "guide": return { price: p.naturalist.full, half: p.naturalist.half };
      case "breakfast": return { price: p.breakfast ?? 0 };
      case "lunch": return { price: p.lunch ?? 0 };
      case "dinner": return { price: p.dinner ?? 0 };
      case "snack": return { price: p.snack.full, half: p.snack.half };
      case "beverage": return { price: p.beverage.full, half: p.beverage.half };
    }
  } else if (service === "rental") {
    const p = RENTAL_PRICES[slug];
    if (!p) return undefined;
    switch (key) {
      case "helmet": return p.helmet === undefined ? undefined : { price: p.helmet };
      case "delivery": return p.hotelDelivery === undefined ? undefined : { price: p.hotelDelivery };
      case "updown": return p.usd == null ? undefined : { price: p.usd };
    }
  } else {
    const p = CAMPING_PRICES[slug];
    if (!p) return undefined;
    switch (key) {
      case "tent": return { price: p.tent };
      case "fullboard": return { price: p.lunch + p.dinner + p.breakfast };
      case "halfboard": return { price: p.dinner + p.breakfast };
      case "beddinner": return { price: p.dinner };
      case "walk": return { price: p.birdwatchWalk };
      case "transport": return { price: p.transport };
    }
  }
  return undefined;
}

/* the lines for one service + type, with the right prices */
export function getLines(
  service: ServiceKey,
  typeSlug: string,
  chosen?: Duration,
): Line[] {
  const duration = normalizeDuration(typeSlug, chosen);
  const night = NIGHT_SLUGS.includes(typeSlug);
  const timed = hasDuration(service, typeSlug);
  return services[service].lines
    .filter((l) => {
      if (service === "rental" && l.key !== "vehicle") {
        const r = RENTAL_PRICES[typeSlug];
        const has =
          l.key === "cover"
            ? r?.damageCover
            : l.key === "helmet"
              ? r?.helmet
              : l.key === "updown"
                ? typeSlug === "tuktuk-three" ? (r?.usd ?? undefined) : undefined
                : r?.hotelDelivery;
        return has !== undefined; // only the extras written in prices.ts
      }
      if (service !== "safari") return true;
      if (l.kind === "day" && night) return false;
      if (l.kind === "night" && !night) return false;
      if (l.only && timed && l.only !== duration) return false;
      return true;
    })
    .map((line) => {
      const o = priceFor(service, typeSlug, line.key);
      let price = o ? o.price : line.price;
      if (service === "safari" && line.key === "shared") {
        const s = SAFARI_PRICES[typeSlug]?.sharedJeep;
        if (s && typeof s !== "number") price = s[duration] ?? s.full;
      }
      if (service === "safari" && line.key === "jeep") {
        const pj = SAFARI_PRICES[typeSlug]?.privateJeep;
        if (pj && typeof pj !== "number") price = pj[duration] ?? pj.full;
      }
      const half = o ? o.half : line.halfPrice;
      if (timed && duration !== "full" && half !== undefined) {
        price = half;
      }
      let mode = line.mode;
      let label = line.label;
      let hint = line.hint;
      if (service === "rental" && line.key === "vehicle") {
        label = typeSlug.startsWith("scooter") ? "Scooter rental" : "Tuk-tuk rental";
        hint = typeSlug.startsWith("scooter")
          ? "Per day. 2 helmets and 24/7 support included."
          : "Per day. 24/7 support included.";
        if (RENTAL_PRICES[typeSlug]?.unit === "trip")
          hint =
            typeSlug === "tuktuk-three"
              ? "Per tuk-tuk, one way. One tuk-tuk carries 3 guests."
              : "Per tuk-tuk, up and down. One tuk-tuk carries 3 guests.";
        const r = rentals.find((x) => x.slug === typeSlug);
        if (r?.priceUsd) {
          price = r.priceUsd; // fixed dollars from prices.ts
          if (r.priceUnit === "trip") mode = "tuktuk"; // per tuk-tuk, not per day
        }
      }
      if (service === "safari") {
        const sp = SAFARI_PRICES[typeSlug];
        if (line.key === "shared" && sp?.sharedPer === "guest") {
          mode = "guestMin";
          hint = "Per guest. Minimum 2 guests.";
        }
        if (line.key === "jeep" && sp?.privateOnce) {
          mode = "group";
          hint = "Your own jeep, no other guests. One price for the whole group.";
        }
      }
      return { ...line, label, hint, price, mode };
    });
}

export const SCOOTER_SHORT = "scooter-one";
export const SCOOTER_LONG = "scooter-two";
export const isScooter = (type: string | null | undefined) =>
  type === SCOOTER_SHORT || type === SCOOTER_LONG;
export const scooterTypeFor = (type: string, days: number) =>
  isScooter(type)
    ? days > SCOOTER_SHORT_STAY_MAX_DAYS
      ? SCOOTER_LONG
      : SCOOTER_SHORT
    : type;
export { SCOOTER_SHORT_STAY_MAX_DAYS };

export const isService = (v: string | null | undefined): v is ServiceKey =>
  !!v && v in services;

export const hasType = (service: ServiceKey, slug: string | null | undefined) =>
  !!slug && services[service].types.some((t) => t.slug === slug);

/* shown on the PDF and the success screen */
export const PAYMENT_NOTE =
  "Payment details are confirmed by our team when we reply to your booking."; // Need to changes
