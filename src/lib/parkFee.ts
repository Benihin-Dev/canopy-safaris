const SCRIPT_URL = process.env.BOOKING_SCRIPT_URL;
const SECRET = process.env.BOOKING_SECRET;

/* asks the Google Sheet for the park fee total; null = could not get it */
export async function getParkFee(p: {
  park: string;
  date: string;
  full: number;
  half: number;
  jeeps: number;
}): Promise<number | null> {
  if (!SCRIPT_URL || !SECRET) return null;
  try {
    const res = await fetch(SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ secret: SECRET, action: "parkFee", ...p }),
      cache: "no-store",
    });
    const data = await res.json();
    return data?.ok && Number.isFinite(data.total) ? Number(data.total) : null;
  } catch {
    return null;
  }
}
