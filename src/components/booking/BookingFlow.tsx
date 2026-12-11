"use client";
/*Opened as:
     /book                                         -> starts at step 1
     /book?service=safari&type=adventure-safari    -> section + type locked, starts at step 2
   service = safari | rental | camping, type = the slug from packages.ts / rentals.ts */
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  FaArrowLeft,
  FaCampground,
  FaCheck,
  FaCheckCircle,
  FaCrosshairs,
  FaMapMarkerAlt,
  FaMinus,
  FaMotorcycle,
  FaPaw,
  FaPlus,
} from "react-icons/fa";
import { FALLBACK_LKR_RATE } from "@/data/prices";
import {
  MAX_GUESTS,
  MAX_PERIOD,
  TRIP_MAX_GUESTS,
  PAYMENT_NOTE,
  getLines,
  hasDuration,
  hasType,
  isService,
  isScooter,
  isTrip,
  usesGuests,
  usesPeriod,
  scooterTypeFor,
  SCOOTER_SHORT_STAY_MAX_DAYS,
  normalizeDuration,
  parkOf,
  durationOptions,
  DURATION_LABEL,
  services,
  type Duration,
  type Service,
  type ServiceKey,
  type TypeOption,
} from "@/data/booking";
import {
  buildQuote,
  clampTickets,
  hasQty,
  money,
  type Quote,
} from "@/lib/quote";

const ICONS = {
  safari: FaPaw,
  rental: FaMotorcycle,
  camping: FaCampground,
} as const;

type Form = {
  name: string;
  passport: string; // rental only
  email: string;
  whatsapp: string;
  date: string;
  hotel: string;
  note: string;
  website: string; // honeypot, must stay empty
};
type Errors = Partial<
  Record<"date" | "name" | "passport" | "email" | "whatsapp", string>
>;
type Status = "idle" | "sending" | "sent" | "error";

const card =
  "rounded-3xl border border-[#c9a36a] bg-[#fffaf2] p-6 shadow-[0_30px_60px_-30px_rgba(97,61,29,.55)]";
const input =
  "w-full rounded-xl border border-[#d9c7a8] bg-white px-4 py-3 font-inter text-sm text-[#2b1d10] outline-none transition focus:border-[#a15f21] focus:ring-2 focus:ring-[#a15f21]/20";
const primaryBtn =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[#a15f21] px-7 py-3 font-inter text-sm font-semibold text-white transition-colors hover:bg-[#7d4a19] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a15f21] disabled:cursor-not-allowed disabled:opacity-60";
const ghostBtn =
  "inline-flex items-center justify-center gap-2 rounded-full border border-[#c9a36a] px-6 py-3 font-inter text-sm font-semibold text-[#5b4733] transition-colors hover:bg-[#f0eee5]";
const frame =
  "overflow-hidden rounded-3xl border border-[#c9a36a] bg-white shadow-[0_30px_60px_-30px_rgba(97,61,29,.55)]";
const whiteCard =
  "rounded-3xl border border-[#c9a36a] bg-white p-6 shadow-[0_30px_60px_-30px_rgba(97,61,29,.55)]";
const inputErr = "border-[#b42318]! bg-[#fff5f3]!";
const mapBtn =
  "inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#c9a36a] bg-[#fffaf2] px-4 py-3 font-inter text-sm font-semibold text-[#5b4733] transition hover:-translate-y-px hover:border-[#a15f21] hover:bg-[#a15f21] hover:text-white sm:flex-none";
type LocMsg = { kind: "info" | "ok" | "warn" | "err"; text: string };
const locColor: Record<LocMsg["kind"], string> = {
  info: "text-[#7a6550]",
  ok: "text-[#1f7a3a]",
  warn: "text-[#b45309]",
  err: "text-[#b42318]",
};

/* entry: reads ?service=&type= and restarts the form when they change */
export default function BookingFlow({
  onServiceChange,
}: {
  onServiceChange?: (s: ServiceKey) => void;
}) {
  const sp = useSearchParams();
  const s = sp.get("service");
  const t = sp.get("type");
  const d = sp.get("date");
  const paramDate = d && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : "";
  const dn = Number(sp.get("days"));
  const paramDays = Number.isInteger(dn) && dn >= 1 && dn <= MAX_PERIOD ? dn : 0;
  const gn = Number(sp.get("guests"));
  const paramGuests = Number.isInteger(gn) && gn >= 1 && gn <= MAX_GUESTS ? gn : 0;
  const paramUpDown = sp.get("updown") === "1";
  return (
    <Flow
      key={`${s ?? ""}|${t ?? ""}|${paramDate}|${paramDays}|${paramGuests}|${paramUpDown ? 1 : 0}`}
      paramService={isService(s) ? s : null}
      paramType={t}
      paramDate={paramDate}
      paramDays={paramDays}
      paramGuests={paramGuests}
      paramUpDown={paramUpDown}
      onServiceChange={onServiceChange}
    />
  );
}

function Flow({
  paramService,
  paramType,
  paramDate,
  paramDays,
  paramGuests,
  paramUpDown,
  onServiceChange,
}: {
  paramService: ServiceKey | null;
  paramType: string | null;
  paramDate: string;
  paramDays: number;
  paramGuests: number;
  paramUpDown: boolean;
  onServiceChange?: (s: ServiceKey) => void;
}) {
  const locked = !!paramService && hasType(paramService, paramType);

  const [step, setStep] = useState<1 | 2 | 3>(locked ? 2 : 1);
  const [service, setService] = useState<ServiceKey | null>(paramService);
  const [type, setType] = useState<string | null>(() => {
    if (locked) return paramType;
    if (paramService && services[paramService].types.length === 1)
      return services[paramService].types[0].slug;
    return null;
  });
  const [guests, setGuests] = useState(paramGuests || 2);
const [period, setPeriod] = useState(() => {
  if (!locked) return 1;
  if (paramService === "rental" && paramDays) return paramDays;
  return paramType === "scooter-two" ? SCOOTER_SHORT_STAY_MAX_DAYS + 1 : 1;
});
  const [extras, setExtras] = useState<Record<string, number>>(() => {
    const start: Record<string, number> = {};
    if (paramUpDown && paramService === "rental" && paramType === "tuktuk-three") {
      start.updown = 1;
    }
    return start;
  });
  const [duration, setDuration] = useState<Duration>("half");
  const [form, setForm] = useState<Form>({
    name: "",
    passport: "",
    email: "",
    whatsapp: "",
    date: paramDate,
    hotel: "",
    note: "",
    website: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [pickError, setPickError] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState("");
  const [ref, setRef] = useState("");
  const [rate, setRate] = useState(FALLBACK_LKR_RATE); // used only if the live rate fails
  const [liveRate, setLiveRate] = useState(false);
  const [entrance, setEntrance] = useState(true); // park entrance ticket ticked by default
  const [tix, setTix] = useState({ full: paramGuests || 2, half: 0 }); // the rest are under 5 (free)
  const [locMsg, setLocMsg] = useState<LocMsg | null>(null);
  const [parkFee, setParkFee] = useState<number | undefined>();
  const [feeFailed, setFeeFailed] = useState(false);
     
  const topRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  /* today (local), the earliest date a guest can pick */
  const today = useMemo(() => {
    const d = new Date();
    const p = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }, []);

  /* today's USD -> LKR rate (same route the rental cards use) */
  useEffect(() => {
    let off = false;
    fetch("/api/rate")
      .then((r) => r.json())
      .then((d) => {
        if (!off && d?.rate > 0) {
          setRate(d.rate);
          setLiveRate(!!d.live);
        }
      })
      .catch(() => {});
    return () => {
      off = true;
    };
  }, []);

  /* bring the top of the form into view when the step changes */
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step, status]);

  const svc = service ? services[service] : null;
  const showGuests = !!service && usesGuests(service, type);
  const showPeriod = !!service && usesPeriod(service, type);
  const needsPassport = service === "rental" && !isTrip(type);
  const guestMax = service === "rental" ? TRIP_MAX_GUESTS : MAX_GUESTS;
  const typeOpt = svc?.types.find((t) => t.slug === type);
  const lines = useMemo(
    () => (service && type ? getLines(service, type, duration) : []),
    [service, type, duration],
  );
       /* park fee from the Google Sheet (waits 0.4s after the last click) */
  useEffect(() => {
    if (service !== "safari" || !type || !entrance || !parkOf(type)) {
      setParkFee(undefined);
      return;
    }
    setParkFee(undefined);
    setFeeFailed(false);
    const ctrl = new AbortController();
    const id = setTimeout(() => {
      fetch("/api/park-fee", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, guests, tickets: tix, date: form.date }),
        signal: ctrl.signal,
      })
        .then((r) => r.json())
        .then((d) => (d?.ok ? setParkFee(d.total) : setFeeFailed(true)))
        .catch((err) => {
          if (err?.name !== "AbortError") setFeeFailed(true);
        });
    }, 400);
    return () => {
      clearTimeout(id);
      ctrl.abort();
    };
  }, [service, type, entrance, guests, tix, form.date]);
  const quote: Quote | null = useMemo(
    () =>
      service && type
        ? buildQuote({
            service,
            type,
            guests,
            period,
            extras,
            duration,
            entrance,
            tickets: tix,
            parkFee,
          })
        : null,
    [service, type, guests, period, extras, duration, entrance, tix, parkFee],
  );
  const lkr = quote ? Math.round((quote.total * rate) / 100) * 100 : 0;
  const timed = !!service && hasDuration(service, type);
  const dur = normalizeDuration(type, duration);
  const durationLabel = DURATION_LABEL[dur];
   
  /* ---------------------------- handlers ---------------------------- */
  const pickService = (k: ServiceKey) => {
    setService(k);
    onServiceChange?.(k);
    setType(services[k].types.length === 1 ? services[k].types[0].slug : null);
    setExtras({});
    setGuests(2);
    setTix({ full: 2, half: 0 });
    setEntrance(true);
    setPeriod(1);
    setPickError("");
  };

  const changePeriod = (d: number) => {
  const next = Math.max(1, Math.min(MAX_PERIOD, period + d));
  setPeriod(next);
  if (service === "rental" && type && isScooter(type)) {
     setType(scooterTypeFor(type, next));
     setExtras({});
  }
};

const chooseType = (slug: string) => {
  setType(slug);
  setExtras({});
  setPickError("");
  if (service === "rental" && isScooter(slug)) {
    const days =
      slug === "scooter-two"
        ? Math.max(period, SCOOTER_SHORT_STAY_MAX_DAYS + 1)
        : Math.min(period, SCOOTER_SHORT_STAY_MAX_DAYS);
    setPeriod(days);
  }
};

/* tapping a package: remember it and go straight to the details step */
const pickType = (slug: string) => {
  chooseType(slug);
  setStep(2);
};
     
  const changeGuests = (d: number) => {
    const next = Math.max(1, Math.min(guestMax, guests + d));
    if (next === guests) return;
    /* extras set to "everyone" follow the new number; others stay, but never above it */
    setExtras((prev) => {
      const out = { ...prev };
      for (const l of lines) {
        if (hasQty(l) && !l.required && out[l.key]) {
          if (out[l.key] === guests || out[l.key] > next) out[l.key] = next;
        }
      }
      return out;
    });
    /* new guests start as full tickets (only if everyone already had a ticket);
       fewer guests remove half tickets first, then full tickets */
    setTix((prev) => {
      let { full, half } = prev;
      if (next > guests) {
        if (full + half === guests) full += next - guests;
      } else {
        let over = full + half - next;
        if (over > 0) {
          const cut = Math.min(half, over);
          half -= cut;
          over -= cut;
          full -= over;
        }
      }
      return { full, half };
    });
    setGuests(next);
  };

  /* park entrance tickets: full (12+), half (5 to 11), under 5 is free */
  const park = service === "safari" ? parkOf(type) : undefined;
  const feePending = !!park && entrance && parkFee === undefined;
  const t3 = clampTickets(guests, tix);
  /* The three counts always add up to the guests.
     "-" moves one guest on:  adult -> half -> under 5 -> adult
     "+" takes one guest from another group (the first one that has a guest) */
  const changeTix = (k: "full" | "half" | "free", d: number) => {
    const c = { full: t3.full, half: t3.half, free: t3.free };
    const move = (from: "full" | "half" | "free", to: "full" | "half" | "free") => {
      if (c[from] > 0) {
        c[from] -= 1;
        c[to] += 1;
      }
    };
    if (d < 0) {
      if (k === "full") move("full", "half");
      else if (k === "half") move("half", "free");
      else move("free", "full");
    } else {
      const order: Record<typeof k, ("full" | "half" | "free")[]> = {
        full: ["half", "free"],
        half: ["full", "free"],
        free: ["half", "full"],
      };
      const src = order[k].find((x) => c[x] > 0);
      if (src) move(src, k);
    }
    setTix({ full: c.full, half: c.half });
  };

  const toggleExtra = (key: string, qtyLine: boolean) =>
    setExtras((p) => {
      const out = { ...p, [key]: p[key] ? 0 : qtyLine ? guests : 1 };
      const plans = ["fullboard", "halfboard", "beddinner"];
      if (plans.includes(key) && out[key]) {
        for (const other of plans) if (other !== key) out[other] = 0;
      }
      return out;
    });

  const changeQty = (key: string, d: number) =>
    setExtras((p) => ({
      ...p,
      [key]: Math.max(1, Math.min(guests, (p[key] || 1) + d)),
    }));

  /* "Tick all optional extras" */
  const optionalLines = lines.filter((l) => !l.required);
  const allOn =
    optionalLines.length > 0 && optionalLines.every((l) => !!extras[l.key]);
  const toggleAll = () =>
    setExtras((p) => {
      const out = { ...p };
      for (const l of optionalLines) out[l.key] = allOn ? 0 : hasQty(l) ? guests : 1;
      return out;
    });

  const setField = (k: keyof Form, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (k in errors) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  /* "Use my location": fills the box with a Google Maps link and warns if the position is not exact */
  const fillMyLocation = async () => {
    if (!("geolocation" in navigator)) {
      setLocMsg({ kind: "err", text: "This browser cannot share location. Paste a map link instead." });
      return;
    }
    if (!window.isSecureContext) {
      setLocMsg({ kind: "err", text: "Location only works on a secure (https) page. Paste a map link instead." });
      return;
    }

    const BLOCKED =
      "Location is turned off or blocked. Turn on Location in your phone settings, allow it for this browser, then tap \"Use my location\" again. Or paste a map link.";

    /* if the browser already knows it is blocked, say so straight away */
    try {
      const st = await navigator.permissions?.query({ name: "geolocation" as PermissionName });
      if (st?.state === "denied") {
        setLocMsg({ kind: "err", text: BLOCKED });
        return;
      }
    } catch {}

    setLocMsg({ kind: "info", text: "Getting your location..." });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        setField(
          "hotel",
          `https://www.google.com/maps?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`,
        );
        const m = Math.round(accuracy);
        const away = m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${m} m`;
        setLocMsg(
          m <= 100
            ? { kind: "ok", text: `Location added (accurate to about ${away}). You can still edit this box.` }
            : {
                kind: "warn",
                text: `Location added, but it is only accurate to about ${away}. Please check it, or use "Open map" and paste the exact link.`,
              },
        );
      },
      (err) =>
        setLocMsg({
          kind: "err",
          text:
            err.code === 1
              ? BLOCKED
              : err.code === 2
                ? "Your phone could not find its location. Turn on Location (GPS) in your phone settings and try again. Or paste a map link."
                : "Getting your location took too long. Check that Location is on, then try again. Or paste a map link.",
        }),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };
     
  const goReview = () => {
    const e: Errors = {};
    if (!form.date) e.date = "Choose a date";
    else if (form.date < today) e.date = "Choose today or a later date";
    if (!form.name.trim()) e.name = "Enter your name";
    if (needsPassport && form.passport.trim().length < 5)
      e.passport = "Enter your passport number";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      e.email = "Enter a valid email";
    if (form.whatsapp.replace(/\D/g, "").length < 8)
      e.whatsapp = "Enter your WhatsApp number with the country code";
    setErrors(e);
    if (Object.keys(e).length === 0) {
      setStep(3);
      return;
    }
    /* go to the first field that is empty or wrong */
    const order = [
      ["date", "b-date"],
      ["name", "b-name"],
      ["passport", "b-passport"],
      ["email", "b-email"],
      ["whatsapp", "b-wa"],
    ] as const;
    const first = order.find(([k]) => e[k]);
    if (first) {
      const el = document.getElementById(first[1]);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.focus({ preventScroll: true });
    }
  };

  const send = async () => {
    if (!service || !type) return;
    setStatus("sending");
    setServerError("");
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service,
          type,
          guests,
          period,
          extras,
          duration,
          entrance,
          tickets: tix,
          ...form,
          passport: needsPassport ? form.passport.trim() : "",
          name: form.name.trim(),
          email: form.email.trim(),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) throw new Error(data?.error || "failed");
      setRef(data.ref);
      setStatus("sent");
    } catch (err) {
      setServerError(
        err instanceof Error && err.message !== "failed"
          ? err.message
          : "We could not send your booking. Please try again.",
      );
      setStatus("error");
    }
  };

  /* ------------------------------ views ----------------------------- */
  const stepNames = ["Choose", "Your details", "Review"];

  /* the packages of the chosen section (shown under its card) */
  const typePanel = svc ? (
    <div className="mt-4 sm:mt-8">
      <h3 className="font-bebas text-2xl uppercase tracking-wide text-[#2b1d10]">
        {svc.typeTitle}
      </h3>
      <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {svc.types.map((t) => {
          const on = type === t.slug;
          return (
            <button
              key={t.slug}
              type="button"
              onClick={() => pickType(t.slug)}
              aria-pressed={on}
              className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border bg-white text-left transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a15f21] ${
                on
                  ? "border-2 border-[#a15f21]"
                  : "border-[#d9c7a8] hover:border-[#a15f21]"
              }`}
            >
              <div className="relative h-28 bg-[#e6d9bf]">
                {t.img && (
                  <Image
                    src={t.img}
                    alt=""
                    fill
                    sizes="(max-width:1024px) 50vw, 240px"
                    style={{ "--fp": t.focus } as React.CSSProperties}
                    className="object-cover transition-transform duration-500 group-hover:scale-105 [object-position:var(--fp)]"
                  />
                )}
                {on && (
                  <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-[#a15f21] text-white">
                    <FaCheck className="size-3" aria-hidden="true" />
                  </span>
                )}
              </div>
              <div className="p-3">
                <span
                  className={`block font-inter text-sm font-semibold leading-5 text-[#2b1d10] ${
                    service === "safari" ? "min-h-[2.5rem] sm:min-h-0" : ""
                  }`}
                >
                  {t.label}
                </span>
                {t.tagline && (
                  <span className="block font-inter text-xs text-[#7a6550]">
                    {t.tagline}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  ) : null;

  if (status === "sent") {
    return (
      <div ref={topRef} className="scroll-mt-28">
        <div className={`${card} mx-auto max-w-xl text-center`}>
          <FaCheckCircle className="mx-auto size-12 text-[#a15f21]" aria-hidden="true" />
          <h2 className="mt-4 font-bebas text-4xl uppercase tracking-wide text-[#2b1d10]">
            Request sent
          </h2>
          <p className="mt-3 font-inter text-sm leading-6 text-[#5b4733]">
            Thank you, {form.name.trim()}. We will email a PDF booking receipt
               to {form.email.trim()}.
          </p>
          <p className="mt-4 font-inter text-xs text-[#7a6550]">
            Your reference: <b className="text-[#2b1d10]">{ref}</b>
          </p>
          <Link href="/" className={`${primaryBtn} mt-7`}>
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div ref={topRef} className="scroll-mt-28">
      {/* step bar */}
      <ol className="mb-8 grid grid-cols-3 gap-3">
        {stepNames.map((n, i) => (
          <li
            key={n}
            aria-current={step === i + 1 ? "step" : undefined}
            className={`border-t-4 pt-2 font-inter text-xs sm:text-sm ${
              step >= i + 1
                ? "border-[#a15f21] font-semibold text-[#2b1d10]"
                : "border-[#d9c7a8] text-[#9a8a77]"
            }`}
          >
            {i + 1}. {n}
          </li>
        ))}
      </ol>

      {/* ------------------------- STEP 1: choose ------------------------- */}
      {/* ------------------------- STEP 1: choose ------------------------- */}
      {step === 1 && (
        <div className={`${card} step-switch`}>
          <h2 className="font-bebas text-3xl uppercase tracking-wide text-[#2b1d10]">
            What would you like to book?
          </h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {(Object.keys(services) as ServiceKey[]).map((k) => {
              const Icon = ICONS[k];
              const on = service === k;
              return (
                <Fragment key={k}>
                  <button
                    type="button"
                    onClick={() => pickService(k)}
                    aria-pressed={on}
                    className={`cursor-pointer rounded-2xl border bg-white p-5 text-left transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a15f21] ${
                      on
                        ? "border-2 border-[#a15f21]"
                        : "border-[#d9c7a8] hover:border-[#a15f21]"
                    }`}
                  >
                    <Icon className="size-6 text-[#a15f21]" aria-hidden="true" />
                    <span className="mt-3 block font-bebas text-2xl uppercase tracking-wide text-[#2b1d10]">
                      {services[k].label}
                    </span>
                    <span className="block font-inter text-xs text-[#7a6550]">
                      {services[k].tagline}
                    </span>
                  </button>

                  {/* phone: packages open right under the tapped card */}
                  {on && <div className="sm:hidden">{typePanel}</div>}
                </Fragment>
              );
            })}
          </div>

          {/* tablet and desktop: packages below the row of cards */}
          <div className="hidden sm:block">{typePanel}</div>

          {pickError && (
            <p role="alert" className="mt-4 font-inter text-sm text-[#b42318]">
              {pickError}
            </p>
          )}
        </div>
      )}

      {/* ------------------------ STEP 2: details ------------------------- */}
{step === 2 && svc && quote && (
  <div className="step-switch grid items-start gap-8 lg:grid-cols-[1fr_380px]">
          <div className={frame}>
            <SelectionBanner
              svc={svc}
              typeOpt={typeOpt}
              title={typeOpt?.label ?? quote.typeLabel}
              typeText={timed ? durationLabel : undefined}
              onChange={() => setStep(1)}
            />
            <div className="p-6">
            <h2 className="font-bebas text-2xl uppercase tracking-wide text-[#2b1d10]">
              Your details
            </h2>

            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <Field label={svc.dateLabel} error={errors.date} htmlFor="b-date">
                <input
                  id="b-date"
                  type="date"
                  min={today}
                  value={form.date}
                  onChange={(e) => setField("date", e.target.value)}
                  className={`${input} ${errors.date ? inputErr : ""}`}
                />
              </Field>

              {showGuests && (
                <Counter
                  label="Guests"
                  value={guests}
                  min={1}
                  max={guestMax}
                  onChange={changeGuests}
                />
              )}
              {timed && (
                <Field label="Safari duration" htmlFor="b-duration">
                  <select
                    id="b-duration"
                    value={dur}
                    onChange={(e) => setDuration(e.target.value as Duration)}
                    className={`${input} cursor-pointer`}
                  >
                    {durationOptions(type).map((o) => (
                      <option key={o} value={o}>
                        {DURATION_LABEL[o]}
                      </option>
                    ))}
                  </select>
                </Field>
              )}
              {showPeriod && svc && (
                <Counter
                  label={svc.periodLabel ?? "Days"}
                  value={period}
                  min={1}
                  max={MAX_PERIOD}
                  onChange={changePeriod}
                />
              )}

              <Field label="Full name" error={errors.name} htmlFor="b-name">
                <input
                  id="b-name"
                  type="text"
                  autoComplete="name"
                  value={form.name}
                  onChange={(e) => setField("name", e.target.value)}
                  placeholder="Your name"
                  className={input}
                />
              </Field>
              {needsPassport && (
                <Field
                  label="Passport number"
                  error={errors.passport}
                  htmlFor="b-passport"
                >
                  <input
                    id="b-passport"
                    type="text"
                    autoComplete="off"
                    value={form.passport}
                    onChange={(e) => setField("passport", e.target.value)}
                    placeholder="Passport number"
                    className={`${input} ${errors.passport ? inputErr : ""}`}
                  />
                </Field>
              )}
              <Field label="Email" error={errors.email} htmlFor="b-email">
                <input
                  id="b-email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => setField("email", e.target.value)}
                  placeholder="name@email.com"
                  className={input}
                />
              </Field>
              <Field label="WhatsApp number" error={errors.whatsapp} htmlFor="b-wa">
                <input
                  id="b-wa"
                  type="tel"
                  autoComplete="tel"
                  value={form.whatsapp}
                  onChange={(e) => setField("whatsapp", e.target.value)}
                  placeholder="+94 77 123 4567"
                  className={input}
                />
              </Field>
              {(service === "safari" || (service === "rental" && isTrip(type))) && (
                <div className="sm:col-span-2">
                  <Field label="Hotel or pickup place" htmlFor="b-hotel">
                    <div className="flex flex-wrap gap-2 sm:flex-nowrap">
                      <input
                        id="b-hotel"
                        type="text"
                        value={form.hotel}
                        onChange={(e) => {
                          setField("hotel", e.target.value);
                          setLocMsg(null);
                        }}
                        placeholder="Hotel name, or paste a map link"
                        className={`${input} min-w-0 flex-1 basis-full sm:basis-0`}
                      />
                      <button type="button" onClick={fillMyLocation} className={mapBtn}>
                        <FaCrosshairs className="size-4" aria-hidden="true" />
                        Use my location
                      </button>
                      <a
                        href="https://www.google.com/maps"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={mapBtn}
                      >
                        <FaMapMarkerAlt className="size-4" aria-hidden="true" />
                        Open map
                      </a>
                    </div>
                    <p
                      role="status"
                      aria-live="polite"
                      className={`mt-1.5 font-inter text-xs ${
                        locMsg
                          ? locColor[locMsg.kind]
                          : /^https?:\/\//i.test(form.hotel.trim())
                            ? locColor.ok
                            : locColor.info
                      }`}
                    >
                      {locMsg
                        ? locMsg.text
                        : /^https?:\/\//i.test(form.hotel.trim())
                          ? "Map link added. We will use it to find your pickup point."
                          : "Type the hotel name, or paste a link from Google Maps, Apple Maps or Petal Maps. \"Use my location\" works best on a phone."}
                    </p>
                    {!/^https?:\/\//i.test(form.hotel.trim()) && (
                      <p className="mt-1 font-inter text-xs text-[#7a6550]">
                        Or tap <b>Open map</b>, find your hotel, tap <b>Share</b>, tap{" "}
                        <b>Copy link</b>, then come back here and paste it in the box above.
                      </p>
                    )}
                  </Field>
                </div>
              )}
            </div>

            <div className="mt-5">
              <Field label="Notes (optional)" htmlFor="b-note">
                <textarea
                  id="b-note"
                  rows={3}
                  value={form.note}
                  onChange={(e) => setField("note", e.target.value)}
                  placeholder={
                    service === "rental"
                      ? "Special requests"
                      : "Allergies, special requests"
                  }
                  className={input}
                />
              </Field>
            </div>

            {/* honeypot: hidden from people, bots fill it */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>
                Website
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => setField("website", e.target.value)}
                />
              </label>
            </div>

            {/* included and optional */}
            <h3 className="mt-10 font-bebas text-2xl uppercase tracking-wide text-[#2b1d10]">
              Included and optional
            </h3>
            <p className="font-inter text-sm text-[#7a6550]">
              Tick what you want. Items you do not tick are not included and not
              charged.
            </p>

            {service === "safari" && (
              <label className="mt-3 flex cursor-pointer items-center gap-3 font-inter text-sm font-semibold text-[#2b1d10]">
                <input
                  type="checkbox"
                  checked={allOn}
                  onChange={toggleAll}
                  className="size-4 cursor-pointer accent-[#a15f21]"
                />
                Tick all optional extras
              </label>
            )}

            <ul className="mt-3 divide-y divide-[#d9c7a8]/70 border-y border-[#d9c7a8]/70">
              {lines.map((l) => {
                const q = quote.lines.find((x) => x.key === l.key);
                const on = !!q?.included;
                const qtyLine = hasQty(l);
                return (
                  <Fragment key={l.key}>
                  <li className="flex items-start gap-3 py-3">
                    <input
                      id={`x-${l.key}`}
                      type="checkbox"
                      checked={on}
                      disabled={l.required}
                      onChange={() => toggleExtra(l.key, qtyLine)}
                      className="mt-1 size-4 cursor-pointer accent-[#a15f21] disabled:cursor-not-allowed"
                    />
                    <div className="min-w-0 flex-1">
                      <label
                        htmlFor={`x-${l.key}`}
                        className="cursor-pointer font-inter text-sm font-semibold text-[#2b1d10]"
                      >
                        {l.label}
                        {l.required && (
                          <span className="ml-2 rounded-md bg-[#f0eee5] px-2 py-0.5 font-inter text-[11px] font-medium text-[#7a6550]">
                            Always included
                          </span>
                        )}
                      </label>
                      <p className="font-inter text-xs text-[#7a6550]">{l.hint}</p>

                      {/* how many guests is it for? */}
                      {qtyLine && !l.required && on && svc.hasGuests && (
                        <div className="mt-2 flex items-center gap-2 font-inter text-xs text-[#5b4733]">
                          For
                          <button
                            type="button"
                            onClick={() => changeQty(l.key, -1)}
                            aria-label={`Fewer guests for ${l.label}`}
                            className="grid size-7 cursor-pointer place-items-center rounded-full border border-[#c9a36a] bg-white text-[#a15f21] transition hover:bg-[#f0eee5]"
                          >
                            <FaMinus className="size-2.5" aria-hidden="true" />
                          </button>
                          <b className="min-w-4 text-center text-sm text-[#2b1d10]">
                            {extras[l.key]}
                          </b>
                          <button
                            type="button"
                            onClick={() => changeQty(l.key, 1)}
                            aria-label={`More guests for ${l.label}`}
                            className="grid size-7 cursor-pointer place-items-center rounded-full border border-[#c9a36a] bg-white text-[#a15f21] transition hover:bg-[#f0eee5]"
                          >
                            <FaPlus className="size-2.5" aria-hidden="true" />
                          </button>
                          of {guests} guest{guests === 1 ? "" : "s"}
                        </div>
                      )}
                    </div>
                    <span className="font-inter text-sm font-semibold text-[#2b1d10]">
                      {l.price === 0 ? "Free" : money(l.price)}
                    </span>
                  </li>

                  {/* park entrance ticket: sits after Hotel pickup, ticked by default */}
                  {park && l.key === "pickup" && (
                    <li className="py-3">
                      <div className="flex items-start gap-3">
                        <input
                          id="x-entrance"
                          type="checkbox"
                          checked={entrance}
                          onChange={(e) => setEntrance(e.target.checked)}
                          className="mt-1 size-4 cursor-pointer accent-[#a15f21]"
                        />
                        <div className="min-w-0 flex-1">
<label
  htmlFor="x-entrance"
  className="cursor-pointer font-inter text-sm font-semibold text-[#2b1d10]"
>
  Entrance ticket ({park.park})
  {entrance && (
    <span className="ml-2 rounded-md bg-[#f0eee5] px-2 py-0.5 font-inter text-[11px] font-medium text-[#7a6550]">
      Ticked by default
    </span>
  )}
</label>
                          <p className="font-inter text-xs text-[#7a6550]">
                           Untick if you are going to buy the tickets yourself.
                          </p>
                        </div>
                        <span className="font-inter text-sm font-semibold text-[#2b1d10]">
                          {!entrance
                            ? "Not included"
                            : feePending
                              ? feeFailed
                                ? "Price unavailable"
                                : "Checking..."
                              : money(
                                  quote.lines.find((x) => x.key === "entrance")?.amount ?? 0,
                                )}
                        </span>
                      </div>

                      {entrance && (
                        <ul className="mt-2 ml-7 divide-y divide-[#d9c7a8]/50">
                          <TicketRow
                            title="Full ticket"
                            sub="Age 12 and over"
                            value={t3.full}
                            canMinus={t3.full > 0}
                            canPlus={t3.half + t3.free > 0}
                            onChange={(d) => changeTix("full", d)}
                          />
                          <TicketRow
                            title="Half ticket"
                            sub="Age 5 to 11"
                            value={t3.half}
                            canMinus={t3.half > 0}
                            canPlus={t3.full + t3.free > 0}
                            onChange={(d) => changeTix("half", d)}
                          />
                          <TicketRow
                            title="Under 5"
                            sub="No ticket needed, free"
                            value={t3.free}
                            canMinus={t3.free > 0}
                            canPlus={t3.full + t3.half > 0}
                            onChange={(d) => changeTix("free", d)}
                          />
                        </ul>
                      )}
                    </li>
                  )}
                  </Fragment>
                );
              })}
            </ul>

           <div className="mt-8 hidden justify-end lg:flex">
              {feeFailed && feePending && (
                <p className="mr-4 self-center font-inter text-xs text-red-700">
                  We could not load the entrance ticket price. Please try again, or message us on WhatsApp.
                </p>
              )}
              <button
                type="button"
                onClick={goReview}
                disabled={feePending}
                className={`${primaryBtn} disabled:opacity-50`}
              >
                Review booking
              </button>
            </div>
            </div>
          </div>

          <aside className="lg:sticky lg:top-28">
            <PriceSummary
              quote={quote}
              rate={rate}
              live={liveRate}
              footer={
                <div className="mt-4 lg:hidden">
                  {feeFailed && feePending && (
                    <p className="mb-3 font-inter text-xs text-red-700">
                      We could not load the entrance ticket price. Please try again, or message us on WhatsApp.
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={goReview}
                    disabled={feePending}
                    className={`${primaryBtn} w-full disabled:opacity-50`}
                  >
                    Review booking
                  </button>
                </div>
              }
            />
          </aside>
        </div>
      )}

   {/* ------------------------- STEP 3: review ------------------------- */}
{step === 3 && svc && quote && (
  <div className={`${frame} step-switch`}>
          <SelectionBanner
            svc={svc}
            typeOpt={typeOpt}
            title={typeOpt?.label ?? quote.typeLabel}
            typeText={timed ? durationLabel : undefined}
            onChange={() => setStep(1)}
          />

          <div className="grid lg:grid-cols-2">
            <div className="p-6 lg:border-r lg:border-[#d9c7a8]/70">
              <h2 className="font-bebas text-2xl uppercase tracking-wide text-[#2b1d10]">
                Your details
              </h2>
              <dl className="mt-3 divide-y divide-[#d9c7a8]/70 border-y border-[#d9c7a8]/70 font-inter text-sm">
                <Row k={svc.dateLabel} v={form.date} />
                {showGuests && <Row k="Guests" v={String(guests)} />}
                {timed && <Row k="Duration" v={durationLabel} />}
                {showPeriod && svc && <Row k={svc.periodLabel ?? "Days"} v={String(period)} />}
                <Row k="Name" v={form.name.trim()} />
                {needsPassport && (
                  <Row k="Passport" v={form.passport.trim()} />
                )}
                <Row k="Email" v={form.email.trim()} />
                <Row k="WhatsApp" v={form.whatsapp.trim()} />
                {form.hotel.trim() && <Row k="Pickup" v={form.hotel.trim()} />}
                {form.note.trim() && <Row k="Notes" v={form.note.trim()} />}
              </dl>
            </div>

            <div className="border-t border-[#d9c7a8]/70 p-6 lg:border-t-0">
              <h2 className="font-bebas text-2xl uppercase tracking-wide text-[#2b1d10]">
                What you chose
              </h2>
              <ul className="mt-3 divide-y divide-[#d9c7a8]/70 border-y border-[#d9c7a8]/70">
                {quote.lines.map((l) => (
                  <li
                    key={l.key}
                    className={`flex justify-between gap-4 py-2.5 font-inter text-sm ${
                      l.included ? "text-[#2b1d10]" : "text-[#9a8a77]"
                    }`}
                  >
                    <span>
                      {l.label}
                      <span className="block text-xs text-[#7a6550]">{l.detail}</span>
                    </span>
                    <span className="font-semibold">
                      {l.included ? (l.amount === 0 ? "Free" : money(l.amount)) : "-"}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex items-baseline justify-between">
                <span className="font-inter text-sm font-semibold text-[#2b1d10]">Total</span>
                <span className="font-bebas text-4xl tracking-wide text-[#2b1d10]">
                  {money(quote.total)}
                </span>
              </div>
              <p className="text-right font-inter text-xs text-[#7a6550]">
                about Rs {lkr.toLocaleString("en-US")}
                {liveRate ? "" : " (estimated rate)"}
              </p>
              <p className="mt-4 font-inter text-[11px] leading-4 text-[#9a8a77]">
                Every cost is listed above. There are no other charges.
                LKR prices may vary with exchange rates.
              </p>
            </div>
          </div>

          <div className="border-t border-[#d9c7a8]/70 p-6">
            <h3 className="font-bebas text-2xl uppercase tracking-wide text-[#2b1d10]">
              What happens next
            </h3>
<ol className="mt-2 list-decimal space-y-1 pl-5 font-inter text-sm text-[#5b4733]">
  {service === "safari" ? (
    <>
      <li>We receive your booking request.</li>
      <li>We email you a PDF booking receipt with a breakdown of all costs.</li>
      <li>You can pay before arrival or upon arrival.</li>
    </>
  ) : (
    <>
      <li>We receive your booking request and check availability.</li>
      <li>We email you a PDF booking receipt with all booking details.</li>
      <li>You can pay before arrival or upon arrival.</li>
    </>
  )}
</ol>

            {status === "error" && (
              <p role="alert" className="mt-5 font-inter text-sm text-[#b42318]">
                {serverError}
              </p>
            )}

<div className="mt-8 flex flex-nowrap items-center justify-between gap-2 sm:gap-3">
  <button
    type="button"
    onClick={() => setStep(2)}
    disabled={status === "sending"}
    className={`${ghostBtn} gap-1.5! whitespace-nowrap px-4! py-2.5! text-xs! sm:gap-2! sm:px-6! sm:py-3! sm:text-sm!`}
  >
    <FaArrowLeft className="size-3" aria-hidden="true" />
    Back
  </button>
  <button
    type="button"
    onClick={send}
    disabled={status === "sending"}
    className={`${primaryBtn} whitespace-nowrap px-4! py-2.5! text-xs! sm:px-7! sm:py-3! sm:text-sm!`}
  >
    {status === "sending" ? "Sending..." : "Send booking request"}
  </button>
</div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* small pieces */
function SelectionBanner({
  svc,
  typeOpt,
  title,
  typeText,
  onChange,
}: {
  svc: Service;
  typeOpt?: TypeOption;
  title: string;
  typeText?: string;
  onChange: () => void;
}) {
  const facts = [
    { k: "Section", v: svc.label },
    { k: "Park", v: typeOpt?.park },
    { k: "Type", v: typeText ?? typeOpt?.kind },
  ].filter((f) => f.v);

  return (
    <div className="relative isolate overflow-hidden bg-[#7a5a36] px-6 pb-5 pt-6 text-[#fffaf2]">
      {typeOpt?.img && (
        <Image
          src={typeOpt.img}
          alt=""
          fill
          sizes="(max-width:1024px) 100vw, 800px"
          style={{ "--fp": typeOpt.bannerFocus } as React.CSSProperties}
          className="-z-20 object-cover lg:[object-position:var(--fp)]"
        />
      )}
      <div className="absolute inset-0 -z-10 bg-[#2b1d10]/65" />

      <div className="flex items-center justify-between gap-3">
        <span className="font-caveat text-2xl text-[#f3d29c]">Your selection</span>
        <button
          type="button"
          onClick={onChange}
          className="cursor-pointer rounded-full border border-[#f3d29c] px-4 py-1.5 font-inter text-sm font-semibold text-white transition hover:bg-white/15"
        >
          Change
        </button>
      </div>
      <h2 className="mt-1 font-bebas text-4xl uppercase leading-none tracking-wide sm:text-5xl">
        {title}
      </h2>
      <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 border-t-2 border-dashed border-[#f3d29c]/60 pt-3 font-inter text-xs text-[#f4e6cf]">
        {facts.map((f) => (
          <div key={f.k}>
            <dt>{f.k}</dt>
            <dd className="text-base font-medium text-white">{f.v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
       
function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="mb-1.5 block font-inter text-xs font-semibold text-[#7a6550]"
      >
        {label}
      </label>
      {children}
      {error && (
        <p role="alert" className="mt-1 font-inter text-xs text-[#b42318]">
          {error}
        </p>
      )}
    </div>
  );
}

function Counter({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (delta: number) => void;
}) {
  return (
    <div>
      <span className="mb-1.5 block font-inter text-xs font-semibold text-[#7a6550]">
        {label}
      </span>
      <div className="flex items-center justify-between rounded-xl border border-[#d9c7a8] bg-white px-2 py-1.5">
        <button
          type="button"
          onClick={() => onChange(-1)}
          disabled={value <= min}
          aria-label={`Fewer ${label.toLowerCase()}`}
          className="grid size-9 cursor-pointer place-items-center rounded-full border border-[#c9a36a] bg-[#fffaf2] text-[#a15f21] transition hover:bg-[#f0eee5] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <FaMinus className="size-3" aria-hidden="true" />
        </button>
        <span aria-live="polite" className="font-inter text-sm font-semibold text-[#2b1d10]">
          {value}
        </span>
        <button
          type="button"
          onClick={() => onChange(1)}
          disabled={value >= max}
          aria-label={`More ${label.toLowerCase()}`}
          className="grid size-9 cursor-pointer place-items-center rounded-full border border-[#c9a36a] bg-[#fffaf2] text-[#a15f21] transition hover:bg-[#f0eee5] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <FaPlus className="size-3" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function TicketRow({
  title,
  sub,
  value,
  canMinus,
  canPlus,
  onChange,
}: {
  title: string;
  sub: string;
  value: number;
  canMinus: boolean;
  canPlus: boolean;
  onChange: (delta: number) => void;
}) {
  const btn =
    "grid size-7 cursor-pointer place-items-center rounded-full border border-[#c9a36a] bg-white text-[#a15f21] transition hover:bg-[#f0eee5] disabled:cursor-not-allowed disabled:opacity-40";
  return (
    <li className="flex items-center justify-between gap-3 py-2">
      <div className="min-w-0">
        <p className="font-inter text-sm font-semibold text-[#2b1d10]">{title}</p>
        <p className="font-inter text-xs text-[#7a6550]">{sub}</p>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(-1)}
          disabled={!canMinus}
          aria-label={`Fewer ${title.toLowerCase()}s`}
          className={btn}
        >
          <FaMinus className="size-2.5" aria-hidden="true" />
        </button>
        <b aria-live="polite" className="min-w-5 text-center font-inter text-sm text-[#2b1d10]">
          {value}
        </b>
        <button
          type="button"
          onClick={() => onChange(1)}
          disabled={!canPlus}
          aria-label={`More ${title.toLowerCase()}s`}
          className={btn}
        >
          <FaPlus className="size-2.5" aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}

function FeeRow({
  title,
  sub,
  amount,
}: {
  title: string;
  sub: string;
  amount: number;
}) {
  return (
    <li className="flex items-center justify-between gap-3 py-2">
      <div className="min-w-0">
        <p className="font-inter text-sm font-semibold text-[#2b1d10]">{title}</p>
        <p className="font-inter text-xs text-[#7a6550]">{sub}</p>
      </div>
      <span className="font-inter text-sm font-semibold text-[#2b1d10]">
        {money(amount)}
      </span>
    </li>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-6 py-2.5">
      <dt className="text-[#7a6550]">{k}</dt>
      <dd className="min-w-0 break-all text-right font-medium text-[#2b1d10]">{v}</dd>
    </div>
  );
}

function PriceSummary({
  quote,
  rate,
  live,
  footer,
}: {
  quote: Quote;
  rate: number;
  live: boolean;
  footer?: React.ReactNode;
}) {
  const lkr = Math.round((quote.total * rate) / 100) * 100;
  const svc = services[quote.service];
  return (
    <div className={whiteCard}>
      <h2 className="font-bebas text-3xl uppercase tracking-wide text-[#2b1d10]">
        Your price
      </h2>
      <p className="font-inter text-xs text-[#7a6550]">
        {quote.typeLabel}
        {usesGuests(quote.service, quote.type) && ` - ${quote.guests} guest${quote.guests === 1 ? "" : "s"}`}
      </p>

      <ul className="mt-4 divide-y divide-[#d9c7a8]/70 border-y border-[#d9c7a8]/70">
        {quote.lines.map((l) => (
          <li
            key={l.key}
            className={`flex justify-between gap-4 py-2.5 font-inter text-sm ${
              l.included ? "text-[#2b1d10]" : "text-[#9a8a77]"
            }`}
          >
            <span>
              {l.label}
              <span className="block text-xs text-[#7a6550]">{l.detail}</span>
            </span>
            <span className="font-semibold">
              {l.included ? (l.amount === 0 ? "Free" : money(l.amount)) : "-"}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex items-baseline justify-between">
        <span className="font-inter text-sm font-semibold text-[#2b1d10]">Total</span>
        <span className="font-bebas text-4xl tracking-wide text-[#2b1d10]">
          {money(quote.total)}
        </span>
      </div>
      <p className="text-right font-inter text-xs text-[#7a6550]">
        about Rs {lkr.toLocaleString("en-US")}
        {live ? "" : " (estimated rate)"}
      </p>
      <p className="mt-4 font-inter text-[11px] leading-4 text-[#9a8a77]">
        Every cost is listed above. There are no other charges.
        LKR prices may vary with exchange rates.
      </p>
      {footer}
    </div>
  );
}
