"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { FALLBACK_LKR_RATE } from "@/data/prices";

type Cur = "usd" | "lkr";
type Ctx = { currency: Cur; rate: number; pick: (c: Cur) => void };

const CurrencyContext = createContext<Ctx>({
  currency: "usd",
  rate: FALLBACK_LKR_RATE,
  pick: () => {},
});

/* wraps the part of a page that has the switch and the prices */
export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useState<Cur>("usd");
  const [rate, setRate] = useState(FALLBACK_LKR_RATE);

  // remember the visitor's choice (same key as the home page)
  useEffect(() => {
    try {
      const saved = localStorage.getItem("currency");
      if (saved === "usd" || saved === "lkr") setCurrency(saved);
    } catch {}
  }, []);

  // today's rate (same /api/rate route the home page uses)
  useEffect(() => {
    let off = false;
    fetch("/api/rate")
      .then((r) => r.json())
      .then((d) => {
        if (!off && d?.rate > 0) setRate(d.rate);
      })
      .catch(() => {});
    return () => {
      off = true;
    };
  }, []);

  const pick = (c: Cur) => {
    setCurrency(c);
    try {
      localStorage.setItem("currency", c);
    } catch {}
  };

  return (
    <CurrencyContext.Provider value={{ currency, rate, pick }}>
      {children}
    </CurrencyContext.Provider>
  );
}

/* "From $55" -> "From ≈ Rs 18,400" when LKR is picked.
   dropFrom: also removes the word "From" (used on the detail page card) */
export function CurrencyPrice({
  price,
  dropFrom = false,
  oneLine = false,
}: {
  price: string;
  dropFrom?: boolean;
  oneLine?: boolean;
}) {
  const { currency, rate } = useContext(CurrencyContext);
  const text = dropFrom ? price.replace(/^From\s+/i, "") : price;
  const usd = Number(price.replace(/[^0-9.]/g, ""));
  if (currency === "usd" || !usd) return <>{text}</>; // "On request" stays as it is
  const lkr = Math.round((usd * rate) / 100) * 100; // nearest 100 rupees
  const prefix = dropFrom ? "" : price.split("$")[0].trim(); // "From"
  return (
    <>
      {prefix && (
        <>
          {prefix}
          {oneLine ? " " : <br />}
        </>
      )}
      <span className="whitespace-nowrap">{`≈ Rs ${lkr.toLocaleString("en-US")}`}</span>
    </>
  );
}

/* the USD / LKR pill.
   corner = small, floats in the top-right corner of a card (takes no space) */
export function CurrencySwitch({ corner = false }: { corner?: boolean }) {
  const { currency, pick } = useContext(CurrencyContext);
  return (
    <div
      className={
        corner
          ? "absolute right-3.5 top-3 z-10"
          : "relative flex items-center justify-end gap-2 font-inter text-[11.5px] text-[#7a6550]"
      }
    >
      {!corner && <span className="hidden sm:inline">Show prices in</span>}
      <div
        role="group"
        aria-label="Currency"
        className="relative grid grid-cols-2 rounded-full border border-[#c9a36a] bg-[#fffaf2] p-0.5"
      >
        <span
          aria-hidden="true"
          className={`absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-[#a15f21] transition-transform duration-300 ${
            currency === "lkr" ? "translate-x-full" : ""
          }`}
        />
        {(
          [
            ["usd", "USD $"],
            ["lkr", "LKR Rs"],
          ] as const
        ).map(([c, label]) => (
          <button
            key={c}
            type="button"
            onClick={() => pick(c)}
            aria-pressed={currency === c}
            className={`relative z-10 cursor-pointer rounded-full font-medium transition-colors duration-300 ${
              corner ? "px-2.5 py-1 text-[10.5px]" : "min-w-[58px] px-3.5 py-2 text-xs"
            } ${currency === c ? "text-white" : "text-[#7a6550]"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* credit sits just below the switch and takes no space (LKR only) */}
      {currency === "lkr" && (
        <a
          href="https://www.exchangerate-api.com"
          target="_blank"
          rel="noopener noreferrer"
          className="absolute right-0 top-full mt-1 whitespace-nowrap text-[10px] text-[#7a6550] underline"
        >
          Rates by ExchangeRate-API
        </a>
      )}
    </div>
  );
}
