"use client";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { Bebas_Neue } from "next/font/google";
import { FaWhatsapp, FaMapMarkerAlt } from "react-icons/fa";
import { camping } from "@/data/camping";

const bebas = Bebas_Neue({ subsets: ["latin"], weight: "400" });

/* heading words: the letters decode as you scroll. "br" = new line */
const words = ["Sleep", "under", "br", "the", "wild", "sky"];

const css = `
/* start state (hidden) */
.dc{display:inline-block;text-align:center;opacity:0}
.sb-bar{transform:scaleX(0);transform-origin:left}
.sb-fade{opacity:0;transform:translateY(14px)}
.sb-panel{opacity:0;transform:translateX(-34px)}

/* when the section comes into view */
.sb-in .sb-bar{animation:sb-grow .8s ease .7s both}
.sb-in .sb-fade{animation:sb-up .7s ease both;animation-delay:var(--dl)}
.sb-in .sb-panel{animation:sb-in-left .9s cubic-bezier(.2,.7,.2,1) both}

@keyframes sb-grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes sb-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
@keyframes sb-in-left{from{opacity:0;transform:translateX(-34px)}to{opacity:1;transform:translateX(0)}}

/* people who turn animations off: show everything at once */
@media (prefers-reduced-motion:reduce){
  .sb-bar,.sb-fade,.sb-panel{opacity:1!important;transform:none!important;animation:none!important}
}
`;

/* decode look: tweak here */
const DECODE_SPREAD = 62; // how far apart (in scroll %) the first and last letter start
const DECODE_LENGTH = 22; // scroll % a letter keeps flickering before it settles
const SMOOTHNESS = 8; // higher = snappier, lower = softer

export default function ScrollBanner() {
  const ref = useRef(null);
  const headRef = useRef(null);
  const [shown, setShown] = useState(false);

  /* play the animation once, when the section is seen */
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* heading: letters flicker and settle as you scroll (scroll back up = scramble again) */
  useEffect(() => {
    const h = headRef.current;
    if (!h) return;
    const els = Array.from(h.querySelectorAll("[data-c]"));
    const N = els.length;
    const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const clamp = (n) => Math.max(0, Math.min(100, n));
    const measure = () =>
      clamp(((window.innerHeight - h.getBoundingClientRect().top) / (window.innerHeight * 0.65)) * 100);

    let target = reduce ? 100 : measure();
    let current = target;
    let raf = 0;
    let last = 0;
    let cancelled = false;

    const draw = (p) => {
      els.forEach((el, i) => {
        const start = (i / N) * DECODE_SPREAD;
        const end = start + DECODE_LENGTH;
        if (p <= start) {
          el.style.opacity = "0";
          return;
        }
        el.style.opacity = "1";
        if (p >= end) {
          el.textContent = el.dataset.c;
          el.style.color = el.dataset.w === "1" ? "#a15f21" : "#2b1d10";
        } else {
          el.textContent = ABC[(i * 7 + Math.floor(p * 1.6)) % 26];
          el.style.color = "rgba(43,29,16,.38)";
        }
      });
    };

    /* give every letter a fixed width so the heading never jiggles */
    const fit = () => {
      els.forEach((el) => {
        el.style.width = "";
        el.textContent = el.dataset.c;
      });
      const ws = els.map((el) => el.getBoundingClientRect().width);
      els.forEach((el, i) => {
        el.style.width = ws[i] + "px";
      });
      draw(current);
    };

    draw(current);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) fit();
      });
    }
    if (reduce) return;

    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const diff = target - current;
      if (Math.abs(diff) < 0.05) {
        current = target;
        draw(current);
        raf = 0;
        return;
      }
      current += diff * (1 - Math.exp(-SMOOTHNESS * dt));
      draw(current);
      raf = requestAnimationFrame(tick);
    };
    const onScroll = () => {
      target = measure();
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    const onResize = () => {
      fit();
      onScroll();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelled = true;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
    return (
    /* NO background here: the fixed picture from layout.tsx shows through */
    <section
      id="camping"
      ref={ref}
      className={`relative w-full overflow-hidden ${shown ? "sb-in" : ""}`}
    >
      <style>{css}</style>

      <div className="relative z-10 mx-auto w-full max-w-[1600px] px-4 pb-8 pt-40 sm:px-10 sm:pt-52 lg:flex lg:min-h-[560px] lg:items-center lg:px-16 lg:py-16 xl:px-24">
        {/* frosted white glass card */}
        <div className="sb-panel mx-auto w-full max-w-[560px] rounded-3xl border border-white/70 bg-white/55 px-5 py-5 text-[#2b1d10] shadow-[0_20px_50px_-20px_rgba(0,0,0,.45)] backdrop-blur-xl sm:px-8 sm:py-6 lg:mx-0">
          <span
            className="sb-fade inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.08em] text-[#5b4733]"
            style={{ "--dl": "0s" }}
          >
            <FaMapMarkerAlt aria-hidden="true" className="size-3" />
            Camping in Kumana National Park
          </span>

          <h2
            ref={headRef}
            aria-label="Sleep under the wild sky"
            className={`${bebas.className} mt-2 text-5xl uppercase leading-[0.98] tracking-wide text-[#2b1d10] sm:text-6xl`}
          >
            {words.map((w, k) =>
              w === "br" ? (
                <br key={k} />
              ) : (
                <span key={k} aria-hidden="true" className="mr-[0.25em] inline-block whitespace-nowrap">
                  {w.split("").map((ch, j) => (
                    <span key={j} className="dc" data-c={ch.toUpperCase()} data-w={w === "wild" ? "1" : "0"}>
                      {ch}
                    </span>
                  ))}
                </span>
              )
            )}
          </h2>

          <span className="sb-bar mt-3 block h-[3px] w-16 rounded-sm bg-[#a15f21]" />

          <p
            className="sb-fade mt-3 text-[14px] leading-relaxed text-[#3d2c1b]"
            style={{ "--dl": ".7s" }}
          >
            Tent with beds and bedding, campfire dinner and a sunrise walk with a
            guide.
          </p>

          <div
            className="sb-fade mt-4 flex items-baseline gap-1.5"
            style={{ "--dl": ".8s" }}
          >
            <span className="text-[11px] uppercase tracking-[0.08em] text-[#5b4733]">
              From
            </span>
            <span className={`${bebas.className} text-4xl leading-none`}>
              {camping.price}
            </span>
            <span className="text-[12px] text-[#5b4733]">per person, per night</span>
          </div>

          <div
            className="sb-fade mt-4 flex gap-2"
            style={{ "--dl": ".95s" }}
          >
            <Link
              href={`/book?service=camping&type=${camping.slug}`}
              className="inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#25D366] px-3 py-2.5 text-[13px] font-medium text-[#0b2e18] transition hover:bg-[#1ebe5b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a15f21]"
            >
              <FaWhatsapp aria-hidden="true" className="size-[18px]" />
              Book camping
            </Link>

            <Link
              href="/camping"
              className="inline-flex flex-1 items-center justify-center whitespace-nowrap rounded-full border border-[#a15f21] bg-white/40 px-3 py-2.5 text-[13px] font-medium text-[#7d4a19] transition hover:bg-[#a15f21] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a15f21]"
            >
              What is included
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
