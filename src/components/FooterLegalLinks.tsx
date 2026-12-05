import Link from "next/link";

/* Footer links: open the full /privacy and /terms pages. */
export default function FooterLegalLinks() {
  return (
    <div className="flex gap-6 font-semibold text-white">
      <Link href="/privacy" className="transition hover:text-[#e77b2a]">
        Privacy Policy
      </Link>
      <Link href="/terms" className="transition hover:text-[#e77b2a]">
        Terms and Condition
      </Link>
    </div>
  );
}
