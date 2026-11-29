"use client";
import { useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import BookingFlow from "@/components/booking/BookingFlow";
import { isService, type ServiceKey } from "@/data/booking";

/* hero photo for each section of the booking page */
const SAFARI_HERO = "/images/safari/safarihero.jpg";
const RENTAL_HERO = "/images/rental/rentalhero.jpg";
const CAMPING_HERO = "/images/tent/tenthero.jpg";
const HEROES: Record<ServiceKey | "none", string> = {
  safari: SAFARI_HERO,
  rental: RENTAL_HERO,
  camping: CAMPING_HERO,
  none: SAFARI_HERO, // nothing chosen yet
};
const IMAGES = [SAFARI_HERO, RENTAL_HERO, CAMPING_HERO];

/* opened as /book?service=rental -> starts on the rental hero */
export default function BookingPageContent() {
  const sp = useSearchParams();
  const s = sp.get("service");
  const t = sp.get("type");
  return (
    <Content key={`${s ?? ""}|${t ?? ""}`} start={isService(s) ? s : null} />
  );
}

function Content({ start }: { start: ServiceKey | null }) {
  const [service, setService] = useState<ServiceKey | null>(start);
  const current = HEROES[service ?? "none"];

  return (
    <>
      <section className="relative flex h-[55vh] min-h-95 w-full items-end overflow-hidden text-white">
        {IMAGES.map((src) => (
          <Image
            key={src}
            src={src}
            alt=""
            fill
            priority
            sizes="100vw"
            className={`object-cover transition-opacity duration-700 ${
              src === current ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/30 to-black/40" />
        <div className="relative mx-auto w-full max-w-6xl px-6 pb-14 md:px-12">
          <span className="animate-fade-up font-caveat text-2xl text-[#e8b873]">
            Booking
          </span>
          <h1 className="animate-fade-up font-bebas text-5xl uppercase tracking-wide [animation-delay:.15s] md:text-7xl">
            Plan your adventure
          </h1>
          <p className="mt-3 max-w-xl animate-fade-up font-inter text-white/85 [animation-delay:.3s]">
            Choose what you would like, tick the extras you want, and see every
            cost before you send. We reply with a PDF of your booking.
          </p>
        </div>
      </section>

      <section className="bg-[#f0eee5] px-6 py-14 md:px-12">
        <div className="mx-auto max-w-6xl">
          <BookingFlow onServiceChange={setService} />
        </div>
      </section>
    </>
  );
}
