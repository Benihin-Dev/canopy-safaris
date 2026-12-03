const SCRIPT_URL = process.env.PARK_FEE_SCRIPT_URL;
const SECRET = process.env.PARK_FEE_SECRET;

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
      body: JSON.stringify({ ...p, secret: SECRET, action: "parkFee" }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),             // time limit: 10 seconds
    });
    const data = await res.json();
    if (data?.ok && Number.isFinite(data.total)) return Number(data.total);
    console.error("Park fee script error:", data?.error); // error log
    return null;
  } catch (err) {
    console.error("Park fee request failed:", err);       // error log
    return null;
  }
}
