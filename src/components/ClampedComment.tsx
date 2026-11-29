"use client";

import { useEffect, useRef } from "react";

const MAX_LINES = 10; // change this number to show more or fewer lines

const ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true" class="ml-1 inline-block size-3 align-[-1px]" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>';

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export default function ClampedComment({
  text,
  href,
  className = "",
}: {
  text: string;
  href?: string;
  className?: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const p = ref.current;
    if (!p) return;
    let lastWidth = -1;

    const link = href
      ? `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer" class="whitespace-nowrap font-medium text-[#f59e0b] transition-colors hover:text-white">View review${ICON}</a>`
      : "";
    const tail = link ? " " + link : "";

    const fill = (force = false) => {
      if (p.offsetParent === null) return; // hidden (desktop): nothing to measure
      const width = p.clientWidth;
      if (!force && width === lastWidth) return;
      lastWidth = width;

      const lineH = parseFloat(getComputedStyle(p).lineHeight) || 28;
      const maxH = lineH * MAX_LINES + 2;
      const fits = (html: string) => {
        p.innerHTML = html;
        return p.offsetHeight <= maxH;
      };

      // short comment: show it all, link right after the last word
      if (fits(`"${esc(text)}"${tail}`)) return;

      // long comment: find how many words fit in 10 lines together with "… View review"
      const words = text.trim().split(/\s+/);
      let lo = 0;
      let hi = words.length;
      while (lo < hi) {
        const mid = Math.ceil((lo + hi) / 2);
        if (fits(`"${esc(words.slice(0, mid).join(" "))}…${tail}`)) lo = mid;
        else hi = mid - 1;
      }
      p.innerHTML = `"${esc(words.slice(0, lo).join(" "))}…${tail}`;
    };

    fill(true);
    const ro = new ResizeObserver(() => fill());
    ro.observe(p);
    document.fonts?.ready.then(() => fill(true));
    return () => ro.disconnect();
  }, [text, href]);

  return <p ref={ref} className={className} />;
}
