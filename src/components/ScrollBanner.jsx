"use client";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { Bebas_Neue } from "next/font/google";
import { useScrollProgress } from "./useScrollProgress";
import { FaWhatsapp, FaMapMarkerAlt } from "react-icons/fa";
import { camping } from "@/data/camping";

const bebas = Bebas_Neue({ subsets: ["latin"], weight: "400" });

/* heading words: each one slides in with a skew, in turn. "br" = new line */
const words = ["Sleep", "under", "br", "the", "wild", "sky"];

const css = `
/* start state (hidden) */
.sb-w{display:inline-block;overflow:hidden;vertical-align:bottom;margin-right:.25em;padding:0 .08em .08em 0;margin-bottom:-.08em}
.sb-w>span{display:inline-block;opacity:0;transform:translateX(-115%) skewX(-22deg);transform-origin:left bottom}
.sb-bar{transform:scaleX(0);transform-origin:left}
.sb-fade{opacity:0;transform:translateY(14px)}
.sb-panel{opacity:0;transform:translateX(-34px)}

/* when the section comes into view */
.sb-in .sb-w>span{animation:sb-skew .8s cubic-bezier(.2,.7,.2,1) both;animation-delay:calc(var(--i) * .12s)}
.sb-in .sb-bar{animation:sb-grow .8s ease .7s both}
.sb-in .sb-fade{animation:sb-up .7s ease both;animation-delay:var(--dl)}
.sb-in .sb-panel{animation:sb-in-left .9s cubic-bezier(.2,.7,.2,1) both}

@keyframes sb-skew{from{opacity:0;transform:translateX(-115%) skewX(-22deg)}to{opacity:1;transform:translateX(0) skewX(0)}}
@keyframes sb-grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes sb-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
@keyframes sb-in-left{from{opacity:0;transform:translateX(-34px)}to{opacity:1;transform:translateX(0)}}

/* only in this banner: the highlighted word is brown */
#camping .sh-fill.sh-hl{background-image:linear-gradient(90deg,#a15f21 calc(var(--p)*1%),transparent calc(var(--p)*1% + .5%));-webkit-text-stroke-color:#a15f21}

/* people who turn animations off: show everything at once */
@media (prefers-reduced-motion:reduce){
  .sb-w>span,.sb-bar,.sb-fade,.sb-panel{opacity:1!important;transform:none!important;animation:none!important}
}
`;

export default function ScrollBanner() {
  const ref = useRef(null);
  const headRef = useRef(null);
  const [shown, setShown] = useState(false);
  useScrollProgress(headRef);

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

  let wi = 0; /* word counter for the delay */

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
        <div className="sb-panel mx-auto w-full max-w-[560px] rounded-3xl border border-white/70 bg-white/55 p-5 text-[#2b1d10] shadow-[0_20px_50px_-20px_rgba(0,0,0,.45)] backdrop-blur-xl sm:p-8 lg:mx-0">
          <span
        <div classNam            className="sb-fade inline-flex items-center gap-1.5 text-[12px] uppercase tracking-[0.08em] text-[#5b4733] sm:text-[13px]"e="sb-panel mx-auto w-full max-w-[560px] rounded-3xl border border-white/70 bg-white/55 p-5 text-[#2b1d10] shadow-[0_20px_50px_-20px_rgba(0,0,0,.45)] backdrop-blur-xl sm:p-8 lg:mx-0">
            style={{ "--dl": "0s" }}
          >
            <FaMapMarkerAlt aria-hidden="true" className="size-3" />
            Camping in Kumana National Park
          </span>

          <h2
            ref={headRef}
            className={`sh ${bebas.className} mt-2 text-[3.4rem] uppercase leading-[0.98] tracking-wide text-[#2b1d10] sm:text-7xl lg:text-8xl`}
          >
            {words.map((w, k) =>
              w === "br" ? (
                <br key={k} />
              ) : (
                <span key={k} className="sb-w">
                  <span style={{ "--i": wi++ }}>
                    {w === "wild" ? <span className="sh-fill sh-hl">{w}</span> : w}
                  </span>
                </span>
              )
            )}
          </h2>

          <span className="sb-bar mt-4 block h-[3px] w-20 rounded-sm bg-[#a15f21]" />

          <p
            className="sb-fade mt-4 text-[16px] leading-relaxed text-[#3d2c1b] sm:text-[18px]"
            style={{ "--dl": ".7s" }}
          >
            Tent with beds and bedding, campfire dinner and a sunrise walk with a
            guide.
          </p>

          <div
            className="sb-fade mt-5 flex items-baseline gap-2"
            style={{ "--dl": ".8s" }}
          >
            <span className="text-[12px] uppercase tracking-[0.08em] text-[#5b4733] sm:text-[13px]">
              From
            </span>
            <span className={`${bebas.className} text-5xl leading-none sm:text-6xl`}>
              {camping.price}
            </span>
            <span className="text-[14px] text-[#5b4733] sm:text-[15px]">per person, per night</span>
          </div>

          <div
            className="sb-fade mt-5 flex gap-3"
            style={{ "--dl": ".95s" }}
          >
            <Link
              href={`/book?service=camping&type=${camping.slug}`}
              className="inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#25D366] px-3 py-3 text-[14px] font-medium text-[#0b2e18] transition hover:bg-[#1ebe5b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a15f21] sm:px-4 sm:text-[16px]"
            >
              <FaWhatsapp aria-hidden="true" className="size-5" />
              Book camping
            </Link>

            <Link
              href="/camping"
              className="inline-flex flex-1 items-center justify-center whitespace-nowrap rounded-full border border-[#a15f21] bg-white/40 px-3 py-3 text-[14px] font-medium text-[#7d4a19] transition hover:bg-[#a15f21] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a15f21] sm:px-4 sm:text-[16px]"
            >
              What is included
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
