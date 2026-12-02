/* =====================================================================
   PRICES.TS  -  THE ONLY FILE YOU EDIT FOR PRICES AND FEES
   ---------------------------------------------------------------------
   * Every amount here is a FIXED US DOLLAR (USD) amount.
   * Rupees are NEVER typed anywhere. The site works them out from the
     real exchange rate of the day (src/lib/rate.ts + /api/rate).
   * Each block below says which part of the website uses it.
   ===================================================================== */

/* ---------------------------------------------------------------------
   EXCHANGE RATE FALLBACK
   Used ONLY when the live rate cannot be loaded. The site then shows
   "estimated rate". Check this number every few months.
   Used by: home Safari + Rental sections, rental pages, booking form,
   booking server (rupee total on the PDF / Sheet).
   --------------------------------------------------------------------- */
export const FALLBACK_LKR_RATE = 335; // 1 USD = Rs 335

/* ---------------------------------------------------------------------
   SAFARI "FROM" PRICES
   Used by: home Safari Packages cards, /packages list, /packages/[slug]
   pages. Use null to show "On request".
   --------------------------------------------------------------------- */
export const SAFARI_FROM_USD: Record<string, number | null> = {
  "kumana-safari": 120,
  "night-safari": 95,
  "adventure-safari": 150,
  "wilpattu-safari": null,   // if it is based on request use null
  "yala-safari": null,
  "udawalawe-safari": null,
};
export const fromLabel = (slug: string) => {
  const v = SAFARI_FROM_USD[slug];
  return v ? `From $${v}` : "On request";
};

/* ---------------------------------------------------------------------
   PARK ENTRANCE FEES (per person, USD, foreigner prices)
   Used by: BOOKING form only (safari section, "Entrance ticket" line).
   full = age 12 and over, half = age 5 to 11, under 5 = free.
   The slug is the safari slug from packages.ts.
   UDAWALAWE: these are placeholders (same as Yala). Put the real fees.
   --------------------------------------------------------------------- */
export const PARK_FEES: Record<string, { park: string; full: number; half: number }> = {
  "kumana-safari": { park: "Kumana", full: 12, half: 6 },
  "yala-safari": { park: "Yala", full: 25, half: 15 },
  "wilpattu-safari": { park: "Wilpattu", full: 25, half: 15 },
  "udawalawe-safari": { park: "Udawalawe", full: 25, half: 15 },
};

/* ---------------------------------------------------------------------
   PARK TRIP CHARGES (booking form, safaris that have an entrance ticket)
   One jeep carries JEEP_SEATS guests: 7 guests = 2 jeeps, 20 guests = 4.
   The guest sees ONE "Entrance ticket" price in the price summary. It
   already includes, for EACH jeep:
     SERVICE_PER_JEEP   service charge
     VEHICLE_PER_JEEP   vehicle charge
   and then VAT_RATE on (tickets + service + vehicle).
   In the booking card these three are listed under the ticket counters.
   --------------------------------------------------------------------- */
export const JEEP_SEATS = 6;
export const MAX_GUESTS = 24; // most guests one booking can have (24 = 4 jeeps)
export const SERVICE_PER_JEEP = 10; // service charge, per jeep
export const VEHICLE_PER_JEEP = 1.5; // vehicle charge, per jeep
export const VAT_RATE = 0.18;

/* =====================================================================
   SAFARI PRICES - ONE BLOCK PER SAFARI (booking form, USD)
   Change a number inside the safari you want. Nothing else is shared.
   The key (e.g. "kumana-safari") is the safari slug from packages.ts.

   sharedJeep   ALWAYS included. Charged per SHARED_JEEP_UNIT (below).
                If the guest also ticks "Private safari" they pay
                sharedJeep PLUS privateJeep.
   water        always included
   hotelPickup  always included, one price for the group
   privateJeep  optional, per jeep (6 seats), NO VAT, added ON TOP of sharedJeep
   naturalist   optional, one price for the group. half = Half day
   breakfast    optional, per guest (day safaris)
   lunch        optional, per guest (Full day safaris only)
   dinner       optional, per guest (Night + Adventure safari only)
   snack        optional, per guest. half = Half day
   beverage     optional, per guest. half = Half day
   A number that does not apply to a safari (e.g. dinner for Kumana) is
   simply never shown, so you can leave it as it is.
   ALL NUMBERS BELOW ARE PLACEHOLDERS (sharedJeep 15): CHANGE THEM.
   ===================================================================== */
export const SHARED_JEEP_UNIT: "guest" | "jeep" = "guest"; // "guest" = x guests, "jeep" = x jeeps

export type SafariPrices = {
  sharedJeep: number;
  water: number;
  hotelPickup: number;
  privateJeep: number;
  naturalist: { full: number; half: number };
  breakfast: number;
  lunch: number;
  dinner: number;
  snack: { full: number; half: number };
  beverage: { full: number; half: number };
};

export const SAFARI_PRICES: Record<string, SafariPrices> = {
  /* ---------- KUMANA ---------- */
  "kumana-safari": {
    sharedJeep: 15,
    water: 0,
    hotelPickup: 0,
    privateJeep: 15,
    naturalist: { full: 20, half: 15 },
    breakfast: 5,
    lunch: 8,
    dinner: 10,
    snack: { full: 3, half: 2 },
    beverage: { full: 2, half: 1 },
  },
  /* ---------- YALA ---------- */
  "yala-safari": {
    sharedJeep: 15,
    water: 0,
    hotelPickup: 0,
    privateJeep: 15,
    naturalist: { full: 20, half: 15 },
    breakfast: 5,
    lunch: 8,
    dinner: 10,
    snack: { full: 3, half: 2 },
    beverage: { full: 2, half: 1 },
  },
  /* ---------- WILPATTU ---------- */
  "wilpattu-safari": {
    sharedJeep: 15,
    water: 0,
    hotelPickup: 0,
    privateJeep: 15,
    naturalist: { full: 20, half: 15 },
    breakfast: 5,
    lunch: 8,
    dinner: 10,
    snack: { full: 3, half: 2 },
    beverage: { full: 2, half: 1 },
  },
  /* ---------- UDAWALAWE ---------- */
  "udawalawe-safari": {
    sharedJeep: 15,
    water: 0,
    hotelPickup: 0,
    privateJeep: 15,
    naturalist: { full: 20, half: 15 },
    breakfast: 5,
    lunch: 8,
    dinner: 10,
    snack: { full: 3, half: 2 },
    beverage: { full: 2, half: 1 },
  },
  /* ---------- NIGHT SAFARI (no half / full day: the "full" numbers are used) ---------- */
  "night-safari": {
    sharedJeep: 15,
    water: 0,
    hotelPickup: 0,
    privateJeep: 15,
    naturalist: { full: 20, half: 15 },
    breakfast: 5,
    lunch: 8,
    dinner: 10,
    snack: { full: 3, half: 2 },
    beverage: { full: 2, half: 1 },
  },
  /* ---------- ADVENTURE SAFARI (no half / full day: the "full" numbers are used) ---------- */
  "adventure-safari": {
    sharedJeep: 15,
    water: 0,
    hotelPickup: 0,
    privateJeep: 15,
    naturalist: { full: 20, half: 15 },
    breakfast: 5,
    lunch: 8,
    dinner: 10,
    snack: { full: 3, half: 2 },
    beverage: { full: 2, half: 1 },
  },
};

/* =====================================================================
   RENTAL PRICES - ONE BLOCK PER RENTAL (USD)
   Used by: home Rental section, /rentals list, /rentals/[slug] pages,
   booking form (Rental).
   usd            the rental price. null = "price on request" (no online booking)
   unit           "day" = per day, "trip" = one flat price per trip
   damageCover    optional extra, per day
   helmet         optional extra, per day
   hotelDelivery  optional extra, one time
   CHECK: tuktuk-one and tuktuk-three were $18 and $8 on the pages but
   Rs 5000 and Rs 2000 (about $16.67 and $6.67) in the booking form.
   I kept $18 and $8. Change them here if wrong.
   ===================================================================== */
export type RentalPrice = {
  usd: number | null;
  unit: "day" | "trip";
  damageCover: number;
  helmet: number;
  hotelDelivery: number;
};

export const RENTAL_PRICES: Record<string, RentalPrice> = {
  /* ---------- SCOOTER - Short stay ---------- */
  "scooter-one": { usd: 12, unit: "day", damageCover: 3, helmet: 1, hotelDelivery: 1 },
  /* ---------- SCOOTER - Long stay ---------- */
  "scooter-two": { usd: 10, unit: "day", damageCover: 3, helmet: 1, hotelDelivery: 1 },
  /* ---------- TUK-TUK - Daily rental ---------- */
  "tuktuk-one": { usd: 18, unit: "day", damageCover: 3, helmet: 1, hotelDelivery: 1 },
  /* ---------- TUK-TUK - Elephant Rock sunset ---------- */
  "tuktuk-two": { usd: 12, unit: "trip", damageCover: 3, helmet: 1, hotelDelivery: 1 },
  /* ---------- TUK-TUK - Arugam Bay to Whisky Point ---------- */
  "tuktuk-three": { usd: 8, unit: "trip", damageCover: 3, helmet: 1, hotelDelivery: 1 },
  /* ---------- TUK-TUK - Custom tour (on request, not bookable online) ---------- */
  "tuktuk-four": { usd: null, unit: "trip", damageCover: 3, helmet: 1, hotelDelivery: 1 },
};

/* =====================================================================
   CAMPING PRICES - ONE BLOCK PER STAY (USD)
   Used by: /camping page, home camping banner, booking form (Camping).
   tent           per guest, per night (also shown as "$25" on the camping
                  page and banner)
   dinner         per guest, per night (optional)
   breakfast      per guest, per night (optional)
   birdwatchWalk  per guest (optional)
   transport      one time (optional)
   The key is the stay slug from camping.ts.
   ===================================================================== */
export type CampingPrice = {
  tent: number;
  dinner: number;
  breakfast: number;
  birdwatchWalk: number;
  transport: number;
};

export const CAMPING_PRICES: Record<string, CampingPrice> = {
  /* ---------- TENT STAY (Kumana) ---------- */
  "tent-stay": {
    tent: 25,
    dinner: 10,
    breakfast: 5,
    birdwatchWalk: 8,
    transport: 12,
  },
};
