"use client";
/* Put this file at: src/components/Hero.tsx  (replace the old Hero.tsx)

   Tabbed booking hero: Safari / Rental / Camping.
   - the "Experience" dropdown is filled from src/data/booking.ts, so it always
     matches your real packages and rentals (nothing to edit here)
   - "Check & book" opens /book?service=...&type=...  (the page you already have)
   - uses the existing image /public/images/hero/hero-bg.jpg  (no new image needed) */

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Playfair_Display, DM_Sans, Cinzel } from "next/font/google";
import {
  MAX_GUESTS,
  MAX_PERIOD,
  SCOOTER_SHORT_STAY_MAX_DAYS,
  services,
  type ServiceKey,
} from "@/data/booking";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500"],
  style: ["normal", "italic"],
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["600"],
  display: "swap",
});

const TABS: ServiceKey[] = ["safari", "rental", "camping"];

/* rentals charged per guest (one tuk-tuk seats 3); every other rental is per day */
const TRIP_SLUGS = ["tuktuk-two", "tuktuk-three"];
const TRIP_MAX_GUESTS = 30;

/* the phrases that type, wait, erase and rotate */
const PHRASES = [
  "Into the Wild.",
  "Discover the Unseen.",
  "Closer to Nature.",
  "Explore Without Limits.",
];
const LONGEST = PHRASES.reduce((a, b) => (b.length > a.length ? b : a));
const WILD = "Into the Wild";

export default function Hero() {
  const router = useRouter();

  /* ---------- typewriter: type -> wait 3 seconds -> erase -> next phrase ---------- */
  const [typed, setTyped] = useState("");
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setTyped(PHRASES[0]);
      return;
    }
    let p = 0; // which phrase
    let i = 0; // how many letters are showing
    let timer: ReturnType<typeof setTimeout>;

    const type = () => {
      i += 1;
      setTyped(PHRASES[p].slice(0, i));
      if (i < PHRASES[p].length) timer = setTimeout(type, 90);
      else timer = setTimeout(erase, 3000); // stays 3 seconds
    };

    const erase = () => {
      i -= 1;
      setTyped(PHRASES[p].slice(0, i));
      if (i > 0) timer = setTimeout(erase, 45);
      else {
        p = (p + 1) % PHRASES.length; // next phrase
        timer = setTimeout(type, 400);
      }
    };

    timer = setTimeout(type, 700);
    return () => clearTimeout(timer);
  }, []);

  /* mobile only: types "Into the Wild", waits 3s, erases, repeats */
  const [wild, setWild] = useState(WILD);
  useEffect(() => {
    if (window.matchMedia("(min-width: 768px)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let i = 0;
    let erasing = false;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      if (!erasing) {
        i++;
        setWild(WILD.slice(0, i));
        if (i === WILD.length) {
          erasing = true;
          timer = setTimeout(tick, 3000);
          return;
        }
        timer = setTimeout(tick, 110);
      } else {
        i--;
        setWild(WILD.slice(0, i));
        if (i === 0) {
          erasing = false;
          timer = setTimeout(tick, 500);
          return;
        }
        timer = setTimeout(tick, 50);
      }
    };
    setWild("");
    timer = setTimeout(tick, 400);
    return () => clearTimeout(timer);
  }, []);
   
  /* ---------- booking bar ---------- */
  const [tab, setTab] = useState<ServiceKey>("safari");
  const service = services[tab];
  const [type, setType] = useState<string>(service.types[0]?.slug ?? "");
  const [date, setDate] = useState("");
  const [guests, setGuests] = useState(2);

  const [days, setDays] = useState(1);
  const isTrip = tab === "rental" && TRIP_SLUGS.includes(type);
  const showDays = tab === "rental" && !isTrip; // scooter, daily tuk-tuk
  const showGuests = service.hasGuests || isTrip; // safari, camping, the two trips
  const maxGuests = isTrip ? TRIP_MAX_GUESTS : MAX_GUESTS;
  const guestsShown = Math.min(guests, maxGuests);
   
  /* today (local) = earliest date a guest can pick */
  const today = useMemo(() => {
    const d = new Date();
    const p = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }, []);

  /* "2026-12-05" -> "05/12/2026" */
  const fmtDate = (v: string) => {
    const [y, m, d] = v.split("-");
    return `${d}/${m}/${y}`;
  };

  const changeTab = (key: ServiceKey) => {
    setTab(key);
    setType(services[key].types[0]?.slug ?? "");
  };

  const goBook = () => {
    // scooters: more than 3 days is the Long Stay rental
    const bookType =
      showDays && type.startsWith("scooter")
        ? days > SCOOTER_SHORT_STAY_MAX_DAYS
          ? "scooter-two"
          : "scooter-one"
        : type;
    const q = new URLSearchParams({ service: tab, type: bookType });
    if (date) q.set("date", date);
    if (showGuests) q.set("guests", String(guestsShown));
    if (showDays) q.set("days", String(days));
    router.push(`/book?${q.toString()}`);
  };

  const label =
    "block text-[10px] font-semibold uppercase tracking-[.16em] text-[#a15f21]";
  const field =
    "mt-0.5 w-full bg-transparent text-[15px] font-medium text-[#2b1d10] outline-none";

  return (
    <section
      id="home"
      className="relative flex min-h-screen w-full items-center overflow-hidden bg-[#0b0805]"
    >
      {/* ---------- background photo + fade ---------- */}
      <div className="absolute inset-0 z-0">
        <Image
          className="object-cover object-[62%_30%] md:object-[52%_28%]"
          src="/images/hero/hero-bg.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
        />
        {/* desktop: dark brown on the left fading into the photo */}
        <div className="absolute inset-0 hidden bg-[linear-gradient(90deg,#0b0805_0%,#0b0805_30%,#0b080500_72%)] md:block" />
        {/* mobile: dark overlay so the text stays readable */}
        <div className="absolute inset-0 bg-[linear-gradient(#0b0805f2,#0b0805a0_50%,#0b0805ee)] md:hidden" />
      </div>

      <div className="relative z-20 mx-auto w-full px-5 pb-20 pt-24 sm:w-11/12 sm:px-0 md:pt-32 lg:max-w-350">
        <div className="w-full md:relative md:-right-[1vw]">
          <div className="w-full text-left">
            {/* small top heading */}
               <p
                 className={`${cinzel.className} hidden items-center gap-3.5 text-[11px] font-semibold uppercase tracking-[3px] text-[#f1c46b] sm:text-[13px] md:inline-flex`}
               >
              <span className="hidden h-px w-9 bg-[#f1c46b] md:inline-block" />
              Exclusive adventures in Kumana
            </p>

            {/* mobile only: fixed heading, no typing */}
               <h1 className="font-bebas text-[64px] leading-[1.02] text-[#F7F3E9] md:hidden">
                       Beyond the Ordinary,
                  <span className="relative block text-[#ff9a3c]">
                    <span className="invisible">{WILD}</span>
                    <span className="absolute left-0 top-0 whitespace-nowrap">{wild}</span>
                  </span>
                 <span
                   className="mt-2.5 block h-[3px] w-[70px] origin-left rounded-sm bg-[#ff9a3c] transition-transform duration-100 ease-linear"
                   style={{ transform: `scaleX(${wild.length / WILD.length})` }}
                 />
               </h1>

{/* desktop only: the existing typing heading */}
<h1
  className={`${playfair.className} mt-4 hidden font-medium leading-[1.1] md:block`}
>
              <span className="block text-[40px] text-[#F7F3E9] sm:text-5xl md:text-[52px] lg:text-[64px]">
                Beyond the Ordinary,
              </span>
              <span className="sr-only">{PHRASES[0]}</span>
              <span
                aria-hidden="true"
                className="relative mt-1 inline-block text-[44px] italic sm:text-[54px] md:text-[58px] lg:text-[72px]"
              >
                {/* invisible copy of the longest phrase keeps the height fixed */}
                <span className="invisible">{LONGEST}</span>
                <span className="absolute left-0 top-0 bg-linear-to-r from-[#ffd77a] to-[#ff9a3c] bg-clip-text text-transparent">
                  {typed}
                </span>
              </span>
            </h1>

            {/* description */}
            <p
              className={`${dmSans.className} mx-auto mt-4 max-w-xl text-[15px] font-normal leading-[1.7] text-[#D5DCD4] sm:text-[17px] md:mx-0`}
            >
              Book a jeep safari, rental or campsite in minutes.
            </p>

            {/* ---------- tabs ---------- */}
            <div
              role="tablist"
              aria-label="What would you like to book?"
              className={`${dmSans.className} mt-8 inline-flex rounded-full border border-[#f1c46b]/40 bg-[#0b0805]/80 p-1 backdrop-blur-md`}
            >
              {TABS.map((key) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={tab === key}
                  onClick={() => changeTab(key)}
                  className={`cursor-pointer rounded-full px-5 py-2.5 text-[13px] font-semibold transition-all ${
                    tab === key
                      ? "bg-linear-to-br from-[#ffb84d] to-[#f0702a] text-[#1a1208] shadow-[0_4px_14px_-4px_rgba(240,112,42,.8)]"
                      : "text-white hover:text-[#f1c46b]"
                  }`}
                >
                  {services[key].label}
                </button>
              ))}
            </div>

            {/* ---------- booking bar ---------- */}
            <div
               className={`${dmSans.className} mt-4 grid w-full max-w-175 grid-cols-2 gap-1.5 rounded-[22px] border border-[#f1c46b] bg-[#fffdf6] p-2.5 text-left text-[#2b1d10] shadow-[0_30px_60px_-20px_rgba(0,0,0,.8)] md:grid-cols-[1.3fr_1fr_1fr_auto]`}
            >
              <div className="col-span-2 min-w-0 rounded-[14px] px-3.5 py-2 hover:bg-[#f6e6c8] md:col-span-1">
                <label htmlFor="hero-type" className={label}>
                  Experience
                </label>
                <select
                  id="hero-type"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className={`${field} truncate`}
                >
                  {service.types.map((t) => (
                    <option key={t.slug} value={t.slug}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

             <div className="rounded-[14px] px-3.5 py-2 hover:bg-[#f6e6c8]">
                <label htmlFor="hero-date" className={label}>
                  {service.dateLabel}
                </label>
                <div className="relative">
                  {/* mobile only: phones leave an empty date input blank,
                      so this line shows dd/mm/yyyy instead */}
                  <span
                    aria-hidden="true"
                    className={`${field} pointer-events-none block md:hidden`}
                  >
                    {date ? (
                      fmtDate(date)
                    ) : (
                      <span className="text-[#2b1d10]/45">dd/mm/yyyy</span>
                    )}
                  </span>
                  <input
                    id="hero-date"
                    type="date"
                    min={today}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className={`${field} absolute inset-0 h-full opacity-0 md:static md:h-auto md:opacity-100`}
                  />
                </div>
              </div>

              {showGuests && (
                <div className="rounded-[14px] px-3.5 py-2 hover:bg-[#f6e6c8]">
                  <label htmlFor="hero-guests" className={label}>
                    Guests
                  </label>
                  <select
                    id="hero-guests"
                    value={guestsShown}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className={field}
                  >
                    {Array.from({ length: maxGuests }, (_, i) => i + 1).map(
                      (n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? "guest" : "guests"}
                        </option>
                      ),
                    )}
                  </select>
                </div>
              )}

              {showDays && (
                <div className="rounded-[14px] px-3.5 py-2 hover:bg-[#f6e6c8]">
                  <label htmlFor="hero-days" className={label}>
                    Days
                  </label>
                  <select
                    id="hero-days"
                    value={days}
                    onChange={(e) => setDays(Number(e.target.value))}
                    className={field}
                  >
                    {Array.from({ length: MAX_PERIOD }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? "day" : "days"}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <button
                type="button"
                onClick={goBook}
                className="group relative isolate col-span-2 inline-flex min-h-13 cursor-pointer items-center justify-center overflow-hidden rounded-2xl bg-linear-to-br from-[#ffb84d] to-[#f0702a] px-6.5 text-sm font-semibold text-[#1a1208] transition-colors duration-500 ease-in-out hover:text-[#f4ebdd] focus-visible:text-[#f4ebdd] md:col-span-1"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 bg-[#2b1d14] opacity-0 transition-opacity duration-500 ease-in-out group-hover:opacity-100 group-focus-visible:opacity-100"
                />
                Check &amp; book
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
