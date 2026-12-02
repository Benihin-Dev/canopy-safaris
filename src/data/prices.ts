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
  "wilpattu-safari": null,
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
   For EACH jeep the guest pays:  tickets + service charge.
   The service charge line shows SERVICE_PER_JEEP + DRIVER_AND_JEEP_PER_JEEP
   as ONE amount (the guest does not see the driver and jeep part).
   VAT is added on the entrance tickets + service charge only.
   --------------------------------------------------------------------- */
export const JEEP_SEATS = 6;
export const MAX_GUESTS = 24; // most guests one booking can have (24 = 4 jeeps)
export const SERVICE_PER_JEEP = 10;
export const DRIVER_AND_JEEP_PER_JEEP = 2;
export const VAT_RATE = 0.18;

/* ---------------------------------------------------------------------
   SAFARI OPTIONAL AND ALWAYS-INCLUDED LINES (booking form)
   --------------------------------------------------------------------- */
export const SAFARI_LINES = {
  sharedSafariPerGuest: 15, // Night + Adventure safari only (no park ticket there)
  waterPerGuest: 1, // always included
  hotelPickupPerGroup: 10, // always included
  privateJeepPerJeep: 15, // optional, per jeep (6 seats), NO VAT
  naturalistPerGroup: 15, // optional
  breakfastPerGuest: 5, // day safaris
  lunchPerGuest: 8, // full day safaris
  dinnerPerGuest: 10, // Night + Adventure safari
  snackPerGuest: { full: 3, half: 2 }, // half = Half day
  beveragePerGuest: { full: 2, half: 1 },
};

/* ---------------------------------------------------------------------
   RENTALS  (USD, per day or per trip)
   Used by: home Rental section, /rentals list, /rentals/[slug] pages,
   booking form (Rental). null = "price on request" (no online booking).
   CHECK: tuktuk-one and tuktuk-three were $18 and $8 on the pages but
   Rs 5000 and Rs 2000 (about $16.67 and $6.67) in the booking form.
   I kept $18 and $8. Change them here if wrong.
   --------------------------------------------------------------------- */
export const RENTAL_PRICES: Record<
  string,
  { usd: number | null; unit: "day" | "trip" }
> = {
  "scooter-one": { usd: 12, unit: "day" },
  "scooter-two": { usd: 10, unit: "day" },
  "tuktuk-one": { usd: 18, unit: "day" },
  "tuktuk-two": { usd: 12, unit: "trip" }, // Elephant Rock sunset
  "tuktuk-three": { usd: 8, unit: "trip" }, // Arugam Bay - Whisky Point
  "tuktuk-four": { usd: null, unit: "trip" }, // custom tour, on request
};
export const RENTAL_EXTRAS = {
  extraDamageCoverPerDay: 3,
  extraHelmetPerDay: 1,
  hotelDeliveryOnce: 8,
};

/* ---------------------------------------------------------------------
   CAMPING (USD)
   Used by: /camping page, home camping banner, booking form (Camping).
   --------------------------------------------------------------------- */
export const CAMPING_PRICES = {
  tentPerGuestPerNight: 25, // also shown as "$25" on the camping page and banner
  dinnerPerGuestPerNight: 10,
  breakfastPerGuestPerNight: 5,
  birdwatchingWalkPerGuest: 8,
  transportToCampOnce: 12,
};
