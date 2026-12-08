"use client";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FaPaw,
  FaUsers,
  FaLeaf,
  FaWallet,
  FaRegClock,
  FaRegCalendarAlt,
  FaRegCalendarCheck,
  FaArrowRight,
  FaChevronDown,
} from "react-icons/fa";
import { packages } from "@/data/packages";
import { FALLBACK_LKR_RATE } from "@/data/prices";
import { Bebas_Neue, Poppins, Playfair_Display, Cinzel, Merienda } from "next/font/google";
import { useScrollProgress } from "./useScrollProgress";

const bebas = Bebas_Neue({ subsets: ["latin"], weight: "400" });
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500"] });
const playfair = Playfair_Display({ subsets: ["latin"], weight: ["500"], style: ["italic"], display: "swap" });
const cinzel = Cinzel({ subsets: ["latin"], weight: ["600"], display: "swap" });
const merienda = Merienda({ subsets: ["latin"], weight: "700" });

/* "Book now" opens WhatsApp. Put your WhatsApp number here:
   country code + number, no + and no spaces */
const WHATSAPP = "94779549474";
const wa = (msg) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;

/* ----- currency (same as the Rental section) ----- */
const FALLBACK_RATE = FALLBACK_LKR_RATE; // from src/data/prices.ts, used only if the live rate cannot be loaded
const usdNumber = (price) => Number(String(price).replace(/[^0-9.]/g, ""));
const formatPrice = (price, currency, rate) => {
  const usd = usdNumber(price);
  if (currency === "usd" || !usd) return price; // "On request" stays as it is
  const lkr = Math.round((usd * rate) / 100) * 100; // nearest 100 rupees
  const prefix = String(price).split("$")[0].trim(); // "From"
  return (
    <>
      {prefix && (
        <>
          {prefix}
          <br />
        </>
      )}
      {`≈ Rs ${lkr.toLocaleString("en-US")}`}
    </>
  );
};

/* the 4 sides of the rolling box */
const perks = [
  {
    Icon: FaPaw,
    title: "High chance for leopard",
    sub: "Guides who know where to look",
  },
  { Icon: FaUsers, title: "Less crowded", sub: "Fewer jeeps, more space" },
  { Icon: FaLeaf, title: "Peaceful safari", sub: "Quiet time with nature" },
  {
    Icon: FaWallet,
    title: "Reasonable price",
    sub: "Good value for every budget",
  },
];

/* ----- tweak the look here ----- */
const HOLD_MS = 4500; // how long the centre card stays
const RADIUS = 3.0; // circle size, in card widths. Bigger = bigger circle
const STEP = 20; // degrees between two neighbouring cards
const SIDE_SCALE = 0.9; // side card size

const rad = (deg) => (deg * Math.PI) / 180;

/* every card sits on a circle: o = 0 centre, ±1 sides, ±2 waiting */
const transformFor = (o) => {
  const a = Math.min(Math.abs(o), 2);
  if (a === 0) return "translate3d(0,0,0) rotateY(0deg) scale(1)";
  const d = Math.sign(o);
  const ang = a * STEP;
  const x = RADIUS * Math.sin(rad(ang)) * d;
  const z = -RADIUS * (1 - Math.cos(rad(ang)));
  const s = a === 1 ? SIDE_SCALE : 0.7;
  return `translate3d(calc(var(--sp-w) * ${x}), 0, calc(var(--sp-w) * ${z})) rotateY(${d * ang}deg) scale(${s})`;
};

const css = `
.sp-root{
  --sp-w:min(540px,78vw);
  --sp-dur:1.1s;
  --sp-ease:cubic-bezier(.22,.8,.22,1);
  --sp-card-bg:#fffaf2;
  --sp-card-border:#c9a36a;
  --sp-heading:#2b1d10;
  --sp-text:#3d2c1b;
  --sp-body:#5b4733;
  --sp-accent:#a15f21;
  --sp-accent-hover:#7d4a19;
  --sp-cube-h:100px;
  --sp-half:50px;
  --sp-after-switch:24px; /* SPACE BELOW THE SWITCH (desktop / tablet) */
}
/* "Choose your wild adventure": pile in the middle, then spread (scroll-linked) */
.sp-wild{--k:calc(var(--p,0)/100)}
.sp-wild-row{display:flex;flex-wrap:wrap;justify-content:center;column-gap:.28em;padding:6px 0 0}
.sp-wild-half{display:inline-block;white-space:nowrap;opacity:calc(var(--k)*1.6);will-change:transform,opacity}
.sp-wild-half:first-child{transform:translateX(calc((1 - var(--k))*55%)) scale(calc(1 + (1 - var(--k))*.9))}
.sp-wild-half:last-child{transform:translateX(calc((1 - var(--k))*-55%)) scale(calc(1 + (1 - var(--k))*.9))}
.sp-wild-fill{display:inline-block;color:transparent;-webkit-text-stroke:1.5px #2b1d10;background:linear-gradient(90deg,#2b1d10 calc(var(--p,0)*1%),transparent calc(var(--p,0)*1% + .5%));-webkit-background-clip:text;background-clip:text;letter-spacing:.03em}
.sp-wild-fill.sp-wild-hl{-webkit-text-stroke-color:#a15f21;background-image:linear-gradient(270deg,#a15f21 calc(var(--p,0)*1%),transparent calc(var(--p,0)*1% + .5%))}
@media (max-width:639px){.sp-root{--sp-after-switch:16px;--sp-w:88vw}.sp-badge{display:none}} /* SPACE BELOW THE SWITCH, CARD WIDTH, NO BADGE (mobile) */
.sp-stage{position:relative;width:100%;padding:var(--sp-after-switch) 0 70px;perspective:1000px;perspective-origin:50% 50%;display:grid;touch-action:pan-y;cursor:grab;user-select:none}
.sp-stage.sp-dragging{cursor:grabbing}

.sp-card{
  grid-area:1/1;justify-self:center;width:var(--sp-w);
  background:var(--sp-card-bg);border:1px solid var(--sp-card-border);
  border-radius:28px;padding:18px;color:var(--sp-text);
  box-shadow:0 30px 60px -20px rgba(97,61,29,.55);
  transition:transform var(--sp-dur) var(--sp-ease),opacity var(--sp-dur) var(--sp-ease),filter var(--sp-dur) var(--sp-ease);
  will-change:transform,opacity,filter;backface-visibility:hidden;
}
.sp-card[data-pos="center"]{z-index:3;filter:brightness(1)}
.sp-card[data-pos="side"]{z-index:2;filter:brightness(.9) saturate(.85);cursor:pointer;box-shadow:0 30px 60px -20px rgba(97,61,29,.45)}
.sp-card[data-pos="far"]{z-index:1;opacity:0;pointer-events:none}

.sp-media{position:relative;width:100%;aspect-ratio:16/10}
.sp-img{position:absolute;inset:0;border-radius:20px;overflow:hidden;background:#e6d9bf}
.sp-img::after{content:"";position:absolute;inset:0;background:linear-gradient(160deg,rgba(255,255,255,.12),transparent 45%,rgba(43,29,16,.12));pointer-events:none}
.sp-price{white-space:nowrap;position:absolute;right:14px;bottom:-16px;z-index:2;background:var(--sp-accent);color:#fff;font-size:.9rem;font-weight:500;line-height:1.25;text-align:center;border-radius:20px;padding:7px 16px;border:3px solid var(--sp-card-bg)}
.sp-badge{position:absolute;top:12px;left:12px;z-index:1;padding:6px 12px;border-radius:999px;background:#2b1d10;color:#fff;font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase}

.sp-body{display:flex;flex-direction:column;gap:18px;padding:28px 8px 6px;transition:opacity var(--sp-dur) var(--sp-ease)}
.sp-card[data-pos="side"] .sp-body{opacity:.45}
.sp-meta h3.sp-name{font-family:var(--font-bebas),sans-serif;display:flex;align-items:baseline;gap:.35em;margin:0 0 6px;white-space:nowrap;overflow:hidden;text-transform:uppercase;line-height:1.05;font-weight:400;letter-spacing:.03em}
.sp-n1{font-size:clamp(2rem,8vw,2.8rem);color:#1a1410;-webkit-text-stroke:.6px #1a1410}
.sp-n2{font-size:clamp(1.4rem,5.5vw,2rem);color:#9a8b78;font-style:italic;text-transform:none;letter-spacing:0}
.sp-meta p{font-size:.95rem;color:var(--sp-text)}
.sp-meta p.sp-tag{margin:0;font-size:.95rem;color:#7a6550;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sp-about{margin:10px 0 0}
.sp-ab-btn{display:flex;align-items:center;justify-content:space-between;width:100%;padding:10px 0;background:none;border:0;border-top:1px solid rgba(201,163,106,.5);color:var(--sp-accent);font-size:.9rem;font-weight:500;text-align:left;cursor:pointer}
.sp-ab-btn:focus-visible{outline:2px solid var(--sp-accent);outline-offset:2px}
.sp-ab-btn svg{width:14px;height:14px;flex:none;transition:transform .3s ease}
.sp-about[data-open="true"] .sp-ab-btn svg{transform:rotate(180deg)}
.sp-ab-pn{display:grid;grid-template-rows:0fr;transition:grid-template-rows .35s var(--sp-ease)}
.sp-about[data-open="true"] .sp-ab-pn{grid-template-rows:1fr}
.sp-ab-pn>div{overflow:hidden;min-height:0}
.sp-meta .sp-ab-pn p{margin:0;padding:2px 0 12px;font-size:.9rem;line-height:1.55;color:var(--sp-body);text-align:justify;hyphens:auto}
.sp-ab-ln{height:1px;background:rgba(201,163,106,.5)}
.sp-card[data-pos="side"] .sp-ab-btn{pointer-events:none}
.sp-facts{display:flex;gap:8px;margin:0;padding:12px 0;list-style:none;border-bottom:1px solid rgba(201,163,106,.5)}
.sp-facts li{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px;font-size:.82rem;font-weight:500;color:var(--sp-heading)}
.sp-fl{display:flex;align-items:center;gap:5px;font-size:.62rem;font-weight:400;letter-spacing:.1em;text-transform:uppercase;color:#7a6550}
.sp-fl svg{width:14px;height:14px;flex:none;color:var(--sp-accent)}
.sp-fv{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sp-chips{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:12px 0 0;padding:0;list-style:none}
.sp-chips li{max-width:100%;border:1px solid var(--sp-card-border);border-radius:999px;padding:4px 10px;font-size:.75rem;color:var(--sp-body);justify-self:start}
.sp-chips li:nth-child(2){justify-self:center;text-align:center}
.sp-chips li:nth-child(3){justify-self:end;text-align:right}
.sp-chips li:nth-child(2):last-child{justify-self:end;text-align:right}
.sp-cta{display:flex;align-items:center;justify-content:center;gap:6px;background:var(--sp-accent);color:#fff;border-radius:14px;padding:12px;font-size:.9rem;font-weight:500;transition:background .2s ease}
.sp-cta:hover{background:var(--sp-accent-hover)}
.sp-cta:focus-visible{outline:2px solid var(--sp-accent);outline-offset:3px}
.sp-cta svg{width:16px;height:16px}
.sp-actions{display:flex;flex-direction:column;gap:10px}
.sp-more{display:flex;align-items:center;justify-content:center;gap:6px;font-size:.85rem;font-weight:500;color:var(--sp-accent);text-decoration:underline;text-underline-offset:3px;transition:color .2s ease}
.sp-more svg{width:12px;height:12px}
.sp-more:hover{color:var(--sp-accent-hover)}
.sp-card[data-pos="side"] .sp-more{pointer-events:none}
.sp-all{margin-top:14px;display:inline-flex;align-items:center;gap:6px;border:1px solid var(--sp-accent);color:var(--sp-accent);border-radius:999px;padding:9px 22px;font-size:.9rem;font-weight:500;transition:background .2s ease,color .2s ease}
.sp-all:hover{background:var(--sp-accent);color:#fff}
.sp-all:focus-visible{outline:2px solid var(--sp-accent);outline-offset:3px}
.sp-card[data-pos="side"] .sp-cta{pointer-events:none}
.sp-action{flex:none;width:56px;height:56px;border-radius:50%;background:var(--sp-accent);border:0;color:#fff;display:grid;place-items:center;transition:background .2s ease,transform .2s ease}
.sp-action:hover{background:var(--sp-accent-hover);transform:scale(1.08)}
.sp-action:focus-visible{outline:2px solid var(--sp-accent);outline-offset:3px}
.sp-action svg{width:20px;height:20px;stroke:currentColor;stroke-width:2.2;fill:none}
.sp-card[data-pos="side"] .sp-action{pointer-events:none}

.sp-controls{display:flex;align-items:center;justify-content:center;gap:16px;padding-bottom:8px}
.sp-nav{width:46px;height:46px;border-radius:50%;background:var(--sp-accent);border:0;color:#fff;font-size:1.2rem;cursor:pointer;display:grid;place-items:center;transition:background .2s ease}
.sp-nav:hover{background:var(--sp-accent-hover)}
.sp-nav:focus-visible{outline:2px solid var(--sp-accent);outline-offset:3px}
.sp-side{position:absolute;top:50%;z-index:10;width:48px;height:48px;margin-top:-24px;padding:0;border-radius:50%;background:rgba(255,250,242,.35);border:1px solid rgba(161,95,33,.55);color:var(--sp-accent);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);cursor:pointer;display:none;place-items:center;opacity:0;transition:opacity .3s ease,background .2s ease,border-color .2s ease,transform .2s ease}
.sp-side svg{width:20px;height:20px;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;fill:none}
.sp-side:hover{background:rgba(255,250,242,.75);border-color:var(--sp-accent);transform:scale(1.08)}
.sp-side:focus-visible{opacity:1;outline:2px solid var(--sp-accent);outline-offset:3px}
.sp-side-l{left:calc(50% - var(--sp-w) * .92 - 24px)}
.sp-side-r{right:calc(50% - var(--sp-w) * .92 - 24px)}
.sp-stage:has(.sp-card:hover) .sp-side{opacity:1}
.sp-side:hover{opacity:1}
@media (min-width:1024px) and (hover:hover){.sp-side{display:grid}}
.sp-dots{display:flex;gap:8px}
.sp-dot{height:8px;width:8px;padding:0;border-radius:999px;border:0;background:rgba(161,95,33,.28);cursor:pointer;transition:width .3s ease,background .3s ease}
.sp-dot[aria-current="true"]{width:26px;background:var(--sp-accent)}

/* heading + rolling box */
.sp-ln{display:block;overflow:hidden}
.sp-ln>span{display:inline-block;transform:translateY(110%)}
.sp-pill{display:inline-block;transform:rotate(-8deg);opacity:0}
.sp-3d{opacity:0;perspective:700px;perspective-origin:50% 40%;position:relative;width:100%;max-width:380px;height:var(--sp-cube-h);margin:0 auto;cursor:pointer}
@media (min-width:1280px){.sp-3d{position:absolute;right:0;bottom:0;width:320px;margin:0}}
.sp-sub{opacity:0}
.sp-go .sp-sub{animation:sp-fade .9s ease .3s both}
@media (min-width:768px){.sp-3d{width:340px;margin:0 0 auto auto}}
.sp-go .sp-ln>span{animation:sp-up .8s var(--sp-ease) both}
.sp-go .sp-ln:nth-child(2)>span{animation-delay:.15s}
.sp-go .sp-pill{animation:sp-pop .7s var(--sp-ease) .1s both}
.sp-go .sp-3d{animation:sp-fade .9s ease .4s both}
@keyframes sp-up{from{transform:translateY(110%)}to{transform:none}}
@keyframes sp-pop{from{opacity:0;transform:rotate(-8deg) scale(.6)}to{opacity:1;transform:rotate(-8deg) scale(1)}}
@keyframes sp-fade{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}

.sp-lift{position:absolute;inset:0;transform-style:preserve-3d}
.sp-lift.sp-rolling{animation:sp-lift 1.2s cubic-bezier(.45,0,.2,1)}
@keyframes sp-lift{0%{transform:translateZ(0) scale(1)}40%{transform:translateZ(-55px) scale(.96)}100%{transform:translateZ(0) scale(1)}}
.sp-cube{position:absolute;inset:0;transform-style:preserve-3d;transition:transform 1.2s cubic-bezier(.45,0,.2,1.15)}
.sp-face{position:absolute;inset:0;display:flex;align-items:center;gap:12px;padding:0 18px;background:var(--sp-card-bg);border:1px solid var(--sp-card-border);border-radius:16px;backface-visibility:hidden;overflow:hidden}
.sp-face::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,0) 45%,rgba(97,61,29,.1));pointer-events:none}
.sp-perk-ic{position:relative;z-index:1;flex:none;width:40px;height:40px;border-radius:50%;background:var(--sp-accent);color:#fff;display:grid;place-items:center;font-size:19px}
.sp-perk-tx{position:relative;z-index:1}
.sp-perk-t{font-family:var(--font-bebas),sans-serif;font-weight:400;font-size:19px;letter-spacing:.04em;text-transform:uppercase;line-height:1.15;color:var(--sp-heading);margin:0}
.sp-perk-s{font-size:11.5px;color:#7a6550;margin:2px 0 0}
.sp-shadow{position:absolute;left:8%;right:8%;bottom:-38px;height:20px;border-radius:50%;background:radial-gradient(ellipse at center,rgba(97,61,29,.38),rgba(97,61,29,0) 70%)}
.sp-shadow.sp-rolling{animation:sp-sh 1.2s cubic-bezier(.45,0,.2,1)}
@keyframes sp-sh{0%{transform:scaleX(1);opacity:1}40%{transform:scaleX(.72);opacity:.55}100%{transform:scaleX(1);opacity:1}}

@media (prefers-reduced-motion: reduce){
  .sp-card,.sp-body{transition-duration:.01s}
  .sp-cube{transition-duration:.01s}
  .sp-lift.sp-rolling,.sp-shadow.sp-rolling{animation:none}
  .sp-ln>span{transform:none}
  .sp-pill,.sp-3d,.sp-sub{opacity:1}
  .sp-go .sp-ln>span,.sp-go .sp-pill,.sp-go .sp-3d,.sp-go .sp-sub{animation:none}
  .sp-wild-half:first-child,.sp-wild-half:last-child{opacity:1;transform:none}
}
`;

export default function SafariPackages() {
  const n = packages.length;
  const [current, setCurrent] = useState(1); // start on the 2nd card
  const [dragging, setDragging] = useState(false);
  const [hoverIdx, setHoverIdx] = useState(-1); // card whose description is open because the mouse is on it
  const [pinIdx, setPinIdx] = useState(-1); // card whose description was opened by a click or tap
  const prevOffset = useRef(new Array(n).fill(0));
  const hovering = useRef(false);
  const holding = useRef(false); // finger / mouse button is held down ON a card
  const startX = useRef(0);
  const down = useRef(false);
  const moved = useRef(false);

  /* heading + rolling box */
  const [step, setStep] = useState(0);
  const [rolling, setRolling] = useState(false);
  const [seen, setSeen] = useState(false);
  const rollBusy = useRef(false);
  const rollHover = useRef(false);
  const headRef = useRef(null);
  const titleRef = useRef(null);
  useScrollProgress(titleRef);

  const rollBox = () => {
    if (rollBusy.current) return;
    rollBusy.current = true;
    setStep((s) => s + 1);
    setRolling(true);
    setTimeout(() => {
      setRolling(false);
      rollBusy.current = false;
    }, 1200);
  };

  const router = useRouter();

  /* currency switch (USD / LKR) */
  const [currency, setCurrency] = useState("usd");
  const [rate, setRate] = useState(FALLBACK_RATE);
  const [live, setLive] = useState(false);

  // remember the visitor's choice (same key as the Rental section)
  useEffect(() => {
    try {
      const saved = localStorage.getItem("currency");
      if (saved === "usd" || saved === "lkr") setCurrency(saved);
    } catch {}
  }, []);
  const pickCurrency = (c) => {
    setCurrency(c);
    try {
      localStorage.setItem("currency", c);
    } catch {}
  };

  // today's rate (the same /api/rate route the Rental section uses)
  useEffect(() => {
    let off = false;
    fetch("/api/rate")
      .then((r) => r.json())
      .then((d) => {
        if (!off && d?.rate > 0) {
          setRate(d.rate);
          setLive(!!d.live);
        }
      })
      .catch(() => {});
    return () => {
      off = true;
    };
  }, []);

  /* start the heading animation when the section scrolls into view */
  useEffect(() => {
    const el = headRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* ROLLING BOX (saved for later): auto roll every 3.4 seconds
  useEffect(() => {
    const t = setInterval(() => {
      if (!rollHover.current && !document.hidden) rollBox();
    }, 3400);
    return () => clearInterval(t);
  }, []);
  */

  const goTo = (i) => setCurrent(((i % n) + n) % n);
  const next = () => setCurrent((c) => (c + 1) % n);
  const prev = () => setCurrent((c) => (c - 1 + n) % n);

  /* the description closes by itself when the carousel moves */
  useEffect(() => {
    setHoverIdx(-1);
    setPinIdx(-1);
  }, [current]);

  /* shortest signed distance from the centre card, e.g. -1, 0, 1 */
  const offsets = packages.map((_, i) => {
    let o = (((i - current) % n) + n) % n;
    if (o > n / 2) o -= n;
    // for an even count the opposite card keeps leaving the way it was going
    if (n % 2 === 0 && o === n / 2) o = prevOffset.current[i] < 0 ? -o : o;
    return o;
  });
  useEffect(() => {
    prevOffset.current = offsets;
  });

  const cardRefs = useRef([]);

  /* a card coming round from the hidden side starts off-screen,
     then swings in like a door, at the same speed as the others */
  useLayoutEffect(() => {
    offsets.forEach((o, i) => {
      const el = cardRefs.current[i];
      if (!el) return;
      if (Math.abs(o - prevOffset.current[i]) > 2) {
        el.style.transition =
          "opacity var(--sp-dur) var(--sp-ease), filter var(--sp-dur) var(--sp-ease)";
        el.style.transform = transformFor(Math.sign(o) * 2);
        void el.offsetWidth;
        el.style.transition = "";
        el.style.transform = transformFor(o);
      }
    });
  }, [current]);

  /* autoplay: stays HOLD_MS, then moves on, loops forever */
  useEffect(() => {
    const t = setInterval(() => {
      if (!hovering.current && !holding.current && !document.hidden) next();
    }, HOLD_MS);
    return () => clearInterval(t);
  }, [current]);

  /* swipe / drag release */
  useEffect(() => {
    const up = (e) => {
      holding.current = false; // released: autoplay can run again
      if (!down.current) return;
      down.current = false;
      setDragging(false);
      const diff = e.clientX - startX.current;
      if (Math.abs(diff) > 50) {
        moved.current = true;
        diff < 0 ? next() : prev();
        setTimeout(() => (moved.current = false));
      }
    };
    const cancel = () => {
      holding.current = false;
      down.current = false;
      setDragging(false);
    };
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    return () => {
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
    };
  }, []);

  return (
    <section
      id="packages"
      className="sp-root relative w-full scroll-mt-20 overflow-hidden py-16"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") next();
        if (e.key === "ArrowLeft") prev();
      }}
    >
      <style>{css}</style>

      <div
        ref={headRef}
        className={`relative mx-auto flex w-full flex-col items-center gap-0 px-5 sm:w-11/12 sm:px-0 lg:max-w-[1400px]${seen ? " sp-go" : ""}`}
      >
        <div className="flex flex-col items-center text-center">
          {/* small label with side lines */}
          <span className="sp-ln">
            <span style={{ animationDelay: ".05s" }}>
              <span
                className={`${cinzel.className} inline-flex items-center gap-3.5 text-[11px] font-semibold uppercase tracking-[0.3em] text-[#a15f21] sm:text-[13px]`}
              >
                <span className="h-px w-8 bg-[#a15f21] sm:w-10" />
                Safari packages
                <span className="h-px w-8 bg-[#a15f21] sm:w-10" />
              </span>
            </span>
          </span>

          {/* big title */}
          <h2
            ref={titleRef}
            aria-label="Choose your wild adventure"
            className={`sp-wild ${bebas.className} mt-3 text-center text-5xl uppercase leading-[0.95] tracking-wide text-[#2b1d10] sm:text-6xl xl:text-7xl`}
          >
            <span className="sp-wild-row" aria-hidden="true">
              <span className="sp-wild-half">
                <span className="sp-wild-fill">Choose your</span>
              </span>
              <span className="sp-wild-half">
                <span className="sp-wild-fill sp-wild-hl">wild adventure</span>
              </span>
            </span>
          </h2>

          {/* script line (same style as "for Every Journey" in the rentals heading) */}
          <span className="sp-ln mt-1 pb-2 md:mt-1 md:pb-3">
            <span style={{ animationDelay: ".3s" }}>
              <span
                className={`${merienda.className} block text-center text-[24px] leading-[1.15] text-[#a15f21] md:text-[38px]`}
              >
                for an unforgettable journey
              </span>
            </span>
          </span>
        </div>

        {/* currency switch: right side, touching the bottom edge of the italic line.
            SPACE ABOVE THE SWITCH = mt-0 (0px).  Space below = --sp-after-switch in the css above */}
        <div className="relative mt-0 self-end">
          <div className="flex items-center gap-2 font-poppins text-[11.5px] text-[#7a6550]">
            <span className="hidden sm:inline">Show prices in</span>
            <div
              role="group"
              aria-label="Currency"
              className="relative grid grid-cols-2 rounded-full border border-[#c9a36a] bg-[#fffaf2]/90 p-[3px] shadow-[0_6px_16px_-8px_rgba(97,61,29,0.5)]"
            >
              <span
                aria-hidden="true"
                className={`absolute inset-y-[3px] left-[3px] w-[calc(50%-3px)] rounded-full bg-[#a15f21] transition-transform duration-300 ${
                  currency === "lkr" ? "translate-x-full" : ""
                }`}
              />
              {[
                ["usd", "USD $"],
                ["lkr", "LKR Rs"],
              ].map(([c, label]) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => pickCurrency(c)}
                  aria-pressed={currency === c}
                  className={`relative z-10 min-w-[58px] cursor-pointer rounded-full px-3.5 py-2 text-xs font-medium transition-colors duration-300 ${
                    currency === c ? "text-white" : "text-[#7a6550]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          {/* the rate note hangs below the switch, so the layout never jumps */}
          {currency === "lkr" && (
            <p className="absolute right-0 top-full mt-1 whitespace-nowrap font-poppins text-[10.5px] text-[#7a6550]">
              {live ? "Today's rate" : "Approx. rate"} ·{" "}
              <a
                href="https://www.exchangerate-api.com"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                Rates by ExchangeRate-API
              </a>
            </p>
          )}
        </div>

        {/* ROLLING BOX (saved for later)
        <div
          className="sp-3d"
          onClick={rollBox}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") rollHover.current = true;
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") rollHover.current = false;
          }}
        >
          <div className={`sp-lift${rolling ? " sp-rolling" : ""}`}>
            <div
              className="sp-cube"
              style={{ transform: `rotateX(${-step * 90}deg)` }}
            >
              {perks.map(({ Icon, title, sub }, i) => (
                <div
                  key={title}
                  className="sp-face"
                  aria-hidden={i !== step % perks.length}
                  style={{
                    transform: `rotateX(${i * 90}deg) translateZ(var(--sp-half))`,
                  }}
                >
                  <span className="sp-perk-ic">
                    <Icon />
                  </span>
                  <div className="sp-perk-tx">
                    <p className="sp-perk-t">{title}</p>
                    <p className="sp-perk-s font-inter">{sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className={`sp-shadow${rolling ? " sp-rolling" : ""}`} />
        </div>
        */}
      </div>

      <div
        className={`sp-stage${dragging ? " sp-dragging" : ""}`}
        onPointerDown={(e) => {
          down.current = true;
          moved.current = false;
          startX.current = e.clientX;
          // holding a card = pause autoplay; holding empty space around it does not
          holding.current = !!e.target.closest?.(".sp-card");
          setDragging(true);
        }}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") hovering.current = true;
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") hovering.current = false;
        }}
      >
        {packages.map((p, i) => {
          const o = offsets[i];
          const abs = Math.abs(o);
          const pos = abs === 0 ? "center" : abs === 1 ? "side" : "far";
          const open = hoverIdx === i || pinIdx === i;

          return (
            <article
              key={p.title}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className="sp-card"
              data-pos={pos}
              aria-hidden={pos !== "center"}
              style={{ transform: transformFor(o) }}
              onClick={() => {
                if (moved.current) return;
                if (pos === "side") goTo(i);
                else if (pos === "center") router.push(`/packages/${p.slug}`);
              }}
            >
              <div className="sp-media">
                <div className="sp-img">
                  <Image
                    src={p.img}
                    alt={p.title}
                    fill
                    sizes="(max-width: 640px) 88vw, 540px"
                    className="object-cover"
                    style={{ objectPosition: p.focus }}
                    priority={i === 1}
                  />
                </div>
                <span className="sp-badge font-inter">{p.badge}</span>
                <span className="sp-price font-inter">
                  {formatPrice(p.price, currency, rate)}
                </span>
              </div>

              <div className="sp-body">
                <div className="sp-meta">
                  <h3 className="sp-name">
                    <span className="sp-n1">{p.title.split(" ")[0]}</span>
                    <span className={`sp-n2 ${playfair.className}`}>
                      {p.title.split(" ").slice(1).join(" ")}
                    </span>
                  </h3>
                  <p className="sp-tag font-inter">{p.tagline}</p>
                  <div
                    className="sp-about"
                    data-open={open}
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse" && pos === "center") setHoverIdx(i);
                    }}
                    onPointerLeave={(e) => {
                      if (e.pointerType === "mouse") setHoverIdx(-1);
                    }}
                  >
                    <button
                      type="button"
                      className="sp-ab-btn font-inter"
                      aria-expanded={open}
                      aria-controls={`sp-about-${i}`}
                      tabIndex={pos === "center" ? 0 : -1}
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (pinIdx === i) {
                          setPinIdx(-1);
                          setHoverIdx(-1);
                        } else setPinIdx(i);
                      }}
                    >
                      About this safari
                      <FaChevronDown aria-hidden="true" />
                    </button>
                    <div className="sp-ab-pn" id={`sp-about-${i}`} aria-hidden={!open}>
                      <div>
                        <p className="font-inter">{p.desc}</p>
                      </div>
                    </div>
                    <div className="sp-ab-ln" />
                  </div>
                  <ul className="sp-facts font-inter">
                    <li>
                      <span className="sp-fl">
                        <FaRegClock aria-hidden="true" />
                        Duration
                      </span>
                      <span className="sp-fv">{p.duration}</span>
                    </li>
                    <li>
                      <span className="sp-fl">
                        <FaUsers aria-hidden="true" />
                        Group
                      </span>
                      <span className="sp-fv">{p.groupSize}</span>
                    </li>
                    <li>
                      <span className="sp-fl">
                        <FaRegCalendarAlt aria-hidden="true" />
                        Best time
                      </span>
                      <span className="sp-fv">{p.bestTime}</span>
                    </li>
                  </ul>
                </div>
                <div className="sp-actions">
                  <Link
                    className="sp-cta font-inter"
                    href={`/book?service=safari&type=${p.slug}`}
                    aria-label={`Book ${p.title}`}
                    tabIndex={pos === "center" ? 0 : -1}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <FaRegCalendarCheck aria-hidden="true" />
                    Book now
                  </Link>
                  <Link
                    className="sp-more font-inter"
                    href={`/packages/${p.slug}`}
                    tabIndex={pos === "center" ? 0 : -1}
                    onClick={(e) => e.stopPropagation()}
                  >
                    View details
                    <FaArrowRight aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          );
        })}

        <button
          className="sp-side sp-side-l"
          onClick={prev}
          onPointerDown={(e) => e.stopPropagation()}
          aria-label="Previous"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <button
          className="sp-side sp-side-r"
          onClick={next}
          onPointerDown={(e) => e.stopPropagation()}
          aria-label="Next"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div className="sp-controls flex-col">
        <div className="sp-dots">
          {packages.map((p, i) => (
            <button
              key={p.title}
              className="sp-dot"
              onClick={() => goTo(i)}
              aria-label={`Show ${p.title}`}
              aria-current={i === current}
            />
          ))}
        </div>
        <Link href="/packages" className="sp-all font-inter">
          View all packages
        </Link>
      </div>
    </section>
  );
}
