/* The booking form layout. PRICES ARE NOT HERE: they all come from
   src/data/prices.ts (USD). Rupees come from the live exchange rate. */

import { packages } from "@/data/packages";
import { rentals } from "@/data/rentals";
import { camping } from "@/data/camping";
import {
  CAMPING_PRICES,
  MAX_GUESTS,
  PARK_FEES,
  RENTAL_EXTRAS,
  SAFARI_LINES,
} from "@/data/prices";

export type ServiceKey = "safari" | "rental" | "camping";

/* how a line is charged
   personNight = price x guests x nights (camping)
   group       = one flat price
   day         = price x number of days (rental)
   jeep        = price x number of jeeps (6 guests per jeep) */
export type Mode = "person" | "personNight" | "group" | "day" | "jeep";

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
        key: "park",
        label: "Shared safari",
        hint: "Per guest.",
        price: SAFARI_LINES.sharedSafariPerGuest,
        mode: "person",
        required: true,
        kind: "night", // Night and Adventure safari only. Park safaris use the entrance ticket.
      },
      {
        key: "water",
        label: "Bottled water",
        hint: "Per guest.",
        price: SAFARI_LINES.waterPerGuest,
        mode: "person",
        required: true,
      },
      {
        key: "pickup",
        label: "Hotel pickup",
        hint: "One price for the group.",
        price: SAFARI_LINES.hotelPickupPerGroup,
        mode: "group",
        required: true,
      },
      /* ---- optional ---- */
      {
        key: "jeep",
        label: "Private safari",
        hint: "One jeep for every 6 guests.",
        price: SAFARI_LINES.privateJeepPerJeep,
        mode: "jeep",
      },
      {
        key: "guide",
        label: "Naturalist",
        hint: "A guide who explains the wildlife.",
        price: SAFARI_LINES.naturalistPerGroup,
        mode: "group",
      },
      {
        key: "breakfast",
        label: "Breakfast",
        hint: "Per guest. Choose how many.",
        price: SAFARI_LINES.breakfastPerGuest,
        mode: "person",
        kind: "day",
      },
      {
        key: "snack",
        label: "Snack",
        hint: "Per guest. Choose how many.",
        price: SAFARI_LINES.snackPerGuest.full, // full day, Adventure and Night safari
        halfPrice: SAFARI_LINES.snackPerGuest.half, // half day
        mode: "person",
      },
      },
      {
        key: "beverage",
        label: "Beverage",
        hint: "Per guest. Choose how many.",
        price: SAFARI_LINES.beveragePerGuest.full, // full day, Adventure and Night safari
        halfPrice: SAFARI_LINES.beveragePerGuest.half, // half day
        mode: "person",
      },
      {
        key: "lunch",
        label: "Lunch",
        hint: "Per guest. Choose how many.",
        price: SAFARI_LINES.lunchPerGuest,
        mode: "person",
        kind: "day",
        only: "full", // not shown for Half day
      },
      {
        key: "dinner",
        label: "Dinner",
        hint: "Per guest. Choose how many.",
        price: SAFARI_LINES.dinnerPerGuest,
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
        hint: "Per day. Insurance, 2 helmets and 24/7 support included.",
        price: 0, // the real price comes from prices.ts through rentals.ts
        mode: "day",
        required: true,
      },
      {
        key: "cover",
        label: "Extra damage cover",
        hint: "Per day.",
        price: RENTAL_EXTRAS.extraDamageCoverPerDay,
        mode: "day",
      },
      {
        key: "helmet",
        label: "Extra helmet",
        hint: "Per day.",
        price: RENTAL_EXTRAS.extraHelmetPerDay,
        mode: "day",
      },
      {
        key: "delivery",
        label: "Delivery to your hotel",
        hint: "One time.",
        price: RENTAL_EXTRAS.hotelDeliveryOnce,
        mode: "group",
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
        price: CAMPING_PRICES.tentPerGuestPerNight,
        mode: "personNight",
        required: true,
      },
      {
        key: "dinner",
        label: "Campfire dinner",
        hint: "Per guest, per night. Choose how many.",
        price: CAMPING_PRICES.dinnerPerGuestPerNight,
        mode: "personNight",
      },
      {
        key: "breakfast",
        label: "Breakfast",
        hint: "Per guest, per night. Choose how many.",
        price: CAMPING_PRICES.breakfastPerGuestPerNight,
        mode: "personNight",
      },
      {
        key: "walk",
        label: "Sunrise birdwatching walk",
        hint: "Per guest. Choose how many.",
        price: CAMPING_PRICES.birdwatchingWalkPerGuest,
        mode: "person",
      },
      {
        key: "transport",
        label: "Transport to camp",
        hint: "One time.",
        price: CAMPING_PRICES.transportToCampOnce,
        mode: "group",
      },
    ],
  },
};

/* park (entrance ticket) details for a safari, or undefined if it has none */
export const parkOf = (slug: string | null | undefined) =>
  slug ? PARK_FEES[slug] : undefined;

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
      if (service !== "safari") return true;
      if (l.kind === "day" && night) return false;
      if (l.kind === "night" && !night) return false;
      if (l.only && timed && l.only !== duration) return false;
      return true;
    })
    .map((line) => {
    let price = line.price;
    if (timed && duration !== "full" && line.halfPrice !== undefined) {
      price = line.halfPrice;
    }
    let mode = line.mode;
    if (service === "rental" && line.key === "vehicle") {
      const r = rentals.find((x) => x.slug === typeSlug);
      if (r?.priceUsd) {
        price = r.priceUsd; // fixed dollars from prices.ts
        if (r.priceUnit === "trip") mode = "group"; // one flat price, not per day
      }
    }
    return { ...line, price, mode };
  });
}

export const isService = (v: string | null | undefined): v is ServiceKey =>
  !!v && v in services;

export const hasType = (service: ServiceKey, slug: string | null | undefined) =>
  !!slug && services[service].types.some((t) => t.slug === slug);

/* shown on the PDF and the success screen */
export const PAYMENT_NOTE =
  "Payment details are confirmed by our team when we reply to your booking."; // Need to changes this
