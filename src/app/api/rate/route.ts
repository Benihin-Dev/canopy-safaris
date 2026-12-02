/* Returns today's USD -> LKR rate for the website.
   The rate comes from the free open.er-api.com service (attribution
   required), cached on the server for 1 hour. If it cannot be loaded,
   FALLBACK_LKR_RATE from src/data/prices.ts is used and live is false. */

import { NextResponse } from "next/server";
import { getRate } from "@/lib/rate";

export async function GET() {
  const info = await getRate();
  return NextResponse.json(
    info,
    info.live
      ? {
          headers: {
            "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
          },
        }
      : undefined,
  );
}
