/* One place that gets today's USD -> LKR rate (server only).
   Used by /api/rate (website) and /api/booking (rupee total).
   If the live rate cannot be loaded, it returns FALLBACK_LKR_RATE
   from src/data/prices.ts and live = false. */

import { FALLBACK_LKR_RATE } from "@/data/prices";

export type RateInfo = { rate: number; live: boolean; updated: string | null };

export async function getRate(): Promise<RateInfo> {
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD", {
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error("bad status");
    const data = await res.json();
    const rate = data?.rates?.LKR;
    if (typeof rate !== "number" || !(rate > 0)) throw new Error("no rate");
    return { rate, live: true, updated: data.time_last_update_utc ?? null };
  } catch {
    return { rate: FALLBACK_LKR_RATE, live: false, updated: null };
  }
}
