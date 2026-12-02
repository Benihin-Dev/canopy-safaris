"use client";
/* One photo viewer used by the home Gallery and the /gallery page.
   - opens in the middle of the screen, whole photo visible
   - click or tap OUTSIDE the photo = close (also Esc, and the X button)
   - phone: swipe left = next photo, swipe right = previous photo
   - computer: arrow buttons and the left / right arrow keys */

import { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { IoChevronBack, IoChevronForward, IoClose } from "react-icons/io5";

export type LightboxImage = { src: string; alt: string };

type Props = {
  images: LightboxImage[];
  index: number | null; // null = closed
  onClose: () => void;
  onIndexChange: (i: number) => void;
};

const SWIPE_PX = 50; // how far a finger must move to count as a swipe

const roundBtn =
  "absolute z-10 grid size-12 cursor-pointer place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/25";

export default function Lightbox({
  images,
  index,
  onClose,
  onIndexChange,
}: Props) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const swipedAt = useRef(0);
  const count = images.length;
  const open = index !== null && index >= 0 && index < count;

  const go = useCallback(
    (d: number) => {
      if (index === null || count < 2) return;
      onIndexChange((index + d + count) % count);
    },
    [index, count, onIndexChange],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden"; // page behind does not scroll
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose, go]);

  if (!open || index === null || typeof document === "undefined") return null;
  const current = images[index];

  /* drawn on <body> (not inside the page section), so it always covers the
     whole screen and the photo sits in the middle of the screen */
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.alt}
      className="fixed inset-0 z-100 flex animate-fade-in items-center justify-center bg-black/90 p-3 backdrop-blur-sm"
      style={{ touchAction: "pan-y pinch-zoom" }}
      onClick={() => {
        if (Date.now() - swipedAt.current < 400) return; // a swipe is not a tap
        onClose();
      }}
      onTouchStart={(e) => {
        start.current =
          e.touches.length === 1
            ? { x: e.touches[0].clientX, y: e.touches[0].clientY }
            : null; // two fingers = pinch, not a swipe
      }}
      onTouchEnd={(e) => {
        const s = start.current;
        start.current = null;
        if (!s) return;
        const dx = e.changedTouches[0].clientX - s.x;
        const dy = e.changedTouches[0].clientY - s.y;
        if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy) * 1.2) {
          swipedAt.current = Date.now();
          go(dx < 0 ? 1 : -1); // swipe left = next
        }
      }}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        aria-label="Close"
        autoFocus
        className={`${roundBtn} right-3 top-[max(0.75rem,env(safe-area-inset-top))]`}
      >
        <IoClose className="size-6" />
      </button>

      {count > 1 && (
        <>
          {/* arrows: computers and tablets (phones swipe) */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              go(-1);
            }}
            aria-label="Previous photo"
            className={`${roundBtn} left-3 hidden sm:grid md:left-8`}
          >
            <IoChevronBack className="size-6" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              go(1);
            }}
            aria-label="Next photo"
            className={`${roundBtn} right-3 hidden sm:grid md:right-8`}
          >
            <IoChevronForward className="size-6" />
          </button>
        </>
      )}

      {/* the box hugs the photo, so a click on the black area = close */}
      <figure key={current.src} className="flex animate-zoom-in flex-col items-center">
        <Image
          src={current.src}
          alt={current.alt}
          width={1600}
          height={1200}
          sizes="92vw"
          priority
          draggable={false}
          onClick={(e) => e.stopPropagation()}
          className="select-none rounded-xl"
          style={{
            width: "auto",
            height: "auto",
            maxWidth: "92vw",
            maxHeight: "80vh",
          }}
        />
        <figcaption className="mt-3 max-w-[92vw] text-center font-inter text-sm text-white/85">
          {current.alt}
          <span className="ml-3 text-white/50">
            {index + 1} / {count}
          </span>
        </figcaption>
      </figure>
    </div>,
    document.body,
  );
}
