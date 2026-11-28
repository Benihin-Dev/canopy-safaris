"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FaArrowRight } from "react-icons/fa";
import { Bebas_Neue } from "next/font/google";
import { useScrollProgress } from "./useScrollProgress";
import { useFitHeading } from "./useFitHeading";

const bebas = Bebas_Neue({ subsets: ["latin"], weight: "400" });

/* ---------- photos: public/images/gallery/safari/ ---------- */

/* OLD WAY (kept for later): auto-numbered 1.jpg ... N.jpg
   Only works if the files are named exactly 1.jpg, 2.jpg, 3.jpg ... with no gaps.
   To use it again: uncomment this line and delete the "files" list below.

const images = Array.from({ length: 25 }, (_, i) => `/images/gallery/safari/${i + 1}.jpg`);
*/

/* NEW WAY: list the real file names (any name works, gaps are fine) */
const files = [
  "1.jpg",
  "2.jpg",
  "3.jpg",
  "4.jpg",
  "5.jpg",
  "6.jpg",
  "7.jpg",
  "8.jpg",
  "9.jpg",
  "10.jpg",
  "11.jpg",
  "12.jpg",
  "13.jpg",
  "14.jpg",
  "15.jpg",
  "16.jpg",
  "17.jpg",
  "18.jpg",
  "19.jpg",
  "20.jpg",
  "21.jpg",
  "22.jpg",
  "23.jpg",
  "24.jpg",
  "25.jpg", // <- replace with the real name of your 25th file
];

const images = [...files]
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
  .map((f) => `/images/gallery/safari/${f}`);

/* ---------- tweak the look here ---------- */
const SPEED = 60;        // px per second (left to right)
const GAP = 8;          // px between photos
const MAX_TILT = 12;      // deg, outer photos turn toward the centre
const DEPTH = 120;        // px, how far the centre sits back
const PERSPECTIVE = 1300;
const RATIO = 1.3;      // photo height / width

export default function Gallery() {
  const [itemW, setItemW] = useState(300);

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const offset = useRef(0);
  const paused = useRef(false);

  /* scroll heading effect */
  const headRef = useRef<HTMLDivElement | null>(null);
  const h2Ref = useRef<HTMLHeadingElement | null>(null);
  useScrollProgress(headRef);
  useFitHeading(headRef, h2Ref);

  /* repeat the list so the loop never shows a gap */
  const items = [...images, ...images, ...images];

  /* how many photos are visible (the decimal leaves a cut-off photo on the edges) */
  useEffect(() => {
    const size = () => {
      const w = wrapRef.current?.offsetWidth || window.innerWidth;
      const visible = w >= 1024 ? 4.7 : w >= 640 ? 2.7 : 1.3;
      setItemW(w / visible - GAP);
    };
    size();
    window.addEventListener("resize", size);
    return () => window.removeEventListener("resize", size);
  }, []);

  /* animation loop */
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const step = itemW + GAP;
    const total = items.length * step;
    let raf = 0;
    let last = performance.now();

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!paused.current && !reduce) offset.current -= SPEED * dt;

      const half = (wrapRef.current?.offsetWidth || 0) / 2;

      itemRefs.current.forEach((el, i) => {
        if (!el) return;
        const x = ((((i * step + offset.current) % total) + total) % total) - step;
        const dx = x + itemW / 2 - half;
        const n = Math.max(-1, Math.min(1, dx / half));
        const z = -DEPTH * (1 - n * n);
        const rot = -n * MAX_TILT;
        el.style.transform = `translate3d(${x}px,0,${z}px) rotateY(${rot}deg)`;
      });
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [itemW, items.length]);

  return (
    <section id="gallery" className="scroll-mt-24 relative w-full overflow-hidden bg-[#1a1410] py-8">
      
      {/* header */}
      <div
        ref={headRef}
        className="sh sh-tight mx-auto mb-12 flex w-full flex-col gap-6 px-5 sm:w-11/12 sm:px-0 md:flex-row md:items-start md:justify-between lg:max-w-[1400px]"
      >
        <div className="sh-clip">
          <h2
            ref={h2Ref}
            aria-label="Gallery. See our Safari Photography"
            className={`${bebas.className} text-5xl uppercase leading-[0.95] tracking-wide text-white sm:text-6xl xl:text-7xl`}
          >
            <span aria-hidden="true" className="sh-line sh-l1">
              <span className="sh-badge">Gallery</span>
              <span className="sh-fill">See our Safari</span>
            </span>
            <span aria-hidden="true" className="sh-line sh-l2">
              <span className="sh-fill">Photography</span>
            </span>
          </h2>
          <div className="sh-rule" aria-hidden="true" />
        </div>

        {/* "4 National parks explored": the 4 is filled with your photo and
            "Explored" slides out of its crossbar as you scroll (--k is 0 to 1,
            set by useScrollProgress; scrolling up slides it back in).
            YOUR PHOTO GOES HERE: public/images/gallery/four-bg.jpg */}
        <div className="relative hidden h-[110px] w-[215px] sm:block">
          <span className="sr-only">4 National parks explored</span>

          <svg
            aria-hidden="true"
            className="absolute left-0 top-0"
            width="58.46"
            height="110"
            viewBox="15 0 372 700"
          >
            <defs>
              <clipPath id="four-clip">
                <path
                  transform="translate(0,700) scale(1,-1)"
                  d="M225 127H15V227L215 700H335V227H387V127H335V0H225ZM225 227V500H223L115 227Z"
                />
              </clipPath>
              <linearGradient id="four-fallback" x1="0.3" y1="0" x2="0.7" y2="1">
                <stop offset="0" stopColor="#f6c15a" />
                <stop offset="0.45" stopColor="#d98a2b" />
                <stop offset="1" stopColor="#3b2a17" />
              </linearGradient>
            </defs>
            {/* gold fallback, shown if the photo is missing */}
            <path
              transform="translate(0,700) scale(1,-1)"
              fill="url(#four-fallback)"
              d="M225 127H15V227L215 700H335V227H387V127H335V0H225ZM225 227V500H223L115 227Z"
            />
            {/* the photo inside the 4 */}
            <image
              href="/images/gallery/four-bg.jpg"
              x="15"
              y="0"
              width="372"
              height="700"
              preserveAspectRatio="xMidYMid slice"
              clipPath="url(#four-clip)"
            />
          </svg>

          {/* always visible, sits just above the crossbar */}
          <span
            aria-hidden="true"
            className={`${bebas.className} absolute left-[67.5px] top-[57.2px] whitespace-nowrap text-[22.4px] uppercase leading-[15.7px] tracking-[.04em] text-gray-400`}
          >
            National parks
          </span>

          {/* slot = the crossbar arm of the 4; the word slides out of it */}
          <div
            aria-hidden="true"
            className="absolute left-[58.5px] top-[74.3px] h-[15.7px] w-[156px] overflow-hidden"
          >
            <span
              className={`${bebas.className} absolute left-[9px] top-[1.1px] whitespace-nowrap text-[22.4px] uppercase leading-[15.7px] tracking-[.04em] text-gray-400`}
              style={{ transform: "translateX(calc((1 - var(--k)) * -170px))" }}
            >
              Explored
            </span>
          </div>
        </div>
      </div>

      {/* curved, auto-scrolling panel (full width) */}
      <div
        ref={wrapRef}
        className="relative w-full overflow-hidden"
        style={{ perspective: `${PERSPECTIVE}px`, height: itemW * RATIO + 28 }}
        onMouseEnter={() => (paused.current = true)}
        onMouseLeave={() => (paused.current = false)}
        onTouchStart={() => (paused.current = true)}
        onTouchEnd={() => (paused.current = false)}
      >
        {items.map((src, i) => (
          <div
            key={i}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            className="absolute left-0 top-5 overflow-hidden rounded-md bg-[#2a2119] will-change-transform"
            style={{ width: itemW, height: itemW * RATIO }}
          >
            <Image
              src={src}
              alt={`Travel photo ${(i % images.length) + 1}`}
              fill
              sizes="(min-width:1024px) 22vw, (min-width:640px) 38vw, 80vw"
              className="object-cover"
              draggable={false}
              onError={(e) => ((e.currentTarget as HTMLImageElement).style.display = "none")}
            />
          </div>
               ))}
      </div>
             {/* view more link */}
      <div className="mt-0 flex justify-center">
        <Link
          href="/gallery"
          className="group inline-flex items-center gap-1.5 font-inter text-sm font-medium text-[#f59e0b] underline underline-offset-4 transition-colors hover:text-[#fbbf24] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f59e0b]"
        >
          View more
          <FaArrowRight
            className="size-3 transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        </Link>
      </div>
    </section>
  );
}
