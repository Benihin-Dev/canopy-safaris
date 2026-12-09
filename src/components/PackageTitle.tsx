import type { CSSProperties } from "react";

/* Titles written as "Adventure Safari - Kumana" show on two lines on phones:
   the safari name at `size`, the park a little smaller below it.
   Desktop and titles without " - " look exactly as before. */
export default function PackageTitle({
  title,
  size = 40,
  gap = 3,
}: {
  title: string;
  size?: number; // phone font size in px
  gap?: number; // sideways space around the title in rem (page + card padding)
}) {
  const [main, place] = title.split(" - ");
  if (!place) return <>{title}</>;
  return (
    <span
      className="pt"
      style={{ "--pt": `${size}px`, "--pt-gap": `${gap}rem` } as CSSProperties}
    >
      <span className="pt-main">{main}</span>
      <span className="pt-place"> - {place}</span>
    </span>
  );
}
