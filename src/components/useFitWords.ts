import { useEffect, type RefObject } from "react";

/* Makes the two big words as large as the row allows (measured in the final
   state). The "&" keeps its own size and stays in the centre. */
export function useFitWords(
  scopeRef: RefObject<HTMLElement | null>, // the <h2> (holds --p and --wsz)
  rowRef: RefObject<HTMLElement | null>,
  leftRef: RefObject<HTMLElement | null>,
  rightRef: RefObject<HTMLElement | null>,
  ampRef: RefObject<HTMLElement | null>,
  maxPx = 120,
  minPx = 30,
) {
  useEffect(() => {
    const scope = scopeRef.current;
    const row = rowRef.current;
    const l = leftRef.current;
    const r = rightRef.current;
    const a = ampRef.current;
    if (!scope || !row || !l || !r || !a) return;

    const fit = () => {
      const prev = scope.style.getPropertyValue("--p");
      scope.style.setProperty("--p", "100"); // measure in the final state
      const avail = row.clientWidth;
      let size = 64;
      for (let i = 0; i < 4; i++) {
        scope.style.setProperty("--wsz", `${size}px`);
        const w = Math.max(l.getBoundingClientRect().width, r.getBoundingClientRect().width);
        const need = 2 * w + a.getBoundingClientRect().width + 2 * (0.14 * size);
        const next = Math.max(minPx, Math.min(maxPx, Math.floor((size * avail) / need)));
        if (next === size) break;
        size = next;
      }
      scope.style.setProperty("--wsz", `${size}px`);
      if (prev) scope.style.setProperty("--p", prev);
      else scope.style.removeProperty("--p");
    };

    fit();
    document.fonts?.ready.then(fit);
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [scopeRef, rowRef, leftRef, rightRef, ampRef, maxPx, minPx]);
}
